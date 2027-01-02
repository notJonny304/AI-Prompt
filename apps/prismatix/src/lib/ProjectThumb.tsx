import { useEffect, useRef, useState } from 'react';
import { Thumb } from '../studio/ElView';
import type { Scene } from '../studio/types';
import type { Site } from '../builder/store';
import { exportPage } from '../builder/render';
import { loadData, type Project } from './drive';
import { posterSize, type PosterDoc } from '../pages/Poster';
import { SIZES } from '../pages/VideoStudio';

/** A live preview of what you see first when opening a project. */
export default function ProjectThumb({ project }: { project: Project }) {
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(280);
  useEffect(() => {
    const el = box.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width)); ro.observe(el); return () => ro.disconnect();
  }, []);
  return <div ref={box} className="grid aspect-[16/10] w-full place-items-center overflow-hidden bg-[hsl(var(--well))]"><Inner project={project} width={w} /></div>;
}

function fit(W: number, H: number, width: number) {
  const boxH = width * 10 / 16; const scale = Math.min(width / W, boxH / H); return W * scale;
}

function Inner({ project, width }: { project: Project; width: number }) {
  const d = loadData<Record<string, unknown>>(project.id);
  if (!d) return <span className="text-xs text-muted-foreground">Empty project</span>;
  switch (project.kind) {
    case 'slides': { const s = (d.slides as Scene[])?.[0]; const W = d.wide ? 1600 : 1200; return s ? <Thumb scene={s} W={W} H={900} width={fit(W, 900, width)} /> : null; }
    case 'poster': { const { W, H } = posterSize(d as unknown as PosterDoc); return <Thumb scene={d.scene as Scene} W={W} H={H} width={fit(W, H, width)} />; }
    case 'video': { const [W, H] = SIZES[d.size as keyof typeof SIZES] ?? [1280, 720]; const s = (d.frames as Scene[])?.[0]; return s ? <Thumb scene={s} W={W} H={H} width={fit(W, H, width)} /> : null; }
    case 'whiteboard': {
      const scene = d.scene as Scene; if (!scene?.els.length) return <span className="text-xs text-muted-foreground">Empty board</span>;
      const pad = 60;
      const x0 = Math.min(...scene.els.map(e => e.x)) - pad, y0 = Math.min(...scene.els.map(e => e.y)) - pad;
      const W = Math.max(...scene.els.map(e => e.x + e.w)) + pad - x0, H = Math.max(...scene.els.map(e => e.y + e.h)) + pad - y0;
      const shifted = { ...scene, els: scene.els.map(e => ({ ...e, x: e.x - x0, y: e.y - y0 })) };
      return <Thumb scene={shifted} W={W} H={H} width={fit(W, H, width)} />;
    }
    case 'site': {
      const z = width / 1280;
      return <div className="pointer-events-none relative h-full w-full overflow-hidden"><iframe title={project.name} srcDoc={d.html as string} tabIndex={-1} loading="lazy" sandbox="allow-scripts" style={{ width: 1280, height: 800, transform: `scale(${z})`, transformOrigin: '0 0', border: 0 }} /></div>;
    }
    case 'website': {
      const site = d as unknown as Site; const first = site.pages?.[0]; if (!first) return null;
      const html = exportPage({ title: site.title, theme: site.theme, blocks: first.blocks });
      const z = width / 1280;
      return (
        <div className="pointer-events-none relative h-full w-full overflow-hidden">
          <iframe title={project.name} srcDoc={html} tabIndex={-1} loading="lazy" sandbox="allow-scripts" style={{ width: 1280, height: 800, transform: `scale(${z})`, transformOrigin: '0 0', border: 0 }} />
        </div>
      );
    }
    case 'tool': {
      const state = d.state as { thumbnail?: string } | undefined;
      return state?.thumbnail ? <img src={state.thumbnail} alt={`Current 3D interior design for ${project.name}`} className="h-full w-full object-cover" /> : <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#171827] via-[#393052] to-[#a17b65] text-xs text-white/80">3D interior · preview loading</div>;
    }
  }
}
