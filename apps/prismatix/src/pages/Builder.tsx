import { dataKey, useProjectId } from '../lib/drive';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useUpload } from 'zitejs/upload';
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors, closestCenter, type DragEndEvent, type DragStartEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { Undo2, Redo2, Eye, PenLine, Monitor, Tablet, Smartphone, Code2, Download, FilePlus2, LayoutTemplate, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen, Maximize2, Minimize2, ImagePlus } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import Viewer, { downloadHtml } from '../components/Viewer';
import { BLOCK_MAP, makeBlock, uid, type Page } from '../builder/blocks';
import { SITE_NAV_CSS, BLOCK_CSS, bgCss, exportPage, fontsHref, themeVars } from '../builder/render';
import { usePageStore, setPath, BLANK } from '../builder/store';
import { generateSite } from '../builder/generator';
import CanvasBlock, { EndDrop } from '../builder/CanvasBlock';
import Palette, { ICONS } from '../builder/Palette';
import Inspector from '../builder/Inspector';
import TextToolbar from '../builder/TextToolbar';
import PageTabs from '../builder/PageTabs';
import ProjectVersionHistory from '../components/ProjectVersionHistory';

const DEVICES = [{ id: 'desktop', icon: Monitor, w: '100%' }, { id: 'tablet', icon: Tablet, w: '820px' }, { id: 'mobile', icon: Smartphone, w: '390px' }] as const;
const STARTERS = ['A dark modern SaaS startup with pricing and FAQ', 'A warm cozy restaurant with gallery and booking', 'A minimal designer portfolio with gallery', 'A neon music festival with tickets', 'A playful fitness studio with pricing', 'A luxury travel company with testimonials'];

export default function Builder() {
  const id = useProjectId('website');
  return id ? <BuilderEditor key={id} pkey={dataKey(id)} /> : null;
}

