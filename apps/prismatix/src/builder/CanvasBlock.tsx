import { memo, useEffect, useRef } from 'react';
import { mountFx } from './fxRuntime';
import { useSortable } from '@dnd-kit/sortable';
import { useDroppable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, ArrowUp, ArrowDown, Copy, Trash2 } from 'lucide-react';
import { cn } from '@project/components/lib/utils';
import { BLOCK_MAP, type Block } from './blocks';
import { blockHtml, innerStyle, sectionStyle } from './render';

type Props = {
  block: Block; selected: boolean; preview: boolean;
  onSelect: (id: string) => void; onText: (id: string, path: string, html: string) => void;
  onMove: (id: string, dir: -1 | 1) => void; onDup: (id: string) => void; onDelete: (id: string) => void;
  onPad: (id: string, pad: number) => void; onImage: (id: string, path: string) => void;
};

function styleObj(css: string) {
  const o: Record<string, string> = {};
  css.split(';').forEach(d => { const i = d.indexOf(':'); if (i > 0) o[d.slice(0, i).trim()] = d.slice(i + 1).trim(); });
  return o;
}
const toReact = (o: Record<string, string>) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k.startsWith('--') ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase()), v])) as React.CSSProperties;

const Inner = memo(function Inner({ html }: { html: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? mountFx(ref.current) : undefined), [html]);
  return <div ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
});

export default function CanvasBlock({ block, selected, preview, onSelect, onText, onMove, onDup, onDelete, onPad, onImage }: Props) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: block.id, disabled: preview });
  const startY = useRef(0);
  const startPad = useRef(0);

  const html = blockHtml(block, !preview);
  const resize = (e: React.PointerEvent) => {
    e.preventDefault(); e.stopPropagation();
    startY.current = e.clientY; startPad.current = block.style.pad;
    const move = (ev: PointerEvent) => onPad(block.id, Math.max(0, Math.min(320, Math.round((startPad.current + (ev.clientY - startY.current) / 2) / 4) * 4)));
    const up = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); };
    window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
  };

  return (
    <section
      ref={setNodeRef}
      style={{ ...toReact(styleObj(sectionStyle(block))), transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.4 : 1 }}
      className={cn('group/blk relative', !preview && 'outline-offset-[-2px] hover:outline hover:outline-1 hover:outline-[#5ef0ff80]', selected && !preview && 'outline outline-2 !outline-[#5ef0ff]')}
      onClick={e => {
        if (preview) return;
        onSelect(block.id);
        const im = (e.target as HTMLElement).closest('[data-img]');
        if (im) onImage(block.id, im.getAttribute('data-img')!);
        if ((e.target as HTMLElement).closest('a,button')) e.preventDefault();
      }}
      onBlur={e => {
        const el = (e.target as HTMLElement).closest('[data-f]');
        if (el) onText(block.id, el.getAttribute('data-f')!, el.innerHTML);
      }}
      onSubmit={e => e.preventDefault()}
    >
      <div className="in-w" style={toReact(styleObj(innerStyle(block)))}><Inner html={html} /></div>
      {!preview && (
        <>
          <div className={cn('absolute left-2 top-2 z-20 flex items-center gap-0.5 rounded-lg border border-white/10 bg-[#0d0f16] p-0.5 text-white shadow-xl', selected ? 'flex' : 'hidden group-hover/blk:flex')} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            <button ref={setActivatorNodeRef} {...attributes} {...listeners} className="cursor-grab rounded p-1.5 hover:bg-white/10 active:cursor-grabbing" aria-label="Drag"><GripVertical size={14} /></button>
            <span className="px-1.5 text-[11px] text-white/60">{BLOCK_MAP[block.type]?.label}</span>
            <button onClick={e => { e.stopPropagation(); onMove(block.id, -1); }} className="rounded p-1.5 hover:bg-white/10" aria-label="Move up"><ArrowUp size={14} /></button>
            <button onClick={e => { e.stopPropagation(); onMove(block.id, 1); }} className="rounded p-1.5 hover:bg-white/10" aria-label="Move down"><ArrowDown size={14} /></button>
            <button onClick={e => { e.stopPropagation(); onDup(block.id); }} className="rounded p-1.5 hover:bg-white/10" aria-label="Duplicate"><Copy size={14} /></button>
            <button onClick={e => { e.stopPropagation(); onDelete(block.id); }} className="rounded p-1.5 text-red-300 hover:bg-red-500/20" aria-label="Delete"><Trash2 size={14} /></button>
          </div>
          <div onPointerDown={resize} title="Drag to resize section height"
            className={cn('absolute inset-x-0 bottom-0 z-20 h-2 cursor-ns-resize items-center justify-center', selected ? 'flex' : 'hidden group-hover/blk:flex')}>
            <span className="h-1.5 w-16 rounded-full bg-[#5ef0ff] shadow-[0_0_12px_#5ef0ff]" />
          </div>
        </>
      )}
    </section>
  );
}

export function EndDrop({ empty }: { empty: boolean }) {
  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-end' });
  return (
    <div ref={setNodeRef} className={cn('m-4 grid place-items-center rounded-xl border-2 border-dashed text-sm transition', empty ? 'h-64' : 'h-20', isOver ? 'border-[#5ef0ff] bg-[#5ef0ff14] text-[#5ef0ff]' : 'border-white/15 text-white/40')} style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
      {empty ? 'Drag sections here to start building' : 'Drop here to add at the end'}
    </div>
  );
}
