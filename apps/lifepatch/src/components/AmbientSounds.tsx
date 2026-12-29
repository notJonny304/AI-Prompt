import { useState, useEffect, useRef, useCallback } from 'react';
import { Volume2, VolumeX, Timer, Save, Trash2, Play, Square, Headphones } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

type SoundType = 'rain' | 'ocean' | 'fire' | 'wind' | 'forest' | 'cafe' | 'thunder' | 'stream' | 'crickets' | 'train';

const SOUNDS: { id: SoundType; label: string; emoji: string; hue: number }[] = [
  { id: 'rain', label: 'Rain', emoji: '🌧️', hue: 210 },
  { id: 'ocean', label: 'Ocean', emoji: '🌊', hue: 190 },
  { id: 'fire', label: 'Fireplace', emoji: '🔥', hue: 25 },
  { id: 'wind', label: 'Wind', emoji: '💨', hue: 215 },
  { id: 'forest', label: 'Forest', emoji: '🌲', hue: 150 },
  { id: 'cafe', label: 'Café', emoji: '☕', hue: 35 },
  { id: 'thunder', label: 'Thunder', emoji: '⛈️', hue: 270 },
  { id: 'stream', label: 'Stream', emoji: '🏞️', hue: 175 },
  { id: 'crickets', label: 'Crickets', emoji: '🦗', hue: 85 },
  { id: 'train', label: 'Train', emoji: '🚂', hue: 350 },
];

type AudioGraph = { nodes: AudioNode[]; gain: GainNode };
type SavedMix = { name: string; sounds: SoundType[]; volumes: Record<string, number> };

const BUF_SECS = 2;

function brownNoise(d: Float32Array, coeff: number, amp: number) {
  let prev = 0;
  for (let i = 0; i < d.length; i++) { prev = (prev + coeff * (Math.random() * 2 - 1)) / (1 + coeff); d[i] = prev * amp; }
}

function makeBuf(ctx: AudioContext, channels: number, fill: (d: Float32Array, ch: number, sr: number) => void): AudioBufferSourceNode {
  const len = ctx.sampleRate * BUF_SECS;
  const buf = ctx.createBuffer(channels, len, ctx.sampleRate);
  for (let ch = 0; ch < channels; ch++) fill(buf.getChannelData(ch), ch, ctx.sampleRate);
  const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true; src.start();
  return src;
}

