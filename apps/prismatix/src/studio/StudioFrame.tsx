import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Undo2, Redo2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { FONTS_HREFS, type Scene } from './types';
import ProjectVersionHistory from '../components/ProjectVersionHistory';

type Hist<D> = { set: (fn: (d: D) => D) => void; live: (fn: (d: D) => D) => void };

/** Turns doc-level history into scene-level updaters for the Stage and Inspector. */
export function sceneOps<D>(h: Hist<D>, get: (d: D) => Scene, put: (d: D, s: Scene) => D) {
  return {
    set: (fn: (s: Scene) => Scene) => h.set(d => put(d, fn(get(d)))),
    live: (fn: (s: Scene) => Scene) => h.live(d => put(d, fn(get(d)))),
  };
}

/** Plays a clock from 0 to `len` seconds (for animation previews). */
export function usePlayer() {
  const [t, setT] = useState<number | null>(null);
  const raf = useRef(0);
  const stop = useCallback(() => { cancelAnimationFrame(raf.current); setT(null); }, []);
  const play = useCallback((len: number, from = 0, loop = false) => {
    cancelAnimationFrame(raf.current); const start = performance.now() - from * 1000;
    const tick = () => { let x = (performance.now() - start) / 1000; if (x >= len) { if (!loop) { setT(null); return; } x %= len; } setT(x); raf.current = requestAnimationFrame(tick); };
    tick();
  }, []);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return { t, play, stop, playing: t !== null };
}

type Props = {
  title: string; onTitle?: (t: string) => void; undo: () => void; redo: () => void; canUndo: boolean; canRedo: boolean;
  projectId?: string; actions?: React.ReactNode; toolbar?: React.ReactNode; left?: React.ReactNode; right?: React.ReactNode; bottom?: React.ReactNode; children: React.ReactNode;
};

function PanelSizer({ side, value, onChange }: { side: 'left' | 'right'; value: number; onChange: (v: number) => void }) {
  return <label className="hidden items-center gap-2 rounded-lg border border-border px-2 py-1 text-[11px] text-muted-foreground lg:flex">
    <span className="capitalize">{side} panel</span>
    <input aria-label={`${side} panel width`} type="range" min={0} max={440} step={5} value={value} onChange={e => onChange(+e.target.value)} className="w-24 accent-[hsl(var(--primary))]" />
    <span className="w-9 text-right tabular-nums">{value}px</span>
  </label>;
}

export default function StudioFrame({ title, onTitle, undo, redo, canUndo, canRedo, projectId, actions, toolbar, left, right, bottom, children }: Props) {
  const [panel, setPanel] = useState<'canvas' | 'left' | 'right'>('canvas');
  const [leftWidth, setLeftWidth] = useState(176);
  const [rightWidth, setRightWidth] = useState(240);
  return (
    <div className="mx-auto max-w-[1700px] px-3 pb-6 pt-2 sm:px-6">
      {FONTS_HREFS.map(href => <link key={href} rel="stylesheet" href={href} />)}
      <div className="flex h-[calc(100dvh-6rem)] min-h-[560px] flex-col overflow-hidden rounded-2xl border border-border bg-card/70 shadow-2xl backdrop-blur">
        <header className="flex flex-wrap items-center gap-1.5 border-b border-border px-2 py-1.5">
          <Link to="/studio" className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"><ArrowLeft size={15} /> Studio</Link>
          {onTitle ? <input value={title} onChange={e => onTitle(e.target.value)} aria-label="Project name" className="h-7 w-36 min-w-0 rounded-md bg-transparent px-2 text-sm font-semibold hover:bg-accent focus:bg-accent focus:outline-none sm:w-48" />
            : <span className="px-2 text-sm font-semibold">{title}</span>}
          <button onClick={undo} disabled={!canUndo} className="rounded-md p-1.5 hover:bg-accent disabled:opacity-30" title="Undo (Ctrl+Z)"><Undo2 size={15} /></button>
          <button onClick={redo} disabled={!canRedo} className="rounded-md p-1.5 hover:bg-accent disabled:opacity-30" title="Redo (Ctrl+Y)"><Redo2 size={15} /></button>
          {left && <PanelSizer side="left" value={leftWidth} onChange={setLeftWidth} />}
          {right && <PanelSizer side="right" value={rightWidth} onChange={setRightWidth} />}
          <div className="ml-auto flex flex-wrap items-center gap-1.5">{projectId && <ProjectVersionHistory projectId={projectId} />}{actions}</div>
        </header>
        {toolbar}
        <div className="flex border-b border-border md:hidden">{(['left', 'canvas', 'right'] as const).filter(k => k === 'canvas' || (k === 'left' ? left : right)).map(k => (
          <button key={k} onClick={() => setPanel(k)} className={cn('flex-1 py-1.5 text-xs capitalize', panel === k ? 'text-primary' : 'text-muted-foreground')}>{k === 'left' ? 'Pages' : k === 'right' ? 'Edit' : 'Canvas'}</button>))}</div>
        <div className="flex min-h-0 flex-1">
          {left && leftWidth > 0 && <aside style={{ width: `min(100%, ${leftWidth}px)`, flexBasis: `min(100%, ${leftWidth}px)` }} className={cn('min-w-0 shrink-0 overflow-x-hidden overflow-y-auto border-r border-border', panel === 'left' ? 'block' : 'hidden', 'md:block')}>{left}</aside>}
          <main className={cn('relative min-w-0 flex-1 bg-[hsl(var(--well))] md:block', panel === 'canvas' ? 'block' : 'hidden')}>{children}</main>
          {right && rightWidth > 0 && <aside style={{ width: `min(100%, ${rightWidth}px)`, flexBasis: `min(100%, ${rightWidth}px)` }} className={cn('min-w-0 shrink-0 overflow-x-hidden overflow-y-auto border-l border-border', panel === 'right' ? 'block' : 'hidden', 'md:block')}>{right}</aside>}
        </div>
        {bottom}
      </div>
    </div>
  );
}

export const actBtn = 'inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm hover:bg-accent disabled:opacity-40';
export const primaryBtn = 'inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-50';
