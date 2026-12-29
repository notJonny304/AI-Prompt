import { useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';

export default function GradientGenerator() {
  const [color1, setColor1] = useState('#10b981');
  const [color2, setColor2] = useState('#3b82f6');
  const [angle, setAngle] = useState(135);
  const [type, setType] = useState<'linear' | 'radial'>('linear');
  const [copied, setCopied] = useState(false);

  const css = type === 'linear' ? `linear-gradient(${angle}deg, ${color1}, ${color2})` : `radial-gradient(circle, ${color1}, ${color2})`;
  const copy = async () => { await navigator.clipboard.writeText(`background: ${css};`); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const randomize = () => {
    const rh = () => '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
    setColor1(rh()); setColor2(rh()); setAngle(Math.floor(Math.random() * 360));
  };

  return (
    <div className="space-y-4">
      <div className="rounded-xl h-40 border border-border" style={{ background: css }} />
      <div className="flex gap-2">
        {(['linear', 'radial'] as const).map((t) => (
          <button key={t} onClick={() => setType(t)} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition capitalize ${type === t ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{t}</button>
        ))}
      </div>
      <div className="flex items-center gap-3">
        <input type="color" value={color1} onChange={(e) => setColor1(e.target.value)} className="w-10 h-10 rounded-lg border border-border cursor-pointer bg-transparent" />
        <div className="flex-1 h-3 rounded-full" style={{ background: css }} />
        <input type="color" value={color2} onChange={(e) => setColor2(e.target.value)} className="w-10 h-10 rounded-lg border border-border cursor-pointer bg-transparent" />
      </div>
      {type === 'linear' && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><span className="text-muted-foreground">Angle</span><span className="font-mono text-primary">{angle}°</span></div>
          <input type="range" min={0} max={360} value={angle} onChange={(e) => setAngle(Number(e.target.value))} className="w-full accent-primary h-1.5 rounded-full appearance-none bg-secondary cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary" />
        </div>
      )}
      <div className="flex gap-2">
        <button onClick={copy} className="flex-1 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition flex items-center justify-center gap-2">{copied ? <><Check className="w-4 h-4" /> Copied!</> : <><Copy className="w-4 h-4" /> Copy CSS</>}</button>
        <button onClick={randomize} className="px-4 py-3 rounded-lg bg-secondary text-secondary-foreground hover:bg-secondary/80 transition"><RefreshCw className="w-4 h-4" /></button>
      </div>
      <div className="rounded-lg bg-muted/60 border border-border p-3">
        <code className="text-xs font-mono text-primary break-all">background: {css};</code>
      </div>
    </div>
  );
}
