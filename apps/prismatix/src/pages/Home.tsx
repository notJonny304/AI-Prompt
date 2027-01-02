import { useState } from 'react';
import { useNavigate, useRouteContext } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Search, Globe, Presentation, Image as ImageIcon, Clapperboard, PenTool, Film, Sparkles, LayoutTemplate, ArrowUpRight, Wand2, Shapes, Palette, Plus, Users } from 'lucide-react';
import { drive, KINDS, useDrive, type Kind } from '../lib/drive';
import Drive from '../components/Drive';

const CREATE: { kind: Kind; icon: typeof Presentation; title: string; color: string }[] = [
  { kind: 'website', icon: Globe, title: 'Website', color: 'text-cyan-400' },
  { kind: 'slides', icon: Presentation, title: 'Presentation', color: 'text-amber-400' },
  { kind: 'poster', icon: ImageIcon, title: 'Poster', color: 'text-fuchsia-400' },
  { kind: 'video', icon: Clapperboard, title: 'Video', color: 'text-emerald-400' },
  { kind: 'whiteboard', icon: PenTool, title: 'Whiteboard', color: 'text-sky-400' },
  { kind: 'animation', icon: Film, title: 'Animator', color: 'text-violet-400' },
  { kind: 'frame-animation', icon: Film, title: 'Frame animator', color: 'text-rose-400' },
];

const FEATURES = [
  { to: '/templates', icon: LayoutTemplate, title: 'Explore templates', body: 'Find a head start for your next idea.' },
  { to: '/ai', icon: Sparkles, title: 'AI website designer', body: 'Turn a description into a website concept.' },
  { to: '/studio', icon: Wand2, title: 'Creative Studio', body: 'Explore the full creative workspace.' },
  { to: '/tools', icon: Shapes, title: 'Design toolkit', body: 'Discover focused tools for making.' },
];

export default function Home() {
  const nav = useNavigate();
  const { user } = useRouteContext({ from: '__root__' });
  const projects = useDrive();
  const [query, setQuery] = useState('');
  const firstTime = projects.length === 0;
  const displayName = user?.name?.trim().split(/\\s+/)[0];
  const create = (kind: Kind) => {
    const p = drive.create(kind);
    const path = kind === 'animation' ? '/tools/animator' : kind === 'frame-animation' ? '/tools/frame-animator' : KINDS[kind].path;
    void nav({ href: `${path}?p=${p.id}` });
  };

  if (firstTime) return (
    <div className="relative mx-auto flex min-h-[calc(100svh-9rem)] max-w-7xl flex-col items-center justify-center px-4 pb-20 pt-12 text-center sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[560px] w-[min(100%,1000px)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(94,240,255,.13),rgba(167,139,250,.10),rgba(255,110,199,.10),transparent)] blur-3xl" />
      <section className="relative flex w-full flex-col items-center">
        <p className="text-xs font-semibold uppercase tracking-[.28em] text-primary">Prismatix Creative Suite</p>
        <h1 className="font-display relative mt-7 max-w-5xl text-5xl leading-[1.02] tracking-[-.045em] sm:text-7xl lg:text-8xl">
          <span className="block overflow-visible pb-[.12em] leading-[1.12] bg-gradient-to-r from-foreground via-cyan-100 to-foreground bg-clip-text text-transparent drop-shadow-[0_0_24px_rgba(94,240,255,.16)]">Design the web</span>
          <span className="prism-text mt-2 block drop-shadow-[0_0_28px_rgba(167,139,250,.22)]">in full spectrum</span>
          <span aria-hidden="true" className="mx-auto mt-5 block h-[2px] w-28 rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-pink-400 opacity-80" />
        </h1>
        <p className="mt-7 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">A world of creative tools to bring your ideas to life.</p>
        <div className="mt-10 flex w-full max-w-4xl flex-wrap items-center justify-center gap-3">
          <button onClick={() => void nav({ to: '/studio' })} className="pmx-btn inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-lg shadow-primary/20">Studio <ArrowUpRight size={16} /></button>
          <button onClick={() => void nav({ to: '/templates' })} className="pmx-btn inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-primary/50 hover:bg-accent">Templates <LayoutTemplate size={15}/></button>
          <button onClick={() => void nav({ to: '/builder' })} className="pmx-btn inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-primary/50 hover:bg-accent">Website Builder <Globe size={15}/></button>
          <button onClick={() => void nav({ to: '/ai' })} className="pmx-btn inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-primary/50 hover:bg-accent">AI Designer <Sparkles size={15}/></button>
          <button onClick={() => void nav({ to: '/tools' })} className="pmx-btn inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-primary/50 hover:bg-accent">Design Tools <Shapes size={15}/></button>
          <button onClick={() => void nav({ to: '/showcase' })} className="pmx-btn inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-primary/50 hover:bg-accent">Showcase <Palette size={15}/></button>
          <button onClick={() => void nav({ to: '/community' })} className="pmx-btn inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-5 py-3 text-sm font-medium backdrop-blur transition hover:border-primary/50 hover:bg-accent">Community <Users size={15}/></button>
        </div>
      </section>
    </div>
  );

  return (
    <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -top-32 left-1/2 h-96 w-[850px] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(94,240,255,.13),rgba(255,110,199,.07),transparent)] blur-2xl" />
      <section className="relative mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[.22em] text-primary">Your creative space</p>
        <h1 className="font-display mt-3 text-4xl font-medium italic tracking-[-.035em] sm:text-5xl">Welcome{displayName ? `, ${displayName}` : ''}.</h1>
        <p className="mt-3 text-sm text-muted-foreground">What would you like to create today?</p>
        <label className="mx-auto mt-7 flex h-14 max-w-2xl items-center gap-3 rounded-2xl border border-border/80 bg-card/70 px-5 text-left shadow-lg shadow-black/5 backdrop-blur-xl transition focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/10">
          <Search size={19} className="shrink-0 text-muted-foreground" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search your projects..." className="h-full min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground" />
          {query && <button onClick={() => setQuery('')} className="text-xs text-muted-foreground hover:text-foreground">Clear</button>}
        </label>
      </section>

      <section className="relative mx-auto mt-9 max-w-3xl">
        <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-5">
          {CREATE.map((c, i) => <motion.button key={c.kind} title={`Create ${c.title}`} aria-label={`Create ${c.title}`} onClick={() => create(c.kind)} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .035 }} className="group flex w-[76px] flex-col items-center gap-2">
            <span className={`grid h-14 w-14 place-items-center rounded-full border border-border/80 bg-card/75 shadow-sm backdrop-blur transition duration-200 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:bg-primary/10 group-hover:shadow-lg group-hover:shadow-primary/10 ${c.color}`}><c.icon size={23} strokeWidth={1.8}/></span>
            <span className="text-[11px] font-medium text-muted-foreground transition group-hover:text-foreground">{c.title}</span>
          </motion.button>)}
        </div>
      </section>

      <section className="relative mt-14">
        <div className="mb-2 flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-display text-2xl font-medium italic tracking-tight">Your projects</h2><p className="mt-1 text-sm text-muted-foreground">{projects.length} saved project{projects.length === 1 ? '' : 's'} in your Prismatix Drive</p></div><button onClick={() => void nav({ to: '/studio' })} className="text-sm font-medium text-primary transition hover:underline">Explore Studio <ArrowUpRight className="ml-1 inline" size={14}/></button></div>
        {query && <p className="mb-2 text-xs text-muted-foreground">Showing projects matching “{query}”</p>}
        <Drive query={query} showSearch={false} />
      </section>
    </div>
  );
}
