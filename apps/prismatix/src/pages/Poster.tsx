import AiCreate from '../studio/AiCreate';
import { dataKey, useProjectId } from '../lib/drive';
import { useCallback, useRef, useState } from 'react';
import { Download, Play } from 'lucide-react';
import { toast } from 'sonner';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { cn } from '@project/components/lib/utils';
import StudioFrame, { actBtn, primaryBtn, sceneOps, usePlayer } from '../studio/StudioFrame';
import Stage from '../studio/Stage';
import AddBar from '../studio/AddBar';
import Inspector from '../studio/Inspector';
import { useHistory } from '../studio/useHistory';
import { exportPng } from '../studio/canvas';
import { POSTER_TEMPLATES } from '../studio/templates';
import TemplateGallery from '../studio/TemplateGallery';
import DriveAssetPicker from '../studio/DriveAssetPicker';
import { makeEl, type Scene } from '../studio/types';

export const RATIOS = [
  { id: '1:1', label: 'Square 1:1', w: 1, h: 1 }, { id: '4:5', label: 'Portrait 4:5 (Instagram)', w: 4, h: 5 }, { id: '2:3', label: 'Poster 2:3', w: 2, h: 3 },
  { id: '3:4', label: 'Classic 3:4', w: 3, h: 4 }, { id: 'a4', label: 'A-series (A4, A3…) 1:1.414', w: 1, h: 1.4142 }, { id: 'letter', label: 'US Letter 8.5×11', w: 8.5, h: 11 },
  { id: 'tabloid', label: 'Tabloid 11×17', w: 11, h: 17 }, { id: '9:16', label: 'Story 9:16', w: 9, h: 16 }, { id: '16:9', label: 'Landscape 16:9', w: 16, h: 9 },
  { id: '3:2', label: 'Landscape 3:2', w: 3, h: 2 }, { id: '3:1', label: 'Banner 3:1', w: 3, h: 1 }, { id: '1:3', label: 'Tall banner 1:3', w: 1, h: 3 },
] as const;

export type PosterDoc = Doc;
type Doc = { title: string; ratio: string; cw: number; ch: number; scene: Scene };
const BASE = 1200;
export const posterSize = (d: Doc) => { const r = RATIOS.find(x => x.id === d.ratio); const [w, h] = r ? [r.w, r.h] : [d.cw, d.ch]; return w >= h ? { W: BASE * (w / h), H: BASE } : { W: BASE, H: BASE * (h / w) }; };

function templates(W: number, H: number): { name: string; topic: string; scene: Scene }[] {
  return POSTER_TEMPLATES.map(t => ({ name: t.name, topic: t.topic, scene: t.scene(W, H) }));
}

export default function Poster() {
  const id = useProjectId('poster');
  return id ? <PosterEditor key={id} pkey={dataKey(id)} /> : null;
}

