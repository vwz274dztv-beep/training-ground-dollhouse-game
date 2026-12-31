// The flight from the inside: find your seat, belt on, up, the crew with food and drinks, the cockpit, and down again.
import { Group, type Object3D } from 'three';
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { note, sfx } from './sound/sound.ts';
import { board as table, cart, dish, outside, planeInside, quilt } from './three/cabin.ts';
import { Person, type Dress } from './three/person.ts';
import { landOf } from './three/venues.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { place } from './world/abroad.ts';
import { countryOf } from './world/airport.ts';
import { AISLE, BUSINESS, check, courses, DECKS, ECONOMY, seatOf, trolley, trolleyNote, type Course, type Trolley } from './world/cabin.ts';
import { give } from './world/life.ts';
import { TRIPS, type Land, type Spot2 } from './world/streets.ts';

type Act = { name: string; f: () => void } | null;
type Phase = 'find' | 'belt' | 'up' | 'cruise' | 'down';
type Crew = 'noor' | 'leila';
const U = { top: '#7b61e0', legs: '#2d2350' };
const CREW: Record<Crew, { name: string; home: Spot2; d: Dress }> = {
  noor: { name: 'Noor, cabin crew', home: [1909, AISLE], d: { ...U, skin: '#c98a5b', hair: '#1d1512', style: 'bun', form: 'f', pearls: true } },
  leila: { name: 'Leila, cabin crew', home: [1941.2, AISLE], d: { ...U, skin: '#8a5636', hair: '#1d1512', style: 'bun', form: 'f', pearls: true } },
};
/** The other guests: seat, look, and what they say. */
const GUESTS: { at: Spot2; d: Dress; name: string; says: string; bed?: true }[] = [
  { at: [ECONOMY[0], 405], name: 'Bruno', says: 'I always count the seconds until the wheels are off the ground. Today it was 31!', d: { skin: '#f0c39a', hair: '#c8481f', style: 'short', top: '#1fae9b', legs: '#3a3f55', form: 'm' } },
  { at: [ECONOMY[1], 405], name: 'Granny Sefi', says: 'I visit my grandchild, who is as old as you. Would you like a sweet for your ears?', d: { skin: '#a86b43', hair: '#e8e4ee', style: 'bun', top: '#e2466e', legs: '#5a3a55', form: 'f' } },
  { at: [ECONOMY[3], 405], name: 'Milo', says: 'I draw every cloud. This one is a duck, and that one is my teacher.', d: { skin: '#643a24', hair: '#1d1512', style: 'afro', top: '#ffb52e', legs: '#2d3a66', form: 'm' } },
  { at: [ECONOMY[4], 405], name: 'Ana', says: 'I play the cello. It has its own seat at home, but today it sleeps in the hold.', d: { skin: '#e0a272', hair: '#4a2c1d', style: 'long', top: '#4fb0f0', legs: '#3a3f55', form: 'f' } },
  { at: [ECONOMY[6], 405], name: 'Tomas', says: 'My first flight! My knees talk a lot, but my eyes are happy.', d: { skin: '#f7d3b0', hair: '#5a3a22', style: 'curls', top: '#8fd36a', legs: '#3a3f55', form: 'm' } },
  { at: [BUSINESS[1], 405.6], name: 'Doctor Imani', says: 'I operate on hearts, very small ones. Tonight I sleep, so that my hands are calm tomorrow.', bed: true, d: { skin: '#8a5636', hair: '#1d1512', style: 'braids', top: '#ffffff', legs: '#3d3470', form: 'f' } },
  { at: [BUSINESS[3], 405.6], name: 'Mr. Okada', says: 'I build bridges. From up here I can see three of mine!', d: { skin: '#f7d3b0', hair: '#8d93a8', style: 'short', top: '#2c2456', legs: '#2c2456', form: 'm' } },
];
const CLIMB = 8, SINK = 5.5;

