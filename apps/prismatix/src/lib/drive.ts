import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearch } from '@tanstack/react-router';
import { z } from 'zod';
import { markRemoved } from './cloud';

/** The ?p= project and ?new= flag the editors read, kept as text. */
export const projectSearch = z.object({ p: z.coerce.string().optional(), new: z.coerce.string().optional() });

export type Kind = 'whiteboard' | 'slides' | 'poster' | 'video' | 'website' | 'site' | 'animation' | 'frame-animation' | 'tool' | 'canvas' | 'doc';
export type Project = { id: string; kind: Kind; name: string; created: number; updated: number };

export const KINDS: Record<Kind, { label: string; path: '/studio/slides' | '/studio/poster' | '/studio/video' | '/studio/whiteboard' | '/studio/docs' | '/builder' | '/site' | '/tools' | '/canvas'; legacy: string; fallback: string }> = {
  slides: { label: 'Slides', path: '/studio/slides', legacy: 'pmx-slides', fallback: 'My presentation' },
  poster: { label: 'Poster', path: '/studio/poster', legacy: 'pmx-poster', fallback: 'My poster' },
  video: { label: 'Video', path: '/studio/video', legacy: 'pmx-video', fallback: 'My video' },
  whiteboard: { label: 'Whiteboard', path: '/studio/whiteboard', legacy: 'pmx-whiteboard', fallback: 'Untitled board' },
  website: { label: 'Website', path: '/builder', legacy: 'pmx-builder-site', fallback: 'My website' },
  site: { label: 'Template site', path: '/site', legacy: 'pmx-none-site', fallback: 'My site' },
  animation: { label: 'Motion animation', path: '/tools', legacy: 'pmx-animation', fallback: 'Untitled animation' },
  'frame-animation': { label: 'Frame animation', path: '/tools', legacy: 'pmx-frame-animation', fallback: 'Untitled frame animation' },
  tool: { label: 'Design tool', path: '/tools', legacy: 'pmx-tool', fallback: 'Untitled design' },
  canvas: { label: 'Universal canvas', path: '/canvas', legacy: 'pmx-canvas', fallback: 'Untitled canvas' },
  doc: { label: 'Document', path: '/studio/docs', legacy: 'pmx-none-doc', fallback: 'Untitled document' },
};

const INDEX = 'pmx-drive';
export const dataKey = (id: string) => `pmx-proj:${id}`;
const uid = () => Math.random().toString(36).slice(2, 10);
const EVT = 'pmx-drive-change';
const VERSION_PREFIX = 'pmx-versions:';
const MAX_VERSIONS_PER_PROJECT = 12;
const MAX_VERSION_BYTES = 420_000;
const MAX_HISTORY_BYTES = 2_000_000;

