import { useState, useMemo } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';

function gen() { return crypto.randomUUID(); }

export default function UuidGenerator() {
  const [uuids, setUuids] = useState<string[]>(() => Array.from({ length: 5 }, gen));
  const [count, setCount] = useState(5);
  const [format, setFormat] = useState<'default'|'upper'|'no-dash'|'braces'>('default');
  const [copied, setCopied] = useState<number | null>(null);

  const formatted = useMemo(() => uuids.map(u => {
    if (format === 'upper') return u.toUpperCase();
    if (format === 'no-dash') return u.replace(/-/g, '');
    if (format === 'braces') return `{${u}}`;
    return u;
  }), [uuids, format]);

  const regenerate = () => setUuids(Array.from({ length: count }, gen));

  const copy = (i: number) => {
    navigator.clipboard.writeText(formatted[i]);
    setCopied(i);
    setTimeout(() => setCopied(null), 1500);
  };
  const copyAll = () => {
    navigator.clipboard.writeText(formatted.join('\n'));
    setCopied(-1);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Count</label>
          <input type="number" min={1} max={50} value={count} onChange={e => setCount(Math.max(1, Math.min(50, +e.target.value || 1)))} className="tool-input w-20" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Format</label>
          <select value={format} onChange={e => setFormat(e.target.value as typeof format)} className="tool-input w-36">
            <option value="default">Standard</option>
            <option value="upper">UPPERCASE</option>
            <option value="no-dash">No Dashes</option>
            <option value="braces">{'{Braces}'}</option>
          </select>
        </div>
        <button onClick={regenerate} className="tool-btn flex items-center gap-2"><RefreshCw className="w-3.5 h-3.5" /> Generate</button>
        <button onClick={copyAll} className="tool-btn-secondary flex items-center gap-2">
          {copied === -1 ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy All
        </button>
      </div>
      <div className="space-y-1.5 max-h-80 overflow-y-auto">
        {formatted.map((u, i) => (
          <div key={i} className="flex items-center gap-2 group">
            <span className="text-[10px] text-muted-foreground font-mono w-5 text-right">{i + 1}</span>
            <code className="flex-1 text-xs font-mono bg-muted/50 rounded-lg px-3 py-2 border border-border/50 break-all">{u}</code>
            <button onClick={() => copy(i)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded-md hover:bg-muted transition">
              {copied === i ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            </button>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">UUIDv4 generated using the Web Crypto API — cryptographically random.</p>
    </div>
  );
}
