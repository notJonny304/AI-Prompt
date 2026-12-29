import { useEffect, useRef, useState } from 'react';
import { Game, HudState, DeathStats } from './game/Game';
import Hud, { MaceIcon } from './components/Hud';

type Screen = 'title' | 'playing' | 'paused' | 'dead';
const LEVELS = ['I', 'II', 'III'];

function Btn(props: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`mc-btn ${props.className ?? ''}`} />;
}

function Controls() {
  const rows = [['WASD', 'Move'], ['Space', 'Jump'], ['Shift', 'Sneak'], ['Ctrl / F / double-tap W', 'Sprint'], ['Left click', 'Swing mace'], ['Right click', 'Throw wind charge / hold to eat'], ['1-7 / scroll', 'Switch item (Chaos shield is slot 7)'], ['Chaos shield: hold right click', 'Block arrows and other ranged attacks'], ['Rod: right click', 'Cast / yank hooked mob'], ['Chaos: Space in air / double-tap', 'Open elytra'], ['Chaos: rocket right click', 'Boost'], ['Chaos / Castle: rod left click', 'Orbital strike'], ['Castle: TNT right click', 'Place lit TNT'], ['Spear: click / hold right', 'Lunge jab / charge'], ['Esc', 'Pause']];
  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-4 text-xl text-neutral-300">
      {rows.flatMap(([k, v]) => [<span key={k} className="text-amber-200">{k}</span>, <span key={v}>{v}</span>])}
    </div>
  );
}