function createRain(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.3;
  const src = makeBuf(ctx, 2, (d) => { brownNoise(d, 0.02, 3.5); for (let i = 0; i < d.length; i++) { if (Math.random() > 0.998) d[i] += (Math.random() - 0.5) * 0.6; } });
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 400;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 8000;
  src.connect(hp).connect(lp).connect(gain);
  return { nodes: [src], gain };
}
function createOcean(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.35;
  const src = makeBuf(ctx, 2, (d, ch, sr) => { brownNoise(d, 0.02, 3.0); for (let i = 0; i < d.length; i++) { const wave = Math.sin(i / (sr * 4.2 + ch * 200)) * 0.5 + 0.5; d[i] *= 0.3 + 0.7 * wave; if (wave > 0.7) d[i] += (Math.random() - 0.5) * 0.1 * (wave - 0.7) * 4; } });
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200; lp.Q.value = 0.3;
  src.connect(lp).connect(gain);
  return { nodes: [src], gain };
}
function createFire(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.3;
  const src = makeBuf(ctx, 2, (d, _ch, sr) => { brownNoise(d, 0.015, 2.5); for (let i = 0; i < d.length; i++) { const r = Math.random(); if (r > 0.997) d[i] += (Math.random() - 0.5) * (r > 0.999 ? 1.2 : 0.4); d[i] *= 0.7 + 0.3 * (Math.sin(i / (sr * 2.5)) * 0.5 + 0.5); } });
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.4;
  src.connect(bp).connect(gain);
  const rum = makeBuf(ctx, 1, (d) => { brownNoise(d, 0.01, 2); });
  const rlp = ctx.createBiquadFilter(); rlp.type = 'lowpass'; rlp.frequency.value = 300;
  const rg = ctx.createGain(); rg.gain.value = 0.15;
  rum.connect(rlp).connect(rg).connect(gain);
  return { nodes: [src, rum], gain };
}
function createWind(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.3;
  const src = makeBuf(ctx, 2, (d, _ch, sr) => { brownNoise(d, 0.025, 4.0); for (let i = 0; i < d.length; i++) { const t = i / sr; const gust = Math.sin(t / 2.3 * Math.PI * 2) * 0.3 + Math.sin(t / 0.8 * Math.PI * 2) * 0.15 + Math.sin(t / 5.7 * Math.PI * 2) * 0.25; d[i] *= 0.3 + 0.7 * ((gust + 0.7) / 1.4); } });
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 600; bp.Q.value = 0.3;
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.15;
  const lg = ctx.createGain(); lg.gain.value = 400;
  lfo.connect(lg).connect(bp.frequency); lfo.start();
  src.connect(bp).connect(gain);
  return { nodes: [src, lfo], gain };
}
function createForest(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.25;
  const src = makeBuf(ctx, 2, (d, ch, sr) => { brownNoise(d, 0.012, 2); for (let i = 0; i < d.length; i++) { d[i] *= 0.5 + 0.5 * Math.sin(i / (sr * 3.5 + ch * 500)); if (Math.random() > 0.9998) { const t = i / sr; d[i] += Math.sin(t * 3000 * Math.PI * 2) * 0.08; } } });
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 800;
  src.connect(hp).connect(gain);
  return { nodes: [src], gain };
}
function createCafe(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.2;
  const src = makeBuf(ctx, 2, (d, _ch, sr) => { brownNoise(d, 0.018, 2.5); for (let i = 0; i < d.length; i++) { if (Math.random() > 0.998) d[i] += Math.sin(i / sr * 200 * Math.PI * 2) * 0.06; if (Math.random() > 0.9998) d[i] += Math.sin(i / sr * 5000 * Math.PI * 2) * 0.08; } });
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1000; bp.Q.value = 0.5;
  src.connect(bp).connect(gain);
  return { nodes: [src], gain };
}
function createThunder(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.35;
  const src = makeBuf(ctx, 2, (d) => { brownNoise(d, 0.02, 2); for (let i = 0; i < d.length; i++) { if (Math.random() > 0.9999) d[i] += (Math.random() - 0.5) * 1.5; } });
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
  src.connect(lp).connect(gain);
  return { nodes: [src], gain };
}
function createStream(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.25;
  const src = makeBuf(ctx, 2, (d, _ch, sr) => { brownNoise(d, 0.022, 3); for (let i = 0; i < d.length; i++) { const t = i / sr; d[i] += Math.sin(t * 180 + Math.sin(t * 37) * 4) * 0.02; if (Math.random() > 0.9997) d[i] += (Math.random() - 0.5) * 0.15; } });
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500; bp.Q.value = 0.5;
  src.connect(bp).connect(gain);
  return { nodes: [src], gain };
}
function createCrickets(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.2;
  const src = makeBuf(ctx, 2, (d, ch, sr) => {
    brownNoise(d, 0.005, 0.6);
    const crickets = [
      { freq: 4200 + ch * 150, trillHz: 28, onDur: 0.35, offDur: 0.6, phase: 0.0, amp: 0.05 },
      { freq: 4800 + ch * 100, trillHz: 35, onDur: 0.25, offDur: 0.8, phase: 0.4, amp: 0.035 },
      { freq: 3800 + ch * 250, trillHz: 22, onDur: 0.5, offDur: 1.0, phase: 0.7, amp: 0.04 },
      { freq: 5200 + ch * 80,  trillHz: 40, onDur: 0.15, offDur: 1.2, phase: 1.1, amp: 0.025 },
    ];
    for (let i = 0; i < d.length; i++) {
      const t = i / sr;
      for (const c of crickets) {
        const cycle = (t + c.phase) % (c.onDur + c.offDur);
        if (cycle < c.onDur) {
          const trillEnv = (Math.sin(t * c.trillHz * Math.PI * 2) > 0) ? 1 : 0;
          const chirpEnv = cycle < 0.03 ? cycle / 0.03 : cycle > c.onDur - 0.03 ? (c.onDur - cycle) / 0.03 : 1;
          const tone = Math.sin(t * c.freq * Math.PI * 2) * 0.7 + Math.sin(t * c.freq * 2 * Math.PI * 2) * 0.3;
          d[i] += tone * c.amp * trillEnv * chirpEnv;
        }
      }
    }
  });
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2500;
  const peak = ctx.createBiquadFilter(); peak.type = 'peaking'; peak.frequency.value = 4500; peak.gain.value = 4; peak.Q.value = 2;
  src.connect(hp).connect(peak).connect(gain);
  return { nodes: [src], gain };
}
function createTrain(ctx: AudioContext): AudioGraph {
  const gain = ctx.createGain(); gain.gain.value = 0.25;
  const src = makeBuf(ctx, 2, (d, _ch, sr) => { brownNoise(d, 0.02, 2.5); for (let i = 0; i < d.length; i++) { const t = i / sr; const phase = (t * 1.8) % 1; if (phase < 0.015) d[i] += (Math.random() - 0.5) * 0.3; if (phase > 0.12 && phase < 0.135) d[i] += (Math.random() - 0.5) * 0.2; } });
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 800;
  src.connect(lp).connect(gain);
  return { nodes: [src], gain };
}

