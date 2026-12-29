import { useState, useMemo } from 'react';
import { Sparkles } from 'lucide-react';

const SAMPLE_A = `The quick brown fox jumps over the lazy dog.
It was a beautiful morning.
The sun was shining brightly.
Birds were singing in the trees.
Everything seemed perfect.`;

const SAMPLE_B = `The quick brown fox leaps over the lazy dog.
It was a beautiful morning.
The sun was shining brightly overhead.
Flowers were blooming in the garden.
Everything seemed wonderful.`;

export default function TextDiff() {
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');

  const diff = useMemo(() => {
    if (!textA && !textB) return [];
    const linesA = textA.split('\n');
    const linesB = textB.split('\n');
    const maxLen = Math.max(linesA.length, linesB.length);
    const result: { lineA: string; lineB: string; status: 'same' | 'changed' | 'added' | 'removed' }[] = [];
    for (let i = 0; i < maxLen; i++) {
      const a = linesA[i] ?? '';
      const b = linesB[i] ?? '';
      if (i >= linesA.length) result.push({ lineA: '', lineB: b, status: 'added' });
      else if (i >= linesB.length) result.push({ lineA: a, lineB: '', status: 'removed' });
      else if (a === b) result.push({ lineA: a, lineB: b, status: 'same' });
      else result.push({ lineA: a, lineB: b, status: 'changed' });
    }
    return result;
  }, [textA, textB]);

  const changes = diff.filter((d) => d.status !== 'same').length;
  const loadSample = () => { setTextA(SAMPLE_A); setTextB(SAMPLE_B); };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">Paste two versions of text to compare</p>
        <button onClick={loadSample} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1"><Sparkles className="w-3 h-3" /> Try Sample</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Original</label>
          <textarea value={textA} onChange={(e) => setTextA(e.target.value)} placeholder="Paste original text…" className="w-full h-36 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
        </div>
        <div className="space-y-2">
          <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Modified</label>
          <textarea value={textB} onChange={(e) => setTextB(e.target.value)} placeholder="Paste modified text…" className="w-full h-36 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
        </div>
      </div>
      {diff.length > 0 && (
        <div className="space-y-2 animate-in fade-in duration-200">
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span>{changes} line{changes !== 1 ? 's' : ''} changed</span>
            <span className="text-primary">{diff.filter(d => d.status === 'added').length} added</span>
            <span className="text-destructive">{diff.filter(d => d.status === 'removed').length} removed</span>
            <span className="text-chart-4">{diff.filter(d => d.status === 'changed').length} modified</span>
          </div>
          <div className="rounded-lg border border-border overflow-hidden text-xs font-mono">
            {diff.map((d, i) => (
              <div key={i} className={`flex border-b border-border last:border-0 ${d.status === 'same' ? '' : d.status === 'added' ? 'bg-primary/5' : d.status === 'removed' ? 'bg-destructive/5' : 'bg-chart-4/5'}`}>
                <span className="w-8 text-center py-1 text-muted-foreground border-r border-border shrink-0">{i + 1}</span>
                <span className={`flex-1 py-1 px-2 ${d.status === 'removed' ? 'text-destructive line-through' : d.status === 'added' ? 'text-primary' : d.status === 'changed' ? 'text-chart-4' : 'text-foreground'}`}>
                  {d.status === 'changed' ? <><span className="text-destructive line-through">{d.lineA}</span>{' → '}<span className="text-primary">{d.lineB}</span></> : d.lineA || d.lineB || ' '}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
