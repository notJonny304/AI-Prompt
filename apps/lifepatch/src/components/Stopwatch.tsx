import { useState, useRef, useEffect } from 'react';
import { Play, Square, Flag, RotateCcw, Pause } from 'lucide-react';

export default function Stopwatch() {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const start = useRef(0);
  const raf = useRef(0);

  useEffect(() => {
    if (running) {
      start.current = performance.now() - elapsed;
      const tick = () => { setElapsed(performance.now() - start.current); raf.current = requestAnimationFrame(tick); };
      raf.current = requestAnimationFrame(tick);
      return () => cancelAnimationFrame(raf.current);
    }
  }, [running]);

  const fmt = (ms: number) => {
    const m = Math.floor(ms / 60000);
    const s = Math.floor((ms % 60000) / 1000);
    const cs = Math.floor((ms % 1000) / 10);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
  };

  const toggle = () => setRunning(!running);
  const lap = () => setLaps([elapsed, ...laps]);
  const reset = () => { setRunning(false); setElapsed(0); setLaps([]); };

  return (
    <div className="space-y-6">
      <div className="text-center py-6">
        <p className="text-5xl font-mono font-bold text-foreground tracking-wider">{fmt(elapsed)}</p>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button onClick={reset} className="p-3 rounded-xl border border-border text-muted-foreground hover:text-foreground transition" title="Reset">
          <RotateCcw className="w-5 h-5" />
        </button>
        <button onClick={toggle} className="px-8 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition flex items-center gap-2">
          {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />} {running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
        </button>
        <button onClick={lap} disabled={!running} className="p-3 rounded-xl border border-border text-muted-foreground hover:text-foreground transition disabled:opacity-30" title="Lap">
          <Flag className="w-5 h-5" />
        </button>
      </div>
      {laps.length > 0 && (
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {laps.map((l, i) => {
            const delta = i < laps.length - 1 ? l - laps[i + 1] : l;
            return (
              <div key={i} className="flex items-center justify-between rounded-lg bg-muted/30 border border-border px-4 py-2 text-sm">
                <span className="text-muted-foreground">Lap {laps.length - i}</span>
                <span className="font-mono text-muted-foreground text-xs">+{fmt(delta)}</span>
                <span className="font-mono font-medium text-foreground">{fmt(l)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
