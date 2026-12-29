import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function WordCounter() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState('');

  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const charsNoSpace = text.replace(/\s/g, '').length;
  const sentences = text.trim() ? (text.match(/[.!?]+/g) || []).length || (text.trim() ? 1 : 0) : 0;
  const paragraphs = text.trim() ? text.split(/\n\s*\n/).filter(p => p.trim()).length : 0;
  const readingMin = Math.ceil(words / 238);
  const speakingMin = Math.ceil(words / 150);

  const stats = [
    { label: 'Words', value: words },
    { label: 'Characters', value: chars },
    { label: 'No Spaces', value: charsNoSpace },
    { label: 'Sentences', value: sentences },
    { label: 'Paragraphs', value: paragraphs || (text.trim() ? 1 : 0) },
    { label: 'Read Time', value: `${readingMin}m` },
    { label: 'Speak Time', value: `${speakingMin}m` },
  ];

  const copyVal = (label: string, val: string | number) => {
    navigator.clipboard.writeText(String(val));
    setCopied(label);
    setTimeout(() => setCopied(''), 1200);
  };

  return (
    <div className="space-y-4">
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste or type your text here…"
        className="w-full h-40 rounded-lg bg-muted/50 border border-border px-4 py-3 text-sm font-mono resize-none focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground"
      />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {stats.map((s) => (
          <button key={s.label} onClick={() => copyVal(s.label, s.value)} className="flex flex-col items-center gap-0.5 rounded-lg bg-muted/40 border border-border px-3 py-2.5 hover:border-primary/30 transition group">
            <span className="text-lg font-bold text-foreground">{s.value}</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider flex items-center gap-1">
              {s.label}
              {copied === s.label ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3 opacity-0 group-hover:opacity-60 transition" />}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
