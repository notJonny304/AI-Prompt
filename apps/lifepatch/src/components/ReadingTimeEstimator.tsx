import { useState } from 'react';
import { Clock, BookOpen } from 'lucide-react';

export default function ReadingTimeEstimator() {
  const [text, setText] = useState('');
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const chars = text.length;
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim()).length;
  const readMin = Math.max(1, Math.ceil(words / 238));
  const speakMin = Math.max(1, Math.ceil(words / 150));

  return (
    <div className="space-y-4">
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Paste or type any text to estimate reading time…" className="w-full h-40 rounded-lg bg-muted border border-border p-4 text-sm text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Words', value: words, icon: '📝' },
          { label: 'Characters', value: chars, icon: '🔤' },
          { label: 'Sentences', value: sentences, icon: '📄' },
          { label: 'Paragraphs', value: text.split(/\n\s*\n/).filter((p) => p.trim()).length || (text.trim() ? 1 : 0), icon: '📑' },
        ].map((s) => (
          <div key={s.label} className="rounded-lg bg-muted/60 border border-border p-3 text-center">
            <p className="text-lg font-bold font-mono text-foreground">{s.value}</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>
      {words > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-gradient-to-r from-primary/5 to-primary/10 border border-primary/20 p-4 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1"><BookOpen className="w-4 h-4 text-primary" /></div>
            <p className="text-2xl font-bold text-primary font-mono">{readMin} min</p>
            <p className="text-[10px] text-muted-foreground">reading time (238 wpm)</p>
          </div>
          <div className="rounded-lg bg-gradient-to-r from-accent/5 to-accent/10 border border-accent/20 p-4 text-center">
            <div className="flex items-center justify-center gap-1.5 mb-1"><Clock className="w-4 h-4 text-accent" /></div>
            <p className="text-2xl font-bold text-accent font-mono">{speakMin} min</p>
            <p className="text-[10px] text-muted-foreground">speaking time (150 wpm)</p>
          </div>
        </div>
      )}
    </div>
  );
}
