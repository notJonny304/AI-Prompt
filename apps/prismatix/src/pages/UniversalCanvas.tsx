import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useRouteContext } from '@tanstack/react-router';
import Ably from 'ably';
import { collaborationToken } from '../functions/collaboration.functions';
import { state as cloudState } from '../lib/cloud';
import { ArrowUpRight, FilePlus2, FolderOpen, ImagePlus, Link2, MessageSquareText, Plus, Sparkles, Trash2, ZoomIn, ZoomOut } from 'lucide-react';
import { toast } from 'sonner';
import { dataKey, drive, useDrive, useProjectId, type Project } from '../lib/drive';
import ProjectVersionHistory from '../components/ProjectVersionHistory';

type Item = { id: string; type: 'project' | 'note' | 'link'; title: string; body?: string; projectId?: string; href?: string; x: number; y: number; color: string };
type CanvasDoc = { title: string; items: Item[] };
const COLORS = ['#153a4a', '#382a57', '#49331f', '#234536', '#493047'];
const uid = () => Math.random().toString(36).slice(2, 10);
const initial = (): CanvasDoc => ({ title: 'Untitled canvas', items: [] });

export default function UniversalCanvas() {
  const id = useProjectId('canvas');
  return id ? <CanvasEditor key={id} projectId={id} /> : null;
}

