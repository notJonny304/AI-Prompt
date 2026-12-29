import { useCallback, useEffect, useRef, useState } from 'react';
import { Pencil, Eraser, PaintBucket, Pipette, Minus, Square, Circle, Undo2, Redo2, Play, Pause, Plus, Copy, Trash2, Download, FlipHorizontal, FlipVertical, Grid3x3, Layers } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

type Tool = 'pen' | 'erase' | 'fill' | 'pick' | 'line' | 'rect' | 'circle' | 'dither';
type Frame = string[]; // '' = transparent
const PALETTES: Record<string, string[]> = {
  'PICO-8': ['#000000', '#1d2b53', '#7e2553', '#008751', '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8', '#ff004d', '#ffa300', '#ffec27', '#00e436', '#29adff', '#83769c', '#ff77a8', '#ffccaa'],
  Gameboy: ['#0f380f', '#306230', '#8bac0f', '#9bbc0f'],
  Neon: ['#0d0221', '#261447', '#ff3864', '#ff6c11', '#f9c80e', '#2de2e6', '#791e94', '#ffffff'],
  Sunset: ['#2b0f3a', '#5a1a5e', '#a12a5e', '#ed4a52', '#ff8c42', '#ffc857', '#fff3b0', '#3d5a80'],
};
const TOOLS: { id: Tool; icon: typeof Pencil; label: string }[] = [
  { id: 'pen', icon: Pencil, label: 'Pencil (B)' }, { id: 'erase', icon: Eraser, label: 'Eraser (E)' }, { id: 'fill', icon: PaintBucket, label: 'Fill (G)' },
  { id: 'pick', icon: Pipette, label: 'Eyedropper (I)' }, { id: 'line', icon: Minus, label: 'Line (L)' }, { id: 'rect', icon: Square, label: 'Rectangle (R)' },
  { id: 'circle', icon: Circle, label: 'Circle (C)' }, { id: 'dither', icon: Grid3x3, label: 'Dither brush (D)' },
];

function linePts(x0: number, y0: number, x1: number, y1: number) {
  const out: [number, number][] = []; const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1; let e = dx + dy;
  for (;;) { out.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  return out;
}
function shapePts(t: Tool, a: [number, number], b: [number, number], filled: boolean) {
  const [x0, y0] = a, [x1, y1] = b; const pts: [number, number][] = [];
  if (t === 'line') return linePts(x0, y0, x1, y1);
  const l = Math.min(x0, x1), r = Math.max(x0, x1), tp = Math.min(y0, y1), bt = Math.max(y0, y1);
  if (t === 'rect') { for (let x = l; x <= r; x++) for (let y = tp; y <= bt; y++) if (filled || x === l || x === r || y === tp || y === bt) pts.push([x, y]); return pts; }
  const cx = (l + r) / 2, cy = (tp + bt) / 2, rx = (r - l) / 2 + .5, ry = (bt - tp) / 2 + .5;
  for (let x = l; x <= r; x++) for (let y = tp; y <= bt; y++) { const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d <= 1 && (filled || d > Math.pow(1 - 1.2 / Math.min(rx, ry), 2))) pts.push([x, y]); }
  return pts;
}

