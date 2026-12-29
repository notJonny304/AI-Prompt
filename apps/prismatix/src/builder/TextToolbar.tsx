import { useEffect, useState } from 'react';
import { Bold, Italic, Underline, Strikethrough, Link2, Eraser, Type, Highlighter, AArrowUp, AArrowDown } from 'lucide-react';

const SIZES = ['0.75em', '0.9em', '1em', '1.25em', '1.5em', '2em', '2.6em'];

function wrapSize(dir: 1 | -1) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return;
  const range = sel.getRangeAt(0);
  const parent = range.commonAncestorContainer.parentElement;
  const cur = parent?.dataset.sz ? SIZES.indexOf(parent.dataset.sz) : 2;
  const next = SIZES[Math.max(0, Math.min(SIZES.length - 1, cur + dir))];
  if (parent?.dataset.sz && parent.textContent === range.toString()) { parent.style.fontSize = next; parent.dataset.sz = next; return; }
  const span = document.createElement('span');
  span.style.fontSize = next; span.dataset.sz = next;
  span.appendChild(range.extractContents());
  range.insertNode(span);
  sel.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(span); sel.addRange(r);
}

/** Floating formatting bar shown above selected text inside the canvas. */
export default function TextToolbar() {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    const onSel = () => {
      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return setPos(null);
      const node = sel.anchorNode?.parentElement?.closest('[contenteditable="true"]');
      if (!node) return setPos(null);
      const r = sel.getRangeAt(0).getBoundingClientRect();
      setPos({ x: Math.max(8, Math.min(window.innerWidth - 400, r.left + r.width / 2 - 190)), y: Math.max(8, r.top - 50) });
    };
    document.addEventListener('selectionchange', onSel);
    return () => document.removeEventListener('selectionchange', onSel);
  }, []);
  if (!pos) return null;
  const ex = (cmd: string, val?: string) => document.execCommand(cmd, false, val);
  const Btn = ({ on, label, children }: { on: () => void; label: string; children: React.ReactNode }) => (
    <button title={label} aria-label={label} onMouseDown={e => { e.preventDefault(); on(); }} className="rounded-md p-1.5 hover:bg-white/10">{children}</button>
  );
  return (
    <div className="fixed z-[60] flex items-center gap-0.5 rounded-xl border border-white/10 bg-[#0d0f16] p-1 text-white shadow-2xl" style={{ left: pos.x, top: pos.y, fontFamily: 'Space Grotesk, sans-serif' }} onMouseDown={e => e.preventDefault()}>
      <Btn label="Bold" on={() => ex('bold')}><Bold size={15} /></Btn>
      <Btn label="Italic" on={() => ex('italic')}><Italic size={15} /></Btn>
      <Btn label="Underline" on={() => ex('underline')}><Underline size={15} /></Btn>
      <Btn label="Strikethrough" on={() => ex('strikeThrough')}><Strikethrough size={15} /></Btn>
      <span className="mx-1 h-5 w-px bg-white/15" />
      <Btn label="Smaller" on={() => wrapSize(-1)}><AArrowDown size={15} /></Btn>
      <Btn label="Bigger" on={() => wrapSize(1)}><AArrowUp size={15} /></Btn>
      <label title="Text color" className="relative cursor-pointer rounded-md p-1.5 hover:bg-white/10"><Type size={15} />
        <input type="color" className="absolute inset-0 cursor-pointer opacity-0" onChange={e => ex('foreColor', e.target.value)} />
      </label>
      <label title="Highlight" className="relative cursor-pointer rounded-md p-1.5 hover:bg-white/10"><Highlighter size={15} />
        <input type="color" defaultValue="#fff59d" className="absolute inset-0 cursor-pointer opacity-0" onChange={e => ex('hiliteColor', e.target.value)} />
      </label>
      <Btn label="Link" on={() => { const u = window.prompt('Link URL', 'https://'); if (u && /^https?:|^mailto:|^#/.test(u)) ex('createLink', u); }}><Link2 size={15} /></Btn>
      <Btn label="Clear formatting" on={() => ex('removeFormat')}><Eraser size={15} /></Btn>
    </div>
  );
}
