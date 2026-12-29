import { useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';

export default function SecureTokenGen() {
  const [length, setLength] = useState(32);
  const [format, setFormat] = useState<'hex' | 'base64' | 'alphanumeric'>('hex');
  const [tokens, setTokens] = useState<string[]>([]);
  const [copied, setCopied] = useState<number | null>(null);

  const generate = () => {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    let token = '';
    if (format === 'hex') token = Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
    else if (format === 'base64') token = btoa(String.fromCharCode(...bytes)).replace(/=+$/, '');
    else { const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; token = Array.from(bytes).map(b => chars[b % chars.length]).join(''); }
    setTokens(prev => [token, ...prev.slice(0, 9)]);
  };

  const copy = (t: string, i: number) => { navigator.clipboard.writeText(t); setCopied(i); setTimeout(() => setCopied(null), 1500); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(['hex', 'base64', 'alphanumeric'] as const).map(f => (
          <button key={f} onClick={() => setFormat(f)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition ${f === format ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{f}</button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <span className="text-[11px] text-muted-foreground w-16">Length</span>
        <input type="range" min={8} max={128} value={length} onChange={e => setLength(+e.target.value)} className="flex-1 accent-primary h-1" />
        <span className="text-[11px] font-mono text-muted-foreground w-8 text-right">{length}</span>
      </div>
      <button onClick={generate} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5">
        <RefreshCw className="w-3 h-3" /> Generate Token
      </button>
      <div className="space-y-1.5">
        {tokens.map((t, i) => (
          <div key={i} className="flex items-center gap-2 rounded-lg border border-border p-2.5 group hover:border-primary/20 transition">
            <code className="text-xs font-mono text-foreground break-all flex-1 select-all">{t}</code>
            <button onClick={() => copy(t, i)} className="shrink-0 p-1.5 rounded-md hover:bg-muted transition">
              {copied === i ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
