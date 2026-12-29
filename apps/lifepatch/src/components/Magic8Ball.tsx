import { useState, useEffect, useRef } from 'react';
import {
  RotateCcw, Share2, Volume2, VolumeX, Shuffle, Trophy,
  TrendingUp, Sparkles, Download, Wand2, Eye, Star,
} from 'lucide-react';

/* ---------------------------------------------------------------- */
/* Fortune decks                                                     */
/* ---------------------------------------------------------------- */

const DECKS = {
  Classic: [
    { text: 'It is certain.', type: 'positive' },
    { text: 'It is decidedly so.', type: 'positive' },
    { text: 'Without a doubt.', type: 'positive' },
    { text: 'Yes, definitely.', type: 'positive' },
    { text: 'You may rely on it.', type: 'positive' },
    { text: 'As I see it, yes.', type: 'positive' },
    { text: 'Most likely.', type: 'positive' },
    { text: 'Outlook good.', type: 'positive' },
    { text: 'Signs point to yes.', type: 'positive' },
    { text: 'Reply hazy, try again.', type: 'neutral' },
    { text: 'Ask again later.', type: 'neutral' },
    { text: 'Better not tell you now.', type: 'neutral' },
    { text: 'Cannot predict now.', type: 'neutral' },
    { text: 'Concentrate and ask again.', type: 'neutral' },
    { text: "Don't count on it.", type: 'negative' },
    { text: 'My reply is no.', type: 'negative' },
    { text: 'My sources say no.', type: 'negative' },
    { text: 'Outlook not so good.', type: 'negative' },
    { text: 'Very doubtful.', type: 'negative' },
  ],
  Tarot: [
    { text: 'The cards reveal a resounding yes.', type: 'positive' },
    { text: 'Fortune favors you now.', type: 'positive' },
    { text: 'The Sun shines upon this path.', type: 'positive' },
    { text: 'As above, so below: yes.', type: 'positive' },
    { text: 'The Wheel turns in your favor.', type: 'positive' },
    { text: 'The veil is thick, draw again.', type: 'neutral' },
    { text: 'The Moon clouds this answer.', type: 'neutral' },
    { text: 'The threads are still weaving.', type: 'neutral' },
    { text: 'The Tower warns against this.', type: 'negative' },
    { text: 'Reversed. Proceed with caution.', type: 'negative' },
    { text: 'The Void answers with silence.', type: 'negative' },
  ],
  Corporate: [
    { text: "Let's circle back, it's a yes.", type: 'positive' },
    { text: 'Strong buy-in from stakeholders.', type: 'positive' },
    { text: 'Green light from leadership.', type: 'positive' },
    { text: 'Ship it.', type: 'positive' },
    { text: 'Take this offline for now.', type: 'neutral' },
    { text: "Let's put a pin in it.", type: 'neutral' },
    { text: 'Loop in the team and revisit.', type: 'neutral' },
    { text: 'Per my last email, no.', type: 'negative' },
    { text: 'Blocked, pending approval.', type: 'negative' },
    { text: "This isn't on the roadmap.", type: 'negative' },
  ],
  Cosmic: [
    { text: 'The universe conspires in your favor.', type: 'positive' },
    { text: 'The stars align for this.', type: 'positive' },
    { text: 'Cosmic vibrations say yes.', type: 'positive' },
    { text: 'Supernova of positivity ahead.', type: 'positive' },
    { text: 'Mercury is in retrograde, try later.', type: 'neutral' },
    { text: 'Celestial energies are unclear.', type: 'neutral' },
    { text: 'Stardust settles on maybe.', type: 'neutral' },
    { text: 'A black hole swallows this chance.', type: 'negative' },
    { text: 'The void whispers no.', type: 'negative' },
    { text: 'Your orbit is misaligned.', type: 'negative' },
  ],
  Pirate: [
    { text: 'Aye, matey.', type: 'positive' },
    { text: 'The seas be favorable.', type: 'positive' },
    { text: 'Treasure awaits ye.', type: 'positive' },
    { text: 'Fair winds ahead.', type: 'positive' },
    { text: 'Arrr, the wind shifts...', type: 'neutral' },
    { text: 'The compass spins wildly.', type: 'neutral' },
    { text: 'Nay, walk the plank.', type: 'negative' },
    { text: 'Davy Jones says no.', type: 'negative' },
    { text: 'Ye be headed for rocks.', type: 'negative' },
    { text: 'Shiver me timbers, unlikely.', type: 'negative' },
  ],
  Sassy: [
    { text: 'Absolutely, bestie.', type: 'positive' },
    { text: 'I mean, obviously yes.', type: 'positive' },
    { text: "Sure, but don't @ me.", type: 'positive' },
    { text: "Hmm, I'll allow it.", type: 'positive' },
    { text: "That's above my pay grade.", type: 'neutral' },
    { text: 'I plead the fifth.', type: 'neutral' },
    { text: 'In your dreams.', type: 'negative' },
    { text: 'LOL no.', type: 'negative' },
    { text: 'The stars say NOPE.', type: 'negative' },
    { text: 'Not today, Satan.', type: 'negative' },
  ],
};

