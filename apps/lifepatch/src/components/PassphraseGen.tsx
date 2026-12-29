import { useState } from 'react';
import { RefreshCw, Copy, Check } from 'lucide-react';

const PHRASES = [
  "correct horse battery staple",
  "purple elephant dancing moonlight",
  "quantum pizza surfing volcano",
  "cosmic umbrella singing thunder",
  "velvet dragon peaceful garden",
];

const WORD_LISTS = {
  animals: ['fox','hawk','wolf','bear','lion','eagle','shark','whale','crane','lynx','puma','raven','cobra','bison','otter'],
  nature: ['river','storm','flame','ocean','cliff','frost','bloom','grove','coral','cedar','moss','tide','dusk','mist','pine'],
  tech: ['pixel','cyber','nano','cloud','codec','byte','cache','node','hash','flux','sync','pulse','grid','core','loop'],
  colors: ['amber','azure','coral','ivory','jade','lilac','onyx','pearl','ruby','sage','teal','wine','gold','plum','slate'],
};

export default function PassphraseGen() {
  const [words, setWords] = useState(4);
  const [separator, setSeparator] = useState('-');
  const [capitalize, setCapitalize] = useState(true);
  const [addNumber, setAddNumber] = useState(true);
  const [category, setCategory] = useState<keyof typeof WORD_LISTS>('animals');
  const [result, setResult] = useState('');
  const [copied, setCopied] = useState(false);

  const generate = () => {
    const list = WORD_LISTS[category];
    const selected: string[] = [];
    for (let i = 0; i < words; i++) {
      const idx = Math.floor(Math.random() * list.length);
      let w = list[idx];
      if (capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
      selected.push(w);
    }
    let phrase = selected.join(separator);
    if (addNumber) phrase += separator + Math.floor(Math.random() * 900 + 100);
    setResult(phrase);
  };

  const copy = () => { navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1500); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(WORD_LISTS) as (keyof typeof WORD_LISTS)[]).map(c => (
          <button key={c} onClick={() => setCategory(c)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border capitalize transition ${c === category ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{c}</button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground w-14">Words</span>
          <input type="range" min={3} max={8} value={words} onChange={e => setWords(+e.target.value)} className="flex-1 accent-primary h-1" />
          <span className="text-[11px] font-mono text-muted-foreground">{words}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted-foreground w-14">Separator</span>
          {['-', '.', '_', ' '].map(s => (
            <button key={s} onClick={() => setSeparator(s)}
              className={`w-7 h-7 rounded-md border text-xs font-mono transition ${s === separator ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>
              {s === ' ' ? '⎵' : s}
            </button>
          ))}
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={() => setCapitalize(!capitalize)}
          className={`px-3 py-1.5 rounded-lg text-xs border transition ${capitalize ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>Capitalize</button>
        <button onClick={() => setAddNumber(!addNumber)}
          className={`px-3 py-1.5 rounded-lg text-xs border transition ${addNumber ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground'}`}>Add Number</button>
      </div>
      <button onClick={generate} className="px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5">
        <RefreshCw className="w-3 h-3" /> Generate Passphrase
      </button>
      {result && (
        <div className="flex items-center gap-2 rounded-xl border border-border p-4">
          <code className="text-base font-mono font-bold text-foreground break-all flex-1 select-all">{result}</code>
          <button onClick={copy} className="p-2 rounded-lg hover:bg-muted transition shrink-0">
            {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4 text-muted-foreground" />}
          </button>
        </div>
      )}
    </div>
  );
}
