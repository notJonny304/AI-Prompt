import { useState } from 'react';
import { Smile, Frown, Meh, Heart, Angry, AlertCircle, Trash2 } from 'lucide-react';

type Mood = { id: string; emoji: string; label: string; note: string; date: string; time: string };
const MOODS = [
  { emoji: '😄', label: 'Great', color: 'text-green-500' },
  { emoji: '🙂', label: 'Good', color: 'text-emerald-400' },
  { emoji: '😐', label: 'Okay', color: 'text-yellow-500' },
  { emoji: '😔', label: 'Low', color: 'text-orange-500' },
  { emoji: '😢', label: 'Bad', color: 'text-red-500' },
];

function usePersisted(): [Mood[], (fn: (m: Mood[]) => Mood[]) => void] {
  const [moods, setMoods] = useState<Mood[]>(() => { try { return JSON.parse(localStorage.getItem('lp-moods') || '[]'); } catch { return []; } });
  const update = (fn: (m: Mood[]) => Mood[]) => { setMoods(prev => { const next = fn(prev); localStorage.setItem('lp-moods', JSON.stringify(next)); return next; }); };
  return [moods, update];
}

export default function MoodTracker() {
  const [moods, updateMoods] = usePersisted();
  const [note, setNote] = useState('');
  const [selected, setSelected] = useState<number | null>(null);

  const log = () => {
    if (selected === null) return;
    const m = MOODS[selected];
    const now = new Date();
    updateMoods(ms => [{ id: crypto.randomUUID(), emoji: m.emoji, label: m.label, note: note.trim(), date: now.toISOString().split('T')[0], time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...ms]);
    setNote(''); setSelected(null);
  };

  const today = new Date().toISOString().split('T')[0];
  const todayMoods = moods.filter(m => m.date === today);
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return d.toISOString().split('T')[0]; }).reverse();

  // Average mood index for each day (0=great, 4=bad)
  const dailyAvg = last7.map(day => {
    const dayMoods = moods.filter(m => m.date === day);
    if (dayMoods.length === 0) return null;
    const avg = dayMoods.reduce((sum, m) => sum + MOODS.findIndex(x => x.emoji === m.emoji), 0) / dayMoods.length;
    return avg;
  });

  return (
    <div className="space-y-5">
      {/* Mood selector */}
      <div className="text-center space-y-3">
        <p className="text-sm text-muted-foreground">How are you feeling right now?</p>
        <div className="flex justify-center gap-3">
          {MOODS.map((m, i) => (
            <button key={m.label} onClick={() => setSelected(i)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl border transition hover:-translate-y-0.5 ${selected === i ? 'border-primary/40 bg-primary/10 scale-110 neon-glow' : 'border-border bg-muted/20 hover:bg-muted/40'}`}>
              <span className="text-2xl">{m.emoji}</span>
              <span className={`text-[10px] font-medium ${selected === i ? 'text-primary' : 'text-muted-foreground'}`}>{m.label}</span>
            </button>
          ))}
        </div>
      </div>

      {selected !== null && (
        <div className="flex gap-2">
          <input value={note} onChange={e => setNote(e.target.value)} onKeyDown={e => e.key === 'Enter' && log()} placeholder="Add a note (optional)…" className="tool-input flex-1" autoFocus />
          <button onClick={log} className="tool-btn text-xs">Log Mood</button>
        </div>
      )}

      {/* 7-day chart */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">Last 7 Days</p>
        <div className="flex items-end gap-1.5 h-20">
          {dailyAvg.map((avg, i) => {
            const height = avg !== null ? (1 - avg / 4) * 100 : 0;
            const dayLabel = new Date(last7[i] + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short' });
            const isToday = last7[i] === today;
            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <div className="w-full flex items-end justify-center h-16">
                  {avg !== null ? (
                    <div className={`w-full max-w-8 rounded-t-md transition-all ${isToday ? 'bg-primary' : 'bg-primary/40'}`} style={{ height: `${Math.max(height, 10)}%` }} />
                  ) : (
                    <div className="w-full max-w-8 h-1 rounded bg-border" />
                  )}
                </div>
                <span className={`text-[9px] ${isToday ? 'text-primary font-bold' : 'text-muted-foreground'}`}>{dayLabel}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent logs */}
      {moods.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">Recent Entries</p>
          <div className="max-h-48 overflow-y-auto space-y-1">
            {moods.slice(0, 20).map(m => (
              <div key={m.id} className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-muted/30 border border-border/50 group">
                <span className="text-lg">{m.emoji}</span>
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-medium">{m.label}</span>
                  {m.note && <p className="text-[11px] text-muted-foreground truncate">{m.note}</p>}
                </div>
                <span className="text-[10px] text-muted-foreground shrink-0">{m.date === today ? m.time : m.date}</span>
                <button onClick={() => updateMoods(ms => ms.filter(x => x.id !== m.id))} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition">
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <div className="stat-card"><p className="text-lg font-bold">{moods.length}</p><p className="text-[10px] text-muted-foreground">Total Entries</p></div>
        <div className="stat-card"><p className="text-lg font-bold">{todayMoods.length}</p><p className="text-[10px] text-muted-foreground">Logged Today</p></div>
      </div>
    </div>
  );
}
