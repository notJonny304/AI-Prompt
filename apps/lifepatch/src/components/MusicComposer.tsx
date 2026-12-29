import { useState, useRef, useEffect } from 'react';

const NOTES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const INSTRUMENTS = [
  { id: 'piano', label: '🎹 Piano', type: 'sine' as OscillatorType, attack: 0.01, decay: 0.8 },
  { id: 'guitar', label: '🎸 Guitar', type: 'triangle' as OscillatorType, attack: 0.02, decay: 0.6 },
  { id: 'violin', label: '🎻 Violin', type: 'sawtooth' as OscillatorType, attack: 0.2, decay: 1.2 },
  { id: 'techno', label: '🎛️ Techno', type: 'square' as OscillatorType, attack: 0.05, decay: 0.4 },
  { id: 'edm', label: '⚡ EDM Bass', type: 'sawtooth' as OscillatorType, attack: 0.01, decay: 0.3 },
  { id: 'snaredrum', label: '🥁 Snare Drum', type: 'sawtooth' as OscillatorType, attack: 0.01, decay: 1 },
  { id: 'flute', label: '🪈 Flute', type: 'sine' as OscillatorType, attack: 0.02, decay: 0.7 },
  { id: 'kickdrum', label: '🥁 Kick Drum', type: 'sine' as OscillatorType, attack: 0.01, decay: 0.5 },
  { id: 'cymbal', label: '📀 Cymbal', type: 'sawtooth' as OscillatorType, attack: 0.01, decay: 0.07 },
  { id: 'trumpet', label: '🎺 Trumpet', type: 'sawtooth' as OscillatorType, attack: 0.01, decay: 0.4 },
  { id: 'harp', label: '🪕 Harp', type: 'sine' as OscillatorType, attack: 0.005, decay: 1.5 },
  { id: 'xylophone', label: '🔔 Xylophone', type: 'sine' as OscillatorType, attack: 0.005, decay: 0.6 },
  { id: 'organ', label: '⛪ Organ', type: 'sine' as OscillatorType, attack: 0.05, decay: 1.5 },
  { id: 'steeldrum', label: '🪘 Steel Drum', type: 'sine' as OscillatorType, attack: 0.005, decay: 0.8 },
  { id: 'cello', label: '🎻 Cello', type: 'sawtooth' as OscillatorType, attack: 0.15, decay: 1.4 },
];
const BASE_FREQS = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88];
const TOTAL_STEPS = 8;

type Block = { note: string; octave: number; instId: string };

function getFreq(noteIdx: number, oct: number) {
  return BASE_FREQS[noteIdx] * Math.pow(2, oct - 4);
}

