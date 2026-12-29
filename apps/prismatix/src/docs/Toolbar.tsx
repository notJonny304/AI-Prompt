import { useState } from 'react';
import type { Editor } from '@tiptap/react';
import { useUpload } from 'zitejs/upload';
import { toast } from 'sonner';
import {
  Undo2, Redo2, Bold, Italic, Underline, Strikethrough, Code, Highlighter, Baseline, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  List, ListOrdered, ListChecks, Quote, SquareCode, Link2, ImagePlus, Table2, Minus, RemoveFormatting, Rows3, Columns3, Trash2, Subscript,
} from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { cn } from '@project/components/lib/utils';
import { DOC_FONTS } from './store';

const Btn = ({ on, active, title, children, disabled }: { on: () => void; active?: boolean; title: string; children: React.ReactNode; disabled?: boolean }) => (
  <button type="button" title={title} aria-label={title} disabled={disabled} onMouseDown={e => e.preventDefault()} onClick={on}
    className={cn('grid h-8 min-w-8 place-items-center rounded-md px-1.5 text-sm transition disabled:opacity-30', active ? 'bg-primary/15 text-primary' : 'text-foreground/80 hover:bg-accent')}>{children}</button>
);
const Sep = () => <span className="mx-1 h-5 w-px shrink-0 bg-border" />;
const SWATCH = ['#1f2330', '#e11d48', '#f97316', '#eab308', '#16a34a', '#0891b2', '#2563eb', '#9333ea', '#db2777', '#ffffff', '#64748b', '#000000'];
const HL = ['#fef08a', '#bbf7d0', '#bae6fd', '#fbcfe8', '#fed7aa', '#ddd6fe'];
const sel = 'h-8 rounded-md border border-border bg-background/60 px-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary';

function Swatches({ colors, onPick, onClear, label }: { colors: string[]; onPick: (c: string) => void; onClear: () => void; label: string }) {
  return (
    <div className="space-y-2">
      <p className="text-xs font-medium">{label}</p>
      <div className="grid grid-cols-6 gap-1.5">{colors.map(c => <button key={c} onClick={() => onPick(c)} className="h-6 w-6 rounded-md ring-1 ring-border transition hover:scale-110" style={{ background: c }} aria-label={c} />)}</div>
      <div className="flex items-center gap-2"><input type="color" onChange={e => onPick(e.target.value)} className="h-7 w-10 cursor-pointer rounded border border-border" /><button onClick={onClear} className="text-xs text-muted-foreground hover:text-foreground">Clear</button></div>
    </div>
  );
}

