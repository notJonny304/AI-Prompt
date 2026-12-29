import { useEffect, useRef, useState } from 'react';
import { Play, Square, Plus, Search, Loader2, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

type Item = { title: string; url: string; page: string; license: string; artist: string };
const PRESETS = ['Musopen', 'Kevin MacLeod', 'ragtime', 'march', 'jazz', 'piano', 'waltz', 'folk', 'orchestra', 'guitar'];
const ok = (l: string) => /public domain|^pd|cc0|cc by(?!-n)/i.test(l) && !/nc|nd/i.test(l);

async function search(q: string): Promise<Item[]> {
  const u = new URL('https://commons.wikimedia.org/w/api.php');
  Object.entries({ action: 'query', format: 'json', origin: '*', generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsrsearch: `${q} filetype:audio`, prop: 'imageinfo', iiprop: 'url|extmetadata', iiextmetadatafilter: 'LicenseShortName|Artist' }).forEach(([k, v]) => u.searchParams.set(k, v));
  const d = await (await fetch(u)).json();
  return Object.values<any>(d.query?.pages ?? {}).map(p => {
    const ii = p.imageinfo?.[0] ?? {}; const md = ii.extmetadata ?? {};
    return { title: p.title.replace(/^File:/, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '), url: ii.url, page: ii.descriptionurl, license: md.LicenseShortName?.value ?? '', artist: (md.Artist?.value ?? '').replace(/<[^>]+>/g, '').trim() };
  }).filter(i => i.url && ok(i.license));
}

export default function FreeMusic({ onAdd }: { onAdd: (src: string, name: string) => void }) {
  const [q, setQ] = useState('Musopen'); const [items, setItems] = useState<Item[]>([]); const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState<string | null>(null); const audio = useRef<HTMLAudioElement | null>(null);
  const run = async (term: string) => { setBusy(true); try { setItems(await search(term)); } catch { toast.error('Could not reach the free music archive'); } setBusy(false); };
  useEffect(() => { run('Musopen'); return () => audio.current?.pause(); }, []);
  const toggle = (u: string) => {
    audio.current?.pause(); if (playing === u) return setPlaying(null);
    audio.current = new Audio(u); audio.current.play().catch(() => toast.error('This file format may not play in your browser')); setPlaying(u);
  };
  return (<>
    <form onSubmit={e => { e.preventDefault(); run(q); }} className="relative"><Search size={14} className="absolute left-2.5 top-2.5 text-muted-foreground" />
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search public-domain & Creative Commons music…" className="h-9 w-full rounded-lg border border-border bg-transparent pl-8 pr-2 text-sm" /></form>
    <div className="flex flex-wrap gap-1">{PRESETS.map(p => <button key={p} onClick={() => { setQ(p); run(p); }} className="rounded-full px-2.5 py-0.5 text-xs text-muted-foreground hover:bg-accent">{p}</button>)}</div>
    <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-1">
      {busy ? <div className="grid place-items-center py-10"><Loader2 className="animate-spin" /></div> : items.map(i => (
        <div key={i.url} className="flex items-center gap-2 rounded-lg border border-border p-2">
          <button onClick={() => toggle(i.url)} className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent" aria-label="Preview">{playing === i.url ? <Square size={12} /> : <Play size={13} />}</button>
          <div className="min-w-0 flex-1"><div className="truncate text-sm font-medium">{i.title}</div><div className="truncate text-xs text-muted-foreground">{i.license}{i.artist && ` · ${i.artist}`}</div></div>
          <a href={i.page} target="_blank" rel="noreferrer" className="p-1 text-muted-foreground" title="Source & license"><ExternalLink size={13} /></a>
          <button onClick={() => { audio.current?.pause(); setPlaying(null); onAdd(i.url, i.title); toast.success(i.license.startsWith('CC BY') ? `Added. Credit: ${i.artist || 'see source page'}` : 'Added'); }} className="inline-flex items-center gap-1 rounded-lg bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground"><Plus size={12} /> Add</button>
        </div>))}
      {!busy && !items.length && <p className="py-8 text-center text-sm text-muted-foreground">No free tracks found. Try another search.</p>}
    </div>
    <p className="text-[11px] text-muted-foreground">Sourced live from Wikimedia Commons: only public-domain, CC0 and CC BY tracks are shown. CC BY tracks need a credit to the artist in your video.</p>
  </>);
}
