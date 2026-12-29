import { useEffect, useRef, useState } from 'react';

/** Full-screen holographic HUD layer shown while Super Sci-Fi Mode is on. */
export default function SciFiOverlay() {
  const [on, setOn] = useState(() => document.documentElement.dataset.lpScifi === '1');
  const canvas = useRef<HTMLCanvasElement>(null);
  const [clock, setClock] = useState('');

  useEffect(() => {
    const root = document.documentElement;
    const obs = new MutationObserver(() => setOn(root.dataset.lpScifi === '1'));
    obs.observe(root, { attributes: true, attributeFilter: ['data-lp-scifi'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setClock(new Date().toISOString().slice(11, 22)), 90);
    return () => clearInterval(t);
  }, [on]);

  // Warp starfield + data rain
  useEffect(() => {
    if (!on || !canvas.current) return;
    const c = canvas.current; const ctx = c.getContext('2d')!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0;
    const resize = () => { const d = Math.min(devicePixelRatio, 2); w = innerWidth; h = innerHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    resize(); addEventListener('resize', resize);
    const stars = Array.from({ length: 160 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random() }));
    const cols = Array.from({ length: 28 }, () => ({ x: Math.random(), y: Math.random() * -1, s: 0.002 + Math.random() * 0.004 }));
    const prim = getComputedStyle(document.documentElement).getPropertyValue('--primary').trim().replace(/ /g, ', ');
    const color = (a: number) => `hsla(${prim}, ${a})`;
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        s.z -= reduce ? 0 : 0.0025; if (s.z <= 0.02) { s.z = 1; s.x = Math.random() * 2 - 1; s.y = Math.random() * 2 - 1; }
        const px = w / 2 + (s.x / s.z) * w * 0.4, py = h / 2 + (s.y / s.z) * h * 0.4;
        const len = (1 - s.z) * 6;
        ctx.strokeStyle = color((1 - s.z) * 0.5); ctx.lineWidth = (1 - s.z) * 1.6;
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + (s.x / s.z) * len, py + (s.y / s.z) * len); ctx.stroke();
      }
      ctx.font = '11px ui-monospace, monospace';
      for (const col of cols) {
        if (!reduce) col.y += col.s; if (col.y > 1.2) { col.y = -0.3; col.x = Math.random(); }
        for (let i = 0; i < 12; i++) {
          ctx.fillStyle = color(0.18 * (1 - i / 12));
          ctx.fillText(Math.random() > 0.5 ? '1' : '0', col.x * w, (col.y * h) - i * 13);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => { cancelAnimationFrame(raf); removeEventListener('resize', resize); };
  }, [on]);

  if (!on) return null;
  return (
    <div aria-hidden className="lp-scifi-overlay">
      <canvas ref={canvas} className="lp-scifi-canvas" />
      <div className="lp-scifi-grid" />
      <div className="lp-scifi-sweep" />
      <div className="lp-scifi-vignette" />
      <div className="lp-scifi-frame">
        <span className="tl" /><span className="tr" /><span className="bl" /><span className="br" />
      </div>
      <div className="lp-scifi-readout left">SYS//LIFEPATCH <b>ONLINE</b><br />T+{clock}<br />CORE TEMP 0.{(clock.charCodeAt(10) || 0) % 9}K</div>
      <div className="lp-scifi-readout right">SIGNAL ▮▮▮▮▯<br />SHIELDS 100%<br />HYPERDRIVE READY</div>
    </div>
  );
}
