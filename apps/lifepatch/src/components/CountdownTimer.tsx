import { useState, useEffect } from 'react';

export default function CountdownTimer() {
  const [target, setTarget] = useState('');
  const [label, setLabel] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const targetMs = target ? new Date(target).getTime() : 0;
  const diff = targetMs - now;
  const isPast = diff <= 0 && targetMs > 0;
  const absDiff = Math.abs(diff);

  const days = Math.floor(absDiff / 86400000);
  const hours = Math.floor((absDiff % 86400000) / 3600000);
  const mins = Math.floor((absDiff % 3600000) / 60000);
  const secs = Math.floor((absDiff % 60000) / 1000);

  const PRESETS = [
    { label: 'New Year', date: `${new Date().getFullYear() + 1}-01-01` },
    { label: 'Tomorrow', date: new Date(Date.now() + 86400000).toISOString().split('T')[0] },
    { label: 'Next Week', date: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0] },
  ];

  return (
    <div className="space-y-5">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Event Name</label>
        <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="My Birthday 🎂" className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
      </div>
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Target Date</label>
        <input type="date" value={target} onChange={(e) => setTarget(e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 text-foreground" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button key={p.label} onClick={() => { setTarget(p.date); if (!label) setLabel(p.label); }} className="px-2.5 py-1 rounded-md text-xs border border-border text-muted-foreground hover:text-foreground transition">{p.label}</button>
        ))}
      </div>
      {targetMs > 0 && (
        <div className="space-y-3">
          {label && <p className="text-center text-sm text-muted-foreground">{isPast ? 'Since' : 'Until'} <span className="text-foreground font-medium">{label}</span></p>}
          <div className="grid grid-cols-4 gap-2">
            {[{ v: days, l: 'Days' }, { v: hours, l: 'Hours' }, { v: mins, l: 'Minutes' }, { v: secs, l: 'Seconds' }].map((t) => (
              <div key={t.l} className="text-center rounded-xl bg-muted/40 border border-border py-4">
                <div className="text-3xl font-bold font-mono text-foreground">{String(t.v).padStart(2, '0')}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-1">{t.l}</div>
              </div>
            ))}
          </div>
          {isPast && <p className="text-center text-xs text-destructive">This date has passed!</p>}
        </div>
      )}
    </div>
  );
}
