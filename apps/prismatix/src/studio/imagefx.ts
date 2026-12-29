import type { El } from './types';

/** Image / element color adjustments. All optional; 1 = unchanged for multipliers. */
export type Imf = { b?: number; c?: number; s?: number; h?: number; g?: number; sp?: number; i?: number };
export type Crop = { x: number; y: number; w: number; h: number };

export const IMG_PRESETS: { id: string; label: string; f: Imf }[] = [
  { id: 'none', label: 'Original', f: {} },
  { id: 'vivid', label: 'Vivid', f: { s: 1.6, c: 1.15 } },
  { id: 'warm', label: 'Warm', f: { sp: .35, s: 1.25, b: 1.05 } },
  { id: 'cool', label: 'Cool', f: { h: 190, s: .9, sp: .15 } },
  { id: 'bw', label: 'B&W', f: { g: 1, c: 1.2 } },
  { id: 'noir', label: 'Noir', f: { g: 1, c: 1.7, b: .85 } },
  { id: 'sepia', label: 'Sepia', f: { sp: 1, c: 1.05 } },
  { id: 'vintage', label: 'Vintage', f: { sp: .55, c: .9, b: 1.08, s: .8 } },
  { id: 'fade', label: 'Faded', f: { c: .75, b: 1.12, s: .7 } },
  { id: 'drama', label: 'Drama', f: { c: 1.5, s: 1.2, b: .9 } },
  { id: 'dream', label: 'Dreamy', f: { b: 1.15, s: 1.3, c: .85, h: -15 } },
  { id: 'pop', label: 'Pop art', f: { s: 2.4, c: 1.5 } },
  { id: 'alien', label: 'Alien', f: { h: 110, s: 1.6 } },
  { id: 'sunset', label: 'Sunset', f: { h: -25, s: 1.5, sp: .3 } },
  { id: 'invert', label: 'Invert', f: { i: 1 } },
  { id: 'mono', label: 'Cyanotype', f: { g: 1, sp: 1, h: 180, s: 2 } },
];

export function imfCss(f: Imf | undefined, hueExtra = 0): string {
  if (!f && !hueExtra) return '';
  const p: string[] = []; const x = f ?? {};
  if (x.b !== undefined && x.b !== 1) p.push(`brightness(${x.b})`);
  if (x.c !== undefined && x.c !== 1) p.push(`contrast(${x.c})`);
  if (x.g) p.push(`grayscale(${x.g})`);
  if (x.sp) p.push(`sepia(${x.sp})`);
  if (x.s !== undefined && x.s !== 1) p.push(`saturate(${x.s})`);
  if ((x.h ?? 0) + hueExtra) p.push(`hue-rotate(${(x.h ?? 0) + hueExtra}deg)`);
  if (x.i) p.push(`invert(${x.i})`);
  return p.join(' ');
}

export const MASKS = [['none', 'None'], ['ellipse', 'Circle'], ['rect', 'Rounded'], ['hexagon', 'Hexagon'], ['star', 'Star'], ['heart', 'Heart'], ['diamond', 'Diamond'], ['triangle', 'Triangle'], ['bubble', 'Bubble']] as const;

/** Image box placement for a crop: where to draw the full source so the crop fills w×h. */
export function cropBox(el: El) {
  const c = el.crop; if (!c) return null;
  const W = el.w / c.w, H = el.h / c.h;
  return { left: -c.x * W, top: -c.y * H, width: W, height: H };
}