function CanvasEditor({ projectId }: { projectId: string }) {
  const nav = useNavigate();
  const { user } = useRouteContext({ from: '__root__' });
  const projects = useDrive();
  const [peers, setPeers] = useState<Record<string, { name: string; x: number; y: number }>>({});
  const channelRef = useRef<Ably.RealtimeChannel | null>(null);
  const remoteUpdate = useRef(false);
  const [doc, setDoc] = useState<CanvasDoc>(() => {
    try { return JSON.parse(localStorage.getItem(dataKey(projectId)) || 'null') ?? initial(); } catch { return initial(); }
  });
  const [scale, setScale] = useState(1);
  const [adding, setAdding] = useState(false);
  const [drag, setDrag] = useState<{ id: string; dx: number; dy: number } | null>(null);
  const [note, setNote] = useState('');
  const [search, setSearch] = useState('');
  const cursorAt = useRef(0);
  const existing = useMemo(() => new Set(doc.items.filter(i => i.projectId).map(i => i.projectId)), [doc.items]);
  const shareMeta = cloudState().items[projectId];
  const shared = !!shareMeta?.code || (!!shareMeta && !shareMeta.owner);

  useEffect(() => {
    const refresh = () => setPeers(p => ({ ...p }));
    addEventListener('pmx-cloud-change', refresh);
    return () => removeEventListener('pmx-cloud-change', refresh);
  }, []);

  useEffect(() => {
    if (!user?.id || !shared) return;
    let active = true;
    let client: Ably.Realtime | null = null;
    let channel: Ably.RealtimeChannel | null = null;
    const connect = async () => {
      try {
        client = new Ably.Realtime({
          clientId: user.id,
          authCallback: async (_params, callback) => {
            try {
              const token = await collaborationToken({ data: { projectKey: projectId } });
              callback(null, token);
            } catch (error) { callback(error instanceof Error ? error.message : 'Ably authorization failed', null); }
          }
        });
        channel = client.channels.get(`prismatix:canvas:${projectId}`);
        channelRef.current = channel;
        await channel.attach();
        if (!active) return;
        const refreshPeers = async () => {
          const members = await channel!.presence.get();
          const next: Record<string, { name: string; x: number; y: number }> = {};
          for (const member of members) if (member.clientId !== user.id && member.data) next[member.clientId] = member.data as { name: string; x: number; y: number };
          setPeers(next);
        };
        channel.presence.subscribe(['enter', 'update', 'leave'], () => { void refreshPeers(); });
        await channel.presence.enter({ name: user.firstName || 'Collaborator', x: 0, y: 0 });
        await refreshPeers();
        channel.subscribe('canvas:update', message => {
          const incoming = message.data as CanvasDoc;
          if (!incoming || !Array.isArray(incoming.items)) return;
          remoteUpdate.current = true;
          setDoc(incoming);
        });
        channel.subscribe('canvas:cursor', message => {
          const payload = message.data as { id?: string; name?: string; x?: number; y?: number };
          if (!payload?.id || payload.id === user.id) return;
          setPeers(current => ({ ...current, [payload.id!]: { name: payload.name || 'Collaborator', x: payload.x || 0, y: payload.y || 0 } }));
        });
      } catch (error) {
        console.error('Ably canvas connection failed', error);
        toast.error('Could not connect to live collaboration. Check the Ably secret and project sharing.');
      }
    };
    void connect();
    return () => {
      active = false;
      channelRef.current = null;
      if (channel) void channel.presence.leave().catch(() => {});
      if (client) void client.close();
      setPeers({});
    };
  }, [projectId, shared, user?.id, user?.firstName]);

  useEffect(() => {
    localStorage.setItem(dataKey(projectId), JSON.stringify(doc));
    drive.touch(projectId, doc.title || 'Untitled canvas');
    if (remoteUpdate.current) { remoteUpdate.current = false; return; }
    if (channelRef.current) void channelRef.current.publish('canvas:update', doc).catch(error => console.error('Canvas broadcast failed', error));
  }, [doc, projectId]);

  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => setDoc(d => ({ ...d, items: d.items.map(i => i.id === drag.id ? { ...i, x: Math.max(12, e.clientX / scale - drag.dx), y: Math.max(12, e.clientY / scale - drag.dy) } : i) }));
    const up = () => setDrag(null);
    addEventListener('pointermove', move); addEventListener('pointerup', up);
    return () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); };
  }, [drag, scale]);

  const addProject = (p: Project) => {
    if (existing.has(p.id)) return toast.info('That project is already on this canvas.');
    const n = doc.items.length;
    setDoc(d => ({ ...d, items: [...d.items, { id: uid(), type: 'project', title: p.name, projectId: p.id, x: 70 + (n % 3) * 310, y: 70 + Math.floor(n / 3) * 230, color: COLORS[n % COLORS.length] }] }));
    setAdding(false);
  };
  const addNote = () => {
    const n = doc.items.length;
    setDoc(d => ({ ...d, items: [...d.items, { id: uid(), type: 'note', title: note.trim() || 'New idea', body: 'Double-click this note to edit its text.', x: 90 + (n % 3) * 310, y: 90 + Math.floor(n / 3) * 230, color: '#493b1b' }] }));
    setNote(''); setAdding(false);
  };
  const openProject = (item: Item) => {
    const p = projects.find(x => x.id === item.projectId);
    if (!p) return toast.error('This project is no longer in your Drive.');
    const paths: Record<string, string> = { website: '/builder', slides: '/studio/slides', poster: '/studio/poster', video: '/studio/video', whiteboard: '/studio/whiteboard', canvas: '/canvas', tool: '/tools' };
    void nav({ href: `${paths[p.kind] || '/studio'}?p=${p.id}` });
  };

  return <div className="mx-auto max-w-[1600px] px-3 py-5 sm:px-6">
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="mr-auto min-w-0"><p className="text-[11px] font-semibold uppercase tracking-[.2em] text-primary">Prismatix · Universal workspace</p><input value={doc.title} onChange={e => setDoc(d => ({ ...d, title: e.target.value }))} className="mt-1 w-full max-w-lg bg-transparent text-2xl font-semibold tracking-tight outline-none sm:text-3xl" aria-label="Canvas name" /><p className="mt-1 text-xs text-muted-foreground">Bring projects, ideas and references together on one infinite-feeling canvas.</p></div>
      <ProjectVersionHistory projectId={projectId} />
      <button onClick={() => setAdding(v => !v)} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus size={16}/> Add to canvas</button>
      <div className="flex items-center rounded-xl border border-border bg-card/70 p-1"><button aria-label="Zoom out" onClick={() => setScale(s => Math.max(.55, s - .1))} className="rounded-lg p-2 hover:bg-accent"><ZoomOut size={16}/></button><span className="w-12 text-center text-xs tabular-nums">{Math.round(scale * 100)}%</span><button aria-label="Zoom in" onClick={() => setScale(s => Math.min(1.5, s + .1))} className="rounded-lg p-2 hover:bg-accent"><ZoomIn size={16}/></button></div>
    </div>
    {adding && <div className="mb-4 grid gap-3 rounded-2xl border border-primary/30 bg-card/90 p-4 md:grid-cols-[1fr_1fr]">
      <div><h3 className="mb-2 text-sm font-semibold">Add an existing project</h3><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter your projects…" className="mb-2 h-9 w-full rounded-lg border border-border bg-background px-3 text-sm outline-none"/><div className="flex max-h-40 flex-wrap gap-2 overflow-auto">{projects.filter(p => p.id !== projectId && !existing.has(p.id) && p.name.toLowerCase().includes(search.toLowerCase())).map(p => <button key={p.id} onClick={() => addProject(p)} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs hover:border-primary/50"><FolderOpen size={13}/>{p.name}</button>)}</div>{projects.length === 1 && <p className="text-xs text-muted-foreground">Create another project in Studio to link it here.</p>}</div>
      <div><h3 className="mb-2 text-sm font-semibold">Add an idea or reference</h3><div className="flex gap-2"><input value={note} onChange={e => setNote(e.target.value)} onKeyDown={e => e.key === 'Enter' && addNote()} placeholder="Write a note or idea…" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 text-sm outline-none"/><button onClick={addNote} className="rounded-lg bg-primary px-3 text-primary-foreground"><FilePlus2 size={16}/></button></div><p className="mt-2 text-xs text-muted-foreground">Notes can be edited directly on the canvas. Drag cards to arrange your workspace.</p></div>
    </div>}
    <div className="relative min-h-[72vh] overflow-auto rounded-2xl border border-border/70 bg-[#0c111b] shadow-inner" onPointerMove={e => {
      if (!channelRef.current || !user?.id || Date.now() - cursorAt.current < 45) return;
      cursorAt.current = Date.now();
      const rect = e.currentTarget.getBoundingClientRect();
      void channelRef.current.publish('canvas:cursor', { id: user.id, name: user.firstName || 'Collaborator', x: (e.clientX - rect.left + e.currentTarget.scrollLeft) / scale, y: (e.clientY - rect.top + e.currentTarget.scrollTop) / scale });
    }} style={{ backgroundImage: 'radial-gradient(#64748b35 1px, transparent 1px)', backgroundSize: `${22 * scale}px ${22 * scale}px` }}>
      <div className="relative min-h-[72vh] min-w-[900px]" style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: `${100 / scale}%` }}>
        {doc.items.length === 0 && <div className="pointer-events-none absolute inset-0 grid place-items-center"><div className="text-center"><Sparkles className="mx-auto mb-3 text-cyan-300" size={32}/><p className="text-lg font-semibold text-white">Your ideas, all connected.</p><p className="mt-1 text-sm text-slate-400">Add projects and notes to start building your creative workspace.</p></div></div>}
        {Object.entries(peers).map(([peerId, peer]) => <div key={peerId} className="pointer-events-none absolute z-30" style={{ left: peer.x, top: peer.y }}><span className="block h-3 w-3 rounded-full border-2 border-white bg-cyan-400 shadow-lg"/><span className="mt-1 block rounded-md bg-cyan-500 px-2 py-1 text-[10px] font-semibold text-white shadow-lg">{peer.name}</span></div>)}
        {doc.items.map(item => <div key={item.id} onPointerDown={e => { if ((e.target as HTMLElement).closest('button,input,textarea')) return; const r = e.currentTarget.getBoundingClientRect(); setDrag({ id: item.id, dx: e.clientX / scale - item.x, dy: e.clientY / scale - item.y }); e.currentTarget.setPointerCapture?.(e.pointerId); }} style={{ left: item.x, top: item.y, background: item.color, touchAction: 'none' }} className="absolute w-[260px] select-none rounded-2xl border border-white/15 p-4 text-white shadow-2xl">
          <div className="mb-3 flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-lg bg-white/10">{item.type === 'project' ? <FolderOpen size={16}/> : item.type === 'link' ? <Link2 size={16}/> : <MessageSquareText size={16}/>}</span><span className="min-w-0 flex-1 truncate text-[10px] font-semibold uppercase tracking-[.15em] text-white/60">{item.type === 'project' ? 'Linked project' : item.type === 'link' ? 'Reference' : 'Idea note'}</span><button aria-label="Remove from canvas" onClick={() => setDoc(d => ({ ...d, items: d.items.filter(x => x.id !== item.id) }))} className="rounded-md p-1 text-white/60 hover:bg-white/10 hover:text-white"><Trash2 size={14}/></button></div>
          {item.type === 'project' ? <><h3 className="line-clamp-2 text-lg font-semibold">{item.title}</h3><p className="mt-1 text-xs text-white/65">{projects.find(p => p.id === item.projectId)?.kind || 'Project'} · saved in Prismatix Drive</p><button onClick={() => openProject(item)} className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-2 text-xs font-semibold hover:bg-white/25">Open project <ArrowUpRight size={13}/></button></> :
            <><input value={item.title} onChange={e => setDoc(d => ({ ...d, items: d.items.map(x => x.id === item.id ? { ...x, title: e.target.value } : x) }))} className="w-full bg-transparent text-base font-semibold outline-none"/><textarea value={item.body || ''} onChange={e => setDoc(d => ({ ...d, items: d.items.map(x => x.id === item.id ? { ...x, body: e.target.value } : x) }))} rows={4} className="mt-2 w-full resize-y bg-transparent text-xs leading-relaxed text-white/80 outline-none"/></>}
        </div>)}
      </div>
    </div>
    <p className="mt-3 text-xs text-muted-foreground">Changes save automatically to Prismatix Drive. Drag cards to organize them; open linked projects to continue editing in their original tools.</p>
  </div>;
}
