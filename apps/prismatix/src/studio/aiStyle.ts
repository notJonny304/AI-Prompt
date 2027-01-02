import type { AnimId, Ease, TextAnimId, TextFxId, Transition } from './types';

/** The look of one AI generation: picked at random here, so the AI can't keep reusing its favourites. */
export type Palette = { id: string; tags: string[]; bg1: string; bg2: string; fg: string; a1: string; a2: string };
export type Fonts = { id: string; tags: string[]; head: string; body: string; weight: number; width: number };
export type Motion = { id: string; enter: AnimId[]; text: TextAnimId[]; loop: AnimId[]; transitions: Transition[]; ease: Ease };
export const BACKGROUNDS = ['gradient', 'radial', 'orbs', 'corners', 'stripes', 'waves', 'dots', 'rings', 'confetti', 'grid', 'blocks', 'solid'] as const;
export type Background = (typeof BACKGROUNDS)[number];
export type Look = { palette: Palette; fonts: Fonts; motion: Motion; backgrounds: Background[]; fx: TextFxId; comp: number; bullets: number };

const P = (id: string, tags: string, c: string): Palette => { const [bg1, bg2, fg, a1, a2] = c.split(' ').map(x => `#${x}`); return { id, tags: tags.split(' '), bg1, bg2, fg, a1, a2 }; };
export const PALETTES: Palette[] = [
  P('midnight', 'dark', '0d0f17 1e1b4b ffffff 5ef0ff ff5edb'), P('forest', 'dark earthy', '0b2016 1b4332 f1faee 95d5b2 ffd166'),
  P('wine', 'dark warm', '2b0a18 590d22 fff0f3 ff8fa3 ffd6a5'), P('espresso', 'dark earthy warm', '1c120d 3b2417 f5ebe0 e6a15c c9ada7'),
  P('ocean', 'dark', '03172b 023e7d eaf6ff 48cae4 90e0ef'), P('slate', 'dark', '111827 374151 f9fafb fbbf24 60a5fa'),
  P('noir', 'dark', '0a0a0a 1f1f1f f5f5f5 ef4444 d4d4d4'), P('plum', 'dark vivid', '240046 3c096c ffffff ff9e00 e0aaff'),
  P('neonclub', 'dark neon', '050014 14003a ffffff 39ff14 ff00e5'), P('cyber', 'dark neon', '00060f 001d3d e0fbfc 00f5d4 fee440'),
  P('laser', 'dark neon', '12001f 2a0038 ffffff ff2a6d 05d9e8'), P('sunset', 'vivid warm', '9d174d c2410c ffffff fde68a fbcfe8'),
  P('grape', 'vivid', '5b21b6 be185d ffffff fde047 a5f3fc'), P('lagoon', 'vivid', '0f766e 1d4ed8 ffffff fef08a 99f6e4'),
  P('tomato', 'vivid warm', 'b91c1c 9f1239 fff7ed fde047 fed7aa'), P('cobalt', 'vivid', '1d3fbf 312e81 ffffff ffd60a 7dd3fc'),
  P('paper', 'light', 'faf7f0 f1ebe0 1c1917 c2410c 0f766e'), P('snow', 'light', 'ffffff eef2f7 0f172a 2563eb db2777'),
  P('sand', 'light earthy warm', 'f2e8cf e9d8a6 283618 bc4749 386641'), P('sage', 'light earthy', 'eef1e8 d8e2dc 22333b 52796f b5651d'),
  P('newsprint', 'light', 'f4f4f0 e7e5e4 111111 b91c1c 1d4ed8'), P('lemon', 'light vivid', 'fef9c3 fde68a 1f2937 7c3aed 0f766e'),
  P('peach', 'light pastel warm', 'fff1e6 fde2e4 4a2c2a d1495b 3d5a80'), P('mint', 'light pastel', 'e9fbf4 d0f4de 14342b 0b7a75 8e44ad'),
  P('lavender', 'light pastel', 'f3edff e2d6ff 2d1b4e 7c3aed c2255c'), P('sky', 'light pastel', 'e8f4ff cfe8ff 0b2545 1565c0 c2410c'),
  P('candy', 'light pastel vivid', 'ffe5ec ffc2d1 45102a c9184a 5a189a'), P('butter', 'light pastel warm', 'fffbe6 ffefb5 3a2e12 a8500f 2b6777'),
];
const F = (id: string, tags: string, head: string, body: string, weight = 700, width = .56): Fonts => ({ id, tags: tags.split(' '), head, body, weight, width });
export const FONT_PAIRS: Fonts[] = [
  F('grotesk', 'modern clean minimal professional corporate sans', 'Space Grotesk', 'Plus Jakarta Sans'), F('outfit', 'modern clean minimal professional corporate sans', 'Outfit', 'Inter'), F('syne', 'modern display artistic fashion creative', 'Syne', 'Sora', 700, .64),
  F('sora', 'modern tech clean professional', 'Sora', 'Nunito', 700, .62), F('playfair', 'serif elegant fancy luxury sophisticated formal wedding editorial classic', 'Playfair Display', 'Lora'), F('fraunces', 'serif elegant fancy luxury editorial vintage sophisticated', 'Fraunces', 'Inter'),
  F('dmserif', 'serif elegant luxury fancy formal editorial', 'DM Serif Display', 'Nunito', 400), F('cormorant', 'serif elegant fancy luxury wedding romantic classic refined', 'Cormorant Garamond', 'Josefin Sans', 700, .5),
  F('abril', 'serif display fancy luxury editorial fashion dramatic', 'Abril Fatface', 'Josefin Sans', 400), F('bebas', 'display bold condensed athletic poster impact sports', 'Bebas Neue', 'Inter', 400, .44), F('anton', 'display bold condensed poster impact sports', 'Anton', 'Sora', 400, .52),
  F('archivo', 'display', 'Archivo Black', 'Nunito', 400, .68), F('righteous', 'display tech retro playful bold', 'Righteous', 'Outfit', 400, .62),
  F('orbitron', 'tech futuristic sci-fi digital geometric', 'Orbitron', 'Space Grotesk', 700, .76), F('mono', 'tech futuristic code technical minimal', 'JetBrains Mono', 'Inter', 700, .62),
  F('pacifico', 'handwritten script fancy playful romantic wedding casual', 'Pacifico', 'Nunito', 400, .55), F('lobster', 'handwritten script retro vintage fancy playful', 'Lobster', 'Lora', 400, .46),
  F('marker', 'handwritten bold street urban casual marker', 'Permanent Marker', 'Nunito', 400, .66), F('caveat', 'handwritten casual friendly personal playful', 'Caveat', 'Josefin Sans', 700, .46),
  F('montserrat', 'modern display', 'Montserrat', 'Open Sans'), F('poppins', 'modern', 'Poppins', 'Roboto'), F('manrope', 'modern', 'Manrope', 'DM Sans'),
  F('urbanist', 'modern', 'Urbanist', 'Figtree'), F('raleway', 'modern display', 'Raleway', 'Lato'), F('oswald', 'display', 'Oswald', 'Roboto'),
  F('barlow', 'modern display', 'Barlow Condensed', 'Barlow'), F('league-spartan', 'display', 'League Spartan', 'Work Sans'),
  F('archivo-narrow', 'display', 'Archivo Narrow', 'Source Sans 3'), F('unbounded', 'display tech', 'Unbounded', 'Space Grotesk'),
  F('bungee', 'display', 'Bungee', 'Inter'), F('teko', 'display tech', 'Teko', 'Roboto'), F('rajdhani', 'tech', 'Rajdhani', 'Exo 2'),
  F('chakra', 'tech', 'Chakra Petch', 'IBM Plex Sans'), F('press-start', 'tech display', 'Press Start 2P', 'Space Mono', 400, .7),
  F('newsreader', 'serif', 'Newsreader', 'Inter'), F('eb-garamond', 'serif', 'EB Garamond', 'Libre Franklin'),
  F('spectral', 'serif', 'Spectral', 'Source Sans 3'), F('bodoni', 'serif display', 'Bodoni Moda', 'Manrope', 700, .5),
  F('gloock', 'serif display', 'Gloock', 'DM Sans', 400, .6), F('young-serif', 'serif display', 'Young Serif', 'Work Sans', 400, .6),
  F('cinzel', 'serif display', 'Cinzel', 'Montserrat'), F('crimson', 'serif', 'Crimson Text', 'Work Sans'),
  F('fredoka', 'playful display', 'Fredoka', 'Nunito Sans'), F('baloo', 'playful display', 'Baloo 2', 'Quicksand'),
  F('comfortaa', 'playful', 'Comfortaa', 'Nunito'), F('quicksand', 'playful', 'Quicksand', 'Varela Round'),
  F('dancing', 'handwritten', 'Dancing Script', 'Lato', 700, .5), F('kalam', 'handwritten', 'Kalam', 'Nunito'),
  F('patrick', 'handwritten', 'Patrick Hand', 'DM Sans'), F('amatic', 'handwritten display', 'Amatic SC', 'Josefin Sans', 700, .5),
];
const M = (id: string, enter: AnimId[], text: TextAnimId[], loop: AnimId[], transitions: Transition[], ease: Ease): Motion => ({ id, enter, text, loop, transitions, ease });
export const MOTIONS: Motion[] = [
  M('calm', ['fade', 'blurIn', 'focusIn', 'developIn', 'wipeRight'], ['letterFade', 'wordSlide'], ['breathe', 'float', 'drift'], ['fade', 'blur', 'slideUp'], 'smooth'),
  M('lively', ['pop', 'drop', 'rubber', 'slingshot', 'tada'], ['letterPop', 'letterDrop', 'letterRise'], ['bobble', 'heartbeat', 'bounceLoop'], ['push', 'zoom', 'circle'], 'bouncy'),
  M('cinematic', ['zoomOut', 'rise', 'iris', 'wipeUp', 'focusIn'], ['letterBlur', 'letterFade'], ['kenBurns', 'drift', 'breathe'], ['fade', 'zoom', 'wipe', 'zoomOut'], 'smooth'),
  M('techy', ['skewIn', 'lightSpeed', 'wipeRight', 'flyIn', 'wipeDown'], ['scramble', 'letterFlip'], ['pulse', 'strobe', 'orbit', 'flicker'], ['cube', 'wipe', 'diamond', 'push'], 'snappy'),
  M('playful', ['spin', 'spiralIn', 'rollIn', 'swingIn', 'dropSpin'], ['letterSpin', 'letterPop', 'letterDrop'], ['jelly', 'wiggle', 'pendulum', 'flipLoop', 'sway'], ['flip', 'spin', 'circle', 'cube'], 'bouncy'),
  M('editorial', ['slideRight', 'slideLeft', 'slideUp', 'unfold', 'hinge'], ['wordSlide', 'letterRise'], ['float', 'sway', 'tiltLoop'], ['slideLeft', 'push', 'slideUp', 'wipe'], 'snappy'),
  M('none', ['none'], ['none'], ['none'], ['none'], 'linear'),
];

