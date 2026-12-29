// Ready-made poster designs and slideshow decks. Each covers a different topic, with its own
// palette, fonts, built-in graphics, text effects and animations.
import { elementUrl } from './elements';
import { grad, makeEl, makeScene, solid, type El, type Fill, type Scene } from './types';

type P = Partial<El>;
const E = (id: string, x: number, y: number, size: number, p: P = {}): El => makeEl('image', { x, y }, { src: elementUrl(id), w: size, h: size, radius: 0, ...p });
const T = (text: string, x: number, y: number, w: number, h: number, p: P = {}): El => makeEl('text', { x, y }, { text, w, h, ...p });
const R = (x: number, y: number, w: number, h: number, fill: Fill, p: P = {}): El => makeEl('rect', { x, y }, { w, h, fill, radius: 0, ...p });
const C = (x: number, y: number, d: number, fill: Fill, p: P = {}): El => makeEl('ellipse', { x, y }, { w: d, h: d, fill, ...p });

export type PosterTpl = { name: string; topic: string; scene: (W: number, H: number) => Scene };

export const POSTER_TEMPLATES: PosterTpl[] = [
  { name: 'Neon night', topic: 'Party', scene: (W, H) => makeScene({ bg: { kind: 'radial', a: '#2a0845', b: '#05010d', angle: 0 }, shade: { kind: 'vignette', color: '#000000', amount: .5 }, els: [
    C(W / 2 - 300, H * .18, 600, grad('#ff5edb', '#5ef0ff', 135), { glow: 50, opacity: .9, anim: 'pulse', dur: 3 }),
    T('MIDNIGHT\nSIGNAL', 60, H * .62, W - 120, 300, { size: 150, font: 'Bebas Neue', weight: 400, align: 'center', color: '#ffffff', textFx: 'neon', fxColor: '#ff5edb', textAnim: 'letterBlur' }),
    T('SAT 14 • DOORS 9PM • WAREHOUSE 7', 60, H - 160, W - 120, 50, { size: 34, align: 'center', color: '#5ef0ff', spacing: 6, weight: 700, anim: 'fade', delay: 1.2 }),
  ] }) },
  { name: 'Level Up tournament', topic: 'Gaming', scene: (W, H) => makeScene({ bg: grad('#0b0033', '#3a0ca3', 170), shade: { kind: 'vignette', color: '#000000', amount: .4 }, els: [
    E('dots', 40, 40, 220, { opacity: .35 }), E('dots', W - 260, H * .45, 220, { opacity: .35 }),
    E('gamepad', W / 2 - 300, H * .1, 600, { anim: 'drop', dur: 1.2, glow: 30 }),
    E('coin', 80, H * .1, 120, { anim: 'flipLoop', dur: 1.4 }), E('pixelheart', W - 200, H * .14, 120, { anim: 'heartbeat', dur: 1.2 }), E('invader', W - 230, H * .38, 140, { anim: 'bobble', dur: 1 }),
    T('LEVEL UP', 40, H * .5, W - 80, 220, { size: 200, font: 'Righteous', weight: 400, align: 'center', color: '#ffd60a', textFx: 'retro', fxColor: '#f72585', textAnim: 'letterDrop', tStagger: .08 }),
    T('2v2 GAMING TOURNAMENT', 40, H * .5 + 230, W - 80, 70, { size: 54, font: 'Space Grotesk', align: 'center', color: '#4cc9f0', spacing: 4, anim: 'fade', delay: 1 }),
    R(W / 2 - 300, H - 260, 600, 110, grad('#f72585', '#7209b7', 90), { radius: 55, text: 'PRIZE POOL $500', color: '#ffffff', size: 44, font: 'Bebas Neue', weight: 400, anim: 'pop', delay: 1.4 }),
    E('trophy', W - 250, H - 320, 190, { anim: 'tada', delay: 1.8, dur: 1.2 }),
  ] }) },
  { name: 'Adopt a pet', topic: 'Animals', scene: (W, H) => makeScene({ bg: solid('#fff3e0'), els: [
    E('blob', -120, -100, 700, { opacity: .5, anim: 'drift', dur: 6 }), E('blob', W - 500, H - 600, 700, { opacity: .35, rot: 120 }),
    E('dog', W * .08, H * .2, 500, { anim: 'bobble', dur: 1.6 }), E('cat', W * .52, H * .26, 460, { anim: 'sway', dur: 2.4 }),
    E('heartballoon', W * .43, H * .1, 160, { anim: 'float', dur: 3 }),
    T('Find your\nbest friend', 70, H * .58, W - 140, 300, { size: 130, font: 'Fraunces', color: '#5c3d2e', align: 'center', textAnim: 'letterRise' }),
    T('Pet adoption day • Saturday 10–4 • City Park', 70, H - 200, W - 140, 60, { size: 36, color: '#e76f51', align: 'center', weight: 700, anim: 'slideUp', delay: 1 }),
    E('pin', 70, H - 220, 80, { anim: 'drop', delay: 1.3 }),
  ] }) },
  { name: 'Sweet bakery', topic: 'Food', scene: (W, H) => makeScene({ bg: grad('#ffe5ec', '#ffc2d1', 180), els: [
    E('confetti', 0, 0, W, { opacity: .5 }),
    E('cupcake', W / 2 - 230, H * .12, 460, { anim: 'pop', dur: 1 }),
    E('donut', 60, H * .14, 220, { anim: 'spinLoop', dur: 14 }), E('coffee', W - 280, H * .18, 220, { anim: 'float', dur: 3 }),
    T('Fresh\nBaked', 60, H * .48, W - 120, 380, { size: 190, font: 'Pacifico', weight: 400, color: '#c9184a', align: 'center', textFx: 'soft', textAnim: 'letterPop', tStagger: .06 }),
    E('swoosh', W / 2 - 300, H * .48 + 360, 600, { h: 140, opacity: .8 }),
    T('Grand opening • free cupcake with every coffee', 60, H - 170, W - 120, 60, { size: 34, color: '#590d22', align: 'center', weight: 700, anim: 'fade', delay: 1.2 }),
  ] }) },
  { name: 'Science fair', topic: 'School', scene: (W, H) => makeScene({ bg: grad('#03045e', '#0077b6', 160), shade: { kind: 'vignette', color: '#000000', amount: .3 }, els: [
    E('halftone', W - 420, -40, 460, { opacity: .25 }),
    E('atom', W / 2 - 250, H * .08, 500, { anim: 'spinLoop', dur: 10, glow: 25 }),
    E('flask', 70, H * .32, 220, { anim: 'wiggle', dur: 1.5 }), E('dna', W - 270, H * .3, 220, { anim: 'pendulum', dur: 3 }),
    T('SCIENCE\nFAIR 2027', 60, H * .5, W - 120, 380, { size: 170, font: 'Space Grotesk', color: '#ffffff', align: 'center', textFx: 'shadow3d', fxColor: '#00b4d8', textAnim: 'scramble', tDur: 1 }),
    T('Experiments • Robots • Planetarium show', 60, H - 200, W - 120, 60, { size: 38, color: '#90e0ef', align: 'center', anim: 'wipeRight', delay: 1, dur: 1.2 }),
    E('robot', 60, H - 270, 160, { anim: 'bounceLoop', dur: 1.2 }), E('magnifier', W - 220, H - 260, 150, { anim: 'orbit', dur: 3 }),
  ] }) },
  { name: 'Summer music fest', topic: 'Music', scene: (W, H) => makeScene({ bg: grad('#ff9e00', '#ff006e', 170), els: [
    E('sun', W / 2 - 330, H * .05, 660, { anim: 'spinLoop', dur: 30, opacity: .9 }),
    E('vinyl', W / 2 - 200, H * .16, 400, { anim: 'spinLoop', dur: 4 }),
    E('note', 70, H * .2, 200, { anim: 'float', dur: 2.4 }), E('headphones', W - 280, H * .24, 210, { anim: 'bobble', dur: 1.4 }),
    T('SOUNDWAVE', 30, H * .52, W - 60, 220, { size: 190, font: 'Anton', weight: 400, color: '#ffffff', align: 'center', textFx: 'long', fxColor: '#3a0ca3', textAnim: 'wave', tDur: 2 }),
    E('equalizer', W / 2 - 220, H * .52 + 230, 440, { h: 220, anim: 'zoomPulse', dur: .5 }),
    T('3 DAYS • 40 ARTISTS • JULY 18–20', 30, H - 150, W - 60, 60, { size: 40, color: '#fff3b0', align: 'center', spacing: 4, weight: 700, anim: 'slideUp', delay: 1 }),
  ] }) },
  { name: 'Wanderlust travel', topic: 'Travel', scene: (W, H) => makeScene({ bg: grad('#caf0f8', '#48cae4', 180), els: [
    E('mountain', 0, H * .42, W, { h: W * .7, opacity: .9 }), E('cloud', 60, H * .1, 260, { anim: 'drift', dur: 6 }), E('cloud', W - 360, H * .2, 220, { anim: 'drift', dur: 8, opacity: .8 }),
    E('plane', W / 2 - 140, H * .1, 280, { anim: 'flyIn', dur: 1.4 }),
    T('Wanderlust', 60, H * .3, W - 120, 220, { size: 170, font: 'Caveat', weight: 700, color: '#023e8a', align: 'center', textFx: 'soft', textAnim: 'letterFade' }),
    E('suitcase', 80, H - 420, 220, { anim: 'pop', delay: 1 }), E('camera', W - 300, H - 400, 210, { anim: 'pop', delay: 1.2 }), E('palm', W / 2 - 130, H - 460, 260, { anim: 'sway', dur: 3 }),
    R(W / 2 - 320, H - 150, 640, 90, solid('#023e8a'), { radius: 45, text: 'BOOK YOUR ESCAPE →', color: '#ffffff', size: 36, weight: 700, anim: 'wipeRight', delay: 1.5 }),
  ] }) },
  { name: "It's a party!", topic: 'Birthday', scene: (W, H) => makeScene({ bg: solid('#fffbea'), els: [
    E('confetti', 0, 0, W, { anim: 'drift', dur: 8 }), E('confetti', 0, H - W, W, { rot: 90, opacity: .7 }),
    E('balloon', 60, H * .06, 320, { anim: 'float', dur: 3 }), E('balloon', W - 380, H * .1, 320, { anim: 'float', dur: 3.6 }),
    E('cake', W / 2 - 220, H * .26, 440, { anim: 'drop', dur: 1.2 }), E('partyhat', W / 2 + 120, H * .18, 160, { rot: 18, anim: 'wiggle', dur: 1.2 }),
    T("Sam's\n10th Birthday!", 40, H * .58, W - 80, 340, { size: 140, font: 'Righteous', weight: 400, color: '#7209b7', align: 'center', textFx: 'outline', fxColor: '#ffd60a', textAnim: 'bounceLoop', tDur: 1.4 }),
    T('Sunday 2pm • Fun Zone • Games, cake & surprises', 40, H - 160, W - 80, 60, { size: 34, color: '#f72585', align: 'center', weight: 700 }),
  ] }) },
  { name: 'Game day', topic: 'Sports', scene: (W, H) => makeScene({ bg: grad('#001d3d', '#003566', 160), els: [
    R(-200, H * .38, W + 400, 160, solid('#ffc300'), { rot: -8, anim: 'wipeRight', dur: 1 }),
    E('basketball', W / 2 - 260, H * .06, 520, { anim: 'bounceLoop', dur: 1.3, shadow: 30 }),
    T('GAME DAY', 40, H * .37, W - 80, 180, { size: 170, font: 'Anton', weight: 400, color: '#001d3d', align: 'center', rot: -8, textAnim: 'letterPop' }),
    T('EAGLES vs. TIGERS', 40, H * .58, W - 80, 100, { size: 80, font: 'Bebas Neue', weight: 400, color: '#ffffff', align: 'center', textFx: 'shadow3d', fxColor: '#ffc300', anim: 'zoomIn', delay: .8 }),
    E('stopwatch', 80, H - 380, 200, { anim: 'wiggle', dur: 1 }), E('medal', W - 280, H - 400, 200, { anim: 'pendulum', dur: 2 }),
    T('FRI 7PM • HOME COURT', 40, H - 140, W - 80, 60, { size: 44, color: '#ffc300', align: 'center', spacing: 6, weight: 700 }),
  ] }) },
  { name: 'Tech summit', topic: 'Technology', scene: (W, H) => makeScene({ bg: solid('#05060a'), els: [
    E('chip', W / 2 - 300, H * .1, 600, { opacity: .2, anim: 'breathe', dur: 4 }),
    E('rocket', W / 2 - 160, H * .12, 320, { anim: 'float', dur: 2.5, glow: 30 }),
    E('wifi', 80, H * .16, 180, { anim: 'blink', dur: 1.5 }), E('vr', W - 300, H * .2, 220, { anim: 'tiltLoop', dur: 3 }), E('robot', 90, H * .42, 180, { anim: 'bobble', dur: 1.2 }),
    T('FUTURE/\nFORWARD', 60, H * .5, W - 120, 380, { size: 170, font: 'JetBrains Mono', color: '#e0fbfc', align: 'left', textFx: 'glitch', textAnim: 'scramble', tDur: 1.2 }),
    R(60, H - 260, 14, 120, grad('#5ef0ff', '#ff5edb', 180)),
    T('AI • Robotics • Web3 • VR\nMarch 3–4 • Innovation Hall', 100, H - 260, W - 160, 130, { size: 38, color: '#5ef0ff', weight: 400, anim: 'wipeDown', delay: 1, dur: 1 }),
  ] }) },
  { name: 'Save the planet', topic: 'Nature', scene: (W, H) => makeScene({ bg: grad('#d8f3dc', '#95d5b2', 180), els: [
    E('globe', W / 2 - 280, H * .1, 560, { anim: 'pulse', dur: 3 }),
    E('leaf', 60, H * .08, 220, { anim: 'sway', dur: 2.6 }), E('tree', W - 300, H * .3, 250, { anim: 'sway', dur: 3.2 }), E('flower', 70, H * .42, 200, { anim: 'bobble', dur: 1.8 }), E('butterfly', W - 260, H * .08, 180, { anim: 'drift', dur: 4 }),
    T('There is no\nPlanet B', 60, H * .57, W - 120, 340, { size: 140, font: 'Fraunces', color: '#1b4332', align: 'center', textAnim: 'wordSlide' }),
    T('Earth Day clean-up • April 22 • Bring gloves 🌱', 60, H - 160, W - 120, 60, { size: 34, color: '#2d6a4f', align: 'center', weight: 700, anim: 'fade', delay: 1 }),
  ] }) },
  { name: 'Winter wonderland', topic: 'Seasonal', scene: (W, H) => makeScene({ bg: grad('#0d1b2a', '#415a77', 180), els: [
    ...Array.from({ length: 9 }, (_, i) => E('snowflake', (i * 173) % (W - 120), (i * 311) % (H * .6), 60 + (i % 3) * 40, { opacity: .7, anim: i % 2 ? 'spinLoop' : 'drift', dur: 5 + i })),
    E('moon', W - 360, 80, 280, { glow: 40, anim: 'breathe', dur: 4 }), E('pine', 60, H * .45, 320), E('pine', W - 360, H * .5, 280),
    T('Winter\nWonderland', 60, H * .3, W - 120, 340, { size: 150, font: 'Playfair Display', color: '#e0fbfc', align: 'center', textFx: 'neon', fxColor: '#90e0ef', textAnim: 'letterFade', tStagger: .08 }),
    T('Holiday market • Dec 12–24 • Ice rink & lights', 60, H - 170, W - 120, 60, { size: 34, color: '#caf0f8', align: 'center', weight: 700 }),
  ] }) },
  { name: 'Big sale', topic: 'Business', scene: (W, H) => makeScene({ bg: grad('#facc15', '#f97316', 160), els: [
    E('burst', W - 460, 40, 420, { anim: 'spinLoop', dur: 12 }),
    T('SUMMER\nSALE', 70, H * .38, W - 140, 460, { size: 220, font: 'Anton', weight: 400, color: '#111111', textAnim: 'letterDrop' }),
    E('sale', 70, H * .12, 300, { anim: 'swingIn', dur: 1.2 }), E('dollar', W - 360, H * .75, 260, { anim: 'flipLoop', dur: 2 }),
    T('Up to 50% off everything • This weekend only', 70, H - 150, W - 140, 60, { size: 36, color: '#111111', weight: 700, anim: 'wipeRight', delay: 1.2 }),
  ] }) },
  { name: 'Clean minimal', topic: 'Art', scene: (W, H) => makeScene({ bg: solid('#f4efe6'), els: [
    R(80, 80, W - 160, H * .55, solid('#e2562b'), { anim: 'wipeDown', dur: 1.2 }),
    E('rings', W / 2 - 200, H * .1, 400, { opacity: .5, anim: 'spinLoop', dur: 20 }),
    T('Less, but better.', 80, H * .55 + 130, W - 160, 140, { size: 110, font: 'Playfair Display', color: '#1b1b1b', textAnim: 'letterFade' }),
    T('Design week — Studio talks & exhibition', 80, H - 140, W - 160, 50, { size: 32, weight: 400, color: '#1b1b1b', anim: 'fade', delay: 1 }),
  ] }) },
];

