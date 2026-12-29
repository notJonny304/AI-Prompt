import { useState } from 'react';
import { Upload } from 'lucide-react';
import { Code, Slider, Panel } from './shared';

type Preset = { name: string; group: string; w: number; h: number; safe?: { top: number; bottom: number; side: number } };
const PRESETS: Preset[] = [
  { name: 'Instagram Post', group: 'Social', w: 1080, h: 1080 },
  { name: 'Instagram Portrait', group: 'Social', w: 1080, h: 1350 },
  { name: 'IG / TikTok Story', group: 'Social', w: 1080, h: 1920, safe: { top: 250, bottom: 340, side: 60 } },
  { name: 'YouTube Thumbnail', group: 'Social', w: 1280, h: 720, safe: { top: 0, bottom: 90, side: 0 } },
  { name: 'X / Twitter Post', group: 'Social', w: 1600, h: 900 },
  { name: 'LinkedIn Banner', group: 'Social', w: 1584, h: 396, safe: { top: 0, bottom: 0, side: 400 } },
  { name: 'Facebook Cover', group: 'Social', w: 820, h: 312 },
  { name: 'Open Graph', group: 'Web', w: 1200, h: 630, safe: { top: 30, bottom: 30, side: 60 } },
  { name: 'Hero 16:9', group: 'Web', w: 1920, h: 1080 },
  { name: 'iPhone 15 Pro', group: 'Device', w: 1179, h: 2556, safe: { top: 177, bottom: 102, side: 0 } },
  { name: 'iPad Pro 12.9"', group: 'Device', w: 2048, h: 2732 },
  { name: 'MacBook Air', group: 'Device', w: 2560, h: 1664 },
  { name: '4K UHD', group: 'Device', w: 3840, h: 2160 },
  { name: 'A4 @300dpi', group: 'Print', w: 2480, h: 3508, safe: { top: 118, bottom: 118, side: 118 } },
];
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);

export default function CropCalculator() {
  const [srcW, setSrcW] = useState(4032);
  const [srcH, setSrcH] = useState(3024);
  const [preset, setPreset] = useState(PRESETS[2]);
  const [fx, setFx] = useState(50);
  const [fy, setFy] = useState(50);
  const [showSafe, setShowSafe] = useState(true);
  const [img, setImg] = useState<string | null>(null);

  const tr = preset.w / preset.h, sr = srcW / srcH;
  const cropW = Math.round(sr > tr ? srcH * tr : srcW), cropH = Math.round(sr > tr ? srcH : srcW / tr);
  const offX = Math.round(((srcW - cropW) * fx) / 100), offY = Math.round(((srcH - cropH) * fy) / 100);
  const scale = preset.w / cropW;
  const g = gcd(preset.w, preset.h);
  const onFile = (f?: File) => { if (!f) return; const u = URL.createObjectURL(f); const im = new Image(); im.onload = () => { setSrcW(im.naturalWidth); setSrcH(im.naturalHeight); setImg(u); }; im.src = u; };
  const code = `/* ${preset.name}: ${preset.w}×${preset.h} (${preset.w / g}:${preset.h / g}) */\n.media {\n  aspect-ratio: ${preset.w / g} / ${preset.h / g};\n  object-fit: cover;\n  object-position: ${fx}% ${fy}%;\n}\n/* Crop from source ${srcW}×${srcH}: x=${offX} y=${offY} w=${cropW} h=${cropH}, scale ×${scale.toFixed(3)} */`;
  const sf = preset.safe;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {PRESETS.map(p => <button key={p.name} onClick={() => setPreset(p)} className={`px-3 py-1.5 rounded-full text-xs border transition active:scale-95 ${preset.name === p.name ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'}`}>{p.name}</button>)}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <Panel title="Source & focal point">
          <div className="relative w-full rounded-2xl overflow-hidden bg-gradient-to-br from-amber-200 via-orange-300 to-rose-300" style={{ aspectRatio: `${srcW}/${srcH}`, maxHeight: 260 }}>
            {img && <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" />}
            <div className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(30,20,10,.45)] rounded-md transition-all duration-200"
              style={{ left: `${(offX / srcW) * 100}%`, top: `${(offY / srcH) * 100}%`, width: `${(cropW / srcW) * 100}%`, height: `${(cropH / srcH) * 100}%` }} />
          </div>
          <div className="flex gap-2">
            <label className="flex-1 text-xs text-muted-foreground">Width<input type="number" value={srcW} onChange={e => setSrcW(Math.max(1, +e.target.value))} className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-1.5 text-sm text-foreground" /></label>
            <label className="flex-1 text-xs text-muted-foreground">Height<input type="number" value={srcH} onChange={e => setSrcH(Math.max(1, +e.target.value))} className="mt-1 w-full rounded-xl border border-border bg-card px-3 py-1.5 text-sm text-foreground" /></label>
            <label className="self-end inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-border text-xs cursor-pointer hover:bg-muted"><Upload className="w-3.5 h-3.5" />Image<input type="file" accept="image/*" className="hidden" onChange={e => onFile(e.target.files?.[0])} /></label>
          </div>
          <Slider label="Focus X" value={fx} min={0} max={100} unit="%" onChange={setFx} />
          <Slider label="Focus Y" value={fy} min={0} max={100} unit="%" onChange={setFy} />
        </Panel>
        <Panel title={`Output · ${preset.name}`}>
          <div className="grid place-items-center bg-muted/50 rounded-2xl p-3 h-[260px]">
            <div className="relative h-full max-w-full rounded-xl overflow-hidden shadow-md bg-gradient-to-br from-amber-200 via-orange-300 to-rose-300" style={{ aspectRatio: `${preset.w}/${preset.h}` }}>
              {img && <img src={img} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ objectPosition: `${fx}% ${fy}%` }} />}
              {showSafe && sf && <>
                <div className="absolute inset-x-0 top-0 bg-rose-500/35" style={{ height: `${(sf.top / preset.h) * 100}%` }} />
                <div className="absolute inset-x-0 bottom-0 bg-rose-500/35" style={{ height: `${(sf.bottom / preset.h) * 100}%` }} />
                <div className="absolute inset-y-0 left-0 bg-rose-500/35" style={{ width: `${(sf.side / preset.w) * 100}%` }} />
                <div className="absolute inset-y-0 right-0 bg-rose-500/35" style={{ width: `${(sf.side / preset.w) * 100}%` }} />
              </>}
              {showSafe && <div className="absolute inset-[5%] border border-dashed border-white/80 rounded" />}
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showSafe} onChange={e => setShowSafe(e.target.checked)} className="accent-[hsl(var(--primary))]" />Safe zones {sf ? '(platform UI in red, 5% title-safe dashed)' : '(5% title-safe)'}</label>
          <div className="grid grid-cols-2 gap-2 text-sm">
            {[['Output', `${preset.w}×${preset.h}`], ['Ratio', `${preset.w / g}:${preset.h / g} (${tr.toFixed(3)})`], ['Crop size', `${cropW}×${cropH}`], ['Crop offset', `x ${offX}, y ${offY}`], ['Scale', `×${scale.toFixed(3)} ${scale > 1 ? '⚠ upscaling' : ''}`], ['Kept', `${((cropW * cropH) / (srcW * srcH) * 100).toFixed(1)}% · ${(preset.w * preset.h / 1e6).toFixed(2)} MP`]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-muted/60 px-3 py-2"><div className="text-[11px] text-muted-foreground">{k}</div><div className="font-mono text-xs font-medium">{v}</div></div>
            ))}
          </div>
        </Panel>
      </div>
      <Code code={code} />
    </div>
  );
}
