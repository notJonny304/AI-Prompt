import { useState, useMemo } from 'react';
import { Copy, Check, Download, RotateCcw } from 'lucide-react';

export default function JsMinifier() {
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [mode, setMode] = useState<'minify' | 'beautify'>('minify');

  const output = useMemo(() => {
    if (!input.trim()) return '';
    if (mode === 'minify') {
      return input
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/\/\/.*$/gm, '')
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}();,:<>=+\-*/&|!?])\s*/g, '$1')
        .trim();
    }
    // Simple beautify
    let result = '';
    let indent = 0;
    let inString = false;
    let stringChar = '';
    const src = input.trim();
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inString) {
        result += ch;
        if (ch === stringChar && src[i - 1] !== '\\') inString = false;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        inString = true; stringChar = ch; result += ch; continue;
      }
      if (ch === '{' || ch === '[') {
        indent++;
        result += ch + '\n' + '  '.repeat(indent);
      } else if (ch === '}' || ch === ']') {
        indent = Math.max(0, indent - 1);
        result += '\n' + '  '.repeat(indent) + ch;
      } else if (ch === ',') {
        result += ',\n' + '  '.repeat(indent);
      } else if (ch === ';') {
        result += ';\n' + '  '.repeat(indent);
      } else {
        result += ch;
      }
    }
    return result;
  }, [input, mode]);

  const stats = useMemo(() => {
    if (!input || !output) return null;
    const origSize = new Blob([input]).size;
    const newSize = new Blob([output]).size;
    const diff = origSize - newSize;
    const pct = origSize > 0 ? Math.round((Math.abs(diff) / origSize) * 100) : 0;
    return { origSize, newSize, diff, pct };
  }, [input, output]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const download = () => {
    const blob = new Blob([output], { type: 'text/javascript' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = mode === 'minify' ? 'script.min.js' : 'script.js';
    a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['minify', 'beautify'] as const).map(m => (
          <button key={m} onClick={() => setMode(m)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition capitalize ${mode === m ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {m}
          </button>
        ))}
        <button onClick={() => setInput('')} className="ml-auto text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste JavaScript code…" rows={8}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
      {stats && (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{stats.origSize.toLocaleString()} → {stats.newSize.toLocaleString()} bytes</span>
          <span className={`font-bold ${stats.diff > 0 ? 'text-green-500' : stats.diff < 0 ? 'text-amber-500' : 'text-muted-foreground'}`}>
            {stats.diff > 0 ? `-${stats.pct}%` : stats.diff < 0 ? `+${stats.pct}%` : '0%'}
          </span>
        </div>
      )}
      {output && (
        <>
          <pre className="rounded-lg border border-border bg-card p-4 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap break-all select-all max-h-64">
            {output}
          </pre>
          <div className="flex gap-2">
            <button onClick={copy} className="tool-btn flex items-center gap-1.5 text-xs">
              {copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
            </button>
            <button onClick={download} className="tool-btn flex items-center gap-1.5 text-xs">
              <Download className="w-3 h-3" /> Download
            </button>
          </div>
        </>
      )}
    </div>
  );
}