export const OPTIONS = {
  colors: ['dark', 'light', 'vivid', 'pastel', 'neon', 'earthy', 'warm'],
  fonts: ['modern', 'serif', 'display', 'tech', 'handwritten', 'fancy', 'luxury', 'vintage', 'playful', 'editorial', 'bold'], 
  background: [...BACKGROUNDS],
  motion: MOTIONS.map(m => m.id),
};
export type Choices = { colors: string; fonts: string; background: string; motion: string; tone: string };

/** Translate natural-language design requests into typography categories before choosing a font pair. */
export function inferFontStyle(request: string, tone = ''): string {
  const s = `${request} ${tone}`.toLowerCase();
  const has = (...words: string[]) => words.some(w => s.includes(w));
  if (has('futuristic', 'sci-fi', 'cyberpunk', 'space age', 'digital', 'techno')) return 'tech';
  if (has('fancy', 'luxury', 'luxurious', 'high-end', 'high end', 'opulent', 'glamorous', 'wedding', 'royal', 'premium', 'sophisticated', 'elegant')) return 'fancy';
  if (has('vintage', 'retro', 'nostalgic', 'old-fashioned', 'antique', 'classic')) return 'vintage';
  if (has('fashion', 'editorial', 'magazine', 'fashionable', 'runway')) return 'editorial';
  if (has('playful', 'cute', 'kids', 'child', 'fun', 'whimsical', 'friendly')) return 'playful';
  if (has('handwritten', 'hand written', 'script', 'calligraphy', 'cursive', 'personal note')) return 'handwritten';
  if (has('bold', 'impactful', 'strong', 'sport', 'sports', 'energetic', 'poster')) return 'bold';
  if (has('minimal', 'clean', 'modern', 'corporate', 'professional', 'simple')) return 'modern';
  if (has('academic', 'book', 'literary', 'traditional', 'formal', 'serious')) return 'serif';
  return '';
}

