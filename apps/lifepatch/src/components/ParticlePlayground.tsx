import { useState, useRef, useEffect, useCallback } from 'react';
import { Sparkles, Download, Plus, RotateCcw, Save, Shuffle, Wind } from 'lucide-react';

const PARTICLE_PRESETS = {
  'Fireflies': { colors: ['#fde68a', '#fbbf24', '#f59e0b'], speed: 0.5, size: [2, 5], count: 100, trail: false, gravity: -0.02, shape: 'circle' },
  'Snowfall': { colors: ['#ffffff', '#e0f2fe', '#bae6fd'], speed: 1.2, size: [2, 6], count: 160, trail: false, gravity: 0.3, shape: 'crystal' },
  'Confetti': { colors: ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec', '#3a86ff'], speed: 2, size: [3, 8], count: 120, trail: false, gravity: 0.5, shape: 'square' },
  'Starfield': { colors: ['#ffffff', '#e2e8f0', '#94a3b8'], speed: 3, size: [1, 3], count: 240, trail: true, gravity: 0, shape: 'star' },
  'Bubbles': { colors: ['#67e8f9', '#22d3ee', '#a5f3fc', '#cffafe'], speed: 0.8, size: [5, 15], count: 60, trail: false, gravity: -0.15, shape: 'ring' },
  'Embers': { colors: ['#ff4500', '#ff6347', '#ffa500', '#ffcc00'], speed: 1, size: [2, 4], count: 120, trail: true, gravity: -0.25, shape: 'circle' },
  'Plasma': { colors: ['#ff00ff', '#8b5cf6', '#06b6d4', '#ec4899'], speed: 1.5, size: [3, 8], count: 200, trail: true, gravity: 0, shape: 'diamond' },
  'Rain': { colors: ['#60a5fa', '#93c5fd', '#bfdbfe'], speed: 4, size: [1, 2], count: 300, trail: true, gravity: 1.0, shape: 'line' },
  'Galaxies': { colors: ['#c084fc', '#e879f9', '#f0abfc', '#fdf4ff'], speed: 0.3, size: [1, 4], count: 400, trail: true, gravity: 0, shape: 'sparkle' },
  'Lightning': { colors: ['#ffffff', '#60a5fa', '#38bdf8', '#7dd3fc'], speed: 5, size: [1, 3], count: 80, trail: true, gravity: 0, shape: 'bolt' },
  'Hearts': { colors: ['#fb7185', '#f43f5e', '#fda4af', '#fecdd3'], speed: 0.6, size: [4, 9], count: 90, trail: false, gravity: -0.1, shape: 'heart' },
  'Honeycomb': { colors: ['#f59e0b', '#d97706', '#fbbf24', '#fde68a'], speed: 0.7, size: [4, 9], count: 100, trail: false, gravity: 0.05, shape: 'hexagon' },
  'Medical': { colors: ['#34d399', '#10b981', '#a7f3d0', '#ffffff'], speed: 1, size: [3, 6], count: 100, trail: false, gravity: -0.05, shape: 'cross' },
  'Vortex': { colors: ['#818cf8', '#6366f1', '#a5b4fc', '#c7d2fe'], speed: 1.4, size: [2, 6], count: 220, trail: true, gravity: 0, shape: 'spiral' },
  'Petals': { colors: ['#f472b6', '#fb7185', '#fbcfe8', '#fda4af'], speed: 0.7, size: [4, 10], count: 100, trail: false, gravity: 0.15, shape: 'flower' },
  'Meteors': { colors: ['#fca5a5', '#f87171', '#fecaca', '#ffffff'], speed: 5, size: [2, 4], count: 60, trail: true, gravity: 0.2, shape: 'arrow' },
  'Pixels': { colors: ['#22c55e', '#84cc16', '#a3e635', '#4ade80'], speed: 1, size: [3, 7], count: 260, trail: false, gravity: 0, shape: 'square' },
  'Comets': { colors: ['#38bdf8', '#0ea5e9', '#7dd3fc', '#ffffff'], speed: 3, size: [2, 5], count: 100, trail: true, gravity: 0, shape: 'ring' },
};

function drawParticle(ctx, p, alpha) {
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.rotation);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;
  const s = p.size;

  switch (p.shape) {
    case 'circle':
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath(); ctx.arc(0, 0, s * 3, 0, Math.PI * 2); ctx.fill();
      break;
    case 'square':
      ctx.fillRect(-s, -s, s * 2, s * 2);
      break;
    case 'star': {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI * 2) / 10 - Math.PI / 2;
        const r = i % 2 === 0 ? s : s * 0.4;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'diamond':
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.7, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.7, 0);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = alpha * 0.4;
      ctx.beginPath(); ctx.arc(0, 0, s * 2, 0, Math.PI * 2); ctx.fill();
      break;
    case 'ring':
      ctx.lineWidth = Math.max(1, s * 0.3);
      ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.stroke();
      ctx.globalAlpha = alpha * 0.15;
      ctx.beginPath(); ctx.arc(0, 0, s * 2, 0, Math.PI * 2); ctx.fill();
      break;
    case 'line':
      ctx.lineWidth = s;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, -s * 3); ctx.lineTo(0, s * 3); ctx.stroke();
      break;
    case 'crystal':
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        if (i === 0) ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s);
        else ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      }
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = alpha * 0.5;
      ctx.lineWidth = 0.5;
      for (let i = 0; i < 6; i++) { const a = (i * Math.PI * 2) / 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * s * 1.5, Math.sin(a) * s * 1.5); ctx.stroke(); }
      break;
    case 'sparkle':
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, -s * 1.5); ctx.lineTo(0, s * 1.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-s * 1.5, 0); ctx.lineTo(s * 1.5, 0); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = alpha * 0.2;
      ctx.beginPath(); ctx.arc(0, 0, s * 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    case 'bolt':
      ctx.lineWidth = s * 0.8;
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-s, -s * 2); ctx.lineTo(s * 0.3, -s * 0.3); ctx.lineTo(-s * 0.3, s * 0.3); ctx.lineTo(s, s * 2); ctx.stroke();
      ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath(); ctx.arc(0, 0, s * 3, 0, Math.PI * 2); ctx.fill();
      break;
    case 'triangle':
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.87, s * 0.5); ctx.lineTo(-s * 0.87, s * 0.5);
      ctx.closePath(); ctx.fill();
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, s * 0.6);
      ctx.bezierCurveTo(-s * 1.2, -s * 0.3, -s * 0.5, -s * 1.2, 0, -s * 0.4);
      ctx.bezierCurveTo(s * 0.5, -s * 1.2, s * 1.2, -s * 0.3, 0, s * 0.6);
      ctx.closePath(); ctx.fill();
      break;
    case 'hexagon':
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * s, Math.sin(a) * s);
        else ctx.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      }
      ctx.closePath(); ctx.fill();
      break;
    case 'cross':
      ctx.fillRect(-s * 0.35, -s, s * 0.7, s * 2);
      ctx.fillRect(-s, -s * 0.35, s * 2, s * 0.7);
      break;
    case 'spiral':
      ctx.lineWidth = Math.max(1, s * 0.25);
      ctx.beginPath();
      for (let i = 0; i < 40; i++) {
        const a = i * 0.4;
        const r = (i / 40) * s * 1.8;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();
      break;
    case 'flower':
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 2) / 5;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.6, Math.sin(a) * s * 0.6, s * 0.55, s * 0.3, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha * 0.9;
      ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'arrow':
      ctx.lineWidth = Math.max(1, s * 0.3);
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, s * 1.8); ctx.lineTo(0, -s * 1.8); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.8); ctx.lineTo(-s * 0.6, -s * 0.8); ctx.lineTo(s * 0.6, -s * 0.8);
      ctx.closePath(); ctx.fill();
      ctx.globalAlpha = alpha * 0.3;
      ctx.beginPath(); ctx.arc(0, 0, s * 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    default:
      break;
  }
  ctx.restore();
}

