import { useState, useEffect } from 'react';
import { Copy, Check } from 'lucide-react';

const ALGOS = ['SHA-256', 'SHA-384', 'SHA-512'] as const;

export default function HashGenerator() {
  const [input, setInput] = useState('');
  const [algo, setAlgo] = useState<typeof ALGOS[number]>('SHA-256');
  const [hash, setHash] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!input) { setHash(''); return; }
    let cancelled = false;
    const run = async () => {
      const data = new TextEncoder().encode(input);
      const buf = await crypto.subtle.digest(algo, data);
      if (!cancelled) setHash(Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join(''));
    };
    run();
    return () => { cancelled = true; };
  }, [input, algo]);

  const copy = async () => { await navigator.clipboard.writeText(hash); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-4">
      <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type or paste text — the hash updates live…" className="w-full h-24 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      <div className="flex gap-2">
        {ALGOS.map((a) => (
          <button key={a} onClick={() => setAlgo(a)} className={`flex-1 py-2 rounded-lg text-xs font-mono font-medium border transition ${algo === a ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{a}</button>
        ))}
      </div>
      {hash ? (
        <div className="rounded-lg bg-muted/60 border border-border p-4 flex items-start gap-3 animate-in fade-in duration-300">
          <p className="flex-1 text-xs font-mono break-all text-primary select-all">{hash}</p>
          <button onClick={copy} className="shrink-0 p-2 rounded-md hover:bg-secondary transition">{copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}</button>
        </div>
      ) : (
        <div className="rounded-lg bg-muted/40 border border-border p-4 text-center text-sm text-muted-foreground">Type some text above to see its hash</div>
      )}
      {hash && <p className="text-xs text-muted-foreground">{hash.length} hex characters · {hash.length * 4} bits</p>}
    </div>
  );
}
