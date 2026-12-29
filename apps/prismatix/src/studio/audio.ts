// Built-in sound library: royalty-free music and sound effects synthesized in the browser,
// so they never break, need no downloads and are safe to use in any video.
export type Track = { id: string; name: string; src: string; start: number; vol: number; loop?: boolean; len?: number; off?: number; voice?: boolean; denoise?: boolean; isolate?: boolean };
export type Duck = { ranges: [number, number][]; amount: number };

type Out = AudioNode;
type Ctx = BaseAudioContext;
const SR = 44100;
const mtof = (m: number) => 440 * 2 ** ((m - 69) / 12);

function rng(seed: number) { let s = seed || 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); }

const noiseBufs = new WeakMap<Ctx, AudioBuffer>();
function noiseBuf(ctx: Ctx) {
  let b = noiseBufs.get(ctx);
  if (!b) { b = ctx.createBuffer(1, SR * 2, SR); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseBufs.set(ctx, b); }
  return b;
}

type ToneOpts = { t?: number; wave?: OscillatorType; f0: number; f1?: number; d: number; g?: number; a?: number; vib?: [number, number]; lp?: number; lin?: boolean };
function tone(ctx: Ctx, out: Out, { t = 0, wave = 'sine', f0, f1 = f0, d, g = .3, a = .005, vib, lp, lin }: ToneOpts) {
  const o = ctx.createOscillator(); o.type = wave; const gn = ctx.createGain();
  o.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) lin ? o.frequency.linearRampToValueAtTime(f1, t + d) : o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t + d);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(g, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + d);
  let node: AudioNode = o;
  if (lp) { const f = ctx.createBiquadFilter(); f.frequency.value = lp; node.connect(f); node = f; }
  if (vib) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + d); }
  node.connect(gn).connect(out); o.start(t); o.stop(t + d + .02);
}

type NoiseOpts = { t?: number; d: number; g?: number; type?: BiquadFilterType; f0?: number; f1?: number; q?: number; a?: number; swell?: boolean };
function noise(ctx: Ctx, out: Out, { t = 0, d, g = .3, type = 'lowpass', f0 = 8000, f1 = f0, q = 1, a = .002, swell }: NoiseOpts) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + d);
  const gn = ctx.createGain(); gn.gain.setValueAtTime(0.0001, t);
  if (swell) { gn.gain.exponentialRampToValueAtTime(g, t + d * .6); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); }
  else { gn.gain.linearRampToValueAtTime(g, t + a); gn.gain.exponentialRampToValueAtTime(0.0001, t + d); }
  s.connect(f).connect(gn).connect(out); s.start(t, Math.random()); s.stop(t + d + .02);
}

const kick = (c: Ctx, o: Out, t: number, g = .9) => tone(c, o, { t, f0: 150, f1: 42, d: .32, g, a: .002 });
const snare = (c: Ctx, o: Out, t: number, g = .35) => { noise(c, o, { t, d: .18, g, type: 'bandpass', f0: 1900, q: .7 }); tone(c, o, { t, wave: 'triangle', f0: 200, f1: 150, d: .1, g: g * .6 }); };
const hat = (c: Ctx, o: Out, t: number, g = .1, d = .05) => noise(c, o, { t, d, g, type: 'highpass', f0: 7500 });
const clap = (c: Ctx, o: Out, t: number) => [0, .012, .024].forEach(x => noise(c, o, { t: t + x, d: .12, g: .25, type: 'bandpass', f0: 1200, q: 1.2 }));
const crash = (c: Ctx, o: Out, t: number, g = .25) => noise(c, o, { t, d: 1.8, g, type: 'highpass', f0: 5000 });

// ---------- Music ----------
const SCALES: Record<string, number[]> = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], mixo: [0, 2, 4, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10], harm: [0, 2, 3, 5, 7, 8, 11], lydian: [0, 2, 4, 6, 7, 9, 11] };
type Drums = 'four' | 'hiphop' | 'rock' | 'dnb' | 'trap' | 'latin' | 'shuffle' | 'march' | 'none' | 'soft';
export type MusicDef = { id: string; name: string; genre: string; bpm: number; root: number; scale: string; prog: number[]; drums: Drums; pad?: OscillatorType; lead?: OscillatorType | undefined; bass?: OscillatorType; arp?: boolean; density?: number; seed: number };

const m = (id: string, name: string, genre: string, bpm: number, root: number, scale: string, prog: number[], drums: Drums, x: Partial<MusicDef> = {}): MusicDef =>
  ({ id, name, genre, bpm, root, scale, prog, drums, pad: 'sawtooth', lead: 'triangle', bass: 'sine', seed: id.length * 97 + bpm, ...x });

