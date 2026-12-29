import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Plus, Trash2, Check, Shield, Sparkles, ShoppingBag, Coins, Flame,
  Swords, Crown, Skull, Star, Trophy, Zap, Heart, ChevronUp, RotateCcw,
} from 'lucide-react';

// ─── Types ───
type Todo = {
  id: string;
  text: string;
  done: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
};

type PlayerStats = {
  level: number;
  xp: number;
  gold: number;
  streak: number;
  totalCompleted: number;
  lastCompletedDay: string | null;
  className: string;
  achievements: string[];
};

type ShopItem = {
  id: string;
  name: string;
  cost: number;
  icon: string;
  description: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
};

type Particle = {
  id: string;
  x: number;
  y: number;
  emoji: string;
  size: number;
  dx: number;
  dy: number;
  life: number;
};

// ─── Constants ───
const INITIAL_STATS: PlayerStats = {
  level: 1, xp: 0, gold: 0, streak: 0, totalCompleted: 0,
  lastCompletedDay: null, className: 'Apprentice', achievements: [],
};

const CLASS_TIERS = [
  { level: 1, name: 'Apprentice', icon: '🗡️', color: 'text-slate-400' },
  { level: 5, name: 'Squire', icon: '🛡️', color: 'text-blue-400' },
  { level: 10, name: 'Knight', icon: '⚔️', color: 'text-emerald-400' },
  { level: 20, name: 'Champion', icon: '🏆', color: 'text-amber-400' },
  { level: 35, name: 'Warlord', icon: '👑', color: 'text-orange-400' },
  { level: 50, name: 'Legendary Hero', icon: '🌟', color: 'text-fuchsia-400' },
];

const ACHIEVEMENTS = [
  { id: 'first_blood', name: 'First Blood', desc: 'Complete your first quest', icon: '🩸', check: (s: PlayerStats) => s.totalCompleted >= 1 },
  { id: 'streak_3', name: 'On Fire', desc: '3-day streak', icon: '🔥', check: (s: PlayerStats) => s.streak >= 3 },
  { id: 'streak_7', name: 'Unstoppable', desc: '7-day streak', icon: '⚡', check: (s: PlayerStats) => s.streak >= 7 },
  { id: 'lvl_5', name: 'Leveling Up', desc: 'Reach Level 5', icon: '⬆️', check: (s: PlayerStats) => s.level >= 5 },
  { id: 'lvl_10', name: 'Double Digits', desc: 'Reach Level 10', icon: '🔟', check: (s: PlayerStats) => s.level >= 10 },
  { id: 'gold_100', name: 'Coin Hoarder', desc: 'Accumulate 100g', icon: '💰', check: (s: PlayerStats) => s.gold >= 100 },
  { id: 'done_10', name: 'Questing Spree', desc: 'Complete 10 quests total', icon: '🎯', check: (s: PlayerStats) => s.totalCompleted >= 10 },
  { id: 'done_50', name: 'Slayer', desc: 'Complete 50 quests total', icon: '💀', check: (s: PlayerStats) => s.totalCompleted >= 50 },
];

const PRI_DATA = {
  low: { color: 'from-sky-500/20 to-cyan-500/10', border: 'border-sky-500/30', text: 'text-sky-400', xp: 10, gold: 5, label: 'Side Quest', icon: Star, emoji: '✨' },
  medium: { color: 'from-amber-500/20 to-orange-500/10', border: 'border-amber-500/30', text: 'text-amber-400', xp: 25, gold: 15, label: 'Main Quest', icon: Swords, emoji: '⚔️' },
  high: { color: 'from-rose-500/20 to-red-500/10', border: 'border-rose-500/30', text: 'text-rose-400', xp: 60, gold: 40, label: 'BOSS FIGHT', icon: Skull, emoji: '💀' },
};

const RARITY_COLORS = {
  common: 'border-slate-600 bg-slate-800/50',
  rare: 'border-blue-500/40 bg-blue-950/30',
  epic: 'border-purple-500/40 bg-purple-950/30',
  legendary: 'border-amber-500/40 bg-amber-950/30 shadow-lg shadow-amber-500/5',
};
const RARITY_BADGE = {
  common: 'text-slate-500', rare: 'text-blue-400', epic: 'text-purple-400', legendary: 'text-amber-400',
};

