import { createPortal } from 'react-dom';
import { useState } from 'react';
import { Monitor, Tablet, Smartphone, Copy, Download, ExternalLink, X, Check, Wand2, RotateCcw } from 'lucide-react';
import VisualEditor from '../editor/VisualEditor';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import { saveSiteToDrive } from '../lib/drive';

const DEVICES = [
  { id: 'desktop', icon: Monitor, w: '100%' },
  { id: 'tablet', icon: Tablet, w: '820px' },
  { id: 'mobile', icon: Smartphone, w: '390px' },
] as const;

export function downloadHtml(html: string, name: string) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }));
  a.download = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function openInTab(html: string) {
  window.open(URL.createObjectURL(new Blob([html], { type: 'text/html' })), '_blank');
}

export default function Viewer({ name, html: original, onClose, storageKey, onSave }: { name: string; html: string; onClose: () => void; storageKey?: string; onSave?: (html: string) => void }) {
  const [html, setHtml] = useState(() => (storageKey && localStorage.getItem(storageKey)) || original);
  const [editing, setEditing] = useState(false);
  const edited = html !== original;
  const saveEdit = (h: string) => { setHtml(h); if (onSave) return onSave(h); if (storageKey) { try { saveSiteToDrive(storageKey, name, h); } catch { /* drive full */ } try { localStorage.setItem(storageKey, h); } catch { toast.error('Saved for this session only (browser storage is full)'); } } };
  const reset = () => { setHtml(original); if (storageKey) localStorage.removeItem(storageKey); toast.success('Back to the original template'); };
  const [device, setDevice] = useState<(typeof DEVICES)[number]['id']>('desktop');
  const [code, setCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(html); setCopied(true); toast.success('Code copied'); setTimeout(() => setCopied(false), 1500); };
  const w = DEVICES.find(d => d.id === device)!.w;
  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-background/95 backdrop-blur-md">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
        <button onClick={onClose} className="rounded-lg p-2 hover:bg-accent" aria-label="Close"><X size={18} /></button>
        <span className="mr-auto min-w-0 truncate font-semibold">{name}</span>
        <div className="flex rounded-lg border border-border p-0.5">
          {DEVICES.map(d => <button key={d.id} onClick={() => { setDevice(d.id); setCode(false); }} className={cn('rounded-md p-1.5', device === d.id && !code ? 'bg-accent text-primary' : 'text-muted-foreground')} aria-label={d.id}><d.icon size={16} /></button>)}
        </div>
        {edited && <button onClick={reset} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm"><RotateCcw size={14} /> Reset</button>}
        <button onClick={() => setEditing(true)} className="prism-border inline-flex items-center gap-1.5 rounded-lg bg-card px-3 py-1.5 text-sm font-semibold"><Wand2 size={14} className="text-primary" /> Edit visually</button>
        <button onClick={() => setCode(c => !c)} className={cn('rounded-lg border border-border px-3 py-1.5 text-sm', code && 'bg-accent text-primary')}>&lt;/&gt; Code</button>
        <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm">{copied ? <Check size={14} /> : <Copy size={14} />} Copy</button>
        <button onClick={() => downloadHtml(html, name)} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm"><Download size={14} /> Download</button>
        <button onClick={() => openInTab(html)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground"><ExternalLink size={14} /> Open</button>
      </div>
      <div className="flex flex-1 justify-center overflow-hidden bg-[hsl(var(--well))] p-3">
        {code ? (
          <pre className="h-full w-full overflow-auto rounded-xl border border-border bg-card p-4 font-mono text-xs leading-relaxed text-muted-foreground">{html}</pre>
        ) : (
          <iframe key={html.length} title={name} srcDoc={html} sandbox="allow-scripts allow-forms allow-modals" className="h-full rounded-xl border border-border bg-white transition-all duration-500" style={{ width: w, maxWidth: '100%' }} />
        )}
      </div>
      {editing && <VisualEditor name={name} html={html} onClose={() => setEditing(false)} onSave={saveEdit} />}
    </div>
  , document.body);
}
