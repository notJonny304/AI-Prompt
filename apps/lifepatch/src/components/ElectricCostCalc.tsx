import { useState, useMemo } from 'react';
import { Copy, Check, Zap, BarChart3 } from 'lucide-react';

export default function ElectricCostCalc() {
  const [watts, setWatts] = useState('100');
  const [hours, setHours] = useState('8');
  const [rate, setRate] = useState('0.12');
  const [quantity, setQuantity] = useState('1');
  const [copied, setCopied] = useState('');

  const result = useMemo(() => {
    const w = parseFloat(watts) || 0;
    const h = parseFloat(hours) || 0;
    const r = parseFloat(rate) || 0;
    const q = parseInt(quantity) || 1;

    const kwh_day = (w * h * q) / 1000;
    const cost_day = kwh_day * r;
    const cost_week = cost_day * 7;
    const cost_month = cost_day * 30;
    const cost_year = cost_day * 365;
    const co2_year = kwh_day * 365 * 0.42; // avg kg CO2 per kWh

    return { kwh_day, cost_day, cost_week, cost_month, cost_year, co2_year };
  }, [watts, hours, rate, quantity]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  const presets = [
    { label: 'LED Bulb', w: 10 }, { label: 'Laptop', w: 65 }, { label: 'Desktop PC', w: 300 },
    { label: 'TV', w: 120 }, { label: 'Fridge', w: 150 }, { label: 'AC Unit', w: 1500 },
    { label: 'Space Heater', w: 1500 }, { label: 'Washing Machine', w: 500 },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Watts (W)</label>
          <input type="number" value={watts} onChange={e => setWatts(e.target.value)} className="tool-input font-mono" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Hours/Day</label>
          <input type="number" value={hours} onChange={e => setHours(e.target.value)} className="tool-input font-mono" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">$/kWh</label>
          <input type="number" value={rate} onChange={e => setRate(e.target.value)} step="0.01" className="tool-input font-mono" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Quantity</label>
          <input type="number" value={quantity} onChange={e => setQuantity(e.target.value)} min={1} className="tool-input font-mono" />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <span className="text-[10px] text-muted-foreground mr-1 self-center">Presets:</span>
        {presets.map(p => (
          <button key={p.label} onClick={() => setWatts(String(p.w))} className="px-2 py-1 rounded text-[10px] border border-border text-muted-foreground hover:bg-muted/50 hover:text-foreground transition">{p.label} ({p.w}W)</button>
        ))}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {([
          ['Daily', `$${result.cost_day.toFixed(2)}`],
          ['Weekly', `$${result.cost_week.toFixed(2)}`],
          ['Monthly', `$${result.cost_month.toFixed(2)}`],
          ['Yearly', `$${result.cost_year.toFixed(2)}`],
          ['kWh/Day', result.kwh_day.toFixed(2)],
          ['CO₂/Year', `${result.co2_year.toFixed(1)} kg`],
        ] as const).map(([l, v]) => (
          <div key={l} className="stat-card"><p className="text-lg font-bold font-mono">{v}</p><p className="text-[10px] text-muted-foreground">{l}</p></div>
        ))}
      </div>

      <p className="text-[11px] text-muted-foreground">CO₂ estimate based on average US grid intensity (~0.42 kg/kWh).</p>
    </div>
  );
}
