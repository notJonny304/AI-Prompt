import { forwardRef, useRef } from 'react';
import { useUpload } from 'zitejs/upload';
import { toast } from 'sonner';
import { MousePointer2, PenTool, Type, Shapes, ImagePlus, StickyNote, Loader2, Smile } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@project/components/ui/popover';
import { cn } from '@project/components/lib/utils';
import ElementPicker from './ElementPicker';
import { SHAPES, makeEl, shapeD, solid, type El, type ElType } from './types';

export function useImagePicker() {
  const { upload, isUploading } = useUpload();
  const input = useRef<HTMLInputElement | null>(null);
  const cb = useRef<(url: string, w: number, h: number) => void>(() => {});
  const pick = (fn: (url: string, w: number, h: number) => void) => {
    cb.current = fn;
    if (!input.current) {
      const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*';
      i.onchange = async () => {
        const f = i.files?.[0]; i.value = ''; if (!f) return;
        try {
          const { url } = await upload(f);
          const img = new Image(); img.onload = () => cb.current(url, img.width, img.height); img.onerror = () => cb.current(url, 400, 300); img.src = url;
        } catch { toast.error('Upload failed. Try a smaller image.'); }
      };
      input.current = i;
    }
    input.current.click();
  };
  return { pick, isUploading };
}

export const TEXT_PRESETS: { label: string; p: Partial<El> }[] = [
  { label: 'Title', p: { text: 'Big bold title', size: 96, weight: 700, w: 900, h: 120, font: 'Space Grotesk' } },
  { label: 'Heading', p: { text: 'Add a heading', size: 56, weight: 700, w: 640, h: 72 } },
  { label: 'Body', p: { text: 'Add some body text here. Double-click to edit.', size: 26, weight: 400, w: 520, h: 100 } },
  { label: 'Neon', p: { text: 'NEON', size: 110, weight: 400, w: 520, h: 130, font: 'Bebas Neue', color: '#5ef0ff', glow: 24, align: 'center' } },
  { label: 'Gradient', p: { text: 'Gradient text', size: 80, weight: 700, w: 760, h: 100, gradText: true, fill: { kind: 'linear', a: '#ff5edb', b: '#5ef0ff', angle: 90 } } },
  { label: 'Handwritten', p: { text: 'a little note…', size: 54, weight: 400, w: 520, h: 70, font: 'Caveat', color: '#ffe66d' } },
];

type Props = {
  onAdd: (el: El) => void; center: () => { x: number; y: number };
  tool?: 'select' | 'pen'; setTool?: (t: 'select' | 'pen') => void; pen?: { color: string; width: number }; setPen?: (p: { color: string; width: number }) => void;
  notes?: boolean; children?: React.ReactNode;
};

export const Btn = forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }>(({ active, className, ...p }, ref) =>
  <button ref={ref} {...p} className={cn('inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm transition hover:bg-accent disabled:opacity-40', active && 'bg-primary/15 text-primary', className)} />);
Btn.displayName = 'Btn';

export default function AddBar({ onAdd, center, tool, setTool, pen, setPen, notes, children }: Props) {
  const { pick, isUploading } = useImagePicker();
  const at = (w: number, h: number) => { const c = center(); return { x: c.x - w / 2 + (Math.random() - .5) * 40, y: c.y - h / 2 + (Math.random() - .5) * 40 }; };
  const add = (type: ElType, extra: Partial<El> = {}) => { const e = makeEl(type, { x: 0, y: 0 }, extra); const p = at(e.w, e.h); onAdd({ ...e, ...p }); setTool?.('select'); };
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border px-2 py-1.5">
      {setTool && <>
        <Btn active={tool === 'select'} onClick={() => setTool('select')} title="Select & move"><MousePointer2 size={15} /></Btn>
        <Btn active={tool === 'pen'} onClick={() => setTool('pen')} title="Draw"><PenTool size={15} /></Btn>
        {tool === 'pen' && pen && setPen && <span className="flex items-center gap-1.5 px-1">
          <input type="color" value={pen.color} onChange={e => setPen({ ...pen, color: e.target.value })} className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent" />
          <input type="range" min={1} max={30} value={pen.width} onChange={e => setPen({ ...pen, width: +e.target.value })} className="w-20 accent-[hsl(var(--primary))]" />
        </span>}
        <span className="mx-1 h-5 w-px bg-border" />
      </>}
      <Popover><PopoverTrigger asChild><Btn><Type size={15} /> Text</Btn></PopoverTrigger>
        <PopoverContent className="w-56 p-1.5">{TEXT_PRESETS.map(t => (
          <button key={t.label} onClick={() => add('text', t.p)} className="block w-full rounded-md px-3 py-2 text-left hover:bg-accent"
            style={{ fontFamily: `"${t.p.font ?? 'Plus Jakarta Sans'}"`, fontWeight: t.p.weight, color: t.p.gradText ? undefined : t.p.color, fontSize: 16 }}>{t.label}</button>
        ))}</PopoverContent></Popover>
      <Popover><PopoverTrigger asChild><Btn><Shapes size={15} /> Shapes</Btn></PopoverTrigger>
        <PopoverContent className="grid w-60 grid-cols-5 gap-1 p-2">{SHAPES.map(s => (
          <button key={s} title={s} onClick={() => add(s, s === 'line' ? {} : { fill: solid(['#5ef0ff', '#ff5edb', '#ffe66d', '#7cff9b', '#a78bfa'][Math.floor(Math.random() * 5)]) })} className="grid aspect-square place-items-center rounded-md hover:bg-accent">
            <svg width="26" height="26" viewBox="-2 -2 28 28" className="overflow-visible"><path d={shapeD(s, 24, 24, 5)} fill={s === 'line' ? 'none' : 'currentColor'} stroke="currentColor" strokeWidth={s === 'line' ? 3 : 0} /></svg>
          </button>
        ))}</PopoverContent></Popover>
      <Popover><PopoverTrigger asChild><Btn><Smile size={15} /> Elements</Btn></PopoverTrigger>
        <PopoverContent className="w-[360px] p-2"><ElementPicker onPick={(e, src) => add('image', { src, w: 220, h: 220, radius: 0, elName: e.name })} /></PopoverContent></Popover>
      <Btn disabled={isUploading} onClick={() => pick((src, w, h) => { const k = Math.min(1, 520 / Math.max(w, h)); add('image', { src, w: w * k, h: h * k, radius: 12 }); })}>
        {isUploading ? <Loader2 size={15} className="animate-spin" /> : <ImagePlus size={15} />} Image</Btn>
      {notes && <Btn onClick={() => add('rect', { w: 240, h: 240, radius: 6, fill: solid(['#ffe66d', '#ff9ecf', '#9ef0ff', '#b6ff9e'][Math.floor(Math.random() * 4)]), text: 'New note', color: '#1a1a1a', size: 28, font: 'Caveat', shadow: 18, rot: Math.round((Math.random() - .5) * 6) })}><StickyNote size={15} /> Note</Btn>}
      <div className="ml-auto flex flex-wrap items-center gap-1">{children}</div>
    </div>
  );
}
