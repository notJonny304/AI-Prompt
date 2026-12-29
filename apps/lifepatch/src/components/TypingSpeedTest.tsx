import { useState, useRef, useEffect, useCallback } from 'react';
import { RotateCcw, Trophy, Timer, Volume2, VolumeX, BarChart2 } from 'lucide-react';

const TEXTS = [
  "The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs.",
  "A wizard's job is to vex chumps quickly in fog. How vexingly quick daft zebras jump!",
  "Sphinx of black quartz, judge my vow. Two driven jocks help fax my big quiz.",
  "The five boxing wizards jump quickly. Crazy Frederick bought many very exquisite opal jewels.",
  "We promptly judged antique ivory buckles for the next prize. Jived fox nymph grabs quick waltz.",
];

type TimeMode = 15 | 30 | 60 | 0; // 0 means full text

export default function TypingSpeedTest() {
  const [text, setText] = useState(() => TEXTS[Math.floor(Math.random() * TEXTS.length)]);
  const [input, setInput] = useState('');
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeMode, setTimeMode] = useState<TimeMode>(30);
  const [timeLeft, setTimeLeft] = useState<number>(30);
  const [elapsed, setElapsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  
  const [bestWpm, setBestWpm] = useState(() => {
    try {
      return Number(localStorage.getItem('lp-typing-best')) || 0;
    } catch {
      return 0;
    }
  });

  const inputRef = useRef<HTMLTextAreaElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  // Play synthetic key click sound
  const playClick = () => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400 + Math.random() * 200, ctx.currentTime);
      gain.gain.setValueAtTime(0.02, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.05);
    } catch (e) {
      // Audio context blocked or unsupported
    }
  };

  // Calculate stats
  const activeTime = timeMode > 0 ? (timeMode - timeLeft) : elapsed;
  const wpm = activeTime > 0 ? Math.round((input.trim().split(/\s+/).length / activeTime) * 60) : 0;
  
  const accuracy = input.length > 0 
    ? Math.max(0, Math.round(((input.length - mistakes) / input.length) * 100)) 
    : 100;
    
  const progress = timeMode > 0 
    ? Math.min(activeTime / timeMode, 1) 
    : Math.min(input.length / text.length, 1);

  // Timer effect
  useEffect(() => {
    if (started && !finished) {
      timerRef.current = setInterval(() => {
        if (timeMode > 0) {
          setTimeLeft(prev => {
            if (prev <= 1) {
              setFinished(true);
              clearInterval(timerRef.current);
              return 0;
            }
            return prev - 1;
          });
        } else {
          setElapsed(prev => prev + 0.1);
        }
      }, timeMode > 0 ? 1000 : 100);
    }
    return () => clearInterval(timerRef.current);
  }, [started, finished, timeMode]);

  const handleInput = useCallback((val: string) => {
    if (finished) return;
    
    if (!started) {
      setStarted(true);
    }

    playClick();

    // Track mistakes
    let newMistakes = mistakes;
    if (val.length > input.length) {
      const charTyped = val[val.length - 1];
      const charExpected = text[val.length - 1];
      if (charTyped !== charExpected) {
        newMistakes += 1;
        setMistakes(newMistakes);
      }
    }

    setInput(val);

    // Check completion for full text mode
    if (timeMode === 0 && val.length >= text.length) {
      setFinished(true);
      clearInterval(timerRef.current);
    }
  }, [finished, started, text, input.length, mistakes, timeMode]);

  const changeMode = (mode: TimeMode) => {
    setTimeMode(mode);
    setTimeLeft(mode);
    reset();
  };

  const reset = () => {
    setInput('');
    setStarted(false);
    setFinished(false);
    setElapsed(0);
    setTimeLeft(timeMode);
    setMistakes(0);
    setText(TEXTS[Math.floor(Math.random() * TEXTS.length)]);
    clearInterval(timerRef.current);
    inputRef.current?.focus();
  };

  // Update best WPM on finish
  useEffect(() => {
    if (finished && wpm > bestWpm) {
      setBestWpm(wpm);
      try {
        localStorage.setItem('lp-typing-best', String(wpm));
      } catch {}
    }
  }, [finished, wpm, bestWpm]);

  return (
    <div className="space-y-5 max-w-xl mx-auto p-6 bg-card rounded-xl border border-border shadow-sm">
      {/* Mode Select & Sound Toggle */}
      <div className="flex justify-between items-center border-b border-border pb-3">
        <div className="flex gap-1.5 bg-muted p-1 rounded-lg">
          {([15, 30, 60, 0] as const).map(m => (
            <button
              key={m}
              onClick={() => changeMode(m)}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${
                timeMode === m ? 'bg-background text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {m === 0 ? 'Full' : `${m}s`}
            </button>
          ))}
        </div>
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2 text-muted-foreground hover:text-foreground transition-colors"
          title="Toggle Sound"
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-primary" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-2">
        {([
          ['WPM', wpm], 
          ['Accuracy', `${accuracy}%`], 
          ['Time', timeMode > 0 ? `${timeLeft}s` : `${elapsed.toFixed(1)}s`], 
          ['Best', bestWpm || '—']
        ] as const).map(([l, v]) => (
          <div key={l} className="p-3 bg-muted/40 rounded-lg text-center border border-border/50">
            <p className="text-xl font-bold font-mono tracking-tight text-foreground">{v}</p>
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-medium">{l}</p>
          </div>
        ))}
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-secondary overflow-hidden">
        <div 
          className="h-full rounded-full bg-primary transition-all duration-200" 
          style={{ width: `${progress * 100}%` }} 
        />
      </div>

      {/* Reference text */}
      <div className="rounded-lg bg-muted/50 border border-border p-4 font-mono text-sm leading-relaxed select-none relative min-h-[90px]">
        {text.split('').map((char, i) => {
          let cls = 'text-muted-foreground/40';
          if (i < input.length) {
            cls = input[i] === char ? 'text-primary font-medium' : 'text-destructive bg-destructive/10 rounded font-medium';
          }
          if (i === input.length) {
            cls = 'text-foreground border-b-2 border-primary animate-pulse';
          }
          return <span key={i} className={cls}>{char}</span>;
        })}
      </div>

      {/* Input Area */}
      <textarea
        ref={inputRef}
        value={input}
        onChange={e => handleInput(e.target.value)}
        placeholder={finished ? "Test complete!" : "Start typing the text above..."}
        disabled={finished}
        className="w-full p-3 rounded-lg bg-background border border-border font-mono text-sm min-h-[80px] resize-none focus:outline-none focus:ring-2 focus:ring-primary/50"
        autoFocus
      />

      {/* Footer controls & finish message */}
      <div className="flex justify-between items-center pt-1">
        <button 
          onClick={reset} 
          className="px-4 py-2 text-xs font-medium rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 flex items-center gap-2 transition-all"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Test
        </button>

        {finished && (
          <div className="flex items-center gap-2 text-sm font-semibold text-primary animate-fade-in">
            <Trophy className="w-4 h-4" /> Finished: {wpm} WPM ({accuracy}% accuracy, {mistakes} mistakes)
          </div>
        )}
      </div>
    </div>
  );
}
