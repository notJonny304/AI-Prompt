import { useState, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';

const TRANSFORMS: { label: string; fn: (s: string) => string }[] = [
  { label: 'UPPERCASE', fn: (s) => s.toUpperCase() },
  { label: 'lowercase', fn: (s) => s.toLowerCase() },
  { label: 'Title Case', fn: (s) => s.replace(/\w\S*/g, (t) => t.charAt(0).toUpperCase() + t.slice(1).toLowerCase()) },
  { label: 'Sentence case', fn: (s) => s.toLowerCase().replace(/(^\s*|[.!?]\s+)(\w)/g, (_, p, c) => p + c.toUpperCase()) },
  { label: 'camelCase', fn: (s) => s.toLowerCase().replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) },
  { label: 'PascalCase', fn: (s) => s.toLowerCase().replace(/(^|[^a-zA-Z0-9])(.)/g, (_, __, c) => c.toUpperCase()).replace(/[^a-zA-Z0-9]/g, '') },
  { label: 'snake_case', fn: (s) => s.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
  { label: 'kebab-case', fn: (s) => s.toLowerCase().replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '') },
  { label: 'CONSTANT_CASE', fn: (s) => s.toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '') },
  { label: 'aLtErNaTiNg', fn: (s) => s.split('').map((c, i) => i % 2 ? c.toUpperCase() : c.toLowerCase()).join('') },
];

export default function CaseConverter() {
  const [input, setInput] = useState('');
  const [activeLabel, setActiveLabel] = useState('Title Case');
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    if (!input) return '';
    const t = TRANSFORMS.find((t) => t.label === activeLabel);
    return t ? t.fn(input) : input;
  }, [input, activeLabel]);

  const copy = async () => { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-4">
      <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder="Type or paste text to convert — it updates live…" className="w-full h-24 rounded-lg bg-muted border border-border p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      <div className="flex flex-wrap gap-2">
        {TRANSFORMS.map((t) => (
          <button key={t.label} onClick={() => setActiveLabel(t.label)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${activeLabel === t.label ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground hover:text-foreground'}`}>{t.label}</button>
        ))}
      </div>
      {result && (
        <div className="rounded-lg bg-muted/60 border border-border p-4 flex items-start gap-3 animate-in fade-in duration-200">
          <p className="flex-1 text-sm font-mono break-all text-primary select-all whitespace-pre-wrap">{result}</p>
          <button onClick={copy} className="shrink-0 p-2 rounded-md hover:bg-secondary transition">{copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}</button>
        </div>
      )}
    </div>
  );
}
