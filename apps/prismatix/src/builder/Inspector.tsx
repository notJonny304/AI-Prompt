import { Plus, Trash2 } from 'lucide-react';
import { BLOCK_MAP, FONTS, type Bg, type Block, type Item, type Page, type Theme } from './blocks';
import { setPath } from './store';
import { ColorField, ImageField, RangeField, Row, Segmented } from './fields';
import ElementField from './ElementField';

const PRESETS: { name: string; t: Partial<Theme> }[] = [
  { name: 'Midnight', t: { bg: '#0a0b10', fg: '#f2f3f7', surface: '#14161f', accent: '#5ef0ff' } },
  { name: 'Paper', t: { bg: '#fafaf7', fg: '#17171a', surface: '#ffffff', accent: '#ff5a36' } },
  { name: 'Forest', t: { bg: '#0f1a14', fg: '#e8f0ea', surface: '#17261d', accent: '#7bd88f' } },
  { name: 'Blush', t: { bg: '#fbf3ee', fg: '#3a2a2a', surface: '#ffffff', accent: '#d0646a' } },
  { name: 'Synth', t: { bg: '#0b0014', fg: '#ffffff', surface: '#1a0630', accent: '#ff2fd6' } },
  { name: 'Ocean', t: { bg: '#f3f8fc', fg: '#0b1530', surface: '#ffffff', accent: '#1f6bff' } },
];

const GRADS: [string, string, number][] = [['#ff5f6d', '#ffc371', 135], ['#5ef0ff', '#7a5cff', 120], ['#0f2027', '#2c5364', 160], ['#f7971e', '#ffd200', 90], ['#11998e', '#38ef7d', 135], ['#fc466b', '#3f5efb', 45], ['#000000', '#434343', 180], ['#fbc2eb', '#a6c1ee', 135]];

function BgEditor({ value, onChange }: { value: Bg; onChange: (p: Partial<Bg>) => void }) {
  return (
    <div className="space-y-3">
      <ImageField label="Background image" value={value.bgImg ?? ''} onChange={v => onChange({ bgImg: v || undefined })} />
      {value.bgImg && <button onClick={() => onChange({ bgImg: undefined })} className="text-xs text-destructive">Remove image</button>}
      <Row label="Gradient"><div className="grid grid-cols-4 gap-1.5">
        <button onClick={() => onChange({ g1: undefined, g2: undefined })} className="h-8 rounded-md border border-dashed border-border text-[10px] text-muted-foreground">None</button>
        {GRADS.map(([a, b, d]) => <button key={a + b} onClick={() => onChange({ g1: a, g2: b, ga: d })} className="h-8 rounded-md ring-1 ring-border hover:ring-primary" style={{ background: `linear-gradient(${d}deg,${a},${b})` }} aria-label="Gradient preset" />)}
      </div></Row>
      {value.g1 && value.g2 && <>
        <ColorField label="Gradient start" value={value.g1} onChange={v => onChange({ g1: v })} />
        <ColorField label="Gradient end" value={value.g2} onChange={v => onChange({ g2: v })} />
        <RangeField label="Angle" value={value.ga ?? 135} min={0} max={360} unit="°" onChange={v => onChange({ ga: v })} />
      </>}
    </div>
  );
}

const strip = (v: string) => v.replace(/<[^>]+>/g, '');

