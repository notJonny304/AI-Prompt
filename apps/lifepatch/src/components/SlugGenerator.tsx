import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

function toSlug(text: string, sep: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s-]+/g, sep);
}

export default function SlugGenerator() {
  const [input, setInput] = useState('');
  const [sep, setSep] = useState('-');
  const [copied, setCopied] = useState(false);

  const slug = toSlug(input, sep);

  const copy = () => { navigator.clipboard.writeText(slug); setCopied(true); setTimeout(() => setCopied(false), 1200); };

  return (
    <div className="space-y-4">
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Input Text</label>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="My Awesome Blog Post!" className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2.5 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
      </div>
      <div className="flex items-center gap-3">
        <span className="text-xs text-muted-foreground">Separator:</span>
        {['-', '_', '.'].map((s) => (
          <button key={s} onClick={() => setSep(s)} className={`px-3 py-1 rounded-md text-xs font-mono border transition ${sep === s ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{s === '-' ? 'dash' : s === '_' ? 'underscore' : 'dot'}</button>
        ))}
      </div>
      {slug && (
        <div className="flex items-center gap-2 rounded-lg bg-muted/40 border border-border px-4 py-3">
          <code className="flex-1 text-sm font-mono text-primary break-all">{slug}</code>
          <button onClick={copy} className="shrink-0 p-1.5 rounded-md hover:bg-secondary transition text-muted-foreground">
            {copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>
      )}
    </div>
  );
}
