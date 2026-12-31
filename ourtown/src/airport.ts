// Inside the airport: check-in, the bag on the scales, the arch, the lounge, and a walk to the right gate.
import { Group, type Object3D } from 'three';
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { note, sfx } from './sound/sound.ts';
import { suitcase, terminal, toyPlane } from './three/airport.ts';
import { Person, type Dress } from './three/person.ts';
import { Crowd, landOf, plane, type One } from './three/venues.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { place, PRICE, type Cabin } from './world/abroad.ts';
import { AIR, bag, bagHint, bagNote, bagWords, belt, BELT, best, boardNote, clock, countryOf, GATE, now, rows, sum, ticket, TRAY, type Bag, type Goal } from './world/airport.ts';
import { give, type Need } from './world/life.ts';
import { TRIPS, type Land, type Spot2 } from './world/streets.ts';

type Act = { name: string; f: () => void } | null;
type Kind = 'sofa' | 'massage' | 'play' | 'shower';
const STAFF: Record<string, { name: string; at: Spot2; ry: number; d: Dress }> = {
  info: { name: 'Hedda, information', at: [1741, 404.6], ry: 0, d: { skin: '#f7d3b0', hair: '#e8e4ee', style: 'bun', top: '#1fae9b', legs: '#2d2350', form: 'f' } },
  desk: { name: 'Ravi, check-in', at: [1752.5, 404.9], ry: 0, d: { skin: '#a86b43', hair: '#1d1512', style: 'short', top: '#7b61e0', legs: '#2d2350', form: 'm' } },
  guard: { name: 'Tove, security', at: [1764.6, 409.6], ry: 0.3, d: { skin: '#f0c39a', hair: '#c8481f', style: 'braids', top: '#3a55b8', legs: '#1d2350', form: 'f' } },
  pass: { name: 'Elsa, passports', at: [1770.5, 404.8], ry: 0, d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'bob', top: '#2f6fc9', legs: '#1d2350', form: 'f' } },
  shop: { name: 'Sena, Sky Shop', at: [1776, 404.8], ry: 0, d: { skin: '#643a24', hair: '#1d1512', style: 'afro', top: '#e2466e', legs: '#2d2350', form: 'f' } },
  cafe: { name: 'Pino, Cloud Cafe', at: [1783, 404.8], ry: 0, d: { skin: '#e0a272', hair: '#4a2c1d', style: 'curls', top: '#ffffff', legs: '#5a3a22', apron: '#ff9d2e', form: 'm' } },
  host: { name: 'Amara, lounge', at: [1792.9, 413], ry: 0.3, d: { skin: '#8a5636', hair: '#1d1512', style: 'bun', top: '#2c2456', legs: '#2c2456', pearls: true, form: 'f' } },
  g1: { name: 'Mika, gate 1', at: [1808.2, 403], ry: 0, d: { skin: '#f7d3b0', hair: '#1d1512', style: 'short', top: '#e2466e', legs: '#2d2350', form: 'm' } },
  g2: { name: 'Oda, gate 2', at: [1818.2, 403], ry: 0, d: { skin: '#c98a5b', hair: '#4a2c1d', style: 'long', top: '#ffb52e', legs: '#2d2350', form: 'f' } },
  g3: { name: 'Tarek, gate 3', at: [1828.2, 403], ry: 0, d: { skin: '#a86b43', hair: '#1d1512', style: 'curls', top: '#1fae9b', legs: '#2d2350', form: 'm' } },
  g4: { name: 'Birgit, gate 4', at: [1838.2, 403], ry: 0, d: { skin: '#f0c39a', hair: '#e0b050', style: 'long', top: '#4f7fe8', legs: '#2d2350', form: 'f' } },
};
const SHOP: [string, number, Need, string][] = [['A comic', 2, 'fun', 'A snail travels the world. Slowly, of course.'], ['A neck pillow', 3, 'rest', 'It looks like a big bean, and my head loves it.'], ['A little model plane', 4, 'fun', 'Four wheels, two wings, and it fits into my hand.']];
const CAFE: [string, number, string][] = [['Hot chocolate', 2, 'With a cloud of cream on top. That is why it is the Cloud Cafe!'], ['A cheese toast', 3, 'The cheese makes long strings. I need both hands.'], ['Fruit salad', 2, 'Mango, melon and berries. Sunshine in a cup!'], ['Tap water', 0, 'Free, cold and good. Flying makes you thirsty.']];

