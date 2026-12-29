import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play, Pause, RotateCcw, Trophy, Target, Settings, X, Zap, Palette,
  Ghost, Grid3x3, Sparkles, ArrowUp, ArrowDown, ArrowLeft, ArrowRight,
  Lock, Unlock, Boxes, Gauge, Square, Circle
} from 'lucide-react';

// ---------- static config ----------

const THEMES = {
  phosphor: { name: 'Phosphor',  bg: '#03110a', grid: 'rgba(70,255,170,0.07)',  head: '#d9ffe9', bodyA: '#12b76a', bodyB: '#0a5c38', food: '#ff3d81', accent: '#39ffb0', glow: '39,255,176',  obstacle: '#123322' },
  amber:    { name: 'Amber CRT', bg: '#170f04', grid: 'rgba(255,180,50,0.07)',  head: '#fff2d1', bodyA: '#ffb703', bodyB: '#a15c00', food: '#37e0ff', accent: '#ffb703', glow: '255,183,3',   obstacle: '#3a2a0c' },
  synth:    { name: 'Synthwave', bg: '#160726', grid: 'rgba(255,60,220,0.07)',  head: '#ffe1fb', bodyA: '#ff3ccb', bodyB: '#7a1caf', food: '#fff64d', accent: '#22e6ff', glow: '255,60,203',  obstacle: '#2c1244' },
  glacier:  { name: 'Glacier',   bg: '#04101c', grid: 'rgba(90,200,255,0.07)',  head: '#eafcff', bodyA: '#4fc3f7', bodyB: '#0d5f8f', food: '#ff5d7a', accent: '#4fc3f7', glow: '79,195,247',  obstacle: '#0e2c40' },
  crimson:  { name: 'Crimson',   bg: '#150404', grid: 'rgba(255,60,60,0.07)',   head: '#ffe1e1', bodyA: '#ff3b3b', bodyB: '#7a0f0f', food: '#ffe14d', accent: '#ff3b3b', glow: '255,59,59',   obstacle: '#3a1010' },
};

const BOARD_SIZES = { small: 14, medium: 20, large: 26 };
const CELL_PX     = { small: 23, medium: 16, large: 12 };
const SPEED_PRESETS = { chill: 165, normal: 120, fast: 85, insane: 55 };
const SPEED_LABELS  = { chill: 'Chill', normal: 'Normal', fast: 'Fast', insane: 'Insane' };
const OBSTACLE_COUNTS = { none: 0, some: 6, lots: 14 };
const OPPOSITE = { up: 'down', down: 'up', left: 'right', right: 'left' };

const DEFAULT_GP = {
  boardKey: 'medium',
  wrap: false,
  obstacleKey: 'none',
  foodCount: 1,
  speedKey: 'normal',
  speedRamp: true,
  lockKeys: true,
};

const DEFAULT_AP = {
  themeKey: 'phosphor',
  crt: true,
  showGrid: true,
  roundedSnake: false,
  particles: true,
};

// ---------- pure helpers ----------

const key = (x, y) => `${x},${y}`;

function generateObstacles(count: number, snake: number[][], boardSize: number): number[][] {
  if (count <= 0) return [];
  const obs: number[][] = [];
  const forbidden = new Set(snake.map(([x, y]) => key(x, y)));
  let guard = 0;
  while (obs.length < count && guard < 800) {
    guard++;
    const x = Math.floor(Math.random() * boardSize);
    const y = Math.floor(Math.random() * boardSize);
    if (forbidden.has(key(x, y))) continue;
    const nearSnake = snake.some(([sx, sy]) => Math.abs(sx - x) + Math.abs(sy - y) < 5);
    if (nearSnake) continue;
    if (obs.some(([ox, oy]) => ox === x && oy === y)) continue;
    obs.push([x, y]);
  }
  return obs;
}

function spawnFoodsList(count: number, snake: number[][], obstacles: number[][], boardSize: number) {
  const foods: number[][] = [];
  const occupied = new Set([...snake, ...obstacles].map(([x, y]) => key(x, y)));
  let guard = 0;
  while (foods.length < count && guard < 1500) {
    guard++;
    const x = Math.floor(Math.random() * boardSize);
    const y = Math.floor(Math.random() * boardSize);
    if (occupied.has(key(x, y))) continue;
    if (foods.some(([fx, fy]) => fx === x && fy === y)) continue;
    foods.push([x, y]);
  }
  return foods;
}

