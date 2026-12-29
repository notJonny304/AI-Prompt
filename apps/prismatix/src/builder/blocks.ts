// Block library for the Prismatix website builder. Each block renders to plain HTML,
// so the canvas, the preview and the exported file all come from the same source.
import { IMG_PRESETS, imfCss } from '../studio/imagefx';
import { elementUrl } from '../studio/elements';

export type Bg = { bgImg?: string; g1?: string; g2?: string; ga?: number };
export type Theme = Bg & { bg: string; fg: string; accent: string; surface: string; font: string; heading: string; radius: number };
export type BlockStyle = Bg & { bg?: string; color?: string; accent?: string; pad: number; align: 'left' | 'center' | 'right'; anim: 'none' | 'fade' | 'zoom' | 'slide'; width?: number; scale?: number; radius?: number };
export type Item = Record<string, string>;
export type Props = Record<string, string | Item[]>;
export type Block = { id: string; type: string; props: Props; style: BlockStyle };
export type Page = { title: string; theme: Theme; blocks: Block[] };

export const FONTS = ['Inter', 'Space Grotesk', 'Manrope', 'Plus Jakarta Sans', 'DM Sans', 'Outfit', 'Fraunces', 'Playfair Display', 'Cormorant Garamond', 'Syne', 'Archivo', 'JetBrains Mono'];

export const sanitize = (h: string) => h.replace(/<\/?(script|iframe|style|object|embed|link|meta)[^>]*>/gi, '').replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '').replace(/javascript:/gi, '');
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const s = (v: Props[string] | undefined) => (typeof v === 'string' ? v : '');
const list = (v: Props[string] | undefined) => (Array.isArray(v) ? v : []);

type Ctx = { ed: boolean };
const T = (c: Ctx, tag: string, f: string, v: string, cls = '', extra = '') =>
  `<${tag} class="${cls}" data-f="${f}"${c.ed ? ' contenteditable="true" spellcheck="false"' : ''}${extra}>${sanitize(v)}</${tag}>`;
const img = (src: string, f: string, cls = '') =>
  src ? `<img class="${cls}" data-img="${f}" src="${esc(src)}" alt="">` : `<div class="ph ${cls}" data-img="${f}"><span>Add image</span></div>`;

