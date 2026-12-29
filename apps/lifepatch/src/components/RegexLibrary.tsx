import { useState, useMemo } from 'react';
import { Copy, Check, Shuffle, RefreshCw } from 'lucide-react';

const PATTERNS: Record<string, { label: string; pattern: string; example: string; desc: string }> = {
  email: { label: 'Email', pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$', example: 'user@example.com', desc: 'Validates email addresses' },
  url: { label: 'URL', pattern: 'https?:\\/\\/(www\\.)?[-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6}\\b([-a-zA-Z0-9()@:%_\\+.~#?&//=]*)', example: 'https://example.com/page?q=1', desc: 'Matches HTTP/HTTPS URLs' },
  phone: { label: 'Phone (US)', pattern: '\\+?1?[-.\\s]?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}', example: '+1 (555) 123-4567', desc: 'US phone numbers' },
  ipv4: { label: 'IPv4', pattern: '\\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\\b', example: '192.168.1.1', desc: 'IPv4 addresses' },
  date_iso: { label: 'Date (ISO)', pattern: '\\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\\d|3[01])', example: '2024-01-15', desc: 'ISO 8601 date format' },
  hex_color: { label: 'Hex Color', pattern: '#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\\b', example: '#ff5733', desc: 'CSS hex color codes' },
  password: { label: 'Strong Password', pattern: '(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,}', example: 'MyP@ss1word', desc: 'Min 8 chars, upper, lower, digit, special' },
  slug: { label: 'URL Slug', pattern: '^[a-z0-9]+(?:-[a-z0-9]+)*$', example: 'my-cool-post', desc: 'URL-friendly slugs' },
  username: { label: 'Username', pattern: '^[a-zA-Z0-9_]{3,20}$', example: 'cool_user42', desc: '3-20 alphanumeric + underscore' },
  html_tag: { label: 'HTML Tag', pattern: '<\\/?[a-z][a-z0-9]*\\b[^>]*>', example: '<div class="test">', desc: 'Opening/closing HTML tags' },
  uuid: { label: 'UUID', pattern: '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}', example: '550e8400-e29b-41d4-a716-446655440000', desc: 'UUID v4 format' },
  credit_card: { label: 'Credit Card', pattern: '\\b(?:4[0-9]{12}(?:[0-9]{3})?|5[1-5][0-9]{14}|3[47][0-9]{13})\\b', example: '4111111111111111', desc: 'Visa, MC, Amex numbers' },
};

export default function RegexLibrary() {
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState('');

  const filtered = useMemo(() => {
    const entries = Object.entries(PATTERNS);
    if (!search) return entries;
    const q = search.toLowerCase();
    return entries.filter(([, v]) => v.label.toLowerCase().includes(q) || v.desc.toLowerCase().includes(q));
  }, [search]);

  const copy = (val: string, key: string) => { navigator.clipboard.writeText(val); setCopied(key); setTimeout(() => setCopied(''), 1500); };

  return (
    <div className="space-y-4">
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search patterns…" className="tool-input" />

      <div className="space-y-2 max-h-[500px] overflow-y-auto">
        {filtered.map(([key, p]) => (
          <div key={key} className="rounded-lg border border-border bg-muted/20 p-3 hover:border-primary/30 transition group">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold">{p.label}</span>
              <span className="text-[10px] text-muted-foreground">{p.desc}</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-[11px] font-mono bg-muted/50 rounded px-2.5 py-1.5 border border-border/50 break-all">{p.pattern}</code>
              <button onClick={() => copy(p.pattern, key)} className="shrink-0 p-1.5 rounded hover:bg-muted transition">
                {copied === key ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}
              </button>
            </div>
            <p className="text-[10px] text-muted-foreground mt-1.5">Example: <code className="text-primary">{p.example}</code></p>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted-foreground">{filtered.length} patterns available. Click copy to use in your regex tester.</p>
    </div>
  );
}