const DECK_EMOJI = { Classic: '🎱', Tarot: '🔮', Corporate: '💼', Cosmic: '✦', Pirate: '☠️', Sassy: '💅' };

const SAMPLE_QUESTIONS = [
  'Will I be rich?', 'Should I take a nap?', 'Is today my lucky day?',
  'Will it rain tomorrow?', 'Should I eat pizza tonight?', 'Will I find true love?',
  'Is this a good idea?', 'Should I quit my job?', 'Will I pass the test?',
  'Am I being watched?', 'Should I text them back?', 'Will this plan work?',
];

/* ---------------------------------------------------------------- */
/* Ball finishes (independent of overall ambience)                   */
/* ---------------------------------------------------------------- */

const BALL_THEMES = {
  Obsidian: { outer: 'from-stone-950 to-stone-800', inner: 'from-indigo-950 to-stone-950', ring: 'border-stone-600', glyph: 'text-indigo-300' },
  Ruby: { outer: 'from-red-950 to-red-900', inner: 'from-rose-950 to-red-950', ring: 'border-red-700', glyph: 'text-rose-300' },
  Emerald: { outer: 'from-emerald-950 to-emerald-900', inner: 'from-green-950 to-emerald-950', ring: 'border-emerald-700', glyph: 'text-emerald-300' },
  Gilded: { outer: 'from-amber-900 to-yellow-900', inner: 'from-yellow-950 to-amber-950', ring: 'border-amber-500', glyph: 'text-amber-200' },
  Amethyst: { outer: 'from-purple-950 to-violet-950', inner: 'from-fuchsia-950 to-violet-950', ring: 'border-purple-500', glyph: 'text-purple-300' },
  Rose: { outer: 'from-pink-950 to-rose-950', inner: 'from-rose-900 to-pink-950', ring: 'border-pink-500', glyph: 'text-pink-300' },
  Abyss: { outer: 'from-cyan-950 to-sky-950', inner: 'from-sky-950 to-cyan-950', ring: 'border-cyan-600', glyph: 'text-cyan-200' },
};

const TYPE_STYLES = {
  positive: { text: 'text-emerald-400', dot: 'bg-emerald-400', glow: 'rgba(52,211,153,0.55)' },
  neutral: { text: 'text-amber-400', dot: 'bg-amber-400', glow: 'rgba(251,191,36,0.5)' },
  negative: { text: 'text-rose-400', dot: 'bg-rose-400', glow: 'rgba(251,113,133,0.5)' },
};

/* ---------------------------------------------------------------- */
/* Ambience themes: the "theme changer" — full look of the parlor    */
/* ---------------------------------------------------------------- */

