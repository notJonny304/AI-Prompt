import { makeBlock, type Block, type Page, type Theme } from './blocks';

type Industry = { keys: string[]; name: string; eyebrow: string; title: string; sub: string; cta: string; feats: [string, string, string][]; stats: [string, string, string][]; quotes: [string, string][]; plans?: [string, string, string][]; nav: [string, string, string]; extra: string[] };

const IND: Record<string, Industry> = {
  saas: { keys: ['saas', 'startup', 'app', 'software', 'ai', 'platform', 'tool', 'tech', 'productivity'], name: 'Flowly', eyebrow: '✨ New: smart automations', title: 'Work flows better when everything connects', sub: 'One workspace for your projects, docs and automations, so your team spends less time switching and more time shipping.', cta: 'Start free trial', nav: ['Product', 'Pricing', 'Customers'],
    feats: [['⚡', 'Automate the busywork', 'Turn repetitive steps into one-click workflows.'], ['🔗', '200+ integrations', 'Connect the tools your team already loves.'], ['📊', 'Live insights', 'Dashboards that update the moment work happens.']], stats: [['10', 'k+', 'Teams'], ['99.9', '%', 'Uptime'], ['4.8', '★', 'Rating']], quotes: [['“We cut our weekly meetings in half within a month.”', 'Sara Kim, COO at Brightline'], ['“The smoothest tool rollout we\'ve ever had.”', 'Diego Ruiz, Eng Manager']], plans: [['Free', '$0', 'Up to 3 users · Basic automations'], ['Pro', '$12', 'Unlimited users · Advanced automations · Insights'], ['Business', '$29', 'SSO · Audit logs · Priority support']], extra: ['logos', 'stats', 'pricing', 'faq'] },
  restaurant: { keys: ['restaurant', 'food', 'dining', 'bistro', 'kitchen', 'menu', 'chef', 'pizza', 'sushi'], name: 'Olive & Ember', eyebrow: 'Wood-fired since 2012', title: 'Seasonal plates, slow evenings, good company', sub: 'A neighborhood kitchen cooking over open flame with produce from farms we know by name.', cta: 'Reserve a table', nav: ['Menu', 'Reserve', 'Private events'],
    feats: [['🔥', 'Wood-fired', 'Everything kissed by oak embers.'], ['🌿', 'Farm to table', 'Menus change with the harvest.'], ['🍷', 'Natural wines', 'A cellar of small-batch bottles.']], stats: [['12', '', 'Years open'], ['40', '+', 'Local farms'], ['4.9', '★', 'On reviews']], quotes: [['“The best meal I\'ve had this year, hands down.”', 'The City Eater'], ['“Warm, unpretentious and utterly delicious.”', 'Local Guide']], extra: ['gallery', 'testimonial', 'contact'] },
  cafe: { keys: ['cafe', 'coffee', 'bakery', 'tea', 'pastry', 'espresso'], name: 'Morning Ritual', eyebrow: '☕ Roasted in-house', title: 'Small-batch coffee for slow mornings', sub: 'Single-origin beans, flaky pastries and a corner seat by the window with your name on it.', cta: 'See the menu', nav: ['Menu', 'Beans', 'Visit'],
    feats: [['☕', 'Roasted weekly', 'Fresh beans every Monday.'], ['🥐', 'Baked at dawn', 'Croissants out of the oven at 6am.'], ['🌱', 'Ethically sourced', 'Direct trade with growers.']], stats: [['7', '', 'Origins'], ['300', '+', 'Cups a day'], ['5', '★', 'Vibes']], quotes: [['“My favorite third place in the city.”', 'Jamie, regular'], ['“That oat cortado is a revelation.”', 'Coffee Weekly']], extra: ['gallery', 'testimonial', 'contact'] },
  portfolio: { keys: ['portfolio', 'designer', 'freelance', 'personal', 'resume', 'developer', 'artist', 'photographer', 'photography'], name: 'Alex Rivera', eyebrow: 'Available for projects', title: 'I design brands and websites that feel alive', sub: 'Independent designer helping founders and studios turn ideas into memorable experiences.', cta: 'See my work', nav: ['Work', 'About', 'Contact'],
    feats: [['🎨', 'Brand identity', 'Logos, type and systems that scale.'], ['💻', 'Web design', 'Sites that convert and delight.'], ['🎬', 'Motion', 'Animation that tells your story.']], stats: [['8', '', 'Years'], ['60', '+', 'Clients'], ['12', '', 'Awards']], quotes: [['“Alex understood our brand better than we did.”', 'Nina, founder of Kiln'], ['“A rare mix of taste and speed.”', 'Tom, Creative Director']], extra: ['gallery', 'testimonial', 'contact'] },
  shop: { keys: ['shop', 'store', 'ecommerce', 'e-commerce', 'product', 'brand', 'clothing', 'fashion', 'skincare', 'beauty', 'jewelry'], name: 'Lumen Goods', eyebrow: 'Free shipping over $50', title: 'Everyday essentials, beautifully made', sub: 'Thoughtfully designed products crafted from honest materials, built to last for years.', cta: 'Shop now', nav: ['Shop', 'Collections', 'Story'],
    feats: [['🌍', 'Sustainably made', 'Recycled and natural materials.'], ['🚚', 'Fast shipping', 'Delivered in 2–4 days.'], ['↩️', '60-day returns', 'Love it or send it back.']], stats: [['50', 'k+', 'Customers'], ['4.9', '★', 'Reviews'], ['100', '%', 'Plastic-free']], quotes: [['“The quality is unreal for the price.”', 'Verified buyer'], ['“I bought one, then bought three more.”', 'Verified buyer']], extra: ['gallery', 'testimonial', 'faq'] },
  fitness: { keys: ['gym', 'fitness', 'yoga', 'trainer', 'workout', 'health', 'wellness', 'pilates', 'sport'], name: 'Forge Fitness', eyebrow: 'First class free', title: 'Stronger every single week', sub: 'Coach-led classes, smart programming and a community that shows up for you.', cta: 'Book a free class', nav: ['Classes', 'Coaches', 'Membership'],
    feats: [['🏋️', 'Strength', 'Progressive programs for every level.'], ['🧘', 'Mobility', 'Move better, recover faster.'], ['🔥', 'HIIT', 'Short sessions, big results.']], stats: [['30', '+', 'Weekly classes'], ['12', '', 'Coaches'], ['2', 'k', 'Members']], quotes: [['“I\'ve never stuck with a gym this long.”', 'Priya, member since 2023'], ['“The coaches actually know your name.”', 'Ben, member']], plans: [['Drop-in', '$25', 'One class · All equipment'], ['Unlimited', '$129', 'Unlimited classes · Open gym · App'], ['Personal', '$299', '4 PT sessions · Nutrition plan']], extra: ['stats', 'pricing', 'testimonial'] },
  event: { keys: ['event', 'festival', 'conference', 'concert', 'wedding', 'party', 'summit', 'music', 'band'], name: 'Horizon Fest', eyebrow: 'July 17–19 · Tickets on sale', title: 'Three days of music under open skies', sub: 'Forty artists, two stages and a weekend you\'ll talk about all year.', cta: 'Get tickets', nav: ['Lineup', 'Tickets', 'Info'],
    feats: [['🎵', '40 artists', 'Headliners and rising stars.'], ['🏕', 'Camping', 'Stay on site all weekend.'], ['🌮', 'Food village', '30 local vendors.']], stats: [['3', '', 'Days'], ['40', '', 'Artists'], ['15', 'k', 'Fans']], quotes: [['“The best festival vibes in the country.”', 'Sound Magazine'], ['“Already counting down to next year.”', 'Festival-goer']], plans: [['Day pass', '$79', 'One day · All stages'], ['Weekend', '$189', 'All three days · Camping'], ['VIP', '$349', 'Lounge · Fast entry · Merch']], extra: ['stats', 'pricing', 'faq'] },
  agency: { keys: ['agency', 'studio', 'marketing', 'consulting', 'consultant', 'firm', 'law', 'lawyer', 'finance', 'accounting'], name: 'Northbound', eyebrow: 'Strategy · Design · Growth', title: 'We help ambitious brands grow faster', sub: 'A senior team of strategists and designers that plugs straight into yours.', cta: 'Book a call', nav: ['Services', 'Work', 'Contact'],
    feats: [['🧭', 'Strategy', 'Clear plans built on real data.'], ['✏️', 'Design', 'Brands and sites people remember.'], ['📈', 'Growth', 'Campaigns that pay for themselves.']], stats: [['120', '+', 'Projects'], ['3', 'x', 'Avg. ROI'], ['15', '', 'Experts']], quotes: [['“Northbound doubled our pipeline in two quarters.”', 'Leah, CMO at Vanta'], ['“Feels like an extension of our team.”', 'Omar, CEO']], extra: ['logos', 'stats', 'testimonial', 'contact'] },
  travel: { keys: ['travel', 'tour', 'hotel', 'adventure', 'resort', 'trip', 'vacation', 'airbnb'], name: 'Wanderlight', eyebrow: 'Small-group adventures', title: 'Go further than the guidebooks', sub: 'Hand-crafted trips with local guides to places most travelers never see.', cta: 'Explore trips', nav: ['Destinations', 'Trips', 'Stories'],
    feats: [['🗺', 'Local guides', 'Experts born where you travel.'], ['👥', 'Small groups', 'Never more than 10 people.'], ['🌿', 'Carbon neutral', 'Every trip offset in full.']], stats: [['40', '', 'Countries'], ['8', 'k', 'Travelers'], ['4.9', '★', 'Rating']], quotes: [['“The trip of a lifetime, planned perfectly.”', 'Hannah, Iceland 2026'], ['“Felt like traveling with friends.”', 'Marco, Peru 2025']], extra: ['gallery', 'testimonial', 'faq'] },
  education: { keys: ['course', 'school', 'education', 'learn', 'tutor', 'academy', 'class', 'teacher'], name: 'Brightpath', eyebrow: 'Enrollment open', title: 'Learn skills that actually move your career', sub: 'Live cohorts taught by practitioners, with projects you can show off.', cta: 'Enroll now', nav: ['Courses', 'Mentors', 'Pricing'],
    feats: [['🎓', 'Live cohorts', 'Learn together, not alone.'], ['🛠', 'Real projects', 'Build a portfolio as you go.'], ['🤝', 'Mentors', '1:1 feedback from experts.']], stats: [['25', 'k', 'Graduates'], ['92', '%', 'Completion'], ['4.8', '★', 'Rating']], quotes: [['“Landed a new role two weeks after finishing.”', 'Chris, Data cohort'], ['“The mentors made all the difference.”', 'Aisha, UX cohort']], plans: [['Self-paced', '$99', 'All videos · Community'], ['Cohort', '$499', 'Live classes · Projects · Mentor'], ['Team', '$1,999', '5 seats · Custom track']], extra: ['stats', 'pricing', 'faq'] },
};

