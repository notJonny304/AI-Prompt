import { useState, useCallback, useMemo } from 'react';
import { Dices, RotateCcw, Copy, Check, Plus, Minus, Target, Sparkles, BarChart3, Palette } from 'lucide-react';

const POLY_SHAPES: Record<number, string> = {
  4: "polygon(50% 0%, 0% 100%, 100% 100%)",
  6: "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
  8: "polygon(50% 0%, 100% 50%, 50% 100%, 0% 50%)",
  10: "polygon(50% 0%, 100% 35%, 50% 100%, 0% 35%)",
  12: "polygon(30% 0%, 70% 0%, 100% 40%, 50% 100%, 0% 40%)",
  20: "polygon(50% 0%, 100% 28%, 80% 100%, 20% 100%, 0% 28%)",
};

const THEMES = {
  cyberpunk: { bg: 'bg-slate-950', card: 'bg-slate-900 border-cyan-500/30', accent: 'bg-cyan-500 text-black shadow-[0_0_15px_rgba(6,182,212,0.5)]', text: 'text-cyan-400', die: 'bg-slate-950 border-cyan-400 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.3)]' },
  crimson: { bg: 'bg-zinc-950', card: 'bg-zinc-900 border-red-500/30', accent: 'bg-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]', text: 'text-red-500', die: 'bg-zinc-950 border-red-500 text-red-500 shadow-[0_0_10px_rgba(220,38,38,0.3)]' },
  druid: { bg: 'bg-stone-950', card: 'bg-stone-900 border-emerald-500/30', accent: 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(5,150,105,0.5)]', text: 'text-emerald-400', die: 'bg-stone-950 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(5,150,105,0.3)]' },
  void: { bg: 'bg-neutral-950', card: 'bg-neutral-900 border-purple-500/30', accent: 'bg-purple-600 text-white shadow-[0_0_15px_rgba(147,51,234,0.5)]', text: 'text-purple-400', die: 'bg-neutral-950 border-purple-500 text-purple-400 shadow-[0_0_10px_rgba(147,51,234,0.3)]' },
};

const DIE_DOTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [[25, 25], [75, 75]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[25, 25], [75, 25], [25, 75], [75, 75]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[25, 25], [75, 25], [25, 50], [75, 50], [25, 75], [75, 75]],
};

interface RollHistoryItem {
  id: string;
  values: number[];
  modifier: number;
  total: number;
  successes: number | null;
  diceCount: number;
  sides: number;
  timestamp: string;
}

function Die({ value, rolling, sides, isSuccess, themeClass }: { value: number; rolling: boolean; sides: number; isSuccess: boolean; themeClass: string }) {
  const dots = DIE_DOTS[value] || [];
  const clipPath = POLY_SHAPES[sides] || POLY_SHAPES[6];
  const animationClass = rolling
    ? 'animate-[bounce_0.4s_infinite_alternate,spin_0.3s_infinite_linear]'
    : 'hover:scale-105 transition-transform duration-200';
  const successClass = isSuccess ? 'ring-4 ring-green-500 scale-110 shadow-[0_0_20px_rgba(34,197,94,0.6)]' : '';

  if (sides === 6) {
    return (
      <div className={`w-16 h-16 rounded-2xl flex items-center justify-center border-2 shadow-xl relative transition-all duration-300 ${themeClass} ${animationClass} ${successClass}`}>
        <svg viewBox="0 0 100 100" className="w-12 h-12">
          {dots.map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={9} className="fill-current" />
          ))}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`w-16 h-16 flex items-center justify-center relative font-black text-xl shadow-xl transition-all duration-300 ${animationClass} ${successClass}`}
      style={{ clipPath }}
    >
      <div className={`absolute inset-[2px] flex items-center justify-center ${themeClass}`} style={{ clipPath }}>
        <span className="relative z-10 font-mono tracking-tighter">{value}</span>
      </div>
    </div>
  );
}

