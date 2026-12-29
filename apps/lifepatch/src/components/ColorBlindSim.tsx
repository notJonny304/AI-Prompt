import { useState, useMemo } from 'react';
import { Copy, Check, RefreshCw, Shuffle } from 'lucide-react';

export default function ColorBlindSim() {
  const [hex, setHex] = useState('#e74c3c');
  const [size, setSize] = useState(120);

  const simulations = useMemo(() => {
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;

    const sim = (matrix: number[][]) => {
      const nr = Math.max(0, Math.min(1, matrix[0][0] * r + matrix[0][1] * g + matrix[0][2] * b));
      const ng = Math.max(0, Math.min(1, matrix[1][0] * r + matrix[1][1] * g + matrix[1][2] * b));
      const nb = Math.max(0, Math.min(1, matrix[2][0] * r + matrix[2][1] * g + matrix[2][2] * b));
      return `#${[nr, ng, nb].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`;
    };

    return [
      { name: 'Normal', color: hex, desc: 'Trichromatic vision' },
      { name: 'Protanopia', color: sim([[0.567,0.433,0],[0.558,0.442,0],[0,0.242,0.758]]), desc: 'Red-blind (~1% males)' },
      { name: 'Deuteranopia', color: sim([[0.625,0.375,0],[0.7,0.3,0],[0,0.3,0.7]]), desc: 'Green-blind (~1% males)' },
      { name: 'Tritanopia', color: sim([[0.95,0.05,0],[0,0.433,0.567],[0,0.475,0.525]]), desc: 'Blue-blind (rare)' },
      { name: 'Achromatopsia', color: sim([[0.299,0.587,0.114],[0.299,0.587,0.114],[0.299,0.587,0.114]]), desc: 'Complete color blindness' },
    ];
  }, [hex]);

  return (
    <div className="space-y-5">
      <div className="flex gap-3 items-end">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Color</label>
          <div className="flex gap-2 items-center">
            <input type="color" value={hex} onChange={e => setHex(e.target.value)} className="w-10 h-10 rounded border border-border cursor-pointer" />
            <input value={hex} onChange={e => setHex(e.target.value)} className="tool-input w-28 font-mono" />
          </div>
        </div>
        <button onClick={() => setHex(`#${Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0')}`)} className="tool-btn-secondary flex items-center gap-1.5"><Shuffle className="w-3.5 h-3.5" /> Random</button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
        {simulations.map(s => (
          <div key={s.name} className="text-center space-y-2">
            <div className="w-full aspect-square rounded-xl border border-border transition-transform hover:scale-105" style={{ background: s.color }} />
            <p className="text-xs font-medium">{s.name}</p>
            <p className="text-[10px] text-muted-foreground">{s.desc}</p>
            <code className="text-[10px] font-mono text-muted-foreground">{s.color}</code>
          </div>
        ))}
      </div>

      {/* Contrast check */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl p-4 text-center" style={{ background: hex }}>
          <p className="text-white font-bold text-sm drop-shadow">White Text</p>
          <p className="text-white text-[10px] drop-shadow">on your color</p>
        </div>
        <div className="rounded-xl p-4 text-center" style={{ background: hex }}>
          <p className="text-black font-bold text-sm">Black Text</p>
          <p className="text-black text-[10px]">on your color</p>
        </div>
      </div>

      <p className="text-[11px] text-muted-foreground">Simulations are approximations. ~8% of males and ~0.5% of females have some form of color vision deficiency.</p>
    </div>
  );
}
