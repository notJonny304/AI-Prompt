import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { z } from 'zod';
import { markRemoved } from './cloud';

/** The ?p= project and ?new= flag the editors read, kept as text. */
export const projectSearch = z.object({ p: z.coerce.string().optional(), new: z.coerce.string().optional() });

export type Kind = 'whiteboard' | 'slides' | 'poster' | 'video' | 'website' | 'site' | 'animation' | 'frame-animation';
export type Project = { id: string; kind: Kind; name: string; created: number; updated: number };

export const KINDS: Record<Kind, { label: string; path: '/studio/slides' | '/studio/poster' | '/studio/video' | '/studio/whiteboard' | '/builder' | '/site' | '/tools'; legacy: string; fallback: string }> = {
  slides: { label: 'Slides', path: '/studio/slides', legacy: 'pmx-slides', fallback: 'My presentation' },
  poster: { label: 'Poster', path: '/studio/poster', legacy: 'pmx-poster', fallback: 'My poster' },
  video: { label: 'Video', path: '/studio/video', legacy: 'pmx-video', fallback: 'My video' },
  whiteboard: { label: 'Whiteboard', path: '/studio/whiteboard', legacy: 'pmx-whiteboard', fallback: 'Untitled board' },
  website: { label: 'Website', path: '/builder', legacy: 'pmx-builder-site', fallback: 'My website' },
  site: { label: 'Template site', path: '/site', legacy: 'pmx-none-site', fallback: 'My site' },
  animation: { label: 'Motion animation', path: '/tools', legacy: 'pmx-animation', fallback: 'Untitled animation' },
  'frame-animation': { label: 'Frame animation', path: '/tools', legacy: 'pmx-frame-animation', fallback: 'Untitled frame animation' },
};

const INDEX = 'pmx-drive';
export const dataKey = (id: string) => `pmx-proj:${id}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const EVT = 'pmx-drive-change';

function read(): Project[] {
  let list: Project[] = [];
  try { list = JSON.parse(localStorage.getItem(INDEX) || '[]') as Project[]; } catch { /* fresh */ }
  if (!localStorage.getItem(`${INDEX}:migrated`)) {
    // Bring each studio's single saved project into the drive once.
    for (const [kind, k] of Object.entries(KINDS) as [Kind, (typeof KINDS)[Kind]][]) {
      const raw = localStorage.getItem(k.legacy); if (!raw) continue;
      const id = uid(); localStorage.setItem(dataKey(id), raw);
      let name = k.fallback; try { name = (JSON.parse(raw) as { title?: string }).title || name; } catch { /* keep */ }
      list.push({ id, kind, name, created: Date.now(), updated: Date.now() });
    }
    localStorage.setItem(`${INDEX}:migrated`, '1'); write(list);
  }
  return list;
}
function write(list: Project[]) { localStorage.setItem(INDEX, JSON.stringify(list)); dispatchEvent(new Event(EVT)); }

export const loadData = <T,>(id: string): T | null => { try { const r = localStorage.getItem(dataKey(id)); return r ? (JSON.parse(r) as T) : null; } catch { return null; } };

export const drive = {
  list: read,
  create(kind: Kind, data?: unknown, name?: string): Project {
    const p: Project = { id: uid(), kind, name: name ?? KINDS[kind].fallback, created: Date.now(), updated: Date.now() };
    if (data !== undefined) localStorage.setItem(dataKey(p.id), JSON.stringify(data));
    write([p, ...read()]); return p;
  },
  rename(id: string, name: string) {
    write(read().map(p => (p.id === id ? { ...p, name, updated: Date.now() } : p)));
    const d = loadData<Record<string, unknown>>(id);
    if (d) localStorage.setItem(dataKey(id), JSON.stringify({ ...d, title: name }));
  },
  duplicate(id: string) {
    const src = read().find(p => p.id === id); if (!src) return;
    const d = loadData<Record<string, unknown>>(id);
    return drive.create(src.kind, d ? { ...d, title: `${src.name} (copy)` } : undefined, `${src.name} (copy)`);
  },
  remove(id: string, fromCloud?: boolean) {
    if (!fromCloud) markRemoved(id);
    localStorage.removeItem(dataKey(id)); write(read().filter(p => p.id !== id));
  },
  /** Adds or renames a project that arrived from the cloud. */
  adopt(id: string, kind: Kind, name: string) {
    const list = read(); const p = list.find(x => x.id === id);
    if (p && p.name === name) return;
    write(p ? list.map(x => (x.id === id ? { ...x, name, updated: Date.now() } : x)) : [{ id, kind, name, created: Date.now(), updated: Date.now() }, ...list]);
  },
  /** Called by editors as they autosave, to keep the name and "last edited" in step. */
  touch(id: string, title?: string) {
    const list = read(); const p = list.find(x => x.id === id); if (!p) return;
    p.updated = Date.now(); if (title && title !== p.name) p.name = title; write(list);
  },
};

export function useDrive() {
  const [list, setList] = useState<Project[]>(read);
  useEffect(() => { const f = () => setList(read()); addEventListener(EVT, f); addEventListener('storage', f); return () => { removeEventListener(EVT, f); removeEventListener('storage', f); }; }, []);
  return list;
}

/** The project an editor should open: ?p=id, else the most recent of this kind, else a new one. */
export function useProjectId(kind: Kind) {
  const search = useSearch({ strict: false }) as { p?: string; new?: string }; const nav = useNavigate();
  const p = search.p;
  const valid = p && read().some(x => x.id === p);
  const fresh = search.new;
  const made = useRef<string | null>(null);
  useEffect(() => {
    if (valid) return;
    const recent = read().filter(x => x.kind === kind).sort((a, b) => b.updated - a.updated)[0];
    const target = fresh || !recent ? (made.current ??= drive.create(kind).id) : recent.id;
    const targetPath = kind === 'animation' ? '/tools/animator' : kind === 'frame-animation' ? '/tools/frame-animator' : KINDS[kind].path;
    nav({ href: `${targetPath}?p=${target}`, replace: true });
  }, [valid, kind, nav, fresh]);
  return valid ? p : null;
}

/** Saves an edited template website into the drive, reusing one project per template. */
export function saveSiteToDrive(origin: string, name: string, html: string) {
  const map = JSON.parse(localStorage.getItem('pmx-site-map') || '{}') as Record<string, string>;
  let id = map[origin];
  if (!id || !read().some(p => p.id === id)) { id = drive.create('site', { title: name, html, origin }, name).id; map[origin] = id; localStorage.setItem('pmx-site-map', JSON.stringify(map)); }
  else { const d = loadData<{ title: string }>(id); localStorage.setItem(dataKey(id), JSON.stringify({ title: d?.title ?? name, html, origin })); drive.touch(id); }
  return id;
}
