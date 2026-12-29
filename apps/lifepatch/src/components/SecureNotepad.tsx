import { useState, useCallback } from 'react';
import { Lock, Unlock, Copy, Check, Trash2 } from 'lucide-react';

export default function SecureNotepad() {
  const [notes, setNotes] = useState<{id:string;text:string;locked:boolean;password:string}[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-secure-notes') || '[]'); } catch { return []; }
  });
  const [newText, setNewText] = useState('');
  const [newPass, setNewPass] = useState('');
  const [unlockPass, setUnlockPass] = useState<Record<string,string>>({});

  const save = (n: typeof notes) => { setNotes(n); localStorage.setItem('lp-secure-notes', JSON.stringify(n)); };
  const add = () => {
    if (!newText.trim() || !newPass.trim()) return;
    save([...notes, { id: Date.now().toString(), text: newText, locked: true, password: newPass }]);
    setNewText(''); setNewPass('');
  };
  const tryUnlock = (id: string) => {
    const note = notes.find(n => n.id === id);
    if (note && unlockPass[id] === note.password) save(notes.map(n => n.id === id ? { ...n, locked: false } : n));
  };
  const del = (id: string) => save(notes.filter(n => n.id !== id));

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-border p-4 space-y-3">
        <textarea value={newText} onChange={e => setNewText(e.target.value)} placeholder="Write a secure note…" rows={3}
          className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
        <div className="flex gap-2">
          <input type="password" value={newPass} onChange={e => setNewPass(e.target.value)} placeholder="Set a password…"
            className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
          <button onClick={add} disabled={!newText.trim() || !newPass.trim()}
            className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition disabled:opacity-40 flex items-center gap-1.5">
            <Lock className="w-3 h-3" /> Encrypt & Save
          </button>
        </div>
      </div>
      {notes.map(note => (
        <div key={note.id} className="rounded-lg border border-border p-4 space-y-2">
          {note.locked ? (
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground"><Lock className="w-3.5 h-3.5" /> Encrypted note</div>
              <div className="flex gap-2">
                <input type="password" placeholder="Enter password…" value={unlockPass[note.id] || ''} onChange={e => setUnlockPass(p => ({ ...p, [note.id]: e.target.value }))}
                  className="flex-1 rounded-lg border border-border bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30" />
                <button onClick={() => tryUnlock(note.id)} className="px-3 py-2 rounded-lg bg-secondary text-secondary-foreground text-xs hover:bg-secondary/80 transition flex items-center gap-1"><Unlock className="w-3 h-3" /> Unlock</button>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] text-green-500 flex items-center gap-1"><Unlock className="w-3 h-3" /> Decrypted</span>
                <button onClick={() => del(note.id)} className="text-muted-foreground hover:text-destructive transition"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
              <p className="text-sm whitespace-pre-wrap">{note.text}</p>
            </div>
          )}
        </div>
      ))}
      {notes.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No secure notes yet. Create one above.</p>}
    </div>
  );
}
