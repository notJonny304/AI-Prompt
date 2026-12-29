import { useMemo, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { CopyBtn, Seg, Slider, mulberry } from './shared';

type Item = { title: string; meta: string; body: string; extra?: string[] };
const pick = <T,>(r: () => number, a: T[]) => a[Math.floor(r() * a.length)];

const GEN: Record<string, (r: () => number, i: number) => Item> = {
  'SaaS pricing': (r, i) => {
    const tiers = ['Starter', 'Pro', 'Team', 'Business', 'Enterprise'];
    const price = [0, 12, 29, 79, 199][i % 5];
    const feats = ['Unlimited projects', 'Version history', 'Custom domains', 'SSO & SAML', 'Priority support', 'Advanced analytics', 'API access', 'Shared workspaces', 'Audit logs', 'Offline mode', '99.9% uptime SLA', 'Granular permissions'];
    return { title: tiers[i % 5], meta: price ? `$${price}/mo · billed annually` : 'Free forever', body: pick(r, ['For individuals getting started.', 'For growing teams who ship often.', 'Everything you need to scale.', 'Advanced control and security.']), extra: [...feats].sort(() => r() - 0.5).slice(0, 3 + (i % 3)) };
  },
  'E-commerce products': r => {
    const adj = ['Hand-thrown', 'Organic', 'Recycled', 'Heirloom', 'Waxed', 'Brushed', 'Linen', 'Merino'], noun = ['Ceramic Mug', 'Throw Blanket', 'Canvas Tote', 'Candle', 'Cutting Board', 'Wool Socks', 'Tea Kettle', 'Planter'];
    const n = `${pick(r, adj)} ${pick(r, noun)}`;
    return { title: n, meta: `$${(12 + r() * 140).toFixed(2)} · ★ ${(4 + r()).toFixed(1)} (${Math.floor(20 + r() * 900)} reviews)`, body: `${pick(r, ['Made in small batches', 'Crafted by independent makers', 'Designed for everyday rituals'])}, our ${n.toLowerCase()} ${pick(r, ['brings quiet warmth to any room', 'gets better with every use', 'is built to last for years'])}. ${pick(r, ['Ships in 2–3 days.', 'Free returns within 30 days.', 'Plastic-free packaging.'])}`, extra: [pick(r, ['Oat', 'Clay', 'Sage', 'Charcoal', 'Cream']), pick(r, ['In stock', 'Only 3 left', 'Back in stock'])] };
  },
  'User bios': r => {
    const first = ['Maya', 'Theo', 'Priya', 'Jonas', 'Amara', 'Lucas', 'Hana', 'Diego', 'Ines', 'Kofi'], last = ['Okafor', 'Lindqvist', 'Patel', 'Moreau', 'Tanaka', 'Silva', 'Novak', 'Reyes'];
    const role = pick(r, ['Product Designer', 'Staff Engineer', 'Head of Growth', 'UX Researcher', 'Founder', 'Brand Strategist']);
    return { title: `${pick(r, first)} ${pick(r, last)}`, meta: `${role} · ${pick(r, ['Lisbon', 'Toronto', 'Berlin', 'Austin', 'Seoul', 'Melbourne'])}`, body: `${pick(r, ['Designing calm software', 'Building tools for small teams', 'Turning research into roadmaps', 'Helping startups find their voice'])} for ${Math.floor(3 + r() * 12)} years. ${pick(r, ['Previously at Figma.', 'Ex-Stripe, ex-Airbnb.', 'Part-time ceramicist.', 'Weekend trail runner.'])} ${pick(r, ['Coffee snob ☕', 'Always reading 📚', 'Plant parent 🌿', 'Dog person 🐕'])}` };
  },
  Testimonials: r => ({ title: `“${pick(r, ['We cut our onboarding time in half.', 'Honestly the nicest tool our team uses.', 'It just feels considered, everywhere.', 'Our customers noticed the difference in a week.'])}”`, meta: `${pick(r, ['Sara K.', 'Ben O.', 'Lena M.', 'Ravi S.'])}, ${pick(r, ['COO at Hearth', 'Design Lead at Fernwood', 'CTO at Pinecone Labs', 'Founder of Kiln'])}`, body: pick(r, ['We tried four alternatives before this — nothing else came close on polish or speed.', 'Setup took ten minutes and support replied before I finished my tea.', 'The small details add up. Our team actually enjoys using it.']) }),
  'Feature lists': r => ({ title: pick(r, ['Real-time collaboration', 'Smart search', 'Offline first', 'Gentle notifications', 'One-click sharing', 'Version history', 'Bank-level security']), meta: pick(r, ['Collaboration', 'Productivity', 'Security', 'Workflow']), body: pick(r, ['Work together in the same doc without stepping on each other’s toes.', 'Find anything in milliseconds, even typos.', 'Keep working on the train — we’ll sync when you’re back.', 'Batched, quiet updates that respect your focus.', 'Encrypted at rest and in transit, always.']) }),
  'Blog headlines': r => ({ title: `${pick(r, ['How we', 'Why we', 'What we learned when we', '7 lessons from the year we'])} ${pick(r, ['rebuilt our design system', 'stopped shipping on Fridays', 'moved to a four-day week', 'killed our most popular feature', 'hired our first designer'])}`, meta: `${pick(r, ['Design', 'Engineering', 'Culture', 'Product'])} · ${Math.floor(3 + r() * 12)} min read`, body: pick(r, ['A candid look at the trade-offs, the surprises and what we’d do differently.', 'Spoiler: it was harder, slower and more worth it than we expected.', 'Notes from the messy middle of a big change.']) }),
  Notifications: r => ({ title: pick(r, ['Your export is ready', 'Maya left a comment', 'Payment received', 'Weekly summary', 'New sign-in detected']), meta: `${Math.floor(1 + r() * 59)} ${pick(r, ['min', 'hr'])} ago`, body: pick(r, ['“Love this direction — can we try a warmer palette?”', 'Invoice #' + Math.floor(1000 + r() * 9000) + ' for $' + (49 + Math.floor(r() * 400)) + ' was paid.', 'You completed 12 tasks this week, 3 more than last.', 'Chrome on macOS · Lisbon, PT']) }),
};
const CATS = Object.keys(GEN);

export default function ContextLorem() {
  const [cat, setCat] = useState('SaaS pricing');
  const [count, setCount] = useState(3);
  const [seed, setSeed] = useState(1);
  const [fmt, setFmt] = useState<'Text' | 'JSON' | 'Markdown'>('Text');
  const items = useMemo(() => { const r = mulberry(seed * 977 + cat.length); return Array.from({ length: count }, (_, i) => GEN[cat](r, i)); }, [cat, count, seed]);
  const toText = (it: Item) => fmt === 'Markdown' ? `### ${it.title}\n*${it.meta}*\n\n${it.body}${it.extra ? '\n' + it.extra.map(e => `- ${e}`).join('\n') : ''}` : `${it.title}\n${it.meta}\n${it.body}${it.extra ? '\n• ' + it.extra.join('\n• ') : ''}`;
  const all = fmt === 'JSON' ? JSON.stringify(items, null, 2) : items.map(toText).join('\n\n');

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">{CATS.map(c => <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-full text-xs border transition active:scale-95 ${cat === c ? 'bg-primary text-primary-foreground border-primary' : 'border-border hover:bg-muted'}`}>{c}</button>)}</div>
      <div className="flex flex-wrap gap-3 items-end">
        <div className="w-48"><Slider label="Items" value={count} min={1} max={9} onChange={setCount} /></div>
        <Seg options={['Text', 'JSON', 'Markdown'] as const} value={fmt} onChange={setFmt} />
        <button onClick={() => setSeed(s => s + 1)} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border text-xs hover:bg-muted active:rotate-180 transition"><RefreshCw className="w-3.5 h-3.5" />Regenerate</button>
        <CopyBtn text={all} label="Copy all" />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {items.map((it, i) => (
          <div key={`${seed}-${i}`} className="group rounded-2xl border border-border bg-card p-4 space-y-2 hover:shadow-md hover:-translate-y-0.5 transition" style={{ animation: `fadeUp .4s ${i * 0.05}s both` }}>
            <div className="flex justify-between gap-2"><div className="font-semibold leading-snug min-w-0">{it.title}</div><div className="opacity-0 group-hover:opacity-100 transition shrink-0"><CopyBtn text={fmt === 'JSON' ? JSON.stringify(it, null, 2) : toText(it)} label="" /></div></div>
            <div className="text-xs text-primary font-medium">{it.meta}</div>
            <p className="text-sm text-muted-foreground leading-relaxed">{it.body}</p>
            {it.extra && <ul className="text-xs space-y-1 pt-1">{it.extra.map(e => <li key={e}>✓ {e}</li>)}</ul>}
          </div>
        ))}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}}`}</style>
    </div>
  );
}
