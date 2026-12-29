import { useEffect, useRef } from 'react';

const HOT = 'a,button,input,textarea,select,label,summary,[role="button"],[data-hot]';

export default function Crosshair() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia('(pointer:fine)').matches) return;
    const el = ref.current!;
    document.documentElement.classList.add('pmx-nocursor');
    const move = (e: PointerEvent) => {
      const t = e.target as Element | null;
      el.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
      el.style.opacity = t?.tagName === 'IFRAME' ? '0' : '1';
      el.classList.toggle('hot', !!t?.closest?.(HOT));
    };
    const down = () => el.classList.add('down');
    const up = () => el.classList.remove('down');
    const leave = () => { el.style.opacity = '0'; el.classList.remove('hot', 'down'); };
    const out = (e: MouseEvent) => { const r = e.relatedTarget as Element | null; if (!r || r.tagName === 'IFRAME') leave(); };
    addEventListener('pointermove', move, { passive: true });
    addEventListener('pointerdown', down);
    addEventListener('pointerup', up);
    document.addEventListener('pointerleave', leave);
    document.addEventListener('mouseout', out);
    addEventListener('blur', leave);
    return () => {
      document.documentElement.classList.remove('pmx-nocursor');
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', down);
      removeEventListener('pointerup', up);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('mouseout', out);
      removeEventListener('blur', leave);
    };
  }, []);
  return (
    <div ref={ref} className="pmx-xh" aria-hidden>
      <div className="arms"><i /><i /><i /><i /></div>
      <div className="core" />
    </div>
  );
}
