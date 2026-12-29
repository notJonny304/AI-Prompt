import { useEffect, useRef, useState } from 'react';
import { Music, Play, Square, Plus, Upload, Search, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useUpload } from 'zitejs/upload';
import { cn } from '@project/components/lib/utils';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import FreeMusic from './FreeMusic';
import { MUSIC, SFX, previewSound, stopPreview } from './audio';

type Props = { open: boolean; onOpenChange: (o: boolean) => void; onAdd: (src: string, name: string, kind: 'music' | 'sfx' | 'upload') => void };

export default function SoundLibrary({ open, onOpenChange, onAdd }: Props) {
  const [tab, setTab] = useState<'music' | 'sfx' | 'free'>('music');
  const [cat, setCat] = useState('All'); const [q, setQ] = useState('');
  const [playing, setPlaying] = useState<string | null>(null); const [loading, setLoading] = useState<string | null>(null);
  const { upload, isUploading } = useUpload(); const file = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!open) { stopPreview(); setPlaying(null); } }, [open]);
  const items = tab === 'free' ? [] : (tab === 'music' ? MUSIC.map(x => ({ id: 'm:' + x.id, name: x.name, cat: x.genre, info: `${x.bpm} BPM` })) : SFX.map(x => ({ id: 's:' + x.id, name: x.name, cat: x.cat, info: `${x.len}s` })));
  const cats = ['All', ...new Set(items.map(i => i.cat))];
  const shown = items.filter(i => (cat === 'All' || i.cat === cat) && i.name.toLowerCase().includes(q.toLowerCase()));

  const toggle = async (id: string) => {
    if (playing === id) { stopPreview(); setPlaying(null); return; }
    setLoading(id); try { await previewSound(id); setPlaying(id); } catch { toast.error('Could not play this sound'); } setLoading(null);
  };
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    try { const { url } = await upload(f); onAdd(url, f.name.replace(/\.[^.]+$/, ''), 'upload'); onOpenChange(false); toast.success('Audio added'); }
    catch { toast.error('Upload failed'); }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[85vh] max-w-2xl flex-col gap-3">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Music size={18} /> Sound library</DialogTitle></DialogHeader>
        <div className="flex flex-wrap items-center gap-2">
          {(['music', 'sfx', 'free'] as const).map(t => <button key={t} onClick={() => { setTab(t); setCat('All'); }} className={cn('rounded-lg px-3 py-1.5 text-sm', tab === t ? 'bg-primary text-primary-foreground' : 'bg-accent')}>{t === 'music' ? `Music (${MUSIC.length})` : t === 'sfx' ? `Sound effects (${SFX.length})` : 'Free public-domain music'}</button>)}
          <button disabled={isUploading} onClick={() => file.current?.click()} className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent">
            {isUploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />} Import audio</button>
          <input ref={file} type="file" accept="audio/*" hidden onChange={onFile} />
        </div>
        {tab === 'free' ? <FreeMusic onAdd={(src, name) => onAdd(src, name, 'music')} /> : <>
        <div className="relative"><Search size={14} className="absolute left-2.5 top-2.5 text-muted-foreground" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search sounds…" className="h-9 w-full rounded-lg border border-border bg-transparent pl-8 pr-2 text-sm" /></div>
        <div className="flex flex-wrap gap-1">{cats.map(c => <button key={c} onClick={() => setCat(c)} className={cn('rounded-full px-2.5 py-0.5 text-xs', cat === c ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-accent')}>{c}</button>)}</div>
        <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
          {shown.map(i => (
            <div key={i.id} className="flex items-center gap-2 rounded-lg border border-border p-2">
              <button onClick={() => toggle(i.id)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent" aria-label="Preview">
                {loading === i.id ? <Loader2 size={14} className="animate-spin" /> : playing === i.id ? <Square size={12} /> : <Play size={13} />}</button>
              <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{i.name}</div><div className="text-xs text-muted-foreground">{i.cat} · {i.info}</div></div>
              <button onClick={() => { stopPreview(); setPlaying(null); onAdd(i.id, i.name, tab); toast.success(`${i.name} added`); }} className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Plus size={12} /> Add</button>
            </div>
          ))}
          {!shown.length && <p className="py-8 text-center text-sm text-muted-foreground">No sounds match.</p>}
        </div></>}
        <p className="text-[11px] text-muted-foreground">All built-in tracks are royalty-free and created right in your browser, so they're safe to use in any video.</p>
      </DialogContent>
    </Dialog>
  );
}
