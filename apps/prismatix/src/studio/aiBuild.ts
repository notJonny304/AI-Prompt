import { ELEMENTS, elementUrl } from './elements';
import { pick, type Background, type Look } from './aiStyle';
import { grad, makeEl, makeScene, solid, type El, type Fill, type Scene } from './types';

export type AiPage = { layout?: string; title?: string; subtitle?: string; bullets?: string[]; stat?: string; statLabel?: string; notes?: string; image?: string; elements?: string[] };
export type AiPlan = { title: string; colors?: string[]; pages: AiPage[] };
export type ElementChoice = { amount: 'none' | 'few' | 'lots'; theme: string };
type Box = { x: number; y: number; w: number; h: number };

const lum = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255].map(v => { const c = v / 255; return c <= .03928 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; }).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0); };
export const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const readable = (bg: string) => (contrast(bg, '#ffffff') > contrast(bg, '#101014') ? '#ffffff' : '#101014');
const DOODLES = ['sparkle', 'squiggle', 'circlescribble', 'zigzag', 'handarrow', 'swoosh'];

/** Element ids for one page: what the AI chose, topped up from the chosen theme. */
function chooseElements(page: AiPage, choice: ElementChoice, i: number): string[] {
  if (choice.amount === 'none') return [];
  const want = choice.amount === 'lots' ? 3 : 1;
  const theme = choice.theme ? ELEMENTS.filter(e => e.cat === choice.theme).map(e => e.id) : [];
  let ids = (page.elements ?? []).filter(id => elementUrl(id) && (!theme.length || theme.includes(id)));
  const pool = theme.length ? theme : ['sparkle', 'burst', 'blob', 'rings', 'target', 'bulb', 'rocket', 'globe'];
  for (let k = 0; ids.length < want && k < pool.length; k++) { const id = pool[(i * 3 + k) % pool.length]; if (!ids.includes(id)) ids = [...ids, id]; }
  return ids.slice(0, want);
}

