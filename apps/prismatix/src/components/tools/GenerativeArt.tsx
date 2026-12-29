import { useEffect, useRef, useState } from 'react';
import { Download, Shuffle } from 'lucide-react';
import { Slider, ColorInput } from './shared';

const MODES = ['Spirograph', 'Flow field', 'Truchet', 'Halftone'] as const;

export default function GenerativeArt() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<typeof MODES[number]>('Spirograph');
  const [seed, setSeed] = useState(7); const [a, setA] = useState(5); const [b, setB] = useState(3); const [density, setDensity] = useState(60);
  const [c1, setC1] = useState('#8b7bff'); const [c2, setC2] = useState('#2ef2c4'); const [bg, setBg] = useState('#0b0b12');
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!, W = c.width, H = c.height; let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    x.fillStyle = bg; x.fillRect(0, 0, W, H); const grad = x.createLinearGradient(0, 0, W, H); grad.addColorStop(0, c1); grad.addColorStop(1, c2);
    x.strokeStyle = grad; x.fillStyle = grad; x.lineWidth = 1.2;
    if (mode === 'Spirograph') { const R = 260, r = R * b / (a + b + 1), d = r * (.4 + density / 100); x.globalAlpha = .8; x.beginPath(); for (let t = 0; t < Math.PI * 2 * 60; t += .01) { const px = W / 2 + (R - r) * Math.cos(t) + d * Math.cos((R - r) / r * t), py = H / 2 + (R - r) * Math.sin(t) - d * Math.sin((R - r) / r * t); t ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
    if (mode === 'Flow field') { x.globalAlpha = .35; for (let i = 0; i < density * 30; i++) { let px = rnd() * W, py = rnd() * H; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 60; k++) { const ang = (Math.sin(px * .004 * a + seed) + Math.cos(py * .004 * b)) * Math.PI; px += Math.cos(ang) * 2; py += Math.sin(ang) * 2; x.lineTo(px, py); } x.stroke(); } }
    if (mode === 'Truchet') { const sz = Math.max(12, 120 - density); x.lineWidth = sz / 6; x.lineCap = 'round'; for (let i = 0; i < W; i += sz) for (let j = 0; j < H; j += sz) { x.beginPath(); if (rnd() < .5) { x.arc(i, j, sz / 2, 0, Math.PI / 2); x.moveTo(i + sz, j + sz / 2); x.arc(i + sz, j + sz, sz / 2, -Math.PI / 2, Math.PI, true); } else { x.arc(i + sz, j, sz / 2, Math.PI / 2, Math.PI); x.moveTo(i + sz / 2, j + sz); x.arc(i, j + sz, sz / 2, -Math.PI / 2, 0); } x.stroke(); } }
    if (mode === 'Halftone') { const sz = Math.max(6, 40 - density / 3); for (let i = 0; i < W; i += sz) for (let j = 0; j < H; j += sz) { const v = (Math.sin(i * .01 * a + seed) + Math.cos(j * .01 * b) + 2) / 4; x.beginPath(); x.arc(i, j, v * sz * .6, 0, 7); x.fill(); } }
    x.globalAlpha = 1;
  }, [mode, seed, a, b, density, c1, c2, bg]);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
      <canvas ref={cv} width={900} height={640} className="w-full rounded-xl border border-border" />
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-1.5">{MODES.map(m => <button key={m} onClick={() => setMode(m)} className={`rounded-lg border py-1.5 text-xs ${mode === m ? 'border-primary text-primary' : 'border-border'}`}>{m}</button>)}</div>
        <Slider label="Shape A" value={a} min={1} max={12} onChange={setA} /><Slider label="Shape B" value={b} min={1} max={12} onChange={setB} /><Slider label="Density" value={density} min={5} max={100} onChange={setDensity} />
        <div className="grid gap-2"><ColorInput label="Color A" value={c1} onChange={setC1} /><ColorInput label="Color B" value={c2} onChange={setC2} /><ColorInput label="Background" value={bg} onChange={setBg} /></div>
        <div className="flex gap-2"><button onClick={() => setSeed(Math.floor(Math.random() * 1e6) + 1)} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border py-2 text-sm"><Shuffle size={14} /> Remix</button>
          <button onClick={() => { const l = document.createElement('a'); l.href = cv.current!.toDataURL(); l.download = 'generative.png'; l.click(); }} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary py-2 text-sm text-primary-foreground"><Download size={14} /> PNG</button></div>
      </div>
    </div>
  );
}
