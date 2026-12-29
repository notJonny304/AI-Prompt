import { useState } from 'react';
import { Code, Seg, Slider, Panel } from './shared';

const r = (n: number) => +n.toFixed(4);

export default function FluidClampGen() {
  const [mode, setMode] = useState<'Type' | 'Spacing'>('Type');
  const [minVw, setMinVw] = useState(375);
  const [maxVw, setMaxVw] = useState(1440);
  const [minSize, setMinSize] = useState(28);
  const [maxSize, setMaxSize] = useState(64);
  const [root, setRoot] = useState(16);
  const [vw, setVw] = useState(900);

  const slope = (maxSize - minSize) / Math.max(1, maxVw - minVw);
  const intercept = minSize - slope * minVw;
  const formula = `clamp(${r(minSize / root)}rem, ${r(intercept / root)}rem + ${r(slope * 100)}vw, ${r(maxSize / root)}rem)`;
  const at = (w: number) => Math.min(maxSize, Math.max(minSize, intercept + slope * w));
  const size = at(vw);
  const prop = mode === 'Type' ? 'font-size' : 'padding';
  const code = `/* Fluid ${mode.toLowerCase()}: ${minSize}px @ ${minVw}px → ${maxSize}px @ ${maxVw}px */\n.fluid {\n  ${prop}: ${formula};\n}\n\n:root {\n  --fluid-${mode === 'Type' ? 'h1' : 'space'}: ${formula};\n}`;
  const range = [Math.max(280, minVw - 200), maxVw + 300];
  const pct = ((vw - range[0]) / (range[1] - range[0])) * 100;

  return (
    <div className="space-y-4">
      <Seg options={['Type', 'Spacing'] as const} value={mode} onChange={setMode} />
      <div className="grid sm:grid-cols-2 gap-3">
        <Panel title="Viewport"><Slider label="Min width" value={minVw} min={280} max={1000} unit="px" onChange={setMinVw} /><Slider label="Max width" value={maxVw} min={800} max={2560} unit="px" onChange={setMaxVw} /></Panel>
        <Panel title={mode === 'Type' ? 'Font size' : 'Space'}><Slider label="Min" value={minSize} min={4} max={120} unit="px" onChange={setMinSize} /><Slider label="Max" value={maxSize} min={4} max={200} unit="px" onChange={setMaxSize} /><Slider label="Root font" value={root} min={10} max={20} unit="px" onChange={setRoot} /></Panel>
      </div>
      <Panel>
        <div className="flex justify-between text-xs text-muted-foreground"><span>Drag the viewport</span><span className="font-mono text-foreground">{vw}px → {size.toFixed(1)}px</span></div>
        <input type="range" min={range[0]} max={range[1]} value={vw} onChange={e => setVw(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" />
        <div className="relative h-4 rounded-full bg-muted overflow-hidden">
          <div className="absolute inset-y-0 bg-primary/25" style={{ left: `${((minVw - range[0]) / (range[1] - range[0])) * 100}%`, right: `${100 - ((maxVw - range[0]) / (range[1] - range[0])) * 100}%` }} />
          <div className="absolute inset-y-0 w-1 bg-primary rounded" style={{ left: `${pct}%` }} />
        </div>
        <div className="overflow-hidden rounded-2xl bg-muted/50 p-3">
          <div className="mx-auto rounded-xl bg-card border border-border shadow-sm transition-all duration-150 overflow-hidden" style={{ width: `${Math.min(100, (vw / range[1]) * 100)}%` }}>
            <div className="h-5 bg-muted flex items-center gap-1 px-2">{[0, 1, 2].map(i => <span key={i} className="w-1.5 h-1.5 rounded-full bg-border" />)}</div>
            {mode === 'Type'
              ? <div className="p-4"><div className="font-bold leading-tight break-words" style={{ fontSize: size * 0.6 }}>Warm mornings</div><p className="text-xs text-muted-foreground mt-2">Preview scaled 60% to fit</p></div>
              : <div className="p-2"><div className="bg-primary/15 rounded-lg" style={{ padding: size * 0.6 }}><div className="bg-card rounded-md p-2 text-xs">Content</div></div></div>}
          </div>
        </div>
        <div className="flex gap-2 text-[11px] font-mono text-muted-foreground flex-wrap">{[320, 768, 1024, 1440, 1920].map(w => <button key={w} onClick={() => setVw(w)} className="px-2 py-1 rounded-full bg-muted hover:bg-primary/15 transition">{w}: {at(w).toFixed(1)}px</button>)}</div>
      </Panel>
      <Code code={code} />
    </div>
  );
}
