import { useState } from 'react';
import { Copy, Check, Eye, EyeOff } from 'lucide-react';

export default function SteganographyTool() {
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [text, setText] = useState('');
  const [coverText, setCoverText] = useState('');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const encode = () => {
    if (!text || !coverText) return;
    const binary = text.split('').map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('') + '00000000';
    let encoded = '';
    let bitIdx = 0;
    for (const ch of coverText) {
      encoded += ch;
      if (bitIdx < binary.length) {
        encoded += binary[bitIdx] === '1' ? '\u200B' : '\u200C';
        bitIdx++;
      }
    }
    setResult(encoded);
  };

  const decode = () => {
    if (!coverText) return;
    let bits = '';
    for (const ch of coverText) {
      if (ch === '\u200B') bits += '1';
      else if (ch === '\u200C') bits += '0';
    }
    let decoded = '';
    for (let i = 0; i + 8 <= bits.length; i += 8) {
      const byte = bits.substring(i, i + 8);
      if (byte === '00000000') break;
      decoded += String.fromCharCode(parseInt(byte, 2));
    }
    setResult(decoded || '(No hidden message found)');
  };

  const copy = () => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        {(['encode', 'decode'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setResult(''); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition flex items-center gap-1.5 ${m === mode ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>
            {m === 'encode' ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />} {m}
          </button>
        ))}
      </div>
      {mode === 'encode' && (
        <div className="space-y-3">
          <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Secret message to hide…" rows={2}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          <textarea value={coverText} onChange={e => setCoverText(e.target.value)} placeholder="Cover text (the visible message)…" rows={3}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          <button onClick={encode} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition">Encode</button>
        </div>
      )}
      {mode === 'decode' && (
        <div className="space-y-3">
          <textarea value={coverText} onChange={e => setCoverText(e.target.value)} placeholder="Paste text with hidden message…" rows={4}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
          <button onClick={decode} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition">Decode</button>
        </div>
      )}
      {result && (
        <div className="rounded-lg border border-border p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-muted-foreground">{mode === 'encode' ? 'Encoded text' : 'Hidden message'}</span>
            <button onClick={copy} className="p-1 rounded hover:bg-muted transition">
              {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3 text-muted-foreground" />}
            </button>
          </div>
          <p className="text-sm whitespace-pre-wrap break-all select-all">{result}</p>
        </div>
      )}
      <p className="text-[10px] text-muted-foreground">Hides messages using invisible Unicode characters. Everything stays in your browser.</p>
    </div>
  );
}
