import { useState, useRef, useEffect } from 'react';
import { Download, RotateCcw, Copy, Check, Plus, Trash2, Move } from 'lucide-react';

const NEON_COLORS = [
  { name: 'Hot Pink', color: '#ff1493', glow: '#ff69b4' },
  { name: 'Electric Blue', color: '#00bfff', glow: '#87ceeb' },
  { name: 'Lime', color: '#39ff14', glow: '#7cfc00' },
  { name: 'Purple', color: '#bf00ff', glow: '#da70d6' },
  { name: 'Orange', color: '#ff6600', glow: '#ffa500' },
  { name: 'Red', color: '#ff0033', glow: '#ff6666' },
  { name: 'Yellow', color: '#ffff00', glow: '#ffff99' },
  { name: 'Cyan', color: '#00ffff', glow: '#66ffff' },
  { name: 'White', color: '#ffffff', glow: '#cccccc' },
  { name: 'Gold', color: '#ffd700', glow: '#ffec8b' },
];

const FONTS = [
  { label: 'Orbitron', value: 'Orbitron, sans-serif' },
  { label: 'Pacifico', value: 'Pacifico, cursive' },
  { label: 'Monoton', value: 'Monoton, cursive' },
  { label: 'Bungee Shade', value: '"Bungee Shade", cursive' },
  { label: 'Press Start', value: '"Press Start 2P", monospace' },
  { label: 'Monospace', value: 'JetBrains Mono, monospace' },
  { label: 'Sans', value: 'Plus Jakarta Sans, sans-serif' },
];

const BACKGROUNDS = [
  { label: 'Dark', value: '#0a0a0f' },
  { label: 'Brick', value: '#2a1a14' },
  { label: 'Navy', value: '#0a0f2a' },
  { label: 'Dark Green', value: '#0a1f0a' },
  { label: 'Purple', value: '#1a0a2a' },
  { label: 'Black', value: '#000000' },
];

const FLICKER_MODES = [
  { label: 'None', value: 'none' },
  { label: 'Subtle', value: 'neon-flicker-subtle' },
  { label: 'Classic', value: 'neon-flicker' },
  { label: 'Broken', value: 'neon-flicker-broken' },
  { label: 'Pulse', value: 'neon-pulse' },
  { label: 'Fast', value: 'neon-flicker-fast' },
];

const PRESETS = [
  { name: '80s Retro', text: 'RETRO', font: 'Monoton, cursive', colorIdx: 0, bg: '#0a0a0f', flicker: 'neon-flicker', size: 72, glow: 3, spacing: 8 },
  { name: 'Bar Sign', text: 'OPEN', font: 'Pacifico, cursive', colorIdx: 2, bg: '#2a1a14', flicker: 'neon-pulse', size: 80, glow: 4, spacing: 4 },
  { name: 'Arcade', text: 'GAME OVER', font: '"Press Start 2P", monospace', colorIdx: 4, bg: '#000000', flicker: 'neon-flicker-fast', size: 36, glow: 2, spacing: 6 },
  { name: 'Vaporwave', text: 'AESTHETIC', font: 'Orbitron, sans-serif', colorIdx: 3, bg: '#0a0f2a', flicker: 'neon-flicker-subtle', size: 56, glow: 5, spacing: 12 },
  { name: 'Hotel', text: 'VACANCY', font: '"Bungee Shade", cursive', colorIdx: 5, bg: '#0a0a0f', flicker: 'neon-flicker-broken', size: 64, glow: 3, spacing: 4 },
];

