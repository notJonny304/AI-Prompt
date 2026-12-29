import { useState, useMemo } from 'react';
import { Copy, Check, RefreshCw, Sparkles } from 'lucide-react';

const CHARS = { upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', lower: 'abcdefghijklmnopqrstuvwxyz', digits: '0123456789', special: '!@#$%^&*()_+-=[]{}|;:,.<>?' };

function randomString(length: number, charset: string): string {
  const arr = new Uint32Array(length);
  crypto.getRandomValues(arr);
  return Array.from(arr, v => charset[v % charset.length]).join('');
}

export default function RandomStringGen() {
  const [length, setLength] = useState(32);
  const [count, setCount] = useState(5);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useDigits, setUseDigits] = useState(true);
  const [useSpecial, setUseSpecial] = useState(false);
  const [prefix, setPrefix] = useState('');
  const [suffix, setSuffix] = useState('');
  const [strings, setStrings] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const charset = useMemo(() => {
    let s = '';
    if (useUpper) s += CHARS.upper;
    if (useLower) s += CHARS.lower;
    if (useDigits) s += CHARS.digits;
    if (useSpecial) s += CHARS.special;
    return s || CHARS.lower;
  }, [useUpper, useLower, useDigits, useSpecial]);

  const generate = () => {
    setStrings(Array.from({ length: count }, () => prefix + randomString(length, charset) + suffix));
  };

  const copy = (i: number) => { navigator.clipboard.writeText(strings[i]); setCopied(i); setTimeout(() => setCopied(null), 1500); };
  const copyAll = () => { navigator.clipboard.writeText(strings.join('\n')); setCopied(-1); setTimeout(() => setCopied(null), 1500); };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Length: {length}</label>
          <input type="range" min={4} max={128} value={length} onChange={e => setLength(+e.target.value)} className="w-full accent-primary" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Count</label>
          <input type="number" min={1} max={50} value={count} onChange={e => setCount(Math.max(1, Math.min(50, +e.target.value || 1)))} className="tool-input font-mono" />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {([['A-Z', useUpper, setUseUpper], ['a-z', useLower, setUseLower], ['0-9', useDigits, setUseDigits], ['!@#', useSpecial, setUseSpecial]] as const).map(([label, val, setter]) => (
          <label key={label} className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
            <input type="checkbox" checked={val as boolean} onChange={e => (setter as (v: boolean) => void)(e.target.checked)} className="accent-primary" /> {label}
          </label>
        ))}
      </div>

      <div className="flex gap-2">
        <input value={prefix} onChange={e => setPrefix(e.target.value)} placeholder="Prefix" className="tool-input w-28" />
        <input value={suffix} onChange={e => setSuffix(e.target.value)} placeholder="Suffix" className="tool-input w-28" />
      </div>

      <div className="flex gap-2">
        <button onClick={generate} className="tool-btn flex-1 flex items-center justify-center gap-2"><Sparkles className="w-3.5 h-3.5" /> Generate</button>
        {strings.length > 0 && <button onClick={copyAll} className="tool-btn-secondary flex items-center gap-2">{copied === -1 ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} All</button>}
      </div>

      {strings.length > 0 && (
        <div className="space-y-1 max-h-64 overflow-y-auto">
          {strings.map((s, i) => (
            <div key={i} className="flex items-center gap-2 group">
              <code className="flex-1 text-[11px] font-mono bg-muted/30 rounded-lg px-3 py-2 border border-border/50 break-all">{s}</code>
              <button onClick={() => copy(i)} className="opacity-0 group-hover:opacity-100 p-1.5 rounded hover:bg-muted transition shrink-0">
                {copied === i ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">Entropy: ~{Math.round(Math.log2(charset.length) * length)} bits per string. Generated with Web Crypto API.</p>
    </div>
  );
}
