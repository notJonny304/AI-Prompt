import { useMemo, useState } from 'react';
import { Code, ColorInput, Seg, Slider, hexToRgb, rgbToHex } from './shared';

const toLin = (c: number) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
const toGam = (c: number) => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);

function hexToOklch(hex: string): [number, number, number] {
  const [r, g, b] = hexToRgb(hex).map(v => toLin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360];
}
function oklchToRgb(L: number, C: number, H: number): [number, number, number] {
  const a = C * Math.cos((H * Math.PI) / 180), b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map(toGam) as [number, number, number];
}
function fit(L: number, C: number, H: number) {
  let c = C;
  for (let i = 0; i < 40; i++) { const rgb = oklchToRgb(L, c, H); if (rgb.every(v => v >= -0.001 && v <= 1.001)) return { c, hex: rgbToHex(rgb[0] * 255, rgb[1] * 255, rgb[2] * 255) }; c *= 0.92; }
  const rgb = oklchToRgb(L, 0, H); return { c: 0, hex: rgbToHex(rgb[0] * 255, rgb[1] * 255, rgb[2] * 255) };
}
const STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];

export default function OklchScaleGen() {
  const [hex, setHex] = useState('#c2562f');
  const [name, setName] = useState('terracotta');
  const [lightest, setLightest] = useState(97);
  const [darkest, setDarkest] = useState(24);
  const [boost, setBoost] = useState(100);
  const [fmt, setFmt] = useState<'CSS vars' | 'OKLCH vars' | 'Tailwind'>('CSS vars');
  const [, C, H] = useMemo(() => hexToOklch(hex.length === 7 ? hex : '#000000'), [hex]);

  const ramp = useMemo(() => STEPS.map((step, i) => {
    const L = lightest / 100 - ((lightest - darkest) / 100) * (i / 9);
    const bell = 1 - Math.pow(Math.abs(i - 5) / 6, 2) * 0.7;
    const { c, hex: out } = fit(L, C * bell * (boost / 100), H);
    return { step, L, c, H, hex: out };
  }), [C, H, lightest, darkest, boost]);

  const code = fmt === 'Tailwind'
    ? `// tailwind.config.js\ntheme: {\n  extend: {\n    colors: {\n      ${name}: {\n${ramp.map(r => `        ${r.step}: '${r.hex}',`).join('\n')}\n      },\n    },\n  },\n},`
    : `:root {\n${ramp.map(r => `  --${name}-${r.step}: ${fmt === 'CSS vars' ? r.hex : `oklch(${(r.L * 100).toFixed(1)}% ${r.c.toFixed(3)} ${r.H.toFixed(1)})`};`).join('\n')}\n}`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <ColorInput label="Base" value={hex} onChange={setHex} />
        <label className="rounded-xl border border-border bg-card px-3 py-1.5"><div className="text-[10px] uppercase tracking-wide text-muted-foreground">Name</div><input value={name} onChange={e => setName(e.target.value.replace(/[^a-z0-9-]/gi, '').toLowerCase())} className="bg-transparent text-sm font-mono outline-none w-28" /></label>
        <span className="text-xs text-muted-foreground font-mono">oklch(· {C.toFixed(3)} {H.toFixed(0)}°)</span>
      </div>
      <div className="grid grid-cols-5 sm:grid-cols-10 rounded-3xl overflow-hidden shadow-sm">
        {ramp.map((r, i) => (
          <button key={r.step} onClick={() => navigator.clipboard.writeText(r.hex)} title="Copy hex"
            className="group h-28 p-2 flex flex-col justify-end text-left transition-transform hover:scale-y-110 hover:z-10 origin-bottom"
            style={{ background: r.hex, color: r.L > 0.62 ? '#2a1d15' : '#fff', animation: `fadeUp .5s ${i * 0.04}s both` }}>
            <span className="text-xs font-bold">{r.step}</span>
            <span className="text-[10px] font-mono opacity-80 group-hover:opacity-100">{r.hex}</span>
          </button>
        ))}
      </div>
      <div className="grid sm:grid-cols-3 gap-4">
        <Slider label="Lightest L" value={lightest} min={85} max={99} unit="%" onChange={setLightest} />
        <Slider label="Darkest L" value={darkest} min={10} max={45} unit="%" onChange={setDarkest} />
        <Slider label="Chroma" value={boost} min={20} max={160} unit="%" onChange={setBoost} />
      </div>
      <div className="grid sm:grid-cols-3 gap-2">
        {[['Primary', 500, 50], ['Soft', 100, 800], ['Deep', 800, 100]].map(([label, b, t]) => {
          const bgc = ramp.find(r => r.step === b)!.hex, fc = ramp.find(r => r.step === t)!.hex;
          return <div key={label as string} className="rounded-2xl p-4" style={{ background: bgc, color: fc }}><div className="text-xs opacity-80">{label} · {b}/{t}</div><div className="font-semibold mt-1">The quick fox naps by the fire.</div></div>;
        })}
      </div>
      <Seg options={['CSS vars', 'OKLCH vars', 'Tailwind'] as const} value={fmt} onChange={setFmt} />
      <Code code={code} label={fmt} />
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}}`}</style>
    </div>
  );
}
