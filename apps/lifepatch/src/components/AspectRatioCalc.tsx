import { useState } from 'react';

function gcd(a: number, b: number): number { return b === 0 ? a : gcd(b, a % b); }

export default function AspectRatioCalc() {
  const [w, setW] = useState(1920);
  const [h, setH] = useState(1080);
  const [targetW, setTargetW] = useState('');
  const [targetH, setTargetH] = useState('');

  const g = gcd(w, h);
  const rw = w / g;
  const rh = h / g;

  const calcW = targetH ? Math.round((+targetH * rw) / rh) : '';
  const calcH = targetW ? Math.round((+targetW * rh) / rw) : '';

  const PRESETS = [
    { label: '16:9', w: 1920, h: 1080 },
    { label: '4:3', w: 1024, h: 768 },
    { label: '1:1', w: 1000, h: 1000 },
    { label: '21:9', w: 2560, h: 1080 },
    { label: '9:16', w: 1080, h: 1920 },
  ];

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Width</label>
          <input type="number" value={w} onChange={(e) => setW(+e.target.value || 1)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Height</label>
          <input type="number" value={h} onChange={(e) => setH(+e.target.value || 1)} className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40" />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button key={p.label} onClick={() => { setW(p.w); setH(p.h); }} className={`px-2.5 py-1 rounded-md text-xs border transition ${w === p.w && h === p.h ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{p.label}</button>
        ))}
      </div>
      <div className="flex items-center justify-center gap-3 py-4">
        <div className="w-20 h-14 rounded-lg border-2 border-primary/40 bg-primary/5 flex items-center justify-center" style={{ aspectRatio: `${rw}/${rh}`, width: 'auto', height: '80px', maxWidth: '160px' }}>
          <span className="text-sm font-bold text-primary">{rw}:{rh}</span>
        </div>
      </div>
      <div className="rounded-lg bg-muted/40 border border-border p-4 space-y-3">
        <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Scale Calculator</p>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">New Width</label>
            <input type="number" value={targetW} onChange={(e) => { setTargetW(e.target.value); setTargetH(''); }} placeholder={String(calcW || '…')} className="w-full rounded-lg bg-background border border-border px-3 py-2 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">New Height</label>
            <input type="number" value={targetH} onChange={(e) => { setTargetH(e.target.value); setTargetW(''); }} placeholder={String(calcH || '…')} className="w-full rounded-lg bg-background border border-border px-3 py-2 text-sm font-mono focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
          </div>
        </div>
        {(calcW || calcH) && <p className="text-sm text-foreground">Result: <span className="font-mono text-primary">{targetW || calcW} × {targetH || calcH}</span></p>}
      </div>
    </div>
  );
}
