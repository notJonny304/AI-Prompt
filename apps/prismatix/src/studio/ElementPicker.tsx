import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { ELEMENTS, ELEMENT_CATS, elementSrc, type ElementDef } from './elements';

/** Searchable, categorized grid of built-in graphic elements. */
export default function ElementPicker({ onPick }: { onPick: (e: ElementDef, src: string) => void }) {
  const [cat, setCat] = useState<string>('All');
  const [q, setQ] = useState('');
  const list = useMemo(() => ELEMENTS.filter(e => (cat === 'All' || e.cat === cat) && (!q || `${e.name} ${e.cat}`.toLowerCase().includes(q.toLowerCase()))), [cat, q]);
  const srcs = useMemo(() => new Map(list.map(e => [e.id, elementSrc(e)])), [list]);
  return (
    <div className="flex h-[420px] w-full flex-col gap-2">
      <label className="flex items-center gap-1.5 rounded-md border border-border px-2"><Search size={13} className="text-muted-foreground" />
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.stopPropagation()} placeholder={`Search ${ELEMENTS.length} elements…`} className="h-8 min-w-0 flex-1 bg-transparent text-xs outline-none" /></label>
      <div className="flex flex-wrap gap-1">{['All', ...ELEMENT_CATS].map(c => (
        <button key={c} onClick={() => setCat(c)} className={cn('rounded-full border px-2 py-0.5 text-[10px]', cat === c ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground hover:bg-accent')}>{c}</button>))}</div>
      <div className="grid flex-1 auto-rows-min grid-cols-6 gap-1 overflow-y-auto pr-1">
        {list.map(e => (
          <button key={e.id} title={e.name} onClick={() => onPick(e, srcs.get(e.id)!)} className="grid aspect-square place-items-center rounded-md p-1 transition hover:scale-110 hover:bg-accent">
            <img src={srcs.get(e.id)} alt={e.name} className="h-full w-full object-contain" loading="lazy" draggable={false} />
          </button>
        ))}
        {!list.length && <p className="col-span-6 py-8 text-center text-xs text-muted-foreground">Nothing matches “{q}”.</p>}
      </div>
    </div>
  );
}
