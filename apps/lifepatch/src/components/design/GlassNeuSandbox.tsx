import { useState } from 'react';
import { Code, ColorInput, Seg, Slider, Panel, hexToRgb, rgbToHex } from './shared';

const shade = (hex: string, amt: number) => { const [r, g, b] = hexToRgb(hex); return rgbToHex(r + amt * 255, g + amt * 255, b + amt * 255); };

function Glass() {
  const [blur, setBlur] = useState(16);
  const [alpha, setAlpha] = useState(22);
  const [border, setBorder] = useState(35);
  const [sat, setSat] = useState(160);
  const [radius, setRadius] = useState(24);
  const [shadow, setShadow] = useState(30);
  const [tint, setTint] = useState('#ffffff');
  const [r, g, b] = hexToRgb(tint);
  const style = {
    background: `rgba(${r}, ${g}, ${b}, ${alpha / 100})`,
    backdropFilter: `blur(${blur}px) saturate(${sat}%)`, WebkitBackdropFilter: `blur(${blur}px) saturate(${sat}%)`,
    border: `1px solid rgba(255, 255, 255, ${border / 100})`, borderRadius: radius,
    boxShadow: `0 8px 32px rgba(31, 20, 10, ${shadow / 100}), inset 0 1px 0 rgba(255,255,255,${border / 100})`,
  };
  const css = `.glass {\n  background: ${style.background};\n  backdrop-filter: ${style.backdropFilter};\n  -webkit-backdrop-filter: ${style.backdropFilter};\n  border: ${style.border};\n  border-radius: ${radius}px;\n  box-shadow: ${style.boxShadow};\n}`;
  return (
    <div className="space-y-4">
      <div className="relative h-72 rounded-3xl overflow-hidden grid place-items-center" style={{ background: 'linear-gradient(135deg,#f4a261,#e76f51 40%,#9c6644)' }}>
        <div className="absolute w-40 h-40 rounded-full bg-amber-200 left-[12%] top-[10%] animate-pulse" />
        <div className="absolute w-52 h-52 rounded-full bg-rose-400 right-[8%] bottom-[-10%] lp-drift" />
        <div className="absolute w-24 h-24 rounded-[30%] bg-emerald-300 left-[45%] bottom-[12%] lp-drift" style={{ animationDelay: '-3s' }} />
        <div className="relative w-64 p-6 text-white transition-all duration-200 hover:-translate-y-1" style={style}>
          <div className="text-xs uppercase tracking-widest opacity-80">Now playing</div>
          <div className="text-xl font-semibold mt-1">Rain on the porch</div>
          <div className="h-1.5 rounded-full bg-white/30 mt-4 overflow-hidden"><div className="h-full w-2/5 bg-white rounded-full" /></div>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-3">
        <Panel><Slider label="Backdrop blur" value={blur} min={0} max={40} unit="px" onChange={setBlur} /><Slider label="Translucency" value={alpha} min={0} max={80} unit="%" onChange={setAlpha} /><Slider label="Border refraction" value={border} min={0} max={100} unit="%" onChange={setBorder} /></Panel>
        <Panel><Slider label="Saturation" value={sat} min={100} max={250} unit="%" onChange={setSat} /><Slider label="Radius" value={radius} min={0} max={48} unit="px" onChange={setRadius} /><Slider label="Shadow depth" value={shadow} min={0} max={60} unit="%" onChange={setShadow} /><ColorInput label="Tint" value={tint} onChange={setTint} /></Panel>
      </div>
      <Code code={css} />
    </div>
  );
}

function Neu() {
  const [base, setBase] = useState('#efe4d6');
  const [dist, setDist] = useState(12);
  const [blur, setBlur] = useState(24);
  const [intensity, setIntensity] = useState(14);
  const [radius, setRadius] = useState(32);
  const [shape, setShape] = useState<'Flat' | 'Concave' | 'Convex' | 'Pressed'>('Flat');
  const light = shade(base, intensity / 100), dark = shade(base, -intensity / 100);
  const sh = shape === 'Pressed' ? `inset ${dist}px ${dist}px ${blur}px ${dark}, inset -${dist}px -${dist}px ${blur}px ${light}` : `${dist}px ${dist}px ${blur}px ${dark}, -${dist}px -${dist}px ${blur}px ${light}`;
  const bg = shape === 'Concave' ? `linear-gradient(145deg, ${shade(base, -0.04)}, ${shade(base, 0.04)})` : shape === 'Convex' ? `linear-gradient(145deg, ${shade(base, 0.04)}, ${shade(base, -0.04)})` : base;
  const css = `.neu {\n  border-radius: ${radius}px;\n  background: ${bg};\n  box-shadow: ${sh};\n}`;
  return (
    <div className="space-y-4">
      <div className="h-72 rounded-3xl grid place-items-center transition-colors" style={{ background: base }}>
        <div className="flex gap-8 items-center">
          <div className="w-36 h-36 grid place-items-center text-stone-600 font-semibold transition-all duration-300" style={{ borderRadius: radius, background: bg, boxShadow: sh }}>☕</div>
          <button className="w-16 h-16 rounded-full text-stone-600 transition-all active:scale-95" style={{ background: base, boxShadow: `${dist / 2}px ${dist / 2}px ${blur / 2}px ${dark}, -${dist / 2}px -${dist / 2}px ${blur / 2}px ${light}` }} onMouseDown={e => (e.currentTarget.style.boxShadow = `inset ${dist / 2}px ${dist / 2}px ${blur / 2}px ${dark}, inset -${dist / 2}px -${dist / 2}px ${blur / 2}px ${light}`)} onMouseUp={e => (e.currentTarget.style.boxShadow = `${dist / 2}px ${dist / 2}px ${blur / 2}px ${dark}, -${dist / 2}px -${dist / 2}px ${blur / 2}px ${light}`)}>▶</button>
        </div>
      </div>
      <Seg options={['Flat', 'Concave', 'Convex', 'Pressed'] as const} value={shape} onChange={setShape} />
      <div className="grid md:grid-cols-2 gap-3">
        <Panel><ColorInput label="Surface" value={base} onChange={setBase} /><Slider label="Distance" value={dist} min={2} max={40} unit="px" onChange={setDist} /><Slider label="Blur" value={blur} min={0} max={80} unit="px" onChange={setBlur} /></Panel>
        <Panel><Slider label="Intensity" value={intensity} min={2} max={40} unit="%" onChange={setIntensity} /><Slider label="Radius" value={radius} min={0} max={80} unit="px" onChange={setRadius} /></Panel>
      </div>
      <Code code={css} />
    </div>
  );
}

export default function GlassNeuSandbox() {
  const [tab, setTab] = useState<'Glassmorphism' | 'Neumorphism'>('Glassmorphism');
  return (
    <div className="space-y-4">
      <Seg options={['Glassmorphism', 'Neumorphism'] as const} value={tab} onChange={setTab} />
      {tab === 'Glassmorphism' ? <Glass /> : <Neu />}
      <style>{`.lp-drift{animation:lpDrift 9s ease-in-out infinite alternate}@keyframes lpDrift{to{transform:translate(-40px,-30px) scale(1.15)}}`}</style>
    </div>
  );
}
