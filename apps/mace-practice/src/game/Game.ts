// Mace Practice game engine
import * as THREE from 'three';
import { Body, World, W, D, DEPTH, setWorldSize, CASTLE, MODE, type WorldMode } from './world';
import { createAtlas } from './textures';
import { Mob, MobKind, GameCtx } from './mobs';
import { buildMace, buildWindCharge, buildGoldenApple, buildSpear, buildFishingRod, buildRocket, tntMaterials, glintTexture } from './viewmodel';
import { sfx } from './sfx';

export type HitInfo = { id: number; damage: number; smash: boolean; crit: boolean; fall: number; kill: boolean; label?: string };
export type HudState = {
  health: number; slot: number; windCharges: number; goldenApples: number; eating: number; hooked: boolean; rodOut: boolean; chaos: boolean; gliding: boolean; strikeReady: boolean; absorption: number; regen: boolean; cooldown: number; fallDistance: number; shieldDurability: number; shieldDisabled: number; shieldBlocking: boolean;
  smashPreview: number; wave: number; kills: number; mobsLeft: number; nextWaveIn: number; castle: boolean; crystal: number; tnt: number;
  windBurst: number; lastHit: HitInfo | null; hurt: number; sprinting: boolean; height: number;
};
export type DeathStats = { wave: number; kills: number; bestHit: number; crystalLost?: boolean };
export type Callbacks = { onHud: (h: HudState) => void; onPause: () => void; onDeath: (s: DeathStats) => void };

/** Vanilla 1.21 mace smash bonus by fall distance. */
export function smashBonus(fd: number) {
  if (fd <= 1.5) return 0;
  if (fd <= 3) return 4 * fd;
  if (fd <= 8) return 12 + 2 * (fd - 3);
  return 22 + (fd - 8);
}
const WIND_BURST = [0, 1.2, 1.75, 2.2];
const TICK = 0.05;
export const MAX_HEALTH = 100;
const MACE_COOLDOWN = 20 / 0.6; // attack speed 0.6
const SPEAR_COOLDOWN = 15; // quick jabs
const SPEAR_REACH = 4.5;
const LUNGE_LEVEL = 3;

type Proj = { pos: THREE.Vector3; prev: THREE.Vector3; vel: THREE.Vector3; mesh: THREE.Object3D; life: number; stuck: number; dead: boolean };
type Particle = { mesh: THREE.Mesh; vel: THREE.Vector3; life: number; max: number; grav: number };

export class Game implements GameCtx {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(70, 1, 0.05, 260);
  vmScene = new THREE.Scene();
  vmCamera = new THREE.PerspectiveCamera(70, 1, 0.01, 10);
  world = new World();
  player = new Body(0.6, 1.8);
  playerAlive = true;
  mode: 'attract' | 'play' = 'attract';
  paused = false;
  health = MAX_HEALTH;
  invul = 0;
  hurt = 0;
  yaw = 0;
  pitch = 0;
  sprinting = false;
  sinceSwing = 100;
  swingStart = -100;
  tickN = 0;
  slot = 0;
  windCharges = 64;
  goldenApples = 32;
  eating = 0;
  rightHeld = false;
  regenTicks = 0;
  absorption = 0;
  chargeCd = 0;
  windBurst = 3;
  sensitivity = 1;
  mobs: Mob[] = [];
  arrows: Proj[] = [];
  charges: Proj[] = [];
  parts: Particle[] = [];
  wave = 0;
  waveTimer = 60;
  kills = 0;
  bestHit = 0;
  lastHit: HitInfo | null = null;
  keys = new Set<string>();
  lastWTap = -100;
  walk = 0;
  private acc = 0;
  private last = 0;
  private raf = 0;
  private hudAt = 0;
  private glint = glintTexture();
  private mace: THREE.Group;
  private charge: THREE.Group;
  private apple: THREE.Group;
  private spear: THREE.Group;
  private rod: THREE.Group;
  private rocket: THREE.Group;
  private hand = new THREE.Group();
  private shield = new THREE.Group();
  shieldDurability = 3600;
  shieldDisabled = 0;
  private shieldMeleeHits = 0;
  private partGeo = new THREE.BoxGeometry(1, 1, 1);
  private partMats = new Map<number, THREE.MeshBasicMaterial>();
  private arrowGeo = new THREE.BoxGeometry(0.05, 0.05, 0.5);
  private arrowMat = new THREE.MeshLambertMaterial({ color: 0x8a6a42 });
  private chargeGeo = new THREE.BoxGeometry(0.3, 0.3, 0.3);
  private chargeMat = new THREE.MeshBasicMaterial({ color: 0xcfe6ff, transparent: true, opacity: 0.85 });

