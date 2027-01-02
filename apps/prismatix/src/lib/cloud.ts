import { toast } from 'sonner';
import { cloudList, cloudPull, cloudPush, cloudRemove, cloudJoin, cloudShare } from '../functions/cloud.functions';
import { dataKey, drive, KINDS, type Kind } from './drive';
import { clean, merge3 } from './merge';
import { newDoc, TEMPLATES, type Doc } from '../docs/store';

type CKind = Kind | 'doc';
export type Meta = { rev: string; hash: string; kind: CKind; owner: boolean; code: string };
type State = { user: string; items: Record<string, Meta>; removed: string[] };
type Local = { key: string; kind: CKind; name: string; data: string };

const STATE = 'pmx-cloud';
const DOCS = 'pmx-docs';
export const CLOUD_EVT = 'pmx-cloud-change';
const bases = new Map<string, string>();
const tooBig = new Set<string>();

export const state = (): State => { try { return { user: '', items: {}, removed: [], ...JSON.parse(localStorage.getItem(STATE) || '{}') }; } catch { return { user: '', items: {}, removed: [] }; } };
const save = (s: State) => { localStorage.setItem(STATE, JSON.stringify(s)); dispatchEvent(new Event(CLOUD_EVT)); };
const patch = (fn: (s: State) => void) => { const s = state(); fn(s); save(s); };

