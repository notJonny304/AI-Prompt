import AiCreate from '../studio/AiCreate';
import { dataKey, useProjectId } from '../lib/drive';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Copy, Trash2, ChevronUp, ChevronDown, Presentation, FileDown, Palette, X, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { toast } from 'sonner';
import { PDFDocument } from 'pdf-lib';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { cn } from '@project/components/lib/utils';
import StudioFrame, { actBtn, primaryBtn, sceneOps, usePlayer } from '../studio/StudioFrame';
import Stage from '../studio/Stage';
import AddBar from '../studio/AddBar';
import Inspector from '../studio/Inspector';
import { SceneView, Thumb } from '../studio/ElView';
import { useHistory } from '../studio/useHistory';
import { prepare, sceneCanvas } from '../studio/canvas';
import { grad, makeEl, makeScene, solid, uid, type Ease, type Fill, type Scene, type Transition } from '../studio/types';
import { sceneLen } from '../studio/anim';
import { DECK_TEMPLATES } from '../studio/templates';
import TemplateGallery from '../studio/TemplateGallery';
import DriveAssetPicker from '../studio/DriveAssetPicker';

type Doc = { title: string; wide: boolean; slides: Scene[]; active: number };
const THEMES: { name: string; bg: Fill; fg: string; accent: string }[] = [
  { name: 'Midnight', bg: solid('#0d0f17'), fg: '#f2f3f7', accent: '#5ef0ff' }, { name: 'Paper', bg: solid('#faf7f0'), fg: '#1c1917', accent: '#e2562b' },
  { name: 'Aurora', bg: grad('#0f172a', '#312e81', 135), fg: '#ffffff', accent: '#a78bfa' }, { name: 'Sunset', bg: grad('#f97316', '#db2777', 135), fg: '#ffffff', accent: '#fde68a' },
  { name: 'Forest', bg: grad('#052e16', '#14532d', 160), fg: '#ecfdf5', accent: '#86efac' }, { name: 'Mono', bg: solid('#ffffff'), fg: '#0a0a0a', accent: '#0a0a0a' },
];
const LAYOUTS = ['Title', 'Title & body', 'Section header', 'Two columns', 'Big number', 'Blank'] as const;

function layout(kind: (typeof LAYOUTS)[number], W: number, H: number, fg: string, accent: string, bg: Fill): Scene {
  const t = (p: Parameters<typeof makeEl>[2]) => makeEl('text', { x: 0, y: 0 }, { color: fg, ...p });
  const els = {
    'Title': [t({ x: 120, y: H * .36, w: W - 240, h: 140, text: 'Presentation title', size: 110, align: 'center', anim: 'rise' }), t({ x: 120, y: H * .36 + 170, w: W - 240, h: 60, text: 'Subtitle or presenter name', size: 40, weight: 400, align: 'center', color: accent, anim: 'fade', delay: .4 })],
    'Title & body': [t({ x: 110, y: 90, w: W - 220, h: 100, text: 'Slide title', size: 72, anim: 'slideRight' }), t({ x: 110, y: 240, w: W - 220, h: H - 340, text: '• First point\n• Second point\n• Third point', size: 40, weight: 400, anim: 'fade', delay: .3 })],
    'Section header': [makeEl('rect', { x: 110, y: H / 2 - 110 }, { w: 14, h: 220, radius: 7, fill: solid(accent) }), t({ x: 160, y: H / 2 - 100, w: W - 300, h: 120, text: 'Section', size: 100, anim: 'slideLeft' }), t({ x: 160, y: H / 2 + 30, w: W - 300, h: 60, text: 'What this part covers', size: 36, weight: 400, color: accent })],
    'Two columns': [t({ x: 110, y: 90, w: W - 220, h: 100, text: 'Compare', size: 72 }), t({ x: 110, y: 240, w: W / 2 - 160, h: 400, text: 'Left column text', size: 36, weight: 400, anim: 'slideUp' }), t({ x: W / 2 + 50, y: 240, w: W / 2 - 160, h: 400, text: 'Right column text', size: 36, weight: 400, anim: 'slideUp', delay: .25 })],
    'Big number': [t({ x: 110, y: H * .2, w: W - 220, h: 300, text: '87%', size: 280, align: 'center', color: accent, anim: 'pop', glow: 20 }), t({ x: 110, y: H * .2 + 320, w: W - 220, h: 60, text: 'of people remember the big number', size: 40, weight: 400, align: 'center', anim: 'fade', delay: .5 })],
    'Blank': [],
  }[kind];
  return makeScene({ bg, els, transition: 'fade' });
}

export default function Slides() {
  const id = useProjectId('slides');
  return id ? <SlidesEditor key={id} pkey={dataKey(id)} /> : null;
}