function PosterEditor({ pkey }: { pkey: string }) {
  const h = useHistory<Doc>(pkey, () => ({ title: 'My poster', ratio: '2:3', cw: 2, ch: 3, scene: templates(1200, 1800)[0].scene }));
  const ops = sceneOps(h, d => d.scene, (d, scene) => ({ ...d, scene }));
  const [sel, setSel] = useState<string | null>(null);
  const [scale, setScale] = useState(2);
  const [busy, setBusy] = useState(false);
  const center = useRef({ x: 0, y: 0 });
  const player = usePlayer();
  const { W, H } = posterSize(h.state);
  const setRatio = (ratio: string) => h.set(d => {
    const from = posterSize(d); const nd = { ...d, ratio }; const to = posterSize(nd);
    return { ...nd, scene: { ...d.scene, els: d.scene.els.map(e => ({ ...e, x: e.x * (to.W / from.W), y: e.y * (to.H / from.H) })) } };
  });
  const save = async (fmt: number) => {
    setBusy(true);
    try { await exportPng(h.state.scene, W, H, fmt, h.state.title); toast.success('Poster downloaded'); } catch { toast.error('Export failed. An image may block downloads.'); }
    setBusy(false);
  };
  const ratio = RATIOS.find(r => r.id === h.state.ratio);
  const galleryItems = useCallback(() => templates(W, H), [W, H]);

  return (
    <StudioFrame title={h.state.title} onTitle={title => h.live(d => ({ ...d, title }))} projectId={pkey.slice(9)} {...h}
      actions={<>
        <DriveAssetPicker label="Insert from Drive" onSelect={(src, name) => { const el = makeEl("image", { x: W * .2, y: H * .18 }, { w: W * .6, h: H * .64, src, elName: name, anim: "fade", delay: 0, dur: .8, radius: 12, shadow: 12 }); ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); }} />
        <AiCreate kind="poster" lookKey={pkey} W={W} H={H} existingContent={JSON.stringify(h.state).slice(0, 48000)} onApply={r => { h.set(d => ({ ...d, title: r.title, scene: r.scenes[0] })); setSel(null); }} />
        <DropdownMenu><DropdownMenuTrigger className={actBtn}>{ratio ? ratio.id : `${h.state.cw}:${h.state.ch}`} size</DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="max-h-[70vh] overflow-y-auto">
            {RATIOS.map(r => <DropdownMenuItem key={r.id} onClick={() => setRatio(r.id)} className={cn(r.id === h.state.ratio && 'text-primary')}>
              <span className="mr-2 inline-block border border-current" style={{ width: r.w >= r.h ? 18 : 18 * r.w / r.h, height: r.h >= r.w ? 18 : 18 * r.h / r.w }} />{r.label}</DropdownMenuItem>)}
            <DropdownMenuSeparator /><DropdownMenuLabel className="text-xs">Custom ratio</DropdownMenuLabel>
            <div className="flex items-center gap-1 px-2 pb-2" onKeyDown={e => e.stopPropagation()}>
              <input type="number" min={1} value={h.state.cw} onChange={e => h.set(d => ({ ...d, ratio: 'custom', cw: Math.max(.1, +e.target.value || 1) }))} className="h-7 w-14 rounded border border-border bg-background px-1 text-xs" />:
              <input type="number" min={1} value={h.state.ch} onChange={e => h.set(d => ({ ...d, ratio: 'custom', ch: Math.max(.1, +e.target.value || 1) }))} className="h-7 w-14 rounded border border-border bg-background px-1 text-xs" />
            </div>
          </DropdownMenuContent></DropdownMenu>
        <TemplateGallery btnClass={actBtn} W={W} H={H} items={galleryItems} onPick={i => { h.set(d => ({ ...d, scene: templates(W, H)[i].scene })); setSel(null); }} />
        <button className={actBtn} onClick={() => (player.playing ? player.stop() : player.play(6, 0, true))}><Play size={14} /> {player.playing ? 'Stop' : 'Play effects'}</button>
        <select value={scale} onChange={e => setScale(+e.target.value)} className="h-8 rounded-lg border border-border bg-transparent px-1.5 text-sm" aria-label="Export size">
          {[1, 2, 3].map(s => <option key={s} value={s}>{Math.round(W * s)}×{Math.round(H * s)}</option>)}</select>
        <button className={primaryBtn} disabled={busy} onClick={() => save(scale)}><Download size={14} /> {busy ? 'Exporting…' : 'PNG'}</button>
      </>}
      toolbar={<AddBar center={() => center.current} onAdd={el => { ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); }} />}
      right={<Inspector scene={h.state.scene} {...ops} checkpoint={h.checkpoint} sel={sel} setSel={setSel} opts={{ shade: true, bgImage: true }} onPreview={() => player.play(6)} />}>
      <Stage scene={h.state.scene} W={W} H={H} sel={sel} setSel={setSel} {...ops} checkpoint={h.checkpoint} centerRef={center} t={player.t ?? undefined} readOnly={player.playing} />
    </StudioFrame>
  );
}
