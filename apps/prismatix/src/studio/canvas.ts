import { loadBuffer, scheduleTracks, type Duck, type Track } from './audio';
import { animState, back, charState, easeOut } from './anim';
import { CHROME_BG, fxParts, type FxParts } from './textfx';
import { imfCss } from './imagefx';
import { gradEnds, rgba, shapeD, type El, type Fill, type Scene } from './types';

export type Imgs = Map<string, HTMLImageElement>;

export async function prepare(scenes: Scene[]): Promise<Imgs> {
  const urls = new Set<string>();
  scenes.forEach(s => { if (s.bgImg) urls.add(s.bgImg); s.els.forEach(e => e.type === 'image' && e.src && urls.add(e.src)); });
  const imgs: Imgs = new Map();
  await Promise.all([...urls].map(u => new Promise<void>(res => {
    const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => { imgs.set(u, i); res(); }; i.onerror = () => res(); i.src = u;
  })));
  // Fonts not yet shown on screen still need loading before they can be drawn.
  const fonts = new Set(scenes.flatMap(s => s.els.filter(e => e.text).map(e => `${e.italic ? 'italic ' : ''}${e.weight} 40px "${e.font}"`)));
  await Promise.all([...fonts].map(f => document.fonts.load(f).catch(() => [])));
  await document.fonts.ready;
  return imgs;
}

function fillStyle(ctx: CanvasRenderingContext2D, f: Fill, w: number, h: number) {
  if (f.kind === 'solid') return f.a;
  if (f.kind === 'radial') { const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 2); g.addColorStop(0, f.a); g.addColorStop(1, f.b); return g; }
  const e = gradEnds(f.angle, w, h); const g = ctx.createLinearGradient(e.x1, e.y1, e.x2, e.y2); g.addColorStop(0, f.a); g.addColorStop(1, f.b); return g;
}

function cover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number) {
  const r = Math.max(w / img.width, h / img.height); const sw = w / r, sh = h / r;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
}

