// Self-contained runtime for builder particle, music and motion blocks.
// It is used live in the builder canvas AND stringified into exported sites, so it must not reference anything outside itself.
export function mountFx(root: ParentNode): () => void {
  const stops: (() => void)[] = [];
  root.querySelectorAll<HTMLCanvasElement>('canvas[data-pmx-particles]').forEach(cv => {
    if ((cv as any)._pmx) return; (cv as any)._pmx = 1;
    const mode = cv.dataset.pmxParticles || 'magic';
    const color = getComputedStyle(cv).color || '#fff';
    const ctx = cv.getContext('2d')!; let W = 0, H = 0, raf = 0, mx = -999, my = -999;
    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; s: number };
    let ps: P[] = [];
    const rs = () => { const r = cv.getBoundingClientRect(); W = cv.width = Math.max(1, r.width); H = cv.height = Math.max(1, r.height); };
    rs(); const ro = new ResizeObserver(rs); ro.observe(cv);
    const spawn = (): P => {
      const R = Math.random;
      if (mode === 'snow') return { x: R() * W, y: -10, vx: (R() - .5) * .5, vy: .5 + R(), life: 0, max: 900, s: 1 + R() * 3 };
      if (mode === 'fire') return { x: W / 2 + (R() - .5) * W * .3, y: H + 5, vx: (R() - .5) * .8, vy: -1.5 - R() * 2.5, life: 0, max: 60 + R() * 60, s: 6 + R() * 10 };
      if (mode === 'smoke') return { x: W / 2 + (R() - .5) * 60, y: H + 10, vx: (R() - .5) * .6, vy: -.6 - R(), life: 0, max: 200 + R() * 150, s: 10 + R() * 20 };
      if (mode === 'sparks') return { x: W / 2, y: H / 2, vx: (R() - .5) * 8, vy: (R() - .5) * 8 - 2, life: 0, max: 50 + R() * 40, s: 1.5 + R() * 1.5 };
      if (mode === 'stars') return { x: R() * W, y: R() * H, vx: 0, vy: 0, life: 0, max: 200 + R() * 300, s: .5 + R() * 1.8 };
      return { x: R() * W, y: R() * H, vx: (R() - .5) * .6, vy: (R() - .5) * .6, life: 0, max: 300 + R() * 200, s: 1 + R() * 2.5 };
    };
    const target = mode === 'fire' ? 160 : mode === 'smoke' ? 90 : mode === 'sparks' ? 120 : 140;
    const onMove = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const host = cv.parentElement || cv; host.addEventListener('pointermove', onMove);
    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      while (ps.length < target) ps.push(spawn());
      ctx.globalCompositeOperation = mode === 'fire' || mode === 'magic' || mode === 'sparks' ? 'lighter' : 'source-over';
      ps = ps.filter(p => {
        p.life++;
        if (mode === 'sparks') p.vy += .12; if (mode === 'snow') p.vx += Math.sin((p.y + p.x) * .01) * .02;
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
        if (d < 110 && d > 0) { const f = (110 - d) / 110 * .6; p.vx += dx / d * f; p.vy += dy / d * f; }
        p.vx *= .99; p.vy *= mode === 'sparks' ? .995 : .99; p.x += p.vx; p.y += p.vy;
        const t = p.life / p.max, a = Math.sin(Math.PI * Math.min(1, t));
        ctx.globalAlpha = mode === 'smoke' ? a * .12 : a * .9;
        if (mode === 'fire') ctx.fillStyle = `hsl(${40 - t * 40},100%,${60 - t * 30}%)`; else ctx.fillStyle = color;
        ctx.beginPath(); ctx.arc(p.x, p.y, mode === 'fire' ? p.s * (1 - t) : mode === 'smoke' ? p.s * (1 + t * 2) : p.s, 0, 7); ctx.fill();
        if (mode === 'magic' || mode === 'stars') { ctx.globalAlpha *= .25; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 4, 0, 7); ctx.fill(); }
        return p.life < p.max && p.y > -60 && p.y < H + 60;
      });
      ctx.globalAlpha = 1; raf = requestAnimationFrame(tick);
    };
    tick();
    stops.push(() => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener('pointermove', onMove); (cv as any)._pmx = 0; });
  });
  root.querySelectorAll<HTMLElement>('[data-pmx-music]').forEach(el => {
    if ((el as any)._pmx) return; (el as any)._pmx = 1;
    const btn = el.querySelector<HTMLElement>('.pmx-play'); if (!btn) return;
    const style = el.dataset.pmxMusic || 'chill'; const bpm = Number(el.dataset.bpm) || 96;
    const scales: Record<string, number[]> = { chill: [0, 3, 5, 7, 10, 12], happy: [0, 2, 4, 7, 9, 12], dark: [0, 1, 3, 7, 8, 12], dreamy: [0, 2, 4, 6, 7, 11] };
    const sc = scales[style] || scales.chill; let ac: AudioContext | null = null, timer = 0, step = 0;
    const note = (f: number, t: number, d: number, type: OscillatorType, v: number) => { const o = ac!.createOscillator(), g = ac!.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac!.destination); o.start(t); o.stop(t + d); };
    const kick = (t: number) => { const o = ac!.createOscillator(), g = ac!.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + .15); g.gain.setValueAtTime(.7, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g).connect(ac!.destination); o.start(t); o.stop(t + .3); };
    const hat = (t: number) => { const b = ac!.createBuffer(1, 2205, 44100), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); const s = ac!.createBufferSource(), g = ac!.createGain(), f = ac!.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; g.gain.value = .15; s.buffer = b; s.connect(f).connect(g).connect(ac!.destination); s.start(t); };
    const root0 = style === 'dark' ? 110 : 220; const hz = (n: number) => root0 * Math.pow(2, n / 12);
    const prog = [0, 5, 3, 4];
    const play = () => {
      const t = ac!.currentTime + .05, bar = Math.floor(step / 8) % 4, ch = sc[prog[bar] % sc.length];
      if (step % 4 === 0) kick(t); if (step % 2 === 1) hat(t);
      if (step % 8 === 0) [0, 2, 4].forEach(i => note(hz(ch + sc[i % sc.length]), t, 1.6, 'triangle', .06));
      if (step % 2 === 0) note(hz(ch - 12), t, .3, 'sawtooth', .05);
      if (Math.random() < .45) note(hz(sc[Math.floor(Math.random() * sc.length)] + 12), t, .35, 'sine', .08);
      step++;
    };
    const stop = () => { clearInterval(timer); timer = 0; el.classList.remove('on'); btn.textContent = '▶'; };
    const toggle = () => {
      if (timer) return stop();
      ac = ac || new AudioContext(); ac.resume(); el.classList.add('on'); btn.textContent = '❚❚';
      timer = window.setInterval(play, 60000 / bpm / 2);
    };
    btn.addEventListener('click', toggle);
    stops.push(() => { stop(); btn.removeEventListener('click', toggle); ac?.close(); (el as any)._pmx = 0; });
  });
  return () => stops.forEach(f => f());
}

export const FX_RUNTIME_JS = `<script>(${mountFx.toString()})(document)</script>`;
