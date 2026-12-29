import { useState } from 'react';
import { Shuffle, RotateCcw, Sparkles } from 'lucide-react';

export default function DecisionMaker() {
  const [options, setOptions] = useState<string[]>(['Pizza', 'Sushi', 'Tacos', 'Pasta']);
  const [newOpt, setNewOpt] = useState('');
  const [result, setResult] = useState<string | null>(null);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [history, setHistory] = useState<string[]>([]);

  const addOption = () => { if (newOpt.trim() && options.length < 20) { setOptions([...options, newOpt.trim()]); setNewOpt(''); } };
  const removeOption = (i: number) => setOptions(options.filter((_, idx) => idx !== i));

  const spin = () => {
    if (options.length < 2 || spinning) return;
    setSpinning(true);
    setResult(null);
    const spins = 3 + Math.random() * 3;
    const target = Math.floor(Math.random() * options.length);
    const deg = rotation + spins * 360 + (target / options.length) * 360;
    setRotation(deg);
    setTimeout(() => {
      const winner = options[target];
      setResult(winner);
      setHistory(h => [winner, ...h.slice(0, 9)]);
      setSpinning(false);
    }, 2500);
  };

  const segAngle = options.length > 0 ? 360 / options.length : 360;
  const COLORS = ['hsl(160,70%,45%)', 'hsl(200,80%,50%)', 'hsl(270,60%,55%)', 'hsl(340,70%,50%)', 'hsl(38,90%,50%)', 'hsl(180,65%,45%)', 'hsl(0,70%,50%)', 'hsl(220,50%,55%)'];

  return (
    <div className="space-y-5">
      {/* Wheel */}
      <div className="flex justify-center">
        <div className="relative w-64 h-64">
          {/* Arrow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10 w-0 h-0 border-l-[10px] border-r-[10px] border-t-[16px] border-l-transparent border-r-transparent border-t-primary" />
          <div
            className="w-full h-full rounded-full overflow-hidden border-4 border-border transition-transform"
            style={{ transform: `rotate(${rotation}deg)`, transitionDuration: spinning ? '2.5s' : '0s', transitionTimingFunction: 'cubic-bezier(0.17,0.67,0.12,0.99)' }}
          >
            <svg viewBox="0 0 200 200" className="w-full h-full">
              {options.map((opt, i) => {
                const startAngle = i * segAngle - 90;
                const endAngle = startAngle + segAngle;
                const startRad = (startAngle * Math.PI) / 180;
                const endRad = (endAngle * Math.PI) / 180;
                const largeArc = segAngle > 180 ? 1 : 0;
                const x1 = 100 + 100 * Math.cos(startRad);
                const y1 = 100 + 100 * Math.sin(startRad);
                const x2 = 100 + 100 * Math.cos(endRad);
                const y2 = 100 + 100 * Math.sin(endRad);
                const midRad = ((startAngle + endAngle) / 2 * Math.PI) / 180;
                const tx = 100 + 60 * Math.cos(midRad);
                const ty = 100 + 60 * Math.sin(midRad);
                return (
                  <g key={i}>
                    <path d={`M100,100 L${x1},${y1} A100,100 0 ${largeArc},1 ${x2},${y2} Z`} fill={COLORS[i % COLORS.length]} />
                    <text x={tx} y={ty} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize={options.length > 6 ? 8 : 10} fontWeight="bold"
                      transform={`rotate(${(startAngle + endAngle) / 2 + 90}, ${tx}, ${ty})`}
                    >{opt.length > 10 ? opt.slice(0, 9) + '…' : opt}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="text-center p-4 rounded-xl bg-primary/10 border border-primary/30 neon-glow">
          <p className="text-xs text-muted-foreground mb-1">The answer is…</p>
          <p className="text-2xl font-bold text-primary neon-text">{result}</p>
        </div>
      )}

      {/* Controls */}
      <button onClick={spin} disabled={spinning || options.length < 2} className="tool-btn w-full flex items-center justify-center gap-2 disabled:opacity-50">
        {spinning ? <><Sparkles className="w-4 h-4 animate-spin" /> Spinning…</> : <><Shuffle className="w-4 h-4" /> Spin the Wheel</>}
      </button>

      {/* Options editor */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Options ({options.length}/20)</p>
        <div className="flex gap-2">
          <input value={newOpt} onChange={e => setNewOpt(e.target.value)} onKeyDown={e => e.key === 'Enter' && addOption()} placeholder="Add option…" className="tool-input flex-1" />
          <button onClick={addOption} disabled={!newOpt.trim() || options.length >= 20} className="tool-btn-secondary text-xs disabled:opacity-50">Add</button>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {options.map((opt, i) => (
            <span key={i} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs border border-border bg-muted/50">
              <span className="w-2 h-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
              {opt}
              <button onClick={() => removeOption(i)} className="text-muted-foreground hover:text-destructive ml-0.5">×</button>
            </span>
          ))}
        </div>
      </div>

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">History</p>
            <button onClick={() => setHistory([])} className="text-[10px] text-muted-foreground hover:text-foreground">Clear</button>
          </div>
          <div className="flex flex-wrap gap-1">
            {history.map((h, i) => (
              <span key={i} className="px-2 py-0.5 rounded text-[11px] bg-muted/50 border border-border/50 font-medium">{h}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
