import type { El } from './types';

export type AS = { o: number; dx: number; dy: number; s: number; r: number; sx: number; sy: number; blur: number; chars: number; skew: number; ry: number; hue: number; clip: string; gray: number; glow: number };
const NEUTRAL: AS = { o: 1, dx: 0, dy: 0, s: 1, r: 0, sx: 1, sy: 1, blur: 0, chars: 1, skew: 0, ry: 0, hue: 0, clip: '', gray: 0, glow: 0 };
const clamp = (v: number) => Math.max(0, Math.min(1, v));
export const easeOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const back = (p: number) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
export const bounce = (p: number) => {
  const n = 7.5625, d = 2.75;
  if (p < 1 / d) return n * p * p;
  if (p < 2 / d) return n * (p -= 1.5 / d) * p + .75;
  if (p < 2.5 / d) return n * (p -= 2.25 / d) * p + .9375;
  return n * (p -= 2.625 / d) * p + .984375;
};
const elastic = (p: number) => (p <= 0 ? 0 : p >= 1 ? 1 : Math.pow(2, -10 * p) * Math.sin((p * 10 - .75) * (2 * Math.PI / 3)) + 1);

/** Animation state of an element at t seconds into its scene. t = Infinity means "at rest" (editing). */
export function animState(el: El, t: number): AS {
  if (!isFinite(t) || el.anim === 'none') return NEUTRAL;
  const a = { ...NEUTRAL };
  const raw = clamp((t - el.delay) / Math.max(.05, el.dur)); const p = easeOut(raw);
  const lt = t - el.delay; const w = (lt / Math.max(.1, el.dur)) * Math.PI * 2;
  switch (el.anim) {
    case 'fade': a.o = p; break;
    case 'slideUp': a.o = p; a.dy = (1 - p) * 90; break;
    case 'slideDown': a.o = p; a.dy = -(1 - p) * 90; break;
    case 'slideLeft': a.o = p; a.dx = (1 - p) * 160; break;
    case 'slideRight': a.o = p; a.dx = -(1 - p) * 160; break;
    case 'zoomIn': a.o = p; a.s = .3 + .7 * p; break;
    case 'zoomOut': a.o = p; a.s = 1.8 - .8 * p; break;
    case 'pop': a.o = clamp(raw * 4); a.s = raw <= 0 ? 0 : back(raw); break;
    case 'spin': a.o = p; a.s = p; a.r = -(1 - p) * 360; break;
    case 'flip': a.o = raw > 0 ? 1 : 0; a.sx = Math.max(.001, Math.sin(p * Math.PI / 2)); break;
    case 'drop': a.o = raw > 0 ? 1 : 0; a.dy = -(1 - bounce(raw)) * 260; break;
    case 'typewriter': a.chars = raw; break;
    case 'blurIn': a.o = p; a.blur = (1 - p) * 24; break;
    case 'rise': a.o = p; a.dy = (1 - p) * 60; a.r = (1 - p) * -12; a.s = .9 + .1 * p; break;
    case 'unfold': a.o = raw > 0 ? 1 : 0; a.sy = Math.max(.001, elastic(raw)); break;
    case 'skewIn': a.o = p; a.skew = (1 - p) * -40; a.dx = (1 - p) * -80; break;
    case 'rollIn': a.o = p; a.dx = -(1 - p) * 300; a.r = -(1 - p) * 120; break;
    case 'lightSpeed': a.o = p; a.dx = (1 - p) * 400; a.skew = (1 - elastic(raw)) * -30; break;
    case 'swingIn': a.o = clamp(raw * 3); a.r = raw <= 0 ? 0 : (1 - elastic(raw)) * 40; break;
    case 'tada': { const k = raw <= 0 || raw >= 1 ? 0 : Math.sin(raw * Math.PI * 6) * (1 - raw); a.r = k * 8; a.s = 1 + Math.sin(raw * Math.PI) * .12; break; }
    case 'flyIn': a.o = p; a.ry = (1 - p) * 80; a.s = .6 + .4 * p; a.dy = (1 - p) * -60; break;
    case 'wipeRight': a.clip = raw >= 1 ? '' : `inset(0 ${(1 - p) * 100}% 0 0)`; if (raw <= 0) a.o = 0; break;
    case 'wipeDown': a.clip = raw >= 1 ? '' : `inset(0 0 ${(1 - p) * 100}% 0)`; if (raw <= 0) a.o = 0; break;
    case 'wipeUp': a.clip = raw >= 1 ? '' : `inset(${(1 - p) * 100}% 0 0 0)`; if (raw <= 0) a.o = 0; break;
    case 'iris': a.clip = raw >= 1 ? '' : `circle(${p * 75}% at 50% 50%)`; if (raw <= 0) a.o = 0; break;
    case 'spiralIn': a.o = p; a.s = p; a.r = (1 - p) * 540; a.dx = Math.cos(p * 9) * (1 - p) * 200; a.dy = Math.sin(p * 9) * (1 - p) * 200; break;
    case 'slingshot': a.o = clamp(raw * 3); a.dy = raw <= 0 ? 0 : (1 - elastic(raw)) * 220; a.sy = 1 + (1 - p) * .3; break;
    case 'rubber': { const k = raw <= 0 || raw >= 1 ? 0 : Math.sin(raw * Math.PI * 4) * (1 - raw); a.sx = 1 + k * .3; a.sy = 1 - k * .3; a.o = raw > 0 ? 1 : 0; break; }
    case 'focusIn': a.o = .3 + .7 * p; a.blur = (1 - p) * 30; a.s = 1.15 - .15 * p; break;
    case 'developIn': a.o = p; a.gray = 1 - p; a.blur = (1 - p) * 6; break;
    case 'hinge': a.o = p; a.r = raw <= 0 ? 0 : (1 - elastic(raw)) * -70; a.dy = (1 - p) * -60; break;
    case 'dropSpin': a.o = raw > 0 ? 1 : 0; a.dy = -(1 - bounce(raw)) * 300; a.r = (1 - p) * 360; break;
    default:
      if (lt < 0) return NEUTRAL;
      if (el.anim === 'kenBurns') { const ph = (lt / Math.max(.1, el.dur * 4)) % 2; const q = ph < 1 ? ph : 2 - ph; a.s = 1 + q * .15; a.dx = q * 12; a.dy = q * -8; }
      if (el.anim === 'bobble') { a.dy = -Math.abs(Math.sin(w)) * 10; a.r = Math.sin(w) * 4; }
      if (el.anim === 'pendulum') a.r = Math.sin(w) * 18;
      if (el.anim === 'flipLoop') a.sx = Math.cos(w / 2) || .001;
      if (el.anim === 'tiltLoop') a.ry = Math.sin(w) * 30;
      if (el.anim === 'hueCycle') a.hue = (lt / Math.max(.1, el.dur)) * 120 % 360;
      if (el.anim === 'bounceLoop') { const b = Math.abs(Math.sin(w / 2)); a.dy = -b * 40; a.sy = b < .12 ? .88 : 1; a.sx = b < .12 ? 1.1 : 1; }
      if (el.anim === 'zoomPulse') a.s = 1 + .18 * Math.max(0, Math.sin(w));
      if (el.anim === 'drift') { a.dx = Math.sin(w * .5) * 30; a.dy = Math.cos(w * .7) * 18; a.r = Math.sin(w * .3) * 6; }
      if (el.anim === 'strobe') a.glow = 10 + 20 * (.5 + .5 * Math.sin(w * 2));
      if (el.anim === 'pulse') a.s = 1 + .07 * Math.sin(w);
      if (el.anim === 'float') a.dy = Math.sin(w) * 14;
      if (el.anim === 'wiggle') a.r = Math.sin(w * 2) * 7;
      if (el.anim === 'spinLoop') a.r = (lt / Math.max(.1, el.dur)) * 360;
      if (el.anim === 'blink') a.o = .25 + .75 * (.5 + .5 * Math.cos(w));
      if (el.anim === 'shake') a.dx = Math.sin(w * 6) * 6;
      if (el.anim === 'glitch') { const g = Math.sin(w * 13) > .85; a.dx = g ? (Math.sin(w * 47) * 14) : 0; a.skew = g ? 12 : 0; }
      if (el.anim === 'jelly') { a.sx = 1 + Math.sin(w) * .1; a.sy = 1 - Math.sin(w) * .1; }
      if (el.anim === 'heartbeat') { const ph = (lt / Math.max(.1, el.dur)) % 1; a.s = 1 + (ph < .14 ? Math.sin(ph / .14 * Math.PI) * .14 : ph < .28 ? Math.sin((ph - .14) / .14 * Math.PI) * .09 : 0); }
      if (el.anim === 'sway') { a.r = Math.sin(w) * 5; a.dx = Math.sin(w) * 8; }
      if (el.anim === 'orbit') { a.dx = Math.cos(w) * 24; a.dy = Math.sin(w) * 24; }
      if (el.anim === 'flicker') a.o = Math.sin(w * 9) > .7 || Math.sin(w * 23) > .9 ? .35 : 1;
      if (el.anim === 'breathe') { a.s = 1 + .04 * Math.sin(w); a.o = .85 + .15 * Math.sin(w); }
  }
  return a;
}