function BuilderEditor({ pkey }: { pkey: string }) {
  const { page, setPage, undo, redo, canUndo, canRedo, updateBlock, pages, activePage, switchPage, addPage, renamePage, duplicatePage, deletePage } = usePageStore(pkey);
  const [sel, setSel] = useState<string | null>(null);
  const [preview, setPreview] = useState(false);
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>('desktop');
  const [left, setLeft] = useState<'add' | 'layers'>('add');
  const [mobilePanel, setMobilePanel] = useState<'canvas' | 'add' | 'edit'>('canvas');
  const [exportOpen, setExportOpen] = useState(false);
  const [confirmNew, setConfirmNew] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [showL, setShowL] = useState(true);
  const [showR, setShowR] = useState(true);
  const [leftWidth, setLeftWidth] = useState(256);
  const [rightWidth, setRightWidth] = useState(320);
  const focus = !showL && !showR;
  const { upload, isUploading } = useUpload();
  const fileRef = useRef<HTMLInputElement>(null);
  const pending = useRef<{ id: string; path: string } | null>(null);
  const pickImage = (id: string, path: string) => { pending.current = { id, path }; fileRef.current?.click(); };
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    const tgt = pending.current ?? (sel ? { id: sel, path: '' } : null);
    if (!f) return;
    try {
      const { url } = await upload(f);
      if (tgt?.path) updateBlock(tgt.id, x => ({ ...x, props: setPath(x.props, tgt.path, url) }));
      else { const b = makeBlock('image', { src: url, caption: '' }); setPage(p => { const blocks = [...p.blocks]; const i = blocks.findIndex(x => x.id === sel); blocks.splice(i >= 0 ? i + 1 : blocks.length, 0, b); return { ...p, blocks }; }); setSel(b.id); }
      toast.success('Image uploaded');
    } catch { toast.error('Upload failed, try a smaller image'); }
    pending.current = null;
  };
  const pageBg = Object.fromEntries(bgCss(page.theme).split(';').filter(Boolean).map(d => { const i = d.indexOf(':'); return [d.slice(0, i).replace(/-([a-z])/g, (_, c) => c.toUpperCase()), d.slice(i + 1)]; }));
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  const selected = page.blocks.find(b => b.id === sel) ?? null;
  const html = useMemo(() => (exportOpen ? exportPage(page, pages) : ''), [exportOpen, page, pages]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      const mod = e.metaKey || e.ctrlKey; const k = e.key.toLowerCase();
      if (mod && (k === 'z' || k === 'y') && !t.closest('input,textarea,select')) {
        e.preventDefault();
        // Commit any in-progress text edit first so it lands in history, then undo/redo it
        const ed = t.closest('[contenteditable="true"]') as HTMLElement | null;
        if (ed) ed.blur();
        setTimeout(() => { if (k === 'y' || e.shiftKey) redo(); else undo(); }, 0);
        return;
      }
      if (t.closest('[contenteditable="true"],input,textarea,select')) return;
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { setPage(p => ({ ...p, blocks: p.blocks.filter(b => b.id !== sel) })); setSel(null); }
      else if (e.key === 'Escape') setSel(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, sel, setPage]);

  const add = (type: string, at?: number) => {
    const b = makeBlock(type);
    setPage(p => { const blocks = [...p.blocks]; blocks.splice(at ?? blocks.length, 0, b); return { ...p, blocks }; });
    setSel(b.id); setMobilePanel('canvas');
    setTimeout(() => document.getElementById(`blk-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
  };
  const onDragStart = (e: DragStartEvent) => setDragging(String(e.active.id));
  const onDragEnd = (e: DragEndEvent) => {
    setDragging(null);
    const a = String(e.active.id); const o = e.over ? String(e.over.id) : null;
    if (!o) return;
    if (a.startsWith('new:')) {
      const idx = o === 'canvas-end' ? undefined : page.blocks.findIndex(b => b.id === o);
      add(a.slice(4), idx === -1 ? undefined : idx);
    } else if (a !== o) {
      setPage(p => { const from = p.blocks.findIndex(b => b.id === a); const to = o === 'canvas-end' ? p.blocks.length - 1 : p.blocks.findIndex(b => b.id === o); return from < 0 || to < 0 ? p : { ...p, blocks: arrayMove(p.blocks, from, to) }; });
    }
  };
  const move = (id: string, dir: -1 | 1) => setPage(p => { const i = p.blocks.findIndex(b => b.id === id); const j = i + dir; return j < 0 || j >= p.blocks.length ? p : { ...p, blocks: arrayMove(p.blocks, i, j) }; });
  const dup = (id: string) => setPage(p => { const i = p.blocks.findIndex(b => b.id === id); const c = { ...structuredClone(p.blocks[i]), id: uid() }; const blocks = [...p.blocks]; blocks.splice(i + 1, 0, c); return { ...p, blocks }; });
  const del = (id: string) => { setPage(p => ({ ...p, blocks: p.blocks.filter(b => b.id !== id) })); setSel(null); };
  const onText = (id: string, path: string, value: string) => {
    const b = page.blocks.find(x => x.id === id); if (!b) return;
    const [k, i, sub] = path.split('.');
    const cur = i === undefined ? b.props[k] : (b.props[k] as Record<string, string>[])[+i]?.[sub];
    if (cur !== value) updateBlock(id, x => ({ ...x, props: setPath(x.props, path, value) }));
  };
  const load = (p: Page) => { setPage(() => p); setSel(null); };

  const PanelLeft = (
    <>
      <div className="flex border-b border-border">{(['add', 'layers'] as const).map(t => <button key={t} onClick={() => setLeft(t)} className={cn('flex-1 py-2.5 text-xs font-medium capitalize', left === t ? 'border-b-2 border-primary text-foreground' : 'text-muted-foreground')}>{t === 'add' ? 'Add sections' : `Layers (${page.blocks.length})`}</button>)}</div>
      {left === 'add' ? <Palette onAdd={t => { const i = page.blocks.findIndex(b => b.id === sel); add(t, i >= 0 ? i + 1 : undefined); }} /> : (
        <div className="space-y-1 p-3">{page.blocks.map((b, i) => { const I = ICONS[b.type]; return (
          <button key={b.id} onClick={() => { setSel(b.id); document.getElementById(`blk-${b.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} className={cn('flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm', sel === b.id ? 'bg-primary/15 text-primary' : 'hover:bg-accent')}>
            <span className="w-4 text-xs text-muted-foreground">{i + 1}</span>{I && <I size={14} />}{BLOCK_MAP[b.type]?.label}</button>); })}</div>
      )}
    </>
  );

  return (
    <div className="mx-auto max-w-[1600px] px-3 pb-6 pt-2 sm:px-6">
    <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
    <div className="relative flex h-[calc(100dvh-6rem)] min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border bg-card/70 text-foreground shadow-2xl backdrop-blur">
      <header className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <button onClick={() => setShowL(v => !v)} className="hidden rounded-md p-2 hover:bg-accent md:block" title={showL ? 'Hide left panel' : 'Show left panel'}>{showL ? <PanelLeftClose size={16} /> : <PanelLeftOpen size={16} />}</button>
        <input value={page.title} onChange={e => setPage(p => ({ ...p, title: e.target.value }))} className="hidden h-8 w-40 rounded-md bg-transparent px-2 text-sm hover:bg-accent focus:bg-accent focus:outline-none md:block" aria-label="Page title" />
        <ProjectVersionHistory projectId={pkey.slice(9)} />
        <div className="hidden items-center gap-2 xl:flex">
          <label className="flex items-center gap-1 text-[10px] text-muted-foreground">Left <input aria-label="Left sidebar width" type="range" min={0} max={520} step={4} value={leftWidth} onChange={e => { const v=+e.target.value; setLeftWidth(v); setShowL(v>0); }} className="w-20 accent-[hsl(var(--primary))]" /><span className="w-8 text-right tabular-nums">{leftWidth}</span></label>
          <label className="flex items-center gap-1 text-[10px] text-muted-foreground">Right <input aria-label="Right sidebar width" type="range" min={0} max={520} step={4} value={rightWidth} onChange={e => { const v=+e.target.value; setRightWidth(v); setShowR(v>0); }} className="w-20 accent-[hsl(var(--primary))]" /><span className="w-8 text-right tabular-nums">{rightWidth}</span></label>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-1.5">
          <button onClick={() => { pending.current = null; fileRef.current?.click(); }} disabled={isUploading || preview} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm hover:bg-accent disabled:opacity-40" title="Upload an image as a new section"><ImagePlus size={14} />{isUploading ? 'Uploading…' : 'Image'}</button>
          <button onClick={() => { setShowL(focus); setShowR(focus); }} className={cn('hidden rounded-md p-2 hover:bg-accent md:block', focus && 'text-primary')} title={focus ? 'Exit full view' : 'Full view: hide both panels'}>{focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
          <button onClick={undo} disabled={!canUndo} className="rounded-md p-2 hover:bg-accent disabled:opacity-30" title="Undo (Ctrl+Z)"><Undo2 size={16} /></button>
          <button onClick={redo} disabled={!canRedo} className="rounded-md p-2 hover:bg-accent disabled:opacity-30" title="Redo (Ctrl+Y)"><Redo2 size={16} /></button>
          <div className="hidden rounded-lg border border-border p-0.5 sm:flex">{DEVICES.map(d => <button key={d.id} onClick={() => setDevice(d.id)} className={cn('rounded-md p-1.5', device === d.id ? 'bg-accent text-primary' : 'text-muted-foreground')} aria-label={d.id}><d.icon size={15} /></button>)}</div>
          <DropdownMenu><DropdownMenuTrigger className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm hover:bg-accent"><LayoutTemplate size={14} /> Starters</DropdownMenuTrigger>
            <DropdownMenuContent align="end">{STARTERS.map((s, i) => <DropdownMenuItem key={s} onClick={() => { load(generateSite(s, i).page); toast.success('Starter loaded. Undo to go back.'); }}>{s}</DropdownMenuItem>)}
              <DropdownMenuItem onClick={() => setConfirmNew(true)}><FilePlus2 size={14} className="mr-2" /> Blank page</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
          <button onClick={() => { setPreview(p => !p); setSel(null); }} className={cn('inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm', preview && 'bg-accent text-primary')}>{preview ? <PenLine size={14} /> : <Eye size={14} />}{preview ? 'Edit' : 'Preview'}</button>
          <button onClick={() => setExportOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm hover:bg-accent"><Code2 size={14} /> Code</button>
          <button onClick={() => downloadHtml(exportPage(page, pages), `${page.title} - ${activePage.name}`)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground"><Download size={14} /> Export</button>
          <button onClick={() => setShowR(v => !v)} className="hidden rounded-md p-2 hover:bg-accent md:block" title={showR ? 'Hide right panel' : 'Show right panel'}>{showR ? <PanelRightClose size={16} /> : <PanelRightOpen size={16} />}</button>
        </div>
      </header>
      {!preview && <PageTabs pages={pages} active={activePage.id} onSwitch={id => { switchPage(id); setSel(null); }} onAdd={() => { addPage(`Page ${pages.length + 1}`); setSel(null); toast.success('Blank page added. Drag sections in to build it.'); }} onRename={renamePage} onDuplicate={duplicatePage} onDelete={id => { deletePage(id); setSel(null); }} />}
      <div className="flex border-b border-border md:hidden">{(['add', 'canvas', 'edit'] as const).map(t => <button key={t} onClick={() => setMobilePanel(t)} className={cn('flex-1 py-2 text-xs capitalize', mobilePanel === t ? 'text-primary' : 'text-muted-foreground')}>{t}</button>)}</div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={onDragStart} onDragEnd={onDragEnd} onDragCancel={() => setDragging(null)}>
        <div className="flex min-h-0 flex-1">
          {!preview && showL && leftWidth > 0 && <aside style={{ width: `min(100%, ${leftWidth}px)`, flexBasis: `min(100%, ${leftWidth}px)` }} className={cn('min-w-0 shrink-0 overflow-x-hidden overflow-y-auto border-r border-border', mobilePanel === 'add' ? 'block' : 'hidden', 'md:block')}>{PanelLeft}</aside>}
          <main className={cn('min-w-0 flex-1 overflow-y-auto bg-[hsl(var(--well))] md:block', mobilePanel === 'canvas' || preview ? 'block' : 'hidden')} onClick={e => { if (e.target === e.currentTarget) setSel(null); }}>
            <div className="mx-auto my-4 overflow-hidden rounded-xl shadow-2xl ring-1 ring-white/10 transition-all duration-500" style={{ width: DEVICES.find(d => d.id === device)!.w, maxWidth: 'calc(100% - 2rem)' }}>
              <link rel="stylesheet" href={fontsHref(page.theme)} />
              <style>{BLOCK_CSS + SITE_NAV_CSS}</style>
              <div className="pw min-h-[60vh]" style={{ ...themeVars(page.theme), ...pageBg } as React.CSSProperties}>
                {pages.length > 1 && <nav className="site-nav"><b>{page.title}</b>{pages.map(p => <a key={p.id} className={p.id === activePage.id ? 'on' : ''} onClick={() => { switchPage(p.id); setSel(null); }}>{p.name}</a>)}</nav>}
                <SortableContext items={page.blocks.map(b => b.id)} strategy={verticalListSortingStrategy}>
                  {page.blocks.map(b => (
                    <div key={b.id} id={`blk-${b.id}`}>
                      <CanvasBlock block={b} selected={sel === b.id} preview={preview} onSelect={id => { setSel(id); }} onText={onText} onMove={move} onDup={dup} onDelete={del} onPad={(id, pad) => updateBlock(id, x => ({ ...x, style: { ...x.style, pad } }))} onImage={pickImage} />
                    </div>
                  ))}
                </SortableContext>
                {!preview && <EndDrop empty={page.blocks.length === 0} />}
              </div>
            </div>
          </main>
          {!preview && showR && rightWidth > 0 && <aside style={{ width: `min(100%, ${rightWidth}px)`, flexBasis: `min(100%, ${rightWidth}px)` }} className={cn('min-w-0 shrink-0 overflow-x-hidden overflow-y-auto border-l border-border', mobilePanel === 'edit' ? 'block' : 'hidden', 'md:block')}><Inspector page={page} selected={selected} setPage={setPage} updateBlock={updateBlock} /></aside>}
        </div>
        <DragOverlay>{dragging?.startsWith('new:') ? <div className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-2xl">+ {BLOCK_MAP[dragging.slice(4)]?.label}</div> : null}</DragOverlay>
      </DndContext>
      {!preview && <TextToolbar />}
      {exportOpen && <Viewer name={page.title} html={html} onClose={() => setExportOpen(false)} />}
      <AlertDialog open={confirmNew} onOpenChange={setConfirmNew}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Clear this page?</AlertDialogTitle><AlertDialogDescription>All sections on "{activePage.name}" will be removed. Use "New page" in the tab bar to add a page instead. You can still undo afterwards.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => load({ ...BLANK, blocks: [] })}>Start blank</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </div>
    </div>
  );
}