type Palette = Omit<Theme, 'font' | 'heading' | 'radius'>;
const COLORS: Record<string, string> = { red: '#ef4444', crimson: '#dc2626', orange: '#f97316', amber: '#f59e0b', yellow: '#facc15', gold: '#d4a017', lime: '#84cc16', green: '#22c55e', emerald: '#10b981', mint: '#34d399', teal: '#14b8a6', cyan: '#06b6d4', blue: '#3b82f6', navy: '#1e3a8a', indigo: '#6366f1', purple: '#a855f7', violet: '#8b5cf6', pink: '#ec4899', rose: '#f43f5e', coral: '#ff7f6b', brown: '#a16207', terracotta: '#c8553d', sage: '#87a96b' };

const STYLES: { keys: string[]; dark: boolean; font: string; heading: string; radius: number; accent: string; fx: string }[] = [
  { keys: ['neon', 'cyber', 'futuristic', 'gaming', 'synthwave'], dark: true, font: 'Space Grotesk', heading: 'Space Grotesk', radius: 6, accent: '#ff2fd6', fx: 'grid' },
  { keys: ['luxury', 'elegant', 'premium', 'classy', 'sophisticated'], dark: true, font: 'Manrope', heading: 'Cormorant Garamond', radius: 2, accent: '#c9a36a', fx: 'none' },
  { keys: ['playful', 'fun', 'colorful', 'kids', 'friendly'], dark: false, font: 'DM Sans', heading: 'Outfit', radius: 22, accent: '#ff6b6b', fx: 'aurora' },
  { keys: ['minimal', 'clean', 'simple', 'swiss'], dark: false, font: 'Inter', heading: 'Inter', radius: 8, accent: '#111111', fx: 'none' },
  { keys: ['warm', 'cozy', 'rustic', 'organic', 'natural'], dark: false, font: 'DM Sans', heading: 'Fraunces', radius: 14, accent: '#c8553d', fx: 'none' },
  { keys: ['bold', 'brutal', 'loud', 'edgy'], dark: false, font: 'Archivo', heading: 'Syne', radius: 0, accent: '#ff4d00', fx: 'flow' },
  { keys: ['space', 'cosmic', 'galaxy', 'night'], dark: true, font: 'Space Grotesk', heading: 'Space Grotesk', radius: 14, accent: '#7cc7ff', fx: 'stars' },
  { keys: ['modern', 'sleek', 'startup'], dark: true, font: 'Plus Jakarta Sans', heading: 'Plus Jakarta Sans', radius: 12, accent: '#5ef0ff', fx: 'aurora' },
];

