import { useState, useMemo } from 'react';
import { Target, Plus, Trash2, Trophy, TrendingUp, Edit3, Check, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type Goal = { id: string; title: string; target: number; current: number; color: string; createdAt: number; milestones: number[] };

const GOAL_COLORS = [
  { id: 'cyan', gradient: 'from-cyan-500 to-blue-600', bg: 'bg-cyan-500/15', text: 'text-cyan-400', fill: 'bg-cyan-500' },
  { id: 'emerald', gradient: 'from-emerald-500 to-green-600', bg: 'bg-emerald-500/15', text: 'text-emerald-400', fill: 'bg-emerald-500' },
  { id: 'violet', gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-500/15', text: 'text-violet-400', fill: 'bg-violet-500' },
  { id: 'amber', gradient: 'from-amber-500 to-orange-600', bg: 'bg-amber-500/15', text: 'text-amber-400', fill: 'bg-amber-500' },
  { id: 'rose', gradient: 'from-rose-500 to-pink-600', bg: 'bg-rose-500/15', text: 'text-rose-400', fill: 'bg-rose-500' },
];

export default function GoalTracker() {
  const [goals, setGoals] = useState<Goal[]>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('lp-goals') || '[]');
      return raw.map((g: Goal & { color?: string; milestones?: number[]; createdAt?: number }) => ({
        ...g, color: g.color || 'cyan', milestones: g.milestones || [25, 50, 75, 100], createdAt: g.createdAt || Date.now()
      }));
    } catch { return []; }
  });
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newTarget, setNewTarget] = useState(100);
  const [newColor, setNewColor] = useState('cyan');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editVal, setEditVal] = useState(0);

  const save = (g: Goal[]) => { setGoals(g); localStorage.setItem('lp-goals', JSON.stringify(g)); };
  const add = () => {
    if (!newTitle.trim()) return;
    save([...goals, { id: crypto.randomUUID(), title: newTitle, target: newTarget, current: 0, color: newColor, createdAt: Date.now(), milestones: [25, 50, 75, 100] }]);
    setNewTitle(''); setShowAdd(false);
  };
  const update = (id: string, current: number) => save(goals.map(g => g.id === id ? { ...g, current: Math.max(0, Math.min(g.target, current)) } : g));
  const del = (id: string) => save(goals.filter(g => g.id !== id));

  const completedCount = useMemo(() => goals.filter(g => g.current >= g.target).length, [goals]);
  const avgProgress = useMemo(() => {
    if (!goals.length) return 0;
    return Math.round(goals.reduce((a, g) => a + (g.current / g.target), 0) / goals.length * 100);
  }, [goals]);

  return (
    <div className="space-y-5">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { label: 'Active', value: goals.length, icon: <Target className="w-3.5 h-3.5 text-cyan-400" /> },
          { label: 'Completed', value: completedCount, icon: <Trophy className="w-3.5 h-3.5 text-amber-500" /> },
          { label: 'Avg Progress', value: `${avgProgress}%`, icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-500" /> },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center space-y-1">
            <div className="flex justify-center">{s.icon}</div>
            <p className="text-lg font-black">{s.value}</p>
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Goals */}
      <div className="space-y-3">
        <AnimatePresence>
          {goals.map(g => {
            const pct = Math.round((g.current / g.target) * 100);
            const color = GOAL_COLORS.find(c => c.id === g.color) || GOAL_COLORS[0];
            const isComplete = pct >= 100;
            const isEditing = editingId === g.id;

            return (
              <motion.div key={g.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                className={`rounded-xl border bg-card overflow-hidden ${isComplete ? 'border-emerald-500/30' : 'border-border'}`}>
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {isComplete && <Trophy className="w-4 h-4 text-amber-500 shrink-0" />}
                        <h3 className="text-sm font-bold truncate">{g.title}</h3>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{g.current} / {g.target}</p>
                    </div>
                    <span className={`text-lg font-black ${color.text}`}>{pct}%</span>
                  </div>

                  {/* Progress bar with milestones */}
                  <div className="relative">
                    <div className="w-full h-3 rounded-full bg-muted overflow-hidden">
                      <motion.div className={`h-full rounded-full bg-gradient-to-r ${color.gradient}`}
                        animate={{ width: `${Math.min(pct, 100)}%` }} transition={{ duration: 0.5, ease: 'easeOut' }} />
                    </div>
                    {g.milestones.map(m => (
                      <div key={m} className="absolute top-0 h-3 w-0.5 bg-background/60" style={{ left: `${m}%` }} />
                    ))}
                  </div>

                  {/* Controls */}
                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <input type="number" value={editVal} onChange={e => setEditVal(+e.target.value)} min={0} max={g.target}
                          className="w-24 rounded-lg border border-border bg-background px-2 py-1.5 text-xs text-center" autoFocus />
                        <button onClick={() => { update(g.id, editVal); setEditingId(null); }}
                          className="p-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition"><Check className="w-3 h-3" /></button>
                        <button onClick={() => setEditingId(null)}
                          className="p-1.5 rounded-lg hover:bg-muted transition text-muted-foreground"><X className="w-3 h-3" /></button>
                      </>
                    ) : (
                      <>
                        <button onClick={() => update(g.id, g.current + 1)}
                          className="px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-bold transition">+1</button>
                        <button onClick={() => update(g.id, g.current + 5)}
                          className="px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-bold transition">+5</button>
                        <button onClick={() => update(g.id, g.current + 10)}
                          className="px-3 py-1.5 rounded-lg bg-muted hover:bg-muted/80 text-xs font-bold transition">+10</button>
                        <button onClick={() => { setEditingId(g.id); setEditVal(g.current); }}
                          className="p-1.5 rounded-lg hover:bg-muted transition text-muted-foreground"><Edit3 className="w-3 h-3" /></button>
                        <div className="flex-1" />
                        <button onClick={() => del(g.id)}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition"><Trash2 className="w-3 h-3" /></button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Add goal */}
      <AnimatePresence>
        {showAdd && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <div className="rounded-xl border border-border bg-card p-4 space-y-3">
              <input value={newTitle} onChange={e => setNewTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()}
                placeholder="Goal name…" className="w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition" autoFocus />
              <div className="flex gap-2 items-end">
                <div className="flex-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Target</label>
                  <input type="number" value={newTarget} onChange={e => setNewTarget(+e.target.value)} min={1}
                    className="mt-1 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-center" />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Color</label>
                  <div className="flex gap-1 mt-1">
                    {GOAL_COLORS.map(c => (
                      <button key={c.id} onClick={() => setNewColor(c.id)}
                        className={`w-7 h-7 rounded-lg ${c.fill} transition ${newColor === c.id ? 'ring-2 ring-white/50 scale-110' : 'opacity-50 hover:opacity-100'}`} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={add} disabled={!newTitle.trim()}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 disabled:opacity-40 transition">Create Goal</button>
                <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg bg-muted text-xs hover:bg-muted/80 transition">Cancel</button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!showAdd && (
        <button onClick={() => setShowAdd(true)}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-border hover:border-primary/30 text-muted-foreground hover:text-foreground transition text-xs font-medium">
          <Plus className="w-3.5 h-3.5" /> Add Goal
        </button>
      )}

      {goals.length === 0 && !showAdd && (
        <p className="text-sm text-muted-foreground text-center py-8">No goals yet — set one to start tracking your progress!</p>
      )}
    </div>
  );
}
