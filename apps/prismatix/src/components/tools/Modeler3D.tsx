import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { Box, Circle, Cone, Cylinder, Donut, Triangle, Copy, Trash2, Move, Rotate3d, Scaling, Play, Pause, Diamond, Download, Camera } from 'lucide-react';
import { cn } from '@project/components/lib/utils';

type Prim = 'box' | 'sphere' | 'cone' | 'cylinder' | 'torus' | 'knot' | 'ico' | 'plane';
type KF = { t: number; pos: number[]; rot: number[]; scl: number[] };
const GEO: Record<Prim, () => THREE.BufferGeometry> = {
  box: () => new THREE.BoxGeometry(1, 1, 1), sphere: () => new THREE.SphereGeometry(.6, 48, 32), cone: () => new THREE.ConeGeometry(.6, 1.2, 40),
  cylinder: () => new THREE.CylinderGeometry(.5, .5, 1.2, 40), torus: () => new THREE.TorusGeometry(.5, .2, 24, 64), knot: () => new THREE.TorusKnotGeometry(.45, .15, 160, 20),
  ico: () => new THREE.IcosahedronGeometry(.65, 0), plane: () => new THREE.PlaneGeometry(2, 2),
};
const ICONS: Record<Prim, typeof Box> = { box: Box, sphere: Circle, cone: Cone, cylinder: Cylinder, torus: Donut, knot: Donut, ico: Triangle, plane: Box };
const MATS = ['Standard', 'Metal', 'Glass', 'Toon', 'Glow', 'Normal'] as const;
type Mat = typeof MATS[number];
const lerp = (a: number[], b: number[], e: number) => a.map((v, i) => v + (b[i] - v) * e);

function makeMat(kind: Mat, color: string, wire: boolean): THREE.Material {
  const c = new THREE.Color(color);
  const m = kind === 'Metal' ? new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: .2 })
    : kind === 'Glass' ? new THREE.MeshPhysicalMaterial({ color: c, transmission: .9, roughness: .05, thickness: .8, transparent: true, opacity: .9 })
    : kind === 'Toon' ? new THREE.MeshToonMaterial({ color: c })
    : kind === 'Glow' ? new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4 })
    : kind === 'Normal' ? new THREE.MeshNormalMaterial() : new THREE.MeshStandardMaterial({ color: c, roughness: .45 });
  (m as THREE.MeshStandardMaterial).wireframe = wire; return m;
}

