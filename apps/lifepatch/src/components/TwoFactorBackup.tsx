import { useState, useMemo } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';

export default function TwoFactorBackup() {
  const [codes, setCodes] = useState<string[]>(() => genCodes());
  const [used, setUsed] = useState<Set<number>>(new Set());
  const [copied, setCopied] = useState(false);

  function genCodes() {
    return Array.from({ length: 10 }, () => {
      const seg1 = Math.random().toString(36).substring(2, 6).toUpperCase();
      const seg2 = Math.random().toString(36).substring(2, 6).toUpperCase();
      return `${seg1}-${seg2}`;
    });
  }

  const copyAll = () => {
    navigator.clipboard.writeText(codes.map((c, i) => `${i + 1}. ${c}${used.has(i) ? ' (USED)' : ''}`).join('\n'));
    setCopied(true); setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Generate backup codes for 2FA recovery. Store these somewhere safe!</p>
      <div className="grid grid-cols-2 gap-2">
        {codes.map((code, i) => (
          <button key={i} onClick={() => setUsed(prev => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; })}
            className={`px-3 py-2.5 rounded-lg border text-sm font-mono text-center transition ${used.has(i) ? 'border-destructive/30 bg-destructive/5 text-muted-foreground line-through' : 'border-border hover:border-primary/30'}`}>
            <span className="text-[10px] text-muted-foreground mr-2">{i + 1}.</span>{code}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        <button onClick={copyAll} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5">
          {copied ? <><Check className="w-3 h-3" /> Copied!</> : <><Copy className="w-3 h-3" /> Copy All</>}
        </button>
        <button onClick={() => { setCodes(genCodes()); setUsed(new Set()); }}
          className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1.5">
          <RefreshCw className="w-3 h-3" /> Regenerate
        </button>
      </div>
      <p className="text-[10px] text-muted-foreground">Click a code to mark it as used. These are generated locally and never leave your browser.</p>
    </div>
  );
}
