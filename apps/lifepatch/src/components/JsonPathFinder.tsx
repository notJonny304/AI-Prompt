import { useState, useMemo } from 'react';
import { Copy, Check, ChevronRight, ChevronDown, Sparkles } from 'lucide-react';

const SAMPLE_JSON = `{
  "user": {
    "name": "John",
    "age": 30,
    "address": {
      "city": "Springfield",
      "zip": "62704"
    },
    "tags": ["admin", "editor"],
    "items": [
      { "id": 1, "label": "Widget" },
      { "id": 2, "label": "Gadget" }
    ]
  }
}`;

export default function JsonPathFinder() {
  const [json, setJson] = useState(SAMPLE_JSON);
  const [path, setPath] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState('');

  const parsed = useMemo(() => {
    try { setError(''); return JSON.parse(json); }
    catch (e: any) { setError(e.message); return null; }
  }, [json]);

  const query = (obj: any, p: string): any => {
    if (!p) return obj;
    const parts = p.split('.').flatMap(s => {
      const m = s.match(/^(\w+)\[(\d+)\]$/);
      return m ? [m[1], parseInt(m[2])] : [s];
    });
    let cur = obj;
    for (const k of parts) { if (cur == null) return undefined; cur = cur[k]; }
    return cur;
  };

  const run = () => {
    try {
      const obj = JSON.parse(json);
      const r = query(obj, path);
      setResult(JSON.stringify(r, null, 2) ?? 'undefined');
    } catch (e: any) { setResult('Error: ' + e.message); }
  };

  // All possible paths
  const allPaths = useMemo(() => {
    if (!parsed) return [];
    const paths: { path: string; type: string; preview: string }[] = [];
    const walk = (obj: any, prefix: string) => {
      if (obj === null || obj === undefined) return;
      if (Array.isArray(obj)) {
        paths.push({ path: prefix, type: `array[${obj.length}]`, preview: JSON.stringify(obj).slice(0, 60) });
        obj.forEach((item, i) => walk(item, `${prefix}[${i}]`));
      } else if (typeof obj === 'object') {
        if (prefix) paths.push({ path: prefix, type: 'object', preview: '{…}' });
        Object.entries(obj).forEach(([key, val]) => {
          walk(val, prefix ? `${prefix}.${key}` : key);
        });
      } else {
        paths.push({ path: prefix, type: typeof obj, preview: String(obj).slice(0, 60) });
      }
    };
    walk(parsed, '');
    return paths;
  }, [parsed]);

  const copy = (val: string, id: string) => {
    navigator.clipboard.writeText(val);
    setCopied(id); setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs text-muted-foreground">JSON Input</label>
        <button onClick={() => { setJson(SAMPLE_JSON); setResult(''); }} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Sample
        </button>
      </div>
      <textarea value={json} onChange={e => setJson(e.target.value)} rows={8} placeholder="Paste JSON…"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
      {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}

      <div className="flex gap-2">
        <input value={path} onChange={e => setPath(e.target.value)} onKeyDown={e => e.key === 'Enter' && run()}
          placeholder="Path: user.name or user.items[0].label"
          className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" />
        <button onClick={run} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition">Query</button>
      </div>

      {result && (
        <div className="rounded-lg border border-border p-3 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Result</span>
            <button onClick={() => copy(result, 'result')} className="text-xs text-muted-foreground hover:text-primary transition">
              {copied === 'result' ? <Check className="w-3 h-3 inline" /> : <Copy className="w-3 h-3 inline" />}
            </button>
          </div>
          <pre className="text-xs font-mono text-foreground whitespace-pre-wrap break-all max-h-40 overflow-auto">{result}</pre>
        </div>
      )}

      {/* All paths browser */}
      {allPaths.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">All paths ({allPaths.length})</div>
          <div className="rounded-lg border border-border bg-muted/20 max-h-56 overflow-y-auto">
            {allPaths.map((p, i) => (
              <div key={i} className="flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-muted/40 transition cursor-pointer border-b border-border/30 last:border-0"
                onClick={() => { setPath(p.path); const r = query(parsed, p.path); setResult(JSON.stringify(r, null, 2) ?? 'undefined'); }}>
                <code className="font-mono text-primary flex-shrink-0">{p.path}</code>
                <span className="text-muted-foreground text-[10px] px-1.5 py-0.5 rounded bg-muted/50">{p.type}</span>
                <span className="text-muted-foreground truncate ml-auto">{p.preview}</span>
                <button onClick={e => { e.stopPropagation(); copy(p.path, `path-${i}`); }}
                  className="shrink-0 text-muted-foreground hover:text-primary">
                  {copied === `path-${i}` ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
