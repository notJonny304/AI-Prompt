import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Play, Pause, Plus, Trash2, Copy, Download, ChevronLeft, ChevronRight,
  RotateCcw, Undo2, Redo2, Eye, EyeOff, Layers as LayersIcon, Upload,
} from 'lucide-react';

// ---------- types ----------

type Tool = 'pencil' | 'brush' | 'eraser' | 'line' | 'rect' | 'circle' | 'fill' | 'text' | 'select' | 'eyedropper';

interface LayerMeta {
  id: number;
  name: string;
  visible: boolean;
  opacity: number; // 0-100
}

interface FloatingSelection {
  imageData: ImageData;
  x: number; y: number; w: number; h: number;
  ox: number; oy: number; // drag offset
}

interface HistoryEntry {
  frameId: number;
  layerId: number;
  data: ImageData;
}

const W = 480;
const H = 320;
const MAX_HISTORY = 60;

const COLORS = [
  '#0a0a0a', '#ffffff', '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#14b8a6', '#a3e635',
];

const TOOL_ICONS: Record<Tool, string> = {
  pencil: '<path d="M3 21l1-5 11-11 4 4-11 11-5 1z"/><path d="M14 5l4 4"/>',
  brush: '<path d="M9 15c-2 2-3 4-6 4 1-4 1-6 4-9l9-9 3 3-9 9z"/><circle cx="6" cy="18" r="1.4"/>',
  eraser: '<path d="M20 20H8l-5-5a2 2 0 010-3l9-9a2 2 0 013 0l6 6a2 2 0 010 3l-8 8"/>',
  line: '<path d="M4 20L20 4"/>',
  rect: '<rect x="4" y="6" width="16" height="12" rx="1.5"/>',
  circle: '<circle cx="12" cy="12" r="8"/>',
  fill: '<path d="M4 12l7-7 8 8-7 7z"/><path d="M15 6l3-3"/><circle cx="18" cy="18" r="2.4"/>',
  text: '<path d="M5 5h14"/><path d="M12 5v14"/><path d="M9 19h6"/>',
  select: '<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3,3"/>',
  eyedropper: '<path d="M17 3l4 4-3 3-4-4z"/><path d="M14 6L4 16l-1 5 5-1L18 10"/>',
};

const TOOL_ORDER: Tool[] = ['pencil', 'brush', 'eraser', 'line', 'rect', 'circle', 'fill', 'text', 'select', 'eyedropper'];

// ---------- helpers ----------

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function cloneCanvas(src: HTMLCanvasElement): HTMLCanvasElement {
  const c = makeCanvas(src.width, src.height);
  (c.getContext('2d') as CanvasRenderingContext2D).drawImage(src, 0, 0);
  return c;
}

let idCounter = 1;
function nextId(): number { return idCounter++; }

function ToolIcon({ tool }: { tool: Tool }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" strokeWidth={1.7} fill="none"
      strokeLinecap="round" strokeLinejoin="round"
      dangerouslySetInnerHTML={{ __html: TOOL_ICONS[tool] }} />
  );
}

