import type { HudState } from '../game/Game';

function Heart({ fill, gold }: { fill: 0 | 1 | 2; gold?: boolean }) {
  return (
    <svg viewBox="0 0 9 9" className="h-[18px] w-[18px]" shapeRendering="crispEdges">
      <path d="M1 1h3v1h1V1h3v1h1v3H8v1H7v1H6v1H5v1H4V8H3V7H2V6H1V5H0V2h1z" fill="#1a0a0a" />
      <path d="M1 2h2v1h1v1h1V3h1V2h2v3H7v1H6v1H5v1H4V7H3V6H2V5H1z" fill="#3a1414" />
      {fill > 0 && (
        <path d={fill === 2 ? 'M1 2h2v1h1v1h1V3h1V2h2v3H7v1H6v1H5v1H4V7H3V6H2V5H1z' : 'M1 2h2v1h1v4H3V6H2V5H1z'} fill={gold ? '#f2c230' : '#e3262b'} />
      )}
      {fill > 0 && <rect x="2" y="3" width="1" height="1" fill="#ffb3b3" />}
    </svg>
  );
}

function Slot({ active, children, count }: { active: boolean; children: React.ReactNode; count?: string }) {
  return (
    <div className={`relative flex h-14 w-14 items-center justify-center border-2 ${active ? 'border-white bg-white/10' : 'border-neutral-600 bg-black/40'}`}>
      {children}
      {count && <span className="mc-shadow absolute bottom-0 right-1 text-xl text-white">{count}</span>}
    </div>
  );
}

