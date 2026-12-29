import { useState, useMemo } from 'react';
import { Copy, Check, Shuffle, RotateCcw } from 'lucide-react';

type Style = 'zalgo' | 'vaporwave' | 'mirror' | 'upside' | 'bubble' | 'square' | 'strikethrough' | 'underline' | 'tiny' | 'medieval' | 'cursive' | 'doubleStruck' | 'scramble' | 'boxed' | 'wingdings';

const STYLE_INFO: Record<Style, { label: string; desc: string }> = {
  zalgo: { label: 'Zalgo', desc: 'Corrupted text with combining marks' },
  vaporwave: { label: 'Vaporwave', desc: 'Ｆｕｌｌ ｗｉｄｔｈ aesthetic' },
  mirror: { label: 'Mirror', desc: 'ɿoɿɿiM reversed text' },
  upside: { label: 'Upside Down', desc: 'uʍop ǝpᴉsdn flipped' },
  bubble: { label: 'Bubble', desc: 'Ⓑⓤⓑⓑⓛⓔ circled letters' },
  square: { label: 'Square', desc: '🅂🅀🅄🄰🅁🄴 squared letters' },
  strikethrough: { label: 'Strikethrough', desc: 'S̶t̶r̶i̶k̶e̶t̶h̶r̶o̶u̶g̶h̶' },
  underline: { label: 'Underline', desc: 'U̲n̲d̲e̲r̲l̲i̲n̲e̲d̲' },
  tiny: { label: 'Tiny', desc: 'ˢᵐᵃˡˡ superscript text' },
  medieval: { label: 'Medieval', desc: '𝔐𝔢𝔡𝔦𝔢𝔳𝔞𝔩 fraktur style' },
  cursive: { label: 'Cursive', desc: '𝒞𝓊𝓇𝓈𝒾𝓋ℯ mathematical script' },
  doubleStruck: { label: 'Double Struck', desc: '𝔻𝕠𝕦𝕓𝕝𝕖 struck letters' },
  scramble: { label: 'Scramble', desc: 'Random character order' },
  boxed: { label: 'Boxed', desc: '【B】【o】【x】 bracketed letters' },
  wingdings: { label: 'Symbol', desc: '♦♠♣♥ symbol substitution' },
};

const STYLE_LIST: Style[] = Object.keys(STYLE_INFO) as Style[];

