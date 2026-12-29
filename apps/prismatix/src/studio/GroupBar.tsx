import { AlignCenterHorizontal, AlignCenterVertical, AlignEndHorizontal, AlignEndVertical, AlignStartHorizontal, AlignStartVertical, Copy, Group, Trash2, Ungroup } from 'lucide-react';
import type { El } from './types';

type BB = { x: number; y: number; w: number; h: number };
type Props = { els: El[]; bb: BB; grouped: boolean; onGroup: (on: boolean) => void; onDelete: () => void; onDuplicate: () => void; onPatch: (fn: (e: El) => Partial<El>) => void };
const b = 'grid h-7 w-7 place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground';

/** Floating toolbar for a multi-selection: align, group, style everything at once. */
export default function GroupBar({ els, bb, grouped, onGroup, onDelete, onDuplicate, onPatch }: Props) {
  const align: [typeof AlignStartVertical, string, (e: El) => Partial<El>][] = [
    [AlignStartVertical, 'Align left', () => ({ x: bb.x })], [AlignCenterVertical, 'Align centers', e => ({ x: bb.x + bb.w / 2 - e.w / 2 })], [AlignEndVertical, 'Align right', e => ({ x: bb.x + bb.w - e.w })],
    [AlignStartHorizontal, 'Align top', () => ({ y: bb.y })], [AlignCenterHorizontal, 'Align middles', e => ({ y: bb.y + bb.h / 2 - e.h / 2 })], [AlignEndHorizontal, 'Align bottom', e => ({ y: bb.y + bb.h - e.h })],
  ];
  const op = Math.round((els.reduce((n, e) => n + e.opacity, 0) / els.length) * 100);
  return (
    <div onPointerDown={e => e.stopPropagation()} className="absolute left-1/2 top-3 z-20 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 flex-wrap items-center gap-0.5 rounded-xl border border-border bg-card/95 p-1 text-xs shadow-xl backdrop-blur">
      <span className="px-2 font-medium">{els.length} selected</span>
      {align.map(([I, t, f]) => <button key={t} title={t} onClick={() => onPatch(f)} className={b}><I size={14} /></button>)}
      <span className="mx-1 h-5 w-px bg-border" />
      <button title={grouped ? 'Ungroup (Ctrl+Shift+G)' : 'Group (Ctrl+G)'} onClick={() => onGroup(!grouped)} className={b}>{grouped ? <Ungroup size={14} /> : <Group size={14} />}</button>
      <button title="Duplicate (Ctrl+D)" onClick={onDuplicate} className={b}><Copy size={14} /></button>
      <button title="Delete" onClick={onDelete} className={b}><Trash2 size={14} /></button>
      <span className="mx-1 h-5 w-px bg-border" />
      <label title="Fill / text color for all" className="flex items-center gap-1 px-1">Color
        <input type="color" onChange={e => { const c = e.target.value; onPatch(x => (x.type === 'text' ? { color: c } : { fill: { ...x.fill, kind: 'solid', a: c, b: c } })); }} className="h-6 w-7 cursor-pointer bg-transparent" /></label>
      <label title="Opacity for all" className="flex items-center gap-1 px-1">Opacity
        <input type="range" min={0} max={100} value={op} onChange={e => { const v = +e.target.value / 100; onPatch(() => ({ opacity: v })); }} className="w-16 accent-[hsl(var(--primary))]" /></label>
    </div>
  );
}
