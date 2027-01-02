import AiCreate from '../studio/AiCreate';
import { dataKey, useProjectId } from '../lib/drive';
import { useEffect, useRef, useState } from 'react';
import { Plus, Copy, Trash2, Play, Pause, Download, ImagePlus, Square, ChevronUp, ChevronDown, PenLine, Music, Film, Captions, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@project/components/lib/utils';
import StudioFrame, { actBtn, primaryBtn, sceneOps, usePlayer } from '../studio/StudioFrame';
import Stage from '../studio/Stage';
import AddBar, { useImagePicker } from '../studio/AddBar';
import Inspector from '../studio/Inspector';
import { Thumb } from '../studio/ElView';
import { useHistory } from '../studio/useHistory';
import { drawTimeline, prepare, recordVideo, download, totalDur, type Imgs } from '../studio/canvas';
import SoundLibrary from '../studio/SoundLibrary';
import AudioTracks from '../studio/AudioTracks';
import { audioCtx, scheduleTracks, type Track } from '../studio/audio';
import ClipTimeline from '../studio/ClipTimeline';
import ClipInspector from '../studio/ClipInspector';
import CaptionPanel from '../studio/CaptionPanel';
import { useUpload } from 'zitejs/upload';
import BrandKit, { PRESET_MIME } from '../studio/BrandKit';
import ShortcutDialog, { useShortcuts } from '../studio/Shortcuts';
import ExportDialog, { outSize, type ExportOpts } from '../studio/ExportDialog';
import { hasProxy, makeProxy, proxyFor } from '../studio/proxy';
import { voiceRanges, type Duck } from '../studio/audio';
import DriveAssetPicker from '../studio/DriveAssetPicker';
import { Bookmark, Keyboard, Zap } from 'lucide-react';
import type { El } from '../studio/types';
import { ClipPlayer, DEFAULT_CAP, clipEnd, drawCaptions, type Caption, type CapStyle, type VClip } from '../studio/vclips';
import { grad, makeEl, makeScene, solid, uid, type Scene } from '../studio/types';

export const SIZES = { '16:9': [1280, 720], '9:16': [720, 1280], '1:1': [1080, 1080], '4:5': [1080, 1350] } as const;
type Doc = { title: string; size: keyof typeof SIZES; frames: Scene[]; active: number; audio?: Track[]; clips?: VClip[]; caps?: Caption[]; capStyle?: CapStyle; duck?: number };

const starter = (): Scene[] => [
  makeScene({ bg: { kind: 'radial', a: '#1e1b4b', b: '#020617', angle: 0 }, dur: 3, transition: 'none', shade: { kind: 'vignette', color: '#000000', amount: .5 }, els: [
    makeEl('ellipse', { x: 490, y: 210 }, { w: 300, h: 300, fill: grad('#ff5edb', '#5ef0ff'), glow: 40, anim: 'pop', dur: .9 }),
    makeEl('text', { x: 140, y: 540 }, { w: 1000, h: 80, text: 'Your story starts here', size: 64, align: 'center', anim: 'typewriter', delay: .6, dur: 1.4 }),
  ] }),
  makeScene({ bg: grad('#f97316', '#db2777', 135), dur: 3, transition: 'circle', els: [
    makeEl('text', { x: 140, y: 260 }, { w: 1000, h: 200, text: 'Add frames,\nanimate anything', size: 90, align: 'center', anim: 'rise', delay: .3, font: 'Space Grotesk' }),
    makeEl('star', { x: 1050, y: 80 }, { w: 140, h: 140, fill: solid('#fde68a'), anim: 'spinLoop', dur: 4 }),
  ] }),
];

type PV = { frames: Scene[]; W: number; H: number; T: number; sT: number; clips: VClip[]; caps: Caption[]; capStyle: CapStyle; playing: boolean; proxy: boolean };
function Preview({ frames, W, H, T, sT, clips, caps, capStyle, playing, proxy }: PV) {
  const px = useRef(proxy); px.current = proxy;
  const ref = useRef<HTMLCanvasElement>(null); const imgs = useRef<Imgs>(new Map()); const [ready, setReady] = useState(0);
  const cp = useRef<ClipPlayer>(undefined); cp.current ??= new ClipPlayer(undefined, s => (px.current ? proxyFor(s) : undefined));
  const st = useRef({ frames, T, sT, clips, caps, capStyle }); st.current = { frames, T, sT, clips, caps, capStyle };
  useEffect(() => { let on = true; prepare(frames).then(m => { if (on) { imgs.current = m; setReady(r => r + 1); } }); return () => { on = false; }; }, [frames]);
  useEffect(() => { cp.current!.sync(clips, T, playing); }, [clips, T, playing, proxy]);
  useEffect(() => () => cp.current?.stop(), []);
  useEffect(() => {
    let raf = 0;
    const draw = () => {
      const c = ref.current; const x = st.current;
      if (c) { const ctx = c.getContext('2d')!; ctx.setTransform(1, 0, 0, 1, 0, 0); drawTimeline(ctx, x.frames, W, H, Math.min(x.T, x.sT - .001), imgs.current); cp.current!.draw(ctx, x.clips, W, H, x.T); drawCaptions(ctx, x.caps, x.capStyle, W, H, x.T); }
      raf = requestAnimationFrame(draw);
    };
    draw(); return () => cancelAnimationFrame(raf);
  }, [W, H, ready]);
  return <div className="absolute inset-0 grid place-items-center p-6"><canvas ref={ref} width={W} height={H} className="max-h-full max-w-full shadow-2xl ring-1 ring-white/10" /></div>;
}

export default function VideoStudio() {
  const id = useProjectId('video');
  return id ? <VideoStudioEditor key={id} pkey={dataKey(id)} /> : null;
}

function VideoStudioEditor({ pkey }: { pkey: string }) {
  const h = useHistory<Doc>(pkey, () => ({ title: 'My video', size: '16:9', frames: starter(), active: 0 }));
  const { frames } = h.state; const active = Math.min(h.state.active, frames.length - 1); const cur = frames[active];
  const [W, H] = SIZES[h.state.size];
  const ops = sceneOps(h, d => d.frames[Math.min(d.active, d.frames.length - 1)], (d, s) => ({ ...d, frames: d.frames.map((x, i) => (i === Math.min(d.active, d.frames.length - 1) ? s : x)) }));
  const [sel, setSel] = useState<string | null>(null);
  const [scrub, setScrub] = useState<number | null>(null);
  const [rec, setRec] = useState<number | null>(null);
  const center = useRef({ x: 0, y: 0 });
  const player = usePlayer();
  const { pick, isUploading } = useImagePicker();
  const clips = h.state.clips ?? []; const caps = h.state.caps ?? []; const capStyle = h.state.capStyle ?? DEFAULT_CAP;
  const sTotal = totalDur(frames);
  const total = Math.max(sTotal, ...clips.map(clipEnd), ...caps.map(c => c.end));
  const [selClip, setSelClip] = useState<string | null>(null); const [capOpen, setCapOpen] = useState(false);
  const { upload, isUploading: vidUp } = useUpload(); const vidInput = useRef<HTMLInputElement>(null);
  const setClips = (fn: (c: VClip[]) => VClip[]) => h.set(d => ({ ...d, clips: fn(d.clips ?? []) }));
  const liveClip = (id: string, p: Partial<VClip>) => h.live(d => ({ ...d, clips: (d.clips ?? []).map(c => (c.id === id ? { ...c, ...p } : c)) }));
  const clip = clips.find(c => c.id === selClip);
  const tracks = h.state.audio ?? [];
  const [lib, setLib] = useState(false);
  const stopAudio = useRef<(() => void) | null>(null);
  const play = (len: number, from: number) => {
    stopAudio.current?.(); player.play(len, from);
    if (tracks.length) { const ac = audioCtx(); ac.resume(); duckInfo().then(dk => scheduleTracks(ac, ac.destination, tracks, from, len, dk)).then(f => { stopAudio.current = f; }); }
  };
  const duckAmt = h.state.duck ?? 0;
  const duckInfo = async (): Promise<Duck | undefined> => {
    if (!duckAmt) return;
    const src = [...tracks.filter(t => t.voice).map(t => ({ src: t.src, start: t.start, off: t.off ?? 0, len: t.len ?? 600 })), ...clips.filter(c => !c.muted && c.kind !== 'image').map(c => ({ src: c.src, start: c.start, off: c.in, len: c.dur }))];
    return src.length ? { ranges: await voiceRanges(src), amount: duckAmt } : undefined;
  };
  const [kitOpen, setKitOpen] = useState(false); const [keysOpen, setKeysOpen] = useState(false); const [expOpen, setExpOpen] = useState(false);
  const [proxy, setProxy] = useState(false); const [proxyProg, setProxyProg] = useState<number | null>(null);
  const toggleProxy = async () => {
    if (proxy) return setProxy(false);
    const need = [...new Set(clips.filter(c => c.kind !== 'image' && !hasProxy(c.src)).map(c => c.src))];
    for (let i = 0; i < need.length; i++) { setProxyProg(i / need.length); try { await makeProxy(need[i], p => setProxyProg((i + p) / need.length)); } catch { /* keep original */ } }
    setProxyProg(null); setProxy(true); toast.success('Proxy mode on: smoother playback, full quality on export');
  };
  useEffect(() => { if (!player.playing) { stopAudio.current?.(); stopAudio.current = null; } }, [player.playing]);
  const setTracks = (fn: (t: Track[]) => Track[]) => h.set(d => ({ ...d, audio: fn(d.audio ?? []) }));
  const T = player.t ?? scrub;
  const now = T ?? 0;
  const importVideo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
    const isImg = f.type.startsWith('image/');
    try {
      const dur = isImg ? 5 : await new Promise<number>((res, rej) => { const v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => res(v.duration); v.onerror = rej; v.src = URL.createObjectURL(f); });
      const { url } = await upload(f); const start = +now.toFixed(2);
      const busy = (L: number) => clips.some(c => c.layer === L && c.start < start + dur && clipEnd(c) > start);
      let layer = 0; while (busy(layer)) layer++;
      const c: VClip = { id: uid(), name: f.name.replace(/\.[^.]+$/, ''), src: url, layer, start, in: 0, dur: +dur.toFixed(2), srcDur: dur, base: { x: 0, y: 0, scale: isImg ? .5 : 1, rot: 0, opacity: 1, vol: 1, speed: 1 }, kf: {}, kind: isImg ? 'image' : 'video' };
      setClips(a => [...a, c]); setSelClip(c.id); setScrub(start); toast.success(isImg ? 'Image overlay added' : 'Video added to the timeline');
    } catch { toast.error('Could not import that video'); }
  };
  const split = () => { if (!clip) return; const cut = +(now - clip.start).toFixed(2); if (cut <= .05 || cut >= clip.dur - .05) return toast.error('Move the playhead inside the clip to cut it');
    const kA: VClip['kf'] = {}, kB: VClip['kf'] = {};
    (Object.keys(clip.kf) as (keyof VClip['kf'])[]).forEach(p => { kA[p] = clip.kf[p]!.filter(k => k.t <= cut); kB[p] = clip.kf[p]!.filter(k => k.t >= cut).map(k => ({ ...k, t: +(k.t - cut).toFixed(2) })); });
    const b: VClip = { ...clip, id: uid(), start: +(clip.start + cut).toFixed(2), in: +(clip.in + cut).toFixed(2), dur: +(clip.dur - cut).toFixed(2), kf: kB };
    setClips(a => a.flatMap(c => (c.id === clip.id ? [{ ...c, dur: cut, kf: kA }, b] : [c]))); setSelClip(b.id); };
  const ripple = () => { if (!clip) return; setClips(a => a.filter(c => c.id !== clip.id).map(c => (c.layer === clip.layer && c.start >= clip.start ? { ...c, start: +(c.start - clip.dur).toFixed(2) } : c))); setSelClip(null); };
  const detach = () => { if (!clip) return; h.set(d => ({ ...d, clips: (d.clips ?? []).map(c => (c.id === clip.id ? { ...c, muted: true } : c)), audio: [...(d.audio ?? []), { id: uid(), name: `${clip.name} audio`, src: clip.src, start: clip.start, off: clip.in, len: clip.dur, vol: 1 }] })); toast.success('Audio detached. Drag it below to make a J- or L-cut.'); };
  const startOf = (i: number) => frames.slice(0, i).reduce((n, f) => n + f.dur, 0);
  const go = (i: number) => { h.live(d => ({ ...d, active: Math.max(0, Math.min(d.frames.length - 1, i)) })); setSel(null); };
  const mutate = (fn: (f: Scene[]) => Scene[], next: number) => { h.set(d => { const f = fn([...d.frames]); return { ...d, frames: f, active: Math.max(0, Math.min(f.length - 1, next)) }; }); setSel(null); };
  const addFrame = (s: Scene) => mutate(f => { f.splice(active + 1, 0, s); return f; }, active + 1);

  const addEl = (el: El) => { ops.set(s => ({ ...s, els: [...s.els, el] })); setSel(el.id); };
  const applyTrack = (id: string, xs: { t: number; v: number }[], ys: { t: number; v: number }[], shift: number) =>
    setClips(a => a.map(c => (c.id !== id ? c : { ...c, kf: { ...c.kf, x: xs.map(k => ({ t: +(k.t + shift).toFixed(2), v: k.v + c.base.x })).filter(k => k.t >= 0), y: ys.map(k => ({ t: +(k.t + shift).toFixed(2), v: k.v + c.base.y })).filter(k => k.t >= 0) } })));
  const keys = useShortcuts({
    play: () => (player.playing ? (setScrub(player.t), player.stop()) : play(total, scrub ?? startOf(active))),
    blade: split, ripple, mute: () => clip && setClips(a => a.map(c => (c.id === clip.id ? { ...c, muted: !c.muted } : c))),
    back: () => { player.stop(); setScrub(Math.max(0, now - 1)); }, fwd: () => { player.stop(); setScrub(Math.min(total, now + 1)); },
    start: () => { player.stop(); setScrub(0); }, captions: () => setCapOpen(true), audio: () => setLib(true),
  });
  const exportVideo = async (o?: ExportOpts) => {
    if (!('MediaRecorder' in window)) return toast.error('Your browser cannot record video');
    player.stop(); setRec(0);
    try {
      let cp: ClipPlayer | null = null;
      const blob = await recordVideo(frames, W, H, setRec, tracks, { len: total, setup: (ac, dest) => { cp = new ClipPlayer({ ac, dest }); cp.sync(clips, 0, false); },
        draw: (ctx, t) => { cp?.sync(clips, t, true); cp?.draw(ctx, clips, W, H, t); drawCaptions(ctx, caps, capStyle, W, H, t); }, done: () => cp?.stop() }, o && (() => { const [w, hh] = outSize(o); return { w, h: hh, fps: o.fps, mbps: o.mbps, fit: o.fit }; })(), await duckInfo()); download(blob, `${h.state.title}.${blob.type.includes('mp4') ? 'mp4' : 'webm'}`); toast.success('Video downloaded'); }
    catch { toast.error('Export failed. An image may block recording.'); }
    setRec(null);
  };

  const left = (
    <div className="space-y-2 p-2">
      <div className="grid grid-cols-2 gap-1">
        <button onClick={() => addFrame(makeScene({ bg: cur.bg }))} className="flex items-center justify-center gap-1 rounded-lg border border-dashed border-border py-2 text-xs text-muted-foreground hover:border-primary hover:text-primary"><Plus size={13} /> Frame</button>
        <button disabled={isUploading} onClick={() => pick(url => addFrame(makeScene({ bgImg: url, shade: { kind: 'gradient', color: '#000000', amount: .5 } })))} className="flex items-center justify-center gap-1 rounded-lg border border-dashed border-border py-2 text-xs text-muted-foreground hover:border-primary hover:text-primary"><ImagePlus size={13} /> {isUploading ? '…' : 'Photo'}</button>
      </div>
      {frames.map((s, i) => (
        <div key={s.id}>
          <button onClick={() => { go(i); player.stop(); setScrub(null); }} className={cn('flex w-full gap-1.5 rounded-lg p-1.5 text-left', i === active ? 'bg-primary/15 ring-1 ring-primary' : 'hover:bg-accent')}>
            <span className="w-4 pt-1 text-[10px] text-muted-foreground">{i + 1}</span>
            <div className="relative overflow-hidden rounded ring-1 ring-white/10"><Thumb scene={s} W={W} H={H} width={150} /><span className="absolute bottom-1 right-1 rounded bg-black/70 px-1 text-[10px] text-white">{s.dur}s</span></div>
          </button>
          {i === active && <div className="mt-1 flex justify-end gap-0.5">
            {[[ChevronUp, 'Move up', () => i > 0 && mutate(a => { [a[i - 1], a[i]] = [a[i], a[i - 1]]; return a; }, i - 1)], [ChevronDown, 'Move down', () => i < frames.length - 1 && mutate(a => { [a[i + 1], a[i]] = [a[i], a[i + 1]]; return a; }, i + 1)],
              [Copy, 'Duplicate', () => mutate(a => { a.splice(i + 1, 0, { ...structuredClone(s), id: uid(), els: s.els.map(e => ({ ...e, id: uid() })) }); return a; }, i + 1)],
              [Trash2, 'Delete', () => frames.length > 1 && mutate(a => a.filter((_, j) => j !== i), i - 1)]].map(([I, t, f]) => { const Icon = I as typeof Copy; return <button key={t as string} title={t as string} onClick={f as () => void} className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-foreground"><Icon size={13} /></button>; })}
          </div>}
        </div>
      ))}
    </div>
  );

  const bottom = (<div>
    <div className="flex items-center gap-3 border-t border-border px-3 py-2">
      <button onClick={() => (player.playing ? (setScrub(player.t), player.stop()) : play(total, scrub ?? startOf(active)))} className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-label={player.playing ? 'Pause' : 'Play'}>
        {player.playing ? <Pause size={16} /> : <Play size={16} className="translate-x-px" />}</button>
      {T !== null && !player.playing && <button onClick={() => setScrub(null)} className={actBtn} title="Back to editing"><PenLine size={14} /> Edit</button>}
      <div className="relative min-w-0 flex-1">
        <div className="flex h-9 overflow-hidden rounded-lg ring-1 ring-border">{frames.map((f, i) => (
          <button key={f.id} onClick={() => { go(i); player.stop(); setScrub(null); }} className={cn('relative min-w-0 border-r border-black/40 text-[10px] text-white/90', i === active && 'ring-2 ring-inset ring-primary')} style={{ flex: f.dur, background: f.bg.kind === 'solid' ? f.bg.a : `linear-gradient(90deg, ${f.bg.a}, ${f.bg.b})` }}>
            <span className="absolute left-1 top-0.5 drop-shadow">{i + 1}</span></button>))}</div>
        <input type="range" min={0} max={total} step={.01} value={T ?? startOf(active)} aria-label="Scrub timeline"
          onChange={e => { player.stop(); setScrub(+e.target.value); }} className="absolute inset-x-0 -bottom-1 w-full accent-[hsl(var(--primary))]" />
      </div>
      <span className="w-20 shrink-0 text-right text-xs tabular-nums text-muted-foreground">{(T ?? startOf(active)).toFixed(1)} / {total.toFixed(1)}s</span>
    </div>
    <div className="border-t border-border px-3 py-2">
      <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
        <button disabled={vidUp} onClick={() => vidInput.current?.click()} className={actBtn}>{vidUp ? <Loader2 size={13} className="animate-spin" /> : <Film size={13} />} Import video / overlay</button>
        <input ref={vidInput} type="file" accept="video/*,image/*" hidden onChange={importVideo} />
        <button onClick={() => setCapOpen(true)} className={actBtn}><Captions size={13} /> Captions{caps.length ? ` (${caps.length})` : ''}</button>
        <button onClick={toggleProxy} disabled={proxyProg !== null || !clips.length} className={cn(actBtn, proxy && 'text-primary')} title="Edit with lightweight copies for smooth playback">{proxyProg !== null ? <><Loader2 size={13} className="animate-spin" /> Proxies {Math.round(proxyProg * 100)}%</> : <><Zap size={13} /> Proxy {proxy ? 'on' : 'off'}</>}</button>
        <select value={duckAmt} onChange={e => h.set(d => ({ ...d, duck: +e.target.value }))} className="h-8 rounded-lg border border-border bg-transparent px-1.5 text-xs" aria-label="Auto-ducking" title="Lower music while someone speaks (voice tracks and video audio)">
          <option value={0}>Auto-duck off</option><option value={0.5}>Duck music −6 dB</option><option value={0.7}>Duck music −10 dB</option><option value={0.85}>Duck music −16 dB</option></select>
        {clip && <span className="text-[11px] text-muted-foreground">Editing "{clip.name}" · see the right panel for cuts and keyframes</span>}
      </div>
      <ClipTimeline clips={clips} total={total} T={now} sel={selClip} onSelect={id => { setSelClip(id); if (id && scrub === null && !player.playing) setScrub(startOf(active)); }}
        onSeek={t => { player.stop(); setScrub(t); }} onLive={liveClip} onDragStart={h.checkpoint} />
    </div>
    <AudioTracks tracks={tracks} total={total} onChange={(id, p) => setTracks(t => t.map(x => (x.id === id ? { ...x, ...p } : x)))} onDelete={id => setTracks(t => t.filter(x => x.id !== id))} onDragStart={h.checkpoint} onLive={(id, p) => h.live(d => ({ ...d, audio: (d.audio ?? []).map(x => (x.id === id ? { ...x, ...p } : x)) }))} />
  </div>);

  return (
    <StudioFrame title={h.state.title} onTitle={title => h.live(d => ({ ...d, title }))} projectId={pkey.slice(9)} {...h}
      actions={<>
        <DriveAssetPicker label="Insert from Drive" onSelect={(src, name) => { const start = +now.toFixed(2); const c: VClip = { id: uid(), name, src, layer: Math.max(-1, ...clips.map(x => x.layer)) + 1, start, in: 0, dur: 5, srcDur: 5, base: { x: 0, y: 0, scale: .5, rot: 0, opacity: 1, vol: 1, speed: 1 }, kf: {}, kind: "image" }; setClips(a => [...a, c]); setSelClip(c.id); setScrub(start); }} />
        <AiCreate kind="video" lookKey={pkey} W={W} H={H} existingContent={JSON.stringify(h.state).slice(0, 48000)} onApply={r => { player.stop(); setScrub(null); h.set(d => ({ ...d, title: r.append ? d.title : r.title, frames: r.append ? [...d.frames, ...r.scenes] : r.scenes, active: r.append ? d.frames.length : 0 })); setSel(null); }} />
        <select value={h.state.size} onChange={e => h.set(d => ({ ...d, size: e.target.value as Doc['size'] }))} className="h-8 rounded-lg border border-border bg-transparent px-1.5 text-sm" aria-label="Video size">
          {Object.keys(SIZES).map(k => <option key={k} value={k}>{k}</option>)}</select>
        <button className={actBtn} onClick={() => setLib(true)}><Music size={14} /> Audio{tracks.length ? ` (${tracks.length})` : ''}</button>
        <SoundLibrary open={lib} onOpenChange={setLib} onAdd={(src, name, kind) => setTracks(t => [...t, { id: uid(), src, name, vol: kind === 'music' ? .7 : 1, loop: kind === 'music', start: kind === 'music' ? 0 : +(T ?? startOf(active)).toFixed(2) }])} />
        {rec !== null ? <span className={cn(actBtn, 'text-primary')}><Square size={12} className="animate-pulse fill-current" /> Recording {Math.round(rec * 100)}%</span>
          : <button className={primaryBtn} onClick={() => setExpOpen(true)}><Download size={14} /> Export video</button>}
        <ExportDialog open={expOpen} onOpenChange={setExpOpen} base={h.state.size} onExport={exportVideo} />
        <button className={actBtn} onClick={() => setKitOpen(true)} title="Presets & brand kit"><Bookmark size={14} /> Presets</button>
        <button className={actBtn} onClick={() => setKeysOpen(true)} title="Keyboard shortcuts"><Keyboard size={14} /></button>
        <ShortcutDialog open={keysOpen} onOpenChange={setKeysOpen} {...keys} />
        <BrandKit open={kitOpen} onOpenChange={setKitOpen} selected={cur.els.find(e => e.id === sel)} scene={cur} onPatchEl={p => sel && ops.set(s => ({ ...s, els: s.els.map(e => (e.id === sel ? { ...e, ...p } : e)) }))} onAddEl={addEl} onTransition={tr => ops.set(s => ({ ...s, ...tr }))} />
      </>}
      toolbar={<AddBar center={() => center.current} onAdd={addEl} />}
      left={left} bottom={bottom}
      right={clip ? <ClipInspector clip={clip} T={now} onChange={p => setClips(a => a.map(c => (c.id === clip.id ? { ...c, ...p } : c)))} onLive={p => liveClip(clip.id, p)} onCheckpoint={h.checkpoint} onSplit={split} onRipple={ripple} onDetach={detach} W={W} H={H} others={clips.filter(c => c.id !== clip.id)} onApplyTrack={applyTrack} /> : <Inspector scene={cur} {...ops} checkpoint={h.checkpoint} sel={sel} setSel={setSel} opts={{ shade: true, timing: true, bgImage: true }} onPreview={() => { setScrub(null); play(startOf(active) + cur.dur, startOf(active)); }} />}>
      <CaptionPanel open={capOpen} onOpenChange={setCapOpen} T={now} caps={caps} style={capStyle} setCaps={c => h.set(d => ({ ...d, caps: c }))} setStyle={st => h.set(d => ({ ...d, capStyle: st }))}
        sources={[...clips.map(c => ({ src: c.src, name: c.name, start: c.start, in: c.in })), ...tracks.filter(t => t.src.startsWith('http')).map(t => ({ src: t.src, name: t.name, start: t.start, in: t.off ?? 0 }))]} />
      {T !== null ? <Preview frames={frames} W={W} H={H} T={Math.min(T, total - .001)} sT={sTotal} clips={clips} caps={caps} capStyle={capStyle} playing={player.playing} proxy={proxy} />
        : <div className="contents" onDragOver={e => { if (e.dataTransfer.types.includes(PRESET_MIME)) e.preventDefault(); }} onDrop={e => { const raw = e.dataTransfer.getData(PRESET_MIME); if (raw) { e.preventDefault(); addEl({ ...(JSON.parse(raw) as El), id: uid() }); } }}><Stage scene={cur} W={W} H={H} sel={sel} setSel={setSel} {...ops} checkpoint={h.checkpoint} centerRef={center} /></div>}
    </StudioFrame>
  );
}
