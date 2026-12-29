import { useState } from 'react';

export default function BmiCalculator() {
  const [unit, setUnit] = useState<'metric' | 'imperial'>('metric');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [feet, setFeet] = useState('');
  const [inches, setInches] = useState('');

  let bmi = 0;
  if (unit === 'metric' && weight && height) {
    bmi = +weight / ((+height / 100) ** 2);
  } else if (unit === 'imperial' && weight && (feet || inches)) {
    const totalIn = (+feet * 12) + (+inches || 0);
    if (totalIn > 0) bmi = (+weight * 703) / (totalIn ** 2);
  }
  bmi = Math.round(bmi * 10) / 10;

  const category = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
  const catColor = bmi < 18.5 ? 'text-blue-400' : bmi < 25 ? 'text-primary' : bmi < 30 ? 'text-yellow-400' : 'text-destructive';
  const pct = Math.min(100, (bmi / 40) * 100);

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {(['metric', 'imperial'] as const).map((u) => (
          <button key={u} onClick={() => setUnit(u)} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${unit === u ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{u === 'metric' ? 'Metric (kg/cm)' : 'Imperial (lb/ft)'}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Weight ({unit === 'metric' ? 'kg' : 'lb'})</label>
          <input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
        </div>
        {unit === 'metric' ? (
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Height (cm)</label>
            <input type="number" value={height} onChange={(e) => setHeight(e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
          </div>
        ) : (
          <div className="flex gap-2">
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">Feet</label>
              <input type="number" value={feet} onChange={(e) => setFeet(e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
            </div>
            <div className="flex-1">
              <label className="text-xs text-muted-foreground mb-1 block">Inches</label>
              <input type="number" value={inches} onChange={(e) => setInches(e.target.value)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
            </div>
          </div>
        )}
      </div>
      {bmi > 0 && (
        <div className="rounded-lg bg-muted/40 border border-border p-5 space-y-3 text-center">
          <p className="text-4xl font-bold text-foreground">{bmi}</p>
          <p className={`text-sm font-semibold ${catColor}`}>{category}</p>
          <div className="w-full h-2 rounded-full bg-muted relative overflow-hidden">
            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-blue-400 via-primary via-50% via-yellow-400 to-red-400" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-muted-foreground"><span>Underweight</span><span>Normal</span><span>Overweight</span><span>Obese</span></div>
        </div>
      )}
    </div>
  );
}
