import * as THREE from 'three';
import { Body, World, MODE } from './world';
import { noiseTex, pixelFace } from './textures';
import { sfx } from './sfx';

export type MobKind = 'zombie' | 'skeleton' | 'spider' | 'creeper';
export type ZombieVariant = 'normal' | 'runner' | 'brute' | 'leaper' | 'toxic';

/** Custom zombie variants: size, stat multipliers and a skin tint. */
const VARIANTS: Record<ZombieVariant, { scale: number; hp: number; speed: number; dmg: number; tint: number }> = {
  normal: { scale: 1, hp: 1, speed: 1, dmg: 1, tint: 0xffffff },
  runner: { scale: 0.8, hp: 0.6, speed: 1.6, dmg: 0.7, tint: 0xb8ffb0 },
  brute: { scale: 1.45, hp: 2.5, speed: 0.75, dmg: 2.3, tint: 0xff9c8c },
  leaper: { scale: 0.95, hp: 0.9, speed: 1.1, dmg: 1, tint: 0x9cc8ff },
  toxic: { scale: 1, hp: 1.1, speed: 1, dmg: 1, tint: 0xd8ff5a },
};
function rollVariant(): ZombieVariant {
  const r = Math.random();
  return r < 0.65 ? 'normal' : r < 0.77 ? 'runner' : r < 0.85 ? 'brute' : r < 0.93 ? 'leaper' : 'toxic';
}

export interface GameCtx {
  world: World;
  player: Body;
  playerAlive: boolean;
  damagePlayer(amount: number, from: THREE.Vector3, knock: number): void;
  spawnArrow(pos: THREE.Vector3, vel: THREE.Vector3): void;
  explode(pos: THREE.Vector3, power: number): void;
  /** Castle Defense: where an invader should head (the gate, then the crystal), or null outside that mode. */
  castleGoal(pos: THREE.Vector3): { pos: THREE.Vector3; crystal: boolean } | null;
  damageCrystal(amount: number): void;
  particles(pos: THREE.Vector3, color: number, count: number, speed: number, opts?: { size?: number; life?: number; grav?: number; up?: number }): void;
}

const P = 1 / 16;
const STATS: Record<MobKind, { w: number; h: number; hp: number; speed: number; dmg: number; reach: number }> = {
  zombie: { w: 0.6, h: 1.95, hp: 20, speed: 0.23, dmg: 3, reach: 1.45 },
  skeleton: { w: 0.6, h: 1.99, hp: 20, speed: 0.25, dmg: 0, reach: 0 },
  spider: { w: 1.4, h: 0.9, hp: 16, speed: 0.3, dmg: 2, reach: 1.9 },
  creeper: { w: 0.6, h: 1.7, hp: 20, speed: 0.25, dmg: 0, reach: 0 },
};

// --- textures (shared) ---
let TEX: Record<string, THREE.Texture> | null = null;
function tex() {
  if (TEX) return TEX;
  TEX = {
    zombieFace: pixelFace('#5f9a47', 20, ['........', '........', '........', '.kk..kk.', '........', '...ss...', '..ssss..', '........'], { k: '#1b2a14', s: '#3d6b2c' }),
    zombieSkin: noiseTex('#5f9a47', 22, 2),
    shirt: noiseTex('#1fa0a0', 20, 4),
    pants: noiseTex('#3b3fa0', 20, 5),
    skelFace: pixelFace('#cfcfcf', 16, ['........', '........', '........', '.kk..kk.', '........', '...kk...', '.kkkkkk.', '........'], { k: '#2b2b2b' }),
    bone: noiseTex('#c8c8c8', 22, 6),
    creeperFace: pixelFace('#56b03f', 50, ['........', '........', '.kk..kk.', '.kk..kk.', '...kk...', '..kkkk..', '..kkkk..', '..k..k..'], { k: '#101010' }, 9),
    creeper: noiseTex('#56b03f', 60, 10),
    spiderFace: pixelFace('#2d2621', 20, ['........', '.r....r.', '..r..r..', '.rr..rr.', '........', '........', '..k..k..', '........'], { r: '#d81f1f', k: '#111' }),
    spider: noiseTex('#352d27', 25, 11),
    bow: noiseTex('#7a5230', 20, 12, 4),
  };
  return TEX;
}

