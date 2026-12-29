import { useState } from 'react';
import { Crop as CropIcon } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import CropDialog from './CropDialog';
import { IMG_PRESETS, MASKS, imfCss, type Imf } from './imagefx';
import type { El } from './types';

const SLIDERS: [keyof Imf, string, number, number, number, number][] = [
  ['b', 'Bright', 0, 2, .05, 1], ['c', 'Contrast', 0, 2.5, .05, 1], ['s', 'Saturate', 0, 3, .05, 1], ['h', 'Hue', -180, 180, 1, 0], ['g', 'Grayscale', 0, 1, .05, 0], ['sp', 'Sepia', 0, 1, .05, 0], ['i', 'Invert', 0, 1, .05, 0],
];

/** Filters, adjustments, crop and shape mask for images (filters also work on any element). */
export default function ImageFx({ el, u }: { el: El; u: (p: Partial<El>) => void }) {
  const [crop, setCrop] = useState(false);
  const f = el.imf ?? {};
  const isImg = el.type === 'image' && !!el.src;
  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-4 gap-1">{IMG_PRESETS.map(p => {
        const on = JSON.stringify(p.f) === JSON.stringify(f);
        return (
          <button key={p.id} onClick={() => u({ imf: { ...p.f } })} title={p.label} className={cn('overflow-hidden rounded-md border text-[9px]', on ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary/50')}>
            {isImg ? <img src={el.src} alt="" className="aspect-square w-full object-cover" style={{ filter: imfCss(p.f) }} draggable={false} />
              : <div className="aspect-square w-full" style={{ background: 'linear-gradient(135deg,#ff5edb,#ffd166,#5ef0ff)', filter: imfCss(p.f) }} />}
            <span className="block truncate py-0.5">{p.label}</span>
          </button>
        );
      })}</div>
      {SLIDERS.map(([k, label, min, max, step, def]) => (
        <label key={k} className="flex items-center gap-2 text-xs"><span className="w-16 shrink-0 text-muted-foreground">{label}</span>
          <input type="range" min={min} max={max} step={step} value={f[k] ?? def} onChange={e => u({ imf: { ...f, [k]: +e.target.value } })} className="min-w-0 flex-1 accent-[hsl(var(--primary))]" />
          <span className="w-8 text-right tabular-nums text-muted-foreground">{Math.round((f[k] ?? def) * 100) / 100}</span></label>
      ))}
      {el.type === 'image' && <>
        <label className="flex items-center gap-2 text-xs"><span className="w-16 shrink-0 text-muted-foreground">Shape</span>
          <select value={el.mask ?? 'none'} onChange={e => u({ mask: e.target.value })} className="h-7 w-full rounded-md border border-border bg-background/60 px-2 text-xs">{MASKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></label>
        {isImg && <button onClick={() => setCrop(true)} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border py-1.5 text-xs hover:bg-accent"><CropIcon size={13} /> {el.crop ? 'Adjust crop' : 'Crop image'}</button>}
        {crop && <CropDialog open src={el.src} initial={el.crop} onClose={() => setCrop(false)} onApply={(c, nw, nh) => {
          const ar = c ? (c.w * nw) / (c.h * nh) : nw / nh; u({ crop: c, h: Math.round(el.w / ar) });
        }} />}
      </>}
    </div>
  );
}
