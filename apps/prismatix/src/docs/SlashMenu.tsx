import { useEffect, useState } from 'react';
import type { Editor } from '@tiptap/react';
import { Heading1, Heading2, Heading3, List, ListOrdered, ListChecks, Quote, SquareCode, Table2, Minus, CalendarDays, Sparkles, Info } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

type Item = { label: string; hint: string; icon: typeof List; run: (e: Editor) => void };
export const slashItems = (onAi: () => void): Item[] => [
  { label: 'Heading 1', hint: 'Big section title', icon: Heading1, run: e => e.chain().focus().setHeading({ level: 1 }).run() },
  { label: 'Heading 2', hint: 'Medium title', icon: Heading2, run: e => e.chain().focus().setHeading({ level: 2 }).run() },
  { label: 'Heading 3', hint: 'Small title', icon: Heading3, run: e => e.chain().focus().setHeading({ level: 3 }).run() },
  { label: 'Bulleted list', hint: 'Simple list', icon: List, run: e => e.chain().focus().toggleBulletList().run() },
  { label: 'Numbered list', hint: 'Ordered steps', icon: ListOrdered, run: e => e.chain().focus().toggleOrderedList().run() },
  { label: 'Checklist', hint: 'Tasks with checkboxes', icon: ListChecks, run: e => e.chain().focus().toggleTaskList().run() },
  { label: 'Quote', hint: 'Pull quote', icon: Quote, run: e => e.chain().focus().toggleBlockquote().run() },
  { label: 'Callout', hint: 'Highlighted note', icon: Info, run: e => e.chain().focus().insertContent('<blockquote><p>💡 <strong>Note:</strong> </p></blockquote>').run() },
  { label: 'Code block', hint: 'Monospaced code', icon: SquareCode, run: e => e.chain().focus().toggleCodeBlock().run() },
  { label: 'Table', hint: '3 × 3 table', icon: Table2, run: e => e.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { label: 'Divider', hint: 'Horizontal line', icon: Minus, run: e => e.chain().focus().setHorizontalRule().run() },
  { label: "Today's date", hint: new Date().toLocaleDateString(), icon: CalendarDays, run: e => e.chain().focus().insertContent(new Date().toLocaleDateString(undefined, { dateStyle: 'long' })).run() },
  { label: 'Continue with AI', hint: 'Keep writing for me', icon: Sparkles, run: () => onAi() },
];

/** Type "/" anywhere to open a menu of blocks. */
export default function SlashMenu({ editor, onAi }: { editor: Editor; onAi: () => void }) {
  const [idx, setIdx] = useState(0);
  const { from, empty, $from } = editor.state.selection;
  const before = $from.parent.textBetween(0, $from.parentOffset, '\n', ' ');
  const m = empty && editor.isFocused ? before.match(/(?:^|\s)\/([\w ]{0,20})$/) : null;
  const q = m?.[1].toLowerCase() ?? '';
  const items = m ? slashItems(onAi).filter(i => i.label.toLowerCase().includes(q)) : [];
  const open = !!m && items.length > 0;
  useEffect(() => setIdx(0), [q]);
  const choose = (i: Item) => { editor.chain().focus().deleteRange({ from: from - q.length - 1, to: from }).run(); i.run(editor); };
  useEffect(() => {
    if (!open) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') setIdx(x => (x + 1) % items.length);
      else if (e.key === 'ArrowUp') setIdx(x => (x - 1 + items.length) % items.length);
      else if (e.key === 'Enter') choose(items[idx]);
      else if (e.key === 'Escape') editor.chain().focus().insertContent(' ').run();
      else return;
      e.preventDefault(); e.stopPropagation();
    };
    window.addEventListener('keydown', on, true); return () => window.removeEventListener('keydown', on, true);
  });
  if (!open) return null;
  const pos = editor.view.coordsAtPos(from);
  return (
    <div className="fixed z-50 max-h-80 w-64 overflow-auto rounded-xl border border-border bg-popover p-1 shadow-xl" style={{ left: Math.min(pos.left, innerWidth - 270), top: Math.min(pos.bottom + 6, innerHeight - 330) }}>
      <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Insert block</p>
      {items.map((it, i) => (
        <button key={it.label} onMouseDown={e => { e.preventDefault(); choose(it); }} onMouseEnter={() => setIdx(i)}
          className={cn('flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left', i === idx && 'bg-accent')}>
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-border bg-background"><it.icon size={15} /></span>
          <span className="min-w-0"><span className="block text-sm">{it.label}</span><span className="block truncate text-[11px] text-muted-foreground">{it.hint}</span></span>
        </button>
      ))}
    </div>
  );
}
