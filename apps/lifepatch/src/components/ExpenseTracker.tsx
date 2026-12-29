import { useState } from 'react';
import { Plus, Trash2, DollarSign, TrendingUp, TrendingDown } from 'lucide-react';

type Expense = { id: string; name: string; amount: number; category: string; date: string };

const CATEGORIES = ['Food', 'Transport', 'Entertainment', 'Shopping', 'Bills', 'Health', 'Education', 'Other'];
const CAT_COLORS: Record<string, string> = { Food: 'bg-orange-500', Transport: 'bg-blue-500', Entertainment: 'bg-purple-500', Shopping: 'bg-pink-500', Bills: 'bg-red-500', Health: 'bg-green-500', Education: 'bg-cyan-500', Other: 'bg-gray-500' };

function usePersistedExpenses(): [Expense[], (fn: (e: Expense[]) => Expense[]) => void] {
  const [expenses, setExpenses] = useState<Expense[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-expenses') || '[]'); } catch { return []; }
  });
  const update = (fn: (e: Expense[]) => Expense[]) => {
    setExpenses(prev => { const next = fn(prev); localStorage.setItem('lp-expenses', JSON.stringify(next)); return next; });
  };
  return [expenses, update];
}

export default function ExpenseTracker() {
  const [expenses, updateExpenses] = usePersistedExpenses();
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [filter, setFilter] = useState('all');

  const addExpense = () => {
    const amt = parseFloat(amount);
    if (!name.trim() || isNaN(amt) || amt <= 0) return;
    updateExpenses(e => [{ id: crypto.randomUUID(), name: name.trim(), amount: amt, category, date: new Date().toISOString() }, ...e]);
    setName(''); setAmount('');
  };

  const thisMonth = new Date().toISOString().slice(0, 7);
  const monthExpenses = expenses.filter(e => e.date.startsWith(thisMonth));
  const total = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const filtered = filter === 'all' ? monthExpenses : monthExpenses.filter(e => e.category === filter);

  const byCategory = CATEGORIES.map(c => ({ name: c, total: monthExpenses.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  const maxCat = Math.max(...byCategory.map(c => c.total), 1);

  return (
    <div className="space-y-5">
      {/* Summary */}
      <div className="grid grid-cols-3 gap-2">
        <div className="stat-card"><p className="text-lg font-bold font-mono">${total.toFixed(2)}</p><p className="text-[10px] text-muted-foreground">This Month</p></div>
        <div className="stat-card"><p className="text-lg font-bold">{monthExpenses.length}</p><p className="text-[10px] text-muted-foreground">Transactions</p></div>
        <div className="stat-card"><p className="text-lg font-bold font-mono">${monthExpenses.length ? (total / monthExpenses.length).toFixed(2) : '0.00'}</p><p className="text-[10px] text-muted-foreground">Average</p></div>
      </div>

      {/* Add expense */}
      <div className="flex gap-2 flex-wrap">
        <input value={name} onChange={e => setName(e.target.value)} placeholder="Expense name…" className="tool-input flex-1 min-w-[120px]" />
        <div className="relative">
          <DollarSign className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="number" value={amount} onChange={e => setAmount(e.target.value)} onKeyDown={e => e.key === 'Enter' && addExpense()} placeholder="0.00" className="tool-input pl-7 w-24 font-mono" min={0} step={0.01} />
        </div>
        <select value={category} onChange={e => setCategory(e.target.value)} className="tool-input w-32">{CATEGORIES.map(c => <option key={c}>{c}</option>)}</select>
        <button onClick={addExpense} disabled={!name.trim() || !amount} className="tool-btn flex items-center gap-1.5 disabled:opacity-50"><Plus className="w-3.5 h-3.5" /> Add</button>
      </div>

      {/* Category breakdown */}
      {byCategory.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-medium text-muted-foreground">By Category</p>
          {byCategory.map(c => (
            <div key={c.name} className="space-y-1">
              <div className="flex justify-between text-xs"><span>{c.name}</span><span className="font-mono">${c.total.toFixed(2)} ({Math.round((c.total / total) * 100)}%)</span></div>
              <div className="w-full h-2 rounded-full bg-secondary overflow-hidden">
                <div className={`h-full rounded-full ${CAT_COLORS[c.name] || 'bg-primary'} transition-all`} style={{ width: `${(c.total / maxCat) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Filter */}
      <div className="flex gap-1.5 flex-wrap">
        <button onClick={() => setFilter('all')} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${filter === 'all' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>All</button>
        {CATEGORIES.map(c => (
          <button key={c} onClick={() => setFilter(c)} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${filter === c ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>{c}</button>
        ))}
      </div>

      {/* List */}
      <div className="max-h-64 overflow-y-auto space-y-1">
        {filtered.map(e => (
          <div key={e.id} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/30 border border-border/50 group">
            <span className={`w-2 h-2 rounded-full shrink-0 ${CAT_COLORS[e.category] || 'bg-primary'}`} />
            <span className="flex-1 text-xs font-medium truncate">{e.name}</span>
            <span className="text-[10px] text-muted-foreground">{e.category}</span>
            <span className="text-xs font-mono font-medium">${e.amount.toFixed(2)}</span>
            <button onClick={() => updateExpenses(es => es.filter(x => x.id !== e.id))} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition">
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-xs text-muted-foreground text-center py-6">No expenses yet this month.</p>}
      </div>

      {expenses.length > 0 && (
        <button onClick={() => updateExpenses(() => [])} className="text-[11px] text-destructive hover:underline">Clear all expenses</button>
      )}
    </div>
  );
}