export class Airport {
  group = new Group(); on: { kind: Kind; t: number } | null = null; private clock = 0; private staff = new Map<string, Person>(); private crowd = new Crowd(20); private cases: Object3D[] = []; private toy = toyPlane(); private jet = plane(); private seed = Math.floor(Date.now() / 6e5) % 97; private guest = false; private bell = 14;
  constructor(private g: Play, private w: Walk) {
    this.group.add(terminal(), this.crowd, this.toy, this.jet); this.toy.position.set(AIR.play[0], -0.12, AIR.play[1] - 0.8);
    for (const [id, s] of Object.entries(STAFF)) { const a = new Person(s.d); a.position.set(s.at[0], /^(guard|host)$/.test(id) ? -0.1 : 0.22, s.at[1]); a.rotation.y = s.ry; a.busy = id === 'cafe' || id === 'shop' ? 'wipe' : id === 'guard' || id === 'host' ? null : 'type'; this.staff.set(id, a); this.group.add(a); }
    for (const c of ['#e2466e', '#1fae9b', '#ffc83d', '#7b61e0', '#4fb0f0']) { const m = suitcase(c); m.rotation.set(-Math.PI / 2, 0, 0); this.cases.push(m); this.group.add(m); }
  }
  private get t() { return this.g.t; } private get fly() { return this.t.globe.fly; } private get free() { return !!this.g.visiting; }
  private at = (p: readonly [number, number], r: number) => Math.hypot(p[0] - this.w.x, p[1] - this.w.z) < r;
  private say(id: string, words: string, r: [string, () => void][] = [], small = '') { this.w.talk2(this.staff.get(id)!, words, r, STAFF[id].name, small); }
  private save(f = false) { this.g.money(f); this.g.keep(true); }
  private walk(p: Spot2, then?: () => void) { this.g.bubble.hide(); this.w.go2([p[0], p[1]], then ?? null); }
  private pay(n: number) { if (this.free) return true; if (this.t.coins < n) return false; this.t.coins -= n; return true; }
  private name(to: Goal) { const c = countryOf(to); return c ? place(c).city : ({ town: 'Our Town', north: 'Winter land', city: 'Big city', hills: 'Sunset Hills', stadium: 'Football stadium', fair: 'Merrymoon Park', base: 'Star Base', track: 'Racing park', country: 'Countryside' } as Record<string, string>)[to] ?? 'Far away'; }
  private page(title: string, ...rest: Node[]) { document.querySelector('.page.world')?.remove(); const page = el('page world trips'), sheet = el('sheet wide'); sheet.append(el('', title, 'h1'), ...rest); page.append(sheet); this.g.layer.append(page); return page; }

  view() { const { x, z } = this.w, inside = x > 1788.6 && x < 1800.2 && z < 411; return this.on?.kind === 'play' ? { x: AIR.play[0], y: 1.5, z: AIR.play[1], w: 10, h: 7, pitch: 0.3 } : { x, y: inside ? 1.4 : 2.1, z, w: (inside ? 12.5 : 16) * (this.g.stage.h > this.g.stage.w * 1.5 ? 0.55 : 1), h: inside ? 8 : 10.6, pitch: inside ? 0.42 : 0.27 }; }

