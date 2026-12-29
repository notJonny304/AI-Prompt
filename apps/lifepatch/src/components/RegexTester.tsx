import { useState, useMemo } from 'react';
import { Search } from 'lucide-react';

const SAMPLES = [
  { label: 'Email', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', text: 'Contact us at hello@example.com or support@test.org for help.' },
  { label: 'Phone', pattern: '\\(\\d{3}\\)\\s?\\d{3}-\\d{4}', text: 'Call (555) 123-4567 or (800) 555-0199 for support.' },
  { label: 'URL', pattern: 'https?://[\\w.-]+(?:/[\\w./-]*)?', text: 'Visit https://example.com/page or http://test.org/docs for info.' },
];

export default function RegexTester() {
  const [pattern, setPattern] = useState('');
  const [flags, setFlags] = useState('gi');
  const [text, setText] = useState('');

  const { matches, error, parts } = useMemo(() => {
    if (!pattern) return { matches: [], error: '', parts: null };
    try {
      const regex = new RegExp(pattern, flags);
      const allMatches = [...text.matchAll(new RegExp(pattern, flags.includes('g') ? flags : flags + 'g'))];
      const p: { text: string; match: boolean }[] = [];
      let lastIdx = 0;
      for (const m of allMatches) {
        if (m.index !== undefined && m.index > lastIdx) p.push({ text: text.slice(lastIdx, m.index), match: false });
        if (m.index !== undefined) { p.push({ text: m[0], match: true }); lastIdx = m.index + m[0].length; }
      }
      if (lastIdx < text.length) p.push({ text: text.slice(lastIdx), match: false });
      return { matches: allMatches, error: '', parts: p.length > 0 ? p : null };
    } catch (e: any) {
      return { matches: [], error: e.message, parts: null };
    }
  }, [pattern, flags, text]);

  const FLAG_OPTIONS = [
    { flag: 'g', label: 'Global' },
    { flag: 'i', label: 'Case-insensitive' },
    { flag: 'm', label: 'Multiline' },
  ];

  const toggleFlag = (f: string) => setFlags((prev) => prev.includes(f) ? prev.replace(f, '') : prev + f);

  const loadSample = (s: typeof SAMPLES[0]) => { setPattern(s.pattern); setText(s.text); };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <div className="flex-1 flex items-center bg-muted border border-border rounded-lg px-3 gap-2 focus-within:ring-2 focus-within:ring-primary/40">
          <span className="text-muted-foreground font-mono text-sm">/</span>
          <input value={pattern} onChange={(e) => setPattern(e.target.value)} placeholder="pattern" className="flex-1 py-2.5 bg-transparent text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none" />
          <span className="text-muted-foreground font-mono text-sm">/{flags}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {FLAG_OPTIONS.map((f) => (
          <button key={f.flag} onClick={() => toggleFlag(f.flag)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${flags.includes(f.flag) ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{f.flag} — {f.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        <span className="text-xs text-muted-foreground py-1">Try:</span>
        {SAMPLES.map((s) => (
          <button key={s.label} onClick={() => loadSample(s)} className="text-xs px-2.5 py-1 rounded-full border border-border bg-secondary/50 text-muted-foreground hover:text-foreground hover:border-primary/30 transition">{s.label}</button>
        ))}
      </div>
      {error && <p className="text-xs text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Enter test text…" className="w-full h-28 rounded-lg bg-muted border border-border p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      {text && pattern && !error && (
        <div className="space-y-3 animate-in fade-in duration-200">
          <div className="rounded-lg bg-muted/60 border border-border p-4 text-sm leading-relaxed whitespace-pre-wrap">
            {parts ? parts.map((p, i) => p.match ? <mark key={i} className="bg-primary/25 text-primary rounded px-0.5">{p.text}</mark> : <span key={i}>{p.text}</span>) : text}
          </div>
          <p className="text-xs text-muted-foreground"><span className="font-mono text-primary">{matches.length}</span> match{matches.length !== 1 ? 'es' : ''} found</p>
        </div>
      )}
    </div>
  );
}
