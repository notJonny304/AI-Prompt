import { useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { Code, ColorInput, Seg, Slider, Panel } from './shared';

function spiral(w: number, h: number) {
  let x = 0, y = 0, cw = w, ch = h, d = `M 0 ${h}`, sq = '';
  for (let i = 0; i < 12; i++) {
    const dir = i % 4;
    if (dir === 0) { const s = ch; d += ` A ${s} ${s} 0 0 1 ${x + s} ${y}`; sq += `<rect x="${x}" y="${y}" width="${s}" height="${s}"/>`; x += s; cw -= s; }
    else if (dir === 1) { const s = cw; d += ` A ${s} ${s} 0 0 1 ${x + s} ${y + s}`; sq += `<rect x="${x}" y="${y}" width="${s}" height="${s}"/>`; y += s; ch -= s; }
    else if (dir === 2) { const s = ch; d += ` A ${s} ${s} 0 0 1 ${x + cw - s} ${y + s}`; sq += `<rect x="${x + cw - s}" y="${y}" width="${s}" height="${s}"/>`; cw -= s; }
    else { const s = cw; d += ` A ${s} ${s} 0 0 1 ${x} ${y + ch - s}`; sq += `<rect x="${x}" y="${y + ch - s}" width="${s}" height="${s}"/>`; ch -= s; }
    if (cw < 1 || ch < 1) break;
  }
  return { d, sq };
}

type Flip = 'None' | 'Horizontal' | 'Vertical' | 'Both';

export default function GridOverlayTool() {
  const [img, setImg] = useState<string | null>(null);
  const [golden, setGolden] = useState(true);
  const [thirds, setThirds] = useState(false);
  const [baseline, setBaseline] = useState(true);
  const [cols, setCols] = useState(true);
  const [unit, setUnit] = useState<'4pt' | '8pt' | 'Custom'>('8pt');
  const [custom, setCustom] = useState(12);
  const [colCount, setColCount] = useState(12);
  const [gutter, setGutter] = useState(16);
  const [opacity, setOpacity] = useState(60);
  const [color, setColor] = useState('#c2562f');
  const [flip, setFlip] = useState<Flip>('None');
  const step = unit === '4pt' ? 4 : unit === '8pt' ? 8 : custom;
  const sp = useMemo(() => spiral(1618, 1000), []);
  const tf = { None: '', Horizontal: 'scale(-1,1)', Vertical: 'scale(1,-1)', Both: 'scale(-1,-1)' }[flip];
  const css = `.baseline-grid {\n  background-image: linear-gradient(to bottom, ${color}33 1px, transparent 1px);\n  background-size: 100% ${step}px;\n}\n.column-grid {\n  display: grid;\n  grid-template-columns: repeat(${colCount}, 1fr);\n  column-gap: ${gutter}px;\n}`;
  const Toggle = ({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) => (
    <button onClick={() => set(!on)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition active:scale-95 ${on ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'}`}>{label}</button>
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <Toggle on={golden} set={setGolden} label="Golden spiral" /><Toggle on={thirds} set={setThirds} label="Rule of thirds" />
        <Toggle on={baseline} set={setBaseline} label="Baseline grid" /><Toggle on={cols} set={setCols} label="Columns" />
        <label className="ml-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs cursor-pointer hover:bg-muted"><Upload className="w-3.5 h-3.5" />Image<input type="file" accept="image/*" className="hidden" onChange={e => e.target.files?.[0] && setImg(URL.createObjectURL(e.target.files[0]))} /></label>
      </div>
      <div className="relative w-full rounded-3xl overflow-hidden border border-border bg-card" style={{ aspectRatio: '1.618' }}>
        {img ? <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" /> : (
          <div className="absolute inset-0 p-[6%] flex flex-col justify-between bg-gradient-to-br from-amber-50 to-orange-100 text-stone-800">
            <div className="flex justify-between text-[10px] sm:text-xs font-semibold tracking-widest"><span>HEARTH & CO.</span><span>MENU</span></div>
            <div><div className="text-2xl sm:text-5xl font-bold leading-none" style={{ fontFamily: 'Georgia,serif' }}>Made slowly,<br />shared warmly.</div><div className="mt-2 sm:mt-4 inline-block px-3 py-1.5 rounded-full bg-stone-800 text-amber-50 text-[10px] sm:text-xs">Reserve a table</div></div>
          </div>
        )}
        <div className="absolute inset-0 pointer-events-none transition-opacity" style={{ opacity: opacity / 100 }}>
          {baseline && <div className="absolute inset-0" style={{ backgroundImage: `linear-gradient(to bottom, ${color}55 1px, transparent 1px)`, backgroundSize: `100% ${step}px` }} />}
          {cols && <div className="absolute inset-0 grid px-[4%]" style={{ gridTemplateColumns: `repeat(${colCount},1fr)`, columnGap: gutter }}>{Array.from({ length: colCount }, (_, i) => <div key={i} style={{ background: `${color}1f` }} />)}</div>}
          {thirds && <svg className="absolute inset-0 w-full h-full" viewBox="0 0 300 300" preserveAspectRatio="none" stroke={color} strokeWidth="1" vectorEffect="non-scaling-stroke"><path d="M100 0V300M200 0V300M0 100H300M0 200H300" vectorEffect="non-scaling-stroke" />{[[100, 100], [200, 100], [100, 200], [200, 200]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="3" fill={color} />)}</svg>}
          {golden && <svg className="absolute inset-0 w-full h-full" viewBox="0 0 1618 1000" preserveAspectRatio="none"><g transform={tf} style={{ transformOrigin: '809px 500px' }} fill="none" stroke={color}><g strokeWidth="1" opacity=".5" dangerouslySetInnerHTML={{ __html: sp.sq }} vectorEffect="non-scaling-stroke" /><path d={sp.d} strokeWidth="3" /></g></svg>}
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-3">
        <Panel title="Baseline"><Seg options={['4pt', '8pt', 'Custom'] as const} value={unit} onChange={setUnit} />{unit === 'Custom' && <Slider label="Step" value={custom} min={2} max={48} unit="px" onChange={setCustom} />}</Panel>
        <Panel title="Columns"><Slider label="Count" value={colCount} min={2} max={16} onChange={setColCount} /><Slider label="Gutter" value={gutter} min={0} max={48} unit="px" onChange={setGutter} /></Panel>
        <Panel title="Overlay"><ColorInput label="Color" value={color} onChange={setColor} /><Slider label="Opacity" value={opacity} min={10} max={100} unit="%" onChange={setOpacity} /><div className="text-xs text-muted-foreground">Spiral flip</div><Seg options={['None', 'Horizontal', 'Vertical', 'Both'] as const} value={flip} onChange={setFlip} /></Panel>
      </div>
      <Code code={css} />
    </div>
  );
}