  // ---- the next step, so that nobody gets lost
  private get next(): { words: string; at: Spot2 } { const f = this.fly; if (!f) return { words: 'First you need a ticket. Ravi has all of them.', at: AIR.desk as unknown as Spot2 }; if (!f.safe) return { words: 'Now to Tove at the arch. She looks into the bags.', at: AIR.guard as unknown as Spot2 }; return { words: `Flight ${f.no} waits. The big board knows the gate.`, at: AIR.board as unknown as Spot2 }; }
  action(): Act {
    if (this.on) return { name: this.on.kind === 'shower' ? 'Turn it off' : 'Stand up', f: () => this.stop() }; const f = this.fly, near = GATE.findIndex((p) => this.at(p, 3.4));
    if (near >= 0) return { name: f?.gate === near + 1 ? 'Get on board' : `Ask at gate ${near + 1}`, f: () => this.gate(near + 1) };
    if (this.at(AIR.door, 2.3)) return { name: 'Go outside', f: () => this.out() }; if (this.at(AIR.info, 2)) return { name: 'Ask for information', f: () => this.info() }; if (this.at(AIR.board, 2.4)) return { name: 'Read the big board', f: () => this.board() }; if (this.at([AIR.desk[0], AIR.desk[1] - 0.6], 4)) return { name: f && !f.bag ? 'Weigh my bag' : 'Check in', f: () => this.desk() };
    if (this.at(AIR.wash, 1.9)) return { name: 'Use the washroom', f: () => { sfx.drip(); give(this.t, 'wash', 20); this.save(); this.w.think('Soap, water, and count to twenty. Now I am ready to fly.'); } }; if (this.at(AIR.guard, 2.8)) return { name: f?.safe ? 'Talk to Tove' : 'Put my things in the tray', f: () => this.arch() }; if (this.at(AIR.pass, 2.2)) return { name: 'Show my passport', f: () => this.passport() };
    if (this.at(AIR.shop, 2.4)) return { name: 'Look into the Sky Shop', f: () => this.shop() }; if (this.at(AIR.cafe, 2.6)) return { name: 'Order at the Cloud Cafe', f: () => this.cafe() }; if (this.at([AIR.play[0], AIR.play[1] - 0.6], 2.5)) return { name: 'Climb into the little plane', f: () => this.start('play') };
    if (this.at(AIR.host, 1.9)) return { name: 'Talk to Amara', f: () => this.host() };
    for (const [k, name, go] of [['sofa', 'Sit on the sofa', () => this.start('sofa')], ['massage', 'Try the massage chair', () => this.start('massage')], ['buffet', 'Take something to eat', () => this.buffet()], ['piano', 'Play the grand piano', () => this.g.jam.open('piano')], ['shower', 'Have a shower', () => this.start('shower')]] as [keyof typeof AIR, string, () => void][]) if (this.at(AIR[k], 1.7)) return { name, f: () => { if (this.member) go(); else this.host('This room is for lounge guests. '); } };
    return null;
  }
  private out() { const at = TRIPS.Airport; [this.w.x, this.w.z] = at; this.g.frameView(true); this.g.sync(true); this.w.arrive(); sfx.land(); }
  enter() { this.w.bag.leave(); this.w.bag.stop(); [this.w.x, this.w.z] = [AIR.door[0], AIR.door[1] + 2]; this.w.ry = 0; this.g.frameView(true); this.g.sync(true); this.w.arrive(); this.chime(); this.w.think(this.fly ? this.next.words : 'So big and so bright! Planes behind the window, a lounge, a shop, and everybody has a suitcase.'); }
  private chime() { [76, 72, 79].forEach((n, i) => note(n, 'flute', i * 0.22)); }

  private info() { const l: [string, keyof typeof AIR][] = [['Check-in', 'desk'], ['Security', 'guard'], ['Passports', 'pass'], ['Sky Shop', 'shop'], ['Cloud Cafe', 'cafe'], ['Lounge', 'host'], ['Play corner', 'play'], ['Washroom', 'wash']], row = el('pair'), n = this.next; for (const [s, k] of l) row.append(wide(s, () => { page.remove(); this.walk([AIR[k][0], AIR[k][1] + 0.3]); })); const page = this.page('Where do you want to go?', el('said', n.words), row, (() => { const p = el('pair'); p.append(wide('Show me the next step', () => { page.remove(); this.walk(n.at); }, 'sun'), wide('I look around', () => page.remove())); return p; })()); }

