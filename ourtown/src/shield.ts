// The two guards at work: they see who comes close, step in between, and let people through when the child says yes.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { Person, type Dress } from './three/person.ts';
import type { Walk } from './walk.ts';
import { change } from './world/fans.ts';
import { near, step } from './world/streets.ts';

export interface Keeper { a: Person; p: Puppet; x: number; z: number }
const WHO: { name: string; pushy?: boolean; d: Dress }[] = [
  { name: 'Lotte', d: { skin: '#f7d3b0', hair: '#c8481f', style: 'pony', form: 'f', top: '#ffc83d', legs: '#34508f' } }, { name: 'Enzo', d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'curly', form: 'm', top: '#62c76b', legs: '#2d2350' } },
  { name: 'A man with a camera', pushy: true, d: { skin: '#e0a272', hair: '#5a5866', style: 'short', form: 'm', top: '#e8e4ee', coat: '#6a5f4a', legs: '#2d2350', hat: 'cap' } }, { name: 'Imani', d: { skin: '#643a24', hair: '#1d1512', style: 'braids', form: 'f', top: '#e2466e', legs: '#ffffff' } },
];
/** How close is too close, and how long it is quiet after somebody came. */
const CLOSE = 2.7, QUIET = 55;
const between = (a: { x: number; z: number }, x: number, z: number, r: number, turn = 0): [number, number] => { const q = Math.atan2(a.x - x, a.z - z) + turn; return [x + Math.sin(q) * r, z + Math.cos(q) * r]; };

