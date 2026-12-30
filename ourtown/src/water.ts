// The sea and the lake: kayak, sailing boat, surfboard, fishing and dolphins.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { boat, bobber, caught, dolphin, harbour, paddle } from './three/venues.ts';
import type { Walk } from './walk.ts';
import { BOATS, LAKE, near, wind, type Boat } from './world/streets.ts';
import { CATCH } from './world/town.ts';

const NAMES: Record<Boat, string> = { kayak: 'Paddle the kayak', sail: 'Sail the boat', board: 'Windsurf' }, IDS = Object.keys(BOATS) as Boat[];
export class Water {
  group = new Group(); boat: Boat | null = null;
  private fleet = {} as Record<Boat, Puppet>; private paddle = paddle(); private pod = [0, 1.1].map((a) => ({ g: dolphin(), a })); private clock = 0; private told = new Set<string>();
  private line: { t: number; bite: number; x: number; z: number; sea: boolean } | null = null; private bob = new Puppet(bobber()); private prize: { p: Puppet; t: number } | null = null;
  constructor(private g: Play, private w: Walk) {
    this.group.add(harbour(), this.paddle, this.bob.g, ...this.pod.map((d) => d.g)); this.bob.g.visible = false;
    for (const b of IDS) { const m = new Group(); m.add(boat(b)); m.children[0].rotation.y = Math.PI; const p = new Puppet(m).to(BOATS[b][0], -0.12, 44.6, 0.2, true); this.fleet[b] = p; this.group.add(p.g); }
  }
  get busy() { return !!this.line; }
  get speed() { return this.line ? 0 : this.boat === 'kayak' ? 0.95 : this.boat === 'board' ? 1.25 * wind(this.w.ry) : 1.35 * wind(this.w.ry); }
  get y() { return this.boat === 'sail' ? 0.02 : this.boat === 'board' ? 0.02 : -0.16; }
  private atLake() { const d = Math.hypot(this.w.x - LAKE.x, this.w.z - LAKE.z); return d < LAKE.r + 1.3; }
  action(): { name: string; f: () => void } | null {
    const { w, g } = this;
    if (this.line) return this.line.t > this.line.bite ? { name: 'Pull!', f: () => this.pull() } : { name: 'Stop fishing', f: () => { this.line = null; } };
    if (this.boat) return w.z < 48.4 ? { name: 'Go to the beach', f: () => this.ashore() } : { name: 'Fish', f: () => this.cast(true) };
    const b = IDS.find((q) => Math.hypot(w.x - BOATS[q][0], w.z - BOATS[q][1]) < 1.9);
    if (b) return { name: NAMES[b], f: () => { this.boat = b; w.x = BOATS[b][0]; w.z = 47.4; sfx.whee(); sfx.drip(); if (!this.told.has(b)) { this.told.add(b); w.talk2(g.folk.me.a, b === 'kayak' ? 'Life jacket on! Left, right, left, right.' : 'Life jacket on! The wind blows to the right. With the wind I am fast, against it I am slow.', [], ''); } } };
    if (this.atLake()) return { name: 'Fish', f: () => this.cast(false) };
    return null;
  }
  private ashore() { const [x, z] = near(this.g.t, this.w.x, 42.4); this.leave(); this.w.x = x; this.w.z = z; this.g.folk.me.a.pose = 'stand'; this.g.folk.me.p.jump(3); sfx.land(); }
  leave() { if (this.boat) { const p = this.fleet[this.boat]; p.to(BOATS[this.boat][0], -0.12, 44.6, 0.2); this.boat = null; const [x, z] = near(this.g.t, this.w.x, 42.4); this.w.x = x; this.w.z = z; } this.line = null; }
  private cast(sea: boolean) { const { w } = this, a = sea ? w.ry : Math.atan2(LAKE.x - w.x, LAKE.z - w.z), d = sea ? 2.6 : 2.2; w.ry = a; this.line = { t: 0, bite: 1.8 + Math.random() * 2.5, x: w.x + Math.sin(a) * d, z: w.z + Math.cos(a) * d, sea }; this.bob.to(this.line.x, 0.9, this.line.z, 0, true); sfx.whee(); }
  private pull() {
    const l = this.line!, t = this.g.t, all = Object.keys(CATCH).filter((c) => CATCH[c].where === 'both' || CATCH[c].where === (l.sea ? 'sea' : 'lake')), fresh = all.filter((c) => !t.fish.includes(c)), list = fresh.length && Math.random() < 0.7 ? fresh : all, id = list[Math.floor(Math.random() * list.length)], c = CATCH[id], first = !t.fish.includes(id);
    this.line = null; if (first) t.fish.push(id); const n = Object.keys(CATCH).length, all8 = first && t.fish.length === n; if (all8) { t.stars++; this.g.money(true); } this.g.keep(true); sfx.drip(); sfx.cheer();
    const g = new Group(); g.add(caught(id, c.colour)); this.group.add(g); this.prize = { p: new Puppet(g).to(l.x, -0.2, l.z, this.w.ry + Math.PI / 2, true), t: 0 }; this.prize.p.jump(9); this.prize.p.want = 1.6;
    const trash = id === 'boot' || id === 'bottle'; this.w.talk2(this.g.folk.me.a, `I have ${c.name}! ${c.say}`, [[trash ? 'Into the bin' : 'Back into the water', () => { this.g.bubble.hide(); this.drop(trash); }]], '', `${t.fish.length} of ${n} finds`);
  }
  private drop(trash: boolean) { if (this.prize) { this.group.remove(this.prize.p.g); this.prize = null; } if (trash) sfx.land(); else sfx.drip(); }
  tick(dt: number, here: boolean) {
    this.clock += dt; const { w } = this, me = this.g.folk.me, k = this.clock;
    for (const b of IDS) { const p = this.fleet[b], mine = here && this.boat === b; if (mine) p.to(w.x, -0.12, w.z, w.ry, true); p.tick(dt); p.g.position.y = -0.14 + Math.sin(k * 1.7 + p.x) * 0.045; p.g.rotation.z = Math.sin(k * 1.3 + p.x) * 0.05; }
    this.paddle.position.set(this.boat === 'kayak' && here ? w.x : BOATS.kayak[0], 0.62, this.boat === 'kayak' && here ? w.z : 44.6); this.paddle.rotation.set(0, this.boat === 'kayak' && here ? w.ry : 0.2, this.boat === 'kayak' && here ? Math.sin(k * 5) * 0.5 : 0.05);
    for (const d of this.pod) { const u = (k * 0.42 + d.a * 0.2) % 3, on = u < 1, x = (here && this.boat ? w.x : this.g.stage.focus.x) + 5 + d.a * 1.6 - u * 5; d.g.visible = on; if (on) { d.g.position.set(x, Math.sin(u * Math.PI) * 1.7 - 0.5, 53.5 + d.a * 1.4 + Math.max(0, w.z - 52)); d.g.rotation.set(0, -Math.PI / 2, 0); d.g.rotateX(-Math.cos(u * Math.PI) * 0.8); } }
    this.bob.g.visible = !!this.line;
    if (this.line) { const l = this.line, was = l.t; l.t += dt; this.bob.to(l.x, l.t > l.bite ? -0.3 : -0.08, l.z); if (was <= l.bite && l.t > l.bite) { sfx.drip(); sfx.bell(); this.bob.boing(8); } if (l.t > l.bite + 6) { l.t = 0; l.bite = 1.5 + Math.random() * 2; } this.bob.tick(dt); me.a.pose = 'hold'; }
    else if (me.a.pose === 'hold') me.a.pose = 'stand';
    if (this.prize) { const p = this.prize; p.t += dt; if (p.t > 0.55) p.p.to(me.p.g.position.x, me.p.g.position.y + 2, me.p.g.position.z, p.p.ry + dt * 2); p.p.tick(dt); if (p.t > 1 && this.g.bubble.e.hidden) this.drop(false); }
  }
}
