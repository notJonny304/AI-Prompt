import AiCreate from '../studio/AiCreate';
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearch } from '@tanstack/react-router';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { TextStyleKit } from '@tiptap/extension-text-style';
import Highlight from '@tiptap/extension-highlight';
import TextAlign from '@tiptap/extension-text-align';
import { TaskList, TaskItem } from '@tiptap/extension-list';
import { TableKit } from '@tiptap/extension-table';
import Image from '@tiptap/extension-image';
import Typography from '@tiptap/extension-typography';
import { Placeholder, CharacterCount } from '@tiptap/extensions';
import { ArrowLeft, Search, Download, Maximize2, Minimize2, PanelLeft, ListTree, Settings2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { cn } from '@project/components/lib/utils';
import { DOC_FONTS, PAPERS, WIDTHS, useDocs, type Doc, type Paper, type Width } from '../docs/store';
import { FONTS_HREFS } from '../studio/types';
import Toolbar from '../docs/Toolbar';
import SlashMenu from '../docs/SlashMenu';
import AiMenu, { useAi } from '../docs/AiMenu';
import { FindBar, Outline, Stats } from '../docs/Panels';
import DocList from '../docs/DocList';
import DriveAssetPicker from '../studio/DriveAssetPicker';

export default function Docs() {
  const { docs, setDocs, update } = useDocs();
  const [activeId, setActiveId] = useState(() => { const p = new URLSearchParams(window.location.search).get('p'); return docs.some(d => d.id === p) ? p! : docs[0].id; });
  const search = useSearch({ strict: false }) as { p?: string };
  useEffect(() => { if (search.p && docs.some(d => d.id === String(search.p))) setActiveId(String(search.p)); }, [search.p]);
  const doc = docs.find(d => d.id === activeId) ?? docs[0];
  const [side, setSide] = useState(true);
  const [listWidth, setListWidth] = useState(256);
  const [focus, setFocus] = useState(false);
  useEffect(() => { dispatchEvent(new CustomEvent('pmx-doc-open', { detail: doc.id })); }, [doc.id]);
  return (
    <div className={cn('mx-auto max-w-[1700px] px-3 pb-6 pt-2 sm:px-6', focus && 'fixed inset-0 z-[90] max-w-none bg-background p-0 sm:px-0')}>
      {FONTS_HREFS.map(href => <link key={href} rel="stylesheet" href={href} />)}
      <div className={cn('relative flex h-[calc(100dvh-6rem)] min-h-[560px] overflow-hidden rounded-2xl border border-border bg-card/70 shadow-2xl backdrop-blur', focus && 'h-[100dvh] rounded-none border-0')}>
        {side && !focus && listWidth > 0 && <DocList width={listWidth} docs={docs} setDocs={setDocs} active={doc.id} open={setActiveId} onClose={() => setSide(false)} />}
        <DocEditor key={doc.id} doc={doc} update={p => update(doc.id, p)} side={side} toggleSide={() => setSide(!side)} focus={focus} setFocus={setFocus} />
      </div>
    </div>
  );
}

function download(name: string, data: string, type: string) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type })); a.download = name; a.click();
}
const page = (doc: Doc, html: string) => `<!doctype html><html><head><meta charset="utf-8"><title>${doc.title.replace(/</g, '&lt;')}</title>${FONTS_HREFS.map(href => `<link rel="stylesheet" href="${href}">`).join('')}<style>body{font-family:"${doc.font}",system-ui,sans-serif;max-width:760px;margin:48px auto;padding:0 24px;line-height:1.65;color:#1f2330}img{max-width:100%}table{border-collapse:collapse;width:100%}td,th{border:1px solid #cbd5e1;padding:6px 10px;text-align:left}th{background:#f1f5f9}blockquote{border-left:3px solid #0891b2;margin:0;padding:4px 16px;color:#475569}pre{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px}ul[data-type=taskList]{list-style:none;padding-left:4px}ul[data-type=taskList] li{display:flex;gap:8px}mark{border-radius:3px;padding:0 2px}</style></head><body>${html}</body></html>`;

