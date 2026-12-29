import { useState, useMemo } from 'react';
import { Copy, Check, Shuffle, Sparkles } from 'lucide-react';

const PALETTES: Record<string, number[][]> = {
  'Analogous': [[0,0],[30,0],[60,0],[15,0],[45,0]],
  'Complementary': [[0,0],[180,0],[0,10],[180,10],[0,-10]],
  'Triadic': [[0,0],[120,0],[240,0],[0,10],[120,10]],
  'Split-Complementary': [[0,0],[150,0],[210,0],[0,10],[180,0]],
  'Tetradic': [[0,0],[90,0],[180,0],[270,0],[45,0]],
  'Monochromatic': [[0,0],[0,10],[0,20],[0,-10],[0,-20]],
};

function hslStr(h: number, s: number, l: number) { return `hsl(${((h % 360) + 360) % 360}, ${Math.max(0, Math.min(100, s))}%, ${Math.max(0, Math.min(100, l))}%)`; }

export default function ColorPaletteGen() {
  const [baseHue, setBaseHue] = useState(160);
  const [baseSat, setBaseSat] = useState(70);
  const [baseLight, setBaseLight] = useState(50);
  const [harmony, setHarmony] = useState('Analogous');
  const [copied, setCopied] = useState('');

  const colors = useMemo(() => {
    const offsets = PALETTES[harmony] || PALETTES['Analogous'];
    return offsets.map(([hOff, lOff]) => {
      const h = (baseHue + hOff) % 360;
      const s = baseSat;
      const l = baseLight + lOff;
      return { h, s: Math.max(0, Math.min(100, s)), l: Math.max(5, Math.min(95, l)), str: hslStr(baseHue + hOff, s, baseLight + lOff) };
    });
  }, [baseHue, baseSat, baseLight, harmony]);

  const copy = (val: string) => { navigator.clipboard.writeText(val); setCopied(val); setTimeout(() => setCopied(''), 1500); };

  const randomize = () => { setBaseHue(Math.floor(Math.random() * 360)); setBaseSat(40 + Math.floor(Math.random() * 50)); setBaseLight(35 + Math.floor(Math.random() * 30)); };

  const toHex = (h: number, s: number, l: number) => {
    s /= 100; l /= 100;
    const a2 = s * Math.min(l, 1 - l);
    const f = (n: number) => { const k = (n + h / 30) % 12; return Math.round((l - a2 * Math.max(-1, Math.min(k - 3, 9 - k, 1))) * 255); };
    return `#${[f(0), f(8), f(4)].map(v => v.toString(16).padStart(2, '0')).join('')}`;
  };

  return (
    <div className="space-y-5">
      {/* Palette preview */}
      <div className="flex rounded-xl overflow-hidden h-32 neon-glow">
        {colors.map((c, i) => (
          <button key={i} onClick={() => copy(toHex(c.h, c.s, c.l))} className="flex-1 relative group transition-all hover:flex-[1.3]" style={{ background: c.str }}>
            <div className="absolute inset-0 flex items-end justify-center pb-2 opacity-0 group-hover:opacity-100 transition">
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-black/50 text-white">
                {copied === toHex(c.h, c.s, c.l) ? '✓ Copied' : toHex(c.h, c.s, c.l)}
              </span>
            </div>
          </button>
        ))}
      </div>

      {/* Harmony type */}
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(PALETTES).map(h => (
          <button key={h} onClick={() => setHarmony(h)} className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition ${h === harmony ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>{h}</button>
        ))}
      </div>

      {/* Controls */}
      <div className="space-y-3">
        <div>
          <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Hue</span><span className="font-mono">{baseHue}°</span></div>
          <input type="range" min={0} max={359} value={baseHue} onChange={e => setBaseHue(+e.target.value)} className="w-full accent-primary" />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Saturation</span><span className="font-mono">{baseSat}%</span></div>
          <input type="range" min={0} max={100} value={baseSat} onChange={e => setBaseSat(+e.target.value)} className="w-full accent-primary" />
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Lightness</span><span className="font-mono">{baseLight}%</span></div>
          <input type="range" min={10} max={90} value={baseLight} onChange={e => setBaseLight(+e.target.value)} className="w-full accent-primary" />
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={randomize} className="tool-btn flex items-center gap-2"><Shuffle className="w-3.5 h-3.5" /> Randomize</button>
        <button onClick={() => copy(colors.map(c => toHex(c.h, c.s, c.l)).join(', '))} className="tool-btn-secondary flex items-center gap-2">
          <Copy className="w-3.5 h-3.5" /> Export All
        </button>
      </div>

      {/* Color list */}
      <div className="grid grid-cols-5 gap-2">
        {colors.map((c, i) => (
          <div key={i} className="text-center space-y-1">
            <div className="w-full aspect-square rounded-lg border border-border" style={{ background: c.str }} />
            <code className="text-[10px] font-mono text-muted-foreground">{toHex(c.h, c.s, c.l)}</code>
          </div>
        ))}
      </div>
    </div>
  );
}
