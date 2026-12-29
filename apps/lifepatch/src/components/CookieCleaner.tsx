import { useState } from 'react';
import { Copy, Check, RefreshCw, Trash2 } from 'lucide-react';

export default function CookieCleaner() {
  const [cookies, setCookies] = useState<{name:string;value:string}[]>(() => {
    return document.cookie.split(';').filter(c => c.trim()).map(c => {
      const [name, ...rest] = c.trim().split('=');
      return { name: name.trim(), value: rest.join('=') };
    });
  });

  const lsKeys = Object.keys(localStorage).sort();
  const ssKeys = Object.keys(sessionStorage).sort();
  const [copied, setCopied] = useState(false);

  const clearCookies = () => {
    document.cookie.split(';').forEach(c => {
      const name = c.split('=')[0].trim();
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
    });
    setCookies([]);
  };

  const clearLS = () => { localStorage.clear(); window.location.reload(); };
  const clearSS = () => { sessionStorage.clear(); window.location.reload(); };

  return (
    <div className="space-y-5">
      <div className="rounded-lg border border-border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Cookies ({cookies.length})</h3>
          <button onClick={clearCookies} className="text-xs text-destructive hover:text-destructive/80 transition flex items-center gap-1"><Trash2 className="w-3 h-3" /> Clear All</button>
        </div>
        {cookies.length > 0 ? cookies.map((c, i) => (
          <div key={i} className="text-xs font-mono p-2 rounded-md bg-muted/30">
            <span className="text-primary font-bold">{c.name}</span> = <span className="text-muted-foreground break-all">{c.value.substring(0, 50)}{c.value.length > 50 ? '…' : ''}</span>
          </div>
        )) : <p className="text-xs text-muted-foreground italic">No cookies found</p>}
      </div>

      <div className="rounded-lg border border-border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">LocalStorage ({lsKeys.length} keys)</h3>
          <button onClick={clearLS} className="text-xs text-destructive hover:text-destructive/80 transition flex items-center gap-1"><Trash2 className="w-3 h-3" /> Clear All</button>
        </div>
        <div className="max-h-40 overflow-y-auto space-y-1">
          {lsKeys.map(k => (
            <div key={k} className="text-xs font-mono p-2 rounded-md bg-muted/30 truncate">
              <span className="text-primary font-bold">{k}</span>
              <span className="text-muted-foreground ml-2">{(localStorage.getItem(k) || '').substring(0, 40)}…</span>
            </div>
          ))}
          {lsKeys.length === 0 && <p className="text-xs text-muted-foreground italic">Empty</p>}
        </div>
      </div>

      <div className="rounded-lg border border-border p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">SessionStorage ({ssKeys.length} keys)</h3>
          <button onClick={clearSS} className="text-xs text-destructive hover:text-destructive/80 transition flex items-center gap-1"><Trash2 className="w-3 h-3" /> Clear All</button>
        </div>
        {ssKeys.length === 0 && <p className="text-xs text-muted-foreground italic">Empty</p>}
      </div>
      <p className="text-[10px] text-muted-foreground">⚠️ Clearing localStorage will reset all LifePatch data including bookmarks, themes, and saved tools.</p>
    </div>
  );
}
