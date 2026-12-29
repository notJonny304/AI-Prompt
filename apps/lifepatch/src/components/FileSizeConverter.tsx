import { useState, useMemo } from 'react';
import { Copy, Check, ArrowUpDown } from 'lucide-react';

const UNITS: Record<string, { bytes: number }> = {
  'Bytes': { bytes: 1 },
  'KB': { bytes: 1024 },
  'MB': { bytes: 1048576 },
  'GB': { bytes: 1073741824 },
  'TB': { bytes: 1099511627776 },
  'PB': { bytes: 1125899906842624 },
  'Bits': { bytes: 0.125 },
  'Kbit': { bytes: 128 },
  'Mbit': { bytes: 131072 },
  'Gbit': { bytes: 134217728 },
};

export default function FileSizeConverter() {
  const [value, setValue] = useState('1');
  const [fromUnit, setFromUnit] = useState('GB');
  const [copied, setCopied] = useState('');

  const conversions = useMemo(() => {
    const num = parseFloat(value);
    if (isNaN(num)) return [];
    const bytes = num * UNITS[fromUnit].bytes;
    return Object.entries(UNITS).map(([name, u]) => ({
      name,
      value: bytes / u.bytes,
      formatted: formatNum(bytes / u.bytes),
    }));
  }, [value, fromUnit]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  // Transfer time estimates
  const bytes = (parseFloat(value) || 0) * UNITS[fromUnit].bytes;
  const speeds = [
    { label: '10 Mbps (DSL)', bps: 10 * 131072 },
    { label: '100 Mbps (Fast)', bps: 100 * 131072 },
    { label: '1 Gbps (Fiber)', bps: 1000 * 131072 },
    { label: '5G (~500 Mbps)', bps: 500 * 131072 },
  ];

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <input value={value} onChange={e => setValue(e.target.value)} className="tool-input flex-1 font-mono" placeholder="Enter value…" />
        <select value={fromUnit} onChange={e => setFromUnit(e.target.value)} className="tool-input w-28">{Object.keys(UNITS).map(u => <option key={u} value={u}>{u}</option>)}</select>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {conversions.map(c => (
          <button key={c.name} onClick={() => copy(c.formatted, c.name)}
            className={`flex items-center justify-between px-3 py-2.5 rounded-lg border transition text-left ${c.name === fromUnit ? 'border-primary/40 bg-primary/5' : 'border-border/50 bg-muted/30 hover:bg-muted/60'}`}>
            <span className="text-xs text-muted-foreground">{c.name}</span>
            <span className="text-xs font-mono font-medium flex items-center gap-1">
              {c.formatted}
              {copied === c.name && <Check className="w-3 h-3 text-primary" />}
            </span>
          </button>
        ))}
      </div>

      {bytes > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5"><ArrowUpDown className="w-3.5 h-3.5" /> Transfer Time Estimates</p>
          <div className="space-y-1.5">
            {speeds.map(s => {
              const secs = bytes / s.bps;
              return (
                <div key={s.label} className="flex items-center justify-between px-3 py-2 rounded-lg bg-muted/30 border border-border/50 text-xs">
                  <span className="text-muted-foreground">{s.label}</span>
                  <span className="font-mono font-medium">{formatDuration(secs)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

function formatNum(n: number): string {
  if (n === 0) return '0';
  if (Math.abs(n) >= 1) return n.toLocaleString(undefined, { maximumFractionDigits: 4 });
  return n.toExponential(4);
}

function formatDuration(secs: number): string {
  if (secs < 0.001) return '< 1ms';
  if (secs < 1) return `${Math.round(secs * 1000)}ms`;
  if (secs < 60) return `${secs.toFixed(1)}s`;
  if (secs < 3600) return `${Math.floor(secs / 60)}m ${Math.round(secs % 60)}s`;
  if (secs < 86400) return `${Math.floor(secs / 3600)}h ${Math.round((secs % 3600) / 60)}m`;
  return `${Math.floor(secs / 86400)}d ${Math.round((secs % 86400) / 3600)}h`;
}
