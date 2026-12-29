import { useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';

export default function RandomNumberGen() {
  const [min, setMin] = useState(1);
  const [max, setMax] = useState(100);
  const [count, setCount] = useState(1);
  const [unique, setUnique] = useState(false);
  const [results, setResults] = useState<number[]>([]);
  const [copied, setCopied] = useState(false);

  const generate = () => {
    if (unique && (max - min + 1) < count) return;
    const nums: number[] = [];
    const seen = new Set<number>();
    while (nums.length < count) {
      const n = Math.floor(Math.random() * (max - min + 1)) + min;
      if (unique && seen.has(n)) continue;
      seen.add(n);
      nums.push(n);
    }
    setResults(nums);
  };

  const copy = () => { navigator.clipboard.writeText(results.join(', ')); setCopied(true); setTimeout(() => setCopied(false), 1200); };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Min</label>
          <input type="number" value={min} onChange={(e) => setMin(+e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Max</label>
          <input type="number" value={max} onChange={(e) => setMax(+e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Count</label>
          <input type="number" value={count} onChange={(e) => setCount(Math.max(1, +e.target.value))} min={1} max={100} className="w-full rounded-lg bg-muted/50 border border-border px-3 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button onClick={() => setUnique(!unique)} className={`px-3 py-1.5 rounded-lg text-xs border transition ${unique ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{unique ? 'Unique ✓' : 'Allow Duplicates'}</button>
        <button onClick={generate} className="flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition">
          <RefreshCw className="w-4 h-4" /> Generate
        </button>
      </div>
      {results.length > 0 && (
        <div className="relative rounded-lg bg-muted/40 border border-border px-4 py-3">
          <div className="flex flex-wrap gap-2">
            {results.map((n, i) => (
              <span key={i} className="px-3 py-1.5 rounded-lg bg-primary/10 text-primary font-mono text-sm font-bold">{n}</span>
            ))}
          </div>
          <button onClick={copy} className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-secondary transition text-muted-foreground">
            {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
