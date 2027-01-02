import type { Crop, Imf } from './imagefx';
export const uid = () => Math.random().toString(36).slice(2, 10);

export type Fill = { kind: 'solid' | 'linear' | 'radial'; a: string; b: string; angle: number };
export const solid = (a: string): Fill => ({ kind: 'solid', a, b: a, angle: 135 });
export const grad = (a: string, b: string, angle = 135): Fill => ({ kind: 'linear', a, b, angle });

export const SHAPES = ['rect', 'ellipse', 'triangle', 'diamond', 'star', 'hexagon', 'heart', 'arrow', 'line', 'bubble'] as const;
export type ShapeKind = (typeof SHAPES)[number];
export type ElType = 'text' | 'image' | 'path' | ShapeKind;

export const ANIMS = [
  ['none', 'None'], ['fade', 'Fade in'], ['slideUp', 'Slide up'], ['slideDown', 'Slide down'], ['slideLeft', 'Slide from right'],
  ['slideRight', 'Slide from left'], ['zoomIn', 'Zoom in'], ['zoomOut', 'Zoom out'], ['pop', 'Pop'], ['spin', 'Spin in'],
  ['flip', 'Flip'], ['drop', 'Bounce drop'], ['typewriter', 'Typewriter'], ['blurIn', 'Blur in'], ['rise', 'Rise & tilt'],
  ['pulse', 'Pulse (loop)'], ['float', 'Float (loop)'], ['wiggle', 'Wiggle (loop)'], ['spinLoop', 'Rotate (loop)'],
  ['unfold', 'Unfold'], ['skewIn', 'Skew in'], ['rollIn', 'Roll in'], ['lightSpeed', 'Light speed'], ['swingIn', 'Swing in'], ['tada', 'Tada'], ['flyIn', 'Fly in (3D)'],
  ['blink', 'Blink (loop)'], ['shake', 'Shake (loop)'], ['glitch', 'Glitch (loop)'], ['jelly', 'Jelly (loop)'], ['heartbeat', 'Heartbeat (loop)'],
  ['sway', 'Sway (loop)'], ['orbit', 'Orbit (loop)'], ['flicker', 'Flicker (loop)'], ['breathe', 'Breathe (loop)'],
  ['wipeRight', 'Wipe reveal →'], ['wipeDown', 'Wipe reveal ↓'], ['wipeUp', 'Wipe reveal ↑'], ['iris', 'Iris reveal'], ['spiralIn', 'Spiral in'], ['slingshot', 'Slingshot'], ['rubber', 'Rubber band'], ['focusIn', 'Focus pull'], ['developIn', 'Photo develop'], ['hinge', 'Swing down'], ['dropSpin', 'Drop & spin'],
  ['kenBurns', 'Ken Burns zoom (loop)'], ['bobble', 'Bobble (loop)'], ['pendulum', 'Pendulum (loop)'], ['flipLoop', 'Coin flip (loop)'], ['tiltLoop', '3D tilt (loop)'], ['hueCycle', 'Color cycle (loop)'], ['bounceLoop', 'Bounce (loop)'], ['zoomPulse', 'Zoom pulse (loop)'], ['drift', 'Drift (loop)'], ['strobe', 'Strobe glow (loop)'],
] as const;

export const TEXT_ANIMS = [
  ['none', 'None'], ['letterFade', 'Letters fade in'], ['letterRise', 'Letters rise'], ['letterDrop', 'Letters drop'], ['letterPop', 'Letters pop'],
  ['letterSpin', 'Letters spin'], ['letterBlur', 'Letters unblur'], ['letterFlip', 'Letters flip'], ['scramble', 'Decode / scramble'], ['wordSlide', 'Words slide in'],
  ['wave', 'Wave (loop)'], ['jiggle', 'Jiggle (loop)'], ['rainbow', 'Rainbow (loop)'], ['shimmer', 'Shimmer (loop)'], ['bounceLoop', 'Bouncing letters (loop)'],
] as const;
export type TextAnimId = (typeof TEXT_ANIMS)[number][0];

export const TEXT_FX = [
  ['none', 'None'], ['outline', 'Outline'], ['hollow', 'Hollow'], ['neon', 'Neon'], ['shadow3d', '3D'], ['long', 'Long shadow'], ['retro', 'Retro'],
  ['soft', 'Soft shadow'], ['echo', 'Echo'], ['glitch', 'Glitch'], ['highlight', 'Highlighter'], ['chrome', 'Chrome'], ['fire', 'Fire'], ['emboss', 'Emboss'],
] as const;
export type TextFxId = (typeof TEXT_FX)[number][0];
export type AnimId = (typeof ANIMS)[number][0];

