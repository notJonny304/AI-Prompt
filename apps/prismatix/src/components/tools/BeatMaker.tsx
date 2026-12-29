import { useEffect, useRef, useState } from 'react';
import { Play, Square, Shuffle, Trash2, Download } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { audio, drum, note, makeFx, wav, DEFAULT_SYNTH, type Drum, type SynthOpts } from './music/audio';

const DRUMS: Drum[] = ['kick', 'snare', 'clap', 'hat', 'openhat', 'tom', 'rim', 'cowbell'];
const SCALES: Record<string, number[]> = { 'Minor': [0, 2, 3, 5, 7, 8, 10], 'Major': [0, 2, 4, 5, 7, 9, 11], 'Pentatonic': [0, 3, 5, 7, 10], 'Dorian': [0, 2, 3, 5, 7, 9, 10], 'Phrygian': [0, 1, 3, 5, 7, 8, 10] };
const ROOTS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const STEPS = 16, ROWS = 12;
const BASS: SynthOpts = { ...DEFAULT_SYNTH, wave: 'square', cutoff: 700, res: 8, sustain: .7, release: .1, vol: .3 };
const LEAD: SynthOpts = { ...DEFAULT_SYNTH, wave: 'sawtooth', cutoff: 3000, attack: .02, release: .25, vol: .2 };

const empty = (r: number) => Array.from({ length: r }, () => Array(STEPS).fill(false));
const PRESETS: Record<string, () => { d: boolean[][] }> = {
  'Four on the floor': () => ({ d: DRUMS.map((k) => Array.from({ length: STEPS }, (_, i) => k === 'kick' ? i % 4 === 0 : k === 'clap' ? i % 8 === 4 : k === 'hat' ? i % 2 === 1 : k === 'openhat' ? i % 4 === 2 : false)) }),
  'Boom bap': () => ({ d: DRUMS.map(k => Array.from({ length: STEPS }, (_, i) => k === 'kick' ? [0, 7, 10].includes(i) : k === 'snare' ? i === 4 || i === 12 : k === 'hat' ? i % 2 === 0 : false)) }),
  'Trap': () => ({ d: DRUMS.map(k => Array.from({ length: STEPS }, (_, i) => k === 'kick' ? [0, 6, 11].includes(i) : k === 'clap' ? i === 8 : k === 'hat' ? true : k === 'rim' ? i === 14 : false)) }),
  'Breakbeat': () => ({ d: DRUMS.map(k => Array.from({ length: STEPS }, (_, i) => k === 'kick' ? [0, 10].includes(i) : k === 'snare' ? [4, 12, 15].includes(i) : k === 'hat' ? i % 2 === 0 : k === 'tom' ? i === 7 : false)) }),
};

