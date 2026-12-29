import { useState } from 'react';
import { ShieldCheck, Copy, Check } from 'lucide-react';

const CHECKS = [
  { id: 'length', label: 'At least 12 characters', test: (p: string) => p.length >= 12 },
  { id: 'upper', label: 'Contains uppercase', test: (p: string) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'Contains lowercase', test: (p: string) => /[a-z]/.test(p) },
  { id: 'number', label: 'Contains numbers', test: (p: string) => /\d/.test(p) },
  { id: 'special', label: 'Contains special chars', test: (p: string) => /[^A-Za-z0-9]/.test(p) },
  { id: 'noRepeat', label: 'No 3+ repeated chars', test: (p: string) => !/(.)\1{2,}/.test(p) },
  { id: 'noCommon', label: 'Not a common password', test: (p: string) => !['password', '123456', 'qwerty', 'admin', 'letmein', 'welcome', 'password1'].includes(p.toLowerCase()) },
];

export default function PasswordStrength() {
  const [pw, setPw] = useState('');
  const score = pw ? CHECKS.filter(c => c.test(pw)).length : 0;
  const pct = (score / CHECKS.length) * 100;
  const label = score <= 2 ? 'Weak' : score <= 4 ? 'Fair' : score <= 5 ? 'Good' : 'Strong';
  const color = score <= 2 ? '#ef4444' : score <= 4 ? '#f59e0b' : score <= 5 ? '#22c55e' : '#10b981';

  return (
    <div className="space-y-4">
      <input type="text" value={pw} onChange={e => setPw(e.target.value)} placeholder="Type a password to check…"
        className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" autoComplete="off" />
      {pw && (<>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold" style={{ color }}>{label}</span>
            <span className="text-xs text-muted-foreground font-mono">{score}/{CHECKS.length}</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div className="h-full rounded-full transition-all duration-300" style={{ width: `${pct}%`, background: color }} />
          </div>
        </div>
        <div className="space-y-1.5">
          {CHECKS.map(c => { const pass = c.test(pw); return (
            <div key={c.id} className={`flex items-center gap-2 text-xs ${pass ? 'text-green-500' : 'text-muted-foreground'}`}>
              {pass ? <Check className="w-3.5 h-3.5" /> : <div className="w-3.5 h-3.5 rounded-full border border-border" />}
              {c.label}
            </div>
          ); })}
        </div>
        <div className="rounded-lg border border-border p-3">
          <p className="text-[11px] text-muted-foreground mb-1">Entropy estimate</p>
          <p className="text-lg font-bold font-mono">{pw ? Math.round(Math.log2(Math.pow(
            ((/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/\d/.test(pw) ? 10 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 32 : 0)) || 1,
            pw.length
          ))) : 0} bits</p>
        </div>
      </>)}
    </div>
  );
}