// ---------------------------------------------------------------------------------------------
export type DeckTpl = { name: string; topic: string; slides: (W: number, H: number) => Scene[] };
const S = (bg: Fill, els: El[], extra: Partial<Scene> = {}) => makeScene({ bg, els, ...extra });

const RAW_DECKS: DeckTpl[] = [
  { name: 'Game studio pitch', topic: 'Gaming', slides: (W, H) => {
    const bg = grad('#10002b', '#3c096c', 150); const fg = '#ffffff', ac = '#ffd60a';
    return [
      S(bg, [E('dots', W - 300, 40, 260, { opacity: .3 }), E('gamepad', W / 2 - 220, 80, 440, { anim: 'drop', dur: 1.2 }), T('PIXEL QUEST', 80, H * .55, W - 160, 170, { size: 150, font: 'Righteous', weight: 400, color: ac, align: 'center', textFx: 'retro', fxColor: '#f72585', textAnim: 'letterDrop' }), T('A cozy adventure for everyone', 80, H * .55 + 180, W - 160, 60, { size: 40, color: fg, align: 'center', anim: 'fade', delay: 1 })], { transition: 'zoom' }),
      S(bg, [T('The world', 110, 90, W - 220, 100, { size: 80, color: ac, font: 'Righteous', weight: 400, anim: 'slideRight' }), T('• Explore 8 hand-drawn islands\n• Befriend 40 creatures\n• Build your own village', 110, 240, W / 2, 400, { size: 44, color: fg, weight: 400, anim: 'fade', delay: .3 }), E('sword', W - 520, 220, 220, { anim: 'swingIn', delay: .5 }), E('potion', W - 300, 300, 200, { anim: 'bobble', dur: 1.4 }), E('invader', W - 460, 480, 180, { anim: 'float', dur: 2 })], { transition: 'cube' }),
      S(bg, [T('1.2M', 0, H * .22, W, 300, { size: 260, color: ac, align: 'center', textFx: 'neon', fxColor: '#f72585', anim: 'pop' }), T('wishlists before launch', 0, H * .22 + 300, W, 60, { size: 44, color: fg, align: 'center', anim: 'fade', delay: .6 }), E('coin', 160, H * .3, 140, { anim: 'flipLoop', dur: 1.2 }), E('coin', W - 300, H * .4, 120, { anim: 'flipLoop', dur: 1.6 })], { transition: 'spin' }),
      S(bg, [E('trophy', W / 2 - 150, 100, 300, { anim: 'tada', dur: 1.4 }), T('Press START to join us', 80, H * .62, W - 160, 120, { size: 90, color: fg, align: 'center', font: 'Righteous', weight: 400, textAnim: 'bounceLoop', tDur: 1.4 })], { transition: 'circle' }),
    ];
  } },
  { name: 'Amazing animals', topic: 'Biology lesson', slides: (W, H) => {
    const bg = solid('#fefae0'); const fg = '#283618', ac = '#bc6c25';
    return [
      S(bg, [E('blob', -100, -100, 600, { opacity: .3 }), E('fox', W * .62, H * .18, 420, { anim: 'pop' }), T('Amazing\nAnimals', 110, H * .25, W * .55, 340, { size: 140, font: 'Fraunces', color: fg, textAnim: 'letterRise' }), T('Grade 4 science • Habitats & adaptations', 110, H * .25 + 350, W * .5, 60, { size: 34, color: ac, anim: 'fade', delay: 1 })], { transition: 'fade' }),
      S(bg, [T('In the ocean', 110, 80, W - 220, 100, { size: 76, font: 'Fraunces', color: fg, anim: 'slideRight' }), E('fish', 140, 260, 260, { anim: 'drift', dur: 4 }), E('penguin', 520, 240, 280, { anim: 'bobble', dur: 1.4 }), E('wave', 0, H - 260, W, { h: 260, opacity: .7 }), T('Fish breathe with gills.\nPenguins swim but can’t fly!', W - 640, 260, 540, 300, { size: 40, color: fg, weight: 400, anim: 'slideLeft', delay: .4 })], { transition: 'slideLeft' }),
      S(bg, [T('In the forest', 110, 80, W - 220, 100, { size: 76, font: 'Fraunces', color: fg, anim: 'slideRight' }), E('owl', 140, 260, 260, { anim: 'pendulum', dur: 3 }), E('bear', 440, 280, 260, { anim: 'pop', delay: .3 }), E('tree', W - 420, 220, 320, { anim: 'sway', dur: 3 }), T('Owls hunt at night.', 140, H - 180, 700, 60, { size: 40, color: ac, anim: 'fade', delay: .6 })], { transition: 'push' }),
      S(bg, [E('butterfly', W / 2 - 140, 90, 280, { anim: 'float', dur: 2 }), T('Quiz time!', 0, H * .5, W, 140, { size: 120, font: 'Fraunces', color: fg, align: 'center', textAnim: 'letterPop' }), T('Which animal can sleep standing up?', 0, H * .5 + 150, W, 60, { size: 40, color: ac, align: 'center' })], { transition: 'flip' }),
    ];
  } },
  { name: 'Startup pitch', topic: 'Business', slides: (W, H) => {
    const bg = solid('#0b0f19'); const fg = '#f8fafc', ac = '#22d3ee';
    return [
      S(bg, [R(0, 0, 18, H, grad(ac, '#a78bfa', 180), { anim: 'wipeDown' }), T('Nimbus', 110, H * .32, W - 220, 160, { size: 150, font: 'Space Grotesk', color: fg, textAnim: 'letterBlur' }), T('Scheduling that runs itself', 110, H * .32 + 170, W - 220, 60, { size: 44, color: ac, anim: 'fade', delay: .8 }), E('rocketgrowth', W - 480, H * .2, 360, { anim: 'wipeRight', dur: 1.2, delay: .5 })], { transition: 'fade' }),
      S(bg, [T('The problem', 110, 90, W - 220, 100, { size: 72, color: fg, anim: 'slideRight' }), E('calendar', 120, 260, 240, { anim: 'shake', dur: .8 }), T('Teams lose 5 hours a week\nplaying calendar Tetris.', 420, 290, W - 540, 200, { size: 52, color: fg, weight: 400, anim: 'wipeRight', delay: .3, dur: 1 })], { transition: 'push' }),
      S(bg, [T('Traction', 110, 90, W - 220, 100, { size: 72, color: fg }), E('barchart', 120, 230, 520, { anim: 'wipeUp', dur: 1.4 }), T('+340%', W - 640, 300, 520, 200, { size: 170, color: ac, textFx: 'neon', fxColor: ac, anim: 'pop', delay: .8 }), T('revenue year over year', W - 640, 500, 520, 60, { size: 36, color: fg, weight: 400 })], { transition: 'wipe' }),
      S(bg, [E('target', 120, H / 2 - 200, 400, { anim: 'zoomIn' }), T('Raising $2M seed', 600, H / 2 - 110, W - 700, 120, { size: 90, color: fg, textAnim: 'letterFade' }), T('hello@nimbus.app', 600, H / 2 + 30, W - 700, 60, { size: 40, color: ac })], { transition: 'zoom' }),
    ];
  } },
  { name: 'Travel journal', topic: 'Travel', slides: (W, H) => {
    const bg = grad('#fff1e6', '#fde2e4', 160); const fg = '#3d405b', ac = '#e07a5f';
    return [
      S(bg, [E('frame', W - 560, 120, 440, { rot: 6, shadow: 30, anim: 'drop' }), E('tape', W - 420, 90, 180, { h: 80, rot: -6 }), T('Our trip to\nthe coast', 110, H * .28, W * .5, 320, { size: 120, font: 'Caveat', weight: 700, color: fg, textAnim: 'letterFade' }), E('plane', 110, H - 260, 180, { anim: 'flyIn', dur: 1.5 })], { transition: 'fade' }),
      S(bg, [T('Day 1 — arrival', 110, 80, W - 220, 100, { size: 80, font: 'Caveat', weight: 700, color: ac, anim: 'slideRight' }), E('palm', 120, 240, 300, { anim: 'sway', dur: 3 }), E('suitcase', 460, 300, 220, { anim: 'pop', delay: .3 }), T('Sunshine, salty air and the\nbest fish tacos ever.', W - 720, 300, 600, 200, { size: 44, color: fg, weight: 400, anim: 'wipeRight', delay: .5, dur: 1 })], { transition: 'slideLeft' }),
      S(bg, [T('Places we saw', 110, 80, W - 220, 100, { size: 80, font: 'Caveat', weight: 700, color: ac }), ...[['pin', 'Lighthouse'], ['camera', 'Tide pools'], ['compass', 'Cliff trail']].map(([id, l], i) => E(id, 160 + i * (W - 320) / 3, 260, 200, { anim: 'pop', delay: i * .3 })), ...['Lighthouse', 'Tide pools', 'Cliff trail'].map((l, i) => T(l, 110 + i * (W - 320) / 3, 500, 300, 60, { size: 40, color: fg, align: 'center', font: 'Caveat', weight: 700, anim: 'fade', delay: .4 + i * .3 }))], { transition: 'circle' }),
      S(bg, [E('heartballoon', W / 2 - 130, 120, 260, { anim: 'float', dur: 2.4 }), T('Until next time ✿', 0, H * .58, W, 140, { size: 120, font: 'Caveat', weight: 700, color: fg, align: 'center', textAnim: 'wave', tDur: 2 })], { transition: 'blur' }),
    ];
  } },
  { name: 'Recipe card', topic: 'Food', slides: (W, H) => {
    const bg = solid('#fff8f0'); const fg = '#3c1518', ac = '#d00000';
    return [
      S(bg, [R(0, 0, W, 90, solid(ac), { anim: 'wipeRight' }), E('pizza', W - 520, 160, 440, { anim: 'spin', dur: 1.2 }), T('Homemade\nPizza Night', 110, 220, W * .5, 340, { size: 120, font: 'Playfair Display', color: fg, textAnim: 'letterRise' }), T('Serves 4 • 45 minutes', 110, 600, 600, 60, { size: 40, color: ac, weight: 700 })], { transition: 'fade' }),
      S(bg, [T('Ingredients', 110, 80, W - 220, 100, { size: 76, font: 'Playfair Display', color: fg, anim: 'slideRight' }), T('• 500g flour\n• 7g yeast\n• Tomato sauce\n• Mozzarella\n• Fresh basil', 110, 220, 640, 500, { size: 44, color: fg, weight: 400, anim: 'wipeDown', dur: 1.4, delay: .3 }), E('apple', W - 420, 220, 160, { anim: 'bobble', dur: 1.2 }), E('watermelon', W - 560, 440, 220, { anim: 'float', dur: 2 })], { transition: 'slideUp' }),
      S(bg, [T('Bake!', 0, H * .25, W, 260, { size: 240, font: 'Playfair Display', color: ac, align: 'center', textFx: 'fire', anim: 'pop' }), T('250°C for 12 minutes, until bubbly.', 0, H * .25 + 280, W, 60, { size: 44, color: fg, align: 'center', anim: 'fade', delay: .6 })], { transition: 'zoom' }),
    ];
  } },
  { name: 'Space explorers', topic: 'Astronomy', slides: (W, H) => {
    const bg = { kind: 'radial', a: '#1b263b', b: '#000000', angle: 0 } as Fill; const fg = '#e0e1dd', ac = '#ffd166';
    const stars = () => Array.from({ length: 6 }, (_, i) => E('sparkle', (i * 271) % (W - 60), (i * 157) % (H - 60), 40 + (i % 3) * 20, { anim: 'blink', dur: 1 + i * .3, opacity: .8 }));
    return [
      S(bg, [...stars(), E('planet', W - 560, 120, 460, { anim: 'spinLoop', dur: 40 }), E('rocket', 160, H - 420, 260, { anim: 'float', dur: 2, rot: 30 }), T('SPACE\nEXPLORERS', 110, 160, W * .55, 360, { size: 140, font: 'Bebas Neue', weight: 400, color: fg, textFx: 'chrome', textAnim: 'letterBlur' })], { transition: 'zoom' }),
      S(bg, [...stars(), T('Our solar system', 110, 80, W - 220, 100, { size: 80, color: ac, font: 'Bebas Neue', weight: 400, anim: 'slideRight' }), E('sun', 80, 260, 320, { anim: 'spinLoop', dur: 20, glow: 40 }), E('planet', 520, 320, 220, { anim: 'orbit', dur: 6 }), E('moon', 860, 340, 180, { anim: 'orbit', dur: 4 }), T('8 planets • 1 star • 200+ moons', 110, H - 160, W - 220, 60, { size: 44, color: fg, anim: 'fade', delay: .6 })], { transition: 'cube' }),
      S(bg, [...stars(), E('astronaut', W / 2 - 180, 120, 360, { anim: 'drift', dur: 5 }), E('ufo', W - 360, 100, 240, { anim: 'bobble', dur: 1.4 }), T('Could you live on Mars?', 0, H * .68, W, 120, { size: 90, color: fg, align: 'center', textAnim: 'scramble', tDur: 1.2 })], { transition: 'blur' }),
    ];
  } },
  { name: 'Band tour', topic: 'Music', slides: (W, H) => {
    const bg = grad('#14001f', '#4a0e4e', 160); const fg = '#ffffff', ac = '#ff4ecd';
    return [
      S(bg, [E('vinyl', W - 600, H / 2 - 260, 520, { anim: 'spinLoop', dur: 3 }), T('THE\nVOLTAGE', 110, H * .25, W * .55, 360, { size: 160, font: 'Anton', weight: 400, color: fg, textFx: 'neon', fxColor: ac, anim: 'glitch', dur: 2 }), T('World tour 2027', 110, H * .25 + 370, 700, 60, { size: 44, color: ac, anim: 'fade', delay: .6 })], { transition: 'spin' }),
      S(bg, [T('Tour dates', 110, 80, W - 220, 100, { size: 80, color: fg, font: 'Anton', weight: 400 }), T('MAR 3  ·  Berlin\nMAR 9  ·  Paris\nMAR 15 ·  London\nMAR 22 ·  New York', 110, 220, 800, 440, { size: 52, color: fg, font: 'JetBrains Mono', weight: 400, anim: 'wipeDown', dur: 1.6 }), E('mic', W - 420, 240, 300, { anim: 'pendulum', dur: 2 })], { transition: 'slideUp' }),
      S(bg, [E('equalizer', W / 2 - 300, 120, 600, { anim: 'zoomPulse', dur: .5 }), T('Tickets on sale now', 0, H * .68, W, 120, { size: 96, color: ac, font: 'Anton', weight: 400, align: 'center', textAnim: 'rainbow', tDur: 1 })], { transition: 'circle' }),
    ];
  } },
  { name: 'Fitness challenge', topic: 'Sports & health', slides: (W, H) => {
    const bg = solid('#111111'); const fg = '#ffffff', ac = '#c5f018';
    return [
      S(bg, [R(-100, H * .62, W + 200, 140, solid(ac), { rot: -4, anim: 'wipeRight' }), T('30-DAY\nCHALLENGE', 110, H * .14, W - 220, 360, { size: 160, font: 'Anton', weight: 400, color: fg, textAnim: 'letterPop' }), E('dumbbell', W - 460, 120, 340, { anim: 'bobble', dur: 1 }), T('STRONGER EVERY DAY', 110, H * .62 + 35, W - 220, 70, { size: 60, font: 'Bebas Neue', weight: 400, color: '#111111', rot: -4 })], { transition: 'zoom' }),
      S(bg, [T('Weekly plan', 110, 80, W - 220, 100, { size: 76, color: ac, font: 'Anton', weight: 400 }), ...['Cardio', 'Strength', 'Stretch'].map((l, i) => R(110 + i * (W - 220) / 3, 260, (W - 280) / 3, 320, solid('#1f1f1f'), { radius: 24, text: l, color: fg, size: 48, weight: 700, anim: 'slideUp', delay: i * .25 })), E('stopwatch', W / 2 - 80, H - 230, 160, { anim: 'wiggle', dur: .8 })], { transition: 'push' }),
      S(bg, [E('medal', W / 2 - 160, 80, 320, { anim: 'dropSpin', dur: 1.4 }), T('You did it!', 0, H * .62, W, 140, { size: 130, color: ac, font: 'Anton', weight: 400, align: 'center', textFx: 'shadow3d', fxColor: '#333333' })], { transition: 'spin' }),
    ];
  } },
];