export type El = {
  id: string; type: ElType; x: number; y: number; w: number; h: number; rot: number; opacity: number;
  fill: Fill; stroke: string; strokeW: number; radius: number;
  text: string; font: string; size: number; weight: number; italic: boolean; align: 'left' | 'center' | 'right'; color: string; gradText: boolean; spacing: number;
  src: string; d?: string; vw?: number; vh?: number;
  anim: AnimId; delay: number; dur: number;
  textFx?: TextFxId; fxColor?: string; fxAmt?: number; textAnim?: TextAnimId; tDelay?: number; tDur?: number; tStagger?: number;
  shadow: number; glow: number; blur: number; locked?: boolean;
  imf?: Imf; crop?: Crop; mask?: string; elName?: string; group?: string;
};

export const SHADES = ['none', 'tint', 'vignette', 'gradient', 'duotone', 'noir', 'sepia', 'vivid', 'dream'] as const;
export type Shade = { kind: (typeof SHADES)[number]; color: string; amount: number };
export const TRANSITIONS = ['none', 'fade', 'slideLeft', 'slideRight', 'slideUp', 'slideDown', 'push', 'zoom', 'zoomOut', 'wipe', 'circle', 'diamond', 'flip', 'cube', 'blur', 'spin'] as const;
export const EASES = ['smooth', 'snappy', 'bouncy', 'linear'] as const;
export type Ease = (typeof EASES)[number];
export type Transition = (typeof TRANSITIONS)[number];

export type Scene = { id: string; bg: Fill; bgImg: string; els: El[]; dur: number; transition: Transition; trDur?: number; trEase?: Ease; shade: Shade; notes: string };

export const FONTS = [
  // Core modern sans
  'Inter', 'Geist', 'Plus Jakarta Sans', 'Space Grotesk', 'Outfit', 'Sora', 'Manrope', 'DM Sans', 'Montserrat', 'Poppins',
  'Roboto', 'Open Sans', 'Lato', 'Work Sans', 'Figtree', 'Urbanist', 'Karla', 'Rubik', 'Barlow', 'Archivo', 'Fira Sans',
  'Source Sans 3', 'IBM Plex Sans', 'Nunito Sans', 'Mulish', 'Raleway', 'Jost', 'Lexend', 'Instrument Sans', 'Onest',
  // Distinct serif families
  'Playfair Display', 'Fraunces', 'DM Serif Display', 'Cormorant Garamond', 'Lora', 'Merriweather', 'Roboto Slab',
  'Source Serif 4', 'IBM Plex Serif', 'Libre Baskerville', 'Crimson Text', 'Bodoni Moda', 'Bitter', 'Spectral',
  'Cardo', 'EB Garamond', 'Gloock', 'Young Serif', 'DM Serif Text', 'Newsreader', 'Literata', 'Alegreya', 'Vollkorn',
  'Prata', 'Cinzel', 'Instrument Serif', 'Brygada 1918', 'Zilla Slab', 'Arvo', 'Bree Serif', 'Rokkitt',
  // Strong display and condensed
  'Bebas Neue', 'Anton', 'Oswald', 'Righteous', 'Abril Fatface', 'Syne', 'Orbitron', 'Archivo Black', 'Bungee',
  'Black Ops One', 'Russo One', 'Teko', 'Exo 2', 'Rajdhani', 'Audiowide', 'Chakra Petch', 'Michroma',
  'Press Start 2P', 'Unbounded', 'League Spartan', 'Fjalla One', 'Alfa Slab One', 'Passion One', 'Bowlby One SC',
  'Lilita One', 'Fredoka', 'Baloo 2', 'Concert One', 'Climate Crisis', 'Monoton', 'Shrikhand', 'Titan One',
  // Handwriting and script
  'Pacifico', 'Caveat', 'Lobster', 'Permanent Marker', 'Satisfy', 'Great Vibes', 'Dancing Script', 'Allura',
  'Sacramento', 'Patrick Hand', 'Kalam', 'Amatic SC', 'Shadows Into Light', 'Indie Flower', 'Rock Salt',
  'Ballet', 'Cookie', 'Courgette', 'Italianno', 'Marck Script', 'Style Script', 'Zeyada',
  // Monospace and technical
  'JetBrains Mono', 'DM Mono', 'IBM Plex Mono', 'Space Mono', 'Inconsolata', 'Fira Code', 'Share Tech Mono', 'Sono',
] as const;
const fontFamilies = [...new Set(FONTS)];
// Split requests into small, valid CSS2 batches. Request each family's default face
// so one family with a different weight axis cannot invalidate the entire batch.
export const FONTS_HREFS = Array.from({ length: Math.ceil(fontFamilies.length / 18) }, (_, i) => {
  const chunk = fontFamilies.slice(i * 18, (i + 1) * 18);
  const params = chunk.map(f => `family=${encodeURIComponent(f).replace(/%20/g, '+')}`).join('&');
  return `https://fonts.googleapis.com/css2?${params}&display=swap`;
});

