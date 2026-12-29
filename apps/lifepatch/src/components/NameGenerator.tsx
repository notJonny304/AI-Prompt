import { useState, useMemo, useRef, useEffect } from 'react';
import { Copy, Check, RefreshCw, Shuffle, Sparkles } from 'lucide-react';

function generateName(type: string): string {
  const adj = ['Swift', 'Bright', 'Shadow', 'Crystal', 'Iron', 'Storm', 'Silent', 'Dark', 'Golden', 'Frost', 'Ember', 'Azure', 'Neon', 'Quantum', 'Void', 'Cosmic', 'Cyber', 'Phantom', 'Nova', 'Pixel'];
  const noun = ['Wolf', 'Phoenix', 'Dragon', 'Raven', 'Hawk', 'Viper', 'Fox', 'Titan', 'Ghost', 'Knight', 'Blade', 'Spark', 'Byte', 'Core', 'Pulse', 'Wave', 'Surge', 'Flux', 'Node', 'Grid'];
  const fantasy = ['Eldrin', 'Aethon', 'Zephyra', 'Mordecai', 'Lyria', 'Thorne', 'Seraph', 'Kael', 'Nyxara', 'Valerius', 'Isolde', 'Drayven', 'Cassia', 'Orion', 'Selene', 'Ragnar', 'Aria', 'Fenris', 'Luna', 'Cyrus'];
  const team = ['Axiom', 'Nexus', 'Zenith', 'Vertex', 'Cipher', 'Prism', 'Vector', 'Helix', 'Onyx', 'Aegis', 'Bastion', 'Echo', 'Forge', 'Vortex', 'Apex'];
  const startup = ['ify', 'ly', 'io', 'er', 'ful', 'hub', 'lab', 'mind', 'stack', 'base', 'flow', 'sync', 'wave', 'spark', 'nova'];
  const first = ['Ava', 'Leo', 'Mia', 'Kai', 'Zoe', 'Max', 'Eva', 'Rio', 'Ivy', 'Ash', 'Sol', 'Lux', 'Gem', 'Arc', 'Neo'];
  const last = ['Chen', 'Park', 'Silva', 'Kuznetsov', 'Nakamura', 'Okafor', 'Bergström', 'Rossi', 'Dubois', 'Torres', 'Kim', 'Patel', 'Garcia', 'Lee', 'Schmidt'];

  const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

  switch (type) {
    case 'username': return `${pick(adj)}${pick(noun)}${Math.floor(Math.random() * 999)}`;
    case 'gamertag': return `${pick(adj)}_${pick(noun)}`.toUpperCase();
    case 'fantasy': return pick(fantasy);
    case 'team': return `Team ${pick(team)}`;
    case 'startup': return `${pick(adj).toLowerCase()}${pick(startup)}`;
    case 'character': return `${pick(first)} ${pick(last)}`;
    default: return `${pick(adj)}${pick(noun)}`;
  }
}

export default function NameGenerator() {
  const [type, setType] = useState('username');
  const [names, setNames] = useState<string[]>(() => Array.from({ length: 8 }, () => generateName('username')));
  const [copied, setCopied] = useState('');

  const regenerate = () => setNames(Array.from({ length: 8 }, () => generateName(type)));
  const copy = (val: string) => { navigator.clipboard.writeText(val); setCopied(val); setTimeout(() => setCopied(''), 1500); };

  useEffect(() => { regenerate(); }, [type]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-1.5">
        {[['username', 'Username'], ['gamertag', 'Gamertag'], ['fantasy', 'Fantasy'], ['team', 'Team Name'], ['startup', 'Startup'], ['character', 'Character']].map(([val, label]) => (
          <button key={val} onClick={() => setType(val)} className={`px-3 py-1.5 rounded-lg text-[11px] font-medium border transition ${type === val ? 'border-primary/40 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-muted/50'}`}>{label}</button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {names.map((name, i) => (
          <button key={i} onClick={() => copy(name)}
            className={`text-left px-4 py-3 rounded-xl border transition hover:-translate-y-0.5 ${copied === name ? 'border-primary bg-primary/10 neon-glow' : 'border-border bg-muted/20 hover:border-primary/30'}`}>
            <span className="text-sm font-medium">{name}</span>
            {copied === name && <Check className="w-3 h-3 text-primary inline ml-2" />}
          </button>
        ))}
      </div>

      <button onClick={regenerate} className="tool-btn w-full flex items-center justify-center gap-2">
        <Shuffle className="w-3.5 h-3.5" /> Generate More
      </button>
    </div>
  );
}
