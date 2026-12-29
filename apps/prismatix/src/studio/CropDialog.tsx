import { useRef, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { cn } from '@project/components/lib/utils';
import type { Crop } from './imagefx';

const ASPECTS: [string, number | null][] = [['Free', null], ['1:1', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['16:9', 16 / 9], ['9:16', 9 / 16], ['3:2', 3 / 2]];
const FULL: Crop = { x: 0, y: 0, w: 1, h: 1 };

/** Drag-to-crop dialog. Returns the crop (fractions of the source) and the source's natural size. */
export default function CropDialog({ src, open, initial, onClose, onApply }: { src: string; open: boolean; initial?: Crop; onClose: () => void; onApply: (c: Crop | undefined, nw: number, nh: number) => void }) {
  const [c, setC] = useState<Crop>(initial ?? FULL);
  const [nat, setNat] = useState({ w: 1, h: 1 });
  const [aspect, setAspect] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

  const setAspectRatio = (r: number | null) => {
    setAspect(r); if (!r) return;
    const fr = r * nat.h / nat.w; // crop.w/crop.h in fractions
    let w = c.w, h = w / fr; if (h > 1) { h = 1; w = fr; }
    setC({ x: clamp(c.x, 0, 1 - w), y: clamp(c.y, 0, 1 - h), w, h });
  };

  const drag = (mode: 'move' | 'resize') => (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation();
    const r = box.current!.getBoundingClientRect(); const sx = e.clientX, sy = e.clientY, s = { ...c };
    const mv = (ev: PointerEvent) => {
      const dx = (ev.clientX - sx) / r.width, dy = (ev.clientY - sy) / r.height;
      if (mode === 'move') setC({ ...s, x: clamp(s.x + dx, 0, 1 - s.w), y: clamp(s.y + dy, 0, 1 - s.h) });
      else {
        let w = clamp(s.w + dx, .05, 1 - s.x), h = clamp(s.h + dy, .05, 1 - s.y);
        if (aspect) { const fr = aspect * nat.h / nat.w; h = w / fr; if (s.y + h > 1) { h = 1 - s.y; w = h * fr; } }
        setC({ ...s, w, h });
      }
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  };

  return (
    <Dialog open={open} onOpenChange={o => !o && onClose()}>
      <DialogContent className="max-w-2xl" onKeyDown={e => e.stopPropagation()}>
        <DialogHeader><DialogTitle>Crop image</DialogTitle></DialogHeader>
        <div className="flex flex-wrap gap-1">{ASPECTS.map(([l, r]) => <button key={l} onClick={() => setAspectRatio(r)} className={cn('rounded-md border px-2.5 py-1 text-xs', aspect === r ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>{l}</button>)}</div>
        <div className="grid place-items-center rounded-lg bg-muted/40 p-3">
          <div ref={box} className="relative select-none" style={{ touchAction: 'none' }}>
            <img src={src} alt="" draggable={false} onLoad={e => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} className="block max-h-[55vh] max-w-full" />
            <div className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,.55)]" onPointerDown={drag('move')}
              style={{ left: `${c.x * 100}%`, top: `${c.y * 100}%`, width: `${c.w * 100}%`, height: `${c.h * 100}%`, cursor: 'move' }}>
              <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">{Array.from({ length: 9 }, (_, i) => <div key={i} className="border border-white/25" />)}</div>
              <div onPointerDown={drag('resize')} className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-white bg-primary" />
            </div>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button onClick={() => { onApply(undefined, nat.w, nat.h); onClose(); }} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent">Reset</button>
          <button onClick={() => { onApply(c.w > .995 && c.h > .995 ? undefined : c, nat.w, nat.h); onClose(); }} className="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground">Apply crop</button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
