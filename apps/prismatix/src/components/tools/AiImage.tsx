import { useState } from 'react';
import { Download, Loader2, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { aiGenerateImage } from '../../functions/aiGenerateImage.functions';
import { generateFreeImage, ImageBusyError } from '../../lib/freeImage';

const STYLES = ['Any', 'Photo', '3D render', 'Illustration', 'Pixel art', 'Watercolor', 'Anime', 'Isometric'];
const ASPECTS = ['1:1', '16:9', '9:16', '4:3'];

export default function AiImage() {
  const [prompt, setPrompt] = useState('');
  const [style, setStyle] = useState('Any');
  const [aspect, setAspect] = useState('1:1');
  const [busy, setBusy] = useState(false);
  const [imgs, setImgs] = useState<string[]>([]);

  const go = async () => {
    setBusy(true);
    try {
      let r;
      try {
        // Browser request so the free per-IP limit is this visitor's, not the server's.
        r = await generateFreeImage({ prompt, style, aspect });
      } catch (err) {
        if (err instanceof ImageBusyError) throw err;
        r = await aiGenerateImage({ data: { prompt, style, aspect } });
      }
      setImgs(prev => [...r.images, ...prev].slice(0, 12));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Image generation failed');
    } finally { setBusy(false); }
  };

  const chip = (v: string, cur: string, set: (s: string) => void) => (
    <button key={v} onClick={() => set(v)} className={`rounded-full border px-3 py-1 text-xs ${cur === v ? 'border-primary bg-primary text-primary-foreground' : 'border-border text-muted-foreground'}`}>{v}</button>
  );

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="rounded-2xl border border-border bg-card p-4">
        <textarea value={prompt} onChange={e => setPrompt(e.target.value)} rows={3} placeholder="A cozy cabin in a snowy forest at dusk, warm lights in the windows…" className="w-full resize-none rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-primary" />
        <div className="mt-3 flex flex-wrap gap-2">{STYLES.map(s => chip(s, style, setStyle))}</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">{ASPECTS.map(a => chip(a, aspect, setAspect))}
          <button disabled={busy || prompt.trim().length < 3} onClick={go} className="ml-auto inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
            {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />} {busy ? 'Generating…' : 'Generate'}
          </button>
        </div>
      </div>
      {imgs.length === 0 && !busy && <p className="py-10 text-center text-sm text-muted-foreground">Your images will appear here.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {busy && <div className="aspect-square animate-pulse rounded-2xl bg-muted" />}
        {imgs.map((src, i) => (
          <div key={i} className="group relative overflow-hidden rounded-2xl border border-border">
            <img src={src} alt="" className="w-full" />
            <a href={src} download={`prismatix-${i + 1}.png`} className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-lg bg-black/60 px-2.5 py-1.5 text-xs text-white opacity-0 transition group-hover:opacity-100"><Download size={13} /> Download</a>
          </div>
        ))}
      </div>
    </div>
  );
}