const THEMES = {
  midnight: {
    label: 'Midnight',
    swatch: 'linear-gradient(135deg,#1c1330,#0b0a11)',
    pageBg: 'radial-gradient(circle at 50% -10%, rgba(88,28,135,0.25), transparent 55%), linear-gradient(180deg, #14101d 0%, #0b0a11 100%)',
    container: 'border-amber-900/40',
    divider: 'via-amber-700/50',
    accentText: 'text-amber-300',
    accentBorder: 'border-amber-500',
    accentBtn: 'bg-amber-600 hover:bg-amber-500 text-stone-950',
    chipActive: 'border-amber-500 bg-amber-900/30 text-amber-300',
    chipInactive: 'border-stone-700 text-stone-400 hover:text-stone-200',
    panel: 'bg-black/20 border-amber-900/40',
    input: 'bg-black/30 border-amber-900/50 text-stone-100 placeholder:text-stone-500 focus:ring-amber-600/40',
    bodyText: 'text-stone-200',
    mutedText: 'text-stone-500',
    track: 'bg-black/30',
    toolbarBorder: 'border-amber-900/30',
    icon: 'text-stone-400',
    iconHover: 'hover:text-amber-300',
    fontDisplay: "'Cinzel', serif",
    fontOracle: "'Cormorant Garamond', serif",
  },
  parchment: {
    label: 'Parchment',
    swatch: 'linear-gradient(135deg,#f3e6c8,#c9a86a)',
    pageBg: 'radial-gradient(circle at 50% -10%, rgba(180,140,90,0.2), transparent 55%), linear-gradient(180deg, #f3e6c8 0%, #e8d6ab 100%)',
    container: 'border-amber-800/30',
    divider: 'via-amber-800/50',
    accentText: 'text-amber-900',
    accentBorder: 'border-amber-700',
    accentBtn: 'bg-amber-800 hover:bg-amber-700 text-amber-50',
    chipActive: 'border-amber-700 bg-amber-200/70 text-amber-900',
    chipInactive: 'border-amber-800/30 text-amber-900/60 hover:text-amber-900',
    panel: 'bg-amber-50/60 border-amber-800/30',
    input: 'bg-amber-50/70 border-amber-800/30 text-amber-950 placeholder:text-amber-900/40 focus:ring-amber-700/30',
    bodyText: 'text-amber-950',
    mutedText: 'text-amber-900/50',
    track: 'bg-black/10',
    toolbarBorder: 'border-amber-800/30',
    icon: 'text-amber-900/50',
    iconHover: 'hover:text-amber-800',
    fontDisplay: "'Cinzel', serif",
    fontOracle: "'Cormorant Garamond', serif",
  },
  neon: {
    label: 'Neon',
    swatch: 'linear-gradient(135deg,#ff2fd0,#22d3ee)',
    pageBg: 'radial-gradient(circle at 50% -10%, rgba(255,0,200,0.16), transparent 55%), linear-gradient(180deg, #0a0014 0%, #050009 100%)',
    container: 'border-fuchsia-500/40',
    divider: 'via-cyan-400/50',
    accentText: 'text-cyan-300',
    accentBorder: 'border-cyan-400',
    accentBtn: 'bg-fuchsia-600 hover:bg-fuchsia-500 text-white',
    chipActive: 'border-cyan-400 bg-fuchsia-900/30 text-cyan-300',
    chipInactive: 'border-fuchsia-800/40 text-fuchsia-300/60 hover:text-fuchsia-200',
    panel: 'bg-black/30 border-fuchsia-500/30',
    input: 'bg-black/40 border-fuchsia-500/40 text-cyan-100 placeholder:text-fuchsia-400/40 focus:ring-cyan-400/40',
    bodyText: 'text-cyan-100',
    mutedText: 'text-fuchsia-300/50',
    track: 'bg-black/30',
    toolbarBorder: 'border-fuchsia-500/30',
    icon: 'text-fuchsia-300/60',
    iconHover: 'hover:text-cyan-300',
    fontDisplay: "'Orbitron', sans-serif",
    fontOracle: "'Orbitron', sans-serif",
  },
  frost: {
    label: 'Frost',
    swatch: 'linear-gradient(135deg,#eef3fb,#7fa8d9)',
    pageBg: 'radial-gradient(circle at 50% -10%, rgba(150,190,255,0.22), transparent 55%), linear-gradient(180deg, #eef3fb 0%, #dbe6f5 100%)',
    container: 'border-sky-700/25',
    divider: 'via-sky-600/40',
    accentText: 'text-sky-800',
    accentBorder: 'border-sky-600',
    accentBtn: 'bg-sky-700 hover:bg-sky-600 text-white',
    chipActive: 'border-sky-600 bg-sky-200/70 text-sky-800',
    chipInactive: 'border-sky-700/25 text-sky-800/50 hover:text-sky-800',
    panel: 'bg-white/60 border-sky-700/25',
    input: 'bg-white/70 border-sky-700/25 text-sky-950 placeholder:text-sky-800/40 focus:ring-sky-600/30',
    bodyText: 'text-sky-950',
    mutedText: 'text-sky-800/50',
    track: 'bg-black/10',
    toolbarBorder: 'border-sky-700/25',
    icon: 'text-sky-800/50',
    iconHover: 'hover:text-sky-700',
    fontDisplay: "'Cinzel', serif",
    fontOracle: "'Cormorant Garamond', serif",
  },
};

