import { useState } from 'react';
import { Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { LUTS, NEUTRAL, trackPoint, type Grade, type VClip } from './vclips';

type Props = { clip: VClip; W: number; H: number; onChange: (p: Partial<VClip>) => void; onLive: (p: Partial<VClip>) => void; onCheckpoint: () => void };
const H4 = ({ children }: { children: React.ReactNode }) => <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{children}</h4>;

function Slider({ label, value, min, max, step = 1, onChange, onDown }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; onDown: () => void }) {
  return <label className="block text-xs"><span className="flex justify-between"><span>{label}</span><span className="tabular-nums text-muted-foreground">{value}</span></span>
    <input type="range" min={min} max={max} step={step} value={value} onPointerDown={onDown} onChange={e => onChange(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>;
}

export default function ClipLook({ clip, W, H, onChange, onLive, onCheckpoint }: Props) {
  const g = clip.grade ?? NEUTRAL; const ch = clip.chroma ?? { on: false, color: '#00ff00', tol: 40, soft: 15 }; const m = clip.mask ?? { shape: 'none' as const, size: 1, feather: 0 };
  const G = (p: Partial<Grade>) => onLive({ grade: { ...g, ...p } });
  const [stab, setStab] = useState<number | null>(null);

  const stabilize = async () => {
    if (clip.stabilize) return onChange({ stabilize: false, kf: { ...clip.kf, x: [], y: [] } });
    setStab(0);
    try {
      const [xs, ys] = await trackPoint(clip, .5, .5, W, H, setStab);
      const smooth = (a: { t: number; v: number }[]) => a.map((k, i) => { const w = a.slice(Math.max(0, i - 6), i + 7); return { t: k.t, v: Math.round(w.reduce((n, x) => n + x.v, 0) / w.length - k.v) }; });
      onChange({ stabilize: true, kf: { ...clip.kf, x: smooth(xs).map(k => ({ ...k, v: k.v + clip.base.x })), y: smooth(ys).map(k => ({ ...k, v: k.v + clip.base.y })) } });
      toast.success('Clip stabilized');
    } catch { toast.error('Could not analyse this clip'); }
    setStab(null);
  };

  return (
    <div className="space-y-4">
      {clip.kind !== 'image' && <div className="space-y-1.5"><H4>Stabilization</H4>
        <button onClick={stabilize} disabled={stab !== null} className={cn('flex w-full items-center justify-center gap-1.5 rounded-lg border py-1.5 text-xs', clip.stabilize ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>
          {stab !== null ? <><Loader2 size={12} className="animate-spin" /> Analysing {Math.round(stab * 100)}%</> : <><Sparkles size={12} /> {clip.stabilize ? 'Stabilized (click to undo)' : 'Stabilize shaky clip'}</>}</button>
        <p className="text-[11px] text-muted-foreground">Follows the camera shake and counter-moves the frame, with a slight zoom to hide the edges. Replaces this clip's position keyframes.</p></div>}

      <div className="space-y-2"><H4>Color correction</H4>
        <div className="grid grid-cols-3 gap-1">{Object.entries(LUTS).map(([k, l]) => <button key={k} onClick={() => onChange({ grade: { ...g, lut: k } })} className={cn('rounded-md border px-1 py-1 text-[10px]', g.lut === k ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>{l.label}</button>)}</div>
        <Slider label="Exposure" value={g.exposure} min={-60} max={60} onChange={v => G({ exposure: v })} onDown={onCheckpoint} />
        <Slider label="Contrast" value={g.contrast} min={-60} max={80} onChange={v => G({ contrast: v })} onDown={onCheckpoint} />
        <Slider label="Saturation" value={g.saturation} min={-100} max={100} onChange={v => G({ saturation: v })} onDown={onCheckpoint} />
        <Slider label="Temperature" value={g.temp} min={-100} max={100} onChange={v => G({ temp: v })} onDown={onCheckpoint} />
        <Slider label="Tint" value={g.tint} min={-100} max={100} onChange={v => G({ tint: v })} onDown={onCheckpoint} />
        <button onClick={() => onChange({ grade: NEUTRAL })} className="text-[11px] text-muted-foreground underline">Reset color</button>
      </div>

      <div className="space-y-2"><H4>Green screen (chroma key)</H4>
        <label className="flex items-center justify-between text-xs"><span className="flex items-center gap-2"><input type="checkbox" checked={ch.on} onChange={e => onChange({ chroma: { ...ch, on: e.target.checked } })} /> Remove background color</span>
          <input type="color" value={ch.color} onChange={e => onChange({ chroma: { ...ch, color: e.target.value } })} className="h-6 w-9 bg-transparent" aria-label="Key color" /></label>
        {ch.on && <><Slider label="Tolerance" value={ch.tol} min={5} max={100} onChange={v => onLive({ chroma: { ...ch, tol: v } })} onDown={onCheckpoint} />
          <Slider label="Edge softness" value={ch.soft} min={0} max={60} onChange={v => onLive({ chroma: { ...ch, soft: v } })} onDown={onCheckpoint} /></>}
      </div>

      <div className="space-y-2"><H4>Mask</H4>
        <div className="grid grid-cols-4 gap-1">{(['none', 'circle', 'rounded', 'rect'] as const).map(s => <button key={s} onClick={() => onChange({ mask: { ...m, shape: s } })} className={cn('rounded-md border py-1 text-[10px] capitalize', m.shape === s ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>{s}</button>)}</div>
        {m.shape !== 'none' && <Slider label="Mask size" value={m.size} min={.2} max={1} step={.01} onChange={v => onLive({ mask: { ...m, size: v } })} onDown={onCheckpoint} />}
      </div>
    </div>
  );
}