/** Adds consistent finishing details to every slide: footer rule, deck name, page numbers, corner accent. */
function polish(t: DeckTpl): DeckTpl {
  return { ...t, slides: (W, H) => {
    const sl = t.slides(W, H);
    return sl.map((sc, i) => {
      const fg = sc.els.find(e => e.type === 'text')?.color ?? '#ffffff';
      return { ...sc, els: [
        R(110, H - 70, W - 220, 2, solid(fg), { opacity: .18 }),
        T(t.name.toUpperCase(), 110, H - 58, 700, 34, { size: 18, weight: 700, spacing: 4, color: fg, opacity: .55 }),
        T(`${String(i + 1).padStart(2, '0')} / ${String(sl.length).padStart(2, '0')}`, W - 410, H - 58, 300, 34, { size: 18, weight: 700, align: 'right', color: fg, opacity: .55, font: 'JetBrains Mono' }),
        ...sc.els,
      ] };
    });
  } };
}

const card = (x: number, y: number, w: number, h: number, bg: string, icon: string, title: string, body: string, fg: string, delay: number): El[] => [
  R(x, y, w, h, solid(bg), { radius: 28, shadow: 24, anim: 'slideUp', delay }),
  E(icon, x + 30, y + 30, 100, { anim: 'pop', delay: delay + .2 }),
  T(title, x + 30, y + 150, w - 60, 60, { size: 40, color: fg, anim: 'fade', delay: delay + .3 }),
  T(body, x + 30, y + 215, w - 60, h - 240, { size: 26, weight: 400, color: fg, opacity: .8, anim: 'fade', delay: delay + .4 }),
];

