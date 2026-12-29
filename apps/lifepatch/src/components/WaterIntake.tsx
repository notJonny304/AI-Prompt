import { useState } from 'react';
import { Plus, Minus, RotateCcw, Droplets } from 'lucide-react';

export default function WaterIntake() {
  const [goal, setGoal] = useState(8);
  const [cups, setCups] = useState(0);
  const [log, setLog] = useState<string[]>([]);

  const pct = Math.min(100, (cups / goal) * 100);
  const ml = cups * 250;

  const addCup = () => {
    setCups(cups + 1);
    setLog([new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), ...log]);
  };

  const removeCup = () => {
    setCups(Math.max(0, cups - 1));
    setLog(log.slice(1));
  };

  const reset = () => { setCups(0); setLog([]); };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">Daily Goal (cups)</label>
          <div className="flex items-center gap-2">
            <button onClick={() => setGoal(Math.max(1, goal - 1))} className="p-1 rounded-md border border-border text-muted-foreground hover:text-foreground transition"><Minus className="w-3.5 h-3.5" /></button>
            <span className="text-lg font-bold font-mono text-foreground w-8 text-center">{goal}</span>
            <button onClick={() => setGoal(goal + 1)} className="p-1 rounded-md border border-border text-muted-foreground hover:text-foreground transition"><Plus className="w-3.5 h-3.5" /></button>
          </div>
        </div>
        <button onClick={reset} className="p-2 rounded-lg border border-border text-muted-foreground hover:text-foreground transition" title="Reset">
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-4">
        <div className="relative w-32 h-44 rounded-2xl border-2 border-border bg-muted/30 overflow-hidden">
          <div className="absolute bottom-0 left-0 right-0 bg-blue-400/30 transition-all duration-500 ease-out" style={{ height: `${pct}%` }}>
            <div className="absolute inset-0 bg-gradient-to-t from-blue-500/40 to-transparent" />
          </div>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <Droplets className="w-5 h-5 text-blue-400 mb-1" />
            <span className="text-3xl font-bold text-foreground">{cups}</span>
            <span className="text-xs text-muted-foreground">/ {goal} cups</span>
          </div>
        </div>
        <p className="text-sm text-muted-foreground">{ml} ml ({(ml / 1000).toFixed(1)}L) total</p>
      </div>

      <div className="flex items-center justify-center gap-3">
        <button onClick={removeCup} disabled={cups === 0} className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:text-foreground transition disabled:opacity-30">
          <Minus className="w-4 h-4" /> Remove
        </button>
        <button onClick={addCup} className="flex items-center gap-1.5 px-5 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition">
          <Plus className="w-4 h-4" /> Add Cup
        </button>
      </div>

      {cups >= goal && (
        <p className="text-center text-sm text-primary font-medium">🎉 Goal reached! Great job staying hydrated!</p>
      )}

      <div className="grid grid-cols-4 gap-1">
        {Array.from({ length: goal }, (_, i) => (
          <div key={i} className={`h-3 rounded-full transition-all duration-300 ${i < cups ? 'bg-blue-400' : 'bg-muted'}`} />
        ))}
      </div>

      {log.length > 0 && (
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground font-medium">Today's Log</p>
          <div className="flex flex-wrap gap-1.5">
            {log.map((time, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-muted border border-border text-muted-foreground font-mono">☕ {time}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
