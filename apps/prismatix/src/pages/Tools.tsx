import { Suspense, useEffect, useRef, useState } from 'react';
import { drive, loadData } from '../lib/drive';
import { Link, useParams } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { Skeleton } from '@project/components/ui/skeleton';
import { TOOLS } from '../lib/toolsList';
import { WipBadge } from '../components/tools/AiWip';
import ProjectVersionHistory from '../components/ProjectVersionHistory';

export default function Tools() {
  const { id } = useParams({ strict: false }) as { id?: string };
  const tool = TOOLS.find(t => t.id === id);
  const [projectId] = useState(() => {
    if (!tool || id === 'animator' || id === 'frame-animator') return null;
    const url = new URL(window.location.href); const requested = url.searchParams.get('p');
    if (requested && drive.list().some(p => p.id === requested && p.kind === 'tool')) {
      const saved = loadData<{toolId?:string;state?:{storage?:Record<string,string>}}>(requested);
      if (saved?.toolId === id) Object.entries(saved?.state?.storage ?? {}).forEach(([key,value]) => { try { localStorage.setItem(key,value); } catch { /* skip oversized cached values */ } });
      return requested;
    }
    if (requested) return null;
    const created = drive.create('tool', { toolId: id, title: tool.name, state: { storage: {}, canvases: [] } }, tool.name);
    url.searchParams.set('p', created.id); window.history.replaceState(window.history.state, '', url.toString());
    return created.id;
  });
  const [projectName, setProjectName] = useState(() => projectId ? (drive.list().find(p => p.id === projectId)?.name ?? tool?.name ?? 'Untitled project') : (tool?.name ?? 'Untitled project'));
  const saveProjectName = () => { if (projectId && projectName.trim()) { const clean = projectName.trim(); drive.rename(projectId, clean); setProjectName(clean); } };
  useEffect(() => {
    if (!projectId || id === 'interior-3d' || id === 'sprite-3d') return;
    const saved = loadData<{toolId?:string;state?:{canvases?:{index:number;image:string;width:number;height:number}[]}}>(projectId);
    const timer = window.setTimeout(() => {
      if (saved?.toolId !== id) return;
      const canvases = Array.from(document.querySelectorAll('canvas'));
      (saved?.state?.canvases ?? []).forEach(item => {
        const canvas = canvases[item.index]; if (!canvas) return;
        const img = new Image(); img.onload = () => { const ctx = canvas.getContext('2d'); if (ctx) { canvas.width=item.width; canvas.height=item.height; ctx.drawImage(img,0,0,item.width,item.height); } }; img.src=item.image;
      });
    }, 500);
    return () => window.clearTimeout(timer);
  }, [projectId,id]);
  useEffect(() => {
    if (!projectId || id === 'interior-3d' || id === 'sprite-3d') return;
    const persist = () => {
      try {
        const storage: Record<string,string> = {};
        for (let i=0;i<localStorage.length;i++) {
          const key=localStorage.key(i);
          if (key && key.startsWith('pmx-') && key !== 'pmx-drive' && !key.startsWith('pmx-proj:')) {
            const value=localStorage.getItem(key); if (value !== null) storage[key]=value;
          }
        }
        const canvases=Array.from(document.querySelectorAll('canvas')).map((canvas,index)=>({index,image:canvas.toDataURL('image/png'),width:canvas.width,height:canvas.height}));
        const key='pmx-proj:'+projectId; const serialized=JSON.stringify({toolId:id,title:projectName,state:{storage,canvases}});
        if(localStorage.getItem(key)!==serialized){localStorage.setItem(key,serialized);drive.touch(projectId,projectName);}
      } catch { /* Some canvases may be tainted by external images; local editor remains usable. */ }
    };
    persist(); const timer=window.setInterval(persist,2000);
    return()=>{window.clearInterval(timer);persist();};
  },[projectId,id,tool?.name,projectName]);
  if (tool) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link to="/tools" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16} /> All tools</Link>
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-3xl font-semibold tracking-tight">{tool.name}</h1>{tool.wip && <WipBadge />}{projectId && <div className="ml-auto flex items-center gap-2"><ProjectVersionHistory projectId={projectId} /><label className="flex items-center gap-2 text-xs text-muted-foreground"><span>Project name</span><input aria-label="Project name" value={projectName} onChange={e=>setProjectName(e.target.value)} onBlur={saveProjectName} onKeyDown={e=>{if(e.key==="Enter"){(e.target as HTMLInputElement).blur();}}} maxLength={80} className="w-44 rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"/></label></div>}</div>
        <p className="mb-6 mt-1 text-muted-foreground">{tool.desc}</p>
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
          <Suspense fallback={<Skeleton className="h-96 w-full" />}><tool.C /></Suspense>
        </div>
      </div>
    );
  }
  const groups = [...new Set(TOOLS.map(t => t.group))];
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Designer <span className="prism-text">tools</span></h1>
      <p className="mt-2 text-muted-foreground">Studios for 3D, motion, pixel art, music, particles and prototyping — plus live design utilities.</p>
      {groups.map(g => (
        <section key={g} className="mt-10">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">{g}</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {TOOLS.filter(t => t.group === g).map(t => (
              <Link key={t.id} to="/tools/$id" params={{ id: t.id }} className={`rounded-xl border bg-card/60 p-5 transition hover:border-primary/50 hover:bg-card ${t.wip ? 'border-dashed border-amber-400/30 opacity-80' : t.featured ? 'border-primary/30 bg-gradient-to-br from-primary/10 to-transparent' : 'border-border'}`}>
                <div className="flex flex-wrap items-center gap-2 font-medium">{t.name}{t.wip && <WipBadge />}</div>
                <div className="mt-1 text-sm text-muted-foreground">{t.desc}</div>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