export class Cabin {
  group = new Group(); on: { t: number; bed: boolean; look: number; eat: number } | null = null; phase: Phase | null = null; private p = 0; private clock = 0; private high = 0;
  private crew = new Map<Crew, { a: Person; to: Spot2 | null; then: (() => void) | null }>(); private pilots: Person[] = []; private guests: Person[] = [];
  private out = outside(); private cart = cart(); private inner = new Group(); private quilt = quilt(); private table = new Group(); private food: Object3D | null = null; private menu: Course[] = []; private n = -1; private served = false; private busy = false;
  private panel: HTMLElement | null = null; private pane: HTMLElement | null = null; private speed = 0;
  constructor(private g: Play, private w: Walk) {
    this.inner.add(planeInside(), this.cart, this.table, this.quilt); this.group.add(this.inner, this.out.ground, this.out.clouds, this.out.wing); this.table.scale.setScalar(1.35); this.quilt.visible = false; this.table.visible = false; this.out.wing.position.set(1919, -0.2, 401.2); this.cart.position.set(1908.4, -0.1, 407.5);
    for (const [id, c] of Object.entries(CREW) as [Crew, (typeof CREW)[Crew]][]) { const a = new Person(c.d); a.position.set(c.home[0], -0.1, c.home[1]); this.crew.set(id, { a, to: null, then: null }); this.inner.add(a); }
    for (const [x, z, d] of [[1948.1, 405.3, { skin: '#f0c39a', hair: '#e0b050', style: 'short', form: 'm' }], [1947.3, 407.2, { skin: '#a86b43', hair: '#2d1b3d', style: 'bun', form: 'f' }]] as const) { const a = new Person({ ...d, top: '#ffffff', legs: '#2d2350', hat: 'police' } as Dress); a.position.set(x, 0.12, z); a.rotation.y = Math.PI / 2; a.pose = 'sit'; a.busy = 'type'; this.pilots.push(a); this.inner.add(a); }
    for (const q of GUESTS) { const a = new Person(q.d); a.pose = q.bed ? 'lie' : 'sit'; a.rotation.order = 'YXZ'; a.rotation.y = Math.PI / 2; if (q.bed) { a.rotation.x = -1.45; a.position.set(q.at[0] + 1, 0.55, q.at[1]); } else a.position.set(q.at[0], 0.14, q.at[1]); this.guests.push(a); this.inner.add(a); }
  }
  private get t() { return this.g.t; } private get fly() { return this.t.globe.fly; } private get soft() { return this.fly?.cabin === 'business'; } private get mine(): Crew { return this.soft ? 'leila' : 'noor'; }
  private get seat(): Spot2 { return this.fly ? seatOf(this.fly) : [ECONOMY[2], 406]; }
  private get city() { const c = this.fly && countryOf(this.fly.to); return c ? place(c).city : this.fly?.to === 'town' ? 'Our Town' : landOf[(this.fly?.to ?? 'town') as Land]; }
  private get local() { const c = this.fly && countryOf(this.fly.to); return c ? place(c).food[0] : 'Little pancakes'; }
  /** Nobody sits where the child sits. */
  private taken(i: number) { const [x, z] = this.seat, q = GUESTS[i].at; return Math.abs(q[0] - x) < 0.5 && Math.abs(q[1] - z) < 0.5; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  private save(f = false) { this.g.money(f); this.g.keep(true); }
  private say(id: Crew, words: string, r: [string, () => void][] = []) { this.w.talk2(this.crew.get(id)!.a, words, r, CREW[id].name); }
  private bong(n = 1) { for (let i = 0; i < n; i++) { note(76, 'flute', i * 0.5); note(72, 'flute', i * 0.5 + 0.22); } }
  private send(id: Crew, to: Spot2 | null, then: (() => void) | null = null) { const c = this.crew.get(id)!; c.to = to; c.then = then; }

  view() {
    const s = this.g.stage, tall = s.h > s.w * 1.2, low = s.h < 500, k = tall ? 0.62 : 1, { x, z } = this.w;
    if (this.on) { const [a] = this.seat; return this.on.look > 0 ? { x: a + (low ? 5 : 0.7), y: tall ? 0.2 : low ? 1.4 : 0.6, z: 386, w: 17 * k, h: 11, pitch: 0.14 } : { x: a + (low ? 3.4 : 0.5), y: tall ? -0.4 : low ? 0.9 : 0.35, z: 406.4, w: (low ? 13 : 11) * k, h: low ? 5.4 : 7.4, pitch: 0.26 }; }
    return { x: Math.max(1906, Math.min(1945, x)), y: 1.2, z, w: 14 * k, h: 8.4, pitch: 0.32 };
  }

  // ---- coming on board
  board() { this.g.bubble.hide(); this.w.bag.leave(); this.w.bag.stop(); [this.w.x, this.w.z] = [DECKS.front[0], DECKS.front[1]]; this.w.ry = -Math.PI / 2; this.begin(); this.g.frameView(true); this.g.sync(true); this.w.arrive(); }
  private begin() {
    this.phase = 'find'; this.p = 0; this.high = 0; this.speed = 0; this.served = false; this.busy = false; this.n = -1; this.clear(); this.bong(); const m = this.mine; for (const id of ['noor', 'leila'] as Crew[]) { this.send(id, null); const h = CREW[id].home; this.crew.get(id)!.a.position.set(h[0], -0.1, h[1]); }
    this.say('leila', `Welcome on board! You fly to ${this.city}, seat ${this.fly!.seat}. ${m === 'leila' ? 'Your suite is right here, with a bed and a lamp.' : 'Go past the curtain, and follow the little lights on the floor.'}`, [['Walk to my seat', () => this.go()], ['I look around', () => this.g.bubble.hide()]]);
  }
  private go() { this.g.bubble.hide(); this.w.go2([this.seat[0], AISLE], () => { if (this.phase === 'find' || this.phase === 'cruise') this.sit(); }); }
  action(): Act {
    if (this.on || !this.phase) return null; if (this.at([this.seat[0], AISLE], 1.3)) return { name: `Sit down in seat ${this.fly?.seat ?? ''}`, f: () => this.sit() };
    if (this.at(DECKS.cockpit, 1.3)) return { name: 'Talk to Captain June', f: () => this.captain() }; if (this.at(DECKS.wash, 1.5)) return { name: 'Use the washroom', f: () => { sfx.drip(); give(this.t, 'wash', 25); this.save(); this.w.think('So small, and everything folds! The flush goes WHOOSH.'); } }; if (this.at(DECKS.galley, 1.6)) return { name: 'Help with the trolley', f: () => this.job(trolley(this.g.player.mode)) };
    for (const id of ['leila', 'noor'] as Crew[]) { const a = this.crew.get(id)!.a; if (this.at([a.position.x, a.position.z], 1.5)) return { name: `Talk to ${id === 'leila' ? 'Leila' : 'Noor'}`, f: () => this.chat(id) }; }
    const i = GUESTS.findIndex((q, n) => !this.taken(n) && Math.abs(q.at[0] - this.w.x) < 0.95); if (i >= 0) return { name: `Say hello to ${GUESTS[i].name}`, f: () => this.w.talk2(this.guests[i], GUESTS[i].says, [], GUESTS[i].name) }; return null;
  }
  private chat(id: Crew) { this.say(id, this.phase === 'find' ? 'We start when you sit. Can I show you the way?' : id === this.mine ? 'Sit down, and I bring you something nice.' : 'Enjoy the flight! The cockpit is in the front, and the kitchen is in the back.', [['Walk to my seat', () => this.go()], ...(this.phase === 'find' ? [['I want to get off', () => this.off()] as [string, () => void]] : [['How do you become cabin crew?', () => this.say(id, 'You learn first aid, swimming, languages, and how to open every door in ten seconds. Serving juice is the small part!')] as [string, () => void]])]); }
  /** Before the start you may still change your mind. The ticket stays good. */
  private off() { this.phase = null; this.leave(); this.g.bubble.hide(); if (this.w.chapters.land('airport')) { this.w.worlds.terminal(); return; } [this.w.x, this.w.z] = TRIPS.Airport; this.g.frameView(true); this.g.sync(true); this.w.arrive(); }

  // ---- in the seat
  private sit() {
    this.g.bubble.hide(); this.w.bag.leave(); this.on = { t: 0, bed: false, look: 0, eat: 0 }; sfx.land(); if (this.phase === 'find') this.phase = 'belt';
    if (this.phase === 'belt') { this.send(this.mine, [this.seat[0] + 2.4, AISLE]); this.show('Seat belt on, table up, and big ears! Your crew shows you the doors.', [['Click! Belt on', () => this.start(), 'sun']]); } else this.rest(this.soft ? 'My own little room in the sky.' : 'Back in my seat. The clouds are still there.');
  }
  private start() { if (this.phase !== 'belt') return; this.phase = 'up'; this.p = 0; this.bong(); sfx.whee(); this.send(this.mine, CREW[this.mine].home); this.show(`Captain June: "Next stop ${this.city}. Here we go!"`, [['Up to the clouds', () => { this.p = CLIMB; }]]); }
  /** The seat with all its buttons. */
  private rest(words: string) {
    if (!this.on) return; const o = this.on, soft = this.soft; this.show(words, [      [`Call ${soft ? 'Leila' : 'Noor'}`, () => this.call()], ['Look outside', () => { o.bed = false; o.look = 7; sfx.lift(); this.rest(['The clouds are below me! We fly 11 km high, and outside it is 50 degrees below zero.', 'I see the wing. It bends a little, and that is good: it is made to bend.', 'Down there is a tiny river. It glitters like a thread.'][Math.floor(this.clock) % 3]); }],
      ['Watch a film', () => { o.bed = false; this.g.devices.tv(); }], [o.bed ? 'Wake up' : soft ? 'Make it a bed' : 'Take a nap', () => { o.bed = !o.bed; o.look = 0; if (o.bed) { sfx.lift(); give(this.t, 'rest', soft ? 60 : 25); this.save(); } this.rest(o.bed ? (soft ? 'One button, and the seat is flat. Good night above the clouds!' : 'A little pillow, a little blanket. The engine hums like a big cat.') : 'Good morning! Are we there yet?'); }],
      ['Stand up', () => this.stand()], [`Land in ${this.city}`, () => this.land(), 'sun']]);
  }
  /** The nose at the glass: only the sky, the clouds and the wing. */
  private glass(on: boolean) { if (this.inner.visible === !on) return; this.inner.visible = !on; this.g.folk.me.a.visible = !on; this.pane?.remove(); this.pane = null; if (on) { this.pane = el('pane'); this.g.layer.prepend(this.pane); } }
  private stand() { this.leave(); this.w.think('My legs say thank you. Kitchen in the back, cockpit in the front!'); }
  private land() { if (!this.on || this.phase !== 'cruise') return; this.on.bed = false; this.on.look = 0; this.n = -1; this.clear(); this.phase = 'down'; this.p = 0; this.busy = false; this.bong(2); this.send(this.mine, CREW[this.mine].home); this.show('Belts on, please. My ears go pop, and the houses grow and grow!', [['Touch down', () => { this.p = SINK; }]]); }
  private done() { const f = this.fly; this.phase = null; this.leave(); if (!f) return; delete this.t.globe.fly; this.save(); const c = countryOf(f.to); if (c) this.w.worlds.desk.arrive(c); else this.w.lands.fly(f.to as Land, true); }

  // ---- the service
  private call() {
    if (!this.on) return; const o = this.on, id = this.mine; if (this.busy) { this.rest('She is on her way!'); return; } o.bed = false; o.look = 0; this.busy = true; this.bong(); this.n = -1;
    this.rest(this.soft ? 'Pling! Leila has heard the bell.' : 'Pling! The trolley rattles through the aisle.'); this.send(id, [this.seat[0] + (this.soft ? 1.1 : 1.3), 407.75], () => { if (!this.on || this.phase !== 'cruise') { this.end(); return; } if (this.on.bed) { this.end(); return; } this.on.look = 0; this.menu = courses(this.fly!.cabin, this.local); this.offer(0); });
  }
  private offer(n: number) {
    const c = this.menu[n], a = this.crew.get(this.mine)!.a; if (!c) { this.end(); this.rest(this.soft ? 'Five little courses! Leila folds the cloth and smiles.' : 'Full and happy! Noor takes the empty cup.'); return; } this.n = n; this.clear(); a.act('talk'); sfx.count(2);
    this.show(`${this.soft ? 'Leila' : 'Noor'}: "${c.ask}"`, [...c.of.map(([name, words, colour]): [string, () => void] => [name, () => { a.act('give'); this.g.folk.me.a.act('nod'); this.food = dish(c.dish, colour); this.table.add(this.food); this.table.visible = true; sfx.land(); const v = c.dish === 'cup' ? 'Drink it' : c.dish === 'towel' ? 'Wash my hands' : 'Eat it'; this.show('Thank you! That looks good.', [[v, () => this.enjoy(c, words), 'sun']]); }]), ['No, thank you', () => { if (n + 1 < this.menu.length) this.offer(n + 1); else { this.end(); this.rest('Maybe later. The bell is always there.'); } }]]);
  }
  private enjoy(c: Course, words: string) { if (!this.on) return; this.on.eat = 1.7; const me = this.g.folk.me; if (c.dish === 'towel') { me.a.act('wash'); sfx.drip(); give(this.t, 'wash', 20); } else { me.a.act('eat'); sfx.munch(); give(this.t, 'food', c.dish === 'cup' ? 8 : 18); } this.save(); const more = this.n + 1 < this.menu.length, next = this.n + 1; this.show(words, [[more ? 'What comes next?' : 'That was good!', () => this.offer(next), 'sun']]); }
  private end() { this.busy = false; this.n = -1; this.clear(); this.send(this.mine, CREW[this.mine].home); }
  private clear() { if (this.food) this.table.remove(this.food); this.food = null; this.table.visible = false; }

  // ---- the kitchen and the cockpit
  private job(o: Trolley, words = '', began = performance.now()) {
    document.querySelector('.page.world')?.remove(); const page = el('page world trips'), sheet = el('sheet wide'), list = el('loads'), step = this.g.player.mode === 'easy' ? [1] : [1, 5];
    for (const i of o.items) { const row = el('load'), put = (d: number) => () => { i.have = Math.max(0, Math.min(o.most, i.have + d)); sfx[d > 0 ? 'land' : 'lift'](); this.job(o, words, began); }; row.append(el('', i.name, 'b'), ...[...step].reverse().map((s) => { const b = wide(`−${s}`, put(-s)); b.setAttribute('aria-label', `${s} ${i.name} less`); return b; }), el('num', String(i.have)), ...step.map((s) => { const b = wide(`+${s}`, put(s)); b.setAttribute('aria-label', `${s} ${i.name} more`); return b; })); list.append(row); }
    const foot = el('pair'); foot.append(wide('Give a hint', () => { o.hints++; this.job(o, o.hint, began); }), wide('Roll it out!', () => { const wrong = check(o); if (wrong) { o.tries++; sfx.giggle(); this.job(o, wrong, began); return; } page.remove(); void keepNote(this.g.player, trolleyNote(o, Math.min(600, Math.round((performance.now() - began) / 1000)), this.g.player.mode)); if (!this.g.visiting) this.t.coins += 2; give(this.t, 'fun', 15); this.save(true); sfx.cheer(); this.g.folk.me.a.act('cheer'); this.w.think('Everybody has the right thing, and the whole row claps!' + (this.g.visiting ? '' : ' 2 coins as a thank-you from the crew.')); }, 'sun'));
    sheet.append(el('', 'The trolley', 'h1'), ...(words ? [el('said', words)] : []), el('', o.words, 'p'), list, foot, wide('Not now', () => page.remove())); page.append(sheet); this.g.layer.append(page);
  }
  private captain(words = 'Come in, come in! The autopilot steers, and we two watch it. We never eat the same meal, just in case.') {
    const a = this.pilots[1], again = (s: string) => this.captain(s); this.w.talk2(a, words, [['What are all the lights?', () => { sfx.count(6); again('Green means good. Yellow means: look at me. Red means: now! Today everything is green.'); }], ['May I say something to everybody?', () => { this.bong(); this.g.folk.me.a.act('talk'); for (const p of this.guests) if (p.pose === 'sit') p.act('clap'); give(this.t, 'fun', 15); this.save(); again(`"Hello, this is ${this.g.player.name}! The clouds are soft and the captain is nice." Listen, they clap!`); }], ['Back to my seat', () => this.go()]], 'Captain June');
  }

  // ---- every frame
  private show(words: string, l: [string, () => void, string?][]) { this.panel?.remove(); const p = this.panel = el('poses flightbar'), row = el('pair'); for (const [s, f, c] of l) row.append(wide(s, f, c ?? '')); p.append(el('said', words), row); this.g.layer.append(p); this.g.layer.classList.add('posing'); }
  leave() { this.glass(false); this.quilt.visible = false; this.panel?.remove(); if (this.panel) this.g.layer.classList.remove('posing'); this.panel = null; if (this.phase === 'up' || this.phase === 'down') this.phase = 'cruise'; else if (this.phase === 'belt') this.phase = 'find'; if (this.busy) this.end(); if (!this.on) return; this.on = null; const { a, p } = this.g.folk.me; a.pose = 'stand'; p.rx = 0; this.w.x = this.seat[0]; this.w.z = AISLE; p.to(this.w.x, -0.1, AISLE, 0, true); }
  carry(dt: number) {
    const o = this.on; if (!o) return false; o.t += dt; const { a, p } = this.g.folk.me, [x, z] = this.seat, { w } = this; a.walking = false; [w.x, w.z, w.ry] = [x, z, Math.PI / 2]; if (o.look > 0 && (o.look -= dt) <= 0) o.look = 0; this.glass(o.look > 0); this.quilt.visible = o.bed && this.soft; this.quilt.position.set(x + 0.55, 0.42, z); const shake = this.phase === 'up' && this.p < 4 ? 0.02 : this.phase === 'down' && this.p > SINK - 1 ? 0.03 : 0.003, y = Math.sin(o.t * 31) * shake;
    if (o.bed && this.soft) { a.pose = 'lie'; p.rx = -1.45; p.to(x + 1, 0.55 + y, z, Math.PI / 2, true); } else { a.pose = 'sit'; p.rx = o.bed ? -0.16 : 0; p.to(x, 0.14 + y, z, Math.PI / 2, true); }
    if (o.eat > 0 && (o.eat -= dt) <= 0) this.clear(); return true;
  }
  tick(dt: number, here: boolean) {
    this.clock += dt; const c = this.clock, { w } = this; if (here && !this.fly) { this.phase = null; this.leave(); [w.x, w.z] = TRIPS.Airport; this.g.frameView(true); this.g.sync(true); w.arrive(); return; } if (here && !this.phase) { if (this.w.lands.busy) return; this.begin(); }
    if (this.phase === 'up') { this.p += dt; if (this.p >= CLIMB) { this.phase = 'cruise'; this.p = 0; this.bong(); this.rest('Pling! The belt light is off. Outside is only sky.'); if (!this.served) { this.served = true; this.call(); } } } else if (this.phase === 'down') { this.p += dt; if (this.p >= SINK) { sfx.land(); this.done(); return; } }
    // how high and how fast: the world outside moves, the plane stays
    const goal = this.phase === 'up' ? Math.max(0, (this.p - 3.4) / (CLIMB - 3.4)) ** 1.6 : this.phase === 'cruise' ? 1 : this.phase === 'down' ? Math.max(0, 1 - this.p / (SINK - 0.8)) ** 1.4 : 0, fast = !this.phase || this.phase === 'find' || this.phase === 'belt' ? 0 : this.phase === 'up' ? Math.min(34, this.p * this.p * 3) : 34;
    this.high = goal; this.speed += (fast - this.speed) * Math.min(1, dt * 3); const far = (this.far + this.speed * dt) % 120; this.far = far; const { ground, clouds, wing } = this.out; ground.position.set(1925 - far, -3.2 - goal * 60, 372); ground.scale.set(1, 1, 1); ground.visible = goal < 0.98; wing.position.x = 1919; if (this.pane) { ground.visible = true; ground.scale.set(0.3, 0.3, 1.3); ground.position.set(this.seat[0] - far * 0.3 + 6, -13, 366); wing.position.x = this.seat[0] - 0.6; } wing.rotation.z = 0; wing.rotation.x = Math.sin(c * 1.7) * 0.012 * Math.min(1, this.speed / 10);
    clouds.visible = goal > 0.25; clouds.children.forEach((m, i) => { const u = ((i * 9.3 - this.far2 * (0.5 + (i % 3) * 0.16)) % 90 + 90) % 90; m.position.set(1880 + u, -1.6 + (i % 4) * 1.5 - (1 - goal) * 14, 394 - (i % 3) * 7); }); this.far2 += this.speed * dt * 0.16; this.group.rotation.z = 0;
    for (const [id, q] of this.crew) { const { a } = q, to = q.to, s = a.position; if (to) { const dx = to[0] - s.x, far_ = Math.abs(dx) > 0.12, tx = far_ ? 0 : to[1] - s.z, v = 3.4 * dt; if (far_ || Math.abs(tx) > 0.08) { a.walking = true; if (far_) { s.x += Math.sign(dx) * Math.min(Math.abs(dx), v); s.z += (AISLE - 0.1 - s.z) * Math.min(1, dt * 5); } else s.z += Math.sign(tx) * Math.min(Math.abs(tx), v); a.rotation.y = far_ ? Math.sign(dx) * Math.PI / 2 : Math.PI; } else { a.walking = false; q.to = null; const f = q.then; q.then = null; f?.(); } } else {
      const me = this.n >= 0 || this.phase === 'belt' ? [this.seat[0], this.seat[1]] : [w.x, w.z], d = Math.hypot(me[0] - s.x, me[1] - s.z), want = here && d < 4 ? Math.atan2(me[0] - s.x, me[1] - s.z) : 0; a.rotation.y += Math.atan2(Math.sin(want - a.rotation.y), Math.cos(want - a.rotation.y)) * Math.min(1, dt * 7); if (this.phase === 'belt' && id === this.mine && !a.doing) a.act(Math.floor(c / 2) % 2 ? 'point' : 'cheer'); }
      a.tick(dt); if (id === 'noor') { const push = !this.soft && this.busy, k = push ? 1 : 0; this.cart.position.set(k ? s.x + 0.85 : 1909.4, -0.1, k ? (q.to ? s.z : 407.75) : 407.3); this.cart.rotation.y = 0; } }
    for (const l of [this.pilots, this.guests]) for (const [i, a] of l.entries()) { a.visible = Math.abs(a.position.x - w.x) < 13 && !(l === this.guests && this.taken(i)); if (a.visible) a.tick(dt); }
    if (this.table.visible) { const [x, z] = this.seat; this.table.position.set(x + 0.62, 0.62, z); } if (!this.table.children.length) this.table.add(table(false));
  }
  private far = 0; private far2 = 0;
  where() { return { phase: this.phase ?? '', on: !!this.on, bed: !!this.on?.bed, serve: this.n, high: this.high, fly: this.fly ?? null }; }
}
