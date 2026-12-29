import { useState } from 'react';
import { Moon, Sun, Globe, FileText, Image, Music, ShoppingCart, BedDouble, Sunrise } from 'lucide-react';

const MOCK_TABS = [
  { id: 1, title: 'Gmail — Inbox (12)', icon: FileText, ram: 312, lastActive: 2 },
  { id: 2, title: 'YouTube — Music Mix', icon: Music, ram: 487, lastActive: 45 },
  { id: 3, title: 'Amazon — Cart', icon: ShoppingCart, ram: 256, lastActive: 120 },
  { id: 4, title: 'Figma — Dashboard', icon: Image, ram: 623, lastActive: 5 },
  { id: 5, title: 'MDN Web Docs', icon: Globe, ram: 178, lastActive: 300 },
];

const PRESETS = [
  { label: '30s', value: 30 },
  { label: '1m', value: 60 },
  { label: '5m', value: 300 },
  { label: '10m', value: 600 },
];

export default function TabNaptime() {
  const [timeout, setTimeout_] = useState(30);

  const sleepingTabs = MOCK_TABS.filter((t) => t.lastActive > timeout);
  const activeTabs = MOCK_TABS.filter((t) => t.lastActive <= timeout);
  const ramSaved = sleepingTabs.reduce((s, t) => s + t.ram, 0);
  const totalRam = MOCK_TABS.reduce((s, t) => s + t.ram, 0);

  return (
    <div className="space-y-5">
      {/* Slider + presets */}
      <div className="space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Inactivity timeout</span>
          <span className="font-mono text-primary font-semibold">{timeout < 60 ? `${timeout}s` : `${Math.floor(timeout / 60)}m ${timeout % 60 > 0 ? `${timeout % 60}s` : ''}`}</span>
        </div>
        <input
          type="range"
          min={5}
          max={600}
          step={5}
          value={timeout}
          onChange={(e) => setTimeout_(Number(e.target.value))}
          className="w-full accent-primary h-1.5 rounded-full appearance-none bg-secondary cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-[0_0_8px_hsl(160_80%_55%/0.6)]"
        />
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Quick:</span>
          {PRESETS.map((p) => (
            <button
              key={p.value}
              onClick={() => setTimeout_(p.value)}
              className={`text-xs px-2.5 py-1 rounded-full border transition ${
                timeout === p.value
                  ? 'border-primary/40 bg-primary/10 text-primary'
                  : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
              }`}
            >
              {p.label}
            </button>
          ))}
          <div className="flex-1" />
          <button
            onClick={() => setTimeout_(0)}
            className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-primary hover:border-primary/30 transition flex items-center gap-1"
            title="Put all tabs to sleep"
          >
            <BedDouble className="w-3 h-3" /> Sleep All
          </button>
          <button
            onClick={() => setTimeout_(600)}
            className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-accent hover:border-accent/30 transition flex items-center gap-1"
            title="Wake all tabs"
          >
            <Sunrise className="w-3 h-3" /> Wake All
          </button>
        </div>
      </div>

      {/* Tab list */}
      <div className="space-y-2">
        {MOCK_TABS.map((tab) => {
          const asleep = tab.lastActive > timeout;
          const Icon = tab.icon;
          return (
            <div
              key={tab.id}
              className={`flex items-center gap-3 p-3 rounded-lg border transition-all duration-300 ${
                asleep
                  ? 'bg-muted/40 border-border opacity-50 grayscale'
                  : 'bg-secondary/50 border-primary/20'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${asleep ? 'text-muted-foreground' : 'text-accent'}`} />
              <div className="flex-1 min-w-0">
                <p className={`text-sm truncate ${asleep ? 'text-muted-foreground' : 'text-foreground'}`}>{tab.title}</p>
                <p className="text-xs text-muted-foreground">
                  {tab.lastActive < 60 ? `${tab.lastActive}s ago` : `${Math.floor(tab.lastActive / 60)}m ago`}
                  {' · '}{tab.ram} MB
                </p>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${
                asleep
                  ? 'bg-muted text-muted-foreground'
                  : 'bg-primary/15 text-primary'
              }`}>
                {asleep ? (
                  <span className="flex items-center gap-1"><Moon className="w-3 h-3" /> Asleep</span>
                ) : (
                  <span className="flex items-center gap-1"><Sun className="w-3 h-3" /> Active</span>
                )}
              </span>
            </div>
          );
        })}
      </div>

      {/* RAM counter */}
      <div className="rounded-lg bg-gradient-to-r from-primary/5 to-accent/5 border border-primary/20 p-5">
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary font-mono">{ramSaved} MB</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">RAM saved</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-accent font-mono">{sleepingTabs.length}/{MOCK_TABS.length}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">tabs sleeping</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground font-mono">{ramSaved > 0 ? Math.round((ramSaved / totalRam) * 100) : 0}%</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">memory freed</p>
          </div>
        </div>
      </div>
    </div>
  );
}
