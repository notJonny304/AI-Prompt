import { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import { Code, Slider, Panel } from './shared';

const PRESETS: Record<string, [number, number, number, number]> = {
  ease: [0.25, 0.1, 0.25, 1], 'ease-in-out': [0.42, 0, 0.58, 1], 'ease-out-expo': [0.16, 1, 0.3, 1], 'ease-in-back': [0.36, 0, 0.66, -0.56],
  'ease-out-back': [0.34, 1.56, 0.64, 1], 'soft spring': [0.5, 1.8, 0.4, 0.8], snappy: [0.2, 0.9, 0.1, 1], linear: [0, 0, 1, 1],
};
const S = 220, PAD = 70; // plot size & vertical padding for overshoot

export default function BezierVisualizer() {
  const [p, setP] = useState<[number, number, number, number]>([0.34, 1.56, 0.64, 1]);
  const [dur, setDur] = useState(1.2);
  const [run, setRun] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<0 | 1 | null>(null);
  const toX = (v: number) => v * S, toY = (v: number) => PAD + (1 - v) * S;
  const move = (e: React.PointerEvent) => {
    if (drag.current === null || !svg.current) return;
    const r = svg.current.getBoundingClientRect();
    const sx = ((e.clientX - r.left) / r.width) * S, sy = ((e.clientY - r.top) / r.height) * (S + PAD * 2);
    const x = Math.max(0, Math.min(1, sx / S)), y = Math.max(-0.6, Math.min(1.6, 1 - (sy - PAD) / S));
    const n = [...p] as typeof p; n[drag.current * 2] = +x.toFixed(2); n[drag.current * 2 + 1] = +y.toFixed(2); setP(n);
  };
  const fn = `cubic-bezier(${p.join(', ')})`;
  const css = `.element {\n  transition: transform ${dur}s ${fn};\n}\n\n/* or as a token */\n:root { --ease-custom: ${fn}; }`;

  return (
    <div className="space-y-4">
      <div className="grid md:grid-cols-[260px_1fr] gap-4">
        <Panel>
          <svg ref={svg} viewBox={`0 0 ${S} ${S + PAD * 2}`} className="w-full touch-none select-none" onPointerMove={move} onPointerUp={() => (drag.current = null)} onPointerLeave={() => (drag.current = null)}>
            <rect x="0" y={PAD} width={S} height={S} rx="8" className="fill-muted" />
            {[0.25, 0.5, 0.75].map(g => <g key={g} className="stroke-border"><line x1={toX(g)} x2={toX(g)} y1={PAD} y2={PAD + S} /><line x1="0" x2={S} y1={toY(g)} y2={toY(g)} /></g>)}
            <line x1={toX(0)} y1={toY(0)} x2={toX(p[0])} y2={toY(p[1])} className="stroke-muted-foreground" strokeDasharray="4 3" />
            <line x1={toX(1)} y1={toY(1)} x2={toX(p[2])} y2={toY(p[3])} className="stroke-muted-foreground" strokeDasharray="4 3" />
            <path d={`M${toX(0)},${toY(0)} C${toX(p[0])},${toY(p[1])} ${toX(p[2])},${toY(p[3])} ${toX(1)},${toY(1)}`} fill="none" className="stroke-primary" strokeWidth="4" strokeLinecap="round" />
            {[0, 1].map(i => <circle key={i} cx={toX(p[i * 2])} cy={toY(p[i * 2 + 1])} r="10" className="fill-primary stroke-card cursor-grab hover:opacity-80" strokeWidth="3" onPointerDown={e => { drag.current = i as 0 | 1; (e.target as Element).setPointerCapture?.(e.pointerId); }} />)}
          </svg>
          <div className="font-mono text-xs text-center">{fn}</div>
        </Panel>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">{Object.entries(PRESETS).map(([k, v]) => <button key={k} onClick={() => setP(v)} className="px-3 py-1 rounded-full text-xs border border-border hover:bg-primary/10 hover:border-primary/40 transition">{k}</button>)}</div>
          <div key={`${fn}-${dur}-${run}`} className="space-y-3">
            {[['Slide', 'lpSlide'], ['Bounce', 'lpBounce'], ['Scale', 'lpScale']].map(([label, anim]) => (
              <div key={label} className="rounded-2xl bg-muted/60 p-3 h-24 relative overflow-hidden">
                <span className="absolute right-3 top-2 text-[11px] text-muted-foreground">{label}</span>
                <div className="w-12 h-12 rounded-2xl bg-primary shadow-md" style={{ animation: `${anim} ${dur}s ${fn} infinite alternate`, transformOrigin: 'center' }} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-3"><div className="flex-1"><Slider label="Duration" value={dur} min={0.2} max={3} step={0.1} unit="s" onChange={setDur} /></div><button onClick={() => setRun(r => r + 1)} className="p-2.5 rounded-full bg-primary text-primary-foreground hover:brightness-110 active:scale-90 transition"><Play className="w-4 h-4" /></button></div>
        </div>
      </div>
      <Code code={css} />
      <style>{`@keyframes lpSlide{from{transform:translateX(0)}to{transform:translateX(min(60vw,420px))}}@keyframes lpBounce{from{transform:translate(160px,36px)}to{transform:translate(160px,0)}}@keyframes lpScale{from{transform:translateX(160px) scale(.3)}to{transform:translateX(160px) scale(1.3)}}`}</style>
    </div>
  );
}
