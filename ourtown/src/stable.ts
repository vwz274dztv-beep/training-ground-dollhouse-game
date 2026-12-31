// The horse stable in the countryside: first you feed, then you ride. Five low fences wait on the meadow.
import { Group, type Object3D } from 'three';
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { drawn, sign } from './three/models.ts';
import { Person } from './three/person.ts';
import { mount, pace, saddleTop } from './three/zoo.ts';
import { button, el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { STABLE } from './world/country.ts';
import { step } from './world/streets.ts';
import { care, careNote, fenceAt, FENCES, homeOf, KEEPER, MOUNTS, MOUNT_IDS, type MountId } from './world/stable.ts';

interface One { id: MountId; g: Group; x: number; z: number; ry: number; v: number }
const WOOD = '#a8703f', WHITE = '#fffdf8';
const house = () => drawn('stable', (k) => {
  k.box(0, 0, -0.2, 14, 6, 3.4, '#b5764a', { bev: 0.06 }); for (const s of [-1, 1]) k.box(0, s * 1.95, 3.9, 15, 4.5, 0.22, '#5f7f9a', { bev: 0.05, rot: [-s * 0.42, 0, 0] }); for (const x of [-1, 1]) for (let i = 0; i < 4; i++) k.box(x * 6.93, 0, 3.15 + i * 0.38, 0.14, 5.4 - i * 1.5, 0.4, '#b5764a', { bev: 0 });
  for (let i = 0; i < 5; i++) { const x = -5.4 + i * 2.7; k.box(x, -3.02, -0.1, 2, 0.12, 2.7, WHITE, { bev: 0.03 }).box(x, -3.08, 1.15, 1.7, 0.1, 1.3, '#4a3022', { bev: 0.02 }).box(x, -3.12, -0.05, 1.7, 0.12, 1.15, '#3f8f5a', { bev: 0.03 }).link([x - 0.75, -3.2, 0.05], [x + 0.75, -3.2, 1], 0.05, WHITE).link([x + 0.75, -3.2, 0.05], [x - 0.75, -3.2, 1], 0.05, WHITE); }
  for (let i = 0; i < 5; i++) k.tube(8 + (i % 3) * 1.25, -1 + Math.floor(i / 3) * 1.3, i === 4 ? 0.95 : -0.1, 0.58, 1.05, '#e3bd5a', { rot: [Math.PI / 2, 0, 0] }); k.box(-8.2, -1.6, -0.1, 2, 0.9, 0.7, WOOD, { bev: 0.05 }).box(-8.2, -1.6, 0.5, 1.8, 0.7, 0.08, '#5fb6e0', { bev: 0.01 });
});
const fence = () => drawn('hurdle', (k) => { for (const y of [-1.7, 1.7]) k.link([0, y, -0.15], [0, y, 0.95], 0.07, WHITE).ball(0, y, 1, 0.1, '#ffc83d'); for (const [z, c] of [[0.22, '#e2466e'], [0.46, WHITE]] as const) k.link([0, -1.7, z], [0, 1.7, z], 0.055, c); });
/** A road sign that shows the way. */
export const post = (words: string, w = 3.6, c = '#2b8a4e') => { const g = new Group(), s = sign(words, w, 0.72, c); s.position.set(0, 1.75, 0.08); g.add(drawn(`post${w}`, (k) => { for (const x of [-w * 0.36, w * 0.36]) k.link([x, 0, -0.2], [x, 0, 2.05], 0.07, WOOD); }), s); return g; };

export class Stable {
  group = new Group(); on: One | null = null; private all: One[] = []; private fed = new Set<MountId>(); private over = new Set<number>(); private last = -1; private keeper = new Person({ skin: '#c98a5b', hair: '#5a2f1d', style: 'braids', form: 'f', top: '#e2466e', legs: '#4a3022', hat: 'brim' }); private spot = KEEPER; private px = 0; private pz = 0;
  constructor(private g: Play, private w: Walk) {
    const put = (m: Object3D, x: number, z: number, ry = 0) => { m.position.set(x, -0.1, z); m.rotation.y = ry; this.group.add(m); }; put(house(), STABLE[0], STABLE[1]); const s = sign('Horse stable', 4.6, 0.8, '#7a3f24'); put(s, STABLE[0], STABLE[1] + 4.5); s.position.y = 3.7; put(this.keeper, KEEPER[0], KEEPER[1]); for (const [x, z] of FENCES) put(fence(), x, z);
    for (const id of MOUNT_IDS) { const m = mount(id), [x, z] = homeOf(id); this.group.add(m); this.all.push({ id, g: m, x, z, ry: 0.25, v: 0 }); }
  }
  private at = (x: number, z: number, r: number) => Math.hypot(x - this.w.x, z - this.w.z) < r;
  get speed() { return this.on ? MOUNTS[this.on.id].speed : 1; }
  get ride() { return this.on?.id ?? ''; }
  /** How high the rider is. */
  get y() { return this.on ? saddleTop(this.on.id) - 0.1 - 0.46 * this.g.folk.me.p.want : -0.1; }
  action(): { name: string; f: () => void } | null {
    if (this.on) return { name: 'Get off', f: () => this.off() }; if (this.w.bag.driving) return null;
    const o = this.all.find((q) => this.at(q.x, q.z, 1.9)); if (o) return { name: this.fed.has(o.id) ? `Ride ${MOUNTS[o.id].name}` : `Say hello to ${MOUNTS[o.id].name}`, f: () => this.fed.has(o.id) ? this.up(o) : this.feed(o) };
    if (this.at(this.spot[0], this.spot[1], 2.3) || this.at(STABLE[0], STABLE[1] + 9, 5)) return { name: 'Who can I ride?', f: () => this.page() }; return null;
  }
  private say(words: string, r: [string, () => void][] = []) { this.w.talk2(this.keeper, words, r, 'Frida from the stable'); }
  private page() {
    const page = el('page farm home warm'), sheet = el('sheet wide'), grid = el('grid'); for (const o of this.all) { const m = MOUNTS[o.id], b = button('', `${m.name}, ${m.kind}`, () => { page.remove(); if (Math.hypot(...[o.x - homeOf(o.id)[0], o.z - homeOf(o.id)[1]]) > 1) [o.x, o.z] = homeOf(o.id); [this.w.x, this.w.z] = [o.x + 0.3, o.z + 1.5]; this.g.frameView(true); if (this.fed.has(o.id)) this.up(o); else this.feed(o); }, 'card'); b.append(this.g.picture(`ride${o.id}`, () => mount(o.id), '#eef9e2'), el('', m.name, 'span'), el('', m.kind, 'small')); grid.append(b); }
    sheet.append(el('', 'Who can I ride?', 'h1'), el('', 'Everybody here likes children who are calm and kind.', 'p'), grid, wide('Not now', () => page.remove())); page.append(sheet); document.querySelector('.page.farm')?.remove(); this.g.layer.append(page);
  }
  /** First the animal, then the fun. A wrong number only gets a hint. */
  private feed(o: One) {
    this.spot = [o.x + 1.9, o.z + 0.5]; const m = MOUNTS[o.id], q = care(o.id, this.g.player.mode), began = performance.now(); let tries = 0;
    const ask = (words: string) => this.say(words, q.options.map((a) => [a, () => { tries++; if (a !== q.good) { sfx.giggle(); ask(`Hmm, not quite. ${q.hint}`); return; } void keepNote(this.g.player, careNote(this.g.player.mode, tries, Math.round((performance.now() - began) / 1000))); this.fed.add(o.id); sfx.munch(); this.say(`Right! ${m.name} is happy. ${m.fact}`, [[`Ride ${m.name}`, () => { this.g.bubble.hide(); this.up(o); }], ['Only stroke', () => { this.g.bubble.hide(); sfx.giggle(); }]]); }])); ask(`This is ${m.name}. First we feed, then we ride! ${q.line}`);
  }
  private up(o: One) { const { w } = this; this.g.bubble.hide(); w.bag.leave(); w.free(); this.on = o; w.worlds.riding = true; [w.x, w.z] = [o.x, o.z]; w.ry = o.ry; [this.px, this.pz] = [o.x, o.z]; this.over.clear(); this.last = -1; const { a, p } = this.g.folk.me; a.astride = true; p.jump(3); sfx.lift(); w.think(o.id === 'camel' ? 'Hold on tight! We rock like a boat.' : 'Sit tall, heels down! A little push is a walk, a big push is a gallop.'); }
  off() { const o = this.on; if (!o) return; this.on = null; const { w } = this, { a, p } = this.g.folk.me; w.worlds.riding = false; a.astride = false; a.pose = 'stand'; const s = Math.sin(o.ry + 1.57), c = Math.cos(o.ry + 1.57); [w.x, w.z] = step(this.g.t, o.x, o.z, s * 1.1, c * 1.1); p.jump(2.4); sfx.land(); }
  tick(dt: number, here: boolean) {
    const { w } = this, me = this.g.folk.me; if (this.on && !here && this.g.place !== 'town') this.off(); this.keeper.position.set(this.spot[0], -0.1, this.spot[1]); if (!this.at(this.spot[0], this.spot[1], 40)) this.spot = KEEPER; this.keeper.visible = this.at(this.spot[0], this.spot[1], 60); if (this.at(this.spot[0], this.spot[1], 26)) { const want = this.at(this.spot[0], this.spot[1], 5) ? Math.atan2(w.x - this.spot[0], w.z - this.spot[1]) : -0.4; this.keeper.rotation.y += Math.atan2(Math.sin(want - this.keeper.rotation.y), Math.cos(want - this.keeper.rotation.y)) * Math.min(1, dt * 6); this.keeper.tick(dt); }
    const o = this.on; if (o) {
      const p = me.p.g.position, dx = p.x - this.px, dz = p.z - this.pz, d = Math.hypot(dx, dz); o.v += ((dt > 0 && d < 2 ? d / dt : 0) - o.v) * Math.min(1, dt * 9); if (o.v < 0.08) o.v = 0; [this.px, this.pz] = [p.x, p.z]; [o.x, o.z] = [p.x, p.z]; o.ry = me.p.g.rotation.y; me.a.walking = false; me.a.pose = 'sit'; me.a.astride = true;
      const i = fenceAt(w.x, w.z, dx); if (i >= 0 && i !== this.last && me.p.hop < 0.05) { me.p.jump(6); sfx.whee(); this.last = i; this.over.add(i); this.g.later(0.5, () => sfx.land()); if (this.over.size === FENCES.length) { this.over.clear(); this.last = -1; sfx.cheer(); const t = this.g.t, first = !t.told.includes('fences'); if (first && !this.g.visiting) { t.told.push('fences'); t.stars++; this.g.money(true); this.g.keep(true); } w.think(`Five fences! ${MOUNTS[o.id].name} and I are a team.`); } else sfx.count(this.over.size); } else if (i < 0 && me.p.hop < 0.02) this.last = -1;
    }
    for (const q of this.all) { const far = Math.hypot(q.x - w.x, q.z - w.z); q.g.visible = far < 75; if (q !== o) { q.v = 0; if (far > 40) { [q.x, q.z] = homeOf(q.id); q.ry = 0.25; } } if (!q.g.visible) continue; q.g.position.set(q.x, -0.1 + (q === o ? me.p.hop : 0), q.z); q.g.rotation.y = q.ry; if (dt > 0) pace(q.g, dt, q.v); }
  }
  where() { return { ride: this.ride, over: this.over.size }; }
}
