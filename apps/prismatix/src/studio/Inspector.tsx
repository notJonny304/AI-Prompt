import { useRef } from 'react';
import { ArrowUpToLine, ArrowDownToLine, ChevronUp, ChevronDown, Copy, Trash2, Lock, Unlock, Play, ImagePlus, X, AlignLeft, AlignCenter, AlignRight, Italic } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { ANIMS, EASES, FONTS, SHADES, TEXT_ANIMS, TEXT_FX, TRANSITIONS, fillCss, uid, type El, type Fill, type Scene } from './types';
import { fxCss } from './textfx';
import { useImagePicker } from './AddBar';
import ImageFx from './ImageFx';

type Upd = (fn: (s: Scene) => Scene) => void;
export type InspectorOpts = { shade?: boolean; timing?: boolean; notes?: boolean; bgImage?: boolean; anims?: boolean; transition?: boolean };

const GRADS: Fill[] = [
  { kind: 'linear', a: '#ff5edb', b: '#5ef0ff', angle: 135 }, { kind: 'linear', a: '#f97316', b: '#facc15', angle: 135 }, { kind: 'linear', a: '#0f172a', b: '#334155', angle: 180 },
  { kind: 'linear', a: '#22d3ee', b: '#6366f1', angle: 120 }, { kind: 'linear', a: '#10b981', b: '#a3e635', angle: 135 }, { kind: 'radial', a: '#1e1b4b', b: '#020617', angle: 0 },
  { kind: 'linear', a: '#fb7185', b: '#fde68a', angle: 45 }, { kind: 'radial', a: '#ffffff', b: '#e2e8f0', angle: 0 }, { kind: 'linear', a: '#000000', b: '#7f1d1d', angle: 160 },
];

const Sec = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="space-y-1.5 border-b border-border px-2.5 py-2"><h4 className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{title}</h4>{children}</section>
);
const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <label className="flex items-center gap-1.5 text-xs"><span className="w-14 shrink-0 text-muted-foreground">{label}</span><div className="flex min-w-0 flex-1 items-center gap-1">{children}</div></label>
);
const inputCls = 'h-6 w-full min-w-0 rounded-md border border-border bg-background/60 px-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-primary';
const Num = ({ v, on, step = 1 }: { v: number; on: (n: number) => void; step?: number }) => <input type="number" step={step} value={Math.round(v * 100) / 100} onChange={e => on(+e.target.value)} className={inputCls} />;
const Range = ({ v, on, min, max, step = 1 }: { v: number; on: (n: number) => void; min: number; max: number; step?: number }) => (
  <><input type="range" min={min} max={max} step={step} value={v} onChange={e => on(+e.target.value)} className="min-w-0 flex-1 accent-[hsl(var(--primary))]" /><span className="w-8 text-right tabular-nums text-muted-foreground">{Math.round(v * 100) / 100}</span></>
);
const Color = ({ v, on }: { v: string; on: (c: string) => void }) => (
  <span className="flex items-center gap-1"><input type="color" value={v} onChange={e => on(e.target.value)} className="h-6 w-7 cursor-pointer rounded border border-border bg-transparent p-0.5" /><span className="font-mono text-[9px] text-muted-foreground">{v}</span></span>
);
const Pick = <T extends string>({ v, on, opts }: { v: T; on: (x: T) => void; opts: readonly (T | readonly [T, string])[] }) => (
  <select value={v} onChange={e => on(e.target.value as T)} className={inputCls}>{opts.map(o => { const [val, l] = Array.isArray(o) ? o : [o, o]; return <option key={val as string} value={val as string}>{l as string}</option>; })}</select>
);

export function FillEditor({ f, on }: { f: Fill; on: (f: Fill) => void }) {
  return (
    <div className="space-y-2">
      <div className="flex rounded-lg border border-border p-0.5 text-xs">{(['solid', 'linear', 'radial'] as const).map(k => (
        <button key={k} onClick={() => on({ ...f, kind: k })} className={cn('flex-1 rounded-md py-1 capitalize', f.kind === k ? 'bg-accent text-primary' : 'text-muted-foreground')}>{k}</button>))}</div>
      <Row label={f.kind === 'solid' ? 'Color' : 'From'}><Color v={f.a} on={a => on({ ...f, a })} /></Row>
      {f.kind !== 'solid' && <Row label="To"><Color v={f.b} on={b => on({ ...f, b })} /></Row>}
      {f.kind === 'linear' && <Row label="Angle"><Range v={f.angle} min={0} max={360} on={angle => on({ ...f, angle })} /></Row>}
      <div className="grid grid-cols-9 gap-1">{GRADS.map((g, i) => <button key={i} onClick={() => on(g)} className="aspect-square rounded-md ring-1 ring-white/10 transition hover:scale-110" style={{ background: fillCss(g) }} />)}</div>
    </div>
  );
}