export type CS = { o: number; dx: number; dy: number; s: number; r: number; sx: number; blur: number; ch?: string; hue?: number };
const GLYPHS = '!<>-_\\/[]{}=+*^?#ABCXYZ0123456789';

/** Per-letter state for text animations. i = letter index, wi = word index, n = letter count. */
export function charState(el: El, i: number, wi: number, n: number, t: number, ch: string): CS {
  const c: CS = { o: 1, dx: 0, dy: 0, s: 1, r: 0, sx: 1, blur: 0 };
  const kind = el.textAnim ?? 'none'; if (!isFinite(t) || kind === 'none') return c;
  const stagger = el.tStagger ?? .05, dur = Math.max(.05, el.tDur ?? .6), delay = el.tDelay ?? 0;
  const lt = t - delay - (kind === 'wordSlide' ? wi * stagger * 4 : i * stagger);
  const raw = clamp(lt / dur), p = easeOut(raw);
  const w = ((t - delay) / dur) * Math.PI * 2 - i * .5;
  switch (kind) {
    case 'letterFade': c.o = p; break;
    case 'letterRise': c.o = p; c.dy = (1 - p) * el.size * .8; break;
    case 'letterDrop': c.o = raw > 0 ? 1 : 0; c.dy = -(1 - bounce(raw)) * el.size * 1.5; break;
    case 'letterPop': c.o = clamp(raw * 4); c.s = raw <= 0 ? 0 : back(raw); break;
    case 'letterSpin': c.o = p; c.r = (1 - p) * -180; c.s = p; break;
    case 'letterBlur': c.o = p; c.blur = (1 - p) * 16; c.s = 1.4 - .4 * p; break;
    case 'letterFlip': c.o = raw > 0 ? 1 : 0; c.sx = Math.max(.001, Math.sin(p * Math.PI / 2)); break;
    case 'scramble': if (raw < 1 && ch.trim()) { c.ch = lt < 0 ? GLYPHS[(i * 7 + Math.floor(t * 30)) % GLYPHS.length] : GLYPHS[Math.floor((t * 40 + i * 13)) % GLYPHS.length]; c.o = lt < 0 ? .35 : 1; } break;
    case 'wordSlide': c.o = p; c.dx = (1 - p) * -40; c.blur = (1 - p) * 6; break;
    default:
      if (t - delay < 0) return c;
      if (kind === 'wave') c.dy = Math.sin(w) * el.size * .18;
      if (kind === 'jiggle') { c.r = Math.sin(w * 2.3 + i) * 8; c.dy = Math.cos(w * 1.7 + i) * 3; }
      if (kind === 'rainbow') c.hue = ((t - delay) / dur * 120 + i * 18) % 360;
      if (kind === 'shimmer') c.o = .45 + .55 * (.5 + .5 * Math.sin(w * 1.5));
      if (kind === 'bounceLoop') c.dy = -Math.abs(Math.sin(w)) * el.size * .3;
  }
  return c;
}

/** How long a scene's animations take to finish playing. */
export const sceneLen = (els: El[]) => Math.max(2, ...els.map(e => Math.max(e.anim === 'none' ? 0 : e.delay + e.dur, (e.textAnim ?? 'none') === 'none' ? 0 : (e.tDelay ?? 0) + (e.tDur ?? .6) + (e.tStagger ?? .05) * e.text.length))) + .3;