export default function AdvancedDiceRoller() {
  const [theme, setTheme] = useState<keyof typeof THEMES>('cyberpunk');
  const [diceCount, setDiceCount] = useState(2);
  const [sides, setSides] = useState(6);
  const [modifier, setModifier] = useState(0);
  const [target, setTarget] = useState<number | ''>('');
  const [values, setValues] = useState<number[]>([]);
  const [rolling, setRolling] = useState(false);
  const [history, setHistory] = useState<RollHistoryItem[]>([]);
  const [copied, setCopied] = useState(false);

  const activeTheme = THEMES[theme];

  const currentStats = useMemo(() => {
    if (values.length === 0) return null;
    const rawTotal = values.reduce((a, b) => a + b, 0);
    const finalTotal = rawTotal + modifier;
    const successes = target !== '' ? values.filter(v => v >= (target as number)).length : null;
    const minPossible = diceCount + modifier;
    const maxPossible = (diceCount * sides) + modifier;
    const avgPossible = ((diceCount * (sides + 1)) / 2) + modifier;
    return { rawTotal, finalTotal, successes, minPossible, maxPossible, avgPossible };
  }, [values, modifier, target, diceCount, sides]);

  const roll = useCallback(() => {
    setRolling(true);
    setTimeout(() => {
      const newVals = Array.from({ length: diceCount }, () => Math.floor(Math.random() * sides) + 1);
      const rawTotal = newVals.reduce((a, b) => a + b, 0);
      const successes = target !== '' ? newVals.filter(v => v >= (target as number)).length : null;
      setValues(newVals);
      setRolling(false);
      const historyItem: RollHistoryItem = {
        id: crypto.randomUUID(),
        values: newVals,
        modifier,
        total: rawTotal + modifier,
        successes,
        diceCount,
        sides,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      };
      setHistory(prev => [historyItem, ...prev].slice(0, 30));
    }, 500);
  }, [diceCount, sides, modifier, target]);

  const modLabel = modifier !== 0 ? (modifier > 0 ? `+ ${modifier}` : `- ${Math.abs(modifier)}`) : '';

  return (
    <div className={`p-6 rounded-3xl border transition-all duration-500 font-sans ${activeTheme.bg} ${activeTheme.card} text-slate-100 max-w-2xl mx-auto shadow-2xl`}>
      {/* Header & Theme Picker */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Sparkles className={`w-5 h-5 ${activeTheme.text}`} />
          <h2 className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">Polyhedral Engine</h2>
        </div>
        <div className="flex items-center gap-1.5 bg-slate-900/60 p-1 rounded-xl border border-slate-800">
          <Palette className="w-3.5 h-3.5 text-slate-500 mx-1" />
          {(Object.keys(THEMES) as Array<keyof typeof THEMES>).map(t => (
            <button key={t} onClick={() => setTheme(t)}
              className={`px-2.5 py-1 text-xs capitalize font-semibold rounded-lg transition-all ${t === theme ? activeTheme.accent : 'text-slate-400 hover:text-slate-200'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Control Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Quantity</label>
            <div className="grid grid-cols-6 gap-1 bg-slate-900/40 p-1 rounded-xl border border-slate-800">
              {[1, 2, 3, 4, 5, 6].map(n => (
                <button key={n} onClick={() => { setDiceCount(n); setValues([]); }}
                  className={`py-2 rounded-lg text-sm font-black transition-all ${n === diceCount ? activeTheme.accent : 'hover:bg-slate-800/50 text-slate-400'}`}>
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Dice Type</label>
            <div className="grid grid-cols-6 gap-1 bg-slate-900/40 p-1 rounded-xl border border-slate-800">
              {[4, 6, 8, 10, 12, 20].map(n => (
                <button key={n} onClick={() => { setSides(n); setValues([]); }}
                  className={`py-2 rounded-lg text-xs font-black transition-all ${n === sides ? activeTheme.accent : 'hover:bg-slate-800/50 text-slate-400'}`}>
                  d{n}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/40 border border-slate-800 p-3 rounded-xl flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Plus className="w-3.5 h-3.5" /> Modifier
            </div>
            <div className="flex items-center justify-between mt-2">
              <button onClick={() => setModifier(p => p - 1)} className="p-1 bg-slate-800 hover:bg-slate-700 rounded-lg"><Minus className="w-4 h-4" /></button>
              <span className="font-mono font-bold text-lg">{modifier >= 0 ? `+${modifier}` : modifier}</span>
              <button onClick={() => setModifier(p => p + 1)} className="p-1 bg-slate-800 hover:bg-slate-700 rounded-lg"><Plus className="w-4 h-4" /></button>
            </div>
          </div>
          <div className="bg-slate-900/40 border border-slate-800 p-3 rounded-xl flex flex-col justify-between">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <Target className="w-3.5 h-3.5" /> Target DC
            </div>
            <input
              type="number"
              placeholder="None"
              value={target}
              onChange={e => setTarget(e.target.value === '' ? '' : Number(e.target.value))}
              className="w-full mt-2 bg-slate-800 text-center font-mono font-bold text-base rounded-lg p-1 text-white border border-slate-700 focus:outline-none focus:border-cyan-500 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
          </div>
        </div>
      </div>

      {/* Roll Button */}
      <button
        onClick={roll}
        disabled={rolling}
        className={`w-full py-4 rounded-xl font-bold tracking-wide text-sm transition-all duration-200 transform active:scale-[0.99] disabled:opacity-50 flex items-center justify-center gap-2 group mb-6 ${activeTheme.accent}`}
      >
        <Dices className={`w-5 h-5 ${rolling ? 'animate-spin' : 'group-hover:rotate-12 transition-transform'}`} />
        ROLL {diceCount}d{sides} {modLabel}
      </button>

      {/* Results */}
      {values.length > 0 && currentStats && (
        <div className="space-y-4 mb-6">
          <div className="flex flex-wrap items-center justify-center gap-3 py-4">
            {values.map((v, i) => (
              <Die key={i} value={v} rolling={rolling} sides={sides} isSuccess={target !== '' && v >= (target as number)} themeClass={activeTheme.die} />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center">
              <div className={`text-3xl font-black font-mono ${activeTheme.text}`}>{currentStats.finalTotal}</div>
              <div className="text-xs text-slate-500 mt-1">Calculated Total</div>
            </div>
            {currentStats.successes !== null ? (
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center">
                <div className="text-3xl font-black font-mono text-green-400">{currentStats.successes}</div>
                <div className="text-xs text-slate-500 mt-1">Successes (≥{target})</div>
              </div>
            ) : (
              <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4 text-center">
                <div className={`text-3xl font-black font-mono ${activeTheme.text}`}>{currentStats.rawTotal}</div>
                <div className="text-xs text-slate-500 mt-1">Raw Dice Sum</div>
              </div>
            )}
          </div>

          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              <BarChart3 className="w-3.5 h-3.5" /> Performance Analytics
            </div>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div>
                <div className="text-slate-500">Min Possible</div>
                <div className="font-mono font-bold text-slate-300">{currentStats.minPossible}</div>
              </div>
              <div>
                <div className="text-slate-500">Expected Avg</div>
                <div className="font-mono font-bold text-slate-300">{currentStats.avgPossible.toFixed(1)}</div>
              </div>
              <div>
                <div className="text-slate-500">Max Possible</div>
                <div className="font-mono font-bold text-slate-300">{currentStats.maxPossible}</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History Log */}
      {history.length > 0 && (
        <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Archived Rolls</span>
            <div className="flex items-center gap-2">
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(
                    history.map(h =>
                      `[${h.timestamp}] ${h.diceCount}d${h.sides}${h.modifier >= 0 ? '+' : ''}${h.modifier} -> [${h.values.join(', ')}] Total = ${h.total}${h.successes !== null ? ` (${h.successes} Succ)` : ''}`
                    ).join('\n')
                  );
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="text-xs text-slate-400 hover:text-white transition flex items-center gap-1"
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} Copy Log
              </button>
              <button onClick={() => setHistory([])} className="text-xs text-slate-400 hover:text-red-400 transition flex items-center gap-1">
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>
          </div>
          <div className="space-y-1.5 max-h-40 overflow-y-auto">
            {history.map(h => (
              <div key={h.id} className="flex items-center justify-between text-xs bg-slate-800/40 px-3 py-1.5 rounded-lg">
                <span className="text-slate-500 font-mono">{h.timestamp}</span>
                <span className="text-slate-300 font-medium">{h.diceCount}d{h.sides}{h.modifier !== 0 ? (h.modifier > 0 ? `+${h.modifier}` : h.modifier) : ''}</span>
                <span className="text-slate-400 font-mono">[{h.values.join(', ')}]</span>
                <span className={`font-bold font-mono ${activeTheme.text}`}>= {h.total}</span>
                {h.successes !== null && (
                  <span className="text-green-400 font-mono">{h.successes}✓</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
