import { useState, useMemo } from 'react';
import { Copy, Check, RotateCcw, ArrowRightLeft } from 'lucide-react';

const COMMON_PATTERNS = [
  { label: 'Email → [REDACTED]', pattern: '[\\w.-]+@[\\w.-]+\\.[a-z]{2,}', replacement: '[REDACTED]', flags: 'gi' },
  { label: 'Phone → ***', pattern: '\\d{3}[-.]?\\d{3}[-.]?\\d{4}', replacement: '***-***-****', flags: 'g' },
  { label: 'Trim whitespace', pattern: '^\\s+|\\s+$', replacement: '', flags: 'gm' },
  { label: 'Double spaces', pattern: '  +', replacement: ' ', flags: 'g' },
  { label: 'Remove HTML tags', pattern: '<[^>]+>', replacement: '', flags: 'g' },
  { label: 'camelCase → snake', pattern: '([a-z])([A-Z])', replacement: '$1_$2', flags: 'g' },
  { label: 'Tabs → 2 spaces', pattern: '\\t', replacement: '  ', flags: 'g' },
];

export default function RegexReplacer() {
  const [input, setInput] = useState('Hello World! Hello Everyone!');
  const [pattern, setPattern] = useState('Hello');
  const [replacement, setReplacement] = useState('Hi');
  const [flags, setFlags] = useState('g');
  const [copied, setCopied] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  const { output, error, matchCount } = useMemo(() => {
    try {
      const re = new RegExp(pattern, flags);
      const matches = input.match(new RegExp(pattern, flags.includes('g') ? flags : flags + 'g'));
      return { output: input.replace(re, replacement), error: '', matchCount: matches?.length || 0 };
    } catch (e: any) {
      return { output: '', error: e.message, matchCount: 0 };
    }
  }, [input, pattern, replacement, flags]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const applyPreset = (p: typeof COMMON_PATTERNS[0]) => {
    setPattern(p.pattern); setReplacement(p.replacement); setFlags(p.flags);
  };

  // Highlighted input showing matches
  const highlightedInput = useMemo(() => {
    if (!pattern || error) return null;
    try {
      const re = new RegExp(`(${pattern})`, flags.includes('g') ? flags : flags + 'g');
      const parts = input.split(re);
      return parts.map((part, i) => {
        if (i % 2 === 1) return <mark key={i} className="bg-primary/30 text-primary rounded px-0.5">{part}</mark>;
        return <span key={i}>{part}</span>;
      });
    } catch { return null; }
  }, [input, pattern, flags, error]);

  return (
    <div className="space-y-4">
      {/* Preset patterns */}
      <div>
        <button onClick={() => setShowPresets(!showPresets)}
          className="text-[11px] text-muted-foreground hover:text-foreground transition mb-1.5">
          {showPresets ? '▾ Common patterns' : '▸ Common patterns'}
        </button>
        {showPresets && (
          <div className="flex flex-wrap gap-1.5">
            {COMMON_PATTERNS.map(p => (
              <button key={p.label} onClick={() => applyPreset(p)}
                className="px-2.5 py-1 rounded-lg text-[11px] border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition">
                {p.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <textarea value={input} onChange={e => setInput(e.target.value)} rows={4} placeholder="Input text…"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Pattern (regex)</label>
          <input value={pattern} onChange={e => setPattern(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <div className="space-y-1">
          <label className="text-xs text-muted-foreground">Replace with (supports $1, $2…)</label>
          <input value={replacement} onChange={e => setReplacement(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex gap-1.5">
          {[{ f: 'g', label: 'Global' }, { f: 'i', label: 'Case-insensitive' }, { f: 'm', label: 'Multiline' }, { f: 's', label: 'Dotall' }].map(({ f, label }) => (
            <button key={f} onClick={() => setFlags(fl => fl.includes(f) ? fl.replace(f, '') : fl + f)} title={label}
              className={`w-8 h-8 rounded-lg border text-xs font-mono font-bold transition ${flags.includes(f) ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              {f}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground ml-2">/{pattern}/{flags}</span>
        {matchCount > 0 && <span className="text-xs text-primary ml-auto">{matchCount} match{matchCount !== 1 ? 'es' : ''}</span>}
      </div>

      {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}

      {/* Highlighted preview */}
      {highlightedInput && !error && (
        <div className="space-y-1">
          <div className="text-[10px] text-muted-foreground uppercase tracking-widest">Matches highlighted</div>
          <div className="rounded-lg border border-border bg-muted/20 p-3 text-sm whitespace-pre-wrap break-all max-h-32 overflow-auto">
            {highlightedInput}
          </div>
        </div>
      )}

      {output && !error && (
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">Result</span>
            <button onClick={copy} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1">
              {copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
            </button>
          </div>
          <pre className="rounded-lg border border-border bg-card p-3 text-sm font-mono whitespace-pre-wrap break-all max-h-40 overflow-auto select-all">
            {output}
          </pre>
          <div className="text-[10px] text-muted-foreground">
            {input.length} → {output.length} chars
          </div>
        </div>
      )}
    </div>
  );
}