function BlockPanel({ block, update }: { block: Block; update: (fn: (b: Block) => Block) => void }) {
  const def = BLOCK_MAP[block.type];
  const st = block.style;
  const setStyle = (k: keyof Block['style'], v: unknown) => update(b => ({ ...b, style: { ...b.style, [k]: v } }));
  const setProp = (path: string, v: string) => update(b => ({ ...b, props: setPath(b.props, path, v) }));
  const items = def.listField ? (block.props[def.listField] as Item[]) : null;
  return (
    <div className="space-y-6">
      <div><h3 className="text-sm font-semibold">{def.label}</h3><p className="text-xs text-muted-foreground">Click any text on the page to edit it. Select text for bold, color and size.</p></div>
      {def.fields?.map(f => f.kind === 'element'
        ? <ElementField key={f.key} label={f.label} value={String(block.props[f.key] ?? '')} onChange={v => setProp(f.key, v)} />
        : f.kind === 'image'
        ? <ImageField key={f.key} label={f.label} value={String(block.props[f.key] ?? '')} onChange={v => setProp(f.key, v)} />
        : f.kind === 'select'
          ? <Row key={f.key} label={f.label}><select value={String(block.props[f.key])} onChange={e => setProp(f.key, e.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm">{f.options!.map(o => <option key={o}>{o}</option>)}</select></Row>
          : <Row key={f.key} label={f.label}><input value={String(block.props[f.key] ?? '')} onChange={e => setProp(f.key, e.target.value)} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm" /></Row>)}
      {items && def.listField && (
        <div className="space-y-2">
          <div className="flex items-center justify-between"><span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Items ({items.length})</span>
            <button onClick={() => update(b => ({ ...b, props: { ...b.props, [def.listField!]: [...items, { ...def.listTemplate! }] } }))} className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 text-xs hover:bg-accent"><Plus size={12} /> Add</button></div>
          {items.map((it, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-border p-2.5">
              {Object.keys(it).map(k => (k === 'el'
                ? <ElementField key={k} label="Element" value={it[k]} onChange={v => setProp(`${def.listField}.${i}.${k}`, v)} />
                : k === 'src'
                ? <ImageField key={k} label="Image" value={it[k]} onChange={v => setProp(`${def.listField}.${i}.${k}`, v)} />
                : <input key={k} value={strip(it[k])} onChange={e => setProp(`${def.listField}.${i}.${k}`, e.target.value)} placeholder={k} className="h-8 w-full rounded-md border border-border bg-background px-2 text-xs" />))}
              <button onClick={() => update(b => ({ ...b, props: { ...b.props, [def.listField!]: items.filter((_, j) => j !== i) } }))} className="inline-flex items-center gap-1 text-xs text-destructive"><Trash2 size={12} /> Remove</button>
            </div>
          ))}
        </div>
      )}
      <div className="space-y-4 border-t border-border pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Colors</h4>
        <ColorField label="Background" value={st.bg} onChange={v => setStyle('bg', v)} onClear={() => setStyle('bg', undefined)} />
        <ColorField label="Text" value={st.color} onChange={v => setStyle('color', v)} onClear={() => setStyle('color', undefined)} />
        <ColorField label="Accent / buttons" value={st.accent} onChange={v => setStyle('accent', v)} onClear={() => setStyle('accent', undefined)} />
      </div>
      <div className="space-y-4 border-t border-border pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Section background</h4>
        <BgEditor value={st} onChange={p => update(b => ({ ...b, style: { ...b.style, ...p } }))} />
      </div>
      <div className="space-y-4 border-t border-border pt-5">
        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Size & layout</h4>
        <RangeField label="Vertical padding" value={st.pad} min={0} max={320} step={4} unit="px" onChange={v => setStyle('pad', v)} />
        <RangeField label="Content width" value={st.width ?? 1120} min={360} max={1600} step={20} unit="px" onChange={v => setStyle('width', v)} />
        <RangeField label="Text & element scale" value={st.scale ?? 1} min={0.6} max={1.6} step={0.05} unit="×" onChange={v => setStyle('scale', v)} />
        <RangeField label="Corner roundness" value={st.radius ?? 12} min={0} max={40} unit="px" onChange={v => setStyle('radius', v)} />
        <Row label="Alignment"><Segmented value={st.align} options={['left', 'center', 'right'] as const} onChange={v => setStyle('align', v)} /></Row>
        <Row label="Scroll animation"><Segmented value={st.anim} options={['none', 'fade', 'zoom', 'slide'] as const} onChange={v => setStyle('anim', v)} /></Row>
      </div>
    </div>
  );
}

function PagePanel({ page, setPage }: { page: Page; setPage: (fn: (p: Page) => Page) => void }) {
  const t = page.theme;
  const setT = (patch: Partial<Theme>) => setPage(p => ({ ...p, theme: { ...p.theme, ...patch } }));
  return (
    <div className="space-y-5">
      <div><h3 className="text-sm font-semibold">Page settings</h3><p className="text-xs text-muted-foreground">Select a section on the page to edit it.</p></div>
      <Row label="Page title"><input value={page.title} onChange={e => setPage(p => ({ ...p, title: e.target.value }))} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm" /></Row>
      <Row label="Theme presets"><div className="grid grid-cols-3 gap-2">{PRESETS.map(p => (
        <button key={p.name} onClick={() => setT(p.t)} className="rounded-lg border border-border p-2 text-xs hover:border-primary/60" style={{ background: p.t.bg, color: p.t.fg }}>
          <span className="mb-1 block h-2 rounded-full" style={{ background: p.t.accent }} />{p.name}</button>))}</div></Row>
      <ColorField label="Background" value={t.bg} onChange={v => setT({ bg: v })} />
      <ColorField label="Text" value={t.fg} onChange={v => setT({ fg: v })} />
      <ColorField label="Accent" value={t.accent} onChange={v => setT({ accent: v })} />
      <ColorField label="Cards / surfaces" value={t.surface} onChange={v => setT({ surface: v })} />
      <div className="space-y-3 border-t border-border pt-4"><h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Page background</h4><BgEditor value={t} onChange={setT} /></div>
      <Row label="Heading font"><select value={t.heading} onChange={e => setT({ heading: e.target.value })} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm">{FONTS.map(f => <option key={f}>{f}</option>)}</select></Row>
      <Row label="Body font"><select value={t.font} onChange={e => setT({ font: e.target.value })} className="h-9 w-full rounded-lg border border-border bg-background px-2 text-sm">{FONTS.map(f => <option key={f}>{f}</option>)}</select></Row>
      <RangeField label="Corner roundness" value={t.radius} min={0} max={32} unit="px" onChange={v => setT({ radius: v })} />
    </div>
  );
}

export default function Inspector({ page, selected, setPage, updateBlock }: { page: Page; selected: Block | null; setPage: (fn: (p: Page) => Page) => void; updateBlock: (id: string, fn: (b: Block) => Block) => void }) {
  return (
    <div className="p-4">
      {selected ? <BlockPanel key={selected.id} block={selected} update={fn => updateBlock(selected.id, fn)} /> : <PagePanel page={page} setPage={setPage} />}
    </div>
  );
}
