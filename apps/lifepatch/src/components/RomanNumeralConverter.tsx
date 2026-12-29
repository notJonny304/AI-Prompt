import { useState, useMemo } from 'react';
import { Copy, Check } from 'lucide-react';

const NUMERALS: [number, string][] = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];

function toRoman(n: number): string {
  if (n < 1 || n > 3999) return 'Out of range (1–3999)';
  let r = '';
  for (const [val, sym] of NUMERALS) { while (n >= val) { r += sym; n -= val; } }
  return r;
}

function fromRoman(s: string): number | null {
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  const upper = s.toUpperCase().trim();
  if (!/^[IVXLCDM]+$/.test(upper)) return null;
  let total = 0;
  for (let i = 0; i < upper.length; i++) {
    const curr = map[upper[i]], next = map[upper[i + 1]] || 0;
    total += curr < next ? -curr : curr;
  }
  return total;
}

export default function RomanNumeralConverter() {
  const [decimal, setDecimal] = useState('42');
  const [roman, setRoman] = useState('XLII');
  const [copied, setCopied] = useState('');

  const romanResult = useMemo(() => { const n = parseInt(decimal); return isNaN(n) ? '' : toRoman(n); }, [decimal]);
  const decimalResult = useMemo(() => { const n = fromRoman(roman); return n !== null ? String(n) : 'Invalid'; }, [roman]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Decimal → Roman</label>
          <input type="number" value={decimal} onChange={e => { setDecimal(e.target.value); const n = parseInt(e.target.value); if (!isNaN(n) && n >= 1 && n <= 3999) setRoman(toRoman(n)); }} min={1} max={3999} className="tool-input font-mono" />
          <div className="flex items-center gap-2">
            <code className="flex-1 text-2xl font-bold font-mono text-primary bg-muted/50 rounded-lg px-4 py-3 border border-border/50 text-center tracking-wider">{romanResult || '—'}</code>
            <button onClick={() => copy(romanResult, 'r')} className="p-2 rounded-lg hover:bg-muted transition">
              {copied === 'r' ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground">Roman → Decimal</label>
          <input value={roman} onChange={e => { setRoman(e.target.value.toUpperCase()); const n = fromRoman(e.target.value); if (n !== null) setDecimal(String(n)); }} className="tool-input font-mono uppercase tracking-widest" placeholder="Enter Roman numerals…" />
          <div className="flex items-center gap-2">
            <code className="flex-1 text-2xl font-bold font-mono text-accent bg-muted/50 rounded-lg px-4 py-3 border border-border/50 text-center">{decimalResult}</code>
            <button onClick={() => copy(decimalResult, 'd')} className="p-2 rounded-lg hover:bg-muted transition">
              {copied === 'd' ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
            </button>
          </div>
        </div>
      </div>
      <div className="rounded-lg bg-muted/50 border border-border/50 p-3">
        <p className="text-[11px] font-medium text-muted-foreground mb-2">Quick Reference</p>
        <div className="flex flex-wrap gap-2">
          {NUMERALS.filter(([v]) => v >= 1).map(([val, sym]) => (
            <button key={sym} onClick={() => { setDecimal(String(val)); setRoman(sym); }} className="px-2 py-1 rounded border border-border text-[11px] font-mono hover:bg-muted transition">
              <span className="font-bold">{sym}</span> <span className="text-muted-foreground">= {val}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
