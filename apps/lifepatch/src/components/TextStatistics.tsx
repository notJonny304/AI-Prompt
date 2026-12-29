import { useState, useMemo } from 'react';
import { Copy, Check, RefreshCw, Hash } from 'lucide-react';

export default function TextStatistics() {
  const [text, setText] = useState('');
  const [copied, setCopied] = useState('');

  const stats = useMemo(() => {
    if (!text) return null;
    const chars = text.length;
    const charsNoSpace = text.replace(/\s/g, '').length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    const sentences = text.split(/[.!?]+/).filter(s => s.trim()).length;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length;
    const lines = text.split('\n').length;
    const avgWordLen = words > 0 ? (charsNoSpace / words).toFixed(1) : '0';
    const avgSentLen = sentences > 0 ? (words / sentences).toFixed(1) : '0';
    const readingTime = Math.ceil(words / 250);
    const speakingTime = Math.ceil(words / 150);

    // Frequency analysis
    const freq: Record<string, number> = {};
    text.toLowerCase().split(/\s+/).filter(Boolean).forEach(w => { const clean = w.replace(/[^a-z0-9]/g, ''); if (clean) freq[clean] = (freq[clean] || 0) + 1; });
    const topWords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 10);

    // Readability (Flesch-Kincaid approximation)
    const syllables = text.toLowerCase().split(/\s+/).reduce((sum, w) => {
      const cleaned = w.replace(/[^a-z]/g, '');
      if (!cleaned) return sum;
      let count = cleaned.replace(/(?:[^laeiouy]|ed|[^laeiouy]e)$/g, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g)?.length || 1;
      return sum + count;
    }, 0);
    const fk = words > 0 && sentences > 0 ? 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words) : 0;
    const readLevel = fk >= 90 ? 'Very Easy' : fk >= 70 ? 'Easy' : fk >= 50 ? 'Average' : fk >= 30 ? 'Difficult' : 'Very Difficult';

    // Character types
    const letters = (text.match(/[a-zA-Z]/g) || []).length;
    const digits = (text.match(/\d/g) || []).length;
    const spaces = (text.match(/\s/g) || []).length;
    const special = chars - letters - digits - spaces;

    return { chars, charsNoSpace, words, sentences, paragraphs, lines, avgWordLen, avgSentLen, readingTime, speakingTime, topWords, fk: Math.round(fk), readLevel, letters, digits, spaces, special, syllables };
  }, [text]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  return (
    <div className="space-y-5">
      <textarea value={text} onChange={e => setText(e.target.value)} placeholder="Paste or type text to analyze…" className="tool-input min-h-[120px] resize-y" />

      {stats && (
        <>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
            {([
              ['Characters', stats.chars], ['No Spaces', stats.charsNoSpace], ['Words', stats.words],
              ['Sentences', stats.sentences], ['Paragraphs', stats.paragraphs], ['Lines', stats.lines],
              ['Syllables', stats.syllables], ['Read Time', `${stats.readingTime}m`],
            ] as const).map(([l, v]) => (
              <div key={l} className="stat-card"><p className="text-lg font-bold font-mono">{v}</p><p className="text-[10px] text-muted-foreground">{l}</p></div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Readability</p>
              <p className="text-2xl font-bold font-mono">{stats.fk}</p>
              <p className="text-[11px] text-primary font-medium">{stats.readLevel}</p>
              <div className="w-full h-2 rounded-full bg-secondary">
                <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(stats.fk, 100)}%` }} />
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Char Breakdown</p>
              {([['Letters', stats.letters, 'bg-primary'], ['Digits', stats.digits, 'bg-chart-2'], ['Spaces', stats.spaces, 'bg-chart-4'], ['Special', stats.special, 'bg-chart-5']] as const).map(([l, v, color]) => (
                <div key={l} className="flex items-center gap-2 text-[11px]">
                  <span className={`w-2 h-2 rounded-full ${color}`} />
                  <span className="text-muted-foreground flex-1">{l}</span>
                  <span className="font-mono">{v}</span>
                </div>
              ))}
            </div>
          </div>

          {stats.topWords.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium text-muted-foreground">Top Words</p>
              <div className="flex flex-wrap gap-1.5">
                {stats.topWords.map(([word, count]) => (
                  <button key={word} onClick={() => copy(word, word)} className="px-2 py-1 rounded-lg text-[11px] border border-border bg-muted/30 hover:bg-muted/60 transition font-mono">
                    {word} <span className="text-primary ml-1">{count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
