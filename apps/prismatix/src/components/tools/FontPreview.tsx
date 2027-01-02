import { useState, useMemo } from 'react';
import { FONTS as STUDIO_FONTS, FONTS_HREFS } from '../../studio/types';

const FONTS = [...new Set(STUDIO_FONTS)];
const SERIF = /serif|garamond|bodoni|baskerville|gloock|prata|cinzel|newsreader|literata|alegreya|vollkorn|cardo|yeseva|bitter|arvo|rokkitt|tinos|maitree|instrument serif/i;
const MONO = /mono|code|inconsolata|sono/i;
const SCRIPT = /script|cursive|hand|caveat|kalam|pacifico|lobster|marker|amatic|zeyada|rock salt|indie flower/i;
const DISPLAY = /display|anton|bebas|oswald|orbitron|bungee|teko|unbounded|fascinate|fugaz|monoton|russo|alfa slab|passion one|bowlby|lilita|climate crisis|oi|ultra|vast shadow|tilt prism|racing sans|black ops|press start|audiowide|michroma|rajdhani|chakra petch|dela gothic|yatra one|shrikhand|titan one/i;
const CATEGORIES: Record<string, string[]> = {
  'Sans-Serif': FONTS.filter(f => !SERIF.test(f) && !MONO.test(f) && !SCRIPT.test(f) && !DISPLAY.test(f)),
  'Serif': FONTS.filter(f => SERIF.test(f)),
  'Monospace': FONTS.filter(f => MONO.test(f)),
  'Display': FONTS.filter(f => DISPLAY.test(f)),
  'Handwriting': FONTS.filter(f => SCRIPT.test(f)),
};

export default function FontPreview() {
  const [text, setText] = useState('The quick brown fox jumps over the lazy dog');
  const [size, setSize] = useState(24);
  const [weight, setWeight] = useState(400);
  const [color, setColor] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [search, setSearch] = useState('');
  const [favorites, setFavorites] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('lp-fav-fonts') || '[]'); } catch { return []; }
  });

  const toggleFav = (f: string) => {
    const next = favorites.includes(f) ? favorites.filter(x => x !== f) : [...favorites, f];
    setFavorites(next); localStorage.setItem('lp-fav-fonts', JSON.stringify(next));
  };

  const displayed = useMemo(() => {
    let list = filterCat === 'Favorites' ? FONTS.filter(f => favorites.includes(f)) : filterCat === 'All' ? FONTS : (CATEGORIES[filterCat] || []);
    if (search) list = list.filter(f => f.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [filterCat, search, favorites]);

  return (
    <div className="space-y-5">
      {FONTS_HREFS.map(href => <link key={href} rel="stylesheet" href={href} />) }
      <div>
        <label className="text-xs text-muted-foreground mb-1 block">Preview Text</label>
        <input value={text} onChange={e => setText(e.target.value)} className="tool-input" placeholder="Type preview text…" />
      </div>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Size: {size}px</label>
          <input type="range" min={12} max={72} value={size} onChange={e => setSize(+e.target.value)} className="w-32 accent-primary" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Weight: {weight}</label>
          <input type="range" min={100} max={900} step={100} value={weight} onChange={e => setWeight(+e.target.value)} className="w-32 accent-primary" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Search</label>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Filter fonts…" className="tool-input w-40" />
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {['All', 'Favorites', ...Object.keys(CATEGORIES)].map(c => (
          <button key={c} onClick={() => setFilterCat(c)} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition ${filterCat === c ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>
            {c} {c === 'Favorites' ? `(${favorites.length})` : ''}
          </button>
        ))}
      </div>

      <div className="space-y-2 max-h-[400px] overflow-y-auto">
        {displayed.map(font => (
          <div key={font} className="rounded-lg border border-border/50 bg-muted/20 p-3 hover:border-primary/30 transition group">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-medium text-muted-foreground">{font}</span>
              <button onClick={() => toggleFav(font)} className={`text-xs transition ${favorites.includes(font) ? 'text-yellow-500' : 'text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-yellow-500'}`}>
                {favorites.includes(font) ? '★' : '☆'}
              </button>
            </div>
            <p style={{ fontFamily: `'${font}', sans-serif`, fontSize: `${size}px`, fontWeight: weight, color: color || undefined }} className="truncate leading-tight">
              {text || 'The quick brown fox jumps over the lazy dog'}
            </p>
          </div>
        ))}
        {displayed.length === 0 && <p className="text-sm text-muted-foreground text-center py-8">No fonts match your filter.</p>}
      </div>
      <p className="text-[11px] text-muted-foreground">{displayed.length} fonts shown. Fonts render using your system's installed versions.</p>
    </div>
  );
}
