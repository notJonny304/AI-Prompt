import { useState } from 'react';
import { Download, MonitorPlay } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';

export const ASPECTS = { '16:9': [16, 9], '9:16': [9, 16], '1:1': [1, 1], '4:5': [4, 5], '21:9': [21, 9] } as const;
export const RES = { '480p': 480, '720p': 720, '1080p': 1080, '1440p': 1440, '4K': 2160 } as const;
export type ExportOpts = { aspect: keyof typeof ASPECTS; res: keyof typeof RES; fps: number; mbps: number; fit: 'blur' | 'fill' | 'fit' };
export function outSize(o: ExportOpts) { const [a, b] = ASPECTS[o.aspect]; const short = RES[o.res]; return a >= b ? [Math.round(short * a / b / 2) * 2, short] : [short, Math.round(short * b / a / 2) * 2]; }

const Opt = <T extends string | number>({ v, cur, set, children }: { v: T; cur: T; set: (v: T) => void; children: React.ReactNode }) =>
  <button onClick={() => set(v)} className={cn('rounded-lg border px-2.5 py-1.5 text-xs', cur === v ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>{children}</button>;

export default function ExportDialog({ open, onOpenChange, base, onExport }: { open: boolean; onOpenChange: (o: boolean) => void; base: string; onExport: (o: ExportOpts) => void }) {
  const [o, setO] = useState<ExportOpts>({ aspect: (base in ASPECTS ? base : '16:9') as ExportOpts['aspect'], res: '1080p', fps: 30, mbps: 8, fit: 'blur' });
  const S = <K extends keyof ExportOpts>(k: K) => (v: ExportOpts[K]) => setO(x => ({ ...x, [k]: v }));
  const [w, h] = outSize(o);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg space-y-1">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><MonitorPlay size={18} /> Export video</DialogTitle></DialogHeader>
        <p className="text-xs font-medium">Aspect ratio (one-click reframe)</p>
        <div className="flex flex-wrap gap-1.5">{(Object.keys(ASPECTS) as ExportOpts['aspect'][]).map(a => <Opt key={a} v={a} cur={o.aspect} set={S('aspect')}>{a}{a === base ? ' (project)' : ''}</Opt>)}</div>
        {o.aspect !== base && <><p className="pt-2 text-xs font-medium">Reframing</p><div className="flex gap-1.5">
          <Opt v="blur" cur={o.fit} set={S('fit')}>Blurred background</Opt><Opt v="fill" cur={o.fit} set={S('fit')}>Crop to fill</Opt><Opt v="fit" cur={o.fit} set={S('fit')}>Letterbox</Opt></div></>}
        <p className="pt-2 text-xs font-medium">Resolution</p>
        <div className="flex flex-wrap gap-1.5">{(Object.keys(RES) as ExportOpts['res'][]).map(r => <Opt key={r} v={r} cur={o.res} set={S('res')}>{r}</Opt>)}</div>
        <p className="pt-2 text-xs font-medium">Frame rate</p>
        <div className="flex gap-1.5">{[24, 30, 60].map(f => <Opt key={f} v={f} cur={o.fps} set={S('fps')}>{f} fps</Opt>)}</div>
        <label className="block pt-2 text-xs font-medium">Bitrate: {o.mbps} Mbps<input type="range" min={1} max={40} value={o.mbps} onChange={e => S('mbps')(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
        <div className="flex items-center justify-between pt-3"><span className="text-xs text-muted-foreground">{w}×{h} · {o.fps} fps · ~{Math.round(o.mbps * 7.5)} MB/min</span>
          <button onClick={() => { onOpenChange(false); onExport(o); }} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground"><Download size={14} /> Export</button></div>
      </DialogContent>
    </Dialog>
  );
}