export default function Toolbar({ editor }: { editor: Editor }) {
  const { upload, isUploading } = useUpload();
  const [href, setHref] = useState('');
  const c = () => editor.chain().focus();
  const block = editor.isActive('heading', { level: 1 }) ? 'h1' : editor.isActive('heading', { level: 2 }) ? 'h2' : editor.isActive('heading', { level: 3 }) ? 'h3' : 'p';
  const font = (editor.getAttributes('textStyle').fontFamily as string | undefined)?.replace(/"/g, '') ?? '';
  const size = (editor.getAttributes('textStyle').fontSize as string | undefined)?.replace('px', '') ?? '';
  const addImage = () => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
    i.onchange = async () => { const f = i.files?.[0]; if (!f) return; try { const { url } = await upload(f); c().setImage({ src: url, alt: f.name }).run(); } catch { toast.error('Image upload failed'); } };
    i.click();
  };
  const inTable = editor.isActive('table');
  return (
    <div className="flex flex-wrap items-center gap-0.5">
      <Btn title="Undo (Ctrl+Z)" on={() => c().undo().run()} disabled={!editor.can().undo()}><Undo2 size={16} /></Btn>
      <Btn title="Redo (Ctrl+Y)" on={() => c().redo().run()} disabled={!editor.can().redo()}><Redo2 size={16} /></Btn>
      <Sep />
      <select aria-label="Text style" value={block} className={sel} onChange={e => { const v = e.target.value; v === 'p' ? c().setParagraph().run() : c().setHeading({ level: +v[1] as 1 | 2 | 3 }).run(); }}>
        <option value="p">Normal text</option><option value="h1">Heading 1</option><option value="h2">Heading 2</option><option value="h3">Heading 3</option>
      </select>
      <select aria-label="Font" value={font} className={cn(sel, 'w-28')} onChange={e => (e.target.value ? c().setFontFamily(e.target.value).run() : c().unsetFontFamily().run())}>
        <option value="">Doc font</option>{DOC_FONTS.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}
      </select>
      <input aria-label="Font size" list="pmx-sizes" value={size} placeholder="16" className={cn(sel, 'w-12 text-center')}
        onChange={e => { const n = parseInt(e.target.value); n > 0 ? c().setFontSize(`${Math.min(n, 120)}px`).run() : c().unsetFontSize().run(); }} />
      <datalist id="pmx-sizes">{[10, 12, 14, 16, 18, 22, 28, 36, 48, 72].map(n => <option key={n} value={n} />)}</datalist>
      <Sep />
      <Btn title="Bold (Ctrl+B)" on={() => c().toggleBold().run()} active={editor.isActive('bold')}><Bold size={16} /></Btn>
      <Btn title="Italic (Ctrl+I)" on={() => c().toggleItalic().run()} active={editor.isActive('italic')}><Italic size={16} /></Btn>
      <Btn title="Underline (Ctrl+U)" on={() => c().toggleUnderline().run()} active={editor.isActive('underline')}><Underline size={16} /></Btn>
      <Btn title="Strikethrough" on={() => c().toggleStrike().run()} active={editor.isActive('strike')}><Strikethrough size={16} /></Btn>
      <Btn title="Inline code" on={() => c().toggleCode().run()} active={editor.isActive('code')}><Code size={16} /></Btn>
      <Popover><PopoverTrigger asChild><button title="Text color" onMouseDown={e => e.preventDefault()} className="grid h-8 w-8 place-items-center rounded-md hover:bg-accent"><Baseline size={16} style={{ color: editor.getAttributes('textStyle').color }} /></button></PopoverTrigger>
        <PopoverContent className="w-56"><Swatches label="Text color" colors={SWATCH} onPick={col => c().setColor(col).run()} onClear={() => c().unsetColor().run()} /></PopoverContent></Popover>
      <Popover><PopoverTrigger asChild><button title="Highlight" onMouseDown={e => e.preventDefault()} className={cn('grid h-8 w-8 place-items-center rounded-md hover:bg-accent', editor.isActive('highlight') && 'text-primary')}><Highlighter size={16} /></button></PopoverTrigger>
        <PopoverContent className="w-56"><Swatches label="Highlight" colors={HL} onPick={col => c().setHighlight({ color: col }).run()} onClear={() => c().unsetHighlight().run()} /></PopoverContent></Popover>
      <Sep />
      {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight], ['justify', AlignJustify]] as const).map(([a, I]) => (
        <Btn key={a} title={`Align ${a}`} on={() => c().setTextAlign(a).run()} active={editor.isActive({ textAlign: a })}><I size={16} /></Btn>))}
      <Sep />
      <Btn title="Bulleted list" on={() => c().toggleBulletList().run()} active={editor.isActive('bulletList')}><List size={16} /></Btn>
      <Btn title="Numbered list" on={() => c().toggleOrderedList().run()} active={editor.isActive('orderedList')}><ListOrdered size={16} /></Btn>
      <Btn title="Checklist" on={() => c().toggleTaskList().run()} active={editor.isActive('taskList')}><ListChecks size={16} /></Btn>
      <Btn title="Quote" on={() => c().toggleBlockquote().run()} active={editor.isActive('blockquote')}><Quote size={16} /></Btn>
      <Btn title="Code block" on={() => c().toggleCodeBlock().run()} active={editor.isActive('codeBlock')}><SquareCode size={16} /></Btn>
      <Sep />
      <Popover onOpenChange={o => o && setHref((editor.getAttributes('link').href as string) ?? '')}>
        <PopoverTrigger asChild><button title="Link" onMouseDown={e => e.preventDefault()} className={cn('grid h-8 w-8 place-items-center rounded-md hover:bg-accent', editor.isActive('link') && 'text-primary')}><Link2 size={16} /></button></PopoverTrigger>
        <PopoverContent className="w-72 space-y-2">
          <form onSubmit={e => { e.preventDefault(); const u = href.trim(); if (!u) c().unsetLink().run(); else c().extendMarkRange('link').setLink({ href: /^https?:|^mailto:/.test(u) ? u : `https://${u}` }).run(); }} className="flex gap-1.5">
            <input autoFocus value={href} onChange={e => setHref(e.target.value)} placeholder="Paste a link" className={cn(sel, 'flex-1')} />
            <button className="rounded-md bg-primary px-2.5 text-xs text-primary-foreground">Apply</button>
          </form>
          {editor.isActive('link') && <button onClick={() => c().unsetLink().run()} className="text-xs text-destructive">Remove link</button>}
        </PopoverContent>
      </Popover>
      <Btn title="Insert image" on={addImage} disabled={isUploading}><ImagePlus size={16} /></Btn>
      <Btn title="Insert table" on={() => c().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}><Table2 size={16} /></Btn>
      <Btn title="Divider" on={() => c().setHorizontalRule().run()}><Minus size={16} /></Btn>
      <Btn title="Clear formatting" on={() => c().unsetAllMarks().clearNodes().run()}><RemoveFormatting size={16} /></Btn>
      {inTable && <><Sep />
        <Btn title="Add row" on={() => c().addRowAfter().run()}><Rows3 size={16} /></Btn>
        <Btn title="Add column" on={() => c().addColumnAfter().run()}><Columns3 size={16} /></Btn>
        <Btn title="Delete row" on={() => c().deleteRow().run()}><Subscript size={16} /></Btn>
        <Btn title="Delete table" on={() => c().deleteTable().run()}><Trash2 size={16} /></Btn></>}
    </div>
  );
}
