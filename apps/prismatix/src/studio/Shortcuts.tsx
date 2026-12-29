import { useEffect, useState } from 'react';
import { Keyboard } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';

export const ACTIONS = { play: 'Play / pause', blade: 'Blade cut at playhead', ripple: 'Ripple delete clip', mute: 'Mute / unmute clip', back: 'Step back 1s', fwd: 'Step forward 1s', start: 'Go to start', captions: 'Open captions', audio: 'Open sound library' } as const;
export type Action = keyof typeof ACTIONS;
const DEFAULTS: Record<Action, string> = { play: ' ', blade: 'b', ripple: 'Delete', mute: 'm', back: 'ArrowLeft', fwd: 'ArrowRight', start: 'Home', captions: 'c', audio: 'a' };
const KEY = 'pmx-video-shortcuts';
export const keyLabel = (k: string) => (k === ' ' ? 'Space' : k.length === 1 ? k.toUpperCase() : k);

export function useShortcuts(handlers: Record<Action, () => void>) {
  const [map, setMap] = useState<Record<Action, string>>(() => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) ?? '') }; } catch { return DEFAULTS; } });
  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(map)); }, [map]);
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement; if (t.closest('input,textarea,select,[contenteditable="true"]') || e.metaKey || e.ctrlKey || e.altKey) return;
      const a = (Object.keys(map) as Action[]).find(k => map[k].toLowerCase() === e.key.toLowerCase()); if (!a) return;
      e.preventDefault(); handlers[a]();
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  });
  return { map, setMap, reset: () => setMap(DEFAULTS) };
}

export default function ShortcutDialog({ open, onOpenChange, map, setMap, reset }: { open: boolean; onOpenChange: (o: boolean) => void } & ReturnType<typeof useShortcuts>) {
  const [listen, setListen] = useState<Action | null>(null);
  useEffect(() => {
    if (!listen) return;
    const on = (e: KeyboardEvent) => { e.preventDefault(); e.stopPropagation(); if (e.key !== 'Escape') setMap(m => ({ ...m, [listen]: e.key })); setListen(null); };
    addEventListener('keydown', on, true); return () => removeEventListener('keydown', on, true);
  }, [listen, setMap]);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle className="flex items-center gap-2"><Keyboard size={18} /> Keyboard shortcuts</DialogTitle></DialogHeader>
        <div className="space-y-1">{(Object.keys(ACTIONS) as Action[]).map(a => (
          <div key={a} className="flex items-center justify-between rounded-md px-2 py-1 hover:bg-accent/50 text-sm"><span>{ACTIONS[a]}</span>
            <button onClick={() => setListen(a)} className="min-w-[84px] rounded-md border border-border px-2 py-1 font-mono text-xs">{listen === a ? 'Press a key…' : keyLabel(map[a])}</button></div>))}</div>
        <div className="flex justify-between text-xs text-muted-foreground"><span>Undo / redo stay on Ctrl+Z / Ctrl+Shift+Z.</span><button onClick={reset} className="underline">Reset</button></div>
      </DialogContent>
    </Dialog>
  );
}