export default function MusicComposer() {
  const [octave, setOctave] = useState(4);
  const [currentInst, setCurrentInst] = useState('piano');
  const [playingKey, setPlayingKey] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [bpm, setBpm] = useState(120);
  const [grid, setGrid] = useState<Record<number, Block[]>>(
    () => Object.fromEntries(Array.from({ length: TOTAL_STEPS }, (_, i) => [i, []]))
  );

  const ctxRef = useRef<AudioContext | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const getCtx = () => {
    if (!ctxRef.current || ctxRef.current.state === 'closed') {
      ctxRef.current = new AudioContext();
    }
    return ctxRef.current;
  };

  const playSound = (noteIdx: number, oct: number, instId: string) => {
    try {
      const ctx = getCtx();
      if (ctx.state === 'suspended') ctx.resume();
      const inst = INSTRUMENTS.find(i => i.id === instId) || INSTRUMENTS[0];
      const now = ctx.currentTime;

      // Realistic kick drum — pitch-sweeping sine with punch
      if (instId === 'kickdrum') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.12);
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain).connect(ctx.destination);
        // Sub click layer
        const click = ctx.createOscillator();
        const clickGain = ctx.createGain();
        click.type = 'triangle';
        click.frequency.setValueAtTime(300, now);
        click.frequency.exponentialRampToValueAtTime(40, now + 0.04);
        clickGain.gain.setValueAtTime(0.4, now);
        clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        click.connect(clickGain).connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.5);
        click.start(now); click.stop(now + 0.1);
        return;
      }

      // Realistic snare — noise burst + body tone
      if (instId === 'snaredrum') {
        // Noise burst for snare rattle
        const bufferSize = ctx.sampleRate * 0.15;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'highpass';
        noiseFilter.frequency.value = 3000;
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.5, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
        noise.connect(noiseFilter).connect(noiseGain).connect(ctx.destination);
        // Body tone
        const body = ctx.createOscillator();
        const bodyGain = ctx.createGain();
        body.type = 'triangle';
        body.frequency.setValueAtTime(200, now);
        body.frequency.exponentialRampToValueAtTime(120, now + 0.05);
        bodyGain.gain.setValueAtTime(0.5, now);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        body.connect(bodyGain).connect(ctx.destination);
        noise.start(now); body.start(now); body.stop(now + 0.15);
        return;
      }

      // Realistic cymbal — layered detuned square oscillators through highpass + bandpass
      if (instId === 'cymbal') {
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.2, now);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 6000;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = 10000;
        bp.Q.value = 0.8;
        masterGain.connect(hp).connect(bp).connect(ctx.destination);
        // Multiple detuned oscillators for metallic shimmer
        const freqs = [587, 845, 1246, 1578, 2093, 3135];
        freqs.forEach(f => {
          const o = ctx.createOscillator();
          o.type = 'square';
          o.frequency.value = f;
          o.connect(masterGain);
          o.start(now);
          o.stop(now + 0.85);
        });
        // Add noise layer
        const nBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
        const nData = nBuf.getChannelData(0);
        for (let i = 0; i < nData.length; i++) nData[i] = Math.random() * 2 - 1;
        const nSrc = ctx.createBufferSource();
        nSrc.buffer = nBuf;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.15, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        const nHp = ctx.createBiquadFilter();
        nHp.type = 'highpass';
        nHp.frequency.value = 8000;
        nSrc.connect(nHp).connect(nGain).connect(ctx.destination);
        nSrc.start(now);
        return;
      }

      // Realistic trumpet — sawtooth + square harmonics with formant filter and vibrato
      if (instId === 'trumpet') {
        const freq = getFreq(noteIdx, oct);
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0, now);
        masterGain.gain.linearRampToValueAtTime(0.25, now + 0.06);
        masterGain.gain.setValueAtTime(0.25, now + 0.5);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        // Formant filter to shape brass tone
        const formant = ctx.createBiquadFilter();
        formant.type = 'bandpass';
        formant.frequency.value = 1500;
        formant.Q.value = 2;
        // Vibrato LFO
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 5.5;
        lfoGain.gain.value = 4;
        lfo.connect(lfoGain);
        // Main sawtooth
        const saw = ctx.createOscillator();
        saw.type = 'sawtooth';
        saw.frequency.value = freq;
        lfoGain.connect(saw.frequency);
        // Square for body
        const sq = ctx.createOscillator();
        sq.type = 'square';
        sq.frequency.value = freq;
        lfoGain.connect(sq.frequency);
        const sqGain = ctx.createGain();
        sqGain.gain.value = 0.15;
        saw.connect(formant);
        sq.connect(sqGain).connect(formant);
        formant.connect(masterGain).connect(ctx.destination);
        lfo.start(now); saw.start(now); sq.start(now);
        lfo.stop(now + 0.85); saw.stop(now + 0.85); sq.stop(now + 0.85);
        return;
      }

      // Harp — plucked string with harmonics and fast decay shimmer
      if (instId === 'harp') {
        const freq = getFreq(noteIdx, oct);
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.3, now);
        masterGain.gain.exponentialRampToValueAtTime(0.15, now + 0.05);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.8);
        masterGain.connect(ctx.destination);
        // Fundamental + harmonics for that shimmery pluck
        [1, 2, 3, 4, 5].forEach((h, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = i === 0 ? 'sine' : 'sine';
          o.frequency.value = freq * h;
          const vol = 0.25 / (h * h); // harmonics fade quickly
          g.gain.setValueAtTime(vol, now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 1.8 / h);
          o.connect(g).connect(masterGain);
          o.start(now);
          o.stop(now + 2);
        });
        // Bright pluck transient
        const pluck = ctx.createOscillator();
        const pluckGain = ctx.createGain();
        pluck.type = 'triangle';
        pluck.frequency.value = freq * 3;
        pluckGain.gain.setValueAtTime(0.12, now);
        pluckGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
        pluck.connect(pluckGain).connect(masterGain);
        pluck.start(now); pluck.stop(now + 0.05);
        return;
      }

      // Xylophone — bright tuned percussion with quick attack and ring
      if (instId === 'xylophone') {
        const freq = getFreq(noteIdx, oct);
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.35, now);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = freq * 4;
        bp.Q.value = 5;
        masterGain.connect(ctx.destination);
        // Fundamental
        const f1 = ctx.createOscillator();
        f1.type = 'sine';
        f1.frequency.value = freq;
        f1.connect(masterGain);
        // 3rd harmonic (characteristic of xylo)
        const f3 = ctx.createOscillator();
        const f3g = ctx.createGain();
        f3.type = 'sine';
        f3.frequency.value = freq * 3;
        f3g.gain.value = 0.15;
        f3.connect(f3g).connect(masterGain);
        // Sharp attack click
        const click = ctx.createOscillator();
        const cg = ctx.createGain();
        click.type = 'square';
        click.frequency.value = freq * 6;
        cg.gain.setValueAtTime(0.1, now);
        cg.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
        click.connect(cg).connect(bp).connect(ctx.destination);
        f1.start(now); f3.start(now); click.start(now);
        f1.stop(now + 0.75); f3.stop(now + 0.5); click.stop(now + 0.03);
        return;
      }

      // Organ — stacked harmonics with sustained tone
      if (instId === 'organ') {
        const freq = getFreq(noteIdx, oct);
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0, now);
        masterGain.gain.linearRampToValueAtTime(0.2, now + 0.04);
        masterGain.gain.setValueAtTime(0.2, now + 1.2);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
        // Slight leslie-style tremolo
        const trem = ctx.createOscillator();
        const tremGain = ctx.createGain();
        trem.frequency.value = 6;
        tremGain.gain.value = 0.03;
        trem.connect(tremGain).connect(masterGain.gain);
        masterGain.connect(ctx.destination);
        // Drawbar-style harmonics: 16', 8', 4', 2-2/3', 2'
        const drawbars = [0.5, 1, 2, 3, 4];
        const volumes = [0.3, 0.5, 0.35, 0.15, 0.1];
        drawbars.forEach((mult, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = freq * mult;
          g.gain.value = volumes[i];
          o.connect(g).connect(masterGain);
          o.start(now); o.stop(now + 1.7);
        });
        trem.start(now); trem.stop(now + 1.7);
        return;
      }

      // Steel Drum — bell-like Caribbean tone with inharmonic partials
      if (instId === 'steeldrum') {
        const freq = getFreq(noteIdx, oct);
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0.3, now);
        masterGain.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.0);
        masterGain.connect(ctx.destination);
        // Inharmonic partials characteristic of steel drums
        const partials = [1, 2.4, 3.1, 4.7];
        const vols = [0.4, 0.2, 0.1, 0.05];
        partials.forEach((p, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.value = freq * p;
          g.gain.setValueAtTime(vols[i], now);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 1.0 / (i + 1));
          o.connect(g).connect(masterGain);
          o.start(now); o.stop(now + 1.1);
        });
        // Metallic attack
        const att = ctx.createOscillator();
        const ag = ctx.createGain();
        att.type = 'square';
        att.frequency.value = freq * 5.3;
        ag.gain.setValueAtTime(0.08, now);
        ag.gain.exponentialRampToValueAtTime(0.001, now + 0.02);
        att.connect(ag).connect(masterGain);
        att.start(now); att.stop(now + 0.03);
        return;
      }

      // Cello — warm bowed string with vibrato and low-pass warmth
      if (instId === 'cello') {
        const freq = getFreq(noteIdx, oct);
        const masterGain = ctx.createGain();
        masterGain.gain.setValueAtTime(0, now);
        masterGain.gain.linearRampToValueAtTime(0.22, now + 0.15);
        masterGain.gain.setValueAtTime(0.22, now + 1.0);
        masterGain.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2000;
        lp.Q.value = 0.7;
        // Vibrato
        const vib = ctx.createOscillator();
        const vibG = ctx.createGain();
        vib.frequency.value = 5;
        vibG.gain.value = 3;
        vib.connect(vibG);
        // Sawtooth body
        const saw = ctx.createOscillator();
        saw.type = 'sawtooth';
        saw.frequency.value = freq;
        vibG.connect(saw.frequency);
        // Warm second partial
        const p2 = ctx.createOscillator();
        const p2g = ctx.createGain();
        p2.type = 'triangle';
        p2.frequency.value = freq * 2;
        vibG.connect(p2.frequency);
        p2g.gain.value = 0.12;
        saw.connect(lp);
        p2.connect(p2g).connect(lp);
        lp.connect(masterGain).connect(ctx.destination);
        vib.start(now); saw.start(now); p2.start(now);
        vib.stop(now + 1.55); saw.stop(now + 1.55); p2.stop(now + 1.55);
        return;
      }

      // Default tonal instruments (piano, guitar, violin, techno, edm, flute)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = inst.type;
      osc.frequency.value = getFreq(noteIdx, oct);

      if (instId === 'techno' || instId === 'edm') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = instId === 'edm' ? 800 : 1500;
        osc.connect(filter).connect(gain);
      } else {
        osc.connect(gain);
      }
      gain.connect(ctx.destination);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.25, now + inst.attack);
      gain.gain.exponentialRampToValueAtTime(0.001, now + inst.attack + inst.decay);
      osc.start(now);
      osc.stop(now + inst.attack + inst.decay);
    } catch (e) {
      console.error('Audio error:', e);
    }
  };

  const triggerKey = (note: string, idx: number) => {
    playSound(idx, octave, currentInst);
    setPlayingKey(note);
    setTimeout(() => setPlayingKey(null), 150);
  };

  const toggleBlock = (step: number, note: string, noteIdx: number) => {
    setGrid(prev => {
      const cur = prev[step] || [];
      const exists = cur.find(b => b.note === note && b.octave === octave && b.instId === currentInst);
      return {
        ...prev,
        [step]: exists
          ? cur.filter(b => !(b.note === note && b.octave === octave && b.instId === currentInst))
          : [...cur, { note, octave, instId: currentInst }],
      };
    });
  };

  useEffect(() => {
    if (isPlaying) {
      const ms = (60 / bpm) * 500;
      let step = currentStep;
      intervalRef.current = setInterval(() => {
        step = (step + 1) % TOTAL_STEPS;
        setCurrentStep(step);
        (grid[step] || []).forEach(b => {
          const idx = NOTES.indexOf(b.note);
          if (idx !== -1) playSound(idx, b.octave, b.instId);
        });
      }, ms);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setCurrentStep(-1);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, grid, bpm]);

  useEffect(() => () => { try { ctxRef.current?.close(); } catch {} }, []);

  const clearGrid = () => setGrid(Object.fromEntries(Array.from({ length: TOTAL_STEPS }, (_, i) => [i, []])));

  return (
    <div className="space-y-6">
      {/* Instrument selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Select Instrument</label>
        <div className="grid grid-cols-5 gap-1 sm:grid-cols-5">
          {INSTRUMENTS.map(inst => (
            <button key={inst.id} onClick={() => setCurrentInst(inst.id)}
              className={`py-2 px-1 rounded-md border text-xs font-medium transition-all ${
                currentInst === inst.id
                  ? 'bg-primary text-primary-foreground border-primary font-bold'
                  : 'bg-card text-card-foreground border-border hover:bg-accent'
              }`}>{inst.label}</button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-4 bg-accent/40 p-3 rounded-lg">
        <div className="flex-1 flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">Oct: {octave}</span>
          <input type="range" min={2} max={6} value={octave} onChange={e => setOctave(+e.target.value)} className="w-full accent-primary" />
        </div>
        <div className="w-px h-6 bg-border" />
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground whitespace-nowrap">{bpm} BPM</span>
          <input type="range" min={60} max={200} step={5} value={bpm} onChange={e => setBpm(+e.target.value)} className="w-24 accent-primary" />
        </div>
      </div>

      {/* Live keyboard */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Live Keyboard</label>
        <div className="flex gap-1 justify-center bg-muted p-2 rounded-xl">
          {NOTES.map((n, i) => (
            <button key={n} onClick={() => triggerKey(n, i)}
              className={`flex-1 h-24 rounded-b-md border flex flex-col justify-end items-center pb-2 text-xs font-bold transition-all ${
                playingKey === n
                  ? 'bg-primary text-primary-foreground scale-95 ring-2 ring-primary/20'
                  : 'bg-card hover:bg-accent text-card-foreground border-border'
              }`}>
              <span className="opacity-60 font-mono text-[10px]">{n}{octave}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Sequencer grid */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Grid Sequencer</label>
          <button onClick={clearGrid} className="text-[10px] bg-destructive/10 hover:bg-destructive/20 text-destructive px-2 py-1 rounded transition-colors">Clear</button>
        </div>
        <div className="bg-muted/50 border border-border rounded-xl p-3 space-y-1">
          {/* Header */}
          <div className="grid gap-1 items-center" style={{ gridTemplateColumns: `40px repeat(${TOTAL_STEPS}, 1fr)` }}>
            <div className="text-[10px] font-bold text-center text-muted-foreground">♪</div>
            {Array.from({ length: TOTAL_STEPS }).map((_, s) => (
              <div key={s} className={`text-center rounded text-[10px] font-mono py-0.5 transition-colors ${
                currentStep === s ? 'bg-primary text-primary-foreground font-bold' : 'text-muted-foreground'
              }`}>T{s + 1}</div>
            ))}
          </div>
          {/* Rows */}
          {NOTES.map((n, nIdx) => (
            <div key={n} className="grid gap-1 items-center" style={{ gridTemplateColumns: `40px repeat(${TOTAL_STEPS}, 1fr)` }}>
              <div className="text-[10px] font-bold text-center text-muted-foreground">{n}</div>
              {Array.from({ length: TOTAL_STEPS }).map((_, sIdx) => {
                const blocks = grid[sIdx] || [];
                const matches = blocks.filter(b => b.note === n);
                const active = matches.some(b => b.octave === octave && b.instId === currentInst);
                const hasAny = matches.length > 0;
                return (
                  <button key={sIdx} onClick={() => toggleBlock(sIdx, n, nIdx)}
                    className={`h-8 rounded border transition-all flex items-center justify-center text-[8px] font-mono overflow-hidden ${
                      currentStep === sIdx ? 'ring-1 ring-primary/40' : ''
                    } ${
                      active ? 'bg-primary border-primary text-primary-foreground shadow-inner'
                        : hasAny ? 'bg-primary/40 border-primary/50'
                        : 'bg-card border-border hover:border-muted-foreground/40'
                    }`}>
                    {matches.length > 0 && <span>{matches.length}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Transport */}
      <div className="flex gap-2 justify-center">
        <button onClick={() => setIsPlaying(!isPlaying)}
          className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
            isPlaying ? 'bg-destructive text-destructive-foreground' : 'bg-primary text-primary-foreground'
          }`}>{isPlaying ? '⏹ Stop' : '▶ Play'}</button>
      </div>

      <p className="text-xs text-muted-foreground text-center">Pick an instrument, tap the keyboard to jam live, or build a pattern in the grid and hit Play!</p>
    </div>
  );
}
