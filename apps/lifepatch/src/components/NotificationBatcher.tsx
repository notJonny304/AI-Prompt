import { useState } from 'react';
import { Bell, BellOff, RotateCcw } from 'lucide-react';

const CATEGORIES = [
  { id: 'social', label: 'Social Media', color: 'bg-chart-1' },
  { id: 'email', label: 'Email', color: 'bg-chart-2' },
  { id: 'news', label: 'News', color: 'bg-chart-3' },
  { id: 'shopping', label: 'Shopping', color: 'bg-chart-4' },
  { id: 'work', label: 'Work Apps', color: 'bg-chart-5' },
];

const HOURS = Array.from({ length: 24 }, (_, i) => i);

type BatchTime = { category: string; hour: number };

const PRESETS: { label: string; slots: BatchTime[] }[] = [
  {
    label: '🎯 Focus (3x/day)',
    slots: CATEGORIES.flatMap((c) => [8, 12, 18].map((h) => ({ category: c.id, hour: h }))),
  },
  {
    label: '⏰ Balanced (6x/day)',
    slots: CATEGORIES.flatMap((c) => [7, 9, 12, 15, 18, 21].map((h) => ({ category: c.id, hour: h }))),
  },
  {
    label: '🔔 Frequent (hourly)',
    slots: CATEGORIES.flatMap((c) => HOURS.map((h) => ({ category: c.id, hour: h }))),
  },
];

export default function NotificationBatcher() {
  const [enabled, setEnabled] = useState<Record<string, boolean>>({ social: true, email: true, news: false, shopping: false, work: true });
  const [batches, setBatches] = useState<BatchTime[]>([
    { category: 'social', hour: 9 },
    { category: 'email', hour: 12 },
    { category: 'work', hour: 17 },
  ]);

  const toggleCategory = (id: string) => {
    setEnabled((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      if (!next[id]) setBatches((b) => b.filter((x) => x.category !== id));
      return next;
    });
  };

  const toggleBatch = (categoryId: string, hour: number) => {
    setBatches((prev) => {
      const exists = prev.find((b) => b.category === categoryId && b.hour === hour);
      if (exists) return prev.filter((b) => b !== exists);
      return [...prev, { category: categoryId, hour }];
    });
  };

  const applyPreset = (slots: BatchTime[]) => {
    const enabledIds = Object.entries(enabled).filter(([, v]) => v).map(([k]) => k);
    setBatches(slots.filter((s) => enabledIds.includes(s.category)));
  };

  const stored = CATEGORIES.filter((c) => enabled[c.id]).reduce((sum, c) => {
    const slots = batches.filter((b) => b.category === c.id).length;
    return sum + Math.max(0, 24 - slots) * 3;
  }, 0);

  const formatHour = (h: number) => {
    if (h === 0) return '12a';
    if (h < 12) return `${h}a`;
    if (h === 12) return '12p';
    return `${h - 12}p`;
  };

  const enabledCategories = CATEGORIES.filter((c) => enabled[c.id]);

  return (
    <div className="space-y-5">
      {/* Category toggles */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => toggleCategory(cat.id)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border transition ${
              enabled[cat.id]
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-border bg-muted text-muted-foreground'
            }`}
          >
            {enabled[cat.id] ? <Bell className="w-3 h-3" /> : <BellOff className="w-3 h-3" />}
            {cat.label}
          </button>
        ))}
      </div>

      {/* Presets */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Presets:</span>
        {PRESETS.map((p) => (
          <button
            key={p.label}
            onClick={() => applyPreset(p.slots)}
            className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/30 transition"
          >
            {p.label}
          </button>
        ))}
        <button
          onClick={() => setBatches([])}
          className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-destructive hover:border-destructive/30 transition flex items-center gap-1"
        >
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
      </div>

      {/* Timeline */}
      <div className="rounded-lg bg-muted/60 border border-border p-4 overflow-x-auto">
        {enabledCategories.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">Enable at least one category above to configure the timeline.</p>
        ) : (
          <div className="min-w-[600px]">
            <div className="flex items-center gap-2 mb-3 ml-[88px]">
              <p className="text-[10px] text-muted-foreground">Click cells to set delivery times (green = notifications delivered)</p>
            </div>
            {enabledCategories.map((cat) => (
              <div key={cat.id} className="flex items-center gap-2 mb-2 last:mb-0">
                <span className="w-20 text-xs text-muted-foreground truncate">{cat.label}</span>
                <div className="flex-1 flex gap-0.5">
                  {HOURS.map((h) => {
                    const active = batches.some((b) => b.category === cat.id && b.hour === h);
                    return (
                      <button
                        key={h}
                        onClick={() => toggleBatch(cat.id, h)}
                        title={`${cat.label} at ${formatHour(h)}${active ? ' (delivery slot)' : ' (batched)'}`}
                        className={`flex-1 h-6 rounded-sm transition-all ${
                          active ? 'bg-primary shadow-[0_0_6px_hsl(160_80%_55%/0.5)]' : 'bg-secondary hover:bg-secondary/80'
                        }`}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="flex mt-1 ml-[88px]">
              {HOURS.filter((h) => h % 6 === 0).map((h) => (
                <span key={h} className="text-[10px] text-muted-foreground" style={{ width: `${(6 / 24) * 100}%` }}>
                  {formatHour(h)}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Simulation box */}
      <div className="rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 p-5">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary font-mono">{stored}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">batched / day</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-accent font-mono">{batches.length}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">delivery slots</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground font-mono">{enabledCategories.length}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">active categories</p>
          </div>
        </div>
      </div>
    </div>
  );
}
