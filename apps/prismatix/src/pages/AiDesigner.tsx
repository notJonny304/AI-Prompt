import { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { motion } from 'framer-motion';
import { Sparkles, Wand2, MousePointer2, Copy, Download, ExternalLink, Check, Send, Undo2, Zap } from 'lucide-react';
import { toast } from 'sonner';
import { aiGenerateSite } from '../functions/aiGenerateSite.functions';
import { dataKey } from '../lib/drive';
import { cn } from '@project/components/lib/utils';
import { generateSite } from '../builder/generator';
import { exportPage } from '../builder/render';
import { fromPage } from '../builder/store';
import { drive } from '../lib/drive';
import { downloadHtml, openInTab } from '../components/Viewer';
import VisualEditor from '../editor/VisualEditor';
import CodeRunner from '../components/CodeRunner';

const EXAMPLES = [
  'A dark, sleek AI startup called Orbit with a particle hero, pricing and FAQ',
  'A cozy coffee shop named Bean There with warm colors, a menu and a map section',
  'A neon cyberpunk music festival called Voltage with a countdown and ticket tiers',
  'A minimal portfolio for a photographer with a masonry gallery and custom cursor',
  'A luxury black-and-gold restaurant called Aurum with reservations',
  'A playful pastel kids coding school with bouncy animations',
];

export default function AiDesigner() {
  const nav = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [edit, setEdit] = useState('');
  const [busy, setBusy] = useState(false);
  const [live, setLive] = useState('');
  const [versions, setVersions] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [driveProjectId, setDriveProjectId] = useState<string | null>(null);
  const codeRef = useRef<HTMLPreElement>(null);
  const html = versions[versions.length - 1] ?? '';

  useEffect(() => { codeRef.current?.scrollTo({ top: codeRef.current.scrollHeight }); }, [live]);

  const run = async (text: string, current?: string) => {
    if (text.trim().length < 3) { toast.error('Describe the website you want first'); return; }
    setBusy(true); setLive('');
    try {
      const { html: out } = await aiGenerateSite({ data: { prompt: text, currentHtml: current } });
      setLive(out);
      setView('preview');
      const normalized = out.trim();
      if (!normalized.toLowerCase().startsWith('<!doctype html') || !normalized.toLowerCase().includes('</html>')) throw new Error('The AI returned an incomplete website. Your previous version is still safe. Please retry.');
      setVersions(v => [...v, normalized]);
      const existingId = driveProjectId;
      if (existingId) {
        localStorage.setItem(dataKey(existingId), JSON.stringify({ title: 'AI Website', html: normalized }));
        drive.touch(existingId, 'AI Website');
      } else {
        const project = drive.create('website', { title: 'AI Website', html: normalized }, 'AI Website');
        setDriveProjectId(project.id);
      }
      toast.success('Website generated and saved to Prismatix Drive.');
      setEdit('');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Generation failed, please try again');
    } finally { setBusy(false); }
  };

  const quick = () => {
    const { page } = generateSite(prompt || EXAMPLES[0]);
    const p = drive.create('website', fromPage(page), page.title);
    nav({ href: `/builder?p=${p.id}` });
  };
  const copy = async () => { await navigator.clipboard.writeText(html); setCopied(true); toast.success('Code copied'); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs text-muted-foreground"><Sparkles size={12} className="text-primary" /> AI Designer · powered by OpenAI</span>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">Describe it. <span className="prism-text">Get a website.</span></h1>
        <p className="mt-3 text-muted-foreground">Tell the AI what you want: the kind of site, a name, the mood, colors, sections and effects. It writes the full code, then you can ask for changes.</p>
      </div>
      <div className="prism-border mx-auto mt-8 max-w-3xl rounded-2xl bg-card p-3">
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) run(prompt); }} rows={3}
          placeholder="e.g. A sleek dark landing page for a startup called Nova with a blue accent, glowing cursor, pricing and FAQ"
          className="w-full resize-none bg-transparent p-2 text-base outline-none placeholder:text-muted-foreground" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button onClick={quick} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground" title="Instant, editable section by section in the builder"><Zap size={12} /> Quick build in the builder instead</button>
          <button onClick={() => run(prompt)} disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-60"><Wand2 size={16} /> {busy ? 'Designing…' : 'Generate with AI'}</button>
        </div>
      </div>
      <div className="mx-auto mt-4 flex max-w-3xl flex-wrap justify-center gap-2">
        {EXAMPLES.map(e => <button key={e} disabled={busy} onClick={() => { setPrompt(e); run(e); }} className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground">{e}</button>)}
      </div>

      {busy && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-10 overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-center gap-2 border-b border-border px-4 py-2 text-xs text-muted-foreground"><span className="h-2 w-2 animate-pulse rounded-full bg-primary" /> Writing code… {Math.round(live.length / 1024)} KB</div>
          <pre ref={codeRef} className="h-72 overflow-auto p-4 font-mono text-[11px] leading-relaxed text-muted-foreground">{live || 'Thinking about your design…'}</pre>
        </motion.div>
      )}

      {html && !busy && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-10">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="mr-auto text-sm text-muted-foreground">Version {versions.length}</span>
            {versions.length > 1 && <button onClick={() => setVersions(v => v.slice(0, -1))} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent"><Undo2 size={14} /> Previous version</button>}
            <button onClick={copy} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent">{copied ? <Check size={14} /> : <Copy size={14} />} Copy code</button>
            <button onClick={() => downloadHtml(html, 'ai-website')} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent"><Download size={14} /> Download</button>
            <button onClick={() => setEditing(true)} className="prism-border inline-flex items-center gap-1.5 rounded-lg bg-card px-3 py-1.5 text-sm font-semibold"><Wand2 size={14} className="text-primary" /> Edit visually</button>
            <button onClick={() => openInTab(html)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground"><ExternalLink size={14} /> Open full screen</button>
          </div>
          <div className="mb-3 flex w-fit rounded-xl border border-border bg-card p-1">
            {(['preview', 'code'] as const).map(v => <button key={v} onClick={() => setView(v)} className={cn('rounded-lg px-4 py-1.5 text-sm font-medium transition-colors', view === v ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}>{v === 'preview' ? 'Preview' : '</> Code runner'}</button>)}
          </div>
          {view === 'preview' ? (
            <div className="overflow-hidden rounded-2xl border border-border">
              <iframe title="Generated site" srcDoc={html} sandbox="allow-scripts allow-forms" className="h-[75vh] w-full bg-white" />
            </div>
          ) : <CodeRunner html={html} onSave={h => setVersions(v => [...v, h])} />}
          <form onSubmit={e => { e.preventDefault(); run(edit, html); }} className="prism-border mt-4 flex items-center gap-2 rounded-2xl bg-card p-2">
            <input value={edit} onChange={e => setEdit(e.target.value)} placeholder="Ask for changes: “make the hero purple”, “add a team section”, “more animation”…" className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm outline-none" />
            <button disabled={!edit.trim()} className={cn('inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground', !edit.trim() && 'opacity-50')}><Send size={14} /> Apply</button>
          </form>
          <p className="mt-3 text-center text-xs text-muted-foreground"><MousePointer2 size={12} className="mr-1 inline" />Prefer dragging sections around? Use “Quick build in the builder” above.</p>
        </motion.div>
      )}
      {editing && <VisualEditor name="AI website" html={html} onClose={() => setEditing(false)} onSave={h => { setVersions(v => [...v, h]); setEditing(false); }} />}
    </div>
  );
}
