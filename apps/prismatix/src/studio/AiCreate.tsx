import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { aiCreate } from '../functions/aiCreate.functions';
import { generateFreeImage } from '../lib/freeImage';
import { buildScene, artShade, type AiPlan, type ElementChoice } from './aiBuild';
import { OPTIONS, pickLook, inferFontStyle, type Choices, type Look } from './aiStyle';
import { decorateDoc, docStyle, type DocStyle } from './aiDoc';
import { ELEMENT_CATS } from './elements';
import type { Scene } from './types';

const TONES = ['Any style', 'Bold and modern', 'Elegant and minimal', 'Fancy and luxurious', 'Vintage and nostalgic', 'Editorial and fashion', 'Futuristic and sci-fi', 'Playful and colorful', 'Corporate and clear', 'Cinematic and dark', 'Academic'];
const NOUN = { slides: 'slideshow', video: 'video', poster: 'poster', doc: 'document' };
export type AiResult = { title: string; scenes: Scene[]; html: string; append: boolean; style?: DocStyle };
type Props = { kind: keyof typeof NOUN; lookKey?: string; W?: number; H?: number; className?: string; existingContent?: string; onApply: (r: AiResult) => void };

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Appended pages keep the look already used in this project. */
const lookFor = (key: string | undefined, append: boolean, choices: Choices): Look => {
  const store = `pmx-ai-look:${key}`;
  if (append && key) { try { const saved = localStorage.getItem(store); if (saved) return JSON.parse(saved) as Look; } catch { /* pick again */ } }
  const look = pickLook(choices);
  if (key) localStorage.setItem(store, JSON.stringify(look));
  return look;
};

