import { useState, useEffect } from 'react';
import { Clock, RotateCcw } from 'lucide-react';

type Block = { id: string; label: string; start: string; end: string; color: string };

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b', '#ef4444', '#ec4899', '#06b6d4', '#84cc16'];

export default function TimeBlocker() {
  const [blocks, setBlocks] = useState<Block[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-timeblocks') || '[]'); } catch { return []; }
  });
  const [label, setLabel] = useState('');
  const [start, setStart] = useState('09:00');
  const [end, setEnd] = useState('10:00');
  const [color, setColor] = useState(COLORS[0]);

  const save = (b: Block[]) => { setBlocks(b); localStorage.setItem('lp-timeblocks', JSON.stringify(b)); };
  const add = () => { if (!label.trim()) return; save([...blocks, { id: Date.now().toString(), label, start, end, color }].sort((a, b) => a.start.localeCompare(b.start))); setLabel(''); };
  const del = (id: string) => save(blocks.filter(b => b.id !== id));

  const hours = Array.from({ length: 16 }, (_, i) => i + 6);
  const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <input value={label} onChange={e => setLabel(e.target.value)} placeholder="Task name…" onKeyDown={e => e.key === 'Enter' && add()}
          className="flex-1 min-w-[120px] rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <input type="time" value={start} onChange={e => setStart(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <input type="time" value={end} onChange={e => setEnd(e.target.value)}
          className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <div className="flex gap-1">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)}
              className={`w-7 h-7 rounded-md border-2 transition ${c === color ? 'border-white scale-110' : 'border-transparent'}`}
              style={{ background: c }} />
          ))}
        </div>
        <button onClick={add} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition">Add</button>
      </div>
      <div className="rounded-xl border border-border p-4 space-y-0.5 relative" style={{ minHeight: hours.length * 40 }}>
        {hours.map(h => (
          <div key={h} className="flex items-center h-10 border-b border-border/30">
            <span className="text-[10px] font-mono text-muted-foreground w-12 shrink-0">{h.toString().padStart(2, '0')}:00</span>
            <div className="flex-1 relative h-full">
              {blocks.filter(b => { const s = toMin(b.start); return Math.floor(s / 60) === h; }).map(b => {
                const sm = toMin(b.start), em = toMin(b.end);
                const top = (sm % 60) / 60 * 100;
                const height = Math.max(20, ((em - sm) / 60) * 40);
                return (
                  <div key={b.id} className="absolute left-0 right-0 rounded-md px-2 py-1 text-[10px] font-bold text-white truncate cursor-pointer group"
                    style={{ background: b.color, top: `${top}%`, height: `${height}px`, opacity: 0.9 }}
                    onClick={() => del(b.id)}>
                    {b.label} <span className="font-normal opacity-70">{b.start}-{b.end}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="flex justify-between items-center">
        <p className="text-[10px] text-muted-foreground">Click a block to remove it</p>
        <button onClick={() => save([])} className="text-xs text-muted-foreground hover:text-destructive transition flex items-center gap-1"><RotateCcw className="w-3 h-3" /> Clear All</button>
      </div>
    </div>
  );
}
