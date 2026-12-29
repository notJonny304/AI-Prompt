import { useEffect, useRef, useState } from 'react';
import { GripVertical, Mic, Music, Repeat, Scissors, Trash2, Volume2, Wand2, AudioLines } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { loadBuffer, type Track } from './audio';

type Props = {
  tracks: Track[]; total: number;
  onChange: (id: string, patch: Partial<Track>) => void; // saved to undo history
  onLive: (id: string, patch: Partial<Track>) => void; // while dragging
  onDragStart: () => void; onDelete: (id: string) => void;
};

function useDurations(tracks: Track[]) {
  const [d, setD] = useState<Record<string, number>>({});
  useEffect(() => { tracks.forEach(t => { if (d[t.src] === undefined) loadBuffer(t.src).then(b => setD(x => ({ ...x, [t.src]: b.duration }))).catch(() => {}); }); }, [tracks, d]);
  return d;
}

export default function AudioTracks({ tracks, total, onChange, onLive, onDragStart, onDelete }: Props) {
  const durs = useDurations(tracks);
  const lane = useRef<HTMLDivElement>(null);
  if (!tracks.length) return null;
  const r1 = (n: number) => Math.round(n * 10) / 10;
  const shown = (t: Track) => { const nat = t.loop ? total - t.start : durs[t.src] ?? 3; return Math.max(.2, Math.min(t.len ?? nat, t.loop ? total - t.start : nat, total - t.start)); };

  const drag = (e: React.PointerEvent, t: Track, mode: 'move' | 'end') => {
    e.preventDefault(); e.stopPropagation(); onDragStart();
    const w = (e.currentTarget.closest('[data-lane]') as HTMLElement).getBoundingClientRect().width;
    const x0 = e.clientX; const s0 = t.start; const l0 = shown(t);
    const mv = (ev: PointerEvent) => {
      const dt = ((ev.clientX - x0) / w) * total;
      if (mode === 'move') onLive(t.id, { start: r1(Math.max(0, Math.min(total - .2, s0 + dt))) });
      else onLive(t.id, { len: r1(Math.max(.2, Math.min(total - s0, l0 + dt))) });
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  };

  return (
    <div className="max-h-44 space-y-1.5 overflow-y-auto border-t border-border px-3 py-2">
      <p className="text-[10px] text-muted-foreground">Drag a clip to move it · drag its right edge to shorten it</p>
      {tracks.map(t => {
        const len = shown(t);
        return (
          <div key={t.id} className="flex flex-wrap items-center gap-2 text-xs">
            <Music size={12} className="shrink-0 text-primary" />
            <span className="w-24 truncate" title={t.name}>{t.name}</span>
            <div ref={lane} data-lane className="relative h-7 min-w-[140px] flex-1 rounded bg-accent/40">
              <div onPointerDown={e => drag(e, t, 'move')} className="absolute inset-y-0.5 flex cursor-grab touch-none items-center overflow-hidden rounded bg-primary/40 ring-1 ring-primary active:cursor-grabbing"
                style={{ left: `${(t.start / total) * 100}%`, width: `${(len / total) * 100}%` }}>
                <GripVertical size={11} className="shrink-0 opacity-70" /><span className="truncate text-[10px]">{len.toFixed(1)}s</span>
                <span onPointerDown={e => drag(e, t, 'end')} className="absolute inset-y-0 right-0 w-2 cursor-ew-resize bg-primary" title="Drag to shorten" />
              </div>
            </div>
            <label className="flex items-center gap-1 text-muted-foreground">Start
              <input type="number" min={0} step={.1} value={t.start} onChange={e => onChange(t.id, { start: Math.max(0, +e.target.value) })} className="w-12 rounded border border-border bg-transparent px-1" /></label>
            <label className="flex items-center gap-1 text-muted-foreground"><Scissors size={11} />
              <input type="number" min={0} step={.1} value={t.len ?? ''} placeholder="full" onChange={e => onChange(t.id, { len: e.target.value ? Math.max(.2, +e.target.value) : undefined })} className="w-12 rounded border border-border bg-transparent px-1" title="Play length in seconds" /></label>
            <label className="flex items-center gap-1 text-muted-foreground"><Volume2 size={12} />
              <input type="range" min={0} max={1.5} step={.05} value={t.vol} onChange={e => onChange(t.id, { vol: +e.target.value })} className="w-14 accent-[hsl(var(--primary))]" aria-label="Volume" /></label>
            <button title="Voiceover (other music ducks under it)" onClick={() => onChange(t.id, { voice: !t.voice })} className={cn('rounded p-1', t.voice ? 'text-primary' : 'text-muted-foreground')}><Mic size={12} /></button>
            <button title="Noise reduction" onClick={() => onChange(t.id, { denoise: !t.denoise })} className={cn('rounded p-1', t.denoise ? 'text-primary' : 'text-muted-foreground')}><Wand2 size={12} /></button>
            <button title="Vocal isolation" onClick={() => onChange(t.id, { isolate: !t.isolate })} className={cn('rounded p-1', t.isolate ? 'text-primary' : 'text-muted-foreground')}><AudioLines size={12} /></button>
            <button title="Loop" onClick={() => onChange(t.id, { loop: !t.loop })} className={cn('rounded p-1', t.loop ? 'text-primary' : 'text-muted-foreground')}><Repeat size={12} /></button>
            <button title="Remove" onClick={() => onDelete(t.id)} className="rounded p-1 text-muted-foreground hover:text-destructive"><Trash2 size={12} /></button>
          </div>
        );
      })}
    </div>
  );
}