export default function AiCreate({ kind, lookKey, W = 1600, H = 900, className, existingContent, onApply }: Props) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState(TONES[0]);
  const [count, setCount] = useState(kind === 'doc' ? 600 : kind === 'video' ? 6 : 8);
  const [art, setArt] = useState(false);
  const [append, setAppend] = useState(false);
  const [editExisting, setEditExisting] = useState(!!existingContent);
  const [step, setStep] = useState('');
  const [choices, setChoices] = useState({ colors: '', fonts: '', background: '', motion: '' });
  const [elements, setElements] = useState<ElementChoice>({ amount: 'few', theme: '' });
  const { upload } = useUpload();

  const run = async (e: React.FormEvent) => {
    e.preventDefault();
    setStep('Planning…');
    try {
      const style = tone === TONES[0] ? '' : tone;
      const fontStyle = choices.fonts || inferFontStyle(prompt, style);
      const res = await aiCreate({ data: { kind, prompt, existingContent: editExisting ? existingContent : undefined, tone: style, fontStyle, count: kind === 'poster' ? 1 : count, theme: elements.theme || undefined } });
      const chosen: Choices = { ...choices, fonts: fontStyle, tone: style };
      const plan = JSON.parse(res.json);
      if (kind === 'doc') {
        const look = pickLook(chosen), doc = docStyle(chosen);
        doc.font = look.fonts.body;
        onApply({ title: plan.title, html: decorateDoc(plan.html ?? '', plan.elements ?? [], look, doc, elements), scenes: [], append, style: doc });
      }
      else {
        const p = plan as AiPlan;
        if (!p.pages?.length) throw new Error('The AI returned nothing usable. Try again.');
        const look = lookFor(lookKey, append, chosen);
        const scenes = p.pages.map((pg, i) => buildScene(p, pg, i, W, H, kind, look, elements));
        if (art) {
          // Artwork for up to four pages, to keep waits and image costs down.
          const picks = [...new Set([0, Math.floor(p.pages.length / 3), Math.floor((2 * p.pages.length) / 3), p.pages.length - 1])];
          for (const [n, i] of picks.entries()) {
            setStep(`Painting artwork ${n + 1} of ${picks.length}…`);
            try {
              const img = await generateFreeImage({ prompt: p.pages[i].image || prompt, style: style || undefined, aspect: W > H ? '16:9' : '9:16' });
              const { url } = await upload(await (await fetch(img.images[0])).blob(), 'ai-art.png');
              scenes[i] = { ...scenes[i], bgImg: url, shade: artShade(look) };
            } catch (err) { toast.error(err instanceof Error ? err.message : 'Artwork failed'); break; }
          }
        }
        onApply({ title: p.title, scenes, html: '', append });
      }
      setOpen(false); toast.success(`Your ${NOUN[kind]} is ready. Undo brings back the old one.`);
    } catch (err) { toast.error(err instanceof Error ? err.message : 'Generation failed'); }
    setStep('');
  };
  const field = 'h-9 rounded-lg border border-border bg-background px-2 text-sm';
  const choose = (key: keyof typeof choices, label: string) => (
    <label className="grid gap-1 text-xs text-muted-foreground">{label}
      <select value={choices[key]} onChange={e => setChoices({ ...choices, [key]: e.target.value })} className={`${field} text-foreground`}>
        <option value="">Surprise me</option>{OPTIONS[key].map(o => <option key={o} value={o}>{cap(o)}</option>)}</select></label>
  );

  return (
    <>
      <button onClick={() => setOpen(true)} className={className ?? 'inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-fuchsia-500 px-3 py-1.5 text-sm font-semibold text-white shadow-lg transition hover:scale-105'}>
        <Sparkles size={14} /> AI {NOUN[kind]}
      </button>
      <Dialog open={open} onOpenChange={o => !step && setOpen(o)}>
        <DialogContent className="max-h-[90dvh] max-w-lg overflow-y-auto">
          <DialogHeader><DialogTitle>{editExisting && existingContent ? 'Edit this ' : 'Generate a '}{NOUN[kind]}</DialogTitle><DialogDescription>{editExisting && existingContent ? 'Tell AI what to change. It will use your saved project as the starting point.' : 'Describe it, then edit anything you like.'}</DialogDescription></DialogHeader>
          <form onSubmit={run} className="space-y-3">
            <textarea value={prompt} onChange={e => setPrompt(e.target.value)} required minLength={3} rows={4} aria-label="Description" placeholder="Topic, audience, key points…" className="w-full rounded-lg border border-border bg-background p-3 text-sm" />
            {existingContent && <label className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-xs"><input type="checkbox" checked={editExisting} onChange={e => setEditExisting(e.target.checked)} /> Use the current project as the starting point</label>}
            <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 p-2">
              <div className="min-w-0"><p className="text-xs font-medium">Find images for this theme</p><p className="text-[10px] text-muted-foreground">Search Google Images using your prompt, then insert chosen images with the image tool.</p></div>
              <a href={`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(prompt.trim() || (kind === 'poster' ? 'poster design inspiration' : kind === 'slides' ? 'presentation visual inspiration' : 'creative visual inspiration'))}`} target="_blank" rel="noreferrer" className="shrink-0 rounded-md border border-border px-2.5 py-1.5 text-xs font-medium hover:bg-accent">Google Images ↗</a>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select value={tone} onChange={e => setTone(e.target.value)} className={field} aria-label="Style">{TONES.map(t => <option key={t}>{t}</option>)}</select>
              {kind !== 'poster' && <select value={count} onChange={e => setCount(+e.target.value)} className={field} aria-label="Length">
                {(kind === 'doc' ? [300, 600, 1200, 2000] : [4, 6, 8, 10, 12]).map(n => <option key={n} value={n}>{n} {kind === 'doc' ? 'words' : kind === 'video' ? 'scenes' : 'slides'}</option>)}</select>}
            </div>
            <details className="rounded-lg border border-border p-2">
              <summary className="cursor-pointer text-sm font-medium">Customize look and elements</summary>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {choose('colors', 'Colors')}{choose('fonts', 'Fonts')}
                {kind !== 'doc' && <>{choose('background', 'Background')}{choose('motion', 'Animation')}</>}
                <label className="grid gap-1 text-xs text-muted-foreground">Elements
                  <select value={elements.amount} onChange={e => setElements({ ...elements, amount: e.target.value as ElementChoice['amount'] })} className={`${field} text-foreground`}>
                    <option value="none">None</option><option value="few">A few</option><option value="lots">Lots</option></select></label>
                <label className="grid gap-1 text-xs text-muted-foreground">Element theme
                  <select value={elements.theme} disabled={elements.amount === 'none'} onChange={e => setElements({ ...elements, theme: e.target.value })} className={`${field} text-foreground disabled:opacity-50`}>
                    <option value="">Match the topic</option>{ELEMENT_CATS.filter(c => c !== 'Faces & Hands').map(c => <option key={c}>{c}</option>)}</select></label>
              </div>
            </details>
            {kind !== 'doc' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={art} onChange={e => setArt(e.target.checked)} /> Add AI artwork backgrounds (slower)</label>}
            {kind !== 'poster' && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={append} onChange={e => setAppend(e.target.checked)} /> Add to the end instead of replacing</label>}
            <button disabled={!!step} className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-70">
              {step ? <><Loader2 size={15} className="animate-spin" /> {step}</> : <><Sparkles size={15} /> Generate</>}</button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