export default function Modeler3D() {
  const host = useRef<HTMLDivElement>(null);
  const S = useRef<{ scene: THREE.Scene; cam: THREE.PerspectiveCamera; ren: THREE.WebGLRenderer; orbit: OrbitControls; tc: TransformControls; objs: THREE.Mesh[] } | null>(null);
  const keys = useRef(new Map<string, KF[]>());
  const [, force] = useState(0); const rerender = () => force(n => n + 1);
  const [sel, setSel] = useState<THREE.Mesh | null>(null);
  const [mode, setMode] = useState<'translate' | 'rotate' | 'scale'>('translate');
  const [t, setT] = useState(0); const [playing, setPlaying] = useState(false); const [dur, setDur] = useState(3);
  const [bg, setBg] = useState('#0b0b12'); const [gridOn, setGridOn] = useState(true); const [autoRot, setAutoRot] = useState(false);
  const tRef = useRef(0); tRef.current = t;

  useEffect(() => {
    const el = host.current!; const ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio)); ren.shadowMap.enabled = true;
    el.appendChild(ren.domElement);
    const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(45, 1, .1, 200); cam.position.set(4, 3, 5);
    scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x221133, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(4, 8, 3); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); scene.add(sun);
    const rim = new THREE.PointLight(0xff5fa2, 20, 20); rim.position.set(-4, 2, -3); scene.add(rim);
    const grid = new THREE.GridHelper(20, 40, 0x6655ff, 0x2a2a3a); grid.name = 'grid'; scene.add(grid);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: .35 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = 'floor'; scene.add(floor);
    const orbit = new OrbitControls(cam, ren.domElement); orbit.enableDamping = true;
    const tc = new TransformControls(cam, ren.domElement); tc.addEventListener('dragging-changed', (e) => { orbit.enabled = !(e as unknown as { value: boolean }).value; }); tc.addEventListener('objectChange', rerender);
    scene.add(tc.getHelper());
    S.current = { scene, cam, ren, orbit, tc, objs: [] };
    const fit = () => { const w = el.clientWidth, h = el.clientHeight; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); }; fit();
    const ro = new ResizeObserver(fit); ro.observe(el);
    const ray = new THREE.Raycaster(); let downAt = [0, 0];
    const pd = (e: PointerEvent) => { downAt = [e.clientX, e.clientY]; };
    const pu = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 4) return;
      const r = ren.domElement.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1), cam);
      const hit = ray.intersectObjects(S.current!.objs)[0]; pick((hit?.object as THREE.Mesh) ?? null);
    };
    ren.domElement.addEventListener('pointerdown', pd); ren.domElement.addEventListener('pointerup', pu);
    let raf = 0; const loop = () => { orbit.update(); ren.render(scene, cam); raf = requestAnimationFrame(loop); }; loop();
    add('knot', '#8b7bff', 'Glow'); const c = add('box', '#2ef2c4', 'Standard'); c.position.set(-1.8, .5, 0); const s = add('sphere', '#ff5fa2', 'Metal'); s.position.set(1.8, .6, 0);
    keys.current.set(c.uuid, [{ t: 0, pos: [-1.8, .5, 0], rot: [0, 0, 0], scl: [1, 1, 1] }, { t: 1, pos: [-1.8, 1.6, 0], rot: [0, Math.PI * 2, 0], scl: [1, 1, 1] }]);
    pick(null);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); tc.dispose(); orbit.dispose(); ren.dispose(); el.removeChild(ren.domElement); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (!S.current) return; S.current.scene.background = new THREE.Color(bg); S.current.scene.getObjectByName('grid')!.visible = gridOn; S.current.orbit.autoRotate = autoRot; }, [bg, gridOn, autoRot]);
  useEffect(() => { S.current?.tc.setMode(mode); }, [mode]);

  function add(p: Prim, color = '#8b7bff', mat: Mat = 'Standard') {
    const m = new THREE.Mesh(GEO[p](), makeMat(mat, color, false)); m.castShadow = true; m.position.y = p === 'plane' ? 0.01 : .8; if (p === 'plane') m.rotation.x = -Math.PI / 2;
    m.userData = { prim: p, color, mat, wire: false, name: `${p} ${S.current!.objs.length + 1}` }; S.current!.scene.add(m); S.current!.objs.push(m); pick(m); return m;
  }
  function pick(m: THREE.Mesh | null) { const s = S.current!; if (m) s.tc.attach(m); else s.tc.detach(); setSel(m); }
  const restyle = (patch: Record<string, unknown>) => { if (!sel) return; Object.assign(sel.userData, patch); sel.material = makeMat(sel.userData.mat, sel.userData.color, sel.userData.wire); rerender(); };
  const remove = () => { if (!sel) return; const s = S.current!; s.scene.remove(sel); s.objs = s.objs.filter(o => o !== sel); keys.current.delete(sel.uuid); pick(null); };
  const dup = () => { if (!sel) return; const s = S.current!; const c = sel.clone(); c.material = (sel.material as THREE.Material).clone(); c.userData = { ...sel.userData, name: sel.userData.name + ' copy' }; c.position.x += 1.2; s.scene.add(c); s.objs.push(c); pick(c); };

  const apply = (time: number) => S.current?.objs.forEach(o => {
    const k = keys.current.get(o.uuid); if (!k || k.length < 1) return; const sorted = [...k].sort((a, b) => a.t - b.t);
    let a = sorted[0], b = sorted[sorted.length - 1]; for (let i = 0; i < sorted.length - 1; i++) if (time >= sorted[i].t && time <= sorted[i + 1].t) { a = sorted[i]; b = sorted[i + 1]; }
    const raw = b.t === a.t ? 0 : Math.min(1, Math.max(0, (time - a.t) / (b.t - a.t))); const e = raw < .5 ? 2 * raw * raw : 1 - (-2 * raw + 2) ** 2 / 2;
    o.position.fromArray(lerp(a.pos, b.pos, e)); o.rotation.set(...(lerp(a.rot, b.rot, e) as [number, number, number])); o.scale.fromArray(lerp(a.scl, b.scl, e));
  });
  useEffect(() => {
    if (!playing) return; let raf = 0, last = performance.now();
    const f = (n: number) => { const nt = (tRef.current + (n - last) / 1000 / dur) % 1; last = n; setT(nt); apply(nt); raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf);
  }, [playing, dur]);

  const keyHere = () => { if (!sel) return; const list = (keys.current.get(sel.uuid) ?? []).filter(k => Math.abs(k.t - t) > .01); list.push({ t: +t.toFixed(3), pos: sel.position.toArray(), rot: [sel.rotation.x, sel.rotation.y, sel.rotation.z], scl: sel.scale.toArray() }); keys.current.set(sel.uuid, list); rerender(); };
  const exportGlb = () => { new GLTFExporter().parse(S.current!.scene.children.filter(o => S.current!.objs.includes(o as THREE.Mesh)) as THREE.Object3D[], r => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([r as ArrayBuffer], { type: 'model/gltf-binary' })); a.download = 'prismatix-scene.glb'; a.click(); }, () => {}, { binary: true }); };
  const shot = () => { const a = document.createElement('a'); S.current!.tc.detach(); S.current!.ren.render(S.current!.scene, S.current!.cam); a.href = S.current!.ren.domElement.toDataURL('image/png'); a.download = 'render.png'; a.click(); if (sel) S.current!.tc.attach(sel); };
  const selKeys = sel ? keys.current.get(sel.uuid) ?? [] : [];
  const b = 'inline-flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1.5 text-xs transition hover:border-primary/60';

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">{(Object.keys(GEO) as Prim[]).map(p => { const I = ICONS[p]; return <button key={p} onClick={() => add(p, ['#8b7bff', '#2ef2c4', '#ff5fa2', '#ffd23f'][S.current!.objs.length % 4])} className={b}><I size={13} /> {p}</button>; })}</div>
      <div className="grid gap-3 lg:grid-cols-[1fr_250px]">
        <div className="relative">
          <div ref={host} className="h-[460px] overflow-hidden rounded-xl border border-border" />
          <div className="absolute left-2 top-2 flex gap-1 rounded-lg bg-black/50 p-1 backdrop-blur">
            {([['translate', Move], ['rotate', Rotate3d], ['scale', Scaling]] as const).map(([m, I]) => <button key={m} title={m} onClick={() => setMode(m)} className={cn('rounded-md p-1.5', mode === m ? 'bg-primary text-primary-foreground' : 'text-white/80')}><I size={15} /></button>)}
          </div>
          <div className="absolute bottom-2 left-2 text-[11px] text-white/60">Drag to orbit · scroll to zoom · click to select</div>
        </div>
        <div className="space-y-3 text-sm">
          <div className="max-h-40 space-y-1 overflow-auto">{S.current?.objs.map(o => <button key={o.uuid} onClick={() => pick(o)} className={cn('flex w-full items-center gap-2 rounded-lg border px-2 py-1 text-left text-xs', sel === o ? 'border-primary bg-primary/10' : 'border-border')}><span className="h-2.5 w-2.5 rounded-full" style={{ background: o.userData.color }} />{o.userData.name}{keys.current.get(o.uuid)?.length ? <Diamond size={10} className="ml-auto text-primary" /> : null}</button>)}</div>
          {sel ? <>
            <div className="flex items-center gap-2"><input type="color" value={sel.userData.color} onChange={e => restyle({ color: e.target.value })} className="h-8 w-10 cursor-pointer rounded border-0 bg-transparent" />
              <select value={sel.userData.mat} onChange={e => restyle({ mat: e.target.value })} className="flex-1 rounded-md border border-border bg-card px-2 py-1 text-xs">{MATS.map(m => <option key={m}>{m}</option>)}</select></div>
            <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={sel.userData.wire} onChange={e => restyle({ wire: e.target.checked })} /> Wireframe</label>
            {(['position', 'rotation', 'scale'] as const).map(k => <div key={k} className="grid grid-cols-[52px_1fr_1fr_1fr] items-center gap-1 text-[11px]"><span className="text-muted-foreground">{k.slice(0, 3)}</span>{(['x', 'y', 'z'] as const).map(a => <input key={a} type="number" step={k === 'rotation' ? .1 : .1} value={+sel[k][a].toFixed(2)} onChange={e => { sel[k][a] = +e.target.value; rerender(); }} className="w-full rounded border border-border bg-transparent px-1 py-0.5" />)}</div>)}
            <div className="flex gap-1.5"><button onClick={dup} className={b}><Copy size={12} /> Duplicate</button><button onClick={remove} className={b}><Trash2 size={12} /> Delete</button></div>
          </> : <p className="text-xs text-muted-foreground">Select an object to edit its material, transform and keyframes.</p>}
          <div className="grid grid-cols-2 gap-1.5 border-t border-border pt-3 text-xs">
            <label className="flex items-center gap-1.5">BG <input type="color" value={bg} onChange={e => setBg(e.target.value)} className="h-6 w-8 rounded border-0 bg-transparent" /></label>
            <label className="flex items-center gap-1.5"><input type="checkbox" checked={gridOn} onChange={e => setGridOn(e.target.checked)} /> Grid</label>
            <label className="col-span-2 flex items-center gap-1.5"><input type="checkbox" checked={autoRot} onChange={e => setAutoRot(e.target.checked)} /> Turntable camera</label>
            <button onClick={shot} className={b}><Camera size={12} /> Render PNG</button>
            <button onClick={exportGlb} className={b}><Download size={12} /> Export .glb</button>
          </div>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border p-3">
        <button onClick={() => setPlaying(p => !p)} className="rounded-lg bg-primary p-2 text-primary-foreground">{playing ? <Pause size={15} /> : <Play size={15} />}</button>
        <button onClick={keyHere} disabled={!sel} className={cn(b, 'disabled:opacity-40')}><Diamond size={12} /> Keyframe selected</button>
        {sel && selKeys.length > 0 && <button onClick={() => { keys.current.delete(sel.uuid); rerender(); }} className={b}>Clear keys</button>}
        <div className="relative h-6 min-w-[160px] flex-1">
          <input type="range" min={0} max={1} step={.001} value={t} onChange={e => { setPlaying(false); setT(+e.target.value); apply(+e.target.value); }} className="absolute inset-0 w-full accent-[hsl(var(--primary))]" />
          {selKeys.map((k, i) => <span key={i} className="pointer-events-none absolute top-0 h-2 w-2 -translate-x-1/2 rotate-45 bg-primary" style={{ left: `${k.t * 100}%` }} />)}
        </div>
        <span className="font-mono text-xs text-muted-foreground">{(t * dur).toFixed(2)}s</span>
        <input type="number" min={.5} step={.5} value={dur} onChange={e => setDur(Math.max(.5, +e.target.value))} className="w-14 rounded border border-border bg-transparent px-1 text-xs" />
      </div>
      <p className="text-xs text-muted-foreground">To animate: pick an object, move the time slider, place the object, click “Keyframe selected”. Repeat at other times, then press play.</p>
    </div>
  );
}
