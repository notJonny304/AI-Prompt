import { useState, useMemo } from 'react';
import { Copy, Check, Download, Shuffle } from 'lucide-react';

const BLOCK_FONT: Record<string, string[]> = {
  A: ['█████','█   █','█████','█   █','█   █'], B: ['████ ','█   █','████ ','█   █','████ '],
  C: ['█████','█    ','█    ','█    ','█████'], D: ['████ ','█   █','█   █','█   █','████ '],
  E: ['█████','█    ','████ ','█    ','█████'], F: ['█████','█    ','████ ','█    ','█    '],
  G: ['█████','█    ','█ ███','█   █','█████'], H: ['█   █','█   █','█████','█   █','█   █'],
  I: ['█████','  █  ','  █  ','  █  ','█████'], J: ['█████','    █','    █','█   █','█████'],
  K: ['█   █','█  █ ','███  ','█  █ ','█   █'], L: ['█    ','█    ','█    ','█    ','█████'],
  M: ['█   █','██ ██','█ █ █','█   █','█   █'], N: ['█   █','██  █','█ █ █','█  ██','█   █'],
  O: ['█████','█   █','█   █','█   █','█████'], P: ['█████','█   █','█████','█    ','█    '],
  Q: ['█████','█   █','█ █ █','█  ██','█████'], R: ['█████','█   █','█████','█  █ ','█   █'],
  S: ['█████','█    ','█████','    █','█████'], T: ['█████','  █  ','  █  ','  █  ','  █  '],
  U: ['█   █','█   █','█   █','█   █','█████'], V: ['█   █','█   █','█   █',' █ █ ','  █  '],
  W: ['█   █','█   █','█ █ █','██ ██','█   █'], X: ['█   █',' █ █ ','  █  ',' █ █ ','█   █'],
  Y: ['█   █',' █ █ ','  █  ','  █  ','  █  '], Z: ['█████','   █ ','  █  ',' █   ','█████'],
  '0': ['█████','█   █','█   █','█   █','█████'], '1': ['  █  ',' ██  ','  █  ','  █  ','█████'],
  '2': ['█████','    █','█████','█    ','█████'], '3': ['█████','    █','█████','    █','█████'],
  '4': ['█   █','█   █','█████','    █','    █'], '5': ['█████','█    ','█████','    █','█████'],
  '6': ['█████','█    ','█████','█   █','█████'], '7': ['█████','    █','   █ ','  █  ','  █  '],
  '8': ['█████','█   █','█████','█   █','█████'], '9': ['█████','█   █','█████','    █','█████'],
  ' ': ['     ','     ','     ','     ','     '], '!': ['  █  ','  █  ','  █  ','     ','  █  '],
  '?': ['█████','    █',' ████','     ','  █  '], '.': ['     ','     ','     ','     ','  █  '],
  '-': ['     ','     ','█████','     ','     '], '+': ['     ','  █  ','█████','  █  ','     '],
  '#': [' █ █ ','█████',' █ █ ','█████',' █ █ '],
};

const HASH_FONT: Record<string, string[]> = Object.fromEntries(
  Object.entries(BLOCK_FONT).map(([k, v]) => [k, v.map(line => line.replace(/█/g, '#').replace(/ /g, ' '))])
);

const DOT_FONT: Record<string, string[]> = Object.fromEntries(
  Object.entries(BLOCK_FONT).map(([k, v]) => [k, v.map(line => line.replace(/█/g, '●').replace(/ /g, '○'))])
);

type FontStyle = 'block' | 'hash' | 'dot' | 'shadow' | 'thin' | 'star' | 'braille' | 'slashes';

