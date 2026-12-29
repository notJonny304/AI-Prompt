import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

type Column = { id: string; title: string; cards: { id: string; text: string }[] };

export default function KanbanBoard() {
  const [columns, setColumns] = useState<Column[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-kanban') || 'null') ?? [
      { id: '1', title: 'To Do', cards: [{ id: 'a', text: 'Example task' }] },
      { id: '2', title: 'In Progress', cards: [] },
      { id: '3', title: 'Done', cards: [] },
    ]; } catch { return [{ id: '1', title: 'To Do', cards: [] }, { id: '2', title: 'In Progress', cards: [] }, { id: '3', title: 'Done', cards: [] }]; }
  });
  const [newCard, setNewCard] = useState<Record<string, string>>({});
  const [dragCard, setDragCard] = useState<{ colId: string; cardId: string } | null>(null);

  const save = (c: Column[]) => { setColumns(c); localStorage.setItem('lp-kanban', JSON.stringify(c)); };

  const addCard = (colId: string) => {
    const text = newCard[colId]?.trim(); if (!text) return;
    save(columns.map(c => c.id === colId ? { ...c, cards: [...c.cards, { id: Date.now().toString(), text }] } : c));
    setNewCard(p => ({ ...p, [colId]: '' }));
  };

  const delCard = (colId: string, cardId: string) => save(columns.map(c => c.id === colId ? { ...c, cards: c.cards.filter(x => x.id !== cardId) } : c));

  const onDragStart = (colId: string, cardId: string) => setDragCard({ colId, cardId });
  const onDrop = (targetColId: string) => {
    if (!dragCard || dragCard.colId === targetColId) { setDragCard(null); return; }
    const card = columns.find(c => c.id === dragCard.colId)?.cards.find(x => x.id === dragCard.cardId);
    if (!card) return;
    save(columns.map(c => {
      if (c.id === dragCard.colId) return { ...c, cards: c.cards.filter(x => x.id !== dragCard.cardId) };
      if (c.id === targetColId) return { ...c, cards: [...c.cards, card] };
      return c;
    }));
    setDragCard(null);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {columns.map(col => (
          <div key={col.id} className="rounded-xl border border-border p-3 min-h-[200px] bg-card/30"
            onDragOver={e => e.preventDefault()} onDrop={() => onDrop(col.id)}>
            <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3 flex items-center justify-between">
              {col.title} <span className="text-[10px] font-mono opacity-50">{col.cards.length}</span>
            </h3>
            <div className="space-y-1.5 mb-2">
              {col.cards.map(card => (
                <div key={card.id} draggable onDragStart={() => onDragStart(col.id, card.id)}
                  className="rounded-lg border border-border bg-card p-2.5 text-xs cursor-grab active:cursor-grabbing hover:border-primary/30 transition group flex items-start justify-between gap-1">
                  <span>{card.text}</span>
                  <button onClick={() => delCard(col.id, card.id)} className="opacity-0 group-hover:opacity-100 shrink-0 text-muted-foreground hover:text-destructive transition"><Trash2 className="w-3 h-3" /></button>
                </div>
              ))}
            </div>
            <div className="flex gap-1">
              <input value={newCard[col.id] || ''} onChange={e => setNewCard(p => ({ ...p, [col.id]: e.target.value }))} onKeyDown={e => e.key === 'Enter' && addCard(col.id)}
                placeholder="Add card…"
                className="flex-1 rounded-md border border-border bg-background px-2 py-1.5 text-[11px] focus:outline-none focus:ring-1 focus:ring-primary/30" />
              <button onClick={() => addCard(col.id)} className="p-1.5 rounded-md bg-primary text-primary-foreground hover:brightness-110 transition"><Plus className="w-3 h-3" /></button>
            </div>
          </div>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">Drag cards between columns to update status.</p>
    </div>
  );
}
