import { useEffect, useRef, useState } from 'react';

/** Live, scaled-down iframe preview that only mounts once scrolled into view. */
export default function LivePreview({ html, width = 1280, height = 800, className = '' }: { html: string; width?: number; height?: number; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.25);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / width));
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '200px' });
    io.observe(el);
    return () => { ro.disconnect(); io.disconnect(); };
  }, [width]);
  return (
    <div ref={box} className={`relative overflow-hidden ${className}`} style={{ aspectRatio: `${width}/${height}` }}>
      {visible && (
        <iframe title="preview" srcDoc={html} sandbox="allow-scripts allow-forms" tabIndex={-1}
          className="pointer-events-none absolute left-0 top-0 origin-top-left border-0"
          style={{ width, height, transform: `scale(${scale})` }} />
      )}
    </div>
  );
}
