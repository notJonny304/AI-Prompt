import { useState, useMemo } from 'react';
import { Copy, Check, ArrowRightLeft } from 'lucide-react';

export default function CsvJsonConverter() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'csvToJson' | 'jsonToCsv'>('csvToJson');
  const [delimiter, setDelimiter] = useState(',');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (!input.trim()) return '';
    try {
      if (mode === 'csvToJson') {
        const lines = input.trim().split('\n');
        if (lines.length < 2) return '[]';
        const headers = parseCsvLine(lines[0], delimiter);
        const rows = lines.slice(1).map(line => {
          const vals = parseCsvLine(line, delimiter);
          const obj: Record<string, string> = {};
          headers.forEach((h, i) => { obj[h.trim()] = (vals[i] || '').trim(); });
          return obj;
        });
        return JSON.stringify(rows, null, 2);
      } else {
        const data = JSON.parse(input);
        const arr = Array.isArray(data) ? data : [data];
        if (arr.length === 0) return '';
        const headers = Object.keys(arr[0]);
        const lines = [headers.join(delimiter)];
        for (const row of arr) {
          lines.push(headers.map(h => {
            const v = String(row[h] ?? '');
            return v.includes(delimiter) || v.includes('"') || v.includes('\n') ? `"${v.replace(/"/g, '""')}"` : v;
          }).join(delimiter));
        }
        return lines.join('\n');
      }
    } catch (e: any) { return `Error: ${e.message}`; }
  }, [input, mode, delimiter]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const sampleCsv = 'name,email,role\nAlice,alice@example.com,Admin\nBob,bob@example.com,Editor\nCharlie,charlie@example.com,Viewer';
  const sampleJson = JSON.stringify([{ name: 'Alice', email: 'alice@example.com', role: 'Admin' }, { name: 'Bob', email: 'bob@example.com', role: 'Editor' }], null, 2);

  return (
    <div className="space-y-4">
      <div className="flex gap-2 items-center">
        <button onClick={() => setMode('csvToJson')} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === 'csvToJson' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>CSV → JSON</button>
        <button onClick={() => setMode('jsonToCsv')} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === 'jsonToCsv' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>JSON → CSV</button>
      </div>
      <div className="flex gap-2 items-end">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Delimiter</label>
          <select value={delimiter} onChange={e => setDelimiter(e.target.value)} className="tool-input w-24">
            <option value=",">,  (comma)</option>
            <option value=";">; (semicolon)</option>
            <option value="\t">Tab</option>
            <option value="|">| (pipe)</option>
          </select>
        </div>
        <button onClick={() => setInput(mode === 'csvToJson' ? sampleCsv : sampleJson)} className="tool-btn-secondary text-xs">Try Sample</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Input ({mode === 'csvToJson' ? 'CSV' : 'JSON'})</label>
          <textarea value={input} onChange={e => setInput(e.target.value)} placeholder={mode === 'csvToJson' ? 'Paste CSV…' : 'Paste JSON…'} className="tool-input font-mono text-xs min-h-[200px] resize-y" />
        </div>
        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="text-xs text-muted-foreground">Output ({mode === 'csvToJson' ? 'JSON' : 'CSV'})</label>
            {output && <button onClick={copy} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">{copied ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />} Copy</button>}
          </div>
          <pre className="tool-input font-mono text-xs min-h-[200px] overflow-auto whitespace-pre-wrap">{output}</pre>
        </div>
      </div>
      {output && !output.startsWith('Error') && (
        <p className="text-[11px] text-muted-foreground">
          {mode === 'csvToJson' ? `Parsed ${(JSON.parse(output) as unknown[]).length} records` : `Generated ${output.split('\n').length - 1} rows`}
        </p>
      )}
    </div>
  );
}

function parseCsvLine(line: string, delim: string): string[] {
  const result: string[] = [];
  let current = '', inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQuotes) {
      if (c === '"' && line[i + 1] === '"') { current += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else current += c;
    } else {
      if (c === '"') inQuotes = true;
      else if (c === delim) { result.push(current); current = ''; }
      else current += c;
    }
  }
  result.push(current);
  return result;
}
