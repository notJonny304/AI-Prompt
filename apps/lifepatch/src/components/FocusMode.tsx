import { useState, useEffect, useRef } from 'react';
import { Play, Square, RotateCcw, BarChart3 } from 'lucide-react';

export default function FocusMode() {
  const [duration, setDuration] = useState(25);
  const [timeLeft, setTimeLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const [sessions, setSessions] = useState<{date:string;mins:number}[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-focus-sessions') || '[]'); } catch { return []; }
  });
  const [task, setTask] = useState('');
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const start = () => { setTimeLeft(duration * 60); setRunning(true); };
  const stop = () => { setRunning(false); if (intervalRef.current) clearInterval(intervalRef.current); };

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setRunning(false);
          const next = [...sessions, { date: new Date().toISOString(), mins: duration }];
          setSessions(next); localStorage.setItem('lp-focus-sessions', JSON.stringify(next));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running, duration, sessions]);

  const mins = Math.floor(timeLeft / 60);
  const secs = timeLeft % 60;
  const pct = duration > 0 ? ((duration * 60 - timeLeft) / (duration * 60)) * 100 : 0;
  const todaySessions = sessions.filter(s => new Date(s.date).toDateString() === new Date().toDateString());
  const todayMins = todaySessions.reduce((a, s) => a + s.mins, 0);

  return (
    <div className="space-y-5">
      {!running && timeLeft === 0 && (
        <div className="space-y-3">
          <input value={task} onChange={e => setTask(e.target.value)} placeholder="What are you focusing on?"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground">Duration</span>
            {[15, 25, 45, 60, 90].map(m => (
              <button key={m} onClick={() => setDuration(m)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${m === duration ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>{m}m</button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col items-center py-8">
        <div className="relative w-48 h-48">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
            <circle cx="50" cy="50" r="45" fill="none" stroke="hsl(var(--primary))" strokeWidth="3"
              strokeDasharray={`${pct * 2.827} ${282.7 - pct * 2.827}`} strokeLinecap="round" className="transition-all duration-1000" />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-4xl font-black font-mono tabular-nums">{mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}</span>
            {task && <span className="text-[10px] text-muted-foreground mt-1 truncate max-w-[120px]">{task}</span>}
          </div>
        </div>
      </div>

      <div className="flex justify-center gap-2">
        {!running && timeLeft === 0 && <button onClick={start} className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5"><Play className="w-3 h-3" /> Start Focus</button>}
        {running && <button onClick={stop} className="px-6 py-2.5 rounded-lg bg-destructive text-destructive-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5"><Square className="w-3 h-3" /> Stop</button>}
        {!running && timeLeft > 0 && (<>
          <button onClick={() => setRunning(true)} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5"><Play className="w-3 h-3" /> Resume</button>
          <button onClick={() => setTimeLeft(0)} className="px-5 py-2.5 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><RotateCcw className="w-3 h-3" /> Reset</button>
        </>)}
      </div>

      {timeLeft === 0 && !running && (
        <div className="rounded-xl border border-border p-4 text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Today's Focus</p>
          <p className="text-2xl font-black font-mono text-primary">{todayMins} min</p>
          <p className="text-xs text-muted-foreground">{todaySessions.length} session{todaySessions.length !== 1 ? 's' : ''}</p>
        </div>
      )}
    </div>
  );
}
