import { useState } from 'react';
import { Copy, Check, ArrowRightLeft } from 'lucide-react';

const BASES = [
  { label: 'Decimal', base: 10, prefix: '' },
  { label: 'Binary', base: 2, prefix: '0b' },
  { label: 'Octal', base: 8, prefix: '0o' },
  { label: 'Hexadecimal', base: 16, prefix: '0x' },
];

export default function NumberBaseConverter() {
  const [input, setInput] = useState('');
  const [fromBase, setFromBase] = useState(10);
  const [copied, setCopied] = useState('');

  const parsed = parseInt(input, fromBase);
  const valid = !isNaN(parsed) && input.trim() !== '';

  const copy = async (v: string) => { await navigator.clipboard.writeText(v); setCopied(v); setTimeout(() => setCopied(''), 1500); };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Input base</label>
        <div className="flex gap-2">
          {BASES.map((b) => (
            <button key={b.base} onClick={() => { setFromBase(b.base); setInput(''); }} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${fromBase === b.base ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{b.label}</button>
          ))}
        </div>
      </div>
      <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={`Enter a ${BASES.find((b) => b.base === fromBase)?.label.toLowerCase()} number…`} className="w-full rounded-lg bg-muted border border-border px-4 py-3 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      {valid && (
        <div className="space-y-2 animate-in fade-in duration-200">
          {BASES.map((b) => {
            const val = b.prefix + parsed.toString(b.base).toUpperCase();
            return (
              <div key={b.base} className="flex items-center gap-3 rounded-lg bg-muted/60 border border-border px-4 py-2.5">
                <span className="text-xs text-muted-foreground w-16 font-medium">{b.label}</span>
                <span className="flex-1 text-sm font-mono text-primary">{val}</span>
                <button onClick={() => copy(val)} className="p-1.5 rounded hover:bg-secondary transition">{copied === val ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}</button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
