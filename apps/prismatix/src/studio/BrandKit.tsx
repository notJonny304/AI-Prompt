import { useEffect, useState } from 'react';
import { Palette, Plus, Trash2, Type, Shuffle, Bookmark } from 'lucide-react';
import { toast } from 'sonner';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@project/components/ui/sheet';
import { uid, type El, type Scene } from './types';

export type Kit = { colors: string[]; fonts: string[]; titles: { id: string; name: string; el: El }[]; transitions: { id: string; name: string; tr: Pick<Scene, 'transition' | 'trDur' | 'trEase'> }[] };
const KEY = 'pmx-brandkit';
const EMPTY: Kit = { colors: ['#ff5edb', '#5ef0ff', '#fde68a', '#0d0f17'], fonts: ['Space Grotesk', 'Inter'], titles: [], transitions: [] };
export const PRESET_MIME = 'application/x-pmx-preset';

function useKit() {
  const [kit, setKit] = useState<Kit>(() => { try { return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? '') }; } catch { return EMPTY; } });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(kit)); }, [kit]);
  return [kit, setKit] as const;
}

type Props = {
  open: boolean; onOpenChange: (o: boolean) => void; selected?: El; scene: Scene;
  onPatchEl: (p: Partial<El>) => void; onAddEl: (el: El) => void; onTransition: (t: Kit['transitions'][0]['tr']) => void;
};
const H = ({ icon: I, children }: { icon: typeof Type; children: React.ReactNode }) => <h4 className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground"><I size={12} />{children}</h4>;

export default function BrandKit({ open, onOpenChange, selected, scene, onPatchEl, onAddEl, onTransition }: Props) {
  const [kit, setKit] = useKit(); const [font, setFont] = useState('');
  const isText = selected?.type === 'text';
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-80 space-y-5 overflow-y-auto">
        <SheetHeader><SheetTitle className="flex items-center gap-2"><Bookmark size={16} /> Presets & brand kit</SheetTitle></SheetHeader>
        <p className="text-xs text-muted-foreground">Click to apply to the selected item, or drag titles onto the canvas. Saved in this browser.</p>
        <section><H icon={Palette}>Brand colors</H>
          <div className="flex flex-wrap gap-1.5">{kit.colors.map((c, i) => (
            <button key={i} title={selected ? 'Apply to selected' : c} onClick={() => selected ? onPatchEl(isText ? { color: c } : { fill: { kind: 'solid', a: c, b: c, angle: 135 } }) : toast('Select an element first')}
              onContextMenu={e => { e.preventDefault(); setKit(k => ({ ...k, colors: k.colors.filter((_, j) => j !== i) })); }} className="h-8 w-8 rounded-lg ring-1 ring-border" style={{ background: c }} />))}
            <label className="grid h-8 w-8 cursor-pointer place-items-center rounded-lg border border-dashed border-border" title="Add color"><Plus size={13} />
              <input type="color" className="sr-only" onChange={e => setKit(k => ({ ...k, colors: [...k.colors, e.target.value] }))} /></label>
          </div><p className="mt-1 text-[10px] text-muted-foreground">Right-click a swatch to remove it.</p></section>
        <section><H icon={Type}>Brand fonts</H>
          <div className="space-y-1">{kit.fonts.map((f, i) => (
            <div key={i} className="flex items-center gap-1"><button onClick={() => isText ? onPatchEl({ font: f }) : toast('Select a text element first')} className="flex-1 rounded-md border border-border px-2 py-1 text-left text-sm hover:bg-accent" style={{ fontFamily: f }}>{f}</button>
              <button onClick={() => setKit(k => ({ ...k, fonts: k.fonts.filter((_, j) => j !== i) }))} className="p-1 text-muted-foreground hover:text-destructive" aria-label="Remove font"><Trash2 size={12} /></button></div>))}
            <form onSubmit={e => { e.preventDefault(); if (font.trim()) { setKit(k => ({ ...k, fonts: [...k.fonts, font.trim()] })); setFont(''); } }} className="flex gap-1">
              <input value={font} onChange={e => setFont(e.target.value)} placeholder="Google font name" className="h-8 min-w-0 flex-1 rounded-md border border-border bg-transparent px-2 text-xs" /><button className="rounded-md border border-border px-2 text-xs">Add</button></form>
          </div></section>
        <section><H icon={Type}>Title animations</H>
          <button disabled={!isText} onClick={() => selected && setKit(k => ({ ...k, titles: [...k.titles, { id: uid(), name: selected.text.slice(0, 24) || 'Title', el: selected }] }))} className="mb-1.5 w-full rounded-md border border-dashed border-border py-1.5 text-xs disabled:opacity-50">+ Save selected text as preset</button>
          <div className="space-y-1">{kit.titles.map(t => (
            <div key={t.id} draggable onDragStart={e => e.dataTransfer.setData(PRESET_MIME, JSON.stringify(t.el))} className="flex cursor-grab items-center gap-1 rounded-md border border-border px-2 py-1">
              <button onClick={() => onAddEl({ ...t.el, id: uid() })} className="min-w-0 flex-1 truncate text-left text-sm" style={{ fontFamily: t.el.font, color: t.el.color }}>{t.name}</button>
              <span className="text-[10px] text-muted-foreground">{t.el.anim}</span>
              <button onClick={() => setKit(k => ({ ...k, titles: k.titles.filter(x => x.id !== t.id) }))} className="p-1 text-muted-foreground hover:text-destructive" aria-label="Delete"><Trash2 size={12} /></button></div>))}
            {!kit.titles.length && <p className="text-[11px] text-muted-foreground">Select a styled, animated text and save it here.</p>}</div></section>
        <section><H icon={Shuffle}>Transitions</H>
          <button onClick={() => setKit(k => ({ ...k, transitions: [...k.transitions, { id: uid(), name: `${scene.transition}${scene.trDur ? ` ${scene.trDur}s` : ''}`, tr: { transition: scene.transition, trDur: scene.trDur, trEase: scene.trEase } }] }))} className="mb-1.5 w-full rounded-md border border-dashed border-border py-1.5 text-xs">+ Save this frame's transition</button>
          <div className="flex flex-wrap gap-1">{kit.transitions.map(t => (
            <span key={t.id} className="inline-flex items-center gap-1 rounded-full border border-border px-2 py-0.5 text-xs"><button onClick={() => { onTransition(t.tr); toast.success('Transition applied'); }}>{t.name}</button>
              <button onClick={() => setKit(k => ({ ...k, transitions: k.transitions.filter(x => x.id !== t.id) }))} aria-label="Delete"><Trash2 size={10} /></button></span>))}</div></section>
      </SheetContent>
    </Sheet>
  );
}