export default function App() {
  const ref = useRef<HTMLDivElement>(null);
  const game = useRef<Game | null>(null);
  const [screen, setScreen] = useState<Screen>('title');
  const [hud, setHud] = useState<HudState | null>(null);
  const [death, setDeath] = useState<DeathStats | null>(null);
  const [level, setLevel] = useState(() => Number(localStorage.getItem('mp-wb') ?? 3));
  const [zombiesOnly, setZombiesOnly] = useState(() => localStorage.getItem('mp-zo') === '1');
  const [chaos, setChaos] = useState(() => localStorage.getItem('mp-chaos') === '1');
  const [hacked, setHacked] = useState(() => localStorage.getItem('mp-hacked') === '1');
  const [mini, setMini] = useState(() => localStorage.getItem('mp-mini') === '1');
  const [castle, setCastle] = useState(() => localStorage.getItem('mp-castle') === '1');
  const [best, setBest] = useState(() => Number(localStorage.getItem('mp-best') ?? 0));

  useEffect(() => {
    const g = new Game(ref.current!, {
      onHud: setHud,
      onPause: () => setScreen('paused'),
      onDeath: (s) => {
        setDeath(s);
        setScreen('dead');
        setBest((b) => { const n = Math.max(b, s.kills); localStorage.setItem('mp-best', String(n)); return n; });
      },
    });
    game.current = g;
    return () => g.dispose();
  }, []);

  const play = () => {
    localStorage.setItem('mp-wb', String(level));
    localStorage.setItem('mp-zo', zombiesOnly ? '1' : '0');
    localStorage.setItem('mp-chaos', chaos ? '1' : '0');
    localStorage.setItem('mp-hacked', hacked ? '1' : '0');
    localStorage.setItem('mp-mini', mini ? '1' : '0');
    localStorage.setItem('mp-castle', castle ? '1' : '0');
    game.current?.start(level, zombiesOnly, chaos && !castle, hacked, mini, castle);
    setScreen('playing');
  };
  const resume = () => { game.current?.lock(); setScreen('playing'); };

  return (
    <div className="fixed inset-0 overflow-hidden bg-black font-sans">
      <div ref={ref} className="absolute inset-0" />
      {screen !== 'title' && hud && <Hud h={hud} />}
      {screen === 'title' && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 p-4">
          <div className="flex w-full max-w-xl flex-col items-center gap-6 text-center">
            <div className="flex items-center gap-3"><MaceIcon /><h1 className="mc-title font-display text-4xl sm:text-6xl">MACE PRACTICE</h1></div>
            <p className="mc-shadow text-2xl text-neutral-200">Climb with wind charges, drop from the sky, and smash hostile mobs with your Wind Burst mace.</p>
            <div className="flex flex-col items-center gap-2">
              <span className="mc-shadow text-xl text-violet-300">Wind Burst level</span>
              <div className="flex gap-2">
                {LEVELS.map((l, i) => (
                  <Btn key={l} onClick={() => setLevel(i + 1)} className={`w-20 ${level === i + 1 ? 'mc-btn-on' : ''}`}>{l}</Btn>
                ))}
              </div>
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="mc-shadow text-xl text-violet-300">Mode</span>
              <div className="flex flex-wrap justify-center gap-2">
                <Btn onClick={() => { setChaos(false); setCastle(false); }} className={`w-28 ${!chaos && !castle ? 'mc-btn-on' : ''}`}>Classic</Btn>
                <Btn onClick={() => { setCastle(false); setChaos(true); setHacked(false); setMini(false); }} className={`w-36 ${chaos && !castle && !hacked && !mini ? 'mc-btn-on' : ''}`}>Chaos</Btn>
                <Btn onClick={() => { setCastle(false); setChaos(true); setHacked(false); setMini(true); }} className={`w-40 ${chaos && !castle && mini ? 'mc-btn-on' : ''}`}>Chaos Mini</Btn>
                <Btn onClick={() => { setCastle(false); setChaos(true); setHacked(true); setMini(false); }} className={`w-44 ${chaos && !castle && hacked ? 'mc-btn-on' : ''}`}>Hacked Chaos</Btn>
              </div>
              <Btn onClick={() => { setCastle(true); setChaos(false); }} className={`w-56 ${castle ? 'mc-btn-on' : ''}`}>Castle Defense</Btn>
              {castle && <span className="mc-shadow text-lg text-neutral-300">Guard the crystal — invaders only get in through the gate. Placeable TNT + orbital strikes.</span>}
              {chaos && !castle && <span className="mc-shadow text-lg text-neutral-300">{mini ? '750 mobs, no extra waves. Elytra, rockets and orbital strikes' : hacked ? 'No cooldowns: spam mace hits and orbital strikes' : 'Huge arena, elytra, rockets and orbital strikes (12s cooldown)'}</span>}
            </div>
            <div className="flex flex-col items-center gap-2">
              <span className="mc-shadow text-xl text-violet-300">Mobs</span>
              <div className="flex gap-2">
                <Btn onClick={() => setZombiesOnly(false)} className={`w-40 ${!zombiesOnly ? 'mc-btn-on' : ''}`}>All mobs</Btn>
                <Btn onClick={() => setZombiesOnly(true)} className={`w-40 ${zombiesOnly ? 'mc-btn-on' : ''}`}>Zombies only</Btn>
              </div>
            </div>
            <Btn onClick={play} className="w-72 text-2xl">Play</Btn>
            <div className="mc-panel"><Controls /></div>
            {best > 0 && <span className="mc-shadow text-xl text-amber-200">Best: {best} kills</span>}
          </div>
        </div>
      )}
      {screen === 'paused' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/60 p-4">
          <h2 className="mc-shadow font-display text-3xl text-white">Game Paused</h2>
          <Btn onClick={resume} className="w-72">Back to Game</Btn>
          <Btn onClick={() => setScreen('title')} className="w-72">Quit to Title</Btn>
          <div className="mc-panel mt-2"><Controls /></div>
        </div>
      )}
      {screen === 'dead' && death && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-4" style={{ background: 'rgba(120,0,0,0.45)' }}>
          <h2 className="mc-shadow font-display text-5xl text-white">{death.crystalLost ? 'The crystal was destroyed!' : 'You died!'}</h2>
          <p className="mc-shadow text-2xl text-neutral-100">Wave <span className="text-amber-300">{death.wave}</span> · Kills <span className="text-amber-300">{death.kills}</span> · Best hit <span className="text-amber-300">{death.bestHit.toFixed(1)}</span></p>
          <Btn onClick={play} className="w-72">Respawn</Btn>
          <Btn onClick={() => setScreen('title')} className="w-72">Title Screen</Btn>
        </div>
      )}
    </div>
  );
}
