// Prismatix's live link (its published zite.so address).
export const PRISMATIX_URL = 'https://prismatix.zite.so';

export default function PrismatixPromo() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#07080d] p-8 text-white md:p-12">
      <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[conic-gradient(#5ef0ff,#ff6ec7,#ffd36e,#5ef0ff)] opacity-40 blur-3xl" />
      <p className="text-xs uppercase tracking-[0.25em] text-white/50">A separate, free product from LifePatch</p>
      <h2 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
        LifePatch Design is now{' '}
        <span className="bg-[linear-gradient(100deg,#5ef0ff,#a78bfa,#ff6ec7,#ffd36e)] bg-clip-text text-transparent">Prismatix</span>
      </h2>
      <p className="mt-4 max-w-xl text-white/70">Full showcase websites with real effects, an AI website designer, a drag-and-drop website builder and the complete designer toolkit, all in one place.</p>
      <ul className="mt-6 grid gap-2 text-sm text-white/80 sm:grid-cols-2">
        <li>✦ 22 full websites + 50 components</li><li>✦ AI Designer: describe a site, get the code</li>
        <li>✦ Drag-and-drop builder with text editing</li><li>✦ 21 designer tools</li>
      </ul>
      {PRISMATIX_URL ? (
        <a href={PRISMATIX_URL} className="mt-8 inline-block rounded-xl bg-[#5ef0ff] px-6 py-3 font-semibold text-[#07080d]">Open Prismatix →</a>
      ) : (
        <p className="mt-8 inline-block rounded-xl border border-white/15 px-4 py-3 text-sm text-white/60">Prismatix is launching soon.</p>
      )}
    </div>
  );
}

/** Compact "switch to Prismatix" card shown on the LifePatch home screen. */
export function PrismatixSwitch() {
  return (
    <a href={PRISMATIX_URL} className="group relative mb-10 flex items-center gap-4 overflow-hidden rounded-2xl bg-[#07080d] p-5 text-white transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-cyan-500/10">
      <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-[conic-gradient(#5ef0ff,#ff6ec7,#ffd36e,#5ef0ff)] opacity-30 blur-2xl transition-opacity group-hover:opacity-60" />
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/10 text-xl ring-1 ring-white/15">◆</div>
      <div className="relative min-w-0 flex-1">
        <p className="text-sm font-bold">Switch to <span className="bg-[linear-gradient(100deg,#5ef0ff,#a78bfa,#ff6ec7,#ffd36e)] bg-clip-text text-transparent">Prismatix</span></p>
        <p className="mt-0.5 text-xs text-white/60">Our free design studio: AI website designer, no-code editor & templates →</p>
      </div>
      <span className="relative text-white/50 transition-transform group-hover:translate-x-1">→</span>
    </a>
  );
}
