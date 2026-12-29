import { useState, useMemo } from 'react';
import { Copy, Check, ArrowRightLeft, Download, Upload } from 'lucide-react';

type Mode = 'encode' | 'decode';

export default function Base64Codec() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<Mode>('encode');
  const [copied, setCopied] = useState(false);
  const [urlSafe, setUrlSafe] = useState(false);
  const [lineBreaks, setLineBreaks] = useState(false);

  const { output, error } = useMemo(() => {
    if (!input) return { output: '', error: '' };
    try {
      if (mode === 'encode') {
        let encoded = btoa(unescape(encodeURIComponent(input)));
        if (urlSafe) encoded = encoded.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        if (lineBreaks) encoded = encoded.match(/.{1,76}/g)?.join('\n') || encoded;
        return { output: encoded, error: '' };
      } else {
        let cleaned = input.trim();
        if (urlSafe) cleaned = cleaned.replace(/-/g, '+').replace(/_/g, '/');
        cleaned = cleaned.replace(/\s/g, '');
        // Add padding if needed
        while (cleaned.length % 4) cleaned += '=';
        return { output: decodeURIComponent(escape(atob(cleaned))), error: '' };
      }
    } catch { return { output: '', error: `Invalid input for ${mode === 'encode' ? 'encoding' : 'decoding'}.` }; }
  }, [input, mode, urlSafe, lineBreaks]);

  const stats = useMemo(() => {
    if (!input || !output || error) return null;
    const inputBytes = new Blob([input]).size;
    const outputBytes = new Blob([output]).size;
    const ratio = mode === 'encode' ? ((outputBytes / inputBytes) * 100).toFixed(0) : ((inputBytes / outputBytes) * 100).toFixed(0);
    return { inputLen: input.length, outputLen: output.length, inputBytes, outputBytes, ratio };
  }, [input, output, error, mode]);

  const copy = async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const swap = () => { setInput(output); setMode(mode === 'encode' ? 'decode' : 'encode'); };
  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = mode === 'encode' ? 'encoded.b64' : 'decoded.txt'; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        {(['encode', 'decode'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setInput(''); }}
            className={`flex-1 py-2 rounded-lg text-xs font-medium border transition capitalize ${mode === m ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{m}</button>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
          <input type="checkbox" checked={urlSafe} onChange={e => setUrlSafe(e.target.checked)} className="accent-primary" /> URL-safe (RFC 4648)
        </label>
        {mode === 'encode' && (
          <label className="flex items-center gap-1.5 text-[11px] text-muted-foreground cursor-pointer">
            <input type="checkbox" checked={lineBreaks} onChange={e => setLineBreaks(e.target.checked)} className="accent-primary" /> Line breaks (76 char)
          </label>
        )}
      </div>

      <textarea value={input} onChange={e => setInput(e.target.value)}
        placeholder={mode === 'encode' ? 'Type text to encode — result updates live…' : 'Paste Base64 to decode — result updates live…'}
        className="w-full h-28 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />

      {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}

      {output && !error && (
        <div className="rounded-lg bg-muted/60 border border-border p-4 flex items-start gap-3 animate-in fade-in duration-200">
          <p className="flex-1 text-sm font-mono break-all text-primary select-all whitespace-pre-wrap">{output}</p>
          <button onClick={copy} className="shrink-0 p-2 rounded-md hover:bg-secondary transition">
            {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
          </button>
        </div>
      )}

      {stats && (
        <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground">
          <span>{stats.inputLen} → {stats.outputLen} chars</span>
          <span>{stats.inputBytes} → {stats.outputBytes} bytes</span>
          <span className="font-medium">{stats.ratio}% size ratio</span>
        </div>
      )}

      {output && !error && (
        <div className="flex gap-2">
          <button onClick={swap} className="tool-btn flex items-center gap-1.5 text-xs">
            <ArrowRightLeft className="w-3 h-3" /> Swap
          </button>
          <button onClick={download} className="tool-btn flex items-center gap-1.5 text-xs">
            <Download className="w-3 h-3" /> Download
          </button>
        </div>
      )}
    </div>
  );
}
