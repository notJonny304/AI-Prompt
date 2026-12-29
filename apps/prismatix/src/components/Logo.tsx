export default function Logo({ small }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg width={small ? 20 : 26} height={small ? 20 : 26} viewBox="0 0 32 32" aria-hidden>
        <defs>
          <linearGradient id="pmx-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#5ef0ff" /><stop offset=".5" stopColor="#ff6ec7" /><stop offset="1" stopColor="#ffd36e" />
          </linearGradient>
        </defs>
        <path d="M16 2 30 27H2Z" fill="none" stroke="url(#pmx-g)" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M16 11 22 22H10Z" fill="url(#pmx-g)" opacity=".85" />
      </svg>
      <span className="leading-none">
        <span className={small ? 'text-sm font-semibold tracking-tight' : 'text-lg font-semibold tracking-tight'}>Prismatix</span>
        {!small && <span className="block text-[10px] uppercase tracking-[0.2em] text-muted-foreground">by LifePatch</span>}
      </span>
    </span>
  );
}
