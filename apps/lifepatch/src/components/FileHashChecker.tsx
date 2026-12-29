import { useState, useCallback } from 'react';
import { Upload, Hash, Copy, Check } from 'lucide-react';

export default function FileHashChecker() {
  const [result, setResult] = useState<{name:string;size:string;hashes:Record<string,string>} | null>(null);
  const [loading, setLoading] = useState(false);
  const [algo, setAlgo] = useState('SHA-256');
  const [copied, setCopied] = useState('');
  const [verifyHash, setVerifyHash] = useState('');

  const hashFile = useCallback(async (file: File) => {
    setLoading(true);
    const buf = await file.arrayBuffer();
    const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
    const hashes: Record<string, string> = {};
    for (const a of algos) {
      const h = await crypto.subtle.digest(a, buf);
      hashes[a] = Array.from(new Uint8Array(h)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    setResult({ name: file.name, size: formatSize(file.size), hashes });
    setLoading(false);
  }, []);

  const copy = (h: string) => { navigator.clipboard.writeText(h); setCopied(h); setTimeout(() => setCopied(''), 1500); };
  const match = verifyHash && result ? Object.values(result.hashes).some(h => h.toLowerCase() === verifyHash.toLowerCase().trim()) : null;

  return (
    <div className="space-y-4">
      <label className="flex flex-col items-center gap-3 p-8 rounded-xl border-2 border-dashed border-border hover:border-primary/30 transition cursor-pointer">
        <Upload className="w-8 h-8 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{loading ? 'Hashing…' : 'Drop a file or click to select'}</span>
        <input type="file" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) hashFile(f); }} />
      </label>
      {result && (
        <div className="space-y-3">
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs text-muted-foreground">File: <span className="text-foreground font-medium">{result.name}</span> ({result.size})</p>
          </div>
          {Object.entries(result.hashes).map(([a, h]) => (
            <div key={a} className="rounded-lg border border-border p-3 space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-muted-foreground">{a}</span>
                <button onClick={() => copy(h)} className="p-1 rounded hover:bg-muted transition">
                  {copied === h ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
                </button>
              </div>
              <code className="text-[11px] font-mono text-foreground break-all select-all block">{h}</code>
            </div>
          ))}
          <div className="space-y-2">
            <p className="text-xs font-medium">Verify against known hash</p>
            <input value={verifyHash} onChange={e => setVerifyHash(e.target.value)} placeholder="Paste expected hash…"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-primary/30" />
            {verifyHash && (
              <div className={`text-xs font-bold ${match ? 'text-green-500' : 'text-destructive'}`}>
                {match ? '✓ Hash matches!' : '✗ Hash does not match any algorithm'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1048576).toFixed(1)} MB`;
}