export default function PixelArt() {
  const [size, setSize] = useState(32);
  const [frames, setFrames] = useState<Frame[]>(() => [Array(32 * 32).fill('')]);
  const [cur, setCur] = useState(0);
  const [tool, setTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#ff004d');
  const [pal, setPal] = useState('PICO-8');
  const [mirX, setMirX] = useState(false); const [mirY, setMirY] = useState(false);
  const [grid, setGrid] = useState(true); const [onion, setOnion] = useState(true); const [filled, setFilled] = useState(false);
  const [brush, setBrush] = useState(1);
  const [playing, setPlaying] = useState(false); const [fps, setFps] = useState(8); const [playIdx, setPlayIdx] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const hist = useRef<Frame[][]>([]); const fut = useRef<Frame[][]>([]);
  const cv = useRef<HTMLCanvasElement>(null); const prev = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ start: [number, number]; last: [number, number]; base: Frame } | null>(null);
  const [ghost, setGhost] = useState<Frame | null>(null);

  const frame = ghost ?? frames[cur];
  const commit = useCallback((next: Frame[]) => { hist.current.push(frames); if (hist.current.length > 80) hist.current.shift(); fut.current = []; setFrames(next); }, [frames]);
  const undo = () => { const p = hist.current.pop(); if (p) { fut.current.push(frames); setFrames(p); setCur(c => Math.min(c, p.length - 1)); } };
  const redo = () => { const n = fut.current.pop(); if (n) { hist.current.push(frames); setFrames(n); } };

  const stamp = (f: Frame, x: number, y: number, c: string) => {
    const set = (px: number, py: number) => {
      for (let bx = 0; bx < brush; bx++) for (let by = 0; by < brush; by++) {
        const qx = px + bx - (brush >> 1), qy = py + by - (brush >> 1);
        if (qx < 0 || qy < 0 || qx >= size || qy >= size) continue;
        if (tool === 'dither' && (qx + qy) % 2) continue;
        f[qy * size + qx] = c;
      }
    };
    set(x, y); if (mirX) set(size - 1 - x, y); if (mirY) set(x, size - 1 - y); if (mirX && mirY) set(size - 1 - x, size - 1 - y);
  };
  const flood = (f: Frame, x: number, y: number, c: string) => {
    const t = f[y * size + x]; if (t === c) return; const st = [[x, y]];
    while (st.length) { const [px, py] = st.pop()!; if (px < 0 || py < 0 || px >= size || py >= size || f[py * size + px] !== t) continue; f[py * size + px] = c; st.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]); }
  };
  const cell = (e: React.PointerEvent): [number, number] => { const r = cv.current!.getBoundingClientRect(); return [Math.floor((e.clientX - r.left) / r.width * size), Math.floor((e.clientY - r.top) / r.height * size)]; };
  const useColor = (c: string) => { setColor(c); setRecent(r => [c, ...r.filter(x => x !== c)].slice(0, 10)); };

  const down = (e: React.PointerEvent) => {
    if (playing) return; (e.target as Element).setPointerCapture(e.pointerId);
    const [x, y] = cell(e); const base = [...frames[cur]]; const c = e.button === 2 || tool === 'erase' ? '' : color;
    if (tool === 'pick') { const p = base[y * size + x]; if (p) useColor(p); setTool('pen'); return; }
    if (tool === 'fill') { flood(base, x, y, c); const n = [...frames]; n[cur] = base; commit(n); return; }
    if (c) useColor(c);
    const g = [...base]; if (tool === 'pen' || tool === 'erase' || tool === 'dither') stamp(g, x, y, c);
    drag.current = { start: [x, y], last: [x, y], base }; setGhost(g);
  };
  const move = (e: React.PointerEvent) => {
    const d = drag.current; if (!d) return; const [x, y] = cell(e); const c = e.buttons === 2 || tool === 'erase' ? '' : color;
    if (tool === 'pen' || tool === 'erase' || tool === 'dither') { const g = [...(ghost ?? d.base)]; linePts(d.last[0], d.last[1], x, y).forEach(([px, py]) => stamp(g, px, py, c)); d.last = [x, y]; setGhost(g); }
    else { const g = [...d.base]; shapePts(tool, d.start, [x, y], filled).forEach(([px, py]) => stamp(g, px, py, c)); setGhost(g); }
  };
  const up = () => { if (drag.current && ghost) { const n = [...frames]; n[cur] = ghost; commit(n); } drag.current = null; setGhost(null); };

  // draw
  useEffect(() => {
    const c = cv.current!, x = c.getContext('2d')!, px = c.width / size; x.clearRect(0, 0, c.width, c.height);
    for (let i = 0; i < size; i++) for (let j = 0; j < size; j++) { x.fillStyle = (i + j) % 2 ? '#2a2a33' : '#1f1f27'; x.fillRect(i * px, j * px, px, px); }
    const show = playing ? frames[playIdx % frames.length] : frame;
    if (onion && !playing && cur > 0) { x.globalAlpha = .25; frames[cur - 1].forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect((i % size) * px, Math.floor(i / size) * px, px, px); } }); x.globalAlpha = 1; }
    show.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect((i % size) * px, Math.floor(i / size) * px, px, px); } });
    if (grid && size <= 64) { x.strokeStyle = 'rgba(255,255,255,.06)'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i <= size; i++) { x.moveTo(i * px, 0); x.lineTo(i * px, c.height); x.moveTo(0, i * px); x.lineTo(c.width, i * px); } x.stroke(); }
    if (mirX || mirY) { x.strokeStyle = 'rgba(255,0,140,.6)'; x.beginPath(); if (mirX) { x.moveTo(c.width / 2, 0); x.lineTo(c.width / 2, c.height); } if (mirY) { x.moveTo(0, c.height / 2); x.lineTo(c.width, c.height / 2); } x.stroke(); }
    const p = prev.current!, pc = p.getContext('2d')!; p.width = p.height = size; pc.clearRect(0, 0, size, size); show.forEach((v, i) => { if (v) { pc.fillStyle = v; pc.fillRect(i % size, Math.floor(i / size), 1, 1); } });
  }, [frame, frames, size, grid, onion, cur, playing, playIdx, mirX, mirY]);

  useEffect(() => { if (!playing) return; const t = setInterval(() => setPlayIdx(i => i + 1), 1000 / fps); return () => clearInterval(t); }, [playing, fps]);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if ((e.metaKey || e.ctrlKey) && e.key === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
      const m: Record<string, Tool> = { b: 'pen', e: 'erase', g: 'fill', i: 'pick', l: 'line', r: 'rect', c: 'circle', d: 'dither' }; if (m[e.key]) setTool(m[e.key]);
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });

  const resize = (n: number) => { setSize(n); setFrames([Array(n * n).fill('')]); setCur(0); hist.current = []; };
  const xform = (fn: (x: number, y: number) => number) => { const f = frames[cur]; const n = [...frames]; n[cur] = f.map((_, i) => f[fn(i % size, Math.floor(i / size))]); commit(n); };
  const shift = (dx: number, dy: number) => xform((x, y) => ((y - dy + size) % size) * size + ((x - dx + size) % size));
  const exportPng = (sheet: boolean) => {
    const sc = Math.max(1, Math.floor(512 / size)), list = sheet ? frames : [frames[cur]], c = document.createElement('canvas'); c.width = size * sc * list.length; c.height = size * sc; const x = c.getContext('2d')!;
    list.forEach((f, k) => f.forEach((v, i) => { if (v) { x.fillStyle = v; x.fillRect(k * size * sc + (i % size) * sc, Math.floor(i / size) * sc, sc, sc); } }));
    const a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = sheet ? 'spritesheet.png' : 'pixel-art.png'; a.click();
  };

  const btn = 'inline-flex items-center justify-center rounded-lg border border-border p-2 transition hover:border-primary/60 disabled:opacity-40';
  return (
    <div className="grid gap-4 lg:grid-cols-[56px_1fr_260px]">
      <div className="flex flex-row flex-wrap gap-1.5 lg:flex-col">
        {TOOLS.map(t => <button key={t.id} title={t.label} onClick={() => setTool(t.id)} className={cn(btn, tool === t.id && 'border-primary bg-primary/15 text-primary')}><t.icon size={17} /></button>)}
        <div className="mx-1 h-px w-full bg-border lg:my-1" />
        <button title="Mirror X" onClick={() => setMirX(v => !v)} className={cn(btn, mirX && 'border-primary bg-primary/15 text-primary')}><FlipHorizontal size={17} /></button>
        <button title="Mirror Y" onClick={() => setMirY(v => !v)} className={cn(btn, mirY && 'border-primary bg-primary/15 text-primary')}><FlipVertical size={17} /></button>
        <button title="Grid" onClick={() => setGrid(v => !v)} className={cn(btn, grid && 'text-primary')}><Grid3x3 size={17} /></button>
        <button title="Onion skin" onClick={() => setOnion(v => !v)} className={cn(btn, onion && 'text-primary')}><Layers size={17} /></button>
        <button title="Undo" onClick={undo} className={btn}><Undo2 size={17} /></button>
        <button title="Redo" onClick={redo} className={btn}><Redo2 size={17} /></button>
      </div>
      <div className="min-w-0">
        <canvas ref={cv} width={640} height={640} onPointerDown={down} onPointerMove={move} onPointerUp={up} onContextMenu={e => e.preventDefault()} className="aspect-square w-full max-w-[640px] touch-none rounded-xl border border-border [image-rendering:pixelated]" />
        <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1">
          {frames.map((_, i) => <button key={i} onClick={() => { setCur(i); setPlaying(false); }} className={cn('shrink-0 rounded-lg border px-3 py-2 font-mono text-xs', i === cur ? 'border-primary bg-primary/15 text-primary' : 'border-border')}>{i + 1}</button>)}
          <button title="New frame" onClick={() => { const n = [...frames]; n.splice(cur + 1, 0, Array(size * size).fill('')); commit(n); setCur(cur + 1); }} className={btn}><Plus size={15} /></button>
          <button title="Duplicate frame" onClick={() => { const n = [...frames]; n.splice(cur + 1, 0, [...frames[cur]]); commit(n); setCur(cur + 1); }} className={btn}><Copy size={15} /></button>
          <button title="Delete frame" disabled={frames.length < 2} onClick={() => { const n = frames.filter((_, i) => i !== cur); commit(n); setCur(Math.max(0, cur - 1)); }} className={btn}><Trash2 size={15} /></button>
          <button onClick={() => setPlaying(p => !p)} className={cn(btn, 'gap-1.5 px-3 text-sm')}>{playing ? <Pause size={15} /> : <Play size={15} />}{playing ? 'Stop' : 'Play'}</button>
          <label className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">FPS <input type="number" min={1} max={30} value={fps} onChange={e => setFps(Math.max(1, +e.target.value))} className="w-12 rounded-md border border-border bg-transparent px-1.5 py-1" /></label>
        </div>
      </div>
      <div className="space-y-4 text-sm">
        <div className="flex items-center gap-3"><canvas ref={prev} className="h-20 w-20 rounded-lg border border-border bg-[#1f1f27] [image-rendering:pixelated]" /><div><input type="color" value={color} onChange={e => useColor(e.target.value)} className="h-10 w-16 cursor-pointer rounded border-0 bg-transparent" /><div className="font-mono text-xs text-muted-foreground">{color}</div></div></div>
        <div><select value={pal} onChange={e => setPal(e.target.value)} className="mb-2 w-full rounded-md border border-border bg-card px-2 py-1.5">{Object.keys(PALETTES).map(p => <option key={p}>{p}</option>)}</select>
          <div className="grid grid-cols-8 gap-1">{PALETTES[pal].map(c => <button key={c} onClick={() => useColor(c)} style={{ background: c }} className={cn('aspect-square rounded', color === c && 'ring-2 ring-white')} />)}</div>
          {recent.length > 0 && <><div className="mb-1 mt-2 text-xs text-muted-foreground">Recent</div><div className="grid grid-cols-10 gap-1">{recent.map(c => <button key={c} onClick={() => setColor(c)} style={{ background: c }} className="aspect-square rounded" />)}</div></>}</div>
        <label className="block text-xs text-muted-foreground">Brush size: {brush}<input type="range" min={1} max={6} value={brush} onChange={e => setBrush(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
        <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={filled} onChange={e => setFilled(e.target.checked)} /> Filled shapes</label>
        <div className="flex flex-wrap gap-1.5">{[16, 32, 48, 64].map(n => <button key={n} onClick={() => resize(n)} className={cn('rounded-md border px-2 py-1 text-xs', size === n ? 'border-primary text-primary' : 'border-border')}>{n}×{n}</button>)}</div>
        <div className="grid grid-cols-2 gap-1.5 text-xs">
          <button onClick={() => xform((x, y) => y * size + (size - 1 - x))} className="rounded-md border border-border py-1.5">Flip H</button>
          <button onClick={() => xform((x, y) => (size - 1 - y) * size + x)} className="rounded-md border border-border py-1.5">Flip V</button>
          <button onClick={() => xform((x, y) => (size - 1 - x) * size + y)} className="rounded-md border border-border py-1.5">Rotate 90°</button>
          <button onClick={() => { const n = [...frames]; n[cur] = Array(size * size).fill(''); commit(n); }} className="rounded-md border border-border py-1.5">Clear</button>
          <button onClick={() => shift(-1, 0)} className="rounded-md border border-border py-1.5">← Shift</button>
          <button onClick={() => shift(1, 0)} className="rounded-md border border-border py-1.5">Shift →</button>
        </div>
        <div className="grid gap-1.5">
          <button onClick={() => exportPng(false)} className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-primary py-2 font-medium text-primary-foreground"><Download size={14} /> Export PNG</button>
          <button onClick={() => exportPng(true)} className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-border py-2"><Download size={14} /> Export sprite sheet</button>
        </div>
        <p className="text-xs text-muted-foreground">Right-click erases. Shortcuts: B E G I L R C D, Ctrl+Z.</p>
      </div>
    </div>
  );
}
