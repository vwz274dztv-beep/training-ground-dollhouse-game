// Out in the streets: running about, meeting neighbours, football, and small stories. Play lends the world and the fingers.
import { motion } from './three/moves.ts';
import { Birthday } from './birthday.ts';
import { Jail } from './jail.ts';
import { Living } from './living.ts';
import { Streetlife } from './alive.ts';
import { Deeds } from './deeds.ts';
import { Estates } from './estates.ts';
import { Street } from './street.ts';
import { give, weak } from './world/life.ts';
import { feast } from './world/year.ts';
import { Games } from './games.ts';
import { Villa } from './villa.ts';
import { Box3, Group, Plane, Quaternion, Vector3 } from 'three';
import { Fun } from './fun.ts';
import { Market } from './market.ts';
import { Lands } from './lands.ts';
import { Bag } from './bag.ts';
import { Guard } from './guard.ts';
import { PLOT_AT } from './world/country.ts';
import { Phone } from './phone.ts';
import { Party } from './party.ts';
import { Patrol } from './patrol.ts';
import { Wheels } from './wheels.ts';
import { YearEnd } from './yearend.ts';
import { Chapters } from './chapters.ts';
import { Ending } from './ending.ts';
import { Fame } from './fame.ts';
import { Sights } from './sights.ts';
import { Worlds } from './worlds.ts';
import { Zoo } from './zoo.ts';
import { Business } from './business.ts';
import { Duty } from './duty.ts';
import { Politics } from './politics.ts';
import { LONG, type Move } from './three/moves.ts';
import { Brains } from './brains.ts';
import { Puppet, type Place, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { SWAPPERS } from './society.ts';
import { item, sign } from './three/models.ts';
import { duck, green, purse } from './three/places.ts';
import { Person, type Dress } from './three/person.ts';
import { el, fly, ICON, button, wide } from './ui.ts';
import { bringCat, FOLK_IDS, givePurse, hiding, meet, NEIGHBOURS, pick, PURSE, purseLies, seek, strangerComes, takePurse, tell, wish, type FolkId } from './world/neighbours.ts';
import { tall } from './world/career.ts';
import type { Ride } from './world/visit.ts';
import { HIGH } from './world/palace.ts';
import type { Field_ } from './world/brain.ts';
import { DOORS, FAR_TRIPS, float, near, open, PITCH, POND, roomAt, landAt, isNew, LANDS, route, step, TRIPS, type Door, type Spot2 } from './world/streets.ts';

export const DRESS: Record<FolkId, Dress> = {
  kit: SWAPPERS[0], lou: SWAPPERS[1], sami: SWAPPERS[2], rosa: SWAPPERS[3],
  omar: { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#3a55b8', legs: '#2d2350' }, mina: { skin: '#f0c39a', hair: '#f0b429', style: 'long', top: '#b79bff', legs: '#ff7da0' },
  theo: { skin: '#e0a272', hair: '#4a2c1d', style: 'curly', top: '#8ccf58', legs: '#2d2350' }, joy: { skin: '#c98a5b', hair: '#e8e4ee', style: 'bun', top: '#ff9d4d', legs: '#8a5636' },
};
// The stranger looks like anybody else. It is what somebody asks that counts, not how they look.
const STRANGER: Dress = { skin: '#f0c39a', hair: '#7b4a2a', style: 'short', top: '#4fb0f0', legs: '#4b3a86' };
export const NAMES: Record<Door, string> = { home: 'My house', bakery: 'Bakery', market: 'Market', post: 'Post office', bank: 'Bank', hall: 'Town hall', park: 'Help in the park', school: 'School', film: 'Film studio', law: 'Police station', music: 'Music hall', sport: 'Sports club', arena: 'Arena', fight: 'Fight school', beauty: 'Beauty parlour', hotel: 'Grand hotel', dine: 'Restaurant Luna', paws: 'Animal clothes', teen: 'NOVA fashion', ski: 'Snow shop', books: 'Book shop', college: 'College', jobs: 'Job centre', clothes: 'Clothes shop', food: 'Supermarket', gadgets: 'Gadget shop', hospital: 'Hospital', tower: 'Airport tower', toys: 'Toy shop', office: 'Design office', eat: 'Restaurant', fire: 'Fire station', bikes: 'Bike shop', pets: 'Pets and vet', news: 'Town paper', lux: 'Maison Lumi', jewel: 'Golden Hour', cars: 'Velvet Motors' };
const RUN = 5.2, STROLL = 1.5;
interface Walker { id: FolkId; a: Person; p: Puppet; x: number; z: number; path: Spot2[]; wait: number; said: number; mark: Group }

/** A ball that turns around its middle, so it never sinks into the grass. */
function rolling() {
  const m = item('ball'), g = new Group(), spin = new Group(), b = new Box3().setFromObject(m), r = (b.max.y - b.min.y) / 2, mid = (b.max.y + b.min.y) / 2, axis = new Vector3(), q = new Quaternion(); m.position.y -= mid; spin.position.y = r; spin.add(m); g.add(spin);
  return { p: new Puppet(g), turn: (x: number, z: number) => { const far = Math.hypot(x, z); if (far > 1e-5) spin.quaternion.premultiply(q.setFromAxisAngle(axis.set(z / far, 0, -x / far), far / r)); } };
}
export class Walk {
  x: number; z: number; ry = 0.3;
  business: Business; politics: Politics; duty: Duty; fun: Fun; lands: Lands; sights: Sights; worlds: Worlds; zoo: Zoo; brains: Brains; villa: Villa; games: Games; bag: Bag; wheels: Wheels; yearend: YearEnd; jail: Jail; street: Street; private stalls: Market; estates: Estates; deeds: Deeds; alive: Streetlife; living: Living; birthday: Birthday; patrol: Patrol; party: Party; guard: Guard; phone: Phone; fame: Fame; chapters: Chapters; ending: Ending; private map_ = { x: 17, z: 9.4 };
  private group = new Group();
  private folk: Walker[] = [];
  private cat = new Puppet(item('cat', '#ff9d4d')); private purse = new Puppet(purse());
  private stranger = { a: new Person(STRANGER), p: null as unknown as Puppet, on: false };
  private ball = { ...rolling(), x: PITCH.x, z: PITCH.z, vx: 0, vz: 0, rest: 0 };
  private ducks = [0, 2.4, 4.2].map((a) => ({ p: new Puppet(duck()), a }));
  private path: Spot2[] = []; private goal: (() => void) | null = null;
  private stick: { id: number; x: number; y: number; dx: number; dy: number } | null = null;
  private pad = el('pad'); private knob = el('knob'); private act = el('act'); private doing = '';
  private keys = new Set<string>(); private talking: { x: number; z: number; w: Walker | null; soft?: boolean } | null = null; private hint = true;

  constructor(private g: Play) {
    [this.x, this.z] = open(g.t, ...g.t.walk) ? g.t.walk : near(g.t, ...g.t.walk);
    this.business = new Business(g, this); this.politics = new Politics(g, this); this.duty = new Duty(g, this); this.group.add(this.business.group, this.politics.group, this.duty.group); this.fun = new Fun(g, this); this.lands = new Lands(g, this); this.sights = new Sights(g, this); this.worlds = new Worlds(g, this); this.zoo = new Zoo(g, this); this.brains = new Brains(g, this); this.villa = new Villa(g, this); this.games = new Games(g, this); this.bag = new Bag(g, this); this.wheels = new Wheels(g, this); this.yearend = new YearEnd(g, this); this.living = new Living(g, this); this.jail = new Jail(g, this); this.group.add(this.jail.group); this.street = new Street(g, this); this.stalls = new Market(g, this); this.group.add(this.stalls.group); this.estates = new Estates(g, this); this.deeds = new Deeds(g, this); this.alive = new Streetlife(g, this); this.group.add(this.alive.group, this.street.group, this.estates.group); this.birthday = new Birthday(g, this); g.world.add(this.birthday.group); this.patrol = new Patrol(g, this); this.party = new Party(g, this); this.guard = new Guard(g, this); this.phone = new Phone(g, this); this.fame = new Fame(g, this); this.chapters = new Chapters(g, this); this.ending = new Ending(g, this); this.group.add(this.phone.group, this.fame.group, this.chapters.group, this.ending.group, green(), this.fun.group, this.lands.group, this.sights.group, this.worlds.group, this.zoo.group, this.villa.group, this.games.group, this.bag.group, this.guard.group, this.wheels.group, this.patrol.group, this.party.group);
    for (const a of [-1, 1]) { const m = item('goal'); m.scale.setScalar(1.7); m.position.set(PITCH.x + a * PITCH.w, -0.12, PITCH.z); m.rotation.y = -a * Math.PI / 2; this.group.add(m); }
    for (const id of FOLK_IDS) {
      const a = new Person(DRESS[id]), [x, z] = NEIGHBOURS[id].haunts[0], mark = new Group(), s = sign('!', 0.42, 0.5, '#ffc83d', '#3b2a4a'); mark.add(s); mark.position.y = 2.25; mark.visible = false; a.add(mark);
      this.folk.push({ id, a, p: new Puppet(a).to(x, -0.1, z, 0, true), x, z, path: [], wait: 1 + Math.random() * 4, said: 0, mark }); this.group.add(a);
    }
    this.stranger.p = new Puppet(this.stranger.a); this.stranger.a.visible = false;
    this.ball.p.g.scale.setScalar(1.3); this.ball.p.size = this.ball.p.want = 1.3;
    this.group.add(this.cat.g, this.purse.g, this.stranger.a, this.ball.p.g, ...this.ducks.map((d) => d.p.g));
    this.purse.to(PURSE[0], -0.06, PURSE[1], 0.4, true);
    this.pad.append(this.knob); this.pad.hidden = true; g.layer.append(this.pad, this.act);
    g.world.add(this.group);
    addEventListener('keydown', this.key); addEventListener('keyup', this.key);
  }
  dispose() { removeEventListener('keydown', this.key); removeEventListener('keyup', this.key); }
  private get t() { return this.g.t; }
  private get me() { return this.g.folk.me; }
  private get here() { return this.g.place === 'walk'; }
  private key = (e: KeyboardEvent) => {
    if (!this.here || document.querySelector('.page') || e.metaKey || e.ctrlKey) return;
    const k = { ArrowUp: 'u', w: 'u', ArrowDown: 'd', s: 'd', ArrowLeft: 'l', a: 'l', ArrowRight: 'r', d: 'r' }[e.key];
    if (k) { e.preventDefault(); if (e.type === 'keydown') this.keys.add(k); else this.keys.delete(k); }
    else if (e.type === 'keydown' && !e.repeat && (e.key === ' ' || e.key === 'Enter') && !(document.activeElement instanceof HTMLButtonElement)) (this.act.firstChild as HTMLElement | null)?.click();
  };

  // ---- coming and going
  view() { if (this.villa.design.on) return this.villa.design.view(); if (this.ending.on) return this.ending.view(); const all = this.g.together?.view() ?? this.g.camera?.view(); if (all) return all; const far = this.worlds.view(); if (far) return far; if (landAt(this.x, this.z) === 'hills' && this.villa.gaze > 0) return { x: this.x, y: 5.5, z: this.z, w: 24, h: 15, pitch: 0.02 }; if (landAt(this.x, this.z) === 'hills') return { x: this.x, y: (this.villa.on?.kind === 'slide' ? 1.6 : 1.4) + this.lifted, z: this.z, w: 16, h: 9.6, pitch: this.z > 411 && this.z < 426 ? 0.42 : 0.34 }; if (this.away) { const back = this.z > 422.5 && this.z < 430.6 && !!roomAt(this.t, this.x, 434); return { x: this.x, y: this.sights.y, z: this.z, w: this.sights.on?.kind === 'wheel' ? 21 : 17, h: this.sights.on?.kind === 'wheel' ? 13 : 10.5, pitch: back ? 1.02 : 0.3 }; } const back = this.z < 12.2 && this.z > 7.6 && !!roomAt(this.t, this.x, 15); return { x: this.x, y: 0.7, z: this.z, w: 15, h: 10, pitch: back ? 1.02 : 0.62 }; }
  leave(to: Place) {
    this.g.layer.querySelector('.moves')?.remove();
    this.g.camera?.close();
    this.ending.leave(); this.duty.leave(); this.jail.leave(); this.deeds.leave(); this.alive.leave();
    this.fun.leave(); this.lands.leave(); this.sights.leave(); this.worlds.leave(); this.villa.leave(); this.games.leave(); this.bag.leave(); this.guard.leave(); this.patrol.leave(); this.party.leave(); this.phone.leave(); for (const e of this.arrows) e.remove(); this.arrows = [];
    this.stick = null; this.keys.clear(); this.path = []; this.goal = null; this.talking = null; this.pad.hidden = true; this.act.replaceChildren(); this.doing = '';
    const from = this.g.place;
    if (to === 'walk' && from !== 'walk' && from !== 'town') [this.x, this.z] = DOORS[from];
    else if (this.here) this.save();
    this.me.a.walking = false; if (to === 'walk') this.ry = 0.3;
  }
  private mark() { this.t.walk = [Math.round(this.x * 100) / 100, Math.round(this.z * 100) / 100]; }
  /** In another land. */
  get away() { return landAt(this.x, this.z) !== 'town'; }
  arrive() { this.path = []; this.goal = null; this.talking = null; this.save(); (this.g.bar.children[1] as HTMLElement).hidden = (this.g.bar.children[3] as HTMLElement).hidden = (this.g.bar.children[4] as HTMLElement).hidden = this.away || !!this.g.visiting; }
  busyWith(a: Person) { return !this.g.bubble.e.hidden && this.speaker === a; }
  private speaker: Person | null = null;
  /** Anybody can say something here, with answers. */
  talk2(a: Person, words: string, r: [string, () => void][], name: string, small = '') { this.say(a, words, r, name, small); this.speaker = a; const { x, z } = a.position; if (a !== this.me.a) this.ry = Math.atan2(x - this.x, z - this.z); }
  /** The child says something to themself. The big button stays. */
  think(words: string) { this.say(this.me.a, words, [], '').soft = true; this.me.a.speak(0); if (/\?|maybe|wonder|hmm/i.test(words)) this.me.a.act('think'); }
  private save() { this.mark(); this.g.keep(); }
  /** Gets off whatever carries the child, before something new. */
  free() { this.fun.leave(); this.sights.leave(); this.worlds.leave(); this.villa.leave(); this.path = []; }
  /** Somebody close, to share with. */
  friend(): { name: string; a: Person; push?: (dx: number, dz: number) => void } | null { const f = this.folk.find((q) => Math.hypot(q.x - this.x, q.z - this.z) < 3); return f ? { name: NEIGHBOURS[f.id].name, a: f.a, push: (dx, dz) => { [f.x, f.z] = step(this.t, f.x, f.z, dx, dz); f.p.jump(3); f.p.boing(5); f.path = []; } } : this.estates.friend() ?? this.villa.friend() ?? this.lands.friend(); }
  /** What the map shows at once, and how far it goes. */
  private get edge() { const l = landAt(this.x, this.z); if (isNew(l)) { const { x0, x1 } = LANDS[l], m = (x0 + x1) / 2; if (l === 'country') return { x: [1240, 1520], z: [430, 612], s: 60 }; if (l === 'abroad') return { x: [1645, 1659], z: [414, 424], s: 14 }; return { x: [Math.min(m, x0 + 25), Math.max(m, x1 - 25)], z: l === 'station' ? [414, 420] : [413, 430], s: 26 }; } return l === 'north' ? { x: [-37, 23], z: [413, 432], s: 34 } : l === 'city' ? { x: [107, 197], z: [413, 434], s: 34 } : l === 'hills' ? { x: [284, 420], z: [413, 512], s: 34 } : { x: [-42, 114], z: [9.4, 33], s: 34 }; }
  /** On the map you see yourself, a little bigger. */
  map() {
    const land = landAt(this.x, this.z), e = this.edge, low = (e.z[0] + e.z[1]) / 2;
    if (land !== 'town') for (const d of Object.keys(DOORS) as Door[]) if (landAt(...DOORS[d]) === land) { const p = wide(NAMES[d], () => this.g.enter(d), 'place'); this.g.layer.append(p); this.g.pins.push({ e: p, at: new Vector3(DOORS[d][0], 3.9, DOORS[d][1] - 4.4) }); }
    for (const [name, at] of Object.entries(land === 'town' ? TRIPS : FAR_TRIPS[land])) { const e = wide(name, () => { [this.x, this.z] = at; this.g.go('walk'); this.g.frameView(true); }, 'place'); this.g.layer.append(e); this.g.pins.push({ e, at: new Vector3(at[0], 1.6, at[1]) }); }
    if (land === 'country') { const e = wide('Home to Our Town', () => { this.g.go('walk'); this.worlds.farm?.home(); }, 'place sun'); this.g.layer.append(e); this.g.pins.push({ e, at: new Vector3(1208, 1.6, 440) }); }
    for (const [name, way, side] of [['Look left', -1, 'west'], ['Look right', 1, 'east'], [land === 'town' ? 'Look at the sea' : 'Look down', 0, 'south']] as const) { const b = button(ICON.next, name, () => { if (way) this.map_.x += way * e.s; else if (land === 'hills') this.map_.z = this.map_.z > e.z[1] - 6 ? e.z[0] : Math.min(e.z[1], this.map_.z + 33); else this.map_.z = this.map_.z > low ? e.z[0] + (land === 'town' ? 4.6 : 0) : e.z[1]; this.pan(0, 0); this.g.stage.follow(this.map_.x, this.map_.z, 0.8); this.turns(); sfx.lift(); }, `arrow sun ${side}`); this.act.parentElement!.append(b); this.arrows.push(b); } this.turns();
    const b = wide('Walk around', () => this.g.go('walk'), 'sun'); this.act.replaceChildren(b); this.g.pins.push({ e: this.tag(), at: this.me.p.g.position });
  }
  private arrows: HTMLElement[] = [];
  private turns() { const q = this.edge; this.arrows.forEach((e, i) => { if (i < 2) e.hidden = i ? this.map_.x > q.x[1] - 1 : this.map_.x < q.x[0] + 1; else e.classList.toggle('up', this.map_.z > (q.z[1] - q.z[0] > 60 ? q.z[1] - 6 : (q.z[0] + q.z[1]) / 2)); }); }
  /** The map starts where you are, and a finger moves it. */
  mapView(fresh: boolean) { if (fresh) this.map_ = { x: this.away || this.x < -13.5 ? this.x : Math.max(17, this.x), z: this.away ? (landAt(this.x, this.z) === 'country' || this.z > 450 ? this.z : this.z > 429 ? 432 : 415) : this.z > 36 ? 33 : 14 }; this.pan(0, 0); const wide_ = landAt(this.x, this.z) === 'country' ? 1.8 : 1; return { ...this.map_, y: 0, w: 54 * wide_, h: 35 * wide_, pitch: 0.8 }; }
  pan(dx: number, dy: number) {
    const q = this.edge, k = 54 / Math.max(300, this.g.stage.w), m = this.map_; m.x = Math.max(q.x[0], Math.min(q.x[1], m.x - dx * k)); m.z = Math.max(q.z[0], Math.min(q.z[1], m.z - dy * k * 1.4)); if (dx || dy) { this.turns(); this.g.stage.follow(m.x, m.z, 0.8); } }
  private tag() { const e = el('you', 'You'); this.g.layer.append(e); return e; }
  /** Puts the child down somewhere in the streets, for example next to a friend. */
  stand(x: number, z: number) { if (this.here) this.leave('walk'); [this.x, this.z] = near(this.t, x + 1.1, z > 42 && z < 200 ? 42 : z + 0.4); this.g.go('walk'); this.g.frameView(true); this.arrive(); }
  get ride(): Ride { return this.lands.water.boat ?? (this.worlds.farm?.stable.on ? this.worlds.farm.stable.on.id : this.lands.riding ? 'deer' : this.fun.riding ? 'scooter' : this.bag.ride); }
  enter() {
    if (!this.lands.water.boat && !open(this.t, this.x, this.z)) [this.x, this.z] = near(this.t, this.x, this.z);
    this.pad.hidden = false; this.rest();
    if (this.g.visiting) this.hint = false;
    if (this.hint && !this.t.met.length) this.g.later(0.8, () => { if (this.here && !this.t.met.length && this.g.bubble.e.hidden) this.say(this.me.a, 'Drag to run. Tap to walk there. Go and say hi to somebody!', [], '').soft = true; });
    else if (this.hint && !this.t.dream && this.chapters.has(3)) this.g.later(1, () => { if (this.here && !document.querySelector('.page')) this.g.careers.dreams(); });
    this.hint = false;
  }
  /** The floor of the villa on which the child stands, in metres above the grass. */
  private get lifted() { return landAt(this.x, this.z) === 'hills' ? this.t.palace.at * HIGH : 0; }
  /** How high the feet are: on grass, in the pool, or in the sea. */
  private get level() { if (isNew(landAt(this.x, this.z))) return this.worlds.y; return landAt(this.x, this.z) === 'hills' ? this.villa.y : this.fun.y; }
  get sits() { return this.ending.on || this.lands.sits || this.lands.busy || !!this.villa.on || this.villa.design.on || this.villa.design.climbing || !!this.sights.on || !!this.fun.on || this.worlds.busy || this.worlds.riding; }
  /** True when the streets decide where the child stands. */
  sync(now: boolean) {
    if (!this.here && this.g.place !== 'town') return false;
    if (this.fun.on || (this.here && (this.sights.on || this.villa.on || this.villa.design.climbing || this.worlds.on))) return true;
    const { p, a } = this.me; a.visible = true; p.rx = 0; p.want = tall(this.t.age) * (this.here ? 1 : 1.9); if (a.pose === 'sit' || a.pose === 'lie') a.pose = 'stand';
    p.to(this.x, this.lands.sits ? this.lands.y : this.bag.riding ? this.bag.y : this.level, this.z, this.ry, now || Math.hypot(p.g.position.x - this.x, p.g.position.z - this.z) > 3);
    return true;
  }

  // ---- fingers
  down(id: number, x: number, y: number) { if (this.villa.design.on) { this.villa.design.down(id, x, y); return; } if (!this.stick) this.stick = { id, x, y, dx: 0, dy: 0 }; }
  move(id: number, x: number, y: number) {
    if (this.villa.design.on) { this.villa.design.move(id, x, y); return true; }
    const s = this.stick;
    if (!s || s.id !== id) return false;
    const dx = x - s.x, dy = y - s.y, l = Math.hypot(dx, dy);
    if (l < 12 && !s.dx && !s.dy) return true;
    this.path = []; this.goal = null;
    const k = Math.min(1, l / 58) / Math.max(1, l); s.dx = dx * k; s.dy = dy * k;
    if (l > 90) { s.x = x - (dx / l) * 90; s.y = y - (dy / l) * 90; } // the ring comes along
    return true;
  }
  up(id: number) { if (this.villa.design.on) { this.villa.design.up(id); return; } if (this.stick?.id === id) { this.stick = null; this.rest(); this.save(); } }
  /** Where the finger or the keys push. */
  get push() { const k = (n: string) => Number(this.keys.has(n)); return this.keys.size ? { dx: k('r') - k('l'), dz: k('d') - k('u'), keys: true } : { dx: this.stick?.dx ?? 0, dz: this.stick?.dy ?? 0, keys: false }; }
  private rest() { this.pad.style.transform = ''; this.pad.classList.remove('on'); this.knob.style.transform = ''; }
  tap(x: number, y: number) {
    if (this.villa.design.on) { this.villa.design.tap(x, y); return; }
    const who = this.folk.find((f) => f.a === this.g.stage.pick(this.folk.map((q) => q.a), x, y, 30));
    if (who) { this.go2([who.x, who.z], () => this.talk(who)); return; }
    if (this.g.stage.pick([this.me.a], x, y, 0)) { this.me.p.jump(4); sfx.giggle(); this.moves(); return; }
    const at = this.g.stage.on(new Plane(new Vector3(0, 1, 0), -this.lifted), x, y);
    if (!at) return;
    // A wall or a roof was tapped: walk to that door.
    const up = [0, 1, 2, 3].map((h) => this.g.stage.on(new Plane(new Vector3(0, 1, 0), -h), x, y)).find((q) => q && roomAt(this.t, q.x, q.z)), door = up && roomAt(this.t, up.x, up.z);
    this.go2(door ? DOORS[door] : [at.x, at.z], null);
  }
  /** Everything the body can do, in one row. A tap on yourself opens it. */
  moves() {
    const old = this.g.layer.querySelector('.moves'); if (old) { old.remove(); return; } const box = el('moves'), run = (m: Move) => { this.me.a.act(m); if (m === 'dance' || m === 'sing' || m === 'air' || m === 'drum') sfx.tune(); else if (m === 'laugh') sfx.giggle(); else if (m === 'cheer' || m === 'clap') sfx.cheer(); else sfx.lift(); if (m === 'dance' || m === 'robot') for (let i = 0; i < 4; i++) this.g.later(i * LONG[m] / 4, () => { if (!this.me.a.walking) this.me.p.jump(1.6); }); give(this.t, 'fun', 3); };
    for (const [m, n] of [['wave', 'Wave'], ['dance', 'Dance'], ['robot', 'Robot'], ['sing', 'Sing'], ['air', 'Air guitar'], ['drum', 'Drum'], ['clap', 'Clap'], ['cheer', 'Cheer'], ['laugh', 'Laugh'], ['flex', 'Strong!'], ['stretch', 'Stretch'], ['bow', 'Bow'], ['salute', 'Salute'], ['think', 'Think'], ['shrug', 'No idea']] as [Move, string][]) box.append(wide(n, () => run(m)));
    const spin = wide('Spin', () => { let n = 0; const go = () => { if (n++ > 24 || this.me.a.walking) return; this.ry += Math.PI / 6; this.me.p.to(this.x, this.level, this.z, this.ry); requestAnimationFrame(go); }; go(); sfx.whee(); }); box.append(spin, button(ICON.close, 'Close', () => box.remove(), 'shut')); this.g.layer.append(box);
  }
  go2(to: Spot2, then: (() => void) | null) { this.path = this.lands.water.boat ? [float(to[0], to[1], 0, 0)] : route(this.t, [this.x, this.z], to); this.goal = then; if (!this.path.length && then) then(); }

  // ---- every frame
  tick(dt: number) {
    this.chapters.tick(dt);
    const out = this.here || this.g.place === 'town';
    this.group.visible = out;
    if (!out) return;
    const t = this.t, still = !this.g.bubble.e.hidden && !!this.talking;
    if (this.here) this.stroll(dt);
    for (const f of this.folk) {
      const d = Math.hypot(this.x - f.x, this.z - f.z), mine = this.talking?.w === f && still;
      f.a.visible = !this.ending.on; f.mark.visible = wish(t, f.id) && !mine; f.mark.rotation.y = -f.a.rotation.y;
      if (f.id === 'theo' && !mine) this.keeper(f, dt);
      else if (mine || (this.here && d < 2.4)) { f.a.walking = false; f.p.ry = Math.atan2(this.x - f.x, this.z - f.z); }
      else this.wander(f, dt);
      f.p.to(f.x, -0.1, f.z, f.p.ry); f.p.tick(dt); f.a.tick(dt);
    }
    if (this.here) this.kick(dt);
    if (!this.away) { this.fun.tick(dt, this.here); this.stalls.tick(dt, this.here); } else this.stalls.group.visible = false; this.lands.tick(dt, this.here);
    if (this.bag.riding && (this.lands.sits || this.fun.riding || this.fun.on || this.sights.on || this.worlds.busy || this.worlds.riding)) this.bag.stop();
    const land = landAt(this.x, this.z); if (land === 'north' || land === 'city') this.sights.tick(dt, land); this.worlds.tick(dt, this.here); this.zoo.tick(dt, this.here); this.villa.tick(dt, this.here); this.games.tick(dt, this.here); this.bag.tick(dt, this.here); this.wheels.tick(dt); this.patrol.tick(dt, this.here); this.party.tick(dt, this.here); this.yearend.tick(dt, this.here); this.living.tick(dt, this.here); this.jail.tick(dt, this.here); this.street.tick(dt, this.here); this.estates.tick(dt, this.here); this.business.tick(dt, this.here); this.politics.tick(dt, this.here); this.duty.tick(dt, this.here); this.deeds.tick(this.here); this.alive.tick(dt, this.here); this.birthday.tick(dt, this.here); this.guard.tick(dt, this.here, !this.g.visiting && this.g.hooks.thieves() && !this.lands.sits && !this.lands.busy && !this.lands.chasing && !this.fun.on && !this.sights.on && !this.villa.on && land !== 'hills' && !isNew(land) && !this.games.busy && !this.phone.busy && !this.jail.chased && !this.stranger.on); this.phone.tick(dt, this.here); this.fame.tick(dt, this.here && !this.jail.chased);
    for (const d of this.ducks) { d.a += dt * 0.22; d.p.to(POND.x + Math.sin(d.a) * 1.9, -0.08, POND.z + Math.cos(d.a) * 1.7, d.a + Math.PI / 2); d.p.tick(dt); }
    // Pip hides, or comes along behind you.
    const h = hiding(t), along = t.told.includes('cat+'), mina = this.folk.find((f) => f.id === 'mina')!;
    this.cat.g.visible = !!h || along || t.told.includes('cat');
    if (h) this.cat.to(h[0], -0.1, h[1], 0.4, Math.hypot(this.cat.x - h[0], this.cat.z - h[1]) > 1);
    else { const [x, z, r] = along ? [this.x, this.z, this.ry] : [mina.x, mina.z, mina.p.ry], tx = x - Math.sin(r) * 0.95 + Math.cos(r) * 0.3, tz = z - Math.cos(r) * 0.95 - Math.sin(r) * 0.3; this.cat.to(tx, -0.1, tz, r); if (along && this.me.a.walking && this.cat.hop < 0.01) this.cat.jump(1.8); }
    this.cat.tick(dt); this.purse.g.visible = purseLies(t); this.purse.tick(dt);
    const s = this.stranger; s.a.visible = s.on; if (s.on) { s.p.tick(dt); s.a.tick(dt); }
    if (this.here) { this.look(); const v = this.view(); if (this.ending.on || this.g.together?.view() || this.g.camera || this.villa.design.on) this.g.stage.follow(v.x, v.z, v.pitch, v); else { const q = this.wheels.ahead, high = this.lifted || this.raised; this.raised = this.lifted > 0; this.g.stage.follow(this.x + q.x, this.z + q.z - (still ? 2.3 : 0), v.pitch, high ? v : q.more ? { ...v, w: v.w + q.more, h: v.h + q.more * 0.6 } : v); } } // while talking, the bubble needs room above
  }
  private raised = false;
  private stroll(dt: number) {
    if (this.g.together?.still || this.g.camera) { this.stick = null; this.keys.clear(); this.path = []; this.goal = null; return; }
    if (this.jail.held) { this.stick = null; this.keys.clear(); this.path = []; this.goal = null; this.rest(); return; }
    if (this.ending.on) { this.stick = null; this.keys.clear(); this.path = []; this.goal = null; this.ending.tick(dt); return; }
    if (this.villa.swims && this.bag.riding) this.bag.stop(); const pull = this.keys.size || (this.stick && Math.hypot(this.stick.dx, this.stick.dy) > 0.5) || this.path.length;
    if (this.fun.on && pull && this.fun.on.kind !== 'slide') this.fun.off(); if (this.sights.on && pull && this.sights.on.kind === 'spring') this.sights.off(); if (this.villa.on && pull && this.villa.on.kind !== 'slide') this.villa.off();
    { const s = this.stick; if (s && this.worlds.racing && (s.dx || s.dy)) { const r = this.pad.offsetWidth / 2; this.pad.classList.add('on'); this.pad.style.transform = `translate(${s.x - r - this.pad.offsetLeft}px,${s.y - r - this.pad.offsetTop}px)`; this.knob.style.transform = `translate(${s.dx * 42}px,${s.dy * 42}px)`; } }
    if (this.fun.carry(dt) || this.sights.carry(dt) || this.worlds.carry(dt) || this.villa.carry(dt)) { this.path = []; this.mark(); return; }
    const s = this.stick, { a, p } = this.me; let dx = s?.dx ?? 0, dz = s?.dy ?? 0;
    if (s && (dx || dz)) { const r = this.pad.offsetWidth / 2; this.pad.classList.add('on'); this.pad.style.transform = `translate(${s.x - r - this.pad.offsetLeft}px,${s.y - r - this.pad.offsetTop}px)`; this.knob.style.transform = `translate(${dx * 42}px,${dz * 42}px)`; }
    if (this.keys.size) { const k = (n: string) => Number(this.keys.has(n)); dx = k('r') - k('l'); dz = k('d') - k('u'); const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; this.path = []; this.goal = null; }
    let speed = RUN * this.fun.speed * this.lands.speed * this.bag.speed * this.villa.speed * this.games.speed * this.worlds.speed * (!this.g.visiting && weak(this.t) && !this.bag.riding ? 0.72 : 1);
    if (!dx && !dz && this.path.length) {
      const [tx, tz] = this.path[0], d = Math.hypot(tx - this.x, tz - this.z);
      if (d < 0.14 || (this.goal && this.path.length === 1 && d < 1.3)) { this.path.shift(); if (!this.path.length) { const f = this.goal; this.goal = null; this.save(); f?.(); } }
      else { dx = (tx - this.x) / d; dz = (tz - this.z) / d; speed = Math.min(speed, d / Math.max(dt, 0.01)); }
    }
    const go = Math.hypot(dx, dz); let moved = 0;
    if (this.bag.driving) { if (this.path.length > 1 || (this.path.length && !this.goal)) { const [tx, tz] = this.path[0], d = Math.hypot(tx - this.x, tz - this.z); if (d < 2.2) this.path.shift(); const k = Math.min(1, 0.25 + d / 9); dx *= k; dz *= k; } moved = this.wheels.go(dx, dz, dt); if (!moved && this.path.length && Math.abs(this.wheels.q.v) < 0.2 && go) this.path = this.path.slice(1); }
    else if (go > 0.08) {
      // Small steps, so that a slow moment never jumps through a wall.
      const n = Math.ceil((go * speed * dt) / 0.12); for (let i = 0; i < n; i++) { const [x, z] = this.lands.water.boat ? float(this.x, this.z, (dx * speed * dt) / n, (dz * speed * dt) / n) : step(this.t, this.x, this.z, (dx * speed * dt) / n, (dz * speed * dt) / n); moved += Math.hypot(x - this.x, z - this.z); this.x = x; this.z = z; }
      // Neighbours step aside.
      for (const f of this.folk) { const ax = f.x - this.x, az = f.z - this.z, d = Math.hypot(ax, az); if (d < 0.75 && d > 0.01) [f.x, f.z] = step(this.t, f.x, f.z, (ax / d) * (0.75 - d), (az / d) * (0.75 - d)); }
      this.ry = Math.atan2(dx, dz); if (!moved && this.path.length) this.path = [];
    }
    if (moved) this.mark();
    a.walking = moved > 0 && !this.fun.riding && !this.bag.riding && !this.lands.water.boat; if (a.walking && a.pose !== 'stand' && p.hop < 0.05) a.pose = 'stand';
    p.to(this.x, this.lands.sits ? this.lands.y : this.bag.riding ? this.bag.y : this.level, this.z, this.ry); if (this.lands.sits) a.pose = this.lands.water.boat === 'board' ? 'stand' : 'sit'; else if (this.bag.riding === 'bike' || this.bag.driving) a.pose = 'sit';
    if (this.talking && Math.hypot(this.talking.x - this.x, this.talking.z - this.z) > 3.2) { this.g.bubble.hide(); this.talking = null; }
    if (strangerComes(this.t) && this.g.bubble.e.hidden && !this.stranger.on && !this.guard.busy && !this.jail.chased && !this.games.busy && a.walking && this.z > 4.5 && this.z < 12 && Math.random() < dt / 5) this.strange();
  }
  private wander(f: Walker, dt: number) {
    if (!f.path.length) { f.a.walking = false; if ((f.wait -= dt) < 0) { const h = NEIGHBOURS[f.id].haunts, q = h[Math.floor(Math.random() * h.length)]; f.path = route(this.t, [f.x, f.z], [q[0] + Math.random() - 0.5, q[1] + Math.random() - 0.5]); f.wait = 3 + Math.random() * 6; } return; }
    const [x, z] = f.path[0], d = Math.hypot(x - f.x, z - f.z), s = Math.min(d, STROLL * dt);
    if (d < 0.1) { f.path.shift(); return; }
    const [a, b] = step(this.t, f.x, f.z, ((x - f.x) / d) * s, ((z - f.z) / d) * s); if (a === f.x && b === f.z) f.path = [];
    f.a.walking = true; f.p.ry = Math.atan2(x - f.x, z - f.z); f.x = a; f.z = b;
  }
  /** Theo stays in the goal and follows the ball, not too fast. */
  private keeper(f: Walker, dt: number) {
    if (this.g.together?.referee) { f.x += (PITCH.x - f.x) * Math.min(1, dt * 3); f.z += (PITCH.z - PITCH.d - 0.9 - f.z) * Math.min(1, dt * 3); f.a.walking = Math.abs(f.x - PITCH.x) > 0.1; f.p.ry = 0; return; }
    const x = PITCH.x + PITCH.w - 0.6, z = Math.max(PITCH.z - 1.2, Math.min(PITCH.z + 1.2, this.ball.z)), d = z - f.z;
    f.x += (x - f.x) * Math.min(1, dt * 3); f.a.walking = Math.abs(d) > 0.08; if (f.a.walking) f.z += Math.sign(d) * Math.min(Math.abs(d), 1.5 * dt); f.p.ry = -Math.PI / 2;
  }
  private kick(dt: number) {
    const b = this.ball, { x, z, w, d } = PITCH, all = this.g.together;
    if (all) { // one ball for everybody in the visit
      const th = this.folk.find((f) => f.id === 'theo')!, up = () => { th.a.pose = 'up'; this.g.later(0.8, () => { th.a.pose = 'stand'; }); }, q = all.football(dt, this.me.a.walking, all.referee ? null : { x: th.x, z: th.z, up });
      b.vx = q.vx; b.vz = q.vz; b.x = q.x; b.z = q.z; b.p.to(q.x, -0.1, q.z, 0); b.turn(q.vx * dt, q.vz * dt); b.p.tick(dt); return;
    }
    if (b.rest > 0) { if ((b.rest -= dt) <= 0) { b.x = x; b.z = z; b.vx = b.vz = 0; b.p.hop = 1.6; b.p.to(x, -0.1, z, 0, true); } b.p.tick(dt); return; }
    const hit = (px: number, pz: number, near_: number, power: number) => { const dx = b.x - px, dz = b.z - pz, l = Math.hypot(dx, dz); if (l > near_ || l < 0.001) return false; b.vx = (dx / l) * power; b.vz = (dz / l) * power; b.x = px + (dx / l) * near_; b.z = pz + (dz / l) * near_; b.p.jump(2.4); sfx.bounce(); return true; };
    hit(this.x, this.z, 0.62, this.me.a.walking ? 8.5 : 2.5);
    const theo = this.folk.find((f) => f.id === 'theo')!; if (b.vx > 0 && hit(theo.x, theo.z, 0.55, 5)) { theo.a.pose = 'up'; this.g.later(0.8, () => { theo.a.pose = 'stand'; }); }
    const f = Math.exp(-1.1 * dt); b.x += b.vx * dt; b.z += b.vz * dt; b.vx *= f; b.vz *= f;
    if (Math.abs(b.x - x) > w && Math.abs(b.z - z) < 1.6) { b.rest = 1.6; sfx.whistle(); sfx.cheer(); this.me.p.jump(5); const p = el('shout', 'Goal!'); this.g.layer.append(p); setTimeout(() => p.remove(), 1500); return; }
    if (Math.abs(b.x - x) > w) { b.x = x + Math.sign(b.x - x) * w; b.vx *= -0.6; }
    if (Math.abs(b.z - z) > d) { b.z = z + Math.sign(b.z - z) * d; b.vz *= -0.6; }
    b.p.to(b.x, -0.1, b.z, 0); b.turn(b.vx * dt, b.vz * dt); b.p.tick(dt);
  }

  // ---- one big button for what is close
  private look() {
    let name = '', f = () => {}; const at = (p: Spot2, r: number) => Math.hypot(p[0] - this.x, p[1] - this.z) < r, t = this.t;
    if (this.g.bubble.e.hidden || !this.talking || this.talking.soft) {
      const h = hiding(t), who = this.folk.map((w) => ({ w, d: Math.hypot(w.x - this.x, w.z - this.z) })).sort((a, b) => a.d - b.d)[0];
      const door = (Object.keys(DOORS) as Door[]).find((d) => (!this.g.visiting || d === 'home') && at(DOORS[d], d === 'park' ? 2 : 1.7));
      const drop = this.phone.action(), help = this.guard.action(), hill = landAt(this.x, this.z) === 'hills', world = isNew(landAt(this.x, this.z)), play = this.games.action() ?? (world ? this.worlds.action() : hill ? this.business.action() ?? this.estates.action() ?? this.villa.action() : this.away ? this.sights.action() : this.lands.water.boat ? null : this.birthday.action() ?? this.politics.action() ?? this.stalls.action() ?? this.street.action() ?? this.party.action() ?? this.fun.action()), life = this.lands.action(), pond = Math.hypot(this.x - POND.x, this.z - POND.z) < POND.r + 1.3;
      const hearts = this.g.visiting ? null : this.fame.action(), game = this.games.busy ? this.games.action() : null;
      const law = this.jail.action() ?? this.duty.action(), live = this.alive.action();
      const shared = this.g.together?.action() ?? this.g.together?.hands();
      if (law) { name = law.name; f = law.f; }
      else if (shared) { name = shared.name; f = shared.f; }
      else if (help) { name = help.name; f = help.f; }
      else if (drop) { name = drop.name; f = drop.f; }
      else if (live && !game) { name = live.name; f = live.f; }
      else if (game) { name = game.name; f = game.f; }
      else if (this.fun.on || this.sights.on || this.villa.on || this.worlds.busy || this.worlds.riding) { name = play?.name ?? ''; f = play?.f ?? f; }
      else if (life && (this.lands.sits || life.name.startsWith('Stop'))) { name = life.name; f = life.f; }
      else if (hearts) { name = hearts.name; f = hearts.f; }
      else if (h && at(h, 2.4)) { name = 'Pick up Pip'; f = () => { pick(t); sfx.cheer(); this.g.keep(true); this.say(this.me.a, 'Meow! Pip comes with you. Mina will be so happy.', [], ''); }; }
      else if (purseLies(t) && at(PURSE, 1.9)) { name = 'Look at the purse'; f = () => this.found(); }
      else if (who.d < (life && !life.name.startsWith('Meet the fans') ? 0.9 : play || pond ? 1.3 : 2.2)) { name = t.met.includes(who.w.id) ? `Talk to ${NEIGHBOURS[who.w.id].name}` : 'Say hi'; f = () => this.talk(who.w); }
      else if (this.patrol.action()) { const c = this.patrol.action()!; name = c.name; f = c.f; }
      else if (life && !life.name.startsWith('Meet the fans') && !(door && !life.name.startsWith('Take'))) { name = life.name; f = life.f; }
      else if (play && !(door && this.fun.riding)) { name = play.name; f = () => { give(t, 'fun', 12); play.f(); }; }
      else if (door && t.needs.costume && feast(t) === 'halloween' && landAt(this.x, this.z) === 'town' && !this.g.visiting && !['home', 'park'].includes(door) && this.chapters.door(door) && !this.living.treated(door)) { name = 'Trick or treat!'; f = () => { const d = (Object.keys(DOORS) as Door[]).find((q) => at(DOORS[q], 1.9)); if (d) this.living.treat(d, d === 'beauty' ? 'Zuri' : d === 'bakery' ? 'The baker' : 'Somebody'); }; }
      else if (door) { name = !this.chapters.door(door) ? `Soon: ${NAMES[door]}` : door === 'park' ? NAMES.park : `Go in: ${this.g.visiting ? `${this.g.visiting}'s house` : door === 'home' && !t.jobs ? 'My land' : NAMES[door]}`; f = () => this.g.go(door); }
      else if (life) { name = life.name; f = life.f; }
      else if (pond) { name = 'Feed the ducks'; f = () => { sfx.quack(); for (const d of this.ducks) { d.p.jump(3 + Math.random()); d.p.boing(4); } }; }
      else { const pet = this.zoo.action(); if (pet) { name = pet.name; f = pet.f; } }
    }
    if (this.villa.design.on) name = ''; if (name === this.doing) return;
    this.doing = name; this.act.replaceChildren(...(name ? [wide(name, () => { this.path = []; this.me.a.act(motion(name)); f(); }, 'sun')] : []));
  }

  // ---- talking
  private say(who: Person, words: string, replies: [string, () => void][], name: string, small = '') {
    const now: NonNullable<Walk['talking']> = this.talking = { x: this.x, z: this.z, w: this.folk.find((f) => f.a === who) ?? null }; this.path = []; this.goal = null; who.speak(Math.min(6, 1.2 + words.length / 26));
    this.g.bubble.show(this.g.head(who), words, { who: name, small, tools: replies.length ? [] : [button(ICON.close, 'Okay', () => this.end(), 'plain')], choices: replies.length ? replies.map(([a, f]) => wide(a, () => { const m = motion(a); if (m !== 'shake' || who === this.me.a || !this.greet({ x: who.position.x, z: who.position.z, a: who })) this.me.a.act(m ?? 'talk'); f(); })) : undefined });
    return now;
  }
  private end() { this.g.bubble.hide(); this.talking = null; }
  private star() { sfx.cheer(); this.g.money(true); this.g.keep(true); }
  /** Goes close to somebody and shakes hands. Two who know each other well only wave. */
  greet(w: { x: number; z: number; a: Person }, far = 0.82, shake = true) {
    const d = Math.hypot(w.x - this.x, w.z - this.z); if (!shake || d > 3 || this.sits || this.bag.riding || this.fun.riding) return false; const s = d > 0.01 ? far / d : 0, x = w.x + (this.x - w.x) * s, z = w.z + (this.z - w.z) * s; [this.x, this.z] = this.next(x, z); this.ry = Math.atan2(w.x - this.x, w.z - this.z);
    this.g.later(0.3, () => { this.me.a.act('shake'); w.a.act('shake'); }); return true;
  }
  /** That spot, or where the child stands when a wall is in the way. */
  private next(x: number, z: number): [number, number] { const q = step(this.t, this.x, this.z, x - this.x, z - this.z); return [q[0], q[1]]; }
  private talk(w: Walker) {
    const t = this.t, n = NEIGHBOURS[w.id], first = meet(t, w.id), say = (words: string, r: [string, () => void][] = [], small = '') => this.say(w.a, words, r, n.name, small);
    w.path = []; sfx.giggle(); this.ry = Math.atan2(w.x - this.x, w.z - this.z); if (!this.greet(w, 0.82, first)) w.a.act('wave');
    const next = () => this.tale(w, say);
    if (first) { this.g.keep(true); say(n.hello, [['Nice to meet you!', next]], `You know ${t.met.length} of ${FOLK_IDS.length} neighbours now.`); } else next();
  }
  private tale(w: Walker, say: (words: string, r?: [string, () => void][], small?: string) => void) {
    const t = this.t, has = (s: string) => t.told.includes(s), n = NEIGHBOURS[w.id];
    if (w.id === 'mina' && has('cat+')) { bringCat(t); this.star(); say('Pip! There you are! You looked everywhere for us. Thank you, my friend.'); return; }
    if (w.id === 'mina' && has('cat?')) { say('Did you see Pip? An orange cat. Pip likes quiet corners at the edge of the town.'); return; }
    if (w.id === 'mina' && !has('cat')) { say('My cat Pip ran away, and I looked all morning. Can you help me?', [['Yes, I will look', () => { seek(t); this.g.keep(true); say('Thank you! Pip is orange, and likes quiet corners at the edge of the town.'); }], ['Not now', () => say('That is okay. Come back if you have time.')]]); return; }
    if (w.id === 'omar' && has('purse?')) { say('I lost my purse! It is red. The money is for food for my family.', [['Here it is!', () => { givePurse(t); this.star(); fly(this.g.layer, this.g.stage.point(w.a.position.clone().add(new Vector3(0, 1, 0))), this.g.purse, 2); say('You kept it safe for me! Not everybody does that. Please take 2 coins as a thank you.'); }]]); return; }
    if (w.id === 'omar' && has('purse-')) { say('I lost my purse. It is red. Now I cannot buy food for my family today.', [['I found it. I am sorry', () => { const { back } = givePurse(t); this.star(); say(back < 5 ? `You give me ${back} back, and you tell the truth. That was hard, and I am proud of you.` : 'You tell the truth, and that is hard. Thank you! Everybody can put a mistake right.'); }], ['Say nothing', () => say('Well, I will keep looking. Tell me if you hear something.')]]); return; }
    if (w.id === 'sami' && !has('alone')) { say('Some children play football over there. They said I cannot play, because I am new.', [['Play with me!', () => { tell(t, 'alone', true); this.star(); this.ball.rest = 0.01; say('Really? Let us go! You are my first friend here.'); w.path = route(t, [w.x, w.z], [PITCH.x - 2, PITCH.z]); w.wait = 30; }], ['How do you feel?', () => say('Sad. And a bit angry. But it is better now, because you asked.', [['Come, play with me!', () => { tell(t, 'alone', true); this.star(); say('Thank you! You are my first friend here.'); w.path = route(t, [w.x, w.z], [PITCH.x - 2, PITCH.z]); w.wait = 30; }]])]]); return; }
    const c = n.chats[w.said++ % n.chats.length], f = { kit: 'logic', lou: 'numbers', sami: 'world', rosa: 'numbers', omar: 'world', mina: 'nature', theo: 'numbers', joy: 'nature' }[w.id] as Field_;
    say(c.line, [...c.replies.map(([a, b]): [string, () => void] => [a, () => { sfx.lift(); say(b); }]), ['Ask me something!', () => { this.end(); this.brains.ask(f, null, n.name, DRESS[w.id]); }]]);
  }
  private found() {
    const t = this.t, after = (words: string) => { this.g.money(true); this.g.keep(true); this.say(this.me.a, words, [], ''); };
    this.say(this.me.a, 'A red purse with 5 coins in it! Nobody is looking. What do you do?', [
      ['Find the owner', () => { takePurse(t, false); sfx.lift(); after('Somebody misses it. Ask the neighbours. Look for the yellow sign!'); }],
      ['Keep the coins', () => { takePurse(t, true); sfx.dress(); after('5 coins more. But somebody in this town has 5 coins less now.'); }],
    ], '');
  }
  /** Nobody can be taken away in this game. Every answer ends safe, with a grown-up you know. */
  private strange() {
    const s = this.stranger, t = this.t, side = open(t, this.x + 1.5, this.z) ? 1.5 : -1.5; s.on = true; s.p.to(this.x + side * 2.6, -0.1, this.z, 0, true); s.p.to(this.x + side, -0.1, this.z, side > 0 ? -Math.PI / 2 : Math.PI / 2);
    const known = this.folk.find((f) => f.id !== 'theo' && t.met.includes(f.id) && f.id !== 'sami' && f.id !== 'mina') ?? this.folk.find((f) => f.id === 'omar')!, name = NEIGHBOURS[known.id].name;
    const end = (words: string, star: boolean) => { tell(t, 'stranger', star); s.on = false; [known.x, known.z] = near(t, this.x + side, this.z); known.path = []; known.p.to(known.x, -0.1, known.z, 0, true); if (star) this.star(); else { sfx.land(); this.g.keep(true); } this.say(known.a, words, [], name); };
    this.say(s.a, 'Hello! I have sweets in my car. Come with me, and tell nobody.', [
      ['No! I stay here', () => end('I heard you say no. Very good! You can always say no, walk away and tell a grown-up you trust.', true)],
      ['I ask a grown-up first', () => end('Asking first is very smart. Somebody who says "tell nobody" is not safe.', true)],
      ['Go along', () => end('Stop! I am here, and you are safe. Never go with somebody you do not know. Always ask your grown-up first.', false)],
    ], 'Somebody you do not know');
  }
  /** Only the tests use this. */
  where(what: string) {
    if (what === 'villa') return { ...this.villa.design.state, on2: this.villa.on?.kind ?? '' } as never; if (what.startsWith('villa:')) { const p = this.villa.body(what.slice(6)); return (p ? this.g.stage.point(p.g.position.clone().add(new Vector3(0, 0.3, 0))) : null) as never; }
    if (what.startsWith('voter:')) return this.politics.where(what) as never; if (what.startsWith('duty:')) return this.duty.where(what) as never; if (what.startsWith('firm:')) return this.business.where(what) as never;
    if (!what) return null; if (what.startsWith('alive:')) { this.alive.start(what.slice(6)); return null; } if (what === 'alive') return this.alive.where() as never; if (what === 'stable') return (this.worlds.farm?.stable.where() ?? null) as never; if (what === 'wheels') return { x: this.x, z: this.z, v: this.wheels.q.v, alt: this.wheels.alt, battery: this.wheels.battery }; if (what.startsWith('party:to')) { this.t.globe.at = what.slice(8) as never; return null; } if (what === 'patrol:on') { this.patrol.off = false; return null; } if (what === 'patrol') return this.patrol.where(); if (what.startsWith('plot:')) { const q = PLOT_AT[+what.slice(5)]; return { x: q[0], z: q[1] } as never; } if (what === 'film') return this.worlds.farm?.film.where() as never; if (what === 'party') return this.party.where() as never; const [k, v] = what.split(':'), f = this.folk.find((q) => q.id === v);
    if (k === 'folk') return { x: f!.x, z: f!.z };
    if (v === 'thief') return this.lands.robber;
    if (v === 'police') return { town: this.lands.police, country: this.worlds.police };
    if (v === 'rob' || v === 'help') { this.guard.start(v === 'rob' ? 'me' : 'other'); return this.guard.where; }
    if (v?.startsWith('close')) { this.villa.shield.start(Number(v.slice(5)) || 0); return this.villa.shield.at; } if (v === 'shield') return { stage: this.villa.shield.state, at: this.villa.shield.at, crew: this.villa.posts } as never;
    if (v === 'guard') return { ...this.guard.where, busy: this.guard.busy };
    if (v === 'gate' || v === 'dig' || v === 'seek') return this.games.where(v);
    if (v === 'pets') return this.zoo.posts as never; if (v === 'late') { this.worlds.late(); return null; } if (v === 'world') return this.worlds.where(); if (v === 'up') return { y: this.g.folk.me.p.g.position.y, fans: this.lands.stand.length }; if (v === 'drop') return this.phone.goal(); if (this.fame.where(v)) return this.fame.where(v);
    if (v === 'me') return { x: this.x, z: this.z };
    if (v === 'ball') return { x: this.ball.x, z: this.ball.z };
    const [x, z] = v.split(',').map(Number); if (this.here) { this.x = x; this.z = z; this.path = []; this.goal = null; this.lands.air(); } return { x, z };
  }
}