export const MUSIC: MusicDef[] = [
  m('sunny', 'Sunny Side Up', 'Upbeat', 118, 60, 'major', [0, 4, 5, 3], 'four', { lead: 'square', arp: true }),
  m('hustle', 'Morning Hustle', 'Upbeat', 124, 62, 'major', [0, 5, 3, 4], 'four', { arp: true, lead: 'sawtooth' }),
  m('confetti', 'Confetti Pop', 'Upbeat', 128, 65, 'major', [3, 4, 0, 5], 'four', { lead: 'square', density: .9 }),
  m('roadtrip', 'Road Trip', 'Upbeat', 132, 64, 'mixo', [0, 6, 3, 0], 'rock', { lead: 'sawtooth', bass: 'sawtooth' }),
  m('neon', 'Neon Nights', 'Electronic', 122, 57, 'minor', [0, 5, 2, 6], 'four', { arp: true, pad: 'sawtooth', lead: 'square' }),
  m('synthwave', 'Retro Drive', 'Electronic', 100, 57, 'minor', [0, 5, 3, 4], 'rock', { arp: true, bass: 'sawtooth' }),
  m('pulse', 'Deep Pulse', 'Electronic', 126, 55, 'phryg', [0, 0, 1, 0], 'four', { arp: true, lead: undefined }),
  m('cyber', 'Cyber Run', 'Electronic', 172, 59, 'minor', [0, 5, 6, 4], 'dnb', { bass: 'sawtooth', arp: true }),
  m('house', 'Rooftop House', 'Electronic', 124, 60, 'dorian', [1, 4, 0, 0], 'four', { pad: 'triangle', lead: undefined, arp: true }),
  m('lofi', 'Lo-fi Study', 'Chill', 78, 62, 'major', [1, 4, 0, 5], 'hiphop', { pad: 'triangle', lead: 'sine', density: .5 }),
  m('rainy', 'Rainy Window', 'Chill', 72, 57, 'dorian', [0, 3, 6, 4], 'hiphop', { pad: 'triangle', lead: 'sine', density: .4 }),
  m('cafe', 'Corner Café', 'Chill', 90, 65, 'lydian', [0, 1, 5, 4], 'soft', { pad: 'triangle', lead: 'triangle', density: .55 }),
  m('sunset', 'Sunset Drive', 'Chill', 96, 61, 'major', [0, 2, 5, 3], 'shuffle', { pad: 'triangle', arp: true }),
  m('float', 'Floating', 'Ambient', 60, 60, 'lydian', [0, 4, 3, 0], 'none', { pad: 'triangle', lead: 'sine', density: .3 }),
  m('aurora', 'Aurora', 'Ambient', 56, 55, 'major', [0, 5, 3, 4], 'none', { pad: 'sawtooth', lead: undefined, arp: true }),
  m('deepsea', 'Deep Sea', 'Ambient', 50, 50, 'minor', [0, 5, 0, 6], 'none', { pad: 'sine', lead: 'sine', density: .25 }),
  m('meditate', 'Meditation', 'Ambient', 54, 57, 'mixo', [0, 6, 0, 3], 'none', { pad: 'triangle', lead: 'sine', density: .2 }),
  m('epic', 'Rise of Heroes', 'Cinematic', 90, 50, 'minor', [0, 5, 2, 6], 'march', { pad: 'sawtooth', lead: 'sawtooth', bass: 'sawtooth' }),
  m('trailer', 'Trailer Tension', 'Cinematic', 100, 48, 'harm', [0, 0, 5, 4], 'march', { arp: true, lead: undefined, bass: 'sawtooth' }),
  m('wonder', 'Sense of Wonder', 'Cinematic', 76, 60, 'lydian', [0, 1, 4, 3], 'soft', { pad: 'sawtooth', arp: true }),
  m('sad', 'Rainy Goodbye', 'Cinematic', 66, 57, 'minor', [0, 3, 5, 4], 'none', { pad: 'triangle', lead: 'sine', density: .45 }),
  m('mystery', 'Mystery Files', 'Cinematic', 84, 53, 'phryg', [0, 1, 0, 6], 'soft', { pad: 'triangle', lead: 'triangle', density: .4 }),
  m('trap', 'Trap Kingdom', 'Hip-hop', 140, 53, 'harm', [0, 5, 4, 0], 'trap', { lead: 'square', bass: 'sine', pad: 'triangle' }),
  m('boom', 'Boom Bap Days', 'Hip-hop', 90, 55, 'dorian', [0, 3, 0, 4], 'hiphop', { lead: 'triangle', bass: 'triangle' }),
  m('drill', 'Midnight Drill', 'Hip-hop', 142, 52, 'minor', [0, 5, 6, 5], 'trap', { lead: 'sine', pad: 'sawtooth' }),
  m('rock', 'Garage Anthem', 'Rock', 140, 52, 'mixo', [0, 6, 3, 0], 'rock', { lead: 'sawtooth', bass: 'sawtooth', pad: 'square' }),
  m('punk', 'Fast Lane', 'Rock', 168, 57, 'major', [0, 3, 4, 3], 'rock', { lead: 'square', bass: 'sawtooth', pad: 'sawtooth' }),
  m('funk', 'Funky Business', 'Funk', 108, 55, 'dorian', [0, 0, 3, 3], 'shuffle', { bass: 'square', lead: 'square', density: .8 }),
  m('disco', 'Disco Ball', 'Funk', 120, 60, 'dorian', [1, 4, 0, 3], 'four', { bass: 'square', arp: true }),
  m('latin', 'Fiesta', 'World', 104, 62, 'harm', [0, 4, 4, 0], 'latin', { lead: 'triangle', bass: 'triangle' }),
  m('island', 'Island Breeze', 'World', 96, 65, 'major', [0, 3, 4, 0], 'latin', { lead: 'sine', pad: 'triangle' }),
  m('eastern', 'Silk Road', 'World', 88, 57, 'phryg', [0, 1, 0, 6], 'latin', { lead: 'sawtooth', pad: 'triangle' }),
  m('kids', 'Playground', 'Kids', 130, 67, 'major', [0, 3, 4, 0], 'four', { lead: 'square', pad: 'triangle', bass: 'triangle' }),
  m('toy', 'Toy Box', 'Kids', 112, 72, 'major', [0, 4, 3, 4], 'soft', { lead: 'triangle', pad: 'sine', arp: true }),
  m('chip', '8-bit Quest', 'Game', 150, 64, 'major', [0, 5, 3, 4], 'four', { lead: 'square', pad: 'square', bass: 'triangle', arp: true }),
  m('boss', 'Boss Battle', 'Game', 160, 52, 'harm', [0, 5, 6, 4], 'dnb', { lead: 'square', bass: 'square', pad: 'sawtooth' }),
  m('corp', 'Corporate Success', 'Business', 110, 60, 'major', [0, 4, 5, 3], 'soft', { pad: 'triangle', lead: 'triangle', arp: true }),
  m('tech', 'Tech Keynote', 'Business', 116, 62, 'lydian', [0, 1, 5, 4], 'four', { pad: 'sawtooth', lead: undefined, arp: true }),
  m('jazz', 'Late Night Jazz', 'Jazz', 96, 58, 'dorian', [1, 4, 0, 5], 'shuffle', { pad: 'triangle', lead: 'sine', bass: 'triangle', density: .6 }),
  m('upb1', 'Good Vibes Only', 'Upbeat', 120, 62, 'major', [0, 4, 5, 3], 'four', { lead: 'square', arp: true, density: .85 }),
  m('upb2', 'Summer Splash', 'Upbeat', 126, 65, 'mixo', [0, 3, 6, 3], 'latin', { lead: 'triangle', arp: true }),
  m('upb3', 'Happy Feet', 'Upbeat', 134, 67, 'major', [0, 3, 4, 4], 'shuffle', { lead: 'square', bass: 'triangle' }),
  m('upb4', 'Bright Horizon', 'Upbeat', 116, 60, 'lydian', [0, 1, 4, 5], 'four', { lead: 'sawtooth', arp: true }),
  m('upb5', 'Feel Good Friday', 'Upbeat', 122, 64, 'major', [5, 3, 0, 4], 'four', { lead: 'square', bass: 'square', arp: true }),
  m('upb6', 'Pop Rocket', 'Upbeat', 128, 62, 'major', [0, 5, 3, 4], 'rock', { lead: 'sawtooth', pad: 'square', density: .9 }),
  m('upb7', 'Sunshine Skate', 'Upbeat', 138, 69, 'major', [0, 4, 3, 4], 'four', { lead: 'triangle', arp: true }),
  m('upb8', 'Weekend Party', 'Upbeat', 126, 57, 'dorian', [0, 3, 4, 3], 'four', { lead: 'square', bass: 'sawtooth', arp: true }),
  m('upb9', 'Bounce Back', 'Upbeat', 104, 60, 'mixo', [0, 6, 3, 4], 'hiphop', { lead: 'square', bass: 'square' }),
  m('upb10', 'Victory Lap', 'Upbeat', 144, 62, 'major', [3, 4, 5, 0], 'rock', { lead: 'square', arp: true }),
  m('upb11', 'Tropical Pop', 'Upbeat', 110, 65, 'major', [0, 5, 3, 4], 'latin', { lead: 'sine', arp: true, density: .8 }),
  m('upb12', 'Electric Smile', 'Upbeat', 128, 64, 'major', [0, 2, 3, 4], 'four', { lead: 'sawtooth', bass: 'sawtooth', arp: true }),
  m('holiday', 'Winter Holiday', 'Seasonal', 120, 64, 'major', [0, 3, 4, 0], 'shuffle', { lead: 'sine', pad: 'triangle', arp: true }),
];

