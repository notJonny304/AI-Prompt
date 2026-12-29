import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX, Settings, X, Trophy, Flame, Zap, TrendingUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const DEFAULT_DURATIONS = { focus: 25, shortBreak: 5, longBreak: 15, longBreakInterval: 4 };
type SessionLog = { type: 'focus' | 'shortBreak' | 'longBreak'; startedAt: number; duration: number };

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

function usePersistedState<T>(key: string, fallback: T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [val, setVal] = useState<T>(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(val)); }, [key, val]);
  return [val, setVal];
}

const MODE_THEMES = [
  { label: 'Focus', gradient: 'from-rose-500/15 via-orange-500/10 to-transparent', ring: 'text-rose-500', badge: 'bg-rose-500/15 text-rose-400 border-rose-500/20', glow: 'shadow-rose-500/10' },
  { label: 'Short Break', gradient: 'from-emerald-500/15 via-teal-500/10 to-transparent', ring: 'text-emerald-500', badge: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20', glow: 'shadow-emerald-500/10' },
  { label: 'Long Break', gradient: 'from-blue-500/15 via-indigo-500/10 to-transparent', ring: 'text-blue-500', badge: 'bg-blue-500/15 text-blue-400 border-blue-500/20', glow: 'shadow-blue-500/10' },
];

export default function PomodoroTimer() {
  const [durations, setDurations] = usePersistedState('lp-pomo-durations', DEFAULT_DURATIONS);
  const [modeIdx, setModeIdx] = useState(0);
  const [seconds, setSeconds] = useState(durations.focus * 60);
  const [running, setRunning] = useState(false);
  const [focusCount, setFocusCount] = usePersistedState('lp-pomo-focus', 0);
  const [streak, setStreak] = usePersistedState('lp-pomo-streak', 0);
  const [totalFocusSecs, setTotalFocusSecs] = usePersistedState('lp-pomo-total', 0);
  const [autoStart, setAutoStart] = usePersistedState('lp-pomo-auto', false);
  const [soundOn, setSoundOn] = usePersistedState('lp-pomo-sound', true);
  const [sessionLog, setSessionLog] = usePersistedState<SessionLog[]>('lp-pomo-log', []);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [tempDurations, setTempDurations] = useState(durations);
  const [dailyGoal, setDailyGoal] = usePersistedState('lp-pomo-goal', 8);
  const [tempGoal, setTempGoal] = useState(dailyGoal);
  const intervalRef = useRef<ReturnType<typeof setInterval>>(undefined);
  const startTimeRef = useRef(Date.now());

  const modes = useMemo(() => [
    { label: 'Focus', minutes: durations.focus, key: 'focus' as const },
    { label: 'Short Break', minutes: durations.shortBreak, key: 'shortBreak' as const },
    { label: 'Long Break', minutes: durations.longBreak, key: 'longBreak' as const },
  ], [durations]);

  const mode = modes[modeIdx];
  const totalSecs = mode.minutes * 60;
  const progress = 1 - seconds / totalSecs;
  const theme = MODE_THEMES[modeIdx];

  const todayStart = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); }, []);
  const todaySessions = useMemo(() => sessionLog.filter(s => s.startedAt >= todayStart && s.type === 'focus'), [sessionLog, todayStart]);
  const todayMinutes = useMemo(() => Math.round(todaySessions.reduce((a, s) => a + s.duration, 0) / 60), [todaySessions]);
  const goalProgress = Math.min(todaySessions.length / dailyGoal, 1);

  // Week stats
  const weekStart = useMemo(() => { const d = new Date(); d.setDate(d.getDate() - d.getDay()); d.setHours(0, 0, 0, 0); return d.getTime(); }, []);
  const weekSessions = useMemo(() => sessionLog.filter(s => s.startedAt >= weekStart && s.type === 'focus'), [sessionLog, weekStart]);
  const weekMinutes = useMemo(() => Math.round(weekSessions.reduce((a, s) => a + s.duration, 0) / 60), [weekSessions]);

  const playSound = useCallback(() => {
    if (!soundOn) return;
    try {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = 800; osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.8);
      osc.start(); osc.stop(ctx.currentTime + 0.8);
      setTimeout(() => {
        const o2 = ctx.createOscillator(); const g2 = ctx.createGain();
        o2.connect(g2); g2.connect(ctx.destination);
        o2.frequency.value = 1000; o2.type = 'sine';
        g2.gain.setValueAtTime(0.3, ctx.currentTime);
        g2.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.6);
        o2.start(); o2.stop(ctx.currentTime + 0.6);
      }, 300);
    } catch { /* no audio */ }
  }, [soundOn]);

  const advanceMode = useCallback(() => {
    if (modeIdx === 0) {
      const newCount = focusCount + 1;
      setFocusCount(newCount);
      setStreak(s => s + 1);
      setTotalFocusSecs(t => t + durations.focus * 60);
      setSessionLog(log => [...log.slice(-99), { type: 'focus', startedAt: startTimeRef.current, duration: durations.focus * 60 }]);
      const nextIdx = newCount % durations.longBreakInterval === 0 ? 2 : 1;
      setModeIdx(nextIdx);
      setSeconds(modes[nextIdx].minutes * 60);
      if (autoStart) { setRunning(true); startTimeRef.current = Date.now(); } else setRunning(false);
    } else {
      setSessionLog(log => [...log.slice(-99), { type: mode.key, startedAt: startTimeRef.current, duration: mode.minutes * 60 }]);
      setModeIdx(0);
      setSeconds(modes[0].minutes * 60);
      if (autoStart) { setRunning(true); startTimeRef.current = Date.now(); } else setRunning(false);
    }
    playSound();
  }, [modeIdx, focusCount, durations, modes, autoStart, playSound, mode, setFocusCount, setStreak, setTotalFocusSecs, setSessionLog]);

  useEffect(() => {
    if (running && seconds > 0) {
      intervalRef.current = setInterval(() => setSeconds(s => s - 1), 1000);
    } else {
      clearInterval(intervalRef.current);
      if (seconds === 0 && running) advanceMode();
    }
    return () => clearInterval(intervalRef.current);
  }, [running, seconds, advanceMode]);

  useEffect(() => {
    if (running) document.title = `${formatTime(seconds)} — ${mode.label} | LifePatch`;
    else document.title = 'LifePatch';
    return () => { document.title = 'LifePatch'; };
  }, [running, seconds, mode.label]);

  const switchMode = (idx: number) => { setModeIdx(idx); setSeconds(modes[idx].minutes * 60); setRunning(false); };
  const reset = () => { setSeconds(mode.minutes * 60); setRunning(false); };
  const toggleRun = () => { if (!running) startTimeRef.current = Date.now(); setRunning(!running); };
  const saveSettings = () => {
    setDurations(tempDurations); setDailyGoal(tempGoal); setShowSettings(false);
    const newMins = [tempDurations.focus, tempDurations.shortBreak, tempDurations.longBreak][modeIdx];
    setSeconds(newMins * 60); setRunning(false);
  };

  const circumference = 2 * Math.PI * 45;

  return (
    <div className="space-y-5">
      {/* Mode tabs */}
      <div className="flex gap-1.5 p-1 rounded-xl bg-muted/30 border border-border/50">
        {modes.map((m, i) => (
          <button key={m.label} onClick={() => switchMode(i)}
            className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all ${i === modeIdx ? `${MODE_THEMES[i].badge} border shadow-sm` : 'text-muted-foreground hover:text-foreground border border-transparent'}`}>
            {m.label} <span className="opacity-50 ml-0.5">{m.minutes}m</span>
          </button>
        ))}
      </div>

      {/* Timer */}
      <div className={`relative rounded-2xl overflow-hidden border border-border bg-gradient-to-br ${theme.gradient} py-10`}>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(255,255,255,0.03),transparent)]" />
        <div className="relative flex flex-col items-center gap-4">
          {/* Ring */}
          <div className="relative inline-flex items-center justify-center">
            <svg className="w-52 h-52 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="3" className="text-border/30" />
              <motion.circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"
                className={theme.ring}
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: circumference * (1 - progress) }}
                transition={{ duration: 0.5, ease: 'easeOut' }} />
            </svg>
            <div className="absolute flex flex-col items-center">
              <motion.p key={seconds} className="text-5xl font-black tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}
                initial={{ scale: 0.98 }} animate={{ scale: 1 }}>
                {formatTime(seconds)}
              </motion.p>
              <p className="text-xs text-muted-foreground mt-1 font-medium">{mode.label}</p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex gap-2 items-center">
            <button onClick={reset} className="p-2.5 rounded-xl bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition">
              <RotateCcw className="w-4 h-4" />
            </button>
            <motion.button onClick={toggleRun} whileTap={{ scale: 0.95 }}
              className={`px-8 py-3.5 rounded-xl font-bold text-sm flex items-center gap-2 transition-all shadow-lg ${theme.glow} ${running ? 'bg-muted text-foreground hover:bg-muted/80' : 'bg-primary text-primary-foreground hover:brightness-110'}`}>
              {running ? <><Pause className="w-4 h-4" /> Pause</> : <><Play className="w-4 h-4" /> Start</>}
            </motion.button>
            <button onClick={() => advanceMode()} className="p-2.5 rounded-xl bg-muted/50 hover:bg-muted text-muted-foreground hover:text-foreground transition">
              <SkipForward className="w-4 h-4" />
            </button>
          </div>

          {/* Session dots */}
          <div className="flex gap-1.5">
            {Array.from({ length: durations.longBreakInterval }, (_, i) => (
              <div key={i} className={`w-2 h-2 rounded-full transition-all ${i < (focusCount % durations.longBreakInterval) ? 'bg-primary scale-110' : 'bg-muted-foreground/20'}`} />
            ))}
          </div>
        </div>
      </div>

      {/* Daily goal */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-muted-foreground flex items-center gap-1.5">
            <Trophy className="w-3.5 h-3.5 text-yellow-500" /> Daily Goal
          </span>
          <span className="text-xs font-bold">{todaySessions.length} / {dailyGoal}</span>
        </div>
        <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
          <motion.div className="h-full rounded-full bg-gradient-to-r from-primary to-primary/70"
            animate={{ width: `${goalProgress * 100}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
        </div>
        <div className="flex justify-between text-[10px] text-muted-foreground">
          <span>{todayMinutes} min focused today</span>
          {goalProgress >= 1 && <span className="text-yellow-500 font-bold flex items-center gap-1"><Zap className="w-3 h-3" /> Goal reached!</span>}
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Sessions', value: focusCount, icon: <Zap className="w-3.5 h-3.5 text-primary" /> },
          { label: 'Streak', value: streak, icon: <Flame className="w-3.5 h-3.5 text-orange-500" /> },
          { label: 'Total', value: `${Math.round(totalFocusSecs / 3600 * 10) / 10}h`, icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> },
          { label: 'This Week', value: `${weekMinutes}m`, icon: <Trophy className="w-3.5 h-3.5 text-amber-500" /> },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center space-y-1">
            <div className="flex justify-center">{s.icon}</div>
            <p className="text-lg font-black">{s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quick settings row */}
      <div className="flex gap-2 flex-wrap">
        <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer select-none px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted/30 transition">
          <input type="checkbox" checked={autoStart} onChange={e => setAutoStart(e.target.checked)} className="rounded border-border accent-primary" />
          Auto-start
        </label>
        <button onClick={() => setSoundOn(!soundOn)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted/30 transition">
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          {soundOn ? 'Sound On' : 'Muted'}
        </button>
        <button onClick={() => { setTempDurations(durations); setTempGoal(dailyGoal); setShowSettings(!showSettings); }}
          className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted/30 transition">
          <Settings className="w-3.5 h-3.5" /> Settings
        </button>
        <button onClick={() => setShowHistory(!showHistory)}
          className="flex items-center gap-1.5 text-xs text-muted-foreground px-3 py-2 rounded-lg border border-border bg-card hover:bg-muted/30 transition">
          <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showHistory ? 'rotate-180' : ''}`} /> History
        </button>
      </div>

      {/* Settings panel */}
      <AnimatePresence>
        {showSettings && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="rounded-xl border border-border bg-card p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold">Settings</h3>
                <button onClick={() => setShowSettings(false)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {([['Focus', 'focus'] as const, ['Short Break', 'shortBreak'] as const, ['Long Break', 'longBreak'] as const]).map(([label, key]) => (
                  <div key={key}>
                    <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">{label} (min)</label>
                    <input type="number" min={1} max={120} value={tempDurations[key]}
                      onChange={e => setTempDurations(d => ({ ...d, [key]: Math.max(1, Math.min(120, Number(e.target.value) || 1)) }))}
                      className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                  </div>
                ))}
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Long break every</label>
                  <input type="number" min={2} max={10} value={tempDurations.longBreakInterval}
                    onChange={e => setTempDurations(d => ({ ...d, longBreakInterval: Math.max(2, Math.min(10, Number(e.target.value) || 4)) }))}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Daily goal (sessions)</label>
                  <input type="number" min={1} max={20} value={tempGoal}
                    onChange={e => setTempGoal(Math.max(1, Math.min(20, Number(e.target.value) || 8)))}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={saveSettings} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition">Save</button>
                <button onClick={() => { setTempDurations(DEFAULT_DURATIONS); setTempGoal(8); }} className="px-4 py-2 rounded-lg bg-muted text-xs hover:bg-muted/80 transition">Defaults</button>
                <button onClick={() => { setFocusCount(0); setStreak(0); setTotalFocusSecs(0); setSessionLog([]); }}
                  className="px-4 py-2 rounded-lg text-xs text-destructive border border-destructive/30 hover:bg-destructive/10 transition ml-auto">Reset Stats</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History */}
      <AnimatePresence>
        {showHistory && sessionLog.length > 0 && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Recent Sessions</p>
              <div className="max-h-40 overflow-y-auto space-y-1 pr-1">
                {[...sessionLog].reverse().slice(0, 15).map((s, i) => (
                  <div key={i} className="flex items-center justify-between text-[11px] px-3 py-2 rounded-lg bg-muted/30 border border-border/50">
                    <span className={`font-bold ${s.type === 'focus' ? 'text-rose-400' : s.type === 'shortBreak' ? 'text-emerald-400' : 'text-blue-400'}`}>
                      {s.type === 'shortBreak' ? 'Short Break' : s.type === 'longBreak' ? 'Long Break' : 'Focus'}
                    </span>
                    <span className="text-muted-foreground font-mono">{Math.round(s.duration / 60)}m · {new Date(s.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
