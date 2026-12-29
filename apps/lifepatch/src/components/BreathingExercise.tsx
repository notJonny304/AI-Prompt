import { useState, useEffect, useRef } from 'react';
import { Play, RotateCcw, Wind } from 'lucide-react';

const PATTERNS = [
  { label: 'Box Breathing', inhale: 4, hold1: 4, exhale: 4, hold2: 4 },
  { label: '4-7-8 Relax', inhale: 4, hold1: 7, exhale: 8, hold2: 0 },
  { label: 'Calm Breath', inhale: 4, hold1: 2, exhale: 6, hold2: 0 },
];

type Phase = 'idle' | 'inhale' | 'hold1' | 'exhale' | 'hold2';

export default function BreathingExercise() {
  const [patIdx, setPatIdx] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [timer, setTimer] = useState(0);
  const [cycles, setCycles] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const pat = PATTERNS[patIdx];

  const phaseLabel: Record<Phase, string> = { idle: 'Ready', inhale: 'Breathe In', hold1: 'Hold', exhale: 'Breathe Out', hold2: 'Hold' };
  const phaseDuration: Record<Phase, number> = { idle: 0, inhale: pat.inhale, hold1: pat.hold1, exhale: pat.exhale, hold2: pat.hold2 };

  useEffect(() => {
    if (phase === 'idle') return;
    const dur = phaseDuration[phase];
    if (dur === 0 && phase === 'hold2') { setPhase('inhale'); setCycles((c) => c + 1); return; }
    setTimer(dur);
    intervalRef.current = setInterval(() => {
      setTimer((t) => {
        if (t <= 1) {
          const next: Record<Phase, Phase> = { idle: 'idle', inhale: 'hold1', hold1: 'exhale', exhale: 'hold2', hold2: 'inhale' };
          const nextPhase = next[phase];
          if (nextPhase === 'inhale') setCycles((c) => c + 1);
          setPhase(nextPhase);
          return phaseDuration[nextPhase];
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [phase, patIdx]);

  const start = () => { setCycles(0); setPhase('inhale'); };
  const stop = () => { setPhase('idle'); setTimer(0); clearInterval(intervalRef.current); };

  const scale = phase === 'inhale' ? 1.3 : phase === 'exhale' ? 0.8 : phase === 'hold1' ? 1.3 : phase === 'hold2' ? 0.8 : 1;

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        {PATTERNS.map((p, i) => (
          <button key={p.label} onClick={() => { setPatIdx(i); stop(); }} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${i === patIdx ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{p.label}</button>
        ))}
      </div>

      <div className="flex items-center justify-center py-8">
        <div className="relative flex items-center justify-center w-52 h-52">
          <div
            className="absolute inset-0 rounded-full bg-primary/10 border-2 border-primary/30 transition-transform duration-1000 ease-in-out"
            style={{ transform: `scale(${scale})` }}
          />
          <div className="relative text-center z-10">
            <p className="text-3xl font-bold font-mono text-primary">{phase === 'idle' ? '—' : timer}</p>
            <p className="text-sm text-muted-foreground mt-1">{phaseLabel[phase]}</p>
          </div>
        </div>
      </div>

      <div className="flex gap-3 justify-center">
        {phase === 'idle' ? (
          <button onClick={start} className="px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition flex items-center gap-2"><Play className="w-4 h-4" /> Start</button>
        ) : (
          <button onClick={stop} className="px-8 py-3 rounded-lg bg-secondary text-secondary-foreground font-medium text-sm hover:bg-secondary/80 transition flex items-center gap-2"><RotateCcw className="w-4 h-4" /> Stop</button>
        )}
      </div>

      <div className="text-center text-xs text-muted-foreground">
        <p>{cycles} cycle{cycles !== 1 ? 's' : ''} completed</p>
        <p className="mt-1 text-primary/60">{pat.inhale}s in · {pat.hold1}s hold · {pat.exhale}s out{pat.hold2 > 0 ? ` · ${pat.hold2}s hold` : ''}</p>
      </div>
    </div>
  );
}
