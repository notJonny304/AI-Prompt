import { useState } from 'react';
import { Slider, Code, ColorInput } from './shared';

const SHAPES = ['Card', 'Cube', 'Text'] as const;

export default function Transform3D() {
  const [shape, setShape] = useState<typeof SHAPES[number]>('Cube');
  const [rx, setRx] = useState(-24); const [ry, setRy] = useState(36); const [rz, setRz] = useState(0);
  const [persp, setPersp] = useState(900); const [depth, setDepth] = useState(14); const [size, setSize] = useState(160);
  const [spin, setSpin] = useState(true); const [c1, setC1] = useState('#8b7bff'); const [c2, setC2] = useState('#2ef2c4');
  const [text, setText] = useState('PRISM');
  const tf = `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
  const half = size / 2;
  const faces = [[0, 0], [0, 90], [0, 180], [0, -90], [90, 0], [-90, 0]];
  const css = shape === 'Cube'
    ? `.scene { perspective: ${persp}px; }\n.cube { width:${size}px; height:${size}px; position:relative; transform-style:preserve-3d; transform:${tf};${spin ? ' animation: spin 8s linear infinite;' : ''} }\n.face { position:absolute; inset:0; background:linear-gradient(135deg,${c1},${c2}); opacity:.85; }\n${faces.map(([x, y], i) => `.face:nth-child(${i + 1}) { transform: rotateX(${x}deg) rotateY(${y}deg) translateZ(${half}px); }`).join('\n')}${spin ? '\n@keyframes spin { to { transform: rotateX(' + rx + 'deg) rotateY(' + (ry + 360) + 'deg); } }' : ''}`
    : shape === 'Text'
    ? `.text3d { font: 900 96px system-ui; color:${c1}; transform: perspective(${persp}px) ${tf};\n  text-shadow: ${Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${c2}`).join(', ')}; }`
    : `.card { width:${size * 1.6}px; height:${size}px; border-radius:20px; background:linear-gradient(135deg,${c1},${c2});\n  transform: perspective(${persp}px) ${tf}; box-shadow: ${-ry / 2}px ${rx / 2 + 30}px 60px rgba(0,0,0,.45); }`;
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
      <div className="grid h-[420px] place-items-center overflow-hidden rounded-xl border border-border bg-[radial-gradient(circle_at_50%_40%,#1d1836,#08080d)]" style={{ perspective: persp }}>
        {shape === 'Cube' && <div style={{ width: size, height: size, position: 'relative', transformStyle: 'preserve-3d', transform: tf, animation: spin ? 'pmx3d 8s linear infinite' : undefined, ['--r' as string]: tf }}>
          {faces.map(([x, y], i) => <div key={i} className="absolute inset-0 grid place-items-center border border-white/30 text-2xl font-black text-white/80" style={{ background: `linear-gradient(135deg,${c1},${c2})`, opacity: .85, transform: `rotateX(${x}deg) rotateY(${y}deg) translateZ(${half}px)` }}>{i + 1}</div>)}
        </div>}
        {shape === 'Text' && <div style={{ font: '900 96px system-ui', color: c1, transform: tf, textShadow: Array.from({ length: depth }, (_, i) => `${i + 1}px ${i + 1}px 0 ${c2}`).join(',') }}>{text}</div>}
        {shape === 'Card' && <div style={{ width: size * 1.6, height: size, borderRadius: 20, background: `linear-gradient(135deg,${c1},${c2})`, transform: tf, boxShadow: `${-ry / 2}px ${rx / 2 + 30}px 60px rgba(0,0,0,.45)` }} className="p-5 font-mono text-sm text-white/90">PRISMATIX ✦ 3D</div>}
        <style>{`@keyframes pmx3d{from{transform:rotateX(${rx}deg) rotateY(${ry}deg)}to{transform:rotateX(${rx}deg) rotateY(${ry + 360}deg)}}`}</style>
      </div>
      <div className="space-y-3">
        <div className="flex gap-1.5">{SHAPES.map(s => <button key={s} onClick={() => setShape(s)} className={`flex-1 rounded-lg border py-1.5 text-sm ${shape === s ? 'border-primary text-primary' : 'border-border'}`}>{s}</button>)}</div>
        {shape === 'Text' && <input value={text} onChange={e => setText(e.target.value)} className="w-full rounded-lg border border-border bg-transparent px-2 py-1.5" />}
        <Slider label="Rotate X" value={rx} min={-180} max={180} onChange={setRx} unit="°" />
        <Slider label="Rotate Y" value={ry} min={-180} max={180} onChange={setRy} unit="°" />
        <Slider label="Rotate Z" value={rz} min={-180} max={180} onChange={setRz} unit="°" />
        <Slider label="Perspective" value={persp} min={200} max={2000} onChange={setPersp} unit="px" />
        <Slider label={shape === 'Text' ? 'Extrude depth' : 'Size'} value={shape === 'Text' ? depth : size} min={shape === 'Text' ? 1 : 60} max={shape === 'Text' ? 30 : 240} onChange={shape === 'Text' ? setDepth : setSize} />
        {shape === 'Cube' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={spin} onChange={e => setSpin(e.target.checked)} /> Spin</label>}
        <div className="grid grid-cols-2 gap-2"><ColorInput label="Color A" value={c1} onChange={setC1} /><ColorInput label="Color B" value={c2} onChange={setC2} /></div>
        <Code code={css} />
      </div>
    </div>
  );
}