export default function GlitchTextGen() {
  const [text, setText] = useState('Glitch Effect');
  const [intensity, setIntensity] = useState(5);
  const [style, setStyle] = useState<Style>('zalgo');
  const [copied, setCopied] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);

  const transform = (s: Style, t: string, intens: number): string => {
    if (!t) return '';
    switch (s) {
      case 'zalgo': {
        const above = ['\u0300','\u0301','\u0302','\u0303','\u0304','\u0305','\u0306','\u0307','\u0308','\u0309','\u030A','\u030B','\u030C','\u030D','\u030E','\u030F','\u0310','\u0311','\u0312','\u0313','\u0314','\u0315'];
        const below = ['\u0316','\u0317','\u0318','\u0319','\u031A','\u031B','\u031C','\u031D','\u031E','\u031F','\u0320','\u0321','\u0322','\u0323','\u0324','\u0325','\u0326','\u0327','\u0328','\u0329'];
        return Array.from(t).map(c => { let r = c; for (let i = 0; i < intens; i++) { r += above[Math.floor(Math.random() * above.length)]; r += below[Math.floor(Math.random() * below.length)]; } return r; }).join('');
      }
      case 'vaporwave': return Array.from(t).map(c => { const code = c.charCodeAt(0); if (code >= 33 && code <= 126) return String.fromCharCode(code + 0xFEE0); if (c === ' ') return '\u3000'; return c; }).join('');
      case 'mirror': return Array.from(t).reverse().map(c => { const map: Record<string, string> = { a:'ɒ',b:'d',c:'ɔ',d:'b',e:'ɘ',f:'ʇ',g:'ǫ',h:'ʜ',i:'i',j:'ꞁ',k:'ʞ',l:'l',m:'m',n:'n',o:'o',p:'q',q:'p',r:'ɿ',s:'ꙅ',t:'ƚ',u:'u',v:'v',w:'w',x:'x',y:'ʏ',z:'z' }; return map[c.toLowerCase()] || c; }).join('');
      case 'upside': {
        const map: Record<string, string> = { a:'ɐ',b:'q',c:'ɔ',d:'p',e:'ǝ',f:'ɟ',g:'ƃ',h:'ɥ',i:'ᴉ',j:'ɾ',k:'ʞ',l:'l',m:'ɯ',n:'u',o:'o',p:'d',q:'b',r:'ɹ',s:'s',t:'ʇ',u:'n',v:'ʌ',w:'ʍ',x:'x',y:'ʎ',z:'z','!':'¡','?':'¿','.':'˙',',':'\'','\'':',','(':')',')':'(' };
        return Array.from(t).reverse().map(c => map[c.toLowerCase()] || c).join('');
      }
      case 'bubble': return Array.from(t).map(c => { const n = c.charCodeAt(0); if (n >= 65 && n <= 90) return String.fromCharCode(n - 65 + 0x24B6); if (n >= 97 && n <= 122) return String.fromCharCode(n - 97 + 0x24D0); if (n >= 48 && n <= 57) return n === 48 ? '⓪' : String.fromCharCode(n - 49 + 0x2460); return c; }).join('');
      case 'square': return Array.from(t).map(c => { const n = c.charCodeAt(0); if (n >= 65 && n <= 90) return String.fromCharCode(n - 65 + 0x1F130); if (n >= 97 && n <= 122) return String.fromCharCode(n - 97 + 0x1F130); return c; }).join('');
      case 'strikethrough': return Array.from(t).map(c => c + '\u0336').join('');
      case 'underline': return Array.from(t).map(c => c + '\u0332').join('');
      case 'tiny': {
        const map: Record<string, string> = { a:'ᵃ',b:'ᵇ',c:'ᶜ',d:'ᵈ',e:'ᵉ',f:'ᶠ',g:'ᵍ',h:'ʰ',i:'ⁱ',j:'ʲ',k:'ᵏ',l:'ˡ',m:'ᵐ',n:'ⁿ',o:'ᵒ',p:'ᵖ',q:'q',r:'ʳ',s:'ˢ',t:'ᵗ',u:'ᵘ',v:'ᵛ',w:'ʷ',x:'ˣ',y:'ʸ',z:'ᶻ' };
        return Array.from(t).map(c => map[c.toLowerCase()] || c).join('');
      }
      case 'medieval': {
        const upper: Record<string,string> = {A:'𝔄',B:'𝔅',C:'ℭ',D:'𝔇',E:'𝔈',F:'𝔉',G:'𝔊',H:'ℌ',I:'ℑ',J:'𝔍',K:'𝔎',L:'𝔏',M:'𝔐',N:'𝔑',O:'𝔒',P:'𝔓',Q:'𝔔',R:'ℜ',S:'𝔖',T:'𝔗',U:'𝔘',V:'𝔙',W:'𝔚',X:'𝔛',Y:'𝔜',Z:'ℨ'};
        const lower: Record<string,string> = {a:'𝔞',b:'𝔟',c:'𝔠',d:'𝔡',e:'𝔢',f:'𝔣',g:'𝔤',h:'𝔥',i:'𝔦',j:'𝔧',k:'𝔨',l:'𝔩',m:'𝔪',n:'𝔫',o:'𝔬',p:'𝔭',q:'𝔮',r:'𝔯',s:'𝔰',t:'𝔱',u:'𝔲',v:'𝔳',w:'𝔴',x:'𝔵',y:'𝔶',z:'𝔷'};
        return Array.from(t).map(c => upper[c] || lower[c] || c).join('');
      }
      case 'cursive': {
        const upper: Record<string,string> = {A:'𝒜',B:'ℬ',C:'𝒞',D:'𝒟',E:'ℰ',F:'ℱ',G:'𝒢',H:'ℋ',I:'ℐ',J:'𝒥',K:'𝒦',L:'ℒ',M:'ℳ',N:'𝒩',O:'𝒪',P:'𝒫',Q:'𝒬',R:'ℛ',S:'𝒮',T:'𝒯',U:'𝒰',V:'𝒱',W:'𝒲',X:'𝒳',Y:'𝒴',Z:'𝒵'};
        const lower: Record<string,string> = {a:'𝒶',b:'𝒷',c:'𝒸',d:'𝒹',e:'ℯ',f:'𝒻',g:'ℊ',h:'𝒽',i:'𝒾',j:'𝒿',k:'𝓀',l:'𝓁',m:'𝓂',n:'𝓃',o:'ℴ',p:'𝓅',q:'𝓆',r:'𝓇',s:'𝓈',t:'𝓉',u:'𝓊',v:'𝓋',w:'𝓌',x:'𝓍',y:'𝓎',z:'𝓏'};
        return Array.from(t).map(c => upper[c] || lower[c] || c).join('');
      }
      case 'doubleStruck': {
        const upper: Record<string,string> = {A:'𝔸',B:'𝔹',C:'ℂ',D:'𝔻',E:'𝔼',F:'𝔽',G:'𝔾',H:'ℍ',I:'𝕀',J:'𝕁',K:'𝕂',L:'𝕃',M:'𝕄',N:'ℕ',O:'𝕆',P:'ℙ',Q:'ℚ',R:'ℝ',S:'𝕊',T:'𝕋',U:'𝕌',V:'𝕍',W:'𝕎',X:'𝕏',Y:'𝕐',Z:'ℤ'};
        const lower: Record<string,string> = {a:'𝕒',b:'𝕓',c:'𝕔',d:'𝕕',e:'𝕖',f:'𝕗',g:'𝕘',h:'𝕙',i:'𝕚',j:'𝕛',k:'𝕜',l:'𝕝',m:'𝕞',n:'𝕟',o:'𝕠',p:'𝕡',q:'𝕢',r:'𝕣',s:'𝕤',t:'𝕥',u:'𝕦',v:'𝕧',w:'𝕨',x:'𝕩',y:'𝕪',z:'𝕫'};
        return Array.from(t).map(c => upper[c] || lower[c] || c).join('');
      }
      case 'scramble': {
        const arr = Array.from(t);
        for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
        return arr.join('');
      }
      case 'boxed': return Array.from(t).map(c => c === ' ' ? ' ' : `【${c}】`).join('');
      case 'wingdings': {
        const map: Record<string, string> = {a:'♋',b:'♌',c:'♍',d:'♎',e:'♏',f:'♐',g:'♑',h:'♒',i:'♓',j:'⛎',k:'♈',l:'♉',m:'♊',n:'♦',o:'♠',p:'♣',q:'♥',r:'★',s:'☆',t:'✦',u:'✧',v:'❖',w:'◆',x:'◇',y:'◈',z:'✶'};
        return Array.from(t).map(c => map[c.toLowerCase()] || c).join('');
      }
      default: return t;
    }
  };

  const output = useMemo(() => transform(style, text, intensity), [text, style, intensity]);

  const allOutputs = useMemo(() => {
    if (!showAll) return [];
    return STYLE_LIST.map(s => ({ style: s, text: transform(s, text, intensity) }));
  }, [text, intensity, showAll]);

  const copy = (val: string, id: string) => {
    navigator.clipboard.writeText(val);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-5">
      <input value={text} onChange={e => setText(e.target.value)} placeholder="Enter text…" className="tool-input text-lg" />

      <div className="flex flex-wrap gap-1.5">
        {STYLE_LIST.map(s => (
          <button key={s} onClick={() => { setStyle(s); setShowAll(false); }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition ${style === s && !showAll ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
            {STYLE_INFO[s].label}
          </button>
        ))}
        <button onClick={() => setShowAll(!showAll)}
          className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition ${showAll ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
          All at once
        </button>
      </div>

      {style === 'zalgo' && !showAll && (
        <div>
          <div className="flex justify-between text-xs mb-1"><span className="text-muted-foreground">Intensity</span><span className="font-mono">{intensity}</span></div>
          <input type="range" min={1} max={15} value={intensity} onChange={e => setIntensity(+e.target.value)} className="w-full accent-primary" />
        </div>
      )}

      {!showAll ? (
        <>
          <div className="text-[10px] text-muted-foreground mb-1">{STYLE_INFO[style].desc}</div>
          <div className="rounded-xl border border-border bg-muted/20 p-5 min-h-[80px] flex items-center justify-center">
            <p className="text-lg text-center break-all">{output || '—'}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => copy(output, 'main')} className="tool-btn flex-1 flex items-center justify-center gap-2">
              {copied === 'main' ? <><Check className="w-3.5 h-3.5" /> Copied!</> : <><Copy className="w-3.5 h-3.5" /> Copy Result</>}
            </button>
            {style === 'scramble' && (
              <button onClick={() => setText(text)} className="tool-btn flex items-center gap-1.5">
                <Shuffle className="w-3.5 h-3.5" /> Reshuffle
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {allOutputs.map(({ style: s, text: t }) => (
            <div key={s} className="rounded-lg border border-border bg-muted/10 p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-medium text-muted-foreground">{STYLE_INFO[s].label}</span>
                <button onClick={() => copy(t, s)} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1">
                  {copied === s ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
                </button>
              </div>
              <p className="text-sm break-all">{t}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
