import { useState, useMemo } from 'react';
import { Plus, Check, Trash2, Flame, Trophy, TrendingUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Habit = { id: string; name: string; icon: string; logs: string[]; color: string };

const ICONS = ['🏃', '📚', '💧', '🧘', '✍️', '💪', '🎨', '🎵', '💤', '🥗', '💊', '🧹', '🎯', '🧠', '🌿', '☀️'];
const COLORS = [
  { id: 'rose', ring: 'ring-rose-500/40', bg: 'bg-rose-500/15', text: 'text-rose-400', fill: 'bg-rose-500' },
  { id: 'emerald', ring: 'ring-emerald-500/40', bg: 'bg-emerald-500/15', text: 'text-emerald-400', fill: 'bg-emerald-500' },
  { id: 'blue', ring: 'ring-blue-500/40', bg: 'bg-blue-500/15', text: 'text-blue-400', fill: 'bg-blue-500' },
  { id: 'amber', ring: 'ring-amber-500/40', bg: 'bg-amber-500/15', text: 'text-amber-400', fill: 'bg-amber-500' },
  { id: 'purple', ring: 'ring-purple-500/40', bg: 'bg-purple-500/15', text: 'text-purple-400', fill: 'bg-purple-500' },
  { id: 'cyan', ring: 'ring-cyan-500/40', bg: 'bg-cyan-500/15', text: 'text-cyan-400', fill: 'bg-cyan-500' },
];

function today() { return new Date().toISOString().split('T')[0]; }
function daysAgo(n: number) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().split('T')[0]; }

function usePersistedHabits(): [Habit[], (fn: (h: Habit[]) => Habit[]) => void] {
  const [habits, setHabits] = useState<Habit[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('lp-habits') || '[]');
      return raw.map((h: Habit & { color?: string }) => ({ ...h, color: h.color || 'emerald' }));
    } catch { return []; }
  });
  const update = (fn: (h: Habit[]) => Habit[]) => {
    setHabits(prev => { const next = fn(prev); localStorage.setItem('lp-habits', JSON.stringify(next)); return next; });
  };
  return [habits, update];
}

function getStreak(habit: Habit) {
  let streak = 0;
  for (let i = 0; i < 365; i++) {
    if (habit.logs.includes(daysAgo(i))) streak++;
    else break;
  }
  return streak;
}