function paint(ctx: CanvasRenderingContext2D, el: El, fx: FxParts, str: string, x: number, y: number, fill: string | CanvasGradient) {
  const base = ctx.filter && ctx.filter !== 'none' ? ctx.filter : '';
  if (!fx.chrome) for (const sh of fx.shadows) {
    ctx.save(); ctx.fillStyle = sh.c; ctx.filter = `${base} ${sh.b ? `blur(${sh.b / 2}px)` : ''}`.trim() || 'none'; ctx.fillText(str, x + sh.x, y + sh.y); ctx.restore();
  }
  if (fx.stroke) { ctx.save(); ctx.strokeStyle = fx.stroke.c; ctx.lineWidth = fx.stroke.w; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); ctx.restore(); }
  if (fx.hollow) return;
  if (fx.chrome) {
    const g = ctx.createLinearGradient(0, y, 0, y + el.size * 1.1);
    CHROME_BG.match(/#[0-9a-f]{6} \d+%/gi)?.forEach(m => { const [c, pc] = m.split(' '); g.addColorStop(parseFloat(pc) / 100, c); });
    if (fx.shadows[0]) { ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.filter = `blur(${fx.shadows[0].b / 2}px)`; ctx.fillText(str, x, y + fx.shadows[0].y); ctx.restore(); }
    ctx.fillStyle = g;
  } else ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

function drawText(ctx: CanvasRenderingContext2D, el: El, text: string, vcenter: boolean, t: number) {
  ctx.font = `${el.italic ? 'italic ' : ''}${el.weight} ${el.size}px "${el.font}"`;
  const fill = el.gradText ? fillStyle(ctx, el.fill, el.w, el.h) : el.color;
  ctx.textBaseline = 'top'; ctx.textAlign = 'left';
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = `${el.spacing}px`;
  const lines: string[] = [];
  for (const para of text.split('\n')) {
    let line = '';
    for (const word of para.split(' ')) { const tt = line ? `${line} ${word}` : word; if (ctx.measureText(tt).width > el.w && line) { lines.push(line); line = word; } else line = tt; }
    lines.push(line);
  }
  const fx = fxParts(el);
  const lh = el.size * 1.2;
  const y0 = vcenter ? (el.h - lines.length * lh) / 2 : 0;
  const animated = isFinite(t) && (el.textAnim ?? 'none') !== 'none';
  let gi = 0, wi = 0; const n = text.length;
  lines.forEach((l, li) => {
    const lw = ctx.measureText(l).width; const x0 = el.align === 'left' ? 0 : el.align === 'right' ? el.w - lw : (el.w - lw) / 2;
    const y = y0 + li * lh + el.size * .1;
    if (fx.highlight) { ctx.fillStyle = fx.highlight; ctx.fillRect(x0, y + el.size * .5, lw, el.size * .5); }
    if (!animated) { paint(ctx, el, fx, l, x0, y, fill); return; }
    [...l].forEach((ch, k) => {
      if (ch === ' ') { wi++; gi++; return; }
      const c = charState(el, gi++, wi, n, t, ch); if (c.o <= 0) return;
      const cx = x0 + ctx.measureText(l.slice(0, k)).width; const cw = ctx.measureText(ch).width;
      ctx.save(); ctx.translate(cx + cw / 2 + c.dx, y + el.size / 2 + c.dy); ctx.rotate(c.r * Math.PI / 180); ctx.scale(c.s * c.sx, c.s);
      ctx.globalAlpha *= c.o; if (c.blur) ctx.filter = `blur(${c.blur}px)`;
      paint(ctx, el, fx, c.ch ?? ch, -cw / 2, -el.size / 2, c.hue !== undefined ? `hsl(${c.hue} 95% 62%)` : fill);
      ctx.restore();
    });
    wi++; gi++;
  });
}

export function drawEl(ctx: CanvasRenderingContext2D, el: El, t: number, imgs: Imgs) {
  const a = animState(el, t); if (a.o <= 0) return;
  ctx.save();
  ctx.translate(el.x + el.w / 2 + a.dx, el.y + el.h / 2 + a.dy);
  ctx.rotate(((el.rot + a.r) * Math.PI) / 180);
  if (a.skew) ctx.transform(1, 0, Math.tan(a.skew * Math.PI / 180), 1, 0, 0);
  ctx.scale(a.s * a.sx * (a.ry ? Math.cos(a.ry * Math.PI / 180) : 1), a.s * a.sy); ctx.translate(-el.w / 2, -el.h / 2);
  ctx.globalAlpha = el.opacity * a.o;
  const glowC = el.type === 'text' ? el.color : el.fill.a;
  const f = [imfCss(el.imf, a.hue), a.gray ? `grayscale(${a.gray})` : '', el.blur + a.blur ? `blur(${el.blur + a.blur}px)` : '', el.shadow ? `drop-shadow(0 ${el.shadow / 3}px ${el.shadow}px rgba(0,0,0,.5))` : '', el.glow + a.glow ? `drop-shadow(0 0 ${el.glow + a.glow}px ${glowC})` : ''].filter(Boolean).join(' ');
  if (a.clip) clipAnim(ctx, a.clip, el.w, el.h);
  ctx.filter = f || 'none';
  const text = el.text.slice(0, Math.ceil(el.text.length * a.chars));
  if (el.type === 'text') drawText(ctx, el, text, false, t);
  else if (el.type === 'image') {
    const img = imgs.get(el.src);
    const mk = el.mask && el.mask !== 'none' ? el.mask as El['type'] : null;
    ctx.save(); ctx.clip(new Path2D(mk ? shapeD(mk, el.w, el.h, mk === 'rect' ? Math.max(el.radius, 24) : el.radius) : shapeD('rect', el.w, el.h, el.radius)));
    if (img && el.crop) { const c = el.crop; ctx.drawImage(img, c.x * img.width, c.y * img.height, c.w * img.width, c.h * img.height, 0, 0, el.w, el.h); }
    else if (img) cover(ctx, img, el.w, el.h); else { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, el.w, el.h); }
    ctx.restore();
    if (el.strokeW) { ctx.strokeStyle = el.stroke; ctx.lineWidth = el.strokeW; ctx.stroke(new Path2D(mk ? shapeD(mk, el.w, el.h, mk === 'rect' ? Math.max(el.radius, 24) : el.radius) : shapeD('rect', el.w, el.h, el.radius))); }
  } else if (el.type === 'path' && el.d) {
    ctx.scale(el.w / (el.vw || el.w), el.h / (el.vh || el.h));
    ctx.strokeStyle = el.color; ctx.lineWidth = el.strokeW; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(new Path2D(el.d));
  } else {
    const p = new Path2D(shapeD(el.type, el.w, el.h, el.radius));
    if (el.type === 'line') { ctx.strokeStyle = fillStyle(ctx, el.fill, el.w, el.h); ctx.lineWidth = el.strokeW || 6; ctx.lineCap = 'round'; ctx.stroke(p); }
    else { ctx.fillStyle = fillStyle(ctx, el.fill, el.w, el.h); ctx.fill(p); if (el.strokeW) { ctx.strokeStyle = el.stroke; ctx.lineWidth = el.strokeW; ctx.stroke(p); } }
    if (text) { ctx.filter = 'none'; drawText(ctx, el, text, true, t); }
  }
  ctx.restore();
}

