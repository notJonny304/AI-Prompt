import { useState } from 'react';
import { FileText, Plus, Copy, Trash2, Pencil } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import type { SitePage } from './store';

type Props = {
  pages: SitePage[]; active: string;
  onSwitch: (id: string) => void; onAdd: () => void; onRename: (id: string, name: string) => void;
  onDuplicate: (id: string) => void; onDelete: (id: string) => void;
};

export default function PageTabs({ pages, active, onSwitch, onAdd, onRename, onDuplicate, onDelete }: Props) {
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-1 overflow-x-auto border-b border-border bg-background/40 px-2 py-1.5">
      {pages.map(p => (
        <div key={p.id} className={cn('group flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs', p.id === active ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-accent')}>
          <FileText size={12} />
          {editing === p.id ? (
            <input autoFocus defaultValue={p.name} className="w-24 bg-transparent outline-none"
              onBlur={e => { onRename(p.id, e.target.value.trim() || p.name); setEditing(null); }}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === 'Escape') (e.target as HTMLInputElement).blur(); }} />
          ) : (
            <button onClick={() => onSwitch(p.id)} onDoubleClick={() => setEditing(p.id)} className="max-w-[9rem] truncate">{p.name}</button>
          )}
          {p.id === active && editing !== p.id && (
            <span className="flex items-center gap-0.5 opacity-70">
              <button onClick={() => setEditing(p.id)} title="Rename page" className="p-0.5 hover:text-foreground"><Pencil size={11} /></button>
              <button onClick={() => onDuplicate(p.id)} title="Duplicate page" className="p-0.5 hover:text-foreground"><Copy size={11} /></button>
              {pages.length > 1 && <button onClick={() => onDelete(p.id)} title="Delete page" className="p-0.5 hover:text-destructive"><Trash2 size={11} /></button>}
            </span>
          )}
        </div>
      ))}
      <button onClick={onAdd} className="inline-flex shrink-0 items-center gap-1 rounded-md border border-dashed border-border px-2 py-1 text-xs text-muted-foreground hover:border-primary hover:text-primary">
        <Plus size={12} /> New page
      </button>
    </div>
  );
}