function HabitCard({ habit, days, todayStr, onToggle, onDelete }: {
  habit: Habit; days: string[]; todayStr: string;
  onToggle: (day: string) => void; onDelete: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const streak = getStreak(habit);
  const color = COLORS.find(c => c.id === habit.color) || COLORS[1];
  const completedThisWeek = days.filter(d => habit.logs.includes(d)).length;
  const doneToday = habit.logs.includes(todayStr);

  return (
    <motion.div layout className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="flex items-center gap-3 p-3">
        <button onClick={() => onToggle(todayStr)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all ring-2 ${doneToday ? `${color.bg} ${color.ring}` : 'bg-muted ring-border'}`}>
          {doneToday ? <Check className={`w-5 h-5 ${color.text}`} strokeWidth={3} /> : <span className="text-lg">{habit.icon}</span>}
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold truncate">{habit.name}</p>
          <div className="flex items-center gap-3 mt-0.5">
            {streak > 0 && (
              <span className="text-[10px] font-bold text-orange-400 flex items-center gap-0.5">
                <Flame className="w-3 h-3" />{streak}d
              </span>
            )}
            <span className="text-[10px] text-muted-foreground">{completedThisWeek}/7 this week</span>
          </div>
        </div>
        <button onClick={() => setExpanded(!expanded)} className="p-1.5 rounded-lg hover:bg-muted transition">
          <ChevronDown className={`w-3.5 h-3.5 text-muted-foreground transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>
      </div>

      <AnimatePresence>
        {expanded && (
          <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden">
            <div className="px-3 pb-3 space-y-2 border-t border-border/50 pt-2">
              <div className="flex gap-1">
                {days.map(day => {
                  const done = habit.logs.includes(day);
                  const isToday = day === todayStr;
                  const dayLabel = new Date(day + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'narrow' });
                  return (
                    <button key={day} onClick={() => onToggle(day)}
                      className={`flex-1 flex flex-col items-center gap-1 py-1.5 rounded-lg transition ${done ? `${color.bg}` : 'hover:bg-muted/50'} ${isToday ? 'ring-1 ring-primary/30' : ''}`}>
                      <span className="text-[9px] text-muted-foreground font-bold">{dayLabel}</span>
                      <div className={`w-5 h-5 rounded-md flex items-center justify-center ${done ? color.fill : 'bg-muted'}`}>
                        {done && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                      </div>
                    </button>
                  );
                })}
              </div>
              <div className="flex justify-between items-center">
                <div className="w-full bg-muted h-1.5 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${color.fill} transition-all`} style={{ width: `${(completedThisWeek / 7) * 100}%` }} />
                </div>
                <button onClick={onDelete} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition ml-2 shrink-0">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function HabitTracker() {
  const [habits, updateHabits] = usePersistedHabits();
  const [newName, setNewName] = useState('');
  const [newIcon, setNewIcon] = useState('🏃');
  const [newColor, setNewColor] = useState('emerald');
  const [showAdd, setShowAdd] = useState(false);

  const days = Array.from({ length: 7 }, (_, i) => daysAgo(6 - i));
  const todayStr = today();
  const completedToday = habits.filter(h => h.logs.includes(todayStr)).length;
  const bestStreak = useMemo(() => Math.max(...habits.map(getStreak), 0), [habits]);
  const totalCompletions = useMemo(() => habits.reduce((a, h) => a + h.logs.length, 0), [habits]);

  const addHabit = () => {
    if (!newName.trim()) return;
    updateHabits(h => [...h, { id: crypto.randomUUID(), name: newName.trim(), icon: newIcon, logs: [], color: newColor }]);
    setNewName(''); setShowAdd(false);
  };

  const toggleDay = (habitId: string, day: string) => {
    updateHabits(hs => hs.map(h => {
      if (h.id !== habitId) return h;
      return { ...h, logs: h.logs.includes(day) ? h.logs.filter(d => d !== day) : [...h.logs, day] };
    }));
  };

  const todayProgress = habits.length > 0 ? completedToday / habits.length : 0;

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: 'Habits', value: habits.length, icon: <TrendingUp className="w-3.5 h-3.5 text-primary" /> },
          { label: 'Today', value: `${completedToday}/${habits.length}`, icon: <Check className="w-3.5 h-3.5 text-emerald-500" /> },
          { label: 'Best Streak', value: `${bestStreak}d`, icon: <Flame className="w-3.5 h-3.5 text-orange-500" /> },
          { label: 'Total', value: totalCompletions, icon: <Trophy className="w-3.5 h-3.5 text-amber-500" /> },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center space-y-1">
            <div className="flex justify-center">{s.icon}</div>
            <p className="text-lg font-black">{s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Today's progress */}
      {habits.length > 0 && (
        <div className="rounded-xl border border-border bg-card p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-muted-foreground">Today's Progress</span>
            <span className="font-bold">{Math.round(todayProgress * 100)}%</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-muted overflow-hidden">
            <motion.div className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
              animate={{ width: `${todayProgress * 100}%` }} transition={{ duration: 0.5 }} />
          </div>
        </div>
      )}

      {/* Habits list */}
      <div className="space-y-2">
        <AnimatePresence>
          {habits.map(habit => (
            <HabitCard key={habit.id} habit={habit} days={days} todayStr={todayStr}
              onToggle={day => toggleDay(habit.id, day)}
              onDelete={() => updateHabits(h => h.filter(x => x.id !== habit.id))} />
          ))}
        </AnimatePresence>
      </div>

      {/* Add habit */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && addHabit()}
                placeholder="Habit name…" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition" autoFocus />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Icon</p>
                <div className="flex gap-1.5 flex-wrap">
                  {ICONS.map(icon => (
                    <button key={icon} onClick={() => setNewIcon(icon)}
                      className={`w-8 h-8 rounded-lg border text-sm transition ${newIcon === icon ? 'border-primary bg-primary/10 ring-1 ring-primary/30' : 'border-border hover:bg-muted'}`}>{icon}</button>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-1.5">Color</p>
                <div className="flex gap-1.5">
                  {COLORS.map(c => (
                    <button key={c.id} onClick={() => setNewColor(c.id)}
                      className={`w-8 h-8 rounded-lg ${c.fill} transition ${newColor === c.id ? 'ring-2 ring-white/50 scale-110' : 'opacity-60 hover:opacity-100'}`} />
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={addHabit} disabled={!newName.trim()}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 disabled:opacity-40 transition">Add Habit</button>
                <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-muted text-xs hover:bg-muted/80 transition">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showAdd && (
        <button onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-border hover:border-primary/30 text-muted-foreground hover:text-foreground transition text-xs font-medium">
          <Plus className="w-3.5 h-3.5" /> Add Habit
        </button>
      )}

      {habits.length === 0 && !showAdd && (
        <p className="text-sm text-muted-foreground text-center py-8">No habits yet — add your first one to start tracking!</p>
      )}
    </div>
  );
}
