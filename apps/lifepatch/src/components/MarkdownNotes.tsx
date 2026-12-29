import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

type Note = { id: string; title: string; content: string; date: string };

export default function MarkdownNotes() {
  const [notes, setNotes] = useState<Note[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-md-notes') || '[]'); } catch { return []; }
  });
  const [activeId, setActiveId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');

  const save = (n: Note[]) => { setNotes(n); localStorage.setItem('lp-md-notes', JSON.stringify(n)); };
  const add = () => {
    const note: Note = { id: Date.now().toString(), title: 'New Note', content: '', date: new Date().toISOString() };
    save([note, ...notes]); setActiveId(note.id); setEditTitle(note.title); setEditContent('');
  };
  const select = (n: Note) => { setActiveId(n.id); setEditTitle(n.title); setEditContent(n.content); };
  const del = (id: string) => { save(notes.filter(n => n.id !== id)); if (activeId === id) setActiveId(null); };
  const saveNote = () => { if (!activeId) return; save(notes.map(n => n.id === activeId ? { ...n, title: editTitle, content: editContent, date: new Date().toISOString() } : n)); };

  return (
    <div className="flex gap-3 min-h-[400px]">
      <div className="w-48 shrink-0 space-y-1 border-r border-border pr-3">
        <button onClick={add} className="w-full flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-medium text-primary hover:bg-primary/5 transition">
          <Plus className="w-3 h-3" /> New Note
        </button>
        {notes.map(n => (
          <button key={n.id} onClick={() => select(n)}
            className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition group ${n.id === activeId ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground hover:bg-muted/30'}`}>
            <div className="flex items-center justify-between">
              <span className="truncate font-medium">{n.title}</span>
              <button onClick={e => { e.stopPropagation(); del(n.id); }} className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            <p className="text-[9px] text-muted-foreground mt-0.5">{new Date(n.date).toLocaleDateString()}</p>
          </button>
        ))}
      </div>
      <div className="flex-1 space-y-2">
        {activeId ? (<>
          <input value={editTitle} onChange={e => setEditTitle(e.target.value)} onBlur={saveNote}
            className="w-full text-lg font-bold bg-transparent border-none focus:outline-none" />
          <textarea value={editContent} onChange={e => setEditContent(e.target.value)} onBlur={saveNote}
            placeholder="Start writing..." rows={16}
            className="w-full rounded-lg border border-border bg-background px-4 py-3 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none font-mono" />
        </>) : (
          <div className="flex items-center justify-center h-full text-sm text-muted-foreground">Select or create a note</div>
        )}
      </div>
    </div>
  );
}
