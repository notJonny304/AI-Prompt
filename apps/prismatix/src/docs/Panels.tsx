import { useMemo, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { ChevronDown, ChevronUp, X, Replace } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

export function Outline({ editor }: { editor: Editor }) {
  const heads: { level: number; text: string; pos: number }[] = [];
  editor.state.doc.descendants((n, pos) => { if (n.type.name === 'heading' && n.textContent.trim()) heads.push({ level: n.attrs.level as number, text: n.textContent, pos }); });
  const go = (pos: number) => {
    editor.chain().focus().setTextSelection(pos + 1).run();
    (editor.view.nodeDOM(pos) as HTMLElement | null)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  if (!heads.length) return <p className="text-xs text-muted-foreground">Add headings and they show up here as a clickable outline.</p>;
  return (
    <nav className="space-y-0.5">{heads.map((h, i) => (
      <button key={i} onClick={() => go(h.pos)} className={cn('block w-full truncate rounded-md px-2 py-1 text-left text-xs hover:bg-accent', h.level === 1 ? 'font-semibold' : 'text-muted-foreground')} style={{ paddingLeft: 8 + (h.level - 1) * 12 }}>{h.text}</button>
    ))}</nav>
  );
}

export function Stats({ editor }: { editor: Editor }) {
  const text = editor.state.doc.textContent;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return <span className="tabular-nums">{words.toLocaleString()} words · {text.length.toLocaleString()} chars · {Math.max(1, Math.round(words / 230))} min read</span>;
}

export function FindBar({ editor, onClose }: { editor: Editor; onClose: () => void }) {
  const [q, setQ] = useState(''); const [rep, setRep] = useState(''); const [cur, setCur] = useState(0); const [cs, setCs] = useState(false);
  const docText = editor.state.doc;
  const hits = useMemo(() => {
    const out: { from: number; to: number }[] = []; if (!q) return out;
    const needle = cs ? q : q.toLowerCase();
    docText.descendants((n, pos) => {
      if (!n.isText || !n.text) return;
      const hay = cs ? n.text : n.text.toLowerCase(); let i = hay.indexOf(needle);
      while (i >= 0) { out.push({ from: pos + i, to: pos + i + q.length }); i = hay.indexOf(needle, i + needle.length); }
    });
    return out;
  }, [q, cs, docText]);
  const show = (i: number) => { if (!hits.length) return; const k = (i + hits.length) % hits.length; setCur(k); editor.chain().setTextSelection(hits[k]).scrollIntoView().run(); };
  const replaceOne = () => { const h = hits[cur % hits.length]; if (h) editor.chain().focus().insertContentAt(h, rep).run(); };
  const replaceAll = () => { const tr = editor.state.tr; [...hits].reverse().forEach(h => tr.insertText(rep, h.from, h.to)); editor.view.dispatch(tr); };
  const inp = 'h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2 text-xs focus:outline-none focus:ring-1 focus:ring-primary';
  return (
    <div className="flex flex-wrap items-center gap-1.5 border-b border-border bg-card/80 px-3 py-2 backdrop-blur">
      <input autoFocus value={q} onChange={e => { setQ(e.target.value); setCur(0); }} onKeyDown={e => { if (e.key === 'Enter') show(cur + (e.shiftKey ? -1 : 1)); if (e.key === 'Escape') onClose(); }} placeholder="Find" className={inp} />
      <span className="w-14 text-center text-[11px] tabular-nums text-muted-foreground">{hits.length ? `${(cur % hits.length) + 1}/${hits.length}` : '0/0'}</span>
      <button onClick={() => show(cur - 1)} className="rounded p-1 hover:bg-accent" aria-label="Previous match"><ChevronUp size={15} /></button>
      <button onClick={() => show(cur + 1)} className="rounded p-1 hover:bg-accent" aria-label="Next match"><ChevronDown size={15} /></button>
      <button onClick={() => setCs(!cs)} className={cn('rounded px-1.5 py-1 text-[11px]', cs ? 'bg-primary/15 text-primary' : 'hover:bg-accent')} title="Match case">Aa</button>
      <input value={rep} onChange={e => setRep(e.target.value)} placeholder="Replace with" className={inp} />
      <button onClick={replaceOne} disabled={!hits.length} className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-accent disabled:opacity-40"><Replace size={13} /> Replace</button>
      <button onClick={replaceAll} disabled={!hits.length} className="rounded-md border border-border px-2 py-1 text-xs hover:bg-accent disabled:opacity-40">All</button>
      <button onClick={onClose} className="rounded p-1 hover:bg-accent" aria-label="Close find"><X size={15} /></button>
    </div>
  );
}