export default function BeatMaker() {
  const [bpm, setBpm] = useState(112); const [swing, setSwing] = useState(0);
  const [drums, setDrums] = useState<boolean[][]>(() => PRESETS['Four on the floor']().d);
  const [bass, setBass] = useState<boolean[][]>(() => { const g = empty(ROWS); [0, 3, 6, 8, 11, 14].forEach((s, i) => { g[[0, 0, 4, 2, 0, 3][i]][s] = true; }); return g; });
  const [lead, setLead] = useState<boolean[][]>(() => empty(ROWS));
  const [tab, setTab] = useState<'drums' | 'bass' | 'lead'>('drums');
  const [root, setRoot] = useState(9); const [scale, setScale] = useState('Minor');
  const [mutes, setMutes] = useState<Record<string, boolean>>({}); const [vols, setVols] = useState({ drums: 1, bass: .9, lead: .8 });
  const [delayMix, setDelay] = useState(.2); const [verb, setVerb] = useState(.25);
  const [playing, setPlaying] = useState(false); const [step, setStep] = useState(-1);
  const st = useRef({ drums, bass, lead, bpm, swing, root, scale, mutes, vols }); st.current = { drums, bass, lead, bpm, swing, root, scale, mutes, vols };
  const vis = useRef<HTMLCanvasElement>(null);

  const pitch = (row: number, base: number) => { const sc = SCALES[st.current.scale]; const r = ROWS - 1 - row; return base + st.current.root + sc[r % sc.length] + 12 * Math.floor(r / sc.length); };
  const schedule = (c: BaseAudioContext, out: AudioNode, s: number, t: number) => {
    const S = st.current, len = 60 / S.bpm / 4;
    const dg = c.createGain(); dg.gain.value = S.vols.drums; dg.connect(out);
    S.drums.forEach((row, r) => { if (row[s] && !S.mutes[DRUMS[r]]) drum(c, dg, DRUMS[r], t); });
    S.bass.forEach((row, r) => { if (row[s] && !S.mutes.bass) note(c, out, pitch(r, 33), t, len * .9, { ...BASS, vol: BASS.vol * S.vols.bass }); });
    S.lead.forEach((row, r) => { if (row[s] && !S.mutes.lead) note(c, out, pitch(r, 57), t, len * .9, { ...LEAD, vol: LEAD.vol * S.vols.lead }); });
  };

  useEffect(() => {
    if (!playing) return; const { ctx, out } = audio(); const fx = makeFx(ctx, out, delayMix, verb);
    let next = ctx.currentTime + .05, s = 0; const timers: number[] = [];
    const tick = () => {
      while (next < ctx.currentTime + .12) {
        const len = 60 / st.current.bpm / 4; const sw = s % 2 ? len * st.current.swing / 100 * .5 : 0;
        schedule(ctx, fx, s, next + sw); const cur = s, delay = (next - ctx.currentTime) * 1000; timers.push(window.setTimeout(() => setStep(cur), delay));
        next += len; s = (s + 1) % STEPS;
      }
    };
    const id = setInterval(tick, 25); tick();
    return () => { clearInterval(id); timers.forEach(clearTimeout); setStep(-1); setTimeout(() => fx.disconnect(), 3000); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, delayMix, verb]);

  useEffect(() => {
    let raf = 0; const { analyser } = audio(); const d = new Uint8Array(analyser.frequencyBinCount);
    const f = () => { const c = vis.current; if (c) { const x = c.getContext('2d')!; analyser.getByteFrequencyData(d); x.clearRect(0, 0, c.width, c.height); const n = 64; for (let i = 0; i < n; i++) { const v = d[i * 3] / 255; x.fillStyle = `hsl(${250 + i * 2},90%,${50 + v * 20}%)`; x.fillRect(i * c.width / n, c.height * (1 - v), c.width / n - 2, c.height * v); } } raf = requestAnimationFrame(f); };
    f(); return () => cancelAnimationFrame(raf);
  }, []);

  const grid = tab === 'drums' ? drums : tab === 'bass' ? bass : lead;
  const setGrid = tab === 'drums' ? setDrums : tab === 'bass' ? setBass : setLead;
  const toggle = (r: number, c: number) => {
    setGrid(g => g.map((row, i) => i === r ? row.map((v, j) => j === c ? !v : v) : row));
    const { ctx, out } = audio(); if (tab === 'drums') drum(ctx, out, DRUMS[r], ctx.currentTime); else note(ctx, out, pitch(r, tab === 'bass' ? 33 : 57), ctx.currentTime, .15, tab === 'bass' ? BASS : LEAD);
  };
  const randomize = () => setGrid(g => g.map((row, r) => row.map((_, c) => tab === 'drums' ? Math.random() < [.3, .15, .1, .5, .1, .08, .08, .05][r] && (r !== 0 || c % 2 === 0) : Math.random() < .07)));
  const exportWav = async () => {
    const bars = 4, len = 60 / bpm / 4, dur = len * STEPS * bars + 2, c = new OfflineAudioContext(2, Math.ceil(44100 * dur), 44100);
    const fx = makeFx(c, c.destination, delayMix, verb); for (let b = 0; b < bars; b++) for (let s = 0; s < STEPS; s++) schedule(c, fx, s, (b * STEPS + s) * len + (s % 2 ? len * swing / 200 : 0));
    const buf = await c.startRendering(); const a = document.createElement('a'); a.href = URL.createObjectURL(wav(buf)); a.download = 'prismatix-beat.wav'; a.click();
  };
  const labels = tab === 'drums' ? DRUMS : Array.from({ length: ROWS }, (_, r) => { const m = pitch(r, tab === 'bass' ? 33 : 57); return ROOTS[m % 12] + Math.floor(m / 12 - 1); });
  const color = tab === 'drums' ? 'bg-primary' : tab === 'bass' ? 'bg-[#2ef2c4]' : 'bg-[#ff5fa2]';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setPlaying(p => !p)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">{playing ? <Square size={14} /> : <Play size={14} />}{playing ? 'Stop' : 'Play'}</button>
        <label className="flex items-center gap-1.5 text-xs">BPM <input type="number" min={60} max={200} value={bpm} onChange={e => setBpm(Math.min(200, Math.max(60, +e.target.value)))} className="w-16 rounded border border-border bg-transparent px-1.5 py-1" /></label>
        <label className="flex items-center gap-1.5 text-xs">Swing <input type="range" min={0} max={60} value={swing} onChange={e => setSwing(+e.target.value)} className="w-20 accent-[hsl(var(--primary))]" /></label>
        <select value={root} onChange={e => setRoot(+e.target.value)} className="rounded border border-border bg-card px-1.5 py-1 text-xs">{ROOTS.map((r, i) => <option key={r} value={i}>{r}</option>)}</select>
        <select value={scale} onChange={e => setScale(e.target.value)} className="rounded border border-border bg-card px-1.5 py-1 text-xs">{Object.keys(SCALES).map(s => <option key={s}>{s}</option>)}</select>
        <select value="" onChange={e => e.target.value && setDrums(PRESETS[e.target.value]().d)} className="rounded border border-border bg-card px-1.5 py-1 text-xs"><option value="">Drum preset…</option>{Object.keys(PRESETS).map(p => <option key={p}>{p}</option>)}</select>
        <button onClick={exportWav} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs"><Download size={13} /> Export WAV (4 bars)</button>
      </div>
      <canvas ref={vis} width={800} height={60} className="h-14 w-full rounded-lg border border-border bg-black/40" />
      <div className="flex flex-wrap items-center gap-2">
        {(['drums', 'bass', 'lead'] as const).map(t => <button key={t} onClick={() => setTab(t)} className={cn('rounded-lg border px-4 py-1.5 text-sm capitalize', tab === t ? 'border-primary bg-primary/15 text-primary' : 'border-border')}>{t}</button>)}
        <label className="flex items-center gap-1 text-xs text-muted-foreground">Vol <input type="range" min={0} max={1.5} step={.05} value={vols[tab]} onChange={e => setVols(v => ({ ...v, [tab]: +e.target.value }))} className="w-20 accent-[hsl(var(--primary))]" /></label>
        {tab !== 'drums' && <button onClick={() => setMutes(m => ({ ...m, [tab]: !m[tab] }))} className={cn('rounded border px-2 py-1 text-xs', mutes[tab] ? 'border-destructive text-destructive' : 'border-border')}>{mutes[tab] ? 'Muted' : 'Mute'}</button>}
        <button onClick={randomize} className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs"><Shuffle size={12} /> Randomize</button>
        <button onClick={() => setGrid(empty(grid.length))} className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-xs"><Trash2 size={12} /> Clear</button>
      </div>
      <div className="overflow-x-auto">
        <div className="min-w-[640px] space-y-1">
          {grid.map((row, r) => (
            <div key={r} className="flex items-center gap-1">
              <button onClick={() => tab === 'drums' && setMutes(m => ({ ...m, [DRUMS[r]]: !m[DRUMS[r]] }))} className={cn('w-16 shrink-0 truncate text-left font-mono text-[11px]', tab === 'drums' && mutes[DRUMS[r]] ? 'text-muted-foreground line-through' : 'text-muted-foreground')}>{labels[r]}</button>
              {row.map((on, c) => <button key={c} onClick={() => toggle(r, c)} className={cn('h-7 flex-1 rounded-[5px] border transition-all', on ? `${color} border-transparent shadow-[0_0_10px_hsl(var(--primary)/.5)]` : c % 4 === 0 ? 'border-border bg-muted/60' : 'border-border bg-muted/25', step === c && 'scale-y-110 brightness-150 ring-1 ring-white/50')} />)}
            </div>))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-xs text-muted-foreground">Echo {Math.round(delayMix * 100)}%<input type="range" min={0} max={.7} step={.05} value={delayMix} onChange={e => setDelay(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
        <label className="text-xs text-muted-foreground">Reverb {Math.round(verb * 100)}%<input type="range" min={0} max={.8} step={.05} value={verb} onChange={e => setVerb(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
      </div>
    </div>
  );
}
