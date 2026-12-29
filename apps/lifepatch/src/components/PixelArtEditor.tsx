import { useState, useMemo, useRef, useEffect } from 'react';
import { RotateCcw, Undo2, Redo2, Download, ZoomIn, ZoomOut, Plus, Trash2, Copy, Play, Pause, Layers } from 'lucide-react';

const PALETTE = ['#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff', '#ff8800', '#8800ff', '#00ff88', '#ff0088', '#888888', '#444444', '#cccccc', 'transparent'];
const GRID_SIZES = [16, 24, 32];
const SHAPE_TOOLS = ['line', 'rect', 'rectFilled', 'ellipse', 'ellipseFilled'];
const BRUSH_SIZES = [1, 2, 3];

const TOOLS = [
  { id: 'draw', label: 'Pencil' },
  { id: 'erase', label: 'Eraser' },
  { id: 'fill', label: 'Fill' },
  { id: 'eyedrop', label: 'Eyedrop' },
  { id: 'select', label: 'Select' },
  { id: 'line', label: 'Line' },
  { id: 'rect', label: 'Rect' },
  { id: 'rectFilled', label: 'Rect+' },
  { id: 'ellipse', label: 'Oval' },
  { id: 'ellipseFilled', label: 'Oval+' },
];

function makeGrid(size: number): string[][] {
  return Array.from({ length: size }, () => Array(size).fill('transparent'));
}

function resizeGrid(old, newSize) {
  const next = makeGrid(newSize);
  const n = Math.min(old.length, newSize);
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) next[r][c] = old[r][c];
  return next;
}

function cloneFrames(frames) { return frames.map(f => f.map(r => [...r])); }

function lineCells(r0: number, c0: number, r1: number, c1: number): [number,number][] {
  const cells: [number,number][] = [];
  const dr = Math.abs(r1 - r0), dc = Math.abs(c1 - c0);
  const sr = r0 < r1 ? 1 : -1, sc = c0 < c1 ? 1 : -1;
  let err = dr - dc, r = r0, c = c0;
  while (true) {
    cells.push([r, c]);
    if (r === r1 && c === c1) break;
    const e2 = 2 * err;
    if (e2 > -dc) { err -= dc; r += sr; }
    if (e2 < dr) { err += dr; c += sc; }
  }
  return cells;
}

function rectCells(r0: number, c0: number, r1: number, c1: number, filled: boolean): [number,number][] {
  const minR = Math.min(r0, r1), maxR = Math.max(r0, r1), minC = Math.min(c0, c1), maxC = Math.max(c0, c1);
  const cells: [number,number][] = [];
  for (let r = minR; r <= maxR; r++) for (let c = minC; c <= maxC; c++) {
    if (filled || r === minR || r === maxR || c === minC || c === maxC) cells.push([r, c]);
  }
  return cells;
}

function ellipseCells(r0: number, c0: number, r1: number, c1: number, filled: boolean): [number,number][] {
  const minR = Math.min(r0, r1), maxR = Math.max(r0, r1), minC = Math.min(c0, c1), maxC = Math.max(c0, c1);
  const cy = (minR + maxR) / 2, cx = (minC + maxC) / 2;
  const ry = Math.max((maxR - minR) / 2, 0.5), rx = Math.max((maxC - minC) / 2, 0.5);
  const cells: [number,number][] = [];
  for (let r = minR; r <= maxR; r++) for (let c = minC; c <= maxC; c++) {
    const dy = (r - cy) / ry, dx = (c - cx) / rx;
    const d = dx * dx + dy * dy;
    if (filled ? d <= 1 : (d <= 1.05 && d >= 0.62)) cells.push([r, c]);
  }
  return cells;
}

