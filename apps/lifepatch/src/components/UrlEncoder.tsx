import { useState, useMemo } from 'react';
import { Copy, Check, ArrowRightLeft, ArrowDown } from 'lucide-react';

type Mode = 'encodeURI' | 'decodeURI' | 'encodeComponent' | 'decodeComponent';

const MODES: { value: Mode; label: string; desc: string }[] = [
  { value: 'encodeComponent', label: 'Encode Component', desc: 'encodeURIComponent — encodes everything except A-Z a-z 0-9 - _ . ! ~ * \'( )' },
  { value: 'decodeComponent', label: 'Decode Component', desc: 'decodeURIComponent' },
  { value: 'encodeURI', label: 'Encode URI', desc: 'encodeURI — preserves :/?#[]@!$&\'()*+,;=' },
  { value: 'decodeURI', label: 'Decode URI', desc: 'decodeURI' },
];

const COMMON_ENCODINGS = [
  { char: ' ', encoded: '%20' }, { char: '&', encoded: '%26' }, { char: '=', encoded: '%3D' },
  { char: '?', encoded: '%3F' }, { char: '#', encoded: '%23' }, { char: '/', encoded: '%2F' },
  { char: '+', encoded: '%2B' }, { char: '@', encoded: '%40' }, { char: ':', encoded: '%3A' },
  { char: '"', encoded: '%22' }, { char: '<', encoded: '%3C' }, { char: '>', encoded: '%3E' },
];

export default function UrlEncoder() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('encodeComponent');
  const [copied, setCopied] = useState<string | null>(null);

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: '' };
    try {
      const fn = { encodeComponent: encodeURIComponent, decodeComponent: decodeURIComponent, encodeURI: encodeURI, decodeURI: decodeURI };
      return { output: fn[mode](input), error: '' };
    } catch { return { output: '', error: 'Invalid encoded string.' }; }
  }, [input, mode]);

  const stats = useMemo(() => {
    if (!input || !output) return null;
    const diff = output.length - input.length;
    return { inputLen: input.length, outputLen: output.length, diff };
  }, [input, output]);

  const copy = (val: string, id: string) => { navigator.clipboard.writeText(val); setCopied(id); setTimeout(() => setCopied(null), 1500); };

  const currentModeInfo = MODES.find(m => m.value === mode)!;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {MODES.map(m => (
          <button key={m.value} onClick={() => setMode(m.value)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition ${mode === m.value ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {m.label}
          </button>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">{currentModeInfo.desc}</p>

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode.includes('encode') ? 'hello world & more!' : 'hello%20world%20%26%20more!'}
        className="w-full h-24 rounded-lg bg-muted/50 border border-border px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />

      {error && <p className="text-sm text-destructive">{error}</p>}

      {output && input && !error && (
        <div className="relative rounded-lg bg-muted/40 border border-border px-4 py-3">
          <pre className="text-sm font-mono text-primary whitespace-pre-wrap break-all pr-8">{output}</pre>
          <button onClick={() => copy(output, 'result')} className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-secondary transition text-muted-foreground">
            {copied === 'result' ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      )}

      {stats && (
        <div className="text-[10px] text-muted-foreground">
          {stats.inputLen} → {stats.outputLen} chars ({stats.diff > 0 ? `+${stats.diff}` : stats.diff})
        </div>
      )}

      {/* Swap button */}
      {output && !error && (
        <button onClick={() => { setInput(output); setMode(mode.includes('encode') ? mode.replace('encode', 'decode') as Mode : mode.replace('decode', 'encode') as Mode); }}
          className="tool-btn flex items-center gap-1.5 text-xs">
          <ArrowRightLeft className="w-3 h-3" /> Swap input ↔ output
        </button>
      )}

      {/* Quick reference */}
      <details className="text-xs">
        <summary className="text-muted-foreground cursor-pointer hover:text-foreground transition">Common URL encodings</summary>
        <div className="grid grid-cols-4 gap-1.5 mt-2">
          {COMMON_ENCODINGS.map(({ char, encoded }) => (
            <div key={encoded} className="flex items-center justify-between bg-muted/30 rounded px-2 py-1 font-mono">
              <span className="text-foreground">{char === ' ' ? '(space)' : char}</span>
              <span className="text-primary">{encoded}</span>
            </div>
          ))}
        </div>
      </details>
    </div>
  );
}