function boxPart(
  w: number, h: number, d: number,
  mats: THREE.MeshLambertMaterial[], tex: THREE.Texture, face: THREE.Texture | null,
  pivot: [number, number, number], off: [number, number, number],
) {
  const side = new THREE.MeshLambertMaterial({ map: tex });
  mats.push(side);
  let m: THREE.Material | THREE.Material[] = side;
  if (face) {
    const f = new THREE.MeshLambertMaterial({ map: face });
    mats.push(f);
    m = [side, side, side, side, f, side];
  }
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w * P, h * P, d * P), m);
  mesh.position.set(off[0] * P, off[1] * P, off[2] * P);
  const g = new THREE.Group();
  g.position.set(pivot[0] * P, pivot[1] * P, pivot[2] * P);
  g.add(mesh);
  return g;
}

type Model = { group: THREE.Group; mats: THREE.MeshLambertMaterial[]; legs: THREE.Group[]; arms: THREE.Group[]; head: THREE.Group; inner: THREE.Group };

// Lightweight single-box models with shared materials, used when 1000 mobs are on screen.
const LITE_CACHE = new Map<MobKind, { geo: THREE.BoxGeometry; mat: THREE.Material[]; y: number }>();
function buildLiteModel(kind: MobKind): Model {
  let c = LITE_CACHE.get(kind);
  if (!c) {
    const t = tex();
    const st = STATS[kind];
    const map: Record<MobKind, [THREE.Texture, THREE.Texture]> = {
      zombie: [t.shirt, t.zombieFace], skeleton: [t.bone, t.skelFace], creeper: [t.creeper, t.creeperFace], spider: [t.spider, t.spiderFace],
    };
    const side = new THREE.MeshLambertMaterial({ map: map[kind][0] });
    const face = new THREE.MeshLambertMaterial({ map: map[kind][1] });
    const w = kind === 'spider' ? 1.3 : 0.55;
    const d = kind === 'spider' ? 1.3 : 0.45;
    c = { geo: new THREE.BoxGeometry(w, st.h, d), mat: [side, side, side, side, face, side], y: st.h / 2 };
    LITE_CACHE.set(kind, c);
  }
  const group = new THREE.Group();
  const inner = new THREE.Group();
  const mesh = new THREE.Mesh(c.geo, c.mat);
  mesh.position.y = c.y;
  inner.add(mesh);
  group.add(inner);
  return { group, mats: [], legs: [], arms: [], head: inner, inner };
}

