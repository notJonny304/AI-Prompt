import { useState } from 'react';
import { Check } from 'lucide-react';

const GROUPS: Record<string, string[]> = {
  'Arrows': ['→','←','↑','↓','↔','↕','⇒','⇐','⇑','⇓','⇔','➜','➤','◄','►','▲','▼','↗','↘','↙','↖'],
  'Math': ['±','×','÷','≠','≈','≤','≥','∞','∑','∏','√','∫','∂','∆','∇','∈','∉','⊂','⊃','∪','∩'],
  'Currency': ['$','€','£','¥','₹','₿','¢','₽','₩','₺','₫','₴','₦','₱','₡','₵','₸','₮','৳','₲'],
  'Greek': ['α','β','γ','δ','ε','ζ','η','θ','ι','κ','λ','μ','ν','ξ','π','ρ','σ','τ','φ','ψ','ω'],
  'Fractions': ['½','⅓','⅔','¼','¾','⅕','⅖','⅗','⅘','⅙','⅚','⅛','⅜','⅝','⅞','‰','‱'],
  'Punctuation': ['…','–','—','•','·','‣','※','†','‡','§','¶','©','®','™','°','′','″','‴'],
  'Box Drawing': ['─','│','┌','┐','└','┘','├','┤','┬','┴','┼','═','║','╔','╗','╚','╝','╠','╣','╦','╩'],
};

export default function CharacterMap() {
  const [group, setGroup] = useState('Arrows');
  const [copied, setCopied] = useState('');

  const copy = (c: string) => { navigator.clipboard.writeText(c); setCopied(c); setTimeout(() => setCopied(''), 600); };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {Object.keys(GROUPS).map((g) => (
          <button key={g} onClick={() => setGroup(g)} className={`px-2.5 py-1 rounded-md text-xs border transition ${group === g ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{g}</button>
        ))}
      </div>
      <div className="grid grid-cols-7 sm:grid-cols-10 gap-1.5">
        {(GROUPS[group] || []).map((c, i) => (
          <button key={`${c}-${i}`} onClick={() => copy(c)} className="relative w-10 h-10 flex items-center justify-center rounded-lg text-lg bg-muted/30 border border-border hover:border-primary/40 hover:bg-primary/5 transition font-mono text-foreground" title={`U+${c.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}`}>
            {c}
            {copied === c && <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-primary/20"><Check className="w-3.5 h-3.5 text-primary" /></span>}
          </button>
        ))}
      </div>
      {copied && <p className="text-xs text-primary text-center">Copied "{copied}" — U+{copied.codePointAt(0)?.toString(16).toUpperCase().padStart(4, '0')}</p>}
    </div>
  );
}
