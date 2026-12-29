import { drive } from '../lib/drive';
import { merge3 } from '../lib/merge';
import { useCallback, useEffect, useRef, useState } from 'react';

/** Persistent state with undo/redo (Ctrl+Z / Ctrl+Y / Ctrl+Shift+Z). */
export function useHistory<T>(key: string, init: () => T) {
  const [state, setState] = useState<T>(() => { try { const r = localStorage.getItem(key); if (r) return JSON.parse(r) as T; } catch { /* ignore */ } return init(); });
  const cur = useRef(state); cur.current = state;
  const past = useRef<T[]>([]); const future = useRef<T[]>([]);
  const [, force] = useState(0);

  useEffect(() => { const id = setTimeout(() => { localStorage.setItem(key, JSON.stringify(state)); if (key.startsWith('pmx-proj:')) drive.touch(key.slice(9), (state as { title?: string }).title); }, 300); return () => clearTimeout(id); }, [key, state]);

  const checkpoint = useCallback(() => { past.current = [...past.current.slice(-100), cur.current]; future.current = []; force(n => n + 1); }, []);
  const live = useCallback((fn: (s: T) => T) => setState(fn), []);
  const set = useCallback((fn: (s: T) => T) => { checkpoint(); setState(fn); }, [checkpoint]);
  const undo = useCallback(() => { const p = past.current.pop(); if (p === undefined) return; future.current.push(cur.current); setState(p); force(n => n + 1); }, []);
  const redo = useCallback(() => { const n = future.current.pop(); if (n === undefined) return; past.current.push(cur.current); setState(n); force(x => x + 1); }, []);

  // A collaborator or another device changed this project.
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ key: string; prev: T | null; next: T }>).detail;
      if (d.key !== key) return;
      past.current = []; future.current = [];
      setState(s => merge3(d.prev ?? s, s, d.next) as T);
    };
    addEventListener('pmx-remote', on); return () => removeEventListener('pmx-remote', on);
  }, [key]);

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const k = e.key.toLowerCase(); if (k !== 'z' && k !== 'y') return;
      const t = e.target as HTMLElement;
      if (t.closest('input,textarea,select,[contenteditable="true"]')) return;
      e.preventDefault(); if (k === 'y' || e.shiftKey) redo(); else undo();
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  }, [undo, redo]);

  return { state, set, live, checkpoint, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}
