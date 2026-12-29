import { useState, useEffect, useCallback } from 'react';
import { Settings2, RotateCcw, Check, Zap, ShieldCheck } from 'lucide-react';

type ThemeConfig = {
  accentHue: number;
  radius: number;
  fontSize: 'compact' | 'default' | 'comfortable';
  sidebarStyle: 'solid' | 'glass';
  background: 'default' | 'grid' | 'dots' | 'matrix' | 'circuit' | 'stars' | 'hexgrid' | 'noise';
  scifiMode: boolean;
};

export type PrivacyConfig = {
  blockIp: boolean;
  blockClipboard: boolean;
  blockDeviceInfo: boolean;
};

const DEFAULT_CONFIG: ThemeConfig = {
  accentHue: 160,
  radius: 0.75,
  fontSize: 'default',
  sidebarStyle: 'solid',
  background: 'default',
  scifiMode: false,
};

const DEFAULT_PRIVACY: PrivacyConfig = {
  blockIp: false,
  blockClipboard: false,
  blockDeviceInfo: false,
};

const ACCENT_PRESETS = [
  { name: 'Emerald', hue: 160, sat: 72, light: 40, darkLight: 50 },
  { name: 'Ocean', hue: 200, sat: 80, light: 44, darkLight: 52 },
  { name: 'Violet', hue: 270, sat: 60, light: 52, darkLight: 60 },
  { name: 'Rose', hue: 340, sat: 72, light: 50, darkLight: 56 },
  { name: 'Amber', hue: 38, sat: 90, light: 48, darkLight: 54 },
  { name: 'Cyan', hue: 180, sat: 70, light: 40, darkLight: 52 },
  { name: 'Crimson', hue: 0, sat: 72, light: 48, darkLight: 54 },
  { name: 'Slate', hue: 220, sat: 16, light: 40, darkLight: 55 },
];

const RADIUS_OPTIONS = [
  { label: 'Sharp', value: 0.25 },
  { label: 'Soft', value: 0.5 },
  { label: 'Round', value: 0.75 },
  { label: 'Pill', value: 1.25 },
];

const BG_OPTIONS: { label: string; value: ThemeConfig['background']; emoji: string }[] = [
  { label: 'Default', value: 'default', emoji: '🎯' },
  { label: 'Grid', value: 'grid', emoji: '📐' },
  { label: 'Dot Matrix', value: 'dots', emoji: '⚬' },
  { label: 'Matrix Rain', value: 'matrix', emoji: '🟢' },
  { label: 'Circuit', value: 'circuit', emoji: '🔌' },
  { label: 'Starfield', value: 'stars', emoji: '✨' },
  { label: 'Hex Grid', value: 'hexgrid', emoji: '⬡' },
  { label: 'Static Noise', value: 'noise', emoji: '📺' },
];

const FONT_SIZE_MAP = { compact: '14px', default: '15px', comfortable: '16px' };

function applyThemeConfig(config: ThemeConfig) {
  const root = document.documentElement;
  const isDark = root.classList.contains('dark');
  const preset = ACCENT_PRESETS.find(p => p.hue === config.accentHue) ?? ACCENT_PRESETS[0];

  const l = isDark ? preset.darkLight : preset.light;
  root.style.setProperty('--primary', `${preset.hue} ${preset.sat}% ${l}%`);
  root.style.setProperty('--ring', `${preset.hue} ${preset.sat}% ${l}%`);
  root.style.setProperty('--chart-1', `${preset.hue} ${preset.sat}% ${l}%`);
  root.style.setProperty('--sidebar-primary', `${preset.hue} ${preset.sat}% ${l}%`);
  root.style.setProperty('--sidebar-ring', `${preset.hue} ${preset.sat}% ${l}%`);
  root.style.setProperty('--radius', `${config.radius}rem`);
  root.style.fontSize = FONT_SIZE_MAP[config.fontSize];

  // Background classes
  root.dataset.lpBg = config.background;
  root.dataset.lpScifi = config.scifiMode ? '1' : '0';
}

