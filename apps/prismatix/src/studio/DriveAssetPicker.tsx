import { useMemo, useState } from 'react';
import { FolderOpen, ImagePlus, X, Sparkles } from 'lucide-react';
import { loadData, useDrive, type Project } from '../lib/drive';
import { TOOLS } from '../lib/toolsList';

type Asset = { project: Project; src: string; note: string };
const dataUrl = (svg: string) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);

function motionFrame(d: any): string {
  const layers = Array.isArray(d?.layers) ? d.layers : [];
  const esc = (s: string) => String(s ?? '').replace(/[<>&"]/g, '');
  const css: string[] = [];
  const body = layers.filter((l: any) => l.visible !== false).map((l: any, i: number) => {
    const keys = [...(l.keys ?? [])].sort((a: any, b: any) => a.t - b.t);
    const first = keys[0]?.p ?? {};
    const color = esc(l.color ?? '#8b7bff');
    const shape = l.shape === 'circle' ? `<ellipse cx="0" cy="0" rx="${(l.w ?? 90)/2}" ry="${(l.h ?? 90)/2}" fill="${color}"/>` :
      l.shape === 'star' ? `<polygon points="0,-48 12,-15 46,-15 19,6 29,40 0,20 -29,40 -19,6 -46,-15 -12,-15" fill="${color}"/>` :
      l.shape === 'text' ? `<text text-anchor="middle" dominant-baseline="middle" font-size="36" font-weight="800" fill="${color}">${esc(l.text)}</text>` :
      `<rect x="${-(l.w ?? 90)/2}" y="${-(l.h ?? 90)/2}" width="${l.w ?? 90}" height="${l.h ?? 90}" rx="${first.radius ?? 16}" fill="${color}"/>`;
    const frames = (keys.length ? keys : [{ t: 0, p: first }]).map((k: any) => {
      const p = k.p ?? {};
      return `${(Math.max(0, Math.min(1, k.t)) * 100).toFixed(2)}%{transform:translate(${p.x ?? 0}px,${p.y ?? 0}px) rotate(${p.rot ?? 0}deg) scale(${p.scale ?? 1});opacity:${p.opacity ?? 1};filter:blur(${p.blur ?? 0}px)}`;
    }).join('');
    css.push(`@keyframes pmx-${i}{${frames}}`);
    return `<g class="pmx-${i}" transform="translate(400 225)">${shape}</g>`;
  }).join('');
  const duration = Math.max(.2, Number(d?.dur) || 2.4);
  const style = body ? `<style>${css.join('')} ${layers.map((l: any, i: number) => `.pmx-${i}{transform-box:fill-box;transform-origin:center;animation:pmx-${i} ${duration}s ${l.loop === false ? '1' : 'infinite'} ${d?.alt ? 'alternate' : ''} both;}`).join('')}</style>` : '';
  return dataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><rect width="800" height="450" fill="${esc(d?.bg ?? '#0b0b12')}"/>${style}${body}</svg>`);
}
function frameAnimation(d: any): string {
  const frames = Array.isArray(d?.frames) ? d.frames.filter((f: any) => typeof f.image === 'string' && f.image) : [];
  if (!frames.length) return '';
  const fps = Math.max(1, Math.min(60, Number(d?.fps) || 12));
  const duration = frames.length / fps;
  const images = frames.map((f: any, i: number) => `<image href="${String(f.image).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}" width="800" height="450" opacity="0"><set attributeName="opacity" to="1" begin="${(i / fps).toFixed(4)}s" dur="${(1 / fps).toFixed(4)}s" repeatCount="indefinite"/></image>`).join('');
  return dataUrl(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="800" height="450"><rect width="800" height="450" fill="${String(d?.background ?? '#161821').replace(/[<>&"]/g, '')}"/>${images}<set attributeName="data-duration" to="${duration}"/></svg>`);
}

function assetFor(project: Project): Asset | null {
  const d: any = loadData<any>(project.id);
  if (!d) return null;
  if (project.kind === 'tool') {
    const s = d.state ?? {};
    if (typeof s.thumbnail === 'string' && s.thumbnail.startsWith('data:image/')) return { project, src: s.thumbnail, note: '3D scene preview' };
    const canvas = s.canvases?.find?.((c: any) => typeof c.image === 'string');
    if (canvas?.image) return { project, src: canvas.image, note: 'Tool canvas snapshot' };
    const data = Object.values(s.storage ?? {}).find(v => typeof v === 'string' && v.startsWith('data:image/'));
    if (typeof data === 'string') return { project, src: data, note: 'Saved tool artwork' };
    const toolName = TOOLS.find(t => t.id === d.toolId)?.name ?? 'Creative tool';
    const safe = (v: string) => v.replace(/[<>&\"]/g, '');
    const preview = dataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#21183f"/><stop offset="1" stop-color="#101827"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="680" cy="70" r="150" fill="#8b5cf6" opacity=".16"/><circle cx="100" cy="400" r="180" fill="#22d3ee" opacity=".10"/><rect x="48" y="48" width="704" height="354" rx="24" fill="#ffffff" opacity=".06" stroke="#ffffff" stroke-opacity=".18"/><text x="88" y="170" fill="#c4b5fd" font-family="Arial,sans-serif" font-size="20" letter-spacing="4">PRISMATIX TOOL PROJECT</text><text x="88" y="245" fill="#ffffff" font-family="Arial,sans-serif" font-size="42" font-weight="700">${safe(project.name)}</text><text x="88" y="300" fill="#cbd5e1" font-family="Arial,sans-serif" font-size="24">${safe(toolName)}</text><text x="88" y="360" fill="#94a3b8" font-family="Arial,sans-serif" font-size="16">Open the original in Drive to continue editing</text></svg>`);
    return { project, src: preview, note: `${toolName} · project card preview` };
  }
  if (project.kind === 'animation' && Array.isArray(d.layers)) return { project, src: motionFrame(d), note: 'Motion animation · opening frame' };
  if (project.kind === 'frame-animation' && Array.isArray(d.frames) && d.frames.length) return { project, src: frameAnimation(d), note: `Animated frame sequence · ${d.frames.length} frames` };
  if (project.kind === 'poster' || project.kind === 'whiteboard' || project.kind === 'video') {
    const image = d.thumbnail ?? d.preview ?? d.image;
    if (typeof image === 'string' && image.startsWith('data:image/')) return { project, src: image, note: 'Project preview' };
  }
  const safe = (v: string) => v.replace(/[<>&"]/g, '');
  const kindName = project.kind.replace(/-/g, ' ');
  const card = dataUrl(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#251a4a"/><stop offset="1" stop-color="#102b3a"/></linearGradient></defs><rect width="800" height="450" fill="url(#g)"/><circle cx="700" cy="60" r="150" fill="#8b5cf6" opacity=".22"/><rect x="48" y="48" width="704" height="354" rx="24" fill="#fff" opacity=".06" stroke="#fff" stroke-opacity=".2"/><text x="88" y="160" fill="#c4b5fd" font-family="Arial,sans-serif" font-size="20" letter-spacing="4">PRISMATIX PROJECT</text><text x="88" y="245" fill="#fff" font-family="Arial,sans-serif" font-size="42" font-weight="700">${safe(project.name)}</text><text x="88" y="305" fill="#cbd5e1" font-family="Arial,sans-serif" font-size="24">${safe(kindName)}</text></svg>`);
  return { project, src: card, note: 'Project card · opens the saved project from Drive' };
}

export default function DriveAssetPicker({ onSelect, label = 'Insert from Drive' }: { onSelect: (src: string, name: string) => void; label?: string }) {
  const projects = useDrive();
  const [open, setOpen] = useState(false);
  const [interactive, setInteractive] = useState<Project | null>(null);
  const assets = useMemo(() => projects.map(assetFor).filter((x): x is Asset => !!x), [projects]);
  const toolRoute = (p: Project) => {
    const d = loadData<{ toolId?: string }>(p.id);
    const id = p.kind === 'tool' ? d?.toolId : p.kind === 'animation' ? 'animator' : p.kind === 'frame-animation' ? 'frame-animator' : null;
    return id ? `/tools/${id}?p=${encodeURIComponent(p.id)}` : null;
  };
  return <>
    <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-sm hover:border-primary/60 hover:bg-accent"><FolderOpen size={14}/>{label}</button>
    {open && <div className="fixed inset-0 z-[120] grid place-items-center bg-black/60 p-3 backdrop-blur-sm" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <section className="flex max-h-[82dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        <header className="flex items-center justify-between border-b border-border px-4 py-3"><div><h2 className="font-semibold">Bring a creation into this project</h2><p className="text-xs text-muted-foreground">Choose an asset from your Prismatix Drive.</p></div><button onClick={() => setOpen(false)} className="rounded-lg p-2 hover:bg-accent" aria-label="Close"><X size={17}/></button></header>
        <div className="min-h-0 flex-1 overflow-auto p-4">
          {assets.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{assets.map(a => <button key={a.project.id} onClick={() => { onSelect(a.src, a.project.name); setOpen(false); }} className="group overflow-hidden rounded-xl border border-border text-left transition hover:border-primary hover:shadow-lg">
            <div className="flex aspect-video items-center justify-center overflow-hidden bg-muted/40"><img src={a.src} alt="" className="h-full w-full object-contain"/></div>
            <div className="p-3"><div className="truncate text-sm font-semibold group-hover:text-primary">{a.project.name}</div><div className="mt-1 flex items-center gap-1.5 text-[11px] text-muted-foreground"><Sparkles size={11}/>{a.note}</div><div className="mt-2 flex flex-wrap gap-2"><span className="text-[11px] text-primary">Insert preview</span>{toolRoute(a.project) && <span role="button" tabIndex={0} onClick={e => { e.stopPropagation(); setInteractive(a.project); }} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); setInteractive(a.project); } }} className="text-[11px] font-medium text-emerald-500 hover:underline">Open interactive tool ↗</span>}</div></div>
          </button>)}</div> : <div className="grid place-items-center py-12 text-center text-sm text-muted-foreground"><ImagePlus size={28} className="mb-3 opacity-50"/><p>No insertable previews found yet.</p><p className="mt-1 text-xs">Create a design, 3D scene, or animation and save it to Drive first.</p></div>}
        </div>
        <footer className="border-t border-border px-4 py-2 text-[11px] text-muted-foreground">Every saved tool is available here. A tool's saved artwork or canvas is used when available; otherwise a project card is inserted. The original remains editable in Drive.</footer>
      </section>
    </div>}
    {interactive && toolRoute(interactive) && <div className="fixed inset-0 z-[140] flex flex-col bg-background"><header className="flex shrink-0 items-center justify-between gap-3 border-b border-border px-4 py-2"><div className="min-w-0"><div className="truncate text-sm font-semibold">{interactive.name}</div><div className="text-[11px] text-muted-foreground">Live interactive project · changes save to the original Drive project</div></div><button onClick={() => setInteractive(null)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-accent"><X size={14}/> Return to {label}</button></header><iframe title={`Interactive ${interactive.name}`} src={`${window.location.origin}${toolRoute(interactive)}`} className="min-h-0 w-full flex-1 border-0 bg-background" allow="fullscreen; clipboard-read; clipboard-write" /></div>}
  </>;
}