export type ProjectVersion = { id: string; created: number; label: string; data: string; size: number };
const versionKey = (id: string) => VERSION_PREFIX + id;
function readVersions(id: string): ProjectVersion[] {
  try { return JSON.parse(localStorage.getItem(versionKey(id)) || '[]') as ProjectVersion[]; } catch { return []; }
}
function writeVersions(id: string, versions: ProjectVersion[]) {
  localStorage.setItem(versionKey(id), JSON.stringify(versions));
}
function captureVersion(id: string, label: string, force = false): boolean {
  const data = localStorage.getItem(dataKey(id));
  if (!data || data.length > MAX_VERSION_BYTES) return false;
  const versions = readVersions(id);
  const latest = versions[versions.length - 1];
  if (latest?.data === data) return true;
  if (!force && latest && Date.now() - latest.created < 60_000) return true;
  const next: ProjectVersion = { id: uid(), created: Date.now(), label: label.slice(0, 100), data, size: data.length };
  let kept = [...versions, next].slice(-MAX_VERSIONS_PER_PROJECT);
  try {
    writeVersions(id, kept);
    const keys: string[] = [];
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith(VERSION_PREFIX)) { const value = localStorage.getItem(key) || ''; keys.push(key); total += value.length; }
    }
    if (total > MAX_HISTORY_BYTES) {
      const entries = keys.map(key => { let list: ProjectVersion[] = []; try { list = JSON.parse(localStorage.getItem(key) || '[]') as ProjectVersion[]; } catch {} return { key, list, first: list[0]?.created ?? Date.now() }; }).sort((a,b)=>a.first-b.first);
      for (const entry of entries) {
        while (entry.list.length > 1 && total > MAX_HISTORY_BYTES) { const removed = entry.list.shift()!; total -= removed.size + 180; }
        localStorage.setItem(entry.key, JSON.stringify(entry.list));
        if (total <= MAX_HISTORY_BYTES) break;
      }
    }
    return true;
  } catch { return false; }
}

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
  /** Called by editors as they autosave; also creates a lightweight periodic recovery point. */
  touch(id: string, title?: string) {
    const list = read(); const p = list.find(x => x.id === id); if (!p) return;
    captureVersion(id, title || p.name);
    p.updated = Date.now(); if (title && title !== p.name) p.name = title; write(list);
  },
  versions(id: string) { return readVersions(id).map(({ data, ...meta }) => meta).reverse(); },
  versionData(id: string, versionId: string) { return readVersions(id).find(v => v.id === versionId)?.data ?? null; },
  saveVersion(id: string, label?: string) {
    const p = read().find(x => x.id === id);
    if (!p) return false;
    return captureVersion(id, label?.trim() || p.name + ' · saved version', true);
  },
  restoreVersion(id: string, versionId: string) {
    const versions = readVersions(id);
    const target = versions.find(v => v.id === versionId);
    if (!target) return false;
    captureVersion(id, 'Before restore', true);
    try { localStorage.setItem(dataKey(id), target.data); }
    catch { return false; }
    const list = read(); const p = list.find(x => x.id === id);
    if (p) { p.updated = Date.now(); write(list); }
    return true;
  },
  deleteVersion(id: string, versionId: string) {
    writeVersions(id, readVersions(id).filter(v => v.id !== versionId));
  },
};

/** Finds or creates a Drive project for a standalone design tool. */
export function openToolProject(toolId: string, name: string, initial: unknown) {
  const requested = new URLSearchParams(window.location.search).get('p');
  const existing = requested ? read().find(p => p.id === requested && p.kind === 'tool') : undefined;
  if (existing) return existing;
  const created = drive.create('tool', { toolId, title: name, state: initial }, name);
  const url = new URL(window.location.href); url.searchParams.set('p', created.id); window.history.replaceState(window.history.state, '', url.toString());
  return created;
}

/** Autosaves standalone tool state into Drive; signed-in users are synced by CloudBar. */
export function useToolProject(toolId: string, name: string, data: unknown) {
  const [projectId] = useState(() => openToolProject(toolId, name, data).id);
  const currentName = read().find(p => p.id === projectId)?.name ?? name;
  const serialized = JSON.stringify({ toolId, title: currentName, state: data });
  useEffect(() => {
    try {
      if (localStorage.getItem(dataKey(projectId)) !== serialized) {
        localStorage.setItem(dataKey(projectId), serialized);
        drive.touch(projectId, currentName);
      }
    } catch { /* keep the current editor usable if browser storage is full */ }
  }, [projectId, toolId, currentName, serialized]);
  return projectId;
}

export function loadToolProject<T>(toolId: string, fallback: T): T {
  try {
    const requested = new URLSearchParams(window.location.search).get('p');
    const project = requested ? read().find(p => p.id === requested && p.kind === 'tool') : undefined;
    const saved = project ? loadData<{ toolId?: string; state?: T }>(project.id) : null;
    return saved?.toolId === toolId && saved.state !== undefined ? saved.state : fallback;
  } catch { return fallback; }
}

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