const CREATORS: Record<SoundType, (ctx: AudioContext) => AudioGraph> = {
  rain: createRain, ocean: createOcean, fire: createFire, wind: createWind,
  forest: createForest, cafe: createCafe, thunder: createThunder, stream: createStream,
  crickets: createCrickets, train: createTrain,
};

const PRESETS = [
  { name: 'Forest Calm', emoji: '🌲', sounds: ['forest', 'stream', 'crickets'] as SoundType[], desc: 'Peaceful woodland' },
  { name: 'Rainy Night', emoji: '🌧️', sounds: ['rain', 'thunder'] as SoundType[], desc: 'Cozy storm' },
  { name: 'Coffee Shop', emoji: '☕', sounds: ['cafe', 'rain'] as SoundType[], desc: 'Busy café vibes' },
  { name: 'Beach Day', emoji: '🏖️', sounds: ['ocean', 'wind'] as SoundType[], desc: 'Seaside escape' },
  { name: 'Cabin Fire', emoji: '🔥', sounds: ['fire', 'rain', 'wind'] as SoundType[], desc: 'Mountain lodge' },
  { name: 'Night Train', emoji: '🚂', sounds: ['train', 'rain'] as SoundType[], desc: 'Rhythmic journey' },
  { name: 'Summer Night', emoji: '🦗', sounds: ['crickets', 'wind', 'forest'] as SoundType[], desc: 'Warm evening' },
  { name: 'Deep Focus', emoji: '🧠', sounds: ['rain', 'cafe'] as SoundType[], desc: 'Concentration' },
];

const TIMER_OPTIONS = [
  { label: '15m', mins: 15 },
  { label: '30m', mins: 30 },
  { label: '45m', mins: 45 },
  { label: '1h', mins: 60 },
  { label: '2h', mins: 120 },
];

function WaveIndicator({ hue }: { hue: number }) {
  return (
    <div className="flex items-end gap-[2px] h-3.5">
      {[0, 1, 2, 3, 4].map(i => (
        <motion.div key={i}
          className="w-[2.5px] rounded-full"
          style={{ backgroundColor: `hsl(${hue}, 75%, 60%)` }}
          animate={{ height: ['3px', '14px', '5px', '11px', '3px'] }}
          transition={{ duration: 0.8 + i * 0.12, repeat: Infinity, ease: 'easeInOut', delay: i * 0.08 }}
        />
      ))}
    </div>
  );
}

function VolumeArc({ value, hue }: { value: number; hue: number }) {
  const r = 28;
  const circ = Math.PI * r;
  const offset = circ - circ * value;
  return (
    <svg className="w-16 h-8 -mb-1" viewBox="0 0 64 32">
      <path d="M 4 30 A 28 28 0 0 1 60 30" fill="none" stroke="currentColor" className="text-border" strokeWidth="3" strokeLinecap="round" />
      <path d="M 4 30 A 28 28 0 0 1 60 30" fill="none" stroke={`hsl(${hue}, 70%, 55%)`} strokeWidth="3" strokeLinecap="round"
        strokeDasharray={circ} strokeDashoffset={offset} style={{ transition: 'stroke-dashoffset 0.15s ease' }} />
    </svg>
  );
}

