// Real video/image clips layered over the animated frames, with keyframes, speed ramps,
// colour grading, chroma key, masks and captions.
export const KPROPS = ['x', 'y', 'scale', 'rot', 'opacity', 'vol', 'speed'] as const;
export type KProp = (typeof KPROPS)[number];
export type KF = { t: number; v: number };
export type Grade = { exposure: number; contrast: number; saturation: number; temp: number; tint: number; lut: string };
export type Chroma = { on: boolean; color: string; tol: number; soft: number };
export type VClip = {
  id: string; name: string; src: string; layer: number; kind?: 'video' | 'image';
  start: number; in: number; dur: number; srcDur: number;
  muted?: boolean; base: Record<KProp, number>; kf: Partial<Record<KProp, KF[]>>;
  stabilize?: boolean; grade?: Grade; chroma?: Chroma; mask?: { shape: 'none' | 'circle' | 'rounded' | 'rect'; size: number; feather: number };
};
export type Caption = { id: string; start: number; end: number; text: string };
export type CapStyle = { font: string; size: number; color: string; bg: string; anim: 'pop' | 'fade' | 'none' | 'word'; pos: 'bottom' | 'middle' | 'top'; upper: boolean };
export const DEFAULT_CAP: CapStyle = { font: 'Inter', size: 54, color: '#ffffff', bg: '#000000aa', anim: 'pop', pos: 'bottom', upper: false };
export const BASE: Record<KProp, number> = { x: 0, y: 0, scale: 1, rot: 0, opacity: 1, vol: 1, speed: 1 };
export const NEUTRAL: Grade = { exposure: 0, contrast: 0, saturation: 0, temp: 0, tint: 0, lut: 'none' };
export const PROP_META: Record<KProp, { label: string; min: number; max: number; step: number }> = {
  x: { label: 'Position X', min: -1000, max: 1000, step: 1 }, y: { label: 'Position Y', min: -1000, max: 1000, step: 1 },
  scale: { label: 'Scale', min: .1, max: 4, step: .01 }, rot: { label: 'Rotation', min: -180, max: 180, step: 1 },
  opacity: { label: 'Opacity', min: 0, max: 1, step: .01 }, vol: { label: 'Volume', min: 0, max: 2, step: .01 },
  speed: { label: 'Speed (ramp)', min: .1, max: 4, step: .05 },
};
export const LUTS: Record<string, { label: string; f: string; wash?: string }> = {
  none: { label: 'None', f: '' },
  teal: { label: 'Teal & orange', f: 'contrast(1.15) saturate(1.25)', wash: 'rgba(0,140,160,.12)' },
  film: { label: 'Film', f: 'contrast(1.1) saturate(.85) sepia(.15)' },
  cine: { label: 'Cinematic', f: 'contrast(1.25) saturate(.9) brightness(.92)', wash: 'rgba(20,40,80,.15)' },
  bw: { label: 'Black & white', f: 'grayscale(1) contrast(1.2)' },
  noir: { label: 'Noir', f: 'grayscale(1) contrast(1.6) brightness(.85)' },
  vintage: { label: 'Vintage', f: 'sepia(.45) contrast(.9) saturate(.8)', wash: 'rgba(255,200,120,.1)' },
  faded: { label: 'Faded', f: 'contrast(.8) brightness(1.1) saturate(.7)' },
  warm: { label: 'Warm', f: 'saturate(1.1)', wash: 'rgba(255,150,50,.14)' },
  cool: { label: 'Cool', f: 'saturate(1.05)', wash: 'rgba(60,140,255,.14)' },
  vivid: { label: 'Vivid', f: 'saturate(1.6) contrast(1.1)' },
  dream: { label: 'Dreamy', f: 'brightness(1.1) saturate(1.2) blur(.6px)', wash: 'rgba(255,180,230,.12)' },
};

