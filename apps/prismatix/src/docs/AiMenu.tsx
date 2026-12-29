import { useState } from 'react';
import type { Editor } from '@tiptap/react';
import { Sparkles, Loader2, Wand2 } from 'lucide-react';
import { toast } from 'sonner';
import { aiWrite } from '../functions/aiWrite.functions';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@project/components/ui/dropdown-menu';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@project/components/ui/dialog';

const TASKS = [['improve', 'Improve writing'], ['fix', 'Fix spelling & grammar'], ['shorter', 'Make shorter'], ['longer', 'Make longer'], ['formal', 'More formal'], ['casual', 'More casual'], ['summarize', 'Summarize'], ['bullets', 'Turn into bullets'], ['continue', 'Continue writing']] as const;

export function useAi(editor: Editor) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ html: string; range: { from: number; to: number } | null; label: string } | null>(null);
  const run = async (task: string, label: string, instruction?: string) => {
    const { from, to, empty } = editor.state.selection;
    const range = empty ? null : { from, to };
    const text = empty ? (task === 'continue' ? editor.state.doc.textBetween(0, from, '\n') : editor.state.doc.textBetween(0, editor.state.doc.content.size, '\n')) : editor.state.doc.textBetween(from, to, '\n');
    setBusy(true);
    try { const r = await aiWrite({ data: { task, text, instruction } }); setResult({ html: r.html, range: task === 'continue' ? null : range, label }); }
    catch (e) { toast.error(e instanceof Error ? e.message : 'AI request failed'); }
    setBusy(false);
  };
  return { busy, result, setResult, run };
}

export default function AiMenu({ editor, ai }: { editor: Editor; ai: ReturnType<typeof useAi> }) {
  const [custom, setCustom] = useState('');
  const { busy, result, setResult, run } = ai;
  const apply = (mode: 'replace' | 'below') => {
    if (!result) return;
    if (mode === 'replace' && result.range) editor.chain().focus().insertContentAt(result.range, result.html).run();
    else editor.chain().focus().insertContentAt(result.range?.to ?? editor.state.selection.to, result.html).run();
    setResult(null);
  };
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger disabled={busy} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary/90 to-fuchsia-500/90 px-3 text-xs font-medium text-white shadow-sm disabled:opacity-60">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {busy ? 'Writing…' : 'AI'}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="text-[11px] font-normal text-muted-foreground">Works on your selection, or the whole doc</DropdownMenuLabel>
          {TASKS.map(([t, l]) => <DropdownMenuItem key={t} onClick={() => run(t, l)}>{l}</DropdownMenuItem>)}
          <DropdownMenuSeparator />
          <form className="flex gap-1 p-1" onSubmit={e => { e.preventDefault(); if (custom.trim()) run('custom', custom, custom); }} onKeyDown={e => e.stopPropagation()}>
            <input value={custom} onChange={e => setCustom(e.target.value)} placeholder="Ask AI anything…" className="h-8 min-w-0 flex-1 rounded-md border border-border bg-background px-2 text-xs focus:outline-none" />
            <button className="grid h-8 w-8 place-items-center rounded-md bg-primary text-primary-foreground" aria-label="Run"><Wand2 size={13} /></button>
          </form>
        </DropdownMenuContent>
      </DropdownMenu>
      <Dialog open={!!result} onOpenChange={o => !o && setResult(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><Sparkles size={16} className="text-primary" /> {result?.label}</DialogTitle></DialogHeader>
          <div className="pmx-doc max-h-[55vh] overflow-auto rounded-lg border border-border bg-background p-4 text-sm" dangerouslySetInnerHTML={{ __html: result?.html ?? '' }} />
          <div className="flex justify-end gap-2">
            <button onClick={() => setResult(null)} className="rounded-lg px-3 py-1.5 text-sm hover:bg-accent">Discard</button>
            <button onClick={() => apply('below')} className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent">Insert {result?.range ? 'below' : 'here'}</button>
            {result?.range && <button onClick={() => apply('replace')} className="rounded-lg bg-primary px-3 py-1.5 text-sm text-primary-foreground">Replace selection</button>}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
