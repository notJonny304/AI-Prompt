import { Link } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { ArrowRight, LayoutTemplate, Sparkles, MousePointer2, Wrench } from 'lucide-react';
import { SHOWCASE } from '../lib/showcase';
import { DESIGN_TEMPLATES } from '../lib/designTemplates';
import { TOOLS } from '../lib/toolsList';

const FEATURES = [
  { to: '/templates', icon: LayoutTemplate, title: 'Template Gallery', body: 'Full websites with real effects and cursor magic. Edit any of them visually: drag in elements, change text and colors, add your own images.' },
  { to: '/ai', icon: Sparkles, title: 'AI Designer', body: 'Real AI: describe a site in plain words, watch it write the code live, then ask for changes or edit it visually.' },
  { to: '/builder', icon: MousePointer2, title: 'Website Builder', body: 'Drag in sections, edit text right on the page, change colors, upload images and export clean HTML.' },
  { to: '/tools', icon: Wrench, title: 'Designer Tools', body: 'Contrast, gradients, type scales, glass, bezier curves, blobs and more, all with copyable code.' },
];

export default function Home() {
  const n = SHOWCASE.length + DESIGN_TEMPLATES.length;
  return (
    <div className="relative overflow-hidden">
            <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(94,240,255,.18),rgba(255,110,199,.10),transparent)] blur-2xl" />
      <section className="relative mx-auto max-w-5xl px-4 pb-16 pt-24 text-center sm:px-6 sm:pt-32">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-4 py-1.5 text-xs text-muted-foreground">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" /> Free forever · No account needed
        </motion.div>
        <h1 className="text-5xl font-semibold leading-[0.98] tracking-[-0.055em] sm:text-7xl lg:text-8xl">
          {['Design', 'the', 'web'].map((w, i) => (
            <motion.span key={w} initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: .08 + i * .08, duration: .7, ease: [.2, .8, .2, 1] }} className="mr-[0.22em] inline-block">{w}</motion.span>
          ))}<br />
          <motion.span initial={{ opacity: 0, y: 40, filter: 'blur(10px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} transition={{ delay: .35, duration: .8, ease: [.2, .8, .2, 1] }} className="font-display prism-text inline-block pr-2">in full spectrum.</motion.span>
        </h1>
        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }} className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
          Prismatix is a free design studio by LifePatch: {n}+ templates, an AI site designer, a drag-and-drop builder and a full kit of designer tools.
        </motion.p>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .3 }} className="mt-10 flex flex-wrap justify-center gap-3">
          <Link to="/builder" className="pmx-btn group inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-[0_0_40px_-8px_hsl(var(--primary))]">Open the builder <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link>
          <Link to="/templates" className="pmx-btn rounded-full border border-border bg-card/60 px-7 py-3.5 font-medium backdrop-blur hover:bg-accent">Browse templates</Link>
          <Link to="/ai" className="pmx-btn prism-border rounded-full bg-card/60 px-7 py-3.5 font-medium backdrop-blur">✦ Try the AI Designer</Link>
        </motion.div>
      </section>
      <section className="relative mx-auto grid max-w-6xl gap-4 px-4 pb-24 sm:grid-cols-2 sm:px-6">
        {FEATURES.map((f, i) => (
          <motion.div key={f.to} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06 }}>
            <Link to={f.to} className="pmx-card prism-border group block h-full rounded-2xl bg-card/70 p-7 backdrop-blur hover:bg-card">
              <span className="mb-5 grid h-12 w-12 place-items-center rounded-xl bg-primary/10 ring-1 ring-primary/20 transition-transform duration-500 group-hover:rotate-[-8deg] group-hover:scale-110"><f.icon className="text-primary" size={22} /></span>
              <h3 className="text-xl font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.body}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm text-primary">Open <ArrowRight size={14} className="transition group-hover:translate-x-1" /></span>
            </Link>
          </motion.div>
        ))}
      </section>
      <p className="pb-16 text-center text-sm text-muted-foreground">{TOOLS.length} designer tools · {SHOWCASE.length} full showcase websites · {DESIGN_TEMPLATES.length} components & effects</p>
    </div>
  );
}