const FILTER_NAMES = IMG_PRESETS.map(p => p.label);
const EL_ANIMS = ['none', 'float', 'bobble', 'spin', 'pulse', 'wiggle', 'pendulum', 'tilt', 'hue', 'zoomIn', 'dropIn', 'kenburns'];
const CROPS: Record<string, string> = { Original: '', Square: '1/1', '4:3': '4/3', '16:9': '16/9', '3:4': '3/4', '21:9 banner': '21/9' };
const SHAPES_CSS: Record<string, string> = { none: '', circle: 'circle(50% at 50% 50%)', rounded: 'inset(0 round 32px)', hexagon: 'polygon(25% 0,75% 0,100% 50%,75% 100%,25% 100%,0 50%)', diamond: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', arch: 'inset(0 round 999px 999px 0 0)', blob: 'polygon(30% 0,70% 4%,100% 30%,96% 72%,68% 100%,26% 96%,0 66%,6% 24%)' };
const preset = (p: Props) => IMG_PRESETS.find(x => x.label === s(p.filter))?.f;
const cropCss = (p: Props) => { const ar = CROPS[s(p.crop)] || (s(p.shape) === 'circle' ? '1/1' : ''); const sh = SHAPES_CSS[s(p.shape)] || ''; return `overflow:hidden;border-radius:var(--r);${ar ? `aspect-ratio:${ar};` : ''}${sh ? `clip-path:${sh};` : ''}`; };
const imgCss = (p: Props) => { const z = (+s(p.zoom) || 100) / 100; const ar = CROPS[s(p.crop)] || (s(p.shape) === 'circle' ? '1' : ''); return `display:block;width:100%;${ar ? 'height:100%;object-fit:cover;' : 'height:auto;'}object-position:${s(p.focus) || 'center'};transform:scale(${z});transform-origin:${s(p.focus) || 'center'};filter:${imfCss(preset(p)) || 'none'}`; };

export type BlockDef = { type: string; label: string; group: string; props: Props; listField?: string; listTemplate?: Item; fields?: { key: string; label: string; kind: 'text' | 'url' | 'image' | 'select' | 'element'; options?: string[] }[]; render: (p: Props, c: Ctx) => string };

export const BLOCKS: BlockDef[] = [
  { type: 'textbox', label: 'Text box', group: 'Basics', props: { body: 'Click here and start typing. Select words to make them <b>bold</b>, <i>italic</i> or a link.' },
    render: (p, c) => `<div class="b-tb">${T(c, 'p', 'body', s(p.body), 'lead')}</div>` },
  { type: 'heading', label: 'Heading', group: 'Basics', props: { title: 'A bold heading' },
    render: (p, c) => `<div class="b-tb">${T(c, 'h2', 'title', s(p.title), 'h2')}</div>` },
  { type: 'button', label: 'Buttons', group: 'Basics', props: { label: 'Get started', label2: 'Learn more' },
    render: (p, c) => `<div class="b-tb row">${T(c, 'a', 'label', s(p.label), 'btn')}${s(p.label2) || c.ed ? T(c, 'a', 'label2', s(p.label2), 'btn ghost') : ''}</div>` },
  { type: 'badge', label: 'Badge', group: 'Basics', props: { text: '✨ New' },
    render: (p, c) => `<div class="b-tb">${T(c, 'span', 'text', s(p.text), 'pill')}</div>` },
  { type: 'quote', label: 'Quote', group: 'Basics', props: { quote: '“Design is not just what it looks like. Design is how it works.”', who: 'Steve Jobs' },
    render: (p, c) => `<figure class="b-tb b-q">${T(c, 'blockquote', 'quote', s(p.quote))}${T(c, 'figcaption', 'who', s(p.who), 'muted')}</figure>` },
  { type: 'list', label: 'Bullet list', group: 'Basics', listField: 'items', listTemplate: { text: 'Another point' }, props: { items: [{ text: 'First great point' }, { text: 'Second great point' }, { text: 'Third great point' }] },
    render: (p, c) => `<ul class="b-tb b-list">${list(p.items).map((it, i) => T(c, 'li', `items.${i}.text`, it.text)).join('')}</ul>` },
  { type: 'columns', label: 'Two columns', group: 'Basics', props: { t1: 'Left column', b1: 'Write something on this side.', t2: 'Right column', b2: 'And something over here.' },
    render: (p, c) => `<div class="b-cols"><div>${T(c, 'h3', 't1', s(p.t1))}${T(c, 'p', 'b1', s(p.b1), 'muted')}</div><div>${T(c, 'h3', 't2', s(p.t2))}${T(c, 'p', 'b2', s(p.b2), 'muted')}</div></div>` },
  { type: 'divider', label: 'Divider', group: 'Basics', props: {}, render: () => `<hr class="b-hr">` },
  { type: 'navbar', label: 'Navbar', group: 'Structure', props: { brand: '◆ Brand', l1: 'Features', l2: 'Pricing', l3: 'About', cta: 'Get started' },
    render: (p, c) => `<nav class="b-nav">${T(c, 'b', 'brand', s(p.brand))}<div class="links">${T(c, 'a', 'l1', s(p.l1))}${T(c, 'a', 'l2', s(p.l2))}${T(c, 'a', 'l3', s(p.l3))}</div>${T(c, 'a', 'cta', s(p.cta), 'btn sm')}</nav>` },
  { type: 'hero', label: 'Hero', group: 'Heroes', props: { eyebrow: '✨ Just launched', title: 'Build something people love', sub: 'A short, confident sentence that explains what you do and why it matters.', cta: 'Get started', cta2: 'Learn more', fx: 'aurora' },
    fields: [{ key: 'fx', label: 'Background effect', kind: 'select', options: ['none', 'aurora', 'grid', 'flow', 'stars'] }],
    render: (p, c) => `<div class="b-hero fx-${s(p.fx)}"><div class="fxl"></div>${T(c, 'span', 'eyebrow', s(p.eyebrow), 'pill')}${T(c, 'h1', 'title', s(p.title), 'h1')}${T(c, 'p', 'sub', s(p.sub), 'lead')}<div class="row">${T(c, 'a', 'cta', s(p.cta), 'btn')}${T(c, 'a', 'cta2', s(p.cta2), 'btn ghost')}</div></div>` },
  { type: 'heroSplit', label: 'Split hero', group: 'Heroes', props: { title: 'Your product, beautifully explained', sub: 'Pair a bold headline with an image that shows what you make.', cta: 'Try it free', image: '' },
    fields: [{ key: 'image', label: 'Image', kind: 'image' }],
    render: (p, c) => `<div class="b-split"><div>${T(c, 'h1', 'title', s(p.title), 'h1')}${T(c, 'p', 'sub', s(p.sub), 'lead')}${T(c, 'a', 'cta', s(p.cta), 'btn')}</div><div class="tilt">${img(s(p.image), 'image', 'media')}</div></div>` },
  { type: 'logos', label: 'Logo marquee', group: 'Content', props: { label: 'Trusted by teams at', names: 'ACME · GLOBEX · INITECH · UMBRELLA · STARK · WAYNE · HOOLI' },
    render: (p, c) => `<div class="b-logos">${T(c, 'p', 'label', s(p.label), 'muted')}<div class="mq"><div>${T(c, 'span', 'names', s(p.names))}<span aria-hidden="true">${esc(s(p.names))}</span></div></div></div>` },
  { type: 'features', label: 'Features grid', group: 'Content', listField: 'items', listTemplate: { icon: '★', title: 'New feature', body: 'Describe the benefit in a sentence.' },
    props: { title: 'Everything you need', sub: 'Thoughtful features that get out of your way.', items: [{ icon: '⚡', title: 'Fast', body: 'Loads in a blink on any device.' }, { icon: '🛡', title: 'Secure', body: 'Your data stays yours, always.' }, { icon: '✨', title: 'Delightful', body: 'Details your users will notice.' }] },
    render: (p, c) => `<div class="b-feat">${T(c, 'h2', 'title', s(p.title), 'h2')}${T(c, 'p', 'sub', s(p.sub), 'lead')}<div class="grid">${list(p.items).map((it, i) => `<div class="card tilt">${T(c, 'div', `items.${i}.icon`, it.icon, 'ic')}${T(c, 'h3', `items.${i}.title`, it.title)}${T(c, 'p', `items.${i}.body`, it.body, 'muted')}</div>`).join('')}</div></div>` },
  { type: 'stats', label: 'Stats', group: 'Content', listField: 'items', listTemplate: { value: '100', suffix: '+', label: 'New stat' },
    props: { items: [{ value: '12', suffix: 'k', label: 'Happy customers' }, { value: '99', suffix: '%', label: 'Uptime' }, { value: '4.9', suffix: '★', label: 'Average rating' }, { value: '24', suffix: '/7', label: 'Support' }] },
    render: (p, c) => `<div class="b-stats">${list(p.items).map((it, i) => `<div><b><span data-count="${esc(it.value)}">${c.ed ? esc(it.value) : '0'}</span>${esc(it.suffix)}</b>${T(c, 'span', `items.${i}.label`, it.label, 'muted')}</div>`).join('')}</div>` },
  { type: 'gallery', label: 'Image gallery', group: 'Media', listField: 'items', listTemplate: { src: '', caption: 'Caption' },
    props: { title: 'Gallery', items: [{ src: '', caption: 'First' }, { src: '', caption: 'Second' }, { src: '', caption: 'Third' }] },
    render: (p, c) => `<div class="b-gal">${T(c, 'h2', 'title', s(p.title), 'h2')}<div class="grid">${list(p.items).map((it, i) => `<figure>${img(it.src, `items.${i}.src`, 'media')}${T(c, 'figcaption', `items.${i}.caption`, it.caption, 'muted')}</figure>`).join('')}</div></div>` },
  { type: 'image', label: 'Image', group: 'Media', props: { src: '', caption: '', filter: 'Original', crop: 'Original', focus: 'center', zoom: '100', shape: 'none', anim: 'none' },
    fields: [{ key: 'src', label: 'Image', kind: 'image' }, { key: 'filter', label: 'Filter', kind: 'select', options: FILTER_NAMES }, { key: 'crop', label: 'Crop', kind: 'select', options: Object.keys(CROPS) },
      { key: 'focus', label: 'Crop focus', kind: 'select', options: ['center', 'top', 'bottom', 'left', 'right'] }, { key: 'zoom', label: 'Zoom %', kind: 'select', options: ['100', '125', '150', '200'] },
      { key: 'shape', label: 'Shape', kind: 'select', options: Object.keys(SHAPES_CSS) }, { key: 'anim', label: 'Effect', kind: 'select', options: EL_ANIMS }],
    render: (p, c) => `<figure class="b-img">${s(p.src) ? `<div class="crop ea-${esc(s(p.anim) || 'none')}" style="${cropCss(p)}"><img data-img="src" src="${esc(s(p.src))}" alt="" style="${imgCss(p)}"></div>` : img('', 'src', 'media')}${T(c, 'figcaption', 'caption', s(p.caption), 'muted')}</figure>` },
  { type: 'element', label: 'Element / sticker', group: 'Elements', props: { src: elementUrl('rocket'), size: '180', anim: 'float', filter: 'Original' },
    fields: [{ key: 'src', label: 'Element', kind: 'element' }, { key: 'size', label: 'Size (px)', kind: 'select', options: ['64', '96', '128', '180', '240', '320', '420'] }, { key: 'anim', label: 'Animation', kind: 'select', options: EL_ANIMS }, { key: 'filter', label: 'Filter', kind: 'select', options: FILTER_NAMES }],
    render: p => `<div class="b-el"><img class="ea-${esc(s(p.anim))}" src="${esc(s(p.src))}" alt="" style="width:${+s(p.size) || 180}px;height:${+s(p.size) || 180}px;filter:${imfCss(preset(p))}"></div>` },
  { type: 'elementRow', label: 'Icon row', group: 'Elements', listField: 'items', listTemplate: { el: elementUrl('sparkle'), title: 'New item', body: 'A short line about it.' },
    props: { anim: 'bobble', items: [{ el: elementUrl('bulb'), title: 'Ideas', body: 'We start with what matters.' }, { el: elementUrl('rocket'), title: 'Launch', body: 'Ship fast, learn faster.' }, { el: elementUrl('trophy'), title: 'Win', body: 'Celebrate the results.' }] },
    fields: [{ key: 'anim', label: 'Animation', kind: 'select', options: EL_ANIMS }],
    render: (p, c) => `<div class="b-elrow">${list(p.items).map((it, i) => `<div><img class="ea-${esc(s(p.anim))}" style="animation-delay:${i * .25}s" src="${esc(it.el)}" alt="">${T(c, 'h3', `items.${i}.title`, it.title)}${T(c, 'p', `items.${i}.body`, it.body, 'muted')}</div>`).join('')}</div>` },
  { type: 'elementScatter', label: 'Floating stickers', group: 'Elements', props: { title: 'Made for play', a: elementUrl('gamepad'), b: elementUrl('coin'), c: elementUrl('pixelheart'), d: elementUrl('sparkle') },
    fields: [{ key: 'a', label: 'Sticker 1', kind: 'element' }, { key: 'b', label: 'Sticker 2', kind: 'element' }, { key: 'c', label: 'Sticker 3', kind: 'element' }, { key: 'd', label: 'Sticker 4', kind: 'element' }],
    render: (p, c) => `<div class="b-scatter"><img class="ea-float" src="${esc(s(p.a))}" alt=""><img class="ea-spin" src="${esc(s(p.b))}" alt=""><img class="ea-pulse" src="${esc(s(p.c))}" alt=""><img class="ea-bobble" src="${esc(s(p.d))}" alt="">${T(c, 'h2', 'title', s(p.title), 'h2')}</div>` },
  { type: 'video', label: 'Video', group: 'Media', props: { url: 'https://www.youtube.com/embed/dQw4w9WgXcQ' }, fields: [{ key: 'url', label: 'Embed URL (YouTube/Vimeo)', kind: 'url' }],
    render: p => `<div class="b-video"><iframe src="${esc(s(p.url))}" allowfullscreen></iframe></div>` },
  { type: 'text', label: 'Text', group: 'Content', props: { title: 'A section title', body: 'Write anything here. Click the text on the canvas to edit it directly.' },
    render: (p, c) => `<div class="b-text">${T(c, 'h2', 'title', s(p.title), 'h2')}${T(c, 'p', 'body', s(p.body), 'lead')}</div>` },
  { type: 'testimonial', label: 'Testimonials', group: 'Social proof', listField: 'items', listTemplate: { quote: '“A glowing review.”', name: 'Name, Company' },
    props: { items: [{ quote: '“This changed how our whole team works. I can\'t imagine going back.”', name: 'Ava Chen, Head of Product' }, { quote: '“Beautiful, fast and genuinely fun to use.”', name: 'Marcus Lee, Founder' }] },
    render: (p, c) => `<div class="b-test">${list(p.items).map((it, i) => `<blockquote class="card">${T(c, 'p', `items.${i}.quote`, it.quote, 'q')}${T(c, 'cite', `items.${i}.name`, it.name, 'muted')}</blockquote>`).join('')}</div>` },
  { type: 'pricing', label: 'Pricing', group: 'Conversion', listField: 'items', listTemplate: { name: 'Plan', price: '$19', per: '/mo', features: 'Feature one · Feature two', cta: 'Choose' },
    props: { title: 'Simple pricing', items: [{ name: 'Starter', price: '$0', per: '/mo', features: '1 project · Community support', cta: 'Start free' }, { name: 'Pro', price: '$24', per: '/mo', features: 'Unlimited projects · Analytics · Priority support', cta: 'Go Pro' }, { name: 'Team', price: '$79', per: '/mo', features: 'Everything in Pro · SSO · Admin tools', cta: 'Contact us' }] },
    render: (p, c) => `<div class="b-price">${T(c, 'h2', 'title', s(p.title), 'h2')}<div class="grid">${list(p.items).map((it, i) => `<div class="card tilt${i === 1 ? ' hot' : ''}">${T(c, 'h3', `items.${i}.name`, it.name)}<div class="pr">${T(c, 'span', `items.${i}.price`, it.price)}${T(c, 'small', `items.${i}.per`, it.per, 'muted')}</div>${T(c, 'p', `items.${i}.features`, it.features, 'muted')}${T(c, 'a', `items.${i}.cta`, it.cta, 'btn')}</div>`).join('')}</div></div>` },
  { type: 'faq', label: 'FAQ', group: 'Conversion', listField: 'items', listTemplate: { q: 'A question?', a: 'The answer.' },
    props: { title: 'Questions & answers', items: [{ q: 'How does it work?', a: 'Sign up, pick a plan and you are ready in minutes.' }, { q: 'Can I cancel anytime?', a: 'Yes, with one click and no questions asked.' }] },
    render: (p, c) => `<div class="b-faq">${T(c, 'h2', 'title', s(p.title), 'h2')}${list(p.items).map((it, i) => `<details${c.ed ? ' open' : ''}><summary>${T(c, 'span', `items.${i}.q`, it.q)}</summary>${T(c, 'p', `items.${i}.a`, it.a, 'muted')}</details>`).join('')}</div>` },
  { type: 'cta', label: 'Call to action', group: 'Conversion', props: { title: 'Ready to get started?', sub: 'Join thousands of happy customers today.', cta: 'Start now' },
    render: (p, c) => `<div class="b-cta card">${T(c, 'h2', 'title', s(p.title), 'h2')}${T(c, 'p', 'sub', s(p.sub), 'lead')}${T(c, 'a', 'cta', s(p.cta), 'btn')}</div>` },
  { type: 'contact', label: 'Contact form', group: 'Conversion', props: { title: 'Get in touch', sub: 'We usually reply within a day.', button: 'Send message', thanks: 'Thanks! We\'ll be in touch soon.' },
    render: (p, c) => `<div class="b-contact">${T(c, 'h2', 'title', s(p.title), 'h2')}${T(c, 'p', 'sub', s(p.sub), 'lead')}<form data-thanks="${esc(s(p.thanks))}" onsubmit="event.preventDefault();var t=document.createElement('p');t.className='lead';t.textContent=this.dataset.thanks;this.replaceWith(t)"><input placeholder="Name" required><input type="email" placeholder="Email" required><textarea placeholder="Message" rows="4"></textarea>${T(c, 'button', 'button', s(p.button), 'btn', ' type="submit"')}</form></div>` },
  { type: 'particles', label: 'Particle section', group: 'Motion & sound', props: { title: 'Move your cursor through me', sub: 'Live particles that react to the mouse.', fx: 'magic' },
    fields: [{ key: 'fx', label: 'Particle type', kind: 'select', options: ['magic', 'fire', 'smoke', 'snow', 'sparks', 'stars'] }],
    render: (p, c) => `<div class="b-parts"><canvas data-pmx-particles="${esc(s(p.fx))}"></canvas><div class="pt-in">${T(c, 'h2', 'title', s(p.title), 'h2')}${T(c, 'p', 'sub', s(p.sub), 'lead')}</div></div>` },
  { type: 'motion', label: 'Animated shapes', group: 'Motion & sound', props: { title: 'Things that move', sub: 'Looping keyframe animations, no code needed.', fx: 'orbit' },
    fields: [{ key: 'fx', label: 'Animation', kind: 'select', options: ['orbit', 'float', 'pulse', 'bounce', 'morph', 'wave'] }],
    render: (p, c) => `<div class="b-motion mo-${esc(s(p.fx))}"><div class="stage"><i></i><i></i><i></i><i></i><i></i></div>${T(c, 'h2', 'title', s(p.title), 'h2')}${T(c, 'p', 'sub', s(p.sub), 'lead')}</div>` },
  { type: 'music', label: 'Music player', group: 'Motion & sound', props: { title: 'Press play', sub: 'A generated soundtrack for your site.', fx: 'chill', bpm: '96' },
    fields: [{ key: 'fx', label: 'Mood', kind: 'select', options: ['chill', 'happy', 'dark', 'dreamy'] }, { key: 'bpm', label: 'Tempo (BPM)', kind: 'select', options: ['72', '96', '110', '128'] }],
    render: (p, c) => `<div class="b-music card" data-pmx-music="${esc(s(p.fx))}" data-bpm="${esc(s(p.bpm))}"><button class="pmx-play" type="button" aria-label="Play music">▶</button><div class="mu-t">${T(c, 'h3', 'title', s(p.title))}${T(c, 'p', 'sub', s(p.sub), 'muted')}</div><div class="eq"><i></i><i></i><i></i><i></i><i></i></div></div>` },
  { type: 'spacer', label: 'Spacer', group: 'Structure', props: {}, render: () => `<div class="b-spacer"></div>` },
  { type: 'footer', label: 'Footer', group: 'Structure', props: { brand: '◆ Brand', text: '© 2027 Brand Inc. All rights reserved.', l1: 'Privacy', l2: 'Terms', l3: 'Contact' },
    render: (p, c) => `<footer class="b-foot">${T(c, 'b', 'brand', s(p.brand))}${T(c, 'span', 'text', s(p.text), 'muted')}<div class="links">${T(c, 'a', 'l1', s(p.l1))}${T(c, 'a', 'l2', s(p.l2))}${T(c, 'a', 'l3', s(p.l3))}</div></footer>` },
];

export const BLOCK_MAP = Object.fromEntries(BLOCKS.map(b => [b.type, b]));
export const defaultStyle = (type: string): BlockStyle => ({ pad: type === 'navbar' || type === 'footer' ? 20 : type === 'spacer' ? 40 : ['textbox', 'heading', 'button', 'badge', 'divider', 'list', 'quote'].includes(type) ? 24 : 80, align: ['hero', 'cta', 'stats', 'logos', 'contact', 'text', 'textbox', 'heading', 'button', 'badge', 'quote'].includes(type) ? 'center' : 'left', anim: type === 'navbar' ? 'none' : 'fade' });
export const uid = () => Math.random().toString(36).slice(2, 10);
export const makeBlock = (type: string, props?: Props): Block => ({ id: uid(), type, props: structuredClone(props ?? BLOCK_MAP[type].props), style: defaultStyle(type) });
