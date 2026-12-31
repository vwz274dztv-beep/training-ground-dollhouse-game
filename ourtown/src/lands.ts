// Everything that makes the streets a world: weather, traffic, travel, the winter land, the city, people with real problems, and fans.
import { driven, roll } from './three/cars.ts';
import type { CarId } from './world/goods.ts';
import { Smoke } from './smoke.ts';
import { policeCar } from './three/country.ts';
import { Group, Vector3, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { sign } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { airport, aurora, bauble, bus, city, cover, Crowd, deer, landOf, lights, north, plane, present, rain, snow, star, type One } from './three/venues.ts';
import { el, fly, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { Water } from './water.ts';
import { crowd as crowdOf } from './world/fans.ts';
import { choose, news, newsFrom, PEOPLE, PEOPLE_IDS, waits } from './world/choices.ts';
import { corner, rocket } from './three/worlds.ts';
import { FUN, CORNERS, HILLS, CITY_STOPS, GATES, ICE, LANDS, landAt, near, NORTH, route, step, STOPS, type Land, type Spot2 } from './world/streets.ts';

export const FARE = 2;
const LIGHTS = ['#ff5d5d', '#ffc83d', '#4fb0f0', '#62c76b', '#ff7da0', '#b79bff'];
const HOSTS: Record<string, { at: Spot2; name: string; d: Dress }> = {
  santa: { at: [NORTH.shop[0] - 1.7, 404.7], name: 'Santa', d: { skin: '#f0c39a', hair: '#ffffff', style: 'short', top: '#e23b3b', legs: '#e23b3b', hat: 'santa', beard: '#ffffff' } }, inga: { at: [NORTH.cocoa[0], 402.3], name: 'Inga', d: { skin: '#f7d3b0', hair: '#f0b429', style: 'long', top: '#3a6fb8', legs: '#2d2350' } },
  june: { at: [128.4, 3.2], name: 'Captain June', d: { skin: '#a86b43', hair: '#2d1b3d', style: 'bun', top: '#ffffff', legs: '#2d2350', hat: 'police' } },
  aki: { at: [-2.9, 414.6], name: 'Aki', d: { skin: '#e0a272', hair: '#2d1b3d', style: 'bob', top: '#ffc83d', legs: '#c23b34' } }, liv: { at: [3.1, 414.4], name: 'Liv', d: { skin: '#f0c39a', hair: '#c25b2d', style: 'curly', top: '#3f8f6a', legs: '#3a55b8' } }, old: { at: [-13.6, 409.2], name: 'Grandpa Nils', d: { skin: '#f0c39a', hair: '#e8e4ee', style: 'short', top: '#a8632f', legs: '#2d2350', beard: '#e8e4ee' } },
  zara: { at: [116.4, 416.4], name: 'Zara', d: { skin: '#8a5636', hair: '#2d1b3d', style: 'curly', top: '#e2466e', legs: '#2d2350' } }, tom: { at: [124.4, 419.8], name: 'Tom', d: { skin: '#f0c39a', hair: '#4a2c1d', style: 'short', top: '#1fae9b', legs: '#2d2350' } },
};
type Act = { name: string; f: () => void } | null;
/** Who drives past. */
const DRIVERS: Dress[] = [{ skin: '#c98a5b', hair: '#1d1512', style: 'long', form: 'f', top: '#ffd75e' }, { skin: '#f0c39a', hair: '#8a4a22', style: 'short', form: 'm', top: '#3b82f6', shades: true }, { skin: '#8a5636', hair: '#1d1512', style: 'bun', form: 'f', top: '#ff7da0' }, { skin: '#e0a272', hair: '#e8e4ee', style: 'short', form: 'm', top: '#1fae9b', hat: 'cap' }, { skin: '#643a24', hair: '#1d1512', style: 'curls', form: 'f', top: '#ffffff' }];
interface Ride { p: Puppet; x: number; way: 1 | -1; land: 'town' | 'city'; speed: number; long: number; rest: number }

export class Lands {
  group = new Group();
  private rain = rain(); private snow = snow(); private cover = cover(); private aurora = aurora(); private fall = 0;
  buses: Object3D[] = []; private rides: Ride[] = []; private folk = new Map<string, { a: Person; at: Spot2; mark?: Object3D }>();
  private walkers = new Crowd(96); private lines: { x: number; z: number; way: number; v: number; land: Land; a: number }[] = [];
  private fans = new Crowd(16); private rope = corner(); private cheer = 0; private clock = 0;
  private baubles: Puppet[] = []; private star = new Puppet(star()); private deer = new Puppet(deer()); private gift = new Puppet(present('#e23b3b')); private carrying = false; private given = new Set<string>();
  private thief: { a: Person; p: Puppet; x: number; z: number; path: Spot2[]; on: boolean };
  riding = false; busy = false; water: Water; private lamps = lights();
  get sits() { return this.riding || !!this.water.boat; }

  constructor(private g: Play, private w: Walk) {
    this.group.add(airport(), north(), city(`${g.player.name}!`), this.rain, this.snow, this.cover, this.aurora, this.walkers, this.fans, this.rope, this.lamps); this.water = new Water(g, w); this.group.add(this.water.group);
    ['suv #c8243c', 'riviera #a8d8f0', 'police', 'bus', 'pickup #f0c24a', 'suv #f4efe8', 'police', 'bus', 'night #2a1f5c', 'car #4fb0f0', 'classic #7b2335', 'suv #26232b'].forEach((c, i) => { const land = i > 3 ? 'city' : 'town', p = new Puppet(c === 'bus' ? new Group().add(bus()) : c === 'police' ? new Group().add(policeCar()) : driven(...(c.split(' ') as [CarId, string]), DRIVERS[i % DRIVERS.length])), way = i % 2 ? -1 : 1; this.rides.push({ p, x: land === 'town' ? i * 38 - 10 : 84 + (i - 3) * 13, way, land, speed: c === 'bus' ? 3.4 : 4 + (i % 3) * 0.6, long: c === 'bus' ? 2.4 : c === 'police' ? 1.61 : 1.82, rest: 0 }); p.g.visible = land === 'town'; if (c === 'bus') this.buses.push(p.g); this.group.add(p.g); });
    for (const id of PEOPLE_IDS) { const q = PEOPLE[id], a = this.person(id, q.at, q.dress), m = new Group(); m.add(sign('!', 0.42, 0.5, '#ff7da0', '#ffffff')); m.position.y = q.dress.hat ? 2.5 : 2.25; a.add(m); this.folk.get(id)!.mark = m; }
    for (const [id, h] of Object.entries(HOSTS)) this.person(id, h.at, h.d);
    for (let i = 0; i < 96; i++) { const land = i < 24 ? 'town' : i < 64 ? 'city' : i < 72 ? 'stadium' : i < 84 ? 'fair' : 'north', e = LANDS[land], z = land === 'stadium' ? [432.6, 434][i % 2] : land === 'fair' ? [426.2, 427.6][i % 2] : land === 'town' ? [5.55, 9.3][i % 2] : land === 'city' ? [420.05, 423.4, 415.8, 414.2, 440.2, 441.4][i % 6] : 0; this.lines.push({ x: e.x0 + Math.random() * (e.x1 - e.x0), z: z + (i % 3) * 0.12, way: i % 4 > 1 ? 1 : -1, v: 0.9 + (i % 5) * 0.14, land, a: (i - 84) * 0.5236 }); }
    for (let i = 0; i < 24; i++) { const p = new Puppet(bauble(LIGHTS[i % 6])), row = i < 8 ? 0 : i < 15 ? 1 : i < 20 ? 2 : i < 23 ? 3 : 4, r = 2.42 - row * 0.44, a = i * 2.4; p.to(NORTH.tree[0] + Math.sin(a) * r, 0.95 + row * 1.15, NORTH.tree[1] + Math.cos(a) * r, 0, true); p.g.visible = false; this.baubles.push(p); this.group.add(p.g); }
    this.star.to(NORTH.tree[0], 7.15, NORTH.tree[1], 0, true); this.star.g.visible = false; this.gift.g.visible = false; this.deer.to(NORTH.deer[0], -0.1, NORTH.deer[1], -0.7, true);
    const a = new Person({ skin: '#e0a272', hair: '#4a2c1d', style: 'short', top: '#4b3a5a', legs: '#2d2350' }); this.thief = { a, p: new Puppet(a), x: 0, z: 0, path: [], on: false }; a.visible = false;
    this.group.add(this.star.g, this.gift.g, this.deer.g, a);
  }
  private person(id: string, at: Spot2, d: Dress) { const a = new Person(d); a.position.set(at[0], id === 'inga' ? 0 : -0.1, at[1]); a.rotation.y = 0.15; this.group.add(a); this.folk.set(id, { a, at }); return a; }
  private get t() { return this.g.t; }
  get land(): Land { return landAt(this.w.x, this.w.z); }
  get speed() { return this.water.boat ? this.water.speed : this.riding ? 1.7 : this.skating ? 1.5 : 1; }
  get y() { return this.water.boat ? this.water.y : this.riding ? 0.62 : -0.1; }
  private get skating() { return this.land === 'north' && Math.hypot(this.w.x - NORTH.ice[0], this.w.z - NORTH.ice[1]) < ICE; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;

  /** The light and the sky for where you are. */
  air(now = false) {
    const out = this.g.place === 'walk' || this.g.place === 'town', land = this.land, w = land === 'north' ? 'snow' : land === 'city' ? 'night' : this.w.ending?.on ? 'sun' : this.t.weather, s = this.g.stage, dark = this.t.night || !!this.w.ending?.on || !!this.g.together?.evening;
    this.rain.visible = out && w === 'rain'; this.snow.visible = out && w === 'snow'; this.cover.visible = out && land === 'town' && w === 'snow'; this.aurora.visible = out && land === 'north'; this.lamps.visible = out && land === 'town' && dark;
    if (!out && this.g.place !== 'arena') s.mood('#b9e3fb', '#ffffff', 2.5, 1.75, now);
    else if (land === 'north') s.mood('#3b4a86', '#cfdcff', 1.15, 1.75, now); else if (land === 'hills') s.mood('#ffb894', '#ffe2c4', 2, 1.6, now); else if (land === 'moon' || land === 'station') s.mood('#0a0d24', land === 'moon' ? '#fff6e6' : '#eaf2ff', land === 'moon' ? 2.7 : 1.5, land === 'moon' ? 0.75 : 1.5, now); else if (land === 'fair') s.mood('#5b4a9c', '#ffd6ec', 1.5, 1.8, now); else if (land === 'base') s.mood('#ffd9b0', '#fff0dc', 2.4, 1.6, now); else if (land === 'airport' || land === 'cabin') s.mood(dark ? '#26306a' : '#bfe4fb', '#ffffff', dark ? 1.5 : 2.4, 1.75, now); else if (land === 'abroad') s.mood(dark ? '#26306a' : this.w.worlds.desk.air, dark ? '#a9b4f5' : '#fff8ea', dark ? 0.9 : 2.6, 1.7, now); else if (land === 'country') s.mood(dark ? '#1d2558' : w === 'rain' ? '#9fb4c8' : '#a9dcf8', dark ? '#93a2ee' : '#fff9ec', dark ? 0.55 : w === 'rain' ? 1.1 : 2.7, dark ? 1.3 : 1.6, now); else if (land === 'stadium' || land === 'track') s.mood(dark ? '#1d2558' : '#8fcdf5', '#ffffff', dark ? 1.3 : 2.5, 1.75, now); else if (land === 'city') s.mood('#5a4a8f', '#e0d2ff', 1.2, 1.75, now);
    else if (this.w.ending?.on) s.mood('#1d2558', '#ffd3b0', 0.55, 1.6, now); else if (dark) s.mood('#1d2558', '#8f9ff0', 0.4, w === 'snow' ? 1.25 : 1.1, now); else if (w === 'rain') s.mood('#9fb4c8', '#dfe8f5', 0.9, 1.75, now); else if (w === 'snow') s.mood('#d5e4f2', '#ffffff', 1.7, 1.75, now); else s.mood('#b9e3fb', '#ffffff', 2.5, 1.75, now);
  }

  // ---- travel
  travel(kind: 'plane' | 'bus' | 'rocket', to: Spot2, words: string, f?: () => void) {
    if (this.busy) return;
    this.busy = true; this.riding = false; this.water.leave(); this.g.bubble.hide(); sfx.whee();
    const page = el(`page trip ${kind}`), art = this.g.stage.thumb(kind === 'plane' ? tilt(plane()) : kind === 'rocket' ? tilt(rocket(), -0.7) : tilt(bus()), { plane: '#8fd0f5', bus: '#9fd99a', rocket: '#1d2558' }[kind], 460);
    page.append(el('clouds'), art, el('trip-name', words)); this.g.layer.append(page);
    setTimeout(() => { if (!page.isConnected) { this.busy = false; return; } [this.w.x, this.w.z] = to; this.w.ry = 0; this.g.frameView(true); this.g.sync(true); this.air(true); this.w.arrive(); f?.(); }, 1500); setTimeout(() => { page.remove(); this.busy = false; }, 2300);
  }
  get fare() { return FARE; } /** The first flight of all is a present. */ get present() { return !this.t.been.length || !!this.g.visiting; }
  /** Where the planes go from here. */
  trips(here: Land): Land[] { return (['stadium', 'track', 'fair', 'north', 'base', 'city', 'hills', 'country', 'abroad', 'town'] as Land[]).filter((l) => (l !== here || l === 'abroad') && !(l === 'town' && here === 'airport') && !(l === 'abroad' && this.g.visiting) && this.w.chapters.land(l)); }
  fly(land: Land, paid = false) {
      const t = this.t, free = paid || this.present;
      if (land === 'abroad') { this.g.bubble.hide(); this.w.worlds.desk.desk(); return; }
      if (land !== 'town' && !free) { if (t.coins < FARE) { this.ask('june', `A ticket costs ${FARE} coins. One small job is enough. The plane waits for you!`, []); return; } t.coins -= FARE; this.g.money(true); }
      const first = land !== 'town' && !t.been.includes(land); if (first) { t.been.push(land); t.stars++; }
      this.travel('plane', GATES[land], `To ${landOf[land]}!`, () => { this.g.money(first); this.g.keep(true); if (first) this.g.say(this.g.folk.me.a, land === 'north' ? 'Snow! And look at the sky! They light a big tree here, because winter days are short.' : land === 'hills' ? 'Palm trees, pools and a golden sky! Who lives in such big houses? I will ask Marlow at the gate.' : land === 'stadium' ? 'So many seats! Coach Ola waits at the gate, and Nura at the club house looks for a club for me.' : land === 'track' ? 'Do you hear that? Racing cars! Zadie the engineer has one with my colours.' : land === 'country' ? 'So much sky! Fields, a forest, a lake, and roads as far as I can see. The farm is just over there.' : land === 'fair' ? 'A castle for the moon! Whales that fly, a star train, and a fox with riddles.' : land === 'base' ? 'There is a real rocket! Commander Ilse shows me how to pack.' : 'So many windows! And there is the arena, for the biggest shows.', []); });
  }
  private june() {
    if (!this.trips('town').length || !this.w.chapters.land('airport')) { this.fly_(); return; }
    this.w.talk2(this.folk.get('june')!.a, 'Hello! Behind this door is our airport, with tickets, a lounge and four gates. Or are you in a hurry? Then I take you right away.', [['Into the airport', () => { this.g.bubble.hide(); this.w.worlds.terminal(); }], ['Fly right away', () => { this.g.bubble.hide(); this.fly_(); }]], 'Captain June');
  }
  fly_() {
    const here = this.land, free = this.present, list = this.trips(here), names: Record<Land, string> = { north: 'Winter land', city: 'Big city', hills: 'Sunset Hills', town: 'Home', stadium: 'Football stadium', fair: 'Merrymoon Park', base: 'Star Base', moon: 'The Moon', station: 'The station', track: 'Racing park', country: 'Countryside', abroad: here === 'abroad' ? 'Another country' : 'The whole world', airport: 'The airport', cabin: 'The plane' };
    if (!list.length) { this.w.talk2(this.folk.get('june')!.a, 'Hello! I am still cleaning the plane. Soon it flies far away, and you can come with me!', [], 'Captain June', this.w.chapters.flight()); return; }
    const words = here === 'town' ? (free ? 'Welcome on board! Your first flight is a present. Where to?' : `Where to? A ticket is ${FARE} coins, and the way home is free.`) : 'Where to? The way home is always free.';
    const page = el('page world trips'), sheet = el('sheet wide'), row = el('pair'); for (const l of list) row.append(wide(names[l], () => { page.remove(); this.fly(l); }, l === 'town' ? 'sun' : '')); sheet.append(el('', 'Where to?', 'h1'), el('', words, 'p'), ...(here === 'town' ? [wide('Walk through the big airport', () => { page.remove(); this.w.worlds.terminal(); }, 'sun')] : []), row, wide('Stay here', () => page.remove())); page.append(sheet); document.querySelector('.page.world')?.remove(); this.g.layer.append(page);
  }
  /** The letter from Sunset Hills has a ticket in it. */
  visitHills() { if (!this.t.been.includes('hills')) { this.t.been.push('hills'); this.t.stars++; } this.travel('plane', HILLS.gate, 'To Sunset Hills!', () => { this.g.money(true); this.g.keep(true); }); }
  private stops() {
    const all = this.land === 'city' ? CITY_STOPS : STOPS, here = Object.keys(all).find((s) => this.at(all[s], 2.2));
    this.w.talk2(this.g.folk.me.a, 'Here comes the bus. Where do you want to go?', Object.entries(all).filter(([s]) => s !== here).map(([s, p]) => [s, () => this.travel('bus', [p[0], p[1] + 0.35], s)]), '');
  }

  // ---- one big button
  action(): Act {
    const t = this.t, land = this.land;
    const sea = land === 'town' ? this.water.action() : null; if (this.water.boat || this.water.busy) return sea;
    if (this.riding) return { name: 'Get off', f: () => { this.riding = false; this.g.folk.me.a.pose = 'stand'; this.g.folk.me.p.jump(3); sfx.land(); } };
    if (this.thief.on && this.at([this.thief.x, this.thief.z], 2.3)) return { name: 'Stop! Police!', f: () => this.caught() };
    // At home the way to the plane leads through the airport. Whoever is in a hurry asks Captain June beside the door.
    if (land === 'town' && this.at([128.8, 4.4], 1.7)) return { name: 'Talk to Captain June', f: () => this.june() };
    if (land === 'town' && (this.at([126, 4.8], 2.4) || this.at([122, 4], 2.4))) return { name: 'Go into the airport', f: () => { if (this.w.chapters.land('airport')) this.w.worlds.terminal(); else this.fly_(); } };
    if (land !== 'town' && land !== 'moon' && land !== 'station' && land !== 'airport' && land !== 'cabin' && this.at(GATES[land], 2.4)) return { name: 'Take the plane', f: () => this.fly_() };
    if (sea) return sea;
    if (land === 'town' && this.w.x > 134.5 && Math.abs(this.w.z - 7.4) < 4 && this.w.chapters.land('country')) return { name: this.w.bag.driving ? 'Drive to the countryside' : 'Out to the countryside', f: () => { const t = this.t, first = !t.been.includes('country'); if (first) { t.been.push('country'); t.stars++; } this.travel('bus', [1222, this.w.bag.driving ? 441.7 : 445.6], 'To the countryside!', () => { this.w.ry = Math.PI / 2; this.g.money(first); this.g.keep(true); if (first) this.w.think('So much sky! A farm, a forest, a lake, and roads as far as I can see.'); }); } };
    if ((land === 'town' || land === 'city') && Object.values(land === 'city' ? CITY_STOPS : STOPS).some((s) => this.at(s, 1.3))) return { name: 'Take the bus', f: () => this.stops() };
    for (const id of PEOPLE_IDS) if (this.at(PEOPLE[id].at, 1.9)) return { name: `Talk to ${PEOPLE[id].name}`, f: () => this.meet(id) };
    if (land === 'north') {
      if (this.carrying) for (const id of ['aki', 'liv', 'old']) if (!this.given.has(id) && this.at(HOSTS[id].at, 1.9)) return { name: `Give it to ${HOSTS[id].name}`, f: () => this.give(id) };
      if (this.at(HOSTS.santa.at, 2)) return { name: 'Talk to Santa', f: () => this.santa() };
      if (this.at(NORTH.cocoa, 1.8)) return { name: 'Hot cocoa', f: () => { sfx.munch(); this.g.folk.me.p.boing(6); this.ask('inga', 'Warm hands, warm heart! In my country we meet at the tree every winter. What does your family celebrate?', [['Lights and food', () => this.ask('inga', 'We too! Many lands have a feast of light in the dark months.')], ['Something else', () => this.ask('inga', 'Tell your family about it tonight. I would love to hear it.')]]); } };
      if (this.at([NORTH.tree[0], NORTH.tree[1]], 3.4) && t.lights < 24) return { name: t.lights < 23 ? 'Hang a light' : 'The last light!', f: () => { t.lights++; const p = this.baubles[t.lights - 1]; p.size = 0.1; p.boing(8); sfx.count(t.lights % 7 + 1); this.g.keep(); if (t.lights === 24) { sfx.cheer(); t.stars++; this.g.money(true); this.cheer = 6; this.g.keep(true); } } };
      if (this.at([NORTH.tree[0], NORTH.tree[1]], 3.4)) return { name: 'Dance around the tree', f: () => { this.cheer = 6; sfx.tune(); this.g.folk.me.a.pose = 'up'; this.g.later(4, () => { this.g.folk.me.a.pose = 'stand'; }); } };
      if (this.at([this.deer.x, this.deer.z], 1.7)) return { name: 'Ride the reindeer', f: () => { this.riding = true; sfx.whee(); } };
      if (this.at(NORTH.man, 1.8)) return { name: 'Hug the snowman', f: () => { sfx.giggle(); this.g.folk.me.p.jump(3); } };
    }
    if (land === 'city') {
      for (const id of ['zara', 'tom']) if (this.at(HOSTS[id].at, 1.8)) return { name: `Talk to ${HOSTS[id].name}`, f: () => id === 'zara' ? this.ask('zara', 'I play music here every day. Most people run past. Then one stops, and that is enough.', [['I stop and listen', () => { sfx.tune(); this.ask('zara', 'Thank you! You gave me your time. That is worth more than a coin.'); }], ['Do you want to be famous?', () => this.ask('zara', 'I want to be good first. Famous can come later, or never.')]]) : this.ask('tom', 'Eight million people live here. I know my baker, my bus driver and my neighbour. That is my village.', [['Is it lonely?', () => this.ask('tom', 'Sometimes. So I say hello first.')]]) };
      for (const x of [111, 129]) if (this.at([x, 418.5], 3)) return { name: 'Make a wish', f: () => { sfx.drip(); this.g.folk.me.p.jump(3); } };
    }
    if (this.fanCount && this.spot && this.at([this.spot[0], this.spot[1] + 0.9], 2.6)) return { name: 'Meet the fans', f: () => { this.w.fame.greet(); } };
    return null;
  }
  private ask(id: string, words: string, r: [string, () => void][] = []) { this.w.talk2(this.folk.get(id)!.a, words, r, HOSTS[id]?.name ?? PEOPLE[id].name); }
  private santa() {
    if (this.carrying) { this.ask('santa', 'That present is not for me. Look for somebody at the big tree!'); return; }
    if (this.given.size >= 3) { this.ask('santa', 'Everybody has a present, and you kept nothing. How do you feel?', [['Happy!', () => this.ask('santa', 'Ho ho! That is my secret, too.')], ['I want one, too', () => this.ask('santa', 'Honest! Here is a biscuit. Giving and getting are both nice.')]]); return; }
    this.ask('santa', 'Ho ho ho! So many presents, and my back hurts. Will you bring one to somebody at the tree?', [['Yes, give it to me!', () => { this.carrying = true; sfx.dress(); this.gift.to(this.w.x, 1.4, this.w.z, 0, true); this.ask('santa', 'Thank you! You choose who gets it.'); }], ['Not now', () => this.ask('santa', 'That is fine. The snow will wait.')]]);
  }
  private give(id: string) {
    this.carrying = false; this.given.add(id); sfx.cheer(); this.folk.get(id)!.a.pose = 'up'; this.g.later(2, () => { this.folk.get(id)!.a.pose = 'stand'; });
    if (this.given.size === 3) { this.t.stars++; this.g.money(true); this.g.keep(true); }
    this.ask(id, { aki: 'For me? I moved here in autumn. It is my first winter with snow!', liv: 'Oh! Mittens! My hands say thank you.', old: 'A present for an old man? Nobody gave me one for years. Sit with me a moment.' }[id]!);
  }
  /** Somebody with a real decision. The answer changes something, and the result comes back later. */
  private meet(id: string) {
    const t = this.t, q = PEOPLE[id], small = q.job, a = this.folk.get(id)!.a;
    if (waits(t, id)) {
      this.w.talk2(a, q.line, q.options.map((o, i) => [o.say, () => {
        const c = this.g.purse, r = choose(t, id, i);
        if (!r) { this.w.talk2(a, 'You do not have enough coins for that. You can choose something else.', [['Okay', () => this.meet(id)]], q.name, small); return; }
        if ((r.coins ?? 0) > 0) fly(this.g.layer, this.g.stage.point(a.position.clone().add(new Vector3(0, 1.4, 0))), c, Math.min(8, r.coins!));
        this.g.money(!!r.coins); this.g.keep(true); sfx.lift(); this.w.talk2(a, r.reply, [], q.name, small);
      }]), q.name, small); return;
    }
    if (newsFrom(t, id)) { const words = news(t, id); this.g.keep(true); sfx.count(3); this.w.talk2(a, `Do you remember? ${words}`, [], q.name, small); return; }
    this.w.talk2(a, q.bye, [], q.name, small);
  }

  // ---- law and order in the streets
  chase() { const h = this.thief, [x, z] = near(this.t, this.w.x + 9, this.w.z + 1); h.on = true; h.x = x; h.z = z; h.path = []; h.p.to(x, -0.1, z, 0, true); h.a.visible = true; this.g.later(0.6, () => this.w.talk2(this.g.folk.me.a, 'There! Somebody runs away with the bread! Come close and say stop.', [], '')); }
  private caught() {
    const h = this.thief; h.path = []; h.a.walking = false; h.a.pose = 'up'; this.g.later(1.5, () => { h.a.pose = 'stand'; });
    const end = (words: string, trust: number) => { this.t.trust += trust; this.t.coins += 3; this.g.money(true); this.g.keep(true); h.on = false; this.w.talk2(h.a, words, [['Goodbye', () => { h.a.visible = false; }]], 'The thief', `${trust} more trust · 3 coins for your work`); sfx.cheer(); };
    this.w.talk2(h.a, 'Okay, okay, you got me! I took the bread because I was hungry.', [['Bring it back with me', () => end('The baker was angry. Then she listened, and now I clean the shop for my bread.', 3)], ['Come to the station', () => end('The Chief wrote everything down. I must pay it back. That is the law, and it is okay.', 2)], ['Why were you hungry?', () => this.w.talk2(h.a, 'I lost my work. I was ashamed to ask for help.', [['Let us ask for help', () => end('The town hall gave me food and a job list. I also say sorry to the baker.', 4)]], 'The thief')]], 'The thief');
  }
  /** Fans wait at one corner. In your own time nobody waits at all. */
  get fanCount() { return this.g.visiting || this.t.fans.quiet || this.w.ending.on ? 0 : crowdOf(this.t.fans.n); }
  /** The corner closest to you. */
  get spot(): Spot2 | null { const l = CORNERS[this.land]; return l ? [...l].sort((a, b) => Math.hypot(a[0] - this.w.x, a[1] - this.w.z) - Math.hypot(b[0] - this.w.x, b[1] - this.w.z))[0] : null; }
  /** Where each fan stands now, for the posters they hold up. */
  stand: One[] = []; get joy() { return this.cheer > 0; } hurray(s = 3) { this.cheer = s; }

  // ---- every frame
  /** The oven of the bakery, the campfire, and the bus at its stop. */
  private smoke = new Smoke(40); private fume = 0;
  private fumes(dt: number) {
    if (!this.smoke.group.parent) this.group.add(this.smoke.group); const w = this.w, out = (this.g.place === 'walk' || this.g.place === 'town') && this.land === 'town'; this.smoke.group.visible = out; if (!out) return; this.smoke.tick(dt); if ((this.fume -= dt) > 0) return; this.fume = 0.16; const near = (x: number, z: number) => Math.hypot(x - w.x, z - w.z) < 26;
    if (near(20.6, -2.6)) this.smoke.puff(20.6, 3.45, -2.6, { from: 0.3, to: 1.7, life: 3, vx: 0.35, vy: 0.75, dark: 0.5, c: '#f2f0f6' }); if (near(FUN.fire[0], FUN.fire[1])) this.smoke.puff(FUN.fire[0], 0.9, FUN.fire[1], { from: 0.25, to: 1.5, life: 2.8, vx: 0.3, vy: 0.9, dark: 0.32, c: '#c9c6d2' });
    for (const c of this.rides) if (c.land === 'town' && near(c.x, 7.4) && Math.random() < 0.5) this.smoke.puff(c.x - c.way * c.long * 0.8, 0.22, 7.4 + (c.way > 0 ? 0.65 : -0.65), { from: 0.12, to: 0.6, life: 0.9, vx: -c.way * 0.5, vy: 0.35, dark: 0.35, c: '#c9ccd8' });
  }
  tick(dt: number, here: boolean) {
    this.fumes(dt);
    this.clock += dt; if (this.land === 'town') this.water.tick(dt, here); if (this.lamps.visible) this.lamps.getObjectByName('beam')!.rotation.y += dt * 0.7; const { w, t } = this, land = this.land, me = this.g.folk.me, X = here ? w.x : this.g.stage.focus.x, Z = here ? w.z : this.g.stage.focus.z;
    this.fall = (this.fall + dt * (this.rain.visible ? 15 : 1.5)) % 14; for (const m of [this.rain, this.snow]) if (m.visible) m.position.set(X + (m === this.snow ? Math.sin(this.clock * 0.5) : 0), -this.fall, Z + 2);
    if (this.aurora.visible) this.aurora.children.forEach((m, i) => { m.position.x = Math.sin(this.clock * 0.16 + i * 2) * 6; });
    // Cars always stop for people.
    for (const c of this.rides) {
      c.p.g.visible = c.land === land;
      if (c.land !== land && !(c.land === 'town' && land === 'town')) continue;
      const e = LANDS[c.land], z = (c.land === 'town' ? 7.4 : 421.8) + (c.way > 0 ? 0.65 : -0.65), ahead = (w.x - c.x) * c.way, wait = here && Math.abs(w.z - z) < 1.25 && ahead > -c.long && ahead < 4.6, other = this.rides.some((o) => o !== c && o.land === c.land && o.way === c.way && (o.x - c.x) * c.way > 0 && (o.x - c.x) * c.way < c.long + o.long + 0.6);
      c.rest += ((wait || other ? 0 : 1) - c.rest) * Math.min(1, dt * (wait ? 9 : 2)); c.x += c.way * c.speed * c.rest * dt; if (c.x > e.x1 + 14) c.x = e.x0 - 14; if (c.x < e.x0 - 14) c.x = e.x1 + 14;
      c.p.to(c.x, -0.1, z, c.way > 0 ? 0 : Math.PI, true); c.p.tick(dt); roll(c.p.g.userData.car, c.speed * c.rest * dt, 0);
    }
    const crowd: One[] = [];
    for (const l of this.lines) { if (l.land !== land) continue; const walk = Math.abs(Math.sin(this.clock * 7 + l.x)) * 0.06; if (land === 'north') { const a = l.a + this.clock * (this.cheer ? 0.6 : 0.16), r = 5.1; crowd.push({ x: NORTH.tree[0] + Math.sin(a) * r, y: -0.1, z: NORTH.tree[1] + Math.cos(a) * r, ry: a + Math.PI / 2, hop: this.cheer ? walk * 5 : walk }); continue; } const e = LANDS[land]; l.x += l.way * l.v * dt; if (l.x > e.x1 + 8) l.x = e.x0 - 8; if (l.x < e.x0 - 8) l.x = e.x1 + 8; crowd.push({ x: l.x, y: -0.1, z: l.z, ry: (l.way * Math.PI) / 2, hop: walk }); }
    this.walkers.put(this.passers = this.g.together?.still || this.g.camera ? crowd.filter((o) => o.z < w.z - 1.5 || Math.abs(o.x - w.x) > 9) : crowd);
    // Fans wait behind a golden rope, and never run after you. Go to them when you like.
    this.cheer = Math.max(0, this.cheer - dt); const n = here ? this.fanCount : 0, at = this.spot, on = n > 0 && !!at && Math.hypot(at[0] - w.x, at[1] - w.z) < 40; this.fans.visible = this.rope.visible = on; this.stand = [];
    if (on) { const close = this.at(at, 6), wide_ = Math.min(8, n); this.rope.position.set(at[0], -0.02, at[1]); this.fans.put(this.stand = Array.from({ length: n }, (_, i) => { const row = Math.floor(i / 8), x = at[0] + ((i % 8) - (Math.min(wide_, n - row * 8) - 1) / 2) * 0.6 + row * 0.2; return { x, y: -0.1, z: at[1] - 0.62 - row * 0.62, ry: close ? Math.atan2(w.x - x, w.z - at[1] + 1.4) * 0.6 : 0, hop: Math.abs(Math.sin(this.clock * (this.cheer ? 9 : close ? 4 : 2) + i)) * (this.cheer ? 0.3 : close ? 0.08 : 0.02) }; })); }
    for (const [id, f] of this.folk) { const d = Math.hypot(f.at[0] - X, f.at[1] - Z); f.a.visible = d < 45 && !w.ending.on; if (d > 24) continue; f.a.tick(dt); if (f.mark) { f.mark.visible = waits(t, id) || newsFrom(t, id); f.mark.rotation.y = -f.a.rotation.y; } const want = here && d < 3.2 ? Math.atan2(X - f.at[0], Z - f.at[1]) : 0.15; f.a.rotation.y += Math.atan2(Math.sin(want - f.a.rotation.y), Math.cos(want - f.a.rotation.y)) * Math.min(1, dt * 7); }
    if (land === 'north') {
      this.baubles.forEach((p, i) => { p.g.visible = i < t.lights; if (p.g.visible) p.tick(dt); }); this.star.g.visible = t.lights >= 24; this.star.tick(dt); this.star.g.rotation.y += dt;
      if (this.riding) { this.deer.to(w.x, -0.1, w.z, w.ry, true); if (me.a.walking && this.deer.hop < 0.01) this.deer.jump(2.2); } this.deer.tick(dt);
    }
    this.gift.g.visible = this.carrying; if (this.carrying) { this.gift.to(me.p.g.position.x + Math.sin(w.ry) * 0.5, 0.45 + me.p.hop, me.p.g.position.z + Math.cos(w.ry) * 0.5, w.ry, true); this.gift.tick(dt); }
    const h = this.thief;
    if (h.on && here && !this.w.busyWith(h.a)) {
      if (!h.path.length) { const a = Math.random() * 6.28, r = 7 + Math.random() * 7; h.path = route(t, [h.x, h.z], near(t, h.x + Math.sin(a) * r, h.z + Math.cos(a) * r * 0.5)); }
      else { const [a, b] = h.path[0], d = Math.hypot(a - h.x, b - h.z), s = Math.min(d, (this.at([h.x, h.z], 2.6) ? 0.8 : 3) * dt); // Out of breath when you are close, so small hands can catch up.
        if (d < 0.15) h.path.shift(); else { const [x, z] = step(t, h.x, h.z, ((a - h.x) / d) * s, ((b - h.z) / d) * s); if (x === h.x && z === h.z) h.path = []; h.p.ry = Math.atan2(a - h.x, b - h.z); h.x = x; h.z = z; h.a.walking = true; } }
      h.p.to(h.x, -0.1, h.z, h.p.ry);
    }
    if (h.a.visible) { h.p.tick(dt); h.a.tick(dt); }
  }
  get chasing() { return this.thief.on; }
  /** Somebody of this land who is close. */
  friend() { for (const [id, f] of this.folk) if (this.at(f.at, 3)) return { name: HOSTS[id]?.name ?? PEOPLE[id].name, a: f.a }; return null; }
  private passers: One[] = [];
  /** Somebody who walks by, this close. */
  passer(x: number, z: number, r: number) { let best: One | null = null; for (const o of this.passers) { const d = Math.hypot(o.x - x, o.z - z); if (d < r) { r = d; best = o; } } return best && { x: best.x, z: best.z }; }
  /** Where the police cars are. Only the tests use this. */
  get police() { return this.rides.filter((c) => c.long === 1.61).map((c) => ({ x: c.x, land: c.land, way: c.way })); }
  get robber() { return { x: this.thief.x, z: this.thief.z }; }
  leave() { this.riding = false; this.water.leave(); if (this.thief.on) { this.thief.on = false; this.thief.a.visible = false; } }
}
const tilt = (o: Object3D, z = 0) => { const g = new Group(); o.rotation.set(0, 0.35, z); g.add(o); return g; };
