import { dataKey, useProjectId } from '../lib/drive';
import { useRef, useState } from 'react';
import { Download, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@project/components/ui/alert-dialog';
import StudioFrame, { actBtn, primaryBtn, sceneOps } from '../studio/StudioFrame';
import Stage from '../studio/Stage';
import AddBar from '../studio/AddBar';
import Inspector from '../studio/Inspector';
import { useHistory } from '../studio/useHistory';
import { prepare, download } from '../studio/canvas';
import { drawEl } from '../studio/canvas';
import { makeEl, makeScene, solid, type Scene } from '../studio/types';
import DriveAssetPicker from '../studio/DriveAssetPicker';

type Doc = { title: string; scene: Scene };
const init = (): Doc => ({
  title: 'Untitled board',
  scene: makeScene({ bg: solid('#0b0d14'), els: [
    makeEl('text', { x: 40, y: 20 }, { text: 'Brainstorm ✨', size: 72, w: 700, h: 90, font: 'Space Grotesk' }),
    makeEl('rect', { x: 60, y: 160 }, { w: 240, h: 240, radius: 6, fill: solid('#ffe66d'), text: 'Drag me around', color: '#1a1a1a', size: 30, font: 'Caveat', shadow: 18, rot: -3 }),
    makeEl('rect', { x: 340, y: 180 }, { w: 240, h: 240, radius: 6, fill: solid('#9ef0ff'), text: 'Pan: drag empty space\nZoom: Ctrl + scroll', color: '#1a1a1a', size: 28, font: 'Caveat', shadow: 18, rot: 2 }),
  ] }),
});

export default function Whiteboard() {
  const id = useProjectId('whiteboard');
  return id ? <WhiteboardEditor key={id} pkey={dataKey(id)} /> : null;
}

function WhiteboardEditor({ pkey }: { pkey: string }) {
  const h = useHistory<Doc>(pkey, init);
  const ops = sceneOps(h, d => d.scene, (d, scene) => ({ ...d, scene }));
  const [sel, setSel] = useState<string | null>(null);
  const [tool, setTool] = useState<'select' | 'pen'>('select');
  const [pen, setPen] = useState({ color: '#5ef0ff', width: 5 });
  const [confirm, setConfirm] = useState(false);
  const center = useRef({ x: 400, y: 300 });
  const { scene } = h.state;

  const exportPng = async () => {
    if (!scene.els.length) return toast.error('The board is empty');
    const pad = 60; const xs = scene.els.flatMap(e => [e.x, e.x + e.w]), ys = scene.els.flatMap(e => [e.y, e.y + e.h]);
    const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, W = Math.max(...xs) + pad - x0, H = Math.max(...ys) + pad - y0;
    const scale = Math.min(2, 8000 / Math.max(W, H));
    try {
      const imgs = await prepare([scene]); const c = document.createElement('canvas'); c.width = W * scale; c.height = H * scale;
      const ctx = c.getContext('2d')!; ctx.scale(scale, scale); ctx.fillStyle = scene.bg.a; ctx.fillRect(0, 0, W, H); ctx.translate(-x0, -y0);
      scene.els.forEach(e => drawEl(ctx, e, Infinity, imgs));
      c.toBlob(b => b && download(b, `${h.state.title}.png`));
    } catch { toast.error('Export failed. An image may block downloads.'); }
  };

  return (
    <StudioFrame title={h.state.title} onTitle={title => h.live(d => ({ ...d, title }))} projectId={pkey.slice(9)} {...h}
      actions={<>
        <DriveAssetPicker label="Insert from Drive" onSelect={(src, name) => { const el = makeEl("image", { x: center.current.x - 120, y: center.current.y - 100 }, { w: 240, h: 200, src, elName: name }); ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); }} />
        <button className={actBtn} onClick={() => setConfirm(true)}><Trash2 size={14} /> Clear</button>
        <button className={primaryBtn} onClick={exportPng}><Download size={14} /> Export PNG</button>
      </>}
      toolbar={<AddBar notes tool={tool} setTool={setTool} pen={pen} setPen={setPen} center={() => center.current}
        onAdd={el => { ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); }} />}
      right={<Inspector scene={scene} {...ops} checkpoint={h.checkpoint} sel={sel} setSel={setSel} opts={{ anims: false }} />}>
      <Stage infinite scene={scene} W={0} H={0} sel={sel} setSel={setSel} {...ops} checkpoint={h.checkpoint} tool={tool} pen={pen} centerRef={center} />
      <AlertDialog open={confirm} onOpenChange={setConfirm}>
        <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Clear the whole board?</AlertDialogTitle><AlertDialogDescription>Everything on the board is removed. You can undo with Ctrl+Z.</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { ops.set(s => ({ ...s, els: [] })); setSel(null); }}>Clear board</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
      </AlertDialog>
    </StudioFrame>
  );
}
