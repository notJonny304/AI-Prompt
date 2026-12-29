import { useState, useMemo } from 'react';
import { Copy, Check, Download, RotateCcw, ArrowRightLeft, Sparkles } from 'lucide-react';

function minifyCss(css: string): string {
  return css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim();
}

function beautifyCss(css: string): string {
  let result = '';
  let indent = 0;
  const cleaned = minifyCss(css);
  for (let i = 0; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (ch === '{') {
      result += ' {\n'; indent++;
      result += '  '.repeat(indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      result += '\n' + '  '.repeat(indent) + '}\n' + '  '.repeat(indent);
    } else if (ch === ';') {
      result += ';\n' + '  '.repeat(indent);
    } else if (ch === ':') {
      result += ': ';
    } else if (ch === ',') {
      result += ',\n' + '  '.repeat(indent);
    } else {
      result += ch;
    }
  }
  return result.trim().replace(/\n{3,}/g, '\n\n');
}

const SAMPLE_CSS = `.container {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 2rem;
  /* Main container */
}

.header {
  font-size: 1.5rem;
  font-weight: 700;
  color: #333;
  margin-bottom: 1rem;
}

.button {
  background: #3b82f6;
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  border: none;
  cursor: pointer;
}

.button:hover {
  background: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}`;

export default function CssMinifier() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'minify' | 'beautify'>('minify');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input.trim()) return '';
    return mode === 'minify' ? minifyCss(input) : beautifyCss(input);
  }, [input, mode]);

  const stats = useMemo(() => {
    if (!input || !output) return null;
    const origBytes = new Blob([input]).size;
    const newBytes = new Blob([output]).size;
    const diff = origBytes - newBytes;
    const pct = origBytes > 0 ? Math.round((Math.abs(diff) / origBytes) * 100) : 0;
    const ruleCount = (output.match(/{/g) || []).length;
    const propCount = (output.match(/;/g) || []).length + (output.match(/}/g) || []).length;
    return { origBytes, newBytes, diff, pct, ruleCount, propCount };
  }, [input, output]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1200); };
  const download = () => {
    const blob = new Blob([output], { type: 'text/css' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = mode === 'minify' ? 'styles.min.css' : 'styles.css';
    a.click(); URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          {(['minify', 'beautify'] as const).map(m => (
            <button key={m} onClick={() => setMode(m)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition capitalize ${mode === m ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
              {m}
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <button onClick={() => setInput(SAMPLE_CSS)} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> Sample
          </button>
          <button onClick={() => setInput('')} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
            <RotateCcw className="w-3 h-3" /> Clear
          </button>
        </div>
      </div>

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={`.container {\n  display: flex;\n  gap: 1rem;\n}`}
        className="w-full h-36 rounded-lg bg-muted/50 border border-border px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />

      {stats && (
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{stats.origBytes.toLocaleString()} → {stats.newBytes.toLocaleString()} bytes</span>
          <span className={`font-medium ${stats.diff > 0 ? 'text-green-500' : stats.diff < 0 ? 'text-amber-500' : ''}`}>
            {stats.diff > 0 ? `-${stats.pct}%` : stats.diff < 0 ? `+${stats.pct}%` : '0%'}
          </span>
          <span>~{stats.ruleCount} rules</span>
        </div>
      )}

      {output && input && (
        <>
          <div className="relative rounded-lg bg-muted/40 border border-border px-4 py-3">
            <pre className="text-xs font-mono text-primary whitespace-pre-wrap break-all max-h-64 overflow-auto pr-8">{output}</pre>
            <button onClick={copy} className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-secondary transition text-muted-foreground">
              {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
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
