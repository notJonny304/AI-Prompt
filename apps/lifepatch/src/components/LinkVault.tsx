import { useState, useMemo } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, ExternalLink, Search, X } from 'lucide-react';

type LinkEntry = {
  id: number;
  url: string;
  category: string;
  read: boolean;
  addedAt: string;
};

const CATEGORIES = ['Article', 'Video', 'Tool', 'Reference', 'Social', 'Other'];

export default function LinkVault() {
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState('Article');
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [links, setLinks] = useState<LinkEntry[]>([
    { id: 1, url: 'https://example.com/design-systems', category: 'Article', read: false, addedAt: 'Today' },
    { id: 2, url: 'https://youtube.com/watch?v=abc123', category: 'Video', read: true, addedAt: 'Yesterday' },
  ]);

  const addLink = () => {
    if (!url.trim()) return;
    setLinks((prev) => [
      { id: Date.now(), url: url.trim(), category, read: false, addedAt: 'Just now' },
      ...prev,
    ]);
    setUrl('');
  };

  const toggleRead = (id: number) => setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, read: !l.read } : l)));
  const deleteLink = (id: number) => setLinks((prev) => prev.filter((l) => l.id !== id));
  const clearRead = () => setLinks((prev) => prev.filter((l) => !l.read));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') addLink();
  };

  const filtered = useMemo(() => {
    return links.filter((l) => {
      if (filterCat !== 'All' && l.category !== filterCat) return false;
      if (search && !l.url.toLowerCase().includes(search.toLowerCase()) && !l.category.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
  }, [links, filterCat, search]);

  const readCount = links.filter((l) => l.read).length;

  return (
    <div className="space-y-4">
      {/* Input row */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Paste a URL to save (Enter to submit)…"
          className="flex-1 rounded-lg bg-muted border border-border px-4 py-2.5 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-lg bg-muted border border-border px-3 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition appearance-none cursor-pointer"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
        <button
          onClick={addLink}
          disabled={!url.trim()}
          className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:brightness-110 transition disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          <Plus className="w-4 h-4" /> Save
        </button>
      </div>

      {/* Search + filter bar */}
      {links.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search links…"
              className="w-full rounded-lg bg-muted border border-border pl-9 pr-8 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {['All', ...CATEGORIES].map((c) => (
              <button
                key={c}
                onClick={() => setFilterCat(c)}
                className={`text-xs px-2.5 py-1.5 rounded-full border transition ${
                  filterCat === c
                    ? 'border-primary/40 bg-primary/10 text-primary'
                    : 'border-border bg-secondary/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Table */}
      {links.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground text-sm">No links saved yet. Add one above!</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">No links match your search or filter.</div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 w-8"></th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">URL</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden sm:table-cell">Category</th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">Added</th>
                <th className="px-4 py-3 w-10"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((link) => (
                <tr key={link.id} className={`border-b border-border last:border-0 transition ${link.read ? 'opacity-50' : ''}`}>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleRead(link.id)} className="text-muted-foreground hover:text-primary transition">
                      {link.read ? <CheckCircle2 className="w-4 h-4 text-primary" /> : <Circle className="w-4 h-4" />}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`text-sm font-mono hover:text-primary transition flex items-center gap-1.5 ${link.read ? 'line-through text-muted-foreground' : 'text-accent'}`}
                    >
                      <span className="truncate max-w-[200px] sm:max-w-[300px]">{link.url}</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground">{link.category}</span>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted-foreground hidden md:table-cell">{link.addedAt}</td>
                  <td className="px-4 py-3">
                    <button onClick={() => deleteLink(link.id)} className="text-muted-foreground hover:text-destructive transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {links.length > 0 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{readCount} of {links.length} read{filtered.length < links.length ? ` · showing ${filtered.length}` : ''}</span>
          {readCount > 0 && (
            <button onClick={clearRead} className="text-destructive hover:text-destructive/80 transition flex items-center gap-1">
              <Trash2 className="w-3 h-3" /> Clear Read
            </button>
          )}
        </div>
      )}
    </div>
  );
}
