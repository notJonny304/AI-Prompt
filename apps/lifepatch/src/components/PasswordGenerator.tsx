import { useState, useEffect, useCallback } from 'react';
import { Copy, Check, RefreshCw, Eye, EyeOff } from 'lucide-react';

export default function PasswordGenerator() {
  const [length, setLength] = useState(20);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [numbers, setNumbers] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);
  const [hidden, setHidden] = useState(false);

  const generate = useCallback(() => {
    let chars = '';
    if (upper) chars += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    if (lower) chars += 'abcdefghijklmnopqrstuvwxyz';
    if (numbers) chars += '0123456789';
    if (symbols) chars += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    if (!chars) { chars = 'abcdefghijklmnopqrstuvwxyz'; }
    const arr = new Uint32Array(length);
    crypto.getRandomValues(arr);
    setPassword(Array.from(arr, (v) => chars[v % chars.length]).join(''));
    setCopied(false);
  }, [length, upper, lower, numbers, symbols]);

  useEffect(() => { generate(); }, [generate]);

  const copy = async () => { await navigator.clipboard.writeText(password); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const strength = length >= 20 && upper && lower && numbers && symbols ? 'Strong' : length >= 12 && [upper, lower, numbers, symbols].filter(Boolean).length >= 3 ? 'Good' : 'Weak';
  const strengthColor = strength === 'Strong' ? 'text-primary' : strength === 'Good' ? 'text-accent' : 'text-destructive';
  const strengthPct = strength === 'Strong' ? 100 : strength === 'Good' ? 60 : 25;

  const toggles = [
    { label: 'A-Z', value: upper, set: setUpper },
    { label: 'a-z', value: lower, set: setLower },
    { label: '0-9', value: numbers, set: setNumbers },
    { label: '!@#', value: symbols, set: setSymbols },
  ];

  return (
    <div className="space-y-5">
      {password && (
        <div className="space-y-2">
          <div className="rounded-lg bg-muted/60 border border-border p-4 flex items-center gap-3">
            <p className="flex-1 text-sm font-mono break-all text-primary select-all">{hidden ? '•'.repeat(password.length) : password}</p>
            <button onClick={() => setHidden(!hidden)} className="shrink-0 p-2 rounded-md hover:bg-secondary transition text-muted-foreground" title={hidden ? 'Show' : 'Hide'}>{hidden ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}</button>
            <button onClick={copy} className="shrink-0 p-2 rounded-md hover:bg-secondary transition">{copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}</button>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
              <div className={`h-full rounded-full transition-all duration-300 ${strength === 'Strong' ? 'bg-primary' : strength === 'Good' ? 'bg-accent' : 'bg-destructive'}`} style={{ width: `${strengthPct}%` }} />
            </div>
            <p className={`text-xs font-medium ${strengthColor}`}>{strength}</p>
          </div>
        </div>
      )}
      <div className="space-y-2">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground">Length</span><span className="font-mono text-primary font-semibold">{length}</span></div>
        <input type="range" min={4} max={64} value={length} onChange={(e) => setLength(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))] h-1.5" />
      </div>
      <div className="flex gap-2">
        {toggles.map((t) => (
          <button key={t.label} onClick={() => t.set(!t.value)} className={`flex-1 py-2 rounded-lg text-xs font-mono font-medium border transition ${t.value ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{t.label}</button>
        ))}
      </div>
      <button onClick={generate} className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition flex items-center justify-center gap-2"><RefreshCw className="w-4 h-4" /> Regenerate</button>
    </div>
  );
}
