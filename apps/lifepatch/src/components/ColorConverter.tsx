import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

function hexToRgb(hex: string) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const m = h.match(/.{2}/g);
  return m ? m.map((c) => parseInt(c, 16)) : [0, 0, 0];
}
function rgbToHex(r: number, g: number, b: number) { return '#' + [r, g, b].map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, '0')).join(''); }
function rgbToHsl(r: number, g: number, b: number) {
  const r1 = r / 255, g1 = g / 255, b1 = b / 255;
  const max = Math.max(r1, g1, b1), min = Math.min(r1, g1, b1), d = max - min;
  let h = 0; const l = (max + min) / 2;
  if (d) { const s = d / (1 - Math.abs(2 * l - 1)); h = max === r1 ? ((g1 - b1) / d + (g1 < b1 ? 6 : 0)) * 60 : max === g1 ? ((b1 - r1) / d + 2) * 60 : ((r1 - g1) / d + 4) * 60; return [Math.round(h), Math.round(s * 100), Math.round(l * 100)]; }
  return [0, 0, Math.round(l * 100)];
}

const PRESETS = [
  { label: 'Red', hex: '#ef4444' },
  { label: 'Blue', hex: '#3b82f6' },
  { label: 'Green', hex: '#22c55e' },
  { label: 'Purple', hex: '#a855f7' },
  { label: 'Orange', hex: '#f97316' },
  { label: 'Pink', hex: '#ec4899' },
  { label: 'Teal', hex: '#14b8a6' },
  { label: 'Amber', hex: '#f59e0b' },
];

export default function ColorConverter() {
  const [hex, setHex] = useState('#3b82f6');
  const [copied, setCopied] = useState('');
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb[0], rgb[1], rgb[2]);
  const formats = [
    { label: 'HEX', value: hex.length >= 4 ? (hex.length <= 4 ? '#' + hex.replace('#','').split('').map(c=>c+c).join('') : hex) : hex },
    { label: 'RGB', value: `rgb(${rgb.join(', ')})` },
    { label: 'HSL', value: `hsl(${hsl[0]}, ${hsl[1]}%, ${hsl[2]}%)` },
  ];
  const copy = async (v: string) => { await navigator.clipboard.writeText(v); setCopied(v); setTimeout(() => setCopied(''), 1500); };

  const validHex = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(hex);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <input type="color" value={validHex ? (hex.length === 4 ? '#' + hex.slice(1).split('').map(c=>c+c).join('') : hex) : '#000000'} onChange={(e) => setHex(e.target.value)} className="w-16 h-16 rounded-lg border border-border cursor-pointer bg-transparent" />
        <input value={hex} onChange={(e) => { const v = e.target.value; if (/^#?[0-9a-fA-F]{0,6}$/.test(v.startsWith('#') ? v : '#' + v)) setHex(v.startsWith('#') ? v : '#' + v); }} className="flex-1 rounded-lg bg-muted border border-border px-4 py-2.5 text-sm font-mono text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map((p) => (
          <button key={p.label} onClick={() => setHex(p.hex)} className="w-8 h-8 rounded-lg border border-border hover:scale-110 transition-transform" style={{ background: p.hex }} title={p.label} />
        ))}
      </div>
      <div className="rounded-lg h-20 border border-border" style={{ background: validHex ? hex : '#000' }} />
      <div className="space-y-2">
        {formats.map((f) => (
          <div key={f.label} className="flex items-center gap-3 rounded-lg bg-muted/60 border border-border px-4 py-2.5">
            <span className="text-xs text-muted-foreground w-10 font-medium">{f.label}</span>
            <span className="flex-1 text-sm font-mono text-foreground">{f.value}</span>
            <button onClick={() => copy(f.value)} className="p-1.5 rounded hover:bg-secondary transition">{copied === f.value ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}</button>
          </div>
        ))}
      </div>
    </div>
  );
}
