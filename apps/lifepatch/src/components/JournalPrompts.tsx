import { useState } from 'react';
import { Lightbulb, RefreshCw } from 'lucide-react';

const PROMPTS = [
  "What am I grateful for today?", "What's one thing I learned this week?", "What challenge am I currently facing?",
  "Describe a moment that made you smile recently.", "What would I tell my younger self?", "What's my biggest priority right now?",
  "Write about someone who inspires you.", "What does my ideal day look like?", "What fear would I conquer if I could?",
  "What's something I've been putting off?", "Describe a place that makes you feel at peace.", "What's a skill I want to develop?",
  "Write about a turning point in your life.", "What makes me unique?", "If I could change one thing about the world…",
  "What boundaries do I need to set?", "Describe your perfect weekend.", "What am I most proud of?",
  "Write a letter to your future self.", "What does success mean to me?",
];

export default function JournalPrompts() {
  const [prompt, setPrompt] = useState(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  const [entry, setEntry] = useState('');
  const [entries, setEntries] = useState<{prompt:string;text:string;date:string}[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-journal') || '[]'); } catch { return []; }
  });

  const newPrompt = () => setPrompt(PROMPTS[Math.floor(Math.random() * PROMPTS.length)]);
  const saveEntry = () => {
    if (!entry.trim()) return;
    const next = [{ prompt, text: entry, date: new Date().toISOString() }, ...entries].slice(0, 50);
    setEntries(next); localStorage.setItem('lp-journal', JSON.stringify(next));
    setEntry(''); newPrompt();
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-border p-6 text-center bg-gradient-to-br from-primary/5 to-transparent">
        <Lightbulb className="w-6 h-6 text-primary mx-auto mb-3" />
        <p className="text-base font-bold mb-4">{prompt}</p>
        <button onClick={newPrompt} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1 mx-auto">
          <RefreshCw className="w-3 h-3" /> New prompt
        </button>
      </div>
      <textarea value={entry} onChange={e => setEntry(e.target.value)} placeholder="Start writing…" rows={5}
        className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
      <button onClick={saveEntry} disabled={!entry.trim()}
        className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition disabled:opacity-40">Save Entry</button>
      {entries.length > 0 && (
        <div className="space-y-2 mt-4">
          <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Past Entries ({entries.length})</p>
          {entries.slice(0, 5).map((e, i) => (
            <div key={i} className="rounded-lg border border-border p-3 space-y-1">
              <p className="text-[10px] text-primary font-bold">{e.prompt}</p>
              <p className="text-xs text-foreground line-clamp-2">{e.text}</p>
              <p className="text-[9px] text-muted-foreground">{new Date(e.date).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