function renderMusic(def: MusicDef): Promise<AudioBuffer> {
  const beat = 60 / def.bpm; const bar = beat * 4; const bars = Math.max(4, Math.min(16, Math.floor(32 / bar)));
  const len = bars * bar; const ctx = new OfflineAudioContext(2, Math.ceil(SR * (len + .5)), SR);
  const comp = ctx.createDynamicsCompressor(); comp.connect(ctx.destination);
  const out = ctx.createGain(); out.gain.value = .8; out.connect(comp);
  const sc = SCALES[def.scale]; const R = rng(def.seed);
  const note = (deg: number, oct = 0) => def.root + sc[((deg % 7) + 7) % 7] + 12 * (oct + Math.floor(deg / 7));
  let prevLead = 2;
  for (let b = 0; b < bars; b++) {
    const t0 = b * bar; const c = def.prog[b % def.prog.length]; const chord = [c, c + 2, c + 4];
    if (def.pad) chord.forEach(d => tone(ctx, out, { t: t0, wave: def.pad, f0: mtof(note(d)), d: bar + .1, g: .045, a: .25, lp: 1400 }));
    if (def.bass) for (let i = 0; i < 4; i++) if (def.drums !== 'none' || i % 2 === 0) tone(ctx, out, { t: t0 + i * beat, wave: def.bass, f0: mtof(note(c, -2) + (i === 3 && b % 2 ? 7 : 0)), d: beat * .9, g: .22, lp: 700 });
    if (def.arp) for (let i = 0; i < 8; i++) tone(ctx, out, { t: t0 + i * beat / 2, wave: 'triangle', f0: mtof(note(chord[i % 3] + (i > 3 ? 7 : 0), 1)), d: beat / 2, g: .045 });
    if (def.lead) {
      const dens = def.density ?? .7;
      for (let i = 0; i < 8; i++) {
        if (R() > dens) continue;
        prevLead = Math.max(0, Math.min(9, prevLead + Math.round((R() - .5) * 4)));
        const deg = i % 4 === 0 ? chord[Math.floor(R() * 3)] : c + prevLead;
        tone(ctx, out, { t: t0 + i * beat / 2, wave: def.lead, f0: mtof(note(deg, 1)), d: beat * (R() > .6 ? 1 : .5), g: .07, lp: 3000, vib: [5, 3] });
      }
    }
    drums(ctx, out, def.drums, t0, beat, b);
  }
  return ctx.startRendering();
}

