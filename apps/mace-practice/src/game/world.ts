import * as THREE from 'three';
import { ATLAS_COUNT } from './textures';

export let W = 56;
export let H = 48;
export let D = 56;
/** Extra stone depth under the surface (chaos arena is deeper). */
export let DEPTH = 0;
/** Classic arena is 56x56; chaos arena has 5x the area and a deep stone/ore underground. */
export type WorldMode = 'classic' | 'chaos' | 'castle';
export let MODE: WorldMode = 'classic';
export function setWorldSize(mode: WorldMode) {
  MODE = mode;
  const big = mode === 'chaos';
  W = D = big ? 125 : mode === 'castle' ? 120 : 56;
  DEPTH = big ? 28 : 0;
  H = (big ? 72 : 48) + DEPTH;
}

/** Castle layout: square walls around the centre with one gate on the south (+z) side. */
export const CASTLE = { c: 60, half: 12, wallH: 7, gateHalf: 1, gateH: 4, ground: 5 };

// block ids: 0 air 1 grass 2 dirt 3 stone 4 cobble 5 bedrock 6 log 7 leaves 8 coal 9 iron 10 gold 11 diamond
const TILES: Record<number, [number, number, number]> = {
  1: [0, 1, 2],
  2: [2, 2, 2],
  3: [3, 3, 3],
  4: [8, 8, 8],
  5: [4, 4, 4],
  6: [6, 5, 6],
  7: [7, 7, 7],
  8: [9, 9, 9],
  9: [10, 10, 10],
  10: [11, 11, 11],
  11: [12, 12, 12],
  12: [13, 13, 13],
  13: [14, 14, 14],
};
/** Water is see-through and you fall through it. */
export const WATER = 12;
export const PLANKS = 13;
const passable = (b: number) => b === 0 || b === WATER;

type Face = { d: [number, number, number]; c: number[][]; shade: number; t: 0 | 1 | 2 };
const FACES: Face[] = [
  { d: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], shade: 0.62, t: 1 },
  { d: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], shade: 0.62, t: 1 },
  { d: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: 0.8, t: 1 },
  { d: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: 0.8, t: 1 },
  { d: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], shade: 1, t: 0 },
  { d: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], shade: 0.5, t: 2 },
];

export const TOWERS = [
  { x: 13, z: 13, h: 12 },
  { x: 42, z: 13, h: 18 },
  { x: 13, z: 42, h: 24 },
  { x: 42, z: 42, h: 32 },
];

export class World {
  data = new Uint8Array(W * H * D);
  /** Re-allocates storage if the arena size changed. */
  resize() {
    if (this.data.length !== W * H * D) this.data = new Uint8Array(W * H * D);
    else this.data.fill(0);
  }

  idx(x: number, y: number, z: number) {
    return (y * D + z) * W + x;
  }
  get(x: number, y: number, z: number) {
    if (y < 0) return 5;
    if (y >= H) return 0;
    if (x < 0 || z < 0 || x >= W || z >= D) return 5;
    return this.data[this.idx(x, y, z)];
  }
  set(x: number, y: number, z: number, b: number) {
    if (x < 0 || y < 0 || z < 0 || x >= W || y >= H || z >= D) return;
    this.data[this.idx(x, y, z)] = b;
  }
  solid(x: number, y: number, z: number) {
    return !passable(this.get(Math.floor(x), Math.floor(y), Math.floor(z)));
  }
  topY(x: number, z: number) {
    for (let y = H - 1; y >= 0; y--) if (this.get(Math.floor(x), y, Math.floor(z)) !== 0) return y + 1;
    return 0;
  }

