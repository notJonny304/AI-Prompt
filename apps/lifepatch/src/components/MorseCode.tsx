import { useState } from 'react';
import { Copy, Check, ArrowRightLeft, Sparkles } from 'lucide-react';

const MORSE: Record<string, string> = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.', '.': '.-.-.-', ',': '--..--', '?': '..--..', '!': '-.-.--', ' ': '/' };
const REVERSE_MORSE = Object.fromEntries(Object.entries(MORSE).map(([k, v]) => [v, k]));

const toMorse = (s: string) => s.toUpperCase().split('').map((c) => MORSE[c] || '').filter(Boolean).join(' ');
const fromMorse = (s: string) => s.split(' ').map((c) => c === '/' ? ' ' : REVERSE_MORSE[c] || '').join('');

export default function MorseCode() {
  const [input, setInput] = useState('');
  const [mode, setMode] = useState<'encode' | 'decode'>('encode');
  const [copied, setCopied] = useState(false);

  const output = mode === 'encode' ? toMorse(input) : fromMorse(input);
  const copy = async () => { await navigator.clipboard.writeText(output); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {(['encode', 'decode'] as const).map((m) => (
          <button key={m} onClick={() => { setMode(m); setInput(''); }} className={`flex-1 py-2 rounded-lg text-xs font-medium border transition ${mode === m ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border bg-muted text-muted-foreground'}`}>{m === 'encode' ? 'Text → Morse' : 'Morse → Text'}</button>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <label className="text-xs text-muted-foreground">{mode === 'encode' ? 'Type text to convert' : 'Enter Morse code'}</label>
        <button onClick={() => setInput(mode === 'encode' ? 'HELLO WORLD' : '.... . .-.. .-.. --- / .-- --- .-. .-.. -..')} className="text-xs text-muted-foreground hover:text-primary transition flex items-center gap-1"><Sparkles className="w-3 h-3" /> Try Sample</button>
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} placeholder={mode === 'encode' ? 'Type text to convert to Morse…' : 'Enter Morse code (dots . dashes - spaces)…'} className="w-full h-24 rounded-lg bg-muted border border-border p-4 text-sm font-mono text-foreground placeholder:text-muted-foreground resize-none focus:outline-none focus:ring-2 focus:ring-primary/40 transition" />
      {output && (
        <div className="rounded-lg bg-muted/60 border border-border p-4 flex items-start gap-3 animate-in fade-in duration-200">
          <p className="flex-1 text-sm font-mono break-all text-primary select-all tracking-widest">{output}</p>
          <button onClick={copy} className="shrink-0 p-2 rounded-md hover:bg-secondary transition">{copied ? <Check className="w-4 h-4 text-primary" /> : <Copy className="w-4 h-4 text-muted-foreground" />}</button>
        </div>
      )}
      {mode === 'encode' && input && (
        <div className="flex flex-wrap gap-2">
          {input.toUpperCase().split('').filter(c => MORSE[c]).map((c, i) => (
            <div key={i} className="flex flex-col items-center gap-0.5 text-xs">
              <span className="text-foreground font-medium">{c === ' ' ? '⌴' : c}</span>
              <span className="text-primary font-mono text-[10px]">{MORSE[c]}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