function DocEditor({ doc, update, side, toggleSide, focus, setFocus }: { doc: Doc; update: (p: Partial<Doc>) => void; side: boolean; toggleSide: () => void; focus: boolean; setFocus: (f: boolean) => void }) {
  const [find, setFind] = useState(false);
  const [outline, setOutline] = useState(true);
  const [outlineWidth, setOutlineWidth] = useState(224);
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ link: { openOnClick: false, autolink: true } }), TextStyleKit, Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }), TaskList, TaskItem.configure({ nested: true }), TableKit.configure({ table: { resizable: true } }),
      Image.configure({ allowBase64: true }), Typography, CharacterCount, Placeholder.configure({ placeholder: ({ node }) => (node.type.name === 'heading' ? 'Heading' : "Type '/' for blocks, or just start writing…") }),
    ],
    content: doc.html,
    shouldRerenderOnTransaction: true,
    onUpdate: ({ editor: e }) => update({ html: e.getHTML() }),
  });
  // Show edits from collaborators without losing the cursor.
  useEffect(() => {
    if (!editor || doc.html === editor.getHTML()) return;
    const { from, to } = editor.state.selection;
    editor.commands.setContent(doc.html, { emitUpdate: false });
    const max = editor.state.doc.content.size;
    editor.commands.setTextSelection({ from: Math.min(from, max), to: Math.min(to, max) });
  }, [doc.html, editor]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f') { e.preventDefault(); setFind(true); } if (e.key === 'Escape' && focus) setFocus(false); };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [focus, setFocus]);
  if (!editor) return null;
  return <EditorBody editor={editor} doc={doc} update={update} side={side} toggleSide={toggleSide} focus={focus} setFocus={setFocus} find={find} setFind={setFind} outline={outline} setOutline={setOutline} outlineWidth={outlineWidth} setOutlineWidth={setOutlineWidth} />;
}

type BodyProps = { editor: Editor; doc: Doc; update: (p: Partial<Doc>) => void; side: boolean; toggleSide: () => void; focus: boolean; setFocus: (f: boolean) => void; find: boolean; setFind: (f: boolean) => void; outline: boolean; setOutline: (o: boolean) => void; outlineWidth: number; setOutlineWidth: (w: number) => void };

