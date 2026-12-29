let ctx: AudioContext | null = null;
let master: GainNode | null = null;

function ac() {
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.35;
    master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

function noise(dur: number, freq: number, gain: number, type: BiquadFilterType = 'lowpass', freqTo?: number) {
  const a = ac();
  const len = Math.floor(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = a.createBufferSource();
  src.buffer = buf;
  const f = a.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, a.currentTime);
  if (freqTo) f.frequency.exponentialRampToValueAtTime(freqTo, a.currentTime + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  src.connect(f).connect(g).connect(master!);
  src.start();
}

function tone(freq: number, dur: number, type: OscillatorType, gain: number, to?: number) {
  const a = ac();
  const o = a.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, a.currentTime);
  if (to) o.frequency.exponentialRampToValueAtTime(to, a.currentTime + dur);
  const g = a.createGain();
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(master!);
  o.start();
  o.stop(a.currentTime + dur);
}

// ---------- richer, more natural synthesis ----------
let reverb: ConvolverNode | null = null;
let noiseBuf: AudioBuffer | null = null;

/** Short room reverb so sounds sit in a space instead of beeping dry. */
function room() {
  const a = ac();
  if (!reverb) {
    reverb = a.createConvolver();
    const len = Math.floor(a.sampleRate * 1.2);
    const ir = a.createBuffer(2, len, a.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.5);
    }
    reverb.buffer = ir;
    const g = a.createGain();
    g.gain.value = 0.35;
    reverb.connect(g).connect(master!);
  }
  return reverb;
}

