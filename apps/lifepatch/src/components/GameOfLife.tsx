import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, RotateCcw, Shuffle, Maximize2, Minimize2, Grid } from 'lucide-react';

const TEMPLATES: Record<string, { name: string; cells: [number, number][] }> = {
  glider: {
    name: 'Glider',
    cells: [[0, 1], [1, 2], [2, 0], [2, 1], [2, 2]]
  },
  pulsar: {
    name: 'Pulsar',
    cells: [
      [2, 5], [2, 6], [2, 10], [2, 11], [2, 12],
      [4, 7], [4, 9], [4, 14], [5, 2], [5, 7], [5, 9], [5, 14],
      [6, 2], [6, 7], [6, 9], [6, 14],
      [7, 5], [7, 6], [7, 10], [7, 11], [7, 12],
      [9, 5], [9, 6], [9, 10], [9, 11], [9, 12],
      [10, 7], [10, 9], [10, 14], [11, 2], [11, 7], [11, 9], [11, 14],
      [12, 2], [12, 7], [12, 9], [12, 14],
      [14, 5], [14, 6], [14, 10], [14, 11], [14, 12]
    ]
  },
  gliderGun: {
    name: 'Gosper Glider Gun',
    cells: [
      [5, 1], [5, 2], [6, 1], [6, 2],
      [5, 11], [6, 11], [7, 11], [4, 12], [8, 12],
      [3, 13], [9, 13], [3, 14], [9, 14], [6, 15],
      [4, 16], [8, 16], [5, 17], [6, 17], [7, 17], [6, 18],
      [3, 21], [4, 21], [5, 21], [3, 22], [4, 22], [5, 22],
      [2, 23], [6, 23], [1, 25], [2, 25], [6, 25], [7, 25],
      [3, 35], [4, 35], [3, 36], [4, 36]
    ]
  }
};

const THEMES = [
  { id: 'neon-cyan', name: 'Neon Cyan', color: '#00f2fe', glow: 'rgba(0, 242, 254, 0.6)' },
  { id: 'matrix-green', name: 'Matrix Green', color: '#00ff41', glow: 'rgba(0, 255, 65, 0.6)' },
  { id: 'cyber-pink', name: 'Cyber Pink', color: '#ff007f', glow: 'rgba(255, 0, 127, 0.6)' },
  { id: 'sunset-orange', name: 'Volt Gold', color: '#ffaa00', glow: 'rgba(255, 170, 0, 0.6)' }
];

const GRID_PRESETS = [
  { label: 'Small', cols: 40, rows: 25 },
  { label: 'Medium', cols: 60, rows: 40 },
  { label: 'Large', cols: 80, rows: 50 },
];

