import { diff3Merge } from 'node-diff3';
import DOMPurify from 'dompurify';

type J = unknown;
const same = (a: J, b: J) => JSON.stringify(a) === JSON.stringify(b);
const isObj = (v: J): v is Record<string, J> => !!v && typeof v === 'object' && !Array.isArray(v);
const hasIds = (a: J): a is { id: string }[] => Array.isArray(a) && a.every(x => isObj(x) && typeof x.id === 'string');
/** Where each person is looking, never synced over someone else's view. */
const VIEW = ['active', 'starred'];

const blocks = (html: string) => Array.from(new DOMParser().parseFromString(html, 'text/html').body.children, e => e.outerHTML);
function mergeHtml(base: string, local: string, remote: string) {
  return diff3Merge(blocks(local), blocks(base), blocks(remote))
    .flatMap(r => r.ok ?? [...r.conflict!.a, ...r.conflict!.b.filter(x => !r.conflict!.a.includes(x))]).join('');
}

/** Three-way merge: keeps both people's edits, matching slides, layers and blocks by id. */
export function merge3(base: J, local: J, remote: J, key = ''): J {
  if (VIEW.includes(key)) return local;
  if (same(local, remote) || same(base, remote)) return local;
  if (same(base, local)) return remote;
  if (key === 'html' && typeof local === 'string' && typeof remote === 'string') return mergeHtml(String(base ?? ''), local, remote);
  if (hasIds(local) && hasIds(remote)) {
    const b = new Map((hasIds(base) ? base : []).map(x => [x.id, x]));
    const l = new Map(local.map(x => [x.id, x]));
    const r = new Map(remote.map(x => [x.id, x]));
    const out: { id: string }[] = [];
    for (const x of remote) {
      const mine = l.get(x.id);
      if (mine) out.push(merge3(b.get(x.id), mine, x) as { id: string });
      else if (!b.has(x.id) || !same(b.get(x.id), x)) out.push(x);
    }
    local.forEach((x, i) => {
      if (r.has(x.id) || (b.has(x.id) && same(b.get(x.id), x))) return;
      const prev = i > 0 ? out.findIndex(o => o.id === local[i - 1].id) : -1;
      out.splice(i === 0 ? 0 : prev < 0 ? out.length : prev + 1, 0, x);
    });
    return out;
  }
  if (isObj(local) && isObj(remote)) {
    const b = isObj(base) ? base : {};
    const out: Record<string, J> = {};
    for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
      const v = merge3(b[k], local[k], remote[k], k);
      if (v !== undefined) out[k] = v;
    }
    return out;
  }
  return local;
}

/** Cleans anything a collaborator could have typed before it reaches the page. */
export function clean(v: J, key = ''): J {
  if (typeof v === 'string') {
    if (/^\s*(javascript|vbscript):/i.test(v)) return '';
    if (/^(url|src|href|image|img|bgImg|font|heading|bg|fg|accent|surface|color|a|b|stroke|fxColor)$/.test(key)) return v.replace(/["<>]/g, '');
    return /<[a-z!/]/i.test(v) ? DOMPurify.sanitize(v) : v;
  }
  if (Array.isArray(v)) return v.map(x => clean(x, key));
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x, k)]));
  return v;
}