function formatTime(secs: number) {
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function AmbientSounds() {
  const [active, setActive] = useState<Set<SoundType>>(new Set());
  const [volumes, setVolumes] = useState<Record<SoundType, number>>(() => Object.fromEntries(SOUNDS.map(s => [s.id, 0.5])) as Record<SoundType, number>);
  const [masterVol, setMasterVol] = useState(0.7);
  const [muted, setMuted] = useState(false);
  const [sleepTimer, setSleepTimer] = useState<number | null>(null);
  const [showTimer, setShowTimer] = useState(false);
  const [savedMixes, setSavedMixes] = useState<SavedMix[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-ambient-mixes') || '[]'); } catch { return []; }
  });
  const [saveName, setSaveName] = useState('');
  const [showSave, setShowSave] = useState(false);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<Record<string, AudioGraph>>({});
  const masterRef = useRef<GainNode | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getCtx = useCallback(() => {
    if (!ctxRef.current) {
      const ctx = new AudioContext();
      const master = ctx.createGain(); master.gain.value = masterVol; master.connect(ctx.destination);
      ctxRef.current = ctx; masterRef.current = master;
    }
    return { ctx: ctxRef.current!, master: masterRef.current! };
  }, []);

  const stopGraph = (graph: AudioGraph) => {
    graph.gain.disconnect();
    graph.nodes.forEach(n => { try { if ('stop' in n) (n as AudioBufferSourceNode).stop(); } catch {} });
  };

  const stopAll = useCallback(() => {
    active.forEach(id => { const g = nodesRef.current[id]; if (g) { stopGraph(g); delete nodesRef.current[id]; } });
    setActive(new Set()); setActivePreset(null);
  }, [active]);

  const toggleSound = (id: SoundType) => {
    const next = new Set(active);
    if (next.has(id)) {
      next.delete(id);
      const graph = nodesRef.current[id]; if (graph) { stopGraph(graph); delete nodesRef.current[id]; }
    } else {
      next.add(id);
      const { ctx, master } = getCtx();
      const graph = CREATORS[id](ctx);
      graph.gain.gain.value = volumes[id] * masterVol;
      graph.gain.connect(master);
      nodesRef.current[id] = graph;
    }
    setActive(next); setActivePreset(null);
  };

  const setVolume = (id: SoundType, v: number) => {
    setVolumes(prev => ({ ...prev, [id]: v }));
    const graph = nodesRef.current[id];
    if (graph) graph.gain.gain.linearRampToValueAtTime(v * masterVol, (ctxRef.current?.currentTime ?? 0) + 0.1);
  };

  useEffect(() => {
    if (masterRef.current) masterRef.current.gain.linearRampToValueAtTime(muted ? 0 : masterVol, (ctxRef.current?.currentTime ?? 0) + 0.1);
  }, [masterVol, muted]);

  useEffect(() => () => { try { ctxRef.current?.close(); } catch {} }, []);

  const applyPreset = (soundIds: SoundType[], name: string, customVolumes?: Record<string, number>) => {
    active.forEach(id => { const g = nodesRef.current[id]; if (g) { stopGraph(g); delete nodesRef.current[id]; } });
    const next = new Set<SoundType>();
    const { ctx, master } = getCtx();
    const vols = customVolumes || volumes;
    for (const id of soundIds) {
      next.add(id);
      const graph = CREATORS[id](ctx);
      graph.gain.gain.value = (vols[id] ?? 0.5) * masterVol;
      graph.gain.connect(master);
      nodesRef.current[id] = graph;
    }
    if (customVolumes) setVolumes(prev => ({ ...prev, ...customVolumes }));
    setActive(next); setActivePreset(name);
  };

  const startTimer = (mins: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setSleepTimer(mins * 60); setShowTimer(false);
    timerRef.current = setInterval(() => {
      setSleepTimer(prev => {
        if (prev === null || prev <= 1) { clearInterval(timerRef.current!); timerRef.current = null; return null; }
        return prev - 1;
      });
    }, 1000);
  };
  const cancelTimer = () => { if (timerRef.current) clearInterval(timerRef.current); timerRef.current = null; setSleepTimer(null); };

  useEffect(() => {
    if (sleepTimer !== null && sleepTimer <= 0) stopAll();
  }, [sleepTimer, active.size, stopAll]);
  useEffect(() => () => { if (timerRef.current) clearInterval(timerRef.current); }, []);

  const saveMix = () => {
    if (!saveName.trim() || active.size === 0) return;
    const mix: SavedMix = { name: saveName.trim(), sounds: [...active], volumes: Object.fromEntries([...active].map(id => [id, volumes[id]])) };
    const next = [...savedMixes, mix];
    setSavedMixes(next); localStorage.setItem('lp-ambient-mixes', JSON.stringify(next));
    setSaveName(''); setShowSave(false);
  };
  const deleteMix = (idx: number) => {
    const next = savedMixes.filter((_, i) => i !== idx);
    setSavedMixes(next); localStorage.setItem('lp-ambient-mixes', JSON.stringify(next));
  };

  const totalActive = active.size;

  return (
    <div className="space-y-6">
      {/* Hero header */}
      <div className="relative rounded-2xl overflow-hidden border border-border">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/8 via-transparent to-primary/4" />
        <div className="relative p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                <Headphones className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full transition-colors ${totalActive > 0 ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.5)]' : 'bg-muted-foreground/25'}`} />
                  <span className="text-xs text-muted-foreground font-medium">
                    {totalActive === 0 ? 'Ready to play' : `${totalActive} sound${totalActive > 1 ? 's' : ''} active`}
                    {activePreset && <span className="text-primary ml-1">· {activePreset}</span>}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {/* Timer */}
              <div className="relative">
                <button onClick={() => setShowTimer(!showTimer)}
                  className={`h-9 px-3 rounded-xl border text-xs font-medium transition flex items-center gap-1.5 ${sleepTimer !== null ? 'bg-primary/10 border-primary/30 text-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground'}`}>
                  <Timer className="w-3.5 h-3.5" />
                  {sleepTimer !== null ? <span className="font-mono">{formatTime(sleepTimer)}</span> : 'Timer'}
                </button>
                <AnimatePresence>
                  {showTimer && (
                    <motion.div initial={{ opacity: 0, y: 4, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, scale: 0.95 }}
                      className="absolute top-full right-0 mt-2 bg-card border border-border rounded-xl p-3 shadow-xl z-20 min-w-[180px]">
                      <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest mb-2">Sleep Timer</p>
                      <div className="grid grid-cols-3 gap-1.5">
                        {TIMER_OPTIONS.map(opt => (
                          <button key={opt.mins} onClick={() => startTimer(opt.mins)}
                            className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-muted hover:bg-primary/10 hover:text-primary border border-border transition">
                            {opt.label}
                          </button>
                        ))}
                        {sleepTimer !== null && (
                          <button onClick={cancelTimer} className="px-2.5 py-2 rounded-lg text-xs font-semibold bg-destructive/10 text-destructive border border-destructive/20 hover:bg-destructive/20 transition col-span-3">
                            Cancel
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
              {totalActive > 0 && (
                <button onClick={stopAll} className="h-9 px-3 rounded-xl bg-destructive/10 border border-destructive/20 text-destructive hover:bg-destructive/20 transition text-xs font-medium flex items-center gap-1.5">
                  <Square className="w-3.5 h-3.5" /> Stop
                </button>
              )}
            </div>
          </div>

          {/* Master volume */}
          <div className="flex items-center gap-3 bg-card/60 backdrop-blur-sm rounded-xl border border-border/60 p-3">
            <button onClick={() => setMuted(!muted)} className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-foreground hover:bg-muted/80 transition shrink-0">
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <div className="flex-1 relative h-2 bg-muted rounded-full overflow-hidden">
              <motion.div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-primary/70 to-primary" style={{ width: `${masterVol * 100}%` }}
                layout transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
              <input type="range" min={0} max={1} step={0.01} value={masterVol} onChange={e => setMasterVol(+e.target.value)}
                className="absolute inset-0 w-full opacity-0 cursor-pointer" />
            </div>
            <span className="text-xs font-mono text-muted-foreground w-9 text-right tabular-nums">{Math.round(masterVol * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Sound cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        {SOUNDS.map(s => {
          const isActive = active.has(s.id);
          const hsl = (l: number, a: number) => `hsla(${s.hue}, 70%, ${l}%, ${a})`;
          return (
            <motion.div key={s.id} whileTap={{ scale: 0.97 }}
              className="rounded-xl border overflow-hidden transition-all duration-300"
              style={{
                borderColor: isActive ? hsl(55, 0.4) : undefined,
                boxShadow: isActive ? `0 4px 20px ${hsl(50, 0.12)}, inset 0 1px 0 ${hsl(80, 0.06)}` : undefined,
                background: isActive ? `linear-gradient(135deg, ${hsl(50, 0.12)}, ${hsl(40, 0.04)})` : undefined,
              }}>
              <button onClick={() => toggleSound(s.id)}
                className={`w-full p-3 text-center transition-all ${!isActive ? 'hover:bg-muted/40 border-border' : ''}`}
                style={!isActive ? { borderColor: 'var(--border)' } : undefined}>
                <div className="flex flex-col items-center gap-1.5">
                  <span className={`text-2xl transition-transform duration-300 ${isActive ? 'scale-110' : ''}`}>{s.emoji}</span>
                  {isActive && <WaveIndicator hue={s.hue} />}
                  <span className="text-[11px] font-semibold transition-colors"
                    style={{ color: isActive ? `hsl(${s.hue}, 70%, 60%)` : undefined }}>
                    {s.label}
                  </span>
                </div>
              </button>
              <AnimatePresence>
                {isActive && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                    className="overflow-hidden">
                    <div className="flex flex-col items-center pb-3 px-3 gap-1">
                      <VolumeArc value={volumes[s.id]} hue={s.hue} />
                      <input type="range" min={0} max={1} step={0.01} value={volumes[s.id]}
                        onChange={e => setVolume(s.id, +e.target.value)}
                        className="w-full h-1.5 accent-primary" style={{ accentColor: `hsl(${s.hue}, 70%, 55%)` }} />
                      <span className="text-[10px] font-mono tabular-nums" style={{ color: `hsl(${s.hue}, 50%, 55%)` }}>
                        {Math.round(volumes[s.id] * 100)}%
                      </span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Presets */}
      <div className="space-y-3">
        <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Scenes</p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {PRESETS.map(p => {
            const isAct = activePreset === p.name;
            return (
              <motion.button key={p.name} whileTap={{ scale: 0.97 }}
                onClick={() => isAct ? stopAll() : applyPreset(p.sounds, p.name)}
                className={`rounded-xl border p-3.5 text-left transition-all ${isAct ? 'border-primary/40 bg-primary/5 shadow-lg shadow-primary/5' : 'border-border hover:border-primary/20 hover:bg-muted/30'}`}>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-lg">{p.emoji}</span>
                  {isAct && <Play className="w-3 h-3 text-primary fill-primary" />}
                </div>
                <p className={`text-xs font-bold ${isAct ? 'text-primary' : 'text-foreground'}`}>{p.name}</p>
                <p className="text-[10px] text-muted-foreground mt-0.5">{p.desc}</p>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Saved mixes */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">My Mixes</p>
          {totalActive > 0 && (
            <button onClick={() => setShowSave(!showSave)}
              className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1 font-medium">
              <Save className="w-3 h-3" /> Save Current
            </button>
          )}
        </div>

        <AnimatePresence>
          {showSave && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden">
              <div className="flex gap-2">
                <input value={saveName} onChange={e => setSaveName(e.target.value)} onKeyDown={e => e.key === 'Enter' && saveMix()}
                  placeholder="Mix name…"
                  className="flex-1 rounded-xl bg-muted border border-border px-3.5 py-2.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
                <button onClick={saveMix} disabled={!saveName.trim()}
                  className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition disabled:opacity-40">
                  Save
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {savedMixes.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {savedMixes.map((mix, idx) => (
              <div key={idx} className="rounded-xl border border-border p-3.5 group hover:border-primary/20 transition bg-card/40">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-bold truncate">{mix.name}</p>
                  <button onClick={() => deleteMix(idx)} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex gap-1 mb-2.5">
                  {mix.sounds.map(id => {
                    const s = SOUNDS.find(x => x.id === id);
                    return s ? <span key={id} className="text-sm" title={s.label}>{s.emoji}</span> : null;
                  })}
                </div>
                <button onClick={() => applyPreset(mix.sounds, mix.name, mix.volumes as Record<SoundType, number>)}
                  className="w-full py-2 rounded-lg bg-muted/60 text-xs font-semibold text-muted-foreground hover:text-primary hover:bg-primary/5 transition flex items-center justify-center gap-1.5">
                  <Play className="w-3 h-3" /> Play
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-muted-foreground/50 italic">No saved mixes yet — start playing sounds and save your favorites.</p>
        )}
      </div>
    </div>
  );
}
