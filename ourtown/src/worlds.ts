// The stadium, Merrymoon Park, Star Base, the Moon and the station: what you can do there.
import { give } from './world/life.ts';
import { BufferAttribute, BufferGeometry, Color, Group, Points, PointsMaterial, Vector3, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { drawn } from './three/models.ts';
import { Football, type Result } from './match.ts';
import { Racing } from './race.ts';
import { Airport } from './airport.ts';
import { Cabin } from './cabin.ts';
import { Abroad } from './abroad.ts';
import { Countryside } from './country.ts';
import { track } from './three/track.ts';
import { Person, type Dress } from './three/person.ts';
import { Crowd } from './three/venues.ts';
import { base, bubble, carousel, cup, fair, fire, fox, gyro, hub, moon, moony, panel, pole, rock, rocket, rover, SEATS, stadium, stars, station, TRACK, wagon, whale } from './three/worlds.ts';
import { button, el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { kitted, suited } from './careers.ts';
import { CUTS, PAIRS, type StripCut } from './world/strip.ts';
import { club, change, label } from './world/fans.ts';
import { BRANDS, brand, calls, CLUBS, deal, golds, league, LEAGUE, matchNote, offers, played, sign, worth, type BrandId, type Offer } from './world/pro.ts';
import { checkPack, pack, packHint, packNote, PANELS, pickRock, ROCKS, type Pack } from './world/space.ts';
import { BASE, DECK, FAIR, FIELD, GATES, isNew, landAt, MOON, onDeck, RACE, STAD, type Land, type New, type Spot2 } from './world/streets.ts';

type Act = { name: string; f: () => void } | null;
const FOLK: Record<string, { land: New; at: Spot2; name: string; d: Dress }> = {
  nura: { land: 'stadium', at: STAD.nura as unknown as Spot2, name: 'Nura', d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'hijab', form: 'f', top: '#ffffff', coat: '#1f8f6a', legs: '#2d2350', glasses: '#2d1b3d' } }, ola: { land: 'stadium', at: STAD.ola as unknown as Spot2, name: 'Coach Ola', d: { skin: '#643a24', hair: '#1d1512', style: 'braids', form: 'f', top: '#ff9d2e', cut: 'hoodie', legs: '#2d2350', hat: 'cap' } },
  zadie: { land: 'track', at: RACE.zadie as unknown as Spot2, name: 'Zadie', d: { skin: '#8a5636', hair: '#1d1512', style: 'afro', form: 'f', top: '#e2364f', cut: 'hoodie', legs: '#2d2350', hat: 'cap' } },
  toffee: { land: 'fair', at: [662.6, 431.6], name: 'Mr. Toffee', d: { skin: '#f0c39a', hair: '#a35a2a', style: 'short', top: '#ffffff', legs: '#5b46c9', apron: '#ff7da0', hat: 'brim' } }, ilse: { land: 'base', at: BASE.ilse as unknown as Spot2, name: 'Commander Ilse', d: { skin: '#f7d3b0', hair: '#c8481f', style: 'bob', form: 'f', top: '#3a55b8', legs: '#1d2350' } }, juno: { land: 'station', at: [968.8, 406.6], name: 'Juno', d: { skin: '#8a5636', hair: '#1d1512', style: 'afro', form: 'f', top: '#5b46c9', legs: '#3a55b8' } },
};
const TINT = ['#ff5d7d', '#ffd84d', '#62e08a', '#6ecbff', '#c9a0ff'];
const TRAIN = 26, LIFT = 3.4;

export class Worlds {
  group = new Group(); private lands: Partial<Record<New, Group>> = {}; private sky = stars(); private clock = 0; private wasSuit: boolean | null = null; private last: Land = 'town';
  farm: Countryside | null = null; trip: Abroad | null = null; port: Airport | null = null;
  /** The clock of the traffic lights, and whoever hears the horn. */
  get seconds() { return this.farm?.seconds ?? 0; } beep() { this.farm?.beep(); } inWay(x: number, z: number) { return !!this.farm?.inWay(x, z); }
  /** The counter for the whole world, which is there before you ever flew. */
  /** Through the doors of the airport. */
  terminal() { this.build('airport'); this.port!.enter(); }
  /** Into the plane, with the ticket in the pocket. */
  aboard() { this.build('cabin'); this.jet!.board(); }
  private jet: Cabin | null = null; get flight() { return this.jet; }
  get desk() { return this.trip ??= new Abroad(this.g, this.w); }
  on: { kind: 'round' | 'whale' | 'train' | 'spin' | 'lift' | 'sleep'; t: number; to?: 'moon' | 'station' } | null = null;
  private football: Football | null = null; private cups = new Group(); private race: Racing | null = null; get racing() { return !!this.race?.on; } get match() { return !!this.football?.on; } riding = false; private gaze = 0; private screws = 0; private packed = false; private folk = new Map<string, Person>();
  private stands = new Crowd(SEATS.length); 
  private merry = carousel(); private whales = ['#4fa8e8', '#ff9dbb', '#7b61e0', '#8fe0c8', '#ffb04f'].map(whale); private cars = [0, 1, 2].map((i) => wagon(!i)); private train = 0; private moony = new Puppet(moony()); private fox = new Puppet(fox());
  private rocket = rocket(); private flame = fire(); private gyro = gyro(); private rover = new Puppet(rover()); private rocks = ROCKS.map((_, i) => rock(i)); private pole = pole(); private wings: Group[] = [0, 1, 2].map(() => new Group()); private food: { m: Object3D; t: number; a: number }[] = [];
  private lights: { p: Points; v: Float32Array; t: number }[] = []; private show = 0;

  constructor(private g: Play, private w: Walk) { this.sky.visible = false; this.group.add(this.sky); }
  private get t() { return this.g.t; }
  private get land() { return landAt(this.w.x, this.w.z); }
  get busy() { return this.match || this.racing || !!this.on || !!this.trip?.on || !!this.port?.on || !!this.jet?.on || !!this.farm?.up || !!this.farm?.film.on; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  private say(id: string, words: string, r: [string, () => void][] = [], small = '') { this.w.talk2(this.folk.get(id)!, words, r, FOLK[id].name, small); }
  private save(f = false) { this.g.money(f); this.g.keep(true); }

  /** A world is only built when somebody goes there, so that the start of the game stays quick. */
  private build(l: New) {
    if (this.lands[l]) return; const g = this.lands[l] = new Group(); this.group.add(g); if (l === 'country') { this.farm = new Countryside(this.g, this.w); g.add(this.farm.group); return; } if (l === 'abroad') { g.add(this.desk.group); return; } if (l === 'airport') { this.port = new Airport(this.g, this.w); g.add(this.port.group); return; } if (l === 'cabin') { this.jet = new Cabin(this.g, this.w); g.add(this.jet.group); return; } g.add({ stadium, fair, base, moon, station, track }[l]());
    for (const [id, f] of Object.entries(FOLK)) if (f.land === l) { const a = new Person(f.d); a.position.set(f.at[0], -0.1, f.at[1]); this.folk.set(id, a); g.add(a); }
    if (l === 'stadium') {
      g.add(this.stands, this.cups); this.football = new Football(this.g, this.w, g, (r) => this.whistle(r)); this.shelf();
    }
    if (l === 'track') this.race = new Racing(this.g, this.w, g);
    if (l === 'fair') { this.merry.position.set(FAIR.round[0], -0.1, FAIR.round[1]); const h = hub(); h.position.set(FAIR.whales[0], -0.1, FAIR.whales[1]); this.moony.to(...([FAIR.moony[0], -0.1, FAIR.moony[1]] as const), 0.1, true); this.fox.to(FAIR.riddle[0], -0.1, FAIR.riddle[1], -0.2, true); g.add(this.merry, h, ...this.whales, ...this.cars, this.moony.g, this.fox.g); }
    if (l === 'base') { this.rocket.position.set(BASE.pad[0], 0, BASE.pad[1]); this.flame.visible = false; this.gyro.position.set(BASE.spin[0], 1.42, BASE.spin[1]); this.rocket.add(this.flame); g.add(this.rocket, this.gyro); }
    if (l === 'moon') { this.rover.to(MOON.rover[0], -0.1, MOON.rover[1], 0.5, true); this.rocks.forEach((m, i) => { m.position.set(MOON.rocks[i][0], -0.1, MOON.rocks[i][1]); g.add(m); }); this.pole.position.set(MOON.flag[0], -0.1, MOON.flag[1]); g.add(this.rover.g, this.pole); }
    if (l === 'station') { this.wings.forEach((m, i) => { m.position.set(DECK.panels[i][0], -0.2, DECK.panels[i][1] - 1.8); g.add(m); }); this.wing(); }
  }
  private wing() { this.wings.forEach((m, i) => { const ok = this.mended(i); m.clear(); m.add(panel(ok)); m.rotation.z = ok ? 0 : [0.16, -0.22, 0.12][i]; }); }
  /** The one next to the hatch comes first. */
  private mended(i: number) { return i >= PANELS - this.t.space.panels; }

  // ---- what the camera and the feet need to know
  get speed() { const l = this.land; return this.match ? this.football!.speed : l === 'country' ? this.farm?.speed ?? 1 : this.riding ? 1.7 : l === 'moon' ? 0.85 : l === 'station' ? 0.62 : 1; }
  /** Only the tests use this. */
  get police() { return this.farm?.where().police ?? []; }
  get y() { const l = this.land; if (l === 'country') return this.farm?.y ?? -0.1; return this.riding ? 0.48 : l === 'station' ? (onDeck(this.w.z) ? 0.3 : 0.25) + Math.sin(this.clock * 1.3) * 0.13 : -0.1; }
  view(): { x: number; y: number; z: number; w: number; h: number; pitch: number } | null {
    const l = this.land, { x, z } = this.w; if (!isNew(l)) return null; if (l === 'country' && this.farm) return this.farm.view(); if (l === 'abroad' && this.trip) return this.trip.view(); if (l === 'airport' && this.port) return this.port.view(); if (l === 'cabin' && this.jet) return this.jet.view(); const p = this.g.folk.me.p.g.position;
    if (this.on?.kind === 'train') return { x: p.x, y: p.y + 0.6, z: p.z, w: 15, h: 10, pitch: 0.42 }; if (this.on?.kind === 'whale') return { x: FAIR.whales[0], y: 2.4, z: FAIR.whales[1], w: 13, h: 9, pitch: 0.2 }; if (this.on?.kind === 'lift') return { x: BASE.pad[0], y: 3.4 + this.rocket.position.y * 0.75, z: BASE.pad[1], w: 16, h: 13, pitch: 0.12 };
    if (l === 'track') return this.racing ? this.race!.view() : { x, y: 2.2, z, w: 19, h: 12, pitch: 0.36 };
    if (l === 'stadium') return this.match ? this.football!.view() : { x, y: 1.6, z, w: 18, h: 11, pitch: z > 421 && z < 426 ? 0.62 : 0.4 }; if (l === 'fair') return this.gaze > 0 ? { x, y: 8, z: z - 3, w: 26, h: 18, pitch: 0.04 } : { x, y: z < 416 ? 3.4 : 2.2, z, w: 18, h: 12, pitch: 0.28 };
    if (l === 'base') return this.at(BASE.rocket, 5) ? { x, y: 4.2, z, w: 18, h: 13, pitch: 0.16 } : { x, y: 1.9, z, w: 17, h: 11, pitch: 0.32 }; if (l === 'moon') return { x, y: 2, z, w: 18, h: 11, pitch: 0.2 }; return onDeck(z) ? { x, y: this.gaze > 0 ? 2 : 1.65, z: 408, w: this.gaze > 0 ? 6 : 12, h: this.gaze > 0 ? 4 : 5.6, pitch: 0.1 } : { x, y: 0.2, z, w: 17, h: 11, pitch: 0.44 };
  }
  off() {
    const k = this.on?.kind; if (!k) return; this.on = null; const { a, p } = this.g.folk.me; a.pose = 'stand'; a.visible = true; p.rx = 0; a.rotation.z = 0; [this.w.x, this.w.z] = k === 'round' ? [630, 425] : k === 'whale' ? [672, 425] : k === 'train' ? [618, 410] : k === 'spin' ? [770.6, 427.6] : k === 'sleep' ? [976, 407.8] : (BASE.rocket as unknown as Spot2); p.to(this.w.x, this.y, this.w.z, 0, true); this.w.ry = 0; p.jump(3);
  }
  leave() { this.off(); this.farm?.leave(); this.trip?.leave(); this.port?.leave(); this.jet?.leave(); this.football?.stop(); this.race?.stop(); this.riding = false; this.gaze = 0; }

  // ---- one big button
  action(): Act {
    const { g, t, w } = this, me = g.folk.me, l = this.land;
    if (this.match || this.racing) return null;
    if (l === 'country') return this.farm?.action() ?? null; if (l === 'abroad') return this.trip?.action() ?? null; if (l === 'airport') return this.port?.action() ?? null; if (l === 'cabin') return this.jet?.action() ?? null;
    if (this.on) return this.on.kind === 'lift' ? null : { name: this.on.kind === 'sleep' ? 'Wake up' : 'Get off', f: () => this.off() };
    for (const [id, f] of Object.entries(FOLK)) if (f.land === l && this.at(f.at, id === 'juno' ? 1.4 : 2)) return { name: `Talk to ${f.name}`, f: () => this.talk(id) };
    if (l === 'track') { if (this.at(RACE.car, 3.9)) return { name: 'Get into the racing car', f: () => this.race!.page() }; if (this.at(RACE.cups, 3)) return { name: 'My racing cups', f: () => { const r = t.racing; w.think(r.wins ? `${r.wins} ${r.wins === 1 ? 'cup' : 'cups'} from Silver Bend, and my best lap took ${r.best.toFixed(1)} seconds.` : 'An empty shelf. The first cup from Silver Bend will stand here!'); } }; }
    if (l === 'stadium') { if (this.at([FIELD.x, FIELD.z], 9) || this.at(STAD.gate, 2.4)) return { name: 'Play a match', f: () => this.kickoff() }; if (this.at(STAD.cups, 2.6)) return { name: 'Look at the golden cups', f: () => { sfx.count(5); const p = t.pro; w.think(p.wins ? `${p.wins === 1 ? 'One cup stands' : `${p.wins} cups stand`} here with my name on it${golds(t) ? `, and ${golds(t)} of them ${golds(t) === 1 ? 'is' : 'are'} golden` : '. Every third one is golden'}. I have shot ${p.goals} ${p.goals === 1 ? 'goal' : 'goals'}.` : 'An empty shelf with my name on it. My first cup will stand here!'); } }; }
    if (l === 'fair') {
      if (this.at(FAIR.round, 5.6)) return { name: 'Ride the merry-go-round', f: () => { this.on = { kind: 'round', t: 0 }; sfx.tune(); } }; if (this.at(FAIR.whales, 5.6)) return { name: 'Fly on a whale', f: () => { this.on = { kind: 'whale', t: 0 }; sfx.whee(); } }; if (this.at(FAIR.train, 3)) return { name: 'Ride the star train', f: () => { this.on = { kind: 'train', t: 0 }; this.train = 0; sfx.whistle(); } };
      if (this.at(FAIR.moony, 2.2)) return { name: 'Hug Moony', f: () => { sfx.giggle(); this.moony.jump(4); this.moony.boing(6); me.p.jump(3); w.think(['Moony is soft like a cloud, and smells of vanilla.', 'Moony says nothing, and understands everything.', 'Moony shows me the way to the star train!'][Math.floor(this.clock) % 3]); } };
      if (this.at(FAIR.riddle, 2.4)) return { name: 'Ask the riddle fox', f: () => { this.fox.jump(3); w.brains.ask('logic', null, 'The riddle fox', null); } }; if (this.at(FAIR.castle, 3.4)) return { name: 'Light the fireworks', f: () => this.fireworks() }; if (this.at(FAIR.tree, 2.8)) return { name: 'Make a wish', f: () => { sfx.tune(); w.think('I tell nobody what I wished for. That is the rule of the lantern tree.'); } };
    }
    if (l === 'base') { if (this.at(BASE.rocket, 2.6)) return { name: this.packed ? 'Climb into the rocket' : 'Look up at the rocket', f: () => { if (this.packed) this.where_(); else { sfx.lift(); w.think('So high! Before anybody flies, somebody must pack. Commander Ilse knows how.'); } } }; if (this.at(BASE.spin, 3)) return { name: 'Train in the spin chair', f: () => { this.on = { kind: 'spin', t: 0 }; sfx.whee(); } }; if (this.at(BASE.dish, 3.6)) return { name: 'Listen to the stars', f: () => { sfx.count(2); w.brains.ask('space', null); } }; }
    if (l === 'moon') {
      if (this.riding) return { name: 'Get out', f: () => { this.riding = false; me.a.pose = 'stand'; me.p.jump(2.4); } };
      const i = MOON.rocks.findIndex((p, n) => !t.space.rocks.includes(n) && this.at(p, 1.9)); if (i >= 0) return { name: 'Pick up the stone', f: () => { pickRock(t, i); this.save(t.space.rocks.length === ROCKS.length); sfx.count(3 + i); w.think(`It is ${ROCKS[i].name}! ${ROCKS[i].say} ${t.space.rocks.length === ROCKS.length ? 'Now I have all five.' : `That is ${t.space.rocks.length} of ${ROCKS.length}.`}`); } };
      if (this.at(MOON.flag, 2)) return { name: t.space.flag ? 'Salute my flag' : 'Plant my flag', f: () => { if (!t.space.flag) { t.space.flag = true; t.stars++; this.save(true); sfx.cheer(); w.think('A white flag with a 7. It will never wave, because there is no wind up here. And my footprints stay for ages!'); } else { me.a.pose = 'wave'; g.later(1.4, () => { me.a.pose = 'stand'; }); sfx.lift(); } } };
      if (this.at([this.rover.x, this.rover.z], 2)) return { name: 'Drive the Moon car', f: () => { this.riding = true; sfx.lift(); } }; if (this.at([MOON.home[0], 413], 2.6)) return { name: 'Back into the lander', f: () => this.where_() };
      return { name: 'Moon jump', f: () => { me.p.jump(4.6); sfx.whee(); } };
    }
    if (l === 'station') {
      if (!onDeck(w.z)) { const i = PANELS - 1 - t.space.panels; if (i >= 0 && this.at(DECK.panels[i], 2)) return { name: this.screws ? 'Turn it again' : 'Mend the sun wing', f: () => this.mend(i) }; if (this.at(DECK.hatch, 2.2)) return { name: 'Go back inside', f: () => this.lock(false) }; return { name: 'Do a somersault', f: () => { me.p.rx = 0; me.a.rotation.x = -6.28; sfx.whee(); } }; }
      if (this.at(DECK.fly, 1.7)) return { name: 'Fly home', f: () => this.where_() }; if (this.at(DECK.lock, 1.7)) return { name: 'Go on a space walk', f: () => this.lock(true) };
      if (this.at(DECK.window, 1.8)) return { name: 'Look out of the window', f: () => { this.gaze = 7; sfx.lift(); w.think(['No borders down there. Only blue, green and white.', 'The sun comes up 16 times a day here!', 'Everybody I know is on that ball.'][Math.floor(this.clock) % 3]); } };
      if (this.at(DECK.plants, 1.8)) return { name: 'Water the space garden', f: () => { t.space.plants++; sfx.drip(); g.keep(true); w.think(t.space.plants % 3 ? 'The drops fly like little glass balls, straight to the roots.' : 'A tomato! The first fresh food for the whole crew this week.'); } };
      if (this.at(DECK.food, 1.6)) return { name: 'Eat a flying meal', f: () => { give(this.t, 'food', 50); sfx.munch(); for (let i = 0; i < 6; i++) { const m = bubble(['#ff9d2e', '#62c76b', '#ff7da0'][i % 3]); this.lands.station!.add(m); this.food.push({ m, t: -i * 0.12, a: i }); } } }; if (this.at(DECK.bed, 1.6)) return { name: 'Sleep on the wall', f: () => { this.on = { kind: 'sleep', t: 0 }; sfx.lift(); } };
    }
    return null;
  }

  // ---- people
  private talk(id: string) {
    const { t, g, w } = this;
    if (g.visiting) { this.say(id, 'Any friend is welcome here. Have a look around!'); return; }
    if (id === 'nura') { this.office(); return; }
    if (id === 'zadie') { this.say('zadie', 'Welcome to Silver Bend! I am the engineer, and that car on the plate has your number. What do you want to know?', [['How do I win?', () => this.say('zadie', 'Slow in, fast out! Brake before the bend, cut through the inside, and keep your boost for the long straight.', [['To the car!', () => { this.g.bubble.hide(); this.race!.page(); }]])], ['Why different tyres?', () => this.say('zadie', 'Soft rubber sticks to the road, but it wears away. Hard rubber lasts. Rain tyres have deep lines, and the water runs out through them.', [['Clever!', () => this.g.bubble.hide()]], 'A choice for you: fast now, or steady to the end?')], ['Is it safe?', () => this.say('zadie', 'Helmet, belt, a strong bar over your head, and walls of tyres. Racing cars belong on a race track, never on a street!', [['I understand', () => this.g.bubble.hide()]])]]); return; }
    if (id === 'ola') { const up = league(t); this.say('ola', t.pro.games ? `You shot ${t.pro.goals} goals in ${t.pro.games} ${t.pro.games === 1 ? 'match' : 'matches'}. Now we play in the ${LEAGUE[up].toLowerCase()}. Shall I tell you a secret?` : 'Welcome to the stadium! Five times you attack, and five times you stand in the goal. Win, and you lift a cup!', [['How do I play?', () => this.say('ola', 'Somebody runs at you? Pass to a friend, or dribble past in the last moment. Near the goal, look at the free corner and shoot. Then you are the keeper: run up and down, and press Save when the ball flies.', [['Got it!', () => this.kickoff()], ['Later', () => this.g.bubble.hide()]])], ['My football shirt', () => { this.g.bubble.hide(); this.wardrobe(); }], ['A thinking game', () => w.brains.ask('numbers', null, 'Coach Ola', FOLK.ola.d)], ['Let us play!', () => this.kickoff()]]); return; }
    if (id === 'toffee') { this.say('toffee', 'Star ice, warm waffles, pink clouds on a stick! Everything costs 2 coins.', [['Star ice', () => this.treat('It tastes of cold milk and summer.')], ['A pink cloud', () => this.treat('Mostly air and a little sugar. My tongue is pink now!')], ['Just looking', () => this.say('toffee', 'Looking is free, and smelling, too.')]]); return; }
    if (id === 'juno') { this.say('juno', 'Hello up here! I have not walked for five months. My legs forget how it goes, so I do sport for two hours every day.', [['Ask me something', () => w.brains.ask('space', null, 'Juno', FOLK.juno.d)], ['What do you miss?', () => this.say('juno', 'Rain. And the smell of bread. Tell the people at the bakery!')]], this.t.space.panels < PANELS ? 'A stone hit our sun wings. Can you go outside and mend them?' : 'All sun wings work, thanks to you.'); return; }
    if (this.packed) { this.say('ilse', 'Everything is on board. The rocket waits for you!'); return; }
    this.say('ilse', t.space.trips ? 'Back again? The Moon asked about you. First we pack, as always.' : 'So you want to go up there? Good. Up there is no shop and no air. So the first job of every astronaut is packing.', [['Let us pack!', () => { this.began = performance.now(); this.packing(pack(g.player.mode, t.space.trips)); }], ['A star question', () => w.brains.ask('space', null)], ['Not yet', () => this.say('ilse', 'Fear is fine. I had it four times. Try the spin chair first!')]]);
  }
  private treat(words: string) { const t = this.t; if (t.coins < 2) { this.say('toffee', 'No coins? Then smell twice, that is free. One small job, and you come back.'); return; } t.coins -= 2; give(t, 'food', 30); give(t, 'fun', 15); this.save(true); sfx.munch(); this.g.folk.me.p.boing(6); this.w.think(words); }

  // ---- packing and flying
  private began = 0;
  private packing(p: Pack, words = '') {
    const ph = this.w.phone, mode = this.g.player.mode, steps = mode === 'easy' ? [1] : [10, 1], rows = (['air', 'meals'] as const).map((k) => { const row = el('coins packs'), n = el('tray', `${k === 'air' ? 'Air bottles' : 'Meals'}: ${p.got[k]}`); row.append(n); for (const s of steps) { const b = (d: number) => { p.got[k] = Math.max(0, Math.min(999, p.got[k] + d)); if (d > 0) sfx.count(1 + (p.got[k] % 7)); else sfx.land(); this.packing(p); }, more = wide(`+${s}`, () => b(s), 'coin'), less = wide(`−${s}`, () => b(-s), 'coin less'); more.setAttribute('aria-label', `${s} more ${k}`); less.setAttribute('aria-label', `${s} less ${k}`); row.append(more, less); } return row; });
    const pair = el('pair'); pair.append(wide('Give a hint', () => this.packing(p, packHint(p, mode))), wide('Ready to fly', () => { const no = checkPack(p); if (no) { sfx.giggle(); this.packing(p, no); return; } void keepNote(this.g.player, packNote(p, Math.min(600, Math.round((performance.now() - this.began) / 1000)), mode)); this.packed = true; ph.close(); sfx.cheer(); this.say('ilse', 'Exactly right, not a gram too much! The rocket stands over there. Good luck, astronaut.', [['Let us go!', () => { this.g.bubble.hide(); [this.w.x, this.w.z] = BASE.rocket as unknown as Spot2; this.w.arrive(); this.where_(); }], ['I walk there', () => this.g.bubble.hide()]]); }, 'sun'));
    ph.show('Packing for space', () => ph.close(), el('', p.text, 'p'), ...(words ? [el('said', words)] : []), ...rows, pair);
  }
  private where_() {
    const l = this.land, all: [Land, string][] = [['moon', 'To the Moon'], ['station', 'To the station'], ['base', 'Home to Star Base']]; this.w.talk2(this.g.folk.me.a, l === 'base' ? 'Where do I fly today?' : 'The engines are warm. Where to?', all.filter(([k]) => k !== l).map(([k, n]) => [n, () => { this.g.bubble.hide(); this.riding = false; if (l === 'base') { this.packed = false; this.on = { kind: 'lift', t: 0, to: k as 'moon' }; } else this.arrive(k as 'moon'); }]), '');
  }
  private arrive(k: 'moon' | 'station' | 'base') { const t = this.t, first = k !== 'base' && !t.been.includes(k); this.w.lands.travel('rocket', GATES[k], { moon: 'To the Moon!', station: 'To the station!', base: 'Back to Earth!' }[k], () => { if (first) { t.been.push(k); t.stars++; } if (k !== 'base') { t.space.trips++; change(t, 12, k === 'moon' ? 'You walked on the Moon.' : 'You floated through the space station.'); } this.save(first); this.w.think(k === 'moon' ? 'I weigh only as much as a cat here! Everything is so quiet.' : k === 'station' ? 'My feet do not need the floor any more!' : 'Solid ground! And it smells of grass.'); }); }
  private lock(out: boolean) { sfx.whistle(); const [x, z] = out ? DECK.hatch : [DECK.lock[0], 407.8]; [this.w.x, this.w.z] = [x, out ? z + 1 : z]; this.g.folk.me.p.to(this.w.x, this.y, this.w.z, 0, true); this.g.frameView(true); if (out) { this.t.space.walks++; this.g.keep(true); this.w.think(this.t.space.walks === 1 ? 'Nothing above me, nothing below me. Only a rope, and the whole Earth.' : this.t.space.panels < PANELS ? 'There is a dark sun wing on the left. It needs new screws.' : 'All wings shine blue. What a view!'); } }
  private mend(i: number) { sfx.bounce(); this.g.folk.me.p.boing(5); if (++this.screws < 3) { sfx.count(this.screws * 2); return; } this.screws = 0; const t = this.t; t.space.panels++; t.coins += 5; const all = t.space.panels === PANELS; if (all) { t.stars += 2; t.fame += 3; } this.wing(); this.save(true); sfx.cheer(); this.w.think(all ? 'All three wings drink sunlight again. The whole station has light, and I did that!' : `It shines again! 5 coins for my work. ${i} more to go.`); }

  // ---- the career
  /** Nura tells you what she knows, but the name under the paper is yours. */
  private office() {
    const t = this.t, p = t.pro, ph = this.w.phone, up = league(t), back = () => ph.close(), c = p.club ? CLUBS[p.club] : null, l = calls(t), rows: Node[] = [];
    rows.push(ph.row(c?.colour ?? '#8d93a8', c ? `${c.name}: ${p.left} ${p.left === 1 ? 'match' : 'matches'} left` : 'No club yet', c && p.left ? `${p.wage} coins for every match. ${c.about}` : 'Two clubs would like to have you.'), ph.row('#ffc83d', LEAGUE[up], `${p.games} matches, ${p.goals} goals, ${p.wins} wins`), ph.row('#e2466e', label(t.fans.n), club(t.fans.n)));
    if (!p.left) rows.push(wide('Show me the contracts', () => this.contracts(offers(t, this.g.player.mode), performance.now()), 'sun')); if (p.brand) rows.push(ph.row(brand(p.brand).colour, brand(p.brand).name, `${brand(p.brand).per} coins more for every match, ${p.ads} left`)); else if (p.club) rows.push(...(l.length ? [wide(l.length === 1 ? 'One brand called' : `${l.length} brands called`, () => this.brands(), 'sun')] : [el('said', `Brands call when ${Math.max(20, BRANDS.water.fans)} fans know you.`)]));
    ph.show('Nura, your agent', back, el('', p.games ? 'I read the small letters for you. But the name under the paper is always yours.' : 'Every big player began in a street league. Play, and I look for a club that treats you well.', 'p'), ...rows, el('said', 'The clubs and brands here are all invented.'));
  }
  private contracts(l: Offer[], began: number, tries = 0, words = '') {
    const t = this.t, ph = this.w.phone, best = Math.max(...l.map(worth)), yes = (o: Offer) => { void keepNote(this.g.player, matchNote(tries, Math.min(600, Math.round((performance.now() - began) / 1000)), league(t))); sign(t, o); this.save(true); sfx.cheer(); ph.show('Signed!', null, el('', `Welcome to ${CLUBS[o.club].name}!`, 'h2'), el('', `${o.once} coins today, and ${o.wage} for each of ${o.games} matches. All together that is ${o.once} + ${o.wage} × ${o.games} = ${worth(o)} coins.`, 'p'), wide('To the pitch!', () => { ph.close(); this.kickoff(); }, 'sun'), wide('Later', () => ph.close())); };
    ph.show('Two contracts', () => this.office(), el('', words || `Both are for ${l[0].games} matches. Which one brings you more in the end?`, 'p'), ...l.flatMap((o) => [ph.row(CLUBS[o.club].colour, CLUBS[o.club].name, `${o.once} coins today, and ${o.wage} coins for every match`), wide(`Sign with ${CLUBS[o.club].name}`, () => { if (worth(o) < best && !tries) { sfx.drip(); this.contracts(l, began, 1, `Wait a moment! Money today looks big. Count ${o.wage} coins, ${o.games} times, and add the ${o.once}. Then do the same with the other one. You may still choose what you like.`); return; } yes(o); }, 'sun')]));
  }
  private brands() {
    const t = this.t, ph = this.w.phone; ph.show('Brands', () => this.office(), el('', 'They want your face next to their name. People believe you, so ask yourself if it is true.', 'p'), ...calls(t).flatMap((b: BrandId) => { const q = brand(b); return [ph.row(q.colour, `${q.name}: "${q.slogan}"`, `${q.ask} ${q.once} coins now, ${q.per} more for each of ${q.games} matches.`), wide(`Yes to ${q.name}`, () => { if (!deal(t, b)) return; this.save(true); sfx.cheer(); this.office(); }, 'sun')]; }), wide('Not today', () => this.office()));
  }

  private shout(s: string) { document.querySelector('.shout')?.remove(); const e = el('shout', s); this.g.layer.append(e); setTimeout(() => e.remove(), 1300); }
  // ---- after the match
  private whistle(r: Result) {
    const { us, them, mine, assists, saves } = r, t = this.t, ph = this.w.phone; [this.w.x, this.w.z] = STAD.gate as unknown as Spot2; this.w.arrive(); if (this.g.visiting) { this.w.think(`${us} to ${them}! What a match.`); return; }
    const was = t.pro.brand, p = played(t, mine, them, us), n = (k: number, one: string, more: string) => `${k} ${k === 1 ? one : more}`, sum = [`${p.wage} for the match`, ...(p.goals ? [`${p.goals} for the goals`] : []), ...(p.ad && was ? [`${p.ad} from ${brand(was).name}`] : [])]; this.save(true); if (!p.won) sfx.tune(); this.w.lands.hurray(4); this.shelf();
    ph.show(`${us} to ${them}`, null, el('', p.gold ? 'The golden cup is yours!' : p.won ? 'You won the cup!' : us === them ? 'A draw! Both teams swap shirts.' : 'They won today. You shake hands, and you know what to train.', 'h2'), el('', `You: ${n(mine, 'goal', 'goals')}, ${n(assists, 'pass to a goal', 'passes to goals')}, ${n(saves, 'ball saved', 'balls saved')}`, 'p'), el('', `${sum.join(' + ')} = ${p.all} coins`, 'p'), ...(p.back ? [el('said', `${p.back} of them go to the bank, for what you owe.`)] : []), el('said', `${p.fame} more fame · ${n(t.pro.wins, 'cup', 'cups')} so far · ${n(t.pro.goals, 'goal', 'goals')} of your own`), ...(p.gold ? [el('', 'Every third win is a golden one. One golden cup stands in the club house, and one waits in your Things at home.', 'p')] : []), ...(p.up ? [el('', `You climbed up! Now you play in the ${LEAGUE[p.up].toLowerCase()}.`, 'p')] : []), ...(p.boot ? [el('', 'A golden boot for 25 goals! It waits in your Things at home.', 'p')] : []), ...(p.news ? [ph.row(p.news.colour, p.news.name, p.news.later)] : []), ...(p.end ? [el('', 'Your contract is finished. Nura has new ones for you.', 'p')] : []),
      wide('Play again', () => { ph.close(); this.kickoff(); }, 'sun'), ...(p.end || !t.pro.club ? [wide('To Nura, my agent', () => { [this.w.x, this.w.z] = [563.4, 414.4]; this.w.arrive(); this.office(); })] : []), wide('My football shirt', () => this.wardrobe()), wide('Out of the stadium', () => ph.close()));
  }
  private kickoff() { this.g.bubble.hide(); this.w.phone.close(); if (this.w.bag.riding) this.w.bag.stop(); this.build('stadium'); this.football!.begin(); }
  /** The cups you won stand on a shelf at the club house. */
  private shelf() { const s = this.cups; s.clear(); const p = this.t.pro.wins, g = Math.min(5, golds(this.t)), n = Math.min(5, p - golds(this.t)); for (let i = 0; i < n + g; i++) { const m = cup(i < g); m.position.set(567.2 + (i % 5) * 0.85, i < g ? 0.82 : 0.32, i < g ? 410.7 : 411.25); if (i >= g) m.position.x = 567.2 + (i - g) * 0.85; m.scale.setScalar(i < g ? 0.95 : 0.75); s.add(m); } if (n + g) { const k = drawn('cupshelf', (q) => { q.box(568.9, -410.7, -0.1, 4.6, 0.55, 0.92, '#5b46c9', { bev: 0.04 }).box(568.9, -411.25, -0.1, 4.6, 0.55, 0.42, '#7b61e0', { bev: 0.04 }); }); s.add(k); } }
  /** The changing room: a pattern, two colours and a number. */
  private wardrobe() {
    const t = this.t, ph = this.w.phone, s = t.strip, again = () => { sfx.dress(); this.g.keep(true); this.wardrobe(); }, cuts = el('pair'), row = el('row'), num = el('coins packs');
    for (const c of Object.keys(CUTS) as StripCut[]) cuts.append(wide(CUTS[c], () => { s.cut = c; again(); }, s.cut === c ? 'chosen sun' : ''));
    PAIRS.forEach(([a, b], i) => { const q = button('', `Shirt colours ${i + 1}`, () => { s.pair = i; again(); }, `swatch ${s.pair === i ? 'chosen' : ''}`); q.style.setProperty('--c', `linear-gradient(135deg, ${a} 55%, ${b} 55%)`); q.style.background = `linear-gradient(135deg, ${a} 55%, ${b} 55%)`; row.append(q); });
    const by = (d: number, name: string) => { const q = wide(d > 0 ? `+${d}` : `−${-d}`, () => { s.num = Math.max(1, Math.min(99, s.num + d)); again(); }, `coin ${d < 0 ? 'less' : ''}`); q.setAttribute('aria-label', name); return q; }; num.append(el('tray', `Number ${s.num}`), by(10, '10 more'), by(1, '1 more'), by(-1, '1 less'), by(-10, '10 less'));
    const look = el('shirts'), a = new Person(kitted(t)), b = new Person(kitted(t)); b.rotation.y = Math.PI; look.append(this.g.stage.thumb(a, '#dff3e4', 260), this.g.stage.thumb(new Group().add(b), '#dff3e4', 260));
    ph.show('My football shirt', () => ph.close(), look, row, cuts, num, wide('To the pitch!', () => { ph.close(); this.kickoff(); }, 'sun'));
  }

  // ---- lights in the sky
  private fireworks() { this.show = 7; this.gaze = 7; sfx.whistle(); this.g.folk.me.a.pose = 'up'; this.g.later(2, () => { if (!this.on) this.g.folk.me.a.pose = 'stand'; }); }
  private rocketUp() {
    const n = 90, pos = new Float32Array(n * 3), v = new Float32Array(n * 3), col = new Float32Array(n * 3), x = FAIR.castle[0] + (Math.random() - 0.5) * 16, y = 13 + Math.random() * 6, z = 399, c = new Color(TINT[Math.floor(Math.random() * 5)]), sp = 3 + Math.random() * 2; for (let i = 0; i < n; i++) { const a = i * 2.4, h = 1 - (2 * i) / n, r = Math.sqrt(1 - h * h); pos.set([x, y, z], i * 3); v.set([Math.cos(a) * r * sp, h * sp, Math.sin(a) * r * sp], i * 3); const q = i % 5 ? c : new Color('#ffffff'); col.set([q.r * 1.6, q.g * 1.6, q.b * 1.6], i * 3); }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(pos, 3)); g.setAttribute('color', new BufferAttribute(col, 3)); const p = new Points(g, new PointsMaterial({ size: 0.42, vertexColors: true, transparent: true, depthWrite: false })); p.frustumCulled = false; this.lands.fair!.add(p); this.lights.push({ p, v, t: 0 }); sfx.count(1 + Math.floor(Math.random() * 7));
  }

  /** Moves the child while something carries them. */
  carry(dt: number) {
    if (this.trip?.on) return this.trip.carry(dt); if (this.port?.on) return this.port.carry(dt); if (this.jet?.on) return this.jet.carry(dt); if (this.farm?.up || this.farm?.film.on) return this.farm.carry(dt);
    if (this.race?.carry(dt)) return true;
    const o = this.on, { a, p } = this.g.folk.me, w = this.w; if (!o) return false; o.t += dt; a.walking = false;
    if (o.kind === 'round') { const q = this.merry.rotation.y - 0; a.pose = 'sit'; w.x = FAIR.round[0] + Math.cos(q) * 2.45; w.z = FAIR.round[1] - Math.sin(q) * 2.45; w.ry = q + Math.PI; p.to(w.x, 0.44 + Math.sin(o.t * 2.4) * 0.12, w.z, w.ry, true); if (o.t > 16) this.off(); return true; }
    if (o.kind === 'whale') { const m = this.whales[0].position; a.pose = 'sit'; w.x = m.x; w.z = m.z; w.ry = this.whales[0].rotation.y; p.to(m.x, m.y + 0.02, m.z, w.ry, true); if (o.t > 16) this.off(); return true; }
    if (o.kind === 'train') { const m = this.cars[0], u = this.train; a.pose = u > 0.36 && u < 0.62 ? 'up' : 'sit'; w.x = m.position.x; w.z = m.position.z; w.ry = m.rotation.y; p.to(w.x, m.position.y + (a.pose === 'up' ? -0.25 : -0.12), w.z, w.ry, true); if (u >= 1) { this.off(); this.train = 0; sfx.cheer(); w.think('Again! My tummy is still up there.'); } return true; }
    if (o.kind === 'spin') { a.pose = 'sit'; [w.x, w.z] = BASE.spin as unknown as Spot2; p.to(w.x, 0.62, w.z, o.t * 7, true); if (o.t > 5) { this.off(); w.think('Which way is up? Good that I tried this before the rocket!'); } return true; }
    if (o.kind === 'sleep') { a.pose = 'stand'; w.x = 976; w.z = 406.2; w.ry = 0; p.to(976, 0.5, 406.1, 0); if (o.t > 8) { this.off(); w.think('I slept standing up, or lying down? Nobody can tell up here.'); } return true; }
    a.visible = false; [w.x, w.z] = [BASE.pad[0], BASE.pad[1]]; p.to(w.x, 0, w.z, 0, true); const n = Math.ceil(LIFT - o.t), was = Math.ceil(LIFT - (o.t - dt)); if (n !== was && n >= 0 && n < 4) { this.shout(n ? String(n) : 'Lift-off!'); if (n) sfx.count(4 - n); else sfx.whee(); }
    const f = Math.max(0, o.t - LIFT); this.flame.visible = o.t > LIFT - 0.5; this.flame.scale.setScalar(0.85 + Math.random() * 0.3); this.rocket.position.set(BASE.pad[0] + (f && f < 1 ? Math.random() * 0.05 : 0), f * f * 2.3, BASE.pad[1]); if (f > 2.7) { const to = o.to!; this.on = null; a.visible = true; this.flame.visible = false; this.arrive(to); this.g.later(2, () => { this.rocket.position.y = 0; }); } return true;
  }
  tick(dt: number, here: boolean) {
    const l = this.land, { w, t, g } = this, me = g.folk.me; this.clock += dt; if (l !== this.last) { if (isNew(this.last)) this.leave(); this.last = l; } if (isNew(l)) this.build(l); for (const [k, m] of Object.entries(this.lands)) m.visible = k === l || (k === 'base' && this.rocket.position.y > 0 && l === 'base');
    if (here && isNew(l)) t.walk = this.racing ? [...GATES.track] : [w.x, w.z]; const suit = here && suited(t); if (this.wasSuit !== suit && here) { const first = this.wasSuit === null && !suit; this.wasSuit = suit; if (!first) g.dress(); } me.p.pull = here && l === 'moon' ? 4.4 : here && l === 'station' ? 7 : 22;
    const up = l === 'moon' || l === 'station'; this.sky.visible = up; if (up) this.sky.position.set(w.x, 0, w.z); if (!isNew(l)) return; this.gaze = me.a.walking ? 0 : Math.max(0, this.gaze - dt);
    for (const [id, f] of Object.entries(FOLK)) if (f.land === l) { const a = this.folk.get(id)!, d = Math.hypot(f.at[0] - w.x, f.at[1] - w.z), want = here && d < 3.4 ? Math.atan2(w.x - f.at[0], w.z - f.at[1]) : 0.12; a.rotation.y += Math.atan2(Math.sin(want - a.rotation.y), Math.cos(want - a.rotation.y)) * Math.min(1, dt * 7); if (id === 'juno') a.position.y = 0.4 + Math.sin(this.clock) * 0.12; if (d < 26) a.tick(dt); }
    if (l === 'country') { this.farm!.tick(dt, here); return; } if (l === 'abroad') { this.trip!.tick(dt, here); return; } if (l === 'airport') { this.port!.tick(dt, here); return; } if (l === 'cabin') { this.jet!.tick(dt, here); return; }
    if (l === 'track') this.race!.tick(dt);
    if (l === 'stadium') {
      const f = this.football!; f.tick(dt, here); const all = SEATS.filter((_, i) => f.on || (i * 7) % 11 < 2); this.stands.put(all.map(([x, y, z, ry], i) => ({ x, y, z, ry, hop: Math.abs(Math.sin(this.clock * (f.cheer ? 9 : 2.6) + i * 1.3)) * (f.cheer ? 0.42 : f.on ? 0.07 : 0.02) })));
    } else if (l === 'fair') {
      this.merry.rotation.y += dt * (this.on?.kind === 'round' ? 0.7 : 0.28); this.whales.forEach((m, i) => { const a = this.clock * 0.55 + i * 1.2566, y = 2 + Math.sin(this.clock * 1.1 + i * 1.9) * 0.9; m.position.set(FAIR.whales[0] + Math.sin(a) * 2.7, y, FAIR.whales[1] + Math.cos(a) * 2.7); m.rotation.y = a + Math.PI / 2; });
      if (this.on?.kind === 'train') { const u = this.train, q = TRACK.getPointAt(Math.min(0.999, u)).y; this.train = Math.min(1, u + (dt / TRAIN) * (u < 0.02 ? 0.7 : Math.max(0.75, 1.75 - q * 0.1))); } this.cars.forEach((c, i) => { const u = (((this.train - i * 0.0125) % 1) + 1) % 1, p = TRACK.getPointAt(u), d = TRACK.getTangentAt(u); c.position.copy(p); c.rotation.order = 'YXZ'; c.rotation.y = Math.atan2(d.x, d.z); c.rotation.x = -Math.asin(Math.max(-1, Math.min(1, d.y))); });
      for (const p of [this.moony, this.fox]) { const d = Math.hypot(p.x - w.x, p.z - w.z); p.ry = here && d < 4 ? Math.atan2(w.x - p.x, w.z - p.z) : Math.sin(this.clock * 0.5) * 0.3; if (p.hop < 0.01 && Math.random() < dt * 0.4) p.jump(2.2); p.tick(dt); }
      if (this.show > 0) { this.show -= dt; if (Math.random() < dt * 2.6) this.rocketUp(); } for (const f of [...this.lights]) { f.t += dt; const a = f.p.geometry.attributes.position as BufferAttribute, k = Math.exp(-dt * 1.3); for (let i = 0; i < a.count; i++) { f.v[i * 3 + 1] -= 1.6 * dt; for (let n = 0; n < 3; n++) { f.v[i * 3 + n] *= k; a.array[i * 3 + n] += f.v[i * 3 + n] * dt; } } a.needsUpdate = true; (f.p.material as PointsMaterial).opacity = Math.max(0, 1 - f.t / 2.2); if (f.t > 2.2) { f.p.removeFromParent(); f.p.geometry.dispose(); (f.p.material as PointsMaterial).dispose(); this.lights.splice(this.lights.indexOf(f), 1); } }
    } else if (l === 'base') { const s = this.on?.kind === 'spin'; this.gyro.rotation.x += dt * (s ? 5 : 0); this.gyro.rotation.z += dt * (s ? 3.4 : 0); this.gyro.rotation.y = s ? this.on!.t * 7 : 0; if (!s) this.gyro.rotation.set(0, 0, 0); }
    else if (l === 'moon') { if (this.riding) { this.rover.to(w.x, -0.1, w.z, w.ry, true); me.a.pose = 'sit'; } this.rover.tick(dt); this.rocks.forEach((m, i) => { m.visible = !t.space.rocks.includes(i); m.rotation.y += dt * 0.4; }); this.pole.visible = t.space.flag; }
    else for (const f of [...this.food]) { f.t += dt; if (f.t < 0) { f.m.visible = false; continue; } f.m.visible = true; const head = new Vector3(w.x, this.y + 1.45, w.z + 0.2), from = new Vector3(DECK.food[0] + Math.sin(f.a * 2) * 0.9, 1.3 + (f.a % 3) * 0.4, 406.2), k = Math.min(1, f.t / 1.6); f.m.position.lerpVectors(from, head, k * k); f.m.position.y += Math.sin(f.t * 4 + f.a) * 0.12; if (k >= 1) { f.m.removeFromParent(); this.food.splice(this.food.indexOf(f), 1); if (f.a % 2) sfx.munch(); } }
  }
  /** Only the tests use this. */
  late() { if (this.racing) this.race!.late(); else this.football?.late(); }
  where() { if (this.land === 'country') return this.farm!.where() as never; if (this.land === 'abroad') return { x: this.w.x, z: this.w.z, ...this.trip!.where() } as never; if (this.land === 'airport') return { x: this.w.x, z: this.w.z, ...this.port?.where() } as never; if (this.land === 'cabin') return { x: this.w.x, z: this.w.z, ...this.jet?.where() } as never; if (this.land === 'track') return (this.race?.where() ?? { x: this.w.x, z: this.w.z }) as never; return this.match ? this.football!.where() : { x: this.w.x, z: this.w.z, ride: this.on?.kind ?? '', suit: !!this.wasSuit }; }
}
