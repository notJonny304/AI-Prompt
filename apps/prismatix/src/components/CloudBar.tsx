import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useRouteContext } from '@tanstack/react-router';
import { loginWithRedirect, logout } from 'zitejs/auth';
import { Cloud, CloudOff, Loader2, LogIn, Share2, Users, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@project/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { CLOUD_EVT, clearDevice, join, setSharing, state, syncAll, syncOne } from '../lib/cloud';

const pill = 'inline-flex h-9 items-center gap-1.5 rounded-full border border-border/60 bg-card/50 px-3 text-xs backdrop-blur transition hover:border-primary/50';
const EDITORS = /^\/(studio\/(slides|poster|video|whiteboard|docs)|builder|canvas|tools\/animator)/;
const msg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

export default function CloudBar() {
  const { user } = useRouteContext({ from: '__root__' });
  const loc = useLocation();
  const nav = useNavigate();
  const [status, setStatus] = useState<'ok' | 'busy' | 'error'>('ok');
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [docKey, setDocKey] = useState('');
  const [, force] = useState(0);
  const userId = user?.id;
  const p = (loc.search as { p?: string }).p;
  const key = !EDITORS.test(loc.pathname) ? '' : loc.pathname.includes('/docs') ? docKey : p ? String(p) : '';
  const meta = key ? state().items[key] : undefined;

  useEffect(() => {
    const onDoc = (e: Event) => setDocKey(`doc_${(e as CustomEvent<string>).detail}`);
    const onCloud = () => force(n => n + 1);
    addEventListener('pmx-doc-open', onDoc); addEventListener(CLOUD_EVT, onCloud);
    return () => { removeEventListener('pmx-doc-open', onDoc); removeEventListener(CLOUD_EVT, onCloud); };
  }, []);

  const running = useRef(false);
  const sync = useCallback(async () => {
    if (!userId || running.current) return;
    running.current = true; setStatus('busy');
    try { await syncAll(userId); setStatus('ok'); } catch (e) { console.error(e); setStatus('error'); }
    running.current = false;
  }, [userId]);

  // Sync on open, on return to the tab, shortly after edits, and every few minutes.
  useEffect(() => {
    if (!userId) return;
    let t: ReturnType<typeof setTimeout>;
    const soon = () => { clearTimeout(t); t = setTimeout(sync, 4000); };
    const back = () => { if (document.visibilityState === 'visible') void sync(); };
    void sync();
    const every = setInterval(back, 5 * 60_000);
    addEventListener('pmx-drive-change', soon); addEventListener('pmx-docs-change', soon); document.addEventListener('visibilitychange', back);
    return () => { clearTimeout(t); clearInterval(every); removeEventListener('pmx-drive-change', soon); removeEventListener('pmx-docs-change', soon); document.removeEventListener('visibilitychange', back); };
  }, [userId, sync]);

  // Live collaboration: check the open shared project every few seconds, slower when quiet.
  const live = !!meta && (!!meta.code || !meta.owner);
  useEffect(() => {
    if (!userId || !live) return;
    let stop = false; let quiet = 0; let t: ReturnType<typeof setTimeout>;
    const tick = async () => {
      if (document.visibilityState === 'visible') {
        try { quiet = (await syncOne(key)) ? 0 : quiet + 1; setStatus('ok'); } catch { quiet = 20; setStatus('error'); void sync(); }
      }
      if (!stop) t = setTimeout(tick, quiet > 100 ? 30_000 : quiet > 20 ? 8000 : 2500);
    };
    t = setTimeout(tick, 2500);
    return () => { stop = true; clearTimeout(t); };
  }, [userId, live, key, sync]);

  const doJoin = useCallback(async (c: string) => {
    if (!userId) return loginWithRedirect({ redirectUrl: `/studio?join=${encodeURIComponent(c)}` });
    setBusy(true);
    try { const href = await join(c, userId); setOpen(false); setCode(''); toast.success('Joined. Edits now sync live.'); await nav({ href }); }
    catch (e) { toast.error(msg(e)); }
    setBusy(false);
  }, [userId, nav]);

  const joined = useRef(false);
  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get('join');
    if (!c || joined.current) return;
    joined.current = true; void doJoin(c);
  }, [doJoin]);

  const share = async (on: boolean) => {
    setBusy(true);
    try { await setSharing(key, userId!, on); force(n => n + 1); } catch (e) { toast.error(msg(e)); }
    setBusy(false);
  };
  const signOut = async () => {
    try { await clearDevice(userId!); await logout(); } catch { toast.error("Couldn't save your latest changes, so you're still signed in. Try again."); }
  };
  const copy = (t: string) => navigator.clipboard.writeText(t).then(() => toast.success('Copied'));
  const link = meta?.code ? `${location.origin}/studio?join=${meta.code}` : '';

  return (
    <>
      <button onClick={() => setOpen(true)} className={pill} title="Share or join a project">
        {live ? <Users size={14} className="text-primary" /> : <Share2 size={14} />}<span className="hidden sm:inline">{live ? 'Live' : 'Share'}</span>
      </button>
      {!user ? <button onClick={() => loginWithRedirect()} className={pill} title="Sign in to sync your projects across devices" aria-label="Sign in to sync projects"><LogIn size={14} /> Sign in to sync</button> : (
        <DropdownMenu>
          <DropdownMenuTrigger className={pill} aria-label="Account">
            {status === 'busy' ? <Loader2 size={14} className="animate-spin" /> : status === 'error' ? <CloudOff size={14} className="text-destructive" /> : <Cloud size={14} className="text-primary" />}
            <span className="hidden max-w-24 truncate md:inline">{user.firstName || user.email}</span>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">{user.email}<br />{status === 'error' ? "Sync failed. We'll retry." : 'Projects sync across your devices'}</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => void sync()}>Sync now</DropdownMenuItem>
            <DropdownMenuItem onClick={signOut}>Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Work together</DialogTitle><DialogDescription>Share a code so others can edit with you, or enter one you were sent.</DialogDescription></DialogHeader>
          {!user ? <div className="space-y-2"><p className="text-sm text-muted-foreground">Your projects are saved on this device without an account. Sign in to sync them across your devices and unlock project sharing.</p><button onClick={() => loginWithRedirect()} className="w-full rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground">Sign in to sync and share</button></div>
            : !key ? <p className="text-sm text-muted-foreground">Open a project to get its invite code.</p>
            : meta?.code ? (
              <div className="space-y-2 text-center">
                <p className="font-mono text-2xl tracking-[.3em]">{meta.code}</p>
                <div className="flex justify-center gap-2">
                  <button onClick={() => copy(meta.code)} className={pill}><Copy size={13} /> Code</button>
                  <button onClick={() => copy(link)} className={pill}><Copy size={13} /> Link</button>
                  {meta.owner && <button disabled={busy} onClick={() => share(false)} className={pill}>Stop sharing</button>}
                </div>
                <p className="text-xs text-muted-foreground">Anyone signed in with this code can edit this project.</p>
              </div>
            ) : meta && !meta.owner ? <p className="text-sm text-muted-foreground">You're editing a project shared with you.</p>
              : <button disabled={busy} onClick={() => share(true)} className="rounded-lg bg-primary py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? 'Working…' : 'Create invite code'}</button>}
          <form onSubmit={e => { e.preventDefault(); if (code.trim()) void doJoin(code.trim()); }} className="flex gap-2 border-t border-border pt-3">
            <input value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="Enter a code" aria-label="Invite code" className="h-9 min-w-0 flex-1 rounded-lg border border-border bg-background px-3 font-mono text-sm" />
            <button disabled={busy} className="rounded-lg border border-border px-3 text-sm hover:bg-accent">Join</button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