const SHOP_ITEMS: ShopItem[] = [
  { id: '1', name: 'Scroll of Sloth', cost: 50, icon: '☕', description: '15min guilt-free break', rarity: 'common' },
  { id: '2', name: 'Elixir of Focus', cost: 100, icon: '🧪', description: 'Favorite snack reward', rarity: 'rare' },
  { id: '3', name: 'Epic Lootbox', cost: 200, icon: '🎁', description: '1hr hobby time unlocked', rarity: 'epic' },
  { id: '4', name: 'Dragon\'s Feast', cost: 500, icon: '🐉', description: 'Treat yourself to dinner out', rarity: 'legendary' },
];

// ─── Sound Effects ───
function playSound(type: 'complete' | 'levelup' | 'coin') {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);

    if (type === 'complete') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.08);
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.start(); osc.stop(ctx.currentTime + 0.4);
    } else if (type === 'levelup') {
      osc.type = 'square';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.setValueAtTime(554, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.2);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
      osc.start(); osc.stop(ctx.currentTime + 0.6);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(1200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
      osc.start(); osc.stop(ctx.currentTime + 0.2);
    }
  } catch {}
}

// ─── Particle Canvas ───
function ParticleCanvas({ particles }: { particles: Particle[] }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || particles.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let frame: number;
    const localParticles = particles.map(p => ({ ...p }));

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of localParticles) {
        if (p.life <= 0) continue;
        alive = true;
        p.x += p.dx;
        p.y += p.dy;
        p.dy += 0.15; // gravity
        p.life -= 2;
        ctx.globalAlpha = Math.max(0, p.life / 100);
        ctx.font = `${p.size}px serif`;
        ctx.fillText(p.emoji, p.x, p.y);
      }
      ctx.globalAlpha = 1;
      if (alive) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [particles]);

  return (
    <canvas
      ref={canvasRef}
      width={400}
      height={300}
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
    />
  );
}

// ─── Level-Up Overlay ───
function LevelUpOverlay({ level, className: cls, onDone }: { level: number; className: string; onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/70 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="text-center space-y-2 animate-in zoom-in-50 duration-500">
        <div className="text-5xl animate-bounce">⚡</div>
        <p className="text-amber-400 font-black text-2xl tracking-wider uppercase">Level Up!</p>
        <p className="text-white text-4xl font-black">{level}</p>
        <p className="text-indigo-300 text-sm font-bold">{cls}</p>
      </div>
    </div>
  );
}

