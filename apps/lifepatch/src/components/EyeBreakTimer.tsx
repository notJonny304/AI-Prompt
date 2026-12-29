import { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Eye } from 'lucide-react';

export default function EyeBreakTimer() {
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(20 * 60);
  const [breakMode, setBreakMode] = useState(false);
  const [breakSeconds, setBreakSeconds] = useState(20);
  const [completedBreaks, setCompletedBreaks] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  useEffect(() => {
    if (!running) { clearInterval(intervalRef.current); return; }
    intervalRef.current = setInterval(() => {
      if (breakMode) {
        setBreakSeconds((s) => {
          if (s <= 1) { setBreakMode(false); setSeconds(20 * 60); setCompletedBreaks((c) => c + 1); return 20; }
          return s - 1;
        });
      } else {
        setSeconds((s) => {
          if (s <= 1) { setBreakMode(true); setBreakSeconds(20); return 20 * 60; }
          return s - 1;
        });
      }
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, breakMode]);

  const reset = () => { setRunning(false); setBreakMode(false); setSeconds(20 * 60); setBreakSeconds(20); };

  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const progress = breakMode ? 1 - breakSeconds / 20 : 1 - seconds / (20 * 60);

  return (
    <div className="space-y-5">
      <div className="rounded-lg bg-muted/60 border border-border p-4 text-sm text-muted-foreground">
        <p><strong className="text-foreground">The 20-20-20 Rule:</strong> Every <span className="text-primary font-semibold">20 minutes</span>, look at something <span className="text-primary font-semibold">20 feet</span> away for <span className="text-primary font-semibold">20 seconds</span>.</p>
      </div>

      <div className="text-center py-6">
        <div className="relative inline-flex items-center justify-center">
          <svg className="w-48 h-48 -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--secondary))" strokeWidth="4" />
            <circle cx="50" cy="50" r="45" fill="none" stroke={breakMode ? 'hsl(var(--accent))' : 'hsl(var(--primary))'} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${progress * 283} 283`} className="transition-all duration-1000" />
          </svg>
          <div className="absolute text-center">
            {breakMode ? (
              <>
                <Eye className="w-8 h-8 text-accent mx-auto animate-pulse" />
                <p className="text-3xl font-bold font-mono text-accent mt-2">{breakSeconds}s</p>
                <p className="text-xs text-muted-foreground mt-1">Look away now!</p>
              </>
            ) : (
              <>
                <p className="text-4xl font-bold font-mono text-primary">{String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}</p>
                <p className="text-xs text-muted-foreground mt-1">{running ? 'Working…' : 'Paused'}</p>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="flex gap-3 justify-center">
        <button onClick={() => setRunning(!running)} className="px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition flex items-center gap-2">
          {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
        </button>
        <button onClick={reset} className="px-4 py-3 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition"><RotateCcw className="w-4 h-4" /></button>
      </div>

      <p className="text-xs text-muted-foreground text-center">{completedBreaks} eye break{completedBreaks !== 1 ? 's' : ''} taken today 👀</p>
    </div>
  );
}