function loadConfig(): ThemeConfig {
  try {
    const raw = localStorage.getItem('lp-theme-config');
    return raw ? { ...DEFAULT_CONFIG, ...JSON.parse(raw) } : DEFAULT_CONFIG;
  } catch { return DEFAULT_CONFIG; }
}

function loadPrivacy(): PrivacyConfig {
  try {
    const raw = localStorage.getItem('lp-privacy-config');
    return raw ? { ...DEFAULT_PRIVACY, ...JSON.parse(raw) } : DEFAULT_PRIVACY;
  } catch { return DEFAULT_PRIVACY; }
}

export function useThemeConfig() {
  const [config, setConfig] = useState<ThemeConfig>(loadConfig);
  const [privacy, setPrivacy] = useState<PrivacyConfig>(loadPrivacy);

  const update = useCallback((partial: Partial<ThemeConfig>) => {
    setConfig(prev => {
      const next = { ...prev, ...partial };
      localStorage.setItem('lp-theme-config', JSON.stringify(next));
      applyThemeConfig(next);
      return next;
    });
  }, []);

  const updatePrivacy = useCallback((partial: Partial<PrivacyConfig>) => {
    setPrivacy(prev => {
      const next = { ...prev, ...partial };
      localStorage.setItem('lp-privacy-config', JSON.stringify(next));
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    localStorage.removeItem('lp-theme-config');
    localStorage.removeItem('lp-privacy-config');
    setConfig(DEFAULT_CONFIG);
    setPrivacy(DEFAULT_PRIVACY);
    applyThemeConfig(DEFAULT_CONFIG);
  }, []);

  useEffect(() => {
    applyThemeConfig(config);
    const obs = new MutationObserver(() => applyThemeConfig(config));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => obs.disconnect();
  }, [config]);

  return { config, update, reset, sidebarStyle: config.sidebarStyle, privacy, updatePrivacy };
}

// ─── Privacy Toggle Row ───
function PrivacyToggle({ label, description, enabled, onChange }: {
  label: string; description: string; enabled: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <button onClick={() => onChange(!enabled)}
      className={`w-full flex items-center gap-3 p-2.5 rounded-lg border transition text-left ${enabled ? 'border-destructive/40 bg-destructive/5' : 'border-border hover:border-primary/30'}`}>
      <div className={`w-9 h-5 rounded-full p-0.5 transition-colors ${enabled ? 'bg-destructive' : 'bg-muted'}`}>
        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transition-transform ${enabled ? 'translate-x-4' : 'translate-x-0'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium">{label}</p>
        <p className="text-[10px] text-muted-foreground">{description}</p>
      </div>
    </button>
  );
}

export default function ThemeCustomizer({ config, update, reset, privacy, updatePrivacy }: {
  config: ThemeConfig;
  update: (partial: Partial<ThemeConfig>) => void;
  reset: () => void;
  privacy: PrivacyConfig;
  updatePrivacy: (partial: Partial<PrivacyConfig>) => void;
}) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'appearance' | 'privacy'>('appearance');

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center gap-2 w-full px-2.5 py-1.5 rounded-lg text-xs transition ${open ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-sidebar-accent'}`}
      >
        <Settings2 className="w-3.5 h-3.5" />
        <span>Customize</span>
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-2 w-80 rounded-xl bg-card border border-border shadow-xl p-4 space-y-4 z-50 animate-in fade-in slide-in-from-bottom-2 duration-200 max-h-[80vh] overflow-y-auto">
          {/* Tab Switcher */}
          <div className="flex items-center gap-1 bg-muted/50 rounded-lg p-0.5">
            <button onClick={() => setTab('appearance')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition ${tab === 'appearance' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              <Settings2 className="w-3 h-3" /> Appearance
            </button>
            <button onClick={() => setTab('privacy')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition ${tab === 'privacy' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
              <ShieldCheck className="w-3 h-3" /> Privacy
            </button>
          </div>

          {tab === 'appearance' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Appearance</h3>
                <button onClick={reset} className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition" title="Reset to defaults">
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              {/* Super Sci-Fi Mode */}
              <div className="space-y-2">
                <button
                  onClick={() => update({ scifiMode: !config.scifiMode })}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl border-2 transition ${config.scifiMode ? 'border-primary bg-gradient-to-r from-primary/15 to-primary/5 shadow-lg shadow-primary/10' : 'border-border hover:border-primary/30'}`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${config.scifiMode ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                    <Zap className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className={`text-xs font-bold ${config.scifiMode ? 'text-primary' : ''}`}>⚡ Super Sci-Fi Mode</p>
                    <p className="text-[10px] text-muted-foreground">Enhanced glow, animations & HUD effects</p>
                  </div>
                  {config.scifiMode && <Check className="w-4 h-4 text-primary ml-auto" />}
                </button>
              </div>

              {/* Accent Color */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Accent Color</p>
                <div className="grid grid-cols-4 gap-2">
                  {ACCENT_PRESETS.map(preset => {
                    const isActive = config.accentHue === preset.hue;
                    return (
                      <button key={preset.name} onClick={() => update({ accentHue: preset.hue })}
                        className={`group flex flex-col items-center gap-1.5 rounded-lg p-1.5 border transition ${isActive ? 'border-primary bg-primary/10' : 'border-transparent hover:border-border hover:bg-muted/50'}`}>
                        <div className="w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition-transform group-hover:scale-110"
                          style={{ background: `hsl(${preset.hue} ${preset.sat}% ${preset.light}%)` }}>
                          {isActive && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                        </div>
                        <span className="text-[10px] text-muted-foreground">{preset.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Background */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Background</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {BG_OPTIONS.map(opt => (
                    <button key={opt.value} onClick={() => update({ background: opt.value })}
                      className={`py-2 text-[10px] font-medium rounded-md border transition flex flex-col items-center gap-1 ${config.background === opt.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                      <span>{opt.emoji}</span>
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Corner Style */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Corner Style</p>
                <div className="grid grid-cols-4 gap-1.5">
                  {RADIUS_OPTIONS.map(opt => (
                    <button key={opt.label} onClick={() => update({ radius: opt.value })}
                      className={`py-1.5 text-[11px] font-medium rounded-md border transition ${config.radius === opt.value ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Density */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Text Density</p>
                <div className="grid grid-cols-3 gap-1.5">
                  {(['compact', 'default', 'comfortable'] as const).map(size => (
                    <button key={size} onClick={() => update({ fontSize: size })}
                      className={`py-1.5 text-[11px] font-medium rounded-md border transition capitalize ${config.fontSize === size ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sidebar Style */}
              <div className="space-y-2">
                <p className="text-[11px] font-medium text-muted-foreground uppercase tracking-wider">Sidebar Style</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['solid', 'glass'] as const).map(style => (
                    <button key={style} onClick={() => update({ sidebarStyle: style })}
                      className={`py-1.5 text-[11px] font-medium rounded-md border transition capitalize ${config.sidebarStyle === style ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
                      {style}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'privacy' && (
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-semibold">Privacy Controls</h3>
                <p className="text-[10px] text-muted-foreground mt-0.5">Block tools from accessing sensitive data. Blocked tools will show a notice instead.</p>
              </div>

              <div className="space-y-2">
                <PrivacyToggle
                  label="🌐 Block IP Address Access"
                  description="Prevents IP Info and similar tools from reading your IP"
                  enabled={privacy.blockIp}
                  onChange={v => updatePrivacy({ blockIp: v })}
                />
                <PrivacyToggle
                  label="📋 Block Clipboard Access"
                  description="Prevents Clipboard Cleaner from reading your clipboard"
                  enabled={privacy.blockClipboard}
                  onChange={v => updatePrivacy({ blockClipboard: v })}
                />
                <PrivacyToggle
                  label="🖥️ Block Device Info"
                  description="Prevents OS Detector, Screen Resolution, and Digital Footprint from reading device details"
                  enabled={privacy.blockDeviceInfo}
                  onChange={v => updatePrivacy({ blockDeviceInfo: v })}
                />
              </div>

              <div className="rounded-lg bg-muted/50 border border-border p-3">
                <p className="text-[10px] text-muted-foreground leading-relaxed">
                  <span className="font-semibold text-foreground">🔒 Your data stays local.</span> LifePatch runs entirely in your browser — no data is sent to any server. These controls let you decide which browser APIs tools can use.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
