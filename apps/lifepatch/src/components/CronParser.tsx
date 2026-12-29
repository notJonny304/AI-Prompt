import { useState, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';

const FIELDS = ['Minute', 'Hour', 'Day of Month', 'Month', 'Day of Week'] as const;
const MONTHS = ['', 'January','February','March','April','May','June','July','August','September','October','November','December'];
const DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

function describeField(val: string, idx: number): string {
  if (val === '*') return `every ${FIELDS[idx].toLowerCase()}`;
  if (val.startsWith('*/')) return `every ${val.slice(2)} ${FIELDS[idx].toLowerCase()}(s)`;
  if (val.includes(',')) {
    const vals = val.split(',').map(v => {
      if (idx === 3 && MONTHS[+v]) return MONTHS[+v];
      if (idx === 4 && DAYS[+v]) return DAYS[+v];
      return v;
    });
    return `${FIELDS[idx].toLowerCase()} ${vals.join(', ')}`;
  }
  if (val.includes('-')) {
    const [a, b] = val.split('-');
    if (idx === 4) return `${DAYS[+a] || a} through ${DAYS[+b] || b}`;
    if (idx === 3) return `${MONTHS[+a] || a} through ${MONTHS[+b] || b}`;
    return `${FIELDS[idx].toLowerCase()} ${a} through ${b}`;
  }
  if (idx === 3) return MONTHS[+val] || val;
  if (idx === 4) return DAYS[+val] || val;
  return `at ${FIELDS[idx].toLowerCase()} ${val}`;
}

function parseCron(expr: string): { description: string; valid: boolean } {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return { description: 'Invalid — expected 5 fields (minute hour day month weekday).', valid: false };
  for (const p of parts) {
    if (!/^(\*|(\*\/\d+)|(\d+(-\d+)?(,\d+(-\d+)?)*))$/.test(p)) {
      return { description: `Invalid field: "${p}"`, valid: false };
    }
  }
  try {
    const descs = parts.map((p, i) => describeField(p, i));
    return { description: descs.join(', '), valid: true };
  } catch { return { description: 'Could not parse expression.', valid: false }; }
}

function getNextRuns(expr: string, count: number): Date[] {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) return [];
  const results: Date[] = [];
  const now = new Date();
  const check = new Date(now);
  check.setSeconds(0, 0);
  check.setMinutes(check.getMinutes() + 1);

  const matches = (val: string, num: number): boolean => {
    if (val === '*') return true;
    if (val.startsWith('*/')) return num % parseInt(val.slice(2)) === 0;
    if (val.includes(',')) return val.split(',').some(v => matches(v, num));
    if (val.includes('-')) { const [a, b] = val.split('-').map(Number); return num >= a && num <= b; }
    return parseInt(val) === num;
  };

  for (let i = 0; i < 525600 && results.length < count; i++) {
    const min = check.getMinutes();
    const hr = check.getHours();
    const dom = check.getDate();
    const mon = check.getMonth() + 1;
    const dow = check.getDay();

    if (matches(parts[0], min) && matches(parts[1], hr) && matches(parts[2], dom) && matches(parts[3], mon) && matches(parts[4], dow)) {
      results.push(new Date(check));
    }
    check.setMinutes(check.getMinutes() + 1);
  }
  return results;
}

const PRESETS = [
  { label: 'Every minute', value: '* * * * *' },
  { label: 'Every 5 min', value: '*/5 * * * *' },
  { label: 'Every 15 min', value: '*/15 * * * *' },
  { label: 'Every hour', value: '0 * * * *' },
  { label: 'Every 6 hours', value: '0 */6 * * *' },
  { label: 'Daily midnight', value: '0 0 * * *' },
  { label: 'Daily 9am', value: '0 9 * * *' },
  { label: 'Mon–Fri 9am', value: '0 9 * * 1-5' },
  { label: 'Weekly Sunday', value: '0 0 * * 0' },
  { label: 'Monthly 1st', value: '0 0 1 * *' },
  { label: 'Quarterly', value: '0 0 1 1,4,7,10 *' },
  { label: 'Yearly Jan 1', value: '0 0 1 1 *' },
];

export default function CronParser() {
  const [expr, setExpr] = useState('0 9 * * 1-5');
  const [copied, setCopied] = useState(false);

  const { description, valid } = useMemo(() => parseCron(expr), [expr]);
  const nextRuns = useMemo(() => valid ? getNextRuns(expr, 5) : [], [expr, valid]);

  const copy = () => {
    navigator.clipboard.writeText(`${expr}\n${description}`);
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };

  const parts = expr.trim().split(/\s+/);

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Cron Expression</label>
        <div className="flex gap-2">
          <input value={expr} onChange={e => setExpr(e.target.value)} placeholder="* * * * *"
            className="flex-1 rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
          <button onClick={copy} className="tool-btn text-xs flex items-center gap-1">
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} Copy
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map(p => (
          <button key={p.value} onClick={() => setExpr(p.value)}
            className={`px-2.5 py-1 rounded-md text-[11px] border transition ${expr === p.value ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {p.label}
          </button>
        ))}
      </div>

      {/* Field breakdown */}
      <div className="grid grid-cols-5 gap-1.5 text-center">
        {parts.slice(0, 5).map((part, i) => (
          <div key={i} className={`rounded-lg border py-2 px-1 ${valid ? 'bg-muted/30 border-border' : 'bg-destructive/5 border-destructive/30'}`}>
            <div className="text-sm font-mono font-bold text-foreground">{part}</div>
            <div className="text-[10px] text-muted-foreground mt-0.5">{FIELDS[i] || '?'}</div>
          </div>
        ))}
      </div>

      {/* Description */}
      <div className={`rounded-lg border px-4 py-3 ${valid ? 'bg-muted/40 border-border' : 'bg-destructive/5 border-destructive/30'}`}>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mb-1">Meaning</p>
        <p className={`text-sm ${valid ? 'text-foreground' : 'text-destructive'}`}>{description}</p>
      </div>

      {/* Next runs */}
      {nextRuns.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Next 5 runs</p>
          <div className="space-y-1">
            {nextRuns.map((d, i) => (
              <div key={i} className="flex items-center gap-2 text-xs bg-muted/20 rounded-lg px-3 py-1.5 font-mono">
                <span className="text-muted-foreground w-4">{i + 1}.</span>
                <span className="text-foreground">{d.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                <span className="text-primary">{d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</span>
                <span className="text-muted-foreground ml-auto">
                  {(() => {
                    const diff = d.getTime() - Date.now();
                    const mins = Math.floor(diff / 60000);
                    if (mins < 60) return `in ${mins}m`;
                    const hrs = Math.floor(mins / 60);
                    if (hrs < 24) return `in ${hrs}h ${mins % 60}m`;
                    const days = Math.floor(hrs / 24);
                    return `in ${days}d ${hrs % 24}h`;
                  })()}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick reference */}
      <details className="text-xs">
        <summary className="text-muted-foreground cursor-pointer hover:text-foreground transition">Cron syntax reference</summary>
        <div className="mt-2 rounded-lg bg-muted/20 border border-border p-3 space-y-1 font-mono text-[11px]">
          <div><span className="text-primary">*</span> = every value</div>
          <div><span className="text-primary">*/N</span> = every N units</div>
          <div><span className="text-primary">1,3,5</span> = specific values</div>
          <div><span className="text-primary">1-5</span> = range of values</div>
          <div className="text-muted-foreground pt-1">Minutes: 0-59 · Hours: 0-23 · Day: 1-31 · Month: 1-12 · Weekday: 0-6 (Sun=0)</div>
        </div>
      </details>
    </div>
  );
}