  generate() {
    this.resize();
    if (MODE === 'castle') { this.castle(); return; }
    const cx = W / 2;
    const cz = D / 2;
    const k = W / 56;
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        const dc = Math.hypot(x - cx, z - cz);
        let h = 5 + Math.round(1.3 * Math.sin(x * 0.21) * Math.cos(z * 0.17) + 0.9 * Math.sin((x + z) * 0.11));
        if (dc < 9) h = 5;
        h = Math.max(4, Math.min(7, h)) + DEPTH;
        const surface = h;
        let river = false;
        if (k > 1) {
          h += this.mountain(x, z);
          if (dc > 14 && Math.abs(z - (D * 0.72 + Math.sin(x * 0.07) * 9 + Math.sin(x * 0.19) * 3)) < 2.6) { h = surface - 3; river = true; }
        }
        const rocky = h - surface > 14;
        for (let y = 0; y < h; y++) {
          let b = y === 0 ? 5 : y < h - 3 ? 3 : y < h - 1 ? 2 : rocky ? 3 : 1;
          if (river && y >= h - 1) b = 2;
          if (b === 3) b = this.ore(x, y, z);
          this.set(x, y, z, b);
        }
        if (river) for (let y = h; y < surface - 1; y++) this.set(x, y, z, WATER);
        if (x === 0 || z === 0 || x === W - 1 || z === D - 1) for (let y = h; y < h + 3; y++) this.set(x, y, z, 4);
      }
    const towers = k > 1
      ? [0.25, 0.5, 0.75].flatMap((a, i) => [0.25, 0.5, 0.75].map((b, j) => ({ x: Math.round(W * a), z: Math.round(D * b), h: 12 + ((i * 3 + j) % 4) * 6 }))).filter((t) => !(t.x === Math.round(W / 2) && t.z === Math.round(D / 2)))
      : TOWERS;
    for (const t of towers) {
      for (let x = t.x - 1; x <= t.x + 1; x++)
        for (let z = t.z - 1; z <= t.z + 1; z++)
          for (let y = 1; y < t.h + DEPTH; y++) this.set(x, y, z, y === t.h + DEPTH - 1 ? 3 : 4);
    }
    const trees = [[28, 9], [9, 28], [46, 28], [28, 47]].map(([a, b]) => [Math.round(a * k), Math.round(b * k)]);
    if (k > 1) for (let i = 0; i < 16; i++) trees.push([6 + ((i * 37) % (W - 12)), 6 + ((i * 53 + 11) % (D - 12))]);
    for (const [tx, tz] of trees) if (this.get(tx, this.topY(tx, tz) - 1, tz) === 1) this.tree(tx, tz);
    if (k > 1) this.village();
  }

  /** Castle Defense arena: flat field, stone castle, one gate facing the invaders. */
  private castle() {
    const { c, half, wallH, gateHalf, gateH, ground } = CASTLE;
    for (let x = 0; x < W; x++)
      for (let z = 0; z < D; z++) {
        for (let y = 0; y < ground; y++) {
          let b = y === 0 ? 5 : y < ground - 3 ? 3 : y < ground - 1 ? 2 : 1;
          if (b === 3) b = this.ore(x, y, z);
          this.set(x, y, z, b);
        }
        if (x === 0 || z === 0 || x === W - 1 || z === D - 1) for (let y = ground; y < ground + 3; y++) this.set(x, y, z, 4);
      }
    const g = ground;
    for (let x = c - half; x <= c + half; x++)
      for (let z = c - half; z <= c + half; z++) {
        const dx = Math.abs(x - c), dz = Math.abs(z - c);
        const ring = Math.max(dx, dz);
        if (ring < half - 1) { this.set(x, g - 1, z, 4); continue; } // courtyard floor
        // 2-thick walls with crenellations on top
        for (let y = g; y < g + wallH; y++) this.set(x, y, z, 4);
        if (ring === half && (x + z) % 2 === 0) this.set(x, g + wallH, z, 4);
      }
    // corner towers
    for (const [tx, tz] of [[c - half, c - half], [c + half, c - half], [c - half, c + half], [c + half, c + half]])
      for (let x = tx - 2; x <= tx + 2; x++)
        for (let z = tz - 2; z <= tz + 2; z++)
          for (let y = g; y < g + wallH + 4; y++) this.set(x, y, z, y === g + wallH + 3 && (x + z) % 2 ? 0 : 4);
    // the one gate, south side
    for (let x = c - gateHalf; x <= c + gateHalf; x++)
      for (let z = c + half - 2; z <= c + half + 2; z++)
        for (let y = g; y < g + gateH; y++) this.set(x, y, z, 0);
    for (let x = c - gateHalf - 1; x <= c + gateHalf + 1; x++) this.set(x, g + gateH, c + half, 6);
    // crystal pedestal
    for (let x = c - 1; x <= c + 1; x++) for (let z = c - 1; z <= c + 1; z++) this.set(x, g, z, 5);
    // a few trees out in the field
    for (const [tx, tz] of [[10, 10], [60, 12], [12, 62], [62, 60], [20, 56], [52, 58]]) this.tree(tx, tz);
  }

  /** A few big mountains around the edges of the chaos arena. */
  private mountain(x: number, z: number) {
    let add = 0;
    for (const [mx, mz, r, peak] of [[18, 20, 22, 34], [105, 18, 18, 28], [110, 60, 16, 22], [20, 62, 14, 18]]) {
      const d = Math.hypot(x - mx, z - mz) / r;
      if (d >= 1) continue;
      const n = 1 + 0.15 * Math.sin(x * 0.5) * Math.cos(z * 0.43);
      add = Math.max(add, Math.round(peak * (1 - d) ** 1.4 * n));
    }
    return add;
  }

  /** Village: a cluster of small wooden houses with cobble floors and peaked roofs. */
  private village() {
    const spots = [[78, 30], [88, 36], [76, 42], [92, 24], [66, 26], [84, 48]];
    for (const [hx, hz] of spots) {
      const base = this.topY(hx, hz);
      if (this.get(hx, base - 1, hz) !== 1) continue;
      this.house(hx, base, hz);
    }
  }

  private house(x0: number, y0: number, z0: number) {
    const w = 5, d = 5, wallH = 4;
    for (let x = 0; x < w; x++)
      for (let z = 0; z < d; z++) {
        for (let y = -1; y < 0; y++) this.set(x0 + x, y0 + y, z0 + z, 4);
        for (let y = 0; y < wallH + 3; y++) this.set(x0 + x, y0 + y, z0 + z, 0);
        const edge = x === 0 || z === 0 || x === w - 1 || z === d - 1;
        if (!edge) continue;
        const corner = (x === 0 || x === w - 1) && (z === 0 || z === d - 1);
        for (let y = 0; y < wallH; y++) {
          const door = z === 0 && x === 2 && y < 2;
          const window = !corner && y === 2 && (x === 2 || z === 2);
          if (door || window) continue;
          this.set(x0 + x, y0 + y, z0 + z, corner ? 6 : PLANKS);
        }
      }
    // peaked roof
    for (let i = 0; i <= 2; i++)
      for (let z = -1; z <= d; z++)
        for (let x = -1 + i; x <= w - i; x++) {
          if (i < 2 && x > -1 + i && x < w - i) continue;
          this.set(x0 + x, y0 + wallH + i, z0 + z, 4);
        }
    for (let z = 0; z < d; z++) this.set(x0 + 2, y0 + wallH + 2, z0 + z, 4);
  }

  /** Stone, with ore veins that get rarer and richer the deeper you go. */
  private ore(x: number, y: number, z: number) {
    const n = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
    if (y < 12 && n < 0.012) return 11;
    if (y < 24 && n > 0.985) return 10;
    if (n > 0.96) return 9;
    if (n < 0.04) return 8;
    return 3;
  }

  tree(x: number, z: number) {
    const base = this.topY(x, z);
    for (let y = base; y < base + 5; y++) this.set(x, y, z, 6);
    for (let dy = 3; dy <= 6; dy++) {
      const r = dy >= 5 ? 1 : 2;
      for (let dx = -r; dx <= r; dx++)
        for (let dz = -r; dz <= r; dz++) {
          if (dx === 0 && dz === 0 && dy < 5) continue;
          if (Math.abs(dx) === r && Math.abs(dz) === r && dy === 6) continue;
          if (this.get(x + dx, base + dy, z + dz) === 0) this.set(x + dx, base + dy, z + dz, 7);
        }
    }
  }

  buildMesh(atlas: THREE.Texture) {
    const pos: number[] = [];
    const uv: number[] = [];
    const col: number[] = [];
    const ind: number[] = [];
    const e = 0.001;
    for (let y = 0; y < H; y++)
      for (let z = 0; z < D; z++)
        for (let x = 0; x < W; x++) {
          const b = this.data[this.idx(x, y, z)];
          if (!b) continue;
          for (const f of FACES) {
            const nx = x + f.d[0], ny = y + f.d[1], nz = z + f.d[2];
            if (nx < 0 || nz < 0 || nx >= W || nz >= D || ny < 0) continue;
            const nb = this.get(nx, ny, nz);
            if (!passable(nb) || (b === WATER && nb === WATER) || (b === WATER && f.d[1] !== 1)) continue;
            const tile = TILES[b][f.t];
            const u0 = tile / ATLAS_COUNT + e, u1 = (tile + 1) / ATLAS_COUNT - e;
            const base = pos.length / 3;
            const uvs = [[u0, e], [u1, e], [u1, 1 - e], [u0, 1 - e]];
            f.c.forEach((c, i) => {
              pos.push(x + c[0], y + c[1], z + c[2]);
              uv.push(uvs[i][0], uvs[i][1]);
              col.push(f.shade, f.shade, f.shade);
            });
            ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
          }
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(ind);
    return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true }));
  }

  /** Distance along a ray to the first solid block, or Infinity. */
  rayBlock(o: THREE.Vector3, d: THREE.Vector3, max: number) {
    for (let t = 0; t <= max; t += 0.05) if (this.solid(o.x + d.x * t, o.y + d.y * t, o.z + d.z * t)) return t;
    return Infinity;
  }
}

