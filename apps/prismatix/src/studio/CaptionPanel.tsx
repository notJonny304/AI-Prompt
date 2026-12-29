import { useState } from 'react';
import { Captions, Loader2, Plus, Trash2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { transcribe } from '../functions/transcribe.functions';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { uid } from './types';
import type { Caption, CapStyle } from './vclips';

type Source = { src: string; name: string; start: number; in: number };
type Props = {
  open: boolean; onOpenChange: (o: boolean) => void; sources: Source[]; T: number;
  caps: Caption[]; style: CapStyle; setCaps: (c: Caption[]) => void; setStyle: (s: CapStyle) => void;
};
const FONTS = ['Inter', 'Space Grotesk', 'Poppins', 'Bebas Neue', 'Montserrat', 'Playfair Display', 'Comic Neue', 'JetBrains Mono'];
const inp = 'h-8 rounded-md border border-border bg-transparent px-2 text-xs';

export default function CaptionPanel({ open, onOpenChange, sources, T, caps, style, setCaps, setStyle }: Props) {
  const [busy, setBusy] = useState(false); const [srcIdx, setSrcIdx] = useState(0);
  const run = async () => {
    const s = sources[srcIdx]; if (!s) return; setBusy(true);
    try {
      const { captions } = await transcribe({ data: { url: s.src } });
      const shifted = captions.map(c => ({ id: uid(), start: +(s.start + c.start - s.in).toFixed(2), end: +(s.start + c.end - s.in).toFixed(2), text: c.text })).filter(c => c.end > 0);
      setCaps([...caps.filter(c => c.end <= shifted[0]?.start || c.start >= (shifted.at(-1)?.end ?? 0)), ...shifted].sort((a, b) => a.start - b.start));
      toast.success(shifted.length ? `${shifted.length} captions created` : 'No speech found in that clip');
    } catch (e) { toast.error(e instanceof Error ? e.message : 'Transcription failed'); }
    setBusy(false);
  };
  const upd = (id: string, p: Partial<Caption>) => setCaps(caps.map(c => (c.id === id ? { ...c, ...p } : c)));
  const S = <K extends keyof CapStyle>(k: K, v: CapStyle[K]) => setStyle({ ...style, [k]: v });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[88vh] max-w-2xl flex-col gap-3">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Captions size={18} /> Captions</DialogTitle></DialogHeader>
        <div className="flex flex-wrap items-center gap-2 rounded-lg bg-accent/40 p-2">
          {sources.length ? <>
            <select value={srcIdx} onChange={e => setSrcIdx(+e.target.value)} className={inp} aria-label="Clip to transcribe">{sources.map((s, i) => <option key={i} value={i}>{s.name}</option>)}</select>
            <button disabled={busy} onClick={run} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">{busy ? <Loader2 size={13} className="animate-spin" /> : <Wand2 size={13} />} Auto-transcribe</button>
          </> : <span className="text-xs text-muted-foreground">Import a video or audio file to auto-generate captions from speech.</span>}
          <button onClick={() => setCaps([...caps, { id: uid(), start: +T.toFixed(2), end: +(T + 2).toFixed(2), text: 'New caption' }].sort((a, b) => a.start - b.start))} className="ml-auto inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1.5 text-xs hover:bg-accent"><Plus size={12} /> Add at playhead</button>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <select value={style.font} onChange={e => S('font', e.target.value)} className={inp} aria-label="Font">{FONTS.map(f => <option key={f}>{f}</option>)}</select>
          <select value={style.anim} onChange={e => S('anim', e.target.value as CapStyle['anim'])} className={inp} aria-label="Animation"><option value="pop">Pop in</option><option value="word">Word by word</option><option value="fade">Fade</option><option value="none">None</option></select>
          <select value={style.pos} onChange={e => S('pos', e.target.value as CapStyle['pos'])} className={inp} aria-label="Position"><option value="bottom">Bottom</option><option value="middle">Middle</option><option value="top">Top</option></select>
          <label className="flex items-center gap-1 text-xs">Size<input type="range" min={24} max={110} value={style.size} onChange={e => S('size', +e.target.value)} className="w-full accent-[hsl(var(--primary))]" /></label>
          <label className="flex items-center gap-1 text-xs">Text<input type="color" value={style.color} onChange={e => S('color', e.target.value)} className="h-7 w-10 bg-transparent" /></label>
          <label className="flex items-center gap-1 text-xs">Box<input type="color" value={style.bg.slice(0, 7)} onChange={e => S('bg', e.target.value + (style.bg.length > 7 ? style.bg.slice(7) : 'aa'))} className="h-7 w-10 bg-transparent" /></label>
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={style.bg.endsWith('00')} onChange={e => S('bg', style.bg.slice(0, 7) + (e.target.checked ? '00' : 'aa'))} /> No box</label>
          <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={style.upper} onChange={e => S('upper', e.target.checked)} /> UPPERCASE</label>
        </div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {caps.map(c => (
            <div key={c.id} className="flex items-center gap-1.5">
              <input type="number" step={.1} value={c.start} onChange={e => upd(c.id, { start: +e.target.value })} className={`${inp} w-16`} aria-label="Start" />
              <input type="number" step={.1} value={c.end} onChange={e => upd(c.id, { end: +e.target.value })} className={`${inp} w-16`} aria-label="End" />
              <input value={c.text} onChange={e => upd(c.id, { text: e.target.value })} className={`${inp} min-w-0 flex-1`} aria-label="Caption text" />
              <button onClick={() => setCaps(caps.filter(x => x.id !== c.id))} className="p-1 text-muted-foreground hover:text-destructive" aria-label="Delete caption"><Trash2 size={13} /></button>
            </div>))}
          {!caps.length && <p className="py-6 text-center text-sm text-muted-foreground">No captions yet.</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}