const SHAPES = ['circle', 'square', 'star', 'diamond', 'ring', 'line', 'crystal', 'sparkle', 'bolt', 'triangle', 'heart', 'hexagon', 'cross', 'spiral', 'flower', 'arrow'];
const MOUSE_MODES = ['repel', 'attract', 'vortex', 'off'];
const BG_SWATCHES = ['#0a0a0f', '#000000', '#0f172a', '#1a0a1f', '#0a1f1a', '#1a1a0a'];

export default function ParticlePlayground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef(0);
  const particlesRef = useRef<any[]>([]);
  const mouseRef = useRef({ x: -1, y: -1, down: false });
  const fpsRef = useRef({ frames: 0, last: performance.now() });
  const pendingClickBurst = useRef<{ x: number; y: number } | null>(null);

  const [preset, setPreset] = useState('Fireflies');
  const [running, setRunning] = useState(true);
  const [customColors, setCustomColors] = useState<string[]>([]);
  const [useCustomColors, setUseCustomColors] = useState(false);
  const [customGravity, setCustomGravity] = useState(0);
  const [customSpeed, setCustomSpeed] = useState(1);
  const [customSizeMin, setCustomSizeMin] = useState(2);
  const [customSizeMax, setCustomSizeMax] = useState(6);
  const [maxParticles, setMaxParticles] = useState(160);
  const [mouseSensitivity, setMouseSensitivity] = useState(1);
  const [useCustomPhysics, setUseCustomPhysics] = useState(false);
  const [particleShape, setParticleShape] = useState('circle');
  const [useCustomShape, setUseCustomShape] = useState(false);

  // New features
  const [bgColor, setBgColor] = useState('#0a0a0f');
  const [glow, setGlow] = useState(false);
  const [mouseMode, setMouseMode] = useState('repel');
  const [wind, setWind] = useState(0);
  const [turbulence, setTurbulence] = useState(0.1);
  const [trailOverride, setTrailOverride] = useState<boolean | null>(null);
  const [clickToEmit, setClickToEmit] = useState(false);
  const [fps, setFps] = useState(60);
  const [savedPresets, setSavedPresets] = useState<any[]>([]);

  const configRef = useRef(PARTICLE_PRESETS['Fireflies']);

  useEffect(() => {
    const p = PARTICLE_PRESETS[preset];
    configRef.current = p;
    particlesRef.current = [];
    if (!useCustomPhysics) {
      setCustomGravity(p.gravity); setCustomSpeed(p.speed); setCustomSizeMin(p.size[0]); setCustomSizeMax(p.size[1]); setMaxParticles(p.count);
    }
    if (!useCustomColors) setCustomColors([...p.colors]);
    if (!useCustomShape) setParticleShape(p.shape);
  }, [preset]);

  const getActiveColors = () => useCustomColors && customColors.length > 0 ? customColors : configRef.current.colors;
  const getActiveConfig = () => {
    const base = configRef.current;
    if (!useCustomPhysics) return base;
    return { ...base, speed: customSpeed, gravity: customGravity, size: [customSizeMin, customSizeMax], count: maxParticles };
  };
  const getShape = () => useCustomShape ? particleShape : configRef.current.shape;
  const getTrail = () => trailOverride === null ? configRef.current.trail : trailOverride;

  const makeParticle = (x, y, cfg, colors, shape) => {
    const size = cfg.size[0] + Math.random() * (cfg.size[1] - cfg.size[0]);
    return { x, y, vx: (Math.random() - 0.5) * cfg.speed * 3, vy: (Math.random() - 0.5) * cfg.speed * 3, size, color: colors[Math.floor(Math.random() * colors.length)], life: 0, maxLife: 200 + Math.random() * 200, shape, rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.1 };
  };

  const spawnBurst = useCallback((count: number, atX?: number, atY?: number) => {
    const canvas = canvasRef.current; if (!canvas) return;
    const W = canvas.width, H = canvas.height;
    const cfg = getActiveConfig(); const colors = getActiveColors(); const shape = getShape();
    for (let i = 0; i < count; i++) {
      const x = atX !== undefined ? atX : Math.random() * W;
      const y = atY !== undefined ? atY : Math.random() * H;
      particlesRef.current.push(makeParticle(x, y, cfg, colors, shape));
    }
  }, [useCustomPhysics, customSpeed, customGravity, customSizeMin, customSizeMax, maxParticles, useCustomColors, customColors, useCustomShape, particleShape]);

  const savePreset = () => {
    const cfg = getActiveConfig();
    const snapshot = {
      name: `Custom ${savedPresets.length + 1}`,
      colors: getActiveColors(),
      speed: cfg.speed, gravity: cfg.gravity, size: cfg.size, count: cfg.count,
      shape: getShape(), trail: getTrail(), bgColor, glow, wind, turbulence, mouseMode,
    };
    setSavedPresets(prev => [...prev, snapshot]);
  };

  const loadSavedPreset = (snap) => {
    particlesRef.current = [];
    setUseCustomPhysics(true);
    setUseCustomColors(true);
    setUseCustomShape(true);
    setCustomColors([...snap.colors]);
    setCustomSpeed(snap.speed);
    setCustomGravity(snap.gravity);
    setCustomSizeMin(snap.size[0]);
    setCustomSizeMax(snap.size[1]);
    setMaxParticles(snap.count);
    setParticleShape(snap.shape);
    setTrailOverride(snap.trail);
    setBgColor(snap.bgColor);
    setGlow(snap.glow);
    setWind(snap.wind);
    setTurbulence(snap.turbulence);
    setMouseMode(snap.mouseMode);
  };

  const randomizePreset = () => {
    const keys = Object.keys(PARTICLE_PRESETS);
    const next = keys[Math.floor(Math.random() * keys.length)];
    setUseCustomPhysics(false); setUseCustomColors(false); setUseCustomShape(false); setTrailOverride(null);
    setPreset(next);
  };

  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const W = canvas.width, H = canvas.height;
    const onMove = (e) => { const r = canvas.getBoundingClientRect(); mouseRef.current.x = ((e.clientX - r.left) / r.width) * W; mouseRef.current.y = ((e.clientY - r.top) / r.height) * H; };
    const onDown = (e) => {
      mouseRef.current.down = true;
      if (clickToEmit) {
        const r = canvas.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width) * W;
        const y = ((e.clientY - r.top) / r.height) * H;
        pendingClickBurst.current = { x, y };
      }
    };
    const onUp = () => { mouseRef.current.down = false; };
    const onLeave = () => { mouseRef.current.x = -1; mouseRef.current.y = -1; mouseRef.current.down = false; };
    canvas.addEventListener('mousemove', onMove); canvas.addEventListener('mousedown', onDown); canvas.addEventListener('mouseup', onUp); canvas.addEventListener('mouseleave', onLeave);

    const draw = () => {
      if (!running) { animRef.current = requestAnimationFrame(draw); return; }

      // FPS tracking
      const fr = fpsRef.current;
      fr.frames++;
      const now = performance.now();
      if (now - fr.last >= 500) {
        setFps(Math.round((fr.frames * 1000) / (now - fr.last)));
        fr.frames = 0; fr.last = now;
      }

      const cfg = getActiveConfig(); const colors = getActiveColors(); const shape = getShape(); const trailOn = getTrail();
      if (trailOn) { ctx.fillStyle = bgColor + '26'; ctx.fillRect(0, 0, W, H); }
      else { ctx.fillStyle = bgColor; ctx.fillRect(0, 0, W, H); }

      // handle click-to-emit burst
      if (pendingClickBurst.current) {
        const { x, y } = pendingClickBurst.current;
        for (let i = 0; i < 60; i++) particlesRef.current.push(makeParticle(x, y, cfg, colors, shape));
        pendingClickBurst.current = null;
      }

      const maxP = useCustomPhysics ? maxParticles : cfg.count;
      if (particlesRef.current.length < maxP) {
        const spawnCount = Math.min(50, Math.max(1, Math.ceil((maxP - particlesRef.current.length) / 20)));
        for (let i = 0; i < spawnCount; i++) {
          const size = cfg.size[0] + Math.random() * (cfg.size[1] - cfg.size[0]);
          particlesRef.current.push({ x: Math.random() * W, y: cfg.gravity >= 0 ? -10 : H + 10, vx: (Math.random() - 0.5) * cfg.speed * 2, vy: cfg.gravity >= 0 ? Math.random() * cfg.speed + 0.5 : -(Math.random() * cfg.speed + 0.5), size, color: colors[Math.floor(Math.random() * colors.length)], life: 0, maxLife: 200 + Math.random() * 200, shape, rotation: Math.random() * Math.PI * 2, rotSpeed: (Math.random() - 0.5) * 0.1 });
        }
      }

      ctx.globalCompositeOperation = glow ? 'lighter' : 'source-over';

      const mx = mouseRef.current.x, my = mouseRef.current.y;
      const mActive = mx >= 0 && mouseMode !== 'off';
      const sens = mouseSensitivity;
      const ps = particlesRef.current;
      const g = useCustomPhysics ? customGravity : cfg.gravity;
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        if (mActive) {
          const dx = p.x - mx, dy = p.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < 120) {
            const force = (120 - dist) / 120 * 0.3 * sens;
            if (mouseMode === 'attract') { p.vx -= (dx / dist) * force; p.vy -= (dy / dist) * force; }
            else if (mouseMode === 'vortex') { p.vx += (-dy / dist) * force; p.vy += (dx / dist) * force; }
            else { p.vx += (dx / dist) * force; p.vy += (dy / dist) * force; }
          }
        }
        p.x += p.vx;
        p.vy += g * 0.01;
        p.vx += wind * 0.02;
        p.y += p.vy;
        p.vx += (Math.random() - 0.5) * turbulence;
        p.life++; p.rotation += p.rotSpeed;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0 || p.y > H + 20 || p.y < -20 || p.x < -20 || p.x > W + 20) { ps.splice(i, 1); continue; }
        drawParticle(ctx, p, alpha);
      }
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };
    animRef.current = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(animRef.current); canvas.removeEventListener('mousemove', onMove); canvas.removeEventListener('mousedown', onDown); canvas.removeEventListener('mouseup', onUp); canvas.removeEventListener('mouseleave', onLeave); };
  }, [running, useCustomColors, customColors, useCustomPhysics, customGravity, customSpeed, customSizeMin, customSizeMax, maxParticles, mouseSensitivity, useCustomShape, particleShape, bgColor, glow, mouseMode, wind, turbulence, trailOverride, clickToEmit]);

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(PARTICLE_PRESETS).map(name => (
          <button key={name} onClick={() => { setPreset(name); setUseCustomPhysics(false); setUseCustomColors(false); setUseCustomShape(false); setTrailOverride(null); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${name === preset ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground hover:bg-muted/50'}`}>
            {name}
          </button>
        ))}
        {savedPresets.map((snap, i) => (
          <button key={snap.name + i} onClick={() => loadSavedPreset(snap)}
            className="px-3 py-1.5 rounded-lg text-xs font-medium border border-dashed border-primary/50 text-primary hover:bg-primary/10 transition">
            {snap.name}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setRunning(!running)} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-semibold text-xs hover:brightness-110 transition flex items-center gap-1.5">
          <Sparkles className="w-3 h-3" /> {running ? 'Pause' : 'Play'}
        </button>
        <button onClick={() => spawnBurst(100)} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><Plus className="w-3 h-3" /> Burst +100</button>
        <button onClick={() => { particlesRef.current = []; }} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><RotateCcw className="w-3 h-3" /> Clear</button>
        <button onClick={randomizePreset} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><Shuffle className="w-3 h-3" /> Randomize</button>
        <button onClick={savePreset} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><Save className="w-3 h-3" /> Save Preset</button>
        <button onClick={() => { const canvas = canvasRef.current; if (canvas) { const link = document.createElement('a'); link.download = 'particles.png'; link.href = canvas.toDataURL(); link.click(); } }}
          className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5"><Download className="w-3 h-3" /> Screenshot</button>
        <span className="ml-auto text-[10px] font-mono text-muted-foreground px-2 py-1 rounded-md border border-border">{fps} FPS · {particlesRef.current.length} particles</span>
      </div>

      {/* Particle Shape */}
      <div className="rounded-lg border border-border p-3 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">Particle Shape</span>
          <button onClick={() => setUseCustomShape(!useCustomShape)}
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium border transition ${useCustomShape ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
            {useCustomShape ? 'Custom' : 'Auto'}
          </button>
        </div>
        {useCustomShape && (
          <div className="flex flex-wrap gap-1.5">
            {SHAPES.map(s => (
              <button key={s} onClick={() => setParticleShape(s)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border capitalize transition ${s === particleShape ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{s}</button>
            ))}
          </div>
        )}
      </div>

      <CustomColorRow label="Particle Colors" colors={customColors.length > 0 ? customColors : PARTICLE_PRESETS[preset].colors} enabled={useCustomColors}
        onToggle={() => { if (!useCustomColors && customColors.length === 0) setCustomColors([...PARTICLE_PRESETS[preset].colors]); setUseCustomColors(!useCustomColors); }}
        onChange={setCustomColors} onReset={() => setCustomColors([...PARTICLE_PRESETS[preset].colors])} />

      {/* Scene settings: background, trail, glow, interaction */}
      <div className="rounded-lg border border-border p-3 space-y-3">
        <span className="text-xs font-medium text-foreground">Scene</span>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] text-muted-foreground">Background</span>
            {BG_SWATCHES.map(c => (
              <button key={c} onClick={() => setBgColor(c)} style={{ background: c }}
                className={`w-6 h-6 rounded-md border ${bgColor === c ? 'border-primary' : 'border-border'}`} />
            ))}
            <label className="relative w-6 h-6 rounded-md border border-dashed border-border overflow-hidden cursor-pointer flex items-center justify-center text-[10px] text-muted-foreground">
              +
              <input type="color" value={bgColor} onChange={e => setBgColor(e.target.value)} className="absolute inset-0 opacity-0 cursor-pointer" />
            </label>
          </div>
          <button onClick={() => setTrailOverride(trailOverride === null ? !configRef.current.trail : (trailOverride ? null : true))}
            className={`text-[10px] px-2 py-1 rounded-full font-medium border transition ${getTrail() ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
            Trails: {trailOverride === null ? `Auto (${configRef.current.trail ? 'On' : 'Off'})` : (trailOverride ? 'On' : 'Off')}
          </button>
          <button onClick={() => setGlow(!glow)}
            className={`text-[10px] px-2 py-1 rounded-full font-medium border transition ${glow ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
            Glow (additive): {glow ? 'On' : 'Off'}
          </button>
          <button onClick={() => setClickToEmit(!clickToEmit)}
            className={`text-[10px] px-2 py-1 rounded-full font-medium border transition ${clickToEmit ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
            Click to Emit: {clickToEmit ? 'On' : 'Off'}
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground mr-1">Interaction</span>
          {MOUSE_MODES.map(m => (
            <button key={m} onClick={() => setMouseMode(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border capitalize transition ${mouseMode === m ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{m}</button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
          <SliderRow label="Wind" min={-2} max={2} step={0.05} value={wind} onChange={setWind} icon={<Wind className="w-3 h-3" />} />
          <SliderRow label="Turbulence" min={0} max={2} step={0.05} value={turbulence} onChange={setTurbulence} />
        </div>
      </div>

      <div className="rounded-lg border border-border p-3 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-foreground">Custom Physics</span>
          <button onClick={() => setUseCustomPhysics(!useCustomPhysics)}
            className={`text-[10px] px-2 py-0.5 rounded-full font-medium border transition ${useCustomPhysics ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>
            {useCustomPhysics ? 'ON' : 'OFF'}
          </button>
        </div>
        {useCustomPhysics && (
          <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <SliderRow label="Gravity" min={-1} max={1} step={0.01} value={customGravity} onChange={setCustomGravity} />
            <SliderRow label="Speed" min={0.1} max={5} step={0.1} value={customSpeed} onChange={setCustomSpeed} />
            <SliderRow label="Min Size" min={1} max={20} step={1} value={customSizeMin} onChange={setCustomSizeMin} />
            <SliderRow label="Max Size" min={1} max={30} step={1} value={customSizeMax} onChange={setCustomSizeMax} />
            <SliderRow label="Max Particles" min={10} max={30000} step={10} value={maxParticles} onChange={setMaxParticles} />
            <SliderRow label="Mouse Sens." min={0} max={9} step={0.1} value={mouseSensitivity} onChange={setMouseSensitivity} />
          </div>
        )}
        {!useCustomPhysics && <SliderRow label="Mouse Sensitivity" min={0} max={9} step={0.1} value={mouseSensitivity} onChange={setMouseSensitivity} />}
      </div>

      <p className="text-[10px] text-muted-foreground">
        Hover to interact ({mouseMode}) · {clickToEmit ? 'Click to emit a burst' : 'Click & hold to intensify'} · Max {useCustomPhysics ? maxParticles.toLocaleString() : PARTICLE_PRESETS[preset].count} particles
      </p>
      <div className="rounded-xl overflow-hidden border border-border">
        <canvas ref={canvasRef} width={1200} height={800} className="w-full cursor-crosshair" style={{ aspectRatio: '3/2' }} />
      </div>
    </div>
  );
}

function SliderRow({ label, min, max, step, value, onChange, icon }: { label: any; min: any; max: any; step: any; value: any; onChange: any; icon?: any }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] text-muted-foreground w-24 shrink-0 flex items-center gap-1">{icon}{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)} className="flex-1 accent-primary h-1" />
      <span className="text-[11px] font-mono text-muted-foreground w-14 text-right">{Number.isInteger(step) ? value.toLocaleString() : value.toFixed(step < 0.1 ? 2 : 2)}</span>
    </div>
  );
}

function CustomColorRow({ label, colors, enabled, onToggle, onChange, onReset }) {
  return (
    <div className="rounded-lg border border-border p-3 space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-foreground">{label}</span>
        <div className="flex gap-1.5">
          <button onClick={onReset} className="text-[10px] px-2 py-0.5 rounded-full border border-border text-muted-foreground hover:text-foreground transition">Reset</button>
          <button onClick={onToggle} className={`text-[10px] px-2 py-0.5 rounded-full font-medium border transition ${enabled ? 'border-primary bg-primary/15 text-primary' : 'border-border text-muted-foreground'}`}>{enabled ? 'Custom' : 'Auto'}</button>
        </div>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap">
        {colors.map((c, i) => (
          <label key={i} className="relative w-7 h-7 rounded-lg border border-border overflow-hidden cursor-pointer" style={{ background: c }}>
            <input type="color" value={c} onChange={e => { const next = [...colors]; next[i] = e.target.value; onChange(next); if (!enabled) onToggle(); }} className="absolute inset-0 opacity-0 cursor-pointer" />
          </label>
        ))}
        <button onClick={() => { onChange([...colors, '#ffffff']); if (!enabled) onToggle(); }} className="w-7 h-7 rounded-lg border border-dashed border-border text-muted-foreground flex items-center justify-center hover:bg-muted/50 transition text-xs">+</button>
        {colors.length > 1 && <button onClick={() => onChange(colors.slice(0, -1))} className="w-7 h-7 rounded-lg border border-dashed border-border text-muted-foreground flex items-center justify-center hover:bg-muted/50 transition text-xs">−</button>}
      </div>
    </div>
  );
}