  // ---- the big board: your number, the time and the gate
  private board(words = '', tries = 0, began = performance.now()) {
    const f = this.fly, easy = this.g.player.mode === 'easy', l = rows(f, f ? this.name(f.to) : '', ['Lisbon', 'Nairobi', 'Oslo', 'Lima', 'Kyoto', 'Dublin', 'Hanoi'], this.seed), t0 = now(this.seed), list = el('board');
    for (const r of l) { const row = el(`flight ${r.mine && tries < 0 ? 'mine' : ''}`); row.append(el('', clock(r.at), 'b'), el('', `OT ${r.no}`), el('', r.to), el('', `Gate ${r.gate}`, 'b')); list.append(row); }
    const page = this.page('Departures', el('said', words || (f ? (easy ? `My ticket says OT ${f.no}. Which gate is it?` : `It is ${clock(t0)} now, and my ticket says OT ${f.no}. The gate closes 15 minutes before the plane leaves. How many minutes do I have?`) : `It is ${clock(t0)}. With a ticket, my flight stands here, too.`)), list), row = el('pair'); page.firstElementChild!.append(row);
    if (!f || tries < 0) { row.append(...(f ? [wide(`Walk to gate ${f.gate}`, () => { page.remove(); if (!f.safe) { this.w.think('First the arch, then the gate.'); this.walk(AIR.guard as unknown as Spot2); } else this.walk([GATE[f.gate - 1][0], GATE[f.gate - 1][1] + 0.6]); }, 'sun')] : [wide('To the check-in', () => { page.remove(); this.walk(AIR.desk as unknown as Spot2); }, 'sun')]), wide('Close', () => page.remove())); return; }
    const me = l.find((r) => r.mine)!, left = me.at - t0 - 15, opts = easy ? [1, 2, 3, 4].map((n) => [`Gate ${n}`, n === f.gate, n] as const) : [...new Set([left, left + 15, Math.max(5, left - 10)])].sort((a, b) => a - b).map((n) => [`${n} minutes`, n === left, n] as const);
    for (const [name, ok, n] of opts) row.append(wide(name, () => { if (ok) { void keepNote(this.g.player, boardNote(tries, Math.min(600, Math.round((performance.now() - began) / 1000)), this.g.player.mode)); sfx.cheer(); this.board(easy ? `Yes! Flight ${f.no} leaves from gate ${f.gate}.` : `Yes, ${left} minutes until the gate closes. And it is gate ${f.gate}.`, -1); return; } sfx.giggle(); this.board(easy ? `Gate ${n} flies to ${l.find((r) => r.gate === n)?.to ?? 'nowhere'} today. Look for the number ${f.no}.` : `From ${clock(t0)} to ${clock(me.at)} it is ${me.at - t0} minutes. Then take away the 15.`, tries + 1, began); }));
  }