const ease = (u: number) => u * u * (3 - 2 * u);
export function valueAt(c: VClip, p: KProp, local: number) {
  const k = c.kf[p]; if (!k?.length) return c.base[p] ?? BASE[p];
  if (local <= k[0].t) return k[0].v; const last = k[k.length - 1]; if (local >= last.t) return last.v;
  const i = k.findIndex(f => f.t > local); const a = k[i - 1], b = k[i];
  return a.v + (b.v - a.v) * ease((local - a.t) / (b.t - a.t));
}
/** Source-media time at a point inside the clip, integrating the speed curve. */
export function sourceTime(c: VClip, local: number) {
  if (!c.kf.speed?.length) return c.in + local * (c.base.speed ?? 1);
  let s = 0; const n = Math.max(1, Math.ceil(local / .05)); const dt = local / n;
  for (let i = 0; i < n; i++) s += valueAt(c, 'speed', (i + .5) * dt) * dt;
  return c.in + s;
}
export const clipEnd = (c: VClip) => c.start + c.dur;
export const activeAt = (clips: VClip[], T: number) => clips.filter(c => T >= c.start && T < clipEnd(c)).sort((a, b) => a.layer - b.layer);

export function gradeFilter(g?: Grade) {
  if (!g) return '';
  const parts = [LUTS[g.lut]?.f ?? ''];
  if (g.exposure) parts.push(`brightness(${(1 + g.exposure / 100).toFixed(2)})`);
  if (g.contrast) parts.push(`contrast(${(1 + g.contrast / 100).toFixed(2)})`);
  if (g.saturation) parts.push(`saturate(${(1 + g.saturation / 100).toFixed(2)})`);
  if (g.tint) parts.push(`hue-rotate(${(g.tint * .3).toFixed(0)}deg)`);
  return parts.filter(Boolean).join(' ');
}
function hexRgb(h: string) { const n = parseInt(h.slice(1, 7), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }

let scratch: HTMLCanvasElement | null = null;
function keyed(src: CanvasImageSource, w: number, h: number, ch: Chroma) {
  const sw = Math.min(640, Math.round(w)), sh = Math.round(h * sw / w);
  scratch ??= document.createElement('canvas'); scratch.width = sw; scratch.height = sh;
  const x = scratch.getContext('2d', { willReadFrequently: true })!; x.drawImage(src, 0, 0, sw, sh);
  const img = x.getImageData(0, 0, sw, sh); const d = img.data; const [kr, kg, kb] = hexRgb(ch.color);
  const tol = ch.tol * 4.4, soft = Math.max(1, ch.soft * 4.4);
  for (let i = 0; i < d.length; i += 4) {
    const dist = Math.hypot(d[i] - kr, d[i + 1] - kg, d[i + 2] - kb);
    if (dist < tol) d[i + 3] = 0; else if (dist < tol + soft) d[i + 3] *= (dist - tol) / soft;
    if (kg > kr && kg > kb && d[i + 3] > 0) d[i + 1] = Math.min(d[i + 1], (d[i] + d[i + 2]) / 2 + 20); // spill suppression
  }
  x.putImageData(img, 0, 0); return scratch;
}

type Media = HTMLVideoElement | HTMLImageElement;
const dims = (m: Media) => (m instanceof HTMLVideoElement ? [m.videoWidth, m.videoHeight] : [m.naturalWidth, m.naturalHeight]);

/** Keeps one media element per clip in sync with the timeline and draws them on a canvas. */
export class ClipPlayer {
  els = new Map<string, Media>();
  constructor(private audio?: { ac: AudioContext; dest: AudioNode }, private proxy?: (src: string) => string | undefined) {}
  private el(c: VClip) {
    const src = this.proxy?.(c.src) ?? c.src; let v = this.els.get(c.id);
    if (!v || v.dataset.src !== src) {
      if (v instanceof HTMLVideoElement) v.pause();
      if (c.kind === 'image') { const i = new Image(); i.crossOrigin = 'anonymous'; i.src = src; v = i; }
      else {
        const m = document.createElement('video'); m.crossOrigin = 'anonymous'; m.preload = 'auto'; m.playsInline = true; m.src = src; v = m;
        if (this.audio) { try { this.audio.ac.createMediaElementSource(m).connect(this.audio.dest); } catch { /* not routable */ } }
      }
      v.dataset.src = src; this.els.set(c.id, v);
    }
    return v;
  }
  sync(clips: VClip[], T: number, playing: boolean) {
    const live = new Set(clips.map(c => c.id));
    this.els.forEach((v, id) => { if (!live.has(id)) { if (v instanceof HTMLVideoElement) v.pause(); this.els.delete(id); } });
    clips.forEach(c => {
      const v = this.el(c); if (!(v instanceof HTMLVideoElement)) return;
      const on = T >= c.start && T < clipEnd(c); const l = T - c.start; const want = sourceTime(c, Math.max(0, l));
      v.muted = !!c.muted || !on; v.volume = Math.max(0, Math.min(1, valueAt(c, 'vol', l)));
      const rate = Math.max(.1, Math.min(4, valueAt(c, 'speed', l))); if (Math.abs(v.playbackRate - rate) > .01) v.playbackRate = rate;
      if (on && playing) { if (Math.abs(v.currentTime - want) > .3) v.currentTime = want; if (v.paused) v.play().catch(() => {}); }
      else { if (!v.paused) v.pause(); if (on && Math.abs(v.currentTime - want) > .04) v.currentTime = want; }
    });
  }
  media(id: string) { return this.els.get(id); }
  draw(ctx: CanvasRenderingContext2D, clips: VClip[], W: number, H: number, T: number) {
    activeAt(clips, T).forEach(c => {
      const v = this.els.get(c.id); if (!v) return;
      if (v instanceof HTMLVideoElement ? v.readyState < 2 : !v.complete || !v.naturalWidth) return;
      const [vw, vh] = dims(v); const l = T - c.start;
      const stab = c.stabilize ? 1.08 : 1;
      const s = Math.min(W / vw, H / vh) * valueAt(c, 'scale', l) * stab; const w = vw * s, h = vh * s;
      ctx.save(); ctx.globalAlpha = valueAt(c, 'opacity', l); ctx.translate(W / 2 + valueAt(c, 'x', l), H / 2 + valueAt(c, 'y', l)); ctx.rotate(valueAt(c, 'rot', l) * Math.PI / 180);
      const m = c.mask;
      if (m && m.shape !== 'none') {
        const mw = w * m.size, mh = h * m.size; ctx.beginPath();
        if (m.shape === 'circle') ctx.ellipse(0, 0, mw / 2, mh / 2, 0, 0, Math.PI * 2);
        else ctx.roundRect(-mw / 2, -mh / 2, mw, mh, m.shape === 'rounded' ? Math.min(mw, mh) * .12 : 0);
        ctx.clip();
      }
      const f = gradeFilter(c.grade); if (f) ctx.filter = f;
      const src: CanvasImageSource = c.chroma?.on ? keyed(v, vw, vh, c.chroma) : v;
      ctx.drawImage(src, -w / 2, -h / 2, w, h); ctx.filter = 'none';
      const g = c.grade; const wash = g ? LUTS[g.lut]?.wash : undefined;
      if (g && (wash || g.temp)) {
        ctx.globalCompositeOperation = 'soft-light';
        if (wash) { ctx.fillStyle = wash; ctx.fillRect(-w / 2, -h / 2, w, h); }
        if (g.temp) { ctx.fillStyle = g.temp > 0 ? `rgba(255,140,40,${g.temp / 200})` : `rgba(40,120,255,${-g.temp / 200})`; ctx.fillRect(-w / 2, -h / 2, w, h); }
      }
      ctx.restore();
    });
  }
  stop() { this.els.forEach(v => { if (v instanceof HTMLVideoElement) v.pause(); }); }
}

export function drawCaptions(ctx: CanvasRenderingContext2D, caps: Caption[], st: CapStyle, W: number, H: number, T: number) {
  const c = caps.find(x => T >= x.start && T < x.end); if (!c) return;
  const age = T - c.start; let text = st.upper ? c.text.toUpperCase() : c.text;
  if (st.anim === 'word') { const words = text.split(/\s+/); const n = Math.max(1, Math.ceil(words.length * Math.min(1, age / Math.max(.3, (c.end - c.start) * .8)))); text = words.slice(0, n).join(' '); }
  const k = st.anim === 'pop' ? Math.min(1, age / .18) : 1; const sc = st.anim === 'pop' ? .6 + .4 * (1 - (1 - k) ** 3) : 1;
  const alpha = st.anim === 'fade' ? Math.min(1, age / .25, (c.end - T) / .25) : 1;
  const size = st.size * Math.max(.7, W / 1280);
  ctx.save(); ctx.font = `800 ${size}px "${st.font}", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const lines: string[] = []; let line = '';
  text.split(/\s+/).forEach(w => { const t = line ? `${line} ${w}` : w; if (ctx.measureText(t).width > W * .8 && line) { lines.push(line); line = w; } else line = t; }); if (line) lines.push(line);
  const lh = size * 1.2; const y0 = st.pos === 'top' ? H * .14 : st.pos === 'middle' ? H / 2 - (lines.length - 1) * lh / 2 : H * .86 - (lines.length - 1) * lh;
  ctx.globalAlpha = alpha; ctx.translate(W / 2, y0); ctx.scale(sc, sc);
  lines.forEach((ln, i) => {
    const w = ctx.measureText(ln).width; if (st.bg && !st.bg.endsWith('00')) { ctx.fillStyle = st.bg; ctx.beginPath(); ctx.roundRect(-w / 2 - size * .3, i * lh - lh / 2, w + size * .6, lh, size * .2); ctx.fill(); }
    ctx.lineWidth = size * .12; ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.strokeText(ln, 0, i * lh); ctx.fillStyle = st.color; ctx.fillText(ln, 0, i * lh);
  });
  ctx.restore();
}

/** Basic 2D point tracker: follows a small patch through the clip by block matching. Returns offsets (canvas px) per time. */
export async function trackPoint(c: VClip, px: number, py: number, W: number, H: number, onProgress: (p: number) => void): Promise<KF[][]> {
  const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.src = c.src;
  await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; });
  const SW = 320, SH = Math.round(SW * v.videoHeight / v.videoWidth); const cv = document.createElement('canvas'); cv.width = SW; cv.height = SH;
  const x = cv.getContext('2d', { willReadFrequently: true })!;
  const grab = async (t: number) => { v.currentTime = t; await new Promise(r => { v.onseeked = r; }); x.drawImage(v, 0, 0, SW, SH); const d = x.getImageData(0, 0, SW, SH).data; const g = new Float32Array(SW * SH); for (let i = 0; i < g.length; i++) g[i] = d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11; return g; };
  const P = 8, R = 14; let cx = Math.round(px * SW), cy = Math.round(py * SH);
  const step = .1, n = Math.max(1, Math.floor(c.dur / step)); let prev = await grab(c.in);
  const patch = (g: Float32Array, ox: number, oy: number) => { const p = new Float32Array((2 * P + 1) ** 2); let k = 0; for (let j = -P; j <= P; j++) for (let i = -P; i <= P; i++) p[k++] = g[Math.min(SH - 1, Math.max(0, oy + j)) * SW + Math.min(SW - 1, Math.max(0, ox + i))]; return p; };
  let tpl = patch(prev, cx, cy); const x0 = cx, y0 = cy;
  const fit = Math.min(W / v.videoWidth, H / v.videoHeight) * v.videoWidth / SW;
  const xs: KF[] = [{ t: 0, v: 0 }], ys: KF[] = [{ t: 0, v: 0 }];
  for (let s = 1; s <= n; s++) {
    const g = await grab(c.in + s * step); let best = Infinity, bx = cx, by = cy;
    for (let dy = -R; dy <= R; dy += 1) for (let dx = -R; dx <= R; dx += 1) {
      let sad = 0, k = 0; const ox = cx + dx, oy = cy + dy;
      for (let j = -P; j <= P && sad < best; j += 2) for (let i = -P; i <= P; i += 2) { k = (j + P) * (2 * P + 1) + (i + P); sad += Math.abs(g[Math.min(SH - 1, Math.max(0, oy + j)) * SW + Math.min(SW - 1, Math.max(0, ox + i))] - tpl[k]); }
      if (sad < best) { best = sad; bx = ox; by = oy; }
    }
    cx = bx; cy = by; tpl = patch(g, cx, cy); prev = g;
    xs.push({ t: +(s * step).toFixed(2), v: Math.round((cx - x0) * fit) }); ys.push({ t: +(s * step).toFixed(2), v: Math.round((cy - y0) * fit) });
    onProgress(s / n);
  }
  return [xs, ys];
}
