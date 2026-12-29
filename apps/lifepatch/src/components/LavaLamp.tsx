import { useState, useRef, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';

const PALETTES = [
  ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec', '#3a86ff'],
  ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51'],
  ['#f72585', '#7209b7', '#3a0ca3', '#4361ee', '#4cc9f0'],
  ['#606c38', '#283618', '#fefae0', '#dda15e', '#bc6c25'],
  ['#cdb4db', '#ffc8dd', '#ffafcc', '#bde0fe', '#a2d2ff'],
  ['#ff0000', '#ff4400', '#ff8800', '#ffcc00', '#ffff00'],
  ['#00ff87', '#60efff', '#ff00c8', '#6e00ff', '#00ff87'],
];

type Blob = { x: number; y: number; r: number; vx: number; vy: number; color: string; baseR: number; phase: number };

export default function LavaLamp() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blobsRef = useRef<Blob[]>([]);
  const animRef = useRef<number>(0);
  const mouseRef = useRef({ x: -1, y: -1, down: false });
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [blobColors, setBlobColors] = useState<string[]>([]);
  const [useCustomColors, setUseCustomColors] = useState(false);
  const [blobCount, setBlobCount] = useState(8);
  const [gravity, setGravity] = useState(0);
  const [wobble, setWobble] = useState(1);
  const [mouseSens, setMouseSens] = useState(1);
  const [glowIntensity, setGlowIntensity] = useState(1);
  const [mergeStrength, setMergeStrength] = useState(1);
  const [pulsate, setPulsate] = useState(false);

  const initBlobs = (palette: string[], count?: number) => {
    const n = count ?? blobCount;
    const blobs: Blob[] = [];
    const cols = useCustomColors && blobColors.length > 0 ? blobColors : palette;
    for (let i = 0; i < n; i++) {
      const r = 40 + Math.random() * 60;
      blobs.push({
        x: Math.random() * 400, y: Math.random() * 500, r, baseR: r,
        vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.6,
        color: cols[i % cols.length], phase: Math.random() * Math.PI * 2,
      });
    }
    blobsRef.current = blobs;
  };

  useEffect(() => {
    const pal = PALETTES[paletteIdx];
    if (!useCustomColors) setBlobColors([...pal]);
    initBlobs(pal);
  }, [paletteIdx]);

  useEffect(() => {
    if (!useCustomColors || blobColors.length === 0) return;
    blobsRef.current.forEach((b, i) => { b.color = blobColors[i % blobColors.length]; });
  }, [blobColors, useCustomColors]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;
    let t = 0;

    const onMove = (e: MouseEvent) => { const r = canvas.getBoundingClientRect(); mouseRef.current.x = ((e.clientX - r.left) / r.width) * W; mouseRef.current.y = ((e.clientY - r.top) / r.height) * H; };
    const onDown = () => { mouseRef.current.down = true; };
    const onUp = () => { mouseRef.current.down = false; };
    const onLeave = () => { mouseRef.current.x = -1; mouseRef.current.y = -1; mouseRef.current.down = false; };
    canvas.addEventListener('mousemove', onMove); canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mouseup', onUp); canvas.addEventListener('mouseleave', onLeave);

    const draw = () => {
      t += 0.016;
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, W, H);
      const blobs = blobsRef.current;
      const mx = mouseRef.current.x, my = mouseRef.current.y;

      for (const b of blobs) {
        b.x += b.vx * speed; b.y += b.vy * speed;
        b.vy += gravity * 0.01;
        if (b.x < b.r) { b.x = b.r; b.vx *= -1; }
        if (b.x > W - b.r) { b.x = W - b.r; b.vx *= -1; }
        if (b.y < b.r) { b.y = b.r; b.vy *= -1; }
        if (b.y > H - b.r) { b.y = H - b.r; b.vy *= -1; }
        b.vx += (Math.random() - 0.5) * 0.03 * wobble;
        b.vy += (Math.random() - 0.5) * 0.03 * wobble;
        b.vx *= 0.999; b.vy *= 0.999;

        if (pulsate) b.r = b.baseR + Math.sin(t * 2 + b.phase) * b.baseR * 0.2;

        if (mx >= 0 && mouseSens > 0) {
          const dx = b.x - mx, dy = b.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 150) {
            const force = (150 - dist) / 150 * 0.15 * mouseSens;
            if (mouseRef.current.down) { b.vx -= (dx / dist) * force; b.vy -= (dy / dist) * force; }
            else { b.vx += (dx / dist) * force; b.vy += (dy / dist) * force; }
          }
        }
      }

      ctx.globalCompositeOperation = 'lighter';
      for (const b of blobs) {
        const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r * glowIntensity);
        g.addColorStop(0, b.color + 'cc');
        g.addColorStop(0.4, b.color + '88');
        g.addColorStop(0.7, b.color + '33');
        g.addColorStop(1, b.color + '00');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * glowIntensity, 0, Math.PI * 2);
        ctx.fill();
      }

      if (mergeStrength > 0.5) {
        for (let i = 0; i < blobs.length; i++) {
          for (let j = i + 1; j < blobs.length; j++) {
            const a = blobs[i], b2 = blobs[j];
            const dx = a.x - b2.x, dy = a.y - b2.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < (a.r + b2.r) * mergeStrength) {
              ctx.globalAlpha = 0.15 * (1 - dist / ((a.r + b2.r) * mergeStrength));
              const mg = ctx.createLinearGradient(a.x, a.y, b2.x, b2.y);
              mg.addColorStop(0, a.color + '66'); mg.addColorStop(1, b2.color + '66');
              ctx.fillStyle = mg;
              ctx.beginPath();
              ctx.arc((a.x + b2.x) / 2, (a.y + b2.y) / 2, Math.max(a.r, b2.r) * 0.8, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
        }
      }

      ctx.globalCompositeOperation = 'source-over';
      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', onMove); canvas.removeEventListener('mousedown', onDown);
      canvas.removeEventListener('mouseup', onUp); canvas.removeEventListener('mouseleave', onLeave);
    };
  }, [speed, gravity, wobble, mouseSens, glowIntensity, mergeStrength, pulsate]);

  const setColor = (i: number, c: string) => {
    const next = [...blobColors]; while (next.length <= i) next.push('#ffffff'); next[i] = c;
    setBlobColors(next); if (!useCustomColors) setUseCustomColors(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex gap-1.5">
          {PALETTES.map((p, i) => (
            <button key={i} onClick={() => { setPaletteIdx(i); setUseCustomColors(false); }}
              className={`w-7 h-7 rounded-lg border-2 transition overflow-hidden flex ${i === paletteIdx ? 'border-primary' : 'border-border hover:border-primary/40'}`}>
              {p.slice(0, 3).map((c, j) => <div key={j} className="flex-1 h-full" style={{ background: c }} />)}
            </button>
          ))}
        </div>
        <button onClick={() => setPulsate(!pulsate)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${pulsate ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
          {pulsate ? '💓 Pulsate ON' : '💓 Pulsate'}
        </button>
        <button onClick={() => initBlobs(useCustomColors ? blobColors : PALETTES[paletteIdx])} className="p-2 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition" title="Randomize">
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Physics Controls */}
      <div className="rounded-lg border border-border p-3 space-y-2">
        <span className="text-xs font-medium text-foreground">Physics Controls</span>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {[
            { l: 'Speed', v: speed, s: setSpeed, min: 0.2, max: 3, step: 0.1 },
            { l: 'Gravity', v: gravity, s: setGravity, min: -2, max: 2, step: 0.1 },
            { l: 'Wobble', v: wobble, s: setWobble, min: 0, max: 3, step: 0.1 },
            { l: 'Mouse Sens.', v: mouseSens, s: setMouseSens, min: 0, max: 3, step: 0.1 },
            { l: 'Glow Size', v: glowIntensity, s: setGlowIntensity, min: 0.5, max: 2.5, step: 0.1 },
            { l: 'Merge', v: mergeStrength, s: setMergeStrength, min: 0, max: 2, step: 0.1 },
          ].map(p => (
            <div key={p.l} className="flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground w-20 shrink-0">{p.l}</span>
              <input type="range" min={p.min} max={p.max} step={p.step} value={p.v} onChange={e => p.s(+e.target.value)} className="flex-1 accent-primary h-1" />
              <span className="text-[11px] font-mono text-muted-foreground w-8 text-right">{p.v.toFixed(1)}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20 shrink-0">Blobs</span>
            <input type="range" min={3} max={16} value={blobCount} onChange={e => { const n = +e.target.value; setBlobCount(n); initBlobs(useCustomColors ? blobColors : PALETTES[paletteIdx], n); }} className="flex-1 accent-primary h-1" />
            <span className="text-[11px] font-mono text-muted-foreground w-8 text-right">{blobCount}</span>
          </div>
        </div>
      </div>

      {/* Blob Colors */}
      <div className="rounded-lg border border-border p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">Blob Colors</span>
          <div className="flex gap-1.5">
            <button onClick={() => { setBlobColors([...PALETTES[paletteIdx]]); setUseCustomColors(false); initBlobs(PALETTES[paletteIdx]); }}
              className="text-[10px] px-2 py-0.5 rounded-full border border-border text-muted-foreground hover:text-foreground transition">Reset</button>
            <button onClick={() => { if (!useCustomColors && blobColors.length === 0) setBlobColors([...PALETTES[paletteIdx]]); setUseCustomColors(!useCustomColors); }}
              className={`text-[10px] px-2 py-0.5 rounded-full font-medium border transition ${useCustomColors ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
              {useCustomColors ? 'Custom' : 'Auto'}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {(blobColors.length > 0 ? blobColors : PALETTES[paletteIdx]).slice(0, blobCount).map((c, i) => (
            <label key={i} className="relative group cursor-pointer">
              <div className="w-8 h-8 rounded-lg border border-border shadow-sm" style={{ background: c }} />
              <span className="absolute -top-1 -right-1 text-[8px] bg-card border border-border rounded-full w-3.5 h-3.5 flex items-center justify-center text-muted-foreground">{i + 1}</span>
              <input type="color" value={c} onChange={e => setColor(i, e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
            </label>
          ))}
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">Hover to repel blobs · Click & hold to attract</p>
      <div className="rounded-xl overflow-hidden border border-border">
        <canvas ref={canvasRef} width={400} height={500} className="w-full cursor-crosshair" style={{ aspectRatio: '4/5' }} />
      </div>
    </div>
  );
}
