import { useEffect, useRef, useState } from 'react';
import { Plus, Trash2, Play, Pencil, Copy, Link2, Download, Smartphone, Monitor, Tablet, Undo2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

type Kind = 'navbar' | 'heading' | 'text' | 'button' | 'image' | 'input' | 'card' | 'list' | 'toggle' | 'avatar' | 'tabs' | 'icon' | 'divider' | 'video' | 'chart';
type El = { id: string; kind: Kind; x: number; y: number; w: number; h: number; label: string; link?: string };
type Screen = { id: string; name: string; els: El[] };
const DEF: Record<Kind, [number, number, string]> = {
  navbar: [360, 52, 'Logo · Home · About · Contact'], heading: [260, 40, 'Big headline'], text: [280, 60, 'Body copy goes here and wraps onto more lines.'], button: [140, 44, 'Get started'],
  image: [280, 160, 'Image'], input: [280, 44, 'Email address'], card: [160, 180, 'Card title'], list: [280, 130, 'List item'], toggle: [60, 32, ''], avatar: [56, 56, ''],
  tabs: [300, 40, 'Tab one · Tab two · Tab three'], icon: [36, 36, ''], divider: [300, 2, ''], video: [300, 170, 'Video'], chart: [280, 160, 'Chart'],
};
const DEVICES = { phone: [375, 720], tablet: [768, 900], desktop: [1200, 760] } as const;
const uid = () => Math.random().toString(36).slice(2, 8);
const KEY = 'pmx-wireframes';
const seed = (): Screen[] => { const a = uid(), b = uid(); return [
  { id: a, name: 'Home', els: [{ id: uid(), kind: 'navbar', x: 8, y: 8, w: 359, h: 52, label: DEF.navbar[2] }, { id: uid(), kind: 'image', x: 16, y: 80, w: 343, h: 180, label: 'Hero image' }, { id: uid(), kind: 'heading', x: 16, y: 280, w: 300, h: 40, label: 'Design faster' }, { id: uid(), kind: 'text', x: 16, y: 328, w: 330, h: 60, label: 'Sketch screens, link them and click through your prototype.' }, { id: uid(), kind: 'button', x: 16, y: 404, w: 160, h: 44, label: 'Sign up →', link: b }] },
  { id: b, name: 'Sign up', els: [{ id: uid(), kind: 'heading', x: 16, y: 60, w: 300, h: 40, label: 'Create account' }, { id: uid(), kind: 'input', x: 16, y: 120, w: 343, h: 44, label: 'Email' }, { id: uid(), kind: 'input', x: 16, y: 176, w: 343, h: 44, label: 'Password' }, { id: uid(), kind: 'button', x: 16, y: 240, w: 343, h: 48, label: 'Create account' }, { id: uid(), kind: 'text', x: 16, y: 300, w: 200, h: 24, label: '← Back home', link: a }] },
]; };

function Render({ el }: { el: El }) {
  const box = 'h-full w-full border-2 border-dashed border-zinc-400/70';
  switch (el.kind) {
    case 'navbar': return <div className="flex h-full w-full items-center justify-between rounded-md border-2 border-zinc-500 bg-zinc-100 px-3 text-xs font-semibold text-zinc-700"><span className="h-5 w-5 rounded bg-zinc-400" />{el.label}</div>;
    case 'heading': return <div className="h-full w-full text-2xl font-extrabold leading-tight text-zinc-800">{el.label}</div>;
    case 'text': return <div className="h-full w-full text-sm leading-snug text-zinc-500">{el.label}</div>;
    case 'button': return <div className="grid h-full w-full place-items-center rounded-lg bg-zinc-800 text-sm font-semibold text-white">{el.label}</div>;
    case 'input': return <div className="flex h-full w-full items-center rounded-lg border-2 border-zinc-400 bg-white px-3 text-sm text-zinc-400">{el.label}</div>;
    case 'image': case 'video': case 'chart': return <div className={cn(box, 'relative grid place-items-center rounded-lg bg-zinc-200 text-xs font-medium text-zinc-500')}><svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none"><line x1="0" y1="0" x2="100%" y2="100%" stroke="#a1a1aa" /><line x1="100%" y1="0" x2="0" y2="100%" stroke="#a1a1aa" /></svg><span className="relative rounded bg-zinc-200 px-1">{el.kind === 'video' ? '▶ ' : el.kind === 'chart' ? '📊 ' : ''}{el.label}</span></div>;
    case 'card': return <div className="flex h-full w-full flex-col gap-2 rounded-xl border-2 border-zinc-400 bg-white p-2"><div className="flex-1 rounded bg-zinc-200" /><div className="text-xs font-bold text-zinc-700">{el.label}</div><div className="h-2 w-3/4 rounded bg-zinc-300" /></div>;
    case 'list': return <div className="flex h-full w-full flex-col justify-around">{[0, 1, 2].map(i => <div key={i} className="flex items-center gap-2"><span className="h-6 w-6 rounded-full bg-zinc-300" /><span className="text-xs text-zinc-600">{el.label} {i + 1}</span></div>)}</div>;
    case 'toggle': return <div className="flex h-full w-full items-center rounded-full bg-zinc-800 p-1"><span className="ml-auto aspect-square h-full rounded-full bg-white" /></div>;
    case 'avatar': return <div className="h-full w-full rounded-full border-2 border-zinc-400 bg-zinc-300" />;
    case 'tabs': return <div className="flex h-full w-full items-end gap-4 border-b-2 border-zinc-300 text-xs font-semibold text-zinc-500">{el.label.split('·').map((t, i) => <span key={i} className={cn('pb-2', i === 0 && 'border-b-2 border-zinc-800 text-zinc-800')}>{t.trim()}</span>)}</div>;
    case 'icon': return <div className="grid h-full w-full place-items-center rounded-md bg-zinc-300 text-zinc-600">★</div>;
    case 'divider': return <div className="h-full w-full bg-zinc-300" />;
  }
}

export default function Wireframe() {
  const [screens, setScreens] = useState<Screen[]>(() => { try { return JSON.parse(localStorage.getItem(KEY)!) ?? seed(); } catch { return seed(); } });
  const [cur, setCur] = useState(screens[0].id); const [sel, setSel] = useState<string | null>(null);
  const [device, setDevice] = useState<keyof typeof DEVICES>('phone'); const [play, setPlay] = useState(false); const [snap, setSnap] = useState(true);
  const [anim, setAnim] = useState(0); const hist = useRef<Screen[][]>([]);
  const S = screens.find(s => s.id === cur) ?? screens[0]; const E = S.els.find(e => e.id === sel);
  const [W, H] = DEVICES[device];
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(screens)); }, [screens]);

  const save = (next: Screen[]) => { hist.current.push(screens); if (hist.current.length > 60) hist.current.shift(); setScreens(next); };
  const updEl = (id: string, p: Partial<El>, record = false) => { const n = screens.map(s => s.id === S.id ? { ...s, els: s.els.map(e => e.id === id ? { ...e, ...p } : e) } : s); record ? save(n) : setScreens(n); };
  const add = (k: Kind) => { const [w, h, label] = DEF[k]; const el = { id: uid(), kind: k, x: 16, y: 16 + (S.els.length * 24) % (H - 200), w: Math.min(w, W - 32), h, label }; save(screens.map(s => s.id === S.id ? { ...s, els: [...s.els, el] } : s)); setSel(el.id); };
  const del = () => { if (!sel) return; save(screens.map(s => s.id === S.id ? { ...s, els: s.els.filter(e => e.id !== sel) } : s)); setSel(null); };
  const go = (id: string) => { setCur(id); setAnim(a => a + 1); };
  const q = (n: number) => snap ? Math.round(n / 8) * 8 : Math.round(n);

  const drag = (e: React.PointerEvent, el: El, resize: boolean) => {
    if (play) { if (el.link) go(el.link); return; }
    e.stopPropagation(); setSel(el.id); hist.current.push(screens);
    const sx = e.clientX, sy = e.clientY, o = { ...el };
    const mv = (ev: PointerEvent) => { const dx = ev.clientX - sx, dy = ev.clientY - sy; updEl(el.id, resize ? { w: Math.max(16, q(o.w + dx)), h: Math.max(2, q(o.h + dy)) } : { x: q(o.x + dx), y: q(o.y + dy) }); };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  };
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.target as HTMLElement).tagName === 'INPUT' || play) return; if ((e.key === 'Delete' || e.key === 'Backspace') && sel) del(); if ((e.metaKey || e.ctrlKey) && e.key === 'z') { const p = hist.current.pop(); if (p) setScreens(p); }
      if (E && e.key.startsWith('Arrow')) { e.preventDefault(); const d = e.shiftKey ? 8 : 1; updEl(E.id, { x: E.x + (e.key === 'ArrowRight' ? d : e.key === 'ArrowLeft' ? -d : 0), y: E.y + (e.key === 'ArrowDown' ? d : e.key === 'ArrowUp' ? -d : 0) }); } };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });
  const exportHtml = () => {
    const pages = screens.map(s => `<section id="s-${s.id}" class="scr" style="position:relative;width:${W}px;height:${H}px;background:#fafafa;font-family:system-ui">${s.els.map(e => `<div ${e.link ? `onclick="show('${e.link}')" ` : ''}style="position:absolute;left:${e.x}px;top:${e.y}px;width:${e.w}px;height:${e.h}px;${e.link ? 'cursor:pointer;' : ''}border:2px ${e.kind === 'button' ? 'solid' : 'dashed'} #999;border-radius:8px;background:${e.kind === 'button' ? '#27272a;color:#fff' : '#f4f4f5;color:#52525b'};display:grid;place-items:center;font-size:13px">${e.label || e.kind}</div>`).join('')}</section>`).join('');
    const html = `<!doctype html><html><head><title>Prototype</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#18181b}.scr{display:none;box-shadow:0 20px 60px #0008;border-radius:20px;overflow:hidden}.scr.on{display:block}</style></head><body>${pages}<script>function show(id){document.querySelectorAll('.scr').forEach(function(s){s.classList.toggle('on',s.id==='s-'+id)})}show('${screens[0].id}')</script></body></html>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'prototype.html'; a.click();
  };
  const b = 'inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs transition hover:border-primary/60';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => { setPlay(p => !p); setSel(null); }} className={cn('inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold', play ? 'bg-[#2ef2c4] text-black' : 'bg-primary text-primary-foreground')}>{play ? <><Pencil size={14} /> Back to editing</> : <><Play size={14} /> Prototype mode</>}</button>
        {([['phone', Smartphone], ['tablet', Tablet], ['desktop', Monitor]] as const).map(([d, I]) => <button key={d} onClick={() => setDevice(d)} className={cn('rounded-lg border p-1.5', device === d ? 'border-primary text-primary' : 'border-border')}><I size={15} /></button>)}
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={snap} onChange={e => setSnap(e.target.checked)} /> Snap to 8px</label>
        <button onClick={() => { const p = hist.current.pop(); if (p) setScreens(p); }} className={b}><Undo2 size={12} /> Undo</button>
        <button onClick={exportHtml} className={cn(b, 'ml-auto')}><Download size={12} /> Export clickable HTML</button>
      </div>
      <div className="grid gap-3 lg:grid-cols-[170px_1fr_230px]">
        <div className="space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Screens</div>
          {screens.map(s => <div key={s.id} onClick={() => go(s.id)} className={cn('group flex cursor-pointer items-center gap-1 rounded-lg border px-2 py-1.5 text-xs', s.id === cur ? 'border-primary bg-primary/10' : 'border-border')}>
            <input value={s.name} onChange={e => setScreens(sc => sc.map(x => x.id === s.id ? { ...x, name: e.target.value } : x))} className="min-w-0 flex-1 bg-transparent outline-none" />
            <button onClick={e => { e.stopPropagation(); const c = { ...s, id: uid(), name: s.name + ' copy', els: s.els.map(x => ({ ...x, id: uid() })) }; save([...screens, c]); }} className="opacity-50 hover:opacity-100"><Copy size={11} /></button>
            {screens.length > 1 && <button onClick={e => { e.stopPropagation(); const n = screens.filter(x => x.id !== s.id); save(n); if (cur === s.id) setCur(n[0].id); }} className="opacity-50 hover:text-destructive hover:opacity-100"><Trash2 size={11} /></button>}
          </div>)}
          <button onClick={() => { const s = { id: uid(), name: `Screen ${screens.length + 1}`, els: [] }; save([...screens, s]); go(s.id); }} className={cn(b, 'w-full justify-center')}><Plus size={12} /> New screen</button>
          {!play && <><div className="pt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Components</div>
            <div className="grid grid-cols-2 gap-1">{(Object.keys(DEF) as Kind[]).map(k => <button key={k} onClick={() => add(k)} className="rounded-md border border-border px-1.5 py-1 text-[11px] capitalize hover:border-primary/60">{k}</button>)}</div></>}
        </div>
        <div className="min-w-0 overflow-auto rounded-xl border border-border bg-[radial-gradient(#ffffff14_1px,transparent_1px)] [background-size:16px_16px] p-6">
          <div key={anim} onPointerDown={() => setSel(null)} className="relative mx-auto origin-top animate-[pmxwf_.35s_ease] overflow-hidden rounded-[22px] bg-zinc-50 shadow-2xl ring-8 ring-zinc-900" style={{ width: W, height: H, zoom: device === 'desktop' ? .62 : device === 'tablet' ? .7 : 1 }}>
            {!play && snap && <div className="pointer-events-none absolute inset-0 [background-image:linear-gradient(#0000000a_1px,transparent_1px),linear-gradient(90deg,#0000000a_1px,transparent_1px)] [background-size:8px_8px]" />}
            {S.els.map(el => (
              <div key={el.id} onPointerDown={e => drag(e, el, false)} className={cn('absolute select-none', play ? (el.link ? 'cursor-pointer transition hover:scale-[1.02] hover:ring-2 hover:ring-sky-400/60' : '') : 'cursor-move', !play && sel === el.id && 'outline outline-2 outline-offset-2 outline-sky-500')} style={{ left: el.x, top: el.y, width: el.w, height: el.h }}>
                <Render el={el} />
                {!play && el.link && <span className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-sky-500 text-white"><Link2 size={11} /></span>}
                {!play && sel === el.id && <span onPointerDown={e => drag(e, el, true)} className="absolute -bottom-1.5 -right-1.5 h-3 w-3 cursor-nwse-resize rounded-sm border-2 border-sky-500 bg-white" />}
              </div>))}
          </div>
          <style>{`@keyframes pmxwf{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:none}}`}</style>
        </div>
        <div className="space-y-2 text-xs">
          {E && !play ? <>
            <div className="font-semibold capitalize">{E.kind}</div>
            <label className="block text-muted-foreground">Label<input value={E.label} onChange={e => updEl(E.id, { label: e.target.value })} className="mt-1 w-full rounded-md border border-border bg-transparent px-2 py-1 text-foreground" /></label>
            <div className="grid grid-cols-2 gap-1.5">{(['x', 'y', 'w', 'h'] as const).map(k => <label key={k} className="text-muted-foreground">{k.toUpperCase()}<input type="number" value={E[k]} onChange={e => updEl(E.id, { [k]: +e.target.value })} className="mt-0.5 w-full rounded border border-border bg-transparent px-1.5 py-0.5 text-foreground" /></label>)}</div>
            <label className="block text-muted-foreground">On click, go to<select value={E.link ?? ''} onChange={e => updEl(E.id, { link: e.target.value || undefined }, true)} className="mt-1 w-full rounded-md border border-border bg-card px-2 py-1 text-foreground"><option value="">Nothing</option>{screens.filter(s => s.id !== S.id).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
            <div className="flex gap-1.5"><button onClick={() => updEl(E.id, { x: Math.round((W - E.w) / 2) }, true)} className={b}>Center</button><button onClick={() => updEl(E.id, { x: 16, w: W - 32 }, true)} className={b}>Full width</button></div>
            <button onClick={del} className={cn(b, 'text-destructive')}><Trash2 size={12} /> Delete</button>
          </> : <p className="text-muted-foreground">{play ? 'Click linked elements to move between screens, just like the real app would.' : 'Add components, drag to move, use the corner handle to resize, and link buttons to other screens. Arrow keys nudge; Delete removes.'}</p>}
        </div>
      </div>
    </div>
  );
}
