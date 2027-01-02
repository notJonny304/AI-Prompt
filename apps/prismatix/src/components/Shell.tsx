import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation } from '@tanstack/react-router';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Sun, Moon, Maximize2, Minimize2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import Logo from './Logo';
import CloudBar from './CloudBar';
import Crosshair from './Crosshair';
import PrismatixAssistant from './PrismatixAssistant';

export const LIFEPATCH_URL = 'https://lifepatch.zite.so';

const NAV = [
  { to: '/templates', label: 'Templates' },
  { to: '/ai', label: 'AI Designer' },
  { to: '/builder', label: 'Builder' },
  { to: '/studio', label: 'Studio' },
  { to: '/projects', label: 'Projects' },
  { to: '/canvas', label: 'Canvas' },
  { to: '/showcase', label: 'Showcase' },
  { to: '/community', label: 'Community' },
  { to: '/tools', label: 'Tools' },
] as const;

function Background() {
  useEffect(() => {
    const on = (e: PointerEvent) => {
      document.documentElement.style.setProperty('--mx', `${e.clientX}px`);
      document.documentElement.style.setProperty('--my', `${e.clientY}px`);
    };
    addEventListener('pointermove', on, { passive: true });
    return () => removeEventListener('pointermove', on);
  }, []);
  return (
    <div className="pmx-bg" aria-hidden>
      <div className="grid" /><div className="orb o1" /><div className="orb o2" /><div className="orb o3" /><div className="spot" /><div className="noise" />
    </div>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const flip = () => { const d = !dark; setDark(d); document.documentElement.classList.toggle('dark', d); localStorage.setItem('pmx-theme', d ? 'dark' : 'light'); };
  return (
    <button onClick={flip} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'} title={dark ? 'Light mode' : 'Dark mode'}
      className="relative grid h-9 w-9 place-items-center overflow-hidden rounded-full border border-border/60 bg-card/50 backdrop-blur transition hover:border-primary/50">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={dark ? 'm' : 's'} initial={{ y: 14, rotate: -90, opacity: 0 }} animate={{ y: 0, rotate: 0, opacity: 1 }} exit={{ y: -14, rotate: 90, opacity: 0 }} transition={{ duration: .25 }}>
          {dark ? <Moon size={16} /> : <Sun size={16} className="text-amber-500" />}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

function useFocusMode() {
  const [on, setOn] = useState(false);
  useEffect(() => { document.documentElement.classList.toggle('pmx-focus', on); }, [on]);
  useEffect(() => {
    const fs = () => { if (!document.fullscreenElement) setOn(false); };
    const key = (e: KeyboardEvent) => { if (e.key.toLowerCase() === 'f' && e.shiftKey && (e.ctrlKey || e.metaKey)) { e.preventDefault(); toggle(); } };
    document.addEventListener('fullscreenchange', fs); addEventListener('keydown', key);
    return () => { document.removeEventListener('fullscreenchange', fs); removeEventListener('keydown', key); };
  });
  const toggle = () => {
    const next = !on; setOn(next);
    if (next) document.documentElement.requestFullscreen?.().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  };
  return [on, toggle] as const;
}

export default function Shell() {
  const [focus, toggleFocus] = useFocusMode();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  useEffect(() => { const f = () => setScrolled(scrollY > 8); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  useEffect(() => { setOpen(false); }, [loc.pathname]);

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <Background />
      <Crosshair />
      <PrismatixAssistant />
      {!focus && <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .6, ease: [.2, .8, .2, 1] }}
        className={cn('sticky top-0 z-40 transition-all duration-500', scrolled ? 'border-b border-border/60 bg-background/70 backdrop-blur-xl' : 'border-b border-transparent')}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6 lg:gap-4">
          <Link to="/" className="shrink-0 transition-transform hover:scale-[1.03]"><Logo /></Link>
          <nav className="flex min-w-0 shrink items-center gap-0.5 overflow-x-auto whitespace-nowrap rounded-full border border-border/60 bg-card/40 p-1 backdrop-blur [scrollbar-width:none] md:flex lg:gap-1">
            {NAV.map(n => (
              <Link key={n.to} to={n.to} className="pmx-link relative shrink-0 rounded-full px-2.5 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm lg:px-4 transition-colors" activeProps={{ className: 'text-foreground' }} inactiveProps={{ className: 'text-muted-foreground hover:text-foreground' }}>
                {({ isActive }) => (<>
                  {isActive && <motion.span layoutId="nav-pill" className="absolute inset-0 -z-0 rounded-full bg-accent ring-1 ring-primary/30" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  <span className="relative">{n.label}</span>
                </>)}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden whitespace-nowrap rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary sm:inline md:hidden xl:inline">100% free</span>
            <CloudBar />
            <ThemeToggle />
            <button className="hidden" onClick={() => setOpen(o => !o)} aria-label="Menu">{open ? <X size={20} /> : <Menu size={20} />}</button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col overflow-hidden border-t border-border bg-background/95 px-4 md:hidden">
              {NAV.map((n, i) => (
                <motion.div key={n.to} initial={{ x: -12, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: i * .05 }}>
                  <Link to={n.to} className="block py-2.5 text-sm" activeProps={{ className: 'text-primary' }} inactiveProps={{ className: 'text-muted-foreground' }}>{n.label}</Link>
                </motion.div>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>}
      <main className={cn('relative z-10', focus && 'p-2')}>
        <AnimatePresence mode="wait">
          <motion.div key={loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .35, ease: [.2, .8, .2, 1] }}>
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
      {!focus && <footer className="relative z-10 border-t border-border/60 py-10 text-center text-sm text-muted-foreground">
        <Logo small />
        <p className="mt-3">A free design studio from <a href={LIFEPATCH_URL} className="text-foreground underline-offset-4 hover:underline">LifePatch</a>.</p>
      </footer>}
      <button onClick={toggleFocus} title={focus ? 'Exit fullscreen (Ctrl+Shift+F)' : 'Fullscreen: hide the menu (Ctrl+Shift+F)'} aria-label={focus ? 'Exit fullscreen' : 'Fullscreen'}
        className="fixed bottom-4 left-4 z-50 grid h-10 w-10 place-items-center rounded-full border border-border bg-card/90 text-muted-foreground shadow-xl backdrop-blur transition hover:border-primary/60 hover:text-primary">
        {focus ? <Minimize2 size={16} /> : <Maximize2 size={16} />}</button>
    </div>
  );
}
