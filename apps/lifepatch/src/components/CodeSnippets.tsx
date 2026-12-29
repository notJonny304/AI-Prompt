import { useState } from 'react';
import { Plus, Trash2, Copy, Check, Code } from 'lucide-react';

type Snippet = { id: string; title: string; language: string; code: string; tags: string[]; createdAt: number };

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'CSS', 'HTML', 'SQL', 'Bash', 'JSON', 'Rust', 'Go', 'Other'];

function usePersisted(): [Snippet[], (fn: (s: Snippet[]) => Snippet[]) => void] {
  const [snips, setSnips] = useState<Snippet[]>(() => { try { return JSON.parse(localStorage.getItem('lp-snippets') || '[]'); } catch { return []; } });
  const update = (fn: (s: Snippet[]) => Snippet[]) => { setSnips(prev => { const next = fn(prev); localStorage.setItem('lp-snippets', JSON.stringify(next)); return next; }); };
  return [snips, update];
}

export default function CodeSnippets() {
  const [snippets, updateSnippets] = usePersisted();
  const [title, setTitle] = useState('');
  const [lang, setLang] = useState('JavaScript');
  const [code, setCode] = useState('');
  const [tags, setTags] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [filterLang, setFilterLang] = useState('All');
  const [copied, setCopied] = useState('');
  const [expanded, setExpanded] = useState<string | null>(null);

  const add = () => {
    if (!title.trim() || !code.trim()) return;
    updateSnippets(s => [{ id: crypto.randomUUID(), title: title.trim(), language: lang, code, tags: tags.split(',').map(t => t.trim()).filter(Boolean), createdAt: Date.now() }, ...s]);
    setTitle(''); setCode(''); setTags(''); setShowAdd(false);
  };

  const copy = (val: string, id: string) => { navigator.clipboard.writeText(val); setCopied(id); setTimeout(() => setCopied(''), 1500); };

  const filtered = snippets.filter(s => {
    if (filterLang !== 'All' && s.language !== filterLang) return false;
    if (search && !s.title.toLowerCase().includes(search.toLowerCase()) && !s.code.toLowerCase().includes(search.toLowerCase()) && !s.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))) return false;
    return true;
  });

  const usedLangs = [...new Set(snippets.map(s => s.language))];

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search snippets…" className="tool-input flex-1" />
        <button onClick={() => setShowAdd(!showAdd)} className="tool-btn flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> New</button>
      </div>

      {/* Filter */}
      <div className="flex gap-1.5 flex-wrap">
        <button onClick={() => setFilterLang('All')} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${filterLang === 'All' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>All ({snippets.length})</button>
        {usedLangs.map(l => (
          <button key={l} onClick={() => setFilterLang(l)} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${filterLang === l ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>{l}</button>
        ))}
      </div>

      {/* Add form */}
      {showAdd && (
        <div className="rounded-lg border border-border bg-muted/20 p-3 space-y-2.5">
          <div className="flex gap-2">
            <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title…" className="tool-input flex-1" autoFocus />
            <select value={lang} onChange={e => setLang(e.target.value)} className="tool-input w-32">{LANGUAGES.map(l => <option key={l}>{l}</option>)}</select>
          </div>
          <textarea value={code} onChange={e => setCode(e.target.value)} placeholder="Paste code…" className="tool-input font-mono text-xs min-h-[80px] resize-y" />
          <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Tags (comma separated)…" className="tool-input" />
          <div className="flex gap-2">
            <button onClick={add} disabled={!title.trim() || !code.trim()} className="tool-btn text-xs disabled:opacity-50">Save</button>
            <button onClick={() => setShowAdd(false)} className="tool-btn-secondary text-xs">Cancel</button>
          </div>
        </div>
      )}

      {/* Snippets list */}
      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {filtered.map(s => (
          <div key={s.id} className="rounded-lg border border-border bg-muted/20 p-3 hover:border-primary/30 transition group">
            <div className="flex items-center gap-2 mb-2">
              <Code className="w-3.5 h-3.5 text-primary shrink-0" />
              <button onClick={() => setExpanded(expanded === s.id ? null : s.id)} className="flex-1 text-left text-xs font-semibold hover:text-primary transition">{s.title}</button>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted border border-border font-mono text-muted-foreground">{s.language}</span>
              <button onClick={() => copy(s.code, s.id)} className="shrink-0 p-1 rounded hover:bg-muted">
                {copied === s.id ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>
              <button onClick={() => updateSnippets(ss => ss.filter(x => x.id !== s.id))} className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
            {(expanded === s.id) && <pre className="text-[11px] font-mono bg-muted/50 rounded-md px-3 py-2 border border-border/50 overflow-x-auto whitespace-pre-wrap break-all max-h-48">{s.code}</pre>}
            {s.tags.length > 0 && <div className="flex gap-1 mt-1.5">{s.tags.map(t => <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/10 text-primary">{t}</span>)}</div>}
          </div>
        ))}
        {filtered.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No snippets {search || filterLang !== 'All' ? 'match your filter' : 'yet — add your first one'}.</p>}
      </div>
    </div>
  );
}