  // ---- the desk: where to, which class, and the bag
  private desk() {
    const f = this.fly; if (!f) { this.book('economy'); return; }
    if (!f.bag) { this.say('desk', `Flight ${f.no} to ${this.name(f.to)}, seat ${f.seat}. Now your bag, please!`, [['Weigh it', () => { this.g.bubble.hide(); this.scales(bag(this.g.player.mode, this.seed + f.no)); }], ['I have only a small bag', () => { f.bag = true; this.save(); this.say('desk', `Light feet travel best! ${this.next.words}`, [['Walk there', () => this.walk(this.next.at)]]); }], ['Another flight', () => this.cancel()]]); return; }
    this.say('desk', `Everything is ready: flight ${f.no}, seat ${f.seat}. ${this.next.words}`, [['Walk there', () => this.walk(this.next.at)], ['Another flight', () => this.cancel()]]);
  }
  private cancel() { const f = this.fly; if (!f) return; if (!this.free) this.t.coins += f.paid; delete this.t.globe.fly; this.save(true); this.g.bubble.hide(); this.book(f.cabin); }
  private book(cabin: Cabin, said = '') {
    const { t, w } = this, trips = w.lands.trips('airport'), top = el('pair'), row = el('pair'), first = w.lands.present; for (const c of ['economy', 'business'] as Cabin[]) top.append(wide(c === 'economy' ? 'Economy class' : 'Business class, with lounge', () => this.book(c), c === cabin ? 'chosen' : ''));
    const cost = (l: Land) => (cabin === 'business' ? PRICE.business : l === 'town' || first ? 0 : w.lands.fare), take = (to: Goal, paid: number) => { page.remove(); t.globe.fly = ticket(to, cabin, paid); this.save(true); sfx.cheer(); this.pass(); };
    for (const l of trips) if (l !== 'abroad') row.append(wide(`${this.name(l)}${cost(l) ? `, ${cost(l)} coins` : ', free'}`, () => { const n = cost(l); if (!this.pay(n)) { sfx.giggle(); this.book(cabin, `That costs ${n} coins, and I have ${t.coins}. One small job, and I am back.`); return; } take(l, this.free ? 0 : n); }));
    if (trips.includes('abroad')) row.append(wide('Another country', () => { page.remove(); w.worlds.desk.desk(cabin, '', (c, k) => { t.globe.fly = ticket(`to:${c}`, k, this.free ? 0 : PRICE[k]); this.save(true); sfx.cheer(); this.pass(); }); }, 'sun'));
    const page = this.page('Where to?', el('said', said || (cabin === 'business' ? 'A bed in the sky, and the lounge with sofas, a shower and a piano while you wait.' : 'A window seat and a snack. You land at the same time as everybody else.')), top, row, wide('Not today', () => page.remove()));
  }
  /** The boarding card. */
  private pass() { const f = this.fly; if (!f) return; const card = el(`boarding ${f.cabin}`); for (const [a, b] of [['Name', this.g.player.name], ['To', this.name(f.to)], ['Flight', `OT ${f.no}`], ['Seat', f.seat], ['Class', f.cabin === 'business' ? 'Business' : 'Economy']]) { const c = el('cell'); c.append(el('', a, 'small'), el('', b, 'b')); card.append(c); } const page = this.page('Your boarding card', card, el('said', 'The gate is on the big board. But first, your bag goes on the scales.'), (() => { const p = el('pair'); p.append(wide('Weigh my bag', () => { page.remove(); this.scales(bag(this.g.player.mode, this.seed + f.no)); }, 'sun'), wide('Later', () => page.remove())); return p; })()); }
  private scales(b: Bag, words = '', began = performance.now()) {
    const mode = this.g.player.mode, row = el('pair'); for (const x of b.things) row.append(wide(`${x.name}, ${x.kg} kg`, () => { x.in = !x.in; if (x.in) sfx.land(); else sfx.lift(); this.scales(b, '', began); }, x.in ? 'chosen' : ''));
    const page = this.page('The scales', el('said', words || bagWords(b, mode)), el('', `Your bag may weigh ${b.limit} kg. Yellow things are in the bag. Tap one, and it stays with Ravi until you are back.`, 'p'), row), foot = el('pair');
    foot.append(wide('Give a hint', () => { b.hints++; this.scales(b, bagHint(b), began); }), wide('On the belt!', () => { const n = sum(b); if (n > b.limit) { b.tries++; sfx.bounce(); this.scales(b, `The belt groans! ${Math.round((n - b.limit) * 10) / 10} kg too much.`, began); return; } if (!n) { b.tries++; sfx.giggle(); this.scales(b, 'An empty bag? Not even a toothbrush? Something may come with you.', began); return; }
      page.remove(); const f = this.fly; if (f) f.bag = true; const top = n === best(b); if (top && !this.free) this.t.coins++; this.save(true); void keepNote(this.g.player, bagNote(b, Math.min(600, Math.round((performance.now() - began) / 1000)), mode)); sfx.cheer(); this.say('desk', `${n} kg. ${top ? `Nobody can pack more cleverly! ${this.free ? '' : 'One coin back for you. '}` : ''}${this.next.words}`, [['Walk there', () => this.walk(this.next.at)], ['I look around first', () => this.g.bubble.hide()]]); }, 'sun')); page.firstElementChild!.append(foot);
  }

