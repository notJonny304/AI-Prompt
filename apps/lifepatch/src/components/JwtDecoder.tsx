import { useState } from 'react';
import { Copy, Check, Sparkles } from 'lucide-react';

const SAMPLE_JWT = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiZW1haWwiOiJqb2huQGV4YW1wbGUuY29tIiwiaWF0IjoxNTE2MjM5MDIyLCJleHAiOjE5MTYyMzkwMjIsInJvbGUiOiJhZG1pbiJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c';

function decodeJwt(token: string) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return { error: 'JWT must have 3 parts (header.payload.signature).' };
    const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    return { header, payload, signature: parts[2] };
  } catch { return { error: 'Invalid JWT token.' }; }
}

export default function JwtDecoder() {
  const [token, setToken] = useState('');
  const [copied, setCopied] = useState('');

  const result = token.trim() ? decodeJwt(token.trim()) : null;

  const copy = (label: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(label);
    setTimeout(() => setCopied(''), 1200);
  };

  const Section = ({ title, data }: { title: string; data: object }) => {
    const json = JSON.stringify(data, null, 2);
    return (
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{title}</span>
          <button onClick={() => copy(title, json)} className="text-muted-foreground hover:text-foreground transition p-1 rounded">
            {copied === title ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
        <pre className="text-xs font-mono bg-muted/30 rounded-lg border border-border p-3 overflow-x-auto text-foreground">{json}</pre>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-xs text-muted-foreground">Paste a JWT token</label>
        <button onClick={() => setToken(SAMPLE_JWT)} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1"><Sparkles className="w-3 h-3" /> Try Sample</button>
      </div>
      <textarea value={token} onChange={(e) => setToken(e.target.value)} placeholder="eyJhbGciOiJIUzI1NiIs…" className="w-full h-24 rounded-lg bg-muted/50 border border-border px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
      {result && 'error' in result && <p className="text-sm text-destructive">{result.error}</p>}
      {result && !('error' in result) && (
        <div className="space-y-4">
          <Section title="Header" data={result.header} />
          <Section title="Payload" data={result.payload} />
          <div className="space-y-1">
            <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">Signature</span>
            <p className="text-xs font-mono text-muted-foreground break-all bg-muted/30 rounded-lg border border-border p-3">{result.signature}</p>
          </div>
          {result.payload.exp && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>Expires:</span>
              <span className="text-foreground font-medium">{new Date(result.payload.exp * 1000).toLocaleString()}</span>
              {result.payload.exp * 1000 < Date.now() && <span className="text-destructive font-medium">(expired)</span>}
              {result.payload.exp * 1000 >= Date.now() && <span className="text-primary font-medium">(valid)</span>}
            </div>
          )}
          {result.payload.iat && (
            <p className="text-xs text-muted-foreground">Issued: <span className="text-foreground">{new Date(result.payload.iat * 1000).toLocaleString()}</span></p>
          )}
        </div>
      )}
    </div>
  );
}
