import { useState, useMemo } from 'react';
import { Copy, Check, ArrowRightLeft } from 'lucide-react';

function encodeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function decodeHtml(s: string) {
  const el = document.createElement('textarea');
  el.innerHTML = s;
  return el.value;
}

function encodeAllToEntities(s: string) {
  return Array.from(s).map(c => `&#${c.charCodeAt(0)};`).join('');
}

function encodeToNamedEntities(s: string) {
  const map: Record<string, string> = {
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
    '©': '&copy;', '®': '&reg;', '™': '&trade;', '—': '&mdash;', '–': '&ndash;',
    '€': '&euro;', '£': '&pound;', '¥': '&yen;', '¢': '&cent;', '§': '&sect;',
    '°': '&deg;', '±': '&plusmn;', '×': '&times;', '÷': '&divide;',
    ' ': '&nbsp;', '…': '&hellip;', '←': '&larr;', '→': '&rarr;', '↑': '&uarr;', '↓': '&darr;',
  };
  return Array.from(s).map(c => map[c] || c).join('');
}

type Mode = 'encode' | 'decode' | 'numeric' | 'named';

const MODES: { value: Mode; label: string; desc: string }[] = [
  { value: 'encode', label: 'Encode', desc: 'Encode special HTML characters (<, >, &, ", \')' },
  { value: 'decode', label: 'Decode', desc: 'Decode HTML entities back to characters' },
  { value: 'numeric', label: 'All Numeric', desc: 'Convert every character to &#N; numeric entities' },
  { value: 'named', label: 'Named', desc: 'Convert to named entities where possible (&copy;, &mdash;, etc)' },
];

const ENTITY_REFERENCE = [
  { char: '<', entity: '&lt;' }, { char: '>', entity: '&gt;' },
  { char: '&', entity: '&amp;' }, { char: '"', entity: '&quot;' },
  { char: "'", entity: '&apos;' }, { char: '©', entity: '&copy;' },
  { char: '®', entity: '&reg;' }, { char: '™', entity: '&trade;' },
  { char: '—', entity: '&mdash;' }, { char: '–', entity: '&ndash;' },
  { char: '€', entity: '&euro;' }, { char: '£', entity: '&pound;' },
  { char: '°', entity: '&deg;' }, { char: '…', entity: '&hellip;' },
  { char: '→', entity: '&rarr;' }, { char: '←', entity: '&larr;' },
];

export default function HtmlEncoder() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input) return '';
    switch (mode) {
      case 'encode': return encodeHtml(input);
      case 'decode': return decodeHtml(input);
      case 'numeric': return encodeAllToEntities(input);
      case 'named': return encodeToNamedEntities(input);
    }
  }, [input, mode]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1200); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {MODES.map(m => (
          <button key={m.value} onClick={() => setMode(m.value)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${mode === m.value ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {m.label}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">{MODES.find(m => m.value === mode)?.desc}</p>

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode === 'decode' ? '&lt;h1&gt;Hello&lt;/h1&gt;' : '<h1>Hello "World"</h1>'}
        className="w-full h-28 rounded-lg bg-muted/50 border border-border px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />

      {output && input && (
        <div className="relative rounded-lg bg-muted/40 border border-border px-4 py-3">
          <pre className="text-sm font-mono text-primary whitespace-pre-wrap break-all pr-8">{output}</pre>
          <button onClick={copy} className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-secondary transition text-muted-foreground">
            {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      )}

      {output && (
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-muted-foreground">{input.length} → {output.length} chars</span>
          <button onClick={() => { setInput(output); setMode(mode === 'encode' ? 'decode' : mode === 'decode' ? 'encode' : mode); }}
            className="text-xs text-muted-foreground hover:text-primary flex items-center gap-1 transition">
            <ArrowRightLeft className="w-3 h-3" /> Swap
          </button>
        </div>
      )}

      {/* Entity reference */}
      <details className="text-xs">
        <summary className="text-muted-foreground cursor-pointer hover:text-foreground transition">HTML entity reference</summary>
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {ENTITY_REFERENCE.map(({ char, entity }) => (
            <button key={entity} onClick={() => { navigator.clipboard.writeText(entity); }}
              className="flex items-center justify-between bg-muted/30 rounded px-2 py-1 font-mono hover:bg-muted/50 transition">
              <span className="text-foreground">{char}</span>
              <span className="text-primary text-[10px]">{entity}</span>
            </button>
          ))}
        </div>
      </details>
    </div>
  );
}