export function drawScene(ctx: CanvasRenderingContext2D, s: Scene, W: number, H: number, t: number, imgs: Imgs) {
  ctx.save();
  ctx.fillStyle = fillStyle(ctx, s.bg, W, H); ctx.fillRect(0, 0, W, H);
  const bi = s.bgImg && imgs.get(s.bgImg); if (bi) cover(ctx, bi, W, H);
  s.els.forEach(e => drawEl(ctx, e, t, imgs));
  const { kind, color, amount } = s.shade;
  if (kind === 'noir' || kind === 'sepia' || kind === 'vivid' || kind === 'dream') {
    ctx.filter = kind === 'noir' ? `grayscale(1) contrast(${1 + amount * .6})` : kind === 'sepia' ? `sepia(${amount + .3})` : kind === 'vivid' ? `saturate(${1 + amount * 1.5}) contrast(1.1)` : `blur(${amount * 2}px) brightness(1.1) saturate(1.2)`;
    ctx.globalAlpha = kind === 'dream' ? .55 : 1;
    ctx.drawImage(ctx.canvas, 0, 0, W, H); ctx.filter = 'none'; ctx.globalAlpha = 1;
  } else if (kind === 'tint') { ctx.fillStyle = rgba(color, amount); ctx.fillRect(0, 0, W, H); }
  else if (kind === 'vignette') { const g = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.hypot(W, H) / 2); g.addColorStop(0, rgba(color, 0)); g.addColorStop(1, rgba(color, Math.min(1, amount * 1.6))); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  else if (kind === 'gradient') { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgba(color, 0)); g.addColorStop(1, rgba(color, Math.min(1, amount * 1.6))); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  else if (kind === 'duotone') { ctx.globalCompositeOperation = 'color'; ctx.fillStyle = rgba(color, amount + .3); ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
  ctx.restore();
}

export const trDur = (s: Scene) => s.trDur ?? .7;
const EASE_FN = { smooth: easeOut, snappy: (p: number) => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2), bouncy: back, linear: (p: number) => p };
export const totalDur = (scenes: Scene[]) => scenes.reduce((n, s) => n + s.dur, 0);

