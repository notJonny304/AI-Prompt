import * as THREE from 'three';
import { canvasTex, noiseTex } from './textures';

/** Scrolling purple enchantment glint, like Minecraft's. */
export function glintTexture() {
  const t = canvasTex(32, 32, (ctx) => {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, 32, 32);
    for (let i = -32; i < 64; i += 12) {
      const g = ctx.createLinearGradient(i, 0, i + 8, 32);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.5, 'rgba(170,90,255,1)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 6, 0);
      ctx.lineTo(i + 22, 32);
      ctx.lineTo(i + 16, 32);
      ctx.fill();
    }
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

const P = 1 / 16;

export function buildMace(glint: THREE.Texture) {
  const g = new THREE.Group();
  const rod = canvasTex(4, 16, (ctx) => {
    for (let y = 0; y < 16; y++) {
      ctx.fillStyle = y % 4 === 0 ? '#7e8aa3' : y % 4 === 1 ? '#e9eef7' : '#c3cbdb';
      ctx.fillRect(0, y, 4, 1);
    }
  });
  const iron = noiseTex('#5b6068', 26, 21);
  const core = noiseTex('#3a3d44', 22, 22);
  const parts: THREE.Mesh[] = [];
  const add = (w: number, h: number, d: number, map: THREE.Texture, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w * P, h * P, d * P), new THREE.MeshLambertMaterial({ map }));
    m.position.set(x * P, y * P, z * P);
    g.add(m);
    parts.push(m);
  };
  add(1.6, 11, 1.6, rod, 0, 0, 0); // breeze rod handle
  add(2.4, 1.2, 2.4, iron, 0, -5.5, 0); // pommel
  add(4.5, 4.5, 4.5, core, 0, 7.5, 0); // heavy core head
  add(5.2, 1, 5.2, iron, 0, 6, 0); // collar
  add(1.4, 1.4, 1.4, iron, 3, 8, 0); // spikes
  add(1.4, 1.4, 1.4, iron, -3, 8, 0);
  add(1.4, 1.4, 1.4, iron, 0, 8, 3);
  add(1.4, 1.4, 1.4, iron, 0, 8, -3);
  add(1.6, 1.4, 1.6, iron, 0, 10.4, 0);
  const glintMat = new THREE.MeshBasicMaterial({
    map: glint, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.75,
  });
  for (const p of parts) {
    const o = new THREE.Mesh(p.geometry, glintMat);
    o.position.copy(p.position);
    o.scale.setScalar(1.04);
    g.add(o);
  }
  return g;
}

export function buildWindCharge() {
  const t = canvasTex(8, 8, (ctx) => {
    ctx.fillStyle = '#b9d8f3';
    ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = '#7fb0de';
    for (let i = 0; i < 8; i++) ctx.fillRect(i, (i * 3) % 8, 2, 1);
    ctx.fillStyle = '#eef7ff';
    ctx.fillRect(2, 2, 4, 4);
    ctx.fillStyle = '#9fc6eb';
    ctx.fillRect(3, 3, 2, 2);
  });
  const m = new THREE.Mesh(new THREE.BoxGeometry(5 * P, 5 * P, 5 * P), new THREE.MeshLambertMaterial({ map: t, emissive: 0x223344 }));
  const g = new THREE.Group();
  g.add(m);
  return g;
}

export function buildGoldenApple() {
  const t = canvasTex(8, 8, (ctx) => {
    ctx.fillStyle = '#f2c230'; ctx.fillRect(0, 0, 8, 8);
    ctx.fillStyle = '#ffe680'; ctx.fillRect(1, 1, 3, 2);
    ctx.fillStyle = '#c98f12'; ctx.fillRect(5, 5, 3, 3);
  });
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(6 * P, 6 * P, 6 * P), new THREE.MeshLambertMaterial({ map: t, emissive: 0x332200 }));
  const stem = new THREE.Mesh(new THREE.BoxGeometry(1 * P, 2 * P, 1 * P), new THREE.MeshLambertMaterial({ color: 0x6b4a2a }));
  stem.position.y = 4 * P;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(2 * P, 1 * P, 1 * P), new THREE.MeshLambertMaterial({ color: 0x4caf3a }));
  leaf.position.set(1.5 * P, 4.5 * P, 0);
  g.add(body, stem, leaf);
  g.rotation.set(0.2, 0.6, 0);
  return g;
}

