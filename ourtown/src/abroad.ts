// Travelling the world: choosing a country, the flight in economy or business class, what you do when you are there, and the passport.
import { give } from './world/life.ts';
import { Group, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { note, sfx } from './sound/sound.ts';
import { abroad } from './three/abroad.ts';
import { Kit } from './three/kit.ts';
import { drawn } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { boat, car, Crowd, type One } from './three/venues.ts';
import { animal, stride } from './three/zoo.ts';
import { button, el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { board, COUNTRIES, COUNTRY_IDS, did, NEED, place, PRICE, type Cabin, type CountryId, type Fun } from './world/abroad.ts';
import { GATES } from './world/streets.ts';

type Act = { name: string; f: () => void } | null;
const balloon = () => drawn('balloon2', (k) => { k.form(28, 20, '#e2466e', (d) => { const q = d.z < 0 ? 1 + d.z * 0.42 : 1; return [d.x * 1.7 * q, d.y * 1.7 * q, 4.4 + d.z * 2.1]; }, (c, d) => { if (Math.sin(Math.atan2(d.y, d.x) * 6) > 0) c.set('#ffd45e'); }).box(0, 0, 0, 1.3, 1.1, 0.75, '#a86b3c', { bev: 0.08 }); for (const x of [-0.55, 0.55]) for (const y of [-0.45, 0.45]) k.link([x, y, 0.7], [x * 1.5, y * 1.5, 2.7], 0.025, '#5a3a2a'); });
const seat = (soft: boolean) => { const k = new Kit(), c = soft ? '#c98d5a' : '#4f7fc0', w = soft ? 1.3 : 0.86; k.box(0, 0.1, 0.28, w, 0.8, 0.2, c, { bev: 0.08 }).box(0, 0.5, 0.36, w, 0.2, 1.1, c, { bev: 0.08 }).box(0, 0.42, 1.36, w * 0.62, 0.22, 0.3, '#ffffff', { bev: 0.08 }).box(0, 0.6, 0.9, 3.4, 0.1, 2.6, '#eef3fa', { bev: 0.02 }); for (const s of [-1, 1]) k.box(s * (w / 2 + 0.06), 0.1, 0.3, 0.12, 0.8, 0.42, soft ? '#8a5a32' : '#3a5f96', { bev: 0.04 }).form(24, 6, '#8fd0f5', (d) => [s * 1.12 + d.x * 0.26, 0.53 + d.y * 0.02, 1.5 + d.z * 0.36]); if (soft) k.box(0.95, -0.25, 0.3, 0.5, 0.5, 0.42, '#8a5a32', { bev: 0.05 }).tube(0.95, -0.25, 0.72, 0.07, 0.22, '#ffd9a0').box(0, -0.72, 0.18, 1.1, 0.6, 0.3, c, { bev: 0.1 }); return k.done(); };
export class Abroad {
  group = new Group(); private land: CountryId | null = null; private stage: Group | null = null; private guide = new Person({ skin: '#f0c39a', hair: '#2d1b3d', style: 'short', top: '#ffffff', legs: '#2d2350' }); private crowd = new Crowd(16); private clock = 0;
  on: { kind: Fun; t: number; words: string; what: string } | null = null; private ride: Puppet | null = null; private beast: Group | null = null;
  constructor(private g: Play, private w: Walk) { this.group.add(this.crowd, this.guide); }
  private get t() { return this.g.t; }
  private get q() { return place(this.t.globe.at); }
  private at = (x: number, z: number, r: number) => Math.hypot(x - this.w.x, z - this.w.z) < r;
  private save(f = false) { this.g.money(f); this.g.keep(true); }
  /** The country is built when you land there. The one before is thrown away. */
  dress() {
    const id = this.t.globe.at; if (this.land === id) return; this.land = id; if (this.stage) { this.stage.removeFromParent(); } this.stage = abroad(id); this.group.add(this.stage); const q = place(id);
    this.guide.removeFromParent(); this.guide = new Person({ skin: q.skin, hair: q.hair, style: q.style, form: q.form, top: q.top, legs: '#2d2350' } as Dress); this.guide.position.set(1654.6, -0.1, 421); this.group.add(this.guide);
  }
  get air() { return this.q.air; }
  view() { const { x, z } = this.w; return this.on?.kind === 'fly' ? { x, y: 5 + this.lift * 0.6, z: 420, w: 34, h: 22, pitch: 0.1 } : this.on ? { x: 1652, y: 3, z: 420, w: 27, h: 17, pitch: 0.22 } : { x, y: z < 422 ? 4.6 : 3.4, z, w: 21, h: 14.5, pitch: 0.16 }; }
  private get lift() { const o = this.on; return o ? Math.sin(Math.min(1, o.t / 8) * Math.PI) * 9 : 0; }
  get busy() { return !!this.on; }

  // ---- what you can do here
  action(): Act {
    if (this.on) return { name: 'Enough', f: () => this.stop() }; const q = this.q;
    if (this.at(1654.6, 421, 2.3)) return { name: `Say hello to ${q.guide}`, f: () => this.hello() }; if (this.at(1636.6, 422, 2.8)) return { name: `Try ${q.food[0].toLowerCase()}`, f: () => this.taste() }; if (this.at(1667.6, 422, 2.8)) return { name: 'What can I do here?', f: () => this.things() };
    if (this.at(1652, 414, 4)) return { name: 'Look at the sight', f: () => this.sight() }; if (this.at(1632, 440, 5)) return { name: 'My passport', f: () => this.passport() }; return null;
  }
  private say(words: string, r: [string, () => void][] = [], small = '') { this.w.talk2(this.guide, words, r, this.q.guide, small); }
  private mark(what: string) { const g = this.t.globe, r = did(this.t, what); if (!r) return; this.save(r === 'stamp'); if (r === 'stamp') { sfx.cheer(); this.g.later(2.6, () => this.passport(`A new stamp: ${this.q.name}! ${g.pass.length % 5 === 0 ? '15 coins for the next ticket are a present.' : ''}`)); } else sfx.count(g.did.length * 2); }
  private hello(small = '') {
    const q = this.q, ids = COUNTRY_IDS.filter((c) => COUNTRIES[c].hi !== q.hi), a = COUNTRIES[ids[(this.t.globe.miles * 7) % ids.length]].hi, b = COUNTRIES[ids[(this.t.globe.miles * 7 + 5) % ids.length]].hi, l = [q.hi, a, ...(this.g.player.mode === 'easy' || b === a ? [] : [b])].sort(); this.guide.pose = 'wave'; this.g.later(1.6, () => { this.guide.pose = 'stand'; });
    if (this.t.globe.did.includes('hello')) { this.say(`${q.hi}! Nice to see you again. What do you want to know?`, [['Ask me something', () => this.question()], ['Tell me about the sight', () => this.say(`${q.sight[0]}. ${q.sight[1]}`)]]); return; }
    this.say(`${q.hi}! Welcome to ${q.city}. I am ${q.guide}. ${q.says} Now you! How do we say hello here?`, l.map((x) => [x, () => { if (x !== q.hi) { sfx.giggle(); const c = COUNTRY_IDS.find((i) => COUNTRIES[i].hi === x)!; this.hello(`That one is from ${COUNTRIES[c].name}. Listen again: ${q.hi}.`); return; } const me = this.g.folk.me; me.a.pose = 'wave'; this.g.later(1.4, () => { me.a.pose = 'stand'; }); this.mark('hello'); this.say(`Perfect! You sound as if you live here. ${this.left()}`); }]), small);
  }
  private left() { const n = NEED - this.t.globe.did.length; return n > 0 ? `Do ${n === 1 ? 'one more thing' : `${n} more things`}, and you get our stamp in your passport.` : ''; }
  private question() { const [ask, right, wrong, why] = this.q.ask, l = ask.length % 2 ? [right, wrong] : [wrong, right]; this.say(ask, l.map((x) => [x, () => { if (x === right) { this.mark('question'); this.say(why); } else { sfx.giggle(); this.say(`Many people think so. ${why}`); } }])); }
  private taste() { const t = this.t, q = this.q, first = !t.globe.did.includes('food'); if (t.coins < 1 && !first) { this.w.think('One coin would be enough. The smell is free.'); return; } if (!first) t.coins--; sfx.munch(); this.g.folk.me.p.boing(6); this.w.bag.fresh(); give(t, 'food', 60); this.save(); this.mark('food'); this.w.think(`${q.food[0]}! ${q.food[1]}`); }
  private sight() { const q = this.q; sfx.lift(); this.w.think(`${q.sight[0]}! ${q.sight[1]}`); this.mark('sight'); }
  private things() { const l = this.q.fun, page = this.page('Things to do', el('', `${this.q.city} is waiting. Everything here is a present for guests.`, 'p')), row = el('pair'); for (const [name, words, kind] of l) row.append(wide(name, () => { page.remove(); this.start(kind, words, name); }, this.t.globe.did.includes(name) ? 'chosen' : '')); page.firstElementChild!.append(row, wide('Later', () => page.remove(), 'sun')); }
  private start(kind: Fun, words: string, what: string) { this.g.bubble.hide();
    const { w } = this; w.bag.leave(); this.on = { kind, t: 0, words, what }; const add = (m: Object3D) => { this.ride = new Puppet(m); this.group.add(m); }; this.beast = null;
    if (kind === 'ride') { if (/camel|desert|llama/i.test(what)) { const b = animal(/llama/i.test(what) ? 'alpaca' : 'camel'); b.scale.setScalar(1.5); this.beast = b; add(b); } else add(car(/bus|fast train|cable/.test(what) ? '#e2364f' : /rickshaw/.test(what) ? '#ffc83d' : '#7fae6a')); } else if (kind === 'boat') add(new Group().add(boat('kayak'))); else if (kind === 'fly') add(balloon()); sfx.whee();
    if (kind === 'make' || kind === 'look') { this.g.later(0.2, () => { sfx.count(3); }); } if (kind === 'dance') [60, 64, 67, 72, 67, 64, 69, 72, 76, 72, 69, 67].forEach((n, i) => note(n, i % 2 ? 'guitar' : 'flute', i * 0.32));
  }
  private stop() { const o = this.on; if (!o) return; this.on = null; this.ride?.g.removeFromParent(); this.ride = null; const { a, p } = this.g.folk.me; a.pose = 'stand'; p.rx = 0; [this.w.x, this.w.z] = [1665, 423.6]; p.to(this.w.x, -0.1, this.w.z, 0, true); this.mark(o.what); this.w.think(o.words); }
  carry(dt: number) {
    const o = this.on; if (!o) return false; o.t += dt; const { w } = this, { a, p } = this.g.folk.me, k = o.t; a.walking = false; const R = 6.5, s = k * (o.kind === 'fly' ? 0.25 : 0.85); w.x = 1652 + Math.sin(s) * (R + 2.6); w.z = 420.4 + Math.cos(s) * 3.6; w.ry = Math.atan2(Math.cos(s) * (R + 2.6), -Math.sin(s) * 3.6);
    if (o.kind === 'ride') { a.pose = 'sit'; const up = this.beast ? 1.75 : 0.26; p.to(w.x, up + (this.beast ? Math.sin(k * 6) * 0.06 : 0), w.z, w.ry, true); this.ride!.to(w.x, -0.1, w.z, w.ry, true); if (this.beast) stride(this.beast, k * 7, 0.42); }
    else if (o.kind === 'boat') { a.pose = 'sit'; w.x = 1652 + Math.sin(k * 0.6) * 7; w.z = 419; w.ry = Math.cos(k * 0.6) > 0 ? 1.57 : -1.57; p.to(w.x, 0.12 + Math.sin(k * 2) * 0.06, w.z, w.ry, true); this.ride!.to(w.x, -0.02 + Math.sin(k * 2) * 0.06, w.z, w.ry, true); this.ride!.g.rotation.z = Math.sin(k * 1.7) * 0.06; }
    else if (o.kind === 'fly') { a.pose = 'wave'; w.x = 1652 + Math.sin(k * 0.35) * 5; w.z = 419; p.to(w.x, this.lift + 0.35, w.z, 0.2, true); this.ride!.to(w.x, this.lift, w.z, 0.2, true); }
    else if (o.kind === 'dance') { w.x = 1652; w.z = 421; a.pose = Math.floor(k * 2) % 2 ? 'up' : 'wave'; p.to(w.x, -0.1, w.z, Math.sin(k * 2.6) * 0.7); if (p.hop < 0.02) p.jump(2.6); }
    else { w.x = 1652; w.z = 417; a.pose = o.kind === 'make' ? 'hold' : 'stand'; p.to(w.x, -0.1, w.z, o.kind === 'look' ? Math.PI * 0.94 : 0.1); if (o.kind === 'make' && Math.floor(k * 2) !== Math.floor((k - dt) * 2)) { sfx.lift(); p.boing(3); } }
    if (o.t > (o.kind === 'make' || o.kind === 'look' ? 3.6 : 8)) this.stop(); return true;
  }
  tick(dt: number, here: boolean) {
    this.clock += dt; this.dress(); const { w } = this, d = Math.hypot(1654.6 - w.x, 421 - w.z), want = here && d < 5 ? Math.atan2(w.x - 1654.6, w.z - 421) : 0.1; this.guide.rotation.y += Math.atan2(Math.sin(want - this.guide.rotation.y), Math.cos(want - this.guide.rotation.y)) * Math.min(1, dt * 7); this.guide.tick(dt);
    const l: One[] = [], party = this.on?.kind === 'dance'; for (let i = 0; i < 16; i++) { if (party && i < 7) { l.push({ x: 1646 + i * 2, y: -0.1, z: 424.4 - Math.abs(i - 3) * 0.5, ry: Math.PI + Math.sin(this.clock * 3 + i), hop: Math.abs(Math.sin(this.clock * 6 + i)) * 0.35 }); continue; } const way = i % 2 ? 1 : -1, s = ((this.clock * (0.8 + (i % 4) * 0.13) * way + i * 7.3) % 58 + 58) % 58; l.push({ x: 1623 + s, y: -0.1, z: 427.4 + (i % 3) * 0.9, ry: way * Math.PI / 2, hop: Math.abs(Math.sin(this.clock * 7 + i)) * 0.06 }); } this.crowd.put(l);
  }
  leave() { if (!this.on) return; this.on = null; this.ride?.g.removeFromParent(); this.ride = null; const { a, p } = this.g.folk.me; a.pose = 'stand'; p.rx = 0; }

  // ---- the counter at the airport
  private page(title: string, ...rest: Node[]) { document.querySelector('.page.world')?.remove(); const page = el('page world'), sheet = el('sheet wide'); sheet.append(el('', title, 'h1'), ...rest); page.append(sheet); this.g.layer.append(page); return page; }
  private flag(c: CountryId, stamp = false) { const q = place(c), e = el(`spot ${stamp ? 'stamp' : ''}`); e.style.setProperty('--a', q.air); e.style.setProperty('--b', q.ground); e.style.setProperty('--c', q.top); e.append(el('sun_'), el('hill')); return e; }
  desk(cabin: Cabin = 'economy', said = '', book?: (c: CountryId, cabin: Cabin) => void) {
    const t = this.t, free = !!this.g.visiting, grid = el('grid countries'), top = el('pair'), page = this.page('Where in the world?'); for (const c of ['economy', 'business'] as Cabin[]) top.append(wide(c === 'economy' ? `Economy, ${PRICE.economy} coins` : `Business class, ${PRICE.business} coins`, () => this.desk(c, '', book), c === cabin ? 'chosen' : ''));
    for (const c of COUNTRY_IDS) { const q = place(c), have = t.globe.pass.includes(c), b = button('', `${q.name}${have ? ', stamp in my passport' : ''}`, () => { if (!board(t, c, cabin, free)) { sfx.giggle(); this.desk(cabin, `A ticket costs ${PRICE[cabin]} coins, and I have ${t.coins}. ${cabin === 'business' && t.coins >= PRICE.economy ? 'Economy flies to the same place!' : 'One job, and I am back.'}`, book); return; } page.remove(); this.save(true); if (book) { book(c, cabin); return; } this.flight(c, cabin); }, `card ${have ? 'chosen' : ''}`); b.append(this.flag(c), el('', q.name, 'span'), el('', q.sight[0], 'small')); grid.append(b); }
    page.firstElementChild!.append(el('said', said || (cabin === 'business' ? 'A wide seat that becomes a bed, a menu, and a look into the cockpit.' : 'A window seat, a snack and good company. You land at the same time.')), top, grid, (() => { const p = el('pair'); p.append(wide('My passport', () => this.passport()), wide('Not today', () => page.remove(), 'sun')); return p; })());
  }
  passport(said = '') { const g = this.t.globe, grid = el('grid passport'); for (const c of COUNTRY_IDS) { const have = g.pass.includes(c), b = el(`card ${have ? 'has' : ''}`); b.append(have ? this.flag(c, true) : el('spot empty'), el('', place(c).name, 'span')); grid.append(b); } this.page('My passport', el('said', said || (g.pass.length ? `${g.pass.length} of ${COUNTRY_IDS.length} countries know you.` : 'Empty pages! The first stamp is waiting at the airport.')), grid, wide('Close', () => document.querySelector('.page.world')?.remove(), 'sun')); }
  /** The flight itself. You may land whenever you like. */
  flight(c: CountryId, cabin: Cabin) { const q = place(c); this.cabin({ name: q.name, city: q.city, food: q.food[0].toLowerCase() }, cabin, () => this.w.lands.travel('plane', GATES.abroad, `${q.hi}, ${q.name}!`, () => { const t = this.t; if (!t.been.includes('abroad')) t.been.push('abroad'); this.save(); this.w.think(`${q.city}! ${q.guide} waves at me over there. First I say hello.`); })); }
  cabin(q: { name: string; city: string; food: string }, cabin: Cabin, land_: () => void) {
    const soft = cabin === 'business', out = (pose: 'sit' | 'lie' | 'wave') => { const g = new Group(), a = new Person(this.g.careers.dressed()); a.pose = pose; for (let i = 0; i < 40; i++) a.tick(0.05); if (pose === 'lie') { a.rotation.x = -1.45; a.position.set(0, 0.5, 0.75); } else a.position.set(0, 0.3, 0.05); g.add(seat(soft), a); return g; };
    const page = el(`page world cabin ${cabin}`), sheet = el('sheet wide'), art = el('art'), said = el('said', `This is your captain, June. We fly to ${q.city}. Seat belts on, please!`), row = el('pair'); const pic = (pose: 'sit' | 'lie' | 'wave') => { art.replaceChildren(el('sky_'), this.g.stage.thumb(out(pose), soft ? '#f6e6d2' : '#dcebfa', 420)); }; pic('sit');
    const act: [string, 'sit' | 'lie' | 'wave', string, () => void][] = soft ? [['Make it a bed', 'lie', 'One button, and the seat is flat. Good night above the clouds!', () => sfx.lift()], ['Choose from the menu', 'sit', `Soup, then ${q.food} from ${q.name}, and a warm cake. With a real fork!`, () => sfx.munch()], ['Visit the cockpit', 'wave', 'So many lights! The autopilot steers, and the two pilots watch each other. They never eat the same meal, just in case.', () => sfx.count(6)], ['A hot towel', 'sit', 'Warm, and it smells of lemon. I feel like a film star.', () => sfx.drip()]] : [['Look out of the window', 'wave', 'The clouds are below me! We fly 11 km high, and outside it is 50 degrees below zero.', () => sfx.lift()], ['Have a snack', 'sit', 'Tomato juice! Up here it tastes better than on the ground, because noise changes how we taste.', () => sfx.munch()], ['Talk to my neighbour', 'wave', `"I go home to ${q.name}," says the lady. "My grandchild is as old as you." She gives me a sweet.`, () => sfx.giggle()], ['Watch a film', 'sit', 'A snail wants to touch the moon. I know this one, and I like it anyway.', () => sfx.tune()]];
    for (const [name, pose, words, f] of act) row.append(wide(name, () => { f(); pic(pose); said.textContent = words; })); const land = wide(`Land in ${q.city}`, () => { page.remove(); land_(); }, 'sun'); sheet.append(el('', soft ? 'Business class' : 'Economy class', 'h1'), art, said, row, land); page.append(sheet); this.g.layer.append(page); sfx.whee();
  }
  get city() { return `${this.q.city}, ${this.q.name}`; }
  where() { return { at: this.t.globe.at, did: this.t.globe.did.length, on: this.on?.kind ?? '' }; }
}