/** Draw the whole timeline at global time T, including transitions between scenes. */
export function drawTimeline(ctx: CanvasRenderingContext2D, scenes: Scene[], W: number, H: number, T: number, imgs: Imgs) {
  let i = 0, acc = 0;
  while (i < scenes.length - 1 && T >= acc + scenes[i].dur) { acc += scenes[i].dur; i++; }
  const s = scenes[i]; if (!s) return; const lt = T - acc; const D = trDur(s);
  if (i === 0 || s.transition === 'none' || lt >= D) { drawScene(ctx, s, W, H, lt, imgs); return; }
  const prev = scenes[i - 1]; const p = EASE_FN[s.trEase ?? 'smooth'](Math.min(1, lt / D)); const q = Math.max(0, Math.min(1, p));
  const tr = s.transition;
  ctx.save();
  if (tr === 'push') ctx.translate(-p * W, 0);
  if (tr === 'cube') { ctx.translate(-q * W, 0); }
  if (tr === 'zoom' || tr === 'zoomOut') { const k = tr === 'zoom' ? 1 + .15 * q : 1 - .2 * q; ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2); ctx.globalAlpha = 1 - q; }
  if (tr === 'spin' || tr === 'flip' || tr === 'blur') ctx.globalAlpha = 1 - q;
  if (tr === 'blur') ctx.filter = `blur(${q * 30}px)`;
  drawScene(ctx, prev, W, H, prev.dur, imgs); ctx.restore();
  if (tr === 'zoom' || tr === 'zoomOut' || tr === 'spin' || tr === 'flip' || tr === 'blur') { /* prev faded over black-free base */ }
  ctx.save();
  if (tr === 'fade') ctx.globalAlpha = q;
  if (tr === 'slideLeft' || tr === 'push' || tr === 'cube') ctx.translate((1 - p) * W, 0);
  if (tr === 'slideRight') ctx.translate(-(1 - p) * W, 0);
  if (tr === 'slideUp') ctx.translate(0, (1 - p) * H);
  if (tr === 'slideDown') ctx.translate(0, -(1 - p) * H);
  if (tr === 'zoom' || tr === 'zoomOut') { ctx.globalAlpha = q; const k = tr === 'zoom' ? .6 + .4 * p : 1.4 - .4 * p; ctx.translate(W / 2, H / 2); ctx.scale(k, k); ctx.translate(-W / 2, -H / 2); }
  if (tr === 'wipe') { ctx.beginPath(); ctx.rect(0, 0, W * q, H); ctx.clip(); }
  if (tr === 'circle') { ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.hypot(W, H) / 2 * q, 0, Math.PI * 2); ctx.clip(); }
  if (tr === 'diamond') { const r = (W + H) * q; ctx.beginPath(); ctx.moveTo(W / 2, H / 2 - r); ctx.lineTo(W / 2 + r, H / 2); ctx.lineTo(W / 2, H / 2 + r); ctx.lineTo(W / 2 - r, H / 2); ctx.closePath(); ctx.clip(); }
  if (tr === 'flip') { ctx.globalAlpha = q; ctx.translate(W / 2, 0); ctx.scale(Math.max(.001, q), 1); ctx.translate(-W / 2, 0); }
  if (tr === 'spin') { ctx.globalAlpha = q; ctx.translate(W / 2, H / 2); ctx.rotate((1 - p) * -Math.PI); ctx.scale(Math.max(.001, p), Math.max(.001, p)); ctx.translate(-W / 2, -H / 2); }
  if (tr === 'blur') { ctx.globalAlpha = q; ctx.filter = `blur(${(1 - q) * 30}px)`; }
  drawScene(ctx, s, W, H, lt, imgs); ctx.restore();
}

export function sceneCanvas(s: Scene, W: number, H: number, scale: number, imgs: Imgs) {
  const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale;
  const ctx = c.getContext('2d')!; ctx.scale(scale, scale); drawScene(ctx, s, W, H, Infinity, imgs); return c;
}

export function download(blobOrUrl: Blob | string, name: string) {
  const a = document.createElement('a'); a.href = typeof blobOrUrl === 'string' ? blobOrUrl : URL.createObjectURL(blobOrUrl); a.download = name; a.click();
}

export async function exportPng(s: Scene, W: number, H: number, scale: number, name: string) {
  const imgs = await prepare([s]);
  const c = sceneCanvas(s, W, H, scale, imgs);
  await new Promise<void>((res, rej) => c.toBlob(b => { if (!b) return rej(new Error('Export failed')); download(b, `${name}.png`); res(); }, 'image/png'));
}