function shapeCells(tool: string, start: {r:number;c:number}, end: {r:number;c:number}): [number,number][] {
  if (tool === 'line') return lineCells(start.r, start.c, end.r, end.c);
  if (tool === 'rect') return rectCells(start.r, start.c, end.r, end.c, false);
  if (tool === 'rectFilled') return rectCells(start.r, start.c, end.r, end.c, true);
  if (tool === 'ellipse') return ellipseCells(start.r, start.c, end.r, end.c, false);
  if (tool === 'ellipseFilled') return ellipseCells(start.r, start.c, end.r, end.c, true);
  return [];
}

function normalizeRect(a, b) {
  return { r0: Math.min(a.r, b.r), c0: Math.min(a.c, b.c), r1: Math.max(a.r, b.r), c1: Math.max(a.c, b.c) };
}

export default function PixelArtEditor() {
  const [gridSize, setGridSize] = useState(16);
  const [frames, setFrames] = useState<string[][][]>([makeGrid(16)]);
  const [frameIndex, setFrameIndex] = useState(0);
  const [color, setColor] = useState('#000000');
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [tool, setTool] = useState('draw');
  const [brushSize, setBrushSize] = useState(1);
  const [history, setHistory] = useState<string[][][][]>([]);
  const [redoStack, setRedoStack] = useState<string[][][][]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [mirrorX, setMirrorX] = useState(false);
  const [mirrorY, setMirrorY] = useState(false);
  const [onionSkin, setOnionSkin] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [shapeStart, setShapeStart] = useState<{r:number;c:number}|null>(null);
  const [hoverCell, setHoverCell] = useState<{r:number;c:number}|null>(null);
  const [selection, setSelection] = useState<{r0:number;c0:number;r1:number;c1:number}|null>(null);
  const [clipboard, setClipboard] = useState<{w:number;h:number;data:string[][]}|null>(null);
  const [playing, setPlaying] = useState(false);
  const [fps, setFps] = useState(6);
  const paintingRef = useRef(false);

  const pixels = frames[frameIndex];

  const pushHistory = () => { setHistory(h => [...h.slice(-20), cloneFrames(frames)]); setRedoStack([]); };
  const addRecentColor = (c) => { if (c === 'transparent') return; setRecentColors(prev => [c, ...prev.filter(x => x !== c)].slice(0, 10)); };

  const setCell = (next, rr, cc, val) => {
    if (rr < 0 || rr >= gridSize || cc < 0 || cc >= gridSize) return;
    next[rr][cc] = val;
    if (mirrorX) { const mc = gridSize - 1 - cc; if (mc >= 0 && mc < gridSize) next[rr][mc] = val; }
    if (mirrorY) { const mr = gridSize - 1 - rr; if (mr >= 0 && mr < gridSize) next[mr][cc] = val; }
    if (mirrorX && mirrorY) { const mc = gridSize - 1 - cc, mr = gridSize - 1 - rr; if (mr >= 0 && mr < gridSize && mc >= 0 && mc < gridSize) next[mr][mc] = val; }
  };

  const updateCurrentFrame = (updater) => setFrames(prev => prev.map((f, i) => (i === frameIndex ? updater(f) : f)));

  const floodFill = (prev, r, c, fillColor) => {
    const next = prev.map(row => [...row]);
    const target = prev[r][c];
    if (target === fillColor) return next;
    const stack: [number,number][] = [[r, c]];
    while (stack.length) {
      const [rr, cc] = stack.pop()!;
      if (rr < 0 || rr >= gridSize || cc < 0 || cc >= gridSize) continue;
      if (next[rr][cc] !== target) continue;
      next[rr][cc] = fillColor;
      stack.push([rr - 1, cc], [rr + 1, cc], [rr, cc - 1], [rr, cc + 1]);
    }
    return next;
  };

  const paint = (r, c) => {
    updateCurrentFrame(prev => {
      if (tool === 'fill') return floodFill(prev, r, c, color);
      const next = prev.map(row => [...row]);
      const val = tool === 'erase' ? 'transparent' : color;
      const half = Math.floor(brushSize / 2);
      for (let dr = 0; dr < brushSize; dr++) for (let dc = 0; dc < brushSize; dc++) {
        setCell(next, r - half + dr, c - half + dc, val);
      }
      return next;
    });
  };

  const commitShape = (start, end) => {
    const cells = shapeCells(tool, start, end);
    updateCurrentFrame(prev => {
      const next = prev.map(row => [...row]);
      cells.forEach(([r, c]) => setCell(next, r, c, color));
      return next;
    });
  };

  const handleDown = (r, c) => {
    if (tool === 'eyedrop') {
      const picked = pixels[r][c];
      if (picked !== 'transparent') { setColor(picked); addRecentColor(picked); }
      setTool('draw');
      return;
    }
    if (tool === 'paste' && clipboard) {
      pushHistory();
      updateCurrentFrame(prev => {
        const next = prev.map(row => [...row]);
        clipboard.data.forEach((row, dr) => row.forEach((val, dc) => {
          if (val === 'transparent') return;
          const rr = r + dr, cc = c + dc;
          if (rr >= 0 && rr < gridSize && cc >= 0 && cc < gridSize) next[rr][cc] = val;
        }));
        return next;
      });
      return;
    }
    paintingRef.current = true;
    pushHistory();
    if (tool === 'select' || SHAPE_TOOLS.includes(tool)) setShapeStart({ r, c });
    else { paint(r, c); addRecentColor(color); }
  };

  const handleEnter = (r, c) => {
    setHoverCell({ r, c });
    if (paintingRef.current && (tool === 'draw' || tool === 'erase')) paint(r, c);
  };

  const handleUp = () => {
    if (paintingRef.current && shapeStart && hoverCell) {
      if (tool === 'select') setSelection(normalizeRect(shapeStart, hoverCell));
      else if (SHAPE_TOOLS.includes(tool)) { commitShape(shapeStart, hoverCell); addRecentColor(color); }
    }
    paintingRef.current = false;
    setShapeStart(null);
  };

  const undo = () => { if (!history.length) return; setRedoStack(rs => [...rs, cloneFrames(frames)]); setFrames(history[history.length - 1]); setHistory(h => h.slice(0, -1)); };
  const redo = () => { if (!redoStack.length) return; setHistory(h => [...h, cloneFrames(frames)]); setFrames(redoStack[redoStack.length - 1]); setRedoStack(rs => rs.slice(0, -1)); };
  const clearFrame = () => { pushHistory(); updateCurrentFrame(() => makeGrid(gridSize)); };

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  useEffect(() => {
    if (!playing || frames.length < 2) return;
    const id = setInterval(() => setFrameIndex(i => (i + 1) % frames.length), 1000 / fps);
    return () => clearInterval(id);
  }, [playing, fps, frames.length]);

  const changeGridSize = (size) => {
    pushHistory();
    setFrames(prev => prev.map(f => resizeGrid(f, size)));
    setGridSize(size);
    setSelection(null);
  };

  const addFrame = () => {
    pushHistory();
    setFrames(prev => {
      const next = [...prev];
      next.splice(frameIndex + 1, 0, prev[frameIndex].map(r => [...r]));
      return next;
    });
    setFrameIndex(i => i + 1);
  };

  const deleteFrame = () => {
    if (frames.length <= 1) return;
    pushHistory();
    setFrames(prev => prev.filter((_, i) => i !== frameIndex));
    setFrameIndex(i => Math.max(0, i - 1));
  };

  const copySelection = () => {
    if (!selection) return null;
    const { r0, c0, r1, c1 } = selection;
    const data: string[][] = [];
    for (let r = r0; r <= r1; r++) { const row: string[] = []; for (let c = c0; c <= c1; c++) row.push(pixels[r][c]); data.push(row); }
    const clip = { w: c1 - c0 + 1, h: r1 - r0 + 1, data };
    setClipboard(clip);
    return clip;
  };

  const cutSelection = () => {
    if (!selection) return;
    copySelection();
    pushHistory();
    const { r0, c0, r1, c1 } = selection;
    updateCurrentFrame(prev => {
      const next = prev.map(row => [...row]);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) next[r][c] = 'transparent';
      return next;
    });
  };

  const deleteSelection = () => {
    if (!selection) return;
    pushHistory();
    const { r0, c0, r1, c1 } = selection;
    updateCurrentFrame(prev => {
      const next = prev.map(row => [...row]);
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) next[r][c] = 'transparent';
      return next;
    });
  };

  const downloadPNG = () => {
    const canvas = document.createElement('canvas');
    const scale = 16;
    canvas.width = gridSize * scale; canvas.height = gridSize * scale;
    const ctx = canvas.getContext('2d')!;
    pixels.forEach((row, r) => row.forEach((c, ci) => {
      if (c !== 'transparent') { ctx.fillStyle = c; ctx.fillRect(ci * scale, r * scale, scale, scale); }
    }));
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png'); a.download = 'pixel-art.png'; a.click();
  };

  const downloadSpritesheet = () => {
    const canvas = document.createElement('canvas');
    const scale = 16;
    canvas.width = gridSize * scale * frames.length; canvas.height = gridSize * scale;
    const ctx = canvas.getContext('2d')!;
    frames.forEach((frame, fi) => {
      frame.forEach((row, r) => row.forEach((c, ci) => {
        if (c !== 'transparent') { ctx.fillStyle = c; ctx.fillRect((fi * gridSize + ci) * scale, r * scale, scale, scale); }
      }));
    });
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png'); a.download = 'spritesheet.png'; a.click();
  };

  const cellPx = Math.min(560 / gridSize, 30) * zoom;

  const previewSet = useMemo(() => {
    if (!shapeStart || !hoverCell || !SHAPE_TOOLS.includes(tool)) return null;
    const set = new Set();
    shapeCells(tool, shapeStart, hoverCell).forEach(([r, c]) => {
      if (r >= 0 && r < gridSize && c >= 0 && c < gridSize) {
        set.add(`${r}-${c}`);
        if (mirrorX) { const mc = gridSize - 1 - c; if (mc >= 0 && mc < gridSize) set.add(`${r}-${mc}`); }
        if (mirrorY) { const mr = gridSize - 1 - r; if (mr >= 0 && mr < gridSize) set.add(`${mr}-${c}`); }
      }
    });
    return set;
  }, [shapeStart, hoverCell, tool, gridSize, mirrorX, mirrorY]);

  const liveSelection = tool === 'select' && shapeStart && hoverCell ? normalizeRect(shapeStart, hoverCell) : selection;
  const prevFrame = onionSkin && frames.length > 1 ? frames[(frameIndex - 1 + frames.length) % frames.length] : null;

  return (
    <div className="space-y-4">
      {/* Tools */}
      <div className="flex flex-wrap gap-1.5">
        {TOOLS.map(t => (
          <button key={t.id} onClick={() => setTool(t.id)}
            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition ${tool === t.id ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Selection actions */}
      {(selection || tool === 'paste') && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-lg bg-muted/40 p-2">
          <span className="text-[11px] text-muted-foreground">Selection:</span>
          <button onClick={copySelection} disabled={!selection} className="px-2 py-1 rounded-md text-[11px] border border-border hover:bg-muted/50 disabled:opacity-30 flex items-center gap-1"><Copy className="w-3 h-3" /> Copy</button>
          <button onClick={cutSelection} disabled={!selection} className="px-2 py-1 rounded-md text-[11px] border border-border hover:bg-muted/50 disabled:opacity-30">Cut</button>
          <button onClick={() => { setTool('paste'); }} disabled={!clipboard} className="px-2 py-1 rounded-md text-[11px] border border-border hover:bg-muted/50 disabled:opacity-30">{tool === 'paste' ? 'Click canvas to place…' : 'Paste'}</button>
          <button onClick={deleteSelection} disabled={!selection} className="px-2 py-1 rounded-md text-[11px] border border-border hover:bg-muted/50 disabled:opacity-30">Delete</button>
          <button onClick={() => { setSelection(null); setTool('draw'); }} className="px-2 py-1 rounded-md text-[11px] border border-border hover:bg-muted/50">Clear</button>
        </div>
      )}

      {/* Grid size / zoom / brush */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex gap-1">
          {GRID_SIZES.map(s => (
            <button key={s} onClick={() => changeGridSize(s)}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition ${gridSize === s ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
              {s}×{s}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setZoom(z => Math.max(0.5, +(z - 0.25).toFixed(2)))} className="p-1.5 rounded-lg border border-border hover:bg-muted/50"><ZoomOut className="w-3.5 h-3.5" /></button>
          <span className="text-[11px] text-muted-foreground w-9 text-center">{Math.round(zoom * 100)}%</span>
          <button onClick={() => setZoom(z => Math.min(2, +(z + 0.25).toFixed(2)))} className="p-1.5 rounded-lg border border-border hover:bg-muted/50"><ZoomIn className="w-3.5 h-3.5" /></button>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] text-muted-foreground">Brush</span>
          {BRUSH_SIZES.map(b => (
            <button key={b} onClick={() => setBrushSize(b)}
              className={`w-6 h-6 rounded-md text-[11px] border transition ${brushSize === b ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
              {b}
            </button>
          ))}
        </div>
        <button onClick={undo} disabled={!history.length} className="p-1.5 rounded-lg border border-border hover:bg-muted/50 disabled:opacity-30"><Undo2 className="w-3.5 h-3.5" /></button>
        <button onClick={redo} disabled={!redoStack.length} className="p-1.5 rounded-lg border border-border hover:bg-muted/50 disabled:opacity-30"><Redo2 className="w-3.5 h-3.5" /></button>
        <button onClick={clearFrame} className="p-1.5 rounded-lg border border-border hover:bg-muted/50"><RotateCcw className="w-3.5 h-3.5" /></button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <input type="checkbox" checked={mirrorX} onChange={e => setMirrorX(e.target.checked)} className="accent-primary" /> Mirror X
        </label>
        <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <input type="checkbox" checked={mirrorY} onChange={e => setMirrorY(e.target.checked)} className="accent-primary" /> Mirror Y
        </label>
        <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <input type="checkbox" checked={showGrid} onChange={e => setShowGrid(e.target.checked)} className="accent-primary" /> Grid
        </label>
        <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <input type="checkbox" checked={onionSkin} onChange={e => setOnionSkin(e.target.checked)} className="accent-primary" /> Onion skin
        </label>
      </div>

      {/* Palette + recent colors */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-1">
          {PALETTE.map(c => (
            <button key={c} onClick={() => { setColor(c === 'transparent' ? '#ffffff' : c); addRecentColor(c); if (c === 'transparent') setTool('erase'); else if (tool === 'erase') setTool('draw'); }}
              className={`w-7 h-7 rounded-md border-2 transition ${color === c && tool !== 'erase' ? 'border-primary scale-110' : 'border-border'}`}
              style={{ background: c === 'transparent' ? 'repeating-conic-gradient(#ccc 0% 25%, #fff 0% 50%) 50%/12px 12px' : c }} />
          ))}
          <input type="color" value={color} onChange={e => { setColor(e.target.value); addRecentColor(e.target.value); setTool('draw'); }} className="w-7 h-7 rounded-md border border-border cursor-pointer" />
        </div>
        {recentColors.length > 0 && (
          <div className="flex flex-wrap gap-1 items-center">
            <span className="text-[10px] text-muted-foreground">Recent:</span>
            {recentColors.map((c, i) => (
              <button key={c + i} onClick={() => { setColor(c); setTool('draw'); }}
                className={`w-5 h-5 rounded border transition ${color === c ? 'border-primary' : 'border-border'}`}
                style={{ background: c }} />
            ))}
          </div>
        )}
      </div>

      {/* Canvas */}
      <div className="flex justify-center overflow-auto">
        <div className="relative inline-block rounded-lg overflow-hidden border border-border"
          style={{ background: 'repeating-conic-gradient(#e5e5e5 0% 25%, #fff 0% 50%) 50%/16px 16px' }}
          onMouseLeave={() => { paintingRef.current = false; setShapeStart(null); }}>
          {pixels.map((row, r) => (
            <div key={r} className="flex">
              {row.map((c, ci) => {
                const previewing = previewSet && previewSet.has(`${r}-${ci}`);
                const ghost = prevFrame && c === 'transparent' && prevFrame[r][ci] !== 'transparent' ? prevFrame[r][ci] : null;
                return (
                  <div key={ci}
                    onMouseDown={() => handleDown(r, ci)}
                    onMouseEnter={() => handleEnter(r, ci)}
                    onMouseUp={handleUp}
                    className="cursor-crosshair transition-colors"
                    style={{
                      width: cellPx, height: cellPx,
                      background: previewing ? color : (ghost || (c === 'transparent' ? 'transparent' : c)),
                      opacity: previewing ? 0.6 : (ghost ? 0.35 : 1),
                      boxShadow: showGrid ? 'inset 0 0 0 0.5px rgba(128,128,128,0.2)' : 'none',
                    }} />
                );
              })}
            </div>
          ))}
          {liveSelection && (
            <div className="pointer-events-none absolute border-2 border-dashed border-primary"
              style={{
                left: liveSelection.c0 * cellPx, top: liveSelection.r0 * cellPx,
                width: (liveSelection.c1 - liveSelection.c0 + 1) * cellPx,
                height: (liveSelection.r1 - liveSelection.r0 + 1) * cellPx,
              }} />
          )}
        </div>
      </div>

      {/* Frames / animation */}
      <div className="space-y-2 rounded-lg bg-muted/40 p-2">
        <div className="flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-[11px] text-muted-foreground mr-1">Frames</span>
          <div className="flex gap-1 overflow-x-auto">
            {frames.map((f, i) => (
              <button key={i} onClick={() => setFrameIndex(i)}
                className={`shrink-0 rounded border-2 overflow-hidden ${i === frameIndex ? 'border-primary' : 'border-border'}`}
                style={{ width: 32, height: 32, background: 'repeating-conic-gradient(#e5e5e5 0% 25%, #fff 0% 50%) 50%/8px 8px' }}>
                <div style={{ transform: `scale(${32 / (gridSize * 4)})`, transformOrigin: 'top left', width: gridSize * 4, height: gridSize * 4 }}>
                  {f.map((row, r) => (
                    <div key={r} className="flex">
                      {row.map((c, ci) => (
                        <div key={ci} style={{ width: 4, height: 4, background: c === 'transparent' ? 'transparent' : c }} />
                      ))}
                    </div>
                  ))}
                </div>
              </button>
            ))}
          </div>
          <button onClick={addFrame} className="p-1.5 rounded-lg border border-border hover:bg-muted/50 ml-1"><Plus className="w-3.5 h-3.5" /></button>
          <button onClick={deleteFrame} disabled={frames.length <= 1} className="p-1.5 rounded-lg border border-border hover:bg-muted/50 disabled:opacity-30"><Trash2 className="w-3.5 h-3.5" /></button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setPlaying(p => !p)} disabled={frames.length < 2} className="p-1.5 rounded-lg border border-border hover:bg-muted/50 disabled:opacity-30">
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          <input type="range" min={1} max={24} value={fps} onChange={e => setFps(+e.target.value)} className="flex-1 accent-primary" />
          <span className="text-[11px] text-muted-foreground w-14">{fps} fps</span>
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={downloadPNG} className="tool-btn flex-1 flex items-center justify-center gap-2"><Download className="w-3.5 h-3.5" /> Frame PNG</button>
        <button onClick={downloadSpritesheet} disabled={frames.length < 2} className="tool-btn flex-1 flex items-center justify-center gap-2 disabled:opacity-30"><Download className="w-3.5 h-3.5" /> Spritesheet</button>
      </div>
    </div>
  );
}