function drums(c: Ctx, o: Out, kind: Drums, t0: number, beat: number, bar: number) {
  const s = beat / 4; const at = (steps: number[], fn: (t: number) => void) => steps.forEach(i => fn(t0 + i * s));
  const sw = (i: number) => t0 + i * s + (i % 2 ? s * .25 : 0);
  if (bar === 0 && kind !== 'none') crash(c, o, t0, .12);
  switch (kind) {
    case 'four': at([0, 4, 8, 12], t => kick(c, o, t)); at([4, 12], t => clap(c, o, t)); at([2, 6, 10, 14], t => hat(c, o, t, .12)); break;
    case 'hiphop': at([0, 7, 10], t => kick(c, o, t)); at([4, 12], t => snare(c, o, t)); for (let i = 0; i < 16; i += 2) hat(c, o, sw(i), .07); break;
    case 'rock': at([0, 8, 10], t => kick(c, o, t)); at([4, 12], t => snare(c, o, t, .45)); for (let i = 0; i < 16; i += 2) hat(c, o, t0 + i * s, .09, .08); break;
    case 'dnb': at([0, 10], t => kick(c, o, t)); at([4, 12], t => snare(c, o, t, .45)); for (let i = 0; i < 16; i++) hat(c, o, t0 + i * s, .06); break;
    case 'trap': at([0, 6, 11], t => kick(c, o, t, 1)); at([8], t => clap(c, o, t)); for (let i = 0; i < 16; i++) { hat(c, o, t0 + i * s, .07); if (i === 14 && bar % 2) for (let k = 1; k < 4; k++) hat(c, o, t0 + i * s + k * s / 3, .05); } break;
    case 'latin': at([0, 3, 8, 11], t => kick(c, o, t, .7)); at([6, 14], t => tone(c, o, { t, wave: 'triangle', f0: 900, d: .05, g: .15 })); at([2, 5, 10, 13], t => tone(c, o, { t, f0: 420, f1: 380, d: .15, g: .18 })); for (let i = 0; i < 16; i++) hat(c, o, t0 + i * s, .04); break;
    case 'shuffle': at([0, 8], t => kick(c, o, t, .7)); at([4, 12], t => snare(c, o, t, .25)); for (let i = 0; i < 16; i += 2) hat(c, o, sw(i), .07); break;
    case 'march': at([0, 8], t => kick(c, o, t, 1)); for (let i = 0; i < 16; i++) if (i % 4 === 2 || i === 14 || i === 15) snare(c, o, t0 + i * s, .2); at([0], t => tone(c, o, { t, f0: 60, f1: 40, d: 1.2, g: .5 })); break;
    case 'soft': at([0, 10], t => kick(c, o, t, .5)); at([4, 12], t => noise(c, o, { t, d: .1, g: .1, type: 'bandpass', f0: 3000 })); for (let i = 0; i < 16; i += 4) hat(c, o, t0 + (i + 2) * s, .05); break;
    case 'none': break;
  }
}

// ---------- Sound effects ----------
export type SfxDef = { id: string; name: string; cat: string; len: number; build: (c: Ctx, o: Out) => void };
const fx = (id: string, name: string, cat: string, len: number, build: SfxDef['build']): SfxDef => ({ id, name, cat, len, build });
const seq = (notes: number[], step: number, wave: OscillatorType, g = .2, d = step * 1.5, t0 = 0) => (c: Ctx, o: Out) => notes.forEach((n, i) => n && tone(c, o, { t: t0 + i * step, wave, f0: mtof(n), d, g }));