  constructor(private container: HTMLElement, private cb: Callbacks) {
    this.renderer = new THREE.WebGLRenderer({ antialias: false });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio));
    this.renderer.autoClear = false;
    container.appendChild(this.renderer.domElement);
    const sky = new THREE.Color(0x86b4ff);
    this.scene.background = sky;
    this.scene.fog = new THREE.Fog(sky, 50, 190);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x666655, 1.6));
    const sun = new THREE.DirectionalLight(0xffffff, 1.3);
    sun.position.set(0.4, 1, 0.3);
    this.scene.add(sun);
    this.vmScene.add(new THREE.HemisphereLight(0xffffff, 0x777766, 1.8));
    const vs = sun.clone();
    this.vmScene.add(vs);
    this.camera.rotation.order = 'YXZ';

    this.world.generate();
    this.atlas = createAtlas();
    this.worldMesh = this.world.buildMesh(this.atlas);
    this.scene.add(this.worldMesh);
    this.addClouds();

    this.mace = buildMace(this.glint);
    this.mace.rotation.set(-0.55, -0.35, 0.3);
    this.charge = buildWindCharge();
    this.charge.position.set(0.02, 0.05, 0);
    this.apple = buildGoldenApple();
    this.spear = buildSpear(this.glint);
    this.rod = buildFishingRod();
    this.rocket = buildRocket();
    this.tntHand = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), this.tntMat);
    this.tntHand.rotation.set(0.3, 0.6, 0);
    // Minecraft-style shield: broad wooden face, iron rim and rear grip.
    const rim = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.62, 0.055), new THREE.MeshLambertMaterial({ color: 0x777d87 }));
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.37, 0.56, 0.065), new THREE.MeshLambertMaterial({ color: 0x8b5a32 }));
    const boss = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.025), new THREE.MeshLambertMaterial({ color: 0xb9c0ca }));
    boss.position.z = -0.045;
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.25, 0.08), new THREE.MeshLambertMaterial({ color: 0x4b3020 }));
    grip.position.set(0, 0, 0.065);
    this.shield.add(rim, face, boss, grip);
    this.shield.rotation.set(0.08, -0.12, -0.08);
    this.hand.add(this.mace, this.charge, this.apple, this.spear, this.rod, this.rocket, this.tntHand, this.shield);
    this.line.frustumCulled = false;
    this.line.visible = false;
    this.scene.add(this.line);
    this.vmScene.add(this.hand);

    this.resetPlayer();
    this.resize();
    window.addEventListener('resize', this.resize);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    document.addEventListener('mousemove', this.onMouseMove);
    this.renderer.domElement.addEventListener('mousedown', this.onMouseDown);
    window.addEventListener('mouseup', this.onMouseUp);
    this.renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('wheel', this.onWheel, { passive: true });
    document.addEventListener('pointerlockchange', this.onLockChange);
    this.raf = requestAnimationFrame(this.frame);
  }

  private addClouds() {
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
    for (let i = 0; i < 26; i++) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(6 + Math.random() * 14, 1.5, 4 + Math.random() * 10), mat);
      m.position.set(-40 + Math.random() * 210, 70, -40 + Math.random() * 210);
      this.scene.add(m);
    }
  }

  // ---------- lifecycle ----------
  get canvas() {
    return this.renderer.domElement;
  }

  resetPlayer() {
    const p = this.player;
    if (MODE === 'castle') p.pos.set(CASTLE.c + 0.5, CASTLE.ground, CASTLE.c + 6.5);
    else p.pos.set(W / 2 + 0.5, this.world.topY(W / 2, D / 2), D / 2 + 0.5);
    p.prev.copy(p.pos);
    p.vel.set(0, 0, 0);
    p.fallDistance = 0;
    this.health = MAX_HEALTH;
    this.shieldDurability = 3600;
    this.shieldDisabled = 0;
    this.shieldMeleeHits = 0;
    this.invul = 0;
    this.yaw = 0;
    this.pitch = 0;
    this.playerAlive = true;
  }

  zombiesOnly = false;
  private atlas!: THREE.Texture;
  private worldMesh!: THREE.Mesh;
  private worldDirty = false;
  private worldChanged = false;
  private lastSpace = -100;

  /** Rebuild the terrain mesh after blocks were destroyed. */
  private rebuildWorld() {
    this.scene.remove(this.worldMesh);
    this.worldMesh.geometry.dispose();
    (this.worldMesh.material as THREE.Material).dispose();
    this.worldMesh = this.world.buildMesh(this.atlas);
    this.scene.add(this.worldMesh);
    this.worldDirty = false;
  }

  /** Destroys blocks (except bedrock) in a sphere — TNT craters. */
  private blastBlocks(pos: THREE.Vector3, radius: number) {
    const r = Math.ceil(radius);
    for (let x = -r; x <= r; x++)
      for (let y = -r; y <= r; y++)
        for (let z = -r; z <= r; z++) {
          if (x * x + y * y + z * z > radius * radius * (0.8 + Math.random() * 0.4)) continue;
          const bx = Math.floor(pos.x) + x, by = Math.floor(pos.y) + y, bz = Math.floor(pos.z) + z;
          const b = this.world.get(bx, by, bz);
          if (b === 0 || b === 5 || by <= 0) continue;
          this.world.set(bx, by, bz, 0);
          this.worldDirty = true;
          this.worldChanged = true;
        }
  }
  chaos = false;
  gliding = false;
  rocketTicks = 0;
  lastStrike = -1000;
  tnts: { pos: THREE.Vector3; prev: THREE.Vector3; vel: THREE.Vector3; mesh: THREE.Mesh; fuse: number; placed?: boolean }[] = [];
  private tntGeo = new THREE.BoxGeometry(0.98, 0.98, 0.98);
  private tntMat = tntMaterials();

  hacked = false;

  mini = false;

  castle = false;
  crystalHp = 100;
  tntCount = 16;
  private crystal: THREE.Group | null = null;
  private crystalFlash = 0;
  private tntHand!: THREE.Mesh;

  start(windBurst: number, zombiesOnly = false, chaos = false, hacked = false, mini = false, castle = false) {
    if (castle) chaos = false;
    this.castle = castle;
    this.hacked = chaos && hacked;
    this.mini = chaos && mini;
    const mode: WorldMode = castle ? 'castle' : chaos ? 'chaos' : 'classic';
    if (this.worldChanged || MODE !== mode) {
      setWorldSize(mode);
      this.world.generate();
      this.rebuildWorld();
      this.worldChanged = false;
    }
    this.zombiesOnly = zombiesOnly;
    this.chaos = chaos;
    this.crystalHp = 100;
    this.tntCount = 16;
    if (this.crystal) { this.scene.remove(this.crystal); this.crystal = null; }
    if (castle) this.addCrystal();
    this.gliding = false;
    this.rocketTicks = 0;
    this.lastStrike = -1000;
    for (const t of this.tnts) this.scene.remove(t.mesh);
    this.tnts = [];
    sfx.unlock();
    this.windBurst = windBurst;
    for (const m of this.mobs) { this.scene.remove(m.model.group); m.dispose(); }
    for (const a of [...this.arrows, ...this.charges]) this.scene.remove(a.mesh);
    this.mobs = []; this.arrows = []; this.charges = [];
    this.resetPlayer();
    this.mode = 'play';
    this.wave = 0; this.waveTimer = 60; this.pendingSpawns = 0; this.waveSize = 0; this.kills = 0; this.bestHit = 0; this.lastHit = null;
    this.removeBobber(); this.windCharges = 64; this.goldenApples = 32; this.eating = 0; this.regenTicks = 0; this.absorption = 0; this.slot = 0; this.sinceSwing = 100;
    this.paused = false;
    this.lock();
  }

  /** End-crystal-like heart of the castle. */
  private addCrystal() {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshBasicMaterial({ color: 0xff4fd8 }));
    const cage = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), new THREE.MeshBasicMaterial({ color: 0xe9d6ff, wireframe: true }));
    const cage2 = cage.clone();
    cage2.scale.setScalar(1.35);
    g.add(core, cage, cage2);
    g.position.set(CASTLE.c + 0.5, CASTLE.ground + 2.2, CASTLE.c + 0.5);
    this.scene.add(g);
    this.crystal = g;
  }

  castleGoal(pos: THREE.Vector3) {
    if (!this.castle) return null;
    const { c, half } = CASTLE;
    const crystal = new THREE.Vector3(c + 0.5, CASTLE.ground + 1, c + 0.5);
    const outside = pos.z > c + half + 0.5;
    // line up with the gate first, then march straight through it
    if (outside && Math.abs(pos.x - (c + 0.5)) > 1) return { pos: new THREE.Vector3(c + 0.5, pos.y, c + half + 3.5), crystal: false };
    return { pos: crystal, crystal: true };
  }

  damageCrystal(amount: number) {
    if (!this.castle || !this.playerAlive || this.crystalHp <= 0) return;
    this.crystalHp = Math.max(0, this.crystalHp - amount);
    this.crystalFlash = 6;
    if (this.crystal) this.particles(this.crystal.position.clone(), 0xff7be8, 6, 0.12, { size: 0.12, life: 12, grav: 0 });
    if (this.crystalHp <= 0) {
      if (this.crystal) {
        const at = this.crystal.position.clone();
        this.particles(at, 0xff4fd8, 60, 0.5, { size: 0.3, life: 30, grav: 0 });
        this.particles(at, 0xffffff, 40, 0.6, { size: 0.25, life: 20, grav: 0 });
        this.scene.remove(this.crystal);
        this.crystal = null;
      }
      sfx.explode();
      this.playerAlive = false;
      document.exitPointerLock();
      this.cb.onDeath({ wave: this.wave, kills: this.kills, bestHit: this.bestHit, crystalLost: true });
    }
  }

  /** Castle mode: place a TNT block where you're looking; it lights itself. */
  private placeTnt() {
    if (this.tntCount <= 0 || this.chargeCd > 0) return;
    const o = this.eye(), d = this.look();
    const t = this.world.rayBlock(o, d, 5);
    if (!isFinite(t)) return;
    const hit = o.clone().add(d.clone().multiplyScalar(t - 0.05));
    const bx = Math.floor(hit.x), by = Math.floor(hit.y), bz = Math.floor(hit.z);
    if (this.world.solid(bx, by, bz)) return;
    const pos = new THREE.Vector3(bx + 0.5, by + 0.5, bz + 0.5);
    const mesh = new THREE.Mesh(this.tntGeo, this.tntMat);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.tnts.push({ pos, prev: pos.clone(), vel: new THREE.Vector3(0, 0.1, 0), mesh, fuse: 80, placed: true });
    this.tntCount--;
    this.chargeCd = 5;
    this.swingStart = this.tickN;
    sfx.hiss();
  }

  lock() {
    sfx.unlock();
    try {
      const r = this.canvas.requestPointerLock() as unknown as Promise<void> | undefined;
      r?.catch?.(() => undefined);
    } catch { /* ignore */ }
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mouseup', this.onMouseUp);
    document.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('wheel', this.onWheel);
    document.removeEventListener('pointerlockchange', this.onLockChange);
    this.renderer.dispose();
    this.canvas.remove();
  }

  private resize = () => {
    const w = this.container.clientWidth, h = this.container.clientHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = this.vmCamera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.vmCamera.updateProjectionMatrix();
  };

  // ---------- input ----------
  private get locked() {
    return document.pointerLockElement === this.canvas;
  }
  private onLockChange = () => {
    if (this.locked) this.paused = false;
    else if (this.mode === 'play' && this.playerAlive) {
      this.paused = true;
      this.keys.clear();
      this.cb.onPause();
    }
  };
  private onKeyDown = (e: KeyboardEvent) => {
    if (!this.locked) return;
    if (e.code === 'KeyW' && !e.repeat) {
      if (this.tickN - this.lastWTap < 7) this.sprinting = true;
      this.lastWTap = this.tickN;
    }
    if (e.code === 'Digit1') this.slot = 0;
    if (e.code === 'Digit2') this.slot = 1;
    if (e.code === 'Digit3') this.slot = 2;
    if (e.code === 'Digit4') this.slot = 3;
    if (e.code === 'Digit5') this.slot = 4;
    if (e.code === 'Digit6' && (this.chaos || this.castle)) this.slot = 5;
    if (e.code === 'Digit7' && this.chaos) this.slot = 6;
    if (e.code === 'Space' && !e.repeat && (this.chaos || this.castle) && this.playerAlive) {
      const p = this.player;
      const doubleTap = this.tickN - this.lastSpace < 8;
      this.lastSpace = this.tickN;
      if (this.gliding) { if (doubleTap) this.gliding = false; }
      else if (!p.onGround || doubleTap) {
        // any Space press in the air (or a quick double-tap from the ground) opens the elytra
        // upward launch only when opening the wings from the ground
        if (p.onGround) p.vel.y = Math.max(p.vel.y, 0) + 1.1;
        this.gliding = true;
        sfx.elytra();
      }
    }
    if (e.code === 'Space') e.preventDefault();
    this.keys.add(e.code);
  };
  private onKeyUp = (e: KeyboardEvent) => this.keys.delete(e.code);
  private onMouseMove = (e: MouseEvent) => {
    if (!this.locked) return;
    const s = 0.0022 * this.sensitivity;
    this.yaw -= e.movementX * s;
    this.pitch = Math.max(-Math.PI / 2 + 0.001, Math.min(Math.PI / 2 - 0.001, this.pitch - e.movementY * s));
  };
  private onMouseDown = (e: MouseEvent) => {
    if (!this.locked || !this.playerAlive) return;
    if (e.button === 0) this.attack();
    if (e.button === 2) { this.rightHeld = true; this.use(); }
  };
  private onMouseUp = (e: MouseEvent) => {
    if (e.button === 2) this.rightHeld = false;
  };
  private onWheel = (e: WheelEvent) => {
    if (this.locked) { const n = this.chaos ? 7 : this.castle ? 6 : 5; this.slot = e.deltaY > 0 ? (this.slot + 1) % n : (this.slot + n - 1) % n; }
  };

  // ---------- helpers ----------
  eye() {
    const sneak = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    return new THREE.Vector3(this.player.pos.x, this.player.pos.y + (sneak ? 1.27 : 1.62), this.player.pos.z);
  }
  look() {
    const c = Math.cos(this.pitch);
    return new THREE.Vector3(-Math.sin(this.yaw) * c, Math.sin(this.pitch), -Math.cos(this.yaw) * c);
  }
  strength() {
    if (this.hacked) return 1;
    return Math.max(0, Math.min(1, (this.sinceSwing + 0.5) / (this.slot === 3 ? SPEAR_COOLDOWN : MACE_COOLDOWN)));
  }

  particles(pos: THREE.Vector3, color: number, count: number, speed: number, o: { size?: number; life?: number; grav?: number; up?: number } = {}) {
    let mat = this.partMats.get(color);
    if (!mat) { mat = new THREE.MeshBasicMaterial({ color }); this.partMats.set(color, mat); }
    for (let i = 0; i < count && this.parts.length < 600; i++) {
      const mesh = new THREE.Mesh(this.partGeo, mat);
      mesh.scale.setScalar((o.size ?? 0.1) * (0.6 + Math.random() * 0.8));
      mesh.position.copy(pos);
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random()));
      v.y += o.up ?? 0;
      const life = (o.life ?? 15) * (0.7 + Math.random() * 0.6);
      this.parts.push({ mesh, vel: v, life, max: life, grav: o.grav ?? 0.03 });
      this.scene.add(mesh);
    }
  }

  private gustRing(pos: THREE.Vector3, r: number) {
    let mat = this.partMats.get(0xeef6ff);
    if (!mat) { mat = new THREE.MeshBasicMaterial({ color: 0xeef6ff }); this.partMats.set(0xeef6ff, mat); }
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * Math.PI * 2;
      const mesh = new THREE.Mesh(this.partGeo, mat);
      mesh.scale.setScalar(0.14);
      mesh.position.set(pos.x + Math.cos(a) * 0.3, pos.y + 0.2, pos.z + Math.sin(a) * 0.3);
      const v = new THREE.Vector3(Math.cos(a) * r, 0.05 + Math.random() * 0.1, Math.sin(a) * r);
      this.parts.push({ mesh, vel: v, life: 12, max: 12, grav: 0 });
      this.scene.add(mesh);
    }
  }

  // ---------- combat ----------
  private raycastMob(range: number) {
    const o = this.eye(), d = this.look();
    let best: Mob | null = null, bestT = Infinity;
    for (const m of this.mobs) {
      if (!m.alive) continue;
      const b = m.body, hw = b.w / 2 + 0.05;
      const min = [b.pos.x - hw, b.pos.y - 0.05, b.pos.z - hw], max = [b.pos.x + hw, b.pos.y + b.h + 0.05, b.pos.z + hw];
      const oo = [o.x, o.y, o.z], dd = [d.x, d.y, d.z];
      let t0 = 0, t1 = range, ok = true;
      for (let i = 0; i < 3 && ok; i++) {
        if (Math.abs(dd[i]) < 1e-9) { if (oo[i] < min[i] || oo[i] > max[i]) ok = false; continue; }
        let a = (min[i] - oo[i]) / dd[i], c = (max[i] - oo[i]) / dd[i];
        if (a > c) [a, c] = [c, a];
        t0 = Math.max(t0, a); t1 = Math.min(t1, c);
        if (t0 > t1) ok = false;
      }
      if (ok && t0 < bestT) { best = m; bestT = t0; }
    }
    if (best && bestT < this.world.rayBlock(o, d, range)) return best;
    return null;
  }

  /** Closest living mob within range inside a wide cone in front of the camera. */
  private nearestMobAhead(range: number) {
    const o = this.player.pos.clone().add(new THREE.Vector3(0, 1.62, 0));
    const d = this.look().normalize();
    let best = null as (typeof this.mobs)[number] | null, bestDist = range;
    for (const m of this.mobs) {
      if (!m.alive) continue;
      const v = m.body.center().sub(o);
      const dist = v.length();
      if (dist > bestDist) continue;
      if (v.normalize().dot(d) < 0.8) continue;
      best = m; bestDist = dist;
    }
    return best;
  }

  attack() {
    if (this.chaos && this.slot === 6) return;
    const s = this.strength();
    this.sinceSwing = 0;
    this.swingStart = this.tickN;
    if (this.slot === 3) { this.jab(s); return; }
    if (this.slot === 4 && (this.chaos || this.castle)) { this.orbitalStrike(); return; }
    const mace = this.slot === 0;
    // gliding with a mace: longer reach + forgiving aim so you can dive-bomb mobs
    const target = this.raycastMob(this.gliding && mace ? 6 : 3) ?? (this.gliding && mace ? this.nearestMobAhead(6) : null);
    if (!target) { sfx.swing(); return; }
    const p = this.player;
    let dmg = (mace ? 6 : 1) * (0.2 + s * s * 0.8);
    const glideSmash = this.gliding && mace;
    const crit = s > 0.9 && (p.fallDistance > 0 || this.gliding) && !p.onGround && !this.sprinting;
    if (crit) dmg *= 1.5;
    // while gliding, flight speed counts as fall height (vanilla clamps elytra fall distance)
    const fd = glideSmash ? Math.max(p.fallDistance, 3 + p.vel.length() * 8) : p.fallDistance;
    const smash = mace && fd > 1.5;
    if (smash) dmg += smashBonus(fd);
    const sprintKb = this.sprinting && s > 0.9;
    const away = target.body.pos.clone().sub(p.pos);
    const dealt = target.hurt(dmg, away.x, away.z, 0.4 + (sprintKb ? 0.5 : 0));
    if (dealt <= 0) return;
    const c = target.body.center();
    if (crit) { sfx.crit(); this.particles(c, 0xf2f2f2, 16, 0.25, { size: 0.08, life: 12 }); }
    else sfx.hit();
    if (sprintKb) { this.sprinting = false; p.vel.x *= 0.6; p.vel.z *= 0.6; }
    if (smash) {
      p.vel.y = 0.01;
      p.fallDistance = 0;
      sfx.maceSmash(fd);
      const feet = target.body.pos.clone();
      this.particles(feet.clone().add(new THREE.Vector3(0, 0.2, 0)), 0x7a5a3c, 30, 0.3, { size: 0.14, life: 18, up: 0.2 });
      for (const m of this.mobs) {
        if (m === target || !m.alive) continue;
        const v = m.body.pos.clone().sub(feet);
        const dist = v.length();
        if (dist > 3.5) continue;
        const power = (3.5 - dist) * 0.7 * (fd > 5 ? 2 : 1);
        v.y = 0; v.normalize();
        m.body.vel.add(new THREE.Vector3(v.x * power, 0.7, v.z * power));
      }
      if (this.windBurst > 0) { sfx.windBurst(this.windBurst); this.windBlast(p.pos.clone(), 3.5, WIND_BURST[this.windBurst], true); }
    }
    const info: HitInfo = { id: this.tickN, damage: dealt, smash, crit, fall: fd, kill: !target.alive };
    this.lastHit = info;
    this.bestHit = Math.max(this.bestHit, dealt);
  }

  /** Spear jab with Lunge: a full-strength jab propels you forward (vanilla 1.21.11 style). */
  private jab(s: number) {
    const p = this.player;
    if (s > 0.9) {
      const d = this.look();
      const h = Math.hypot(d.x, d.z) || 1;
      const imp = 0.4 * LUNGE_LEVEL;
      p.vel.x += (d.x / h) * imp;
      p.vel.z += (d.z / h) * imp;
      if (p.onGround) p.vel.y = Math.max(p.vel.y, 0.1);
      sfx.wind();
      this.particles(p.pos.clone().add(new THREE.Vector3(0, 0.2, 0)), 0xeef6ff, 10, 0.1, { size: 0.12, life: 10, grav: 0 });
    } else sfx.swing();
    const target = this.raycastMob(SPEAR_REACH);
    if (!target) return;
    // Double the spear's base damage, then reward momentum with a capped speed bonus.
    const speed = p.vel.length();
    const dmg = 10 * (0.2 + s * s * 0.8) * (1 + Math.min(speed, 4) * 0.5);
    const momentum = p.vel.clone();
    const away = target.body.pos.clone().sub(p.pos);
    const dealt = target.hurt(dmg, away.x, away.z, 0.4);
    // A successful jab must not consume or reduce the player's movement momentum.
    p.vel.copy(momentum);
    if (dealt <= 0) return;
    sfx.hit();
    this.lastHit = { id: this.tickN, damage: dealt, smash: false, crit: false, fall: 0, kill: !target.alive, label: 'JAB' };
    this.bestHit = Math.max(this.bestHit, dealt);
  }

  /** Holding right click with the spear: anything in front takes damage based on your speed. */
  private spearCharge() {
    const p = this.player;
    const speed = Math.hypot(p.vel.x, p.vel.z) + Math.max(0, -p.vel.y) * 0.5;
    if (speed < 0.2) return;
    const target = this.raycastMob(SPEAR_REACH);
    if (!target) return;
    // Charge damage is momentum-based and doubled; preserve velocity through the impact.
    const momentum = p.vel.clone();
    const dmg = speed * 24;
    const dealt = target.hurt(dmg, p.vel.x, p.vel.z, 0.4 + speed * 0.5);
    p.vel.copy(momentum);
    if (dealt <= 0) return;
    sfx.crit();
    this.particles(target.body.center(), 0xf2f2f2, 12, 0.25, { size: 0.08, life: 12 });
    this.lastHit = { id: this.tickN, damage: dealt, smash: false, crit: false, fall: 0, kill: !target.alive, label: 'CHARGE' };
    this.bestHit = Math.max(this.bestHit, dealt);
  }

  // ---------- fishing rod ----------
  bobber: { pos: THREE.Vector3; prev: THREE.Vector3; vel: THREE.Vector3; mesh: THREE.Mesh; hooked: Mob | null } | null = null;
  private line = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]),
    new THREE.LineBasicMaterial({ color: 0x1e1e1e }),
  );
  private bobberGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  private bobberMat = new THREE.MeshLambertMaterial({ color: 0xd8312f, emissive: 0x330000 });

  private removeBobber() {
    if (!this.bobber) return;
    this.scene.remove(this.bobber.mesh);
    this.bobber = null;
  }

  /** Right click with the rod: cast, or reel in (yanking a hooked mob toward you). */
  private useRod() {
    this.swingStart = this.tickN;
    const b = this.bobber;
    if (!b) {
      const d = this.look();
      const pos = this.eye().add(d.clone().multiplyScalar(0.5));
      const mesh = new THREE.Mesh(this.bobberGeo, this.bobberMat);
      mesh.position.copy(pos);
      this.scene.add(mesh);
      this.bobber = { pos, prev: pos.clone(), vel: d.multiplyScalar(1.4), mesh, hooked: null };
      sfx.cast();
      return;
    }
    if (b.hooked && b.hooked.alive) {
      const m = b.hooked.body, p = this.player.pos;
      const dx = p.x - m.pos.x, dy = p.y - m.pos.y, dz = p.z - m.pos.z;
      const dist = Math.hypot(dx, dy, dz);
      m.vel.x += dx * 0.18;
      m.vel.z += dz * 0.18;
      m.vel.y += 0.35 + Math.min(0.5, dist * 0.03) + Math.max(0, dy) * 0.08;
      this.particles(m.center(), 0xeef6ff, 10, 0.12, { size: 0.1, life: 10, grav: 0 });
      this.lastHit = { id: this.tickN, damage: 0, smash: false, crit: false, fall: 0, kill: false, label: 'YANK!' };
    }
    sfx.reel();
    this.removeBobber();
  }

  private tickBobber() {
    const b = this.bobber;
    if (!b) return;
    if (this.slot !== 4 || !this.playerAlive) { this.removeBobber(); return; }
    b.prev.copy(b.pos);
    const p = this.player.pos;
    if (b.hooked) {
      const mob = b.hooked;
      if (!mob.alive || mob.removed) { this.removeBobber(); return; }
      const m = mob.body;
      b.pos.set(m.pos.x, m.pos.y + m.h * 0.7, m.pos.z);
      const dx = p.x - m.pos.x, dy = p.y - m.pos.y, dz = p.z - m.pos.z;
      const dist = Math.hypot(dx, dy, dz);
      const LEASH = 8;
      if (dist > 32) { this.removeBobber(); return; }
      if (dist > LEASH) {
        // the line goes taut: pull the mob back toward the player
        const k = (dist - LEASH) * 0.08;
        m.vel.x += (dx / dist) * k;
        m.vel.z += (dz / dist) * k;
        m.vel.y += Math.max(0, (dy / dist) * k);
      }
      return;
    }
    for (let i = 0; i < 4; i++) {
      b.pos.addScaledVector(b.vel, 0.25);
      if (this.world.solid(b.pos.x, b.pos.y, b.pos.z)) {
        b.pos.addScaledVector(b.vel, -0.25);
        b.vel.set(0, 0, 0);
        break;
      }
      for (const mob of this.mobs) {
        if (!mob.alive) continue;
        const m = mob.body, hw = m.w / 2 + 0.1;
        if (Math.abs(b.pos.x - m.pos.x) < hw && Math.abs(b.pos.z - m.pos.z) < hw && b.pos.y > m.pos.y - 0.1 && b.pos.y < m.pos.y + m.h + 0.1) {
          b.hooked = mob;
          sfx.hook();
          return;
        }
      }
    }
    b.vel.multiplyScalar(0.92);
    b.vel.y -= 0.04;
    if (b.pos.distanceTo(p) > 40) this.removeBobber();
  }

  use() {
    if (this.chaos && this.slot === 6) return; // Hold right-click to raise the shield.
    if (this.slot === 4) { this.useRod(); return; }
    if (this.slot === 5 && this.castle && !this.gliding) { this.placeTnt(); return; }
    if (this.slot === 5) {
      if (this.gliding && this.rocketTicks <= 0) { this.rocketTicks = 45; this.swingStart = this.tickN; sfx.rocket(); }
      return;
    }
    if (this.slot !== 1 || this.chargeCd > 0 || this.windCharges <= 0) return;
    this.chargeCd = 10;
    this.swingStart = this.tickN;
    const d = this.look();
    const pos = this.eye().add(d.clone().multiplyScalar(0.3));
    const mesh = new THREE.Mesh(this.chargeGeo, this.chargeMat);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.charges.push({ pos, prev: pos.clone(), vel: d.multiplyScalar(1.5), mesh, life: 100, stuck: 0, dead: false });
    sfx.windThrow();
  }

  /** Wind charge style explosion: knockback only, scaled by distance. */
  windBlast(center: THREE.Vector3, radius: number, mult: number, silent = false) {
    if (!silent) sfx.windCharge();
    this.gustRing(center, 0.25 + radius * 0.06);
    this.particles(center, 0xdcecff, 14, 0.15, { size: 0.2, life: 10, grav: 0 });
    const ents: { b: Body; eye: number }[] = this.mobs.filter((m) => m.alive).map((m) => ({ b: m.body, eye: m.body.h * 0.85 }));
    if (this.playerAlive) ents.push({ b: this.player, eye: 1.62 });
    for (const e of ents) {
      const d = e.b.pos.distanceTo(center) / (radius * 2);
      if (d > 1) continue;
      const dir = new THREE.Vector3(e.b.pos.x - center.x, e.b.pos.y + e.eye - center.y, e.b.pos.z - center.z);
      if (dir.lengthSq() < 1e-6) dir.set(0, 1, 0);
      dir.normalize();
      e.b.vel.addScaledVector(dir, (1 - d) * mult);
      e.b.fallDistance = 0;
    }
  }

  explode(pos: THREE.Vector3, power: number, hurtPlayer = true, orbital = false, breakBlocks = orbital) {
    if (breakBlocks) this.blastBlocks(pos, orbital ? 2.6 : 3);
    if (this.castle && this.crystal && (hurtPlayer || orbital)) {
      // creepers wreck the crystal; an orbital strike on it destroys it outright
      const d = this.crystal.position.distanceTo(pos);
      if (orbital && d < 6) this.damageCrystal(100);
      else if (!orbital && d < power * 2) this.damageCrystal(Math.ceil(25 * (1 - d / (power * 2))));
    }
    sfx.explode();
    this.particles(pos, 0x555555, 40, 0.35, { size: 0.35, life: 25, grav: -0.01 });
    this.particles(pos, 0xffffff, 30, 0.5, { size: 0.25, life: 14, grav: 0 });
    const r = power * 2;
    const hitBody = (b: Body, eye: number) => {
      const d = b.pos.distanceTo(pos) / r;
      if (d > 1) return 0;
      const impact = 1 - d;
      const dir = new THREE.Vector3(b.pos.x - pos.x, b.pos.y + eye - pos.y, b.pos.z - pos.z).normalize();
      b.vel.addScaledVector(dir, impact);
      if (orbital) b.vel.y += impact * 1.3; // orbital blasts launch things skyward
      return Math.floor((((impact * impact + impact) / 2) * 7 * r + 1) * (orbital ? 0.3 : 1));
    };
    if (this.playerAlive && !hurtPlayer && orbital) {
      // your own strike doesn't hurt you, but it does launch you
      const p = this.player;
      const d = p.pos.distanceTo(pos) / r;
      if (d <= 1) {
        const dir = new THREE.Vector3(p.pos.x - pos.x, p.pos.y + 1.62 - pos.y, p.pos.z - pos.z).normalize();
        p.vel.addScaledVector(dir, (1 - d) * 0.8);
        p.vel.y += (1 - d) * 1.6;
        p.fallDistance = 0;
      }
    }
    if (this.playerAlive && hurtPlayer) {
      const v = this.player.vel.clone();
      const dmg = hitBody(this.player, 1.62);
      if (dmg) { const kb = this.player.vel.clone(); this.damagePlayer(dmg, pos, 0); this.player.vel.copy(kb.lengthSq() ? kb : v); }
    }
    for (const m of this.mobs) {
      if (!m.alive) continue;
      const dmg = hitBody(m.body, m.body.h * 0.85);
      if (dmg) m.hurt(dmg, 0, 0, 0);
    }
  }

  damagePlayer(amount: number, from: THREE.Vector3, knock: number, ranged = false) {
    if (!this.playerAlive || this.mode !== 'play' || this.invul > 10) return;
    if (this.chaos && this.slot === 6 && this.rightHeld && this.shieldDisabled <= 0 && this.shieldDurability > 0) {
      const toSource = from.clone().sub(this.eye()).normalize();
      const facing = this.look().normalize();
      const frontal = facing.dot(toSource) > 0.15;
      if (frontal && ranged) {
        this.shieldDurability = Math.max(0, this.shieldDurability - Math.max(1, Math.ceil(amount * 2)));
        this.particles(this.eye().add(facing.clone().multiplyScalar(0.65)), 0xb9d7ed, 7, 0.12, { size: 0.07, life: 9, grav: 0 });
        sfx.hit();
        if (this.shieldDurability <= 0) this.shieldDisabled = 120;
        return;
      }
      if (frontal && !ranged) {
        this.shieldMeleeHits++;
        this.shieldDurability = Math.max(0, this.shieldDurability - 35);
        this.particles(this.eye().add(facing.clone().multiplyScalar(0.55)), 0xc6d3df, 10, 0.16, { size: 0.08, life: 10, grav: 0 });
        sfx.hit();
        if (this.shieldMeleeHits >= 12 || this.shieldDurability <= 0) {
          this.shieldDisabled = 120;
          this.shieldMeleeHits = 0;
        }
        return;
      }
    }
    const absorbed = Math.min(this.absorption, amount);
    this.absorption -= absorbed;
    this.health -= amount - absorbed;
    this.invul = 20;
    this.hurt = 10;
    if (knock > 0) this.player.knockback(knock, this.player.pos.x - from.x, this.player.pos.z - from.z);
    sfx.hurt();
    if (this.health <= 0) {
      this.health = 0;
      this.playerAlive = false;
      this.particles(this.player.center(), 0xdddddd, 20, 0.1, { size: 0.2, grav: -0.005 });
      document.exitPointerLock();
      this.cb.onDeath({ wave: this.wave, kills: this.kills, bestHit: this.bestHit });
    }
  }

  spawnArrow(pos: THREE.Vector3, vel: THREE.Vector3) {
    const mesh = new THREE.Mesh(this.arrowGeo, this.arrowMat);
    mesh.position.copy(pos);
    this.scene.add(mesh);
    this.arrows.push({ pos, prev: pos.clone(), vel, mesh, life: 200, stuck: 0, dead: false });
  }

  // ---------- simulation ----------
  /** Fishing-rod orbital strike: rings of TNT drop from the sky onto where you're aiming. */
  private orbitalStrike() {
    if (!this.hacked && this.tickN - this.lastStrike < Game.STRIKE_COOLDOWN) { sfx.swing(); return; }
    this.lastStrike = this.tickN;
    const o = this.eye(), d = this.look();
    let t = this.world.rayBlock(o, d, 160);
    if (!isFinite(t)) t = 40;
    const c = o.add(d.multiplyScalar(t));
    c.x = Math.max(2, Math.min(W - 2, c.x));
    c.z = Math.max(2, Math.min(D - 2, c.z));
    const ground = this.world.topY(c.x, c.z);
    sfx.strike();
    for (const r of [0, 3, 6, 9, 12, 15, 18]) {
      const n = r === 0 ? 1 : Math.round((2 * Math.PI * r) / 1.5);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2;
        const x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r;
        if (x < 1 || z < 1 || x > W - 1 || z > D - 1) continue;
        const pos = new THREE.Vector3(x, ground + 45 + r * 0.6, z);
        const mesh = new THREE.Mesh(this.tntGeo, this.tntMat);
        mesh.position.copy(pos);
        this.scene.add(mesh);
        this.tnts.push({ pos, prev: pos.clone(), vel: new THREE.Vector3(0, 0, 0), mesh, fuse: 200 });
      }
    }
    this.lastHit = { id: this.tickN, damage: 0, smash: false, crit: false, fall: 0, kill: false, label: 'ORBITAL STRIKE!' };
  }

  private tickTnt() {
    for (const t of this.tnts) {
      t.prev.copy(t.pos);
      t.vel.y = (t.vel.y - 0.04) * 0.98;
      if (t.placed) {
        // placed TNT sits where you put it (falls if unsupported) and flashes until it blows
        const ny = t.pos.y + t.vel.y;
        if (this.world.solid(t.pos.x, ny - 0.5, t.pos.z)) { t.pos.y = Math.floor(ny - 0.5) + 1.5; t.vel.y = 0; }
        else t.pos.y = ny;
        t.fuse--;
        t.mesh.scale.setScalar(t.fuse < 20 ? 1 + (20 - t.fuse) * 0.01 : 1);
        (t.mesh as THREE.Mesh).visible = t.fuse > 20 || Math.floor(t.fuse / 3) % 2 === 0;
        if (t.fuse <= 0) {
          t.fuse = -999;
          this.scene.remove(t.mesh);
          this.explode(t.pos.clone(), 4, false, false, true);
        }
        continue;
      }
      t.pos.add(t.vel);
      t.fuse--;
      if (this.world.solid(t.pos.x, t.pos.y - 0.5, t.pos.z) || t.fuse <= 0) {
        t.fuse = -999;
        this.scene.remove(t.mesh);
        this.explode(new THREE.Vector3(t.pos.x, t.pos.y, t.pos.z), 4, false, true);
      }
    }
    this.tnts = this.tnts.filter((t) => t.fuse !== -999);
  }

  /** Chaos: mobs queued to spawn, released in batches so the game doesn't freeze. */
  pendingSpawns = 0;
  waveSize = 0;
  static CHAOS_MAX_ALIVE = 4000;
  /** Chaos population: starts at 3000 and refills whenever half are dead. */
  static CHAOS_POP = 3000;
  /** Orbital strike recharge: 12 seconds (20 ticks/s). */
  static STRIKE_COOLDOWN = 240;

  private spawnWave() {
    this.wave++;
    this.windCharges = 64;
    this.goldenApples = Math.min(128, this.goldenApples + 8);
    sfx.wave();
    if (this.chaos) {
      // endless, growing waves: 1000, 1500, 2000, ... up to 5000 per wave
      // top the horde back up to the full population
      const alive = this.mobs.filter((m) => m.alive).length;
      this.waveSize = this.mini ? 750 : Math.max(0, Game.CHAOS_POP - alive);
      this.pendingSpawns += this.waveSize;
      return;
    }
    if (this.castle) { this.tntCount += 8; this.spawnMobs(Math.min(4 + this.wave * 3, 40)); return; }
    this.spawnMobs(Math.min(3 + this.wave * 2, 24));
  }

  private spawnMobs(n: number) {
    const pool: MobKind[] = ['zombie'];
    if ((this.chaos || this.wave >= 2) && !this.zombiesOnly) pool.push('skeleton');
    if ((this.chaos || this.wave >= 3) && !this.zombiesOnly) pool.push('spider');
    if ((this.chaos || this.wave >= 4) && !this.zombiesOnly) pool.push('creeper');
    for (let i = 0; i < n; i++) {
      const kind = i < pool.length ? pool[pool.length - 1 - i] : pool[Math.floor(Math.random() * pool.length)];
      for (let tries = 0; tries < 30; tries++) {
        const a = Math.random() * Math.PI * 2, r = 14 + Math.random() * 10;
        if (this.castle) {
          // invaders gather in the field south of the gate
          const x = 3 + Math.random() * (W - 6), z = CASTLE.c + CASTLE.half + 8 + Math.random() * (D - CASTLE.c - CASTLE.half - 12);
          const y = this.world.topY(x, z);
          if (tries < 29 && this.world.get(Math.floor(x), y - 1, Math.floor(z)) !== 1) continue;
          const m = new Mob(kind, x, y, z, false);
          this.mobs.push(m);
          this.scene.add(m.model.group);
          this.particles(new THREE.Vector3(x, y + 1, z), 0xffffff, 8, 0.08, { size: 0.15, grav: -0.005 });
          break;
        }
        const x = this.chaos ? 1.5 + Math.random() * (W - 3) : Math.max(2.5, Math.min(W - 2.5, W / 2 + Math.cos(a) * r));
        const z = this.chaos ? 1.5 + Math.random() * (D - 3) : Math.max(2.5, Math.min(D - 2.5, D / 2 + Math.sin(a) * r));
        const y = this.world.topY(x, z);
        if (tries < 29 && ((this.chaos ? [0, 4, 6, 7, 12, 13].includes(this.world.get(Math.floor(x), y - 1, Math.floor(z))) : y > 8) || Math.hypot(x - this.player.pos.x, z - this.player.pos.z) < 10)) continue;
        const m = new Mob(kind, x, y, z, this.chaos);
        this.mobs.push(m);
        this.scene.add(m.model.group);
        if (!this.chaos) this.particles(new THREE.Vector3(x, y + 1, z), 0xffffff, 8, 0.08, { size: 0.15, grav: -0.005 });
        break;
      }
    }
  }

  /** Vanilla elytra flight physics (LivingEntity.travel while fall-flying), plus firework boosts. */
  private glideStep() {
    const p = this.player, v = p.vel;
    p.prev.copy(p.pos);
    const look = this.look();
    const xRot = -this.pitch; // Minecraft pitch: negative = looking up
    const d1 = Math.hypot(look.x, look.z);
    let d2 = Math.hypot(v.x, v.z);
    const d4 = Math.cos(xRot) ** 2 * Math.min(1, look.length() / 0.4);
    v.y += 0.08 * (-1 + d4 * 0.75);
    if (v.y < 0 && d1 > 0) {
      const d5 = v.y * -0.1 * d4;
      v.x += (look.x * d5) / d1; v.y += d5; v.z += (look.z * d5) / d1;
    }
    if (xRot < 0 && d1 > 0) {
      const d9 = d2 * -Math.sin(xRot) * 0.04;
      v.x -= (look.x * d9) / d1; v.y += d9 * 3.2; v.z -= (look.z * d9) / d1;
    }
    d2 = Math.hypot(v.x, v.z);
    if (d1 > 0) {
      v.x += ((look.x / d1) * d2 - v.x) * 0.1;
      v.z += ((look.z / d1) * d2 - v.z) * 0.1;
    }
    if (this.rocketTicks > 0) {
      this.rocketTicks--;
      v.x += look.x * 0.2 + (look.x * 3.2 - v.x) * 0.6;
      v.y += look.y * 0.2 + (look.y * 3.2 - v.y) * 0.6;
      v.z += look.z * 0.2 + (look.z * 3.2 - v.z) * 0.6;
      this.particles(p.pos.clone(), 0xffd27a, 3, 0.08, { size: 0.14, life: 12, grav: 0 });
    }
    // hold Space while gliding to climb slowly — fades out toward a 20-block ceiling above the ground
    if (this.keys.has('Space')) {
      const above = p.pos.y - this.world.topY(p.pos.x, p.pos.z);
      const room = Math.max(0, 1 - above / 20);
      if (room > 0 && v.y < 0.3 * room) {
        v.y = Math.min(v.y + 0.05 * room, 0.3 * room);
      }
    }
    v.x *= 0.99; v.y *= 0.98; v.z *= 0.99;
    const landed = p.move(this.world);
    if (v.y > -0.5) p.fallDistance = Math.min(p.fallDistance, 1);
    if (p.onGround) { this.gliding = false; this.rocketTicks = 0; }
    return landed;
  }

  private tickPlayer() {
    const p = this.player, k = this.keys;
    const sneak = k.has('ShiftLeft') || k.has('ShiftRight');
    let f = (k.has('KeyW') ? 1 : 0) - (k.has('KeyS') ? 1 : 0);
    let s = (k.has('KeyD') ? 1 : 0) - (k.has('KeyA') ? 1 : 0);
    if (k.has('ControlLeft') || k.has('KeyF')) if (f > 0 && !sneak) this.sprinting = true;
    if (f <= 0 || sneak || (p.hCollide && p.onGround)) this.sprinting = false;
    f *= 0.98; s *= 0.98;
    if (sneak) { f *= 0.3; s *= 0.3; }
    if (this.eating > 0) { f *= 0.2; s *= 0.2; this.sprinting = false; }
    const l = Math.hypot(f, s);
    if (l > 1) { f /= l; s /= l; }
    const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
    const wx = -sy * f + cy * s, wz = -cy * f - sy * s;
    if (k.has('Space') && p.onGround) {
      p.vel.y = 0.42;
      if (this.sprinting) { p.vel.x -= sy * 0.2; p.vel.z -= cy * 0.2; }
    }
    let landed: number;
    if (this.gliding) landed = this.glideStep();
    else {
      const accel = p.onGround ? (this.sprinting ? 0.13 : 0.1) : this.sprinting ? 0.026 : 0.02;
      landed = p.step(this.world, wx, wz, accel);
    }
    if (landed > 0) {
      if (landed > 3) {
        const dmg = Math.ceil(landed - 3) * 0.05; // 95% fall damage reduction
        this.invul = 0;
        this.damagePlayer(dmg, p.pos, 0);
        sfx.land(dmg);
      }
    }
    this.walk += Math.hypot(p.pos.x - p.prev.x, p.pos.z - p.prev.z) * (p.onGround ? 1 : 0);
    // golden apple: hold right click for 32 ticks (1.6s), like vanilla
    if (this.slot === 2 && this.rightHeld && this.goldenApples > 0) {
      this.eating++;
      if (this.eating % 4 === 0) sfx.eat();
      if (this.eating >= 32) {
        this.goldenApples--;
        this.eating = 0;
        this.regenTicks = 100; // Regeneration II for 5s
        this.absorption = 4; // Absorption I: 2 golden hearts
        sfx.burp();
      }
    } else this.eating = 0;
    if (this.regenTicks > 0) {
      this.regenTicks--;
      if (this.regenTicks % 10 === 0 && this.health > 0) this.health = Math.min(MAX_HEALTH, this.health + 1);
    }
    if (this.slot === 3 && this.rightHeld) this.spearCharge();
    this.sinceSwing++;
    if (this.chargeCd > 0) this.chargeCd--;
    if (this.shieldDisabled > 0) this.shieldDisabled--;
    if (this.invul > 0) this.invul--;
    if (this.hurt > 0) this.hurt--;
    if (this.tickN % 40 === 0 && this.health < MAX_HEALTH && this.health > 0) this.health = Math.min(MAX_HEALTH, this.health + 1);
  }

  private tickProjectiles() {
    for (const a of this.arrows) {
      a.prev.copy(a.pos);
      if (a.stuck) { if (++a.stuck > 100) a.dead = true; continue; }
      if (--a.life <= 0) { a.dead = true; continue; }
      for (let i = 0; i < 4 && !a.stuck && !a.dead; i++) {
        a.pos.addScaledVector(a.vel, 0.25);
        if (this.world.solid(a.pos.x, a.pos.y, a.pos.z)) { a.stuck = 1; break; }
        const p = this.player.pos;
        if (this.playerAlive && Math.abs(a.pos.x - p.x) < 0.4 && Math.abs(a.pos.z - p.z) < 0.4 && a.pos.y > p.y && a.pos.y < p.y + 1.9) {
          this.damagePlayer(Math.ceil(a.vel.length() * 2), a.pos.clone().sub(a.vel), 0.3, true);
          a.dead = true;
        }
      }
      a.vel.multiplyScalar(0.99);
      a.vel.y -= 0.05;
    }
    for (const c of this.charges) {
      c.prev.copy(c.pos);
      if (--c.life <= 0) { c.dead = true; continue; }
      for (let i = 0; i < 6 && !c.dead; i++) {
        c.pos.addScaledVector(c.vel, 1 / 6);
        if (this.world.solid(c.pos.x, c.pos.y, c.pos.z)) {
          c.pos.addScaledVector(c.vel, -1 / 6);
          c.dead = true;
        }
        for (const m of this.mobs) {
          if (c.dead || !m.alive) continue;
          const b = m.body, hw = b.w / 2 + 0.15;
          if (Math.abs(c.pos.x - b.pos.x) < hw && Math.abs(c.pos.z - b.pos.z) < hw && c.pos.y > b.pos.y - 0.15 && c.pos.y < b.pos.y + b.h + 0.15) {
            m.hurt(1, c.vel.x, c.vel.z, 0);
            c.dead = true;
          }
        }
        if (c.dead) this.windBlast(c.pos.clone(), 1.2, 1.22);
      }
      this.particles(c.pos, 0xeaf4ff, 1, 0.02, { size: 0.08, life: 8, grav: 0 });
    }
    for (const list of [this.arrows, this.charges]) for (const x of list) if (x.dead) this.scene.remove(x.mesh);
    this.arrows = this.arrows.filter((a) => !a.dead);
    this.charges = this.charges.filter((a) => !a.dead);
  }

  private tick() {
    this.tickN++;
    for (const pt of this.parts) {
      pt.mesh.position.add(pt.vel);
      pt.vel.multiplyScalar(0.92);
      pt.vel.y -= pt.grav;
      pt.life--;
      pt.mesh.scale.multiplyScalar(0.96);
      if (pt.life <= 0) this.scene.remove(pt.mesh);
    }
    this.parts = this.parts.filter((p) => p.life > 0);
    if (this.mode !== 'play') return;
    if (this.playerAlive) this.tickPlayer();
    for (const m of this.mobs) m.tick(this);
    for (const m of this.mobs)
      if (m.removed) {
        if (!m.alive) this.kills++;
        this.scene.remove(m.model.group);
        m.dispose();
      }
    this.mobs = this.mobs.filter((m) => !m.removed);
    this.tickProjectiles();
    this.tickTnt();
    if (this.crystalFlash > 0) this.crystalFlash--;
    if (this.worldDirty && this.tickN % 3 === 0) this.rebuildWorld();
    this.tickBobber();
    if (this.chaos && this.playerAlive) {
      // keep the horde topped up: once half of the 3000 are dead, the dead half respawns
      const alive = this.mobs.filter((m) => m.alive).length;
      if (this.mini) {
        // chaos mini: a single horde of 750, no extra waves
        if (this.wave === 0 && --this.waveTimer <= 0) this.spawnWave();
      } else {
        const refill = this.pendingSpawns === 0 && alive <= Game.CHAOS_POP / 2;
        if (refill || this.wave === 0) {
          if (--this.waveTimer <= 0) { this.spawnWave(); this.waveTimer = 60; }
        } else this.waveTimer = 60;
      }
      if (this.pendingSpawns > 0) {
        const batch = Math.min(this.pendingSpawns, 100, Math.max(0, Game.CHAOS_MAX_ALIVE - alive));
        if (batch > 0) { this.spawnMobs(batch); this.pendingSpawns -= batch; }
      }
    } else if (this.mobs.filter((m) => m.alive).length === 0 && this.playerAlive) {
      if (--this.waveTimer <= 0) { this.spawnWave(); this.waveTimer = 100; }
    }
  }

  // ---------- render ----------
  private frame = (t: number) => {
    this.raf = requestAnimationFrame(this.frame);
    const dt = Math.min(0.25, (t - (this.last || t)) / 1000);
    this.last = t;
    if (!this.paused) {
      this.acc += dt;
      while (this.acc >= TICK) { this.tick(); this.acc -= TICK; }
    }
    this.render(this.acc / TICK, t);
    if (t - this.hudAt > 60 && this.mode === 'play') { this.hudAt = t; this.cb.onHud(this.hud()); }
  };

  private render(alpha: number, t: number) {
    const p = this.player;
    if (this.mode === 'attract') {
      const a = t * 0.00008;
      this.camera.position.set(W / 2 + Math.cos(a) * 30, 22 + DEPTH, D / 2 + Math.sin(a) * 30);
      this.camera.lookAt(W / 2, 8 + DEPTH, D / 2);
      this.hand.visible = false;
    } else {
      const pos = new THREE.Vector3().lerpVectors(p.prev, p.pos, alpha);
      const sneak = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
      const bob = Math.sin(this.walk * Math.PI * 1.2) * 0.04;
      this.camera.position.set(pos.x, pos.y + (sneak ? 1.27 : 1.62) + Math.abs(bob) * 0.6, pos.z);
      this.camera.rotation.set(this.pitch, this.yaw, (this.hurt / 10) * 0.12);
      const fov = this.sprinting ? 78 : 70;
      this.camera.fov += (fov - this.camera.fov) * 0.15;
      this.camera.updateProjectionMatrix();
      this.hand.visible = this.playerAlive;
      // view model
      const swingP = (this.tickN - this.swingStart + alpha) / 6;
      const sw = swingP < 1 ? Math.sin(swingP * Math.PI) : 0;
      const dip = this.slot === 0 || this.slot === 3 ? (1 - this.strength()) * 0.35 : 0;
      this.hand.position.set(0.42 + bob * 0.5 - sw * 0.15, -0.42 - dip + Math.abs(bob) * 0.4 + sw * 0.05, -0.62 - sw * 0.12);
      this.hand.rotation.set(-sw * 1.2, sw * 0.5, 0);
      this.mace.visible = this.slot === 0;
      this.spear.visible = this.slot === 3;
      this.rod.visible = this.slot === 4;
      this.rocket.visible = this.slot === 5 && !this.castle;
      this.shield.visible = this.chaos && this.slot === 6;
      if (this.shield.visible) {
        const guarding = this.rightHeld && this.shieldDisabled <= 0 && this.shieldDurability > 0;
        this.shield.position.set(guarding ? 0.02 : 0.3, guarding ? -0.12 : -0.3, guarding ? -0.78 : -0.58);
        this.shield.rotation.set(guarding ? 0 : 0.1, guarding ? 0 : -0.15, guarding ? 0 : -0.25);
      }
      this.tntHand.visible = this.slot === 5 && this.castle && this.tntCount > 0;
      if (this.slot === 3) {
        const thrust = swingP < 1 ? Math.sin(swingP * Math.PI) : 0;
        const brace = this.rightHeld ? 1 : 0;
        this.hand.rotation.set(0, 0, 0);
        this.hand.position.set(0.35 - brace * 0.15, -0.38 - dip + brace * 0.08, -0.55 - thrust * 0.45);
      }
      this.charge.visible = this.slot === 1 && this.windCharges > 0;
      this.charge.rotation.y = t * 0.002;
      this.apple.visible = this.slot === 2 && this.goldenApples > 0;
      if (this.eating > 0) {
        this.hand.position.set(0.12, -0.3 + Math.abs(Math.sin(t * 0.03)) * 0.04, -0.45);
        this.hand.rotation.set(0.2, 0.4, 0);
      }
    }
    this.glint.offset.set(t * 0.00025, t * 0.00012);
    if (this.crystal) {
      const [core, a, b] = this.crystal.children;
      core.rotation.set(t * 0.002, t * 0.003, 0);
      a.rotation.set(t * -0.0015, t * 0.001, t * 0.0012);
      b.rotation.set(t * 0.001, t * -0.0013, 0);
      this.crystal.position.y = CASTLE.ground + 2.2 + Math.sin(t * 0.003) * 0.25;
      const s = this.crystalFlash > 0 ? 1.25 : 1;
      this.crystal.scale.setScalar(s);
    }
    for (const m of this.mobs) m.render(alpha);
    for (const a of this.arrows) {
      a.mesh.position.lerpVectors(a.prev, a.pos, alpha);
      if (!a.stuck) a.mesh.lookAt(a.mesh.position.clone().add(a.vel));
    }
    for (const c of this.charges) { c.mesh.position.lerpVectors(c.prev, c.pos, alpha); c.mesh.rotation.y = t * 0.01; }
    for (const t of this.tnts) t.mesh.position.lerpVectors(t.prev, t.pos, alpha);
    this.line.visible = !!this.bobber && this.mode === 'play';
    if (this.bobber) {
      const b = this.bobber;
      const end = b.hooked
        ? b.hooked.model.group.position.clone().add(new THREE.Vector3(0, b.hooked.body.h * 0.7, 0))
        : new THREE.Vector3().lerpVectors(b.prev, b.pos, alpha);
      b.mesh.position.copy(end);
      b.mesh.visible = !b.hooked;
      const start = new THREE.Vector3(0.35, -0.1, -0.9).applyQuaternion(this.camera.quaternion).add(this.camera.position);
      this.line.geometry.setFromPoints([start, end]);
    }
    this.renderer.clear();
    this.renderer.render(this.scene, this.camera);
    this.renderer.clearDepth();
    if (this.hand.visible) this.renderer.render(this.vmScene, this.vmCamera);
  }

  hud(): HudState {
    const p = this.player;
    const alive = this.mobs.filter((m) => m.alive).length;
    return {
      health: this.health, slot: this.slot, windCharges: this.windCharges, cooldown: this.strength(),
      fallDistance: p.onGround ? 0 : p.fallDistance,
      smashPreview: p.fallDistance > 1.5 && !p.onGround ? 6 + smashBonus(p.fallDistance) : 0,
      wave: this.wave, kills: this.kills, mobsLeft: alive,
      nextWaveIn: (this.chaos ? this.wave === 0 || (!this.mini && this.waveTimer < 60) : alive === 0) ? Math.ceil(this.waveTimer / 20) : 0,
      chaos: this.chaos, gliding: this.gliding, strikeReady: this.hacked || this.tickN - this.lastStrike >= Game.STRIKE_COOLDOWN, hooked: !!this.bobber?.hooked, rodOut: !!this.bobber, goldenApples: this.goldenApples, eating: this.eating / 32, absorption: this.absorption, regen: this.regenTicks > 0,
      windBurst: this.windBurst, lastHit: this.lastHit, hurt: this.hurt, sprinting: this.sprinting,
      height: Math.max(0, p.pos.y - this.world.topY(p.pos.x, p.pos.z)),
      castle: this.castle, crystal: this.crystalHp, tnt: this.tntCount,
      shieldDurability: this.shieldDurability, shieldDisabled: this.shieldDisabled, shieldBlocking: this.chaos && this.slot === 6 && this.rightHeld && this.shieldDisabled <= 0 && this.shieldDurability > 0,
    };
  }
}
