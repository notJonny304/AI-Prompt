import { useMemo, useState } from 'react';
import { Search, Maximize2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '@project/components/lib/utils';
import { SHOWCASE } from '../lib/showcase';
import { DESIGN_TEMPLATES, DESIGN_CATEGORIES, buildDoc } from '../lib/designTemplates';
import LivePreview from '../components/LivePreview';
import Viewer from '../components/Viewer';

type Open = { name: string; html: string; key: string } | null;

export default function Templates() {
  const [tab, setTab] = useState<'sites' | 'components'>('sites');
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('All');
  const [open, setOpen] = useState<Open>(null);
  const comps = useMemo(() => DESIGN_TEMPLATES.filter(t => (cat === 'All' || t.category === cat) && (t.name + t.description).toLowerCase().includes(q.toLowerCase())), [cat, q]);
  const sites = SHOWCASE.filter(s => (s.name + s.kind + s.description + s.effects.join(' ')).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Template <span className="prism-text">gallery</span></h1>
      <p className="mt-2 max-w-xl text-muted-foreground">Every preview is live. Open one, then hit “Edit visually” to change text, colors and images, drag in new elements, and download your version.</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <div className="flex rounded-xl border border-border bg-card p-1">
          {(['sites', 'components'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} className={cn('rounded-lg px-4 py-2 text-sm font-medium', tab === t ? 'bg-primary text-primary-foreground' : 'text-muted-foreground')}>
              {t === 'sites' ? `Full websites (${SHOWCASE.length})` : `Components & effects (${DESIGN_TEMPLATES.length})`}
            </button>
          ))}
        </div>
        <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3 sm:max-w-xs">
          <Search size={16} className="text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search templates" className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" />
        </label>
      </div>

      {tab === 'sites' ? (
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {sites.map((s, i) => (
            <motion.button key={s.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }}
              onClick={() => setOpen({ name: s.name, html: s.html, key: `pmx-edit-${s.id}` })} className="pmx-card prism-border group overflow-hidden rounded-2xl bg-card text-left">
              <div className="relative">
                <LivePreview html={s.html} />
                <div className="absolute inset-0 grid place-items-center bg-background/0 opacity-0 transition group-hover:bg-background/40 group-hover:opacity-100">
                  <span className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"><Maximize2 size={14} /> Open live site</span>
                </div>
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-semibold">{s.name}</h3>
                  <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{s.kind}</span>
                  <span className="ml-auto flex -space-x-1">{s.colors.map(c => <i key={c} className="h-4 w-4 rounded-full border border-background" style={{ background: c }} />)}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{s.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{s.effects.map(e => <span key={e} className="rounded-md bg-accent px-2 py-0.5 text-xs">{e}</span>)}</div>
              </div>
            </motion.button>
          ))}
        </div>
      ) : (
        <>
          <div className="mt-6 flex flex-wrap gap-2">
            {['All', ...DESIGN_CATEGORIES].map(c => <button key={c} onClick={() => setCat(c)} className={cn('rounded-full border px-3 py-1 text-sm', cat === c ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground')}>{c}</button>)}
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {comps.map(t => (
              <button key={t.id} onClick={() => setOpen({ name: t.name, html: buildDoc(t), key: `pmx-edit-c-${t.id}` })} className="pmx-card overflow-hidden rounded-xl border border-border bg-card text-left hover:border-primary/50">
                <LivePreview html={buildDoc(t)} width={800} height={500} />
                <div className="p-4"><div className="font-medium">{t.name}</div><div className="mt-1 text-xs text-muted-foreground">{t.category} · {t.description}</div></div>
              </button>
            ))}
          </div>
        </>
      )}
      {open && <Viewer name={open.name} html={open.html} storageKey={open.key} onClose={() => setOpen(null)} />}
    </div>
  );
}
