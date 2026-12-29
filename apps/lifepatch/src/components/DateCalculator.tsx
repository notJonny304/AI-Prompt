import { useState, useMemo } from 'react';
import { Copy, Check, Calendar } from 'lucide-react';

export default function DateCalculator() {
  const [mode, setMode] = useState<'diff' | 'add' | 'workdays'>('diff');
  const [date1, setDate1] = useState(new Date().toISOString().split('T')[0]);
  const [date2, setDate2] = useState('');
  const [addDays, setAddDays] = useState('30');
  const [copied, setCopied] = useState('');

  const diffResult = useMemo(() => {
    if (!date1 || !date2) return null;
    const d1 = new Date(date1 + 'T00:00:00'), d2 = new Date(date2 + 'T00:00:00');
    const diffMs = Math.abs(d2.getTime() - d1.getTime());
    const days = Math.round(diffMs / 86400000);
    const weeks = Math.floor(days / 7);
    const months = Math.abs((d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth()));
    const years = Math.abs(d2.getFullYear() - d1.getFullYear());
    const hours = days * 24;
    const weekdays = countWeekdays(d1, d2);
    const weekends = days - weekdays;
    return { days, weeks, months, years, hours, weekdays, weekends };
  }, [date1, date2]);

  const addResult = useMemo(() => {
    if (!date1 || !addDays) return null;
    const d = new Date(date1 + 'T00:00:00');
    d.setDate(d.getDate() + parseInt(addDays));
    return { date: d.toISOString().split('T')[0], formatted: d.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }), dayOfWeek: d.toLocaleDateString(undefined, { weekday: 'long' }) };
  }, [date1, addDays]);

  const workdaysResult = useMemo(() => {
    if (!date1 || !date2) return null;
    const d1 = new Date(date1 + 'T00:00:00'), d2 = new Date(date2 + 'T00:00:00');
    return { workdays: countWeekdays(d1, d2), totalDays: Math.round(Math.abs(d2.getTime() - d1.getTime()) / 86400000) };
  }, [date1, date2]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {(['diff', 'add', 'workdays'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition capitalize ${mode === m ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>
            {m === 'diff' ? 'Date Difference' : m === 'add' ? 'Add/Subtract' : 'Business Days'}
          </button>
        ))}
      </div>

      <div className="flex gap-2 flex-wrap">
        <div className="flex-1 min-w-[140px]">
          <label className="text-xs text-muted-foreground block mb-1">{mode === 'add' ? 'Start Date' : 'From'}</label>
          <input type="date" value={date1} onChange={e => setDate1(e.target.value)} className="tool-input" />
        </div>
        {mode === 'add' ? (
          <div className="w-28">
            <label className="text-xs text-muted-foreground block mb-1">Days (+/-)</label>
            <input type="number" value={addDays} onChange={e => setAddDays(e.target.value)} className="tool-input font-mono" />
          </div>
        ) : (
          <div className="flex-1 min-w-[140px]">
            <label className="text-xs text-muted-foreground block mb-1">To</label>
            <input type="date" value={date2} onChange={e => setDate2(e.target.value)} className="tool-input" />
          </div>
        )}
        <div className="flex items-end">
          <button onClick={() => setDate1(new Date().toISOString().split('T')[0])} className="tool-btn-secondary text-xs flex items-center gap-1"><Calendar className="w-3 h-3" /> Today</button>
        </div>
      </div>

      {mode === 'diff' && diffResult && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {([['Days', diffResult.days], ['Weeks', diffResult.weeks], ['Months', diffResult.months], ['Years', diffResult.years], ['Hours', diffResult.hours.toLocaleString()], ['Weekdays', diffResult.weekdays], ['Weekends', diffResult.weekends]] as const).map(([l, v]) => (
            <button key={l} onClick={() => copy(String(v), l)} className="stat-card cursor-pointer">
              <p className="text-lg font-bold font-mono">{v}</p>
              <p className="text-[10px] text-muted-foreground">{l}</p>
              {copied === l && <Check className="w-3 h-3 text-primary mx-auto mt-1" />}
            </button>
          ))}
        </div>
      )}

      {mode === 'add' && addResult && (
        <div className="rounded-xl border border-primary/30 bg-primary/5 p-4 text-center neon-glow">
          <p className="text-xs text-muted-foreground mb-1">{parseInt(addDays) >= 0 ? `${addDays} days from` : `${Math.abs(parseInt(addDays))} days before`} {date1}</p>
          <p className="text-2xl font-bold font-mono">{addResult.date}</p>
          <p className="text-sm text-muted-foreground mt-1">{addResult.formatted}</p>
        </div>
      )}

      {mode === 'workdays' && workdaysResult && (
        <div className="grid grid-cols-2 gap-3">
          <div className="stat-card"><p className="text-2xl font-bold font-mono text-primary">{workdaysResult.workdays}</p><p className="text-[10px] text-muted-foreground">Business Days</p></div>
          <div className="stat-card"><p className="text-2xl font-bold font-mono">{workdaysResult.totalDays}</p><p className="text-[10px] text-muted-foreground">Calendar Days</p></div>
        </div>
      )}
    </div>
  );
}

function countWeekdays(d1: Date, d2: Date): number {
  let count = 0;
  const start = new Date(Math.min(d1.getTime(), d2.getTime()));
  const end = new Date(Math.max(d1.getTime(), d2.getTime()));
  const current = new Date(start);
  while (current <= end) {
    const day = current.getDay();
    if (day !== 0 && day !== 6) count++;
    current.setDate(current.getDate() + 1);
  }
  return count;
}
