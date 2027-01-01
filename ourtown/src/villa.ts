// Life in Sunset Hills: the villa and its rooms, the pool, the kitchen, parties, the neighbours, and the two people who keep a famous child safe.
import { gear } from './three/metro.ts';
import { Group, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx, speak } from './sound/sound.ts';
import { Gait } from './gait.ts';
import { Shield } from './shield.ts';
import { Person, type Dress } from './three/person.ts';
import { Crowd } from './three/venues.ts';
import { actor, bowl, food, hills, lamp, light, pin } from './three/villa.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { add, CARE, DISH_IDS, DISHES, FOODS, give, guarded, meal, mealNote, moveIn, served, gift, starry, taste, VILLA_PRICE, wild, type DishId, type FoodId, type Meal, type Uniform } from './world/rich.ts';
import { centre, floorOf, HIGH, middle, roomOf, slotAt, thing, type RoomKind } from './world/palace.ts';
import { kind, span, type Item } from './world/town.ts';
import { USES } from './home.ts';
import { Designer } from './designer.ts';
import { LIGHTS } from './three/models.ts';
import { HILLS, landAt, near, POOL, step, VILLA, wet, type Spot2 } from './world/streets.ts';

const SUIT: Dress = { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#ffffff', legs: '#1d2350', coat: '#1d2350', shades: true };
const TINT = ['#ff5d5d', '#ffc83d', '#62c76b', '#4fb0f0', '#7b61e0', '#ff7da0'], LANE = VILLA.x0 + 33;
const TEAM: Dress[] = [{ skin: '#f0c39a', hair: '#c25b2d', style: 'bun', form: 'f', top: '#ffffff', legs: '#1d2350' }, { skin: '#8a5636', hair: '#2d1b3d', style: 'short', form: 'm', top: '#ffffff', legs: '#1d2350' }, { skin: '#c98a5b', hair: '#2d1b3d', style: 'hijab', form: 'f', top: '#ffffff', legs: '#1d2350' }, { skin: '#f7d3b0', hair: '#e0b050', style: 'swept', form: 'm', top: '#ffffff', legs: '#1d2350' }];
const CODE: Record<Uniform, Partial<Dress>> = { suit: { coat: '#1d2350', shades: true }, team: { top: '#7b61e0', legs: '#5b46c9', cut: 'hoodie', shoes: '#ffffff' }, blue: { top: '#3a55b8', legs: '#1d2350', hat: 'police' }, gala: { coat: '#c9962f', legs: '#26202c', trim: true, chain: true }, vest: { top: '#e2ff5d', legs: '#2d2350', cut: 'stripes', hat: 'hard' }, holiday: { top: '#ff7da0', legs: '#ffe6b8', cut: 'star', low: 'shorts', shades: true, hat: 'brim' } };
type Act = { name: string; f: () => void } | null;
export class Villa {
  group = new Group();
  on: { kind: 'sleep' | 'bath' | 'spa' | 'shower' | 'film' | 'slide' | 'seat'; t: number; n: number; id?: string } | null = null;
  private crew = TEAM.map(() => { const a = new Person(SUIT); return { a, p: new Puppet(a), x: 0, z: 0, gait: new Gait(), side: 0 }; }); private worn = ''; shield!: Shield;
  /** Noor and Tomek only come when they are hired. */
  private hired = (i: number) => i < 2 || this.t.year.more.includes((['noor', 'tomek'] as const)[i - 2]);
  /** Bea and Gus in what the child chose for them. */
  dressed(): Dress[] { const u = CODE[this.t.guards]; return TEAM.map((d) => ({ ...d, ...u, ...(d.style === 'hijab' ? { hat: undefined } : {}) })); }
  private hosts = ([['marlow', HILLS.gate, 'Marlow', { ...SUIT, skin: '#a86b43', hair: '#e8e4ee', beard: '#e8e4ee' }], ['vivi', HILLS.vivi, 'Dame Vivi', { skin: '#8a5636', hair: '#e8e4ee', style: 'bun', top: '#e2466e', legs: '#7b2a5c', shades: true }], ['rio', HILLS.rio, 'Rio', { skin: '#e0a272', hair: '#2d1b3d', style: 'long', top: '#ffc83d', legs: '#2d2350' }]] as [string, Spot2, string, Dress][]).map(([id, at, name, d]) => { const a = new Person(d); a.position.set(at[0] + (id === 'marlow' ? 1.9 : 0), -0.1, at[1]); a.rotation.y = 0.1; this.group.add(a); return { id, at, name, a }; });
  private tiles = Array.from({ length: 15 }, (_, i) => ({ i, g: new Group(), c: -1 })); private ball = new Puppet(lamp()); private party = 0; private beat = 0; private guests = new Crowd(14);
  private pins = [0, 1, 2, 3, 4, 5].map((i) => ({ x: LANE + [-0.5, 0, 0.5, -0.25, 0.25, 0][i], z: [404.4, 404.4, 404.4, 404.9, 404.9, 405.4][i], p: new Puppet(pin()), down: false })); private roll: { t: number; x: number } | null = null; private bowl = new Puppet(bowl('#4fb0f0')); private rest = 0;
  /** What moves in the dance room, the bowling room and the cinema. They go where the owner puts the room. */ private halls = { dance: new Group(), bowl: new Group(), cinema: new Group() }; design!: Designer;
  private cast: Object3D[] = []; private film = -1; private clock = 0; private wasWet = false; /** Eyes on the sky, for some seconds. */ gaze = 0;

  constructor(private g: Play, private w: Walk) {
    this.shield = new Shield(g, w); this.group.add(this.shield.group, hills(), this.guests, this.halls.dance, this.halls.bowl, this.halls.cinema, ...this.crew.map((c) => c.a)); this.guests.visible = false; this.design = new Designer(g, w); this.group.add(this.design.group); this.halls.dance.add(this.ball.g); this.halls.bowl.add(this.bowl.g);
    for (const t of this.tiles) { t.g.position.set(VILLA.x0 + 25 + (t.i % 5), -0.1, 406.2 + Math.floor(t.i / 5) * 1.05); this.halls.dance.add(t.g); } this.shine(0);
    this.ball.to(VILLA.x0 + 27, 2.7, 407, 0, true); for (const q of this.pins) { q.p.to(q.x, -0.04, q.z, 0, true); this.halls.bowl.add(q.p.g); } this.bowl.to(LANE + 1.7, 0.14, 408.6, 0, true);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) { const m = actor(i); m.visible = false; m.userData.film = i; m.userData.n = j; this.cast.push(m); this.halls.cinema.add(m); }
    this.place();
  }
  private get t() { return this.g.t; }
  private get here() { return landAt(this.w.x, this.w.z) === 'hills'; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  private shine(n: number) { for (const t of this.tiles) { const c = (t.i * 5 + Math.floor(t.i / 5) + n) % 6; if (c === t.c) continue; t.c = c; t.g.clear(); t.g.add(light(TINT[c])); } }
  /** Rooms can change places: how far this one is from where it stood at first. */
  private off_(is: RoomKind, first: number) { const c = centre(this.t.palace, is); return c === null ? 0 : c - (VILLA.x0 + 3 + first * 6); }
  private place() { for (const [is, i] of [['cinema', 3], ['dance', 4], ['bowl', 5]] as const) { this.halls[is].visible = centre(this.t.palace, is) !== null; this.halls[is].position.x = this.off_(is, i); const f = Math.max(0, floorOf(roomOf(this.t.palace, is))); this.halls[is].position.y = f * HIGH; if (this.halls[is].visible && this.t.palace.at < f && this.room) this.halls[is].visible = false; } }
  /** The middle of the room in which the child is, and how high its floor lies. */
  private get mid() { const s = slotAt(this.w.x, this.w.z, this.t.palace.at); return s < 0 ? this.w.x : middle(s); }
  private get up() { return this.t.palace.at * HIGH; }
  /** Something of the owner's within reach that can do something. */
  private close() {
    const { x, z } = this.w; let best: Item | null = null, far = 0.95; for (const i of this.t.palace.things) { if ((i.f ?? 0) !== this.t.palace.at) continue; const k = kind(i.kind), use = (!!USES[i.kind] || LIGHTS.includes(i.kind)) && !this.g.visiting; if (!use && !k.seats) continue; const [w, d] = span(i), f = k.wall ? Math.hypot(Math.max(0, Math.abs(i.x - x) - w / 2), Math.max(0, z - i.z - 0.9)) : Math.hypot(Math.max(0, Math.abs(i.x - x) - w / 2), Math.max(0, Math.abs(i.z - z) - d / 2)); if (f < far) { far = f; best = i; } } return best;
  }
  /** Sits down, or lies down, on one of the owner's things. */
  sit(i: Item) { this.on = { kind: 'seat', t: 0, n: 0, id: i.id }; sfx.land(); }
  body(id: string) { return this.design.body(id); }
  private touch(i: Item): Act {
    const k = kind(i.kind), use = USES[i.kind], { g } = this; if (use && !g.visiting) return { name: use[0], f: () => g.devices.use(i) };
    if (k.seats) return { name: k.seats[0][3] ? 'Lie down' : 'Sit down', f: () => this.sit(i) }; return { name: i.lit ? 'Light off' : 'Light on', f: () => { if (i.lit) delete i.lit; else i.lit = true; sfx.dress(); this.design.draw(); g.keep(); } };
  }
  /** Which room the child stands in. */
  private get room() { const { x, z } = this.w; const s = this.t.villa ? slotAt(x, z, this.t.palace.at) : -1; return s < 0 ? '' : this.t.palace.rooms[s].is; }
  get swims() { return this.here && !this.t.palace.at && wet(this.t, this.w.x, this.w.z); }
  get y() { return this.t.palace.at ? this.up - 0.1 : this.swims ? -0.62 : -0.1; }
  get speed() { return this.swims ? 0.62 : 1; }
  off() { const on = this.on; if (!on) return; this.on = null; this.film = -1; const { a, p } = this.g.folk.me; a.pose = 'stand'; p.rx = 0; const seat = on.id ? thing(this.t.palace, on.id) : null; [this.w.x, this.w.z] = near(this.t, this.w.x, seat ? seat.z + span(seat)[1] / 2 + 0.4 : Math.max(on.kind === 'bath' ? 407.2 : 406.4, this.w.z)); p.to(this.w.x, this.y, this.w.z, 0, true); p.jump(3); }
  leave() { this.design.close(true); this.off(); this.t.palace.at = 0; }

  action(): Act {
    const { g, t } = this, me = g.folk.me;
    if (this.on) return this.on.kind === 'slide' ? null : { name: this.on.kind === 'sleep' ? 'Get up' : this.on.kind === 'bath' || this.on.kind === 'spa' ? 'Climb out' : this.on.kind === 'shower' ? 'Turn the water off' : this.on.kind === 'seat' ? 'Get up' : 'Stop the film', f: () => this.off() };
    for (const h of this.hosts) if (this.at(h.at, 1.9)) return { name: `Talk to ${h.name}`, f: () => this.talk(h.id) };
    if (this.at(HILLS.fountain, 3.2)) return { name: 'Dip your hands in', f: () => { sfx.drip(); me.p.jump(2.6); } };
    if (this.at(HILLS.view, 2)) return { name: 'Watch the sunset', f: () => { sfx.lift(); this.gaze = 7; this.w.think(['The sun does not go away. We turn away from it, and tomorrow we turn back.', 'So quiet here. What was the best moment of my day?', 'The same sun shines on the villa and on the small houses.'][Math.floor(this.clock) % 3]); } };
    if (!t.villa) return null; const mine = this.close(); if (mine) return this.touch(mine);
    switch (this.room) {
      case 'bed': return { name: 'Lie down', f: () => { this.on = { kind: 'sleep', t: 0, n: 0 }; sfx.lift(); } };
      case 'bath': {
        const dx = this.w.x - this.mid, clean = (n: number) => { t.needs.wash = Math.min(100, t.needs.wash + n); g.keep(); }, soak = { name: 'Take a bubble bath', f: () => { this.on = { kind: 'bath', t: 0, n: 0 }; clean(100); delete t.look.paint; sfx.drip(); g.later(0.5, () => sfx.drip()); this.w.think(['Bubbles are thin skins of soap with air inside. They always want to be round.', 'Warm water, a mountain of foam, and nobody wants anything from me.', 'My duck is the captain of this ship!'][Math.floor(this.clock) % 3]); } };
        if (dx < 0.45) return soak; if (dx < 1.55) return { name: 'Brush my teeth', f: () => { me.a.act('brush'); this.w.ry = Math.PI; sfx.drip(); clean(15); this.w.think('Two minutes: in front, behind, and on top. My teeth are the only ones I get twice.'); } };
        if (this.w.z > 405.7) return { name: 'Use the toilet', f: () => { sfx.drip(); g.later(0.5, () => sfx.whee()); me.p.boing(4); this.w.think('Flush, and then wash my hands. Nobody makes films about it, but everybody does it.'); } };
        return { name: 'Take a shower', f: () => { this.on = { kind: 'shower', t: 0, n: 0 }; clean(100); delete t.look.paint; sfx.drip(); } };
      }
      case 'gym': return this.w.x < this.mid ? { name: 'Run on the machine', f: () => { let n = 0; const go = () => { if (this.room !== 'gym') return; me.p.jump(2.4); sfx.count(1 + n % 7); if (++n < 8) g.later(0.35, go); else this.w.think('One kilometre, and I am still in the same room. My heart is a muscle, too!'); }; go(); } } : { name: 'Lift weights', f: () => { me.a.act('flex'); sfx.lift(); this.w.think('Slowly up, and even slower down. Strong is not loud.'); } };
      case 'books': return { name: 'Read a book', f: () => { me.a.act('type'); g.devices.book(); } };
      case 'play': return this.w.x < this.mid + 0.4 ? { name: 'Jump into the balls', f: () => { const x = this.mid - 1.4, z = 404.6; me.a.pose = 'up'; me.p.jump(8); me.p.to(x, this.up + 0.25, z, 0); this.on = { kind: 'seat', t: 0, n: 0, id: 'balls' }; sfx.whee(); g.later(0.5, () => { for (let i = 0; i < 4; i++) g.later(i * 0.09, () => sfx.bounce()); }); } } : { name: 'Down the little slide', f: () => { me.p.jump(6); sfx.whee(); me.a.act('cheer'); } };
      case 'office': return { name: 'Work at my desk', f: () => { me.a.act('type'); if (g.visiting) { this.w.think('This is not my desk. I only look.'); return; } this.w.business.desk(); } };
      case 'spa': return { name: 'Into the whirlpool', f: () => { this.on = { kind: 'spa', t: 0, n: 0 }; t.needs.wash = Math.min(100, t.needs.wash + 40); t.needs.rest = Math.min(100, t.needs.rest + 15); sfx.drip(); } };
      case 'kitchen': return { name: 'Cook something', f: () => this.cook() };
      case 'cinema': return { name: 'Watch a film', f: () => this.w.talk2(me.a, 'What do I want to watch?', (['Rockets', 'The deep sea', 'Birds'] as const).map((n, i) => [n, () => { g.bubble.hide(); this.on = { kind: 'film', t: 0, n: i }; this.film = i; sfx.tune(); }]), '') };
      case 'dance': return this.party > 0 ? { name: 'Dance!', f: () => { me.p.jump(5); me.a.pose = 'up'; g.later(0.6, () => { me.a.pose = 'stand'; }); sfx.count(1 + Math.floor(Math.random() * 7)); } } : { name: 'Give a party', f: () => { this.party = 24; this.beat = 0; sfx.cheer(); this.w.think('Music on, doors open! Everybody may come: the neighbours, the gardener and the driver, too.'); const key = `party${Math.floor(t.jobs / 3)}`; if (!t.told.includes(key)) { t.told = [...t.told.filter((x) => !x.startsWith('party')), key]; t.trust++; g.money(true); g.keep(true); } } };
      case 'bowl': return this.roll || this.rest ? null : { name: 'Roll the ball', f: () => { this.roll = { t: 0, x: Math.max(LANE - 0.85, Math.min(LANE + 0.85, this.w.x - this.halls.bowl.position.x)) }; me.a.pose = 'hold'; g.later(0.4, () => { me.a.pose = 'stand'; }); sfx.whee(); } };
    }
    if (t.palace.at) return null; const mid = (POOL.z0 + POOL.z1) / 2;
    if (this.at([POOL.x1 + 1.8, mid], 2.3)) return { name: 'Down the slide', f: () => { this.on = { kind: 'slide', t: 0, n: 0 }; sfx.lift(); } };
    if (this.at([POOL.x0 - 1, mid], 1.7)) return { name: 'Jump in', f: () => { me.a.pose = 'up'; me.p.jump(7); sfx.whee(); [this.w.x, this.w.z] = [POOL.x0 + 1.6, mid]; me.p.to(this.w.x, this.y, mid, Math.PI / 2); g.later(0.8, () => { me.a.pose = 'stand'; sfx.drip(); }); } };
    if (this.swims) return { name: 'Splash!', f: () => { sfx.drip(); me.p.jump(4.5); sfx.giggle(); } };
    return null;
  }
  /** Somebody who stands close. */
  friend() { const h = this.hosts.find((q) => Math.hypot(q.a.position.x - this.w.x, q.a.position.z - this.w.z) < 3); return h ? { name: h.name, a: h.a } : null; }
  private say(id: string, words: string, r: [string, () => void][] = [], small = '') { const h = this.hosts.find((q) => q.id === id)!; this.w.talk2(h.a, words, r, h.name, small); }
  private talk(id: string) {
    const { t, g } = this;
    if (id === 'marlow') {
      if (g.visiting) { this.say('marlow', t.villa ? `Any friend is welcome here. The pool is open!` : 'This villa is still empty. Maybe your friend will live here one day.'); return; }
      if (t.villa) { this.say('marlow', 'Welcome home! The pool is warm and the kitchen is full. Anything I can do?', [...(starry(t) ? [[t.crew ? 'Security may rest' : 'Security, come with me', () => { t.crew = !t.crew; g.keep(true); this.say('marlow', t.crew ? 'Bea and Gus are on their way. They stay close, and you stay you.' : 'They take a break. Then please look out for yourself, and for others.'); }] as [string, () => void]] : []), ['I want to design my villa', () => { g.bubble.hide(); this.design.open(); }], ['I want to build or sell', () => { g.bubble.hide(); this.design.open('build'); }], ['Where is my car?', () => this.say('marlow', 'The key is in your bag. Seat belt first, always.')]]); return; }
      if (t.fate.low) { this.say('marlow', 'I water your flowers, and I keep the key warm. Work, pay back, come home. I have seen many stars fall, and the best ones got up.', [['Thank you, Marlow', () => g.bubble.hide()]]); return; }
      const free = gift(t);
      this.say('marlow', free ? 'I know your face! You worked hard, and this whole town is proud of you. The key is a present. Would you like to come in?' : `This villa waits for its owner. It goes to somebody whom everybody knows, or to somebody who saves ${VILLA_PRICE} coins.`, free || t.coins >= VILLA_PRICE ? [[free ? 'Yes, please!' : `Buy it for ${VILLA_PRICE} coins`, () => { const how = moveIn(t); if (how === 'no' || how === 'have') return; sfx.cheer(); g.folk.me.p.jump(6); g.money(true); g.keep(true); this.w.lands.air(); this.say('marlow', 'Here is the key, and one more for the red car. A big house is only big. Friends make it a home.', [['Thank you!', () => g.bubble.hide()]], 'The villa is yours · the car is in your bag'); }], ['Not today', () => this.say('marlow', 'Good things can wait. So can I.')]] : [['How do I get there?', () => this.say('marlow', 'Practise, go on stage, study, work and save. Nobody here got it in one day. Whoever says so is selling something.')]], free ? '' : `You have ${t.coins} coins and ${t.fame} fame.`); return;
    }
    const help: [string, () => void] = [`Give ${CARE} coins`, () => { if (g.visiting) { this.say(id, 'That is kind. Do it with your own purse at home.'); return; } if (!give(t)) { this.say(id, 'Your purse is too light today. Coming to visit the children costs nothing, and they love it.'); return; } sfx.cheer(); g.money(true); g.keep(true); this.say(id, 'Ten coins buy crayons, books and a game for the children in hospital. They will never know your name. That is the best kind of present.', [], '3 more trust · 1 more fame'); }];
    if (id === 'vivi') this.say('vivi', 'Forty films, darling! People see the red carpet. They do not see the four hundred times I heard no. I collect for the children\'s hospital now.', [help, ['Are you happy?', () => this.say('vivi', 'On most days. The pool never made me happy. The friends in it did.')], ['Not now', () => this.say('vivi', 'Of course. Come for tea any time.')]]);
    else this.say('rio', 'My songs are everywhere, and I cannot buy bread without a photo. Some days that is lovely. Some days I want to be nobody.', [['What do you do then?', () => this.say('rio', 'I say: "Not now, please." Even famous people may say no. You, too!')], ['Would you change it?', () => this.say('rio', 'No. But I kept my old friends. They tell me when my new song is bad.')]]);
  }

  // ---- the kitchen
  private cook() {
    const { g, t } = this, page = el('page dreams kitchen'), sheet = el('sheet wide'), close = () => page.remove(), grid = el('grid');
    sheet.append(el('', 'What shall we cook?', 'h1')); page.append(sheet); g.layer.append(page);
    const pic = (d: DishId) => g.picture(`dish${d}`, () => { const o = new Group(); (Object.keys(DISHES[d].two) as FoodId[]).forEach((f, i) => { const m = food(f); m.position.set((i - 1) * 0.55, i === 1 ? 0.3 : 0, i === 1 ? -0.3 : 0); o.add(m); }); return o; });
    for (const d of DISH_IDS) { const b = button('', DISHES[d].name, () => this.pot(page, meal(g.player.mode, d, t.chef.level)), 'card'); b.append(pic(d), DISHES[d].name); grid.append(b); }
    const foot = el('pair'); foot.append(wide('My own idea', () => this.pot(page, null)), wide('Close', close)); sheet.append(grid, foot);
  }
  /** One card, one pot. Without a card, everything is allowed. */
  private pot(page: HTMLElement, m: Meal | null) {
    const { g, t } = this, began = performance.now(), list = m ? (Object.keys(m.need) as FoodId[]) : (Object.keys(FOODS) as FoodId[]), bowl_: Meal = m ?? { dish: 'soup', people: 2, level: 0, need: {}, pot: {}, tries: 0, hints: 0, topic: '' }, two = m ? (DISHES[m.dish].two as Partial<Record<FoodId, number>>) : null;
    const easy = g.player.mode === 'easy', sheet = el('sheet wide'), says = m ? (easy ? 'Put in what the card says.' : `The card is for 2 people. ${m.people} people are hungry!`) : 'No card, no rules. What goes in?', line = el('task', says, 'p'), rows = el('grid pots');
    const cells = new Map<FoodId, HTMLElement>();
    for (const f of list) {
      const c = el('potcell'), n = el('num', '0'), put = (by: number) => { add(bowl_, f, by); n.textContent = String(bowl_.pot[f] ?? 0); if (by > 0) sfx.count(1 + ((bowl_.pot[f] ?? 1) - 1) % 7); else sfx.land(); };
      const plus = button('', `More ${FOODS[f].name.toLowerCase()}`, () => put(1), 'card'); plus.append(g.picture(`food${f}`, () => food(f)), FOODS[f].name); const less = button('', `Less ${FOODS[f].name.toLowerCase()}`, () => put(-1), 'less'); less.textContent = '–'; const row = el('row'); row.append(less, n); c.append(plus, row); if (two) c.append(el('small', easy ? `Card: ${m!.need[f]}` : `For 2: ${two[f]}`)); cells.set(f, c); rows.append(c);
    }
    const foot = el('pair'), done = (words: string, got: boolean) => { if (got) { if (m && !g.visiting) void keepNote(g.player, mealNote(m, Math.min(600, Math.round((performance.now() - began) / 1000)))); served(t, bowl_); g.keep(true); sfx.cheer(); } else sfx.burp(); const box = el('sheet'); box.append(m ? g.picture(`gear${DISHES[m.dish].gives}`, () => gear(DISHES[m.dish].gives)) : el(''), el('', words, 'h1'), el('task', got ? `${m!.people} people say thank you. Two more are in your bag, to eat or to share.` : 'Great cooks try strange things first.', 'p'), wide('Cook again', () => { page.remove(); this.cook(); }, 'sun'), wide('Close', () => page.remove())); page.replaceChildren(box); };
    foot.append(wide(m ? 'Cook it' : 'Taste it', () => {
      if (!m) { done(wild(bowl_.pot), false); return; } const r = taste(m); for (const c of cells.values()) c.classList.remove('look'); line.textContent = r.line; if (r.ok) { done(r.line, true); return; } sfx.bounce(); cells.get(r.food!)!.classList.add('look'); if (!easy && m.tries > 1) line.textContent += ` For 1 person the card means ${two![r.food!]! / 2}.`;
    }, 'sun'), ...(m ? [button(ICON.hint, 'Help me', () => { m.hints++; const f = list.find((x) => (m.pot[x] ?? 0) !== m.need[x]); for (const c of cells.values()) c.classList.remove('look'); if (f) { cells.get(f)!.classList.add('look'); line.textContent = easy ? `${FOODS[f].name}: count to ${m.need[f]}.` : `${FOODS[f].name}: ${two![f]! / 2} for each person, and ${m.people} people come.`; } }), ] : []), button(ICON.read, 'Read it to me', () => speak(line.textContent!)), wide('Close', () => page.remove()));
    sheet.append(el('', m ? DISHES[m.dish].name : 'My own idea', 'h1'), line, rows, foot); page.replaceChildren(sheet);
  }

  carry(dt: number) {
    if (this.design.climbing) return true; const o = this.on, { a, p } = this.g.folk.me, { w } = this, up = this.up; if (!o) return false; o.t += dt; a.walking = false; w.ry = 0;
    if (o.kind === 'sleep') { a.pose = 'lie'; p.rx = -1.45; w.x = this.mid; w.z = 405.9; p.to(w.x, up + 0.72, w.z, 0); if (o.t > 9) { this.off(); this.w.think('Good morning! I slept like a stone.'); } return true; }
    if (o.kind === 'bath') { a.pose = 'sit'; w.x = this.mid - 1.3; w.z = 404.55; p.to(w.x, up + 0.12 + Math.sin(o.t * 1.4) * 0.02, w.z, 0); this.soap(o); return true; }
    if (o.kind === 'spa') { a.pose = 'sit'; w.x = this.mid; w.z = 404.8; p.to(w.x, up - 0.12 + Math.sin(o.t * 2) * 0.03, w.z, 0); this.soap(o); return true; }
    if (o.kind === 'shower') { a.pose = 'stand'; w.x = this.mid + 2.25; w.z = 403.95; p.to(w.x, up - 0.02, w.z, Math.sin(o.t) * 0.6); if (o.t % 3.6 < dt) a.act('shower'); if (o.t % 0.8 < dt) sfx.drip(); if (o.t > 9) { this.off(); w.think('Clean! A short shower needs half as much water as a full bath.'); } return true; }
    if (o.id === 'balls') { a.pose = o.t < 0.8 ? 'up' : 'sit'; w.x = this.mid - 1.4; w.z = 404.6; p.to(w.x, up - 0.08, w.z, Math.sin(o.t * 2) * 0.5); return true; }
    if (o.kind === 'film') { a.pose = 'sit'; w.x = this.mid; w.z = 407.7; w.ry = Math.PI; p.to(w.x, up - 0.02, w.z, Math.PI); return true; }
    if (o.kind === 'seat') {
      const i = thing(this.t.palace, o.id!), e = i && kind(i.kind).seats?.[0]; if (!i || !e) { this.off(); return true; } let [sx, sz] = [e[0], e[1]]; for (let k = 0; k < i.turn; k++) [sx, sz] = [sz, -sx]; const ry = (i.turn * Math.PI) / 2; a.pose = e[3] ? 'lie' : 'sit'; p.rx = e[3] ? -Math.PI / 2 : 0; w.x = i.x + sx; w.z = i.z + sz; w.ry = ry; p.to(w.x, up + e[2] - (e[3] ? 0.1 : 0.52), w.z, ry); return true;
    }
    const mid = (POOL.z0 + POOL.z1) / 2, top = POOL.x1 + 1.8, k = Math.max(0, (o.t - 0.7) / 0.9); if (o.t < 0.7) { a.pose = 'stand'; w.x = top; w.z = mid; p.to(top, 2.3, mid, -Math.PI / 2); return true; }
    a.pose = 'sit'; w.ry = -Math.PI / 2; const q = Math.min(1, k * k); w.x = top - 0.6 - q * 4.4; p.to(w.x, 2.1 - q * 2.6, mid, w.ry, true); if (q >= 1) { this.on = null; a.pose = 'up'; p.to(w.x, this.y, mid, w.ry, true); p.jump(5); sfx.drip(); sfx.giggle(); this.g.later(0.7, () => { if (!this.on) a.pose = 'stand'; }); } return true;
  }
  /** Now and then a hand washes an arm, or blows a bubble. */
  private soap(o: { t: number; n: number }) { if (o.t > 2.6 * (o.n + 1)) { o.n++; this.g.folk.me.a.act((['wash', 'cheer', 'laugh', 'wash', 'sing'] as const)[o.n % 5]); if (o.n % 2) sfx.drip(); else sfx.giggle(); } }
  /** Where the foam floats now: the middle of the water, its height and its size. */
  private get water(): [number, number, number, number, number] | null {
    const o = this.on; if (!o) return null; if (o.kind === 'bath') return [this.mid - 1.3, this.up + 0.72, 404.7, 2.5, 1.55]; if (o.kind === 'spa') return [this.mid, this.up + 0.42, 404.95, 2.9, 2.9];
    const i = o.id ? thing(this.t.palace, o.id) : null; if (!i) return null; const [w, d] = span(i), y = (i.f ?? 0) * HIGH; return i.kind === 'hottub' ? [i.x, y + 0.56, i.z, w * 0.8, d * 0.8] : i.kind === 'bath' ? [i.x, y + 0.5, i.z, w * 0.8, d * 0.75] : null;
  }
  /** The guards stand between you and this one. */
  stops(h: { x: number; z: number }) { return this.shield.blocks(h, this.crew.slice(0, 2)); }
  /** Only the tests use this. */
  get posts() { return this.crew.map((c) => ({ x: c.x, z: c.z, pose: c.a.pose, out: c.a.visible })); }
  get bea() { return this.crew[0].a; }
  tick(dt: number, here: boolean) {
    this.clock += dt; this.gaze = this.g.folk.me.a.walking ? 0 : Math.max(0, this.gaze - dt); const { g, t, w } = this, me = g.folk.me, land = this.here;
    // Security runs along, everywhere outside.
    if (this.worn !== t.guards) { this.worn = t.guards; this.dressed().forEach((d, i) => { const c = this.crew[i], a = new Person(d); a.position.copy(c.a.position); a.rotation.copy(c.a.rotation); this.group.remove(c.a); this.group.add(a); c.a = a; c.p.g = a; a.rotation.order = 'YXZ'; }); }
    // In a car they do not run behind you: they are there again when you get out.
    const out = this.shield.on = here && !w.worlds.busy && !['moon', 'station'].includes(landAt(w.x, w.z)) && guarded(t) && !w.lands.water.boat && !w.bag.driving && !g.visiting, at = g.folk.me.p.g.position, sin = Math.sin(w.ry), cos = Math.cos(w.ry), local = (c: { x: number; z: number }) => (c.x - at.x) * cos - (c.z - at.z) * sin, [A, B] = this.crew;
    // One left, one right. When you turn around, they keep their place and only change sides.
    if (!A.side) { A.side = -1; B.side = 1; } if (local(A) - local(B) > 0 !== A.side > B.side && Math.abs(local(A) - local(B)) > 1.2) [A.side, B.side] = [B.side, A.side];
    for (const [i, c] of this.crew.entries()) {
      const show = out && this.hired(i); c.a.visible = show; if (!show) { c.gait.put(0, 0); c.x = c.z = 0; continue; } const post = i < 2 ? this.shield.post(i, [A, B]) : null, s = i < 2 ? c.side : i === 2 ? -0.62 : 0.62, far = i < 2 ? 1.5 : 2.9, tx = post?.x ?? at.x + cos * s * 1.6 - sin * far, tz = post?.z ?? at.z - sin * s * 1.6 - cos * far, k = c.gait;
      const o = i < 2 ? this.crew[1 - i] : this.crew.reduce((b, q) => (q !== c && q.a.visible && Math.hypot(q.x - c.x, q.z - c.z) < Math.hypot(b.x - c.x, b.z - c.z) ? q : b), i === 2 ? B : A), jump = k.go(t, tx, tz, dt, { max: post ? 11 : 9, look: post?.ry ?? w.ry + s * 0.5, me: at, room: 0.85 }), gap = Math.hypot(k.x - o.x, k.z - o.z) || 1; if (gap < 0.8 && o.x) [k.x, k.z] = step(t, k.x, k.z, ((k.x - o.x) / gap) * (0.8 - gap) * 0.5, ((k.z - o.z) / gap) * (0.8 - gap) * 0.5);
      // Steps as quick as the ground moves. A flat hand says stop: nobody is pushed or hurt.
      c.x = k.x; c.z = k.z; c.a.walking = k.v > 0.5; c.a.rate = Math.max(0.55, Math.min(1.7, k.v / 5.2)); c.a.pose = post?.stop && !c.a.walking ? 'hold' : 'stand'; c.p.to(k.x, -0.1, k.z, k.ry, true); void jump; c.p.tick(dt); c.a.tick(dt);
    }
    this.shield.tick(dt, here, [A, B]);
    if (here && !g.visiting && starry(t) && !t.told.includes('star') && g.bubble.e.hidden && !document.querySelector('.page') && !w.sits) { t.told.push('star'); g.keep(true); sfx.cheer(); w.talk2(this.crew[0].a, 'Everybody knows your name now! I am Bea, this is Gus, and we keep you safe. And here is a letter: a villa in Sunset Hills waits for you.', [['Take me there!', () => w.lands.visitHills()], ['Later', () => g.bubble.hide()]], 'Bea', 'You find us, and the villa, with every plane.'); }
    this.guests.visible = land && this.party > 0; this.design.tick(dt, here && land && w.x > 304 - t.palace.land * 10 && w.x < 349 && w.z < 443, land); this.design.foam(dt, land ? this.water : null); if (t.palace.at && (!land || w.x < 305 || w.x > 348 || w.z > 413)) t.palace.at = 0; if (!land) return; this.place(); if (this.party > 0 && centre(t.palace, 'dance') === null) this.party = 0;
    if (this.swims !== this.wasWet) { this.wasWet = this.swims; if (here) { sfx.drip(); me.p.boing(5); } }
    for (const h of this.hosts) { const [x, z] = [h.a.position.x, h.a.position.z], d = Math.hypot(x - w.x, z - w.z), want = d < 3.4 ? Math.atan2(w.x - x, w.z - z) : 0.1; h.a.rotation.y += Math.atan2(Math.sin(want - h.a.rotation.y), Math.cos(want - h.a.rotation.y)) * Math.min(1, dt * 7); if (d < 24) h.a.tick(dt); }
    this.ball.g.rotation.y += dt * (this.party > 0 ? 2.4 : 0.4);
    if (this.party > 0) {
      this.party -= dt; if ((this.beat -= dt) < 0) { this.beat = 0.48; this.shine(Math.floor(this.clock * 2)); } if (Math.floor((this.party + dt) / 5) !== Math.floor(this.party / 5)) sfx.tune();
      const dx = this.off_('dance', 4), lift = Math.max(0, floorOf(roomOf(t.palace, 'dance'))) * HIGH; this.guests.put(Array.from({ length: 14 }, (_, i) => { const a = i * 0.449, x = VILLA.x0 + 27 + dx + Math.sin(a) * (i % 2 ? 3 : 4.4), z = lift ? 409.4 + Math.cos(a) * 1.6 : 411 + Math.cos(a) * 2.6; return { x, y: lift - 0.1, z, ry: Math.sin(this.clock * 3 + i) * 0.8, hop: Math.abs(Math.sin(this.clock * 6.5 + i)) * 0.3 }; }));
      if (this.party <= 0) { this.party = 0; if (here && this.room) this.w.think('What a party! Now we tidy up together. With so many hands it is quick.'); }
    }
    for (const m of this.cast) { const n = m.userData.n as number, f = m.userData.film as number; m.visible = this.film === f; if (!m.visible) continue; const u = ((this.clock * 0.7 + n * 1.1) % 4.4) - 2.2, x = VILLA.x0 + 21; if (f) { m.position.set(x + (f === 1 ? u : -u) * 0.9, 1.35 + n * 0.33 + Math.sin(this.clock * 3 + n) * 0.1, 403.45); m.rotation.y = f === 1 ? 0 : Math.PI; } else m.position.set(x - 1.6 + n * 1.05, 0.95 + (u + 2.2) * 0.34, 403.45); m.scale.setScalar(0.85); }
    if (this.roll) { const r = this.roll; r.t = Math.min(1, r.t + dt * 1.15); const z = 409 - r.t * 5; this.bowl.to(r.x, 0.16, z, 0, true); this.bowl.g.rotation.x -= dt * 14; for (const q of this.pins) if (!q.down && z < q.z + 0.3 && Math.abs(q.x - r.x) < 0.42) this.fall(q); if (r.t >= 1) { this.roll = null; this.rest = 2.4; const n = this.pins.filter((q) => q.down).length; if (n === 6) { sfx.cheer(); me.p.jump(6); } else sfx.giggle(); const s = el('shout', n === 6 ? 'All six!' : n ? `${n} down!` : 'Whoosh!'); g.layer.append(s); setTimeout(() => s.remove(), 1500); } }
    if (this.rest > 0 && (this.rest -= dt) <= 0) { this.rest = 0; this.bowl.to(LANE + 1.7, 0.14, 408.6, 0, true); if (this.pins.filter((q) => q.down).length) for (const q of this.pins) { q.down = false; q.p.to(q.x, -0.04, q.z, 0, true); q.p.rx = 0; q.p.jump(2); } }
    for (const q of this.pins) q.p.tick(dt); this.bowl.tick(dt);
  }
  /** One pin takes its neighbours along, sometimes. */
  private fall(q: Villa['pins'][number]) { q.down = true; q.p.rx = -1.5; q.p.jump(2.5 + Math.random() * 2); sfx.bounce(); for (const o of this.pins) if (!o.down && Math.abs(o.x - q.x) < 0.4 && o.z < q.z && Math.random() < 0.65) this.fall(o); }
}