export function makeEl(type: ElType, at: { x: number; y: number }, extra: Partial<El> = {}): El {
  const isText = type === 'text';
  const base: El = {
    id: uid(), type, x: at.x, y: at.y, w: isText ? 420 : type === 'line' ? 300 : 200, h: isText ? 70 : type === 'line' ? 20 : 200, rot: 0, opacity: 1,
    fill: solid(type === 'line' ? '#f2f3f7' : '#5ef0ff'), stroke: '#000000', strokeW: 0, radius: type === 'rect' ? 16 : 0,
    text: isText ? 'Double-click to edit' : '', font: 'Plus Jakarta Sans', size: isText ? 44 : 28, weight: isText ? 700 : 600, italic: false,
    align: isText ? 'left' : 'center', color: isText ? '#f2f3f7' : '#0a0b10', gradText: false, spacing: 0,
    src: '', anim: 'none', delay: 0, dur: 0.8, shadow: 0, glow: 0, blur: 0,
  };
  return { ...base, ...extra };
}

export function makeScene(extra: Partial<Scene> = {}): Scene {
  return { id: uid(), bg: solid('#0d0f17'), bgImg: '', els: [], dur: 3, transition: 'fade', shade: { kind: 'none', color: '#000000', amount: 0.4 }, notes: '', ...extra };
}

export function fillCss(f: Fill) {
  if (f.kind === 'solid') return f.a;
  if (f.kind === 'radial') return `radial-gradient(circle at center, ${f.a}, ${f.b})`;
  return `linear-gradient(${f.angle}deg, ${f.a}, ${f.b})`;
}

export function rgba(hex: string, a: number) {
  const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h.slice(0, 6), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** CSS-angle gradient endpoints inside a w×h box. */
export function gradEnds(angle: number, w: number, h: number) {
  const a = (angle * Math.PI) / 180; const vx = Math.sin(a), vy = -Math.cos(a);
  const L = Math.abs((w / 2) * vx) + Math.abs((h / 2) * vy);
  return { x1: w / 2 - vx * L, y1: h / 2 - vy * L, x2: w / 2 + vx * L, y2: h / 2 + vy * L };
}

const poly = (pts: [number, number][]) => `M${pts.map(p => p.join(',')).join(' L')} Z`;

export function shapeD(type: ElType, w: number, h: number, r: number): string {
  switch (type) {
    case 'ellipse': return `M0,${h / 2} A${w / 2},${h / 2} 0 1,0 ${w},${h / 2} A${w / 2},${h / 2} 0 1,0 0,${h / 2} Z`;
    case 'triangle': return poly([[w / 2, 0], [w, h], [0, h]]);
    case 'diamond': return poly([[w / 2, 0], [w, h / 2], [w / 2, h], [0, h / 2]]);
    case 'hexagon': return poly([[w * .25, 0], [w * .75, 0], [w, h / 2], [w * .75, h], [w * .25, h], [0, h / 2]]);
    case 'star': return poly(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const k = i % 2 ? .42 : 1; return [w / 2 + Math.cos(a) * w / 2 * k, h / 2 + Math.sin(a) * h / 2 * k + h * .03] as [number, number]; }));
    case 'heart': return `M${w / 2},${h} C${w * -.15},${h * .55} ${w * .05},${-h * .1} ${w / 2},${h * .25} C${w * .95},${-h * .1} ${w * 1.15},${h * .55} ${w / 2},${h} Z`;
    case 'arrow': return poly([[0, h * .32], [w * .62, h * .32], [w * .62, 0], [w, h / 2], [w * .62, h], [w * .62, h * .68], [0, h * .68]]);
    case 'line': return `M0,${h / 2} L${w},${h / 2}`;
    case 'bubble': { const rr = Math.min(r || 24, w / 2, h * .4); const bh = h * .8; return `M${rr},0 H${w - rr} Q${w},0 ${w},${rr} V${bh - rr} Q${w},${bh} ${w - rr},${bh} H${w * .35} L${w * .18},${h} L${w * .22},${bh} H${rr} Q0,${bh} 0,${bh - rr} V${rr} Q0,0 ${rr},0 Z`; }
    default: { const rr = Math.min(r, w / 2, h / 2); return `M${rr},0 H${w - rr} Q${w},0 ${w},${rr} V${h - rr} Q${w},${h} ${w - rr},${h} H${rr} Q0,${h} 0,${h - rr} V${rr} Q0,0 ${rr},0 Z`; }
  }
}