/** What a tone leans towards when an option is left on "Surprise me". */
const TONE: Record<string, { colors?: string[]; fonts?: string[]; motion?: string[] }> = {
  'Elegant and minimal': { colors: ['light', 'dark'], fonts: ['elegant', 'serif', 'modern'], motion: ['calm', 'editorial', 'cinematic'] },
  'Fancy and luxurious': { colors: ['light', 'dark', 'warm'], fonts: ['fancy', 'luxury', 'elegant'], motion: ['calm', 'editorial', 'cinematic'] },
  'Vintage and nostalgic': { colors: ['warm', 'earthy'], fonts: ['vintage', 'serif', 'handwritten'], motion: ['editorial', 'calm'] },
  'Bold and impactful': { colors: ['vivid', 'dark'], fonts: ['bold', 'display'], motion: ['lively', 'cinematic'] },
  'Futuristic and sci-fi': { colors: ['dark', 'neon'], fonts: ['tech', 'futuristic'], motion: ['techy', 'cinematic'] },
  'Editorial and fashion': { colors: ['light', 'dark'], fonts: ['editorial', 'elegant', 'serif'], motion: ['editorial', 'cinematic'] },
  'Playful and colorful': { colors: ['vivid', 'pastel'], fonts: ['handwritten', 'display'], motion: ['playful', 'lively'] },
  'Corporate and clear': { colors: ['light', 'dark'], fonts: ['modern', 'serif'], motion: ['calm', 'editorial'] },
  'Cinematic and dark': { colors: ['dark', 'neon'], fonts: ['serif', 'display'], motion: ['cinematic'] },
  Academic: { colors: ['light', 'earthy'], fonts: ['serif'], motion: ['calm', 'editorial'] },
};
const HISTORY = 'pmx-ai-looks';
export const pick = <T,>(a: readonly T[]) => a[Math.floor(Math.random() * a.length)];
/** Random, but skips whatever was used in the last few generations. */
function fresh<T extends string | { id: string }>(pool: readonly T[], recent: string[]) {
  const unused = pool.filter(x => !recent.includes(typeof x === 'string' ? x : x.id));
  return pick(unused.length ? unused : pool);
}
const lean = <T,>(pool: T[], keys: (x: T) => string[], want?: string[]) => { const f = want ? pool.filter(x => keys(x).some(k => want.includes(k))) : []; return f.length ? f : pool; };

