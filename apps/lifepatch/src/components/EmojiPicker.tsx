import { useState } from 'react';
import { Check } from 'lucide-react';

const EMOJI_CATS: Record<string, string[]> = {
  'Smileys': ['😀','😂','🥹','😍','🤩','😎','🥳','😤','😱','🤯','😴','🤮','🥶','🤡','👻','💀','😈','👽'],
  'Gestures': ['👍','👎','👏','🙌','🤝','✌️','🤞','🫶','💪','👋','🫡','🤙','👆','👇','👈','👉','🖕','🫰'],
  'Hearts': ['❤️','🧡','💛','💚','💙','💜','🖤','🤍','🤎','💔','❤️‍🔥','💕','💞','💓','💗','💖','💘','💝'],
  'Animals': ['🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯','🦁','🐮','🐷','🐸','🐵','🐔','🐧','🐦'],
  'Food': ['🍎','🍕','🍔','🌮','🍣','🍩','🍪','🎂','🍰','☕','🧋','🍺','🍷','🥤','🍿','🌽','🥑','🍳'],
  'Objects': ['💻','📱','⌨️','🖥️','💡','🔋','📷','🎮','🎧','🔑','💎','🔔','📌','✏️','📎','🗂️','💰','🎁'],
  'Symbols': ['✅','❌','⚠️','❓','💯','🔥','⭐','✨','💫','🎯','♻️','🚀','⚡','🏆','🎉','🎊','🎵','💬'],
};

export default function EmojiPicker() {
  const [cat, setCat] = useState('Smileys');
  const [copied, setCopied] = useState('');
  const [search, setSearch] = useState('');

  const copy = (e: string) => { navigator.clipboard.writeText(e); setCopied(e); setTimeout(() => setCopied(''), 800); };

  const allEmojis = search ? Object.values(EMOJI_CATS).flat() : EMOJI_CATS[cat] || [];

  return (
    <div className="space-y-4">
      <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search emoji…" className="w-full rounded-lg bg-muted/50 border border-border px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary/40 placeholder:text-muted-foreground" />
      {!search && (
        <div className="flex flex-wrap gap-1.5">
          {Object.keys(EMOJI_CATS).map((c) => (
            <button key={c} onClick={() => setCat(c)} className={`px-2.5 py-1 rounded-md text-xs border transition ${cat === c ? 'bg-primary/15 border-primary/40 text-primary' : 'border-border text-muted-foreground hover:text-foreground'}`}>{c}</button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-8 sm:grid-cols-10 gap-1">
        {allEmojis.map((e, i) => (
          <button key={`${e}-${i}`} onClick={() => copy(e)} className="relative w-10 h-10 flex items-center justify-center rounded-lg text-xl hover:bg-muted/60 transition">
            {e}
            {copied === e && <span className="absolute inset-0 flex items-center justify-center rounded-lg bg-primary/20"><Check className="w-4 h-4 text-primary" /></span>}
          </button>
        ))}
      </div>
      {copied && <p className="text-xs text-primary text-center">Copied {copied} to clipboard!</p>}
    </div>
  );
}