function spawnSingleFood(snake, obstacles, existingFoods, boardSize) {
  const occupied = new Set([...snake, ...obstacles, ...existingFoods].map(([x, y]) => key(x, y)));
  let guard = 0;
  while (guard < 1500) {
    guard++;
    const x = Math.floor(Math.random() * boardSize);
    const y = Math.floor(Math.random() * boardSize);
    if (!occupied.has(key(x, y))) return [x, y];
  }
  return [0, 0];
}

function buildGame(gp) {
  const boardSize = BOARD_SIZES[gp.boardKey];
  const mid = Math.floor(boardSize / 2);
  const snake = [[mid, mid], [mid, mid + 1], [mid, mid + 2]];
  const obstacles = generateObstacles(OBSTACLE_COUNTS[gp.obstacleKey], snake, boardSize);
  const foods = spawnFoodsList(gp.foodCount, snake, obstacles, boardSize);
  return { snake, obstacles, foods };
}

// ---------- component ----------

export default function RetroSnake() {
  const [gp, setGp] = useState(DEFAULT_GP);
  const [draftGp, setDraftGp] = useState(DEFAULT_GP);
  const [ap, setAp] = useState(DEFAULT_AP);

  const initial = useMemo(() => buildGame(DEFAULT_GP), []);
  const [snake, setSnake] = useState(initial.snake);
  const [obstacles, setObstacles] = useState(initial.obstacles);
  const [foods, setFoods] = useState(initial.foods);

  const [dir, setDir] = useState('up');
  const [running, setRunning] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isNewBest, setIsNewBest] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const [particles, setParticles] = useState<any[]>([]);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('gameplay');

  const dirRef = useRef(dir);
  const nextDirRef = useRef(dir);
  const foodsRef = useRef(foods);
  const obstaclesRef = useRef(obstacles);
  const particleIdRef = useRef(0);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const theme = THEMES[ap.themeKey];
  const boardSize = BOARD_SIZES[gp.boardKey];
  const cellPx = CELL_PX[gp.boardKey];

  useEffect(() => { dirRef.current = dir; nextDirRef.current = dir; }, [dir]);
  useEffect(() => { foodsRef.current = foods; }, [foods]);
  useEffect(() => { obstaclesRef.current = obstacles; }, [obstacles]);

  const reset = useCallback((gOverride?: any) => {
    const g = gOverride || gp;
    const built = buildGame(g);
    setSnake(built.snake);
    setObstacles(built.obstacles);
    setFoods(built.foods);
    setDir('up');
    dirRef.current = 'up';
    nextDirRef.current = 'up';
    setScore(0);
    setGameOver(false);
    setIsNewBest(false);
    setRunning(false);
    setParticles([]);
  }, [gp]);

  const spawnParticles = useCallback((cx, cy, color) => {
    if (!ap.particles) return;
    const id = particleIdRef.current++;
    const px = cx * (cellPx + 1) + cellPx / 2;
    const py = cy * (cellPx + 1) + cellPx / 2;
    setParticles(p => [...p, { id, x: px, y: py, color }]);
    setTimeout(() => setParticles(p => p.filter(pp => pp.id !== id)), 550);
  }, [ap.particles, cellPx]);

  const attemptTurn = useCallback((newDir) => {
    if (OPPOSITE[newDir] === dirRef.current) return;
    nextDirRef.current = newDir;
  }, []);

  const openSettings = () => {
    setDraftGp(gp);
    if (running) setRunning(false);
    setShowSettings(true);
  };

  const applyGameplay = () => {
    setGp(draftGp);
    reset(draftGp);
    setShowSettings(false);
  };

  // keyboard input
  useEffect(() => {
    const onKey = (e) => {
      const k = e.key.toLowerCase();
      const isArrow = k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright';
      if (gp.lockKeys && (isArrow || k === ' ')) e.preventDefault();
      if (showSettings) {
        if (k === 'escape') setShowSettings(false);
        return;
      }
      if (k === 'arrowup' || k === 'w') attemptTurn('up');
      else if (k === 'arrowdown' || k === 's') attemptTurn('down');
      else if (k === 'arrowleft' || k === 'a') attemptTurn('left');
      else if (k === 'arrowright' || k === 'd') attemptTurn('right');
      else if (k === ' ' && !gameOver) setRunning(r => !r);
      else if (k === 'escape') openSettings();
    };
    window.addEventListener('keydown', onKey, { passive: false });
    return () => window.removeEventListener('keydown', onKey);
  }, [gp.lockKeys, showSettings, gameOver, attemptTurn]);

  // game loop
  useEffect(() => {
    if (!running || gameOver) return;
    const base = SPEED_PRESETS[gp.speedKey];
    const speed = gp.speedRamp ? Math.max(Math.round(base * 0.5), base - Math.floor(score / 50) * 10) : base;

    const id = setInterval(() => {
      setSnake(prev => {
        const d = nextDirRef.current;
        setDir(d);
        const [hx, hy] = prev[0];
        let nx = hx, ny = hy;
        if (d === 'up') ny--;
        else if (d === 'down') ny++;
        else if (d === 'left') nx--;
        else nx++;

        if (gp.wrap) {
          nx = (nx + boardSize) % boardSize;
          ny = (ny + boardSize) % boardSize;
        } else if (nx < 0 || nx >= boardSize || ny < 0 || ny >= boardSize) {
          endGame();
          return prev;
        }

        if (prev.some(([x, y]) => x === nx && y === ny)) { endGame(); return prev; }
        if (obstaclesRef.current.some(([x, y]) => x === nx && y === ny)) { endGame(); return prev; }

        const next = [[nx, ny], ...prev];
        const eatenIdx = foodsRef.current.findIndex(([x, y]) => x === nx && y === ny);

        if (eatenIdx !== -1) {
          setScore(s => s + 10);
          spawnParticles(nx, ny, theme.food);
          setFoods(f => {
            const remaining = f.filter((_, i) => i !== eatenIdx);
            const replacement = spawnSingleFood(next, obstaclesRef.current, remaining, boardSize);
            const copy = [...f];
            copy[eatenIdx] = replacement;
            return copy;
          });
        } else {
          next.pop();
        }
        return next;
      });
    }, speed);

    function endGame() {
      setGameOver(true);
      setRunning(false);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      setHighScore(current => {
        if (score > current) { setIsNewBest(true); return score; }
        return current;
      });
    }

    return () => clearInterval(id);
  }, [running, gameOver, boardSize, gp.wrap, gp.speedKey, gp.speedRamp, score, theme.food, spawnParticles]);

  // touch swipe
  const onTouchStart = (e) => {
    const t = e.touches[0];
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e) => {
    if (!touchStartRef.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartRef.current.x;
    const dy = t.clientY - touchStartRef.current.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) {
      if (Math.abs(dx) > Math.abs(dy)) attemptTurn(dx > 0 ? 'right' : 'left');
      else attemptTurn(dy > 0 ? 'down' : 'up');
    }
    touchStartRef.current = null;
  };

  const cells = useMemo(() => {
    const snakeSet = new Map();
    snake.forEach(([x, y], i) => snakeSet.set(key(x, y), i));
    const foodSet = new Set(foods.map(([x, y]) => key(x, y)));
    const obsSet = new Set(obstacles.map(([x, y]) => key(x, y)));
    const arr: any[] = [];
    for (let y = 0; y < boardSize; y++) {
      for (let x = 0; x < boardSize; x++) {
        const k = key(x, y);
        arr.push({ x, y, k, snakeIdx: snakeSet.has(k) ? snakeSet.get(k) : -1, isFood: foodSet.has(k), isObstacle: obsSet.has(k) });
      }
    }
    return arr;
  }, [snake, foods, obstacles, boardSize]);

  const radius = ap.roundedSnake ? '50%' : '4px';
  const boardPx = boardSize * cellPx + (boardSize - 1);

  return (
    <div
      className="flex flex-col items-center w-full max-w-md mx-auto p-4 space-y-3 select-none"
      style={{ fontFamily: "'JetBrains Mono','Courier New',monospace" }}
    >
      <style>{`
        @keyframes blinkCursor { 0%,49%{opacity:1} 50%,100%{opacity:0} }
        @keyframes crtFlicker { 0%,100%{opacity:0.94} 50%{opacity:1} }
        @keyframes particleBurst {
          0% { transform: translate(-50%,-50%) scale(0.4); opacity: 1; }
          100% { transform: translate(-50%,-50%) scale(2.8); opacity: 0; }
        }
        @keyframes shakeBoard {
          0%,100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .rs-cursor { animation: blinkCursor 1s steps(1) infinite; }
        .rs-crt { animation: crtFlicker 4s ease-in-out infinite; }
        .rs-particle { animation: particleBurst 550ms ease-out forwards; }
        .rs-shake { animation: shakeBoard 0.4s ease-in-out; }
        .rs-scroll::-webkit-scrollbar { width: 6px; }
        .rs-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.15); border-radius: 3px; }
      `}</style>

      {/* Header */}
      <div className="w-full flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: theme.accent, textShadow: `0 0 12px rgba(${theme.glow},0.6)` }}>
          SNAKE_<span className="rs-cursor">▌</span>
        </h1>
        <button
          onClick={openSettings}
          className="p-2 rounded-lg border transition hover:brightness-125 active:scale-95"
          style={{ borderColor: `rgba(${theme.glow},0.4)`, background: 'rgba(255,255,255,0.03)', color: theme.accent }}
          aria-label="Settings"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Stats bar */}
      <div
        className="w-full flex items-center justify-between rounded-xl p-3 border"
        style={{ borderColor: `rgba(${theme.glow},0.25)`, background: 'rgba(255,255,255,0.02)' }}
      >
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <Target className="w-4 h-4" style={{ color: theme.accent }} />
            <span className="opacity-60">SCORE</span>
            <span className="font-mono text-base font-bold" style={{ color: theme.head }}>{score}</span>
          </div>
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span className="opacity-60">BEST</span>
            <span className="font-mono text-base font-bold text-amber-400">{highScore}</span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-semibold opacity-70">
          <Gauge className="w-3.5 h-3.5" />
          {SPEED_LABELS[gp.speedKey]}
          {gp.wrap && <Ghost className="w-3.5 h-3.5 ml-1.5" />}
          {gp.lockKeys && <Lock className="w-3.5 h-3.5 ml-1.5" />}
        </div>
      </div>

      {/* Playfield */}
      <div
        className={isShaking ? 'rs-shake' : ''}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        style={{
          position: 'relative',
          width: 'fit-content',
          borderRadius: '14px',
          border: `2px solid rgba(${theme.glow},0.5)`,
          background: theme.bg,
          padding: '8px',
          boxShadow: `0 0 30px rgba(${theme.glow},0.25), inset 0 0 40px rgba(0,0,0,0.6)`,
        }}
      >
        <div
          style={{
            position: 'relative',
            display: 'grid',
            gridTemplateColumns: `repeat(${boardSize}, ${cellPx}px)`,
            gap: '1px',
            width: `${boardPx}px`,
          }}
        >
          {cells.map(c => {
            let bg = 'rgba(255,255,255,0.02)';
            let boxShadow = 'none';
            let br = '3px';
            if (ap.showGrid && c.snakeIdx === -1 && !c.isFood && !c.isObstacle) bg = theme.grid;
            if (c.isObstacle) { bg = theme.obstacle; }
            if (c.snakeIdx === 0) { bg = theme.head; boxShadow = `0 0 10px rgba(${theme.glow},0.9)`; br = radius; }
            else if (c.snakeIdx > 0) {
              bg = c.snakeIdx % 2 === 0 ? theme.bodyA : theme.bodyB;
              boxShadow = `0 0 4px rgba(${theme.glow},0.35)`;
              br = radius;
            }
            if (c.isFood) { bg = theme.food; boxShadow = `0 0 12px ${theme.food}, inset 0 0 4px ${theme.food}`; br = '50%'; }

            return (
              <div
                key={c.k}
                style={{ width: cellPx, height: cellPx, borderRadius: br, background: bg, boxShadow, transition: 'background 60ms linear' }}
              />
            );
          })}

          {ap.particles && particles.map(p => (
            <div
              key={p.id}
              className="rs-particle"
              style={{
                position: 'absolute', left: p.x, top: p.y, width: 6, height: 6, borderRadius: '50%',
                background: p.color, boxShadow: `0 0 8px ${p.color}`, pointerEvents: 'none',
              }}
            />
          ))}

          {ap.crt && (
            <div
              className="rs-crt"
              style={{
                position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: '6px',
                background: 'repeating-linear-gradient(to bottom, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 2px, transparent 3px)',
                mixBlendMode: 'multiply',
              }}
            />
          )}
        </div>

        {(gameOver || !running) && (
          <div
            style={{
              position: 'absolute', inset: 0, borderRadius: '14px', backdropFilter: 'blur(2px)',
              background: 'rgba(3,3,5,0.82)', display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', padding: '16px', textAlign: 'center',
            }}
          >
            {gameOver ? (
              <div className="space-y-2">
                <h2 className="text-lg font-black uppercase tracking-wide" style={{ color: '#ff4d5e' }}>Game Over</h2>
                <p className="text-xs opacity-70">You scored <span className="font-bold" style={{ color: theme.head }}>{score}</span> points</p>
                {isNewBest && <p className="text-[11px] font-bold" style={{ color: theme.accent }}>★ New best score!</p>}
                <button
                  onClick={() => reset()}
                  className="mx-auto mt-2 px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition active:scale-95 hover:brightness-110"
                  style={{ background: '#ff4d5e', color: '#1a0505' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-[11px] opacity-70 px-2">
                  {score > 0 ? 'Paused — press space or tap play' : 'Press Space, WASD, Arrows, or swipe to start'}
                </p>
                <button
                  onClick={() => setRunning(true)}
                  className="mx-auto px-5 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 transition active:scale-95 hover:brightness-110"
                  style={{ background: theme.accent, color: '#050505', boxShadow: `0 0 20px rgba(${theme.glow},0.5)` }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" /> {score > 0 ? 'Resume' : 'Start'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls row */}
      <div className="w-full flex items-center justify-between px-1">
        <p className="text-[10px] opacity-60 font-medium">
          <span className="px-1 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)' }}>WASD</span>
          {' / '}
          <span className="px-1 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)' }}>Arrows</span>
          {' · '}
          <span className="px-1 py-0.5 rounded" style={{ background: 'rgba(255,255,255,0.06)' }}>Space</span> pause
        </p>
        {running && (
          <button
            onClick={() => setRunning(false)}
            className="px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition"
            style={{ background: 'rgba(255,255,255,0.08)' }}
          >
            <Pause className="w-3 h-3" /> Pause
          </button>
        )}
      </div>

      {/* Touch D-pad */}
      <div className="grid grid-cols-3 gap-1.5 w-32 sm:hidden">
        <div />
        <button onClick={() => attemptTurn('up')} className="p-2 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', color: theme.accent }}><ArrowUp className="w-4 h-4" /></button>
        <div />
        <button onClick={() => attemptTurn('left')} className="p-2 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', color: theme.accent }}><ArrowLeft className="w-4 h-4" /></button>
        <button onClick={() => setRunning(r => !r)} className="p-2 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', color: theme.accent }}>{running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}</button>
        <button onClick={() => attemptTurn('right')} className="p-2 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', color: theme.accent }}><ArrowRight className="w-4 h-4" /></button>
        <div />
        <button onClick={() => attemptTurn('down')} className="p-2 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.06)', color: theme.accent }}><ArrowDown className="w-4 h-4" /></button>
        <div />
      </div>

      {/* Settings drawer */}
      {showSettings && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }}
          onClick={() => setShowSettings(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="rs-scroll"
            style={{
              width: '100%', maxWidth: '28rem', maxHeight: '82vh', overflowY: 'auto',
              background: theme.bg, borderTop: `2px solid rgba(${theme.glow},0.5)`,
              borderRadius: '18px 18px 0 0', padding: '16px', fontFamily: "'JetBrains Mono','Courier New',monospace",
              boxShadow: `0 -10px 40px rgba(${theme.glow},0.2)`,
            }}
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold tracking-wide" style={{ color: theme.accent }}>SETTINGS</h3>
              <button onClick={() => setShowSettings(false)} style={{ color: theme.accent }}><X className="w-4 h-4" /></button>
            </div>

            <div className="flex gap-1 mb-4 p-1 rounded-lg" style={{ background: 'rgba(255,255,255,0.04)' }}>
              <button
                onClick={() => setSettingsTab('gameplay')}
                className="flex-1 py-1.5 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition"
                style={settingsTab === 'gameplay' ? { background: theme.accent, color: '#050505' } : { color: theme.accent, opacity: 0.6 }}
              >
                <Gauge className="w-3.5 h-3.5" /> Gameplay
              </button>
              <button
                onClick={() => setSettingsTab('display')}
                className="flex-1 py-1.5 rounded-md text-xs font-bold flex items-center justify-center gap-1.5 transition"
                style={settingsTab === 'display' ? { background: theme.accent, color: '#050505' } : { color: theme.accent, opacity: 0.6 }}
              >
                <Palette className="w-3.5 h-3.5" /> Display
              </button>
            </div>

            {settingsTab === 'gameplay' ? (
              <div className="space-y-4 text-xs">
                <SettingRow label="Board size" icon={<Grid3x3 className="w-3.5 h-3.5" />} accent={theme.accent}>
                  <ChoiceRow
                    options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]}
                    value={draftGp.boardKey}
                    onChange={v => setDraftGp(d => ({ ...d, boardKey: v }))}
                    accent={theme.accent}
                  />
                </SettingRow>

                <SettingRow label="Speed" icon={<Zap className="w-3.5 h-3.5" />} accent={theme.accent}>
                  <ChoiceRow
                    options={[['chill', 'Chill'], ['normal', 'Normal'], ['fast', 'Fast'], ['insane', 'Insane']]}
                    value={draftGp.speedKey}
                    onChange={v => setDraftGp(d => ({ ...d, speedKey: v }))}
                    accent={theme.accent}
                  />
                </SettingRow>

                <SettingRow label="Obstacles" icon={<Boxes className="w-3.5 h-3.5" />} accent={theme.accent}>
                  <ChoiceRow
                    options={[['none', 'None'], ['some', 'Some'], ['lots', 'Lots']]}
                    value={draftGp.obstacleKey}
                    onChange={v => setDraftGp(d => ({ ...d, obstacleKey: v }))}
                    accent={theme.accent}
                  />
                </SettingRow>

                <SettingRow label="Food on board" icon={<Target className="w-3.5 h-3.5" />} accent={theme.accent}>
                  <ChoiceRow
                    options={[[1, '1'], [2, '2'], [3, '3']]}
                    value={draftGp.foodCount}
                    onChange={v => setDraftGp(d => ({ ...d, foodCount: v }))}
                    accent={theme.accent}
                  />
                </SettingRow>

                <ToggleRow
                  label="Wrap-around walls"
                  hint="Pass through edges instead of dying"
                  icon={<Ghost className="w-3.5 h-3.5" />}
                  checked={draftGp.wrap}
                  onChange={v => setDraftGp(d => ({ ...d, wrap: v }))}
                  accent={theme.accent}
                />

                <ToggleRow
                  label="Speed ramps up"
                  hint="Gets faster as your score grows"
                  icon={<Gauge className="w-3.5 h-3.5" />}
                  checked={draftGp.speedRamp}
                  onChange={v => setDraftGp(d => ({ ...d, speedRamp: v }))}
                  accent={theme.accent}
                />

                <ToggleRow
                  label="Lock arrow keys"
                  hint="Stops arrows/space from scrolling the page while you play"
                  icon={draftGp.lockKeys ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                  checked={draftGp.lockKeys}
                  onChange={v => setDraftGp(d => ({ ...d, lockKeys: v }))}
                  accent={theme.accent}
                />

                <button
                  onClick={applyGameplay}
                  className="w-full mt-2 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 active:scale-95 transition"
                  style={{ background: theme.accent, color: '#050505' }}
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Apply &amp; Restart
                </button>
                <p className="text-[10px] opacity-50 text-center">Board changes need a fresh game to apply.</p>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                <div>
                  <div className="flex items-center gap-1.5 opacity-70 mb-2"><Palette className="w-3.5 h-3.5" /> Theme</div>
                  <div className="grid grid-cols-5 gap-2">
                    {Object.entries(THEMES).map(([k, t]) => (
                      <button
                        key={k}
                        onClick={() => setAp(a => ({ ...a, themeKey: k }))}
                        title={t.name}
                        className="aspect-square rounded-lg border-2 transition active:scale-90"
                        style={{
                          background: t.bg,
                          borderColor: ap.themeKey === k ? t.accent : 'rgba(255,255,255,0.15)',
                          boxShadow: ap.themeKey === k ? `0 0 10px rgba(${t.glow},0.6)` : 'none',
                        }}
                      >
                        <div className="w-2.5 h-2.5 rounded-full mx-auto" style={{ background: t.accent }} />
                      </button>
                    ))}
                  </div>
                </div>

                <ToggleRow
                  label="CRT scanlines"
                  hint="Retro monitor overlay effect"
                  icon={<Sparkles className="w-3.5 h-3.5" />}
                  checked={ap.crt}
                  onChange={v => setAp(a => ({ ...a, crt: v }))}
                  accent={theme.accent}
                />
                <ToggleRow
                  label="Show grid tint"
                  hint="Faint checkerboard on empty cells"
                  icon={<Grid3x3 className="w-3.5 h-3.5" />}
                  checked={ap.showGrid}
                  onChange={v => setAp(a => ({ ...a, showGrid: v }))}
                  accent={theme.accent}
                />
                <ToggleRow
                  label="Eat particles"
                  hint="Little burst when you grab food"
                  icon={<Sparkles className="w-3.5 h-3.5" />}
                  checked={ap.particles}
                  onChange={v => setAp(a => ({ ...a, particles: v }))}
                  accent={theme.accent}
                />

                <SettingRow label="Snake shape" icon={ap.roundedSnake ? <Circle className="w-3.5 h-3.5" /> : <Square className="w-3.5 h-3.5" />} accent={theme.accent}>
                  <ChoiceRow
                    options={[[false, 'Blocky'], [true, 'Rounded']]}
                    value={ap.roundedSnake}
                    onChange={v => setAp(a => ({ ...a, roundedSnake: v }))}
                    accent={theme.accent}
                  />
                </SettingRow>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ---------- small UI helpers ----------

function SettingRow({ label, icon, accent, children }) {
  return (
    <div>
      <div className="flex items-center gap-1.5 opacity-70 mb-2" style={{ color: accent }}>{icon}<span className="opacity-100" style={{ color: 'inherit' }}>{label}</span></div>
      {children}
    </div>
  );
}

function ChoiceRow({ options, value, onChange, accent }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {options.map(([v, label]) => (
        <button
          key={String(v)}
          onClick={() => onChange(v)}
          className="px-3 py-1.5 rounded-lg text-[11px] font-bold transition active:scale-95"
          style={value === v
            ? { background: accent, color: '#050505' }
            : { background: 'rgba(255,255,255,0.06)', color: '#eee' }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function ToggleRow({ label, hint, icon, checked, onChange, accent }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-start gap-2" style={{ color: accent }}>
        <div className="mt-0.5">{icon}</div>
        <div>
          <div style={{ color: '#eee' }} className="font-semibold">{label}</div>
          {hint && <div className="text-[10px] opacity-50">{hint}</div>}
        </div>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className="shrink-0 rounded-full relative transition"
        style={{ background: checked ? accent : 'rgba(255,255,255,0.15)', height: 22, width: 40 }}
      >
        <div
          className="absolute top-0.5 rounded-full transition-all"
          style={{ width: 18, height: 18, background: checked ? '#050505' : '#ccc', left: checked ? 20 : 2 }}
        />
      </button>
    </div>
  );
}