function SlidesEditor({ pkey }: { pkey: string }) {
  const h = useHistory<Doc>(pkey, () => ({ title: 'My presentation', wide: true, active: 0, slides: [layout('Title', 1600, 900, '#f2f3f7', '#5ef0ff', solid('#0d0f17')), layout('Title & body', 1600, 900, '#f2f3f7', '#5ef0ff', solid('#0d0f17'))] }));
  const { slides, wide } = h.state; const active = Math.min(h.state.active, slides.length - 1);
  const W = wide ? 1600 : 1200, H = 900;
  const ops = sceneOps(h, d => d.slides[Math.min(d.active, d.slides.length - 1)], (d, s) => ({ ...d, slides: d.slides.map((x, i) => (i === Math.min(d.active, d.slides.length - 1) ? s : x)) }));
  const [sel, setSel] = useState<string | null>(null);
  const [presenting, setPresenting] = useState(false);
  const [demo, setDemo] = useState(false);
  const [busy, setBusy] = useState(false);
  const center = useRef({ x: 0, y: 0 });
  const player = usePlayer();
  const go = (i: number) => { h.live(d => ({ ...d, active: Math.max(0, Math.min(d.slides.length - 1, i)) })); setSel(null); };
  const cur = slides[active];
  const deckItems = useCallback(() => DECK_TEMPLATES.map(t => { const sl = t.slides(W, H); return { name: t.name, topic: t.topic, scene: sl[0], count: sl.length }; }), [W, H]);
  const themeOf = () => { const fg = cur.els.find(e => e.type === 'text')?.color ?? '#f2f3f7'; return { fg, accent: '#5ef0ff', bg: cur.bg }; };

  const addSlide = (k: (typeof LAYOUTS)[number]) => { const t = themeOf(); h.set(d => { const s = [...d.slides]; s.splice(active + 1, 0, layout(k, W, H, t.fg, t.accent, t.bg)); return { ...d, slides: s, active: active + 1 }; }); setSel(null); };
  const mutate = (fn: (s: Scene[]) => Scene[], next = active) => { h.set(d => { const s = fn([...d.slides]); return { ...d, slides: s, active: Math.max(0, Math.min(s.length - 1, next)) }; }); setSel(null); };
  const applyTheme = (th: (typeof THEMES)[number]) => h.set(d => ({ ...d, slides: d.slides.map(s => ({ ...s, bg: th.bg, els: s.els.map(e => (e.type === 'text' ? { ...e, color: e.color === themeOf().accent ? th.accent : th.fg } : e)) })) }));

  const exportPdf = async () => {
    setBusy(true);
    try {
      const imgs = await prepare(slides); const pdf = await PDFDocument.create();
      for (const s of slides) {
        const c = sceneCanvas(s, W, H, 1.25, imgs); const png = await pdf.embedPng(c.toDataURL('image/png'));
        pdf.addPage([W * .6, H * .6]).drawImage(png, { x: 0, y: 0, width: W * .6, height: H * .6 });
      }
      const bytes = await pdf.save(); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([bytes as BlobPart], { type: 'application/pdf' })); a.download = `${h.state.title}.pdf`; a.click();
      toast.success('PDF downloaded');
    } catch { toast.error('Export failed. An image may block downloads.'); }
    setBusy(false);
  };

  const left = (
    <div className="space-y-2 p-2">
      <DropdownMenu><DropdownMenuTrigger className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-border py-2 text-xs text-muted-foreground hover:border-primary hover:text-primary"><Plus size={13} /> New slide</DropdownMenuTrigger>
        <DropdownMenuContent>{LAYOUTS.map(l => <DropdownMenuItem key={l} onClick={() => addSlide(l)}>{l}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>
      {slides.map((s, i) => (
        <div key={s.id} className="group relative">
          <button onClick={() => go(i)} className={cn('flex w-full gap-1.5 rounded-lg p-1.5 text-left', i === active ? 'bg-primary/15 ring-1 ring-primary' : 'hover:bg-accent')}>
            <span className="w-4 pt-1 text-[10px] text-muted-foreground">{i + 1}</span>
            <div className="overflow-hidden rounded ring-1 ring-white/10"><Thumb scene={s} W={W} H={H} width={150} /></div>
          </button>
          {i === active && <div className="mt-1 flex justify-end gap-0.5">
            {[[ChevronUp, 'Move up', () => i > 0 && mutate(a => { [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a; }, i - 1)], [ChevronDown, 'Move down', () => i < slides.length - 1 && mutate(a => { [a[i + 1], a[i]] = [a[i], a[i + 1]]; return a; }, i + 1)],
              [Copy, 'Duplicate', () => mutate(a => { a.splice(i + 1, 0, { ...structuredClone(s), id: uid(), els: s.els.map(e => ({ ...e, id: uid() })) }); return a; }, i + 1)],
              [Trash2, 'Delete', () => slides.length > 1 && mutate(a => a.filter((_, j) => j !== i), i - 1)]].map(([I, t, f]) => { const Icon = I as typeof Copy; return <button key={t as string} title={t as string} onClick={f as () => void} className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"><Icon size={13} /></button>; })}
          </div>}
        </div>
      ))}
    </div>
  );

  return (
    <StudioFrame title={h.state.title} onTitle={title => h.live(d => ({ ...d, title }))} projectId={pkey.slice(9)} {...h}
      actions={<>
        <DriveAssetPicker label="Insert from Drive" onSelect={(src, name) => { const el = makeEl('image', { x: W * .2, y: H * .18 }, { w: W * .6, h: H * .64, src, elName: name, anim: 'fade', delay: 0, dur: .8, radius: 12, shadow: 12 }); ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); }} />
        <AiCreate kind="slides" lookKey={pkey} W={W} H={H} existingContent={JSON.stringify(h.state).slice(0, 48000)} onApply={r => { h.set(d => ({ ...d, title: r.append ? d.title : r.title, slides: r.append ? [...d.slides, ...r.scenes] : r.scenes, active: r.append ? d.slides.length : 0 })); setSel(null); }} />
        <TemplateGallery btnClass={actBtn} W={W} H={H} label="Deck templates" items={deckItems} onPick={i => { const d0 = DECK_TEMPLATES[i]; h.set(d => ({ ...d, title: d0.name, slides: d0.slides(W, H), active: 0 })); setSel(null); }} />
        <DropdownMenu><DropdownMenuTrigger className={actBtn}><Palette size={14} /> Theme</DropdownMenuTrigger>
          <DropdownMenuContent align="end">{THEMES.map(t => <DropdownMenuItem key={t.name} onClick={() => applyTheme(t)}><span className="mr-2 h-4 w-6 rounded ring-1 ring-white/20" style={{ background: t.bg.kind === 'solid' ? t.bg.a : `linear-gradient(135deg, ${t.bg.a}, ${t.bg.b})` }} />{t.name}</DropdownMenuItem>)}
            <DropdownMenuItem onClick={() => h.set(d => ({ ...d, wide: !d.wide }))}>Switch to {wide ? '4:3' : '16:9'}</DropdownMenuItem></DropdownMenuContent></DropdownMenu>
        <button className={actBtn} onClick={() => player.play(sceneLen(cur.els))}><Play size={14} /> Animations</button>
        <button className={actBtn} disabled={busy} onClick={exportPdf}><FileDown size={14} /> {busy ? 'Exporting…' : 'PDF'}</button>
        <button className={primaryBtn} onClick={() => { setPresenting(true); document.documentElement.requestFullscreen?.().catch(() => {}); }}><Presentation size={14} /> Present</button>
      </>}
      toolbar={<AddBar center={() => center.current} onAdd={el => { ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); }} />}
      left={left}
      right={<Inspector scene={cur} {...ops} checkpoint={h.checkpoint} sel={sel} setSel={setSel} opts={{ shade: true, bgImage: true, notes: true, timing: false, transition: true }} onPreviewTransition={() => setDemo(true)} onPreview={() => player.play(sceneLen(cur.els))} />}>
      <Stage scene={cur} W={W} H={H} sel={sel} setSel={setSel} {...ops} checkpoint={h.checkpoint} centerRef={center} t={player.t ?? undefined} readOnly={player.playing} />
      {demo && <Present slides={slides} W={W} H={H} start={active} demo onClose={() => setDemo(false)} />}
      {presenting && <Present slides={slides} W={W} H={H} start={active} onClose={i => { setPresenting(false); go(i); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }} />}
    </StudioFrame>
  );
}

const EASE: Record<Ease, object> = { smooth: { ease: [.2, .8, .2, 1] }, snappy: { ease: [.7, 0, .2, 1] }, bouncy: { type: 'spring', bounce: .4 }, linear: { ease: 'linear' } };
const CLIP: Partial<Record<Transition, [string, string]>> = {
  wipe: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'], circle: ['circle(0% at 50% 50%)', 'circle(75% at 50% 50%)'],
  diamond: ['polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)', 'polygon(50% -50%, 150% 50%, 50% 150%, -50% 50%)'],
};
const ENTER: Record<Transition, object> = {
  none: {}, fade: { opacity: 0 }, slideLeft: { x: '100%' }, slideRight: { x: '-100%' }, slideUp: { y: '100%' }, slideDown: { y: '-100%' }, push: { x: '100%' },
  zoom: { scale: .6, opacity: 0 }, zoomOut: { scale: 1.4, opacity: 0 }, wipe: {}, circle: {}, diamond: {}, flip: { rotateY: 90, opacity: 0 },
  cube: { rotateY: 90, x: '50%', opacity: .4 }, blur: { filter: 'blur(30px)', opacity: 0 }, spin: { rotate: -180, scale: 0, opacity: 0 },
};
const EXIT: Partial<Record<Transition, object>> = {
  fade: { opacity: 0 }, push: { x: '-100%' }, zoom: { scale: 1.15, opacity: 0 }, zoomOut: { scale: .8, opacity: 0 }, flip: { rotateY: -90, opacity: 0 },
  cube: { rotateY: -90, x: '-50%', opacity: .4 }, blur: { filter: 'blur(30px)', opacity: 0 }, spin: { rotate: 180, scale: 0, opacity: 0 },
};
const variants = {
  enter: (t: Scene) => ({ ...ENTER[t.transition], ...(CLIP[t.transition] ? { clipPath: CLIP[t.transition]![0] } : {}), zIndex: 2 }),
  center: (t: Scene) => ({ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0, rotateY: 0, filter: 'blur(0px)', ...(CLIP[t.transition] ? { clipPath: CLIP[t.transition]![1] } : {}), zIndex: 2,
    transition: t.transition === 'none' ? { duration: 0 } : { duration: t.trDur ?? .7, ...EASE[t.trEase ?? 'smooth'] } }),
  exit: (t: Scene) => ({ ...(EXIT[t.transition] ?? { opacity: .999 }), zIndex: 1, transition: t.transition === 'none' ? { duration: 0 } : { duration: t.trDur ?? .7, ...EASE[t.trEase ?? 'smooth'] } }),
};

function Present({ slides, W, H, start, onClose, demo }: { slides: Scene[]; W: number; H: number; start: number; onClose: (i: number) => void; demo?: boolean }) {
  const [i, setI] = useState(demo ? Math.max(0, start - 1) : start);
  const [z, setZ] = useState(1);
  const player = usePlayer();
  const { play } = player;
  useEffect(() => { play(60); }, [i, play]);
  const closeRef = useRef(onClose); closeRef.current = onClose;
  useEffect(() => {
    if (!demo) return;
    const a = setTimeout(() => setI(start), 700);
    const b = setTimeout(() => closeRef.current(start), 700 + ((slides[start].trDur ?? .7) + 1.6) * 1000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [demo, start, slides]);
  useEffect(() => { const f = () => setZ(Math.min(innerWidth / W, innerHeight / H)); f(); addEventListener('resize', f); return () => removeEventListener('resize', f); }, [W, H]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (demo) { if (e.key === 'Escape') onClose(i); return; }
      if (['ArrowRight', ' ', 'PageDown', 'Enter'].includes(e.key)) setI(x => Math.min(slides.length - 1, x + 1));
      if (['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key)) setI(x => Math.max(0, x - 1));
      if (e.key === 'Escape') onClose(i);
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [slides.length, onClose, i, demo]);
  const s = slides[i];
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-black" style={{ perspective: 1600 }} onClick={() => !demo && setI(x => Math.min(slides.length - 1, x + 1))}>
      <AnimatePresence initial={false} custom={s}>
        <motion.div key={s.id} custom={s} variants={variants} initial="enter" animate="center" exit="exit"
          className="absolute" style={{ width: W * z, height: H * z }}>
          <div style={{ transform: `scale(${z})`, transformOrigin: '0 0', width: W, height: H }}><SceneView scene={s} W={W} H={H} t={player.t ?? 60} /></div>
        </motion.div>
      </AnimatePresence>
      {demo ? <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white backdrop-blur">Transition preview · Esc to close</div> :
      <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-xs text-white opacity-30 backdrop-blur transition hover:opacity-100" onClick={e => e.stopPropagation()}>
        <button onClick={() => setI(x => Math.max(0, x - 1))} aria-label="Previous"><ChevronLeft size={16} /></button>
        <span className="tabular-nums">{i + 1} / {slides.length}</span>
        <button onClick={() => setI(x => Math.min(slides.length - 1, x + 1))} aria-label="Next"><ChevronRight size={16} /></button>
        <button onClick={() => onClose(i)} className="ml-2" aria-label="Exit"><X size={16} /></button>
      </div>}
      {!demo && s.notes && <div className="absolute left-4 top-4 max-w-sm rounded-lg bg-black/60 p-3 text-xs text-white/80 opacity-0 backdrop-blur transition hover:opacity-100">{s.notes}</div>}
    </div>
  );
}
