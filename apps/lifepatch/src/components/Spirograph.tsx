import { useState, useRef, useEffect, useCallback } from 'react';
import { Download, RotateCcw, Play, Pause, Shuffle, Save, Layers } from 'lucide-react';

const BLEND_MODES = ['source-over', 'lighter', 'multiply', 'screen'] as const;

const PRESETS = [
  { name: 'Classic', R: 150, r: 55, d: 80, hue: 160, lineWidth: 1.5, layers: 1, rotSpeed: 0, bgColor: '#0a0a0f', blend: 'source-over', rainbow: false, opacity: 0.85 },
  { name: 'Flower', R: 180, r: 90, d: 60, hue: 320, lineWidth: 1, layers: 3, rotSpeed: 0, bgColor: '#0a0a0f', blend: 'lighter', rainbow: true, opacity: 0.6 },
  { name: 'Star Burst', R: 120, r: 30, d: 100, hue: 45, lineWidth: 0.8, layers: 5, rotSpeed: 0, bgColor: '#0a0a0f', blend: 'lighter', rainbow: false, opacity: 0.7 },
  { name: 'Infinity', R: 200, r: 100, d: 95, hue: 200, lineWidth: 2, layers: 2, rotSpeed: 0, bgColor: '#0a0a0f', blend: 'source-over', rainbow: false, opacity: 0.9 },
  { name: 'Chaos', R: 180, r: 73, d: 130, hue: 0, lineWidth: 0.5, layers: 4, rotSpeed: 0, bgColor: '#0a0a0f', blend: 'lighter', rainbow: true, opacity: 0.5 },
  { name: 'Minimal', R: 100, r: 35, d: 50, hue: 280, lineWidth: 2.5, layers: 1, rotSpeed: 0, bgColor: '#0a0a0f', blend: 'source-over', rainbow: false, opacity: 1 },
];

