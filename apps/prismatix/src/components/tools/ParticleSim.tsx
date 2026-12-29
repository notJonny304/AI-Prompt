import { useEffect, useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Camera, Video, Download } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

type Mode = 'smoke' | 'fire' | 'fluid' | 'cloth' | 'gravity' | 'sparks' | 'snow' | 'magic';
type Cfg = { rate: number; life: number; size: number; speed: number; gravity: number; wind: number; turbulence: number; drag: number; c1: string; c2: string; glow: boolean; trails: number; mouse: 'push' | 'pull' | 'emit' | 'vortex' | 'cut'; stiffness: number; viscosity: number; bounce: boolean; depth: number; spread: number; sizeVariation: number; cameraYaw: number; cameraPitch: number; worldScale: number; maxParticles: number };
const BASE: Cfg = { rate: 6, life: 3, size: 14, speed: 1.4, gravity: 0, wind: 0, turbulence: 1, drag: .985, c1: '#ffffff', c2: '#6e6e8a', glow: false, trails: 0, mouse: 'push', stiffness: 1, viscosity: .5, bounce: true, depth: 420, spread: 90, sizeVariation: .5, cameraYaw: 0, cameraPitch: 0, worldScale: 1, maxParticles: 12000 };
const PRESETS: Record<Mode, Partial<Cfg> & { label: string; desc: string }> = {
  smoke: { label: 'Smoke', desc: 'Curl-noise billows that rise, swirl and fade', rate: 5, life: 5, size: 34, speed: .8, gravity: -.035, turbulence: 1.6, c1: '#c9c9d6', c2: '#2b2b38', glow: false, trails: 0 },
  fire: { label: 'Fire', desc: 'Buoyant flames cooling from white-hot to ember', rate: 14, life: 1.1, size: 22, speed: 1.6, gravity: -.12, turbulence: 1.2, c1: '#fff2a8', c2: '#ff3d00', glow: true, trails: .25 },
  fluid: { label: 'Fluid', desc: 'SPH liquid with pressure, viscosity and splashes', rate: 4, life: 999, size: 9, speed: 2, gravity: .25, turbulence: 0, c1: '#5fe0ff', c2: '#1f6bff', glow: true, viscosity: .5 },
  cloth: { label: 'Cloth', desc: 'Verlet fabric with wind, tearing and pinned corners', gravity: .35, wind: .2, c1: '#ff5fa2', c2: '#8b7bff', stiffness: 1, mouse: 'push' },
  gravity: { label: 'Gravity wells', desc: 'Orbits around attractors — click to drop new wells', rate: 3, life: 12, size: 3, speed: 2.2, turbulence: 0, c1: '#ffd36e', c2: '#8b7bff', glow: true, trails: .85, mouse: 'pull', drag: 1 },
  sparks: { label: 'Sparks', desc: 'Bouncing hot sparks with floor collisions', rate: 10, life: 2.4, size: 3, speed: 6, gravity: .3, turbulence: .2, c1: '#fff7c2', c2: '#ff7a1a', glow: true, trails: .6, mouse: 'emit' },
  snow: { label: 'Snow', desc: 'Drifting flakes with gusting wind', rate: 4, life: 14, size: 4, speed: .4, gravity: .03, wind: .15, turbulence: .6, c1: '#ffffff', c2: '#9fd3ff', glow: false, trails: 0 },
  magic: { label: 'Magic dust', desc: 'Shimmering sparkles following your cursor', rate: 8, life: 2, size: 5, speed: 1, gravity: -.02, turbulence: 1, c1: '#ff5fa2', c2: '#2ef2c4', glow: true, trails: .5, mouse: 'emit' },
};
type P = { x: number; y: number; z: number; vx: number; vy: number; vz: number; age: number; life: number; s: number; r: number; d?: number; px?: number; py?: number };
type Pt = { x: number; y: number; ox: number; oy: number; pin: boolean };
type Link = { a: number; b: number; len: number; on: boolean };
const hex = (h: string) => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a: number[], b: number[], t: number) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
// cheap pseudo curl noise
const n2 = (x: number, y: number, t: number) => Math.sin(x * .011 + t) * Math.cos(y * .013 - t * .7) + Math.sin((x + y) * .007 + t * 1.3) * .5;

