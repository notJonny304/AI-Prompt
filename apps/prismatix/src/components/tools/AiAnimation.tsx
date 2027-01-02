import { useCallback, useEffect, useRef, useState } from 'react';
import { Download, Loader2, Play, Pause, RefreshCw, Sparkles, Video, Image as ImageIcon, SlidersHorizontal, WandSparkles } from 'lucide-react';
import { toast } from 'sonner';
import { aiGenerateAnimation } from '../../functions/aiGenerateAnimation.functions';

type Obj = { shape: string; x: number; y: number; size: number; color: string; accent: string; motion: string; speed: number; phase: number; rotation: number; detail: number; label?: string };
export type Plan = { title: string; concept: string; background: string; palette: string[]; objects: Obj[] };
type AiAnimationProps = { onApply?: (plan: Plan, duration: number) => void };
const STYLES = ['Abstract 3D', 'Liquid motion', 'Editorial kinetic type', 'Organic / biomorphic', 'Sci-fi interface', 'Dreamlike surrealism', 'Geometric minimalism', 'Hand-drawn energy', 'Retro analog', 'Luxury product film'];
const MOODS = ['Playful', 'Cinematic', 'Calm', 'Electric', 'Mysterious', 'Ethereal', 'Bold', 'Elegant', 'Chaotic', 'Meditative'];
const MOTIONS = ['Let AI decide', 'Fluid and organic', 'Precise and mechanical', 'Explosive and energetic', 'Slow and atmospheric', 'Rhythmic and musical'];
const PALETTES = ['AI-selected', 'Electric cyan + violet', 'Warm sunset', 'Monochrome', 'Acid neon', 'Earth + mineral', 'Pastel dream', 'High contrast'];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

