import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { X, Save, Eye, MousePointer2, Monitor, Tablet, Smartphone, Upload, Heading, Type, RectangleHorizontal, Image as ImageIcon, List, Quote, LayoutGrid, Square, Minus, MoveVertical, Youtube, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { cn } from '@project/components/lib/utils';
import { prepareForEditor, type EditorKind } from './runtime';
import EditorInspector, { type SelInfo } from './EditorInspector';
import { downloadHtml } from '../components/Viewer';

const PALETTE: { kind: EditorKind; label: string; icon: typeof Type }[] = [
  { kind: 'text', label: 'Text box', icon: Type }, { kind: 'heading', label: 'Heading', icon: Heading },
  { kind: 'button', label: 'Button', icon: RectangleHorizontal }, { kind: 'image', label: 'Image', icon: ImageIcon },
  { kind: 'list', label: 'List', icon: List }, { kind: 'quote', label: 'Quote', icon: Quote },
  { kind: 'cards', label: 'Cards', icon: LayoutGrid }, { kind: 'section', label: 'Section', icon: Square },
  { kind: 'divider', label: 'Divider', icon: Minus }, { kind: 'spacer', label: 'Spacer', icon: MoveVertical },
  { kind: 'video', label: 'Video', icon: Youtube },
];
const WIDTHS = { desktop: '100%', tablet: '820px', mobile: '390px' } as const;

type Props = { name: string; html: string; onClose: () => void; onSave: (html: string) => void };

export default function VisualEditor({ name, html, onClose, onSave }: Props) {
  const frame = useRef<HTMLIFrameElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadMode = useRef<'insert' | 'replace' | 'bg'>('insert');
  const pending = useRef(new Map<string, (h: string) => void>());
  const { upload, isUploading } = useUpload();
  const [sel, setSel] = useState<SelInfo | null>(null);
  const [edit, setEdit] = useState(true);
  const [dirty, setDirty] = useState(false);
  const [device, setDevice] = useState<keyof typeof WIDTHS>('desktop');
  const src = useMemo(() => prepareForEditor(html), [html]);

  const send = useCallback((cmd: string, value?: unknown) => frame.current?.contentWindow?.postMessage({ __pmxCmd: 1, cmd, value }, '*'), []);
  const pickFile = (mode: 'insert' | 'replace' | 'bg') => { uploadMode.current = mode; fileRef.current?.click(); };

  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data?.__pmx) return;
      const d = e.data;
      if (d.type === 'select') setSel(d.info);
      if (d.type === 'changed') setDirty(true);
      if (d.type === 'replaceImage') pickFile('replace');
      if (d.type === 'html') { pending.current.get(d.id)?.(d.html); pending.current.delete(d.id); }
      if (d.type === 'ready') send('mode', edit);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, [send, edit]);

  const exportHtml = () => new Promise<string>(res => {
    const id = Math.random().toString(36).slice(2);
    pending.current.set(id, res);
    frame.current?.contentWindow?.postMessage({ __pmxCmd: 1, cmd: 'export', id }, '*');
  });
  const save = async () => { onSave(await exportHtml()); setDirty(false); toast.success('Changes saved'); };
  const dl = async () => downloadHtml(await exportHtml(), name);

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = '';
    if (!f) return;
    try {
      const { url } = await upload(f);
      if (uploadMode.current === 'replace') send('attr', { name: 'src', value: url });
      else if (uploadMode.current === 'bg') send('bgimage', url);
      else send('insert', { kind: 'image', src: url });
      toast.success('Image added');
    } catch { toast.error('Upload failed, please try a smaller image'); }
  };
  const close = () => { if (dirty && !confirmLeave()) return; onClose(); };

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-background">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <button onClick={close} className="rounded-lg p-2 hover:bg-accent" aria-label="Close"><X size={18} /></button>
        <span className="mr-auto min-w-0 truncate text-sm font-semibold">Editing {name}{dirty && <span className="ml-2 text-xs font-normal text-muted-foreground">· unsaved</span>}</span>
        <div className="flex rounded-lg border border-border p-0.5">
          <button onClick={() => { setEdit(true); send('mode', true); }} className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs', edit ? 'bg-accent text-primary' : 'text-muted-foreground')}><MousePointer2 size={13} /> Edit</button>
          <button onClick={() => { setEdit(false); send('mode', false); }} className={cn('inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs', !edit ? 'bg-accent text-primary' : 'text-muted-foreground')}><Eye size={13} /> Preview</button>
        </div>
        <div className="hidden rounded-lg border border-border p-0.5 sm:flex">
          {([['desktop', Monitor], ['tablet', Tablet], ['mobile', Smartphone]] as const).map(([d, I]) => <button key={d} onClick={() => setDevice(d)} className={cn('rounded-md p-1.5', device === d ? 'bg-accent text-primary' : 'text-muted-foreground')} aria-label={d}><I size={15} /></button>)}
        </div>
        <button onClick={dl} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm"><Download size={14} /> Download</button>
        <button onClick={save} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground"><Save size={14} /> Save</button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <aside className="flex shrink-0 gap-2 overflow-x-auto border-b border-border p-2 md:w-48 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-3">
          <p className="hidden text-[11px] uppercase tracking-wider text-muted-foreground md:block">Drag onto the page</p>
          <div className="flex gap-2 md:grid md:grid-cols-2">
            {PALETTE.map(p => (
              <button key={p.kind} draggable onDragStart={e => e.dataTransfer.setData('text/plain', `pmx:${p.kind}`)} onClick={() => p.kind === 'image' ? pickFile('insert') : send('insert', { kind: p.kind })}
                className="flex shrink-0 cursor-grab flex-col items-center gap-1 rounded-lg border border-border bg-card px-2 py-2.5 text-[11px] hover:border-primary/60 active:cursor-grabbing">
                <p.icon size={16} className="text-primary" />{p.label}
              </button>
            ))}
          </div>
          <button onClick={() => pickFile('insert')} disabled={isUploading} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary/15 px-3 py-2 text-xs font-medium text-primary"><Upload size={13} /> {isUploading ? 'Uploading…' : 'Import image'}</button>
          <p className="hidden text-[11px] leading-relaxed text-muted-foreground md:block">Click to select. Double-click text to type. Drag the purple tag to move things. Delete key removes.</p>
        </aside>
        <div className="flex min-h-0 flex-1 justify-center overflow-hidden bg-[hsl(var(--well))] p-2">
          <iframe ref={frame} title={name} srcDoc={src} sandbox="allow-scripts allow-forms" className="h-full rounded-lg bg-white transition-all" style={{ width: WIDTHS[device], maxWidth: '100%' }} />
        </div>
        <EditorInspector sel={sel} send={send} onImage={pickFile} uploading={isUploading} />
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFile} />
    </div>
  );
}

function confirmLeave() {
  return window.confirm('You have unsaved changes. Leave without saving?');
}
