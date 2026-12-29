import { useCallback, useEffect, useRef, useState } from 'react';
import { drive } from '../lib/drive';
import { merge3 } from '../lib/merge';
import { makeBlock, uid, type Block, type Page } from './blocks';

export const STORAGE_KEY = 'pmx-builder-site';
const OLD_KEY = 'pmx-builder-page';

export const BLANK: Page = {
  title: 'My website',
  theme: { bg: '#0a0b10', fg: '#f2f3f7', accent: '#5ef0ff', surface: '#14161f', font: 'Plus Jakarta Sans', heading: 'Plus Jakarta Sans', radius: 12 },
  blocks: [makeBlock('navbar'), makeBlock('hero'), makeBlock('features'), makeBlock('cta'), makeBlock('footer')],
};

export type SitePage = { id: string; name: string; blocks: Block[] };
export type Site = { title: string; theme: Page['theme']; pages: SitePage[]; active: string };

export function fromPage(p: Page): Site {
  const id = uid();
  return { title: p.title, theme: p.theme, pages: [{ id, name: 'Home', blocks: p.blocks }], active: id };
}

function load(key: string): Site {
  try {
    const raw = localStorage.getItem(key); if (raw) return JSON.parse(raw) as Site;
    const old = localStorage.getItem(OLD_KEY); if (old) return fromPage(JSON.parse(old) as Page);
  } catch { /* ignore */ }
  return fromPage(BLANK);
}

const current = (s: Site) => s.pages.find(p => p.id === s.active) ?? s.pages[0];

export function usePageStore(key = STORAGE_KEY) {
  const [site, setSiteRaw] = useState<Site>(() => load(key));
  const past = useRef<Site[]>([]);
  const future = useRef<Site[]>([]);
  const [, force] = useState(0);

  useEffect(() => { const t = setTimeout(() => { localStorage.setItem(key, JSON.stringify(site)); if (key.startsWith('pmx-proj:')) drive.touch(key.slice(9), site.title); }, 300); return () => clearTimeout(t); }, [key, site]);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ key: string; prev: Site | null; next: Site }>).detail;
      if (d.key !== key) return;
      past.current = []; future.current = [];
      setSiteRaw(s => merge3(d.prev ?? s, s, d.next) as Site);
    };
    addEventListener('pmx-remote', on); return () => removeEventListener('pmx-remote', on);
  }, [key]);

  const setSite = useCallback((fn: (s: Site) => Site) => {
    setSiteRaw(prev => {
      const next = fn(prev);
      if (next === prev) return prev;
      past.current = [...past.current.slice(-80), prev];
      future.current = [];
      return next;
    });
    force(n => n + 1);
  }, []);

  const setPage = useCallback((fn: (p: Page) => Page) => setSite(s => {
    const cur = current(s);
    const before: Page = { title: s.title, theme: s.theme, blocks: cur.blocks };
    const after = fn(before);
    if (after === before) return s;
    return { ...s, title: after.title, theme: after.theme, pages: s.pages.map(p => (p.id === cur.id ? { ...p, blocks: after.blocks } : p)) };
  }), [setSite]);

  const undo = useCallback(() => {
    setSiteRaw(cur => { const prev = past.current.pop(); if (!prev) return cur; future.current.push(cur); return prev; });
    force(n => n + 1);
  }, []);
  const redo = useCallback(() => {
    setSiteRaw(cur => { const nx = future.current.pop(); if (!nx) return cur; past.current.push(cur); return nx; });
    force(n => n + 1);
  }, []);

  const updateBlock = useCallback((id: string, fn: (b: Block) => Block) => setPage(p => ({ ...p, blocks: p.blocks.map(b => (b.id === id ? fn(b) : b)) })), [setPage]);

  // Page management (switching pages isn't recorded in undo history)
  const switchPage = useCallback((id: string) => { setSiteRaw(s => ({ ...s, active: id })); }, []);
  const addPage = useCallback((name: string) => { const id = uid(); setSite(s => ({ ...s, pages: [...s.pages, { id, name, blocks: [] }], active: id })); return id; }, [setSite]);
  const renamePage = useCallback((id: string, name: string) => setSite(s => ({ ...s, pages: s.pages.map(p => (p.id === id ? { ...p, name } : p)) })), [setSite]);
  const duplicatePage = useCallback((id: string) => setSite(s => {
    const src = s.pages.find(p => p.id === id); if (!src) return s;
    const copy: SitePage = { id: uid(), name: `${src.name} copy`, blocks: structuredClone(src.blocks).map(b => ({ ...b, id: uid() })) };
    const i = s.pages.indexOf(src); const pages = [...s.pages]; pages.splice(i + 1, 0, copy);
    return { ...s, pages, active: copy.id };
  }), [setSite]);
  const deletePage = useCallback((id: string) => setSite(s => {
    if (s.pages.length <= 1) return s;
    const pages = s.pages.filter(p => p.id !== id);
    return { ...s, pages, active: s.active === id ? pages[0].id : s.active };
  }), [setSite]);

  const cur = current(site);
  const page: Page = { title: site.title, theme: site.theme, blocks: cur.blocks };

  return {
    page, setPage, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0, updateBlock,
    pages: site.pages, activePage: cur, switchPage, addPage, renamePage, duplicatePage, deletePage,
  };
}

/** Write a value into props at a dotted path like "items.2.title". */
export function setPath(props: Block['props'], path: string, value: string): Block['props'] {
  const [k, idx, sub] = path.split('.');
  if (idx === undefined) return { ...props, [k]: value };
  const arr = Array.isArray(props[k]) ? [...(props[k] as Record<string, string>[])] : [];
  arr[+idx] = { ...arr[+idx], [sub]: value };
  return { ...props, [k]: arr };
}
