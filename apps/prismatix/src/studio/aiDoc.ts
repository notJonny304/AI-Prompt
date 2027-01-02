import { elementUrl } from './elements';
import { contrast, type ElementChoice } from './aiBuild';
import { pick, type Choices, type Look } from './aiStyle';
import type { Paper, Width } from '../docs/store';

export type DocStyle = { paper: Paper; font: string; width: Width };
const FONTS: Record<string, string[]> = { modern: ['Inter', 'Manrope', 'Plus Jakarta Sans'], serif: ['Georgia', 'Merriweather', 'Lora'], display: ['Playfair Display', 'Abril Fatface', 'Bebas Neue'], tech: ['IBM Plex Mono', 'Space Grotesk'], handwritten: ['Caveat', 'Kalam', 'Dancing Script'], fancy: ['Cormorant Garamond', 'Bodoni Moda', 'Playfair Display', 'DM Serif Display'], luxury: ['Bodoni Moda', 'Cormorant Garamond', 'Cinzel', 'Playfair Display'], vintage: ['Fraunces', 'Newsreader', 'EB Garamond', 'Lobster'], playful: ['Fredoka', 'Baloo 2', 'Comfortaa'], editorial: ['Bodoni Moda', 'Playfair Display', 'Newsreader'], bold: ['Anton', 'Bebas Neue', 'Archivo Black'] }; 
const BG: Record<Paper, string> = { paper: '#ffffff', sepia: '#f6efe2', night: '#14161f', grid: '#fdfdfb', blueprint: '#0f2a4a' };

export function docStyle(c: Choices): DocStyle {
  const dark = c.colors === 'dark' || c.colors === 'neon' || c.tone === 'Cinematic and dark';
  const paper = pick<Paper>(dark ? ['night', 'blueprint'] : c.colors === 'earthy' || c.colors === 'warm' ? ['sepia'] : c.colors ? ['paper', 'grid', 'sepia'] : ['paper', 'paper', 'sepia', 'grid', 'night', 'blueprint']);
  return { paper, font: pick(FONTS[c.fonts] ?? ['Geist', 'Inter', 'Georgia', 'Merriweather', 'Lora', 'Playfair Display']), width: pick<Width>(['narrow', 'normal', 'normal', 'wide']) };
}

/** Colors headings and adds illustrations to the AI's plain HTML. */
export function decorateDoc(html: string, ids: string[], look: Look, style: DocStyle, choice: ElementChoice) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const readable = [look.palette.a1, look.palette.a2].filter(col => contrast(col, BG[style.paper]) >= 3.5);
  const colors = readable.length ? readable : [style.paper === 'night' || style.paper === 'blueprint' ? '#7dd3fc' : '#1d4ed8'];
  doc.querySelectorAll('h1, h2').forEach((h, k) => {
    const span = doc.createElement('span'); span.style.color = colors[k % colors.length]; span.style.fontFamily = `'${look.fonts.head}', Georgia, serif`; span.style.fontWeight = String(look.fonts.weight);
    span.append(...h.childNodes); h.append(span);
  });
  const found = ids.filter(id => elementUrl(id) && !id.startsWith('emoji-'));
  const pics = choice.amount === 'none' ? [] : (found.length ? found : ['sparkle', 'bulb', 'target', 'globe']).slice(0, choice.amount === 'lots' ? 5 : 2);
  const heads = [...doc.querySelectorAll('h2')];
  pics.forEach((id, k) => {
    const img = doc.createElement('img'); img.src = elementUrl(id); img.alt = id; img.setAttribute('width', '110');
    const before = heads[Math.floor((k * heads.length) / pics.length)];
    if (before) before.before(img); else doc.body.append(img);
  });
  return doc.body.innerHTML;
}
