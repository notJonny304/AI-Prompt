import { useState } from 'react';
import { Copy, Loader2, Sparkles, WandSparkles } from 'lucide-react';
import { toast } from 'sonner';
import { aiCreative } from '../../functions/aiCreative.functions';

type Mode = 'critic' | 'brand' | 'svg' | 'director';
const CONFIG: Record<Mode, { title: string; hint: string; placeholder: string; button: string }> = {
  critic: { title: 'AI Design Critic', hint: 'Get expert feedback on layout, visual hierarchy, color, typography, accessibility and polish.', placeholder: 'Describe your design, paste its copy, or explain what you are building…', button: 'Review my design' },
  brand: { title: 'AI Brand Kit Studio', hint: 'Turn a rough idea into a coherent brand direction, palette, typography and visual language.', placeholder: 'A sustainable outdoor gear brand for urban hikers…', button: 'Build my brand kit' },
  svg: { title: 'AI SVG Illustrator', hint: 'Generate original, editable vector artwork you can copy into your design workflow.', placeholder: 'A minimal geometric hummingbird made from flowing gradient ribbons…', button: 'Create SVG artwork' },
  director: { title: 'AI Creative Director', hint: 'Turn an idea into a creative brief, art direction, asset plan, production milestones and a workflow across Prismatix tools.', placeholder: 'I want to launch a bold futuristic sneaker brand with a campaign, product graphics, motion assets and a landing page…', button: 'Plan my creative project' },
};
export default function AiCreative({ mode = 'critic' }: { mode?: Mode }) {
  const cfg = CONFIG[mode];
  const [prompt, setPrompt] = useState('');
  const [context, setContext] = useState('');
  const [result, setResult] = useState('');
  const [busy, setBusy] = useState(false);
  const run = async () => {
    if (prompt.trim().length < 3) return;
    setBusy(true);
    try { const revisionContext = result ? `\n\nCURRENT RESULT TO EDIT (preserve its useful details and structure; make the requested changes):\n${result}` : ''; const r = await aiCreative({ data: { mode, prompt, context: context + revisionContext } }); setResult(r.output); toast.success(result ? 'Your result has been refined.' : 'Your AI result is ready.'); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'Generation failed.'); }
    finally { setBusy(false); }
  };
  return <div className="space-y-4">
    <div className="flex items-center gap-2"><WandSparkles size={18} className="text-primary" /><h2 className="font-semibold">{cfg.title}</h2></div>
    <p className="text-sm text-muted-foreground">{cfg.hint}</p>
    <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={4} placeholder={cfg.placeholder} className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
    {mode !== 'svg' && <textarea value={context} onChange={e => setContext(e.target.value)} rows={3} placeholder={mode === 'critic' ? 'Optional: goals, target audience, constraints or current pain points…' : 'Optional: competitors, audience, values, products or preferred style…'} className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none focus:border-primary" />}
    <button disabled={busy || prompt.trim().length < 3} onClick={run} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}{busy ? 'Creating…' : result ? 'Refine current result' : cfg.button}</button>
    {result && <div className="space-y-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Result</h3><button onClick={() => { void navigator.clipboard.writeText(result); toast.success('Copied to clipboard.'); }} className="inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs"><Copy size={13} /> Copy</button></div>
      {mode === 'svg' ? <><div className="grid min-h-48 place-items-center rounded-lg bg-muted p-4"><img alt="AI generated SVG artwork" src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(result)}`} className="max-h-80 max-w-full" /></div><pre className="max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-muted p-3 text-xs">{result}</pre></> : <pre className="whitespace-pre-wrap text-sm leading-relaxed">{result}</pre>}
    </div>}
  </div>;
}
