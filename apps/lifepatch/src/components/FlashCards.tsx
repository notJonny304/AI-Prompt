import { useState } from 'react';
import { RefreshCw, Plus, Trash2, Check } from 'lucide-react';

type Card = { id: string; front: string; back: string };

export default function FlashCards() {
  const [cards, setCards] = useState<Card[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-flashcards') || '[]'); } catch { return []; }
  });
  const [mode, setMode] = useState<'edit' | 'study'>('edit');
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [score, setScore] = useState({ correct: 0, wrong: 0 });

  const save = (c: Card[]) => { setCards(c); localStorage.setItem('lp-flashcards', JSON.stringify(c)); };
  const add = () => { if (!newFront.trim() || !newBack.trim()) return; save([...cards, { id: Date.now().toString(), front: newFront, back: newBack }]); setNewFront(''); setNewBack(''); };
  const del = (id: string) => save(cards.filter(c => c.id !== id));
  const next = (correct: boolean) => { setScore(s => correct ? { ...s, correct: s.correct + 1 } : { ...s, wrong: s.wrong + 1 }); setFlipped(false); setCurrentIdx(i => (i + 1) % cards.length); };
  const startStudy = () => { setMode('study'); setCurrentIdx(0); setFlipped(false); setScore({ correct: 0, wrong: 0 }); };

  return (
    <div className="space-y-4">
      <div className="flex gap-1.5">
        <button onClick={() => setMode('edit')} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${mode === 'edit' ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>Edit</button>
        <button onClick={startStudy} disabled={cards.length === 0} className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition ${mode === 'study' ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'} disabled:opacity-40`}>Study ({cards.length})</button>
      </div>
      {mode === 'edit' && (<>
        <div className="grid grid-cols-2 gap-2">
          <input value={newFront} onChange={e => setNewFront(e.target.value)} placeholder="Front (question)…"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <input value={newBack} onChange={e => setNewBack(e.target.value)} placeholder="Back (answer)…" onKeyDown={e => e.key === 'Enter' && add()}
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
        </div>
        <button onClick={add} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1"><Plus className="w-3 h-3" /> Add Card</button>
        <div className="space-y-1.5">
          {cards.map(c => (
            <div key={c.id} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <span className="text-xs font-bold flex-1 truncate">{c.front}</span>
              <span className="text-xs text-muted-foreground flex-1 truncate">{c.back}</span>
              <button onClick={() => del(c.id)} className="text-muted-foreground hover:text-destructive transition"><Trash2 className="w-3 h-3" /></button>
            </div>
          ))}
        </div>
      </>)}
      {mode === 'study' && cards.length > 0 && (
        <div className="space-y-4">
          <div className="text-center text-xs text-muted-foreground">Card {currentIdx + 1} of {cards.length} · ✓ {score.correct} · ✗ {score.wrong}</div>
          <button onClick={() => setFlipped(!flipped)}
            className="w-full min-h-[160px] rounded-2xl border-2 border-border p-8 flex items-center justify-center text-center hover:border-primary/30 transition-all">
            <span className={`text-lg font-bold ${flipped ? 'text-primary' : ''}`}>{flipped ? cards[currentIdx].back : cards[currentIdx].front}</span>
          </button>
          <p className="text-[10px] text-muted-foreground text-center">{flipped ? 'Did you get it right?' : 'Click to flip'}</p>
          {flipped && (
            <div className="flex justify-center gap-3">
              <button onClick={() => next(false)} className="px-5 py-2.5 rounded-lg bg-destructive/10 text-destructive border border-destructive/20 text-xs font-bold hover:bg-destructive/20 transition">✗ Wrong</button>
              <button onClick={() => next(true)} className="px-5 py-2.5 rounded-lg bg-green-500/10 text-green-500 border border-green-500/20 text-xs font-bold hover:bg-green-500/20 transition">✓ Correct</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