export class Shield {
  group = new Group(); /** The guards walk along right now. */ on = false; private who: (Keeper & { name: string; pushy: boolean }) | null = null; private stage: 'come' | 'ask' | 'let' | 'go' = 'come'; private calm = 25; private n = 0; private t = 0;
  constructor(private g: Play, private w: Walk) {}
  get state() { return this.who ? this.stage : ''; } get at() { return this.who ? { x: this.who.x, z: this.who.z } : null; }
  leave() { if (this.who) { this.group.remove(this.who.a); this.who.a.traverse((o) => { (o as unknown as { geometry?: { dispose(): void } }).geometry?.dispose(); }); } this.who = null; this.calm = QUIET + Math.random() * 40; }
  /** Somebody saw you, and comes running. */
  start(i = this.n++) {
    this.leave(); const q = WHO[i % WHO.length], a = new Person(q.d), p = new Puppet(a), side = Math.random() < 0.5 ? -1 : 1, [x, z] = near(this.g.t, this.w.x + 8.5 * side, this.w.z + 1); this.group.add(a); p.to(x, -0.1, z, 0, true); this.who = { a, p, x, z, name: q.name, pushy: !!q.pushy }; this.stage = 'come'; this.t = 0;
  }
  /** Whoever the guards should watch: a thief first, then the one who runs, then people who just walk by. */
  private get threat() { const w = this.w; if (w.guard.chasing) return { ...w.guard.where, hard: true }; if (this.who && (this.stage === 'come' || this.stage === 'ask')) return { x: this.who.x, z: this.who.z, hard: true }; const c = w.lands.passer(w.x, w.z, 2.1); return c ? { ...c, hard: false } : null; }
  /** Where a guard goes now, and where the guard looks. Null: just walk along. */
  post(i: number, crew: Keeper[]): { x: number; z: number; ry: number; stop: boolean } | null {
    const h = this.threat, { x, z } = this.w; if (!h || Math.hypot(h.x - x, h.z - z) > (h.hard ? 7.5 : 2.4)) return null;
    const d = crew.map((c) => Math.hypot(c.x - h.x, c.z - h.z)), first = d[0] <= d[1] ? 0 : 1, look = (a: number, b: number) => Math.atan2(h.x - a, h.z - b); if (!h.hard && i !== first) return null;
    const [a, b] = between(h, x, z, i === first ? 1.15 : 1, i === first ? 0 : first ? -0.95 : 0.95); return { x: a, z: b, ry: look(a, b), stop: i === first };
  }
  /** True when a guard already stands in the way. */
  blocks(h: { x: number; z: number }, crew: Keeper[]) { return this.on && Math.hypot(h.x - this.w.x, h.z - this.w.z) < CLOSE && crew.some((c) => Math.hypot(c.x - h.x, c.z - h.z) < 1.9); }
  private ask(c: Keeper, name: string) {
    const q = this.who!, { g, w } = this, done = () => { this.stage = 'go'; this.t = 0; }; this.stage = 'ask'; q.a.walking = false; sfx.whistle();
    if (q.pushy) { q.a.pose = 'hold'; w.talk2(c.a, 'Stop, please. No pictures so close! You can ask, and then you wait for the answer.', [['Thank you!', () => { g.bubble.hide(); done(); }], ['One picture is okay', () => { g.bubble.hide(); g.folk.me.a.pose = 'wave'; g.later(1.4, () => { g.folk.me.a.pose = 'stand'; }); sfx.count(3); change(g.t, 2, 'You gave a photographer one friendly picture.'); g.keep(true); done(); }]], name, 'Your body and your picture belong to you.'); return; }
    q.a.pose = 'wave'; w.talk2(c.a, `Stop, please, not so close! This is ${q.name}, and ${q.name} would love to say hello. Shall I let them through?`, [['Yes, come here!', () => { g.bubble.hide(); this.stage = 'let'; this.t = 0; q.a.pose = 'stand'; }], ['Not now, please', () => { sfx.lift(); w.talk2(c.a, `${q.name}, not today, please. Thank you for understanding!`, [], name, 'You may always say no, and you do not have to explain.'); done(); }]], name);
  }
  tick(dt: number, here: boolean, crew: Keeper[]) {
    const { g, w } = this, q = this.who, talk = !g.bubble.e.hidden, me = g.folk.me; if (!this.on || !here) { if (q) this.leave(); return; }
    if (!q) { if (!talk && !document.querySelector('.page') && me.a.walking && !g.t.fans.quiet && !w.guard.busy && !w.games.busy && !w.bag.riding && !w.sits && (this.calm -= dt) < 0) this.start(); return; }
    q.p.tick(dt); q.a.tick(dt); this.t += dt; const dx = w.x - q.x, dz = w.z - q.z, d = Math.hypot(dx, dz) || 1, move = (v: number) => { [q.x, q.z] = step(g.t, q.x, q.z, (dx / d) * v * dt, (dz / d) * v * dt); q.a.walking = true; q.p.to(q.x, -0.1, q.z, Math.atan2(dx * v, dz * v)); };
    if (this.stage === 'come') { if (this.blocks(q, crew) && !talk) { const i = Math.hypot(crew[0].x - q.x, crew[0].z - q.z) <= Math.hypot(crew[1].x - q.x, crew[1].z - q.z) ? 0 : 1; this.ask(crew[i], i ? 'Gus' : 'Bea'); return; } if (d > 2.3) move(3.4); else { q.a.walking = false; q.a.pose = 'wave'; } if (this.t > 14 || d > 20) this.leave(); }
    else if (this.stage === 'ask') { q.a.walking = false; q.p.to(q.x, -0.1, q.z, Math.atan2(dx, dz)); if (!talk && this.t > 1) { this.stage = 'go'; this.t = 0; } }
    else if (this.stage === 'let') { if (d > 1.15 && this.t < 4) move(1.8); else { q.a.walking = false; q.a.pose = 'up'; sfx.cheer(); me.a.pose = 'wave'; g.later(1.5, () => { me.a.pose = 'stand'; }); change(g.t, 3, `You took time for ${q.name}.`); g.keep(true); w.talk2(q.a, ['You are even nicer than on the posters! I will tell everybody.', 'I practise every day because of you. Thank you!', 'My hands are shaking! Can you write your name on my cap?'][Math.floor(this.calm * 7) % 3], [], q.name); this.stage = 'go'; this.t = 0; } }
    else if (!talk || this.t > 6) { if (q.a.pose !== 'stand') q.a.pose = 'stand'; move(-2.6); if (d > 11 || this.t > 8) this.leave(); }
  }
}
