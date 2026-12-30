// Free play in the big city and in the snow: big wheel, skate ramp, paint wall, sledge hill, hot spring, snowballs, seal and huskies.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { cabin, husky, legs, patch, seal, sledge, tin, wheelFrame } from './three/metro.ts';
import { drawn } from './three/models.ts';
import type { Walk } from './walk.ts';
import { near, PARK, SNOW } from './world/streets.ts';

type Act = { name: string; f: () => void } | null;
const HUB = { x: PARK.wheel[0], y: 5.9, z: 438.5 }, R = 5, TINT = ['#ff5d5d', '#ffc83d', '#62c76b', '#4fb0f0', '#7b61e0', '#ff7da0'];
export class Sights {
  group = new Group();
  /** What carries the child. The feet rest. */
  on: { kind: 'sledge' | 'wheel' | 'spring'; t: number; n: number } | null = null;
  private frame = wheelFrame(); private cabins = Array.from({ length: 10 }, (_, i) => cabin(TINT[i % 6])); private a = 0;
  private sled = new Puppet(sledge()); private seal = new Puppet(seal()); private up = 0; private dogs = [10.4, 12, 13.6].map((x) => new Puppet(husky()).to(x, -0.1, 435.6, 0.2, true));
  private tins = [-1.7, 0, 1.7].map((x, i) => new Puppet(tin(TINT[i])).to(SNOW.tins[0] + x, 0.7, 421.1, 0, true)); private ball = new Puppet(drawn('snowball', (k) => { k.ball(0, 0, 0, 0.16, '#ffffff'); })); private fly: { t: number; n: number } | null = null; private rest = 0;
  private wall = Array.from({ length: 12 }, (_, i) => ({ i, c: -1, g: new Group() })); private spin = 0;

  constructor(private g: Play, private w: Walk) {
    const l = legs(); l.position.set(HUB.x, 0, HUB.z); this.frame.position.set(HUB.x, HUB.y, HUB.z); this.frame.frustumCulled = false;
    this.sled.to(SNOW.hill[0] + 1.2, -0.1, SNOW.hill[1], 0.4, true); this.ball.g.visible = false;
    for (const q of this.wall) { q.g.position.set(PARK.wall[0] - 2.5 + (q.i % 6), 0.1 + Math.floor(q.i / 6) * 1.05, 430.78); this.group.add(q.g); this.tint(q.i, q.i % 5 ? -1 : q.i % 6); }
    this.group.add(l, this.frame, ...this.cabins, this.sled.g, this.seal.g, ...this.dogs.map((d) => d.g), ...this.tins.map((d) => d.g), this.ball.g); this.turn(0);
  }
  private tint(i: number, c: number) { const q = this.wall[i]; q.c = c; q.g.clear(); q.g.add(patch(c < 0 ? '#ffffff' : TINT[c])); }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  private rim(i: number) { const a = this.a + i * 0.6283; return [HUB.x + Math.sin(a) * R, HUB.y - Math.cos(a) * R] as const; }
  private turn(dt: number) { this.a += dt * (this.on?.kind === 'wheel' ? 0.62 : 0.2); this.frame.rotation.z = this.a; this.cabins.forEach((c, i) => { const [x, y] = this.rim(i); c.position.set(x, y, HUB.z); }); }
  off() { if (!this.on) return; const { a, p } = this.g.folk.me, k = this.on.kind; this.on = null; a.pose = 'stand'; [this.w.x, this.w.z] = near(this.g.t, ...(k === 'wheel' ? ([HUB.x, 440.4] as const) : k === 'spring' ? ([SNOW.spring[0], SNOW.spring[1] + 2.9] as const) : ([this.w.x, Math.max(418.4, this.w.z)] as const))); p.to(this.w.x, -0.1, this.w.z, 0, true); p.jump(3); }
  leave() { this.off(); }
  /** How high the camera should look. */
  get y() { return this.on?.kind === 'wheel' ? this.g.folk.me.p.g.position.y + 1.4 : this.on?.kind === 'sledge' ? 2.6 : 1.9; }