function buildModel(kind: MobKind): Model {
  const t = tex();
  const mats: THREE.MeshLambertMaterial[] = [];
  const group = new THREE.Group();
  const inner = new THREE.Group();
  group.add(inner);
  const legs: THREE.Group[] = [];
  const arms: THREE.Group[] = [];
  let head: THREE.Group;
  if (kind === 'zombie' || kind === 'skeleton') {
    const z = kind === 'zombie';
    const limb = z ? 4 : 2;
    head = boxPart(8, 8, 8, mats, z ? t.zombieSkin : t.bone, z ? t.zombieFace : t.skelFace, [0, 24, 0], [0, 4, 0]);
    inner.add(head);
    inner.add(boxPart(8, 12, z ? 4 : 2, mats, z ? t.shirt : t.bone, null, [0, 18, 0], [0, 0, 0]));
    for (const s of [-1, 1]) {
      const arm = boxPart(limb, 12, limb, mats, z ? t.zombieSkin : t.bone, null, [s * (4 + limb / 2), 22, 0], [0, -4, 0]);
      arm.rotation.x = -Math.PI / 2;
      arms.push(arm);
      inner.add(arm);
      const leg = boxPart(limb, 12, limb, mats, z ? t.pants : t.bone, null, [s * 2, 12, 0], [0, -6, 0]);
      legs.push(leg);
      inner.add(leg);
    }
    if (!z) {
      const bow = new THREE.Mesh(new THREE.BoxGeometry(1 * P, 14 * P, 2 * P), new THREE.MeshLambertMaterial({ map: t.bow }));
      bow.position.set(0, -10 * P, 1 * P);
      arms[1].add(bow);
    }
  } else if (kind === 'creeper') {
    head = boxPart(8, 8, 8, mats, t.creeper, t.creeperFace, [0, 18, 0], [0, 4, 0]);
    inner.add(head);
    inner.add(boxPart(8, 12, 4, mats, t.creeper, null, [0, 12, 0], [0, 0, 0]));
    for (const [x, z] of [[-2, 4], [2, 4], [-2, -4], [2, -4]]) {
      const leg = boxPart(4, 6, 4, mats, t.creeper, null, [x, 6, z], [0, -3, 0]);
      legs.push(leg);
      inner.add(leg);
    }
  } else {
    head = boxPart(8, 8, 8, mats, t.spider, t.spiderFace, [0, 9, 3], [0, 0, 4]);
    inner.add(head);
    inner.add(boxPart(6, 6, 6, mats, t.spider, null, [0, 9, 0], [0, 0, 0]));
    inner.add(boxPart(10, 8, 12, mats, t.spider, null, [0, 9, -3], [0, 1, -6]));
    for (let i = 0; i < 8; i++) {
      const s = i < 4 ? -1 : 1;
      const k = i % 4;
      const leg = boxPart(16, 2, 2, mats, t.spider, null, [s * 3, 9, 2 - k * 2], [s * 8, 0, 0]);
      leg.rotation.y = s * (0.6 - k * 0.4);
      leg.rotation.z = s * 0.6;
      legs.push(leg);
      inner.add(leg);
    }
  }
  group.traverse((o) => (o.castShadow = false));
  return { group, mats, legs, arms, head: head!, inner };
}

export class Mob {
  body: Body;
  model: Model;
  hp: number;
  maxHp: number;
  hurtTime = 0;
  invul = 0;
  lastDamage = 0;
  attackCd = 0;
  fuse = 0;
  deathTime = -1;
  phase = 0;
  yaw = 0;
  prevYaw = 0;
  shootCd = 60;
  strafe = 1;
  removed = false;
  variant: ZombieVariant;
  leapCd = 40;
  dying = false;

  constructor(public kind: MobKind, x: number, y: number, z: number, public lite = false) {
    const s = STATS[kind];
    this.variant = kind === 'zombie' ? rollVariant() : 'normal';
    const v = VARIANTS[this.variant];
    this.body = new Body(s.w * Math.min(v.scale, 1.2), s.h * v.scale);
    this.body.pos.set(x, y, z);
    this.body.prev.copy(this.body.pos);
    this.hp = this.maxHp = Math.round(s.hp * v.hp);
    this.model = lite ? buildLiteModel(kind) : buildModel(kind);
    if (v.scale !== 1) this.model.group.scale.setScalar(v.scale);
    this.yaw = Math.random() * Math.PI * 2;
    this.prevYaw = this.yaw;
  }

  get alive() {
    return this.deathTime < 0;
  }

  /** Applies damage with vanilla invulnerability frames. Returns damage actually dealt. */
  hurt(amount: number, awayX: number, awayZ: number, knock: number) {
    if (!this.alive || amount <= 0) return 0;
    let dealt: number;
    if (this.invul > 10) {
      if (amount <= this.lastDamage) return 0;
      dealt = amount - this.lastDamage;
      this.lastDamage = amount;
    } else {
      dealt = amount;
      this.lastDamage = amount;
      this.invul = 20;
      this.hurtTime = 10;
      this.body.knockback(knock, awayX, awayZ);
    }
    this.hp -= dealt;
    sfx.mobHurt(this.kind === 'spider' ? 1.4 : this.kind === 'creeper' ? 0.8 : 1);
    if (this.hp <= 0) {
      this.deathTime = 0;
      this.dying = true;
      sfx.mobDie();
    }
    return dealt;
  }

