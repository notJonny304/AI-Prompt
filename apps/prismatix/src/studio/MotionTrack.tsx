import { useState } from 'react';
import { Crosshair, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { sourceTime, trackPoint, type KF, type VClip } from './vclips';

type Props = { clip: VClip; others: VClip[]; T: number; W: number; H: number; onApply: (targetId: string, xs: KF[], ys: KF[], startShift: number) => void };

export default function MotionTrack({ clip, others, T, W, H, onApply }: Props) {
  const [pt, setPt] = useState<[number, number] | null>(null); const [target, setTarget] = useState(others[0]?.id ?? '');
  const [busy, setBusy] = useState<number | null>(null);
  if (clip.kind === 'image') return null;
  const local = Math.max(0, Math.min(clip.dur, T - clip.start));
  const run = async () => {
    if (!pt || !target) return; setBusy(0);
    try {
      const [xs, ys] = await trackPoint(clip, pt[0], pt[1], W, H, p => setBusy(p));
      const tgt = others.find(o => o.id === target)!;
      onApply(target, xs, ys, clip.start - tgt.start); toast.success(`"${tgt.name}" now follows the tracked point`);
    } catch { toast.error('Tracking failed for this clip'); }
    setBusy(null);
  };
  return (
    <div className="space-y-2">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Motion tracking</h4>
      <p className="text-[11px] text-muted-foreground">Click the subject to follow, then pick the overlay that should stick to it.</p>
      <div className="relative cursor-crosshair overflow-hidden rounded-md ring-1 ring-border" onClick={e => { const r = e.currentTarget.getBoundingClientRect(); setPt([(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]); }}>
        <video src={`${clip.src}#t=${sourceTime(clip, local).toFixed(2)}`} crossOrigin="anonymous" muted preload="metadata" className="pointer-events-none w-full" />
        {pt && <Crosshair size={20} className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-primary drop-shadow" style={{ left: `${pt[0] * 100}%`, top: `${pt[1] * 100}%` }} />}
      </div>
      {others.length ? <select value={target} onChange={e => setTarget(e.target.value)} className="h-8 w-full rounded-md border border-border bg-transparent px-2 text-xs" aria-label="Overlay to pin">
        {others.map(o => <option key={o.id} value={o.id}>Pin: {o.name}</option>)}</select>
        : <p className="text-[11px] text-muted-foreground">Import an image or video overlay first to pin it here.</p>}
      <button disabled={!pt || !target || busy !== null} onClick={run} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary py-1.5 text-xs font-semibold text-primary-foreground disabled:opacity-50">
        {busy !== null ? <><Loader2 size={13} className="animate-spin" /> Tracking {Math.round(busy * 100)}%</> : <><Crosshair size={13} /> Track &amp; pin</>}</button>
    </div>
  );
}
