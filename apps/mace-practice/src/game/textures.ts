import * as THREE from 'three';

export function rng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const T = 16;
export const ATLAS_COUNT = 15;
// 0 grassTop 1 grassSide 2 dirt 3 stone 4 bedrock 5 logSide 6 logTop 7 leaves 8 cobble

type RGB = [number, number, number];
const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));

function px(ctx: CanvasRenderingContext2D, x: number, y: number, c: RGB, v = 0) {
  ctx.fillStyle = `rgb(${clamp(c[0] + v)},${clamp(c[1] + v)},${clamp(c[2] + v)})`;
  ctx.fillRect(x, y, 1, 1);
}

function noiseTile(ctx: CanvasRenderingContext2D, ox: number, base: RGB, vary: number, r: () => number) {
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) px(ctx, ox + x, y, base, (r() - 0.5) * vary);
}

export function createAtlas(): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = T * ATLAS_COUNT;
  c.height = T;
  const ctx = c.getContext('2d')!;
  const r = rng(1337);
  const grass: RGB = [95, 159, 53];
  const dirt: RGB = [134, 96, 67];
  noiseTile(ctx, 0, grass, 40, r);
  // grass side
  noiseTile(ctx, T, dirt, 36, r);
  for (let x = 0; x < T; x++) {
    const depth = 3 + Math.floor(r() * 3);
    for (let y = 0; y < depth; y++) px(ctx, T + x, y, grass, (r() - 0.5) * 40);
  }
  noiseTile(ctx, T * 2, dirt, 36, r);
  noiseTile(ctx, T * 3, [125, 125, 125], 34, r);
  // bedrock
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) px(ctx, T * 4 + x, y, [80, 80, 80], (r() - 0.5) * 110);
  // log side
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) px(ctx, T * 5 + x, y, [102, 81, 50], (x % 4 === 0 ? -25 : 0) + (r() - 0.5) * 20);
  // log top
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
      const ring = d > 6.5 ? -40 : Math.floor(d) % 2 === 0 ? 10 : -10;
      px(ctx, T * 6 + x, y, d > 6.5 ? [102, 81, 50] : [176, 143, 90], ring + (r() - 0.5) * 12);
    }
  // leaves
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) px(ctx, T * 7 + x, y, [52, 110, 30], r() < 0.2 ? -45 : (r() - 0.5) * 40);
  // cobble
  for (let y = 0; y < T; y++)
    for (let x = 0; x < T; x++) {
      const edge = (x + Math.floor(y / 4) * 3) % 6 === 0 || y % 4 === 0;
      px(ctx, T * 8 + x, y, [122, 122, 122], edge ? -45 : (r() - 0.5) * 35);
    }
  // ores: coal, iron, gold, diamond (stone with colored specks)
  const ores: RGB[] = [[30, 30, 30], [216, 175, 147], [252, 238, 75], [93, 236, 245]];
  ores.forEach((oc, i) => {
    const ox = T * (9 + i);
    noiseTile(ctx, ox, [125, 125, 125], 34, r);
    for (let n = 0; n < 7; n++) {
      const sx = 1 + Math.floor(r() * 12), sy = 1 + Math.floor(r() * 12);
      for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) px(ctx, ox + sx + dx, sy + dy, oc, (r() - 0.5) * 30);
    }
  });
  // water
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) px(ctx, T * 13 + x, y, [48, 92, 200], Math.sin((x + y * 2) * 0.8) * 12 + (r() - 0.5) * 14);
  // planks
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) px(ctx, T * 14 + x, y, [162, 130, 78], (y % 4 === 3 ? -35 : 0) + ((x + Math.floor(y / 4) * 5) % 8 === 0 ? -25 : 0) + (r() - 0.5) * 16);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function canvasTex(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Fill a canvas with a noisy base color then paint a pixel map on top. */
export function pixelFace(base: string, vary: number, map: string[], palette: Record<string, string>, seed = 7) {
  const h = map.length;
  const w = map[0].length;
  return canvasTex(w, h, (ctx) => {
    const r = rng(seed);
    const col = new THREE.Color(base);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const ch = map[y][x];
        if (palette[ch]) {
          ctx.fillStyle = palette[ch];
        } else {
          const v = (r() - 0.5) * vary;
          ctx.fillStyle = `rgb(${clamp(col.r * 255 + v)},${clamp(col.g * 255 + v)},${clamp(col.b * 255 + v)})`;
        }
        ctx.fillRect(x, y, 1, 1);
      }
  });
}

export function noiseTex(base: string, vary: number, seed = 3, size = 8) {
  return pixelFace(base, vary, Array(size).fill('.'.repeat(size)), {}, seed);
}
