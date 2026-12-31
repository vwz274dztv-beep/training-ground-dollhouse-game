// The bag: what you bought and use outside. Bike, skis, kite, umbrella, lamp, puppy, food to eat or to share, books and camera.
import { cockpit, roll } from './three/cars.ts';
import { Camera, whereAmI } from './snaps.ts';
import { Group, Mesh, MeshBasicMaterial, SphereGeometry, CircleGeometry, Vector3 } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { gear } from './three/metro.ts';
import { button, el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { CARS, eat, has, isCar, readBook, type CarId, ware, WARE_IDS, wear, WORN, type WareId } from './world/goods.ts';
import { passed, SUBJECTS } from './world/study.ts';
import type { Ride } from './world/visit.ts';

export class Bag {
  group = new Group();
  riding: '' | 'bike' | 'skate' | 'skis' | CarId = ''; private held: WareId | '' = ''; dog = false; private full = 0;
  private turn = 0; private was = 0; private seat = new Group(); private hand = new Group(); private pup = new Puppet(gear('puppy')); private clock = 0; private next = 0;
  private foam: { m: Mesh; t: number; dx: number; dz: number }[] = []; private glow = new Mesh(new CircleGeometry(3.2, 28).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0.32, depthWrite: false }));
  private string = new Mesh(new SphereGeometry(1, 4, 3), new MeshBasicMaterial({ color: '#ffffff' }));
  constructor(private g: Play, private w: Walk) { this.pup.g.visible = this.glow.visible = this.string.visible = false; this.group.add(this.seat, this.hand, this.pup.g, this.glow, this.string); }
  private get t() { return this.g.t; }
  get speed() { const safe = this.t.wear.includes('helmet'); return (this.riding === 'bike' ? (safe ? 2.1 : 1.35) : this.riding === 'skate' ? (safe ? 1.75 : 1.25) : this.riding === 'skis' ? 2 : isCar(this.riding) ? CARS[this.riding] : 1) * (this.full > 0 && !this.riding ? 1.25 : 1); }
  get y() { return (this.driving ? this.w.wheels.alt : 0) + this.low; }
  private get low() { return this.riding === 'bike' ? 0.34 : this.riding === 'skate' ? 0.06 : isCar(this.riding) ? cockpit(this.riding).y : -0.06; }
  get driving() { return isCar(this.riding); }
  /** A dog that is with you, or waits in the bag, smells a thief first. */
  get guarded() { return this.dog && has(this.t, 'puppy'); }
  /** After a good sleep or a good dinner. */
  fresh() { this.full = 90; }
  leave() { if (this.riding) this.stop(); }
  stop() { this.riding = ''; this.seat.clear(); this.g.folk.me.a.drive = null; this.g.folk.me.a.pose = 'stand'; sfx.land(); }

  page() {
    const t = this.t, page = el('page dreams bag'), sheet = el('sheet wide'), grid = el('grid'), list = WARE_IDS.filter((w) => has(t, w)), close = () => page.remove();
    sheet.append(el('', 'My bag', 'h1'));
    if (!list.length) grid.append(el('task', 'Still empty. In the big city there are shops for clothes, bikes, toys, books and more. Fly there from the airport!', 'p'));
    for (const w of list) {
      const q = ware(w), on = t.wear.includes(w) || this.riding === w || this.held === w || (w === 'puppy' && this.dog), done = q.use === 'book' && t.told.includes(w);
      const b = button('', q.name, () => { close(); this.use(w); }, `card ${on ? 'chosen' : ''}`), n = t.bag[w]!; b.append(this.g.picture(`gear${w}`, () => gear(w)), q.name, el('', q.use === 'eat' ? `${n} left` : on ? 'In use' : done ? 'Read' : { ride: 'Ride', hat: 'Put on', coat: 'Put on', specs: 'Put on', shoes: 'Put on', neck: 'Put on', wrist: 'Put on', arm: 'Put on', back: 'on the back', clip: 'Put on', ear: 'Put on', hold: 'Take', keep: w === 'camera' ? 'Take a picture' : 'Always with you', book: 'Read', friend: 'Walk together' }[q.use], 'small')); grid.append(b);
    }
    const foot = el('pair'); foot.append(wide('Close', close, 'sun')); sheet.append(grid, foot); page.append(sheet); this.g.layer.append(page);
  }
  private say(words: string) { this.g.say(this.g.folk.me.a, words); }
  private use(w: WareId) {
    const { t, g } = this, q = ware(w), out = g.place === 'walk', me = g.folk.me;
    if (WORN.includes(q.use)) { wear(t, w); g.dress(); sfx.dress(); g.keep(true); return; }
    if (q.use === 'book') { this.read(w); return; }
    if (!out) { this.say('I will use it outside, in the streets.'); return; }
    if (q.use === 'ride') {
      if (this.riding === w) { this.stop(); return; }
      if (this.w.lands.water.boat || this.w.lands.riding || this.w.worlds.riding) return;
      if (w === 'skis' && this.w.lands.land !== 'north') { this.say('Skis need snow. I will take them to the winter land.'); return; }
      if (isCar(w) && t.year.open.cars) { this.say(`The garage keeps my keys. First I pay the ${t.year.open.cars} coins that are open. My phone shows it under "My year".`); return; }
      if (isCar(w) && this.w.lands.land === 'north') { this.say('Too much snow for this car. It stays warm and dry.'); return; }
      this.w.free(); this.riding = w as 'bike'; this.seat.clear(); this.seat.add(gear(w, t.dye[w])); me.p.jump(3); sfx.whee();
      if (isCar(w)) this.say('Click! The seat belt first. Then I look left and right.'); else if (w !== 'skis' && !t.wear.includes('helmet')) this.say(has(t, 'helmet') ? 'First my helmet! It is in my bag. Without it I ride slowly.' : 'Without a helmet I ride slowly. The bike shop has one for 4 coins.');
      return;
    }
    if (q.use === 'hold') { this.held = this.held === w ? '' : w; this.hand.clear(); if (this.held) this.hand.add(gear(w)); sfx.lift(); return; }
    if (q.use === 'friend') { this.dog = !this.dog; this.pup.to(this.w.x, -0.1, this.w.z + 0.8, 0, true); this.pup.jump(4); sfx.giggle(); return; }
    if (w === 'camera') { this.photo(); return; }
    if (q.use === 'keep') { this.say(w === 'phone' ? 'My phone is ready. If somebody bothers me, I call the police.' : 'My bag is locked. Nobody can put a hand in it.'); return; }
    const near = this.w.friend();
    g.bubble.show(g.head(me.a), `${q.name}! What do I do with it?`, { choices: [wide('Eat it', () => { g.bubble.hide(); if (eat(t, w)) { this.full = 45; sfx.munch(); me.p.boing(6); g.keep(true); } }, near ? '' : 'sun'), wide(near ? `Share it with ${near.name}` : 'Share it', () => {
      if (!near) { this.say('Nobody is close. I will find somebody who is hungry.'); return; }
      if (!eat(t, w)) return; const key = `shared-${near.name}-${t.jobs}`, fresh = !t.told.includes(key); if (fresh) { t.told = [...t.told.filter((x) => !x.startsWith('shared-') || x.endsWith(`-${t.jobs}`)), key]; t.trust++; }
      sfx.munch(); near.a.pose = 'up'; g.later(1.4, () => { near.a.pose = 'stand'; }); g.money(true); g.keep(true); this.w.talk2(near.a, 'For me? You thought of me! That tastes twice as good.', [], near.name, fresh ? '1 more trust' : '');
    }, near ? 'sun' : '')] });
  }
  private read(w: WareId) {
    const t = this.t, s = ware(w).about!, was = passed(t, s), page = el('page bag'), sheet = el('sheet'), fresh = readBook(t, w); this.g.keep(true); sfx.lift();
    sheet.append(this.g.picture(`gear${w}`, () => gear(w)), el('', ware(w).name, 'h1'), el('', SUBJECTS[s].page, 'p'), el('task', fresh ? `That was one lesson of ${SUBJECTS[s].name}.${!was && passed(t, s) ? ' And now you have the certificate!' : ''}` : 'You know this book already. Reading it again is nice, too.', 'p'), wide('Close', () => page.remove(), 'sun')); if (!was && passed(t, s)) sfx.cheer(); this.g.money(); page.append(sheet); this.g.layer.append(page);
  }
  /** A picture of this moment. It is only shown, and never leaves the iPad. */
  photo() { new Camera(this.g, whereAmI(this.g)); }

  tick(dt: number, here: boolean) {
    const { w } = this, me = this.g.folk.me, p = me.p.g.position; this.clock += dt; this.full = Math.max(0, this.full - dt); this.group.visible = here; if (!here) return;
    if (this.riding === 'skis' && w.lands.land !== 'north') this.stop();
    this.seat.position.set(p.x, -0.12 + me.p.hop + (this.driving ? w.wheels.alt : 0), p.z); this.seat.rotation.order = 'YXZ'; this.seat.rotation.z = this.driving ? -w.wheels.q.slip * 0.16 : 0; this.seat.rotation.y = w.ry; const car = isCar(this.riding) ? this.riding : null, v = w.wheels.q.v; if (car) { const c = cockpit(car); this.turn += (Math.max(-1, Math.min(1, Math.atan2(Math.sin(w.ry - this.was), Math.cos(w.ry - this.was)) / Math.max(dt, 0.004) / 2.4)) - this.turn) * Math.min(1, dt * 9); me.a.drive = { x: c.x, z: c.z, turn: this.turn }; roll(this.seat.children[0], v * dt, this.turn * 0.5); } else if (me.a.drive) me.a.drive = null; this.was = w.ry;
    const h = this.held, s = Math.sin(w.ry), c = Math.cos(w.ry); this.hand.visible = !!h; this.glow.visible = h === 'torch' || h === 'lantern'; this.string.visible = h === 'kite';
    if (h === 'umbrella') { this.hand.position.set(p.x + c * 0.2, p.y + 1.0, p.z - s * 0.2); this.hand.rotation.set(0, w.ry, 0); }
    else if (h === 'kite') { const up = me.a.walking || this.riding ? 3.4 : 1.7, k = 1 - Math.exp(-dt * 2.2), q = this.hand.position; q.x += (p.x - s * 1.6 + 0.8 - q.x) * k; q.z += (p.z - c * 1.6 - q.z) * k; q.y += (up + Math.sin(this.clock * 2.4) * 0.2 - q.y) * k; if (q.distanceTo(p) > 9) q.set(p.x, 2, p.z); this.hand.rotation.set(0, 0, Math.sin(this.clock * 1.7) * 0.25); const a = new Vector3(p.x + c * 0.25, p.y + 0.6, p.z - s * 0.25), d = q.clone().sub(a); this.string.position.copy(a).addScaledVector(d, 0.5); this.string.scale.set(0.012, d.length() / 2, 0.012); this.string.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), d.normalize()); }
    else if (h) { this.hand.position.set(p.x + s * 0.34 + c * 0.24, p.y + (h === 'lantern' ? 0.55 : 0.8), p.z + c * 0.34 - s * 0.24); this.hand.rotation.set(h === 'torch' ? 1.2 : 0, w.ry, 0, 'YXZ'); this.glow.position.set(p.x + s * (h === 'torch' ? 2.4 : 0), -0.05, p.z + c * (h === 'torch' ? 2.4 : 0)); }
    if (h === 'bubbles' && (this.next -= dt) < 0 && this.foam.length < 24) { this.next = 0.22; const m = new Mesh(new SphereGeometry(0.07 + Math.random() * 0.1, 10, 8), new MeshBasicMaterial({ color: ['#cfeaff', '#ffd9ec', '#fff6c9'][this.foam.length % 3], transparent: true, opacity: 0.6 })); m.position.copy(this.hand.position).add(new Vector3(0, 0.4, 0)); this.group.add(m); this.foam.push({ m, t: 0, dx: Math.random() - 0.5, dz: Math.random() - 0.5 }); }
    for (const f of [...this.foam]) { f.t += dt; f.m.position.x += f.dx * dt; f.m.position.z += f.dz * dt; f.m.position.y += dt * 0.55; if (f.t > 3.4) { f.m.removeFromParent(); f.m.geometry.dispose(); (f.m.material as MeshBasicMaterial).dispose(); this.foam.splice(this.foam.indexOf(f), 1); } }
    this.pup.g.visible = this.guarded && !w.lands.water.boat; if (this.pup.g.visible) { this.pup.to(p.x - s * 1 + c * 0.6, -0.1, p.z - c * 1 - s * 0.6, w.ry); if (Math.hypot(this.pup.g.position.x - p.x, this.pup.g.position.z - p.z) > 8) this.pup.to(this.pup.x, -0.1, this.pup.z, w.ry, true); if ((me.a.walking || this.riding) && this.pup.hop < 0.01) this.pup.jump(1.7); this.pup.tick(dt); }
  }
  bark() { this.pup.jump(4); this.pup.boing(6); sfx.quack(); }
  get ride(): Ride { return this.riding; }
}