function EditorBody({ editor, doc, update, side, toggleSide, focus, setFocus, find, setFind, outline, setOutline, outlineWidth, setOutlineWidth }: BodyProps) {
  const ai = useAi(editor);
  const paper = PAPERS[doc.paper];
  const iconBtn = 'grid h-8 w-8 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground';
  const paperStyle = useMemo(() => ({ background: paper.bg, color: paper.fg, fontFamily: `"${doc.font}", system-ui, sans-serif`, backgroundImage: paper.extra, backgroundSize: paper.extra ? '24px 24px' : undefined, maxWidth: WIDTHS[doc.width] }), [paper, doc.font, doc.width]);
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="flex flex-wrap items-center gap-1.5 border-b border-border px-2 py-2">
        {!focus && <Link to="/studio" className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"><ArrowLeft size={15} /> Studio</Link>}
        {!focus && <button onClick={toggleSide} className={iconBtn} title="Documents" aria-label="Toggle documents"><PanelLeft size={16} className={side ? 'text-primary' : ''} /></button>}
        <input value={doc.title} onChange={e => update({ title: e.target.value })} aria-label="Document title" className="min-w-0 flex-1 rounded-md bg-transparent px-2 py-1 text-base font-semibold hover:bg-accent/50 focus:bg-accent/50 focus:outline-none" />
        <button onClick={() => setFind(!find)} className={iconBtn} title="Find & replace (Ctrl+F)"><Search size={16} /></button>
        <button onClick={() => setOutline(!outline)} className={cn(iconBtn, 'hidden xl:grid')} title="Outline"><ListTree size={16} className={outline ? 'text-primary' : ''} /></button>
        <label className="hidden items-center gap-1 text-[10px] text-muted-foreground xl:flex">Outline width <input aria-label="Outline sidebar width" type="range" min={0} max={480} step={4} value={outlineWidth} onChange={e => setOutlineWidth(+e.target.value)} className="w-20 accent-[hsl(var(--primary))]" />{outlineWidth}px</label>
        <DropdownMenu><DropdownMenuTrigger className={iconBtn} title="Page setup"><Settings2 size={16} /></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            <DropdownMenuLabel>Paper</DropdownMenuLabel>
            {(Object.keys(PAPERS) as Paper[]).map(p => <DropdownMenuItem key={p} onClick={() => update({ paper: p })}><span className="mr-2 h-4 w-4 rounded ring-1 ring-border" style={{ background: PAPERS[p].bg }} />{PAPERS[p].label}{doc.paper === p && ' ✓'}</DropdownMenuItem>)}
            <DropdownMenuSeparator /><DropdownMenuLabel>Page width</DropdownMenuLabel>
            {(Object.keys(WIDTHS) as Width[]).map(w => <DropdownMenuItem key={w} onClick={() => update({ width: w })} className="capitalize">{w}{doc.width === w && ' ✓'}</DropdownMenuItem>)}
            <DropdownMenuSeparator /><DropdownMenuLabel>Document font</DropdownMenuLabel>
            {DOC_FONTS.map(f => <DropdownMenuItem key={f} onClick={() => update({ font: f })} style={{ fontFamily: f }}>{f}{doc.font === f && ' ✓'}</DropdownMenuItem>)}
          </DropdownMenuContent></DropdownMenu>
        <button onClick={() => setFocus(!focus)} className={iconBtn} title={focus ? 'Exit focus mode (Esc)' : 'Focus mode'}>{focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
        <DropdownMenu><DropdownMenuTrigger className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border px-2.5 text-xs hover:bg-accent"><Download size={14} /> Export</DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => { const w = open('', '_blank'); if (!w) return; w.document.write(page(doc, editor.getHTML())); w.document.close(); setTimeout(() => w.print(), 600); }}>PDF (print)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => download(`${doc.title}.doc`, page(doc, editor.getHTML()), 'application/msword')}>Word (.doc)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => download(`${doc.title}.html`, page(doc, editor.getHTML()), 'text/html')}>Web page (.html)</DropdownMenuItem>
            <DropdownMenuItem onClick={() => download(`${doc.title}.txt`, editor.getText(), 'text/plain')}>Plain text (.txt)</DropdownMenuItem>
          </DropdownMenuContent></DropdownMenu>
        <DriveAssetPicker onSelect={(src, name) => editor.chain().focus().setImage({ src, alt: name, title: name }).run()} />
        <AiCreate kind="doc" existingContent={editor.getHTML().slice(0, 48000)} onApply={r => {
          if (r.append) editor.chain().focus('end').insertContent(r.html).run();
          else { editor.chain().focus().setContent(r.html, { emitUpdate: true }).run(); update({ title: r.title, ...r.style }); }
        }} />
        <AiMenu editor={editor} ai={ai} />
      </header>
      <div className="overflow-x-auto border-b border-border px-2 py-1"><Toolbar editor={editor} /></div>
      {find && <FindBar editor={editor} onClose={() => setFind(false)} />}
      <div className="flex min-h-0 flex-1">
        <div className="min-w-0 flex-1 overflow-auto bg-[hsl(var(--well))] px-2 py-6 sm:px-8 sm:py-10" onClick={e => e.target === e.currentTarget && editor.chain().focus('end').run()}>
          <div className="pmx-doc mx-auto min-h-[1000px] rounded-sm px-6 py-10 shadow-[0_10px_40px_-10px_rgba(0,0,0,.35)] ring-1 ring-black/5 sm:px-16 sm:py-16" style={paperStyle}>
            <EditorContent editor={editor} />
          </div>
        </div>
        {outline && !focus && outlineWidth > 0 && <aside style={{ width: `min(100%, ${outlineWidth}px)`, flexBasis: `min(100%, ${outlineWidth}px)` }} className="hidden min-w-0 shrink-0 overflow-x-hidden overflow-y-auto border-l border-border p-3 xl:block"><h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Outline</h4><Outline editor={editor} /></aside>}
      </div>
      <footer className="flex items-center justify-between border-t border-border px-3 py-1.5 text-[11px] text-muted-foreground"><Stats editor={editor} /><span>Autosaved · type “/” for blocks</span></footer>
      <SlashMenu editor={editor} onAi={() => ai.run('continue', 'Continue writing')} />
    </div>
  );
}