export function pickLook(c: Choices): Look {
  let past: { palette: string; fonts: string; motion: string; bg: string; comp: number }[] = [];
  try { past = JSON.parse(localStorage.getItem(HISTORY) || '[]'); } catch { /* fresh */ }
  const tone = TONE[c.tone] ?? {};
  const palette = fresh(lean(PALETTES, p => p.tags, c.colors ? [c.colors] : tone.colors), past.slice(0, 8).map(x => x.palette));
  const fonts = fresh(lean(FONT_PAIRS, f => f.tags, c.fonts ? [c.fonts] : tone.fonts), past.slice(0, 6).map(x => x.fonts));
  const moving = MOTIONS.filter(m => m.id !== 'none');
  const motion = c.motion ? MOTIONS.find(m => m.id === c.motion)! : fresh(lean(moving, m => [m.id], tone.motion), past.slice(0, 2).map(x => x.motion));
  const first = (c.background || fresh(BACKGROUNDS, past.slice(0, 5).map(x => x.bg))) as Background;
  // A few related backgrounds, so pages differ from each other too.
  const backgrounds = c.background ? [first] : [first, pick(BACKGROUNDS), pick(BACKGROUNDS)];
  const dark = !palette.tags.includes('light');
  const fx = pick<TextFxId>(dark ? ['none', 'none', 'soft', 'shadow3d', 'echo', ...(palette.tags.includes('neon') ? (['neon', 'neon', 'glitch'] as TextFxId[]) : (['long'] as TextFxId[]))] : ['none', 'none', 'none', 'retro', 'soft']);
  const look = { palette, fonts, motion, backgrounds, fx, comp: fresh(['0', '1', '2', '3', '4', '5'], past.slice(0, 3).map(x => String(x.comp))), bullets: Math.floor(Math.random() * 3) };
  const out: Look = { ...look, comp: +look.comp };
  localStorage.setItem(HISTORY, JSON.stringify([{ palette: palette.id, fonts: fonts.id, motion: motion.id, bg: first, comp: out.comp }, ...past].slice(0, 10)));
  return out;
}
