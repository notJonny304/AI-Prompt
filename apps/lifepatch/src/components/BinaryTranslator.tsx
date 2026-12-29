import { useState, useMemo } from 'react';
import { Copy, Check, ArrowDown } from 'lucide-react';

export default function BinaryTranslator() {
  const [text, setText] = useState('Hello World');
  const [mode, setMode] = useState<'textToBin' | 'binToText'>('textToBin');
  const [separator, setSeparator] = useState(' ');
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    if (mode === 'textToBin') {
      if (!text) return '';
      return Array.from(text).map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(separator);
    } else {
      if (!text.trim()) return '';
      try {
        const bins = text.trim().split(/[\s,]+/).filter(Boolean);
        return bins.map(b => {
          const n = parseInt(b, 2);
          if (isNaN(n) || !/^[01]+$/.test(b)) throw new Error('Invalid');
          return String.fromCharCode(n);
        }).join('');
      } catch { return 'Invalid binary input'; }
    }
  }, [text, mode, separator]);

  // Breakdown table
  const breakdown = useMemo(() => {
    if (mode !== 'textToBin' || !text) return [];
    return Array.from(text).map(c => ({
      char: c, code: c.charCodeAt(0), binary: c.charCodeAt(0).toString(2).padStart(8, '0'),
      hex: c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'), octal: c.charCodeAt(0).toString(8),
    }));
  }, [text, mode]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const totalBits = mode === 'textToBin' ? text.length * 8 : 0;
  const totalBytes = mode === 'textToBin' ? text.length : 0;

  return (
    <div className="space-y-5">
      <div className="flex gap-2">
        <button onClick={() => setMode('textToBin')} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === 'textToBin' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>Text → Binary</button>
        <button onClick={() => setMode('binToText')} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === 'binToText' ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>Binary → Text</button>
      </div>

      {mode === 'textToBin' && (
        <div className="flex gap-2 items-end">
          <div>
            <label className="text-xs text-muted-foreground block mb-1">Separator</label>
            <select value={separator} onChange={e => setSeparator(e.target.value)} className="tool-input w-24 text-xs">
              <option value=" ">Space</option>
              <option value="">None</option>
              <option value=", ">Comma</option>
              <option value="\n">Newline</option>
            </select>
          </div>
        </div>
      )}

      <div>
        <label className="text-xs text-muted-foreground mb-1 block">{mode === 'textToBin' ? 'Text Input' : 'Binary Input'}</label>
        <textarea value={text} onChange={e => setText(e.target.value)} className={`tool-input min-h-[80px] resize-y ${mode === 'binToText' ? 'font-mono' : ''}`}
          placeholder={mode === 'textToBin' ? 'Type text…' : 'Enter binary (01001000 01100101…)'} />
      </div>

      <div className="flex items-center justify-center"><ArrowDown className="w-4 h-4 text-muted-foreground" /></div>

      <div>
        <div className="flex justify-between items-center mb-1">
          <label className="text-xs text-muted-foreground">Output</label>
          {output && <button onClick={copy} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1">
            {copied ? <Check className="w-3 h-3 text-primary" /> : <Copy className="w-3 h-3" />} Copy
          </button>}
        </div>
        <pre className="tool-input font-mono text-xs min-h-[60px] whitespace-pre-wrap break-all">{output || '—'}</pre>
      </div>

      {mode === 'textToBin' && totalBits > 0 && (
        <div className="grid grid-cols-3 gap-2">
          <div className="stat-card"><p className="text-lg font-bold font-mono">{text.length}</p><p className="text-[10px] text-muted-foreground">Characters</p></div>
          <div className="stat-card"><p className="text-lg font-bold font-mono">{totalBits}</p><p className="text-[10px] text-muted-foreground">Bits</p></div>
          <div className="stat-card"><p className="text-lg font-bold font-mono">{totalBytes}</p><p className="text-[10px] text-muted-foreground">Bytes</p></div>
        </div>
      )}

      {breakdown.length > 0 && breakdown.length <= 50 && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">Character Breakdown</p>
          <div className="max-h-48 overflow-y-auto">
            <table className="w-full text-xs">
              <thead><tr className="text-muted-foreground"><th className="text-left py-1 px-2">Char</th><th className="text-left py-1 px-2">Dec</th><th className="text-left py-1 px-2">Hex</th><th className="text-left py-1 px-2">Binary</th></tr></thead>
              <tbody>
                {breakdown.map((b, i) => (
                  <tr key={i} className="border-t border-border/30">
                    <td className="py-1 px-2 font-bold">{b.char === ' ' ? '␣' : b.char}</td>
                    <td className="py-1 px-2 font-mono text-muted-foreground">{b.code}</td>
                    <td className="py-1 px-2 font-mono text-muted-foreground">0x{b.hex}</td>
                    <td className="py-1 px-2 font-mono text-primary">{b.binary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
