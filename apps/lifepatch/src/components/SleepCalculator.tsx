import { useState, useMemo } from 'react';
import { Moon, Sun, Coffee, BedDouble } from 'lucide-react';

const CYCLES = [
  { label: '3 cycles', cycles: 3, mins: 3 * 90 },
  { label: '4 cycles', cycles: 4, mins: 4 * 90 },
  { label: '5 cycles', cycles: 5, mins: 5 * 90 },
  { label: '6 cycles', cycles: 6, mins: 6 * 90 },
];

function addMins(date: Date, mins: number) { return new Date(date.getTime() + mins * 60000); }
function fmtTime(d: Date) { return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); }

export default function SleepCalculator() {
  const [mode, setMode] = useState<'wakeUp' | 'sleepAt'>('wakeUp');
  const [wakeTime, setWakeTime] = useState('07:00');
  const [sleepTime, setSleepTime] = useState('23:00');
  const fallAsleepMins = 15;

  const wakeResults = useMemo(() => {
    const [h, m] = wakeTime.split(':').map(Number);
    const wake = new Date(); wake.setHours(h, m, 0, 0);
    return CYCLES.map(c => {
      const sleep = new Date(wake.getTime() - (c.mins + fallAsleepMins) * 60000);
      const quality = c.cycles >= 5 ? 'Ideal' : c.cycles >= 4 ? 'Good' : 'Minimum';
      const qualityColor = c.cycles >= 5 ? 'text-primary' : c.cycles >= 4 ? 'text-yellow-500' : 'text-orange-500';
      return { ...c, sleepAt: fmtTime(sleep), quality, qualityColor, hours: ((c.mins + fallAsleepMins) / 60).toFixed(1) };
    }).reverse();
  }, [wakeTime]);

  const sleepResults = useMemo(() => {
    const [h, m] = sleepTime.split(':').map(Number);
    const sleep = new Date(); sleep.setHours(h, m, 0, 0);
    const actualSleep = addMins(sleep, fallAsleepMins);
    return CYCLES.map(c => {
      const wake = addMins(actualSleep, c.mins);
      const quality = c.cycles >= 5 ? 'Ideal' : c.cycles >= 4 ? 'Good' : 'Minimum';
      const qualityColor = c.cycles >= 5 ? 'text-primary' : c.cycles >= 4 ? 'text-yellow-500' : 'text-orange-500';
      return { ...c, wakeAt: fmtTime(wake), quality, qualityColor, hours: ((c.mins + fallAsleepMins) / 60).toFixed(1) };
    });
  }, [sleepTime]);

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button onClick={() => setMode('wakeUp')} className={`flex-1 py-2.5 rounded-lg text-xs font-medium border transition flex items-center justify-center gap-1.5 ${mode === 'wakeUp' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>
          <Sun className="w-3.5 h-3.5" /> I need to wake up at…
        </button>
        <button onClick={() => setMode('sleepAt')} className={`flex-1 py-2.5 rounded-lg text-xs font-medium border transition flex items-center justify-center gap-1.5 ${mode === 'sleepAt' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>
          <Moon className="w-3.5 h-3.5" /> I want to sleep at…
        </button>
      </div>

      <div className="text-center">
        <label className="text-xs text-muted-foreground block mb-2">{mode === 'wakeUp' ? 'Wake-up time' : 'Bedtime'}</label>
        <input type="time" value={mode === 'wakeUp' ? wakeTime : sleepTime} onChange={e => mode === 'wakeUp' ? setWakeTime(e.target.value) : setSleepTime(e.target.value)}
          className="tool-input text-center text-2xl font-mono font-bold w-44 mx-auto" />
      </div>

      <div className="space-y-2">
        <p className="text-xs text-muted-foreground text-center mb-3">
          {mode === 'wakeUp' ? 'You should go to sleep at:' : 'You should wake up at:'}
        </p>
        {(mode === 'wakeUp' ? wakeResults : sleepResults).map((r, i) => (
          <div key={i} className={`rounded-xl border p-4 transition ${i === 1 ? 'border-primary/40 bg-primary/5 neon-glow' : 'border-border bg-muted/20'}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="text-2xl font-bold font-mono">{mode === 'wakeUp' ? r.sleepAt : r.wakeAt}</div>
                <div>
                  <span className={`text-xs font-medium ${r.qualityColor}`}>{r.quality}</span>
                  <p className="text-[10px] text-muted-foreground">{r.hours}h total · {r.cycles} sleep cycles</p>
                </div>
              </div>
              {i === 1 && <span className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">Recommended</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-lg bg-muted/30 border border-border/50 p-3 space-y-1.5">
        <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><BedDouble className="w-3.5 h-3.5" /> Sleep Science</p>
        <p className="text-[11px] text-muted-foreground">Each sleep cycle lasts ~90 minutes. Waking between cycles (rather than during one) helps you feel more rested. The average person takes ~15 minutes to fall asleep.</p>
      </div>
    </div>
  );
}
