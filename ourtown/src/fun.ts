// Free play in the streets: no coins, no tasks. Slide, swing, trampoline, music floor, scooter, balloons, farm, campfire and beach.
import { Group, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { balloon, carrot, flame, fun, sandcastle, scooter, sheep, swing, tile } from './three/places.ts';
import type { Walk } from './walk.ts';
import { castle, ripe } from './world/neighbours.ts';
import { BEDS, FUN, near, open, SAND, SEA, TRAMP } from './world/streets.ts';

const RAINBOW = ['#ff5d5d', '#ff9d2e', '#ffc83d', '#62c76b', '#4fb0f0', '#7b61e0', '#ff7da0'];
type Act = { name: string; f: () => void } | null;
export class Fun {
  group = new Group();
  /** What the child sits or rides on. The feet do not steer while sliding, swinging or sitting. */
  on: { kind: 'slide' | 'swing' | 'sit'; t: number; n: number } | null = null;
  riding = false;
  private swings: { g: Object3D; a: number; v: number }[] = [];
  private tiles: Puppet[] = []; private step = -1;
  private scoot = new Puppet(scooter());
  private air: { m: Object3D; up: number } | null = null; private tint = 0;
  private flock = [0, 1, 2, 3].map((i) => ({ p: new Puppet(sheep()), x: FUN.sheep[0] - 1.5 + i, z: FUN.sheep[1] - 2 + ((i * 3) % 5), tx: 0, tz: 0, wait: i }));
  private beds: Puppet[] = []; private flame = new Puppet(flame()); private food: Puppet; private carrying = false;
  private forts = new Map<string, Puppet>(); private high = 6; private splash = 0; private tide = 0;

  constructor(private g: Play, private w: Walk) {
    this.group.add(fun());
    for (const a of [-1, 1]) { const m = swing(); m.position.set(FUN.swing[0] + a, 2.7, FUN.swing[1]); this.group.add(m); this.swings.push({ g: m, a: 0, v: 0 }); }
    RAINBOW.forEach((c, i) => { const p = new Puppet(tile(c)).to(FUN.music[0] - 4.5 + i * 1.5, -0.14, FUN.music[1], 0, true); this.tiles.push(p); this.group.add(p.g); });
    this.scoot.to(FUN.scooter[0], -0.1, FUN.scooter[1], -0.6, true); this.group.add(this.scoot.g);
    for (const s of this.flock) { s.tx = s.x; s.tz = s.z; s.p.to(s.x, -0.1, s.z, 0, true); this.group.add(s.p.g); }
    for (const [x, z] of BEDS) { const p = new Puppet(carrot()).to(x, -0.3, z, 0, true); p.size = p.want = 0.01; this.beds.push(p); this.group.add(p.g); }
    this.food = new Puppet(carrot()); this.flame.to(FUN.fire[0], 0.05, FUN.fire[1], 0, true); this.group.add(this.food.g, this.flame.g);
  }
  get speed() { return this.riding ? 1.8 : this.w.z > SEA ? 0.6 : 1; }
  /** How high the feet are. */
  get y() { const { x, z } = this.w; return this.riding ? 0.09 : z > SEA ? -0.42 : Math.hypot(x - FUN.tramp[0], z - FUN.tramp[1]) < TRAMP ? 0.1 : -0.1; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  off() { if (!this.on) return; const k = this.on.kind; this.on = null; const { a, p } = this.g.folk.me; a.pose = 'stand'; p.rx = 0; if (k === 'swing') { this.w.z = FUN.swing[1] + 1.3; p.jump(5); sfx.whee(); } if (k === 'sit') p.jump(2); [this.w.x, this.w.z] = near(this.g.t, this.w.x, this.w.z); }
  leave() { this.off(); this.riding = false; }

  action(): Act {
    const { g, w } = this, t = g.t;
    if (this.on) return this.on.kind === 'slide' ? null : { name: this.on.kind === 'swing' ? 'Jump off' : 'Stand up', f: () => this.off() };
    if (!this.riding) {
      if (this.at([FUN.slide[0], FUN.slide[1] + 0.8], 3.4)) return { name: 'Go down the slide', f: () => { this.on = { kind: 'slide', t: 0, n: 0 }; sfx.lift(); } };
      const s = this.swings.findIndex((_, i) => this.at([FUN.swing[0] + (i ? 1 : -1), FUN.swing[1]], 1.8));
      if (s >= 0) return { name: 'Swing', f: () => { const n = w.x > FUN.swing[0] ? 1 : 0; this.on = { kind: 'swing', t: 0, n }; this.swings[n].v = 1.6; sfx.giggle(); } };
      if (this.at(FUN.fire, 2.9)) return { name: 'Sit by the fire', f: () => { if (g.together) { g.together.sit(); return; } this.on = { kind: 'sit', t: 0, n: w.x < FUN.fire[0] ? -1 : 1 }; sfx.tune(); } };
      const b = BEDS.findIndex((q) => this.at(q, 1.05));
      if (b >= 0 && !g.visiting) {
        const r = ripe(t.garden[b]);
        if (!t.garden[b]) return { name: 'Plant a carrot', f: () => { t.garden[b] = Date.now(); this.beds[b].boing(5); sfx.land(); g.keep(true); } };
        if (r >= 1 && !this.carrying) return { name: 'Pick the carrot', f: () => { t.garden[b] = 0; this.carrying = true; this.food.to(w.x, 0.6, w.z, 0, true); sfx.dress(); g.keep(true); } };
        if (r < 1) return { name: 'Water it', f: () => { t.garden[b] -= 8000; this.beds[b].boing(5); sfx.drip(); g.keep(); } };
      }
      const e = this.flock.find((q) => this.at([q.x, q.z], 1.7));
      if (e) return this.carrying ? { name: 'Feed the sheep', f: () => { this.carrying = false; e.p.jump(5); e.p.boing(6); sfx.munch(); g.later(0.5, () => sfx.baa()); } } : { name: 'Stroke the sheep', f: () => { e.p.jump(3); e.p.boing(5); sfx.baa(); } };
      if (this.at(FUN.balloon, 1.9) && !this.air) return { name: 'Take a balloon', f: () => { const m = balloon(RAINBOW[this.tint++ % 7]); m.position.set(w.x, 1, w.z); this.group.add(m); this.air = { m, up: 0 }; sfx.lift(); } };
      if (this.at([this.scoot.x, this.scoot.z], 1.8)) return { name: 'Ride the scooter', f: () => { this.riding = true; sfx.whee(); g.folk.me.p.jump(2.5); } };
      if (w.z > SAND + 0.7 && w.z < SEA - 0.5 && !g.visiting) {
        const c = t.castles.find((q) => this.at([q[0], q[1]], 1.5));
        if (!c || c[2] < 4) return { name: c ? (c[2] === 3 ? 'Add a flag' : 'Build it higher') : 'Build a sandcastle', f: () => { const p = c ?? [w.x, w.z + (w.z + 1.1 < SEA - 0.3 ? 1 : -1)], r = castle(t, p[0], p[1]); if (r === 'taller' && c?.[2] === 4) sfx.cheer(); else sfx.land(); g.folk.me.a.pose = 'up'; g.later(0.6, () => { if (!this.on) g.folk.me.a.pose = 'stand'; }); g.keep(true); } };
      }
      if (this.air && !this.air.up) return { name: 'Let the balloon go', f: () => { this.air!.up = 0.1; sfx.whee(); } };
      return null;
    }
    return { name: 'Park the scooter', f: () => { this.riding = false; sfx.land(); } };
  }

  /** Moves the child while something carries them. True means the feet have nothing to do. */
  carry(dt: number) {
    const o = this.on, { a, p } = this.g.folk.me, { w } = this;
    if (!o) return false;
    o.t += dt; a.walking = false;
    if (o.kind === 'slide') {
      const [x, z] = FUN.slide, up = Math.min(1, o.t / 1.1), down = Math.max(0, Math.min(1, (o.t - 1.4) / 0.9)); w.x = x;
      if (o.t < 1.4) { a.walking = up < 1; a.pose = 'stand'; w.z = z - 1.9 + up * 1.4; p.to(x, up * 2.1, w.z, up < 1 ? 0 : 0); }
      else { if (a.pose !== 'sit') { a.pose = 'sit'; sfx.whee(); } w.z = z - 0.2 + down * 3.7; p.to(x, 1.75 - down * 1.95, w.z, 0); }
      if (down >= 1) { this.on = null; a.pose = 'up'; w.z = z + 3.9; p.jump(3); sfx.giggle(); this.g.later(0.7, () => { if (!this.on) a.pose = 'stand'; }); }
      w.ry = 0; return true;
    }
    if (o.kind === 'swing') { const s = this.swings[o.n]; a.pose = 'sit'; w.x = s.g.position.x; w.z = FUN.swing[1]; const r = 2.1; p.to(w.x, 2.7 - Math.cos(s.a) * r - 0.42, w.z + Math.sin(s.a) * r, 0, true); p.rx = -s.a; p.g.rotation.x = -s.a; w.ry = 0; if (Math.abs(s.a) < 0.75) s.v += Math.sign(s.v || 1) * 0.9 * dt; return true; }
    if (this.g.together) { [w.x, w.z] = this.g.together.place(o.n); w.ry = Math.atan2(FUN.fire[0] - w.x, FUN.fire[1] - w.z); a.pose = 'sit'; p.to(w.x, -0.08, w.z, w.ry); return true; }
    a.pose = 'sit'; w.x = FUN.fire[0] + o.n * 2; w.z = FUN.fire[1]; w.ry = -o.n * Math.PI / 2; p.to(w.x, -0.08, w.z, w.ry); return true;
  }
  tick(dt: number, here: boolean) {
    const { w, g } = this, t = g.t, me = g.folk.me;
    this.tide += dt;
    for (const s of this.swings) { s.v += (-Math.sin(s.a) * 4.6 - s.v * 0.12) * dt; s.a += s.v * dt; s.g.rotation.x = -s.a; }
    // The music floor sings under your feet, and under the neighbours' feet too.
    const n = here && !this.on && Math.abs(w.z - FUN.music[1]) < 1.45 ? this.tiles.findIndex((q) => Math.abs(q.x - w.x) < 0.75) : -1;
    if (n !== this.step) { this.step = n; if (n >= 0) { sfx.count(n + 1); this.tiles[n].boing(9); me.p.jump(1.6); } }
    for (const q of this.tiles) q.tick(dt);
    // Every jump on the trampoline goes a bit higher.
    if (here && !this.riding && !this.on && this.at(FUN.tramp, TRAMP - 0.2)) { if (me.p.hop <= 0.02 && me.p.vy <= 0.5) { me.p.jump(this.high); me.p.boing(5); sfx.bounce(); this.high = Math.min(12, this.high + 1.2); if (this.high > 8) me.a.pose = 'up'; } } else if (this.high > 6) { this.high = 6; if (me.a.pose === 'up') me.a.pose = 'stand'; }
    if (here && w.z > SEA && me.a.walking && (this.splash -= dt) < 0) { this.splash = 0.55; sfx.drip(); }
    if (this.riding) this.scoot.to(w.x, -0.12, w.z, w.ry, true); this.scoot.tick(dt);
    if (this.air) { const { m } = this.air; if (this.air.up) { this.air.up += dt; m.position.y += dt * (1 + this.air.up); m.position.x += Math.sin(this.air.up * 2) * dt * 0.5; if (this.air.up > 7) { this.group.remove(m); this.air = null; } } else { const k = 1 - Math.exp(-dt * 7), p = me.p.g.position; m.position.x += (p.x + 0.35 - m.position.x) * k; m.position.z += (p.z + 0.05 - m.position.z) * k; m.position.y += (p.y + 0.95 - m.position.y) * k; m.rotation.z = (m.position.x - p.x - 0.35) * 0.5; } }
    for (const s of this.flock) {
      const d = Math.hypot(w.x - s.x, w.z - s.z), hungry = this.carrying && d < 7;
      if (hungry && d > 1.2) { s.tx = w.x; s.tz = w.z; } else if ((s.wait -= dt) < 0) { s.wait = 2 + Math.random() * 5; s.tx = FUN.sheep[0] - 2.5 + Math.random() * 5; s.tz = FUN.sheep[1] - 4 + Math.random() * 8; }
      const dx = s.tx - s.x, dz = s.tz - s.z, l = Math.hypot(dx, dz), v = (hungry ? 2.4 : 0.9) * dt;
      if (l > 0.3 && (hungry ? d > 1.2 : true) && open(t, s.x + (dx / l) * v, s.z + (dz / l) * v)) { s.x += (dx / l) * v; s.z += (dz / l) * v; if (s.p.hop <= 0.01) s.p.jump(1.3); s.p.to(s.x, -0.1, s.z, Math.atan2(dx, dz)); }
      s.p.tick(dt);
    }
    this.beds.forEach((p, i) => { const r = ripe(t.garden[i]); p.want = t.garden[i] ? 0.25 + r * 1.15 : 0.01; p.to(BEDS[i][0], -0.3 + r * 0.05, BEDS[i][1]); p.tick(dt); });
    this.food.g.visible = this.carrying; if (this.carrying) { this.food.to(me.p.g.position.x + Math.sin(w.ry) * 0.42, 0.5 + me.p.hop, me.p.g.position.z + Math.cos(w.ry) * 0.42, w.ry, true); this.food.tick(dt); }
    this.flame.g.scale.set(1 + Math.sin(this.tide * 9) * 0.08, 1 + Math.sin(this.tide * 13) * 0.16, 1); this.flame.g.rotation.y += dt * 2;
    const keys = new Set(t.castles.map((c) => c.join())); for (const [k, p] of this.forts) if (!keys.has(k)) { this.group.remove(p.g); this.forts.delete(k); }
    for (const c of t.castles) { const k = c.join(); if (!this.forts.has(k)) { const p = new Puppet(sandcastle(c[2])).to(c[0], -0.12, c[1], 0, true); p.size = 0.6; p.boing(4); this.forts.set(k, p); this.group.add(p.g); } }
    for (const p of this.forts.values()) p.tick(dt);
  }
}