  // ---- the arch and the passport
  private arch(tray = new Set<string>(), words = '') {
    const f = this.fly; if (f?.safe) { this.say('guard', 'All fine with you. Have a good flight, and say hello to the clouds!'); return; }
    const row = el('pair'); for (const x of TRAY) row.append(wide(x.name, () => { if (tray.has(x.name)) tray.delete(x.name); else tray.add(x.name); sfx.lift(); this.arch(tray, x.name === 'Teddy' ? 'Teddy may go through the arch in your arms. He has nothing to hide.' : ''); }, tray.has(x.name) ? 'chosen' : ''));
    const page = this.page('Security', el('said', words || 'Metal goes into the tray, and big bottles cannot come along. Tap what you put in.'), row, (() => { const p = el('pair'); p.append(wide('Drink the water first', () => { tray.add('Full water bottle'); give(this.t, 'food', 5); sfx.munch(); this.arch(tray, 'Gulp! An empty bottle may fly. You can fill it again at the cafe.'); }), wide('Walk through the arch', () => {
      const miss = TRAY.filter((x) => x.tray && !tray.has(x.name)).map((x) => x.name.toLowerCase()); if (miss.length) { sfx.whistle(); this.g.folk.me.p.boing(5); this.arch(tray, `Beep! The arch heard metal. Is it your ${miss[0]}?`); return; } if (!tray.has('Full water bottle')) { sfx.whistle(); this.arch(tray, 'The picture shows a full bottle. Drink it, or leave it here.'); return; }
      page.remove(); sfx.count(6); if (f) { f.safe = true; this.save(); } this.walk([1769, 412], () => this.say('guard', f ? `Green light! Your things are at the end of the belt. ${this.next.words}` : 'Green light! Shops, cafe and lounge are over there.', [['To the big board', () => this.walk(AIR.board as unknown as Spot2)], ['I look around', () => this.g.bubble.hide()]])); }, 'sun')); return p; })());
  }
  private passport() { const n = this.t.globe.pass.length; this.say('pass', n ? `Let me see... ${n} ${n === 1 ? 'stamp' : 'stamps'}! You know more of the world than my boss.` : 'A new passport, and all pages empty. The best is still to come!', [['Show me the pages', () => { this.g.bubble.hide(); this.w.worlds.desk.passport(); }], ['What do you look for?', () => this.say('pass', 'The picture must be you, and the date must be good. Then I say: welcome. That is the nice part.')]]); }

