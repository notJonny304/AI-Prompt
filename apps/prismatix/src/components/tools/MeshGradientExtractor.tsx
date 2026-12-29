import { useRef, useState } from 'react';
import { Upload, Plus, Shuffle } from 'lucide-react';
import { Code, ColorInput, Slider, Panel, Seg, hexToRgb, rgbToHex } from './shared';

type Pt = { x: number; y: number; color: string; r: number };
const DEFAULT: Pt[] = [
  { x: 15, y: 20, color: '#f4a261', r: 55 }, { x: 80, y: 15, color: '#e76f51', r: 50 },
  { x: 25, y: 85, color: '#e9c46a', r: 55 }, { x: 85, y: 80, color: '#8ab17d', r: 50 }, { x: 50, y: 50, color: '#fbe8d3', r: 40 },
];

function extract(img: HTMLImageElement, k = 6): string[] {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const ctx = c.getContext('2d')!; ctx.drawImage(img, 0, 0, 64, 64);
  const d = ctx.getImageData(0, 0, 64, 64).data;
  const buckets = new Map<string, { n: number; r: number; g: number; b: number }>();
  for (let i = 0; i < d.length; i += 4) {
    const key = `${d[i] >> 5}-${d[i + 1] >> 5}-${d[i + 2] >> 5}`;
    const e = buckets.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
    e.n++; e.r += d[i]; e.g += d[i + 1]; e.b += d[i + 2]; buckets.set(key, e);
  }
  const sorted = [...buckets.values()].sort((a, b) => b.n - a.n).map(e => [e.r / e.n, e.g / e.n, e.b / e.n]);
  const out: number[][] = [];
  for (const c of sorted) { if (out.every(o => Math.hypot(o[0] - c[0], o[1] - c[1], o[2] - c[2]) > 48)) out.push(c); if (out.length >= k) break; }
  return out.map(([r, g, b]) => rgbToHex(r, g, b));
}

export default function MeshGradientExtractor() {
  const [pts, setPts] = useState<Pt[]>(DEFAULT);
  const [base, setBase] = useState('#fdf0e1');
  const [blur, setBlur] = useState(0);
  const [img, setImg] = useState<string | null>(null);
  const [fmt, setFmt] = useState<'CSS' | 'SVG'>('CSS');
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<number | null>(null);

  const onFile = (f?: File) => {
    if (!f) return;
    const url = URL.createObjectURL(f); setImg(url);
    const im = new Image(); im.onload = () => {
      const cols = extract(im);
      setBase(cols[0]);
      setPts(cols.slice(1).map((color, i) => ({ color, x: [15, 85, 20, 80, 50][i % 5], y: [20, 20, 80, 80, 50][i % 5], r: 50 })));
    }; im.src = url;
  };
  const move = (e: React.PointerEvent) => {
    if (drag.current === null || !box.current) return;
    const r = box.current.getBoundingClientRect();
    const x = Math.round(Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100)));
    const y = Math.round(Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100)));
    setPts(p => p.map((q, i) => i === drag.current ? { ...q, x, y } : q));
  };
  const bgCss = pts.map(p => { const [r, g, b] = hexToRgb(p.color); return `radial-gradient(at ${p.x}% ${p.y}%, rgba(${r},${g},${b},1) 0px, transparent ${p.r}%)`; }).join(',\n    ');
  const css = `.mesh-gradient {\n  background-color: ${base};\n  background-image:\n    ${bgCss};${blur ? `\n  filter: blur(${blur}px);` : ''}\n}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500">\n  <defs>\n    <filter id="b"><feGaussianBlur stdDeviation="${60 + blur * 4}"/></filter>\n  </defs>\n  <rect width="800" height="500" fill="${base}"/>\n  <g filter="url(#b)">\n${pts.map(p => `    <circle cx="${p.x * 8}" cy="${p.y * 5}" r="${p.r * 4}" fill="${p.color}"/>`).join('\n')}\n  </g>\n</svg>`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <label className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium cursor-pointer hover:brightness-110 transition">
          <Upload className="w-4 h-4" />Upload image<input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} />
        </label>
        <button onClick={() => setPts(p => [...p, { x: 50, y: 50, color: rgbToHex(Math.random() * 255, Math.random() * 255, Math.random() * 255), r: 45 }])} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-border text-sm hover:bg-muted transition"><Plus className="w-4 h-4" />Point</button>
        <button onClick={() => setPts(p => p.map(q => ({ ...q, x: Math.round(Math.random() * 100), y: Math.round(Math.random() * 100) })))} className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-border text-sm hover:bg-muted transition"><Shuffle className="w-4 h-4" />Shuffle</button>
        {img && <img src={img} alt="source" className="h-9 w-9 rounded-lg object-cover border border-border" />}
      </div>
      <div ref={box} onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}
        className="relative h-72 rounded-3xl overflow-hidden touch-none select-none shadow-inner">
        <div className="absolute inset-0" style={{ backgroundColor: base, backgroundImage: bgCss, filter: blur ? `blur(${blur}px)` : undefined, transform: blur ? 'scale(1.1)' : undefined }} />
        {pts.map((p, i) => (
          <button key={i} onPointerDown={e => { drag.current = i; (e.target as HTMLElement).setPointerCapture?.(e.pointerId); }}
            className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-[3px] border-white shadow-lg cursor-grab active:cursor-grabbing hover:scale-125 transition-transform"
            style={{ left: `${p.x}%`, top: `${p.y}%`, background: p.color }} aria-label={`Point ${i + 1}`} />
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <Panel title="Points">
          <ColorInput label="Base" value={base} onChange={setBase} />
          <div className="space-y-2 max-h-52 overflow-auto pr-1">
            {pts.map((p, i) => (
              <div key={i} className="flex items-center gap-2">
                <input type="color" value={p.color} onChange={e => setPts(s => s.map((q, j) => j === i ? { ...q, color: e.target.value } : q))} className="w-8 h-8 rounded-lg cursor-pointer" />
                <div className="flex-1"><Slider label={`Spread ${i + 1}`} value={p.r} min={10} max={100} unit="%" onChange={v => setPts(s => s.map((q, j) => j === i ? { ...q, r: v } : q))} /></div>
                <button onClick={() => setPts(s => s.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive text-sm px-1">✕</button>
              </div>
            ))}
          </div>
          <Slider label="Soft blur" value={blur} min={0} max={40} unit="px" onChange={setBlur} />
        </Panel>
        <div className="space-y-2"><Seg options={['CSS', 'SVG'] as const} value={fmt} onChange={setFmt} /><Code code={fmt === 'CSS' ? css : svg} label={fmt} /></div>
      </div>
    </div>
  );
}
