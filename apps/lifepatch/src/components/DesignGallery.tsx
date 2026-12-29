import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Copy, Download, ExternalLink, Check, Maximize2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { DESIGN_TEMPLATES, DESIGN_CATEGORIES, buildDoc, type DesignTemplate } from './designTemplates';

function Preview({ t, scale = 0.5, height = 220 }: { t: DesignTemplate; scale?: number; height?: number }) {
  return (
    <div className="relative w-full overflow-hidden bg-muted" style={{ height }}>
      <iframe
        title={t.name}
        srcDoc={buildDoc(t)}
        sandbox="allow-scripts"
        loading="lazy"
        className="absolute left-0 top-0 border-0 origin-top-left"
        style={{ width: `${100 / scale}%`, height: height / scale, transform: `scale(${scale})` }}
      />
    </div>
  );
}

function CodeTabs({ t }: { t: DesignTemplate }) {
  const [tab, setTab] = useState<'full' | 'html' | 'css'>('full');
  const [copied, setCopied] = useState(false);
  const code = tab === 'html' ? t.html : tab === 'css' ? t.css : buildDoc(t);
  const copy = async () => { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const download = () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([buildDoc(t)], { type: 'text/html' }));
    a.download = `${t.id}.html`; a.click();
  };
  const openTab = () => window.open(URL.createObjectURL(new Blob([buildDoc(t)], { type: 'text/html' })), '_blank');
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {(['full', 'html', 'css'] as const).map(k => (
          <button key={k} onClick={() => setTab(k)} className={`px-3 py-1 rounded-md text-xs font-medium ${tab === k ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>{k === 'full' ? 'Full page' : k.toUpperCase()}</button>
        ))}
        <div className="ml-auto flex gap-2">
          <button onClick={copy} className="flex items-center gap-1 px-3 py-1 rounded-md text-xs bg-muted hover:bg-muted/70">{copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}{copied ? 'Copied' : 'Copy'}</button>
          <button onClick={download} className="flex items-center gap-1 px-3 py-1 rounded-md text-xs bg-muted hover:bg-muted/70"><Download className="w-3 h-3" />.html</button>
          <button onClick={openTab} className="flex items-center gap-1 px-3 py-1 rounded-md text-xs bg-muted hover:bg-muted/70"><ExternalLink className="w-3 h-3" />Open</button>
        </div>
      </div>
      <pre className="max-h-56 overflow-auto rounded-lg bg-muted p-3 text-[11px] font-mono whitespace-pre-wrap break-all">{code}</pre>
    </div>
  );
}

export default function DesignGallery() {
  const [cat, setCat] = useState<string>('All');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<DesignTemplate | null>(null);
  const list = useMemo(() => DESIGN_TEMPLATES.filter(t =>
    (cat === 'All' || t.category === cat) &&
    (t.name + t.description).toLowerCase().includes(q.toLowerCase())), [cat, q]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="relative flex-1 min-w-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={`Search ${DESIGN_TEMPLATES.length} animated templates…`} className="w-full pl-9 pr-3 py-2 rounded-lg bg-card border border-border text-sm" />
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {['All', ...DESIGN_CATEGORIES].map(c => {
          const n = c === 'All' ? DESIGN_TEMPLATES.length : DESIGN_TEMPLATES.filter(t => t.category === c).length;
          return <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${cat === c ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground'}`}>{c} <span className="opacity-60">{n}</span></button>;
        })}
      </div>
      {list.length === 0 && <p className="text-sm text-muted-foreground text-center py-10">No templates match “{q}”.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((t, i) => (
          <motion.button key={t.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i * 0.04, 0.4) }}
            onClick={() => setOpen(t)} className="group text-left rounded-xl border border-border bg-card overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition">
            <div className="pointer-events-none"><Preview t={t} /></div>
            <div className="p-3 flex items-start gap-2">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2"><span className="font-semibold text-sm truncate">{t.name}</span><span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary shrink-0">{t.category}</span></div>
                <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">{t.description}</p>
              </div>
              <Maximize2 className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition shrink-0" />
            </div>
          </motion.button>
        ))}
      </div>
      <Dialog open={!!open} onOpenChange={o => !o && setOpen(null)}>
        <DialogContent className="max-w-4xl w-[95vw] max-h-[92vh] overflow-y-auto">
          {open && <>
            <DialogHeader><DialogTitle>{open.name}</DialogTitle><p className="text-sm text-muted-foreground">{open.description} Interactive — try hovering and clicking.</p></DialogHeader>
            <div className="rounded-lg overflow-hidden border border-border"><Preview t={open} scale={0.8} height={open.height ? Math.round(open.height * 0.8) : 340} /></div>
            <CodeTabs t={open} />
          </>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