/** Iron spear enchanted with Lunge, held pointing forward. */
export function buildSpear(glint: THREE.Texture) {
  const g = new THREE.Group();
  const wood = noiseTex('#7a5634', 18, 31);
  const iron = noiseTex('#d6d9de', 18, 32);
  const parts: THREE.Mesh[] = [];
  const add = (w: number, h: number, d: number, map: THREE.Texture, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w * P, h * P, d * P), new THREE.MeshLambertMaterial({ map }));
    m.position.set(x * P, y * P, z * P);
    g.add(m); parts.push(m);
  };
  add(1.2, 1.2, 22, wood, 0, 0, 0); // shaft along -Z
  add(2.2, 2.2, 1, iron, 0, 0, -11); // collar
  add(2.4, 1, 4, iron, 0, 0, -13.5); // blade
  add(1.4, 1, 2.5, iron, 0, 0, -16.5); // tip
  add(1.6, 1.6, 1.2, iron, 0, 0, 11); // butt cap
  const glintMat = new THREE.MeshBasicMaterial({ map: glint, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.7 });
  for (const p of parts) { const o = new THREE.Mesh(p.geometry, glintMat); o.position.copy(p.position); o.scale.setScalar(1.05); g.add(o); }
  g.rotation.set(0.05, 0.12, 0);
  return g;
}

/** Wooden fishing rod held angled up and forward. */
export function buildFishingRod() {
  const g = new THREE.Group();
  const wood = noiseTex('#6b4a2a', 18, 41);
  const rod = new THREE.Mesh(new THREE.BoxGeometry(1 * P, 1 * P, 20 * P), new THREE.MeshLambertMaterial({ map: wood }));
  rod.position.z = -6 * P;
  const grip = new THREE.Mesh(new THREE.BoxGeometry(1.6 * P, 1.6 * P, 4 * P), new THREE.MeshLambertMaterial({ color: 0x3a2a1a }));
  grip.position.z = 3 * P;
  const reel = new THREE.Mesh(new THREE.BoxGeometry(2 * P, 2 * P, 1.5 * P), new THREE.MeshLambertMaterial({ color: 0x9aa0a8 }));
  reel.position.set(0, -1.5 * P, 1 * P);
  g.add(rod, grip, reel);
  g.rotation.set(0.5, 0.1, 0);
  return g;
}

export function tntMaterials() {
  const side = canvasTex(16, 16, (ctx) => {
    ctx.fillStyle = '#d8312f'; ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#a82220'; for (let x = 0; x < 16; x += 4) ctx.fillRect(x, 0, 1, 16);
    ctx.fillStyle = '#eeeeee'; ctx.fillRect(0, 5, 16, 6);
    ctx.fillStyle = '#222';
    // "TNT"
    ctx.fillRect(2, 6, 3, 1); ctx.fillRect(3, 7, 1, 3);
    ctx.fillRect(6, 6, 1, 4); ctx.fillRect(9, 6, 1, 4); ctx.fillRect(7, 7, 1, 1); ctx.fillRect(8, 8, 1, 1);
    ctx.fillRect(11, 6, 3, 1); ctx.fillRect(12, 7, 1, 3);
  });
  const top = canvasTex(16, 16, (ctx) => {
    ctx.fillStyle = '#d8312f'; ctx.fillRect(0, 0, 16, 16);
    ctx.fillStyle = '#bbbbbb'; ctx.fillRect(4, 4, 8, 8);
    ctx.fillStyle = '#333'; ctx.fillRect(7, 7, 2, 2);
  });
  const s = new THREE.MeshLambertMaterial({ map: side });
  const t = new THREE.MeshLambertMaterial({ map: top });
  return [s, s, t, t, s, s];
}

export function buildRocket() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5 * P, 8 * P, 2.5 * P), new THREE.MeshLambertMaterial({ color: 0xc94a3a }));
  const band = new THREE.Mesh(new THREE.BoxGeometry(2.7 * P, 1.5 * P, 2.7 * P), new THREE.MeshLambertMaterial({ color: 0xeeeeee }));
  band.position.y = 1 * P;
  const tip = new THREE.Mesh(new THREE.BoxGeometry(1.4 * P, 2 * P, 1.4 * P), new THREE.MeshLambertMaterial({ color: 0x777777 }));
  tip.position.y = 5 * P;
  g.add(body, band, tip);
  g.rotation.set(-0.4, 0, 0.3);
  return g;
}