  // ---- shop, cafe, lounge
  private shop(said = '') { const page = this.page('Sky Shop', el('said', said || 'Something small for the journey?'), (() => { const r = el('pair'); for (const [name, n, need, words] of SHOP) r.append(wide(`${name}, ${n} coins`, () => { if (!this.pay(n)) { sfx.giggle(); this.shop(`${n} coins. I have ${this.t.coins}. Looking is free!`); return; } give(this.t, need, 30); this.save(true); sfx.count(5); this.shop(words); })); return r; })(), wide('Close', () => page.remove(), 'sun')); }
  private cafe(said = '') { const page = this.page('Cloud Cafe', el('said', said || 'What would you like before the flight?'), (() => { const r = el('pair'); for (const [name, n, words] of CAFE) r.append(wide(n ? `${name}, ${n} coins` : `${name}, free`, () => { if (!this.pay(n)) { sfx.giggle(); this.cafe(`${n} coins. I have ${this.t.coins}. The water is free!`); return; } give(this.t, 'food', n ? n * 18 : 5); this.save(true); sfx.munch(); this.g.folk.me.p.boing(4); this.cafe(words); })); return r; })(), wide('Close', () => page.remove(), 'sun')); }
  private get member() { return this.guest || this.free || this.fly?.cabin === 'business'; }
  private host(extra = '') { if (this.member) { this.say('host', 'Welcome to the lounge! Sofas, a massage chair, a shower, good food and a piano. All of it is for you.', [['Thank you!', () => this.walk([AIR.sofa[0], AIR.sofa[1] + 1.6])]]); return; } this.say('host', `${extra}Business class guests come in for free. For others, a visit costs 5 coins.`, [['5 coins, please', () => { if (!this.pay(5)) { this.say('host', 'Not enough coins today. The sofas run away from nobody!'); return; } this.guest = true; this.save(true); sfx.cheer(); this.host(); }], ['Not today', () => this.say('host', 'The seats at the window have the same planes. And that view is free!')]]); }
  private buffet() { sfx.munch(); give(this.t, 'food', 50); this.save(); this.g.folk.me.p.boing(5); this.w.think(['Little pancakes with berries. I take two. Or three.', 'Warm soup, fresh bread, and a cake with a tiny plane on it!', 'Fruit in all colours. Somebody made a rainbow out of it.'][Math.floor(this.clock) % 3]); }
  private start(kind: Kind) { this.g.bubble.hide(); this.w.bag.leave(); this.on = { kind, t: 0 }; if (kind === 'shower') sfx.drip(); else if (kind === 'play') sfx.whee(); else sfx.land(); }
  private stop() { const o = this.on; if (!o) return; this.leave(); const t = this.t; if (o.kind === 'play') { give(t, 'fun', 20); this.w.think('Captain speaking: we land on the carpet!'); } else if (o.kind === 'shower') { give(t, 'wash', 100); this.w.think('Clean and warm, and I smell of oranges.'); } else { give(t, 'rest', o.kind === 'massage' ? 25 : 15); this.w.think(o.kind === 'massage' ? 'It hums like a cat under my back!' : 'So soft! From here I see every plane that takes off.'); } this.save(); }
  leave() { const o = this.on; if (!o) return; this.on = null; const { a, p } = this.g.folk.me; a.pose = 'stand'; a.visible = true; p.rx = 0; const s = AIR[o.kind]; [this.w.x, this.w.z] = [s[0], s[1] + (o.kind === 'play' ? 1.2 : 0.4)]; p.to(this.w.x, -0.1, this.w.z, 0, true); }
  carry(dt: number) {
    const o = this.on; if (!o) return false; o.t += dt; const { a, p } = this.g.folk.me, { w } = this; a.walking = false;
    if (o.kind === 'play') { a.pose = 'up'; const s = Math.sin(o.t * 3); this.toy.rotation.set(0, 0.5 + Math.sin(o.t) * 0.3, s * 0.14); [w.x, w.z] = [AIR.play[0], AIR.play[1] - 0.8]; p.to(w.x, 0.62 + s * 0.05, w.z, 0.5 + Math.PI / 2 + Math.sin(o.t) * 0.3, true); a.pose = Math.floor(o.t) % 4 === 3 ? 'wave' : 'sit'; }
    else if (o.kind === 'shower') { a.visible = false; if (Math.floor(o.t * 2) !== Math.floor((o.t - dt) * 2)) sfx.drip(); if (o.t > 5) this.stop(); }
    else { a.pose = 'sit'; const [x, z] = o.kind === 'sofa' ? [1793, 403.75] : [AIR.massage[0], 407.6]; [w.x, w.z] = [x, z]; p.to(x + (o.kind === 'massage' ? Math.sin(o.t * 40) * 0.012 : 0), 0.32, z, o.kind === 'sofa' ? 0 : 0.5, true); }
    return true;
  }