export const SFX: SfxDef[] = [
  // UI
  fx('click', 'Click', 'UI', .1, (c, o) => tone(c, o, { wave: 'square', f0: 1800, f1: 1200, d: .03, g: .2 })),
  fx('pop', 'Pop', 'UI', .2, (c, o) => tone(c, o, { f0: 400, f1: 1000, d: .1, g: .5 })),
  fx('bubble', 'Bubble', 'UI', .25, (c, o) => tone(c, o, { f0: 300, f1: 1400, d: .14, g: .4 })),
  fx('tick', 'Tick', 'UI', .1, (c, o) => noise(c, o, { d: .02, g: .4, type: 'highpass', f0: 4000 })),
  fx('toggle', 'Toggle', 'UI', .2, (c, o) => { tone(c, o, { wave: 'square', f0: 900, d: .03, g: .15 }); tone(c, o, { t: .07, wave: 'square', f0: 1300, d: .03, g: .15 }); }),
  fx('ding', 'Notification ding', 'UI', 1, (c, o) => { tone(c, o, { f0: 1319, d: .8, g: .3 }); tone(c, o, { t: .12, f0: 1760, d: .8, g: .25 }); }),
  fx('success', 'Success chime', 'UI', 1, seq([72, 76, 79, 84], .09, 'triangle', .25, .5)),
  fx('error', 'Error buzz', 'UI', .6, (c, o) => { tone(c, o, { wave: 'square', f0: 140, d: .18, g: .2, lp: 1200 }); tone(c, o, { t: .22, wave: 'square', f0: 120, d: .25, g: .2, lp: 1200 }); }),
  fx('typing', 'Keyboard typing', 'UI', 1.6, (c, o) => { for (let i = 0; i < 12; i++) noise(c, o, { t: i * .12 + Math.random() * .04, d: .03, g: .35, type: 'bandpass', f0: 2500 + Math.random() * 2000, q: 2 }); }),
  fx('shutter', 'Camera shutter', 'UI', .4, (c, o) => { noise(c, o, { d: .05, g: .5, type: 'highpass', f0: 2000 }); noise(c, o, { t: .09, d: .06, g: .4, type: 'highpass', f0: 1500 }); }),
  fx('cash', 'Cash register', 'UI', 1.2, (c, o) => { noise(c, o, { d: .15, g: .3, type: 'bandpass', f0: 3000 }); tone(c, o, { t: .15, f0: 2637, d: 1, g: .25 }); tone(c, o, { t: .15, f0: 3520, d: .8, g: .15 }); }),
  fx('sent', 'Message sent', 'UI', .5, (c, o) => { noise(c, o, { d: .25, g: .2, type: 'bandpass', f0: 600, f1: 4000, swell: true }); tone(c, o, { t: .22, f0: 900, f1: 1500, d: .1, g: .3 }); }),
  fx('like', 'Like / heart', 'UI', .5, (c, o) => { tone(c, o, { f0: 600, f1: 1200, d: .12, g: .3 }); tone(c, o, { t: .1, f0: 1500, d: .3, g: .2 }); }),
  fx('subscribe', 'Subscribe bell', 'UI', 1.5, (c, o) => [0, .25].forEach(t => { tone(c, o, { t, f0: 1568, d: 1, g: .25 }); tone(c, o, { t, f0: 3136, d: .6, g: .08 }); })),
  // Transitions
  fx('whoosh', 'Whoosh', 'Transitions', .7, (c, o) => noise(c, o, { d: .6, g: .5, type: 'bandpass', f0: 300, f1: 2500, q: 1.5, swell: true })),
  fx('swoosh', 'Swoosh down', 'Transitions', .7, (c, o) => noise(c, o, { d: .6, g: .5, type: 'bandpass', f0: 3000, f1: 250, q: 1.5, swell: true })),
  fx('swish', 'Fast swish', 'Transitions', .35, (c, o) => noise(c, o, { d: .25, g: .6, type: 'bandpass', f0: 1200, f1: 6000, q: 2, swell: true })),
  fx('riser', 'Riser', 'Transitions', 2.5, (c, o) => { noise(c, o, { d: 2.3, g: .3, type: 'highpass', f0: 300, f1: 6000, swell: true }); tone(c, o, { wave: 'sawtooth', f0: 110, f1: 880, d: 2.3, g: .08, a: 2, lp: 2500 }); }),
  fx('down', 'Downlifter', 'Transitions', 2.2, (c, o) => { noise(c, o, { d: 2, g: .35, type: 'lowpass', f0: 8000, f1: 150 }); tone(c, o, { f0: 400, f1: 40, d: 2, g: .3 }); }),
  fx('revcym', 'Reverse cymbal', 'Transitions', 2, (c, o) => noise(c, o, { d: 1.8, g: .35, type: 'highpass', f0: 5000, swell: true })),
  fx('sweep', 'Glitch transition', 'Transitions', .6, (c, o) => { for (let i = 0; i < 8; i++) tone(c, o, { t: i * .06, wave: 'square', f0: 200 + Math.random() * 2000, d: .05, g: .1 }); }),
  fx('zoom', 'Zoom in', 'Transitions', .8, (c, o) => { tone(c, o, { wave: 'sawtooth', f0: 100, f1: 1600, d: .7, g: .1, lp: 3000 }); noise(c, o, { d: .7, g: .2, type: 'bandpass', f0: 400, f1: 5000, swell: true }); }),
  fx('pageflip', 'Page flip', 'Transitions', .4, (c, o) => noise(c, o, { d: .3, g: .4, type: 'bandpass', f0: 2000, f1: 5000, q: .6, swell: true })),
  // Impacts
  fx('boom', 'Cinematic boom', 'Impacts', 2.5, (c, o) => { tone(c, o, { f0: 90, f1: 28, d: 2.2, g: .9 }); noise(c, o, { d: 1.5, g: .4, type: 'lowpass', f0: 1200, f1: 80 }); }),
  fx('thud', 'Thud', 'Impacts', .5, (c, o) => { tone(c, o, { f0: 120, f1: 50, d: .35, g: .8 }); noise(c, o, { d: .1, g: .2, type: 'lowpass', f0: 800 }); }),
  fx('punch', 'Punch', 'Impacts', .4, (c, o) => { tone(c, o, { f0: 180, f1: 60, d: .2, g: .8 }); noise(c, o, { d: .12, g: .5, type: 'bandpass', f0: 1500 }); }),
  fx('slam', 'Door slam', 'Impacts', .8, (c, o) => { noise(c, o, { d: .5, g: .7, type: 'lowpass', f0: 2000, f1: 200 }); tone(c, o, { f0: 90, f1: 60, d: .4, g: .6 }); }),
  fx('explosion', 'Explosion', 'Impacts', 3, (c, o) => { noise(c, o, { d: 2.8, g: .9, type: 'lowpass', f0: 3000, f1: 60 }); tone(c, o, { f0: 70, f1: 25, d: 2, g: .8 }); }),
  fx('hit', 'Trailer hit', 'Impacts', 3, (c, o) => { tone(c, o, { f0: 60, f1: 35, d: 2.5, g: .9 }); [110, 116.5, 220].forEach(f => tone(c, o, { wave: 'sawtooth', f0: f, d: 2.5, g: .08, lp: 900 })); crash(c, o, 0, .3); }),
  fx('glass', 'Glass break', 'Impacts', 1.5, (c, o) => { noise(c, o, { d: .4, g: .5, type: 'highpass', f0: 3000 }); for (let i = 0; i < 14; i++) tone(c, o, { t: Math.random() * .6, f0: 3000 + Math.random() * 5000, d: .15, g: .08 }); }),
  fx('clapfx', 'Hand clap', 'Impacts', .3, (c, o) => clap(c, o, 0)),
  fx('applause', 'Applause', 'Impacts', 3, (c, o) => { for (let i = 0; i < 120; i++) noise(c, o, { t: Math.random() * 2.6, d: .06, g: .12, type: 'bandpass', f0: 800 + Math.random() * 2200, q: 1.5 }); }),
  // Game
  fx('coin', 'Coin', 'Game', .5, (c, o) => { tone(c, o, { wave: 'square', f0: 988, d: .08, g: .15 }); tone(c, o, { t: .08, wave: 'square', f0: 1319, d: .35, g: .15 }); }),
  fx('jump', 'Jump', 'Game', .3, (c, o) => tone(c, o, { wave: 'square', f0: 250, f1: 750, d: .2, g: .15 })),
  fx('powerup', 'Power up', 'Game', .8, seq([60, 64, 67, 72, 76, 79, 84], .07, 'square', .12, .1)),
  fx('laser', 'Laser', 'Game', .4, (c, o) => tone(c, o, { wave: 'sawtooth', f0: 1500, f1: 150, d: .3, g: .15 })),
  fx('blip', 'Blip', 'Game', .15, (c, o) => tone(c, o, { wave: 'square', f0: 660, d: .08, g: .12 })),
  fx('gameover', 'Game over', 'Game', 1.6, seq([67, 64, 60, 55], .3, 'square', .12, .35)),
  fx('levelup', 'Level up', 'Game', 1, seq([60, 67, 72, 76, 79, 84, 0, 88], .08, 'square', .12, .2)),
  fx('oneup', 'Extra life', 'Game', .8, seq([76, 79, 88, 84, 86, 91], .1, 'square', .12, .12)),
  fx('8bitboom', '8-bit explosion', 'Game', 1, (c, o) => noise(c, o, { d: .9, g: .6, type: 'lowpass', f0: 2500, f1: 100, q: 4 })),
  fx('shoot', 'Shoot', 'Game', .3, (c, o) => noise(c, o, { d: .25, g: .5, type: 'bandpass', f0: 3000, f1: 300, q: 3 })),
  fx('hurt', 'Hurt', 'Game', .3, (c, o) => tone(c, o, { wave: 'square', f0: 400, f1: 100, d: .25, g: .15 })),
  fx('select', 'Menu select', 'Game', .3, seq([84, 91], .06, 'square', .1, .12)),
  // Cartoon
  fx('boing', 'Boing', 'Cartoon', .8, (c, o) => tone(c, o, { f0: 120, f1: 380, d: .7, g: .4, vib: [14, 40] })),
  fx('slideup', 'Slide whistle up', 'Cartoon', 1, (c, o) => tone(c, o, { f0: 400, f1: 1800, d: .8, g: .25, vib: [6, 10], lin: true })),
  fx('slidedown', 'Slide whistle down', 'Cartoon', 1, (c, o) => tone(c, o, { f0: 1800, f1: 300, d: .8, g: .25, vib: [6, 10], lin: true })),
  fx('spring', 'Spring', 'Cartoon', .6, (c, o) => tone(c, o, { wave: 'triangle', f0: 200, f1: 900, d: .5, g: .3, vib: [25, 120] })),
  fx('honk', 'Clown horn', 'Cartoon', .8, (c, o) => [0, .35].forEach(t => tone(c, o, { t, wave: 'sawtooth', f0: 330, f1: 300, d: .3, g: .2, lp: 1500 }))),
  fx('rimshot', 'Ba-dum-tss', 'Cartoon', 1.6, (c, o) => { snare(c, o, 0, .3); tone(c, o, { t: .2, f0: 160, f1: 120, d: .2, g: .5 }); kick(c, o, .4); crash(c, o, .4, .3); }),
  fx('tada', 'Ta-da!', 'Cartoon', 1.6, (c, o) => { tone(c, o, { wave: 'sawtooth', f0: mtof(67), d: .15, g: .1, lp: 2500 }); [60, 64, 67, 72].forEach(n => tone(c, o, { t: .18, wave: 'sawtooth', f0: mtof(n), d: 1.3, g: .08, lp: 2500 })); }),
  fx('cuckoo', 'Cuckoo', 'Cartoon', 1.4, (c, o) => [0, .6].forEach(t => { tone(c, o, { t, f0: 784, d: .2, g: .3 }); tone(c, o, { t: t + .22, f0: 622, d: .3, g: .3 }); })),
  fx('cork', 'Cork pop', 'Cartoon', .3, (c, o) => { tone(c, o, { f0: 600, f1: 200, d: .06, g: .6 }); noise(c, o, { d: .05, g: .3, type: 'bandpass', f0: 1500 }); }),
  fx('sadtrombone', 'Sad trombone', 'Cartoon', 2.4, (c, o) => [62, 61, 60].forEach((n, i) => tone(c, o, { t: i * .45, wave: 'sawtooth', f0: mtof(n), d: i === 2 ? 1.4 : .45, g: .12, lp: 1200, vib: i === 2 ? [6, 6] : undefined }))),
  fx('squeak', 'Squeaky toy', 'Cartoon', .4, (c, o) => tone(c, o, { f0: 1200, f1: 2200, d: .2, g: .2, vib: [30, 100] })),
  fx('tiptoe', 'Tiptoe', 'Cartoon', 1.6, seq([72, 0, 74, 0, 76, 0, 77], .2, 'triangle', .15, .1)),
  // Sci-fi
  fx('teleport', 'Teleport', 'Sci-fi', 1.2, (c, o) => { tone(c, o, { f0: 200, f1: 3000, d: 1, g: .2, vib: [30, 200] }); noise(c, o, { d: 1, g: .15, type: 'highpass', f0: 2000, swell: true }); }),
  fx('powerdown', 'Power down', 'Sci-fi', 1.6, (c, o) => tone(c, o, { wave: 'sawtooth', f0: 800, f1: 40, d: 1.5, g: .2, lp: 2000 })),
  fx('siren', 'Alarm siren', 'Sci-fi', 2.6, (c, o) => { for (let i = 0; i < 4; i++) tone(c, o, { t: i * .6, wave: 'sawtooth', f0: 600, f1: 950, d: .6, g: .1, lp: 2500, lin: true }); }),
  fx('radar', 'Radar beeps', 'Sci-fi', 2, (c, o) => { for (let i = 0; i < 4; i++) tone(c, o, { t: i * .45, f0: 1600, d: .25, g: .2 }); }),
  fx('robot', 'Robot talk', 'Sci-fi', 1.4, (c, o) => { for (let i = 0; i < 10; i++) tone(c, o, { t: i * .12, wave: 'square', f0: 150 + Math.random() * 500, d: .1, g: .1, lp: 1800 }); }),
  fx('warp', 'Warp speed', 'Sci-fi', 2, (c, o) => { tone(c, o, { wave: 'sawtooth', f0: 60, f1: 2000, d: 1.8, g: .12, lp: 3000 }); noise(c, o, { d: 1.9, g: .25, type: 'bandpass', f0: 200, f1: 8000, swell: true }); }),
  fx('scanner', 'Scanner', 'Sci-fi', 1.5, (c, o) => tone(c, o, { f0: 900, d: 1.4, g: .15, vib: [8, 300] })),
  fx('ufo', 'UFO', 'Sci-fi', 2.5, (c, o) => tone(c, o, { f0: 500, f1: 700, d: 2.4, g: .2, vib: [9, 150], lin: true })),
  fx('forcefield', 'Force field', 'Sci-fi', 2, (c, o) => [110, 111.5, 220].forEach(f => tone(c, o, { wave: 'sawtooth', f0: f, d: 1.9, g: .07, a: .4, lp: 900 }))),
  fx('dataglitch', 'Data glitch', 'Sci-fi', .8, (c, o) => { for (let i = 0; i < 16; i++) noise(c, o, { t: Math.random() * .6, d: .03, g: .3, type: 'bandpass', f0: 500 + Math.random() * 6000, q: 8 }); }),
  // Nature & ambience
  fx('rain', 'Rain', 'Nature', 5, (c, o) => { noise(c, o, { d: 5, g: .25, type: 'lowpass', f0: 5000, a: .8 }); for (let i = 0; i < 60; i++) noise(c, o, { t: Math.random() * 4.8, d: .02, g: .15, type: 'highpass', f0: 3000 }); }),
  fx('ocean', 'Ocean waves', 'Nature', 6, (c, o) => [0, 3].forEach(t => noise(c, o, { t, d: 3, g: .4, type: 'lowpass', f0: 400, f1: 1800, swell: true }))),
  fx('wind', 'Wind', 'Nature', 5, (c, o) => noise(c, o, { d: 4.8, g: .3, type: 'bandpass', f0: 300, f1: 900, q: 4, swell: true })),
  fx('thunder', 'Thunder', 'Nature', 4, (c, o) => { noise(c, o, { d: .3, g: .6, type: 'highpass', f0: 1000 }); noise(c, o, { t: .1, d: 3.8, g: .8, type: 'lowpass', f0: 900, f1: 60 }); }),
  fx('heartbeat', 'Heartbeat', 'Nature', 2.4, (c, o) => { for (let i = 0; i < 3; i++) { tone(c, o, { t: i * .8, f0: 70, f1: 45, d: .15, g: .9 }); tone(c, o, { t: i * .8 + .2, f0: 60, f1: 40, d: .15, g: .7 }); } }),
  fx('clock', 'Clock tick-tock', 'Nature', 2, (c, o) => { for (let i = 0; i < 4; i++) noise(c, o, { t: i * .5, d: .03, g: .5, type: 'bandpass', f0: i % 2 ? 2000 : 3000, q: 6 }); }),
  fx('footsteps', 'Footsteps', 'Nature', 2.2, (c, o) => { for (let i = 0; i < 5; i++) noise(c, o, { t: i * .42, d: .12, g: .5, type: 'lowpass', f0: 700 }); }),
  fx('birds', 'Birds chirping', 'Nature', 3, (c, o) => { for (let i = 0; i < 9; i++) { const t = Math.random() * 2.6, f = 2500 + Math.random() * 2000; tone(c, o, { t, f0: f, f1: f * 1.4, d: .08, g: .12 }); tone(c, o, { t: t + .1, f0: f * 1.2, f1: f * .9, d: .08, g: .1 }); } }),
  fx('fire', 'Crackling fire', 'Nature', 4, (c, o) => { noise(c, o, { d: 4, g: .12, type: 'lowpass', f0: 600, a: .5 }); for (let i = 0; i < 40; i++) noise(c, o, { t: Math.random() * 3.8, d: .015, g: .4, type: 'highpass', f0: 2000 }); }),
  fx('splash', 'Water splash', 'Nature', 1.2, (c, o) => { noise(c, o, { d: 1, g: .6, type: 'bandpass', f0: 2500, f1: 600, q: .8 }); for (let i = 0; i < 6; i++) tone(c, o, { t: .1 + Math.random() * .5, f0: 600, f1: 1500, d: .08, g: .1 }); }),
  // Musical stings
  fx('drumroll', 'Drum roll + crash', 'Musical', 3.2, (c, o) => { for (let i = 0; i < 40; i++) snare(c, o, i * .05, .08 + i * .004); kick(c, o, 2); crash(c, o, 2, .35); }),
  fx('crash', 'Crash cymbal', 'Musical', 2, (c, o) => crash(c, o, 0, .4)),
  fx('gong', 'Gong', 'Musical', 4, (c, o) => [1, 2.4, 3.1, 4.2].forEach((k, i) => tone(c, o, { f0: 98 * k, d: 3.8 - i * .5, g: .25 / (i + 1), vib: [3, 2] }))),
  fx('harp', 'Harp glissando', 'Musical', 2, seq([60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84], .06, 'triangle', .12, 1)),
  fx('fanfare', 'Victory fanfare', 'Musical', 2.4, (c, o) => { seq([67, 67, 67, 72], .15, 'sawtooth', .08, .14)(c, o); [60, 64, 67, 72].forEach(n => tone(c, o, { t: .45, wave: 'sawtooth', f0: mtof(n), d: 1.6, g: .07, lp: 2500 })); }),
  fx('suspense', 'Suspense sting', 'Musical', 3, (c, o) => [55, 56, 61, 62].forEach(n => tone(c, o, { wave: 'sawtooth', f0: mtof(n), d: 2.8, g: .06, a: .05, lp: 1500, vib: [5, 3] }))),
  fx('sparkle', 'Magic sparkle', 'Musical', 1.5, (c, o) => { for (let i = 0; i < 16; i++) tone(c, o, { t: i * .06, f0: 2000 + Math.random() * 3000, d: .3, g: .08 }); }),
  fx('doorbell', 'Doorbell', 'Musical', 1.8, (c, o) => { tone(c, o, { f0: 659, d: .9, g: .3 }); tone(c, o, { t: .5, f0: 523, d: 1.2, g: .3 }); }),
  fx('phone', 'Phone ringing', 'Musical', 2.5, (c, o) => { for (let i = 0; i < 2; i++) for (let k = 0; k < 10; k++) tone(c, o, { t: i * 1.2 + k * .05, f0: k % 2 ? 1300 : 1600, d: .05, g: .12 }); }),
  fx('piano', 'Piano chord', 'Musical', 2.5, (c, o) => [60, 64, 67, 72].forEach(n => tone(c, o, { f0: mtof(n), d: 2.3, g: .15, a: .005 }))),
  fx('bass', 'Bass drop', 'Musical', 2, (c, o) => tone(c, o, { f0: 120, f1: 30, d: 1.9, g: .9 })),
  fx('xylo', 'Xylophone up', 'Musical', 1, seq([72, 76, 79, 84], .1, 'sine', .3, .25)),
];

