import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function BoxShadowGenerator() {
  const [x, setX] = useState(4);
  const [y, setY] = useState(4);
  const [blur, setBlur] = useState(12);
  const [spread, setSpread] = useState(0);
  const [color, setColor] = useState('#000000');
  const [opacity, setOpacity] = useState(25);
  const [inset, setInset] = useState(false);
  const [copied, setCopied] = useState(false);

  const hex2rgba = (hex: string, a: number) => {
    const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16);
    return `rgba(${r}, ${g}, ${b}, ${(a/100).toFixed(2)})`;
  };

  const shadow = `${inset ? 'inset ' : ''}${x}px ${y}px ${blur}px ${spread}px ${hex2rgba(color, opacity)}`;
  const css = `box-shadow: ${shadow};`;

  const copy = () => { navigator.clipboard.writeText(css); setCopied(true); setTimeout(() => setCopied(false), 1200); };

  const Slider = ({ label, val, set, min, max }: { label: string; val: number; set: (n: number) => void; min: number; max: number }) => (
    <div className="space-y-1">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-xs font-mono text-foreground">{val}px</span>
      </div>
      <input type="range" min={min} max={max} value={val} onChange={(e) => set(+e.target.value)} className="w-full accent-[hsl(var(--primary))] h-1.5" />
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-center rounded-xl bg-muted/30 border border-border p-12">
        <div className="w-32 h-32 rounded-2xl bg-card border border-border" style={{ boxShadow: shadow }} />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Slider label="Offset X" val={x} set={setX} min={-50} max={50} />
        <Slider label="Offset Y" val={y} set={setY} min={-50} max={50} />
        <Slider label="Blur" val={blur} set={setBlur} min={0} max={100} />
        <Slider label="Spread" val={spread} set={setSpread} min={-50} max={50} />
        <Slider label="Opacity" val={opacity} set={setOpacity} min={0} max={100} />
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <label className="text-xs text-muted-foreground">Color</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-8 h-8 rounded border border-border cursor-pointer" />
          </div>
          <button onClick={() => setInset(!inset)} className={`px-3 py-1.5 rounded-lg text-xs border transition ${inset ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{inset ? 'Inset ✓' : 'Inset'}</button>
        </div>
      </div>
      <div className="relative rounded-lg bg-muted/40 border border-border px-4 py-3">
        <code className="text-xs font-mono text-primary break-all">{css}</code>
        <button onClick={copy} className="absolute top-2 right-2 p-1.5 rounded-md hover:bg-secondary transition text-muted-foreground">
          {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
        </button>
      </div>
    </div>
  );
}
