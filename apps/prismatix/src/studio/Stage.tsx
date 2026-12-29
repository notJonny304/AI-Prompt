import { useEffect, useRef, useState } from 'react';
import { Minus, Plus, Scan } from 'lucide-react';
import GroupBar from './GroupBar';
import { ElView, SceneView } from './ElView';
import { makeEl, uid, type El, type Scene } from './types';

type Upd = (fn: (s: Scene) => Scene) => void;
export type StageProps = {
  scene: Scene; W: number; H: number; infinite?: boolean; readOnly?: boolean; t?: number;
  sel: string | null; setSel: (id: string | null) => void;
  set: Upd; live: Upd; checkpoint: () => void;
  tool?: 'select' | 'pen'; pen?: { color: string; width: number };
  centerRef?: React.MutableRefObject<{ x: number; y: number }>;
};

let clipboard: El[] = [];
const STYLE_SKIP = new Set(['id', 'x', 'y', 'w', 'h', 'text', 'd', 'vw', 'vh', 'src', 'type', 'group', 'elName', 'locked', 'crop']);
const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'] as const;

export default function Stage(p: StageProps) {
  const box = useRef<HTMLDivElement>(null); const inner = useRef<HTMLDivElement>(null);
  const [fitZ, setFitZ] = useState(1);
  const [view, setView] = useState({ x: 80, y: 80, z: 1 });
  const [editing, setEditing] = useState<string | null>(null);
  const [guides, setGuides] = useState<{ v?: boolean; h?: boolean }>({});
  const [draft, setDraft] = useState<[number, number][] | null>(null);
  const [multi, setMulti] = useState<string[]>([]);
  const [band, setBand] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const z = p.infinite ? view.z : fitZ;
  const { setSel, set, live } = p;
  const ids = p.sel ? (multi.includes(p.sel) ? multi.filter(id => p.scene.els.some(e => e.id === id)) : [p.sel]) : [];
  const selectIds = (list: string[]) => { setMulti(list); setSel(list[list.length - 1] ?? null); };
  const withGroup = (el: El) => (el.group ? p.scene.els.filter(e => e.group === el.group).map(e => e.id) : [el.id]);
  // Inspector edits on the primary element carry over to the rest of a multi-selection.
  const prevPrimary = useRef<El | null>(null);
  useEffect(() => {
    const cur = p.scene.els.find(e => e.id === p.sel) ?? null; const prev = prevPrimary.current; prevPrimary.current = cur;
    if (!cur || !prev || prev.id !== cur.id || ids.length < 2) return;
    const diff: Partial<El> = {};
    (Object.keys(cur) as (keyof El)[]).forEach(k => { if (!STYLE_SKIP.has(k) && JSON.stringify(cur[k]) !== JSON.stringify(prev[k])) (diff as Record<string, unknown>)[k] = cur[k]; });
    if (!Object.keys(diff).length) return;
    if (diff.size && cur.type === 'text') { const k = cur.size / Math.max(1, prev.size); delete diff.size; live(s => ({ ...s, els: s.els.map(e => (ids.includes(e.id) && e.id !== cur.id ? { ...e, ...diff, size: e.type === 'text' ? Math.round(e.size * k) : e.size } : e)) })); return; }
    live(s => ({ ...s, els: s.els.map(e => (ids.includes(e.id) && e.id !== cur.id ? { ...e, ...diff } : e)) }));
  }, [p.scene.els]); // eslint-disable-line react-hooks/exhaustive-deps
  if (p.centerRef) {
    const bw0 = box.current?.clientWidth ?? 800, bh0 = box.current?.clientHeight ?? 600;
    p.centerRef.current = p.infinite ? { x: (bw0 / 2 - view.x) / z, y: (bh0 / 2 - view.y) / z } : { x: p.W / 2, y: p.H / 2 };
  }

  useEffect(() => {
    if (p.infinite || !box.current) return;
    const ro = new ResizeObserver(([e]) => setFitZ(Math.max(.05, Math.min((e.contentRect.width - 48) / p.W, (e.contentRect.height - 48) / p.H))));
    ro.observe(box.current); return () => ro.disconnect();
  }, [p.infinite, p.W, p.H]);

  useEffect(() => {
    const el = box.current; if (!p.infinite || !el) return;
    const on = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const r = el.getBoundingClientRect(); const mx = e.clientX - r.left, my = e.clientY - r.top;
        setView(v => { const nz = Math.min(6, Math.max(.1, v.z * Math.exp(-e.deltaY * .01))); return { z: nz, x: mx - (mx - v.x) * (nz / v.z), y: my - (my - v.y) * (nz / v.z) }; });
      } else setView(v => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
    };
    el.addEventListener('wheel', on, { passive: false }); return () => el.removeEventListener('wheel', on);
  }, [p.infinite]);

  const upd = (id: string, fn: (e: El) => El) => live(s => ({ ...s, els: s.els.map(e => (e.id === id ? fn(e) : e)) }));

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable="true"]') || p.readOnly) return;
      const mod = e.ctrlKey || e.metaKey; const k = e.key.toLowerCase();
      if (mod && k === 'v' && clipboard.length) { e.preventDefault(); paste(clipboard); return; }
      if (mod && k === 'a') { e.preventDefault(); selectIds(p.scene.els.filter(x => !x.locked).map(x => x.id)); return; }
      const chosen = p.scene.els.filter(x => ids.includes(x.id)); if (!chosen.length) return;
      if (mod && k === 'c') { clipboard = chosen; return; }
      if (mod && k === 'd') { e.preventDefault(); paste(chosen); return; }
      if (mod && k === 'g') { e.preventDefault(); groupSel(!e.shiftKey); return; }
      if (k === 'delete' || k === 'backspace') { removeSel(); return; }
      if (k === 'escape') { selectIds([]); return; }
      const step = e.shiftKey ? 10 : 1; const mv = { arrowleft: [-step, 0], arrowright: [step, 0], arrowup: [0, -step], arrowdown: [0, step] }[k];
      if (mv) { e.preventDefault(); set(s => ({ ...s, els: s.els.map(x => (ids.includes(x.id) && !x.locked ? { ...x, x: x.x + mv[0], y: x.y + mv[1] } : x)) })); }
    };
    addEventListener('keydown', on); return () => removeEventListener('keydown', on);
  });

  const paste = (src: El[]) => {
    const gmap = new Map<string, string>(); const cs = src.map(el => ({ ...structuredClone(el), id: uid(), x: el.x + 24, y: el.y + 24, group: el.group ? (gmap.get(el.group) ?? gmap.set(el.group, uid()).get(el.group)) : undefined }));
    clipboard = cs; set(s => ({ ...s, els: [...s.els, ...cs] })); selectIds(cs.map(c => c.id));
  };
  const removeSel = () => { set(s => ({ ...s, els: s.els.filter(x => !ids.includes(x.id) || x.locked) })); selectIds([]); };
  const groupSel = (on: boolean) => { const g = uid(); set(s => ({ ...s, els: s.els.map(x => (ids.includes(x.id) ? { ...x, group: on && ids.length > 1 ? g : undefined } : x)) })); };
  const drag = (e: React.PointerEvent, onMove: (dx: number, dy: number, ev: PointerEvent) => void, history: boolean, onEnd?: (moved: boolean) => void) => {
    const sx = e.clientX, sy = e.clientY; let moved = false;
    const mv = (ev: PointerEvent) => {
      if (!moved) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 3) return; moved = true; if (history) p.checkpoint(); }
      onMove((ev.clientX - sx) / z, (ev.clientY - sy) / z, ev);
    };
    const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setGuides({}); onEnd?.(moved); };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  };
  const toLocal = (cx: number, cy: number) => { const r = inner.current!.getBoundingClientRect(); return [(cx - r.left) / z, (cy - r.top) / z] as [number, number]; };

  const onElDown = (e: React.PointerEvent, el: El) => {
    if (p.tool === 'pen' || editing === el.id || e.button !== 0) return;
    e.stopPropagation();
    const mine = withGroup(el);
    if (e.shiftKey) { const has = ids.includes(el.id); selectIds(has ? ids.filter(i => !mine.includes(i)) : [...ids, ...mine.filter(i => !ids.includes(i))]); return; }
    const moving = ids.includes(el.id) ? ids : mine;
    if (!ids.includes(el.id)) selectIds(mine.length > 1 ? [...mine.filter(i => i !== el.id), el.id] : [el.id]); else setSel(el.id);
    if (el.locked) return;
    if (moving.length > 1) {
      const orig = new Map(p.scene.els.filter(x => moving.includes(x.id) && !x.locked).map(x => [x.id, [x.x, x.y]]));
      drag(e, (dx, dy) => live(s => ({ ...s, els: s.els.map(x => { const o = orig.get(x.id); return o ? { ...x, x: o[0] + dx, y: o[1] + dy } : x; }) })), true);
      return;
    }
    const ox = el.x, oy = el.y;
    drag(e, (dx, dy) => {
      let nx = ox + dx, ny = oy + dy; const g: typeof guides = {};
      if (!p.infinite) { const th = 8 / z; if (Math.abs(nx + el.w / 2 - p.W / 2) < th) { nx = p.W / 2 - el.w / 2; g.v = true; } if (Math.abs(ny + el.h / 2 - p.H / 2) < th) { ny = p.H / 2 - el.h / 2; g.h = true; } }
      setGuides(g); upd(el.id, x => ({ ...x, x: nx, y: ny }));
    }, true);
  };

  const onResize = (e: React.PointerEvent, c: string, o: El) => {
    e.stopPropagation();
    drag(e, (dx, dy, ev) => {
      const r = (-o.rot * Math.PI) / 180; const lx = dx * Math.cos(r) - dy * Math.sin(r), ly = dx * Math.sin(r) + dy * Math.cos(r);
      let w = o.w, h = o.h;
      if (c.includes('e')) w = o.w + lx; if (c.includes('w')) w = o.w - lx; if (c.includes('s')) h = o.h + ly; if (c.includes('n')) h = o.h - ly;
      if ((ev.shiftKey || o.type === 'image') && c.length === 2) { const k = Math.max(w / o.w, h / o.h); w = o.w * k; h = o.h * k; }
      w = Math.max(12, w); h = Math.max(12, h);
      upd(o.id, x => ({ ...x, w, h, x: c.includes('w') ? o.x + o.w - w : o.x, y: c.includes('n') ? o.y + o.h - h : o.y, size: x.type === 'text' && c.length === 2 ? Math.round(o.size * (w / o.w)) : x.size }));
    }, true);
  };

  const onGroupResize = (e: React.PointerEvent, c: string, bb: { x: number; y: number; w: number; h: number }) => {
    e.stopPropagation(); const orig = p.scene.els.filter(x => ids.includes(x.id) && !x.locked).map(x => ({ ...x }));
    drag(e, (dx, dy) => {
      const w = Math.max(20, bb.w + (c.includes('e') ? dx : -dx)); const k = w / bb.w;
      const ax = c.includes('w') ? bb.x + bb.w : bb.x, ay = c.includes('n') ? bb.y + bb.h : bb.y;
      const m = new Map(orig.map(o => [o.id, { ...o, x: ax + (o.x - ax) * k, y: ay + (o.y - ay) * k, w: o.w * k, h: o.h * k, size: o.type === 'text' ? Math.max(4, Math.round(o.size * k)) : o.size }]));
      live(s => ({ ...s, els: s.els.map(x => m.get(x.id) ?? x) }));
    }, true);
  };

  const onRotate = (e: React.PointerEvent, o: El) => {
    e.stopPropagation(); const r = inner.current!.getBoundingClientRect();
    const cx = r.left + (o.x + o.w / 2) * z, cy = r.top + (o.y + o.h / 2) * z;
    drag(e, (_dx, _dy, ev) => { let a = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90; if (ev.shiftKey) a = Math.round(a / 15) * 15; upd(o.id, x => ({ ...x, rot: Math.round(a) })); }, true);
  };

  const onBgDown = (e: React.PointerEvent) => {
    if (p.readOnly) return;
    if (p.tool === 'pen') {
      const pts: [number, number][] = [toLocal(e.clientX, e.clientY)]; setDraft([...pts]);
      const mv = (ev: PointerEvent) => { pts.push(toLocal(ev.clientX, ev.clientY)); setDraft([...pts]); };
      const up = () => {
        removeEventListener('pointermove', mv); removeEventListener('pointerup', up); setDraft(null);
        if (pts.length < 2) return;
        const pw = p.pen?.width ?? 4; const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
        const x0 = Math.min(...xs) - pw, y0 = Math.min(...ys) - pw; const w = Math.max(...xs) - x0 + pw, h = Math.max(...ys) - y0 + pw;
        const d = `M${pts.map(q => `${(q[0] - x0).toFixed(1)},${(q[1] - y0).toFixed(1)}`).join(' L')}`;
        set(s => ({ ...s, els: [...s.els, makeEl('path', { x: x0, y: y0 }, { w, h, vw: w, vh: h, d, color: p.pen?.color ?? '#fff', strokeW: pw })] }));
      };
      addEventListener('pointermove', mv); addEventListener('pointerup', up); return;
    }
    if (e.button !== 0) return;
    if (!p.infinite || e.shiftKey) {
      const add = e.shiftKey ? ids : []; const [x0, y0] = toLocal(e.clientX, e.clientY);
      drag(e, (_dx, _dy, ev) => {
        const [x1, y1] = toLocal(ev.clientX, ev.clientY); const r = { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) }; setBand(r);
        const hit = p.scene.els.filter(el => !el.locked && el.x < r.x + r.w && el.x + el.w > r.x && el.y < r.y + r.h && el.y + el.h > r.y).flatMap(withGroup);
        selectIds([...new Set([...add, ...hit])]);
      }, false, moved => { setBand(null); if (!moved && !e.shiftKey) selectIds([]); });
      return;
    }
    const v0 = view; const sx = e.clientX, sy = e.clientY;
    drag(e, (_dx, _dy, ev) => setView({ ...v0, x: v0.x + ev.clientX - sx, y: v0.y + ev.clientY - sy }), false, moved => { if (!moved) selectIds([]); });
  };

  const renderEl = (el: El) => (
    <ElView key={el.id} el={el} t={p.t ?? Infinity} editing={editing === el.id}
      onCommitText={text => { setEditing(null); set(s => ({ ...s, els: s.els.map(x => (x.id === el.id ? { ...x, text } : x)) })); }}
      onDown={p.readOnly ? undefined : e => onElDown(e, el)}
      onDbl={() => { if (!p.readOnly && el.type !== 'image' && el.type !== 'path' && !el.locked) setEditing(el.id); }} />
  );

  const many = p.readOnly ? [] : p.scene.els.filter(e => ids.includes(e.id));
  const s = many.length === 1 ? many[0] : null;
  const bb = many.length > 1 ? (() => { const x = Math.min(...many.map(e => e.x)), y = Math.min(...many.map(e => e.y)); return { x, y, w: Math.max(...many.map(e => e.x + e.w)) - x, h: Math.max(...many.map(e => e.y + e.h)) - y }; })() : null;
  const hs = 10 / z; const bw = 1.5 / z;
  const overlay = (
    <>
      {s && (
        <div className="pointer-events-none absolute" style={{ left: s.x, top: s.y, width: s.w, height: s.h, transform: `rotate(${s.rot}deg)`, outline: `${bw}px solid hsl(var(--primary))` }}>
          {!s.locked && HANDLES.map(c => (
            <div key={c} onPointerDown={e => onResize(e, c, s)} className="pointer-events-auto absolute rounded-[2px] bg-white"
              style={{ width: hs, height: hs, border: `${bw}px solid hsl(var(--primary))`, cursor: `${c}-resize`,
                left: (c.includes('w') ? 0 : c.includes('e') ? s.w : s.w / 2) - hs / 2, top: (c.includes('n') ? 0 : c.includes('s') ? s.h : s.h / 2) - hs / 2 }} />
          ))}
          {!s.locked && <div onPointerDown={e => onRotate(e, s)} className="pointer-events-auto absolute rounded-full bg-primary" title="Rotate (Shift snaps)"
            style={{ width: hs * 1.3, height: hs * 1.3, left: s.w / 2 - hs * .65, top: -30 / z, cursor: 'grab' }} />}
        </div>
      )}
      {bb && <>
        {many.map(m => <div key={m.id} className="pointer-events-none absolute" style={{ left: m.x, top: m.y, width: m.w, height: m.h, transform: `rotate(${m.rot}deg)`, outline: `${bw}px solid hsl(var(--primary) / .7)` }} />)}
        <div className="pointer-events-none absolute" style={{ left: bb.x, top: bb.y, width: bb.w, height: bb.h, outline: `${bw}px dashed hsl(var(--primary))` }}>
          {['nw', 'ne', 'se', 'sw'].map(c => <div key={c} onPointerDown={e => onGroupResize(e, c, bb)} className="pointer-events-auto absolute rounded-[2px] bg-white"
            style={{ width: hs, height: hs, border: `${bw}px solid hsl(var(--primary))`, cursor: `${c}-resize`, left: (c.includes('w') ? 0 : bb.w) - hs / 2, top: (c.includes('n') ? 0 : bb.h) - hs / 2 }} />)}
        </div></>}
      {band && <div className="pointer-events-none absolute rounded-sm border border-primary bg-primary/15" style={{ left: band.x, top: band.y, width: band.w, height: band.h, borderWidth: bw }} />}
      {guides.v && <div className="pointer-events-none absolute top-0 h-full bg-fuchsia-400" style={{ left: p.W / 2, width: bw }} />}
      {guides.h && <div className="pointer-events-none absolute left-0 w-full bg-fuchsia-400" style={{ top: p.H / 2, height: bw }} />}
      {draft && <svg className="pointer-events-none absolute left-0 top-0 overflow-visible" width={1} height={1}><path d={`M${draft.map(q => q.join(',')).join(' L')}`} fill="none" stroke={p.pen?.color} strokeWidth={p.pen?.width} strokeLinecap="round" strokeLinejoin="round" /></svg>}
    </>
  );

  return (
    <div ref={box} onPointerDown={onBgDown} className="relative h-full w-full touch-none select-none overflow-hidden"
      style={p.infinite ? { background: p.scene.bg.a, backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.12) 1px, transparent 1.2px)', backgroundSize: `${24 * z}px ${24 * z}px`, backgroundPosition: `${view.x}px ${view.y}px`, cursor: p.tool === 'pen' ? 'crosshair' : 'grab' } : { cursor: p.tool === 'pen' ? 'crosshair' : undefined }}>
      {p.infinite ? (
        <div ref={inner} className="absolute left-0 top-0" style={{ transform: `translate(${view.x}px,${view.y}px) scale(${z})`, transformOrigin: '0 0' }}>
          {p.scene.els.map(renderEl)}{overlay}
        </div>
      ) : (
        <div className="absolute inset-0 grid place-items-center">
          <div className="relative shadow-2xl ring-1 ring-white/10" style={{ width: p.W * z, height: p.H * z }}>
            <div ref={inner} className="absolute left-0 top-0" style={{ width: p.W, height: p.H, transform: `scale(${z})`, transformOrigin: '0 0' }}>
              <SceneView scene={p.scene} W={p.W} H={p.H} t={p.t} renderEl={renderEl} />{overlay}
            </div>
          </div>
        </div>
      )}
      {many.length > 1 && <GroupBar els={many} grouped={!!many[0].group && many.every(m => m.group === many[0].group)} onGroup={groupSel} onDelete={removeSel} onDuplicate={() => paste(many)}
        onPatch={fn => set(sc => ({ ...sc, els: sc.els.map(x => (ids.includes(x.id) ? { ...x, ...fn(x) } : x)) }))} bb={bb!} />}
      {p.infinite && (
        <div onPointerDown={e => e.stopPropagation()} className="absolute bottom-3 right-3 flex items-center gap-1 rounded-xl border border-border bg-card/90 p-1 text-xs shadow-xl backdrop-blur">
          <button className="rounded-md p-1.5 hover:bg-accent" onClick={() => setView(v => ({ ...v, z: Math.max(.1, v.z / 1.25) }))} aria-label="Zoom out"><Minus size={14} /></button>
          <span className="w-12 text-center tabular-nums">{Math.round(z * 100)}%</span>
          <button className="rounded-md p-1.5 hover:bg-accent" onClick={() => setView(v => ({ ...v, z: Math.min(6, v.z * 1.25) }))} aria-label="Zoom in"><Plus size={14} /></button>
          <button className="rounded-md p-1.5 hover:bg-accent" onClick={() => setView({ x: 80, y: 80, z: 1 })} title="Reset view"><Scan size={14} /></button>
        </div>
      )}
    </div>
  );
}

/** Center of the visible area, for placing new elements. */
export const placeAt = (W: number, H: number, w = 200, h = 200) => ({ x: W / 2 - w / 2 + (Math.random() - .5) * 60, y: H / 2 - h / 2 + (Math.random() - .5) * 60 });
