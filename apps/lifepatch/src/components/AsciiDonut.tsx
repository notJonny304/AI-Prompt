import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Play, Pause, Maximize2, Minimize2, Shuffle, RotateCcw, Copy, Check, Hand,
  Mic, MicOff, Timer, Tv,
} from 'lucide-react';

// ---------- geometry ----------
type Pt = { x: number; y: number; z: number; nx: number; ny: number; nz: number; band?: number };
const TAU = Math.PI * 2;

function norm(x: number, y: number, z: number): [number, number, number] {
  const l = Math.sqrt(x * x + y * y + z * z) || 1;
  return [x / l, y / l, z / l];
}

function genTorus(tube: number, ring: number, du = 0.0129, dv = 0.0258): Pt[] {
  const pts: Pt[] = [];
  for (let u = 0; u < TAU; u += du) {
    const cu = Math.cos(u), su = Math.sin(u);
    for (let v = 0; v < TAU; v += dv) {
      const cv = Math.cos(v), sv = Math.sin(v);
      const r = ring + tube * cv;
      pts.push({ x: r * cu, y: r * su, z: tube * sv, nx: cv * cu, ny: cv * su, nz: sv });
    }
  }
  return pts;
}

function genSphere(
  rx: number, ry: number, rz: number,
  opts: { thetaMin?: number; thetaMax?: number; warp?: (theta: number, phi: number) => number; dphi?: number; dtheta?: number } = {}
): Pt[] {
  const { thetaMin = 0, thetaMax = Math.PI, warp, dphi = 0.0181, dtheta = 0.0207 } = opts;
  const pts: Pt[] = [];
  for (let theta = thetaMin; theta <= thetaMax; theta += dtheta) {
    const st = Math.sin(theta), ct = Math.cos(theta);
    for (let phi = 0; phi < TAU; phi += dphi) {
      const sp = Math.sin(phi), cp = Math.cos(phi);
      const bx = st * cp, by = st * sp, bz = ct;
      const r = warp ? warp(theta, phi) : 1;
      const [nx, ny, nz] = norm(bx / rx, by / ry, bz / rz);
      pts.push({ x: rx * r * bx, y: ry * r * by, z: rz * r * bz, nx, ny, nz });
    }
  }
  return pts;
}

function genCylinder(r: number, height: number, opts: { capTop?: boolean; capBottom?: boolean; dphi?: number; dz?: number } = {}): Pt[] {
  const { capTop = true, capBottom = true, dphi = 0.0181, dz = 0.0258 } = opts;
  const pts: Pt[] = [];
  const half = height / 2;
  for (let z = -half; z <= half; z += dz) {
    for (let phi = 0; phi < TAU; phi += dphi) {
      const cp = Math.cos(phi), sp = Math.sin(phi);
      pts.push({ x: r * cp, y: r * sp, z, nx: cp, ny: sp, nz: 0 });
    }
  }
  if (capTop || capBottom) {
    for (let rr = 0.05; rr <= r; rr += r / 12) {
      for (let phi = 0; phi < TAU; phi += dphi * 1.5) {
        const cp = Math.cos(phi), sp = Math.sin(phi);
        if (capTop) pts.push({ x: rr * cp, y: rr * sp, z: half, nx: 0, ny: 0, nz: 1 });
        if (capBottom) pts.push({ x: rr * cp, y: rr * sp, z: -half, nx: 0, ny: 0, nz: -1 });
      }
    }
  }
  return pts;
}

function genCone(rBase: number, height: number, opts: { apexAt?: 'top' | 'bottom'; capBase?: boolean; dphi?: number; dt?: number } = {}): Pt[] {
  const { apexAt = 'top', capBase = true, dphi = 0.0181, dt = 0.0129 } = opts;
  const pts: Pt[] = [];
  const half = height / 2;
  const slope = rBase / height;
  for (let t = 0; t <= 1; t += dt) {
    const r = rBase * (1 - t);
    const z = apexAt === 'top' ? -half + t * height : half - t * height;
    const nzSign = apexAt === 'top' ? slope : -slope;
    for (let phi = 0; phi < TAU; phi += dphi) {
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const [nx, ny, nz] = norm(cp, sp, nzSign);
      pts.push({ x: r * cp, y: r * sp, z, nx, ny, nz });
    }
  }
  if (capBase) {
    const baseZ = apexAt === 'top' ? -half : half;
    const nz = apexAt === 'top' ? -1 : 1;
    for (let rr = 0.05; rr <= rBase; rr += rBase / 10) {
      for (let phi = 0; phi < TAU; phi += dphi * 1.5) {
        pts.push({ x: rr * Math.cos(phi), y: rr * Math.sin(phi), z: baseZ, nx: 0, ny: 0, nz });
      }
    }
  }
  return pts;
}

function genCapsule(r: number, length: number, dphi = 0.0181): Pt[] {
  const bodyLen = Math.max(length - 2 * r, 0.05);
  const half = bodyLen / 2;
  const pts: Pt[] = [];
  for (let x = -half; x <= half; x += 0.023) {
    for (let phi = 0; phi < TAU; phi += dphi) {
      const cp = Math.cos(phi), sp = Math.sin(phi);
      pts.push({ x, y: r * cp, z: r * sp, nx: 0, ny: cp, nz: sp });
    }
  }
  for (const side of [1, -1]) {
    for (let theta = 0; theta <= Math.PI / 2; theta += 0.0207) {
      const ct = Math.cos(theta), st = Math.sin(theta);
      for (let phi = 0; phi < TAU; phi += dphi) {
        const cp = Math.cos(phi), sp = Math.sin(phi);
        pts.push({ x: side * (half + r * ct), y: r * st * cp, z: r * st * sp, nx: side * ct, ny: st * cp, nz: st * sp });
      }
    }
  }
  return pts;
}

function translate(pts: Pt[], dx: number, dy: number, dz: number): Pt[] {
  return pts.map(p => ({ ...p, x: p.x + dx, y: p.y + dy, z: p.z + dz }));
}
function tag(pts: Pt[], band: number): Pt[] {
  return pts.map(p => ({ ...p, band }));
}

type FoodKey = 'donut' | 'bagel' | 'onion' | 'orange' | 'egg' | 'cone' | 'can' | 'hotdog' | 'pizza' | 'burger' | 'cupcake' | 'sushi';

