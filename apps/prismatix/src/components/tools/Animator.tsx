import { useEffect, useMemo, useRef, useState } from 'react';
import { Play, Pause, Square as Stop, Plus, Trash2, Diamond, Repeat, Download, Square, Circle, Type, Star } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { Code } from './shared';
import AiAnimation, { type Plan } from './AiAnimation';
import { dataKey, drive, loadData, useProjectId } from '../../lib/drive';
import { toast } from 'sonner';
import ProjectVersionHistory from '../ProjectVersionHistory';

type Props = { x: number; y: number; rot: number; scale: number; opacity: number; blur: number; skew: number; radius: number };
type Key = { t: number; p: Props; ease: Ease };
type Shape = 'rect' | 'circle' | 'text' | 'star';
type Layer = { id: string; name: string; shape: Shape; color: string; w: number; h: number; text: string; keys: Key[]; visible: boolean };
type Ease = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | 'back' | 'bounce' | 'elastic';
const EASE: Record<Ease, (t: number) => number> = {
  linear: t => t, easeIn: t => t * t * t, easeOut: t => 1 - (1 - t) ** 3, easeInOut: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
  back: t => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2,
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  elastic: t => t === 0 || t === 1 ? t : 2 ** (-10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1,
};
const CSS_EASE: Record<Ease, string> = { linear: 'linear', easeIn: 'cubic-bezier(.55,.06,.68,.19)', easeOut: 'cubic-bezier(.22,1,.36,1)', easeInOut: 'cubic-bezier(.65,0,.35,1)', back: 'cubic-bezier(.34,1.56,.64,1)', bounce: 'cubic-bezier(.34,1.8,.64,1)', elastic: 'cubic-bezier(.5,2.2,.4,.8)' };
const BASE: Props = { x: 0, y: 0, rot: 0, scale: 1, opacity: 1, blur: 0, skew: 0, radius: 16 };
const FIELDS: { k: keyof Props; label: string; min: number; max: number; step?: number }[] = [
  { k: 'x', label: 'X', min: -300, max: 300 }, { k: 'y', label: 'Y', min: -180, max: 180 }, { k: 'rot', label: 'Rotate', min: -720, max: 720 },
  { k: 'scale', label: 'Scale', min: 0, max: 3, step: .05 }, { k: 'opacity', label: 'Opacity', min: 0, max: 1, step: .05 }, { k: 'skew', label: 'Skew', min: -45, max: 45 },
  { k: 'blur', label: 'Blur', min: 0, max: 20 }, { k: 'radius', label: 'Corner', min: 0, max: 100 },
];
const uid = () => Math.random().toString(36).slice(2, 8);
const mk = (shape: Shape, color: string, n: number): Layer => ({ id: uid(), name: `${shape} ${n}`, shape, color, w: 90, h: 90, text: 'Prismatix', visible: true, keys: [{ t: 0, p: { ...BASE, x: -150 }, ease: 'easeInOut' }, { t: 1, p: { ...BASE, x: 150, rot: 180 }, ease: 'easeInOut' }] });

function sample(keys: Key[], t: number): Props {
  const k = [...keys].sort((a, b) => a.t - b.t); if (t <= k[0].t) return k[0].p; if (t >= k[k.length - 1].t) return k[k.length - 1].p;
  const i = k.findIndex(x => x.t > t), a = k[i - 1], b = k[i], e = EASE[a.ease]((t - a.t) / (b.t - a.t));
  const o = {} as Props; (Object.keys(BASE) as (keyof Props)[]).forEach(f => { o[f] = a.p[f] + (b.p[f] - a.p[f]) * e; }); return o;
}
const tf = (p: Props) => `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.rot.toFixed(1)}deg) scale(${p.scale.toFixed(3)}) skewX(${p.skew.toFixed(1)}deg)`;
const STAR = 'polygon(50% 0%,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%)';

const PRESETS: Record<string, (l: Layer) => Key[]> = {
  'Bounce in': () => [{ t: 0, p: { ...BASE, y: -170, scale: .6 }, ease: 'bounce' }, { t: .6, p: { ...BASE }, ease: 'linear' }, { t: 1, p: { ...BASE }, ease: 'linear' }],
  'Spin & fade': () => [{ t: 0, p: { ...BASE, opacity: 0, rot: -360, scale: .2 }, ease: 'back' }, { t: .7, p: { ...BASE }, ease: 'easeIn' }, { t: 1, p: { ...BASE, opacity: 0, scale: 1.6, blur: 10 }, ease: 'linear' }],
  'Orbit': () => Array.from({ length: 9 }, (_, i) => ({ t: i / 8, p: { ...BASE, x: Math.cos(i / 8 * Math.PI * 2) * 160, y: Math.sin(i / 8 * Math.PI * 2) * 110, rot: i * 45 }, ease: 'linear' as Ease })),
  'Jelly': () => [0, .2, .4, .6, .8, 1].map((t, i) => ({ t, p: { ...BASE, scale: i % 2 ? 1.25 : .85, skew: i % 2 ? 12 : -12 }, ease: 'easeInOut' as Ease })),
  'Slide & squash': () => [{ t: 0, p: { ...BASE, x: -220 }, ease: 'easeIn' }, { t: .45, p: { ...BASE, x: 200, skew: -20 }, ease: 'elastic' }, { t: 1, p: { ...BASE, x: 200 }, ease: 'linear' }],
};

export default function Animator() {
  const projectId = useProjectId('animation');
  const [showAI, setShowAI] = useState(false);
  const [ready, setReady] = useState(false);
  const [layers, setLayers] = useState<Layer[]>(() => [mk('rect', '#8b7bff', 1), { ...mk('circle', '#2ef2c4', 2), keys: PRESETS.Orbit(null as never) }]);
  const [sel, setSel] = useState(layers[0].id);
  const [dur, setDur] = useState(2.4); const [t, setT] = useState(0); const [playing, setPlaying] = useState(true); const [loop, setLoop] = useState(true);
  const [alt, setAlt] = useState(false); const [bg, setBg] = useState('#0b0b12'); const [trail, setTrail] = useState(false);
  const raf = useRef(0); const last = useRef(0); const bar = useRef<HTMLDivElement>(null);
  const L = layers.find(l => l.id === sel) ?? layers[0];
  const upd = (f: (l: Layer) => Layer) => setLayers(ls => ls.map(l => l.id === L.id ? f(l) : l));
  const atKey = L.keys.findIndex(k => Math.abs(k.t - t) < .012);
  const cur = sample(L.keys, t);

  useEffect(() => {
    if (!playing) return; last.current = performance.now();
    const f = (n: number) => { const d = (n - last.current) / 1000 / dur; last.current = n; setT(v => { let x = v + d; if (x > 1) { if (!loop) { setPlaying(false); return 1; } x %= 1; } return x; }); raf.current = requestAnimationFrame(f); };
    raf.current = requestAnimationFrame(f); return () => cancelAnimationFrame(raf.current);
  }, [playing, dur, loop]);

  const setProp = (k: keyof Props, v: number) => upd(l => {
    const keys = [...l.keys]; const i = keys.findIndex(x => Math.abs(x.t - t) < .012);
    if (i > -1) keys[i] = { ...keys[i], p: { ...keys[i].p, [k]: v } }; else keys.push({ t: +t.toFixed(3), p: { ...sample(l.keys, t), [k]: v }, ease: 'easeInOut' });
    return { ...l, keys: keys.sort((a, b) => a.t - b.t) };
  });
  const scrub = (e: React.PointerEvent) => { const r = bar.current!.getBoundingClientRect(); setT(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width))); setPlaying(false); };
  const tt = alt ? (t < .5 ? t * 2 : 2 - t * 2) : t;

  useEffect(() => {
    if (!projectId) return;
    const saved = loadData<{ layers?: Layer[]; dur?: number; bg?: string; trail?: boolean; loop?: boolean; alt?: boolean }>(projectId);
    if (saved?.layers?.length) { setLayers(saved.layers); setSel(saved.layers[0].id); setDur(saved.dur ?? 2.4); setBg(saved.bg ?? '#0b0b12'); setTrail(!!saved.trail); setLoop(saved.loop ?? true); setAlt(!!saved.alt); }
    setReady(true);
  }, [projectId]);

  useEffect(() => {
    if (!projectId || !ready) return;
    localStorage.setItem(dataKey(projectId), JSON.stringify({ title: 'Motion animation', layers, dur, bg, trail, loop, alt }));
    drive.touch(projectId, 'Motion animation');
  }, [projectId, ready, layers, dur, bg, trail, loop, alt]);

  const applyAiPlan = (plan: Plan, seconds: number) => {
    const next = plan.objects.map((o, i) => {
      const shape: Shape = o.shape === 'text' ? 'text' : ['ring', 'orb'].includes(o.shape) ? 'circle' : ['star', 'polygon'].includes(o.shape) ? 'star' : 'rect';
      const x = (o.x - .5) * 520, y = (o.y - .5) * 320;
      const p0 = { ...BASE, x, y, rot: o.rotation * 57.3, scale: .72, opacity: .72 };
      const p1 = { ...BASE, x: x + Math.cos(o.phase) * 80 * o.speed, y: y + Math.sin(o.phase) * 60 * o.speed, rot: o.rotation * 57.3 + 180, scale: 1.12, opacity: 1 };
      const p2 = { ...BASE, x: x - Math.cos(o.phase) * 65 * o.speed, y: y - Math.sin(o.phase) * 45 * o.speed, rot: o.rotation * 57.3 + 360, scale: .88, opacity: .82 };
      return { id: uid(), name: o.label || `${shape} ${i + 1}`, shape, color: o.color || plan.palette[i % plan.palette.length] || '#8b7bff', w: Math.max(28, o.size), h: Math.max(28, o.size), text: o.label || 'Prismatix', visible: true, keys: [{ t: 0, p: p0, ease: 'easeInOut' as Ease }, { t: .5, p: p1, ease: 'easeInOut' as Ease }, { t: 1, p: p2, ease: 'easeInOut' as Ease }] } as Layer;
    });
    setLayers(next); setSel(next[0]?.id ?? ''); setDur(Math.max(.2, seconds)); setBg(plan.background || '#0b0b12'); setT(0); setPlaying(true); setShowAI(false);
    toast.success('AI animation converted into editable keyframe layers.');
  };

  const css = useMemo(() => layers.map((l, i) => {
    const frames = [...l.keys].sort((a, b) => a.t - b.t).map(k => `  ${(k.t * 100).toFixed(1)}% { transform: ${tf(k.p)}; opacity: ${k.p.opacity}; filter: blur(${k.p.blur}px); border-radius: ${l.shape === 'circle' ? '50%' : k.p.radius + 'px'}; animation-timing-function: ${CSS_EASE[k.ease]}; }`).join('\n');
    return `.layer-${i + 1} {\n  width: ${l.w}px; height: ${l.h}px; background: ${l.color};${l.shape === 'star' ? `\n  clip-path: ${STAR};` : ''}\n  animation: anim-${i + 1} ${dur}s ${loop ? 'infinite' : '1'}${alt ? ' alternate' : ''} both;\n}\n@keyframes anim-${i + 1} {\n${frames}\n}`;
  }).join('\n\n'), [layers, dur, loop, alt]);

  const exportHtml = () => {
    const body = layers.map((l, i) => `<div class="layer-${i + 1}" style="position:absolute">${l.shape === 'text' ? l.text : ''}</div>`).join('');
    const html = `<!doctype html><html><head><style>body{margin:0;height:100vh;display:grid;place-items:center;background:${bg};font:800 32px system-ui;color:#fff;overflow:hidden}\n${css.replace(/background: ([^;]+);(?=[\s\S]*?)/g, (m) => m)}</style></head><body>${body}</body></html>`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = 'animation.html'; a.click();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card/70 p-3">
        <div><div className="text-sm font-semibold">Motion Animator</div><div className="text-xs text-muted-foreground">Autosaves to Prismatix Drive{projectId ? ` · ${projectId.slice(0, 8)}` : ''}</div></div>
        <div className="flex items-center gap-2">{projectId && <ProjectVersionHistory projectId={projectId} />}<button onClick={() => setShowAI(v => !v)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground"><Star size={14} /> {showAI ? 'Close AI generator' : 'Generate with AI'}</button></div>
      </div>
      {showAI && <div className="rounded-xl border border-primary/30 bg-card p-3"><AiAnimation onApply={applyAiPlan} /></div>}
      <div className="flex flex-wrap items-center gap-2">
        {(['rect', 'circle', 'star', 'text'] as Shape[]).map(s => { const I = { rect: Square, circle: Circle, star: Star, text: Type }[s]; return <button key={s} onClick={() => { const n = mk(s, ['#ff5fa2', '#ffd23f', '#3ee8ff', '#8b7bff'][layers.length % 4], layers.length + 1); setLayers(ls => [...ls, n]); setSel(n.id); }} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:border-primary/60"><Plus size={13} /><I size={14} /> {s}</button>; })}
        <div className="ml-auto flex items-center gap-2 text-xs text-muted-foreground">Background <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent" /></div>
      </div>
      <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
        <div className="relative h-[380px] overflow-hidden rounded-xl border border-border" style={{ background: bg }}>
          <div className="absolute inset-0 opacity-20 [background-image:linear-gradient(#fff1_1px,transparent_1px),linear-gradient(90deg,#fff1_1px,transparent_1px)] [background-size:40px_40px]" />
          {layers.filter(l => l.visible).map(l => {
            const draw = (time: number, o = 1, key?: string) => { const p = sample(l.keys, time); return (
              <div key={key ?? l.id} onPointerDown={() => setSel(l.id)} className={cn('absolute left-1/2 top-1/2 grid cursor-pointer place-items-center font-black text-white', l.id === sel && o === 1 && 'outline outline-2 outline-offset-4 outline-white/40')}
                style={{ width: l.shape === 'text' ? 'auto' : l.w, height: l.shape === 'text' ? 'auto' : l.h, marginLeft: l.shape === 'text' ? 0 : -l.w / 2, marginTop: l.shape === 'text' ? 0 : -l.h / 2, background: l.shape === 'text' ? 'none' : l.color, color: l.color, fontSize: 36, borderRadius: l.shape === 'circle' ? '50%' : p.radius, clipPath: l.shape === 'star' ? STAR : undefined, transform: tf(p), opacity: p.opacity * o, filter: `blur(${p.blur}px)` }}>{l.shape === 'text' ? l.text : ''}</div>); };
            return <div key={l.id}>{trail && [.08, .16, .24].map((d, i) => draw(Math.max(0, tt - d / dur), .25 - i * .07, l.id + i))}{draw(tt)}</div>;
          })}
        </div>
        <div className="space-y-3 text-sm">
          <div className="max-h-36 space-y-1 overflow-auto">{layers.map(l => (
            <div key={l.id} onClick={() => setSel(l.id)} className={cn('flex cursor-pointer items-center gap-2 rounded-lg border px-2 py-1.5', l.id === sel ? 'border-primary bg-primary/10' : 'border-border')}>
              <span className="h-3 w-3 rounded-sm" style={{ background: l.color }} /><input value={l.name} onChange={e => setLayers(ls => ls.map(x => x.id === l.id ? { ...x, name: e.target.value } : x))} className="min-w-0 flex-1 bg-transparent text-xs outline-none" />
              <input type="checkbox" checked={l.visible} onChange={e => setLayers(ls => ls.map(x => x.id === l.id ? { ...x, visible: e.target.checked } : x))} title="Visible" />
              <button onClick={e => { e.stopPropagation(); if (layers.length > 1) { setLayers(ls => ls.filter(x => x.id !== l.id)); setSel(layers.find(x => x.id !== l.id)!.id); } }} className="text-muted-foreground hover:text-destructive"><Trash2 size={13} /></button>
            </div>))}</div>
          <div className="flex items-center gap-2"><input type="color" value={L.color} onChange={e => upd(l => ({ ...l, color: e.target.value }))} className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent" />
            {L.shape === 'text' ? <input value={L.text} onChange={e => upd(l => ({ ...l, text: e.target.value }))} className="min-w-0 flex-1 rounded-md border border-border bg-transparent px-2 py-1" /> :
              <><label className="text-xs text-muted-foreground">W <input type="number" value={L.w} onChange={e => upd(l => ({ ...l, w: +e.target.value }))} className="w-14 rounded border border-border bg-transparent px-1" /></label><label className="text-xs text-muted-foreground">H <input type="number" value={L.h} onChange={e => upd(l => ({ ...l, h: +e.target.value }))} className="w-14 rounded border border-border bg-transparent px-1" /></label></>}</div>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5">{FIELDS.map(f => (
            <label key={f.k} className="text-xs"><div className="flex justify-between text-muted-foreground"><span>{f.label}</span><span className="font-mono">{cur[f.k].toFixed(f.step ? 2 : 0)}</span></div>
              <input type="range" min={f.min} max={f.max} step={f.step ?? 1} value={cur[f.k]} onChange={e => setProp(f.k, +e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>))}</div>
          {atKey > -1 && <label className="flex items-center gap-2 text-xs">Ease to next <select value={L.keys[atKey].ease} onChange={e => upd(l => ({ ...l, keys: l.keys.map((k, i) => i === atKey ? { ...k, ease: e.target.value as Ease } : k) }))} className="flex-1 rounded border border-border bg-card px-1 py-1">{Object.keys(EASE).map(e => <option key={e}>{e}</option>)}</select></label>}
          <select value="" onChange={e => { if (e.target.value) upd(l => ({ ...l, keys: PRESETS[e.target.value](l) })); }} className="w-full rounded-md border border-border bg-card px-2 py-1.5 text-xs"><option value="">Apply motion preset…</option>{Object.keys(PRESETS).map(p => <option key={p}>{p}</option>)}</select>
        </div>
      </div>
      <div className="rounded-xl border border-border p-3">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <button onClick={() => setPlaying(p => !p)} className="rounded-lg bg-primary p-2 text-primary-foreground">{playing ? <Pause size={15} /> : <Play size={15} />}</button>
          <button onClick={() => { setPlaying(false); setT(0); }} className="rounded-lg border border-border p-2"><Stop size={15} /></button>
          <button onClick={() => setLoop(v => !v)} className={cn('rounded-lg border p-2', loop ? 'border-primary text-primary' : 'border-border')} title="Loop"><Repeat size={15} /></button>
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={alt} onChange={e => setAlt(e.target.checked)} /> Ping-pong</label>
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={trail} onChange={e => setTrail(e.target.checked)} /> Motion blur ghosts</label>
          <button onClick={() => upd(l => atKey > -1 ? { ...l, keys: l.keys.length > 2 ? l.keys.filter((_, i) => i !== atKey) : l.keys } : { ...l, keys: [...l.keys, { t: +t.toFixed(3), p: cur, ease: 'easeInOut' as Ease }].sort((a, b) => a.t - b.t) })} className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs"><Diamond size={12} /> {atKey > -1 ? 'Remove key' : 'Add key'}</button>
          <span className="font-mono text-xs text-muted-foreground">{(t * dur).toFixed(2)}s /</span>
          <input type="number" step={.1} min={.2} value={dur} onChange={e => setDur(Math.max(.2, +e.target.value))} className="w-16 rounded border border-border bg-transparent px-1 text-xs" />
          <button onClick={exportHtml} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs"><Download size={12} /> Export HTML</button>
        </div>
        <div ref={bar} onPointerDown={e => { (e.target as Element).setPointerCapture(e.pointerId); scrub(e); }} onPointerMove={e => e.buttons && scrub(e)} className="relative cursor-ew-resize select-none space-y-1 py-1">
          {layers.map(l => (
            <div key={l.id} className={cn('relative h-6 rounded', l.id === sel ? 'bg-primary/15' : 'bg-muted/40')}>
              {l.keys.map((k, i) => <span key={i} className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-white/70" style={{ left: `${k.t * 100}%`, background: l.color }} />)}
            </div>))}
          <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary shadow-[0_0_8px_hsl(var(--primary))]" style={{ left: `${t * 100}%` }} />
        </div>
      </div>
      <Code code={css} label="CSS keyframes" />
    </div>
  );
}