export class Body {
  pos = new THREE.Vector3();
  prev = new THREE.Vector3();
  vel = new THREE.Vector3();
  onGround = false;
  hCollide = false;
  fallDistance = 0;
  constructor(public w: number, public h: number) {}

  /** Moves by velocity with voxel collision. Returns fall distance on landing, else -1. */
  move(world: World) {
    const v = this.vel;
    const ox = v.x, oy = v.y, oz = v.z;
    const dy = this.clip(world, 1, oy);
    this.pos.y += dy;
    const dx = this.clip(world, 0, ox);
    this.pos.x += dx;
    const dz = this.clip(world, 2, oz);
    this.pos.z += dz;
    this.hCollide = dx !== ox || dz !== oz;
    if (dx !== ox) v.x = 0;
    if (dz !== oz) v.z = 0;
    this.onGround = oy < 0 && dy !== oy;
    if (dy !== oy) v.y = 0;
    let landed = -1;
    if (this.onGround) {
      if (this.fallDistance > 0) landed = this.fallDistance;
      this.fallDistance = 0;
    } else if (dy < 0) this.fallDistance -= dy;
    return landed;
  }

  private clip(world: World, axis: number, d: number) {
    if (d === 0) return 0;
    const hw = this.w / 2;
    const min = [this.pos.x - hw, this.pos.y, this.pos.z - hw];
    const max = [this.pos.x + hw, this.pos.y + this.h, this.pos.z + hw];
    const lo = [...min], hi = [...max];
    if (d < 0) lo[axis] += d;
    else hi[axis] += d;
    const E = 1e-5;
    for (let y = Math.floor(lo[1] + E); y <= Math.floor(hi[1] - E); y++)
      for (let z = Math.floor(lo[2] + E); z <= Math.floor(hi[2] - E); z++)
        for (let x = Math.floor(lo[0] + E); x <= Math.floor(hi[0] - E); x++) {
          if (passable(world.get(x, y, z))) continue;
          const c = [x, y, z][axis];
          if (d > 0) {
            const gap = c - max[axis];
            if (gap >= -E && gap < d) d = Math.max(0, gap);
          } else {
            const gap = c + 1 - min[axis];
            if (gap <= E && gap > d) d = Math.min(0, gap);
          }
        }
    return d;
  }

  /** Vanilla LivingEntity travel: accelerate, move, gravity, friction. */
  step(world: World, wx: number, wz: number, accel: number) {
    this.prev.copy(this.pos);
    this.vel.x += wx * accel;
    this.vel.z += wz * accel;
    const landed = this.move(world);
    this.vel.y = (this.vel.y - 0.08) * 0.98;
    const f = this.onGround ? 0.546 : 0.91;
    this.vel.x *= f;
    this.vel.z *= f;
    if (Math.abs(this.vel.x) < 0.003) this.vel.x = 0;
    if (Math.abs(this.vel.z) < 0.003) this.vel.z = 0;
    return landed;
  }

  /** Vanilla knockback: direction is away from the attacker. */
  knockback(strength: number, dx: number, dz: number) {
    const l = Math.hypot(dx, dz) || 1;
    this.vel.x = this.vel.x / 2 + (dx / l) * strength;
    this.vel.z = this.vel.z / 2 + (dz / l) * strength;
    if (this.onGround) this.vel.y = Math.min(0.4, this.vel.y / 2 + strength);
  }

  center() {
    return new THREE.Vector3(this.pos.x, this.pos.y + this.h / 2, this.pos.z);
  }
}
