import { useEffect, useState } from 'react';
import { merge3 } from '../lib/merge';
import { FONTS } from '../studio/types';

export type Doc = { id: string; title: string; html: string; updated: number; paper: Paper; width: Width; font: string; starred?: boolean };
export type Paper = 'paper' | 'sepia' | 'night' | 'grid' | 'blueprint';
export type Width = 'narrow' | 'normal' | 'wide' | 'full';
const KEY = 'pmx-docs';
const uid = () => Math.random().toString(36).slice(2, 10);

export const PAPERS: Record<Paper, { label: string; bg: string; fg: string; extra?: string }> = {
  paper: { label: 'Paper', bg: '#ffffff', fg: '#1f2330' },
  sepia: { label: 'Sepia', bg: '#f6efe2', fg: '#4a3b28' },
  night: { label: 'Night', bg: '#14161f', fg: '#e6e8f0' },
  grid: { label: 'Grid', bg: '#fdfdfb', fg: '#1f2330', extra: 'linear-gradient(#0000000d 1px, transparent 1px), linear-gradient(90deg, #0000000d 1px, transparent 1px)' },
  blueprint: { label: 'Blueprint', bg: '#0f2a4a', fg: '#dbeafe', extra: 'linear-gradient(#ffffff14 1px, transparent 1px), linear-gradient(90deg, #ffffff14 1px, transparent 1px)' },
};
export const WIDTHS: Record<Width, number> = { narrow: 640, normal: 816, wide: 1040, full: 1600 };
// Documents use the same complete font catalog as slides, posters, video and whiteboards.
export const DOC_FONTS = FONTS;

export const TEMPLATES: Record<string, { title: string; html: string }> = {
  Blank: { title: 'Untitled document', html: '' },
  'Meeting notes': { title: 'Meeting notes', html: '<h1>Meeting notes</h1><p><strong>Date:</strong> </p><p><strong>Attendees:</strong> </p><h2>Agenda</h2><ol><li><p></p></li></ol><h2>Notes</h2><p></p><h2>Action items</h2><ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p></p></li></ul>' },
  'Project brief': { title: 'Project brief', html: '<h1>Project brief</h1><blockquote><p>One sentence on what this project is and why it matters.</p></blockquote><h2>Goals</h2><ul><li><p></p></li></ul><h2>Scope</h2><table><tbody><tr><th><p>In scope</p></th><th><p>Out of scope</p></th></tr><tr><td><p></p></td><td><p></p></td></tr></tbody></table><h2>Timeline</h2><p></p><h2>Risks</h2><p></p>' },
  Resume: { title: 'Resume', html: '<h1 style="text-align:center">Your Name</h1><p style="text-align:center">email@example.com · City · portfolio.com</p><hr><h2>Experience</h2><h3>Role, Company</h3><p><em>2023 – Present</em></p><ul><li><p>Achievement with a number</p></li></ul><h2>Education</h2><p></p><h2>Skills</h2><p></p>' },
  Essay: { title: 'Essay', html: '<h1>Title</h1><p><em>A short subtitle</em></p><h2>Introduction</h2><p></p><h2>Argument</h2><p></p><h2>Conclusion</h2><p></p>' },
};

export const newDoc = (tpl = 'Blank'): Doc => ({ id: uid(), title: TEMPLATES[tpl].title, html: TEMPLATES[tpl].html, updated: Date.now(), paper: 'paper', width: 'normal', font: 'Geist' });

function load(): Doc[] {
  try { const d = JSON.parse(localStorage.getItem(KEY) || '[]') as Doc[]; if (d.length) return d; } catch { /* fresh */ }
  return [{ ...newDoc('Project brief') }];
}

export function useDocs() {
  const [docs, setDocs] = useState<Doc[]>(load);
  useEffect(() => { const t = setTimeout(() => { localStorage.setItem(KEY, JSON.stringify(docs)); dispatchEvent(new Event('pmx-docs-change')); }, 400); return () => clearTimeout(t); }, [docs]);
  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ id: string; prev?: Doc; next?: Doc; removed?: boolean }>).detail;
      setDocs(ds => {
        if (d.removed) { const rest = ds.filter(x => x.id !== d.id); return rest.length ? rest : [newDoc()]; }
        const cur = ds.find(x => x.id === d.id);
        if (!cur) return [d.next!, ...ds];
        const merged = merge3(d.prev ?? cur, cur, d.next) as Doc;
        return ds.map(x => (x.id === d.id ? { ...merged, font: (DOC_FONTS as readonly string[]).includes(merged.font) ? merged.font : 'Geist' } : x));
      });
    };
    addEventListener('pmx-remote-doc', on); return () => removeEventListener('pmx-remote-doc', on);
  }, []);
  const update = (id: string, patch: Partial<Doc>) => setDocs(ds => ds.map(d => (d.id === id ? { ...d, ...patch, updated: Date.now() } : d)));
  return { docs, setDocs, update };
}