export default function GameOfLife() {
  const [cols, setCols] = useState(50);
  const [rows, setRows] = useState(35);
  const [grid, setGrid] = useState<boolean[][]>([]);
  const [running, setRunning] = useState(false);
  const [gen, setGen] = useState(0);
  const [speed, setSpeed] = useState(80);
  const [theme, setTheme] = useState(THEMES[0]);
  const [showGridLines, setShowGridLines] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isMouseDownRef = useRef(false);
  const drawModeRef = useRef<boolean | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const runRef = useRef(running);
  runRef.current = running;

  const makeEmptyGrid = useCallback((rCount = rows, cCount = cols) =>
    Array.from({ length: rCount }, () => Array(cCount).fill(false)), [rows, cols]);

  const makeRandomGrid = useCallback((rCount = rows, cCount = cols) =>
    Array.from({ length: rCount }, () =>
      Array.from({ length: cCount }, () => Math.random() > 0.75)), [rows, cols]);

  useEffect(() => {
    setGrid(makeRandomGrid(rows, cols));
    setGen(0);
  }, [rows, cols, makeRandomGrid]);

  useEffect(() => {
    const h = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', h);
    return () => document.removeEventListener('fullscreenchange', h);
  }, []);

  const step = useCallback(() => {
    setGrid(g => {
      if (!g.length || !g[0].length) return g;
      const rCount = g.length, cCount = g[0].length;
      const next = Array.from({ length: rCount }, () => Array(cCount).fill(false));
      for (let r = 0; r < rCount; r++) {
        for (let c = 0; c < cCount; c++) {
          let n = 0;
          for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              const nr = r + dr, nc = c + dc;
              if (nr >= 0 && nr < rCount && nc >= 0 && nc < cCount && g[nr][nc]) n++;
            }
          next[r][c] = g[r][c] ? n === 2 || n === 3 : n === 3;
        }
      }
      return next;
    });
    setGen(g => g + 1);
  }, []);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => { if (runRef.current) step(); }, speed);
    return () => clearInterval(id);
  }, [running, speed, step]);

  const handleCellInteraction = (r: number, c: number, startOfClick = false) => {
    setGrid(g => {
      const next = g.map(row => [...row]);
      if (startOfClick) drawModeRef.current = !g[r][c];
      if (drawModeRef.current !== null) next[r][c] = drawModeRef.current;
      return next;
    });
  };

  const loadTemplate = (templateCells: [number, number][]) => {
    const freshGrid = makeEmptyGrid();
    const midR = Math.floor(rows / 3);
    const midC = Math.floor(cols / 3);
    templateCells.forEach(([r, c]) => {
      const tR = midR + r, tC = midC + c;
      if (tR < rows && tC < cols) freshGrid[tR][tC] = true;
    });
    setGrid(freshGrid);
    setGen(0);
    setRunning(false);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex flex-col gap-4 p-6 bg-[#07070c] border border-zinc-800 text-zinc-100 rounded-2xl select-none transition-all duration-300 ${
        isFullscreen ? 'w-screen h-screen rounded-none justify-center max-w-none p-10' : 'w-full max-w-5xl shadow-2xl'
      }`}
    >
      {/* Title & Stats */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            Conway's Game of Life
            <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 font-normal">v2.1</span>
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">Click and drag to draw cells. Use templates or randomize to seed the grid.</p>
        </div>
        <div className="flex items-center gap-6 font-mono bg-zinc-900/50 px-4 py-2 rounded-xl border border-zinc-800">
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">Generation</span>
            <span className="text-lg text-emerald-400 font-bold">{gen}</span>
          </div>
          <div className="w-px h-6 bg-zinc-800" />
          <div className="flex flex-col">
            <span className="text-[10px] text-zinc-500 uppercase font-semibold">Resolution</span>
            <span className="text-xs text-zinc-300 mt-1">{cols} × {rows}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-2 bg-zinc-900/30 p-3 rounded-xl border border-zinc-800/60">
        <button
          onClick={() => setRunning(!running)}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
            running ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-emerald-500 text-black hover:brightness-110 shadow-lg shadow-emerald-500/10'
          }`}
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {running ? 'Pause' : 'Start'}
        </button>
        <button onClick={step} disabled={running} className="p-2 rounded-lg bg-zinc-800 text-zinc-200 border border-zinc-700/50 hover:bg-zinc-700 text-xs transition disabled:opacity-40">
          Step
        </button>
        <button onClick={() => { setGrid(makeRandomGrid()); setGen(0); }} className="p-2 rounded-lg bg-zinc-800 text-zinc-200 border border-zinc-700/50 hover:bg-zinc-700 text-xs flex items-center gap-1.5 transition">
          <Shuffle className="w-3.5 h-3.5" /> Random
        </button>
        <button onClick={() => { setGrid(makeEmptyGrid()); setGen(0); setRunning(false); }} className="p-2 rounded-lg bg-red-950/40 text-red-400 border border-red-900/30 hover:bg-red-900/30 text-xs flex items-center gap-1.5 transition">
          <RotateCcw className="w-3.5 h-3.5" /> Clear
        </button>

        <div className="w-px h-6 bg-zinc-800 mx-1" />

        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400">Speed</span>
          <input
            type="range" min={10} max={400} value={410 - speed}
            onChange={e => setSpeed(410 - +e.target.value)}
            className="w-24 accent-emerald-400 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
        </div>

        <button
          onClick={() => setShowGridLines(!showGridLines)}
          className={`p-2 rounded-lg border text-xs transition ${showGridLines ? 'bg-zinc-800 text-zinc-200 border-zinc-700' : 'bg-transparent text-zinc-500 border-zinc-800'}`}
          title="Toggle Grid Lines"
        >
          <Grid className="w-3.5 h-3.5" />
        </button>

        <button onClick={toggleFullscreen} className="p-2 rounded-lg bg-zinc-800 text-zinc-200 border border-zinc-700/50 hover:bg-zinc-700 text-xs transition" title="Toggle Fullscreen">
          {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Theme + Template + Size row */}
      <div className="flex flex-wrap items-center gap-4 text-xs">
        {/* Theme selector */}
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">Theme:</span>
          {THEMES.map(t => (
            <button
              key={t.id}
              onClick={() => setTheme(t)}
              className={`w-5 h-5 rounded-full border-2 transition-transform ${theme.id === t.id ? 'scale-110 border-white' : 'border-transparent'}`}
              style={{ backgroundColor: t.color }}
              title={t.name}
            />
          ))}
        </div>

        <div className="w-px h-5 bg-zinc-800" />

        {/* Templates */}
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">Template:</span>
          {Object.entries(TEMPLATES).map(([key, value]) => (
            <button
              key={key}
              onClick={() => loadTemplate(value.cells)}
              className="px-2.5 py-1 rounded-md bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 hover:border-zinc-700 transition"
            >
              {value.name}
            </button>
          ))}
        </div>

        <div className="w-px h-5 bg-zinc-800" />

        {/* Grid size */}
        <div className="flex items-center gap-2">
          <span className="text-zinc-400">Grid:</span>
          {GRID_PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => { setCols(p.cols); setRows(p.rows); }}
              className={`px-2 py-0.5 rounded transition ${cols === p.cols ? 'bg-zinc-700 text-white' : 'text-zinc-500 hover:text-zinc-300'}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid Canvas */}
      <div
        className="relative flex-1 rounded-xl border border-zinc-800 overflow-auto bg-[#030306] p-2 flex items-center justify-center min-h-[400px]"
        onMouseDown={() => { isMouseDownRef.current = true; }}
        onMouseUp={() => { isMouseDownRef.current = false; drawModeRef.current = null; }}
        onMouseLeave={() => { isMouseDownRef.current = false; drawModeRef.current = null; }}
      >
        <div
          className="grid w-full h-full max-h-[70vh] aspect-[4/3] mx-auto select-none"
          style={{
            gridTemplateColumns: `repeat(${cols}, 1fr)`,
            gap: showGridLines ? '1px' : '0px',
            backgroundColor: showGridLines ? 'rgba(255,255,255,0.02)' : 'transparent'
          }}
        >
          {grid.map((row, r) =>
            row.map((alive, c) => (
              <div
                key={`${r}-${c}`}
                onMouseDown={() => handleCellInteraction(r, c, true)}
                onMouseEnter={() => { if (isMouseDownRef.current) handleCellInteraction(r, c); }}
                className="aspect-square cursor-pointer transition-colors duration-100"
                style={{
                  backgroundColor: alive ? theme.color : 'rgba(255,255,255,0.015)',
                  boxShadow: alive ? `0 0 6px ${theme.glow}` : 'none',
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
