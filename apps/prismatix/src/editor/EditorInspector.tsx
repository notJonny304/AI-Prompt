import { useEffect, useState } from 'react';
import { AlignLeft, AlignCenter, AlignRight, ArrowUp, ArrowDown, Copy, Trash2, CornerLeftUp, Pencil, Bold, Italic, Underline, ImageUp, Paintbrush } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

export type SelInfo = { tag: string; isImg: boolean; src: string; href: string | null; color: string; bg: string; fontSize: number; fontWeight: number; pad: number; radius: number; align: string; opacity: number; width: number; hasText: boolean; text: string };
type Props = { sel: SelInfo | null; send: (cmd: string, value?: unknown) => void; onImage: (m: 'insert' | 'replace' | 'bg') => void; uploading: boolean };

const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
  <div className="space-y-1.5"><div className="text-[11px] uppercase tracking-wider text-muted-foreground">{label}</div>{children}</div>
);
const Btn = ({ onClick, title, children, danger }: { onClick: () => void; title: string; children: React.ReactNode; danger?: boolean }) => (
  <button onClick={onClick} title={title} aria-label={title} className={cn('grid h-8 place-items-center rounded-md border border-border hover:bg-accent', danger && 'text-destructive')}>{children}</button>
);

function Slider({ label, value, min, max, unit = 'px', onChange }: { label: string; value: number; min: number; max: number; unit?: string; onChange: (v: number) => void }) {
  const [v, setV] = useState(value);
  useEffect(() => setV(value), [value]);
  return (
    <Row label={`${label} · ${Math.round(v * 100) / 100}${unit}`}>
      <input type="range" min={min} max={max} step={unit ? 1 : 0.05} value={v} onChange={e => { setV(+e.target.value); onChange(+e.target.value); }} className="w-full accent-[hsl(var(--primary))]" />
    </Row>
  );
}

function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <Row label={label}>
      <label className="flex items-center gap-2 rounded-md border border-border px-2 py-1.5">
        <input type="color" value={value || '#000000'} onChange={e => onChange(e.target.value)} className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent" />
        <span className="font-mono text-xs text-muted-foreground">{value || 'transparent'}</span>
      </label>
    </Row>
  );
}

export default function EditorInspector({ sel, send, onImage, uploading }: Props) {
  const style = (prop: string, value: string) => send('style', { prop, value });
  if (!sel) return (
    <aside className="hidden w-64 shrink-0 border-l border-border p-4 text-sm text-muted-foreground md:block">
      <Paintbrush className="mb-3 text-primary" size={20} />
      Click anything on the page to change its text, colors, size, spacing or image. Drag elements from the left to add them.
    </aside>
  );
  return (
    <aside className="max-h-[40vh] w-full shrink-0 space-y-4 overflow-y-auto border-t border-border p-4 md:max-h-none md:w-64 md:border-l md:border-t-0">
      <div className="flex items-center justify-between"><span className="rounded bg-primary/15 px-2 py-0.5 font-mono text-xs text-primary">&lt;{sel.tag}&gt;</span><span className="text-xs text-muted-foreground">{sel.width}px wide</span></div>
      <div className="grid grid-cols-6 gap-1">
        <Btn onClick={() => send('parent')} title="Select parent"><CornerLeftUp size={14} /></Btn>
        <Btn onClick={() => send('up')} title="Move up"><ArrowUp size={14} /></Btn>
        <Btn onClick={() => send('down')} title="Move down"><ArrowDown size={14} /></Btn>
        <Btn onClick={() => send('duplicate')} title="Duplicate"><Copy size={14} /></Btn>
        <Btn onClick={() => send('edit')} title="Edit text"><Pencil size={14} /></Btn>
        <Btn onClick={() => send('delete')} title="Delete" danger><Trash2 size={14} /></Btn>
      </div>
      {sel.isImg ? (
        <Row label="Image">
          <button onClick={() => onImage('replace')} disabled={uploading} className="flex w-full items-center justify-center gap-2 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground"><ImageUp size={14} /> {uploading ? 'Uploading…' : 'Upload new image'}</button>
          <input defaultValue={sel.src.startsWith('data:') ? '' : sel.src} key={sel.src} placeholder="…or paste an image URL" onKeyDown={e => { if (e.key === 'Enter') send('attr', { name: 'src', value: (e.target as HTMLInputElement).value }); }} className="w-full rounded-md border border-border bg-transparent px-2 py-1.5 text-xs" />
        </Row>
      ) : (
        <>
          {sel.hasText && (
            <Row label="Text">
              <div className="grid grid-cols-6 gap-1">
                <Btn onClick={() => send('format', { name: 'bold' })} title="Bold"><Bold size={14} /></Btn>
                <Btn onClick={() => send('format', { name: 'italic' })} title="Italic"><Italic size={14} /></Btn>
                <Btn onClick={() => send('format', { name: 'underline' })} title="Underline"><Underline size={14} /></Btn>
                {([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([a, I]) => <Btn key={a} onClick={() => style('text-align', a)} title={`Align ${a}`}><I size={14} /></Btn>)}
              </div>
            </Row>
          )}
          <Color label="Text color" value={sel.color} onChange={v => style('color', v)} />
          <Slider label="Text size" value={sel.fontSize} min={8} max={160} onChange={v => style('font-size', v + 'px')} />
          <Row label="Weight">
            <select value={String(Math.round(sel.fontWeight / 100) * 100)} onChange={e => style('font-weight', e.target.value)} className="w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm">
              {[300, 400, 500, 600, 700, 800, 900].map(w => <option key={w} value={w}>{w}</option>)}
            </select>
          </Row>
          <Color label="Background" value={sel.bg} onChange={v => style('background', v)} />
          <button onClick={() => onImage('bg')} disabled={uploading} className="flex w-full items-center justify-center gap-2 rounded-md border border-border px-3 py-2 text-xs"><ImageUp size={13} /> Background image</button>
        </>
      )}
      {sel.href !== null && (
        <Row label="Link goes to">
          <input defaultValue={sel.href} key={sel.href} placeholder="https://…" onBlur={e => send('attr', { name: 'href', value: e.target.value })} className="w-full rounded-md border border-border bg-transparent px-2 py-1.5 text-xs" />
        </Row>
      )}
      <Slider label="Padding" value={sel.pad} min={0} max={200} onChange={v => style('padding', v + 'px')} />
      <Slider label="Corner radius" value={sel.radius} min={0} max={80} onChange={v => style('border-radius', v + 'px')} />
      <Slider label="Opacity" value={sel.opacity} min={0} max={1} unit="" onChange={v => style('opacity', String(v))} />
    </aside>
  );
}
