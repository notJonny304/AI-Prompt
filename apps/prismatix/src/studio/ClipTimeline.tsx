import { Film, Diamond } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { KPROPS, clipEnd, type VClip } from './vclips';

type Props = {
  clips: VClip[]; total: number; T: number; sel: string | null;
  onSelect: (id: string | null) => void; onSeek: (t: number) => void;
  onLive: (id: string, patch: Partial<VClip>) => void; onDragStart: () => void;
};

export default function ClipTimeline({ clips, total, T, sel, onSelect, onSeek, onLive, onDragStart }: Props) {
  const layers = Math.max(1, ...clips.map(c => c.layer + 1));
  const pct = (t: number) => `${(t / total) * 100}%`;

  const drag = (e: React.PointerEvent, c: VClip, mode: 'move' | 'left' | 'right') => {
    e.preventDefault(); e.stopPropagation(); onSelect(c.id); onDragStart();
    const lane = (e.currentTarget.closest('[data-lanes]') as HTMLElement).getBoundingClientRect();
    const x0 = e.clientX, y0 = e.clientY; const o = { ...c }; const rowH = lane.height / layers;
    const mv = (ev: PointerEvent) => {
      const dt = ((ev.clientX - x0) / lane.width) * total; const r = (n: number) => Math.round(n * 100) / 100;
      if (mode === 'move') {
        const layer = Math.max(0, Math.min(layers, o.layer - Math.round((ev.clientY - y0) / rowH)));
        onLive(c.id, { start: r(Math.max(0, o.start + dt)), layer });
      } else if (mode === 'left') {
        const d = Math.max(-o.in, Math.min(o.dur - .1, dt, ));
        onLive(c.id, { start: r(Math.max(0, o.start + d)), in: r(o.in + d), dur: r(o.dur - d) });
      } else onLive(c.id, { dur: r(Math.max(.1, Math.min(o.srcDur - o.in, o.dur + dt))) });
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  };

  const seek = (e: React.PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect(); onSelect(null);
    onSeek(Math.max(0, Math.min(total, ((e.clientX - r.left) / r.width) * total)));
  };

  return (
    <div className="relative">
      <div data-lanes onPointerDown={seek} className="relative flex flex-col-reverse gap-px rounded-lg bg-accent/30 ring-1 ring-border" style={{ height: layers * 30 }}>
        {Array.from({ length: layers }, (_, L) => (
          <div key={L} className="relative h-[29px]">
            <span className="pointer-events-none absolute left-1 top-1.5 text-[9px] text-muted-foreground">V{L + 1}</span>
            {clips.filter(c => c.layer === L).map(c => {
              const kfs = KPROPS.flatMap(p => (c.kf[p] ?? []).map(k => k.t));
              return (
                <div key={c.id} onPointerDown={e => drag(e, c, 'move')} title={c.name}
                  className={cn('absolute inset-y-0.5 flex cursor-grab touch-none items-center gap-1 overflow-hidden rounded bg-sky-500/40 px-2 text-[10px] ring-1 ring-sky-400', sel === c.id && 'ring-2 ring-primary')}
                  style={{ left: pct(c.start), width: pct(c.dur) }}>
                  <Film size={10} className="shrink-0" /><span className="truncate">{c.name}{c.muted ? ' (muted)' : ''}</span>
                  {kfs.map((t, i) => <Diamond key={i} size={8} className="absolute bottom-0 fill-amber-300 text-amber-300" style={{ left: `calc(${(t / c.dur) * 100}% - 4px)` }} />)}
                  <span onPointerDown={e => drag(e, c, 'left')} className="absolute inset-y-0 left-0 w-1.5 cursor-ew-resize bg-sky-300/80" />
                  <span onPointerDown={e => drag(e, c, 'right')} className="absolute inset-y-0 right-0 w-1.5 cursor-ew-resize bg-sky-300/80" />
                </div>
              );
            })}
          </div>
        ))}
        <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary" style={{ left: pct(Math.min(T, total)) }} />
      </div>
      {!clips.length && <p className="mt-1 text-[10px] text-muted-foreground">Import a video to start editing clips. Drag clips sideways to move them, up or down to change layer, and drag their edges to trim.</p>}
      {clips.some(c => clipEnd(c) > 0) && <p className="mt-1 text-[10px] text-muted-foreground">Drag to move · edges trim · drag up/down to change layer</p>}
    </div>
  );
}
