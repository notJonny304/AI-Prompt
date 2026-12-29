import { useState } from 'react';

export default function PercentageCalc() {
  const [a1, setA1] = useState('');
  const [a2, setA2] = useState('');
  const [b1, setB1] = useState('');
  const [b2, setB2] = useState('');
  const [c1, setC1] = useState('');
  const [c2, setC2] = useState('');

  const r1 = a1 && a2 ? ((+a1 / 100) * +a2).toFixed(4).replace(/\.?0+$/, '') : '';
  const r2 = b1 && b2 ? ((+b1 / +b2) * 100).toFixed(4).replace(/\.?0+$/, '') : '';
  const r3 = c1 && c2 ? (((+c2 - +c1) / +c1) * 100).toFixed(4).replace(/\.?0+$/, '') : '';

  const Card = ({ children }: { children: React.ReactNode }) => (
    <div className="rounded-lg bg-muted/40 border border-border p-4 space-y-3">{children}</div>
  );

  const Input = ({ val, set, w }: { val: string; set: (s: string) => void; w?: string }) => (
    <input type="number" value={val} onChange={(e) => set(e.target.value)} className={`${w || 'w-24'} rounded-lg bg-background border border-border px-3 py-2 text-sm font-mono text-center focus:outline-none focus:ring-1 focus:ring-primary/40`} />
  );

  return (
    <div className="space-y-4">
      <Card>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">What is X% of Y?</p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm">What is</span>
          <Input val={a1} set={setA1} w="w-20" />
          <span className="text-sm">% of</span>
          <Input val={a2} set={setA2} />
          <span className="text-sm">=</span>
          <span className="text-sm font-bold text-primary font-mono min-w-[3rem]">{r1 || '…'}</span>
        </div>
      </Card>
      <Card>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">X is what % of Y?</p>
        <div className="flex items-center gap-2 flex-wrap">
          <Input val={b1} set={setB1} />
          <span className="text-sm">is what % of</span>
          <Input val={b2} set={setB2} />
          <span className="text-sm">=</span>
          <span className="text-sm font-bold text-primary font-mono min-w-[3rem]">{r2 ? `${r2}%` : '…'}</span>
        </div>
      </Card>
      <Card>
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">% Change</p>
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm">From</span>
          <Input val={c1} set={setC1} />
          <span className="text-sm">to</span>
          <Input val={c2} set={setC2} />
          <span className="text-sm">=</span>
          <span className={`text-sm font-bold font-mono min-w-[3rem] ${r3 && +r3 >= 0 ? 'text-primary' : 'text-destructive'}`}>{r3 ? `${+r3 > 0 ? '+' : ''}${r3}%` : '…'}</span>
        </div>
      </Card>
    </div>
  );
}
