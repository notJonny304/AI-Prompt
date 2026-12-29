import { useMemo, useState } from 'react';
import { LayoutTemplate } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { Thumb } from './ElView';
import type { Scene } from './types';

type Item = { name: string; topic: string; scene: Scene; count?: number };

/** Visual template browser: live thumbnails of each design, grouped by topic. */
export default function TemplateGallery({ items, W, H, onPick, btnClass, label = 'Templates' }: { items: () => Item[]; W: number; H: number; onPick: (i: number) => void; btnClass: string; label?: string }) {
  const [open, setOpen] = useState(false);
  const list = useMemo(() => (open ? items() : []), [open, items]);
  const tw = W >= H ? 240 : 170;
  return (
    <>
      <button className={btnClass} onClick={() => setOpen(true)}><LayoutTemplate size={14} /> {label}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85vh] max-w-5xl overflow-y-auto">
          <DialogHeader><DialogTitle>Pick a template</DialogTitle></DialogHeader>
          <p className="-mt-2 text-xs text-muted-foreground">Templates replace the current design. You can undo with Ctrl+Z.</p>
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(auto-fill, minmax(${tw}px, 1fr))` }}>
            {list.map((t, i) => (
              <button key={t.name} onClick={() => { onPick(i); setOpen(false); }} className="group space-y-1.5 text-left">
                <div className="overflow-hidden rounded-lg ring-1 ring-border transition group-hover:-translate-y-0.5 group-hover:ring-2 group-hover:ring-primary"><Thumb scene={t.scene} W={W} H={H} width={tw} /></div>
                <div className="flex items-baseline justify-between gap-2"><span className="truncate text-sm font-medium">{t.name}</span><span className="shrink-0 text-[10px] uppercase tracking-wider text-muted-foreground">{t.topic}{t.count ? ` · ${t.count}` : ''}</span></div>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