function drawScene(ctx: CanvasRenderingContext2D, plan: Plan, time: number, opts: { speed: number; energy: number; particles: number; trails: boolean; glow: boolean; wire: boolean; title: string; camera: number }) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, plan.background || '#101326');
  bg.addColorStop(1, '#090b16');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  const cam = opts.camera * Math.sin(time * .19);
  ctx.save(); ctx.translate(cam * 24, Math.cos(time * .16) * opts.camera * 12);
  if (opts.trails) { ctx.fillStyle = 'rgba(8,10,22,.14)'; ctx.fillRect(-w, -h, w * 3, h * 3); }
  // Ambient color fields are derived from this composition's own palette.
  plan.palette.slice(0, 4).forEach((c, i) => {
    const x = w * (.18 + i * .22) + Math.sin(time * (.12 + i * .035) + i) * 90;
    const y = h * (.2 + (i % 2) * .5) + Math.cos(time * .17 + i * 2) * 65;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 190 + i * 22);
    g.addColorStop(0, c + '35'); g.addColorStop(1, c + '00');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  });
  plan.objects.forEach((o, index) => {
    const t = time * opts.speed * o.speed + o.phase;
    const energy = opts.energy;
    let dx = 0, dy = 0, rot = o.rotation + t * .08;
    switch (o.motion) {
      case 'orbit': dx = Math.cos(t) * 58 * energy; dy = Math.sin(t) * 48 * energy; rot += t; break;
      case 'pulse': dx = Math.sin(t) * 12 * energy; dy = Math.cos(t * .7) * 10 * energy; break;
      case 'wave': dx = Math.sin(t * 1.4) * 70 * energy; dy = Math.sin(t * 2 + index) * 34 * energy; break;
      case 'spiral': dx = Math.cos(t) * (18 + (Math.sin(t * .25) + 1) * 35) * energy; dy = Math.sin(t) * (18 + (Math.sin(t * .25) + 1) * 35) * energy; rot += t * 1.6; break;
      case 'float': dx = Math.sin(t * .5 + index) * 24 * energy; dy = Math.cos(t * .8 + index) * 42 * energy; break;
      case 'sweep': dx = Math.sin(t * .55) * 120 * energy; dy = Math.sin(t * .9 + index) * 15 * energy; break;
      case 'scatter': dx = Math.sin(t * 1.8 + index * 4) * 44 * energy; dy = Math.cos(t * 1.3 + index * 2) * 55 * energy; rot += Math.sin(t) * .8; break;
      case 'figure8': dx = Math.sin(t) * 70 * energy; dy = Math.sin(t * 2) * 36 * energy; break;
      default: dx = Math.sin(t + index) * 30 * energy; dy = Math.cos(t * .7 + index) * 30 * energy;
    }
    const x = o.x * w + dx, y = o.y * h + dy;
    const s = o.size * (.82 + .18 * Math.sin(t * 1.2)) * (1 + (opts.energy - 1) * .12);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.globalAlpha = .58 + .42 * (Math.sin(t + index) * .5 + .5);
    if (opts.glow) { ctx.shadowColor = o.color; ctx.shadowBlur = 22 + o.detail * 28; }
    const grad = ctx.createLinearGradient(-s, -s, s, s);
    grad.addColorStop(0, o.color); grad.addColorStop(1, o.accent || o.color);
    ctx.fillStyle = grad; ctx.strokeStyle = o.color; ctx.lineWidth = Math.max(1.5, s * .025);
    if (o.shape === 'ring') {
      ctx.beginPath(); ctx.arc(0, 0, s * .48, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, s * (.25 + .04 * Math.sin(t)), 0, Math.PI * 2); ctx.stroke();
    } else if (o.shape === 'line' || o.shape === 'ribbon') {
      ctx.beginPath(); ctx.moveTo(-s, Math.sin(t) * 14); ctx.bezierCurveTo(-s * .3, -s * .8, s * .3, s * .8, s, Math.cos(t) * 14);
      ctx.lineWidth = o.shape === 'ribbon' ? Math.max(8, s * .16) : Math.max(2, s * .025); ctx.stroke();
    } else if (o.shape === 'star') {
      ctx.beginPath(); for (let j = 0; j < 10; j++) { const a = j * Math.PI / 5 - Math.PI / 2; const r = j % 2 ? s * .24 : s * .5; j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    } else if (o.shape === 'polygon') {
      const n = 5 + Math.round(o.detail * 5); ctx.beginPath(); for (let j = 0; j < n; j++) { const a = j * Math.PI * 2 / n; const r = s * (.36 + .08 * Math.sin(j * 2.7 + t)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    } else if (o.shape === 'spiral') {
      ctx.beginPath(); for (let j = 0; j < 100; j++) { const a = j * .14, r = j / 100 * s * .5; j ? ctx.lineTo(Math.cos(a + t) * r, Math.sin(a + t) * r) : ctx.moveTo(0, 0); } ctx.stroke();
    } else if (o.shape === 'text') {
      ctx.font = `800 ${Math.max(18, s * .28)}px Geist, sans-serif`; ctx.textAlign = 'center'; ctx.fillText(o.label || 'PRISM', 0, 0);
    } else if (o.shape === 'blob') {
      ctx.beginPath(); for (let j = 0; j <= 90; j++) { const a = j / 90 * Math.PI * 2; const r = s * (.34 + .09 * Math.sin(a * 3 + t) + .06 * Math.cos(a * 5 - t * .7)); j ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(0, 0, s * .5, s * (o.shape === 'orb' ? .38 : .5), 0, 0, Math.PI * 2); ctx.fill();
    }
    if (opts.wire && o.shape !== 'text') { ctx.globalAlpha *= .6; ctx.shadowBlur = 0; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1; ctx.stroke(); }
    if (o.detail > .55 && o.shape !== 'text') { ctx.globalAlpha *= .55; ctx.beginPath(); ctx.arc(0, 0, s * .62, t, t + Math.PI * 1.1); ctx.strokeStyle = o.accent; ctx.stroke(); }
    ctx.restore();
  });
  // A light, independently animated particle field adds depth without imposing a layout.
  for (let i = 0; i < opts.particles; i++) {
    const x = ((i * 127.1 + Math.sin(time * .3 + i) * 18) % w + w) % w;
    const y = ((i * 71.7 - time * (5 + i % 7) * opts.speed) % h + h) % h;
    ctx.globalAlpha = .18 + .32 * (Math.sin(time + i) * .5 + .5);
    ctx.fillStyle = plan.palette[i % plan.palette.length];
    ctx.beginPath(); ctx.arc(x, y, 1 + (i % 3) * .55, 0, Math.PI * 2); ctx.fill();
  }
  if (opts.title) {
    ctx.globalAlpha = .72; ctx.fillStyle = '#ffffff'; ctx.font = '600 18px Geist, sans-serif'; ctx.textAlign = 'left'; ctx.fillText(opts.title, 34, h - 28);
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

export default function AiAnimation({ onApply }: AiAnimationProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const raf = useRef(0);
  const start = useRef(0);
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState(STYLES[0]);
  const [mood, setMood] = useState(MOODS[1]);
  const [motion, setMotion] = useState(MOTIONS[0]);
  const [palette, setPalette] = useState(PALETTES[0]);
  const [aspect, setAspect] = useState('16:9');
  const [duration, setDuration] = useState(10);
  const [complexity, setComplexity] = useState(10);
  const [speed, setSpeed] = useState(1);
  const [energy, setEnergy] = useState(1);
  const [particles, setParticles] = useState(36);
  const [camera, setCamera] = useState(.4);
  const [glow, setGlow] = useState(true);
  const [trails, setTrails] = useState(false);
  const [wire, setWire] = useState(false);
  const [overlay, setOverlay] = useState('');
  const [plan, setPlan] = useState<Plan | null>(null);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [recording, setRecording] = useState(false);

  const dimensions = aspect === '9:16' ? [540, 960] : aspect === '1:1' ? [720, 720] : aspect === '4:3' ? [720, 540] : [960, 540];
  const draw = useCallback((t: number) => { const c = canvasRef.current; if (c && plan) drawScene(c.getContext('2d')!, plan, t, { speed, energy, particles, trails, glow, wire, title: overlay, camera }); }, [plan, speed, energy, particles, trails, glow, wire, overlay, camera]);

  useEffect(() => {
    const c = canvasRef.current; if (!c) return;
    c.width = dimensions[0]; c.height = dimensions[1];
    if (!plan) { const ctx = c.getContext('2d')!; ctx.fillStyle = '#101326'; ctx.fillRect(0, 0, c.width, c.height); return; }
    let last = 0;
    const frame = (now: number) => {
      if (!start.current) start.current = now;
      if (playing) {
        const t = ((now - start.current) / 1000) % duration;
        setElapsed(t); draw(t);
      } else draw(elapsed);
      last = now;
      raf.current = requestAnimationFrame(frame);
    };
    raf.current = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf.current);
  }, [plan, playing, draw, duration, dimensions[0], dimensions[1]]);

  const generate = async () => {
    setBusy(true);
    try {
      const r = await aiGenerateAnimation({ data: { prompt, existingPlan: plan ? JSON.stringify(plan) : undefined, style, mood, palette, complexity, motion, aspect, duration, seed: `${Date.now()}-${Math.random().toString(36).slice(2)}` } });
      setPlan(r.plan as Plan); setElapsed(0); start.current = 0; setPlaying(true);
      toast.success('A new original animation is ready.');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Animation generation failed.'); }
    finally { setBusy(false); }
  };

  const exportPng = () => {
    const c = canvasRef.current; if (!c) return;
    draw(elapsed);
    c.toBlob(blob => { if (!blob) return; const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = 'prismatix-animation-frame.png'; a.click(); URL.revokeObjectURL(u); }, 'image/png');
  };
  const exportVideo = async () => {
    const c = canvasRef.current;
    if (!c || !plan) return;
    if (!('MediaRecorder' in window) || !c.captureStream) { toast.error('Video export is not supported in this browser.'); return; }
    setRecording(true);
    try {
      const stream = c.captureStream(30);
      const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
      const done = new Promise<void>(resolve => { rec.onstop = () => resolve(); });
      const wasPlaying = playing; setPlaying(true); start.current = performance.now() - elapsed * 1000;
      rec.start(); await new Promise(r => setTimeout(r, duration * 1000)); rec.stop(); await done; setPlaying(wasPlaying);
      stream.getTracks().forEach(t => t.stop());
      const blob = new Blob(chunks, { type: mime || 'video/webm' });
      const u = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = u; a.download = 'prismatix-original-animation.webm'; a.click(); URL.revokeObjectURL(u);
      toast.success('Animation video exported.');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Video export failed.'); }
    finally { setRecording(false); }
  };

  const field = (label: string, value: string, values: string[], set: (v: string) => void) => <label className="block space-y-1 text-xs"><span className="text-muted-foreground">{label}</span><select value={value} onChange={e => set(e.target.value)} className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm">{values.map(v => <option key={v}>{v}</option>)}</select></label>;
  const range = (label: string, value: number, min: number, max: number, step: number, set: (v: number) => void) => <label className="block space-y-1 text-xs"><span className="flex justify-between text-muted-foreground"><span>{label}</span><b className="font-mono text-foreground">{value}</b></span><input type="range" min={min} max={max} step={step} value={value} onChange={e => set(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-3 flex items-center gap-2"><WandSparkles className="text-primary" size={18} /><h2 className="font-semibold">Describe a world in motion</h2><span className="ml-auto rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">Original each time</span></div>
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} placeholder="A glass jellyfish drifting through a bioluminescent deep sea, translucent ribbons trailing into tiny constellations…" className="w-full resize-y rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {field('Visual language', style, STYLES, setStyle)}
          {field('Mood', mood, MOODS, setMood)}
          {field('Motion direction', motion, MOTIONS, setMotion)}
          {field('Palette', palette, PALETTES, setPalette)}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <label className="text-xs text-muted-foreground">Canvas <select value={aspect} onChange={e => setAspect(e.target.value)} className="ml-2 rounded-lg border border-border bg-background px-2 py-1.5 text-foreground"><option>16:9</option><option>9:16</option><option>1:1</option><option>4:3</option></select></label>
          <label className="text-xs text-muted-foreground">Length <select value={duration} onChange={e => setDuration(+e.target.value)} className="ml-2 rounded-lg border border-border bg-background px-2 py-1.5 text-foreground">{[5,8,10,12,15,20,30].map(v => <option key={v} value={v}>{v}s</option>)}</select></label>
          <label className="text-xs text-muted-foreground">Elements <select value={complexity} onChange={e => setComplexity(+e.target.value)} className="ml-2 rounded-lg border border-border bg-background px-2 py-1.5 text-foreground">{[5,7,10,12,15,18].map(v => <option key={v} value={v}>{v}</option>)}</select></label>
          <button disabled={busy || prompt.trim().length < 3} onClick={generate} className="ml-auto inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}{busy ? 'Inventing your animation…' : plan ? 'Refine current animation' : 'Generate animation'}</button>
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0 space-y-3">
          <div className="overflow-hidden rounded-2xl border border-border bg-[#0b0d19]">
            <canvas ref={canvasRef} className="block h-auto max-h-[680px] w-full object-contain" />
          </div>
          {plan && onApply && <button onClick={() => onApply(plan, duration)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><WandSparkles size={15} /> Apply layers to Motion Animator</button>}
          {plan && <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-3">
            <button onClick={() => setPlaying(v => !v)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Pause' : 'Play'}</button>
            <span className="font-mono text-xs text-muted-foreground">{elapsed.toFixed(1)}s / {duration}s</span>
            <button onClick={exportPng} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs"><ImageIcon size={14} /> PNG frame</button>
            <button disabled={recording} onClick={exportVideo} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs disabled:opacity-50">{recording ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}{recording ? 'Recording…' : 'Export WebM'}</button>
          </div>}
          {plan && <div className="rounded-xl border border-border bg-card/70 p-4"><div className="text-xs font-semibold uppercase tracking-wider text-primary">{plan.title}</div><p className="mt-1 text-sm text-muted-foreground">{plan.concept}</p></div>}
          {!plan && <div className="rounded-xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">Your original animation will appear here. Each generation creates a new composition, object arrangement and motion language.</div>}
        </div>
        <aside className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center gap-2"><SlidersHorizontal size={16} className="text-primary" /><h3 className="font-semibold">Live customization</h3></div>
          <p className="text-xs text-muted-foreground">Change the feel after generation. These controls update the animation in real time.</p>
          {range('Playback speed', speed, .2, 2.5, .1, setSpeed)}
          {range('Motion intensity', energy, .2, 2.4, .1, setEnergy)}
          {range('Particle field', particles, 0, 140, 4, setParticles)}
          {range('Camera drift', camera, 0, 2, .1, setCamera)}
          <label className="block space-y-1 text-xs"><span className="text-muted-foreground">Custom overlay text</span><input value={overlay} onChange={e => setOverlay(e.target.value)} placeholder="Optional title or signature" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-sm" /></label>
          <div className="space-y-2 border-t border-border pt-3">
            {[[glow,setGlow,'Bloom / glow'],[trails,setTrails,'Motion trails'],[wire,setWire,'Wireframe pass']].map(([v, set, label]: any) => <label key={label} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={v} onChange={e => set(e.target.checked)} className="accent-[hsl(var(--primary))]" />{label}</label>)}
          </div>
          {plan && <button onClick={() => { setPlan(null); setElapsed(0); }} className="w-full rounded-lg border border-border px-3 py-2 text-xs text-muted-foreground hover:text-foreground">Clear canvas</button>}
          <p className="text-[11px] leading-relaxed text-muted-foreground">The AI invents the composition. You control timing, intensity, particles, camera, glow, trails, wireframe, aspect ratio and export.</p>
        </aside>
      </div>
    </div>
  );
}