export default function Animator() {
  // ---- structural state ----
  const [layers, setLayers] = useState<LayerMeta[]>([{ id: nextId(), name: 'Layer 1', visible: true, opacity: 100 }]);
  const [frameIds, setFrameIds] = useState<number[]>([nextId()]);
  const [currentFrame, setCurrentFrame] = useState(0);
  const [currentLayer, setCurrentLayer] = useState(0);
  const [thumbVersion, setThumbVersion] = useState(0);
  const [thumbs, setThumbs] = useState<Record<number, string>>({});

  // ---- tool state ----
  const [tool, setTool] = useState<Tool>('pencil');
  const [color, setColor] = useState('#0a0a0a');
  const [secondaryColor, setSecondaryColor] = useState('#ffffff');
  const [brushSize, setBrushSize] = useState(6);
  const [brushOpacity, setBrushOpacity] = useState(100);
  const [hardness, setHardness] = useState(0);
  const [symmetry, setSymmetry] = useState(false);
  const [grid, setGrid] = useState(false);
  const [onionSkin, setOnionSkin] = useState(true);
  const [filledShapes, setFilledShapes] = useState(false);
  const [zoom, setZoom] = useState(100);

  // ---- playback ----
  const [isPlaying, setIsPlaying] = useState(false);
  const [fps, setFps] = useState(8);

  // ---- refs (mutable, no re-render needed) ----
  const mainCanvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const store = useRef<Record<number, Record<number, HTMLCanvasElement>>>({});
  const undoStack = useRef<HistoryEntry[]>([]);
  const redoStack = useRef<HistoryEntry[]>([]);
  const drawing = useRef(false);
  const last = useRef({ x: 0, y: 0 });
  const shapeStart = useRef({ x: 0, y: 0 });
  const marquee = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const floating = useRef<FloatingSelection | null>(null);
  const draggingFloating = useRef(false);
  const dragAnchor = useRef({ x: 0, y: 0 });
  const playTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const layersRef = useRef(layers); layersRef.current = layers;
  const frameIdsRef = useRef(frameIds); frameIdsRef.current = frameIds;
  const currentFrameRef = useRef(currentFrame); currentFrameRef.current = currentFrame;
  const currentLayerRef = useRef(currentLayer); currentLayerRef.current = currentLayer;
  const toolRef = useRef(tool); toolRef.current = tool;
  const colorRef = useRef(color); colorRef.current = color;
  const secondaryColorRef = useRef(secondaryColor); secondaryColorRef.current = secondaryColor;
  const brushSizeRef = useRef(brushSize); brushSizeRef.current = brushSize;
  const brushOpacityRef = useRef(brushOpacity); brushOpacityRef.current = brushOpacity;
  const hardnessRef = useRef(hardness); hardnessRef.current = hardness;
  const symmetryRef = useRef(symmetry); symmetryRef.current = symmetry;
  const filledShapesRef = useRef(filledShapes); filledShapesRef.current = filledShapes;
  const onionSkinRef = useRef(onionSkin); onionSkinRef.current = onionSkin;

  const ensureCanvas = useCallback((frameId: number, layerId: number): HTMLCanvasElement => {
    if (!store.current[frameId]) store.current[frameId] = {};
    if (!store.current[frameId][layerId]) store.current[frameId][layerId] = makeCanvas(W, H);
    return store.current[frameId][layerId];
  }, []);

  const composeFrame = useCallback((frameId: number, target: HTMLCanvasElement) => {
    const ctx = target.getContext('2d') as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, W, H);
    layersRef.current.forEach(l => {
      if (!l.visible) return;
      ctx.globalAlpha = l.opacity / 100;
      ctx.drawImage(ensureCanvas(frameId, l.id), 0, 0);
    });
    ctx.globalAlpha = 1;
  }, [ensureCanvas]);

  const composite = useCallback(() => {
    const canvas = mainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, W, H);

    const fIdx = currentFrameRef.current;
    const ids = frameIdsRef.current;

    if (onionSkinRef.current) {
      if (fIdx > 0) {
        const tmp = makeCanvas(W, H);
        composeFrame(ids[fIdx - 1], tmp);
        ctx.save(); ctx.globalAlpha = 0.22; ctx.filter = 'sepia(1) hue-rotate(190deg) saturate(3)';
        ctx.drawImage(tmp, 0, 0); ctx.restore();
      }
      if (fIdx < ids.length - 1) {
        const tmp = makeCanvas(W, H);
        composeFrame(ids[fIdx + 1], tmp);
        ctx.save(); ctx.globalAlpha = 0.18; ctx.filter = 'sepia(1) hue-rotate(-60deg) saturate(4)';
        ctx.drawImage(tmp, 0, 0); ctx.restore();
      }
    }

    layersRef.current.forEach(l => {
      if (!l.visible) return;
      ctx.globalAlpha = l.opacity / 100;
      ctx.drawImage(ensureCanvas(ids[fIdx], l.id), 0, 0);
    });
    ctx.globalAlpha = 1;

    if (floating.current) {
      const f = floating.current;
      ctx.putImageData(f.imageData, f.x + f.ox, f.y + f.oy);
    }
  }, [composeFrame, ensureCanvas]);

  const refreshThumb = useCallback((frameId: number) => {
    const tmp = makeCanvas(96, Math.round(96 * H / W));
    const tctx = tmp.getContext('2d') as CanvasRenderingContext2D;
    const full = makeCanvas(W, H);
    composeFrame(frameId, full);
    tctx.drawImage(full, 0, 0, tmp.width, tmp.height);
    setThumbs(prev => ({ ...prev, [frameId]: tmp.toDataURL() }));
  }, [composeFrame]);

  const drawGrid = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d') as CanvasRenderingContext2D;
    ctx.clearRect(0, 0, W, H);
    if (!grid) return;
    ctx.strokeStyle = 'rgba(120,120,120,0.35)';
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 20) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 20) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
  }, [grid]);

  // initial mount
  useEffect(() => {
    ensureCanvas(frameIds[0], layers[0].id);
    composite();
    refreshThumb(frameIds[0]);
    drawGrid();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { composite(); }, [currentFrame, currentLayer, layers, onionSkin, composite]);
  useEffect(() => { drawGrid(); composite(); }, [grid, drawGrid, composite]);

  // ---------- history ----------
  const pushHistory = useCallback(() => {
    const frameId = frameIdsRef.current[currentFrameRef.current];
    const layerId = layersRef.current[currentLayerRef.current].id;
    const canvas = ensureCanvas(frameId, layerId);
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    const data = ctx.getImageData(0, 0, W, H);
    undoStack.current.push({ frameId, layerId, data });
    if (undoStack.current.length > MAX_HISTORY) undoStack.current.shift();
    redoStack.current = [];
  }, [ensureCanvas]);

  const applyHistoryEntry = useCallback((entry: HistoryEntry, toStack: HistoryEntry[]) => {
    const canvas = ensureCanvas(entry.frameId, entry.layerId);
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
    const current = ctx.getImageData(0, 0, W, H);
    toStack.push({ frameId: entry.frameId, layerId: entry.layerId, data: current });
    ctx.putImageData(entry.data, 0, 0);
    const fIdx = frameIdsRef.current.indexOf(entry.frameId);
    const lIdx = layersRef.current.findIndex(l => l.id === entry.layerId);
    if (fIdx >= 0) setCurrentFrame(fIdx);
    if (lIdx >= 0) setCurrentLayer(lIdx);
    refreshThumb(entry.frameId);
    composite();
  }, [ensureCanvas, refreshThumb, composite]);

  const undo = useCallback(() => {
    const entry = undoStack.current.pop();
    if (!entry) return;
    applyHistoryEntry(entry, redoStack.current);
  }, [applyHistoryEntry]);

  const redo = useCallback(() => {
    const entry = redoStack.current.pop();
    if (!entry) return;
    applyHistoryEntry(entry, undoStack.current);
  }, [applyHistoryEntry]);

  // ---------- layers ----------
  const addLayer = () => {
    const layer: LayerMeta = { id: nextId(), name: `Layer ${layers.length + 1}`, visible: true, opacity: 100 };
    setLayers(prev => [...prev, layer]);
    setCurrentLayer(layers.length);
  };

  const removeLayer = (idx: number) => {
    if (layers.length <= 1) return;
    const removed = layers[idx];
    frameIdsRef.current.forEach(fid => { if (store.current[fid]) delete store.current[fid][removed.id]; });
    setLayers(prev => prev.filter((_, i) => i !== idx));
    setCurrentLayer(prev => Math.min(prev, layers.length - 2));
  };

  const toggleLayerVisible = (idx: number) => {
    setLayers(prev => prev.map((l, i) => i === idx ? { ...l, visible: !l.visible } : l));
  };

  const setLayerOpacity = (idx: number, val: number) => {
    setLayers(prev => prev.map((l, i) => i === idx ? { ...l, opacity: val } : l));
  };

  const renameLayer = (idx: number, name: string) => {
    setLayers(prev => prev.map((l, i) => i === idx ? { ...l, name } : l));
  };

  // ---------- frames ----------
  const addFrame = (duplicate: boolean) => {
    const newId = nextId();
    const srcId = frameIdsRef.current[currentFrameRef.current];
    layersRef.current.forEach(l => {
      const target = ensureCanvas(newId, l.id);
      if (duplicate) {
        const srcCanvas = ensureCanvas(srcId, l.id);
        (target.getContext('2d') as CanvasRenderingContext2D).drawImage(srcCanvas, 0, 0);
      }
    });
    setFrameIds(prev => {
      const next = [...prev];
      next.splice(currentFrameRef.current + 1, 0, newId);
      return next;
    });
    setCurrentFrame(currentFrameRef.current + 1);
    setTimeout(() => refreshThumb(newId), 0);
  };

  const deleteFrame = () => {
    if (frameIds.length <= 1) return;
    const removed = frameIds[currentFrame];
    delete store.current[removed];
    setThumbs(prev => { const c = { ...prev }; delete c[removed]; return c; });
    setFrameIds(prev => prev.filter((_, i) => i !== currentFrame));
    setCurrentFrame(prev => Math.max(0, Math.min(prev, frameIds.length - 2)));
  };

  const goToFrame = (idx: number) => {
    commitFloatingIfAny();
    setCurrentFrame(idx);
  };

  // ---------- playback ----------
  const stopPlay = useCallback(() => {
    setIsPlaying(false);
    if (playTimer.current) { clearInterval(playTimer.current); playTimer.current = null; }
  }, []);

  const startPlay = useCallback(() => {
    setIsPlaying(true);
    playTimer.current = setInterval(() => {
      setCurrentFrame(prev => (prev + 1) % frameIdsRef.current.length);
    }, 1000 / fps);
  }, [fps]);

  const togglePlay = () => { isPlaying ? stopPlay() : startPlay(); };

  useEffect(() => {
    if (isPlaying) { stopPlay(); startPlay(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fps]);

  useEffect(() => () => { if (playTimer.current) clearInterval(playTimer.current); }, []);

  // ---------- drawing ----------
  const activeCtx = useCallback((): CanvasRenderingContext2D => {
    const frameId = frameIdsRef.current[currentFrameRef.current];
    const layerId = layersRef.current[currentLayerRef.current].id;
    return ensureCanvas(frameId, layerId).getContext('2d') as CanvasRenderingContext2D;
  }, [ensureCanvas]);

  const getPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = overlayCanvasRef.current!.getBoundingClientRect();
    return { x: (e.clientX - rect.left) / rect.width * W, y: (e.clientY - rect.top) / rect.height * H };
  };

  const mirrorX = (x: number) => W - x;

  const applyStrokeStyle = (ctx: CanvasRenderingContext2D) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = brushOpacityRef.current / 100;
    ctx.strokeStyle = colorRef.current;
    ctx.fillStyle = colorRef.current;
    ctx.lineWidth = brushSizeRef.current;
    ctx.shadowBlur = (toolRef.current === 'brush' && hardnessRef.current > 0) ? hardnessRef.current / 4 : 0;
    ctx.shadowColor = colorRef.current;
  };

  const normalizeRect = (r: { x: number; y: number; w: number; h: number }) => {
    let { x, y, w, h } = r;
    if (w < 0) { x += w; w = -w; }
    if (h < 0) { y += h; h = -h; }
    return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) };
  };

  const paintShape = (ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number) => {
    if (toolRef.current === 'line') {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    } else if (toolRef.current === 'rect') {
      const r = normalizeRect({ x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
      if (filledShapesRef.current) ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeRect(r.x, r.y, r.w, r.h);
    } else if (toolRef.current === 'circle') {
      const rx = Math.abs(x2 - x1) / 2, ry = Math.abs(y2 - y1) / 2;
      const cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      if (filledShapesRef.current) ctx.fill();
      ctx.stroke();
    }
  };

  const drawShapePreview = (x: number, y: number) => {
    const overlay = overlayCanvasRef.current!;
    const octx = overlay.getContext('2d') as CanvasRenderingContext2D;
    octx.clearRect(0, 0, W, H);
    octx.lineCap = 'round'; octx.lineJoin = 'round';
    octx.globalAlpha = brushOpacityRef.current / 100;
    octx.strokeStyle = colorRef.current;
    octx.fillStyle = filledShapesRef.current ? colorRef.current : secondaryColorRef.current;
    octx.lineWidth = brushSizeRef.current;
    paintShape(octx, shapeStart.current.x, shapeStart.current.y, x, y);
    if (symmetryRef.current) paintShape(octx, mirrorX(shapeStart.current.x), shapeStart.current.y, mirrorX(x), y);
  };

  const drawMarqueePreview = () => {
    const overlay = overlayCanvasRef.current!;
    const octx = overlay.getContext('2d') as CanvasRenderingContext2D;
    octx.clearRect(0, 0, W, H);
    if (!marquee.current) return;
    const r = normalizeRect(marquee.current);
    octx.save(); octx.strokeStyle = '#ef4444'; octx.setLineDash([4, 3]); octx.lineWidth = 1;
    octx.strokeRect(r.x + 0.5, r.y + 0.5, r.w, r.h); octx.restore();
  };

  const commitFloatingIfAny = useCallback(() => {
    if (!floating.current) return;
    const ctx = activeCtx();
    const f = floating.current;
    const tmp = makeCanvas(f.w, f.h);
    (tmp.getContext('2d') as CanvasRenderingContext2D).putImageData(f.imageData, 0, 0);
    ctx.drawImage(tmp, f.x + f.ox, f.y + f.oy);
    floating.current = null;
    composite();
    refreshThumb(frameIdsRef.current[currentFrameRef.current]);
  }, [activeCtx, composite, refreshThumb]);

  const floodFill = (startX: number, startY: number, hex: string) => {
    const ctx = activeCtx();
    const img = ctx.getImageData(0, 0, W, H);
    const data = img.data;
    if (startX < 0 || startY < 0 || startX >= W || startY >= H) return;
    const idx = (x: number, y: number) => (y * W + x) * 4;
    const target = idx(startX, startY);
    const tr = data[target], tg = data[target + 1], tb = data[target + 2], ta = data[target + 3];
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    const a = Math.round(brushOpacityRef.current / 100 * 255);
    if (tr === r && tg === g && tb === b && ta === a) return;
    const tol = 24;
    const stack: [number, number][] = [[startX, startY]];
    const match = (i: number) => Math.abs(data[i] - tr) <= tol && Math.abs(data[i + 1] - tg) <= tol && Math.abs(data[i + 2] - tb) <= tol && Math.abs(data[i + 3] - ta) <= tol;
    while (stack.length) {
      const [x, y] = stack.pop() as [number, number];
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const i = idx(x, y);
      if (!match(i)) continue;
      data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = a;
      stack.push([x + 1, y]); stack.push([x - 1, y]); stack.push([x, y + 1]); stack.push([x, y - 1]);
    }
    ctx.putImageData(img, 0, 0);
  };

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = getPos(e);
    drawing.current = true;
    last.current = { x, y };
    shapeStart.current = { x, y };
    const t = toolRef.current;

    if (t === 'select') {
      if (floating.current) {
        const f = floating.current;
        if (x >= f.x + f.ox && x <= f.x + f.ox + f.w && y >= f.y + f.oy && y <= f.y + f.oy + f.h) {
          draggingFloating.current = true;
          dragAnchor.current = { x, y };
          return;
        }
        commitFloatingIfAny();
      }
      marquee.current = { x, y, w: 0, h: 0 };
      return;
    }

    if (t === 'eyedropper') {
      const px = (mainCanvasRef.current!.getContext('2d') as CanvasRenderingContext2D).getImageData(Math.floor(x), Math.floor(y), 1, 1).data;
      const hex = '#' + [px[0], px[1], px[2]].map(v => v.toString(16).padStart(2, '0')).join('');
      setColor(hex);
      drawing.current = false;
      return;
    }

    if (t === 'fill') {
      pushHistory();
      floodFill(Math.floor(x), Math.floor(y), colorRef.current);
      composite();
      refreshThumb(frameIdsRef.current[currentFrameRef.current]);
      drawing.current = false;
      return;
    }

    if (t === 'text') {
      drawing.current = false;
      const val = window.prompt('Text to place:');
      if (val) {
        pushHistory();
        const ctx = activeCtx();
        ctx.fillStyle = colorRef.current;
        ctx.font = `${brushSizeRef.current * 2}px sans-serif`;
        ctx.textBaseline = 'top';
        ctx.fillText(val, x, y);
        composite();
        refreshThumb(frameIdsRef.current[currentFrameRef.current]);
      }
      return;
    }

    pushHistory();

    if (t === 'pencil' || t === 'brush') {
      const ctx = activeCtx();
      applyStrokeStyle(ctx);
      ctx.beginPath(); ctx.arc(x, y, brushSizeRef.current / 2, 0, Math.PI * 2); ctx.fill();
      if (symmetryRef.current) { ctx.beginPath(); ctx.arc(mirrorX(x), y, brushSizeRef.current / 2, 0, Math.PI * 2); ctx.fill(); }
      composite();
    } else if (t === 'eraser') {
      const ctx = activeCtx();
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath(); ctx.arc(x, y, brushSizeRef.current / 2, 0, Math.PI * 2); ctx.fill();
      if (symmetryRef.current) { ctx.beginPath(); ctx.arc(mirrorX(x), y, brushSizeRef.current / 2, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      composite();
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const { x, y } = getPos(e);
    const t = toolRef.current;

    if (t === 'select') {
      if (draggingFloating.current && floating.current) {
        floating.current.ox = x - dragAnchor.current.x;
        floating.current.oy = y - dragAnchor.current.y;
        composite();
        return;
      }
      if (marquee.current) {
        marquee.current.w = x - marquee.current.x;
        marquee.current.h = y - marquee.current.y;
        drawMarqueePreview();
      }
      return;
    }

    if (t === 'pencil' || t === 'brush') {
      const ctx = activeCtx();
      applyStrokeStyle(ctx);
      ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(x, y); ctx.stroke();
      if (symmetryRef.current) { ctx.beginPath(); ctx.moveTo(mirrorX(last.current.x), last.current.y); ctx.lineTo(mirrorX(x), y); ctx.stroke(); }
      last.current = { x, y };
      composite();
    } else if (t === 'eraser') {
      const ctx = activeCtx();
      ctx.save(); ctx.globalCompositeOperation = 'destination-out';
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = brushSizeRef.current;
      ctx.beginPath(); ctx.moveTo(last.current.x, last.current.y); ctx.lineTo(x, y); ctx.stroke();
      if (symmetryRef.current) { ctx.beginPath(); ctx.moveTo(mirrorX(last.current.x), last.current.y); ctx.lineTo(mirrorX(x), y); ctx.stroke(); }
      ctx.restore();
      last.current = { x, y };
      composite();
    } else if (t === 'line' || t === 'rect' || t === 'circle') {
      drawShapePreview(x, y);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) { draggingFloating.current = false; return; }
    const { x, y } = getPos(e);
    const t = toolRef.current;

    if (t === 'select') {
      if (draggingFloating.current) { draggingFloating.current = false; drawing.current = false; return; }
      if (marquee.current) {
        const r = normalizeRect(marquee.current);
        (overlayCanvasRef.current!.getContext('2d') as CanvasRenderingContext2D).clearRect(0, 0, W, H);
        if (r.w > 2 && r.h > 2) {
          pushHistory();
          const ctx = activeCtx();
          const data = ctx.getImageData(r.x, r.y, r.w, r.h);
          ctx.clearRect(r.x, r.y, r.w, r.h);
          floating.current = { imageData: data, x: r.x, y: r.y, w: r.w, h: r.h, ox: 0, oy: 0 };
          composite();
        }
        marquee.current = null;
      }
      drawing.current = false;
      return;
    }

    if (t === 'line' || t === 'rect' || t === 'circle') {
      const ctx = activeCtx();
      ctx.save();
      ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.globalAlpha = brushOpacityRef.current / 100;
      ctx.strokeStyle = colorRef.current;
      ctx.fillStyle = filledShapesRef.current ? colorRef.current : secondaryColorRef.current;
      ctx.lineWidth = brushSizeRef.current;
      paintShape(ctx, shapeStart.current.x, shapeStart.current.y, x, y);
      if (symmetryRef.current) paintShape(ctx, mirrorX(shapeStart.current.x), shapeStart.current.y, mirrorX(x), y);
      ctx.restore();
      (overlayCanvasRef.current!.getContext('2d') as CanvasRenderingContext2D).clearRect(0, 0, W, H);
      composite();
    }

    drawing.current = false;
    refreshThumb(frameIdsRef.current[currentFrameRef.current]);
  };

  // ---------- keyboard shortcuts ----------
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement).tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z') { e.preventDefault(); undo(); return; }
        if (e.key === 'y') { e.preventDefault(); redo(); return; }
        if (e.key === 'd') { e.preventDefault(); addFrame(true); return; }
      }
      const map: Record<string, Tool> = { p: 'pencil', b: 'brush', e: 'eraser', l: 'line', r: 'rect', o: 'circle', f: 'fill', t: 'text', m: 'select', i: 'eyedropper' };
      if (map[e.key]) { setTool(map[e.key]); return; }
      if (e.key === '[') setBrushSize(s => Math.max(1, s - 1));
      if (e.key === ']') setBrushSize(s => Math.min(60, s + 1));
      if (e.key === 'ArrowRight') goToFrame(Math.min(frameIdsRef.current.length - 1, currentFrameRef.current + 1));
      if (e.key === 'ArrowLeft') goToFrame(Math.max(0, currentFrameRef.current - 1));
      if (e.key === ' ') { e.preventDefault(); togglePlay(); }
      if (e.key === 'Delete' || e.key === 'Backspace') { if (floating.current) { floating.current = null; composite(); } }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [undo, redo, composite]);

  // ---------- export / import ----------
  const download = (url: string, filename: string) => {
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
  };

  const exportPNG = () => {
    commitFloatingIfAny();
    const tmp = makeCanvas(W, H);
    composeFrame(frameIds[currentFrame], tmp);
    download(tmp.toDataURL('image/png'), `frame-${currentFrame + 1}.png`);
  };

  const exportSpriteSheet = () => {
    commitFloatingIfAny();
    const sheet = makeCanvas(W * frameIds.length, H);
    const sctx = sheet.getContext('2d') as CanvasRenderingContext2D;
    const tmp = makeCanvas(W, H);
    frameIds.forEach((fid, i) => { composeFrame(fid, tmp); sctx.drawImage(tmp, i * W, 0); });
    download(sheet.toDataURL('image/png'), 'sprite-sheet.png');
  };

  const exportProject = () => {
    commitFloatingIfAny();
    const proj = {
      w: W, h: H,
      layers: layers.map(l => ({ name: l.name, visible: l.visible, opacity: l.opacity })),
      frames: frameIds.map(fid => layers.map(l => ensureCanvas(fid, l.id).toDataURL())),
    };
    const blob = new Blob([JSON.stringify(proj)], { type: 'application/json' });
    download(URL.createObjectURL(blob), 'animation-project.json');
  };

  const importProject = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const proj = JSON.parse(reader.result as string);
        const newLayers: LayerMeta[] = proj.layers.map((l: any) => ({ id: nextId(), name: l.name, visible: l.visible, opacity: l.opacity }));
        const newFrameIds: number[] = [];
        const loads: Promise<void>[] = [];
        store.current = {};
        proj.frames.forEach((frameCanvases: string[]) => {
          const fid = nextId();
          newFrameIds.push(fid);
          frameCanvases.forEach((durl: string, li: number) => {
            const layerId = newLayers[li].id;
            const c = ensureCanvas(fid, layerId);
            const img = new Image();
            loads.push(new Promise(res => {
              img.onload = () => { (c.getContext('2d') as CanvasRenderingContext2D).drawImage(img, 0, 0); res(); };
              img.onerror = () => res();
            }));
            img.src = durl;
          });
        });
        Promise.all(loads).then(() => {
          setLayers(newLayers);
          setFrameIds(newFrameIds);
          setCurrentFrame(0);
          setCurrentLayer(0);
          undoStack.current = []; redoStack.current = [];
          setTimeout(() => { newFrameIds.forEach(refreshThumb); composite(); }, 0);
        });
      } catch {
        window.alert('Could not read that project file.');
      }
    };
    reader.readAsText(file);
  };

  // ---------- derived ----------
  const wrapperStyle: React.CSSProperties = {
    width: W, height: H,
    backgroundImage:
      'linear-gradient(45deg,#e5e7eb 25%,transparent 25%),linear-gradient(-45deg,#e5e7eb 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#e5e7eb 75%),linear-gradient(-45deg,transparent 75%,#e5e7eb 75%)',
    backgroundSize: '16px 16px',
    backgroundPosition: '0 0,0 8px,8px -8px,-8px 0',
    backgroundColor: '#f9fafb',
    transform: `scale(${zoom / 100})`,
    transformOrigin: 'center',
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl border border-border bg-muted/30">
        <div className="flex gap-0.5">
          {TOOL_ORDER.map(t => (
            <button key={t} onClick={() => { setTool(t); commitFloatingIfAny(); }} title={t}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition ${tool === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}>
              <ToolIcon tool={t} />
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-border" />

        <div className="flex items-center gap-1">
          {COLORS.map(c => (
            <button key={c} onClick={() => setColor(c)}
              className={`w-5 h-5 rounded-full border-2 transition ${color === c ? 'border-primary scale-110' : 'border-border'}`}
              style={{ background: c }} />
          ))}
          <input type="color" value={color} onChange={e => setColor(e.target.value)} className="w-6 h-6 rounded border border-border ml-1" />
          <input type="color" value={secondaryColor} onChange={e => setSecondaryColor(e.target.value)} title="Fill color" className="w-6 h-6 rounded border border-border" />
        </div>

        <div className="w-px h-6 bg-border" />

        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          size <input type="range" min={1} max={60} value={brushSize} onChange={e => setBrushSize(+e.target.value)} className="w-16 accent-primary" />
          <span className="font-mono w-6">{brushSize}</span>
        </label>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          opacity <input type="range" min={1} max={100} value={brushOpacity} onChange={e => setBrushOpacity(+e.target.value)} className="w-16 accent-primary" />
        </label>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
          soft <input type="range" min={0} max={100} value={hardness} onChange={e => setHardness(+e.target.value)} className="w-14 accent-primary" />
        </label>

        <div className="w-px h-6 bg-border" />

        <button onClick={() => setSymmetry(s => !s)} className={`text-xs px-2 py-1 rounded-lg border transition ${symmetry ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>Symmetry</button>
        <button onClick={() => setGrid(g => !g)} className={`text-xs px-2 py-1 rounded-lg border transition ${grid ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>Grid</button>
        <button onClick={() => setOnionSkin(o => !o)} className={`text-xs px-2 py-1 rounded-lg border transition ${onionSkin ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>Onion skin</button>
        <button onClick={() => setFilledShapes(f => !f)} className={`text-xs px-2 py-1 rounded-lg border transition ${filledShapes ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>Filled</button>

        <div className="ml-auto flex items-center gap-1">
          <button onClick={undo} title="Undo (Ctrl+Z)" className="p-1.5 rounded-lg border border-border hover:bg-muted transition"><Undo2 className="w-3.5 h-3.5" /></button>
          <button onClick={redo} title="Redo (Ctrl+Y)" className="p-1.5 rounded-lg border border-border hover:bg-muted transition"><Redo2 className="w-3.5 h-3.5" /></button>
          <button onClick={() => { pushHistory(); (activeCtx()).clearRect(0, 0, W, H); composite(); refreshThumb(frameIds[currentFrame]); }}
            title="Clear layer" className="p-1.5 rounded-lg border border-border hover:bg-muted transition"><RotateCcw className="w-3.5 h-3.5" /></button>
        </div>
      </div>

      {/* Canvas + layers */}
      <div className="flex gap-3 items-start">
        <div className="flex-1 flex flex-col items-center gap-2">
          <div className="relative rounded-xl overflow-hidden border-2 border-border" style={wrapperStyle}>
            <canvas ref={mainCanvasRef} width={W} height={H} className="absolute top-0 left-0" style={{ imageRendering: 'pixelated' }} />
            <canvas
              ref={overlayCanvasRef} width={W} height={H}
              className="absolute top-0 left-0 touch-none cursor-crosshair"
              onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            zoom <input type="range" min={50} max={300} value={zoom} onChange={e => setZoom(+e.target.value)} className="w-32 accent-primary" />
            <span className="font-mono w-10">{zoom}%</span>
          </label>
        </div>

        <div className="w-52 shrink-0 space-y-2 rounded-xl border border-border p-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
            <span className="flex items-center gap-1"><LayersIcon className="w-3.5 h-3.5" /> Layers</span>
            <button onClick={addLayer} className="p-1 rounded-md border border-border hover:bg-muted"><Plus className="w-3 h-3" /></button>
          </div>
          <div className="space-y-1.5 max-h-48 overflow-y-auto">
            {[...layers].reverse().map((l) => {
              const idx = layers.findIndex(x => x.id === l.id);
              return (
                <div key={l.id} onClick={() => setCurrentLayer(idx)}
                  className={`rounded-lg border p-1.5 text-xs cursor-pointer transition ${idx === currentLayer ? 'border-primary bg-primary/5' : 'border-border'}`}>
                  <div className="flex items-center gap-1.5">
                    <button onClick={(e) => { e.stopPropagation(); toggleLayerVisible(idx); }} className="text-muted-foreground shrink-0">
                      {l.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <input value={l.name} onClick={e => e.stopPropagation()} onChange={e => renameLayer(idx, e.target.value)}
                      className="bg-transparent flex-1 min-w-0 outline-none" />
                    {layers.length > 1 && (
                      <button onClick={(e) => { e.stopPropagation(); removeLayer(idx); }} className="text-muted-foreground hover:text-destructive shrink-0">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <input type="range" min={0} max={100} value={l.opacity} onClick={e => e.stopPropagation()}
                    onChange={e => setLayerOpacity(idx, +e.target.value)} className="w-full accent-primary mt-1" />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="flex items-center gap-2">
        <button onClick={() => goToFrame(Math.max(0, currentFrame - 1))} disabled={currentFrame === 0 || isPlaying}
          className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-30 transition"><ChevronLeft className="w-4 h-4" /></button>
        <div className="flex-1 flex gap-1.5 overflow-x-auto py-1 px-1">
          {frameIds.map((fid, i) => (
            <button key={fid} onClick={() => !isPlaying && goToFrame(i)}
              className={`shrink-0 w-16 h-11 rounded-md border-2 overflow-hidden transition bg-white ${i === currentFrame ? 'border-primary shadow-md' : 'border-border opacity-70 hover:opacity-100'}`}>
              {thumbs[fid] && <img src={thumbs[fid]} className="w-full h-full object-contain" />}
            </button>
          ))}
        </div>
        <button onClick={() => goToFrame(Math.min(frameIds.length - 1, currentFrame + 1))} disabled={currentFrame >= frameIds.length - 1 || isPlaying}
          className="p-1.5 rounded-lg border border-border hover:bg-muted disabled:opacity-30 transition"><ChevronRight className="w-4 h-4" /></button>
      </div>

      {/* Playback + frame controls */}
      <div className="flex items-center gap-2 flex-wrap">
        <button onClick={togglePlay} className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg transition ${isPlaying ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90'}`}>
          {isPlaying ? <><Pause className="w-3.5 h-3.5" /> Stop</> : <><Play className="w-3.5 h-3.5" /> Play</>}
        </button>
        <button onClick={() => addFrame(false)} disabled={isPlaying} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-30 transition">
          <Plus className="w-3.5 h-3.5" /> Frame
        </button>
        <button onClick={() => addFrame(true)} disabled={isPlaying} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-30 transition">
          <Copy className="w-3.5 h-3.5" /> Duplicate
        </button>
        <button onClick={deleteFrame} disabled={frameIds.length <= 1 || isPlaying} className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-destructive disabled:opacity-30 transition">
          <Trash2 className="w-3.5 h-3.5" /> Delete
        </button>
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <span>FPS</span>
          <input type="range" min={1} max={24} value={fps} onChange={e => setFps(+e.target.value)} className="w-20 accent-primary" />
          <span className="font-mono w-4">{fps}</span>
        </div>
        <span className="text-xs text-muted-foreground">Frame {currentFrame + 1}/{frameIds.length}</span>

        <div className="ml-auto flex items-center gap-1.5">
          <button onClick={exportPNG} title="Export current frame as PNG" className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
            <Download className="w-3.5 h-3.5" /> PNG
          </button>
          <button onClick={exportSpriteSheet} title="Export all frames as one sprite sheet" className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
            <Download className="w-3.5 h-3.5" /> Sheet
          </button>
          <button onClick={exportProject} title="Export full project" className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
            <Download className="w-3.5 h-3.5" /> Project
          </button>
          <button onClick={() => fileInputRef.current?.click()} title="Import project" className="flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border border-border text-muted-foreground hover:text-foreground transition">
            <Upload className="w-3.5 h-3.5" /> Import
          </button>
          <input ref={fileInputRef} type="file" accept="application/json" className="hidden"
            onChange={e => { const f = e.target.files?.[0]; if (f) importProject(f); e.currentTarget.value = ''; }} />
        </div>
      </div>
    </div>
  );
}