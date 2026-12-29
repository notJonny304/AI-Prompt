import { useEffect, useRef, useState } from 'react';
import { Circle, Square, Play, Download } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { audio, note, makeFx, wav, DEFAULT_SYNTH, type SynthOpts } from './music/audio';

const KEYS = 'awsedftgyhujkolp;';
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const PRESETS: Record<string, Partial<SynthOpts>> = {
  'Super saw': { wave: 'sawtooth', detune: 18, cutoff: 3200, attack: .02, release: .4 },
  'Warm pad': { wave: 'triangle', detune: 12, cutoff: 1400, attack: .6, decay: .5, sustain: .8, release: 1.4 },
  'Pluck': { wave: 'square', detune: 4, cutoff: 900, attack: .002, decay: .18, sustain: 0, release: .2, res: 10 },
  'Retro chip': { wave: 'square', detune: 0, cutoff: 8000, attack: 0, decay: .05, sustain: .6, release: .05 },
  'Soft bell': { wave: 'sine', detune: 3, cutoff: 6000, attack: .001, decay: .8, sustain: 0, release: .9 },
};
type Ev = { midi: number; t: number; len: number };

export default function SynthKeys() {
  const [o, setO] = useState<SynthOpts>({ ...DEFAULT_SYNTH });
  const [oct, setOct] = useState(4); const [held, setHeld] = useState<Set<number>>(new Set());
  const [echo, setEcho] = useState(.25); const [verb, setVerb] = useState(.3); const [arp, setArp] = useState(false);
  const [rec, setRec] = useState(false); const [take, setTake] = useState<Ev[]>([]);
  const voices = useRef(new Map<number, { stop: (t: number) => void; t0: number }>());
  const recStart = useRef(0); const fx = useRef<AudioNode | null>(null); const scope = useRef<HTMLCanvasElement>(null);
  const oRef = useRef(o); oRef.current = o;

  useEffect(() => { const { ctx, out } = audio(); const n = makeFx(ctx, out, echo, verb); fx.current = n; return () => { setTimeout(() => n.disconnect(), 2000); }; }, [echo, verb]);
  const on = (m: number) => { if (voices.current.has(m)) return; const { ctx } = audio(); voices.current.set(m, { ...note(ctx, fx.current!, m, ctx.currentTime, 30, oRef.current), t0: ctx.currentTime }); setHeld(h => new Set(h).add(m)); };
  const off = (m: number) => { const v = voices.current.get(m); if (!v) return; const { ctx } = audio(); v.stop(ctx.currentTime); voices.current.delete(m); setHeld(h => { const n = new Set(h); n.delete(m); return n; }); if (rec) setTake(tk => [...tk, { midi: m, t: v.t0 - recStart.current, len: ctx.currentTime - v.t0 }]); };

  useEffect(() => {
    const base = 12 * (oct + 1);
    const d = (e: KeyboardEvent) => { if (e.repeat || (e.target as HTMLElement).tagName === 'INPUT') return; if (e.key === 'z') setOct(x => Math.max(1, x - 1)); if (e.key === 'x') setOct(x => Math.min(7, x + 1)); const i = KEYS.indexOf(e.key.toLowerCase()); if (i > -1) on(base + i); };
    const u = (e: KeyboardEvent) => { const i = KEYS.indexOf(e.key.toLowerCase()); if (i > -1) off(base + i); };
    addEventListener('keydown', d); addEventListener('keyup', u); return () => { removeEventListener('keydown', d); removeEventListener('keyup', u); };
  });
  useEffect(() => {
    if (!arp || held.size === 0) return; const notes = [...held].sort((a, b) => a - b); let i = 0; const { ctx } = audio();
    const id = setInterval(() => { note(ctx, fx.current!, notes[i % notes.length] + (Math.floor(i / notes.length) % 2) * 12, ctx.currentTime, .1, { ...oRef.current, release: .1 }); i++; }, 120);
    return () => clearInterval(id);
  }, [arp, held]);
  useEffect(() => {
    let raf = 0; const { analyser } = audio(); const d = new Uint8Array(analyser.fftSize);
    const f = () => { const c = scope.current; if (c) { const x = c.getContext('2d')!; analyser.getByteTimeDomainData(d); x.fillStyle = 'rgba(8,8,14,.35)'; x.fillRect(0, 0, c.width, c.height); x.strokeStyle = '#2ef2c4'; x.lineWidth = 2; x.shadowBlur = 10; x.shadowColor = '#2ef2c4'; x.beginPath(); for (let i = 0; i < d.length; i++) { const px = i / d.length * c.width, py = d[i] / 255 * c.height; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); } raf = requestAnimationFrame(f); };
    f(); return () => cancelAnimationFrame(raf);
  }, []);

  const playTake = () => { const { ctx } = audio(); const t0 = ctx.currentTime + .05; take.forEach(e => note(ctx, fx.current!, e.midi, t0 + e.t, e.len, o)); };
  const exportTake = async () => { if (!take.length) return; const dur = Math.max(...take.map(e => e.t + e.len)) + 2; const c = new OfflineAudioContext(2, Math.ceil(44100 * dur), 44100); const n = makeFx(c, c.destination, echo, verb); take.forEach(e => note(c, n, e.midi, e.t, e.len, o)); const a = document.createElement('a'); a.href = URL.createObjectURL(wav(await c.startRendering())); a.download = 'prismatix-take.wav'; a.click(); };
  const set = (k: keyof SynthOpts, v: number | string) => setO(p => ({ ...p, [k]: v }));
  const knobs: [keyof SynthOpts, string, number, number, number][] = [['attack', 'Attack', 0, 2, .01], ['decay', 'Decay', 0, 2, .01], ['sustain', 'Sustain', 0, 1, .01], ['release', 'Release', 0, 3, .01], ['cutoff', 'Filter', 100, 10000, 10], ['res', 'Resonance', 0, 20, .1], ['detune', 'Detune', 0, 50, 1], ['vol', 'Volume', 0, .8, .01]];
  const base = 12 * (oct + 1); const keys = Array.from({ length: 25 }, (_, i) => base + i);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(['sine', 'triangle', 'square', 'sawtooth'] as OscillatorType[]).map(w => <button key={w} onClick={() => set('wave', w)} className={cn('rounded-lg border px-3 py-1.5 text-xs capitalize', o.wave === w ? 'border-primary bg-primary/15 text-primary' : 'border-border')}>{w}</button>)}
        <select value="" onChange={e => e.target.value && setO(p => ({ ...p, ...PRESETS[e.target.value] }))} className="rounded border border-border bg-card px-2 py-1.5 text-xs"><option value="">Sound preset…</option>{Object.keys(PRESETS).map(p => <option key={p}>{p}</option>)}</select>
        <span className="text-xs text-muted-foreground">Octave {oct} (Z / X)</span>
        <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={arp} onChange={e => setArp(e.target.checked)} /> Arpeggiator</label>
      </div>
      <canvas ref={scope} width={800} height={90} className="h-20 w-full rounded-lg border border-border bg-[#08080e]" />
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-4">
        {knobs.map(([k, l, mn, mx, st]) => <label key={k} className="text-xs text-muted-foreground"><div className="flex justify-between"><span>{l}</span><span className="font-mono">{(+o[k]).toFixed(k === 'cutoff' ? 0 : 2)}</span></div><input type="range" min={mn} max={mx} step={st} value={o[k] as number} onChange={e => set(k, +e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>)}
        <label className="text-xs text-muted-foreground">Echo<input type="range" min={0} max={.7} step={.05} value={echo} onChange={e => setEcho(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
        <label className="text-xs text-muted-foreground">Reverb<input type="range" min={0} max={.9} step={.05} value={verb} onChange={e => setVerb(+e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
      </div>
      <div className="relative h-40 select-none overflow-x-auto">
        <div className="relative flex h-full min-w-[640px]">
          {keys.filter(m => !NAMES[m % 12].includes('#')).map(m => <button key={m} onPointerDown={() => on(m)} onPointerUp={() => off(m)} onPointerLeave={() => off(m)} className={cn('relative flex-1 rounded-b-lg border border-black/40 bg-gradient-to-b from-white to-zinc-200 pb-2 text-[10px] font-medium text-zinc-500 transition', held.has(m) && 'from-primary/70 to-primary text-white')} style={{ alignContent: 'end' }}>{NAMES[m % 12]}{Math.floor(m / 12) - 1}</button>)}
          {keys.map((m, i) => { if (!NAMES[m % 12].includes('#')) return null; const whitesBefore = keys.slice(0, i).filter(k => !NAMES[k % 12].includes('#')).length; const W = 100 / keys.filter(k => !NAMES[k % 12].includes('#')).length; return <button key={m} onPointerDown={() => on(m)} onPointerUp={() => off(m)} onPointerLeave={() => off(m)} className={cn('absolute top-0 h-[60%] rounded-b-md bg-gradient-to-b from-zinc-800 to-black shadow-lg', held.has(m) && 'from-primary to-primary/70')} style={{ left: `${whitesBefore * W - W * .3}%`, width: `${W * .6}%` }} />; })}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => { if (!rec) { setTake([]); recStart.current = audio().ctx.currentTime; } setRec(r => !r); }} className={cn('inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs', rec ? 'border-destructive text-destructive' : 'border-border')}>{rec ? <Square size={12} /> : <Circle size={12} className="fill-destructive text-destructive" />}{rec ? 'Stop recording' : 'Record'}</button>
        <button disabled={!take.length} onClick={playTake} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs disabled:opacity-40"><Play size={12} /> Play take ({take.length} notes)</button>
        <button disabled={!take.length} onClick={exportTake} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs disabled:opacity-40"><Download size={12} /> Export WAV</button>
        <span className="text-xs text-muted-foreground">Play with your keyboard: A W S E D F T G Y H U J K…</span>
      </div>
    </div>
  );
}
