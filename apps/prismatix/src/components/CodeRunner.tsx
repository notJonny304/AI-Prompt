import { useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Save, Terminal, Trash2, WrapText } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

type Log = { level: 'log' | 'warn' | 'error' | 'info'; text: string };

// Sends console output and errors from the running page back to the runner.
const CAPTURE = `<script>(function(){function s(l,a){try{parent.postMessage({__pmxRun:1,level:l,text:[].map.call(a,function(x){try{return typeof x==='object'?JSON.stringify(x):String(x)}catch(e){return String(x)}}).join(' ')},'*')}catch(e){}}['log','info','warn','error'].forEach(function(l){var o=console[l];console[l]=function(){s(l,arguments);o.apply(console,arguments)}});addEventListener('error',function(e){s('error',[e.message+(e.lineno?' (line '+e.lineno+')':'')])});addEventListener('unhandledrejection',function(e){s('error',['Unhandled promise: '+(e.reason&&e.reason.message||e.reason)])})})();<\/script>`;
const withCapture = (h: string) => (/<head[^>]*>/i.test(h) ? h.replace(/<head[^>]*>/i, m => m + CAPTURE) : CAPTURE + h);

export default function CodeRunner({ html, onSave }: { html: string; onSave: (h: string) => void }) {
  const [code, setCode] = useState(html);
  const [ran, setRan] = useState(html);
  const [runId, setRunId] = useState(0);
  const [logs, setLogs] = useState<Log[]>([]);
  const [wrap, setWrap] = useState(true);
  const frame = useRef<HTMLIFrameElement>(null);
  const dirty = code !== ran;

  useEffect(() => { setCode(html); setRan(html); setLogs([]); }, [html]);
  useEffect(() => {
    const on = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow || !e.data?.__pmxRun) return;
      setLogs(l => [...l.slice(-199), { level: e.data.level, text: e.data.text }]);
    };
    addEventListener('message', on);
    return () => removeEventListener('message', on);
  }, []);

  const run = () => { setLogs([]); setRan(code); setRunId(r => r + 1); };
  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); run(); }
    if (e.key === 'Tab') {
      e.preventDefault();
      const t = e.currentTarget, s = t.selectionStart;
      setCode(code.slice(0, s) + '  ' + code.slice(t.selectionEnd));
      requestAnimationFrame(() => { t.selectionStart = t.selectionEnd = s + 2; });
    }
  };
  const errors = logs.filter(l => l.level === 'error').length;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-card">
      <div className="flex flex-wrap items-center gap-2 border-b border-border px-3 py-2">
        <Terminal size={15} className="text-primary" />
        <span className="mr-auto text-sm font-semibold">Code runner</span>
        <button onClick={() => setWrap(w => !w)} title="Wrap lines" className={cn('rounded-md p-1.5 text-muted-foreground hover:bg-accent', wrap && 'text-primary')}><WrapText size={14} /></button>
        <button onClick={() => setCode(html)} disabled={code === html} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs disabled:opacity-40"><RotateCcw size={12} /> Revert</button>
        <button onClick={() => { run(); onSave(code); }} disabled={code === html} className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs disabled:opacity-40"><Save size={12} /> Save as version</button>
        <button onClick={run} className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground"><Play size={12} /> Run{dirty && ' •'}</button>
      </div>
      <div className="grid lg:grid-cols-2">
        <textarea value={code} onChange={e => setCode(e.target.value)} onKeyDown={onKey} spellCheck={false}
          className={cn('h-[420px] w-full resize-none border-b border-border bg-[hsl(var(--well))] p-4 font-mono text-[12px] leading-relaxed text-foreground/90 outline-none lg:h-[560px] lg:border-b-0 lg:border-r', wrap ? 'whitespace-pre-wrap' : 'whitespace-pre')} />
        <div className="flex flex-col">
          <iframe key={runId} ref={frame} title="Run output" srcDoc={withCapture(ran)} sandbox="allow-scripts allow-forms allow-modals" className="h-[360px] w-full bg-white lg:h-[400px]" />
          <div className="flex items-center justify-between border-t border-border px-3 py-1.5 text-xs text-muted-foreground">
            <span>Console {errors > 0 && <span className="ml-1 rounded bg-destructive/20 px-1.5 text-destructive">{errors} error{errors > 1 ? 's' : ''}</span>}</span>
            <button onClick={() => setLogs([])} className="rounded p-1 hover:bg-accent" aria-label="Clear console"><Trash2 size={12} /></button>
          </div>
          <div className="h-36 overflow-auto px-3 pb-2 font-mono text-[11px] lg:h-[118px]">
            {logs.length === 0 ? <p className="py-2 text-muted-foreground">No output. Press Run (Ctrl/⌘ + Enter) after editing.</p> : logs.map((l, i) => (
              <div key={i} className={cn('border-b border-border/40 py-1', l.level === 'error' && 'text-destructive', l.level === 'warn' && 'text-yellow-400')}>{l.text}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
