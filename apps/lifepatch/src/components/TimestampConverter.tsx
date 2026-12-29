import { useState, useMemo } from 'react';
import { Copy, Check, ArrowRightLeft } from 'lucide-react';

export default function TimestampConverter() {
  const [input, setInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [mode, setMode] = useState<'toDate' | 'toTimestamp'>('toDate');
  const [dateInput, setDateInput] = useState('');
  const [copied, setCopied] = useState('');

  const result = useMemo(() => {
    if (mode === 'toDate') {
      const num = Number(input);
      if (!num || isNaN(num)) return null;
      const ms = input.length > 12 ? num : num * 1000;
      const d = new Date(ms);
      if (isNaN(d.getTime())) return null;
      return {
        iso: d.toISOString(),
        utc: d.toUTCString(),
        local: d.toLocaleString(),
        relative: getRelative(d),
        ms: String(ms),
        unix: String(Math.floor(ms / 1000)),
      };
    } else {
      if (!dateInput) return null;
      const d = new Date(dateInput);
      if (isNaN(d.getTime())) return null;
      return {
        iso: d.toISOString(),
        utc: d.toUTCString(),
        local: d.toLocaleString(),
        relative: getRelative(d),
        ms: String(d.getTime()),
        unix: String(Math.floor(d.getTime() / 1000)),
      };
    }
  }, [input, dateInput, mode]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  const setNow = () => {
    const now = Date.now();
    setInput(String(Math.floor(now / 1000)));
    setDateInput(new Date(now).toISOString().slice(0, 16));
  };

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button onClick={() => setMode('toDate')} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === 'toDate' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>Timestamp → Date</button>
        <button onClick={() => setMode('toTimestamp')} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === 'toTimestamp' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>Date → Timestamp</button>
      </div>
      <div className="flex gap-2">
        {mode === 'toDate' ? (
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="Unix timestamp…" className="tool-input flex-1 font-mono" />
        ) : (
          <input type="datetime-local" value={dateInput} onChange={e => setDateInput(e.target.value)} className="tool-input flex-1" />
        )}
        <button onClick={setNow} className="tool-btn-secondary text-xs">Now</button>
      </div>
      {result && (
        <div className="space-y-2">
          {([
            ['Unix (s)', result.unix],
            ['Unix (ms)', result.ms],
            ['ISO 8601', result.iso],
            ['UTC', result.utc],
            ['Local', result.local],
            ['Relative', result.relative],
          ] as const).map(([label, val]) => (
            <div key={label} className="flex items-center justify-between gap-3 px-3 py-2 rounded-lg bg-muted/50 border border-border/50">
              <span className="text-[11px] text-muted-foreground font-medium shrink-0">{label}</span>
              <code className="text-xs font-mono truncate flex-1 text-right">{val}</code>
              <button onClick={() => copy(val, label)} className="shrink-0">
                {copied === label ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getRelative(d: Date): string {
  const diff = Date.now() - d.getTime();
  const abs = Math.abs(diff);
  const suffix = diff > 0 ? 'ago' : 'from now';
  if (abs < 60000) return `${Math.round(abs / 1000)}s ${suffix}`;
  if (abs < 3600000) return `${Math.round(abs / 60000)}m ${suffix}`;
  if (abs < 86400000) return `${Math.round(abs / 3600000)}h ${suffix}`;
  return `${Math.round(abs / 86400000)}d ${suffix}`;
}
