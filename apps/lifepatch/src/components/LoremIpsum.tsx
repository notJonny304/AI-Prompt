import { useState, useEffect, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';

const WORDS = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum'.split(' ');

function gen(paragraphs: number, wordsPerPara: number): string {
  const out: string[] = [];
  for (let p = 0; p < paragraphs; p++) {
    const sentences: string[] = [];
    let remaining = wordsPerPara;
    while (remaining > 0) {
      const sentLen = Math.min(remaining, 8 + Math.floor(Math.random() * 12));
      const s: string[] = [];
      for (let i = 0; i < sentLen; i++) s.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
      s[0] = s[0].charAt(0).toUpperCase() + s[0].slice(1);
      sentences.push(s.join(' ') + '.');
      remaining -= sentLen;
    }
    out.push(sentences.join(' '));
  }
  return out.join('\n\n');
}

export default function LoremIpsum() {
  const [paras, setParas] = useState(3);
  const [wpg, setWpg] = useState(50);
  const [text, setText] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = useCallback(() => setText(gen(paras, wpg)), [paras, wpg]);
  useEffect(() => { generate(); }, [generate]);

  const copy = async () => { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><span className="text-muted-foreground">Paragraphs</span><span className="font-mono text-primary">{paras}</span></div>
          <input type="range" min={1} max={10} value={paras} onChange={(e) => setParas(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))] h-1.5" />
        </div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs"><span className="text-muted-foreground">Words/para</span><span className="font-mono text-primary">{wpg}</span></div>
          <input type="range" min={10} max={150} step={10} value={wpg} onChange={(e) => setWpg(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))] h-1.5" />
        </div>
      </div>
      {text && (
        <div className="relative rounded-lg bg-muted/60 border border-border p-4 animate-in fade-in duration-200">
          <p className="text-sm text-foreground whitespace-pre-wrap max-h-48 overflow-auto leading-relaxed">{text}</p>
          <button onClick={copy} className="absolute top-2 right-2 p-1.5 rounded hover:bg-secondary transition">{copied ? <Check className="w-3.5 h-3.5 text-primary" /> : <Copy className="w-3.5 h-3.5 text-muted-foreground" />}</button>
        </div>
      )}
      <p className="text-xs text-muted-foreground text-center">{words} words · {text.length} characters</p>
    </div>
  );
}
