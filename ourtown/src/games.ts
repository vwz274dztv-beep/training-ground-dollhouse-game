// Games out in the free world: the marathon, hide and seek, the hoop, and treasure on the beach. Nobody can lose, and you can stop any time.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { item, sign } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { chest, finder, flag, hoop, table, track } from './three/villa.ts';
import { el } from './ui.ts';
import type { Walk } from './walk.ts';
import { along, bury, CHEST, clue, COURSE, finish, gate, GATES_N, hide, HOOP, nth, SEEK, START, TREASURES, WATER_AT } from './world/rich.ts';
import { landAt, SEA, type Spot2 } from './world/streets.ts';

const KIDS: Dress[] = [{ skin: '#8a5636', hair: '#2d1b3d', style: 'bun', top: '#ffc83d', legs: '#3a55b8' }, { skin: '#f0c39a', hair: '#c25b2d', style: 'curly', top: '#4fb0f0', legs: '#2d2350' }, { skin: '#e0a272', hair: '#2d1b3d', style: 'short', top: '#ff7da0', legs: '#4b3a86' }];
const HOST: Dress = { skin: '#a86b43', hair: '#f0b429', style: 'bob', top: '#62c76b', legs: '#2d2350' }, RUNNERS: Dress[] = [...KIDS, HOST, { skin: '#f7d3b0', hair: '#4a2c1d', style: 'long', top: '#ff5d5d', legs: '#2d2350' }, { skin: '#8a5636', hair: '#7b61e0', style: 'hijab', top: '#1fae9b', legs: '#2d2350' }];
type Act = { name: string; f: () => void } | null;
export class Games {
  group = new Group();
  private race: { i: number; s: number; fresh: number; idle: number } | null = null; private men = RUNNERS.map((d) => { const a = new Person(d); a.visible = false; return { a, p: new Puppet(a), s: 0, v: 4 }; });
  private flag = new Puppet(flag()); private starter = new Person({ ...HOST, top: '#ff9d2e' });
  private seek: { spots: Spot2[]; found: boolean[]; next: number } | null = null; private kids = KIDS.map((d) => { const a = new Person(d); return { a, p: new Puppet(a) }; }); private host = new Person(HOST);
  private ball = new Puppet(item('ball', '#ff9d2e')); private shot: { t: number; x: number; z: number; ok: boolean } | null = null; private row = 0;
  private hunt: { at: Spot2; found: number } | null = null; private rod = finder(); private pill = el('you pill'); private dug = Math.floor(Math.random() * TREASURES.length); private clock = 0;
  constructor(private g: Play, private w: Walk) {
    const h = hoop(); h.position.set(HOOP[0], 0, HOOP[1]); const c = chest(); c.position.set(CHEST[0], 0, CHEST[1] - 0.1); this.group.add(track(), h, c, this.flag.g, this.starter, this.host, this.ball.g, this.rod, ...this.kids.map((k) => k.a), ...this.men.map((m) => m.a));
    for (const i of WATER_AT) { const q = gate(i), t = table(); t.position.set(q.x, 0, q.z + (q.z > 420 ? -1.3 : 1.3)); this.group.add(t); }
    const s = sign('MARATHON', 2.2, 0.55, '#e2466e', '#ffffff'); s.position.set(START[0], 3, START[1] - 1.2); this.group.add(s); this.starter.position.set(START[0] - 0.4, -0.1, START[1] - 1.5); this.host.position.set(SEEK[0], -0.1, SEEK[1] - 0.6);
    this.rod.visible = false; this.pill.hidden = true; g.layer.append(this.pill); this.ball.to(HOOP[0] + 1.4, -0.1, HOOP[1] + 3, 0, true); this.reset();
  }
  /** Running takes the whole street, so no thief and no stranger comes now. */
  get busy() { return !!this.race || !!this.seek || !!this.hunt; }
  get speed() { return this.race && this.race.fresh > 0 ? 1.18 : 1; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  private reset() { this.flag.to(START[0] + 1.6, 0, START[1], Math.PI / 2, true); for (const m of this.men) m.a.visible = false; this.kids.forEach((k, i) => { k.p.to(SEEK[0] - 1.6 + i * 1.6, -0.1, SEEK[1] - 1.4, 0, true); k.a.pose = 'stand'; }); this.pill.hidden = true; }
  leave() { if (this.busy) { this.race = this.seek = this.hunt = null; this.rod.visible = false; this.reset(); } this.pill.hidden = true; }
  private tell(words: string) { if (this.pill.textContent !== words) this.pill.textContent = words; this.pill.hidden = false; }

  action(): Act {
    const { g, w } = this, me = g.folk.me, land = landAt(w.x, w.z), easy = g.player.mode === 'easy';
    if (this.race) {
      const r = this.race; if (WATER_AT.some((i) => { const q = gate(i); return Math.hypot(q.x - w.x, q.z - w.z) < 3; }) && r.fresh < 4) return { name: 'Drink some water', f: () => { r.fresh = 9; sfx.drip(); me.p.jump(2.4); } };
      return r.idle > 2.5 ? { name: 'Stop running', f: () => { this.leave(); w.talk2(this.starter, 'Good that you listen to your body. The marathon is here tomorrow, too.', [], 'Coach Kipa'); } } : null;
    }
    if (this.seek) { const i = this.seek.spots.findIndex((p, k) => !this.seek!.found[k] && this.at([p[0], p[1] - 0.7], 2.1)); if (i >= 0) return { name: 'Found you!', f: () => this.found(i) }; }
    if (this.hunt) { if (this.at(this.hunt.at, 1.3)) return { name: 'Dig here', f: () => this.dig() }; if (this.at(CHEST, 1.6)) return { name: 'Put the finder back', f: () => { this.leave(); sfx.land(); } }; return null; }
    if (land === 'city' && this.at(START, 1.9)) return { name: 'Run the marathon', f: () => w.talk2(this.starter, easy ? 'Once around the big city! A real marathon is 42 kilometres. Follow the red gates, and drink water.' : 'Forty-two kilometres, once around the big city. Whoever starts slowly and drinks early runs best at the end. Half way is 21.', [['I am ready!', () => this.start()], ['Not today', () => g.bubble.hide()]], 'Coach Kipa', g.t.runs ? `You ran ${g.t.runs} already.` : 'Everybody who arrives gets a medal.') };
    if (land !== 'town') return null;
    if (this.at(SEEK, 1.7) && !this.seek) return { name: 'Play hide and seek', f: () => { g.bubble.hide(); w.free(); this.seek = { spots: hide(), found: [false, false, false], next: 3 }; this.seek.spots.forEach(([x, z], i) => { const k = this.kids[i]; k.p.to(x + 0.25, -0.1, z - 0.7, 0.2, true); k.a.pose = 'sit'; }); sfx.count(1); g.later(0.4, () => sfx.count(2)); g.later(0.8, () => sfx.count(3)); w.talk2(this.host, 'One, two, three, they are hidden! They sit behind trees, and they giggle when you come close.', [], 'Nika'); } };
    if (this.at([HOOP[0], HOOP[1] + 3], 2.6) && !this.shot) return { name: 'Throw at the hoop', f: () => { const d = Math.hypot(w.x - HOOP[0], w.z - HOOP[1] - 3); this.shot = { t: 0, x: w.x, z: w.z, ok: Math.random() < (d < 1.2 ? 0.8 : 0.5) }; w.ry = Math.atan2(HOOP[0] - w.x, HOOP[1] - w.z); me.a.pose = 'up'; me.p.jump(3); sfx.lift(); g.later(0.5, () => { me.a.pose = 'stand'; }); } };
    if (this.at(CHEST, 1.6)) return { name: 'Look for treasure', f: () => { w.free(); this.hunt = { at: bury(), found: 0 }; this.rod.visible = true; sfx.count(4); w.think(easy ? 'It beeps when I am close. Cold, warm, hot!' : 'It shows how far, and which way. North is up, to the houses. South is the sea.'); } };
    return null;
  }
  // ---- the marathon
  private start() {
    const { g, w } = this; g.bubble.hide(); w.bag.leave(); w.free(); [w.x, w.z] = [START[0], START[1]]; w.ry = Math.PI / 2; this.race = { i: 1, s: 0, fresh: 3, idle: 0 }; this.men.forEach((m, i) => { m.s = 1 + (i % 3) * 1.1; m.v = 4.1 + i * 0.16; m.a.visible = true; }); this.point(); sfx.whistle(); sfx.cheer(); this.shout('Go!');
  }
  private shout(s: string) { const p = el('shout', s); this.g.layer.append(p); setTimeout(() => p.remove(), 1500); }
  private point() { const q = gate(this.race!.i); this.flag.to(q.x, 0, q.z, q.ry, true); this.flag.jump(2); }
  private run(dt: number) {
    const r = this.race!, { g, w } = this, q = gate(r.i), d = Math.hypot(q.x - w.x, q.z - w.z), me = g.folk.me; r.fresh = Math.max(0, r.fresh - dt); r.idle = me.a.walking ? 0 : r.idle + dt; if (w.bag.riding) { w.bag.leave(); w.think('On my own feet! That is the whole idea.'); }
    if (landAt(w.x, w.z) !== 'city') { this.leave(); return; }
    r.s = Math.max(0, (COURSE * r.i) / GATES_N - Math.min(COURSE / GATES_N, d));
    if (d < 4.2) { sfx.count(1 + (r.i % 7)); if (r.i === GATES_N) { this.end(); return; } if (r.i === GATES_N / 2) this.shout('Half way!'); r.i++; this.point(); }
    for (const [i, m] of this.men.entries()) {
      // The others wait a little when they are far ahead, and hurry when they are far behind. It stays a run together.
      const gap = m.s - r.s, v = m.v * (gap > 9 ? 0.55 : gap < -7 ? 1.3 : 1) + Math.sin(this.clock * 0.7 + i * 2) * 0.5; m.s = Math.min(COURSE - 0.5, m.s + v * dt); const p = along(m.s), side = (i % 3) * 0.6 - 0.6, x = p.x + Math.cos(p.ry) * side, z = p.z - Math.sin(p.ry) * side; m.p.to(x, -0.1, z, p.ry, Math.hypot(m.p.x - x, m.p.z - z) > 6); m.a.walking = true; m.p.tick(dt); m.a.tick(dt);
    }
    this.tell(`Kilometre ${Math.round((r.s / COURSE) * 42)} of 42${r.fresh > 4 ? ' · fresh!' : ''}`);
  }
  private end() {
    const { g, w } = this, r = this.race!, place = 1 + this.men.filter((m) => m.s > r.s + 1).length, { first } = finish(g.t); this.race = null; this.pill.hidden = true; sfx.cheer(); g.money(true); g.keep(true); const me = g.folk.me; me.p.jump(6); me.a.pose = 'up'; g.later(2, () => { me.a.pose = 'stand'; }); this.shout('42!');
    g.later(1.2, () => { this.reset(); w.talk2(this.starter, `${place === 1 ? 'First! And still smiling.' : `You arrived as number ${nth(place)}, on your own two feet.`} Here is your medal. Everybody who runs to the end has won against the voice that says stop.`, [], 'Coach Kipa', `${first ? 'Your first medal: 1 star · ' : ''}3 coins · 2 more fame`); });
  }
  // ---- hide and seek
  private found(i: number) {
    const s = this.seek!, k = this.kids[i]; s.found[i] = true; k.a.pose = 'up'; k.p.jump(5); sfx.giggle(); this.g.later(1, () => { k.a.pose = 'stand'; k.p.to(SEEK[0] - 1.6 + i * 1.6, -0.1, SEEK[1] - 1.4, 0, true); });
    if (s.found.every(Boolean)) { this.seek = null; this.pill.hidden = true; const t = this.g.t; sfx.cheer(); if (!t.told.includes('seek')) { t.told.push('seek'); t.stars++; this.g.money(true); } this.g.keep(true); this.shout('All found!'); }
  }
  // ---- treasure
  private dig() {
    const h = this.hunt!, { g } = this, t = g.t, x = TREASURES[this.dug++ % TREASURES.length]; h.found++; g.folk.me.p.boing(8); sfx.land(); t.coins += x.coins; if (h.found === 3 && !t.told.includes('digger')) { t.told.push('digger'); t.stars++; } g.money(true); g.keep(true); sfx.count(6);
    this.w.think(x.say + (x.coins ? ` ${x.coins} ${x.coins === 1 ? 'coin' : 'coins'}!` : '')); let n = bury(); for (let i = 0; i < 9 && Math.hypot(n[0] - h.at[0], n[1] - h.at[1]) < 9; i++) n = bury(); h.at = n;
  }
  /** Only the tests use this. */
  where(what: string) { const at = (p?: Spot2) => (p ? { x: p[0], z: p[1] } : null); if (what === 'gate') return this.race && gate(this.race.i); if (what === 'dig') return at(this.hunt?.at); return at(this.seek?.spots.find((_, i) => !this.seek!.found[i])); }
  tick(dt: number, here: boolean) {
    this.clock += dt; if (!here) return; const { w } = this, land = landAt(w.x, w.z), p = this.g.folk.me.p;
    if (this.race) this.run(dt); this.flag.tick(dt);
    if (land === 'city') { if (Math.hypot(w.x - START[0], w.z - START[1]) < 20) this.starter.tick(dt); return; }
    if (land !== 'town') { if (this.seek || this.hunt) this.leave(); return; }
    this.host.tick(dt); for (const k of this.kids) { k.p.tick(dt); k.a.tick(dt); }
    if (this.seek) { const s = this.seek, left = s.found.filter((f) => !f).length, d = Math.min(...s.spots.map((q, i) => (s.found[i] ? 99 : Math.hypot(q[0] - w.x, q[1] - w.z)))); this.tell(`${left} still hidden${d < 6 ? ' · somebody giggles!' : ''}`); if (d < 6 && (s.next -= dt) < 0) { s.next = 3; sfx.giggle(); } if (d > 60) this.leave(); }
    if (this.hunt) { if (w.z < 34 || w.z > SEA + 2) this.leave(); else { this.tell(clue(this.g.player.mode, [w.x, w.z], this.hunt.at)); const q = p.g.position; this.rod.position.set(q.x + Math.sin(w.ry) * 0.3 + Math.cos(w.ry) * 0.25, q.y, q.z + Math.cos(w.ry) * 0.3 - Math.sin(w.ry) * 0.25); this.rod.rotation.y = w.ry; const d = Math.hypot(this.hunt.at[0] - w.x, this.hunt.at[1] - w.z); if (Math.floor(this.clock * (d < 1.3 ? 3 : d < 4 ? 1.6 : 0.5)) !== Math.floor((this.clock - dt) * (d < 1.3 ? 3 : d < 4 ? 1.6 : 0.5))) sfx.count(d < 1.3 ? 7 : d < 4 ? 5 : 2); } }
    if (this.shot) {
      const s = this.shot; s.t += dt * 1.25; const k = Math.min(1, s.t), tx = HOOP[0] + (s.ok ? 0 : 0.42), tz = HOOP[1] + 0.05; this.ball.to(s.x + (tx - s.x) * k, 1 + (2.5 - 1) * k + Math.sin(k * Math.PI) * 1.3, s.z + (tz - s.z) * k, 0, true);
      if (s.t >= 1) { this.shot = null; this.ball.to(HOOP[0] + (s.ok ? 0.2 : 1.3), -0.1, HOOP[1] + (s.ok ? 0.7 : 1.6), 0); if (s.ok) { this.row++; sfx.cheer(); p.jump(5); this.shout(this.row > 1 ? `${this.row} in a row!` : 'In!'); } else { this.row = 0; sfx.bounce(); this.ball.jump(4); } }
    }
    this.ball.tick(dt);
  }
}