type Props = { scene: Scene; set: Upd; live: Upd; checkpoint: () => void; sel: string | null; setSel: (id: string | null) => void; opts?: InspectorOpts; onPreview?: () => void; onPreviewTransition?: () => void };

export default function Inspector({ scene, set, live, checkpoint, sel, setSel, opts = {}, onPreview, onPreviewTransition }: Props) {
  const last = useRef(0);
  const edit: Upd = fn => { if (Date.now() - last.current > 700) checkpoint(); last.current = Date.now(); live(fn); };
  const { pick, isUploading } = useImagePicker();
  const el = scene.els.find(e => e.id === sel);
  const u = (patch: Partial<El>) => el && edit(s => ({ ...s, els: s.els.map(e => (e.id === el.id ? { ...e, ...patch } : e)) }));
  const us = (patch: Partial<Scene>) => edit(s => ({ ...s, ...patch }));

  if (!el) return (
    <div className="text-sm">
      <Sec title="Background"><FillEditor f={scene.bg} on={bg => us({ bg })} />
        {opts.bgImage && <div className="flex gap-1.5">
          <button disabled={isUploading} onClick={() => pick(url => set(s => ({ ...s, bgImg: url })))} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-border py-1.5 text-xs hover:bg-accent"><ImagePlus size={13} />{isUploading ? 'Uploading…' : scene.bgImg ? 'Replace image' : 'Background image'}</button>
          {scene.bgImg && <button onClick={() => set(s => ({ ...s, bgImg: '' }))} className="rounded-md border border-border px-2 hover:bg-accent" aria-label="Remove background image"><X size={13} /></button>}
        </div>}
      </Sec>
      {opts.shade && <Sec title="Shade & color grade">
        <Row label="Style"><Pick v={scene.shade.kind} opts={SHADES} on={kind => us({ shade: { ...scene.shade, kind } })} /></Row>
        {scene.shade.kind !== 'none' && <><Row label="Color"><Color v={scene.shade.color} on={color => us({ shade: { ...scene.shade, color } })} /></Row>
          <Row label="Amount"><Range v={scene.shade.amount} min={0} max={1} step={.05} on={amount => us({ shade: { ...scene.shade, amount } })} /></Row></>}
      </Sec>}
      {opts.timing && <Sec title="Timing">
        <Row label="Duration"><Range v={scene.dur} min={.5} max={15} step={.5} on={dur => us({ dur })} /></Row>
      </Sec>}
      {(opts.timing || opts.transition) && <Sec title="Transition in">
        <div className="grid grid-cols-4 gap-1">{TRANSITIONS.map(t => <button key={t} onClick={() => us({ transition: t })} className={cn('truncate rounded-md border px-1 py-1.5 text-[10px] capitalize', scene.transition === t ? 'border-primary bg-primary/15 text-primary' : 'border-border hover:bg-accent')}>{t.replace(/([A-Z])/g, ' $1')}</button>)}</div>
        {scene.transition !== 'none' && <><Row label="Duration"><Range v={scene.trDur ?? .7} min={.15} max={3} step={.05} on={trDur => us({ trDur })} /></Row>
          <Row label="Easing"><Pick v={scene.trEase ?? 'smooth'} opts={EASES} on={trEase => us({ trEase })} /></Row>
          {onPreviewTransition && <button onClick={onPreviewTransition} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary/15 py-1.5 text-xs text-primary hover:bg-primary/25"><Play size={13} /> Preview transition</button>}</>}
      </Sec>}
      {opts.notes && <Sec title="Speaker notes"><textarea value={scene.notes} onChange={e => us({ notes: e.target.value })} rows={4} placeholder="Notes only you see while presenting" className={cn(inputCls, 'h-auto py-1.5')} /></Sec>}
      <p className="p-4 text-xs text-muted-foreground">Select something to edit it. Double-click text to type. Shift-drag a corner to keep proportions; Ctrl+D duplicates; Ctrl+Z undoes.</p>
    </div>
  );

  const idx = scene.els.indexOf(el);
  const reorder = (to: number) => set(s => { const els = [...s.els]; els.splice(idx, 1); els.splice(Math.max(0, Math.min(els.length, to)), 0, el); return { ...s, els }; });
  const hasText = el.type !== 'image' && el.type !== 'path';
  const isShape = hasText && el.type !== 'text';
  return (
    <div className="text-sm">
      <div className="flex flex-wrap gap-0.5 border-b border-border p-2">
        {[[ArrowUpToLine, 'Bring to front', () => reorder(scene.els.length)], [ChevronUp, 'Forward', () => reorder(idx + 1)], [ChevronDown, 'Backward', () => reorder(idx - 1)], [ArrowDownToLine, 'Send to back', () => reorder(0)],
          [Copy, 'Duplicate', () => { const c = { ...structuredClone(el), id: uid(), x: el.x + 24, y: el.y + 24 }; set(s => ({ ...s, els: [...s.els, c] })); setSel(c.id); }],
          [el.locked ? Unlock : Lock, el.locked ? 'Unlock' : 'Lock', () => set(s => ({ ...s, els: s.els.map(e => (e.id === el.id ? { ...e, locked: !e.locked } : e)) }))],
          [Trash2, 'Delete', () => { set(s => ({ ...s, els: s.els.filter(e => e.id !== el.id) })); setSel(null); }]].map(([I, t, f]) => {
          const Icon = I as typeof Copy; return <button key={t as string} title={t as string} onClick={f as () => void} className="rounded-md p-1.5 hover:bg-accent"><Icon size={15} /></button>;
        })}
      </div>
      <Sec title="Position">
        <div className="grid grid-cols-2 gap-2"><Row label="X"><Num v={el.x} on={x => u({ x })} /></Row><Row label="Y"><Num v={el.y} on={y => u({ y })} /></Row>
          <Row label="W"><Num v={el.w} on={w => u({ w: Math.max(4, w) })} /></Row><Row label="H"><Num v={el.h} on={h => u({ h: Math.max(4, h) })} /></Row></div>
        <Row label="Rotate"><Range v={el.rot} min={-180} max={180} on={rot => u({ rot })} /></Row>
        <Row label="Opacity"><Range v={el.opacity} min={0} max={1} step={.05} on={opacity => u({ opacity })} /></Row>
      </Sec>
      {hasText && <Sec title="Text">
        <textarea value={el.text} onChange={e => u({ text: e.target.value })} rows={2} placeholder={isShape ? 'Text inside shape' : ''} className={cn(inputCls, 'h-auto py-1.5')} />
        <Row label="Font"><select value={el.font} onChange={e => u({ font: e.target.value })} className={inputCls}>{FONTS.map(f => <option key={f} value={f} style={{ fontFamily: f }}>{f}</option>)}</select></Row>
        <Row label="Size"><Range v={el.size} min={8} max={240} on={size => u({ size })} /></Row>
        <Row label="Spacing"><Range v={el.spacing} min={-5} max={30} on={spacing => u({ spacing })} /></Row>
        <div className="flex items-center gap-1">
          {([400, 700, 900] as const).map(w => <button key={w} onClick={() => u({ weight: w })} className={cn('rounded-md px-2 py-1 text-xs', el.weight === w ? 'bg-accent text-primary' : 'hover:bg-accent')} style={{ fontWeight: w }}>{w === 400 ? 'Aa' : w === 700 ? 'Bold' : 'Black'}</button>)}
          <button onClick={() => u({ italic: !el.italic })} className={cn('rounded-md p-1.5', el.italic ? 'bg-accent text-primary' : 'hover:bg-accent')}><Italic size={13} /></button>
          <span className="mx-1 h-4 w-px bg-border" />
          {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([a, I]) => <button key={a} onClick={() => u({ align: a })} className={cn('rounded-md p-1.5', el.align === a ? 'bg-accent text-primary' : 'hover:bg-accent')}><I size={13} /></button>)}
        </div>
        <Row label="Color"><Color v={el.color} on={color => u({ color })} /></Row>
        {el.type === 'text' && <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={el.gradText} onChange={e => u({ gradText: e.target.checked, fill: e.target.checked && el.fill.kind === 'solid' ? GRADS[0] : el.fill })} className="accent-[hsl(var(--primary))]" /> Gradient text</label>}
        {el.type === 'text' && el.gradText && <FillEditor f={el.fill} on={fill => u({ fill })} />}
      </Sec>}
      {hasText && <Sec title="Text effect">
        <div className="grid grid-cols-4 gap-1.5">{TEXT_FX.map(([id, label]) => (
          <button key={id} onClick={() => u({ textFx: id })} title={label} className={cn('flex flex-col items-center gap-0.5 rounded-lg border bg-[hsl(var(--well))] py-1.5', (el.textFx ?? 'none') === id ? 'border-primary ring-1 ring-primary' : 'border-border hover:border-primary/50')}>
            <span style={{ fontFamily: `"${el.font}"`, fontWeight: 900, fontSize: 18, lineHeight: 1.1, color: el.color, ...fxCss({ ...el, size: 22, textFx: id }) }}>Aa</span>
            <span className="text-[9px] text-muted-foreground">{label}</span>
          </button>))}</div>
        {(el.textFx ?? 'none') !== 'none' && <>
          {!['glitch', 'chrome', 'fire', 'hollow'].includes(el.textFx ?? '') && <Row label="FX color"><Color v={el.fxColor ?? '#ff5edb'} on={fxColor => u({ fxColor })} /></Row>}
          <Row label="Strength"><Range v={el.fxAmt ?? .5} min={0} max={1} step={.05} on={fxAmt => u({ fxAmt })} /></Row></>}
      </Sec>}
      {isShape && <Sec title="Fill & border">
        <FillEditor f={el.fill} on={fill => u({ fill })} />
        <Row label="Border"><Color v={el.stroke} on={stroke => u({ stroke })} /></Row>
        <Row label={el.type === 'line' ? 'Thickness' : 'Width'}><Range v={el.strokeW} min={0} max={30} on={strokeW => u({ strokeW })} /></Row>
        {(el.type === 'rect' || el.type === 'bubble') && <Row label="Corners"><Range v={el.radius} min={0} max={200} on={radius => u({ radius })} /></Row>}
      </Sec>}
      {el.type === 'image' && <Sec title="Image">
        <button disabled={isUploading} onClick={() => pick(src => set(s => ({ ...s, els: s.els.map(e => (e.id === el.id ? { ...e, src } : e)) })))} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border py-1.5 text-xs hover:bg-accent"><ImagePlus size={13} /> {isUploading ? 'Uploading…' : 'Replace image'}</button>
        <Row label="Corners"><Range v={el.radius} min={0} max={300} on={radius => u({ radius })} /></Row>
        <Row label="Border"><Color v={el.stroke} on={stroke => u({ stroke })} /></Row>
        <Row label="Width"><Range v={el.strokeW} min={0} max={30} on={strokeW => u({ strokeW })} /></Row>
      </Sec>}
      <Sec title={el.type === 'image' ? 'Filters, crop & shape' : 'Color filter'}><ImageFx el={el} u={u} /></Sec>
      {el.type === 'path' && <Sec title="Stroke"><Row label="Color"><Color v={el.color} on={color => u({ color })} /></Row><Row label="Width"><Range v={el.strokeW} min={1} max={40} on={strokeW => u({ strokeW })} /></Row></Sec>}
      <Sec title="Effects">
        <Row label="Shadow"><Range v={el.shadow} min={0} max={80} on={shadow => u({ shadow })} /></Row>
        <Row label="Glow"><Range v={el.glow} min={0} max={60} on={glow => u({ glow })} /></Row>
        <Row label="Blur"><Range v={el.blur} min={0} max={30} on={blur => u({ blur })} /></Row>
      </Sec>
      {opts.anims !== false && hasText && <Sec title="Text animation">
        <Row label="Letters"><Pick v={el.textAnim ?? 'none'} opts={TEXT_ANIMS} on={textAnim => u({ textAnim })} /></Row>
        {(el.textAnim ?? 'none') !== 'none' && <><Row label="Delay"><Range v={el.tDelay ?? 0} min={0} max={10} step={.1} on={tDelay => u({ tDelay })} /></Row>
          <Row label="Speed"><Range v={el.tDur ?? .6} min={.1} max={4} step={.1} on={tDur => u({ tDur })} /></Row>
          <Row label="Stagger"><Range v={el.tStagger ?? .05} min={0} max={.4} step={.01} on={tStagger => u({ tStagger })} /></Row>
          {onPreview && <button onClick={onPreview} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary/15 py-1.5 text-xs text-primary hover:bg-primary/25"><Play size={13} /> Preview text animation</button>}</>}
      </Sec>}
      {opts.anims !== false && <Sec title="Element animation">
        <Row label="Effect"><Pick v={el.anim} opts={ANIMS} on={anim => u({ anim })} /></Row>
        {el.anim !== 'none' && <><Row label="Delay"><Range v={el.delay} min={0} max={10} step={.1} on={delay => u({ delay })} /></Row>
          <Row label="Speed"><Range v={el.dur} min={.1} max={5} step={.1} on={dur => u({ dur })} /></Row>
          {onPreview && <button onClick={onPreview} className="inline-flex w-full items-center justify-center gap-1.5 rounded-md bg-primary/15 py-1.5 text-xs text-primary hover:bg-primary/25"><Play size={13} /> Preview animation</button>}</>}
      </Sec>}
    </div>
  );
}
