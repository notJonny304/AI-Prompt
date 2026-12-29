import { useState } from 'react';
import ClipLook from './ClipLook';
import MotionTrack from './MotionTrack';
import { Diamond, Trash2, Scissors, VolumeX, Volume2, Unlink, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { KPROPS, PROP_META, valueAt, type KF, type KProp, type VClip } from './vclips';

type Props = {
  clip: VClip; T: number;
  onChange: (patch: Partial<VClip>) => void; onLive: (patch: Partial<VClip>) => void; onCheckpoint: () => void;
  onSplit: () => void; onRipple: () => void; onDetach: () => void;
  W: number; H: number; others: VClip[]; onApplyTrack: (id: string, xs: KF[], ys: KF[], shift: number) => void;
};
const btn = 'flex items-center justify-center gap-1 rounded-lg border border-border px-2 py-1.5 text-xs hover:bg-accent';

export default function ClipInspector({ clip, T, onChange, onLive, onCheckpoint, onSplit, onRipple, onDetach, W, H, others, onApplyTrack }: Props) {
  const [tab, setTab] = useState<'edit' | 'look' | 'track'>('edit');
  const local = Math.round(Math.max(0, Math.min(clip.dur, T - clip.start)) * 100) / 100;
  const inside = T >= clip.start && T <= clip.start + clip.dur;
  const kfAt = (p: KProp) => clip.kf[p]?.find(k => Math.abs(k.t - local) < .05);

  const setVal = (p: KProp, v: number, live: boolean) => {
    const k = clip.kf[p];
    const patch: Partial<VClip> = k?.length
      ? { kf: { ...clip.kf, [p]: [...k.filter(f => Math.abs(f.t - local) >= .05), { t: local, v }].sort((a, b) => a.t - b.t) } }
      : { base: { ...clip.base, [p]: v } };
    (live ? onLive : onChange)(patch);
  };
  const toggleKf = (p: KProp) => {
    const k = clip.kf[p] ?? []; const at = kfAt(p);
    const next = at ? k.filter(f => f !== at) : [...k, { t: local, v: valueAt(clip, p, local) }].sort((a, b) => a.t - b.t);
    onChange({ kf: { ...clip.kf, [p]: next } });
  };

  return (
    <div className="space-y-4 p-3 text-sm">
      <div><h3 className="truncate font-semibold">{clip.name}</h3><p className="text-xs text-muted-foreground">{clip.dur.toFixed(2)}s clip · playhead at {local.toFixed(2)}s inside it</p></div>
      <div className="flex rounded-lg bg-accent/40 p-0.5">{(['edit', 'look', 'track'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={cn('flex-1 rounded-md py-1 text-xs', tab === t ? 'bg-background text-foreground shadow' : 'text-muted-foreground')}>{t === 'edit' ? 'Edit & keys' : t === 'look' ? 'Look' : 'Tracking'}</button>)}</div>
      {tab === 'look' && <ClipLook clip={clip} W={W} H={H} onChange={onChange} onLive={onLive} onCheckpoint={onCheckpoint} />}
      {tab === 'track' && <MotionTrack clip={clip} others={others} T={T} W={W} H={H} onApply={onApplyTrack} />}
      {tab === 'edit' && <>
      <div className="grid grid-cols-2 gap-1.5">
        <button className={btn} onClick={onSplit} disabled={!inside}><Scissors size={12} /> Blade cut</button>
        <button className={btn} onClick={onRipple}><Trash2 size={12} /> Ripple delete</button>
        <button className={btn} onClick={() => onChange({ muted: !clip.muted })}>{clip.muted ? <VolumeX size={12} /> : <Volume2 size={12} />}{clip.muted ? 'Unmute' : 'Mute'}</button>
        <button className={btn} onClick={onDetach} disabled={clip.muted}><Unlink size={12} /> Detach audio</button>
        <button className={btn} onClick={() => onChange({ layer: clip.layer + 1 })}><ChevronUp size={12} /> Layer up</button>
        <button className={btn} onClick={() => onChange({ layer: Math.max(0, clip.layer - 1) })}><ChevronDown size={12} /> Layer down</button>
      </div>
      <p className="text-[11px] text-muted-foreground">Detach audio puts the sound on its own track so you can slide it earlier (J-cut) or later (L-cut) than the picture.</p>
      <div className="space-y-3">
        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Keyframes</h4>
        {KPROPS.map(p => {
          const m = PROP_META[p]; const v = valueAt(clip, p, local); const on = !!kfAt(p); const n = clip.kf[p]?.length ?? 0;
          return (
            <div key={p}>
              <div className="flex items-center justify-between text-xs">
                <span>{m.label}{n > 0 && <span className="text-muted-foreground"> · {n} key{n > 1 ? 's' : ''}</span>}</span>
                <span className="flex items-center gap-1 tabular-nums text-muted-foreground">{v.toFixed(m.step < 1 ? 2 : 0)}
                  <button onClick={() => toggleKf(p)} disabled={!inside} title={on ? 'Remove keyframe here' : 'Add keyframe at playhead'} className="p-0.5">
                    <Diamond size={13} className={cn(on ? 'fill-amber-300 text-amber-300' : 'text-muted-foreground')} /></button>
                  {n > 0 && <button onClick={() => onChange({ kf: { ...clip.kf, [p]: [] } })} title="Clear keyframes" className="p-0.5 text-muted-foreground hover:text-destructive"><Trash2 size={11} /></button>}
                </span>
              </div>
              <input type="range" min={m.min} max={m.max} step={m.step} value={v} onPointerDown={onCheckpoint}
                onChange={e => setVal(p, +e.target.value, true)} className="w-full accent-[hsl(var(--primary))]" aria-label={m.label} />
            </div>
          );
        })}
        <p className="text-[11px] text-muted-foreground">Move the playhead, then press the diamond to add a keyframe. With keyframes set, dragging a slider edits the value at the playhead and the change animates smoothly between keys. Add Speed keyframes to create smooth speed ramps.</p>
      </div></>}
    </div>
  );
}