  tick(g: GameCtx) {
    const b = this.body;
    const v = VARIANTS[this.variant];
    const base = STATS[this.kind];
    const s = { ...base, speed: base.speed * v.speed, dmg: Math.round(base.dmg * v.dmg) };
    if (this.dying) {
      this.dying = false;
      // toxic zombies burst into a small explosion when killed
      if (this.variant === 'toxic') {
        g.particles(b.center(), 0xb6ff2e, 24, 0.2, { size: 0.2, life: 20 });
        g.explode(b.center(), 1.6);
      }
    }
    this.prevYaw = this.yaw;
    if (this.hurtTime > 0) this.hurtTime--;
    if (this.invul > 0) this.invul--;
    if (this.attackCd > 0) this.attackCd--;

    if (!this.alive) {
      this.deathTime++;
      b.step(g.world, 0, 0, 0);
      if (this.deathTime >= 20) {
        this.removed = true;
        g.particles(b.center(), 0xdddddd, 14, 0.12, { size: 0.18, life: 18, grav: -0.005 });
      }
      return;
    }

    // invaders go for the crystal unless the player is right next to them
    const goal = g.castleGoal(b.pos);
    const nearPlayer = g.playerAlive && g.player.pos.distanceTo(b.pos) < 5;
    const onGoal = !!goal && !nearPlayer;
    const p = onGoal ? goal.pos : g.player.pos;
    const dx = p.x - b.pos.x, dz = p.z - b.pos.z;
    const dist = Math.hypot(dx, dz);
    const dy = p.y - b.pos.y;
    const nx = dist > 0 ? dx / dist : 0, nz = dist > 0 ? dz / dist : 0;
    let wx = 0, wz = 0, jump = false;
    const chase = g.playerAlive || onGoal;
    if (dist > 0.01) this.yaw = Math.atan2(nx, nz);

    if (chase) {
      if (this.kind === 'zombie' || this.kind === 'spider') {
        if (dist > 0.6) { wx = nx; wz = nz; }
        if (onGoal) {
          if (goal.crystal && dist < s.reach + 1 && this.attackCd === 0) { this.attackCd = 20; g.damageCrystal(s.dmg); }
        } else if (dist < s.reach && Math.abs(dy) < 1.6 && this.attackCd === 0) {
          this.attackCd = 20;
          g.damagePlayer(s.dmg, b.pos, 0.4);
        }
        // leapers pounce at their target from a distance
        if (this.variant === 'leaper') {
          if (this.leapCd > 0) this.leapCd--;
          else if (b.onGround && dist > 3 && dist < 10) {
            b.vel.x = nx * 0.6; b.vel.z = nz * 0.6; b.vel.y = 0.6;
            this.leapCd = 50 + Math.floor(Math.random() * 30);
            g.particles(b.pos.clone(), 0x9cc8ff, 8, 0.08, { size: 0.12 });
          }
        }
        if (this.kind === 'spider' && b.onGround && dist > 2 && dist < 4 && Math.random() < 0.08) {
          b.vel.x = nx * 0.32 + b.vel.x * 0.2;
          b.vel.z = nz * 0.32 + b.vel.z * 0.2;
          b.vel.y = 0.4;
        }
      } else if (this.kind === 'creeper') {
        if (onGoal && !goal.crystal) { wx = nx; wz = nz; }
        else if (this.fuse > 0 || dist < 3) {
          if (dist > 7) this.fuse = Math.max(0, this.fuse - 1);
          else {
            if (this.fuse === 0) sfx.hiss();
            this.fuse++;
          }
          if (this.fuse >= 30) {
            this.removed = true;
            g.explode(b.center(), 3);
            return;
          }
        } else { wx = nx; wz = nz; }
        if (this.fuse > 0 && dist < 7) { wx = 0; wz = 0; }
      } else if (onGoal) {
        // skeletons march to the crystal and shoot it from range
        if (!goal.crystal || dist > 8) { wx = nx; wz = nz; }
        this.shootCd--;
        if (goal.crystal && dist < 12 && this.shootCd <= 0) {
          const eye = new THREE.Vector3(b.pos.x, b.pos.y + 1.74, b.pos.z);
          const dir = p.clone().sub(eye);
          dir.y += dist * 0.2;
          g.spawnArrow(eye.add(dir.clone().normalize().multiplyScalar(0.6)), dir.normalize().multiplyScalar(1.6));
          sfx.bow();
          g.damageCrystal(2);
          this.shootCd = 50 + Math.floor(Math.random() * 40);
        }
      } else {
        if (dist > 12) { wx = nx; wz = nz; }
        else if (dist < 5) { wx = -nx; wz = -nz; }
        else {
          if (Math.random() < 0.02) this.strafe *= -1;
          wx = -nz * this.strafe * 0.5; wz = nx * this.strafe * 0.5;
        }
        this.shootCd--;
        if (this.shootCd <= 0 && dist < 16) {
          const eye = new THREE.Vector3(b.pos.x, b.pos.y + 1.74, b.pos.z);
          const tgt = new THREE.Vector3(p.x, p.y + 0.9, p.z);
          const dir = tgt.clone().sub(eye);
          const blocked = g.world.rayBlock(eye, dir.clone().normalize(), dir.length()) < dir.length();
          if (!blocked) {
            dir.y += dist * 0.2;
            dir.normalize().multiplyScalar(1.6);
            dir.x += (Math.random() - 0.5) * 0.05;
            dir.z += (Math.random() - 0.5) * 0.05;
            g.spawnArrow(eye.add(dir.clone().normalize().multiplyScalar(0.6)), dir);
            sfx.bow();
            this.shootCd = 50 + Math.floor(Math.random() * 40);
          } else this.shootCd = 10;
        }
      }
    }
    if (b.hCollide && b.onGround && (wx || wz)) jump = true;
    // castle defense zombies can vault up to 4 blocks to scale walls and ledges
    if (jump && b.onGround) b.vel.y = MODE === 'castle' && this.kind === 'zombie' ? 0.86 : 0.42;

    const accel = b.onGround ? s.speed * s.speed * 0.98 * 1.0 : 0.02 * s.speed * 2;
    const landed = b.step(g.world, wx, wz, accel);
    // chaos-mode mobs (lite) take 96% less fall damage
    if (landed > 3) this.hurt(Math.ceil(landed - 3) * (this.lite ? 0.04 : 1), 0, 0, 0);
    this.phase += Math.hypot(b.vel.x, b.vel.z) * 4;
  }

