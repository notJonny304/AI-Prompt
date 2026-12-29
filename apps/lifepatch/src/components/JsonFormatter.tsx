import { useState, useMemo } from 'react';
import { Copy, Check, Braces, Sparkles, Download, RotateCcw, ArrowRightLeft } from 'lucide-react';

const SAMPLES = [
  { label: 'Simple object', json: '{"name":"John Doe","age":30,"email":"john@example.com","address":{"street":"123 Main St","city":"Springfield","state":"IL"},"hobbies":["reading","coding","hiking"],"active":true}' },
  { label: 'Nested array', json: '{"users":[{"id":1,"name":"Alice","roles":["admin","editor"]},{"id":2,"name":"Bob","roles":["viewer"]}],"total":2}' },
  { label: 'API response', json: '{"status":200,"data":{"items":[{"id":"abc-123","title":"Widget","price":29.99,"inStock":true},{"id":"def-456","title":"Gadget","price":49.99,"inStock":false}],"pagination":{"page":1,"total":42,"perPage":10}},"timestamp":"2024-01-15T10:30:00Z"}' },
];

export default function JsonFormatter() {
  const [input, setInput] = useState('');
  const [indent, setIndent] = useState(2);
  const [copied, setCopied] = useState(false);
  const [sortKeys, setSortKeys] = useState(false);

  const { output, error, stats } = useMemo(() => {
    if (!input.trim()) return { output: '', error: '', stats: null };
    try {
      const parsed = JSON.parse(input);
      const sortedStringify = (obj: any, indent: number) => {
        if (!sortKeys) return JSON.stringify(obj, null, indent);
        return JSON.stringify(obj, (_, val) => {
          if (val && typeof val === 'object' && !Array.isArray(val)) {
            return Object.keys(val).sort().reduce((acc, key) => { acc[key] = val[key]; return acc; }, {} as any);
          }
          return val;
        }, indent);
      };
      const formatted = sortedStringify(parsed, indent);
      const minified = JSON.stringify(parsed);
      const keyCount = (JSON.stringify(parsed).match(/"/g)?.length || 0) / 2;
      const depth = (s: string) => { let max = 0, cur = 0; for (const c of s) { if (c === '{' || c === '[') cur++; if (c === '}' || c === ']') cur--; max = Math.max(max, cur); } return max; };
      return {
        output: formatted,
        error: '',
        stats: { keys: Math.round(keyCount), depth: depth(minified), minSize: minified.length, formattedSize: formatted.length }
      };
    } catch (e: any) {
      return { output: '', error: e.message, stats: null };
    }
  }, [input, indent, sortKeys]);

  const minified = useMemo(() => {
    if (!input.trim()) return '';
    try { return JSON.stringify(JSON.parse(input)); } catch { return ''; }
  }, [input]);

  const copy = async (text: string) => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const download = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = filename; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs text-muted-foreground">Paste JSON below</label>
        <div className="flex gap-1.5">
          {SAMPLES.map(s => (
            <button key={s.label} onClick={() => { setInput(s.json); }}
              className="text-[10px] text-muted-foreground hover:text-primary transition px-2 py-0.5 rounded border border-border hover:border-primary/30">
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder='{"name":"test","value":123}'
        className="w-full h-32 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />

      {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">Parse error: {error}</p>}

      <div className="flex flex-wrap gap-2 items-center">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Indent:</span>
          {[2, 4, 8].map(n => (
            <button key={n} onClick={() => setIndent(n)}
              className={`px-2 py-1 rounded font-mono border transition ${indent === n ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border'}`}>{n}</button>
          ))}
          <span>Tab</span>
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer ml-2">
          <input type="checkbox" checked={sortKeys} onChange={e => setSortKeys(e.target.checked)} className="accent-primary" /> Sort keys
        </label>
        <div className="flex-1" />
        <button onClick={() => setInput('')} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
          <span>~{stats.keys} fields</span>
          <span>Depth {stats.depth}</span>
          <span>Min {stats.minSize.toLocaleString()} bytes</span>
          <span>Formatted {stats.formattedSize.toLocaleString()} bytes</span>
        </div>
      )}

      {output && (
        <>
          <div className="relative rounded-lg bg-muted/60 border border-border p-4 animate-in fade-in duration-200">
            <pre className="text-xs font-mono text-primary overflow-auto max-h-72 whitespace-pre-wrap">{output}</pre>
            <button onClick={() => copy(output)} className="absolute top-2 right-2 p-1.5 rounded hover:bg-secondary transition">
              {copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            </button>
          </div>
          <div className="flex gap-2">
            <button onClick={() => copy(output)} className="tool-btn flex items-center gap-1.5 text-xs">
              <Braces className="w-3 h-3" /> Copy Formatted
            </button>
            <button onClick={() => copy(minified)} className="tool-btn flex items-center gap-1.5 text-xs">
              <ArrowRightLeft className="w-3 h-3" /> Copy Minified
            </button>
            <button onClick={() => download(output, 'data.json')} className="tool-btn flex items-center gap-1.5 text-xs">
              <Download className="w-3 h-3" /> Download
            </button>
          </div>
        </>
      )}
    </div>
  );
}