export default function ParticleSim() {
  const cv = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<Mode>('fire');
  const [cfg, setCfg] = useState<Cfg>({ ...BASE, ...PRESETS.fire });
  const [run, setRun] = useState(true); const [count, setCount] = useState(0); const [recording, setRecording] = useState(false);
  const [reset, setReset] = useState(0); const [bg, setBg] = useState('#07070c'); const [threeD, setThreeD] = useState(false);
  const C = useRef(cfg); C.current = cfg; const R = useRef(run); R.current = run;
  const mouse = useRef({ x: -999, y: -999, down: false, px: 0, py: 0 });
  const wells = useRef<{ x: number; y: number; m: number }[]>([]);
  const recRef = useRef<MediaRecorder | null>(null);

  const pick = (m: Mode) => { setMode(m); setCfg({ ...BASE, ...PRESETS[m] }); wells.current = []; setReset(r => r + 1); };
  const set = <K extends keyof Cfg>(k: K, v: Cfg[K]) => setCfg(c => ({ ...c, [k]: v }));

  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!; const W = c.width, H = c.height; let ps: P[] = [], t = 0, raf = 0, acc = 0;
    // cloth
    let pts: Pt[] = [], links: Link[] = [];
    if (mode === 'cloth') { const cols = 34, rows = 22, sp = 14, ox = (W - cols * sp) / 2, oy = 40; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const X = ox + i * sp, Y = oy + j * sp; pts.push({ x: X, y: Y, ox: X, oy: Y, pin: j === 0 && (i % 6 === 0 || i === cols) }); if (i) links.push({ a: pts.length - 1, b: pts.length - 2, len: sp, on: true }); if (j) links.push({ a: pts.length - 1, b: pts.length - 1 - (cols + 1), len: sp, on: true }); } }
    if (mode === 'gravity' && !wells.current.length) wells.current = [{ x: W * .35, y: H * .5, m: 900 }, { x: W * .65, y: H * .5, m: 900 }];
    if (mode === 'fluid') for (let i = 0; i < 500; i++) ps.push({ x: 80 + Math.random() * 300, y: 60 + Math.random() * 250, z: (Math.random() - .5) * 300, vx: 0, vy: 0, vz: 0, age: 0, life: 1e9, s: 1, r: 0 });
    const spawn = (sx: number, sy: number, n: number) => {
      const k = C.current;
      for (let i = 0; i < n; i++) {
        const a = mode === 'fire' || mode === 'smoke' ? -Math.PI / 2 + (Math.random() - .5) * .8 : Math.random() * Math.PI * 2;
        const sp = k.speed * (.4 + Math.random() * .8);
        if (ps.length < k.maxParticles) ps.push({ x: sx + (Math.random() - .5) * (mode === 'fire' ? 50 : k.spread), y: sy + (Math.random() - .5) * k.spread * .35, z: (Math.random() - .5) * k.depth, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, vz: (Math.random() - .5) * sp * (threeD ? 1.2 : .08), age: 0, life: k.life * (.6 + Math.random() * .6) * 60, s: k.size * (1 - k.sizeVariation + Math.random() * k.sizeVariation * 2), r: Math.random() * 6.28 });
      }
    };
    const step = () => {
      const k = C.current, m = mouse.current; t += .016;
      if (mode === 'cloth') {
        for (const p of pts) { if (p.pin) continue; const vx = (p.x - p.ox) * .99, vy = (p.y - p.oy) * .99; p.ox = p.x; p.oy = p.y; p.x += vx + k.wind * (Math.sin(t * 2 + p.y * .02) + 1) * .3; p.y += vy + k.gravity;
          if (m.down) { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy); if (d < 40) { if (k.mouse === 'cut') { /* handled below */ } else { p.x += (m.x - m.px) * .8; p.y += (m.y - m.py) * .8; } } }
          if (p.y > H - 2) p.y = H - 2; }
        for (let it = 0; it < 3 + Math.round(k.stiffness * 3); it++) for (const l of links) { if (!l.on) continue; const a = pts[l.a], b = pts[l.b], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1; if (d > l.len * (k.mouse === 'cut' ? 99 : 6)) { l.on = false; continue; } const f = (d - l.len) / d * .5; if (!a.pin) { a.x += dx * f; a.y += dy * f; } if (!b.pin) { b.x -= dx * f; b.y -= dy * f; } }
        if (m.down && k.mouse === 'cut') for (const l of links) { const a = pts[l.a]; if (Math.hypot(a.x - m.x, a.y - m.y) < 10) l.on = false; }
        return;
      }
      if (mode === 'fluid') {
        if (m.down && k.mouse === 'emit' || (mode === 'fluid' && m.down && ps.length < 1400)) for (let i = 0; i < 3; i++) ps.push({ x: m.x + Math.random() * 6, y: m.y + Math.random() * 6, z: (Math.random() - .5) * k.depth, vx: (m.x - m.px) * .3, vy: (m.y - m.py) * .3, vz: (Math.random() - .5) * 1.5, age: 0, life: 1e9, s: 1, r: 0 });
        const h = 18, cell = new Map<number, number[]>(); ps.forEach((p, i) => { const key = Math.floor(p.x / h) * 1000 + Math.floor(p.y / h); (cell.get(key) ?? cell.set(key, []).get(key)!).push(i); });
        for (const p of ps) { let d = 0; const cx = Math.floor(p.x / h), cy = Math.floor(p.y / h); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of cell.get((cx + a) * 1000 + cy + b) ?? []) { const q = ps[j], r = Math.hypot(q.x - p.x, q.y - p.y); if (r < h) d += (1 - r / h) ** 2; } p.d = d; }
        for (const p of ps) { const cx = Math.floor(p.x / h), cy = Math.floor(p.y / h); const pp = (p.d! - 3) * .6;
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const j of cell.get((cx + a) * 1000 + cy + b) ?? []) { const q = ps[j]; if (q === p) continue; const dx = q.x - p.x, dy = q.y - p.y, r = Math.hypot(dx, dy) || .01; if (r >= h) continue; const w = 1 - r / h, f = (pp + (q.d! - 3) * .6) * w * .5; p.vx -= dx / r * f; p.vy -= dy / r * f; p.vx += (q.vx - p.vx) * w * k.viscosity * .06; p.vy += (q.vy - p.vy) * w * k.viscosity * .06; } }
      }
      if (mode !== 'fluid') { acc += k.rate * (mode === 'magic' || k.mouse === 'emit' && m.down ? 0 : 1); const n = Math.floor(acc); acc -= n;
        const sx = mode === 'snow' ? Math.random() * W : mode === 'gravity' ? Math.random() * W : W / 2, sy = mode === 'snow' ? -10 : mode === 'gravity' ? Math.random() * H : mode === 'sparks' ? H * .3 : H - 40;
        if (mode !== 'magic') spawn(sx, sy, n);
        if ((k.mouse === 'emit' || mode === 'magic') && m.x > 0) spawn(m.x, m.y, Math.ceil(k.rate / 2)); }
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i]; p.age++; if (p.age > p.life) { ps.splice(i, 1); continue; }
        if (k.turbulence) { const a = n2(p.x, p.y, t) * Math.PI * 2; p.vx += Math.cos(a) * .05 * k.turbulence; p.vy += Math.sin(a) * .05 * k.turbulence; }
        p.vy += k.gravity; p.vx += k.wind * .05; if (threeD) { p.vz += Math.sin(t + p.x * .01) * k.turbulence * .008; p.vz *= k.drag; p.z += p.vz; const half = k.depth * 1.5; if (p.z < -half || p.z > half) p.vz *= -0.7; }
        for (const w of wells.current) { const dx = w.x - p.x, dy = w.y - p.y, d2 = dx * dx + dy * dy + 400; const f = w.m / d2 * .05; p.vx += dx * f / Math.sqrt(d2); p.vy += dy * f / Math.sqrt(d2) * 1; }
        if (m.x > 0 && k.mouse !== 'emit') { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < 140) { const f = (1 - d / 140) * (m.down ? 2.4 : .8); if (k.mouse === 'push') { p.vx += dx / d * f; p.vy += dy / d * f; } if (k.mouse === 'pull') { p.vx -= dx / d * f; p.vy -= dy / d * f; } if (k.mouse === 'vortex') { p.vx += -dy / d * f; p.vy += dx / d * f; } } }
        p.vx *= k.drag; p.vy *= k.drag; p.x += p.vx; p.y += p.vy; p.r += .02; if (ps.length > k.maxParticles) ps.splice(0, ps.length - k.maxParticles);
        if (k.bounce || mode === 'fluid') { if (p.y > H - 4) { p.y = H - 4; p.vy *= -.45; p.vx *= .9; } if (p.x < 4) { p.x = 4; p.vx *= -.5; } if (p.x > W - 4) { p.x = W - 4; p.vx *= -.5; } if (mode === 'fluid' && p.y < 4) { p.y = 4; p.vy *= -.5; } }
      }
      m.px = m.x; m.py = m.y;
    };
    const draw = () => {
      const k = C.current, A = hex(k.c1), B = hex(k.c2);
      x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1 - k.trails * .95; x.fillStyle = bg; x.fillRect(0, 0, W, H); x.globalAlpha = 1;
      if (mode === 'cloth') { x.lineWidth = 1.2; for (const l of links) { if (!l.on) continue; const a = pts[l.a], b = pts[l.b], tt = a.y / H; const col = mix(A, B, tt); x.strokeStyle = `rgb(${col})`; x.beginPath(); x.moveTo(a.x, a.y); x.lineTo(b.x, b.y); x.stroke(); } for (const p of pts) if (p.pin) { x.fillStyle = '#fff'; x.beginPath(); x.arc(p.x, p.y, 3, 0, 7); x.fill(); } return; }
      x.globalCompositeOperation = k.glow ? 'lighter' : 'source-over';
      for (const w of wells.current) { const g = x.createRadialGradient(w.x, w.y, 0, w.x, w.y, 40); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.2, `rgba(${B},.6)`); g.addColorStop(1, 'transparent'); x.fillStyle = g; x.beginPath(); x.arc(w.x, w.y, 40, 0, 7); x.fill(); }
      for (const p of ps) {
        const yaw = k.cameraYaw * Math.PI / 180, pitch = k.cameraPitch * Math.PI / 180; const rx = p.x * Math.cos(yaw) - p.z * Math.sin(yaw), rz = p.x * Math.sin(yaw) + p.z * Math.cos(yaw); const ry = p.y * Math.cos(pitch) - rz * Math.sin(pitch); const depthFactor = threeD ? Math.max(.18, 620 / (620 + rz * Math.sin(pitch) + 500)) * k.worldScale : 1; const px = W / 2 + (threeD ? rx * depthFactor : p.x - W / 2), py = H / 2 + (threeD ? ry * depthFactor : p.y - H / 2);
        const tt = mode === 'fluid' ? Math.min(1, Math.hypot(p.vx, p.vy) / 4) : p.age / p.life;
        const col = mode === 'fluid' ? mix(B, A, tt) : mix(A, B, Math.min(1, tt * (mode === 'fire' ? 1.6 : 1)));
        const alpha = mode === 'fluid' ? .9 : mode === 'smoke' ? Math.sin(tt * Math.PI) * .18 : mode === 'snow' ? .9 : 1 - tt;
        const s = mode === 'smoke' ? p.s * (.5 + tt * 1.8) : mode === 'fire' ? p.s * (1 - tt * .8) : mode === 'fluid' ? k.size : p.s;
        if (mode === 'smoke' || mode === 'fire') { const g = x.createRadialGradient(px, py, 0, px, py, s * depthFactor); g.addColorStop(0, `rgba(${col},${alpha})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.beginPath(); x.arc(px, py, s * depthFactor, 0, 7); x.fill(); }
        else if (mode === 'magic') { x.fillStyle = `rgba(${col},${alpha})`; x.save(); x.translate(px, py); x.rotate(p.r * 3); x.fillRect(-s / 2, -s * 1.6, s, s * 3.2); x.fillRect(-s * 1.6, -s / 2, s * 3.2, s); x.restore(); }
        else if (mode === 'sparks') { x.strokeStyle = `rgba(${col},${alpha})`; x.lineWidth = s * .6; x.beginPath(); x.moveTo(px, py); x.lineTo(px - p.vx * 3 * depthFactor, py - p.vy * 3 * depthFactor); x.stroke(); }
        else { x.fillStyle = `rgba(${col},${alpha})`; x.beginPath(); x.arc(px, py, s * depthFactor / 2, 0, 7); x.fill(); }
      }
    };
    const loop = () => { if (R.current) { step(); draw(); } setCount(mode === 'cloth' ? links.filter(l => l.on).length : ps.length); raf = requestAnimationFrame(loop); };
    x.fillStyle = bg; x.fillRect(0, 0, W, H); loop();
    return () => cancelAnimationFrame(raf);
  }, [mode, reset, bg, threeD]);

  const pos = (e: React.PointerEvent) => { const r = cv.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * cv.current!.width, y: (e.clientY - r.top) / r.height * cv.current!.height }; };
  const record = () => {
    if (recording) { recRef.current?.stop(); return; }
    const chunks: Blob[] = []; const r = new MediaRecorder(cv.current!.captureStream(60), { mimeType: MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm' });
    r.ondataavailable = e => chunks.push(e.data); r.onstop = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })); a.download = `prismatix-${mode}.webm`; a.click(); setRecording(false); };
    r.start(); recRef.current = r; setRecording(true);
  };
  const exportJson = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ mode, ...cfg, background: bg }, null, 2)], { type: 'application/json' })); a.download = `particles-${mode}.json`; a.click(); };
  const sl = (k: keyof Cfg, label: string, min: number, max: number, step = .01) => <label className="text-xs text-muted-foreground"><div className="flex justify-between"><span>{label}</span><span className="font-mono">{(+cfg[k]).toFixed(2)}</span></div><input type="range" min={min} max={max} step={step} value={cfg[k] as number} onChange={e => set(k, +e.target.value as never)} className="w-full accent-[hsl(var(--primary))]" /></label>;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5"><span className="mr-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Simulation</span>{(Object.keys(PRESETS) as Mode[]).map(m => <button key={m} onClick={() => pick(m)} className={cn('rounded-lg border px-3 py-1.5 text-sm', mode === m ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:border-primary/50')}>{PRESETS[m].label}</button>)}<button onClick={() => { setThreeD(v => !v); setReset(r => r + 1); }} className={cn('ml-auto rounded-lg border px-3 py-1.5 text-sm font-semibold', threeD ? 'border-primary bg-primary/15 text-primary' : 'border-border')}>{threeD ? '3D enabled' : 'Convert to 3D'}</button></div>
      <p className="text-sm text-muted-foreground">{PRESETS[mode].desc}. {mode === 'gravity' ? 'Click to add a gravity well, right-click to clear them.' : mode === 'cloth' ? 'Drag the cloth; switch the mouse to “cut” to tear it.' : mode === 'fluid' ? 'Click and drag to pour more liquid and stir.' : 'Move and hold the mouse to interact.'}</p>
      <div className="grid gap-4 lg:grid-cols-[1fr_270px]">
        <div className="relative">
          <canvas ref={cv} width={1600} height={900} className="w-full min-h-[520px] touch-none rounded-xl border border-border"
            onPointerMove={e => Object.assign(mouse.current, pos(e))} onPointerLeave={() => Object.assign(mouse.current, { x: -999, y: -999, down: false })}
            onPointerDown={e => { const p = pos(e); Object.assign(mouse.current, p, { down: true, px: p.x, py: p.y }); if (mode === 'gravity' && e.button === 0) wells.current.push({ x: p.x, y: p.y, m: 700 + Math.random() * 600 }); }}
            onPointerUp={() => { mouse.current.down = false; }} onContextMenu={e => { e.preventDefault(); wells.current = []; }} />
          <div className="absolute left-2 top-2 rounded-md bg-black/50 px-2 py-1 font-mono text-[11px] text-white/80">{count.toLocaleString()} {mode === 'cloth' ? 'links' : 'particles'}</div>
        </div>
        <div className="space-y-2.5">
          <div className="flex gap-1.5">
            <button onClick={() => setRun(r => !r)} className="rounded-lg bg-primary p-2 text-primary-foreground">{run ? <Pause size={15} /> : <Play size={15} />}</button>
            <button onClick={() => setReset(r => r + 1)} title="Restart" className="rounded-lg border border-border p-2"><RotateCcw size={15} /></button>
            <button onClick={() => { const a = document.createElement('a'); a.href = cv.current!.toDataURL(); a.download = `${mode}.png`; a.click(); }} title="Snapshot PNG" className="rounded-lg border border-border p-2"><Camera size={15} /></button>
            <button onClick={record} title="Record video" className={cn('rounded-lg border p-2', recording ? 'animate-pulse border-destructive text-destructive' : 'border-border')}><Video size={15} /></button>
            <button onClick={exportJson} title="Export settings" className="rounded-lg border border-border p-2"><Download size={15} /></button>
          </div>
          <select value={cfg.mouse} onChange={e => set('mouse', e.target.value as Cfg['mouse'])} className="w-full rounded-md border border-border bg-card px-2 py-1.5 text-xs">{(mode === 'cloth' ? ['push', 'cut'] : ['push', 'pull', 'vortex', 'emit']).map(m => <option key={m} value={m}>Mouse: {m}</option>)}</select>
          {mode === 'cloth' ? <>{sl('gravity', 'Gravity', 0, 1)}{sl('wind', 'Wind', -1, 1)}{sl('stiffness', 'Stiffness', 0, 3)}</> : <>
            {mode !== 'fluid' && sl('rate', 'Emission rate', 0, 30, .5)}
            {mode !== 'fluid' && sl('life', 'Lifetime (s)', .2, 15, .1)}
            {sl('size', 'Size', 1, 160, .5)}{sl('spread', 'Emitter spread', 0, 900, 5)}{sl('sizeVariation', 'Size variation', 0, 1)}{mode !== 'fluid' && sl('speed', 'Speed', 0, 25, .1)}
            {sl('gravity', 'Gravity / buoyancy', -.5, .6)}{sl('wind', 'Wind', -2, 2)}
            {mode !== 'fluid' && sl('turbulence', 'Turbulence', 0, 4)}
            {mode === 'fluid' ? sl('viscosity', 'Viscosity', 0, 2) : sl('drag', 'Drag', .9, 1, .001)}
            {sl('trails', 'Motion trails', 0, .98)}{threeD && <div className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-2"><div className="text-xs font-semibold text-primary">3D scene controls</div>{sl('depth', 'Depth volume', 50, 1800, 10)}{sl('cameraYaw', 'Camera orbit', -180, 180, 1)}{sl('cameraPitch', 'Camera tilt', -80, 80, 1)}{sl('worldScale', 'World scale', .25, 3, .05)}{sl('maxParticles', 'Particle budget', 500, 30000, 500)}</div>}
          </>}
          <div className="grid grid-cols-3 items-center gap-2 text-xs"><label className="flex items-center gap-1">A<input type="color" value={cfg.c1} onChange={e => set('c1', e.target.value)} className="h-6 w-8 rounded border-0 bg-transparent" /></label><label className="flex items-center gap-1">B<input type="color" value={cfg.c2} onChange={e => set('c2', e.target.value)} className="h-6 w-8 rounded border-0 bg-transparent" /></label><label className="flex items-center gap-1">BG<input type="color" value={bg} onChange={e => setBg(e.target.value)} className="h-6 w-8 rounded border-0 bg-transparent" /></label></div>
          <div className="flex flex-wrap gap-3 text-xs"><label className="flex items-center gap-1"><input type="checkbox" checked={cfg.glow} onChange={e => set('glow', e.target.checked)} /> Additive glow</label><label className="flex items-center gap-1"><input type="checkbox" checked={cfg.bounce} onChange={e => set('bounce', e.target.checked)} /> Walls</label><label className="flex items-center gap-1"><input type="checkbox" checked={threeD} onChange={e => { setThreeD(e.target.checked); setReset(r => r + 1); }} /> 3D depth</label></div>
        </div>
      </div>
    </div>
  );
}
