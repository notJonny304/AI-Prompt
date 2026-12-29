import { useState, useRef, useCallback, useEffect } from 'react';
import { Play, Square, Palette, Activity } from 'lucide-react';

const WAVES = ['sine', 'square', 'sawtooth', 'triangle'] as const;
const PALETTES = [
  { name: 'Neon Cyber', color: '#00ffcc', glow: 'rgba(0, 255, 204, 0.4)' },
  { name: 'Sunset Vibe', color: '#ff5500', glow: 'rgba(255, 85, 0, 0.4)' },
  { name: 'Matrix', color: '#00ff22', glow: 'rgba(0, 255, 34, 0.4)' },
  { name: 'Royal Gold', color: '#ffcc00', glow: 'rgba(255, 204, 0, 0.4)' },
];

function drawWave(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  waveType: string, freq: number, volume: number,
  time: number, color: string, glow: string
) {
  ctx.clearRect(0, 0, w, h);

  // Background grid
  ctx.strokeStyle = 'rgba(255,255,255,0.03)';
  ctx.lineWidth = 1;
  for (let x = 0; x < w; x += 40) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = 0; y < h; y += 40) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  // Center line
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

  const amp = volume * h * 0.35;
  const cycles = freq / 60;
  const points: [number, number][] = [];

  for (let x = 0; x < w; x++) {
    const t = (x / w) * Math.PI * 2 * cycles + time;
    let y = 0;
    if (waveType === 'sine') y = Math.sin(t);
    else if (waveType === 'square') y = Math.sin(t) > 0 ? 1 : -1;
    else if (waveType === 'sawtooth') y = ((t % (Math.PI * 2)) / Math.PI - 1);
    else if (waveType === 'triangle') y = Math.asin(Math.sin(t)) / (Math.PI / 2);
    points.push([x, h / 2 - y * amp]);
  }

  // Glow layer
  ctx.shadowColor = glow;
  ctx.shadowBlur = 20;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.stroke();

  // Sharp layer on top
  ctx.shadowBlur = 0;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  points.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y));
  ctx.stroke();

  // Particle dots every ~12px
  ctx.fillStyle = color;
  for (let i = 0; i < points.length; i += 12) {
    const [px, py] = points[i];
    ctx.beginPath();
    ctx.arc(px, py, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function WaveformGen3D() {
  const [waveType, setWaveType] = useState<OscillatorType>('sine');
  const [freq, setFreq] = useState(440);
  const [volume, setVolume] = useState(0.3);
  const [playing, setPlaying] = useState(false);
  const [paletteIndex, setPaletteIndex] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const animRef = useRef(0);
  const timeRef = useRef(0);

  const palette = PALETTES[paletteIndex];

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let running = true;
    const tick = () => {
      if (!running) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * devicePixelRatio;
      canvas.height = rect.height * devicePixelRatio;
      ctx.scale(devicePixelRatio, devicePixelRatio);
      timeRef.current += playing ? 0.08 : 0.02;
      drawWave(ctx, rect.width, rect.height, waveType, freq, volume, timeRef.current, palette.color, palette.glow);
      animRef.current = requestAnimationFrame(tick);
    };
    tick();
    return () => { running = false; cancelAnimationFrame(animRef.current); };
  }, [waveType, freq, volume, playing, palette]);

  const start = useCallback(() => {
    if (playing) return;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = waveType;
    osc.frequency.value = freq;
    gain.gain.value = volume;
    osc.connect(gain).connect(ctx.destination);
    osc.start();
    ctxRef.current = ctx;
    oscRef.current = osc;
    gainRef.current = gain;
    setPlaying(true);
  }, [waveType, freq, volume, playing]);

  const stop = useCallback(() => {
    oscRef.current?.stop();
    try { ctxRef.current?.close(); } catch {}
    oscRef.current = null;
    ctxRef.current = null;
    gainRef.current = null;
    setPlaying(false);
  }, []);

  const updateFreq = (f: number) => {
    setFreq(f);
    if (oscRef.current) oscRef.current.frequency.value = f;
  };

  const updateVol = (v: number) => {
    setVolume(v);
    if (gainRef.current) gainRef.current.gain.value = v;
  };

  const notes = [['C', 261.63], ['D', 293.66], ['E', 329.63], ['F', 349.23], ['G', 392], ['A', 440], ['B', 493.88]] as const;

  return (
    <div className="p-6 max-w-xl mx-auto rounded-2xl border border-border bg-[#07070c] text-foreground space-y-6 shadow-2xl">
      <div className="flex items-center justify-between border-b border-border/40 pb-3">
        <div className="flex items-center gap-2 font-bold text-sm tracking-wider uppercase text-primary">
          <Activity className="w-4 h-4 animate-pulse" /> Spatial Synth <span className="text-xs px-2 py-0.5 rounded-md bg-zinc-800 text-zinc-400 font-normal">v2.0</span>
        </div>
        <div className="flex gap-1">
          {WAVES.map(w => (
            <button key={w} onClick={() => { setWaveType(w); if (oscRef.current) oscRef.current.type = w; }}
              className={`px-2.5 py-1 rounded-md text-[10px] font-medium border transition capitalize ${w === waveType ? 'border-primary bg-primary/20 text-primary' : 'border-border/60 text-muted-foreground hover:text-foreground'}`}>
              {w}
            </button>
          ))}
        </div>
      </div>

      {/* Waveform Canvas */}
      <div className="rounded-xl border border-border/80 bg-black/60 h-64 relative overflow-hidden shadow-inner">
        <canvas ref={canvasRef} className="w-full h-full" />
        <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-md bg-black/50 backdrop-blur border border-white/10 text-[10px] font-mono text-muted-foreground pointer-events-none">
          {waveType} · {freq} Hz · {Math.round(volume * 200)}%
        </div>
      </div>

      {/* Palette + Controls */}
      <div className="space-y-4 bg-white/[0.02] p-4 rounded-xl border border-border/40">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground mb-2">
          <Palette className="w-3.5 h-3.5" /> Color Themes
        </div>
        <div className="flex gap-2">
          {PALETTES.map((p, idx) => (
            <button key={p.name} onClick={() => setPaletteIndex(idx)}
              className={`flex-1 py-1.5 px-2 rounded-lg text-[10px] font-medium border transition flex items-center justify-center gap-1.5 ${paletteIndex === idx ? 'border-primary bg-primary/10 text-primary' : 'border-border/50 text-muted-foreground hover:text-foreground'}`}>
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
              {p.name}
            </button>
          ))}
        </div>

        <div className="space-y-2 pt-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20">Frequency</span>
            <input type="range" min={20} max={2000} value={freq} onChange={e => updateFreq(+e.target.value)} className="flex-1 accent-primary h-1 bg-secondary rounded-lg cursor-pointer" />
            <span className="text-[11px] font-mono text-primary w-16 text-right">{freq} Hz</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-muted-foreground w-20">Volume</span>
            <input type="range" min={0} max={0.5} step={0.01} value={volume} onChange={e => updateVol(+e.target.value)} className="flex-1 accent-primary h-1 bg-secondary rounded-lg cursor-pointer" />
            <span className="text-[11px] font-mono text-primary w-16 text-right">{Math.round(volume * 200)}%</span>
          </div>
        </div>
      </div>

      {/* Note Matrix & Play */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex gap-1">
          {notes.map(([name, f]) => (
            <button key={name} onClick={() => updateFreq(f)} className={`w-8 h-8 rounded-lg border text-[11px] font-bold transition ${Math.abs(freq - f) < 5 ? 'border-primary bg-primary/20 text-primary' : 'border-border/60 text-muted-foreground hover:text-foreground hover:bg-white/5'}`}>
              {name}
            </button>
          ))}
        </div>
        <button onClick={playing ? stop : start} className={`px-6 py-2.5 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg ${playing ? 'bg-red-500/20 text-red-400 border border-red-500/40 hover:bg-red-500/30' : 'bg-primary text-primary-foreground hover:brightness-110'}`}>
          {playing ? <><Square className="w-3.5 h-3.5 fill-current" /> Stop</> : <><Play className="w-3.5 h-3.5 fill-current" /> Play Audio</>}
        </button>
      </div>
    </div>
  );
}