export default function Hud({ h }: { h: HudState }) {
  const hearts = Array.from({ length: 50 }, (_, i) => (h.health >= (i + 1) * 2 ? 2 : h.health >= i * 2 + 1 ? 1 : 0) as 0 | 1 | 2);
  const hit = h.lastHit;
  return (
    <div className="pointer-events-none absolute inset-0 select-none">
      {h.hurt > 0 && <div className="absolute inset-0" style={{ boxShadow: `inset 0 0 160px rgba(200,0,0,${h.hurt / 18})` }} />}
      {/* crosshair */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        <div className="relative h-5 w-5 mix-blend-difference">
          <div className="absolute left-1/2 top-0 h-5 w-[2px] -translate-x-1/2 bg-white" />
          <div className="absolute left-0 top-1/2 h-[2px] w-5 -translate-y-1/2 bg-white" />
        </div>
        {(h.slot === 0 || h.slot === 3) && h.cooldown < 1 && (
          <div className="absolute left-1/2 top-7 h-1 w-6 -translate-x-1/2 bg-neutral-800">
            <div className="h-full bg-neutral-200" style={{ width: `${h.cooldown * 100}%` }} />
          </div>
        )}
      </div>
      {h.eating > 0 && (
        <div className="absolute left-1/2 top-[58%] h-2 w-32 -translate-x-1/2 border border-black bg-black/50">
          <div className="h-full bg-amber-400" style={{ width: `${h.eating * 100}%` }} />
        </div>
      )}
      {h.slot === 4 && h.rodOut && (
        <div className="mc-shadow absolute left-1/2 top-[56%] -translate-x-1/2 text-xl text-white">
          {h.hooked ? <span className="text-amber-300">Hooked! Right-click to yank it in</span> : 'Right-click to reel in'}
        </div>
      )}
      {h.chaos && h.slot === 6 && (
        <div className="mc-shadow absolute left-1/2 top-[56%] -translate-x-1/2 text-center text-xl">
          {h.shieldDisabled > 0 ? <span className="text-red-300">SHIELD DISABLED · {Math.ceil(h.shieldDisabled / 20)}s</span>
            : h.shieldDurability <= 0 ? <span className="text-red-300">SHIELD BROKEN</span>
            : h.shieldBlocking ? <span className="text-sky-200">BLOCKING · {Math.ceil(h.shieldDurability)} durability</span>
            : <span className="text-white/80">Hold right-click to raise shield · {Math.ceil(h.shieldDurability)} durability</span>}
          <div className="mx-auto mt-1 h-2 w-24 border border-black bg-black/60"><div className="h-full bg-sky-300" style={{ width: `${Math.max(0, Math.min(100, h.shieldDurability / 3600 * 100))}%` }} /></div>
        </div>
      )}
      {h.chaos && (
        <div className="mc-shadow absolute left-1/2 top-[62%] -translate-x-1/2 text-center text-xl">
          {h.gliding ? <span className="text-sky-200">GLIDING{h.slot === 5 ? ' · right-click to boost' : ''}</span>
            : <span className="text-white/70">Space in the air (or double-tap) to open elytra</span>}
          {h.slot === 4 && <div className={h.strikeReady ? 'text-red-300' : 'text-white/50'}>{h.strikeReady ? 'Left-click: ORBITAL STRIKE' : 'Orbital strike recharging…'}</div>}
        </div>
      )}
      {h.castle && (
        <div className="absolute left-1/2 top-4 w-80 -translate-x-1/2 text-center">
          <div className="mc-shadow font-display text-sm text-fuchsia-200">CASTLE CRYSTAL</div>
          <div className="mt-1 h-3 w-full border-2 border-black bg-black/60">
            <div className={`h-full transition-all ${h.crystal <= 25 ? 'animate-pulse bg-red-500' : 'bg-fuchsia-400'}`} style={{ width: `${h.crystal}%` }} />
          </div>
          <div className="mc-shadow mt-1 text-lg text-white/80">{Math.ceil(h.crystal)} / 100 · defend the gate!</div>
          {h.slot === 4 && <div className={`mc-shadow text-xl ${h.strikeReady ? 'text-red-300' : 'text-white/50'}`}>{h.strikeReady ? 'Left-click: ORBITAL STRIKE (careful — it wrecks the castle)' : 'Orbital strike recharging…'}</div>}
          {h.slot === 5 && <div className="mc-shadow text-xl text-white/80">Right-click to place TNT · it lights itself</div>}
        </div>
      )}
      {/* hit popup */}
      {hit && (
        <div key={hit.id} className="hit-pop absolute left-1/2 top-[38%] -translate-x-1/2 text-center">
          <div className={`mc-shadow font-display ${hit.smash ? 'text-3xl text-amber-300' : hit.crit ? 'text-2xl text-sky-200' : 'text-xl text-white'}`}>
            {hit.label ?? (hit.smash ? 'SMASH!' : hit.crit ? 'CRIT!' : 'HIT')} {hit.damage > 0 ? hit.damage.toFixed(1) : ''}
          </div>
          {hit.smash && <div className="mc-shadow text-xl text-white/90">fell {hit.fall.toFixed(1)} blocks{hit.kill ? ' · KILL' : ''}</div>}
        </div>
      )}
      {/* top-left stats */}
      <div className="mc-shadow absolute left-3 top-3 space-y-0.5 text-xl leading-tight text-white">
        <div className="font-display text-sm text-amber-300">MACE PRACTICE</div>
        <div>Wave {h.wave} · Kills {h.kills}</div>
        <div>{h.chaos ? `Mobs: ${h.mobsLeft} · next wave ${h.nextWaveIn}s` : h.nextWaveIn > 0 ? `Next wave in ${h.nextWaveIn}s` : `Mobs left: ${h.mobsLeft}`}</div>
        <div className="text-violet-300">Wind Burst {['', 'I', 'II', 'III'][h.windBurst]}</div>
        <div className="text-white/70">Height {h.height.toFixed(1)}</div>
      </div>
      {h.smashPreview > 0 && (
        <div className="mc-shadow absolute right-4 top-1/2 -translate-y-1/2 text-right">
          <div className="text-xl text-white/80">Falling {h.fallDistance.toFixed(1)} blocks</div>
          <div className="font-display text-xl text-amber-300">≈{h.smashPreview.toFixed(1)} dmg</div>
        </div>
      )}
      {/* bottom: hearts + hotbar */}
      <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 flex-col items-start gap-1">
        {h.absorption > 0 && <div className="flex">{Array.from({ length: Math.ceil(h.absorption / 2) }, (_, i) => <Heart key={i} fill={h.absorption >= (i + 1) * 2 ? 2 : 1} gold />)}</div>}
        <div className={`grid grid-cols-10 ${h.regen ? 'regen' : ''} ${h.health <= 10 ? 'animate-pulse' : ''}`}>{hearts.map((f, i) => <Heart key={i} fill={f} />)}</div>
        <div className="flex border-2 border-neutral-800 bg-black/30">
          <Slot active={h.slot === 0}><MaceIcon /></Slot>
          <Slot active={h.slot === 1} count="∞"><WindIcon /></Slot>
          <Slot active={h.slot === 2} count={String(h.goldenApples)}><AppleIcon /></Slot>
          <Slot active={h.slot === 3}><SpearIcon /></Slot>
          <Slot active={h.slot === 4}><RodIcon /></Slot>
          {h.chaos && <Slot active={h.slot === 5} count="∞"><RocketIcon /></Slot>}
          {h.chaos && <Slot active={h.slot === 6} count={String(Math.ceil(h.shieldDurability))}><ShieldIcon /></Slot>}
          {h.castle && <Slot active={h.slot === 5} count={String(h.tnt)}><TntIcon /></Slot>}
          {Array.from({ length: h.chaos || h.castle ? 3 : 4 }, (_, i) => <Slot key={i} active={false}>{null}</Slot>)}
        </div>
      </div>
    </div>
  );
}

export function MaceIcon() {
  return (
    <svg viewBox="0 0 16 16" className="glint h-10 w-10" shapeRendering="crispEdges">
      <rect x="9" y="2" width="5" height="5" fill="#3a3d44" />
      <rect x="8" y="3" width="1" height="3" fill="#6b7078" /><rect x="14" y="3" width="1" height="3" fill="#6b7078" />
      <rect x="10" y="1" width="3" height="1" fill="#6b7078" /><rect x="10" y="7" width="3" height="1" fill="#6b7078" />
      {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={8 - i} y={7 + i} width="2" height="2" fill={i % 2 ? '#e9eef7' : '#9aa6bd'} />)}
    </svg>
  );
}
export function WindIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-9 w-9" shapeRendering="crispEdges">
      <rect x="4" y="4" width="8" height="8" fill="#9fc6eb" /><rect x="5" y="5" width="6" height="6" fill="#d9ecfc" />
      <rect x="7" y="7" width="2" height="2" fill="#7fb0de" /><rect x="3" y="6" width="1" height="4" fill="#cfe6ff" /><rect x="12" y="6" width="1" height="4" fill="#cfe6ff" />
    </svg>
  );
}
export function AppleIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-9 w-9" shapeRendering="crispEdges" style={{ filter: 'drop-shadow(0 0 3px rgba(255,210,60,.8))' }}>
      <rect x="4" y="5" width="8" height="8" fill="#f2c230" /><rect x="3" y="6" width="10" height="6" fill="#f2c230" />
      <rect x="5" y="6" width="2" height="2" fill="#fff1a8" /><rect x="10" y="10" width="2" height="2" fill="#c98f12" />
      <rect x="7" y="2" width="1" height="3" fill="#6b4a2a" /><rect x="8" y="2" width="3" height="2" fill="#4caf3a" />
    </svg>
  );
}
export function SpearIcon() {
  return (
    <svg viewBox="0 0 16 16" className="glint h-10 w-10" shapeRendering="crispEdges">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <rect key={i} x={2 + i} y={13 - i} width="2" height="1" fill="#7a5634" />)}
      <rect x="11" y="3" width="2" height="2" fill="#d6d9de" /><rect x="12" y="2" width="2" height="2" fill="#eef0f3" />
      <rect x="13" y="1" width="2" height="1" fill="#ffffff" /><rect x="10" y="4" width="2" height="2" fill="#a9adb4" />
    </svg>
  );
}
export function RodIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-9 w-9" shapeRendering="crispEdges">
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => <rect key={i} x={2 + i} y={13 - i} width="1" height="1" fill="#6b4a2a" />)}
      <rect x="12" y="3" width="1" height="8" fill="#d0d0d0" /><rect x="12" y="11" width="2" height="2" fill="#d8312f" />
    </svg>
  );
}
export function RocketIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-9 w-9" shapeRendering="crispEdges">
      <rect x="6" y="5" width="4" height="8" fill="#c94a3a" /><rect x="6" y="7" width="4" height="2" fill="#eeeeee" />
      <rect x="7" y="3" width="2" height="2" fill="#777" /><rect x="7" y="13" width="2" height="2" fill="#5a3a22" />
    </svg>
  );
}
export function ShieldIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-10 w-10" shapeRendering="crispEdges">
      <path d="M2 2h12v7l-2 3-4 3-4-3-2-3z" fill="#6b7078" />
      <path d="M3 3h10v6l-2 3-3 2-3-2-2-3z" fill="#8b5a32" />
      <path d="M7 3h2v9H7z" fill="#b77a42" /><path d="M3 7h10v2H3z" fill="#b77a42" />
      <path d="M7 6h2v3H7z" fill="#d2d7df" />
    </svg>
  );
}

export function TntIcon() {
  return (
    <svg viewBox="0 0 16 16" className="h-9 w-9" shapeRendering="crispEdges">
      <rect x="2" y="2" width="12" height="12" fill="#c8352b" /><rect x="2" y="6" width="12" height="4" fill="#efefef" />
      <rect x="4" y="7" width="2" height="2" fill="#222" /><rect x="7" y="7" width="2" height="2" fill="#222" /><rect x="10" y="7" width="2" height="2" fill="#222" />
      <rect x="2" y="2" width="12" height="1" fill="#8e1f19" /><rect x="7" y="0" width="2" height="2" fill="#555" />
    </svg>
  );
}