function whiteNoise() {
  const a = ac();
  if (!noiseBuf) {
    noiseBuf = a.createBuffer(1, a.sampleRate * 2, a.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return noiseBuf;
}

type Shape = {
  dur: number; gain: number; attack?: number; delay?: number;
  type?: BiquadFilterType; freq: number; freqTo?: number; q?: number;
  osc?: OscillatorType; pitch?: number; pitchTo?: number; // set osc to use a tone instead of noise
  swirl?: number; // amplitude flutter rate (Hz) for gusty wind
  wet?: number;
};

/** One sound grain: noise or tone → filter → envelope (soft attack, natural decay) → dry + reverb. */
function shape(o: Shape) {
  const a = ac();
  const t = a.currentTime + (o.delay ?? 0);
  const att = o.attack ?? 0.004;
  let src: AudioScheduledSourceNode;
  if (o.osc) {
    const osc = a.createOscillator();
    osc.type = o.osc;
    osc.frequency.setValueAtTime(o.pitch ?? 440, t);
    if (o.pitchTo) osc.frequency.exponentialRampToValueAtTime(o.pitchTo, t + o.dur);
    src = osc;
  } else {
    const n = a.createBufferSource();
    n.buffer = whiteNoise();
    n.loop = true;
    n.playbackRate.value = 0.8 + Math.random() * 0.4;
    src = n;
  }
  const f = a.createBiquadFilter();
  f.type = o.type ?? 'lowpass';
  f.Q.value = o.q ?? 1;
  f.frequency.setValueAtTime(o.freq, t);
  if (o.freqTo) f.frequency.exponentialRampToValueAtTime(o.freqTo, t + o.dur);
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(o.gain, t + att);
  g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  let out: AudioNode = g;
  if (o.swirl) {
    const sw = a.createGain();
    sw.gain.value = 0.6;
    const lfo = a.createOscillator();
    lfo.frequency.setValueAtTime(o.swirl, t);
    lfo.frequency.linearRampToValueAtTime(o.swirl * 0.4, t + o.dur);
    const depth = a.createGain();
    depth.gain.value = 0.4;
    lfo.connect(depth).connect(sw.gain);
    lfo.start(t);
    lfo.stop(t + o.dur);
    g.connect(sw);
    out = sw;
  }
  src.connect(f).connect(g);
  out.connect(master!);
  const wet = a.createGain();
  wet.gain.value = o.wet ?? 0.4;
  out.connect(wet).connect(room());
  src.start(t);
  src.stop(t + o.dur + 0.05);
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a);

function delayed(ms: number, fn: () => void) { setTimeout(fn, ms); }

const lastPlayed: Record<string, number> = {};
/** Avoid hundreds of overlapping copies of one sound (1000-mob mode). */
function throttle<A extends unknown[]>(key: string, ms: number, fn: (...a: A) => void) {
  return (...a: A) => {
    const now = performance.now();
    if (now - (lastPlayed[key] ?? 0) < ms) return;
    lastPlayed[key] = now;
    fn(...a);
  };
}

export const sfx = {
  unlock: () => void ac(),
  swing: () => noise(0.12, 900, 0.15, 'bandpass', 300),
  hit: () => { noise(0.1, 1200, 0.5); tone(140, 0.1, 'square', 0.15, 80); },
  crit: () => { noise(0.15, 2500, 0.4, 'highpass'); tone(300, 0.08, 'square', 0.1, 150); },
  smash: (heavy: boolean) => {
    tone(heavy ? 70 : 110, heavy ? 0.6 : 0.35, 'sawtooth', 0.5, 30);
    noise(heavy ? 0.7 : 0.4, 600, 0.9, 'lowpass', 60);
    tone(heavy ? 900 : 700, 0.25, 'triangle', 0.15, 200);
  },
  wind: () => { noise(0.6, 400, 0.6, 'bandpass', 2400); noise(0.4, 3000, 0.2, 'highpass'); },
  throw: () => noise(0.15, 1800, 0.25, 'bandpass', 800),
  hurt: () => { tone(220, 0.15, 'square', 0.2, 120); noise(0.12, 900, 0.3); },
  mobHurt: throttle('mh', 40, (p: number = 1) => { tone(180 * p, 0.12, 'sawtooth', 0.15, 90 * p); noise(0.08, 800, 0.25); }),
  mobDie: throttle('md', 50, () => tone(160, 0.4, 'sawtooth', 0.15, 50)),
  explode: throttle('ex', 70, () => { noise(1.2, 800, 1, 'lowpass', 40); tone(60, 0.8, 'sawtooth', 0.4, 25); }),
  hiss: throttle('hs', 300, () => noise(1.4, 4000, 0.25, 'highpass')),
  bow: throttle('bw', 60, () => noise(0.1, 2000, 0.25, 'bandpass', 500)),
  land: (n: number) => noise(0.2, 300, Math.min(0.8, 0.2 + n * 0.05)),
  /** Eating: a wet, crunchy chomp — several tiny crackles with a soft low bite, randomized each time. */
  eat: () => {
    const p = rnd(0.85, 1.15);
    shape({ dur: 0.09, gain: 0.35, attack: 0.003, type: 'lowpass', freq: 500 * p, q: 2, wet: 0.1 });
    for (let i = 0; i < 6; i++)
      shape({ dur: rnd(0.02, 0.05), gain: rnd(0.15, 0.4), delay: rnd(0, 0.09), type: 'bandpass', freq: rnd(1800, 4200) * p, q: 3, wet: 0.08 });
    shape({ dur: 0.12, gain: 0.12, delay: 0.03, type: 'bandpass', freq: 900 * p, freqTo: 600 * p, q: 4, wet: 0.1 });
  },
  /** Burp after finishing: a short voiced, throaty sound. */
  burp: () => {
    shape({ dur: 0.38, gain: 0.25, attack: 0.02, osc: 'sawtooth', pitch: 120, pitchTo: 85, type: 'bandpass', freq: 650, freqTo: 450, q: 3, wet: 0.15 });
    shape({ dur: 0.3, gain: 0.1, attack: 0.02, type: 'bandpass', freq: 700, q: 2, wet: 0.1 });
  },
  /** Mace smash: heavy metallic clang + ground thump, bigger for long falls. */
  maceSmash: (fall: number) => {
    const big = Math.min(1, fall / 20);
    tone(1400, 0.5 + big * 0.4, 'triangle', 0.22, 700);   // ring of the heavy core
    tone(2100, 0.3, 'sine', 0.12, 1500);
    noise(0.08, 5000, 0.6, 'highpass');                    // impact crack
    tone(90 - big * 40, 0.5 + big * 0.5, 'sawtooth', 0.55, 28); // body thump
    noise(0.6 + big * 0.6, 900, 0.9, 'lowpass', 50);       // dust rumble
    if (fall > 10) delayed(60, () => tone(55, 0.8, 'sine', 0.5, 25));
  },
  /** Wind Burst: a sharp pop then a rising whoosh as you get launched. */
  windBurst: (level: number) => {
    noise(0.07, 2500, 0.7, 'bandpass');
    tone(180, 0.12, 'sine', 0.35, 60);
    noise(0.7 + level * 0.15, 300, 0.7, 'bandpass', 3500);
    delayed(80, () => noise(0.5, 6000, 0.18, 'highpass'));
    delayed(40, () => tone(320, 0.5, 'sine', 0.08, 900 + level * 300));
  },
  /** Throwing a wind charge: short airy swoosh. */
  windThrow: () => {
    noise(0.18, 600, 0.35, 'bandpass', 2600);
    tone(500, 0.15, 'sine', 0.06, 1100);
  },
  /** Wind charge bursting: puff + swirling gust. */
  windCharge: () => {
    noise(0.05, 3000, 0.6, 'bandpass');
    tone(240, 0.1, 'sine', 0.3, 90);
    noise(0.45, 1800, 0.55, 'bandpass', 400);
    delayed(50, () => noise(0.35, 700, 0.3, 'bandpass', 2200));
  },
  cast: () => { noise(0.25, 1500, 0.3, 'bandpass', 500); tone(900, 0.2, 'sine', 0.05, 400); },
  hook: () => { tone(600, 0.06, 'square', 0.12, 300); noise(0.06, 2000, 0.3); },
  reel: () => { for (let i = 0; i < 5; i++) delayed(i * 35, () => tone(1200 - i * 80, 0.03, 'square', 0.06)); noise(0.2, 1200, 0.25, 'bandpass', 3000); },
  rocket: () => { noise(0.9, 500, 0.5, 'bandpass', 2500); noise(0.4, 4000, 0.15, 'highpass'); },
  elytra: () => noise(0.4, 600, 0.25, 'bandpass', 1500),
  strike: () => { tone(1800, 1.6, 'sine', 0.12, 300); noise(1.6, 3000, 0.15, 'bandpass', 600); },
  wave: () => { tone(392, 0.15, 'square', 0.12); setTimeout(() => tone(523, 0.25, 'square', 0.12), 150); },
};
