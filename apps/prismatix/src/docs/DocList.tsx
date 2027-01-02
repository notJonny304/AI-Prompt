import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Plus, Search, Star, Copy, Trash2, X, FileText } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { cn } from '@project/components/lib/utils';
import { markRemoved } from '../lib/cloud';
import { TEMPLATES, newDoc, type Doc } from './store';

type Props = { docs: Doc[]; setDocs: React.Dispatch<React.SetStateAction<Doc[]>>; active: string; open: (id: string) => void; onClose: () => void; width?: number };

export default function DocList({ docs, setDocs, active, open, onClose, width = 256 }: Props) {
  const [q, setQ] = useState('');
  const [del, setDel] = useState<Doc | null>(null);
  const list = docs.filter(d => d.title.toLowerCase().includes(q.toLowerCase()) || d.html.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => Number(!!b.starred) - Number(!!a.starred) || b.updated - a.updated);
  const create = (t: string) => { const d = newDoc(t); setDocs(ds => [d, ...ds]); open(d.id); };
  return (
    <aside style={{ width: `min(100%, ${width}px)`, flexBasis: `min(100%, ${width}px)` }} className="absolute inset-y-0 left-0 z-20 flex min-w-0 shrink-0 flex-col overflow-x-hidden border-r border-border bg-card md:relative md:bg-card/40">
      <div className="flex items-center gap-1.5 p-2">
        <DropdownMenu><DropdownMenuTrigger className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary text-xs font-medium text-primary-foreground"><Plus size={14} /> New document</DropdownMenuTrigger>
          <DropdownMenuContent>{Object.keys(TEMPLATES).map(t => <DropdownMenuItem key={t} onClick={() => create(t)}>{t}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
        <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent md:hidden" aria-label="Close"><X size={15} /></button>
      </div>
      <label className="mx-2 mb-2 flex items-center gap-1.5 rounded-md border border-border bg-background/60 px-2"><Search size={13} className="text-muted-foreground" />
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search documents" className="h-8 min-w-0 flex-1 bg-transparent text-xs focus:outline-none" /></label>
      <div className="flex-1 space-y-0.5 overflow-auto px-2 pb-2">
        {list.map(d => (
          <div key={d.id} className={cn('group flex items-center gap-2 rounded-lg px-2 py-2', d.id === active ? 'bg-primary/12 ring-1 ring-primary/40' : 'hover:bg-accent')}>
            <button onClick={() => open(d.id)} className="flex min-w-0 flex-1 items-center gap-2 text-left">
              <FileText size={15} className={d.id === active ? 'text-primary' : 'text-muted-foreground'} />
              <span className="min-w-0"><span className="block truncate text-sm">{d.title || 'Untitled'}</span><span className="block text-[10px] text-muted-foreground">{formatDistanceToNow(d.updated, { addSuffix: true })}</span></span>
            </button>
            <div className="flex opacity-0 transition group-hover:opacity-100">
              <button title="Star" onClick={() => setDocs(ds => ds.map(x => (x.id === d.id ? { ...x, starred: !x.starred } : x)))} className="rounded p-1 hover:bg-background"><Star size={12} className={d.starred ? 'fill-amber-400 text-amber-400' : ''} /></button>
              <button title="Duplicate" onClick={() => { const c = { ...d, id: Math.random().toString(36).slice(2, 10), title: `${d.title} (copy)`, updated: Date.now() }; setDocs(ds => [c, ...ds]); open(c.id); }} className="rounded p-1 hover:bg-background"><Copy size={12} /></button>
              <button title="Delete" onClick={() => setDel(d)} className="rounded p-1 hover:bg-background"><Trash2 size={12} /></button>
            </div>
            {d.starred && <Star size={11} className="shrink-0 fill-amber-400 text-amber-400 group-hover:hidden" />}
          </div>
        ))}
        {!list.length && <p className="p-3 text-center text-xs text-muted-foreground">No documents match.</p>}
      </div>
      <AlertDialog open={!!del} onOpenChange={o => !o && setDel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>Delete “{del?.title}”?</AlertDialogTitle><AlertDialogDescription>This document will be permanently deleted. If it was shared with you, you'll just leave it.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (!del) return; markRemoved(`doc_${del.id}`); const rest = docs.filter(x => x.id !== del.id); const next = rest.length ? rest : [newDoc()]; setDocs(next); if (del.id === active) open(next[0].id); setDel(null); }}>Delete</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </aside>
  );
}
