import { useState } from 'react';
import { ArrowRightLeft } from 'lucide-react';

const UNIT_GROUPS = [
  { label: 'Length', units: [{ n: 'Meters', f: 1 }, { n: 'Kilometers', f: 0.001 }, { n: 'Centimeters', f: 100 }, { n: 'Millimeters', f: 1000 }, { n: 'Miles', f: 0.000621371 }, { n: 'Yards', f: 1.09361 }, { n: 'Feet', f: 3.28084 }, { n: 'Inches', f: 39.3701 }] },
  { label: 'Weight', units: [{ n: 'Kilograms', f: 1 }, { n: 'Grams', f: 1000 }, { n: 'Milligrams', f: 1e6 }, { n: 'Pounds', f: 2.20462 }, { n: 'Ounces', f: 35.274 }, { n: 'Tonnes', f: 0.001 }] },
  { label: 'Temperature', units: [{ n: 'Celsius', f: 1 }, { n: 'Fahrenheit', f: 1 }, { n: 'Kelvin', f: 1 }] },
  { label: 'Volume', units: [{ n: 'Liters', f: 1 }, { n: 'Milliliters', f: 1000 }, { n: 'Gallons (US)', f: 0.264172 }, { n: 'Cups', f: 4.22675 }, { n: 'Fluid Oz', f: 33.814 }] },
];

export default function UnitConverter() {
  const [groupIdx, setGroupIdx] = useState(0);
  const [fromIdx, setFromIdx] = useState(0);
  const [toIdx, setToIdx] = useState(1);
  const [value, setValue] = useState('1');

  const group = UNIT_GROUPS[groupIdx];
  const from = group.units[fromIdx] || group.units[0];
  const to = group.units[toIdx] || group.units[1];
  const num = parseFloat(value) || 0;

  let result: number;
  if (group.label === 'Temperature') {
    let celsius = from.n === 'Celsius' ? num : from.n === 'Fahrenheit' ? (num - 32) * 5 / 9 : num - 273.15;
    result = to.n === 'Celsius' ? celsius : to.n === 'Fahrenheit' ? celsius * 9 / 5 + 32 : celsius + 273.15;
  } else {
    const base = num / from.f;
    result = base * to.f;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {UNIT_GROUPS.map((g, i) => (
          <button key={g.label} onClick={() => { setGroupIdx(i); setFromIdx(0); setToIdx(1); }} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${i === groupIdx ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{g.label}</button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <div className="flex-1 space-y-2">
          <select value={fromIdx} onChange={(e) => setFromIdx(Number(e.target.value))} className="w-full rounded-lg bg-muted border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer">{group.units.map((u, i) => <option key={u.n} value={i}>{u.n}</option>)}</select>
          <input value={value} onChange={(e) => setValue(e.target.value)} type="number" className="w-full rounded-lg bg-muted border border-border px-4 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
        </div>
        <button onClick={() => { setFromIdx(toIdx); setToIdx(fromIdx); }} className="p-2 rounded-lg bg-secondary hover:bg-secondary/80 transition"><ArrowRightLeft className="w-4 h-4 text-muted-foreground" /></button>
        <div className="flex-1 space-y-2">
          <select value={toIdx} onChange={(e) => setToIdx(Number(e.target.value))} className="w-full rounded-lg bg-muted border border-border px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 appearance-none cursor-pointer">{group.units.map((u, i) => <option key={u.n} value={i}>{u.n}</option>)}</select>
          <div className="w-full rounded-lg bg-muted/60 border border-border px-4 py-2.5 text-sm font-mono text-primary">{result.toLocaleString(undefined, { maximumFractionDigits: 6 })}</div>
        </div>
      </div>
    </div>
  );
}
