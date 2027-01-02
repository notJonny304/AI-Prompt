import { useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { formatDistanceToNow } from 'date-fns';
import { MoreHorizontal, Search, Pencil, Copy, Trash2, FolderOpen, Plus } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { cn } from '@project/components/lib/utils';
import { KINDS, drive, loadData, useDrive, type Kind, type Project } from '../lib/drive';
import ProjectThumb from '../lib/ProjectThumb';

export default function Drive({ query = '', showSearch = true }: { query?: string; showSearch?: boolean }) {
  const list = useDrive();
  const nav = useNavigate();
  const [kind, setKind] = useState<Kind | 'all'>('all');
  const [q, setQ] = useState('');
  const [del, setDel] = useState<Project | null>(null);
  const activeQuery = showSearch ? q : query;
  const shown = list.filter(p => (kind === 'all' || p.kind === kind) && p.name.toLowerCase().includes(activeQuery.toLowerCase())).sort((a, b) => b.updated - a.updated);
  const tabs: (Kind | 'all')[] = ['all', 'slides', 'poster', 'video', 'doc', 'whiteboard', 'animation', 'frame-animation', 'website', 'site', 'tool'];
  return (
    <section className={showSearch ? "mt-14" : "mt-5"}>
      {showSearch && <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h2 className="text-2xl font-semibold tracking-tight">Your projects</h2><p className="text-sm text-muted-foreground">{list.length} project{list.length === 1 ? '' : 's'}</p></div>
        <label className="flex w-full items-center gap-2 rounded-full border border-border bg-card/60 px-4 sm:w-72"><Search size={15} className="text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search projects" className="h-10 min-w-0 flex-1 bg-transparent text-sm focus:outline-none" /></label>
      </div>}
      <div className="mt-4 flex flex-wrap gap-1.5">{tabs.map(t => (
        <button key={t} onClick={() => setKind(t)} className={cn('rounded-full border px-3 py-1 text-xs', kind === t ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>
          {t === 'all' ? 'All' : KINDS[t].label} <span className="opacity-60">{t === 'all' ? list.length : list.filter(p => p.kind === t).length}</span></button>
      ))}</div>
      {shown.length === 0 ? (
        <div className="mt-6 grid place-items-center rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
          <FolderOpen className="mb-2" />{q ? 'No projects match your search.' : 'Nothing here yet.'}
          {kind !== 'all' && !q && <button onClick={() => { const p=drive.create(kind); nav({ href: `${kind === 'animation' ? '/tools/animator' : kind === 'frame-animation' ? '/tools/frame-animator' : KINDS[kind].path}?p=${p.id}` }); }} className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-primary-foreground"><Plus size={14} /> New {KINDS[kind].label.toLowerCase()}</button>}
        </div>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{shown.map(p => <Card key={p.id} p={p} onDelete={() => setDel(p)} />)}</div>
      )}
      <AlertDialog open={!!del} onOpenChange={o => !o && setDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete “{del?.name}”?</AlertDialogTitle><AlertDialogDescription>This project will be permanently removed from your drive.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { if (del) drive.remove(del.id); setDel(null); }}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}

function Card({ p, onDelete }: { p: Project; onDelete: () => void }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(p.name);
  const save = () => { setEditing(false); const n = name.trim(); if (n && n !== p.name) drive.rename(p.id, n); else setName(p.name); };
  return (
    <div className="group overflow-hidden rounded-xl border border-border bg-card/60 transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-xl">
      {p.kind === 'tool' || p.kind === 'animation' || p.kind === 'frame-animation' ? <Link to="/tools/$id" params={{ id: p.kind === 'tool' ? (loadData<{toolId?:string}>(p.id)?.toolId ?? 'interior-3d') : p.kind === 'animation' ? 'animator' : 'frame-animator' }} search={{ p: p.id }} className="block border-b border-border" aria-label={`Open ${p.name}`}><ProjectThumb project={p} /></Link> : <Link to={KINDS[p.kind].path} search={{ p: p.id }} className="block border-b border-border" aria-label={`Open ${p.name}`}><ProjectThumb project={p} /></Link>}
      <div className="flex items-start gap-2 p-3">
        <div className="min-w-0 flex-1">
          {editing ? <input autoFocus value={name} onChange={e => setName(e.target.value)} onBlur={save} onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setName(p.name); setEditing(false); } }} className="w-full rounded border border-primary bg-background px-1.5 py-0.5 text-sm focus:outline-none" />
            : p.kind === 'tool' || p.kind === 'animation' || p.kind === 'frame-animation' ? <Link to="/tools/$id" params={{ id: p.kind === 'tool' ? (loadData<{toolId?:string}>(p.id)?.toolId ?? 'interior-3d') : p.kind === 'animation' ? 'animator' : 'frame-animator' }} search={{ p: p.id }} onDoubleClick={e => { e.preventDefault(); setEditing(true); }} className="block truncate text-sm font-medium">{p.name}</Link> : <Link to={KINDS[p.kind].path} search={{ p: p.id }} onDoubleClick={e => { e.preventDefault(); setEditing(true); }} className="block truncate text-sm font-medium">{p.name}</Link>}
          <p className="mt-0.5 text-[11px] text-muted-foreground"><span className="text-primary">{KINDS[p.kind].label}</span> · edited {formatDistanceToNow(p.updated, { addSuffix: true })}</p>
        </div>
        <DropdownMenu><DropdownMenuTrigger className="rounded-md p-1 text-muted-foreground hover:bg-accent" aria-label="Project options"><MoreHorizontal size={16} /></DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditing(true)}><Pencil size={14} className="mr-2" /> Rename</DropdownMenuItem>
            <DropdownMenuItem onClick={() => drive.duplicate(p.id)}><Copy size={14} className="mr-2" /> Duplicate</DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="text-destructive"><Trash2 size={14} className="mr-2" /> Delete</DropdownMenuItem>
          </DropdownMenuContent></DropdownMenu>
      </div>
    </div>
  );
}