const has = (p: string, keys: string[]) => keys.some(k => new RegExp(`\\b${k}`).test(p));

export type GenResult = { page: Page; notes: string[] };

export function generateSite(prompt: string, seed = 0): GenResult {
  const p = prompt.toLowerCase();
  const notes: string[] = [];
  const indKey = Object.keys(IND).find(k => has(p, IND[k].keys)) ?? 'saas';
  const ind = IND[indKey];
  notes.push(`Site type: ${indKey}`);
  const style = STYLES.find(s => has(p, s.keys)) ?? STYLES[(seed + indKey.length) % STYLES.length];
  const dark = has(p, ['dark', 'black', 'night']) ? true : has(p, ['light', 'white', 'bright', 'pastel']) ? false : style.dark;
  const colorKey = Object.keys(COLORS).find(c => new RegExp(`\\b${c}\\b`).test(p));
  const accent = colorKey ? COLORS[colorKey] : style.accent === '#111111' && dark ? '#ffffff' : style.accent;
  notes.push(`Style: ${style.keys[0]}${dark ? ', dark' : ', light'}${colorKey ? `, ${colorKey} accent` : ''}`);
  const pal: Palette = dark ? { bg: '#0a0b10', fg: '#f2f3f7', surface: '#14161f', accent } : { bg: indKey === 'cafe' || style.keys[0] === 'warm' ? '#fbf6ef' : '#fafafa', fg: '#14151a', surface: '#ffffff', accent };
  const named = prompt.match(/(?:called|named|for)\s+["“]?([A-Z][\w&' -]{1,28}?)["”]?(?=[,.!]|\s+(?:that|with|which|in|and)\b|$)/);
  const brand = named ? named[1].trim() : ind.name;
  if (named) notes.push(`Name: ${brand}`);

  const wants = (k: string[]) => has(p, k);
  const sections = new Set(ind.extra);
  if (wants(['pricing', 'price', 'plans', 'tickets'])) sections.add('pricing');
  if (wants(['faq', 'questions'])) sections.add('faq');
  if (wants(['gallery', 'photos', 'images', 'portfolio'])) sections.add('gallery');
  if (wants(['testimonial', 'review', 'quote'])) sections.add('testimonial');
  if (wants(['contact', 'form', 'booking', 'reserve', 'email'])) sections.add('contact');
  if (wants(['stats', 'numbers', 'metrics'])) sections.add('stats');
  if (wants(['video'])) sections.add('video');
  if (wants(['logo', 'clients', 'partners'])) sections.add('logos');
  if (wants(['no pricing'])) sections.delete('pricing');

  const blocks: Block[] = [];
  blocks.push(makeBlock('navbar', { brand: `◆ ${brand}`, l1: ind.nav[0], l2: ind.nav[1], l3: ind.nav[2], cta: ind.cta }));
  const split = has(p, ['split', 'image hero', 'photo hero']) || indKey === 'shop';
  blocks.push(split ? makeBlock('heroSplit', { title: ind.title, sub: ind.sub, cta: ind.cta, image: '' }) : makeBlock('hero', { eyebrow: ind.eyebrow, title: ind.title, sub: ind.sub, cta: ind.cta, cta2: 'Learn more', fx: has(p, ['no effects', 'static']) ? 'none' : style.fx }));
  if (sections.has('logos')) blocks.push(makeBlock('logos'));
  blocks.push(makeBlock('features', { title: `Why ${brand}`, sub: 'The details that make the difference.', items: ind.feats.map(([icon, title, body]) => ({ icon, title, body })) }));
  if (sections.has('stats')) blocks.push(makeBlock('stats', { items: ind.stats.map(([value, suffix, label]) => ({ value, suffix, label })) }));
  if (sections.has('gallery')) blocks.push(makeBlock('gallery', { title: 'A closer look', items: ['One', 'Two', 'Three'].map(c => ({ src: '', caption: c })) }));
  if (sections.has('video')) blocks.push(makeBlock('video'));
  if (sections.has('testimonial')) blocks.push(makeBlock('testimonial', { items: ind.quotes.map(([quote, name]) => ({ quote, name })) }));
  if (sections.has('pricing')) {
    const plans = ind.plans ?? IND.saas.plans!;
    blocks.push(makeBlock('pricing', { title: 'Pricing', items: plans.map(([name, price, features]) => ({ name, price, per: indKey === 'event' ? '' : '/mo', features, cta: 'Choose' })) }));
  }
  if (sections.has('faq')) blocks.push(makeBlock('faq'));
  if (sections.has('contact')) blocks.push(makeBlock('contact', { title: indKey === 'restaurant' ? 'Book your table' : 'Get in touch', sub: 'We usually reply within a day.', button: 'Send', thanks: 'Thank you! We\'ll be in touch soon.' }));
  else blocks.push(makeBlock('cta', { title: 'Ready when you are', sub: `Join the people who already love ${brand}.`, cta: ind.cta }));
  blocks.push(makeBlock('footer', { brand: `◆ ${brand}`, text: `© 2027 ${brand}. All rights reserved.`, l1: 'Privacy', l2: 'Terms', l3: 'Contact' }));

  blocks.forEach((b, i) => { if (i > 1 && i % 2 === 0 && b.type !== 'footer') b.style.bg = pal.surface; });
  if (has(p, ['zoom'])) blocks.forEach(b => { if (b.style.anim !== 'none') b.style.anim = 'zoom'; });
  notes.push(`${blocks.length} sections: ${blocks.map(b => b.type).join(', ')}`);
  return { page: { title: brand, theme: { ...pal, font: style.font, heading: style.heading, radius: style.radius }, blocks }, notes };
}