  action(): Act {
    const { g, w } = this, me = g.folk.me;
    if (this.on) return this.on.kind === 'sledge' ? null : { name: this.on.kind === 'wheel' ? 'Get off' : 'Climb out', f: () => this.off() };
    if (this.at(PARK.wheel, 2.6)) return { name: 'Ride the big wheel', f: () => { let n = 0; for (let i = 1; i < 10; i++) if (this.rim(i)[1] < this.rim(n)[1]) n = i; this.on = { kind: 'wheel', t: 0, n }; sfx.lift(); } };
    if (this.at(PARK.ramp, 3.6)) return { name: 'Do a trick', f: () => { me.p.jump(8.5); me.a.pose = 'up'; this.spin = 1; sfx.whee(); g.later(0.9, () => { me.a.pose = 'stand'; sfx.land(); }); } };
    if (Math.abs(w.x - PARK.wall[0]) < 3.4 && w.z > 430 && w.z < 433.4) return { name: 'Paint the wall', f: () => { const col = Math.max(0, Math.min(5, Math.round(w.x - PARK.wall[0] + 2.5))), [lo, hi] = [this.wall[col], this.wall[col + 6]], q = lo.c <= hi.c ? lo : hi; this.tint(q.i, (q.c + 1) % 6); sfx.dress(); me.p.jump(2); } };
    if (this.at(PARK.truck, 2)) return { name: 'Buy a pizza, 3 coins', f: () => { const t = g.t; if (t.coins < 3) { g.say(me.a, 'No coins for pizza now. A small job will help.'); return; } t.coins -= 3; t.bag.pizza = (t.bag.pizza ?? 0) + 1; sfx.munch(); g.money(true); g.keep(true); g.say(me.a, 'Mmm, hot pizza! It is in my bag. I can eat it or share it.'); } };
    if (this.at(PARK.pond, 4)) return { name: 'Splash your hands', f: () => { sfx.drip(); me.p.jump(2.4); } };
    if (this.at(SNOW.hill, 3)) return { name: 'Sledge down the hill', f: () => { this.on = { kind: 'sledge', t: 0, n: 0 }; sfx.lift(); } };
    if (this.at(SNOW.spring, 3.6)) return { name: 'Sit in the hot spring', f: () => { this.on = { kind: 'spring', t: 0, n: 0 }; sfx.drip(); } };
    if (this.at(SNOW.igloo, 2.2)) return { name: 'Look into the igloo', f: () => { sfx.lift(); g.say(me.a, 'It is warm in here! Snow keeps the cold wind out, and one small lamp warms the whole room.'); } };
    if (this.at(SNOW.hole, 3)) return { name: 'Knock on the ice', f: () => { this.up = 3; sfx.drip(); g.later(0.4, () => { this.seal.jump(4); sfx.giggle(); }); } };
    if (this.at(SNOW.tins, 2.6) && !this.fly && !this.rest) return { name: 'Throw a snowball', f: () => { const up = this.tins.findIndex((q) => q.want > 0.5); if (up < 0) return; this.fly = { t: 0, n: up }; me.a.pose = 'up'; g.later(0.4, () => { me.a.pose = 'stand'; }); sfx.whee(); } };
    if (this.at(SNOW.castle, 2.6)) return { name: 'Ring the ice bells', f: () => { sfx.tune(); me.p.jump(4); } };
    if (this.at(SNOW.dogs, 2.6)) { const food = (['bread', 'soup', 'apple'] as const).find((x) => g.t.bag[x]); return { name: food ? 'Feed the huskies' : 'Stroke the huskies', f: () => { if (food) { g.t.bag[food]!--; if (!g.t.bag[food]) delete g.t.bag[food]; sfx.munch(); g.keep(); } else sfx.giggle(); this.dogs.forEach((d, i) => g.later(i * 0.15, () => { d.jump(4); d.boing(5); })); } }; }
    return null;
  }
  /** Moves the child while something carries them. */
  carry(dt: number) {
    const o = this.on, { a, p } = this.g.folk.me, { w } = this; if (!o) return false;
    o.t += dt; a.walking = false;
    if (o.kind === 'wheel') { const [x, y] = this.rim(o.n); a.pose = 'sit'; w.x = x; w.z = HUB.z; w.ry = 0; p.to(x, y - 1.36, HUB.z, 0, true); if (o.t > 10.1) { this.off(); sfx.cheer(); } return true; }
    if (o.kind === 'spring') { a.pose = 'sit'; [w.x, w.z] = SNOW.spring; w.ry = 0; p.to(w.x, -0.3, w.z, 0); return true; }
    const [x] = SNOW.hill, climb = Math.min(1, o.t / 1.8), down = Math.max(0, (o.t - 2) / 1.7), k = Math.min(1, down * down * 0.6 + down * 0.4), hill = (q: number) => (q > 417.4 ? -0.1 : 4.5 - (q - 401.6) * 0.29);
    w.x = x; if (o.t < 2) { a.pose = 'stand'; a.walking = climb < 1; w.z = 418 - climb * 15; p.to(x, hill(w.z), w.z, climb < 1 ? Math.PI : 0); this.sled.to(x + 0.6, hill(w.z), w.z + 0.6, 0, true); }
    else { if (a.pose !== 'sit') { a.pose = 'sit'; sfx.whee(); } w.z = 403 + k * 20; p.to(x, hill(w.z) + 0.05, w.z, 0, true); this.sled.to(x, hill(w.z), w.z, 0, true); }
    w.ry = 0; if (down >= 1) { this.on = null; a.pose = 'up'; p.to(x, -0.1, w.z, 0, true); p.jump(4); sfx.giggle(); this.g.later(0.7, () => { if (!this.on) a.pose = 'stand'; }); this.g.later(1.2, () => this.sled.to(SNOW.hill[0] + 1.2, -0.1, SNOW.hill[1], 0.4, true)); }
    return true;
  }
  tick(dt: number, land: 'north' | 'city') {
    const me = this.g.folk.me.p;
    if (land === 'city') { this.turn(dt); if (this.spin > 0) { this.spin = Math.max(0, this.spin - dt * 1.15); me.g.rotation.y = this.w.ry + this.spin * Math.PI * 2; } return; }
    this.up = Math.max(0, this.up - dt); this.seal.to(SNOW.hole[0], this.up > 0 ? -0.25 : -1.6, SNOW.hole[1], 0.2); this.seal.tick(dt); this.seal.g.visible = this.seal.g.position.y > -1.4; this.sled.tick(dt);
    for (const d of this.dogs) { d.ry = this.at(SNOW.dogs, 6) ? Math.atan2(this.w.x - d.x, this.w.z - d.z) : 0.2; d.tick(dt); }
    if (this.fly) { const o = this.fly, t = this.tins[o.n], [x, z] = [this.w.x, this.w.z]; o.t = Math.min(1, o.t + dt * 2.2); this.ball.g.visible = true; this.ball.to(x + (t.x - x) * o.t, 0.9 + Math.sin(o.t * Math.PI) * 1.1, z + (421.1 - z) * o.t, 0, true); if (o.t >= 1) { this.fly = null; this.ball.g.visible = false; t.want = 0.01; t.jump(6); sfx.bounce(); if (this.tins.every((q) => q.want < 0.5)) { sfx.cheer(); this.rest = 1.8; me.jump(5); } } }
    if (this.rest > 0 && (this.rest -= dt) <= 0) { this.rest = 0; for (const t of this.tins) { t.want = 1; t.jump(3); } }
    for (const t of this.tins) t.tick(dt);
  }
}
