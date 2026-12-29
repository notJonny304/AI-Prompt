import { rgba, type El } from './types';

export type Sh = { x: number; y: number; b: number; c: string };
export type FxParts = { shadows: Sh[]; stroke?: { w: number; c: string }; hollow?: boolean; highlight?: string; chrome?: boolean };

export const fxColor = (el: El) => el.fxColor ?? '#ff5edb';
export const fxAmt = (el: El) => el.fxAmt ?? .5;

/** One description of each text effect, used by both the editor and exports. */
export function fxParts(el: El): FxParts {
  const c = fxColor(el), a = fxAmt(el), s = el.size / 60;
  const steps = (n: number, d: number, col: (i: number) => string) => Array.from({ length: n }, (_, i) => ({ x: (i + 1) * d, y: (i + 1) * d, b: 0, c: col(i) }));
  switch (el.textFx ?? 'none') {
    case 'outline': return { shadows: [], stroke: { w: (2 + a * 10) * s, c } };
    case 'hollow': return { shadows: [], stroke: { w: (1 + a * 5) * s, c: el.color }, hollow: true };
    case 'neon': return { shadows: [{ x: 0, y: 0, b: 4 * s, c: '#ffffff' }, { x: 0, y: 0, b: (8 + a * 20) * s, c }, { x: 0, y: 0, b: (20 + a * 40) * s, c }, { x: 0, y: 0, b: (40 + a * 80) * s, c }] };
    case 'shadow3d': return { shadows: steps(Math.round(3 + a * 12), s, () => c) };
    case 'long': return { shadows: steps(Math.round(10 + a * 50), s * 1.5, i => rgba(c, Math.max(0, .9 - i * .012))) };
    case 'retro': { const d = (3 + a * 8) * s; return { shadows: [{ x: d, y: d, b: 0, c }, { x: d * 2, y: d * 2, b: 0, c: rgba(c, .45) }] }; }
    case 'soft': return { shadows: [{ x: 0, y: (4 + a * 16) * s, b: (10 + a * 40) * s, c: rgba(c, .65) }] };
    case 'echo': { const d = (4 + a * 12) * s; return { shadows: [1, 2, 3, 4].map(i => ({ x: d * i, y: d * i * .4, b: 0, c: rgba(c, .5 / i) })) }; }
    case 'glitch': { const d = (2 + a * 8) * s; return { shadows: [{ x: -d, y: 0, b: 0, c: '#ff2bd6' }, { x: d, y: 0, b: 0, c: '#22e4ff' }] }; }
    case 'highlight': return { shadows: [], highlight: rgba(c, .35 + a * .6) };
    case 'chrome': return { shadows: [{ x: 0, y: (1 + a * 4) * s, b: (2 + a * 8) * s, c: 'rgba(0,0,0,.55)' }], chrome: true, stroke: { w: 1.2 * s, c: 'rgba(255,255,255,.5)' } };
    case 'fire': return { shadows: [{ x: 0, y: 0, b: 4 * s, c: '#fff6a0' }, { x: 0, y: -5 * s, b: (4 + a * 8) * s, c: '#ffe033' }, { x: 0, y: -10 * s, b: (10 + a * 14) * s, c: '#ff9a1f' }, { x: 0, y: -18 * s, b: (20 + a * 24) * s, c: '#ff4d00' }, { x: 0, y: -26 * s, b: (30 + a * 30) * s, c: '#c4001a' }] };
    case 'emboss': return { shadows: [{ x: -1.5 * s, y: -1.5 * s, b: 0, c: 'rgba(255,255,255,.7)' }, { x: (1 + a * 4) * s, y: (1 + a * 4) * s, b: a * 6 * s, c }] };
    default: return { shadows: [] };
  }
}

export const CHROME_BG = 'linear-gradient(180deg, #ffffff 0%, #d7dbe2 42%, #5b6170 50%, #c9ced8 62%, #ffffff 100%)';

export function fxCss(el: El): React.CSSProperties {
  const f = fxParts(el); const css: React.CSSProperties = {};
  if (f.shadows.length) css.textShadow = f.shadows.map(x => `${x.x}px ${x.y}px ${x.b}px ${x.c}`).join(',');
  if (f.stroke) { css.WebkitTextStroke = `${f.stroke.w}px ${f.stroke.c}`; css.paintOrder = 'stroke fill'; }
  if (f.hollow) css.color = 'transparent';
  if (f.chrome) { css.backgroundImage = CHROME_BG; css.WebkitBackgroundClip = 'text'; css.backgroundClip = 'text'; css.color = 'transparent'; }
  return css;
}