let idCounter = 0;
const nextId = () => (idCounter += 1);

/* ---------------------------------------------------------------- */

export default function Magic8Ball() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState<any>(null);
  const [displayedAnswer, setDisplayedAnswer] = useState('');
  const [shaking, setShaking] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [deck, setDeck] = useState('Classic');
  const [ballTheme, setBallTheme] = useState('Obsidian');
  const [themeId, setThemeId] = useState('midnight');
  const [soundOn, setSoundOn] = useState(true);
  const [showStats, setShowStats] = useState(false);
  const [favoriteQs, setFavoriteQs] = useState<string[]>([]);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [particles, setParticles] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typeTimerRef = useRef<number | null>(null);

  const th = THEMES[themeId] || THEMES.midnight;

  /* fonts */
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Cormorant+Garamond:ital,wght@0,500;1,600&family=Orbitron:wght@500;700&family=Inter:wght@400;500;600&display=swap';
    document.head.appendChild(link);
    return () => { document.head.removeChild(link); };
  }, []);

  /* reduced motion */
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  /* keyboard shortcuts */
  useEffect(() => {
    const onKey = (e) => {
      const inField = document.activeElement === inputRef.current;
      if (e.key === 'Enter' && inField) { shake(); }
      else if (!inField && (e.key === 'r' || e.key === 'R')) { randomQuestion(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, deck, shaking]);

  const playSound = (type) => {
    if (!soundOn) return;
    try {
      if (!audioCtxRef.current) audioCtxRef.current = new AudioContext();
      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      gain.gain.value = 0.07;
      if (type === 'shake') { osc.frequency.value = 180; osc.type = 'sine'; }
      else if (type === 'positive') { osc.frequency.value = 587; osc.type = 'sine'; }
      else if (type === 'negative') { osc.frequency.value = 150; osc.type = 'triangle'; }
      else { osc.frequency.value = 320; osc.type = 'sine'; }
      osc.start();
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
      osc.stop(ctx.currentTime + 0.4);
    } catch { /* audio unsupported, ignore */ }
  };

  const getPool = () => DECKS[deck] || DECKS.Classic;

  const burstParticles = (type) => {
    if (reducedMotion) return;
    const color = TYPE_STYLES[type]?.dot || 'bg-amber-400';
    const batch = Array.from({ length: 10 }, () => ({
      id: nextId(),
      angle: Math.random() * 360,
      distance: 55 + Math.random() * 45,
      color,
    }));
    setParticles(batch);
    setTimeout(() => setParticles([]), 900);
  };

  const shake = () => {
    if (!question.trim() || shaking) return;
    setShaking(true);
    setAnswer(null);
    setDisplayedAnswer('');
    playSound('shake');
    if (typeTimerRef.current !== null) window.clearTimeout(typeTimerRef.current);

    setTimeout(() => {
      const pool = getPool();
      const r = pool[Math.floor(Math.random() * pool.length)];
      setAnswer(r);
      setShaking(false);
      playSound(r.type);
      if (r.type === 'positive') burstParticles(r.type);

      setHistory((prev) => [{ q: question, a: r.text, type: r.type, deck, ts: Date.now() }, ...prev].slice(0, 50));
      setStreak((prev) => {
        const next = r.type === 'positive' ? prev + 1 : 0;
        setBestStreak((b) => Math.max(b, next));
        return next;
      });

      let i = 0;
      const full = r.text;
      typeTimerRef.current = window.setInterval(() => {
        i += 1;
        setDisplayedAnswer(full.slice(0, i));
        if (i >= full.length) window.clearInterval(typeTimerRef.current!);
      }, 22);
    }, 1100);
  };

  const randomQuestion = () => {
    setQuestion(SAMPLE_QUESTIONS[Math.floor(Math.random() * SAMPLE_QUESTIONS.length)]);
  };

  const toggleFavorite = (q) => {
    setFavoriteQs((prev) => (prev.includes(q) ? prev.filter((x) => x !== q) : [...prev, q].slice(0, 20)));
  };

  const copyReading = () => {
    if (!answer) return;
    const text = `${DECK_EMOJI[deck] || '🎱'} I asked: "${question}"\nThe oracle says: "${answer.text}"`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const exportHistory = () => {
    if (history.length === 0) return;
    const lines = history
      .slice()
      .reverse()
      .map((h) => `[${new Date(h.ts).toLocaleString()}] (${h.deck}) Q: ${h.q}\n  -> ${h.a}`)
      .join('\n\n');
    const blob = new Blob([`THE VELVET ORACLE - reading log\n\n${lines}\n`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'velvet-oracle-readings.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  const recent = history.slice(0, 10);
  const moodCounts = recent.reduce(
    (acc, h) => ({ ...acc, [h.type]: (acc[h.type] || 0) + 1 }),
    { positive: 0, neutral: 0, negative: 0 }
  );
  let moodType = 'neutral';
  if (recent.length > 0) {
    moodType = Object.entries(moodCounts).sort((a, b) => (b[1] as number) - (a[1] as number))[0][0];
  }
  const moodGlow = TYPE_STYLES[moodType].glow;

  const ballFinish = BALL_THEMES[ballTheme] || BALL_THEMES.Obsidian;

  const stats = {
    total: history.length,
    positive: history.filter((h) => h.type === 'positive').length,
    neutral: history.filter((h) => h.type === 'neutral').length,
    negative: history.filter((h) => h.type === 'negative').length,
  };

  return (
    <div
      className={`max-w-md mx-auto rounded-2xl border p-6 space-y-5 transition-colors duration-500 ${th.container} ${th.bodyText}`}
      style={{
        fontFamily: "'Inter', sans-serif",
        background: th.pageBg,
        boxShadow: 'inset 0 0 60px rgba(0,0,0,0.35), 0 20px 50px rgba(0,0,0,0.35)',
      }}
    >
      <style>{`
        @keyframes sparkle-burst {
          0% { transform: translate(0,0) scale(1); opacity: 1; }
          100% { transform: translate(var(--dx), var(--dy)) scale(0); opacity: 0; }
        }
        @keyframes swirl { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes aura-pulse { 0%,100% { opacity: 0.55; } 50% { opacity: 1; } }
        .oracle-swirl { animation: swirl 1.1s linear infinite; }
        .oracle-aura { animation: aura-pulse 2.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) {
          .oracle-swirl, .oracle-aura { animation: none !important; }
        }
      `}</style>

      {/* Header */}
      <div className="flex items-center justify-center gap-2">
        <Wand2 className={`w-4 h-4 ${th.accentText}`} />
        <h1 className={`text-sm tracking-wide ${th.accentText}`} style={{ fontFamily: th.fontDisplay }}>The Velvet Oracle</h1>
        <Wand2 className={`w-4 h-4 ${th.accentText} scale-x-[-1]`} />
      </div>
      <div className={`h-px bg-gradient-to-r from-transparent ${th.divider} to-transparent`} />

      {/* Ambience (theme) selector */}
      <div className="flex flex-wrap gap-1.5 justify-center">
        {Object.entries(THEMES).map(([id, t]) => (
          <button
            key={id}
            onClick={() => setThemeId(id)}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
              id === themeId ? th.chipActive : th.chipInactive
            }`}
          >
            <span className="w-2.5 h-2.5 rounded-full border border-black/20" style={{ background: t.swatch }} />
            {t.label}
          </button>
        ))}
      </div>

      {/* Question input */}
      <div className="space-y-2">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Whisper your question…"
            className={`flex-1 rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 transition ${th.input}`}
            style={{ fontFamily: th.fontOracle }}
          />
          <button
            onClick={randomQuestion}
            title="Random question (R)"
            className={`px-3 py-2.5 rounded-lg border transition ${th.container} ${th.accentText} ${th.iconHover}`}
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
        <button
          onClick={shake}
          disabled={!question.trim() || shaking}
          className={`w-full py-2.5 rounded-lg font-semibold text-sm tracking-wide transition disabled:opacity-30 disabled:cursor-not-allowed ${th.accentBtn}`}
        >
          {shaking ? 'Consulting the oracle…' : 'Consult the Oracle'}
        </button>
      </div>

      {/* Deck selector */}
      <div className="flex flex-wrap gap-1.5 justify-center">
        {Object.keys(DECKS).map((d) => (
          <button
            key={d}
            onClick={() => setDeck(d)}
            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition ${
              d === deck ? th.chipActive : th.chipInactive
            }`}
          >
            {DECK_EMOJI[d]} {d}
          </button>
        ))}
      </div>

      {/* Streak badge */}
      {streak >= 2 && (
        <div className={`flex items-center justify-center gap-1.5 text-xs font-medium ${th.accentText}`}>
          <Trophy className="w-3.5 h-3.5" /> {streak} favorable readings in a row
        </div>
      )}

      {/* The Ball */}
      <div className="flex justify-center py-2">
        <div className="relative w-56 h-56 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full oracle-aura"
            style={{ boxShadow: `0 0 45px 6px ${moodGlow}` }}
          />
          {particles.map((p) => (
            <span
              key={p.id}
              className={`absolute w-1.5 h-1.5 rounded-full ${p.color}`}
              style={{
                '--dx': `${Math.cos((p.angle * Math.PI) / 180) * p.distance}px`,
                '--dy': `${Math.sin((p.angle * Math.PI) / 180) * p.distance}px`,
                animation: 'sparkle-burst 0.85s ease-out forwards',
              } as React.CSSProperties}
            />
          ))}
          <div
            className={`relative w-52 h-52 rounded-full bg-gradient-to-br ${ballFinish.outer} border-4 ${ballFinish.ring} shadow-2xl flex items-center justify-center transition-transform duration-500 ${
              shaking ? 'scale-95' : 'hover:scale-[1.03]'
            }`}
          >
            <div className={`w-28 h-28 rounded-full bg-gradient-to-br ${ballFinish.inner} flex items-center justify-center border border-white/10 shadow-inner overflow-hidden`}>
              {shaking ? (
                <div className={`w-10 h-10 rounded-full border-2 border-dashed ${ballFinish.glyph}/50 oracle-swirl`} />
              ) : answer ? (
                <p className={`text-[13px] italic text-center leading-tight px-3 ${TYPE_STYLES[answer.type].text}`} style={{ fontFamily: th.fontOracle }}>
                  {displayedAnswer}
                </p>
              ) : (
                <Eye className={`w-8 h-8 ${ballFinish.glyph} opacity-50`} />
              )}
            </div>
            <div className="absolute top-4 left-9 w-10 h-5 rounded-full bg-white/5 rotate-[-30deg]" />
          </div>
        </div>
      </div>

      {/* Ball finish selector */}
      <div className="flex flex-wrap gap-2 justify-center">
        {Object.entries(BALL_THEMES).map(([name, t]) => (
          <button
            key={name}
            onClick={() => setBallTheme(name)}
            title={name}
            className={`w-6 h-6 rounded-full bg-gradient-to-br ${t.outer} border-2 transition ${
              name === ballTheme ? `${th.accentBorder} scale-110` : 'border-stone-700/50 opacity-70 hover:opacity-100'
            }`}
          />
        ))}
      </div>

      {/* Action row */}
      {answer && (
        <div className="flex justify-center gap-2">
          <button
            onClick={copyReading}
            className={`px-3 py-1.5 rounded-lg border text-xs transition flex items-center gap-1.5 ${th.container} ${th.accentText} ${th.iconHover}`}
          >
            <Share2 className="w-3 h-3" /> {copied ? 'Copied!' : 'Copy reading'}
          </button>
          <button
            onClick={() => toggleFavorite(question)}
            className={`px-3 py-1.5 rounded-lg border text-xs transition flex items-center gap-1.5 ${th.container} ${th.accentText} ${th.iconHover}`}
          >
            <Star className={`w-3 h-3 ${favoriteQs.includes(question) ? 'fill-current' : ''}`} />
            {favoriteQs.includes(question) ? 'Sealed' : 'Seal this question'}
          </button>
        </div>
      )}

      {/* Toolbar */}
      <div className={`flex items-center justify-center gap-1 pt-1 border-t ${th.toolbarBorder}`}>
        <button onClick={() => setSoundOn(!soundOn)} className={`p-2 transition ${th.icon} ${th.iconHover}`} title={soundOn ? 'Mute' : 'Unmute'}>
          {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        </button>
        <button onClick={() => setShowStats(!showStats)} className={`p-2 transition ${th.icon} ${th.iconHover}`} title="Statistics">
          <TrendingUp className="w-3.5 h-3.5" />
        </button>
        <button onClick={exportHistory} disabled={history.length === 0} className={`p-2 transition disabled:opacity-30 ${th.icon} ${th.iconHover}`} title="Export readings">
          <Download className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => { setHistory([]); setStreak(0); }} disabled={history.length === 0} className={`p-2 transition disabled:opacity-30 ${th.icon} ${th.iconHover}`} title="Clear history">
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Stats panel */}
      {showStats && stats.total > 0 && (
        <div className={`rounded-lg border p-3 space-y-2.5 ${th.panel}`}>
          <p className={`text-xs flex items-center gap-1.5 ${th.accentText}`} style={{ fontFamily: th.fontDisplay }}>
            <Sparkles className="w-3 h-3" /> {stats.total} readings cast · best streak {bestStreak}
          </p>
          <div className="grid grid-cols-3 gap-3">
            <StatBar label="Favorable" count={stats.positive} total={stats.total} colorClass="bg-emerald-500" mutedClass={th.mutedText} bodyClass={th.bodyText} trackClass={th.track} />
            <StatBar label="Uncertain" count={stats.neutral} total={stats.total} colorClass="bg-amber-500" mutedClass={th.mutedText} bodyClass={th.bodyText} trackClass={th.track} />
            <StatBar label="Unfavorable" count={stats.negative} total={stats.total} colorClass="bg-rose-500" mutedClass={th.mutedText} bodyClass={th.bodyText} trackClass={th.track} />
          </div>
        </div>
      )}

      {/* Favorite questions */}
      {favoriteQs.length > 0 && (
        <div className="space-y-1.5">
          <p className={`text-[11px] uppercase tracking-wider ${th.mutedText}`}>Sealed questions</p>
          <div className="flex flex-wrap gap-1.5">
            {favoriteQs.map((q, i) => (
              <button
                key={i}
                onClick={() => setQuestion(q)}
                className={`px-2.5 py-1 rounded-full text-xs transition border ${th.panel} ${th.bodyText} ${th.iconHover}`}
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && (
        <div className="space-y-1.5">
          <p className={`text-[11px] uppercase tracking-wider ${th.mutedText}`}>Past readings</p>
          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
            {history.map((h, i) => (
              <div key={i} className="flex items-start gap-2 text-xs">
                <button onClick={() => toggleFavorite(h.q)} className={`shrink-0 mt-0.5 transition ${th.icon} ${th.iconHover}`}>
                  <Star className={`w-3 h-3 ${favoriteQs.includes(h.q) ? 'fill-current' : ''}`} />
                </button>
                <span className={`flex-1 ${th.bodyText}`}>{h.q}</span>
                <span className={`shrink-0 font-medium ${TYPE_STYLES[h.type].text}`}>{h.a}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatBar({ label, count, total, colorClass, mutedClass, bodyClass, trackClass }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  return (
    <div className="space-y-1">
      <div className={`flex justify-between text-[10px] ${mutedClass}`}>
        <span>{label}</span>
        <span className={`font-medium ${bodyClass}`}>{pct}%</span>
      </div>
      <div className={`h-1.5 rounded-full overflow-hidden ${trackClass}`}>
        <div className={`h-full rounded-full ${colorClass} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}