  render(alpha: number) {
    const b = this.body;
    const m = this.model;
    m.group.position.lerpVectors(b.prev, b.pos, alpha);
    let dy = this.yaw - this.prevYaw;
    if (dy > Math.PI) dy -= Math.PI * 2;
    if (dy < -Math.PI) dy += Math.PI * 2;
    m.group.rotation.y = this.prevYaw + dy * alpha;
    const swing = Math.sin(this.phase) * 0.9;
    if (this.kind === 'spider') {
      m.legs.forEach((l, i) => {
        const s = i < 4 ? -1 : 1;
        l.rotation.z = s * (0.6 + Math.sin(this.phase + i) * 0.25);
      });
    } else {
      m.legs.forEach((l, i) => (l.rotation.x = i % 2 === 0 ? swing : -swing));
    }
    if (this.kind === 'skeleton') m.arms.forEach((a) => (a.rotation.x = -Math.PI / 2 + 0.1));
    else if (this.kind === 'zombie') m.arms.forEach((a, i) => (a.rotation.x = -Math.PI / 2 + Math.sin(this.phase * 0.5 + i) * 0.08));
    // hurt / fuse tint
    const red = this.hurtTime > 0 || !this.alive;
    const flash = this.kind === 'creeper' && this.fuse > 0 && Math.floor(this.fuse / 3) % 2 === 0;
    for (const mat of m.mats) {
      mat.emissive.setHex(flash ? 0x999999 : red ? 0x990000 : 0x000000);
      mat.color.setHex(red ? 0xff8888 : this.lite ? 0xffffff : VARIANTS[this.variant].tint);
    }
    if (this.kind === 'creeper') m.inner.scale.setScalar(1 + Math.min(1, this.fuse / 30) * 0.15);
    if (!this.alive) m.inner.rotation.z = Math.min(1, (this.deathTime + alpha) / 20) * (Math.PI / 2);
  }

  dispose() {
    if (this.lite) return; // shared geometry/materials
    this.model.group.traverse((o) => {
      if (o instanceof THREE.Mesh) o.geometry.dispose();
    });
    this.model.mats.forEach((m) => m.dispose());
  }
}
