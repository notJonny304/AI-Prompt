import { useState, useRef, useEffect } from 'react';

const PALETTES: Record<string, string[]> = {
  'Neon': ['#ff006e', '#8338ec', '#3a86ff', '#00f5d4'],
  'Sunset': ['#ff6b35', '#f7c59f', '#efefd0', '#004e89'],
  'Forest': ['#2d6a4f', '#40916c', '#52b788', '#95d5b2'],
  'Ocean': ['#023e8a', '#0077b6', '#0096c7', '#48cae4'],
  'Candy': ['#ff0a54', '#ff477e', '#ff7096', '#ff85a1'],
  'Lava': ['#ff0000', '#ff4400', '#ff8800', '#ffcc00'],
  'Ice': ['#e0f7fa', '#80deea', '#26c6da', '#00838f'],
  'Aurora': ['#00ff87', '#60efff', '#ff00c8', '#6e00ff'],
};

export default function GradientWaves() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const [palette, setPalette] = useState('Neon');
  const [waveCount, setWaveCount] = useState(4);
  const [speed, setSpeed] = useState(1);
  const [waveColors, setWaveColors] = useState<string[]>([...PALETTES['Neon']]);
  const [useCustomColors, setUseCustomColors] = useState(false);
  const [mouseSensitivity, setMouseSensitivity] = useState(1);
  const [satisfying, setSatisfying] = useState(false);
  const [amplitude, setAmplitude] = useState(1);
  const [frequency, setFrequency] = useState(1);
  const [smoothness, setSmoothness] = useState(0.35);
  const [glow, setGlow] = useState(false);
  const timeRef = useRef(0);
  const mouseRef = useRef({ x: -1, y: -1, down: false, lastX: -1, lastY: -1 });

  useEffect(() => {
    if (!useCustomColors) setWaveColors([...PALETTES[palette]]);
  }, [palette, useCustomColors]);

  useEffect(() => {
    if (waveColors.length < waveCount) {
      const base = useCustomColors ? waveColors : PALETTES[palette];
      const extended = [...waveColors];
      while (extended.length < waveCount) extended.push(base[extended.length % base.length]);
      setWaveColors(extended);
    }
  }, [waveCount]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const W = canvas.width, H = canvas.height;

    const onMove = (e: MouseEvent) => {
      const r = canvas.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width) * W;
      const ny = ((e.clientY - r.top) / r.height) * H;
      mouseRef.current.lastX = mouseRef.current.x;
      mouseRef.current.lastY = mouseRef.current.y;
      mouseRef.current.x = nx;
      mouseRef.current.y = ny;
    };
    const onDown = () => { mouseRef.current.down = true; };
    const onUp = () => { mouseRef.current.down = false; };
    const onLeave = () => { mouseRef.current.x = -1; mouseRef.current.y = -1; mouseRef.current.down = false; };
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('mousedown', onDown);
    canvas.addEventListener('mouseup', onUp);
    canvas.addEventListener('mouseleave', onLeave);

    const draw = () => {
      const spd = satisfying ? speed * 0.5 : speed;
      timeRef.current += 0.015 * spd;
      const t = timeRef.current;
      const colors = useCustomColors && waveColors.length > 0 ? waveColors : PALETTES[palette];

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#0a0a0f');
      bg.addColorStop(1, '#111118');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const mActive = mx >= 0;
      const mDown = mouseRef.current.down;
      const sens = mouseSensitivity;

      for (let w = 0; w < waveCount; w++) {
        const yBase = H * 0.3 + w * (H * 0.5 / waveCount);
        const freq = (0.005 + w * 0.002) * frequency;
        const amp = (30 + w * 10) * amplitude;
        const phase = t + w * 1.2;
        const color = colors[w % colors.length];

        ctx.beginPath();
        ctx.moveTo(0, H);
        for (let x = 0; x <= W; x += 2) {
          let y = yBase;
          if (satisfying) {
            // Super smooth sinusoidal motion with gentle harmonics
            y += Math.sin(x * freq + phase) * amp * 0.8;
            y += Math.sin(x * freq * 1.5 + phase * 0.6) * amp * 0.3;
            y += Math.sin(x * freq * 0.3 + phase * 2.0) * amp * 0.2;
            // Satisfying mouse interaction: waves follow cursor smoothly
            if (mActive) {
              const dx = x - mx;
              const dy = yBase - my;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 250) {
                const influence = Math.pow((250 - dist) / 250, 2) * 60 * sens;
                const followY = (my - yBase) * 0.3;
                y += mDown ? followY * (250 - dist) / 250 : influence * Math.sin(dist * 0.02 + t * 2);
              }
            }
          } else {
            y += Math.sin(x * freq + phase) * amp;
            y += Math.sin(x * freq * 2.3 + phase * 0.7) * amp * 0.4;
            y += Math.sin(x * freq * 0.5 + phase * 1.5) * amp * 0.3;
            if (mActive) {
              const dx = x - mx;
              const dy = yBase - my;
              const dist = Math.sqrt(dx * dx + dy * dy);
              if (dist < 150) {
                const influence = (150 - dist) / 150 * 40 * sens;
                y += mDown ? -influence : influence;
              }
            }
          }
          ctx.lineTo(x, y);
        }
        ctx.lineTo(W, H);
        ctx.closePath();

        ctx.globalAlpha = satisfying ? smoothness + 0.1 : smoothness;
        ctx.fillStyle = color;
        ctx.fill();

        if (glow) {
          ctx.globalAlpha = 0.15;
          ctx.strokeStyle = color;
          ctx.lineWidth = 2;
          ctx.shadowColor = color;
          ctx.shadowBlur = 20;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }
        ctx.globalAlpha = 1;
      }

      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(animRef.current);
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mousedown', onDown);
      canvas.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('mouseleave', onLeave);
    };
  }, [palette, waveCount, speed, useCustomColors, waveColors, mouseSensitivity, satisfying, amplitude, frequency, smoothness, glow]);

  const setColor = (i: number, c: string) => {
    const next = [...waveColors]; while (next.length <= i) next.push('#ffffff'); next[i] = c;
    setWaveColors(next); if (!useCustomColors) setUseCustomColors(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-3 items-center">
        <div className="flex gap-1.5">
          {Object.entries(PALETTES).map(([name, cols]) => (
            <button key={name} onClick={() => { setPalette(name); setUseCustomColors(false); }}
              className={`h-7 rounded-lg border-2 transition overflow-hidden flex px-0.5 ${name === palette ? 'border-primary' : 'border-border hover:border-primary/40'}`}
              title={name}>
              {cols.map((c, j) => <div key={j} className="w-3 h-full rounded-sm mx-px" style={{ background: c }} />)}
            </button>
          ))}
        </div>
      </div>

      {/* Satisfying Mode Toggle */}
      <div className="flex items-center gap-3 flex-wrap">
        <button onClick={() => setSatisfying(!satisfying)}
          className={`px-4 py-2 rounded-lg text-xs font-bold border-2 transition ${satisfying ? 'border-primary bg-primary/15 text-primary shadow-lg shadow-primary/10' : 'border-border text-muted-foreground hover:border-primary/30'}`}>
          {satisfying ? '✨ Satisfying Mode ON' : '✨ Satisfying Mode'}
        </button>
        <button onClick={() => setGlow(!glow)}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${glow ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
          {glow ? '💡 Glow ON' : '💡 Glow'}
        </button>
      </div>

      {/* Physics Controls */}
      <div className="rounded-lg border border-border p-3 space-y-2">
        <span className="text-xs font-medium text-foreground">Wave Physics</span>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          {[
            { l: 'Waves', v: waveCount, s: setWaveCount, min: 2, max: 10, step: 1 },
            { l: 'Speed', v: speed, s: setSpeed, min: 0.2, max: 3, step: 0.1 },
            { l: 'Amplitude', v: amplitude, s: setAmplitude, min: 0.2, max: 3, step: 0.1 },
            { l: 'Frequency', v: frequency, s: setFrequency, min: 0.2, max: 3, step: 0.1 },
            { l: 'Opacity', v: smoothness, s: setSmoothness, min: 0.1, max: 0.8, step: 0.05 },
            { l: 'Mouse Sens.', v: mouseSensitivity, s: setMouseSensitivity, min: 0, max: 3, step: 0.1 },
          ].map(p => (
            <div key={p.l} className="flex items-center gap-2">
              <span className="text-[11px] text-muted-foreground w-20 shrink-0">{p.l}</span>
              <input type="range" min={p.min} max={p.max} step={p.step} value={p.v} onChange={e => p.s(+e.target.value)} className="flex-1 accent-primary h-1" />
              <span className="text-[11px] font-mono text-muted-foreground w-8 text-right">{typeof p.v === 'number' && p.step < 1 ? p.v.toFixed(1) : p.v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Per-wave color pickers */}
      <div className="rounded-lg border border-border p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">Wave Colors</span>
          <div className="flex gap-1.5">
            <button onClick={() => { setWaveColors([...PALETTES[palette]]); setUseCustomColors(false); }}
              className="text-[10px] px-2 py-0.5 rounded-full border border-border text-muted-foreground hover:text-foreground transition">Reset</button>
            <button onClick={() => { if (!useCustomColors && waveColors.length === 0) setWaveColors([...PALETTES[palette]]); setUseCustomColors(!useCustomColors); }}
              className={`text-[10px] px-2 py-0.5 rounded-full font-medium border transition ${useCustomColors ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
              {useCustomColors ? 'Custom' : 'Auto'}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {Array.from({ length: waveCount }).map((_, i) => {
            const c = waveColors[i] || PALETTES[palette][i % PALETTES[palette].length];
            return (
              <label key={i} className="relative group cursor-pointer">
                <div className="w-8 h-8 rounded-lg border border-border shadow-sm" style={{ background: c }} />
                <span className="absolute -top-1 -right-1 text-[8px] bg-card border border-border rounded-full w-3.5 h-3.5 flex items-center justify-center text-muted-foreground">{i + 1}</span>
                <input type="color" value={c} onChange={e => setColor(i, e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
              </label>
            );
          })}
        </div>
      </div>

      <p className="text-[10px] text-muted-foreground">
        {satisfying ? '✨ Satisfying mode: hover for ripple effects · Click & hold to pull waves toward cursor' : 'Hover to push waves away · Click & hold to pull them toward cursor'}
      </p>
      <div className="rounded-xl overflow-hidden border border-border">
        <canvas ref={canvasRef} width={600} height={400} className="w-full cursor-crosshair" style={{ aspectRatio: '3/2' }} />
      </div>
    </div>
  );
}
