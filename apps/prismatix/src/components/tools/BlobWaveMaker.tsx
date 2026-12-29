import { useMemo, useState } from 'react';
import { Shuffle, Download } from 'lucide-react';
import { Code, ColorInput, Seg, Slider, Panel, mulberry } from './shared';

const f = (n: number) => +n.toFixed(1);

function closedPath(p: [number, number][]) {
  const n = p.length; let d = `M${f(p[0][0])},${f(p[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += ` C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + 'Z';
}
function blob(seed: number, n: number, rand: number, size: number) {
  const R = mulberry(seed), pts: [number, number][] = [];
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, r = size * (1 - (rand / 100) * 0.5 + R() * (rand / 100) * 0.5); pts.push([200 + Math.cos(a) * r, 200 + Math.sin(a) * r]); }
  return closedPath(pts);
}
function wave(seed: number, n: number, amp: number, rand: number, y: number, W = 900, H = 400) {
  const R = mulberry(seed), pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) pts.push([(i / n) * W, y + (R() - 0.5) * amp * 2 * (0.4 + (rand / 100) * 0.6) + Math.sin(i * 1.3) * amp * (1 - rand / 100) * 0.6]);
  let d = `M0,${H} L${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2; d += ` C${f(mx)},${f(pts[i][1])} ${f(mx)},${f(pts[i + 1][1])} ${f(pts[i + 1][0])},${f(pts[i + 1][1])}`; }
  return d + ` L${W},${H}Z`;
}

export default function BlobWaveMaker() {
  const [mode, setMode] = useState<'Blob' | 'Wave'>('Blob');
  const [seed, setSeed] = useState(7);
  const [complexity, setComplexity] = useState(7);
  const [contrast, setContrast] = useState(60);
  const [rand, setRand] = useState(55);
  const [layers, setLayers] = useState(3);
  const [c1, setC1] = useState('#e07a5f');
  const [c2, setC2] = useState('#f2cc8f');
  const [gradient, setGradient] = useState(true);
  const [animate, setAnimate] = useState(true);

  const svg = useMemo(() => {
    const fill = gradient ? 'url(#g)' : c1;
    const defs = gradient ? `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs>` : '';
    if (mode === 'Blob') return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">${defs}<path fill="${fill}" d="${blob(seed, complexity, rand, 90 + contrast)}"/></svg>`;
    const paths = Array.from({ length: layers }, (_, i) => `<path fill="${fill}" fill-opacity="${f(0.35 + (0.65 * (i + 1)) / layers)}" d="${wave(seed + i * 31, complexity, 10 + contrast * 0.9, rand, 140 + i * (200 / layers))}"/>`).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 400" preserveAspectRatio="none">${defs}${paths}</svg>`;
  }, [mode, seed, complexity, contrast, rand, layers, c1, c2, gradient]);

  const download = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' })); a.download = `${mode.toLowerCase()}-${seed}.svg`; a.click(); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <Seg options={['Blob', 'Wave'] as const} value={mode} onChange={m => { setMode(m); setComplexity(m === 'Blob' ? 7 : 8); }} />
        <button onClick={() => setSeed(Math.floor(Math.random() * 99999))} className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:brightness-110 active:scale-95 transition"><Shuffle className="w-4 h-4" />Randomize</button>
        <button onClick={download} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-border text-sm hover:bg-muted transition"><Download className="w-4 h-4" />SVG</button>
      </div>
      <div className="rounded-3xl bg-muted/50 border border-border h-72 grid place-items-center overflow-hidden">
        <div key={svg} className={`${mode === 'Blob' ? 'w-64 h-64' : 'w-full h-full'} ${animate ? 'lp-float' : ''}`} style={{ animation: 'lpPop .5s cubic-bezier(.3,1.5,.5,1)' }} dangerouslySetInnerHTML={{ __html: svg.replace('<svg ', '<svg width="100%" height="100%" ') }} />
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <Panel title="Shape">
          <Slider label="Complexity" value={complexity} min={mode === 'Blob' ? 3 : 3} max={mode === 'Blob' ? 16 : 24} onChange={setComplexity} />
          <Slider label="Contrast" value={contrast} min={0} max={100} unit="%" onChange={setContrast} />
          <Slider label="Randomness" value={rand} min={0} max={100} unit="%" onChange={setRand} />
          {mode === 'Wave' && <Slider label="Layers" value={layers} min={1} max={5} onChange={setLayers} />}
        </Panel>
        <Panel title="Color">
          <div className="flex flex-wrap gap-2"><ColorInput label="From" value={c1} onChange={setC1} />{gradient && <ColorInput label="To" value={c2} onChange={setC2} />}</div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={gradient} onChange={e => setGradient(e.target.checked)} className="accent-[hsl(var(--primary))]" />Gradient fill</label>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={animate} onChange={e => setAnimate(e.target.checked)} className="accent-[hsl(var(--primary))]" />Float preview</label>
          <div className="text-xs text-muted-foreground font-mono">seed #{seed}</div>
        </Panel>
      </div>
      <Code code={svg.replace(/></g, '>\n<')} label="SVG" />
      <style>{`@keyframes lpPop{from{transform:scale(.85);opacity:.3}}.lp-float>svg{animation:lpFloat 5s ease-in-out infinite}@keyframes lpFloat{50%{transform:translateY(-8px) rotate(2deg)}}`}</style>
    </div>
  );
}