function renderSfx(def: SfxDef) {
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * (def.len + .3)), SR);
  const g = ctx.createGain(); g.gain.value = .9; g.connect(ctx.destination); def.build(ctx, g);
  return ctx.startRendering();
}

// ---------- Loading & playback ----------
let shared: AudioContext | null = null;
export const audioCtx = () => (shared ??= new AudioContext());
const cache = new Map<string, Promise<AudioBuffer>>();

export function loadBuffer(src: string): Promise<AudioBuffer> {
  let p = cache.get(src);
  if (!p) {
    const [k, id] = src.split(':');
    const mu = k === 'm' ? MUSIC.find(x => x.id === id) : undefined; const sf = k === 's' ? SFX.find(x => x.id === id) : undefined;
    p = mu ? renderMusic(mu) : sf ? renderSfx(sf) : fetch(src).then(r => r.arrayBuffer()).then(b => audioCtx().decodeAudioData(b));
    p.catch(() => cache.delete(src)); cache.set(src, p);
  }
  return p;
}

/** Schedule the tracks on a context, from timeline position `from` up to `end`. Returns a stop function. */
export async function scheduleTracks(ctx: BaseAudioContext, dest: AudioNode, tracks: Track[], from: number, end: number, duck?: Duck) {
  const bufs = await Promise.all(tracks.map(t => loadBuffer(t.src).catch(() => null)));
  const now = ctx.currentTime + .03; const nodes: AudioBufferSourceNode[] = [];
  tracks.forEach((t, i) => {
    const b = bufs[i]; if (!b) return;
    const natural = t.loop ? end : t.start + b.duration - (t.off ?? 0); const tEnd = Math.min(end, t.len ? Math.min(t.start + t.len, t.loop ? Infinity : natural) : natural); if (tEnd <= from) return;
    const s = ctx.createBufferSource(); s.buffer = b; s.loop = !!t.loop; const g = ctx.createGain();
    const off = Math.max(0, from - t.start); const when = now + Math.max(0, t.start - from); const stopAt = now + (tEnd - from);
    g.gain.setValueAtTime(t.vol, when);
    if (t.loop || tEnd < t.start + b.duration) { const fade = Math.min(.8, (stopAt - when) / 3); g.gain.setValueAtTime(t.vol, Math.max(when, stopAt - fade)); g.gain.linearRampToValueAtTime(0, stopAt); }
    let node: AudioNode = s;
    const chain = (n: AudioNode) => { node.connect(n); node = n; };
    if (t.denoise) { const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90; chain(hp); const lp = ctx.createBiquadFilter(); lp.frequency.value = 7500; chain(lp); const hum = ctx.createBiquadFilter(); hum.type = 'notch'; hum.frequency.value = 60; chain(hum); const c = ctx.createDynamicsCompressor(); c.threshold.value = -28; c.ratio.value = 3; chain(c); }
    if (t.isolate) { const sp = ctx.createGain(); sp.channelCount = 1; sp.channelCountMode = 'explicit'; chain(sp); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 180; chain(hp); const pk = ctx.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 2500; pk.gain.value = 5; chain(pk); const lp = ctx.createBiquadFilter(); lp.frequency.value = 4200; chain(lp); }
    if (duck && !t.voice && !t.src.startsWith('s:')) {
      const dg = ctx.createGain(); chain(dg); const lo = 1 - duck.amount; const at = (x: number) => now + (x - from);
      duck.ranges.forEach(([a, b]) => { if (b < from || a > tEnd) return; const s0 = Math.max(now, at(a - .25)); dg.gain.setValueAtTime(1, s0); dg.gain.linearRampToValueAtTime(lo, Math.max(s0 + .01, at(a))); dg.gain.setValueAtTime(lo, Math.max(s0 + .02, at(b))); dg.gain.linearRampToValueAtTime(1, Math.max(s0 + .03, at(b + .4))); });
    }
    node.connect(g).connect(dest); s.start(when, ((t.off ?? 0) + off) % b.duration); s.stop(stopAt); nodes.push(s);
  });
  return () => nodes.forEach(n => { try { n.stop(); } catch { /* already stopped */ } });
}