const FOODS: { key: FoodKey; label: string; build: () => Pt[] }[] = [
  { key: 'donut', label: 'Donut', build: () => genTorus(0.45, 1) },
  { key: 'bagel', label: 'Bagel', build: () => genTorus(0.62, 0.85) },
  { key: 'onion', label: 'Onion Ring', build: () => genTorus(0.16, 1.15) },
  { key: 'orange', label: 'Orange', build: () => genSphere(1, 1, 1) },
  { key: 'egg', label: 'Egg', build: () => genSphere(0.85, 0.85, 1.15, { warp: theta => 1 + 0.16 * Math.cos(theta) }) },
  {
    key: 'cone', label: 'Ice Cream', build: () => [
      ...genCone(0.75, 1.5, { apexAt: 'bottom', capBase: false }),
      ...translate(genSphere(0.85, 0.85, 0.85, { thetaMax: Math.PI / 1.7 }), 0, 0, 0.9),
    ],
  },
  { key: 'can', label: 'Soda Can', build: () => genCylinder(0.75, 2.1) },
  { key: 'hotdog', label: 'Hot Dog', build: () => genCapsule(0.55, 2.4) },
  { key: 'pizza', label: 'Pizza', build: () => genCylinder(1.35, 0.22) },
  {
    key: 'burger', label: 'Burger', build: () => [
      ...translate(genSphere(1.05, 1.05, 0.55, { thetaMin: Math.PI / 2 }), 0, 0, -0.35),
      ...translate(genCylinder(1, 0.3, { capTop: false, capBottom: false }), 0, 0, -0.05),
      ...translate(genCylinder(0.95, 0.28, { capTop: false, capBottom: false }), 0, 0, -0.35),
      ...translate(genSphere(1.05, 1.05, 0.65, { thetaMax: Math.PI / 2 }), 0, 0, 0.15),
    ],
  },
  {
    key: 'cupcake', label: 'Cupcake', build: () => [
      ...genCone(0.95, 1.1, { apexAt: 'bottom', capBase: true }),
      ...translate(genSphere(0.7, 0.7, 0.65, { warp: (_t, phi) => 1 + 0.06 * Math.cos(phi * 6) }), 0, 0, 1.1),
    ],
  },
  {
    key: 'sushi', label: 'Sushi Roll', build: () => [
      ...tag(genCylinder(1, 1.4, { capTop: false, capBottom: false }), 0),
      ...tag(genCylinder(0.55, 1.42), 1),
    ],
  },
];

// ---------- realistic per-food color model ----------
function hashNoise(x: number, y: number, z: number): number {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
}

const SPRINKLE_COLORS: [number, number, number][] = [
  [230, 60, 90], [250, 205, 55], [70, 175, 230], [110, 210, 120], [235, 235, 240],
];

function baseColorFor(shape: FoodKey, p: Pt): [number, number, number] {
  const n = hashNoise(p.x * 5.3, p.y * 5.3, p.z * 5.3 + (p.band ?? 0) * 11);
  switch (shape) {
    case 'donut': {
      const top = p.nz > 0.3;
      if (top) {
        if (n > 0.9) return SPRINKLE_COLORS[Math.floor(hashNoise(p.x * 19, p.y * 19, p.z * 19) * SPRINKLE_COLORS.length)];
        return [96, 56, 30];
      }
      return [216, 158, 84];
    }
    case 'bagel': {
      if (n > 0.9) return [236, 226, 190];
      return [200, 141, 74];
    }
    case 'onion': {
      const r = Math.sqrt(p.x * p.x + p.y * p.y);
      return r < 0.86 ? [255, 250, 236] : [227, 179, 96];
    }
    case 'orange': {
      const d = 0.88 + 0.14 * Math.sin(p.x * 22) * Math.cos(p.y * 22 + p.z * 10);
      return [Math.round(236 * d), Math.round(122 * d), Math.round(38 * d)];
    }
    case 'egg':
      return [249, 245, 233];
    case 'cone': {
      if (p.z < 0.55) {
        const grid = Math.sin(p.x * 11) * Math.sin((p.z + 1) * 11) > 0.25 ? 26 : 0;
        return [202 - grid, 152 - grid, 90 - grid];
      }
      return [253, 236, 214];
    }
    case 'can': {
      if (Math.abs(p.z) > 0.72) return [205, 205, 210];
      if (Math.abs(p.z) < 0.5) return [206, 34, 34];
      return [196, 196, 202];
    }
    case 'hotdog': {
      const ang = Math.atan2(p.z, p.y);
      const stripe = Math.sin(p.x * 5.2) * Math.cos(ang * 3) > 0.62;
      return stripe ? [92, 46, 26] : [176, 84, 56];
    }
    case 'pizza': {
      const r = Math.sqrt(p.x * p.x + p.y * p.y);
      if (r > 1.18) return [214, 163, 92];
      if (p.nz > 0.4) return n > 0.87 ? [178, 42, 36] : [244, 206, 110];
      return [232, 192, 122];
    }
    case 'burger': {
      if (p.z > 0.42) return [227, 176, 96];
      if (p.z > 0.1) return [102, 156, 64];
      if (p.z > -0.22) return [93, 57, 36];
      return [224, 170, 93];
    }
    case 'cupcake': {
      if (p.z < 1.05) {
        const stripe = Math.sin(Math.atan2(p.y, p.x) * 9) > 0;
        return stripe ? [226, 112, 132] : [246, 236, 226];
      }
      return [250, 226, 236];
    }
    case 'sushi': {
      if (p.band === 1) return [236, 122, 102];
      const r = Math.sqrt(p.x * p.x + p.y * p.y);
      return r > 0.93 ? [32, 46, 32] : [248, 248, 240];
    }
    default:
      return [200, 200, 200];
  }
}

// ---------- character ramps (10x+ symbol density) ----------
function buildBrailleRamp(): string {
  // all 256 Unicode braille patterns, sorted by dot count => a true 256-level density ramp
  const arr: { code: number; count: number }[] = [];
  for (let i = 0; i <= 0xff; i++) {
    let count = 0, v = i;
    while (v) { count += v & 1; v >>= 1; }
    arr.push({ code: 0x2800 + i, count });
  }
  arr.sort((a, b) => a.count - b.count || a.code - b.code);
  return arr.map(a => String.fromCodePoint(a.code)).join('');
}
const BRAILLE_RAMP = buildBrailleRamp();