const FONTS: Record<FontStyle, Record<string, string[]>> = {
  block: BLOCK_FONT,
  hash: HASH_FONT,
  dot: DOT_FONT,
  shadow: Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !?.+-#'.split('').map(c => [c, [`╔═══╗`,`║ ${c} ║`,`║   ║`,`╚═══╝`,`  ░░░`]])),
  thin: Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !?.+-#'.split('').map(c => [c, [`┌───┐`,`│ ${c} │`,`└───┘`]])),
  star: Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !?.+-#'.split('').map(c => [c, [`*****`,`* ${c} *`,`*****`]])),
  braille: Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !?.+-#'.split('').map(c => [c, [`⣿⣿⣿`,`⣿${c}⣿`,`⣿⣿⣿`]])),
  slashes: Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 !?.+-#'.split('').map(c => [c, [`/===\\`,`| ${c} |`,`\\===/`]])),
};

const BORDER_STYLES = [
  { label: 'None', fn: (lines: string[]) => lines },
  { label: 'Box', fn: (lines: string[]) => {
    const w = Math.max(...lines.map(l => l.length));
    return [`┌${'─'.repeat(w + 2)}┐`, ...lines.map(l => `│ ${l.padEnd(w)} │`), `└${'─'.repeat(w + 2)}┘`];
  }},
  { label: 'Double', fn: (lines: string[]) => {
    const w = Math.max(...lines.map(l => l.length));
    return [`╔${'═'.repeat(w + 2)}╗`, ...lines.map(l => `║ ${l.padEnd(w)} ║`), `╚${'═'.repeat(w + 2)}╝`];
  }},
  { label: 'Stars', fn: (lines: string[]) => {
    const w = Math.max(...lines.map(l => l.length));
    const border = '*'.repeat(w + 4);
    return [border, ...lines.map(l => `* ${l.padEnd(w)} *`), border];
  }},
];

export default function TextToAsciiArt() {
  const [text, setText] = useState('HELLO');
  const [fontStyle, setFontStyle] = useState<FontStyle>('block');
  const [border, setBorder] = useState(0);
  const [copied, setCopied] = useState(false);

  const output = useMemo(() => {
    const upper = text.toUpperCase();
    const font = FONTS[fontStyle];
    if (!font) return '';
    const height = Object.values(font)[0]?.length || 5;
    const lines: string[] = [];
    for (let row = 0; row < height; row++) {
      let line = '';
      for (const ch of upper) {
        const glyph = font[ch];
        line += (glyph ? glyph[row] : '     ') + ' ';
      }
      lines.push(line);
    }
    const bordered = BORDER_STYLES[border].fn(lines);
    return bordered.join('\n');
  }, [text, fontStyle, border]);

  const copy = () => { navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  const download = () => {
    const blob = new Blob([output], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'ascii-art.txt'; a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      <input value={text} onChange={e => setText(e.target.value.slice(0, 20))} placeholder="Enter text (A-Z, 0-9)…" className="tool-input text-lg" maxLength={20} />

      <div>
        <div className="text-[10px] text-muted-foreground mb-1.5">Font style</div>
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(FONTS) as FontStyle[]).map(s => (
            <button key={s} onClick={() => setFontStyle(s)} className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition capitalize ${fontStyle === s ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>{s}</button>
          ))}
        </div>
      </div>

      <div>
        <div className="text-[10px] text-muted-foreground mb-1.5">Border</div>
        <div className="flex flex-wrap gap-1.5">
          {BORDER_STYLES.map((b, i) => (
            <button key={b.label} onClick={() => setBorder(i)} className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition ${border === i ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>{b.label}</button>
          ))}
        </div>
      </div>

      <pre className="tool-input font-mono text-[10px] sm:text-xs leading-tight overflow-x-auto whitespace-pre min-h-[80px] bg-muted/30 p-3 rounded-xl">{output || '—'}</pre>

      <div className="flex gap-2">
        <button onClick={copy} disabled={!output} className="tool-btn flex-1 flex items-center gap-2 justify-center disabled:opacity-50">
          {copied ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy ASCII Art</>}
        </button>
        <button onClick={download} disabled={!output} className="tool-btn flex items-center gap-2 disabled:opacity-50">
          <Download className="w-3.5 h-3.5" /> .txt
        </button>
      </div>
    </div>
  );
}
