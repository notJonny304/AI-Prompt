// Proxy editing: lightweight 480p copies of clips for smooth playback. Exports always use the originals.
const proxies = new Map<string, string>();
export const proxyFor = (src: string) => proxies.get(src);
export const hasProxy = (src: string) => proxies.has(src);

export async function makeProxy(src: string, onProgress: (p: number) => void) {
  if (proxies.has(src)) return;
  const v = document.createElement('video'); v.crossOrigin = 'anonymous'; v.muted = true; v.playsInline = true; v.src = src;
  await new Promise((r, j) => { v.onloadeddata = r; v.onerror = j; });
  const w = Math.min(480, v.videoWidth), h = Math.round(w * v.videoHeight / v.videoWidth / 2) * 2;
  const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const x = c.getContext('2d')!;
  const mime = ['video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) ?? '';
  const rec = new MediaRecorder(c.captureStream(24), { mimeType: mime, videoBitsPerSecond: 900_000 }); const chunks: Blob[] = [];
  rec.ondataavailable = e => e.data.size && chunks.push(e.data);
  const done = new Promise<void>(r => { rec.onstop = () => r(); });
  rec.start(); await v.play();
  await new Promise<void>(r => { const tick = () => { x.drawImage(v, 0, 0, w, h); onProgress(v.currentTime / v.duration); if (v.ended) return r(); requestAnimationFrame(tick); }; tick(); });
  rec.stop(); await done;
  proxies.set(src, URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })));
}