export default function Spirograph() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [R, setR] = useState(150);
  const [r, setRr] = useState(55);
  const [d, setD] = useState(80);
  const [hue, setHue] = useState(160);
  const [lineWidth, setLineWidth] = useState(1.5);
  const [layers, setLayers] = useState(1);
  const [bgColor, setBgColor] = useState('#0a0a0f');
  const [blend, setBlend] = useState<string>('source-over');
  const [rainbow, setRainbow] = useState(false);
  const [opacity, setOpacity] = useState(0.85);
  const [animating, setAnimating] = useState(false);
  const [progress, setProgress] = useState(1);
  const animRef = useRef<number>(0);
  const progressRef = useRef(1);

  const draw = useCallback((pct: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, W, H);

    for (let layer = 0; layer < layers; layer++) {
      const layerOffset = (layer / layers) * Math.PI * 2;
      const layerR = R - layer * 8;
      const layerr = r + layer * 3;
      const layerd = d + layer * 5;
      
      ctx.globalCompositeOperation = blend as GlobalCompositeOperation;
      ctx.lineWidth = lineWidth;
      ctx.globalAlpha = opacity;
      ctx.beginPath();

      const steps = Math.floor(10000 * pct);
      for (let i = 0; i <= steps; i++) {
        const t = (i / 10000) * Math.PI * 2 * 20 + layerOffset;
        const x = W / 2 + (layerR - layerr) * Math.cos(t) + layerd * Math.cos(((layerR - layerr) / layerr) * t);
        const y = H / 2 + (layerR - layerr) * Math.sin(t) - layerd * Math.sin(((layerR - layerr) / layerr) * t);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);

        if (i % 500 === 0 && i > 0) {
          const h = rainbow ? (hue + (i / 10000) * 360 + layer * 60) % 360 : (hue + (i / 10000) * 120 + layer * 40) % 360;
          ctx.strokeStyle = `hsl(${h}, 80%, 60%)`;
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(x, y);
        }
      }
      const finalH = rainbow ? (hue + pct * 360 + layer * 60) % 360 : (hue + layer * 40) % 360;
      ctx.strokeStyle = `hsl(${finalH}, 80%, 60%)`;
      ctx.stroke();
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
  }, [R, r, d, hue, lineWidth, layers, bgColor, blend, rainbow, opacity]);

  useEffect(() => {
    if (animating) return;
    draw(progress);
  }, [draw, progress, animating]);

  useEffect(() => {
    if (!animating) { cancelAnimationFrame(animRef.current); return; }
    progressRef.current = 0;
    const start = performance.now();
    const duration = 4000;
    const tick = (time: number) => {
      const elapsed = time - start;
      const pct = Math.min(1, elapsed / duration);
      progressRef.current = pct;
      setProgress(pct);
      draw(pct);
      if (pct < 1) animRef.current = requestAnimationFrame(tick);
      else setAnimating(false);
    };
    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [animating, draw]);

  const randomize = () => {
    setR(50 + Math.random() * 150 | 0);
    setRr(10 + Math.random() * 100 | 0);
    setD(10 + Math.random() * 120 | 0);
    setHue(Math.random() * 360 | 0);
    setLayers(1 + Math.floor(Math.random() * 4));
    setRainbow(Math.random() > 0.5);
    setOpacity(0.4 + Math.random() * 0.6);
  };

  const applyPreset = (p: typeof PRESETS[0]) => {
    setR(p.R); setRr(p.r); setD(p.d); setHue(p.hue); setLineWidth(p.lineWidth);
    setLayers(p.layers); setBgColor(p.bgColor); setBlend(p.blend); setRainbow(p.rainbow); setOpacity(p.opacity);
  };

  const downloadPNG = () => {
    const c = canvasRef.current;
    if (c) { const a = document.createElement('a'); a.download = 'spirograph.png'; a.href = c.toDataURL(); a.click(); }
  };

  const sliders = [
    { l: 'Outer R', v: R, s: setR, min: 30, max: 220 },
    { l: 'Inner r', v: r, s: setRr, min: 5, max: 150 },
    { l: 'Offset', v: d, s: setD, min: 5, max: 160 },
    { l: 'Hue', v: hue, s: setHue, min: 0, max: 360 },
    { l: 'Width', v: lineWidth, s: setLineWidth, min: 0.3, max: 5, step: 0.1 },
    { l: 'Opacity', v: opacity, s: setOpacity, min: 0.1, max: 1, step: 0.05 },
    { l: 'Layers', v: layers, s: setLayers, min: 1, max: 6 },
  ];

  return (
    <div className="space-y-4">
      {/* Presets */}
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map(p => (
          <button key={p.name} onClick={() => applyPreset(p)}
            className="px-2.5 py-1 rounded-lg text-[11px] border border-border text-muted-foreground hover:text-foreground hover:bg-muted/50 transition">
            {p.name}
          </button>
        ))}
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {sliders.map(p => (
          <div key={p.l} className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-14 shrink-0">{p.l}</span>
            <input type="range" min={p.min} max={p.max} step={(p as any).step || 1} value={p.v}
              onChange={e => p.s(+e.target.value)} className="flex-1 accent-primary h-1" />
            <span className="text-[11px] font-mono text-muted-foreground w-10 text-right">
              {typeof p.v === 'number' && p.v % 1 !== 0 ? p.v.toFixed(1) : p.v}
            </span>
          </div>
        ))}
      </div>

      {/* Options row */}
      <div className="flex flex-wrap gap-2 items-center">
        <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
          <input type="checkbox" checked={rainbow} onChange={e => setRainbow(e.target.checked)} className="accent-primary" /> Rainbow
        </label>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">Blend:</span>
          {BLEND_MODES.map(b => (
            <button key={b} onClick={() => setBlend(b)}
              className={`px-2 py-0.5 rounded text-[10px] border transition ${blend === b ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              {b === 'source-over' ? 'Normal' : b.charAt(0).toUpperCase() + b.slice(1)}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground">BG:</span>
          <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="w-6 h-6 rounded border border-border cursor-pointer" />
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-2">
        <button onClick={() => setAnimating(true)} disabled={animating}
          className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5 disabled:opacity-40">
          <Play className="w-3 h-3" /> Animate Draw
        </button>
        <button onClick={randomize}
          className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
          <Shuffle className="w-3 h-3" /> Random
        </button>
        <button onClick={downloadPNG}
          className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5">
          <Download className="w-3 h-3" /> Save PNG
        </button>
      </div>

      {/* Canvas */}
      <div className="rounded-xl overflow-hidden border border-border">
        <canvas ref={canvasRef} width={500} height={500} className="w-full" style={{ aspectRatio: '1' }} />
      </div>
    </div>
  );
}