const hash = (data: string) => {
  const s = JSON.stringify(JSON.parse(data), (k, v) => (k === 'active' || k === 'updated' || k === 'starred' ? undefined : v));
  let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${s.length}:${h}`;
};
const readDocs = (): Doc[] => { try { return JSON.parse(localStorage.getItem(DOCS) || '[]'); } catch { return []; } };
const pristine = (d: Doc) => Object.values(TEMPLATES).some(t => t.title === d.title && t.html === d.html);

function locals(): Map<string, Local> {
  const out = new Map<string, Local>();
  for (const p of drive.list()) { const data = localStorage.getItem(dataKey(p.id)); if (data) out.set(p.id, { key: p.id, kind: p.kind, name: p.name, data }); }
  const known = state().items;
  for (const d of readDocs()) { const key = `doc_${d.id}`; if (known[key] || !pristine(d)) out.set(key, { key, kind: 'doc', name: d.title, data: JSON.stringify(d) }); }
  return out;
}

/** Writes a cloud copy into this browser and tells any open editor. */
function apply(key: string, kind: CKind, name: string, next: string) {
  if (kind === 'doc') {
    const docs = readDocs(); const id = key.slice(4);
    const prev = docs.find(d => d.id === id);
    const doc = { ...(clean(JSON.parse(next)) as Doc), id, updated: Date.now() };
    localStorage.setItem(DOCS, JSON.stringify(prev ? docs.map(d => (d.id === id ? doc : d)) : [doc, ...docs]));
    dispatchEvent(new CustomEvent('pmx-remote-doc', { detail: { id, prev, next: doc } }));
    return;
  }
  const prev = localStorage.getItem(dataKey(key));
  const safe = JSON.stringify(kind === 'site' ? JSON.parse(next) : clean(JSON.parse(next)));
  localStorage.setItem(dataKey(key), safe);
  drive.adopt(key, kind, name);
  if (prev !== safe) dispatchEvent(new CustomEvent('pmx-remote', { detail: { key: dataKey(key), prev: prev ? JSON.parse(prev) : null, next: JSON.parse(safe) } }));
}
function forget(key: string) {
  if (key.startsWith('doc_')) {
    const rest = readDocs().filter(d => `doc_${d.id}` !== key);
    localStorage.setItem(DOCS, JSON.stringify(rest.length ? rest : [newDoc()]));
    dispatchEvent(new CustomEvent('pmx-remote-doc', { detail: { id: key.slice(4), removed: true } }));
  } else drive.remove(key, true);
}

export function markRemoved(key: string) { if (state().items[key]) patch(s => { s.removed.push(key); }); }

let queue: Promise<unknown> = Promise.resolve();
const locked = <T,>(fn: () => Promise<T>): Promise<T> => { const run = queue.then(fn, fn); queue = run.catch(() => {}); return run; };

async function push(l: Local, data: string, baseRev: string | undefined, tries = 0): Promise<void> {
  if (data.length > 1_000_000) { if (!tooBig.has(l.key)) { tooBig.add(l.key); toast.error(`“${l.name}” is too large to sync. It stays on this device.`); } return; }
  const r = await cloudPush({ data: { key: l.key, kind: l.kind, name: l.name, data, baseRev } });
  if (r.ok) {
    bases.set(l.key, data);
    patch(s => { const old = s.items[l.key];
      s.items[l.key] = { owner: old?.owner ?? true, code: old?.code ?? '', kind: l.kind, rev: r.rev, hash: hash(data) }; });
  } else if (tries < 3) await reconcile(l.key, l.kind, l.name, r.data, r.rev, tries + 1);
}

async function reconcile(key: string, kind: CKind, name: string, remote: string, rev: string, tries = 0) {
  const l = locals().get(key);
  const meta = state().items[key];
  const changed = !!l && (!meta || hash(l.data) !== meta.hash);
  if (!l || !changed) {
    apply(key, kind, name, remote); bases.set(key, remote);
    // Hash what was actually stored, so cleaning never looks like a local edit.
    const stored = locals().get(key)?.data ?? remote;
    patch(s => { const old = s.items[key]; s.items[key] = { owner: old?.owner ?? false, code: old?.code ?? '', kind, rev, hash: hash(stored) }; });
    return;
  }
  const base = bases.get(key);
  const merged = JSON.stringify(merge3(base ? JSON.parse(base) : undefined, JSON.parse(l.data), JSON.parse(remote)));
  apply(key, kind, name, merged);
  await push({ ...l, data: merged }, merged, rev, tries);
}

/** Two-way sync of everything in the drive and docs. */
export function syncAll(userId: string) {
  return locked(async () => {
    let s = state();
    if (s.user && s.user !== userId) { Object.keys(s.items).forEach(forget); s = { user: userId, items: {}, removed: [] }; }
    s.user = userId; save(s);
    for (const key of s.removed) { await cloudRemove({ data: { key } }); patch(x => { delete x.items[key]; x.removed = x.removed.filter(k => k !== key); }); }
    const remote = await cloudList();
    const seen = new Set(remote.map(r => r.key));
    for (const r of remote) {
      if (r.deleted) { if (state().items[r.key]) { forget(r.key); patch(x => { delete x.items[r.key]; }); } continue; }
      const meta = state().items[r.key];
      if (!meta || meta.rev !== r.rev || !locals().has(r.key)) {
        const full = await cloudPull({ data: { key: r.key } });
        if (full?.data) await reconcile(r.key, r.kind as CKind, r.name, full.data, r.rev);
      }
      patch(x => { if (x.items[r.key]) Object.assign(x.items[r.key], { owner: r.owner, code: r.code }); });
    }
    // Access was taken away: drop our copy of someone else's project.
    for (const [key, m] of Object.entries(state().items)) if (!seen.has(key) && !m.owner) { forget(key); patch(x => { delete x.items[key]; }); }
    for (const l of locals().values()) {
      const meta = state().items[l.key];
      if (!meta || meta.hash !== hash(l.data)) await push(l, l.data, meta?.rev);
    }
  });
}

/** Fast two-way sync of the one shared project that's open. */
export function syncOne(key: string) {
  return locked(async () => {
    const meta = state().items[key]; if (!meta) return false;
    const full = await cloudPull({ data: { key, rev: meta.rev } });
    if (full?.data) { await reconcile(key, meta.kind, full.name, full.data, full.rev); return true; }
    const l = locals().get(key);
    if (l && hash(l.data) !== meta.hash) { await push(l, l.data, meta.rev); return true; }
    return false;
  });
}

export async function setSharing(key: string, userId: string, on: boolean) {
  await syncAll(userId);
  if (!state().items[key]) throw new Error('Make an edit first so there is something to share.');
  const { code } = await cloudShare({ data: { key, on } });
  patch(s => { s.items[key].code = code; });
  return code;
}

export async function join(code: string, userId: string) {
  await syncAll(userId);
  const r = await cloudJoin({ data: { code } });
  await locked(async () => { await reconcile(r.key, r.kind as CKind, r.name, r.data, r.rev); patch(s => { Object.assign(s.items[r.key], { owner: r.owner, code: r.code }); }); });
  if (r.kind === 'doc') return `/studio/docs?p=${r.key.slice(4)}`;
  if (r.kind === 'tool') { const saved = JSON.parse(r.data || '{}') as { toolId?: string }; return `/tools/${saved.toolId || 'interior-3d'}?p=${r.key}`; }
  return `${KINDS[r.kind as Kind].path}?p=${r.key}`;
}

/** Before signing out: save everything, then clear the synced copies from this device. */
export async function clearDevice(userId: string) {
  await syncAll(userId);
  const keys = Object.entries(state().items).filter(([k, m]) => { const l = locals().get(k); return !l || hash(l.data) === m.hash; }).map(([k]) => k);
  save({ user: '', items: {}, removed: [] });
  keys.forEach(forget);
}
