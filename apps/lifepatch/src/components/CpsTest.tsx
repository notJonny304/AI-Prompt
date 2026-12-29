import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import { RotateCcw, Trophy, TrendingUp, Zap, Share2 } from 'lucide-react';

type Phase = 'idle' | 'running' | 'done';
type ClickEvent = { time: number };

export default function CpsTest() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [clicks, setClicks] = useState(0);
  const [duration, setDuration] = useState(5);
  const [timeLeft, setTimeLeft] = useState(5);
  const [results, setResults] = useState<{ clicks: number; cps: number; duration: number; rank: string; date: number; peakCps: number }[]>([]);
  const [clickEvents, setClickEvents] = useState<ClickEvent[]>([]);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const [mode, setMode] = useState<'normal' | 'precision'>('normal');
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startRef = useRef(0);
  const idRef = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);

  const start = useCallback(() => {
    setPhase('running');
    setClicks(1);
    setTimeLeft(duration);
    setClickEvents([{ time: 0 }]);
    startRef.current = Date.now();
    timerRef.current = setInterval(() => {
      const elapsed = (Date.now() - startRef.current) / 1000;
      const remaining = Math.max(0, duration - elapsed);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearInterval(timerRef.current!);
        timerRef.current = null;
        setPhase('done');
      }
    }, 30);
  }, [duration]);

  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const handleClick = (e: React.MouseEvent) => {
    if (phase === 'idle') { start(); addRipple(e); return; }
    if (phase === 'running') {
      setClicks(c => c + 1);
      setClickEvents(prev => [...prev, { time: Date.now() - startRef.current }]);
      addRipple(e);
    }
  };

  const addRipple = (e: React.MouseEvent) => {
    const rect = areaRef.current?.getBoundingClientRect();
    if (!rect) return;
    const id = ++idRef.current;
    setRipples(prev => [...prev, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
  };

  const cps = phase === 'done' ? clicks / duration : phase === 'running' ? clicks / Math.max(0.1, duration - timeLeft) : 0;

  // Peak CPS: best 1-second window
  const peakCps = useMemo(() => {
    if (clickEvents.length < 2) return 0;
    let best = 0;
    for (let i = 0; i < clickEvents.length; i++) {
      const windowEnd = clickEvents[i].time + 1000;
      let count = 0;
      for (let j = i; j < clickEvents.length; j++) {
        if (clickEvents[j].time <= windowEnd) count++;
        else break;
      }
      best = Math.max(best, count);
    }
    return best;
  }, [clickEvents]);

  useEffect(() => {
    if (phase !== 'done') return;
    const finalCps = clicks / duration;
    setResults(prev => [{ clicks, cps: finalCps, duration, rank: getRank(finalCps).label, date: Date.now(), peakCps }, ...prev].slice(0, 20));
  }, [phase]);

  const reset = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setPhase('idle'); setClicks(0); setTimeLeft(duration); setClickEvents([]);
  };

  const getRank = (c: number) => {
    if (c >= 14) return { label: 'Inhuman 🤖', color: 'text-red-400', bg: 'bg-red-500/20' };
    if (c >= 11) return { label: 'Pro ⚡', color: 'text-purple-400', bg: 'bg-purple-500/20' };
    if (c >= 8) return { label: 'Fast 🚀', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    if (c >= 6) return { label: 'Average ✓', color: 'text-green-400', bg: 'bg-green-500/20' };
    if (c >= 4) return { label: 'Slow 🐢', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    return { label: 'Turtle 🐌', color: 'text-muted-foreground', bg: 'bg-muted/20' };
  };

  const barWidth = phase === 'running' ? ((duration - timeLeft) / duration) * 100 : phase === 'done' ? 100 : 0;

  const bestCps = results.length > 0 ? Math.max(...results.map(r => r.cps)) : 0;
  const bestPeak = results.length > 0 ? Math.max(...results.map(r => r.peakCps)) : 0;

  const share = () => {
    const finalCps = (clicks / duration).toFixed(1);
    const text = `🖱️ CPS Test: ${finalCps} CPS (${clicks} clicks in ${duration}s) - ${getRank(clicks / duration).label}`;
    navigator.clipboard?.writeText(text);
  };

  // CPS graph data (clicks per second buckets)
  const graphData = useMemo(() => {
    if (clickEvents.length < 2 || phase === 'idle') return [];
    const buckets: number[] = [];
    const totalSec = phase === 'done' ? duration : Math.ceil(duration - timeLeft);
    for (let s = 0; s < totalSec; s++) {
      const count = clickEvents.filter(e => e.time >= s * 1000 && e.time < (s + 1) * 1000).length;
      buckets.push(count);
    }
    return buckets;
  }, [clickEvents, phase, duration, timeLeft]);

  const maxGraph = Math.max(1, ...graphData);

  return (
    <div className="space-y-4">
      {/* Duration selector */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Duration:</span>
        {[1, 3, 5, 10, 15, 30, 60, 100].map(d => (
          <button key={d} onClick={() => { if (phase === 'idle') { setDuration(d); setTimeLeft(d); } }}
            disabled={phase !== 'idle'}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${d === duration ? 'bg-primary text-primary-foreground' : 'bg-muted/50 text-muted-foreground hover:bg-muted disabled:opacity-40'}`}>
            {d}s
          </button>
        ))}
      </div>

      {/* Click area */}
      <div ref={areaRef} onClick={handleClick}
        className={`relative select-none rounded-xl border-2 p-8 text-center cursor-pointer transition-all overflow-hidden active:scale-[0.98] ${
          phase === 'idle' ? 'border-primary/30 bg-primary/5 hover:border-primary/50' :
          phase === 'running' ? 'border-green-500/50 bg-green-500/5' :
          'border-amber-500/50 bg-amber-500/5'
        }`} style={{ minHeight: 180 }}>
        {/* Ripples */}
        {ripples.map(r => (
          <span key={r.id} className="absolute w-12 h-12 rounded-full border-2 border-primary/40 pointer-events-none animate-ping"
            style={{ left: r.x - 24, top: r.y - 24 }} />
        ))}
        {/* Progress bar */}
        <div className="absolute top-0 left-0 h-1.5 rounded-t-xl bg-primary/60 transition-all duration-75" style={{ width: `${barWidth}%` }} />

        {phase === 'idle' && (
          <>
            <p className="text-4xl font-bold mb-2">Click to Start</p>
            <p className="text-sm text-muted-foreground">{duration} second test</p>
          </>
        )}
        {phase === 'running' && (
          <>
            <p className="text-6xl font-bold tabular-nums mb-1">{clicks}</p>
            <p className="text-lg text-muted-foreground tabular-nums">{timeLeft.toFixed(1)}s left</p>
            <p className="text-sm text-muted-foreground mt-1">{cps.toFixed(1)} CPS</p>
          </>
        )}
        {phase === 'done' && (
          <>
            <p className="text-5xl font-bold mb-1">{(clicks / duration).toFixed(1)} CPS</p>
            <p className="text-lg text-muted-foreground">{clicks} clicks in {duration}s</p>
            <p className={`text-sm font-bold mt-2 ${getRank(clicks / duration).color}`}>{getRank(clicks / duration).label}</p>
            <p className="text-xs text-muted-foreground mt-1">Peak: {peakCps} clicks/sec</p>
          </>
        )}
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        {phase !== 'idle' && (
          <button onClick={reset} className="tool-btn flex items-center gap-1.5 text-xs">
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        )}
        {phase === 'done' && (
          <button onClick={share} className="tool-btn flex items-center gap-1.5 text-xs">
            <Share2 className="w-3.5 h-3.5" /> Copy Result
          </button>
        )}
      </div>

      {/* Live graph */}
      {graphData.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Clicks per second</div>
          <div className="flex items-end gap-0.5 h-16 rounded-lg bg-muted/20 px-2 pb-1">
            {graphData.map((val, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5">
                <span className="text-[8px] text-muted-foreground tabular-nums">{val}</span>
                <div className="w-full rounded-t bg-primary/70 transition-all" style={{ height: `${(val / maxGraph) * 100}%`, minHeight: val > 0 ? 2 : 0 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stats summary */}
      {results.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-muted/30 p-2.5 text-center">
            <div className="text-[10px] text-muted-foreground">Best CPS</div>
            <div className="text-lg font-bold tabular-nums">{bestCps.toFixed(1)}</div>
          </div>
          <div className="rounded-lg bg-muted/30 p-2.5 text-center">
            <div className="text-[10px] text-muted-foreground">Peak 1s</div>
            <div className="text-lg font-bold tabular-nums">{bestPeak}</div>
          </div>
          <div className="rounded-lg bg-muted/30 p-2.5 text-center">
            <div className="text-[10px] text-muted-foreground">Tests</div>
            <div className="text-lg font-bold tabular-nums">{results.length}</div>
          </div>
        </div>
      )}

      {/* History */}
      {results.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">History</h3>
            <button onClick={() => setResults([])} className="text-[10px] text-muted-foreground hover:text-foreground transition">Clear</button>
          </div>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {results.map((r, i) => {
              const rank = getRank(r.cps);
              return (
                <div key={i} className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs ${rank.bg}`}>
                  <span className="text-muted-foreground w-5">#{i + 1}</span>
                  <span className="font-bold tabular-nums">{r.cps.toFixed(1)} CPS</span>
                  <span className="text-muted-foreground">{r.clicks} clicks / {r.duration}s</span>
                  <span className="text-[10px] text-muted-foreground">peak {r.peakCps}/s</span>
                  <span className={`ml-auto font-bold ${rank.color}`}>{rank.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
