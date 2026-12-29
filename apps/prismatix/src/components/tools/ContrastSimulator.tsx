import { useMemo, useState } from 'react';
import { ColorInput, Panel, Seg, hexToRgb } from './shared';

const lin = (c: number) => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
function wcag(a: string, b: string) {
  const L = (h: string) => { const [r, g, bl] = hexToRgb(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(bl); };
  const [x, y] = [L(a), L(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}
function apca(text: string, bg: string) {
  const Y = (h: string) => { const [r, g, b] = hexToRgb(h).map(v => Math.pow(v / 255, 2.4)); let y = 0.2126729 * r + 0.7151522 * g + 0.072175 * b; if (y < 0.022) y += Math.pow(0.022 - y, 1.414); return y; };
  const t = Y(text), b = Y(bg);
  if (Math.abs(b - t) < 0.0005) return 0;
  if (b > t) { const s = (Math.pow(b, 0.56) - Math.pow(t, 0.57)) * 1.14; return s < 0.1 ? 0 : (s - 0.027) * 100; }
  const s = (Math.pow(b, 0.65) - Math.pow(t, 0.62)) * 1.14; return s > -0.1 ? 0 : (s + 0.027) * 100;
}

const FILTERS = {
  None: null,
  Deuteranopia: '0.625 0.375 0 0 0 0.7 0.3 0 0 0 0 0.3 0.7 0 0 0 0 0 1 0',
  Protanopia: '0.567 0.433 0 0 0 0.558 0.442 0 0 0 0 0.242 0.758 0 0 0 0 0 1 0',
  Tritanopia: '0.95 0.05 0 0 0 0 0.433 0.567 0 0 0 0.475 0.525 0 0 0 0 0 1 0',
  Achromatopsia: '0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0.299 0.587 0.114 0 0 0 0 0 1 0',
} as const;
type F = keyof typeof FILTERS;

function Badge({ ok, label }: { ok: boolean; label: string }) {
  return <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${ok ? 'bg-emerald-500/15 text-emerald-700' : 'bg-rose-500/15 text-rose-700'}`}>{ok ? '✓' : '✕'} {label}</span>;
}

function SampleUI({ fg, bg, accent }: { fg: string; bg: string; accent: string }) {
  return (
    <div className="rounded-2xl p-5 space-y-3 transition-all" style={{ background: bg, color: fg }}>
      <div className="text-xs uppercase tracking-widest opacity-80">Order summary</div>
      <div className="text-2xl font-bold">Cozy Knit Sweater</div>
      <p className="text-sm leading-relaxed">Hand-loomed merino in warm oatmeal. Ships in 2–3 days with free returns.</p>
      <div className="flex flex-wrap gap-2 items-center">
        <button className="px-4 py-2 rounded-full text-sm font-semibold hover:scale-105 transition" style={{ background: accent, color: bg }}>Add to bag</button>
        <span className="px-3 py-1 rounded-full text-xs border" style={{ borderColor: fg }}>In stock</span>
        <span className="text-xs underline">Size guide</span>
      </div>
    </div>
  );
}

export default function ContrastSimulator() {
  const [fg, setFg] = useState('#3b2a20');
  const [bg, setBg] = useState('#fbf3e6');
  const [accent, setAccent] = useState('#c2562f');
  const [filter, setFilter] = useState<F>('None');
  const ratio = useMemo(() => wcag(fg, bg), [fg, bg]);
  const lc = useMemo(() => apca(fg, bg), [fg, bg]);
  const alc = Math.abs(lc);
  const verdict = alc >= 90 ? 'Excellent for all text' : alc >= 75 ? 'Body text (≥18px)' : alc >= 60 ? 'Large text / UI labels' : alc >= 45 ? 'Headlines only (≥36px)' : alc >= 30 ? 'Non-text / disabled only' : 'Insufficient';

  return (
    <div className="space-y-4">
      <svg width="0" height="0" className="absolute">
        {Object.entries(FILTERS).map(([k, v]) => v && <filter key={k} id={`cb-${k}`}><feColorMatrix type="matrix" values={v} /></filter>)}
      </svg>
      <div className="flex flex-wrap gap-2">
        <ColorInput label="Text" value={fg} onChange={setFg} />
        <ColorInput label="Background" value={bg} onChange={setBg} />
        <ColorInput label="Accent" value={accent} onChange={setAccent} />
        <button onClick={() => { setFg(bg); setBg(fg); }} className="px-3 rounded-xl border border-border text-sm hover:bg-muted transition">⇄ Swap</button>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <Panel title="WCAG 2.x ratio">
          <div className="text-4xl font-bold tabular-nums">{ratio.toFixed(2)}<span className="text-lg text-muted-foreground">:1</span></div>
          <div className="flex flex-wrap gap-1.5"><Badge ok={ratio >= 4.5} label="AA text" /><Badge ok={ratio >= 3} label="AA large" /><Badge ok={ratio >= 7} label="AAA text" /><Badge ok={ratio >= 4.5} label="AAA large" /></div>
        </Panel>
        <Panel title="APCA (WCAG 3 draft) Lc">
          <div className="text-4xl font-bold tabular-nums">{lc.toFixed(1)}<span className="text-lg text-muted-foreground"> Lc</span></div>
          <div className="h-2 rounded-full bg-muted overflow-hidden"><div className="h-full bg-primary transition-all duration-500" style={{ width: `${Math.min(alc / 106, 1) * 100}%` }} /></div>
          <p className="text-xs text-muted-foreground">{verdict} · {lc < 0 ? 'light text on dark' : 'dark text on light'}</p>
        </Panel>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-medium">Vision simulation</span>
        <Seg options={Object.keys(FILTERS) as F[]} value={filter} onChange={setFilter} />
      </div>
      <div style={{ filter: FILTERS[filter] ? `url(#cb-${filter})` : undefined }}><SampleUI fg={fg} bg={bg} accent={accent} /></div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {(Object.keys(FILTERS) as F[]).filter(k => k !== 'None').map(k => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-xl overflow-hidden border-2 transition hover:-translate-y-0.5 ${filter === k ? 'border-primary' : 'border-transparent'}`}>
            <div style={{ filter: `url(#cb-${k})` }} className="flex h-12">{[bg, fg, accent].map((c, i) => <div key={i} className="flex-1" style={{ background: c }} />)}</div>
            <div className="text-[11px] py-1 bg-card">{k}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
