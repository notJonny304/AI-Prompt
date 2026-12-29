import { useState } from 'react';
import { DollarSign } from 'lucide-react';

export default function MeetingCostCalc() {
  const [people, setPeople] = useState(5);
  const [hourlyRate, setHourlyRate] = useState(75);
  const [duration, setDuration] = useState(60);
  const cost = (people * hourlyRate * duration) / 60;
  const annual = cost * 3; // assume 3/week avg

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Calculate the true cost of meetings to motivate shorter, more focused ones.</p>
      {[{ l: 'Attendees', v: people, s: setPeople, min: 1, max: 50, step: 1 },
        { l: 'Avg Hourly Rate ($)', v: hourlyRate, s: setHourlyRate, min: 20, max: 300, step: 5 },
        { l: 'Duration (min)', v: duration, s: setDuration, min: 5, max: 180, step: 5 },
      ].map(p => (
        <div key={p.l} className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground w-36">{p.l}</span>
          <input type="range" min={p.min} max={p.max} step={p.step} value={p.v} onChange={e => p.s(+e.target.value)} className="flex-1 accent-primary h-1" />
          <span className="text-sm font-mono font-bold w-12 text-right">{p.v}</span>
        </div>
      ))}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-border p-4 text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">This Meeting</p>
          <p className="text-2xl font-black font-mono text-primary">${cost.toFixed(0)}</p>
        </div>
        <div className="rounded-xl border border-border p-4 text-center">
          <p className="text-[10px] text-muted-foreground uppercase tracking-widest mb-1">Per Week (×3)</p>
          <p className="text-2xl font-black font-mono text-destructive">${annual.toFixed(0)}</p>
        </div>
      </div>
      <p className="text-[10px] text-muted-foreground text-center">Could this meeting have been an email? 📧</p>
    </div>
  );
}
