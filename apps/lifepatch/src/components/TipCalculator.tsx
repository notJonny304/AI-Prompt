import { useState } from 'react';
import { DollarSign, Users } from 'lucide-react';

export default function TipCalculator() {
  const [bill, setBill] = useState('');
  const [tipPct, setTipPct] = useState(18);
  const [people, setPeople] = useState(1);

  const billNum = parseFloat(bill) || 0;
  const tip = billNum * tipPct / 100;
  const total = billNum + tip;
  const perPerson = people > 0 ? total / people : total;
  const tipPerPerson = people > 0 ? tip / people : tip;

  const PRESETS = [10, 15, 18, 20, 25];

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Bill Amount</label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={bill} onChange={(e) => setBill(e.target.value)} type="number" placeholder="0.00" className="w-full rounded-lg bg-muted border border-border pl-9 pr-4 py-3 text-lg font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
        </div>
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-xs"><span className="text-muted-foreground">Tip</span><span className="font-mono text-primary font-semibold">{tipPct}%</span></div>
        <div className="flex gap-2">
          {PRESETS.map((p) => (
            <button key={p} onClick={() => setTipPct(p)} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${tipPct === p ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{p}%</button>
          ))}
        </div>
        <input type="range" min={0} max={50} value={tipPct} onChange={(e) => setTipPct(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))] h-1.5" />
      </div>
      <div className="space-y-2">
        <div className="flex justify-between text-xs"><span className="text-muted-foreground flex items-center gap-1"><Users className="w-3 h-3" /> Split between</span><span className="font-mono text-primary font-semibold">{people} {people === 1 ? 'person' : 'people'}</span></div>
        <input type="range" min={1} max={20} value={people} onChange={(e) => setPeople(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))] h-1.5" />
      </div>
      {billNum > 0 && (
        <div className="space-y-3 animate-in fade-in duration-200">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 p-4 text-center">
              <p className="text-2xl font-bold text-primary font-mono">${perPerson.toFixed(2)}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">per person</p>
            </div>
            <div className="rounded-lg bg-muted/60 border border-border p-4 text-center">
              <p className="text-lg font-bold text-foreground font-mono">${total.toFixed(2)}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">total</p>
            </div>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted/40 border border-border px-4 py-2.5 text-xs">
            <span className="text-muted-foreground">Tip amount</span>
            <span className="font-mono text-foreground">${tip.toFixed(2)}{people > 1 ? ` (${tipPerPerson.toFixed(2)} each)` : ''}</span>
          </div>
        </div>
      )}
    </div>
  );
}
