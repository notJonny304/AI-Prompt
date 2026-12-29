import { useState, useEffect, useMemo } from 'react';
import { Plus, X, Timer, CheckSquare, ListChecks, Target, Brain, LayoutGrid, Flame, Trophy, Zap, Clock, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type WidgetConfig = { id: string; toolId: string; style: string };

const TOOL_WIDGETS: Record<string, { label: string; icon: React.ElementType; styles: { id: string; name: string; render: (onClick: () => void) => React.ReactNode }[] }> = {
  pomodoro: {
    label: 'Pomodoro Timer',
    icon: Timer,
    styles: [
      {
        id: 'pomo-neon', name: 'Neon Pulse',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-rose-950 via-black to-orange-950 border border-rose-500/20 hover:border-rose-500/40 transition-all duration-500 hover:shadow-[0_0_30px_rgba(244,63,94,0.15)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(244,63,94,0.15),transparent_60%)]" />
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-2">
              <div className="w-14 h-14 rounded-full border-2 border-rose-500/40 flex items-center justify-center relative">
                <div className="absolute inset-0 rounded-full bg-rose-500/10 animate-ping" style={{ animationDuration: '3s' }} />
                <Timer className="w-6 h-6 text-rose-400" />
              </div>
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-rose-300/80">Focus Time</span>
              <span className="text-2xl font-black tabular-nums text-white" style={{ fontFamily: 'var(--font-mono)' }}>25:00</span>
              <div className="flex gap-1 mt-1">
                {[1,2,3,4].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-rose-500/30" />)}
              </div>
            </div>
          </button>
        ),
      },
      {
        id: 'pomo-minimal', name: 'Clean Minimal',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-3">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-xs font-bold text-muted-foreground">POMODORO</span>
              </div>
              <div className="relative w-20 h-20">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 40 40">
                  <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted/30" />
                  <circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2.5" strokeDasharray="106.8" strokeDashoffset="0" strokeLinecap="round" className="text-primary" />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-black tabular-nums" style={{ fontFamily: 'var(--font-mono)' }}>25</span>
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground">Tap to start a session</span>
            </div>
          </button>
        ),
      },
      {
        id: 'pomo-gradient', name: 'Fire Gradient',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-amber-600 via-orange-600 to-red-700 hover:from-amber-500 hover:via-orange-500 hover:to-red-600 transition-all duration-500 shadow-lg hover:shadow-orange-500/20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(0,0,0,0.3),transparent)]" />
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-2">
              <Trophy className="w-8 h-8 text-white/90" />
              <span className="text-2xl font-black text-white">25:00</span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">Start Focusing</span>
            </div>
          </button>
        ),
      },
    ],
  },
  todo: {
    label: 'Todo List',
    icon: CheckSquare,
    styles: [
      {
        id: 'todo-quest', name: 'Quest Log',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-violet-950 via-indigo-950 to-purple-950 border border-violet-500/20 hover:border-violet-500/40 transition-all duration-500 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)]">
            <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-violet-500/10 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-violet-400" />
            </div>
            <div className="relative flex flex-col justify-between h-full p-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-violet-400/80">Quest Log</span>
                <div className="mt-3 space-y-1.5">
                  {['Daily Quests', 'Side Missions'].map((t, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs text-white/70">
                      <div className={`w-3 h-3 rounded border ${i === 0 ? 'border-violet-400 bg-violet-500/20' : 'border-violet-500/30'}`} />
                      <span>{t}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-1 mt-2">
                <Zap className="w-3 h-3 text-yellow-400" />
                <span className="text-[10px] text-yellow-400/80 font-bold">+50 XP per quest</span>
              </div>
            </div>
          </button>
        ),
      },
      {
        id: 'todo-glass', name: 'Glass Card',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-white/5 backdrop-blur-xl border border-white/10 hover:border-white/20 transition-all duration-300 hover:shadow-xl">
            <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-3">
              <CheckSquare className="w-8 h-8 text-emerald-400" />
              <span className="text-sm font-bold text-foreground">Tasks</span>
              <div className="flex gap-3 text-[10px] text-muted-foreground">
                <span className="text-emerald-400 font-bold">3 done</span>
                <span>·</span>
                <span>2 pending</span>
              </div>
            </div>
          </button>
        ),
      },
      {
        id: 'todo-streak', name: 'Streak Card',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 transition-all duration-500 shadow-lg hover:shadow-emerald-500/20">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.1),transparent)]" />
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-2">
              <div className="flex items-center gap-1.5">
                <Flame className="w-5 h-5 text-yellow-300" />
                <span className="text-xl font-black text-white">7</span>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/80">Day Streak</span>
              <span className="text-xs text-white/60 mt-1">Keep completing tasks!</span>
            </div>
          </button>
        ),
      },
    ],
  },
  habits: {
    label: 'Habit Tracker',
    icon: ListChecks,
    styles: [
      {
        id: 'habits-heatmap', name: 'Heatmap',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-card border border-border hover:border-green-500/30 transition-all duration-300 hover:shadow-lg">
            <div className="relative flex flex-col h-full p-4 gap-2">
              <div className="flex items-center gap-2">
                <ListChecks className="w-4 h-4 text-green-400" />
                <span className="text-xs font-bold text-foreground">Habits</span>
              </div>
              <div className="grid grid-cols-7 gap-1 mt-auto">
                {Array.from({ length: 21 }, (_, i) => {
                  const intensity = [0.1, 0.3, 0.5, 0.7, 1][Math.floor(Math.random() * 5)];
                  return <div key={i} className="w-3 h-3 rounded-sm transition-colors" style={{ backgroundColor: `rgba(34,197,94,${intensity})` }} />;
                })}
              </div>
              <span className="text-[10px] text-muted-foreground">5 habits tracked today</span>
            </div>
          </button>
        ),
      },
      {
        id: 'habits-ring', name: 'Progress Rings',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-green-950 to-emerald-950 border border-green-500/20 hover:border-green-500/40 transition-all duration-500 hover:shadow-[0_0_30px_rgba(34,197,94,0.15)]">
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-2">
              <div className="relative w-16 h-16">
                {[16, 13, 10].map((r, i) => (
                  <svg key={i} className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 40 40">
                    <circle cx="20" cy="20" r={r} fill="none" stroke={['#22c55e','#3b82f6','#f59e0b'][i]} strokeWidth="2" strokeDasharray={2 * Math.PI * r} strokeDashoffset={2 * Math.PI * r * (1 - [0.8, 0.6, 0.4][i])} strokeLinecap="round" opacity="0.8" />
                  </svg>
                ))}
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-300/80">3/5 Complete</span>
            </div>
          </button>
        ),
      },
    ],
  },
  goals: {
    label: 'Goal Tracker',
    icon: Target,
    styles: [
      {
        id: 'goals-target', name: 'Target',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-cyan-950 to-blue-950 border border-cyan-500/20 hover:border-cyan-500/40 transition-all duration-500 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(6,182,212,0.1),transparent_60%)]" />
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-2">
              <Target className="w-10 h-10 text-cyan-400" />
              <span className="text-sm font-bold text-white">Goals</span>
              <div className="w-full bg-cyan-500/20 h-1.5 rounded-full overflow-hidden">
                <div className="h-full bg-cyan-400 rounded-full" style={{ width: '65%' }} />
              </div>
              <span className="text-[10px] text-cyan-300/70">65% complete this month</span>
            </div>
          </button>
        ),
      },
    ],
  },
  focusmode: {
    label: 'Focus Mode',
    icon: Brain,
    styles: [
      {
        id: 'focus-zen', name: 'Zen',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-slate-900 to-zinc-900 border border-slate-500/20 hover:border-slate-400/30 transition-all duration-500">
            <div className="absolute inset-0 flex items-center justify-center opacity-10">
              <div className="w-32 h-32 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 blur-2xl" />
            </div>
            <div className="relative flex flex-col items-center justify-center h-full p-4 gap-3">
              <Brain className="w-8 h-8 text-purple-300" />
              <span className="text-xs font-bold text-white/90">Deep Focus</span>
              <span className="text-[10px] text-white/40">Enter the zone</span>
            </div>
          </button>
        ),
      },
    ],
  },
  kanban: {
    label: 'Kanban Board',
    icon: LayoutGrid,
    styles: [
      {
        id: 'kanban-mini', name: 'Mini Board',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-card border border-border hover:border-primary/30 transition-all duration-300 hover:shadow-lg">
            <div className="relative flex flex-col h-full p-4 gap-2">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold">Kanban</span>
              </div>
              <div className="grid grid-cols-3 gap-1 flex-1 mt-1">
                {['To Do', 'In Progress', 'Done'].map((col, i) => (
                  <div key={col} className="space-y-1">
                    <div className="text-[8px] font-bold text-muted-foreground truncate">{col}</div>
                    {Array.from({ length: [2, 1, 3][i] }, (_, j) => (
                      <div key={j} className={`h-2 rounded-sm ${['bg-blue-500/30', 'bg-amber-500/30', 'bg-green-500/30'][i]}`} />
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </button>
        ),
      },
    ],
  },
  timeblocker: {
    label: 'Time Blocker',
    icon: Clock,
    styles: [
      {
        id: 'time-schedule', name: 'Today Schedule',
        render: (onClick) => (
          <button onClick={onClick} className="group relative w-full h-full rounded-2xl overflow-hidden bg-gradient-to-br from-indigo-950 to-blue-950 border border-indigo-500/20 hover:border-indigo-500/40 transition-all duration-500">
            <div className="relative flex flex-col h-full p-4 gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-300/80">Today</span>
                <Clock className="w-3.5 h-3.5 text-indigo-400" />
              </div>
              <div className="space-y-1.5 mt-1">
                {[{ t: '9:00', l: 'Deep Work', c: 'bg-indigo-500/30' }, { t: '11:00', l: 'Meeting', c: 'bg-amber-500/30' }, { t: '2:00', l: 'Review', c: 'bg-emerald-500/30' }].map((b, i) => (
                  <div key={i} className={`flex items-center gap-2 ${b.c} rounded-md px-2 py-1`}>
                    <span className="text-[9px] text-white/50 font-mono w-8">{b.t}</span>
                    <span className="text-[10px] text-white/80 font-medium">{b.l}</span>
                  </div>
                ))}
              </div>
            </div>
          </button>
        ),
      },
    ],
  },
};

type Props = { activeWidgets: WidgetConfig[]; onUpdate: (widgets: WidgetConfig[]) => void; onOpenTool: (toolId: string) => void };

export default function DashboardWidgets({ activeWidgets, onUpdate, onOpenTool }: Props) {
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTool, setPickerTool] = useState<string | null>(null);

  const addWidget = (toolId: string, styleId: string) => {
    onUpdate([...activeWidgets, { id: crypto.randomUUID(), toolId, style: styleId }]);
    setShowPicker(false);
    setPickerTool(null);
  };

  const removeWidget = (id: string) => {
    onUpdate(activeWidgets.filter(w => w.id !== id));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5" /> Quick Widgets
        </h3>
      </div>

      {/* Active widgets grid */}
      {activeWidgets.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <AnimatePresence>
            {activeWidgets.map(w => {
              const tool = TOOL_WIDGETS[w.toolId];
              const style = tool?.styles.find(s => s.id === w.style);
              if (!tool || !style) return null;
              return (
                <motion.div key={w.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
                  className="relative aspect-square group/widget">
                  {style.render(() => onOpenTool(w.toolId))}
                  <button onClick={(e) => { e.stopPropagation(); removeWidget(w.id); }}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 text-white/60 hover:text-white hover:bg-red-500/80 flex items-center justify-center opacity-0 group-hover/widget:opacity-100 transition z-10">
                    <X className="w-3 h-3" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
          <button onClick={() => { setShowPicker(true); setPickerTool(null); }}
            className="aspect-square rounded-2xl border-2 border-dashed border-border hover:border-primary/30 bg-muted/20 hover:bg-primary/5 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:text-primary transition-all duration-300 group">
            <div className="w-10 h-10 rounded-xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
              <Plus className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-medium">Add</span>
          </button>
        </div>
      )}

      {activeWidgets.length === 0 && (
        <button onClick={() => setShowPicker(true)}
          className="w-full py-14 rounded-2xl border-2 border-dashed border-primary/20 hover:border-primary/40 bg-primary/[0.03] hover:bg-primary/[0.06] text-muted-foreground hover:text-foreground transition-all duration-300 flex flex-col items-center gap-3 group">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
            <Plus className="w-8 h-8 text-primary" />
          </div>
          <div className="text-center">
            <span className="text-sm font-semibold block">Add a Tool Widget</span>
            <span className="text-[11px] text-muted-foreground">Pin your favorite productivity tools to the dashboard</span>
          </div>
        </button>
      )}

      {/* Widget picker modal */}
      <AnimatePresence>
        {showPicker && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm" onClick={() => setShowPicker(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="bg-card border border-border rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-bold">{pickerTool ? TOOL_WIDGETS[pickerTool]?.label : 'Choose a tool'}</h3>
                <button onClick={() => { if (pickerTool) setPickerTool(null); else setShowPicker(false); }}
                  className="p-1 rounded-lg hover:bg-muted transition">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {!pickerTool ? (
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(TOOL_WIDGETS).map(([id, tool]) => {
                    const Icon = tool.icon;
                    return (
                      <button key={id} onClick={() => setPickerTool(id)}
                        className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/30 hover:bg-muted/30 transition text-left">
                        <Icon className="w-5 h-5 text-primary shrink-0" />
                        <div>
                          <span className="text-xs font-bold block">{tool.label}</span>
                          <span className="text-[10px] text-muted-foreground">{tool.styles.length} style{tool.styles.length > 1 ? 's' : ''}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {TOOL_WIDGETS[pickerTool]?.styles.map(style => (
                    <div key={style.id} className="space-y-2">
                      <div className="aspect-square">
                        {style.render(() => addWidget(pickerTool, style.id))}
                      </div>
                      <p className="text-[10px] text-center text-muted-foreground font-medium">{style.name}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