// ─── Main Component ───
export default function GamifiedQuestLog() {
  const [todos, setTodos] = useState<Todo[]>(() => {
    try { return JSON.parse(localStorage.getItem('g-todos') || '[]'); } catch { return []; }
  });
  const [stats, setStats] = useState<PlayerStats>(() => {
    try {
      const raw = JSON.parse(localStorage.getItem('g-stats') || JSON.stringify(INITIAL_STATS));
      return { ...INITIAL_STATS, ...raw, achievements: Array.isArray(raw.achievements) ? raw.achievements : [] };
    } catch { return INITIAL_STATS; }
  });

  const [text, setText] = useState('');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all');
  const [tab, setTab] = useState<'quests' | 'shop' | 'achievements'>('quests');
  const [particles, setParticles] = useState<Particle[]>([]);
  const [levelUpDisplay, setLevelUpDisplay] = useState<{ level: number; className: string } | null>(null);
  const [newAchievement, setNewAchievement] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem('g-todos', JSON.stringify(todos)); }, [todos]);
  useEffect(() => { localStorage.setItem('g-stats', JSON.stringify(stats)); }, [stats]);

  // Check achievements
  useEffect(() => {
    for (const a of ACHIEVEMENTS) {
      if (!stats.achievements.includes(a.id) && a.check(stats)) {
        setStats(prev => ({ ...prev, achievements: [...prev.achievements, a.id] }));
        setNewAchievement(a.name);
        playSound('coin');
        setTimeout(() => setNewAchievement(null), 3000);
        break;
      }
    }
  }, [stats]);

  // Check class tier
  useEffect(() => {
    const tier = [...CLASS_TIERS].reverse().find(t => stats.level >= t.level);
    if (tier && tier.name !== stats.className) {
      setStats(prev => ({ ...prev, className: tier.name }));
    }
  }, [stats.level, stats.className]);

  const spawnParticles = useCallback((x: number, y: number, emojis: string[]) => {
    const newP: Particle[] = Array.from({ length: 12 }, () => ({
      id: crypto.randomUUID(),
      x, y,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      size: 12 + Math.random() * 10,
      dx: (Math.random() - 0.5) * 8,
      dy: -3 - Math.random() * 6,
      life: 80 + Math.random() * 40,
    }));
    setParticles(newP);
  }, []);

  const handleQuestCompletion = (todo: Todo, e: React.MouseEvent) => {
    const isCompleting = !todo.done;
    const pri = PRI_DATA[todo.priority];

    const todayStr = new Date().toDateString();
    let newStreak = stats.streak;
    if (isCompleting && stats.lastCompletedDay !== todayStr) {
      const yesterdayStr = new Date(Date.now() - 86400000).toDateString();
      newStreak = stats.lastCompletedDay === yesterdayStr ? stats.streak + 1 : 1;
    }

    const streakMultiplier = isCompleting ? Math.min(1 + (newStreak * 0.05), 1.5) : 1;
    const finalXp = Math.round(pri.xp * streakMultiplier);
    const finalGold = Math.round(pri.gold * streakMultiplier);

    if (isCompleting) {
      playSound('complete');
      const rect = e.currentTarget.getBoundingClientRect();
      const containerRect = containerRef.current?.getBoundingClientRect();
      const ox = rect.left - (containerRect?.left || 0);
      const oy = rect.top - (containerRect?.top || 0);
      spawnParticles(ox, oy, ['✨', '⭐', '💎', pri.emoji, '🪙']);
    }

    setStats(prev => {
      let currentXp = prev.xp + (isCompleting ? finalXp : -finalXp);
      let currentLevel = prev.level;
      let xpNeeded = currentLevel * 100;
      let leveled = false;

      while (currentXp >= xpNeeded) {
        currentXp -= xpNeeded;
        currentLevel += 1;
        xpNeeded = currentLevel * 100;
        leveled = true;
      }
      while (currentXp < 0 && currentLevel > 1) {
        currentLevel -= 1;
        currentXp += currentLevel * 100;
      }
      if (currentXp < 0) currentXp = 0;

      if (leveled && isCompleting) {
        const tier = [...CLASS_TIERS].reverse().find(t => currentLevel >= t.level);
        setTimeout(() => {
          playSound('levelup');
          setLevelUpDisplay({ level: currentLevel, className: tier?.name || 'Hero' });
        }, 400);
      }

      return {
        ...prev,
        level: currentLevel,
        xp: currentXp,
        gold: Math.max(0, prev.gold + (isCompleting ? finalGold : -finalGold)),
        streak: isCompleting ? newStreak : prev.streak,
        totalCompleted: prev.totalCompleted + (isCompleting ? 1 : 0),
        lastCompletedDay: isCompleting ? todayStr : prev.lastCompletedDay,
      };
    });

    setTodos(prev => prev.map(x => x.id === todo.id ? { ...x, done: !x.done } : x));
  };

  const buyItem = (item: ShopItem) => {
    if (stats.gold < item.cost) return;
    playSound('coin');
    setStats(prev => ({ ...prev, gold: prev.gold - item.cost }));
    spawnParticles(200, 150, ['🎉', '🎊', '✨', item.icon]);
  };

  const addQuest = () => {
    if (!text.trim()) return;
    setTodos(prev => [{ id: crypto.randomUUID(), text: text.trim(), done: false, priority, createdAt: Date.now() }, ...prev]);
    setText('');
  };

  const removeQuest = (id: string) => setTodos(prev => prev.filter(x => x.id !== id));

  const resetAll = () => {
    if (!confirm('Reset all progress? This cannot be undone.')) return;
    setTodos([]);
    setStats(INITIAL_STATS);
  };

  const xpNeeded = stats.level * 100;
  const xpPct = (stats.xp / xpNeeded) * 100;
  const currentTier = [...CLASS_TIERS].reverse().find(t => stats.level >= t.level) || CLASS_TIERS[0];
  const filteredTodos = todos.filter(t => filter === 'all' ? true : filter === 'active' ? !t.done : t.done);
  const activeCount = todos.filter(x => !x.done).length;
  const doneCount = todos.filter(x => x.done).length;

  return (
    <div ref={containerRef} className="w-full max-w-md mx-auto space-y-3 p-4 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-700/50 rounded-2xl text-slate-100 shadow-2xl shadow-indigo-500/5 relative overflow-hidden">
      <ParticleCanvas particles={particles} />

      {levelUpDisplay && (
        <LevelUpOverlay level={levelUpDisplay.level} className={levelUpDisplay.className} onDone={() => setLevelUpDisplay(null)} />
      )}

      {/* Achievement Toast */}
      {newAchievement && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 bg-amber-500 text-slate-950 px-4 py-2 rounded-full font-black text-xs flex items-center gap-2 shadow-lg shadow-amber-500/30 animate-in slide-in-from-top duration-300">
          <Trophy className="w-4 h-4" /> Achievement: {newAchievement}!
        </div>
      )}

      {/* ── HERO PANEL ── */}
      <div className="relative p-4 rounded-xl border border-indigo-500/20 bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-purple-950/30 space-y-3">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl" />
        <div className="flex items-center justify-between relative">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 border border-indigo-400/50 flex items-center justify-center shadow-lg shadow-indigo-500/30 relative">
              <Shield className="w-7 h-7 text-white" />
              <span className="absolute -bottom-1 -right-1 bg-slate-900 border border-indigo-500/50 text-[9px] font-black text-indigo-300 px-1 rounded">{stats.level}</span>
            </div>
            <div>
              <p className={`text-xs font-black tracking-widest uppercase ${currentTier.color}`}>
                {currentTier.icon} {stats.className}
              </p>
              <p className="text-[10px] text-slate-500 mt-0.5">
                {stats.xp}/{xpNeeded} XP • {stats.totalCompleted} quests slain
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full text-amber-400 font-black text-[11px]">
              <Coins className="w-3 h-3" /> {stats.gold}
            </div>
            {stats.streak > 0 && (
              <div className="flex items-center gap-1 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded-full text-rose-400 font-black text-[11px]">
                <Flame className="w-3 h-3 fill-current" /> {stats.streak}d streak
              </div>
            )}
          </div>
        </div>

        {/* XP Bar */}
        <div className="space-y-1">
          <div className="w-full bg-slate-800/80 h-2.5 rounded-full overflow-hidden border border-slate-700/50 relative">
            <div
              style={{ width: `${xpPct}%` }}
              className="bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 h-full transition-all duration-500 ease-out relative"
            >
              <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full" />
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label="Active" value={activeCount} color="text-sky-400" />
          <Stat label="Done" value={doneCount} color="text-emerald-400" />
          <Stat label="Total" value={todos.length} color="text-slate-400" />
        </div>
      </div>

      {/* ── TABS ── */}
      <div className="flex gap-1.5 bg-slate-800/40 p-1 rounded-lg border border-slate-700/30">
        {([
          { key: 'quests' as const, label: 'Quests', icon: Swords },
          { key: 'shop' as const, label: 'Shop', icon: ShoppingBag },
          { key: 'achievements' as const, label: 'Trophies', icon: Trophy },
        ]).map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`flex-1 py-1.5 rounded-md font-bold text-[11px] flex items-center justify-center gap-1 transition-all ${tab === t.key ? 'bg-indigo-600/20 text-indigo-300 shadow-sm border border-indigo-500/30' : 'text-slate-500 hover:text-slate-300 border border-transparent'}`}>
            <t.icon className="w-3 h-3" /> {t.label}
          </button>
        ))}
      </div>

      {/* ── QUEST LOG TAB ── */}
      {tab === 'quests' && (
        <div className="space-y-3">
          <div className="flex gap-1.5">
            <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => e.key === 'Enter' && addQuest()} placeholder="Enter a new quest..." className="bg-slate-950/80 border border-slate-700/50 rounded-lg px-3 py-2 text-sm flex-1 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/20 text-slate-100 placeholder-slate-600 transition" />
            <select value={priority} onChange={e => setPriority(e.target.value as typeof priority)} className="bg-slate-950/80 border border-slate-700/50 rounded-lg px-2 text-[11px] font-bold text-slate-400 focus:outline-none">
              <option value="low">⭐ Side</option>
              <option value="medium">⚔️ Main</option>
              <option value="high">💀 Boss</option>
            </select>
            <button onClick={addQuest} disabled={!text.trim()} className="bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-30 text-white p-2 rounded-lg transition shrink-0 shadow-lg shadow-indigo-500/10">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex gap-1">
              {(['all', 'active', 'done'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)} className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider transition ${filter === f ? 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30' : 'text-slate-600 hover:text-slate-400 border border-transparent'}`}>
                  {f}
                </button>
              ))}
            </div>
            <span className="text-[9px] text-slate-600 font-mono">{activeCount} active</span>
          </div>

          <div className="space-y-1.5 max-h-[320px] overflow-y-auto pr-1 scrollbar-thin">
            {filteredTodos.map(t => {
              const pri = PRI_DATA[t.priority];
              const Icon = pri.icon;
              return (
                <div key={t.id} className={`flex items-center gap-2.5 px-3 py-2 rounded-lg border transition-all group relative overflow-hidden ${t.done ? 'bg-slate-950/30 border-slate-800/40 opacity-50' : `bg-gradient-to-r ${pri.color} ${pri.border}`}`}>
                  <button onClick={(e) => handleQuestCompletion(t, e)} className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition shrink-0 ${t.done ? 'bg-emerald-600 border-emerald-500 shadow-sm shadow-emerald-500/30' : 'border-slate-600 hover:border-indigo-400 bg-slate-950/50'}`}>
                    {t.done && <Check className="w-3 h-3 text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-semibold truncate ${t.done ? 'line-through text-slate-600' : 'text-slate-100'}`}>{t.text}</p>
                    <div className={`text-[9px] uppercase tracking-wider font-black flex items-center gap-1 mt-0.5 ${pri.text}`}>
                      <Icon className="w-2.5 h-2.5" /> {pri.label} • +{pri.xp}xp +{pri.gold}g
                    </div>
                  </div>
                  <button onClick={() => removeQuest(t.id)} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-rose-500/20 text-slate-600 hover:text-rose-400 transition">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
            {filteredTodos.length === 0 && (
              <div className="text-center py-8 space-y-2">
                <p className="text-2xl">🏰</p>
                <p className="text-xs text-slate-600">The realm is at peace. No quests found.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── SHOP TAB ── */}
      {tab === 'shop' && (
        <div className="space-y-2">
          <p className="text-[10px] text-slate-500 text-center font-medium tracking-wide uppercase">Spend your hard-earned gold</p>
          {SHOP_ITEMS.map(item => {
            const canAfford = stats.gold >= item.cost;
            return (
              <div key={item.id} className={`flex items-center gap-3 p-3 border rounded-xl transition ${RARITY_COLORS[item.rarity]}`}>
                <span className="text-2xl">{item.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-slate-200">{item.name}</p>
                    <span className={`text-[8px] uppercase font-black tracking-widest ${RARITY_BADGE[item.rarity]}`}>{item.rarity}</span>
                  </div>
                  <p className="text-[10px] text-slate-500">{item.description}</p>
                </div>
                <button onClick={() => buyItem(item)} disabled={!canAfford} className={`px-3 py-1.5 rounded-lg font-black text-[10px] flex items-center gap-1 transition ${canAfford ? 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-md shadow-amber-500/20' : 'bg-slate-800 text-slate-600 cursor-not-allowed'}`}>
                  <Coins className="w-3 h-3" /> {item.cost}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ── ACHIEVEMENTS TAB ── */}
      {tab === 'achievements' && (
        <div className="space-y-1.5">
          {ACHIEVEMENTS.map(a => {
            const unlocked = stats.achievements.includes(a.id);
            return (
              <div key={a.id} className={`flex items-center gap-3 px-3 py-2 rounded-lg border transition ${unlocked ? 'border-amber-500/20 bg-amber-500/5' : 'border-slate-800/50 bg-slate-950/30 opacity-50'}`}>
                <span className={`text-xl ${unlocked ? '' : 'grayscale'}`}>{a.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className={`text-xs font-bold ${unlocked ? 'text-amber-300' : 'text-slate-500'}`}>{a.name}</p>
                  <p className="text-[10px] text-slate-600">{a.desc}</p>
                </div>
                {unlocked && <Check className="w-4 h-4 text-amber-400" />}
              </div>
            );
          })}
          <p className="text-[10px] text-slate-600 text-center pt-2">
            {stats.achievements.length}/{ACHIEVEMENTS.length} unlocked
          </p>
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-slate-800/50">
        <p className="text-[9px] text-slate-700 font-mono">quest.engine.v2</p>
        <button onClick={resetAll} className="text-[9px] text-slate-700 hover:text-rose-400 flex items-center gap-1 transition">
          <RotateCcw className="w-2.5 h-2.5" /> Reset
        </button>
      </div>
    </div>
  );
}

function Stat({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-slate-800/30 rounded-lg py-1.5 border border-slate-700/20">
      <p className={`text-lg font-black ${color}`}>{value}</p>
      <p className="text-[8px] uppercase tracking-widest text-slate-600 font-bold">{label}</p>
    </div>
  );
}