/** Turns one AI page plan into an editable, animated scene, styled by the chosen look. */
export function buildScene(plan: AiPlan, page: AiPage, i: number, W: number, H: number, mode: 'slides' | 'video' | 'poster', look: Look, elements: ElementChoice): Scene {
  const { palette: c, fonts, motion } = look;
  const { bg1, bg2, fg } = c;
  // Colors the person asked for by name win, as long as they can be read.
  const asked = (plan.colors ?? []).filter(x => /^#[0-9a-f]{6}$/i.test(x));
  const a1 = asked[0] && contrast(asked[0], bg1) > 2 ? asked[0] : c.a1;
  const a2 = asked[1] && contrast(asked[1], bg1) > 2 ? asked[1] : c.a2;
  const S = Math.min(W, H), u = S / 900, m = S * .08, wide = W / H > 1.2;
  const els: El[] = [];
  let step = 0;
  const enter = () => motion.enter[(i + step++) % motion.enter.length];
  const loop = (k: number) => motion.loop[(i + k) % motion.loop.length];
  const at = () => .2 + step * .18;
  const add = (type: El['type'], b: Box, extra: Partial<El> = {}) => els.push(makeEl(type, { x: b.x, y: b.y }, { w: b.w, h: b.h, ...extra }));
  const image = (id: string, b: Box, extra: Partial<El> = {}) => add('image', b, { src: elementUrl(id), radius: 0, ...extra });

  const background = (kind: Background): Fill => {
    const flip = i % 2 === 0;
    const soft = (opacity: number, k = 0): Partial<El> => ({ opacity, anim: loop(k), dur: 6 + k * 2 });
    if (kind === 'orbs') [a1, a2, a1].forEach((col, k) => { const d = S * (.55 - k * .12); add('ellipse', { x: (k + i) % 2 ? W - d * .6 : -d * .4, y: k === 1 ? H - d * .6 : -d * .35 + k * H * .2, w: d, h: d }, { fill: solid(col), blur: 40, ...soft(.2, k) }); });
    if (kind === 'corners') { const d = S * .34; add(pick(['triangle', 'hexagon', 'diamond'] as const), { x: -d * .45, y: -d * .4, w: d, h: d }, { fill: grad(a1, a2), rot: 20 + i * 15, ...soft(.3) }); add(pick(['star', 'ellipse', 'diamond'] as const), { x: W - d * .55, y: H - d * .55, w: d, h: d }, { fill: grad(a2, a1), ...soft(.25, 1) }); }
    if (kind === 'stripes') for (let k = 0; k < 4; k++) add('rect', { x: (flip ? W * .55 : -W * .2) + k * S * .13, y: -H * .25, w: S * .055, h: H * 1.5 }, { fill: solid(k % 2 ? a2 : a1), rot: flip ? 28 : -28, radius: 0, opacity: .14, anim: 'wipeDown', delay: k * .1, dur: 1 });
    if (kind === 'waves') [a2, a1].forEach((col, k) => add('ellipse', { x: -W * (.3 - k * .25), y: H * (.84 + k * .05), w: W * 1.3, h: H * .4 }, { fill: solid(col), ...soft(.18, k), anim: motion.id === 'none' ? 'none' : 'float' }));
    if (kind === 'dots') { const d = S * .42; image(pick(['dots', 'halftone']), { x: flip ? W - d : 0, y: 0, w: d, h: d }, soft(.18)); image('dots', { x: flip ? 0 : W - d, y: H - d, w: d, h: d }, soft(.18, 1)); }
    if (kind === 'rings') { const d = S * .95; image('rings', { x: flip ? W - d * .55 : -d * .45, y: flip ? -d * .4 : H - d * .6, w: d, h: d }, { ...soft(.2), anim: motion.id === 'none' ? 'none' : 'spinLoop', dur: 30 }); }
    if (kind === 'confetti') for (let k = 0; k < 16; k++) { const d = S * (.015 + Math.random() * .025); const edge = k % 2 ? Math.random() * m : H - Math.random() * m - d; add(pick(['rect', 'ellipse', 'triangle', 'star'] as const), { x: (k / 16) * W, y: edge, w: d, h: d }, { fill: solid([a1, a2, fg][k % 3]), rot: k * 37, opacity: .55, anim: loop(k), dur: 3 + (k % 4) }); }
    if (kind === 'grid') { for (let x = W / 10; x < W; x += W / 10) add('rect', { x, y: 0, w: 2, h: H }, { fill: solid(fg), radius: 0, opacity: .07 }); for (let y = H / 8; y < H; y += H / 8) add('rect', { x: 0, y, w: W, h: 2 }, { fill: solid(fg), radius: 0, opacity: .07 }); }
    if (kind === 'blocks') { add('rect', { x: flip ? W * .72 : -W * .05, y: -H * .05, w: W * .33, h: H * .28 }, { fill: solid(a1), opacity: .16, radius: 24 * u, rot: 6, anim: 'slideDown' }); add('rect', { x: flip ? -W * .05 : W * .68, y: H * .8, w: W * .37, h: H * .25 }, { fill: solid(a2), opacity: .16, radius: 24 * u, rot: -5, anim: 'slideUp' }); }
    if (kind === 'radial') return { kind: 'radial', a: bg2, b: bg1, angle: 0 };
    if (kind === 'solid') return solid(i % 2 ? bg2 : bg1);
    return grad(bg1, bg2, (look.comp * 45 + i * 40) % 360);
  };
  const bg = background(look.backgrounds[i % look.backgrounds.length]);

  const layout = mode === 'poster' ? 'poster' : page.layout ?? 'bullets';
  const art = chooseElements(page, elements, i);
  // Composition: where the words go and where the artwork goes. Shifts from page to page.
  const comps = art.length
    ? (wide ? ['artRight', 'artLeft', 'corners', 'sidebar', 'card', 'artRight'] : ['artTop', 'artBottom', 'corners', 'card', 'artTop', 'artBottom'])
    : (wide ? ['open', 'framed', 'card', 'sidebar', 'centered', 'open'] : ['open', 'framed', 'card', 'centered', 'open', 'framed']);
  const comp = comps[(look.comp + i) % comps.length];

  let box: Box = { x: m, y: m, w: W - m * 2, h: H - m * 2 };
  let slot: Box | null = null;
  if (comp === 'artRight') { box = { x: m, y: m, w: W * .6 - m, h: H - m * 2 }; slot = { x: W * .65, y: H * .18, w: W * .35 - m, h: H * .64 }; }
  if (comp === 'artLeft') { box = { x: W * .4, y: m, w: W * .6 - m, h: H - m * 2 }; slot = { x: m, y: H * .18, w: W * .35 - m, h: H * .64 }; }
  if (comp === 'artTop') { slot = { x: m, y: m, w: W - m * 2, h: H * .26 }; box = { x: m, y: m + H * .29, w: W - m * 2, h: H * .71 - m * 2 }; }
  if (comp === 'artBottom') { box = { x: m, y: m, w: W - m * 2, h: H * .68 - m }; slot = { x: m, y: H * .71, w: W - m * 2, h: H * .29 - m }; }
  if (comp === 'corners' || comp === 'centered') box = { x: W * .12, y: H * .17, w: W * .76, h: H * .66 };
  if (comp === 'sidebar') {
    const left = (i + look.comp) % 2 === 0, bw = W * .28;
    add('rect', { x: left ? 0 : W - bw, y: 0, w: bw, h: H }, { fill: grad(a1, a2, 180), radius: 0, anim: left ? 'slideRight' : 'slideLeft', dur: .7 });
    box = { x: left ? bw + m : m, y: m, w: W - bw - m * 2, h: H - m * 2 };
    slot = art.length ? { x: left ? m / 2 : W - bw + m / 2, y: H * .15, w: bw - m, h: H * .7 } : null;
  }
  if (comp === 'card') {
    add('rect', { x: m, y: m, w: W - m * 2, h: H - m * 2 }, { fill: solid(bg1), opacity: .9, radius: pick([0, 24, 60]) * u, stroke: a1, strokeW: pick([0, 3, 6]) * u, shadow: 30, anim: 'zoomIn', dur: .6 });
    box = { x: m * 1.9, y: m * 1.7, w: W - m * 3.8, h: H - m * 3.4 };
  }
  if (comp === 'framed') {
    const d = m * .45, t = 5 * u;
    add('rect', { x: d, y: d, w: W - d * 2, h: t }, { fill: solid(a1), anim: 'wipeRight' }); add('rect', { x: d, y: H - d - t, w: W - d * 2, h: t }, { fill: solid(a2), anim: 'wipeRight' });
    add('rect', { x: d, y: d, w: t, h: H - d * 2 }, { fill: solid(a1), anim: 'wipeDown' }); add('rect', { x: W - d - t, y: d, w: t, h: H - d * 2 }, { fill: solid(a2), anim: 'wipeDown' });
    box = { x: m * 1.4, y: m * 1.3, w: W - m * 2.8, h: H - m * 2.6 };
  }

  const centred = ['corners', 'centered', 'artTop', 'artBottom'].includes(comp) || (mode === 'poster' && comp !== 'artRight' && comp !== 'artLeft');
  const align = centred ? 'center' : 'left';
  const headFont = { font: fonts.head, weight: fonts.weight };
  const effect: Partial<El> = { textFx: look.fx, fxColor: look.fx === 'neon' || look.fx === 'soft' ? a1 : a2, fxAmt: .25 };

  /** Text sized so it stays inside its box, whatever the font. */
  const text = (value: string | undefined, b: Box, size: number, extra: Partial<El> = {}) => {
    if (!value) return;
    const cf = (extra.font ?? fonts.body) === fonts.head ? fonts.width : .55;
    const lines = value.split('\n'), longest = Math.max(...value.split(/\s+/).map(w => w.length));
    let fit = Math.min(size * u, b.w / (longest * cf), b.h / (lines.length * 1.25));
    while (fit > 10 && lines.reduce((n, l) => n + Math.ceil((l.length * cf * fit) / (b.w * .92)), 0) * fit * 1.25 > b.h) fit *= .94;
    add('text', b, { text: value, size: Math.floor(fit), color: fg, font: fonts.body, weight: 400, align, ...extra });
  };
  const heading = (value: string | undefined, b: Box, size: number, extra: Partial<El> = {}) =>
    text(value, b, size, { ...headFont, ...effect, textAnim: motion.text[(i + look.comp) % motion.text.length], tStagger: .035, ...extra });
  const body = (value: string | undefined, b: Box, size: number, extra: Partial<El> = {}) => { const anim = enter(); text(value, b, size, { anim, delay: at(), ...extra }); };
  const rule = (y: number, x = centred ? box.x + box.w / 2 - 90 * u : box.x) => {
    const style = (look.comp + i) % 3;
    if (style === 0) add('rect', { x, y, w: 180 * u, h: 10 * u }, { fill: grad(a1, a2, 90), radius: 5, anim: 'wipeRight', delay: .5 });
    if (style === 1) [a1, a2, fg].forEach((col, k) => add('ellipse', { x: x + 60 * u + k * 28 * u, y, w: 14 * u, h: 14 * u }, { fill: solid(col), anim: enter(), delay: .4 + k * .1 }));
    if (style === 2) image(pick(['squiggle', 'zigzag', 'swoosh']), { x, y: y - 20 * u, w: 180 * u, h: 48 * u }, { anim: 'wipeRight', delay: .5 });
  };

  /** Bullets as markers, numbers or cards. */
  const list = (items: string[], b: Box) => {
    const all = items.slice(0, 5); if (!all.length) return;
    const style = (look.bullets + i) % 3, cols = style === 2 && b.w > b.h * 1.6 && all.length > 2 ? 2 : 1;
    const rows = Math.ceil(all.length / cols), row = Math.min(130 * u, b.h / rows), cw = b.w / cols;
    all.forEach((item, k) => {
      const x = b.x + (k % cols) * cw, y = b.y + Math.floor(k / cols) * row, color = k % 2 ? a2 : a1, anim = enter(), delay = .4 + k * .22;
      if (style === 0) { const d = 18 * u; add(pick(['ellipse', 'diamond', 'star'] as const), { x, y: y + row * .25, w: d, h: d }, { fill: solid(color), anim, delay }); text(item, { x: x + 40 * u, y, w: cw - 40 * u, h: row * .9 }, 34, { anim, delay, align: 'left' }); }
      if (style === 1) { const d = Math.min(54 * u, row * .7); add('ellipse', { x, y: y + 4 * u, w: d, h: d }, { fill: solid(color), text: String(k + 1), size: Math.round(d * .48), color: readable(color), font: fonts.head, anim, delay }); text(item, { x: x + d + 22 * u, y, w: cw - d - 22 * u, h: row * .9 }, 34, { anim, delay, align: 'left' }); }
      if (style === 2) { const panel = { x, y, w: cw - 16 * u, h: row - 14 * u }; add('rect', panel, { fill: solid(color), opacity: .16, radius: 18 * u, anim, delay }); add('rect', { x, y, w: 9 * u, h: panel.h }, { fill: solid(color), radius: 4, anim, delay }); text(item, { x: x + 28 * u, y: y + panel.h * .12, w: panel.w - 40 * u, h: panel.h * .8 }, 32, { anim, delay, align: 'left' }); }
    });
  };

  const { x, y, w, h } = box;
  const part = (top: number, height: number): Box => ({ x, y: y + h * top, w, h: h * height });
  if (layout === 'poster') {
    heading(page.title, part(0, .42), 180);
    rule(y + h * .45);
    body(page.subtitle, part(.5, .13), 48, { color: a1 });
    body((page.bullets ?? []).join('\n'), part(.66, .18), 34);
    if (page.stat) { const bw = Math.min(w, S * .7), size = Math.min(36 * u, bw / (page.stat.length * .65)); add('rect', { x: centred ? x + (w - bw) / 2 : x, y: y + h * .88, w: bw, h: h * .11 }, { fill: grad(a1, a2, 90), radius: pick([0, 14, 60]) * u, text: page.stat, size: Math.floor(size), color: readable(a1), font: fonts.head, anim: enter(), delay: 1.2 }); }
  } else if (layout === 'title' || layout === 'closing' || layout === 'section') {
    const top = [.1, .24, .4][(look.comp + i) % 3];
    heading(page.title, part(top, .36), 130);
    rule(y + h * (top + .39));
    body(page.subtitle, part(top + .44, .15), 42, { color: a1 });
  } else if (layout === 'stat') {
    heading(page.title, part(0, .18), 60);
    const value = page.stat || page.subtitle;
    if ((look.comp + i) % 2) { const d = Math.min(w, h * .56); add(pick(['ellipse', 'hexagon'] as const), { x: centred ? x + (w - d) / 2 : x, y: y + h * .21, w: d, h: d }, { fill: grad(a1, a2), opacity: .2, anim: loop(2), dur: 5 }); }
    body(value, part(.23, .5), 270, { ...headFont, color: a1 });
    body(page.statLabel || page.subtitle, part(.77, .2), 40);
  } else if (layout === 'quote') {
    text('“', part(0, .24), 260, { ...headFont, color: a2, anim: enter() });
    heading(page.title, part(.25, .5), 76, { italic: true });
    body(page.subtitle, part(.82, .12), 34, { color: a1 });
  } else {
    heading(page.title, part(0, .22), 76);
    rule(y + h * .25);
    const items = page.bullets ?? [], area = part(.33, .67);
    if (layout === 'columns' && wide && items.length > 1) {
      const half = Math.ceil(items.length / 2);
      list(items.slice(0, half), { ...area, w: w / 2 - 20 * u });
      list(items.slice(half), { ...area, x: x + w / 2 + 20 * u, w: w / 2 - 20 * u });
    } else if (items.length) list(items, area);
    else body(page.subtitle, area, 42);
  }

  if (art.length) {
    const hero = (id: string, b: Box, k: number) => {
      const d = Math.min(b.w, b.h), moving = (i + k) % 2 === 1;
      image(id, { x: b.x + (b.w - d) / 2, y: b.y + (b.h - d) / 2, w: d, h: d }, { anim: moving ? loop(k) : enter(), dur: moving ? 3 + k : 1, delay: .3 + k * .25, shadow: k === 0 ? 14 : 0, rot: k ? (k % 2 ? 8 : -8) : 0 });
    };
    if (slot) {
      const s = slot, across = s.w > s.h;
      // First element large, any others smaller beside it.
      const main = art.length === 1 ? s : across ? { ...s, x: s.x + s.w * .25, w: s.w * .5 } : { ...s, h: s.h * .62 };
      hero(art[0], main, 0);
      art.slice(1).forEach((id, k) => hero(id, across ? { x: s.x + (k ? s.w * .78 : s.w * .02), y: s.y + s.h * .15, w: s.w * .2, h: s.h * .7 } : { x: s.x + k * s.w / 2, y: s.y + s.h * .66, w: s.w / 2, h: s.h * .34 }, k + 1));
    } else {
      // No dedicated space: tuck them into the corners, clear of the words.
      const d = S * (comp === 'card' ? .12 : .14);
      const spots = [{ x: W - d - m * .3, y: m * .3 }, { x: m * .3, y: H - d - m * .3 }, { x: m * .3, y: m * .3 }];
      art.forEach((id, k) => hero(id, { ...spots[(k + i) % 3], w: d, h: d }, k));
    }
    if (elements.amount === 'lots') [{ x: W * .47, y: m * .08 }, { x: W * .53, y: H - m * .92 }].forEach((p, k) => image(DOODLES[(i + k + look.comp) % DOODLES.length], { ...p, w: m * .84, h: m * .84 }, { anim: loop(k + 1), dur: 4, opacity: .85 }));
  }

  const read = [page.title, page.subtitle, ...(page.bullets ?? [])].join(' ').length;
  return makeScene({
    bg, els, notes: page.notes ?? '',
    transition: motion.transitions[(i + look.comp) % motion.transitions.length], trEase: motion.ease,
    dur: mode === 'video' ? Math.round(Math.min(7, Math.max(3.5, 2.5 + read / 25))) : 3,
    shade: look.comp % 3 === 0 && !c.tags.includes('light') ? { kind: 'vignette', color: '#000000', amount: .3 } : { kind: 'none', color: '#000000', amount: .4 },
  });
}

export const artShade = (look: Look) => ({ kind: 'tint' as const, color: look.palette.bg1, amount: look.palette.tags.includes('light') ? .78 : .62 });