type CharStyleKey = 'classic' | 'blocks' | 'binary' | 'dots' | 'letters' | 'scifi' | 'runes' | 'custom';

const CHAR_SETS: Record<Exclude<CharStyleKey, 'custom'>, string> = {
  classic: " .`'^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$",
  blocks: ' ·:+=░▒▓█▉▊▋▌▍▎▏',
  binary: ' 01lI|ioOcCxXzZ%@#',
  dots: BRAILLE_RAMP,
  letters: " .'`^\",:;Il!i><~+_-?][}{1)(|/tfjrxnuvczXYUJCLQOZmwqpkhao*#%@",
  scifi: ' ·⋅∙∘◦○◎◉◌◍●◆◇◈◊▪▫◧◨◩◪▲△▶▷►▻◄◀',
  runes: ' ᛫ᛁᛃᛄᛅᛆᛇᛈᛉᛊᛋᛌᛍᛎᛏᛐᛑᛒᛓᛔᛕᛖᛗᛘᛙᚠᚡᚢᚣᚤᚥᚦᚧᚨᚩᚪᚫᚬᚭᚮᚯᚰᚱᚲᚳᚴᚵᚶᚷᚸᚹᚺᚻᚼᚽᚾᚿᛀ',
};

type ColorMode = 'realistic' | 'solid' | 'rainbow' | 'depth' | 'grayscale';
type BgStyle = 'solid' | 'vignette' | 'grid';
type DetailKey = 'compact' | 'standard' | 'fine' | 'ultra';
type StyleFilter = 'none' | 'crt' | 'paper';

const DETAIL_PRESETS: Record<DetailKey, { cols: number; rows: number }> = {
  compact: { cols: 90, rows: 24 },
  standard: { cols: 140, rows: 38 },
  fine: { cols: 190, rows: 52 },
  ultra: { cols: 310, rows: 85 },
};

const THEMES: { name: string; hue: number; colorMode: ColorMode; charStyle: CharStyleKey; glow: number; bgColor: string }[] = [
  { name: 'Realistic', hue: 30, colorMode: 'realistic', charStyle: 'classic', glow: 0.15, bgColor: '#0c0c0e' },
  { name: 'Neon Mint', hue: 160, colorMode: 'solid', charStyle: 'classic', glow: 0.4, bgColor: '#0a0a0f' },
  { name: 'Cyberpunk', hue: 300, colorMode: 'rainbow', charStyle: 'blocks', glow: 0.6, bgColor: '#07020c' },
  { name: 'Sunset', hue: 24, colorMode: 'depth', charStyle: 'classic', glow: 0.35, bgColor: '#160a06' },
  { name: 'Ocean', hue: 198, colorMode: 'solid', charStyle: 'dots', glow: 0.3, bgColor: '#020814' },
  { name: 'Matrix', hue: 120, colorMode: 'solid', charStyle: 'binary', glow: 0.5, bgColor: '#000600' },
  { name: 'Amber Retro', hue: 38, colorMode: 'solid', charStyle: 'letters', glow: 0.2, bgColor: '#1a1206' },
  { name: 'Monochrome', hue: 0, colorMode: 'grayscale', charStyle: 'classic', glow: 0, bgColor: '#0a0a0a' },
  { name: 'Fire', hue: 15, colorMode: 'depth', charStyle: 'blocks', glow: 0.5, bgColor: '#120402' },
  { name: 'Runes', hue: 265, colorMode: 'solid', charStyle: 'runes', glow: 0.4, bgColor: '#0a0612' },
];

// ---------- keyframed demo timeline ----------
const TIMELINE = [
  { t: 0, camDist: 5, glow: 0.15, speedMul: 1 },
  { t: 4, camDist: 3.1, glow: 0.7, speedMul: 2.4 },
  { t: 8, camDist: 7.2, glow: 0.08, speedMul: 0.35 },
  { t: 12, camDist: 5, glow: 0.15, speedMul: 1 },
];
const TIMELINE_DURATION = TIMELINE[TIMELINE.length - 1].t;
function sampleTimeline(elapsedSec: number) {
  const t = elapsedSec % TIMELINE_DURATION;
  for (let i = 0; i < TIMELINE.length - 1; i++) {
    const a = TIMELINE[i], b = TIMELINE[i + 1];
    if (t >= a.t && t <= b.t) {
      const f = (t - a.t) / (b.t - a.t || 1);
      return {
        camDist: a.camDist + (b.camDist - a.camDist) * f,
        glow: a.glow + (b.glow - a.glow) * f,
        speedMul: a.speedMul + (b.speedMul - a.speedMul) * f,
      };
    }
  }
  return TIMELINE[0];
}

const DEFAULTS = {
  shapeKey: 'donut' as FoodKey,
  speedMs: 45,
  reverse: false,
  camDist: 5,
  lightAngle: 55,
  colorMode: 'realistic' as ColorMode,
  hue: 160,
  charStyle: 'classic' as CharStyleKey,
  customRamp: ' .:-=+*#%@',
  fontScale: 1,
  glow: 0.15,
  shine: 0.55,
  invert: false,
  bgStyle: 'solid' as BgStyle,
  bgColor: '#0c0c0e',
  trail: false,
  trailAmount: 0.15,
  autoCycle: false,
  autoRotate: true,
  detail: 'standard' as DetailKey,
  showHud: true,
  // depth & interaction
  parallax: true,
  parallaxAmount: 0.45,
  repulsion: true,
  repulsionStrength: 0.6,
  meshBlend: 0,
  // stylization
  styleFilter: 'none' as StyleFilter,
  cycleDensity: false,
  // animation & workflow
  audioSensitivity: 0.6,
  timelineEnabled: false,
};
type Settings = typeof DEFAULTS;

