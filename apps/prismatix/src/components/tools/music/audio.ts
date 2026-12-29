// Shared Web Audio instruments for Prismatix music tools.
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let analyser: AnalyserNode | null = null;
export function audio() {
  if (!ctx) {
    ctx = new AudioContext(); master = ctx.createGain(); master.gain.value = .8;
    const comp = ctx.createDynamicsCompressor(); analyser = ctx.createAnalyser(); analyser.fftSize = 1024;
    master.connect(comp); comp.connect(analyser); analyser.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return { ctx, out: master!, analyser: analyser! };
}
export const midiHz = (n: number) => 440 * 2 ** ((n - 69) / 12);
const noiseBuf = (c: BaseAudioContext) => { const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; };

export type Drum = 'kick' | 'snare' | 'hat' | 'openhat' | 'clap' | 'tom' | 'rim' | 'cowbell';
export function drum(c: BaseAudioContext, out: AudioNode, kind: Drum, t: number, vel = 1) {
  const g = c.createGain(); g.connect(out);
  const osc = (type: OscillatorType, f0: number, f1: number, dur: number, vol: number) => { const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); const gg = c.createGain(); gg.gain.setValueAtTime(vol * vel, t); gg.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(gg); gg.connect(g); o.start(t); o.stop(t + dur + .02); };
  const noise = (hp: number, dur: number, vol: number, bp = false) => { const s = c.createBufferSource(); s.buffer = noiseBuf(c); const f = c.createBiquadFilter(); f.type = bp ? 'bandpass' : 'highpass'; f.frequency.value = hp; const gg = c.createGain(); gg.gain.setValueAtTime(vol * vel, t); gg.gain.exponentialRampToValueAtTime(.001, t + dur); s.connect(f); f.connect(gg); gg.connect(g); s.start(t); s.stop(t + dur + .02); };
  if (kind === 'kick') osc('sine', 150, 40, .45, 1.2);
  if (kind === 'snare') { osc('triangle', 220, 120, .12, .5); noise(1500, .2, .6); }
  if (kind === 'hat') noise(7000, .05, .35);
  if (kind === 'openhat') noise(6500, .3, .3);
  if (kind === 'clap') { [0, .012, .024].forEach(d => { const s = c.createBufferSource(); s.buffer = noiseBuf(c); const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1200; const gg = c.createGain(); gg.gain.setValueAtTime(.7 * vel, t + d); gg.gain.exponentialRampToValueAtTime(.001, t + d + .12); s.connect(f); f.connect(gg); gg.connect(g); s.start(t + d); s.stop(t + d + .15); }); }
  if (kind === 'tom') osc('sine', 220, 90, .3, .8);
  if (kind === 'rim') { osc('square', 1700, 1600, .03, .25); noise(3000, .02, .3, true); }
  if (kind === 'cowbell') { osc('square', 800, 790, .25, .18); osc('square', 540, 535, .25, .18); }
}

export type SynthOpts = { wave: OscillatorType; attack: number; decay: number; sustain: number; release: number; cutoff: number; res: number; detune: number; vol: number };
export const DEFAULT_SYNTH: SynthOpts = { wave: 'sawtooth', attack: .01, decay: .2, sustain: .5, release: .3, cutoff: 2400, res: 4, detune: 8, vol: .35 };
export function note(c: BaseAudioContext, out: AudioNode, midi: number, t: number, len: number, o: SynthOpts) {
  const f = c.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = o.res; f.frequency.setValueAtTime(o.cutoff * 1.8, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, o.cutoff), t + o.attack + o.decay);
  const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(o.vol, t + o.attack); g.gain.linearRampToValueAtTime(o.vol * o.sustain, t + o.attack + o.decay);
  const end = t + Math.max(len, o.attack + o.decay); g.gain.setValueAtTime(o.vol * o.sustain, end); g.gain.exponentialRampToValueAtTime(.0001, end + o.release);
  [-o.detune, o.detune].forEach(d => { const os = c.createOscillator(); os.type = o.wave; os.frequency.value = midiHz(midi); os.detune.value = d; os.connect(f); os.start(t); os.stop(end + o.release + .05); });
  f.connect(g); g.connect(out);
  return { stop: (at: number) => { g.gain.cancelScheduledValues(at); g.gain.setValueAtTime(g.gain.value, at); g.gain.exponentialRampToValueAtTime(.0001, at + o.release); } };
}
export function makeFx(c: BaseAudioContext, out: AudioNode, delayMix: number, reverbMix: number) {
  const input = c.createGain(); input.connect(out);
  const dl = c.createDelay(1); dl.delayTime.value = .28; const fb = c.createGain(); fb.gain.value = .35; const dm = c.createGain(); dm.gain.value = delayMix;
  input.connect(dl); dl.connect(fb); fb.connect(dl); dl.connect(dm); dm.connect(out);
  const cv = c.createConvolver(); const len = c.sampleRate * 2.2, ir = c.createBuffer(2, len, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; } cv.buffer = ir;
  const rm = c.createGain(); rm.gain.value = reverbMix; input.connect(cv); cv.connect(rm); rm.connect(out);
  return input;
}
export function wav(buf: AudioBuffer) {
  const ch = buf.numberOfChannels, len = buf.length * ch * 2 + 44, ab = new ArrayBuffer(len), v = new DataView(ab); let p = 0;
  const s = (str: string) => { for (const x of str) v.setUint8(p++, x.charCodeAt(0)); }; const u32 = (n: number) => { v.setUint32(p, n, true); p += 4; }; const u16 = (n: number) => { v.setUint16(p, n, true); p += 2; };
  s('RIFF'); u32(len - 8); s('WAVE'); s('fmt '); u32(16); u16(1); u16(ch); u32(buf.sampleRate); u32(buf.sampleRate * ch * 2); u16(ch * 2); u16(16); s('data'); u32(buf.length * ch * 2);
  const data = Array.from({ length: ch }, (_, i) => buf.getChannelData(i));
  for (let i = 0; i < buf.length; i++) for (let c = 0; c < ch; c++) { const x = Math.max(-1, Math.min(1, data[c][i])); v.setInt16(p, x < 0 ? x * 0x8000 : x * 0x7fff, true); p += 2; }
  return new Blob([ab], { type: 'audio/wav' });
}