const MORE_DECKS: DeckTpl[] = [
  { name: 'Quarterly business review', topic: 'Business report', slides: (W, H) => {
    const bg = solid('#f8fafc'), fg = '#0f172a', ac = '#2563eb';
    return [
      S(bg, [R(0, 0, W * .42, H, grad('#1d4ed8', '#0ea5e9', 160), { anim: 'wipeDown' }), E('halftone', 40, 40, 300, { opacity: .25 }), E('barchart', 90, H / 2 - 170, 340, { anim: 'pop', delay: .4 }), T('Q3 Business\nReview', W * .47, H * .28, W * .48, 280, { size: 104, color: fg, textAnim: 'letterRise' }), T('Prepared for the leadership team · October', W * .47, H * .28 + 290, W * .48, 50, { size: 30, color: ac, weight: 700, anim: 'fade', delay: .9 })], { transition: 'fade' }),
      S(bg, [T('Highlights', 110, 80, W - 220, 90, { size: 68, color: fg, anim: 'slideRight' }), ...card(110, 220, (W - 300) / 3, 460, '#ffffff', 'rocketgrowth', 'Revenue +24%', 'Best quarter on record, driven by renewals.', fg, .2), ...card(150 + (W - 300) / 3, 220, (W - 300) / 3, 460, '#ffffff', 'checkbadge', '98% retention', 'Churn fell for the third quarter in a row.', fg, .45), ...card(190 + 2 * (W - 300) / 3, 220, (W - 300) / 3, 460, '#ffffff', 'target', '3 new markets', 'Launched in Spain, Brazil and Japan.', fg, .7)], { transition: 'push' }),
      S(bg, [T('Revenue by region', 110, 80, W - 220, 90, { size: 68, color: fg }), E('piechart', 120, 210, 440, { anim: 'spin', dur: 1.2 }), ...[['North America', '46%', '#4361ee'], ['Europe', '31%', '#f72585'], ['Asia-Pacific', '23%', '#ffd60a']].flatMap(([l, v, c], i) => [C(680, 260 + i * 140, 44, solid(c), { anim: 'pop', delay: .5 + i * .2 }), T(l, 750, 256 + i * 140, 500, 54, { size: 40, color: fg, weight: 400, anim: 'slideLeft', delay: .5 + i * .2 }), T(v, W - 330, 250 + i * 140, 220, 64, { size: 56, color: ac, align: 'right', anim: 'fade', delay: .7 + i * .2 })])], { transition: 'wipe' }),
      S(bg, [T('Risks & next steps', 110, 80, W - 220, 90, { size: 68, color: fg }), R(110, 220, (W - 260) / 2, 440, solid('#fee2e2'), { radius: 24, anim: 'slideUp' }), T('Risks\n\n• Hiring pace in sales\n• Currency swings\n• Supplier delays', 150, 250, (W - 340) / 2, 400, { size: 34, weight: 400, color: '#7f1d1d', anim: 'fade', delay: .3 }), R(W / 2 + 20, 220, (W - 260) / 2, 440, solid('#dcfce7'), { radius: 24, anim: 'slideUp', delay: .2 }), T('Next quarter\n\n• Self-serve plan\n• Partner program\n• Mobile app beta', W / 2 + 60, 250, (W - 340) / 2, 400, { size: 34, weight: 400, color: '#14532d', anim: 'fade', delay: .5 })], { transition: 'slideUp' }),
      S(grad('#1d4ed8', '#0ea5e9', 135), [E('confetti', 0, 0, W, { opacity: .35, anim: 'drift', dur: 8 }), T('Thank you', 0, H * .34, W, 160, { size: 140, color: '#ffffff', align: 'center', textAnim: 'letterPop' }), T('Questions? finance@company.com', 0, H * .34 + 170, W, 60, { size: 36, color: '#e0f2fe', align: 'center', anim: 'fade', delay: .8 })], { transition: 'zoom' }),
    ];
  } },
  { name: 'History of the Romans', topic: 'History lesson', slides: (W, H) => {
    const bg = grad('#f5ebe0', '#e3d5ca', 160), fg = '#3d2c2e', ac = '#9d0208';
    return [
      S(bg, [R(60, 60, W - 120, H - 120, solid('#00000000'), { strokeW: 4, stroke: '#9c6644' }), R(80, 80, W - 160, H - 160, solid('#00000000'), { strokeW: 1.5, stroke: '#9c6644' }), E('crown', W / 2 - 90, 130, 180, { anim: 'drop' }), T('The Roman Empire', 0, H * .42, W, 140, { size: 110, font: 'Playfair Display', color: fg, align: 'center', textAnim: 'letterFade', tStagger: .06 }), T('27 BC – AD 476', 0, H * .42 + 150, W, 60, { size: 40, color: ac, align: 'center', font: 'Playfair Display', italic: true, anim: 'fade', delay: 1.2 })], { transition: 'fade' }),
      S(bg, [T('Timeline', 110, 80, W - 220, 90, { size: 72, font: 'Playfair Display', color: fg, anim: 'slideRight' }), R(140, H / 2, W - 280, 6, solid(ac), { anim: 'wipeRight', dur: 1.4 }), ...[['753 BC', 'Rome founded'], ['27 BC', 'Augustus rules'], ['AD 117', 'Largest extent'], ['AD 476', 'Western fall']].flatMap(([y, l], i) => { const x = 140 + i * (W - 280) / 3 - 20; return [C(x, H / 2 - 17, 40, solid(ac), { anim: 'pop', delay: .4 + i * .3 }), T(y, x - 120, H / 2 - 120, 280, 60, { size: 44, color: ac, font: 'Playfair Display', align: 'center', anim: 'slideDown', delay: .5 + i * .3 }), T(l, x - 120, H / 2 + 50, 280, 60, { size: 30, color: fg, weight: 400, align: 'center', anim: 'slideUp', delay: .6 + i * .3 })]; })], { transition: 'slideLeft' }),
      S(bg, [T('Daily life', 110, 80, W - 220, 90, { size: 72, font: 'Playfair Display', color: fg }), E('frame', 120, 220, 360, { rot: -4, shadow: 20, anim: 'drop' }), E('book', W / 2 - 120, 260, 240, { anim: 'float', dur: 3 }), T('Romans went to public baths, watched chariot races and ate lying down!', W - 640, 260, 520, 320, { size: 36, color: fg, weight: 400, anim: 'wipeDown', delay: .4, dur: 1.2 })], { transition: 'push' }),
      S(bg, [E('thought', W / 2 - 180, 100, 360, { anim: 'pop' }), T('Discuss', W / 2 - 180, 210, 360, 100, { size: 60, font: 'Playfair Display', color: fg, align: 'center', anim: 'fade', delay: .4 }), T('Why do you think the Empire split in two?', 0, H * .66, W, 80, { size: 52, font: 'Playfair Display', italic: true, color: ac, align: 'center', textAnim: 'wordSlide' })], { transition: 'blur' }),
    ];
  } },
  { name: 'Product launch', topic: 'Marketing', slides: (W, H) => {
    const bg = solid('#0a0a0a'), fg = '#fafafa', ac = '#f97316';
    return [
      S(bg, [C(W / 2 - 380, H / 2 - 380, 760, { kind: 'radial', a: '#f9731655', b: '#0a0a0a00', angle: 0 }, { anim: 'breathe', dur: 4 }), E('phone', W / 2 - 150, 80, 300, { anim: 'flyIn', dur: 1.4, shadow: 40 }), T('Meet Aero', 0, H * .62, W, 140, { size: 130, color: fg, align: 'center', textFx: 'chrome', textAnim: 'letterBlur' }), T('Thinner. Faster. Brighter.', 0, H * .62 + 140, W, 60, { size: 38, color: ac, align: 'center', anim: 'fade', delay: 1.2 })], { transition: 'zoom' }),
      S(bg, [T('Why you’ll love it', 110, 80, W - 220, 90, { size: 68, color: fg }), ...card(110, 220, (W - 300) / 3, 460, '#171717', 'battery', '2-day battery', 'Charge Sunday, forget till Tuesday.', fg, .2), ...card(150 + (W - 300) / 3, 220, (W - 300) / 3, 460, '#171717', 'camera', 'Pro camera', 'Night photos that look like daylight.', fg, .45), ...card(190 + 2 * (W - 300) / 3, 220, (W - 300) / 3, 460, '#171717', 'chip', 'A9 chip', 'Twice as fast as last year.', fg, .7)], { transition: 'cube' }),
      S(bg, [T('$699', 0, H * .2, W, 300, { size: 260, color: ac, align: 'center', textFx: 'neon', fxColor: ac, anim: 'pop' }), T('Pre-order today · Ships Nov 4', 0, H * .2 + 300, W, 60, { size: 42, color: fg, align: 'center', anim: 'fade', delay: .6 }), E('burst', W - 380, 110, 240, { anim: 'spinLoop', dur: 10 })], { transition: 'spin' }),
      S(bg, [E('sparkle', W / 2 - 80, 140, 160, { anim: 'pulse', dur: 1.5, glow: 30 }), T('aero.com', 0, H * .5, W, 140, { size: 120, color: fg, align: 'center', textAnim: 'scramble', tDur: 1 })], { transition: 'circle' }),
    ];
  } },
  { name: 'Weather & climate', topic: 'Geography lesson', slides: (W, H) => {
    const bg = grad('#e0f2fe', '#bae6fd', 180), fg = '#0c4a6e', ac = '#0284c7';
    return [
      S(bg, [E('cloud', 80, 80, 300, { anim: 'drift', dur: 6 }), E('cloud', W - 420, 140, 260, { anim: 'drift', dur: 8 }), E('sun', W / 2 - 160, 60, 320, { anim: 'spinLoop', dur: 20 }), T('Weather &\nClimate', 0, H * .45, W, 300, { size: 130, color: fg, align: 'center', textAnim: 'letterRise' })], { transition: 'fade' }),
      S(bg, [T('Types of weather', 110, 80, W - 220, 90, { size: 68, color: fg }), ...[['sun', 'Sunny'], ['raincloud', 'Rainy'], ['bolt', 'Stormy'], ['snowflake', 'Snowy']].flatMap(([id, l], i) => { const w = (W - 220) / 4; return [R(110 + i * w + 10, 240, w - 20, 380, solid('#ffffff'), { radius: 30, shadow: 16, anim: 'slideUp', delay: i * .2 }), E(id, 110 + i * w + w / 2 - 90, 280, 180, { anim: ['spinLoop', 'bobble', 'flicker', 'spinLoop'][i] as El['anim'], dur: [10, 1.4, 1.2, 6][i] }), T(l, 110 + i * w, 500, w, 60, { size: 40, color: fg, align: 'center', anim: 'fade', delay: .3 + i * .2 })]; })], { transition: 'push' }),
      S(bg, [T('The water cycle', 110, 80, W - 220, 90, { size: 68, color: fg }), E('wave', 0, H - 300, W, { h: 300 }), E('sun', 140, 200, 200, { anim: 'pulse', dur: 2 }), E('raincloud', W - 460, 200, 280, { anim: 'float', dur: 3 }), E('handarrow', W / 2 - 160, 260, 320, { anim: 'wipeRight', delay: .6, dur: 1.2 }), T('evaporation → condensation → rain', 0, H - 380, W, 60, { size: 40, color: fg, align: 'center', anim: 'fade', delay: 1 })], { transition: 'slideUp' }),
      S(bg, [E('rainbow', W / 2 - 260, 100, 520, { anim: 'wipeRight', dur: 1.5 }), T('Quick quiz', 0, H * .6, W, 120, { size: 100, color: fg, align: 'center', textAnim: 'letterPop' }), T('What makes a rainbow appear?', 0, H * .6 + 120, W, 60, { size: 40, color: ac, align: 'center' })], { transition: 'flip' }),
    ];
  } },
  { name: 'Wedding celebration', topic: 'Event', slides: (W, H) => {
    const bg = solid('#fdf8f3'), fg = '#4a3f35', ac = '#b08968';
    return [
      S(bg, [E('flower', 60, 60, 220, { anim: 'sway', dur: 4 }), E('flower', W - 280, H - 300, 220, { rot: 40, anim: 'sway', dur: 5 }), E('leaf', W - 240, 60, 160, { rot: 60 }), T('Emma & Liam', 0, H * .34, W, 160, { size: 130, font: 'Pacifico', weight: 400, color: fg, align: 'center', textAnim: 'letterFade', tStagger: .08 }), T('JUNE 12, 2027 · NAPA VALLEY', 0, H * .34 + 190, W, 50, { size: 30, spacing: 8, color: ac, align: 'center', anim: 'fade', delay: 1.4 })], { transition: 'fade', shade: { kind: 'vignette', color: '#b08968', amount: .25 } }),
      S(bg, [T('Our story', 110, 80, W - 220, 100, { size: 80, font: 'Pacifico', weight: 400, color: fg }), E('frame', 120, 220, 340, { rot: -5, shadow: 20, anim: 'drop' }), E('frame', 400, 260, 340, { rot: 6, shadow: 20, anim: 'drop', delay: .3 }), T('We met in a tiny bookshop in 2019 and have been reading the same pages ever since.', W - 680, 280, 560, 300, { size: 36, color: fg, weight: 400, font: 'Playfair Display', italic: true, anim: 'wipeDown', delay: .6, dur: 1.4 })], { transition: 'blur' }),
      S(bg, [T('The day', 110, 80, W - 220, 100, { size: 80, font: 'Pacifico', weight: 400, color: fg }), ...[['4:00 PM', 'Ceremony', 'heartballoon'], ['5:30 PM', 'Cocktails', 'boba'], ['7:00 PM', 'Dinner & dancing', 'vinyl']].flatMap(([t0, l, id], i) => [E(id, 140, 220 + i * 150, 110, { anim: 'pop', delay: i * .3 }), T(t0, 290, 240 + i * 150, 300, 60, { size: 40, color: ac, font: 'JetBrains Mono', anim: 'slideLeft', delay: .1 + i * .3 }), T(l, 600, 240 + i * 150, 700, 60, { size: 44, color: fg, font: 'Playfair Display', anim: 'slideLeft', delay: .2 + i * .3 })])], { transition: 'slideUp' }),
      S(bg, [E('heartballoon', W / 2 - 130, 100, 260, { anim: 'heartbeat', dur: 1.4 }), T('Please RSVP by May 1', 0, H * .62, W, 120, { size: 90, font: 'Pacifico', weight: 400, color: fg, align: 'center', textAnim: 'wave', tDur: 2.4 })], { transition: 'circle' }),
    ];
  } },
  { name: 'Coding club', topic: 'Technology lesson', slides: (W, H) => {
    const bg = solid('#0d1117'), fg = '#c9d1d9', ac = '#3fb950';
    return [
      S(bg, [E('dots', W - 340, 60, 280, { opacity: .2 }), E('laptop', W - 560, H / 2 - 220, 440, { anim: 'float', dur: 3 }), T('> Coding Club_', 110, H * .32, W * .55, 140, { size: 96, font: 'JetBrains Mono', color: ac, textAnim: 'scramble', tDur: 1.2 }), T('Week 1: Your first program', 110, H * .32 + 150, W * .55, 60, { size: 40, color: fg, weight: 400, anim: 'typewriter', delay: 1, dur: 1.6 })], { transition: 'fade' }),
      S(bg, [T('What is code?', 110, 80, W - 220, 90, { size: 68, color: fg, font: 'JetBrains Mono' }), R(110, 220, W * .55, 360, solid('#161b22'), { radius: 18, strokeW: 2, stroke: '#30363d', anim: 'zoomIn' }), T('let name = "World";\nconsole.log("Hello " + name);', 150, 270, W * .5, 260, { size: 36, font: 'JetBrains Mono', color: '#79c0ff', weight: 400, anim: 'typewriter', delay: .5, dur: 2.4 }), E('robot', W - 420, 240, 280, { anim: 'bobble', dur: 1.2 })], { transition: 'cube' }),
      S(bg, [T('Today’s challenge', 110, 80, W - 220, 90, { size: 68, color: fg, font: 'JetBrains Mono' }), ...card(110, 220, (W - 260) / 2, 440, '#161b22', 'bulb', 'Make a greeting', 'Ask for a name, then say hi back.', fg, .2), ...card(150 + (W - 260) / 2, 220, (W - 260) / 2, 440, '#161b22', 'gear', 'Bonus round', 'Count how many letters are in the name.', fg, .45)], { transition: 'push' }),
      S(bg, [E('trophy', W / 2 - 140, 100, 280, { anim: 'tada', dur: 1.2 }), T('git commit -m "great work"', 0, H * .64, W, 100, { size: 60, font: 'JetBrains Mono', color: ac, align: 'center', textAnim: 'letterFade', tStagger: .03 })], { transition: 'spin' }),
    ];
  } },
];

export const DECK_TEMPLATES: DeckTpl[] = [...RAW_DECKS, ...MORE_DECKS].map(polish);