function SliderField({ label, value, min, max, step = 1, onChange, disabled, compact }: {
  label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; disabled?: boolean; compact?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-1 text-[10px] text-muted-foreground ${disabled ? 'opacity-40' : ''} ${compact ? 'w-32' : ''}`}>
      {label}
      <input type="range" min={min} max={max} step={step} value={value} disabled={disabled}
        onChange={e => onChange(parseFloat(e.target.value))} className="w-full accent-primary h-1" />
    </label>
  );
}

export default function AsciiDonut() {
  const [settings, setSettings] = useState<Settings>({ ...DEFAULTS });
  const [running, setRunning] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [hud, setHud] = useState({ label: '', fps: 0, angle: 0 });

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setSettings(s => ({ ...s, [key]: value }));

  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const settingsRef = useRef(settings);
  const runningRef = useRef(running);
  const audioEnabledRef = useRef(audioEnabled);
  const aRef = useRef(0);
  const bRef = useRef(0);
  const lumBufRef = useRef<Float32Array | null>(null);
  const specBufRef = useRef<Float32Array | null>(null);
  const oozBufRef = useRef<Float32Array | null>(null);
  const bandBufRef = useRef<Float32Array | null>(null);
  const depthBufRef = useRef<Float32Array | null>(null);
  const colRBufRef = useRef<Float32Array | null>(null);
  const colGBufRef = useRef<Float32Array | null>(null);
  const colBBufRef = useRef<Float32Array | null>(null);
  const dispXBufRef = useRef<Float32Array | null>(null);
  const dispYBufRef = useRef<Float32Array | null>(null);
  const velXBufRef = useRef<Float32Array | null>(null);
  const velYBufRef = useRef<Float32Array | null>(null);
  const lastFrameRef = useRef('');
  const frameCountRef = useRef(0);
  const rainbowPhaseRef = useRef(0);
  const rampPhaseRef = useRef(0);
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const cursorRef = useRef({ x: 0, y: 0, active: false });

  // audio graph refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioDataRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
  const audioStreamRef = useRef<MediaStream | null>(null);
  const audioLevelsRef = useRef({ bass: 0, treble: 0, vol: 0 });

  useEffect(() => { settingsRef.current = settings; }, [settings]);
  useEffect(() => { runningRef.current = running; }, [running]);
  useEffect(() => { audioEnabledRef.current = audioEnabled; }, [audioEnabled]);

  const points = useMemo(() => FOODS.find(f => f.key === settings.shapeKey)!.build(), [settings.shapeKey]);
  const { cols, rows } = DETAIL_PRESETS[settings.detail];

  // canvas sizing
  useEffect(() => {
    const el = containerRef.current, canvas = canvasRef.current;
    if (!el || !canvas) return;
    const resize = () => {
      const rect = el.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // fullscreen tracking
  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === containerRef.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  const toggleFullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else containerRef.current?.requestFullscreen();
  };

  // auto-cycle shapes
  useEffect(() => {
    if (!settings.autoCycle) return;
    const id = setInterval(() => {
      setSettings(s => {
        const idx = FOODS.findIndex(f => f.key === s.shapeKey);
        return { ...s, shapeKey: FOODS[(idx + 1) % FOODS.length].key };
      });
    }, 6000);
    return () => clearInterval(id);
  }, [settings.autoCycle]);

  // HUD (throttled, doesn't touch the render loop)
  useEffect(() => {
    if (!settings.showHud) return;
    const id = setInterval(() => {
      setHud({
        label: FOODS.find(f => f.key === settings.shapeKey)?.label ?? '',
        fps: frameCountRef.current * 2,
        angle: Math.round(((aRef.current * 180) / Math.PI) % 360),
      });
      frameCountRef.current = 0;
    }, 500);
    return () => clearInterval(id);
  }, [settings.showHud, settings.shapeKey]);

  // cleanup audio graph on unmount
  useEffect(() => () => {
    audioStreamRef.current?.getTracks().forEach(t => t.stop());
    audioCtxRef.current?.close().catch(() => {});
  }, []);

  const enableAudio = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioStreamRef.current = stream;
      const Ctx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx: AudioContext = new Ctx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.75;
      source.connect(analyser);
      audioCtxRef.current = ctx;
      analyserRef.current = analyser;
      audioDataRef.current = new Uint8Array(analyser.frequencyBinCount);
      setAudioError('');
      setAudioEnabled(true);
    } catch {
      setAudioError('Microphone unavailable or permission denied.');
    }
  };
  const disableAudio = () => {
    audioStreamRef.current?.getTracks().forEach(t => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    audioCtxRef.current = null; analyserRef.current = null; audioDataRef.current = null; audioStreamRef.current = null;
    audioLevelsRef.current = { bass: 0, treble: 0, vol: 0 };
    setAudioEnabled(false);
  };

  // renders the current rotation state to the canvas (does NOT advance rotation)
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const s = settingsRef.current;
    const cosA = Math.cos(aRef.current), sinA = Math.sin(aRef.current);
    const cosB = Math.cos(bRef.current), sinB = Math.sin(bRef.current);

    const n = cols * rows;
    if (!lumBufRef.current || lumBufRef.current.length !== n) {
      lumBufRef.current = new Float32Array(n);
      specBufRef.current = new Float32Array(n);
      oozBufRef.current = new Float32Array(n);
      bandBufRef.current = new Float32Array(n);
      depthBufRef.current = new Float32Array(n);
      colRBufRef.current = new Float32Array(n);
      colGBufRef.current = new Float32Array(n);
      colBBufRef.current = new Float32Array(n);
      dispXBufRef.current = new Float32Array(n);
      dispYBufRef.current = new Float32Array(n);
      velXBufRef.current = new Float32Array(n);
      velYBufRef.current = new Float32Array(n);
    }
    const lumBuf = lumBufRef.current, specBuf = specBufRef.current!, oozBuf = oozBufRef.current!;
    const bandBuf = bandBufRef.current!, depthBuf = depthBufRef.current!;
    const colRBuf = colRBufRef.current!, colGBuf = colGBufRef.current!, colBBuf = colBBufRef.current!;
    const dispXBuf = dispXBufRef.current!, dispYBuf = dispYBufRef.current!;
    const velXBuf = velXBufRef.current!, velYBuf = velYBufRef.current!;
    oozBuf.fill(0); lumBuf.fill(0); specBuf.fill(0);

    // timeline-driven overrides (camera zoom, rotation speed handled in tick, "luminescence" = glow)
    let camDist = s.camDist, glowAmt = s.glow;
    if (s.timelineEnabled) {
      const sample = sampleTimeline(performance.now() / 1000);
      camDist = sample.camDist;
      glowAmt = sample.glow;
    }

    // audio-reactive levels
    const audio = audioEnabledRef.current ? audioLevelsRef.current : { bass: 0, treble: 0, vol: 0 };
    glowAmt = Math.min(1, glowAmt + audio.vol * s.audioSensitivity * 0.7);
    const fontPulse = 1 + audio.bass * s.audioSensitivity * 0.35;

    // key light
    const lightRad = (s.lightAngle * Math.PI) / 180;
    let Lx = Math.cos(lightRad) * 0.75, Ly = 0.65, Lz = Math.sin(lightRad) * 0.75 - 0.7;
    const Llen = Math.sqrt(Lx * Lx + Ly * Ly + Lz * Lz) || 1;
    Lx /= Llen; Ly /= Llen; Lz /= Llen;

    // viewer sits along +z; half-vector for Blinn-Phong specular
    const Vx = 0, Vy = 0, Vz = 1;
    let Hx = Lx + Vx, Hy = Ly + Vy, Hz = Lz + Vz;
    const Hlen = Math.sqrt(Hx * Hx + Hy * Hy + Hz * Hz) || 1;
    Hx /= Hlen; Hy /= Hlen; Hz /= Hlen;

    const useRealistic = s.colorMode === 'realistic';
    const shapeKey = s.shapeKey;
    const baseOoz = 1 / camDist;

    const scaleX = cols * 0.75, scaleY = rows * 1.36;
    const halfCols = cols / 2, halfRows = rows / 2;

    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const y1 = p.y * cosA - p.z * sinA;
      const z1 = p.y * sinA + p.z * cosA;
      const x1 = p.x;
      const x2 = x1 * cosB - y1 * sinB;
      const y2 = x1 * sinB + y1 * cosB;
      let z2 = z1;

      // audio-reactive vertex displacement (subtle vibration driven by treble)
      if (audioEnabledRef.current && audio.treble > 0.01) {
        z2 += (hashNoise(p.x, p.y, p.z) - 0.5) * audio.treble * s.audioSensitivity * 0.5;
      }

      let ooz = 1 / (camDist + z2);
      if (ooz <= 0) continue;

      // depth parallax: exaggerate the natural perspective so near geometry pops
      // forward and far geometry recedes more than a plain projection would show
      const oozUsed = s.parallax ? baseOoz + (ooz - baseOoz) * (1 + s.parallaxAmount * 3) : ooz;

      const sx = (halfCols + scaleX * oozUsed * x2) | 0;
      const sy = (halfRows - scaleY * oozUsed * y2) | 0;
      if (sx < 0 || sx >= cols || sy < 0 || sy >= rows) continue;
      const idx = sy * cols + sx;
      if (ooz <= oozBuf[idx]) continue;

      const ny1 = p.ny * cosA - p.nz * sinA;
      const nz1 = p.ny * sinA + p.nz * cosA;
      const nx1 = p.nx;
      const nx2 = nx1 * cosB - ny1 * sinB;
      const ny2 = nx1 * sinB + ny1 * cosB;
      const nz2 = nz1;

      const dot = Lx * nx2 + Ly * ny2 + Lz * nz2;
      const diff = Math.max(0, dot);
      // fresnel-ish rim term: brighten silhouette edges facing away from the viewer
      const facing = Math.max(0, Math.min(1, nz2));
      const rim = Math.pow(1 - facing, 2.5) * 0.22;
      let t = 0.1 + 0.78 * diff + rim;
      if (t > 1) t = 1;

      const specDot = nx2 * Hx + ny2 * Hy + nz2 * Hz;
      const spec = Math.pow(Math.max(0, specDot), 26);

      oozBuf[idx] = ooz;
      lumBuf[idx] = t;
      specBuf[idx] = spec;
      bandBuf[idx] = p.band ?? 0;
      depthBuf[idx] = z2;
      if (useRealistic) {
        const [br, bg, bb] = baseColorFor(shapeKey, p);
        colRBuf[idx] = br; colGBuf[idx] = bg; colBBuf[idx] = bb;
      }
    }

    const W = canvas.width, H = canvas.height;
    if (s.trail) { ctx.fillStyle = `rgba(0,0,0,${s.trailAmount})`; ctx.fillRect(0, 0, W, H); }
    else ctx.clearRect(0, 0, W, H);

    const cellW = W / cols, cellH = H / rows;
    ctx.font = `${Math.max(4, cellH * 0.92 * s.fontScale * fontPulse)}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const palette = s.charStyle === 'custom' ? (s.customRamp.length > 1 ? s.customRamp : ' .:*#@') : CHAR_SETS[s.charStyle];
    rainbowPhaseRef.current = (rainbowPhaseRef.current + 0.9) % 360;
    let frameStr = '';
    const glowAllowed = cols * rows < 12000;

    // cursor repulsion spring constants
    const cx = cursorRef.current.x, cy = cursorRef.current.y, cursorActive = s.repulsion && cursorRef.current.active;
    const repelRadius = Math.min(W, H) * 0.2 * (0.4 + s.repulsionStrength);
    const springK = 0.2, damping = 0.75;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const idx = row * cols + col;
        let t = lumBuf[idx];
        if (t <= 0) { frameStr += ' '; continue; }
        if (s.invert) t = 1 - t;

        let ci = Math.round(t * (palette.length - 1));
        if (s.cycleDensity) {
          const shimmer = Math.sin(rampPhaseRef.current * 0.05 + col * 0.3 + row * 0.5) * (palette.length * 0.05);
          ci += Math.round(shimmer);
        }
        ci = Math.min(palette.length - 1, Math.max(0, ci));
        const ch = palette[ci];
        frameStr += ch;

        // ---- cell center + cursor repulsion physics (spring-back) ----
        const baseX = col * cellW + cellW / 2, baseY = row * cellH + cellH / 2;
        let targetX = 0, targetY = 0;
        if (cursorActive) {
          const dx = baseX - cx, dy = baseY - cy;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          if (dist < repelRadius) {
            const force = (1 - dist / repelRadius) * repelRadius * 0.9 * s.repulsionStrength;
            targetX = (dx / dist) * force;
            targetY = (dy / dist) * force;
          }
        }
        velXBuf[idx] = (velXBuf[idx] + (targetX - dispXBuf[idx]) * springK) * damping;
        velYBuf[idx] = (velYBuf[idx] + (targetY - dispYBuf[idx]) * springK) * damping;
        dispXBuf[idx] += velXBuf[idx];
        dispYBuf[idx] += velYBuf[idx];
        const drawX = baseX + dispXBuf[idx], drawY = baseY + dispYBuf[idx];

        const specAmt = specBuf[idx] * s.shine;
        let color: string;

        if (useRealistic) {
          const ambient = 0.32;
          const shade = ambient + (1 - ambient) * t;
          let r = colRBuf[idx] * shade, g = colGBuf[idx] * shade, b = colBBuf[idx] * shade;
          r += specAmt * 255; g += specAmt * 255; b += specAmt * 255;
          r = Math.min(255, r); g = Math.min(255, g); b = Math.min(255, b);
          color = `rgb(${r | 0},${g | 0},${b | 0})`;
        } else {
          let hue = s.hue;
          if (s.colorMode === 'rainbow') hue = rainbowPhaseRef.current;
          else if (s.colorMode === 'depth') hue = s.hue + Math.min(1, Math.max(0, (depthBuf[idx] + 1.4) / 2.8)) * 110;
          if (bandBuf[idx] === 1) hue += 45;

          let light = s.colorMode === 'grayscale' ? 12 + t * 70 : 24 + t * 56;
          light = Math.min(94, light + specAmt * 46);
          const sat = s.colorMode === 'grayscale' ? 0 : Math.max(30, 72 - specAmt * 40);
          color = s.colorMode === 'grayscale' ? `hsl(0,0%,${light}%)` : `hsl(${hue % 360},${sat}%,${light}%)`;
        }

        // ---- live mesh <-> ascii blend ----
        if (s.meshBlend > 0) {
          ctx.globalAlpha = s.meshBlend;
          ctx.fillStyle = color;
          const pad = cellW * 0.08;
          ctx.fillRect(drawX - cellW / 2 + pad, drawY - cellH / 2 + pad, cellW - 2 * pad, cellH - 2 * pad);
          ctx.globalAlpha = 1;
        }
        if (s.meshBlend < 1) {
          ctx.globalAlpha = Math.min(1, (1 - s.meshBlend) * 1.3 + 0.12);
          ctx.fillStyle = color;
          ctx.shadowBlur = glowAmt > 0 && glowAllowed ? glowAmt * 10 : 0;
          if (glowAmt > 0 && glowAllowed) ctx.shadowColor = color;
          ctx.fillText(ch, drawX, drawY);
          ctx.globalAlpha = 1;
          ctx.shadowBlur = 0;
        }
      }
      frameStr += '\n';
    }
    lastFrameRef.current = frameStr;
    frameCountRef.current += 1;

    // ---- post-processing style filters ----
    if (s.styleFilter === 'crt') {
      ctx.save();
      ctx.globalAlpha = 0.16;
      ctx.fillStyle = '#000000';
      const lineStep = Math.max(2, Math.round(cellH / 3));
      for (let y = 0; y < H; y += lineStep) ctx.fillRect(0, y, W, 1);
      ctx.restore();
      const grad = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, H * 0.78);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(1, 'rgba(0,0,0,0.55)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);
      const flicker = Math.max(0, 0.05 * Math.sin(performance.now() * 0.02));
      ctx.fillStyle = `rgba(140,255,190,${flicker})`;
      ctx.fillRect(0, 0, W, H);
    } else if (s.styleFilter === 'paper') {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#efe6d0';
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
      ctx.save();
      ctx.globalAlpha = 0.05;
      for (let i = 0; i < 260; i++) {
        const gx = Math.random() * W, gy = Math.random() * H;
        ctx.fillStyle = Math.random() > 0.5 ? '#000' : '#fff';
        ctx.fillRect(gx, gy, 1.4, 1.4);
      }
      ctx.restore();
    }
  }, [points, cols, rows]);

  // advances rotation (when auto-rotating and not being dragged) then renders
  const tick = useCallback(() => {
    const s = settingsRef.current;

    if (audioEnabledRef.current && analyserRef.current && audioDataRef.current) {
      analyserRef.current.getByteFrequencyData(audioDataRef.current);
      const data = audioDataRef.current;
      const len = data.length;
      const bassBins = Math.max(1, Math.floor(len * 0.15));
      const trebStart = Math.floor(len * 0.7);
      let bassSum = 0, trebSum = 0, total = 0;
      for (let i = 0; i < len; i++) {
        total += data[i];
        if (i < bassBins) bassSum += data[i];
        if (i >= trebStart) trebSum += data[i];
      }
      audioLevelsRef.current = {
        bass: bassSum / (bassBins * 255),
        treble: trebSum / ((len - trebStart) * 255 || 1),
        vol: total / (len * 255),
      };
    }

    let speedMul = 1;
    if (s.timelineEnabled) speedMul = sampleTimeline(performance.now() / 1000).speedMul;

    if (s.autoRotate && runningRef.current && !isDraggingRef.current) {
      const dir = s.reverse ? -1 : 1;
      aRef.current += 0.045 * dir * speedMul;
      bRef.current += 0.021 * dir * speedMul;
    }
    rampPhaseRef.current += 1;
    renderFrame();
  }, [renderFrame]);

  useEffect(() => {
    // the interval always runs so interactive effects (repulsion, audio, CRT flicker,
    // timeline, mesh blend) keep animating even while rotation is paused
    const id = setInterval(tick, settings.speedMs);
    return () => clearInterval(id);
  }, [settings.speedMs, tick]);

  // re-render immediately whenever visual settings change
  useEffect(() => { renderFrame(); }, [renderFrame, settings]);

  // ---- pointer interaction: drag-to-rotate + cursor repulsion tracking ----
  const updateCursorFromEvent = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width, scaleY = canvas.height / rect.height;
    cursorRef.current = { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY, active: true };
  };
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    setIsDragging(true);
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    updateCursorFromEvent(e);
    (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
  };
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    updateCursorFromEvent(e);
    if (isDraggingRef.current) {
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      bRef.current += dx * 0.012;
      aRef.current -= dy * 0.012;
    }
    renderFrame();
  };
  const endDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
    setIsDragging(false);
    cursorRef.current.active = false;
    try { (e.target as HTMLCanvasElement).releasePointerCapture(e.pointerId); } catch {}
  };

  const randomize = () => {
    const food = FOODS[Math.floor(Math.random() * FOODS.length)];
    const theme = THEMES[Math.floor(Math.random() * THEMES.length)];
    setSettings(s => ({
      ...s, shapeKey: food.key, hue: theme.hue, colorMode: theme.colorMode,
      charStyle: theme.charStyle, glow: theme.glow, bgColor: theme.bgColor,
      lightAngle: Math.floor(Math.random() * 360),
    }));
  };
  const resetAll = () => { setSettings({ ...DEFAULTS }); aRef.current = 0; bRef.current = 0; };
  const applyTheme = (t: typeof THEMES[number]) =>
    setSettings(s => ({ ...s, hue: t.hue, colorMode: t.colorMode, charStyle: t.charStyle, glow: t.glow, bgColor: t.bgColor }));
  const copyFrame = async () => {
    try { await navigator.clipboard.writeText(lastFrameRef.current); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {}
  };

  const containerBg: React.CSSProperties =
    settings.bgStyle === 'grid'
      ? { backgroundColor: settings.bgColor, backgroundImage: 'linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)', backgroundSize: '22px 22px' }
      : settings.bgStyle === 'vignette'
      ? { background: `radial-gradient(ellipse at center, ${settings.bgColor}dd 0%, #000000 85%)` }
      : { backgroundColor: settings.bgColor };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={() => setRunning(r => !r)}
          className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
          {running ? <><Pause className="w-3 h-3" /> Pause</> : <><Play className="w-3 h-3" /> Play</>}
        </button>
        <button onClick={() => set('autoRotate', !settings.autoRotate)}
          className={`px-3 py-2 rounded-lg text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5 ${settings.autoRotate ? 'bg-secondary text-secondary-foreground' : 'bg-primary/20 text-primary border border-primary'}`}>
          <Hand className="w-3 h-3" /> {settings.autoRotate ? 'Auto-rotate' : 'Manual'}
        </button>
        <button onClick={toggleFullscreen}
          className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
          {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />} {isFullscreen ? 'Exit' : 'Fullscreen'}
        </button>
        <button onClick={randomize}
          className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
          <Shuffle className="w-3 h-3" /> Randomize
        </button>
        <button onClick={resetAll}
          className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
          <RotateCcw className="w-3 h-3" /> Reset
        </button>
        <button onClick={copyFrame}
          className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />} {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {FOODS.map(f => (
          <button key={f.key} onClick={() => set('shapeKey', f.key)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${settings.shapeKey === f.key ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted/40 text-muted-foreground border-border hover:bg-muted'}`}>
            {f.label}
          </button>
        ))}
      </div>

      <div ref={containerRef} className="relative rounded-xl border border-border overflow-hidden"
        style={{ height: isFullscreen ? '100vh' : 340, ...containerBg }}>
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full touch-none select-none"
          style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          onPointerCancel={endDrag}
        />
        {settings.showHud && (
          <div className="absolute top-2 left-2 text-[10px] font-mono text-white/60 pointer-events-none leading-tight">
            <div>{hud.label}</div>
            <div>{hud.fps} fps · {hud.angle}°{isDragging ? ' · dragging' : ''}</div>
          </div>
        )}
        <div className="absolute bottom-2 right-2 text-[10px] font-mono text-white/40 pointer-events-none">
          drag to rotate · hover to repel
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Appearance</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground">
            Theme
            <select defaultValue="" onChange={e => { const t = THEMES.find(t => t.name === e.target.value); if (t) applyTheme(t); }}
              className="bg-muted/40 border border-border rounded-md px-1.5 py-1 text-[11px] text-foreground">
              <option value="" disabled>Choose…</option>
              {THEMES.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground">
            Color Mode
            <select value={settings.colorMode} onChange={e => set('colorMode', e.target.value as ColorMode)}
              className="bg-muted/40 border border-border rounded-md px-1.5 py-1 text-[11px] text-foreground">
              <option value="realistic">Realistic Color</option>
              <option value="solid">Solid</option>
              <option value="rainbow">Rainbow</option>
              <option value="depth">Depth Gradient</option>
              <option value="grayscale">Grayscale</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground">
            Characters
            <select value={settings.charStyle} onChange={e => set('charStyle', e.target.value as CharStyleKey)}
              className="bg-muted/40 border border-border rounded-md px-1.5 py-1 text-[11px] text-foreground">
              <option value="classic">Classic (70-level)</option>
              <option value="blocks">Blocks</option>
              <option value="binary">Binary/Digital</option>
              <option value="dots">Braille (256-level)</option>
              <option value="letters">Letters</option>
              <option value="scifi">Sci-fi Symbols</option>
              <option value="runes">Runes</option>
              <option value="custom">Custom…</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground">
            Background
            <select value={settings.bgStyle} onChange={e => set('bgStyle', e.target.value as BgStyle)}
              className="bg-muted/40 border border-border rounded-md px-1.5 py-1 text-[11px] text-foreground">
              <option value="solid">Solid</option>
              <option value="vignette">Vignette</option>
              <option value="grid">Grid</option>
            </select>
          </label>
        </div>

        {settings.charStyle === 'custom' && (
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground mt-2">
            Custom ramp (light → dark)
            <input type="text" value={settings.customRamp} onChange={e => set('customRamp', e.target.value)}
              className="bg-muted/40 border border-border rounded-md px-2 py-1 text-[12px] text-foreground font-mono"
              placeholder=" .:-=+*#%@" />
          </label>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-3">
          <SliderField label="Hue" value={settings.hue} min={0} max={360} onChange={v => set('hue', v)}
            disabled={settings.colorMode === 'rainbow' || settings.colorMode === 'grayscale' || settings.colorMode === 'realistic'} />
          <SliderField label="Font Size" value={settings.fontScale} min={0.6} max={1.6} step={0.05} onChange={v => set('fontScale', v)} />
          <SliderField label="Glow" value={settings.glow} min={0} max={1} step={0.05} onChange={v => set('glow', v)} />
          <SliderField label="Shine" value={settings.shine} min={0} max={1} step={0.05} onChange={v => set('shine', v)} />
        </div>
        <div className="mt-2">
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <input type="checkbox" checked={settings.invert} onChange={e => set('invert', e.target.checked)} className="accent-primary" /> Invert shading
          </label>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Depth &amp; Interaction</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SliderField label="Parallax" value={settings.parallaxAmount} min={0} max={1} step={0.05} onChange={v => set('parallaxAmount', v)} disabled={!settings.parallax} />
          <SliderField label="Repulsion" value={settings.repulsionStrength} min={0} max={1} step={0.05} onChange={v => set('repulsionStrength', v)} disabled={!settings.repulsion} />
          <SliderField label="Mesh ↔ ASCII" value={settings.meshBlend} min={0} max={1} step={0.02} onChange={v => set('meshBlend', v)} />
        </div>
        <div className="flex flex-wrap gap-4 mt-2">
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <input type="checkbox" checked={settings.parallax} onChange={e => set('parallax', e.target.checked)} className="accent-primary" /> Depth parallax
          </label>
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <input type="checkbox" checked={settings.repulsion} onChange={e => set('repulsion', e.target.checked)} className="accent-primary" /> Cursor repulsion
          </label>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Stylization</p>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground">
            Style Filter
            <select value={settings.styleFilter} onChange={e => set('styleFilter', e.target.value as StyleFilter)}
              className="bg-muted/40 border border-border rounded-md px-1.5 py-1 text-[11px] text-foreground">
              <option value="none">None</option>
              <option value="crt">CRT Monitor</option>
              <option value="paper">Textured Paper</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground mt-4">
            <input type="checkbox" checked={settings.cycleDensity} onChange={e => set('cycleDensity', e.target.checked)} className="accent-primary" /> Dynamic density shimmer
          </label>
          {settings.styleFilter === 'crt' && <Tv className="w-3.5 h-3.5 text-muted-foreground mt-4" />}
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Motion</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <SliderField label="Speed" value={200 - settings.speedMs} min={10} max={190} onChange={v => set('speedMs', 200 - v)} />
          <SliderField label="Zoom" value={settings.camDist} min={2.5} max={9} step={0.1} onChange={v => set('camDist', v)} disabled={settings.timelineEnabled} />
          <SliderField label="Light Angle" value={settings.lightAngle} min={0} max={360} onChange={v => set('lightAngle', v)} />
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground mt-4">
            <input type="checkbox" checked={settings.reverse} onChange={e => set('reverse', e.target.checked)} className="accent-primary" /> Reverse
          </label>
        </div>
        <div className="flex flex-wrap items-center gap-4 mt-3">
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <input type="checkbox" checked={settings.trail} onChange={e => set('trail', e.target.checked)} className="accent-primary" /> Trail
          </label>
          {settings.trail && (
            <SliderField label="Trail Fade" value={settings.trailAmount} min={0.05} max={0.4} step={0.01} onChange={v => set('trailAmount', v)} compact />
          )}
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <input type="checkbox" checked={settings.autoCycle} onChange={e => set('autoCycle', e.target.checked)} className="accent-primary" /> Auto-cycle
          </label>
          <label className="flex items-center gap-2 text-[10px] text-muted-foreground">
            <input type="checkbox" checked={settings.showHud} onChange={e => set('showHud', e.target.checked)} className="accent-primary" /> HUD
          </label>
          <label className="flex flex-col gap-1 text-[10px] text-muted-foreground">
            Detail
            <select value={settings.detail} onChange={e => set('detail', e.target.value as DetailKey)}
              className="bg-muted/40 border border-border rounded-md px-1.5 py-1 text-[11px] text-foreground">
              <option value="compact">Compact</option>
              <option value="standard">Standard</option>
              <option value="fine">Fine</option>
              <option value="ultra">Ultra (15x)</option>
            </select>
          </label>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-medium text-muted-foreground mb-1.5">Animation &amp; Workflow</p>
        <div className="flex flex-wrap items-center gap-3">
          {!audioEnabled ? (
            <button onClick={enableAudio}
              className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
              <Mic className="w-3 h-3" /> Enable Audio-Reactive
            </button>
          ) : (
            <button onClick={disableAudio}
              className="px-3 py-2 rounded-lg bg-primary/20 text-primary border border-primary text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5">
              <MicOff className="w-3 h-3" /> Disable Audio
            </button>
          )}
          <SliderField label="Audio Sensitivity" value={settings.audioSensitivity} min={0} max={1.5} step={0.05} onChange={v => set('audioSensitivity', v)} disabled={!audioEnabled} compact />
          <button onClick={() => set('timelineEnabled', !settings.timelineEnabled)}
            className={`px-3 py-2 rounded-lg text-xs font-medium hover:brightness-110 transition flex items-center gap-1.5 ${settings.timelineEnabled ? 'bg-primary/20 text-primary border border-primary' : 'bg-secondary text-secondary-foreground'}`}>
            <Timer className="w-3 h-3" /> {settings.timelineEnabled ? 'Timeline: On' : 'Timeline: Off'}
          </button>
        </div>
        {audioError && <p className="text-[10px] text-destructive mt-1">{audioError}</p>}
        <p className="text-[10px] text-muted-foreground mt-1">
          {settings.timelineEnabled
            ? 'Playing a 12s keyframed loop: camera zoom, rotation speed, and glow are animated automatically.'
            : 'Audio-reactive mode maps mic volume to glow, bass to font pulse, and treble to subtle vertex jitter.'}
        </p>
      </div>

      <p className="text-[10px] text-muted-foreground">
        12 ASCII foods, sampled ~15x denser, with real food colors, Blinn-Phong shading, true per-vertex depth parallax,
        cursor-repulsion physics, a live mesh↔ASCII morph, CRT/paper post-processing, shimmering density cycling,
        swappable glyph sets (including a full 256-level braille ramp), audio reactivity, and a keyframed camera timeline.
        Drag the canvas to spin it yourself.
      </p>
    </div>
  );
}