/** Records the timeline in real time to a WebM video. */
export async function recordVideo(scenes: Scene[], W: number, H: number, onProgress: (p: number) => void, tracks: Track[] = [], extra?: { len: number; setup?: (ac: AudioContext, dest: AudioNode) => void; draw?: (ctx: CanvasRenderingContext2D, T: number) => void; done?: () => void }, outOpt?: { w: number; h: number; fps: number; mbps: number; fit: 'blur' | 'fill' | 'fit' }, duck?: Duck): Promise<Blob> {
  const imgs = await prepare(scenes);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const ctx = c.getContext('2d')!;
  const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find(m => MediaRecorder.isTypeSupported(m)) ?? '';
  const total0 = Math.max(totalDur(scenes), extra?.len ?? 0); const oc = outOpt && (outOpt.w !== W || outOpt.h !== H) ? Object.assign(document.createElement('canvas'), { width: outOpt.w, height: outOpt.h }) : null; const octx = oc?.getContext('2d');
  const compose = () => { if (!oc || !octx || !outOpt) return; const ow = outOpt.w, oh = outOpt.h; octx.fillStyle = '#000'; octx.fillRect(0, 0, ow, oh);
    const cover = Math.max(ow / W, oh / H), contain = Math.min(ow / W, oh / H);
    if (outOpt.fit === 'blur') { octx.filter = 'blur(24px) brightness(.7)'; octx.drawImage(c, (ow - W * cover) / 2, (oh - H * cover) / 2, W * cover, H * cover); octx.filter = 'none'; }
    const k = outOpt.fit === 'fill' ? cover : contain; octx.drawImage(c, (ow - W * k) / 2, (oh - H * k) / 2, W * k, H * k); };
  let stream = (oc ?? c).captureStream(outOpt?.fps ?? 30); let ac: AudioContext | null = null;
  if (tracks.length || extra?.setup) { ac = new AudioContext(); await ac.resume(); const dest = ac.createMediaStreamDestination(); extra?.setup?.(ac, dest); await Promise.all(tracks.map(t => loadBuffer(t.src).catch(() => null))); await scheduleTracks(ac, dest, tracks, 0, total0, duck); stream = new MediaStream([...stream.getVideoTracks(), ...dest.stream.getAudioTracks()]); }
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: (outOpt?.mbps ?? 8) * 1_000_000 });
  const chunks: Blob[] = []; rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise<Blob>(res => { rec.onstop = () => res(new Blob(chunks, { type: mime || 'video/webm' })); });
  const sTotal = totalDur(scenes); const total = total0; drawTimeline(ctx, scenes, W, H, 0, imgs); rec.start();
  const start = performance.now();
  await new Promise<void>(res => {
    const tick = () => { const T = (performance.now() - start) / 1000; drawTimeline(ctx, scenes, W, H, Math.min(T, sTotal - .001), imgs); extra?.draw?.(ctx, Math.min(T, total - .001)); compose(); onProgress(Math.min(1, T / total)); if (T >= total) return res(); requestAnimationFrame(tick); };
    tick();
  });
  rec.stop(); const out = await done; extra?.done?.(); ac?.close(); return out;
}

function clipAnim(ctx: CanvasRenderingContext2D, clip: string, w: number, h: number) {
  const n = (clip.match(/[\d.]+/g) ?? []).map(Number);
  if (clip.startsWith('circle')) { const r = n[0] / 100 * Math.hypot(w, h) / Math.SQRT2; ctx.beginPath(); ctx.ellipse(w / 2, h / 2, r, r, 0, 0, Math.PI * 2); ctx.clip(); return; }
  const [t, r, b, l] = n; ctx.beginPath(); ctx.rect(l / 100 * w, t / 100 * h, w - (l + r) / 100 * w, h - (t + b) / 100 * h); ctx.clip();
}