export default function NeonSignMaker() {
  const [text, setText] = useState('HELLO');
  const [colorIdx, setColorIdx] = useState(0);
  const [fontSize, setFontSize] = useState(64);
  const [flicker, setFlicker] = useState('neon-flicker');
  const [font, setFont] = useState('Orbitron, sans-serif');
  const [bg, setBg] = useState('#0a0a0f');
  const [glowIntensity, setGlowIntensity] = useState(3);
  const [letterSpacing, setLetterSpacing] = useState(4);
  const [italic, setItalic] = useState(false);
  const [multiline, setMultiline] = useState(false);
  const [copied, setCopied] = useState(false);
  const signRef = useRef<HTMLDivElement>(null);
  const c = NEON_COLORS[colorIdx];

  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Orbitron:wght@700;900&family=Pacifico&family=Monoton&family=Bungee+Shade&family=Press+Start+2P&family=Plus+Jakarta+Sans:wght@700&family=JetBrains+Mono:wght@700&display=swap';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  const glowShadow = (intensity: number) => {
    const layers = [
      `0 0 ${7 * intensity}px ${c.color}`,
      `0 0 ${10 * intensity}px ${c.color}`,
      `0 0 ${21 * intensity}px ${c.color}`,
      `0 0 ${42 * intensity}px ${c.glow}`,
    ];
    if (intensity >= 3) layers.push(`0 0 ${82 * intensity}px ${c.glow}`);
    if (intensity >= 4) layers.push(`0 0 ${120 * intensity}px ${c.glow}`);
    return layers.join(', ');
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setText(p.text); setFont(p.font); setColorIdx(p.colorIdx); setBg(p.bg);
    setFlicker(p.flicker); setFontSize(p.size); setGlowIntensity(p.glow); setLetterSpacing(p.spacing);
  };

  const downloadPNG = async () => {
    const el = signRef.current;
    if (!el) return;
    try {
      const canvas = document.createElement('canvas');
      const w = 800, h = 400;
      canvas.width = w; canvas.height = h;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${italic ? 'italic ' : ''}900 ${Math.min(fontSize, 80)}px ${font.split(',')[0].replace(/"/g, '')}`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = c.color;
      ctx.shadowColor = c.glow;
      ctx.shadowBlur = 30 * glowIntensity;
      ctx.fillText(text, w / 2, h / 2);
      ctx.shadowBlur = 15 * glowIntensity;
      ctx.fillText(text, w / 2, h / 2);
      const a = document.createElement('a');
      a.download = 'neon-sign.png'; a.href = canvas.toDataURL(); a.click();
    } catch {
      // Ignore
    }
  };

  const copyCss = () => {
    const css = `color: ${c.color};\ntext-shadow: ${glowShadow(glowIntensity)};\nfont-family: ${font};\nfont-size: ${fontSize}px;\nletter-spacing: ${letterSpacing}px;\nfont-weight: 900;\nbackground: ${bg};`;
    navigator.clipboard.writeText(css);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-5">
      <style>{`
        @keyframes neon-flicker { 0%,19%,21%,23%,25%,54%,56%,100% { opacity:1; } 20%,24%,55% { opacity:0.6; } }
        @keyframes neon-flicker-subtle { 0%,90%,100% { opacity:1; } 92% { opacity:0.85; } }
        @keyframes neon-flicker-broken { 0%,3%,5%,7%,40%,42%,100% { opacity:1; } 2%,4%,6%,41% { opacity:0.1; } }
        @keyframes neon-pulse { 0%,100% { opacity:1; } 50% { opacity:0.7; } }
        @keyframes neon-flicker-fast { 0%,49%,51%,100% { opacity:1; } 50% { opacity:0.4; } }
      `}</style>

      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map(p => (
          <button key={p.name} onClick={() => applyPreset(p)}
            className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition">
            {p.name}
          </button>
        ))}
      </div>

      {/* Text input */}
      {multiline ? (
        <textarea value={text} onChange={e => setText(e.target.value)} rows={3} maxLength={100}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      ) : (
        <input value={text} onChange={e => setText(e.target.value)} placeholder="Your neon text…" maxLength={40}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      )}
      <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
        <input type="checkbox" checked={multiline} onChange={e => setMultiline(e.target.checked)} className="accent-primary" /> Multiline
      </label>

      {/* Color swatches */}
      <div className="flex flex-wrap gap-1.5">
        {NEON_COLORS.map((nc, i) => (
          <button key={nc.name} onClick={() => setColorIdx(i)} title={nc.name}
            className={`w-8 h-8 rounded-lg border-2 transition ${i === colorIdx ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`}
            style={{ background: nc.color, boxShadow: i === colorIdx ? `0 0 12px ${nc.glow}` : 'none' }} />
        ))}
        <input type="color" value={c.color} onChange={e => {
          const custom = NEON_COLORS.findIndex(x => x.name === 'Custom');
          if (custom >= 0) { NEON_COLORS[custom] = { name: 'Custom', color: e.target.value, glow: e.target.value }; setColorIdx(custom); }
        }} className="w-8 h-8 rounded-lg border border-border cursor-pointer" title="Custom color" />
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1"><span>Size</span><span className="font-mono">{fontSize}px</span></div>
          <input type="range" min={16} max={120} value={fontSize} onChange={e => setFontSize(+e.target.value)} className="w-full accent-primary h-1" />
        </div>
        <div>
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1"><span>Glow</span><span className="font-mono">{glowIntensity}</span></div>
          <input type="range" min={1} max={6} value={glowIntensity} onChange={e => setGlowIntensity(+e.target.value)} className="w-full accent-primary h-1" />
        </div>
        <div>
          <div className="flex justify-between text-[10px] text-muted-foreground mb-1"><span>Spacing</span><span className="font-mono">{letterSpacing}px</span></div>
          <input type="range" min={0} max={30} value={letterSpacing} onChange={e => setLetterSpacing(+e.target.value)} className="w-full accent-primary h-1" />
        </div>
      </div>

      {/* Font selector */}
      <div className="flex flex-wrap gap-1.5">
        {FONTS.map(f => (
          <button key={f.label} onClick={() => setFont(f.value)}
            className={`px-3 py-1.5 rounded-lg text-xs border transition ${f.value === font ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}
            style={{ fontFamily: f.value }}>{f.label}</button>
        ))}
      </div>

      {/* Background selector */}
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground">Background:</span>
        {BACKGROUNDS.map(b => (
          <button key={b.label} onClick={() => setBg(b.value)} title={b.label}
            className={`w-7 h-7 rounded-md border-2 transition ${bg === b.value ? 'border-primary scale-110' : 'border-border'}`}
            style={{ background: b.value }} />
        ))}
        <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="w-7 h-7 rounded-md border border-border cursor-pointer" />
      </div>

      {/* Flicker / style toggles */}
      <div className="flex flex-wrap gap-1.5 items-center">
        {FLICKER_MODES.map(f => (
          <button key={f.value} onClick={() => setFlicker(f.value)}
            className={`px-2.5 py-1 rounded-lg text-[11px] border transition ${f.value === flicker ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {f.label}
          </button>
        ))}
        <button onClick={() => setItalic(!italic)}
          className={`px-2.5 py-1 rounded-lg text-[11px] border transition ${italic ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
          <span style={{ fontStyle: 'italic' }}>Italic</span>
        </button>
      </div>

      {/* Preview */}
      <div ref={signRef} className="rounded-2xl border border-border flex items-center justify-center min-h-[240px] p-8 overflow-hidden relative"
        style={{ background: bg }}>
        {/* Brick texture overlay for brick bg */}
        {bg === '#2a1a14' && (
          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(0,0,0,0.3) 28px, rgba(0,0,0,0.3) 30px), repeating-linear-gradient(90deg, transparent, transparent 58px, rgba(0,0,0,0.3) 58px, rgba(0,0,0,0.3) 60px)',
          }} />
        )}
        <div style={{
          fontFamily: font, fontSize: `${fontSize}px`, fontWeight: 900, color: c.color,
          letterSpacing: `${letterSpacing}px`, fontStyle: italic ? 'italic' : 'normal',
          textShadow: glowShadow(glowIntensity),
          animation: flicker === 'none' ? 'none' : `${flicker} 3s infinite alternate`,
          textAlign: 'center', wordBreak: 'break-word', whiteSpace: multiline ? 'pre-wrap' : undefined,
          lineHeight: 1.3,
        }}>
          {text || 'TYPE SOMETHING'}
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap gap-2">
        <button onClick={downloadPNG} className="tool-btn flex items-center gap-1.5">
          <Download className="w-3.5 h-3.5" /> Save PNG
        </button>
        <button onClick={copyCss} className="tool-btn flex items-center gap-1.5">
          {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy CSS</>}
        </button>
        <button onClick={() => { setText('HELLO'); setColorIdx(0); setFontSize(64); setFlicker('neon-flicker'); setFont('Orbitron, sans-serif'); setBg('#0a0a0f'); setGlowIntensity(3); setLetterSpacing(4); setItalic(false); }}
          className="tool-btn flex items-center gap-1.5"><RotateCcw className="w-3.5 h-3.5" /> Reset</button>
      </div>
    </div>
  );
}