  // ---- the gate
  private gate(n: number) {
    const f = this.fly, id = `g${n}`; if (!f) { this.say(id, 'No ticket yet? Ravi at the check-in has one for you.', [['Walk there', () => this.walk(AIR.desk as unknown as Spot2)], ['A quick ticket here', () => { this.g.bubble.hide(); this.w.lands.fly_(); }]]); return; }
    if (f.gate !== n) { sfx.giggle(); const other = rows(f, this.name(f.to), ['Lisbon', 'Nairobi', 'Oslo', 'Lima', 'Kyoto', 'Dublin', 'Hanoi'], this.seed).find((r) => r.gate === n); this.say(id, `This plane flies to ${other?.to ?? 'Lisbon'}. Nice there, but your ticket says ${this.name(f.to)}, flight OT ${f.no}.`, [['Look at the big board', () => this.walk(AIR.board as unknown as Spot2)], [`Try gate ${n % 4 + 1}`, () => this.walk([GATE[n % 4][0], GATE[n % 4][1] + 0.6])]]); return; }
    if (!f.safe) { this.say(id, 'Right gate! Only nobody has looked into your bag yet.', [['Walk to Tove', () => this.walk(AIR.guard as unknown as Spot2)], ['Can you look?', () => { f.safe = true; this.save(); sfx.count(5); this.say(id, 'Keys, a teddy, a book. All fine!', [['Get on board', () => this.board_(n)]]); }]]); return; }
    this.say(id, `Welcome! Seat ${f.seat}, ${f.cabin === 'business' ? 'right in front, and you go in first' : 'by the window'}. Have a good flight to ${this.name(f.to)}!`, [['Get on board', () => this.board_(n)], ['One more look around', () => this.g.bubble.hide()]]);
  }
  private board_(n: number) {
    const f = this.fly; if (!f) return; this.chime(); this.walk([GATE[n - 1][0], 403.4], () => { if (this.fly !== f) return; const { w, t } = this, c = countryOf(f.to), done = () => { delete t.globe.fly; this.guest = false; this.seed = (this.seed + 7) % 97; }; if (c) { done(); t.globe.at = c; t.globe.did = []; this.save(); w.worlds.desk.flight(c, f.cabin); return; } const to = f.to as Land; done(); this.save(); w.worlds.desk.cabin({ name: landOf[to], city: this.name(to), food: 'pancakes' }, f.cabin, () => w.lands.fly(to, true)); });
  }

  tick(dt: number, here: boolean) {
    this.clock += dt; const { w } = this, c = this.clock;
    for (const [id, a] of this.staff) { const s = STAFF[id], d = Math.hypot(s.at[0] - w.x, s.at[1] - w.z), want = here && d < 4.4 ? Math.atan2(w.x - s.at[0], w.z - s.at[1]) : s.ry; a.visible = d < 24; if (!a.visible) continue; a.rotation.y += Math.atan2(Math.sin(want - a.rotation.y), Math.cos(want - a.rotation.y)) * Math.min(1, dt * 7); a.pose = d < 4 && d > 2.6 ? 'wave' : 'stand'; a.tick(dt); }
    this.cases.forEach((m, i) => { const u = (c * 0.7 + i * 3) % 15; m.position.set(1746.6 + u, 0.55, 403.1); m.visible = u < 14.8; });
    const u = (c % 26) / 26, up = Math.max(0, u - 0.45); this.jet.position.set(1700 + u * 175, -2.5 + up * up * 60, 364); this.jet.rotation.z = Math.min(0.3, up * 1.6); this.jet.visible = u < 0.98;
    const l: One[] = []; for (let i = 0; i < 20; i++) { if (i > 13) { const s = GATE[(i - 14) % 4][0] - 6 + (i % 3) * 1.6; l.push({ x: s, y: -0.1, z: 403.2, ry: Math.PI + Math.sin(c * 0.3 + i) * 0.4 }); continue; } const way = i % 2 ? 1 : -1, onBelt = i > 9, u = ((c * ((onBelt ? 2.6 : 1) * (0.9 + (i % 4) * 0.12)) * way + i * 9.7) % 100 + 100) % 100; if (onBelt) { const v = (u / 100) * (BELT.x1 - BELT.x0); l.push({ x: BELT.x0 + v, y: -0.08, z: way > 0 ? BELT.z0 + 0.7 : BELT.z1 - 0.7, ry: way * Math.PI / 2 }); } else l.push({ x: 1735 + u, y: -0.1, z: 413 + (i % 5) * 0.95 + (Math.abs(1735 + u - 1767) < 3 ? 5.2 - (i % 5) * 0.95 : 0), ry: way * Math.PI / 2, hop: Math.abs(Math.sin(c * 7 + i)) * 0.06 }); } this.crowd.put(this.g.camera ? l.filter((o) => o.z < w.z - 1) : l);
    if (!here) return; if (!this.on) { const v = belt(w.x, w.z); if (v) { w.x = Math.max(BELT.x0 - 0.3, Math.min(BELT.x1 + 0.3, w.x + v * dt)); } this.toy.rotation.set(0, 0.5, 0); }
    if ((this.bell -= dt) < 0) { this.bell = 45; this.chime(); }
  }
  where() { return { on: this.on?.kind ?? '', fly: this.fly ?? null, member: this.member }; }
}
