import { useEffect, useState } from 'react';
import { Code, Slider, Panel } from './shared';

const RATIOS: Record<string, number> = { 'Minor Second': 1.067, 'Major Second': 1.125, 'Minor Third': 1.2, 'Major Third': 1.25, 'Perfect Fourth': 1.333, 'Augmented Fourth': 1.414, 'Perfect Fifth': 1.5, 'Golden Ratio': 1.618 };
const FONTS = ['Fraunces', 'Playfair Display', 'DM Serif Display', 'Lora', 'Inter', 'Manrope', 'Outfit', 'Space Grotesk', 'Plus Jakarta Sans', 'DM Sans', 'Source Serif 4', 'Nunito'];
const NAMES = ['xs', 'sm', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl'];

function useFont(f: string) {
  useEffect(() => {
    const id = `gf-${f.replace(/ /g, '-')}`;
    if (document.getElementById(id)) return;
    const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet';
    l.href = `https://fonts.googleapis.com/css2?family=${f.replace(/ /g, '+')}:wght@400;600;700&display=swap`;
    document.head.appendChild(l);
  }, [f]);
}

const Sel = ({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) => (
  <label className="block space-y-1"><span className="text-xs text-muted-foreground">{label}</span>
    <select value={value} onChange={e => onChange(e.target.value)} className="w-full rounded-xl border border-border bg-card px-3 py-2 text-sm">{options.map(o => <option key={o}>{o}</option>)}</select></label>
);

export default function ModularScaleViz() {
  const [ratio, setRatio] = useState('Major Third');
  const [base, setBase] = useState(16);
  const [head, setHead] = useState('Fraunces');
  const [body, setBody] = useState('DM Sans');
  useFont(head); useFont(body);
  const k = RATIOS[ratio];
  const sizes = NAMES.map((n, i) => ({ n, px: +(base * Math.pow(k, i - 2)).toFixed(2) }));
  const s = (n: string) => sizes.find(x => x.n === n)!.px;
  const code = `:root {\n  --font-heading: '${head}', serif;\n  --font-body: '${body}', sans-serif;\n  /* ${ratio} (×${k}) from ${base}px */\n${sizes.map(x => `  --text-${x.n}: ${+(x.px / 16).toFixed(4)}rem; /* ${x.px}px */`).join('\n')}\n}`;

  return (
    <div className="space-y-4">
      <div className="grid sm:grid-cols-4 gap-3">
        <Sel label="Ratio" value={ratio} options={Object.keys(RATIOS)} onChange={setRatio} />
        <Sel label="Heading font" value={head} options={FONTS} onChange={setHead} />
        <Sel label="Body font" value={body} options={FONTS} onChange={setBody} />
        <Slider label="Base size" value={base} min={12} max={22} unit="px" onChange={setBase} />
      </div>
      <Panel title={`Scale · ×${k}`}>
        <div className="space-y-1 overflow-hidden">
          {[...sizes].reverse().map((x, i) => (
            <div key={x.n} className="flex items-baseline gap-3 border-b border-border/60 pb-1 transition-all" style={{ animation: `fadeUp .4s ${i * 0.04}s both` }}>
              <span className="w-10 shrink-0 text-[11px] font-mono text-muted-foreground">{x.n}</span>
              <span className="w-14 shrink-0 text-[11px] font-mono text-muted-foreground">{x.px}px</span>
              <span className="truncate leading-tight" style={{ fontFamily: head, fontSize: Math.min(x.px, 72), fontWeight: 600 }}>Cozy cabin</span>
            </div>
          ))}
        </div>
      </Panel>
      <div className="grid md:grid-cols-2 gap-3">
        <article className="rounded-3xl bg-card border border-border p-6 shadow-sm hover:shadow-md transition">
          <div style={{ fontFamily: body, fontSize: s('xs') }} className="uppercase tracking-widest text-primary font-semibold">Journal · 4 min read</div>
          <h2 style={{ fontFamily: head, fontSize: s('3xl'), lineHeight: 1.1 }} className="font-bold mt-2">Slow Sundays by the window</h2>
          <p style={{ fontFamily: body, fontSize: s('base'), lineHeight: 1.6 }} className="mt-3 text-muted-foreground">A gentle guide to brewing pour-over, reading paper books and letting the afternoon light do the rest.</p>
          <button style={{ fontFamily: body, fontSize: s('sm') }} className="mt-4 px-4 py-2 rounded-full bg-primary text-primary-foreground font-semibold">Read more</button>
        </article>
        <article className="rounded-3xl bg-muted/60 p-6">
          <h3 style={{ fontFamily: head, fontSize: s('xl') }} className="font-semibold">Pro plan</h3>
          <div style={{ fontFamily: head, fontSize: s('5xl'), lineHeight: 1 }} className="font-bold my-3">$12<span style={{ fontSize: s('base') }} className="text-muted-foreground">/mo</span></div>
          <ul style={{ fontFamily: body, fontSize: s('sm') }} className="space-y-1.5">{['Unlimited projects', 'Shared libraries', 'Priority support'].map(t => <li key={t}>✓ {t}</li>)}</ul>
        </article>
      </div>
      <Code code={code} />
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}}`}</style>
    </div>
  );
}