let previewStop: (() => void) | null = null;
export async function previewSound(src: string) {
  previewStop?.(); const ctx = audioCtx(); await ctx.resume();
  const b = await loadBuffer(src); const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start();
  previewStop = () => { try { s.stop(); } catch { /* noop */ } };
  return previewStop;
}
export const stopPreview = () => { previewStop?.(); previewStop = null; };
export const soundName = (src: string) => { const [k, id] = src.split(':'); return (k === 'm' ? MUSIC.find(x => x.id === id)?.name : k === 's' ? SFX.find(x => x.id === id)?.name : undefined) ?? 'Audio'; };

/** Finds where speech/voice is present: windows whose loudness passes a threshold, merged into ranges. */
export async function voiceRanges(sources: { src: string; start: number; off: number; len: number }[]): Promise<[number, number][]> {
  const out: [number, number][] = [];
  for (const v of sources) {
    const b = await loadBuffer(v.src).catch(() => null); if (!b) continue;
    const d = b.getChannelData(0); const win = Math.floor(b.sampleRate * .1); let on = -1;
    const n = Math.min(Math.floor((v.off + v.len) * 10), Math.floor(d.length / win));
    for (let w = Math.floor(v.off * 10); w <= n; w++) {
      let e = 0; for (let i = w * win; i < Math.min(d.length, (w + 1) * win); i += 4) e += d[i] * d[i];
      const loud = w < n && Math.sqrt(e / (win / 4)) > .03; const t = v.start + w / 10 - v.off;
      if (loud && on < 0) on = t; else if (!loud && on >= 0) { out.push([on, t]); on = -1; }
    }
  }
  out.sort((a, b) => a[0] - b[0]);
  return out.reduce<[number, number][]>((m, r) => { const l = m[m.length - 1]; if (l && r[0] - l[1] < .6) l[1] = Math.max(l[1], r[1]); else m.push([...r]); return m; }, []);
}
