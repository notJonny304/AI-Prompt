import { useState } from 'react';
import { Plus, X, Trash2 } from 'lucide-react';

type Note = { id: number; text: string; color: string };
const COLORS = ['bg-chart-1/15 border-chart-1/30', 'bg-chart-2/15 border-chart-2/30', 'bg-chart-3/15 border-chart-3/30', 'bg-chart-4/15 border-chart-4/30', 'bg-chart-5/15 border-chart-5/30'];

export default function StickyNotes() {
  const [notes, setNotes] = useState<Note[]>([
    { id: 1, text: 'Welcome to Sticky Notes! Click any note to edit it.', color: COLORS[0] },
    { id: 2, text: 'Use the + button to add new notes.', color: COLORS[1] },
  ]);
  const [editing, setEditing] = useState<number | null>(null);

  const addNote = () => {
    const n: Note = { id: Date.now(), text: '', color: COLORS[notes.length % COLORS.length] };
    setNotes((p) => [...p, n]);
    setEditing(n.id);
  };

  const updateNote = (id: number, text: string) => setNotes((p) => p.map((n) => n.id === id ? { ...n, text } : n));
  const deleteNote = (id: number) => { setNotes((p) => p.filter((n) => n.id !== id)); setEditing(null); };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {notes.map((note) => (
          <div key={note.id} className={`rounded-lg border p-4 min-h-[120px] relative group ${note.color}`}>
            {editing === note.id ? (
              <textarea autoFocus value={note.text} onChange={(e) => updateNote(note.id, e.target.value)} onBlur={() => setEditing(null)} className="w-full h-full min-h-[80px] bg-transparent text-sm text-foreground resize-none focus:outline-none" placeholder="Type your note…" />
            ) : (
              <p onClick={() => setEditing(note.id)} className="text-sm text-foreground cursor-pointer whitespace-pre-wrap min-h-[80px]">{note.text || <span className="text-muted-foreground italic">Click to edit…</span>}</p>
            )}
            <button onClick={() => deleteNote(note.id)} className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition"><X className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>
      <button onClick={addNote} className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition flex items-center justify-center gap-2"><Plus className="w-4 h-4" /> Add Note</button>
      <p className="text-xs text-muted-foreground text-center">{notes.length} note{notes.length !== 1 ? 's' : ''}</p>
    </div>
  );
}
