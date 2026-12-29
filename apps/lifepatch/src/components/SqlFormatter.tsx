import { useState, useMemo } from 'react';
import { Copy, Check, RotateCcw, Download } from 'lucide-react';

const KEYWORDS = [
  'SELECT','FROM','WHERE','AND','OR','JOIN','LEFT','RIGHT','INNER','OUTER','FULL','CROSS',
  'ON','ORDER BY','GROUP BY','HAVING','LIMIT','OFFSET','INSERT','INTO','VALUES','UPDATE',
  'SET','DELETE','CREATE','TABLE','ALTER','DROP','INDEX','DISTINCT','AS','IN','NOT','NULL',
  'IS','BETWEEN','LIKE','EXISTS','UNION','ALL','CASE','WHEN','THEN','ELSE','END',
  'COUNT','SUM','AVG','MIN','MAX','COALESCE','IFNULL','CAST','WITH','RECURSIVE','RETURNING',
];

export default function SqlFormatter() {
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [indent, setIndent] = useState(2);
  const [uppercase, setUppercase] = useState(true);

  const formatted = useMemo(() => {
    if (!input.trim()) return '';
    let r = input.trim();

    // Uppercase keywords
    if (uppercase) {
      KEYWORDS.forEach(k => {
        r = r.replace(new RegExp('\\b' + k.replace(/ /g, '\\s+') + '\\b', 'gi'), k);
      });
    }

    // Add newlines before major clauses
    const majorClauses = ['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'JOIN', 'LEFT JOIN', 'RIGHT JOIN',
      'INNER JOIN', 'OUTER JOIN', 'FULL JOIN', 'CROSS JOIN', 'ON', 'ORDER BY', 'GROUP BY',
      'HAVING', 'LIMIT', 'OFFSET', 'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
      'CREATE TABLE', 'ALTER TABLE', 'DROP', 'UNION', 'UNION ALL', 'WITH', 'RETURNING'];

    majorClauses.forEach(clause => {
      const escaped = clause.replace(/ /g, '\\s+');
      r = r.replace(new RegExp('\\s+(' + escaped + ')\\b', 'gi'), '\n$1');
    });

    // Indent sub-clauses
    const lines = r.split('\n').map(l => l.trim()).filter(Boolean);
    const indentStr = ' '.repeat(indent);
    const result = lines.map(line => {
      const upper = line.toUpperCase().trimStart();
      if (upper.startsWith('AND ') || upper.startsWith('OR ') || upper.startsWith('ON ')) {
        return indentStr + line;
      }
      return line;
    });

    return result.join('\n');
  }, [input, indent, uppercase]);

  const copy = () => { navigator.clipboard.writeText(formatted); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const download = () => {
    const blob = new Blob([formatted], { type: 'text/sql' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'query.sql'; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>Indent:</span>
          {[2, 4].map(n => (
            <button key={n} onClick={() => setIndent(n)}
              className={`px-2 py-1 rounded font-mono border transition ${indent === n ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border'}`}>{n}</button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-xs text-muted-foreground cursor-pointer">
          <input type="checkbox" checked={uppercase} onChange={e => setUppercase(e.target.checked)} className="accent-primary" /> Uppercase keywords
        </label>
        <button onClick={() => setInput('')} className="ml-auto text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
          <RotateCcw className="w-3 h-3" /> Clear
        </button>
      </div>
      <textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Paste SQL query here…" rows={6}
        className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none" />
      {formatted && (
        <>
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">Formatted</span>
          </div>
          <pre className="rounded-lg border border-border bg-card p-4 text-xs font-mono text-foreground overflow-x-auto whitespace-pre-wrap select-all max-h-64">
            {formatted}
          </pre>
          <div className="flex gap-2">
            <button onClick={copy} className="tool-btn flex items-center gap-1.5 text-xs">
              {copied ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
            </button>
            <button onClick={download} className="tool-btn flex items-center gap-1.5 text-xs">
              <Download className="w-3 h-3" /> Download .sql
            </button>
          </div>
        </>
      )}
    </div>
  );
}
