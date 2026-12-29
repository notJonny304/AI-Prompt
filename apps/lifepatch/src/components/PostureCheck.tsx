import { useState, useEffect } from 'react';

export default function PostureCheck() {
  const [remindMins, setRemindMins] = useState(30);
  const [active, setActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [checks, setChecks] = useState(0);

  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => {
      setTimeLeft(t => { if (t <= 1) { setChecks(c => c + 1); return remindMins * 60; } return t - 1; });
    }, 1000);
    return () => clearInterval(id);
  }, [active, remindMins]);

  const start = () => { setTimeLeft(remindMins * 60); setActive(true); };
  const tips = ['Sit up straight with shoulders back', 'Keep feet flat on the floor', 'Screen at eye level', 'Relax your shoulders', 'Keep wrists neutral when typing', 'Take micro-breaks every 20 minutes'];

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border p-6 text-center bg-gradient-to-br from-green-500/5 to-transparent">
        <p className="text-2xl mb-2">🧍</p>
        <p className="text-lg font-bold mb-1">{active ? 'Posture Check Active' : 'Start Posture Reminders'}</p>
        {active && (<>
          <p className="text-3xl font-black font-mono text-primary my-4">{Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}</p>
          <p className="text-xs text-muted-foreground">{checks} checks today</p>
        </>)}
        <div className="flex justify-center gap-2 mt-4">
          {!active ? <button onClick={start} className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition">Start</button>
            : <button onClick={() => setActive(false)} className="px-6 py-2.5 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition">Stop</button>}
        </div>
      </div>
      {!active && (
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground">Remind every</span>
          {[15, 20, 30, 45, 60].map(m => (
            <button key={m} onClick={() => setRemindMins(m)}
              className={`px-2.5 py-1 rounded-lg text-xs border transition ${m === remindMins ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>{m}m</button>
          ))}
        </div>
      )}
      <div className="space-y-1.5">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Posture Tips</p>
        {tips.map((t, i) => (<div key={i} className="rounded-lg border border-border p-2.5 text-xs">{'✅ ' + t}</div>))}
      </div>
    </div>
  );
}
