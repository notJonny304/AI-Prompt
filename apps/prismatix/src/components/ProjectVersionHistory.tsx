import { useState } from 'react';
import { Clock3, Eye, History, RotateCcw, Save, Trash2, X } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import { drive, type ProjectVersion } from '../lib/drive';

type VersionMeta = Omit<ProjectVersion, 'data'>;
function VersionPreview({ raw }: { raw: string }) {
  let snapshot: Record<string, unknown> = {};
  try { const parsed = JSON.parse(raw); snapshot = parsed && typeof parsed === 'object' ? parsed as Record<string, unknown> : { value: parsed }; }
  catch { return <pre className="max-h-64 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-muted p-3 text-xs">{raw}</pre>; }
  const html = [snapshot.html, snapshot.content, snapshot.code].find(value => typeof value === 'string' && (value as string).toLowerCase().includes('<html')) as string | undefined;
  const title = typeof snapshot.title === 'string' ? snapshot.title : typeof snapshot.name === 'string' ? snapshot.name : 'Project snapshot';
  const image = Object.entries(snapshot).find(([key, value]) => /^(preview|thumbnail|image|cover|poster)(url|src)?$/i.test(key) && typeof value === 'string' && ((value as string).startsWith('http') || (value as string).startsWith('data:image'))) as [string, string] | undefined;
  if (html) return <div className="overflow-hidden rounded-lg border border-border bg-white"><iframe title="Saved version preview" srcDoc={html} sandbox="" className="h-64 w-full bg-white" /></div>;
  return <div className="overflow-hidden rounded-lg border border-border bg-card">
    {image && <img src={image[1]} alt="Saved project preview" className="max-h-48 w-full object-contain bg-muted" />}
    <div className="border-b border-border bg-muted/50 px-3 py-2"><p className="truncate text-sm font-semibold">{title}</p><p className="text-[10px] text-muted-foreground">Saved snapshot preview</p></div>
    <div className="max-h-56 overflow-auto p-3">
      {Object.entries(snapshot).filter(([key]) => !/^(html|content|code|state)$/i.test(key)).slice(0, 12).map(([key, value]) => <div key={key} className="mb-2 last:mb-0"><p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{key}</p><p className="line-clamp-3 break-words text-xs">{typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? String(value) : Array.isArray(value) ? value.length + ' items' : value && typeof value === 'object' ? 'Saved content' : '—'}</p></div>)}
      <details className="mt-3 border-t border-border pt-2"><summary className="cursor-pointer text-[11px] text-muted-foreground">Inspect saved data</summary><pre className="mt-2 max-h-40 overflow-auto whitespace-pre-wrap break-words text-[10px]">{JSON.stringify(snapshot, null, 2)}</pre></details>
    </div>
  </div>;
}

export default function ProjectVersionHistory({ projectId }: { projectId: string }) {
  const [open,setOpen]=useState(false);
  const [versions,setVersions]=useState<VersionMeta[]>([]);
  const [saving,setSaving]=useState(false);
  const [previewId,setPreviewId]=useState<string|null>(null);
  const [previewData,setPreviewData]=useState<string|null>(null);
  const refresh=()=>setVersions(drive.versions(projectId) as VersionMeta[]);
  const show=()=>{refresh();setPreviewId(null);setPreviewData(null);setOpen(true);};
  const save=()=>{
    setSaving(true);
    const ok=drive.saveVersion(projectId);
    setSaving(false);
    if(!ok){toast.error('Could not save a version. This project may be too large for local version storage.');return;}
    refresh();toast.success('Version saved.');
  };
  const togglePreview=(v:VersionMeta)=>{
    if(previewId===v.id){setPreviewId(null);setPreviewData(null);return;}
    const data=drive.versionData(projectId,v.id);
    if(!data){toast.error('This version preview is unavailable.');return;}
    setPreviewId(v.id);setPreviewData(data);
  };
  const restore=(v:VersionMeta)=>{
    if(!window.confirm('Restore this version? Your current project will first be saved as a version.'))return;
    if(!drive.restoreVersion(projectId,v.id)){toast.error('Could not restore this version.');return;}
    window.location.reload();
  };
  return <>
    <button onClick={show} title="Version history" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm hover:bg-accent"><History size={14}/> <span className="hidden sm:inline">History</span></button>
    {open&&<div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm" onMouseDown={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
      <section role="dialog" aria-modal="true" aria-label="Project version history" className="flex max-h-[min(760px,90vh)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
        <header className="flex items-center gap-3 border-b border-border px-4 py-3"><span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><History size={17}/></span><div className="min-w-0 flex-1"><h2 className="text-sm font-semibold">Version history</h2><p className="text-xs text-muted-foreground">Preview or restore an earlier saved state of this project.</p></div><button onClick={()=>setOpen(false)} aria-label="Close" className="rounded-lg p-2 hover:bg-accent"><X size={16}/></button></header>
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3"><p className="text-xs text-muted-foreground">{versions.length} saved {versions.length===1?'version':'versions'}</p><button onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground disabled:opacity-50"><Save size={13}/>{saving?'Saving…':'Save current version'}</button></div>
        <div className="min-h-0 flex-1 overflow-y-auto p-3">
          {versions.length===0?<div className="px-5 py-12 text-center"><Clock3 size={25} className="mx-auto mb-3 text-muted-foreground"/><p className="text-sm font-medium">No versions yet</p><p className="mt-1 text-xs text-muted-foreground">Save a version now. Prismatix also creates recovery points as you work.</p></div>:<div className="space-y-2">{versions.map((v,i)=><div key={v.id} className="rounded-xl border border-border bg-card/60 p-3"><div className="flex items-center gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-accent text-muted-foreground"><Clock3 size={15}/></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{v.label||'Saved version'}{i===0&&<span className="ml-2 text-[10px] font-medium text-primary">LATEST</span>}</p><p className="mt-0.5 text-xs text-muted-foreground">{format(v.created,'MMM d, yyyy · h:mm a')}</p></div><button onClick={()=>togglePreview(v)} aria-expanded={previewId===v.id} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-xs hover:border-primary/50 hover:text-primary"><Eye size={13}/>{previewId===v.id?'Hide preview':'Preview'}</button><button onClick={()=>restore(v)} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border px-2.5 py-2 text-xs hover:border-primary/50 hover:text-primary"><RotateCcw size={13}/>Restore</button><button onClick={()=>{drive.deleteVersion(projectId,v.id);if(previewId===v.id){setPreviewId(null);setPreviewData(null);}refresh();}} aria-label="Delete version" title="Delete version" className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground"><Trash2 size={14}/></button></div>{previewId===v.id&&previewData&&<div className="mt-3 border-t border-border pt-3"><VersionPreview raw={previewData}/></div>}</div>)}</div>}
        </div>
        <footer className="border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">Each version has its own saved snapshot preview. Versions are stored in this browser on this device.</footer>
      </section>
    </div>}
  </>;
}
