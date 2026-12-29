import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

const STATUSES: Record<number, { text: string; cat: string }> = {
  100: { text: 'Continue', cat: 'Info' }, 101: { text: 'Switching Protocols', cat: 'Info' },
  200: { text: 'OK', cat: 'Success' }, 201: { text: 'Created', cat: 'Success' }, 204: { text: 'No Content', cat: 'Success' },
  301: { text: 'Moved Permanently', cat: 'Redirect' }, 302: { text: 'Found', cat: 'Redirect' }, 304: { text: 'Not Modified', cat: 'Redirect' }, 307: { text: 'Temporary Redirect', cat: 'Redirect' }, 308: { text: 'Permanent Redirect', cat: 'Redirect' },
  400: { text: 'Bad Request', cat: 'Client Error' }, 401: { text: 'Unauthorized', cat: 'Client Error' }, 403: { text: 'Forbidden', cat: 'Client Error' }, 404: { text: 'Not Found', cat: 'Client Error' }, 405: { text: 'Method Not Allowed', cat: 'Client Error' }, 409: { text: 'Conflict', cat: 'Client Error' }, 422: { text: 'Unprocessable Entity', cat: 'Client Error' }, 429: { text: 'Too Many Requests', cat: 'Client Error' },
  500: { text: 'Internal Server Error', cat: 'Server Error' }, 502: { text: 'Bad Gateway', cat: 'Server Error' }, 503: { text: 'Service Unavailable', cat: 'Server Error' }, 504: { text: 'Gateway Timeout', cat: 'Server Error' },
};

const CAT_COLORS: Record<string, string> = { Info: '#60a5fa', Success: '#10b981', Redirect: '#f59e0b', 'Client Error': '#ef4444', 'Server Error': '#dc2626' };

export default function HttpStatusCodes() {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const [copied, setCopied] = useState<number | null>(null);
  const cats = [...new Set(Object.values(STATUSES).map(s => s.cat))];
  const entries = Object.entries(STATUSES).filter(([code, s]) => (!filter || s.cat === filter) && (!search || code.includes(search) || s.text.toLowerCase().includes(search.toLowerCase())));
  const copy = (code: number) => { navigator.clipboard.writeText(code.toString()); setCopied(code); setTimeout(() => setCopied(null), 1000); };

  return (
    <div className="space-y-4">
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search status codes…"
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
      <div className="flex flex-wrap gap-1.5">
        <button onClick={() => setFilter('')} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${!filter ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>All</button>
        {cats.map(c => (
          <button key={c} onClick={() => setFilter(c)}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${c === filter ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>{c}</button>
        ))}
      </div>
      <div className="space-y-1">
        {entries.map(([code, s]) => (
          <button key={code} onClick={() => copy(+code)}
            className="w-full flex items-center gap-3 rounded-lg border border-border p-2.5 hover:border-primary/20 transition text-left group">
            <span className="text-sm font-bold font-mono w-10" style={{ color: CAT_COLORS[s.cat] }}>{code}</span>
            <span className="text-xs text-foreground flex-1">{s.text}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded-full border border-border text-muted-foreground">{s.cat}</span>
            {copied === +code ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 text-muted-foreground opacity-0 group-hover:opacity-100 transition" />}
          </button>
        ))}
      </div>
    </div>
  );
}
