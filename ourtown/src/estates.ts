// Palm Avenue: villas to buy, let and sell, stars behind guarded gates, and what happens when somebody walks in without a yes.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { avenue, boardAt, houseView, sun, villa } from './three/estate.ts';
import { Person, type Dress } from './three/person.ts';
import type { Walk } from './walk.ts';
import { button, el, wide } from './ui.ts';
import { ROOFS, WALLS } from './world/style.ts';
import { type Paint, ask, back, buy, CRAFT, garden, gate, HEDGE, hostAt, HOSTS, HOST_IDS, letOut, painted, PLOTS, SHAPES, post, rent, sell, visited, type HostId, type Plot } from './world/estate.ts';
import { landAt } from './world/streets.ts';

const LOOK: Record<HostId, Dress> = {
  zuzu: { skin: '#a86b43', hair: '#ff5fa2', style: 'long', form: 'f', top: '#7b61e0', legs: '#2d2350', shades: true }, brock: { skin: '#e0a272', hair: '#2d1b3d', style: 'short', form: 'm', top: '#2b2f3a', legs: '#5a6272' },
  odette: { skin: '#f0c39a', hair: '#e8e4ee', style: 'bun', form: 'f', top: '#4b3a86', legs: '#2d2350' }, nino: { skin: '#e0a272', hair: '#4a2c1d', style: 'curly', form: 'm', top: '#ffffff', legs: '#2d2350', hat: 'chef', apron: '#c8503a' },
  tansy: { skin: '#8a5636', hair: '#1d1512', style: 'bob', form: 'f', top: '#2f8f5b', legs: '#ffffff' }, juno: { skin: '#f7d3b0', hair: '#c25b2d', style: 'curly', form: 'f', top: '#1fae9b', legs: '#5a4a6a', coat: '#ffffff' },
};
const SKINS = ['#8a5636', '#f0c39a', '#c98a5b', '#643a24', '#e0a272', '#f7d3b0'], HAIR = ['#1d1512', '#c25b2d', '#2d1b3d', '#1d1512', '#7b4a2a', '#e0b050'];
const WAIT = 14, PATIENCE = 6;
type Who = { a: Person; p: Puppet };
export class Estates {
  group = new Group(); private plots: { p: Plot; g: Group; board: Group | null; text: string }[] = []; private folk: { p: Plot; host: Who; guard: Who }[] = []; private suns: Group[] = [];
  private inside: Plot | null = null; private late = 0; private guest: HostId | '' = ''; private wait = 0; private clock = 0; private month = -1;
  constructor(private g: Play, private w: Walk) { this.group.visible = false; }
  private get t() { return this.g.t; }
  private get mine() { return this.t.estate.own; }
  /** Everything is built the first time somebody flies here. */
  private build() {
    this.group.add(avenue()); for (const p of PLOTS) { const g = villa(painted(this.t.estate, p)); this.group.add(g); this.plots.push({ p, g, board: null, text: '' }); }
    const who = (d: Dress): Who => { const a = new Person(d); this.group.add(a); return { a, p: new Puppet(a) }; };
    for (const p of PLOTS) if (p.host) { const i = HOST_IDS.indexOf(p.host), host = who(LOOK[p.host]), guard = who({ skin: SKINS[i], hair: HAIR[i], style: i % 2 ? 'bun' : 'short', form: i % 2 ? 'f' : 'm', top: '#1d1a24', legs: '#1d1a24', shades: true }); host.p.to(hostAt(p)[0], -0.1, hostAt(p)[1], 0.3, true); guard.p.to(post(p)[0], -0.1, post(p)[1], 0, true); this.folk.push({ p, host, guard }); }
    this.boards(); this.stars();
  }
  private boards() { for (const o of this.plots) if (o.p.price) { const own = this.mine.includes(o.p.id), text = own ? (this.t.estate.let.includes(o.p.id) ? 'A family lives here' : 'My villa') : `FOR SALE  ${o.p.price}`; if (text === o.text) continue; o.text = text; o.board?.removeFromParent(); o.board = boardAt(o.p, text, own ? '#3fae7a' : '#e2466e'); this.group.add(o.board); } }
  private stars() { for (const s of this.suns) s.removeFromParent(); this.suns = (Object.keys(this.t.estate.met) as HostId[]).map((h, i) => { const s = sun(HOSTS[h].name, i); this.group.add(s); return s; }); }
  private d(p: readonly [number, number] | readonly number[]) { return Math.hypot(p[0] - this.w.x, p[1] - this.w.z); }
  friend() { if (!this.group.visible) return null; for (const f of this.folk) { if (this.d(hostAt(f.p)) < 3) return { name: HOSTS[f.p.host!].name, a: f.host.a }; if (this.d(post(f.p)) < 2.6) return { name: HOSTS[f.p.host!].guard, a: f.guard.a }; } return null; }
  /** The gate that is open for your name. */
  get goal(): [number, number] | null { const p = this.group.visible && this.guest && !this.plot && this.w.z > 440 ? PLOTS.find((q) => q.host === this.guest) : null; return p && this.t.estate.date ? [gate(p)[0], gate(p)[1]] : null; }
  /** Behind which hedge the child stands, for bad ideas. */
  get plot() { return this.group.visible ? garden(this.w.x, this.w.z) : null; }
  private welcome(p: Plot) { return !!p.price || (!!p.host && this.guest === p.host); }

  action(): { name: string; f: () => void } | null {
    if (!this.group.visible || this.g.visiting || this.w.bag.driving) return null;
    const f = this.folk.find((q) => this.d(hostAt(q.p)) < 2.4 && this.guest === q.p.host); if (f) return { name: `Talk to ${HOSTS[f.p.host!].name}`, f: () => this.meet(f.p.host!) };
    const o = this.folk.find((q) => this.d(post(q.p)) < 2.1); if (o) return { name: `Talk to ${HOSTS[o.p.host!].guard}`, f: () => this.guard(o.p) };
    const s = PLOTS.find((p) => p.price && (this.d([p.x - 3.4, p.z + HEDGE + 1.6]) < 2.4 || this.d([p.x + 2.2, p.z + 7.6]) < 2)); if (s) return { name: this.mine.includes(s.id) ? s.name : `Look at ${s.name}`, f: () => this.sale(s) }; 
    const own = this.plot && this.mine.includes(this.plot.id) && !this.t.estate.let.includes(this.plot.id) && this.d([this.plot.x - 0.4, this.plot.z + 10.5]) < 1.6 ? this.plot : null; if (own) return { name: 'Jump in my pool', f: () => this.swim(own) };
    const shut = PLOTS.find((p) => !p.price && !p.host && this.d(gate(p)) < 2); return shut ? { name: 'Ring the bell', f: () => { sfx.bell(); this.w.think('A voice says: "Good day! We are private people and do not open today. Thank you for ringing first."'); } } : null;
  }
  private swim(p: Plot) { const { g, w } = this, me = g.folk.me; me.a.pose = 'up'; me.p.jump(6); sfx.whee(); me.p.to(p.x - 3.5, -0.2, p.z + 10.5, -Math.PI / 2); g.later(0.7, () => sfx.drip()); g.later(1.6, () => { me.a.pose = 'stand'; me.p.jump(3); this.t.needs.fun = Math.min(100, this.t.needs.fun + 20); w.think('Cold! Wonderful! My own pool, and nobody else in it. I should invite somebody.'); }); }

  /** The owner paints a villa anew: four shapes, and any colour for the walls and the roof. */
  private restyle(p: Plot) {
    const { g, t } = this, page = el('page dreams'), sheet = el('sheet wide restyle'), now = painted(t.estate, p), fresh = (u: Partial<Paint>) => { t.estate.look[p.id] = { style: now.style, wall: now.wall, roof: now.roof, ...u }; const o = this.plots.find((q) => q.p === p)!; o.g.removeFromParent(); o.g = villa(painted(t.estate, p)); this.group.add(o.g); g.keep(); sfx.dress(); page.remove(); this.restyle(p); };
    const shapes = el('grid'), row = (cs: string[], at: string, label: string, set: (c: string) => void) => { const r = el('grid swatches'); cs.forEach((c, i) => { const b = button('', `${label} ${i + 1}`, () => set(c), `swatch ${c === at ? 'chosen' : ''}`); b.style.setProperty('--c', c); r.append(b); }); return r; };
    for (const [id, n] of Object.entries(SHAPES) as [Plot['style'], string][]) { const b = button('', n, () => fresh({ style: id }), `card ${now.style === id ? 'chosen' : ''}`); b.append(g.picture(`shape${id}${now.wall}${now.roof}`, () => houseView({ ...now, style: id }), '#eaf7ff'), el('', n, 'span')); shapes.append(b); }
    sheet.append(el('', p.name, 'h1'), shapes, el('', 'Walls', 'h2'), row(WALLS, now.wall, 'Wall colour', (c) => fresh({ wall: c })), el('', 'Roof', 'h2'), row(ROOFS, now.roof, 'Roof colour', (c) => fresh({ roof: c })), wide('Done', () => { page.remove(); g.keep(true); this.w.think('Every time I come up the avenue, I will see it from far away.'); }, 'sun')); page.append(sheet); g.layer.append(page);
  }
  // ---- buying, letting, selling
  private sale(p: Plot) {
    const { g, w, t } = this, me = g.folk.me.a, own = this.mine.includes(p.id), let_ = t.estate.let.includes(p.id), done = () => { this.boards(); g.money(true); g.keep(true); }, easy = g.player.mode === 'easy';
    if (own) { w.talk2(me, let_ ? `A family lives here and pays me ${p.rent} coins every month. The gardener costs ${p.cost}.` : `My villa! It costs ${p.cost} ${p.cost === 1 ? 'coin' : 'coins'} every month, even when nobody is here.`, [[let_ ? 'I want it for myself again' : `Let it for ${p.rent} coins a month`, () => { letOut(t, p.id); done(); sfx.bell(); w.think(let_ ? 'The family found a new home, and I helped them carry the boxes.' : `The keys are with a family of four now. ${p.rent} coins come in each month, and ${p.cost} go out.`); }], [`Sell it for ${back(t, p)} coins`, () => { const n = sell(t, p.id); const o = this.plots.find((q) => q.p === p)!; o.g.removeFromParent(); this.group.add((o.g = villa(p))); done(); sfx.dress(); w.think(`Sold for ${n} coins. ${n < p.price! ? `That is ${p.price! - n} less than I paid. Houses are not like apples: I should wait for a good month.` : `That is ${n - p.price!} more than I paid! I waited for the right month.`}`); }], ['Change how it looks', () => { g.bubble.hide(); this.restyle(p); }], ['Keep it', () => g.bubble.hide()]], '', let_ ? `${p.rent} − ${p.cost} = ${p.rent! - p.cost!} each month` : ''); return; }
    const n = Math.ceil(p.price! / (p.rent! - p.cost!)); w.talk2(me, `${p.name} is for sale! ${p.price} coins. Later it costs ${p.cost} a month, and if I let it to a family, it brings ${p.rent}.`, [[`Buy it for ${p.price} coins`, () => { if (t.coins < p.price!) { sfx.giggle(); w.think(`I have ${t.coins} coins. I still need ${p.price! - t.coins}. I may walk in the garden anyway, everybody may look.`); return; } if (!buy(t, p.id)) { w.think('Not now. First I have to get back on my feet.'); return; } done(); sfx.cheer(); g.folk.me.p.jump(6); w.think('It is mine! I hold the key in my hand, and I read my name on the door three times.'); }], ['Not today', () => { g.bubble.hide(); sfx.lift(); }]], '', easy ? '' : `Let to a family, it has paid for itself after ${n} months. Do you see why?`);
  }

  // ---- a star, a guard and a list
  private guard(p: Plot) {
    const { t, w, g } = this, h = p.host!, H = HOSTS[h], f = this.folk.find((q) => q.p === p)!, say = (words: string, r: [string, () => void][] = [], small = '') => w.talk2(f.guard.a, words, r, H.guard, small);
    if (this.guest === h) { say(`Your name is on my list. Go in, please. ${H.name} waits in the garden.`); return; }
    if (t.estate.date === h) { say(`${H.name} will see you soon. I call you when it is time. You may wait on the avenue, but please not in the garden.`); return; }
    say(`Good day. This is the house of ${H.name}. Without an appointment nobody comes in. That is my job.`, [['May I have an appointment?', () => { const r = ask(t, h); if (r === 'unknown') { say('I am sorry, I do not know your name. Everybody asks, and there is only one garden. When people know you, come back, and I will write you down.', [['How do I get known?', () => say('Work hard, go on a stage, help people. Twenty people who talk about you are a good start. But Dame Vivi and Rio, up the hill, talk to everybody!')]]); return; } if (r === 'busy') { say(`You were here this month already. ${H.name} needs a quiet month. Next month, gladly!`); return; } if (r === 'other') { say(`You have an appointment with ${HOSTS[t.estate.date as HostId].name}. One after the other, please.`); return; } this.wait = WAIT; g.keep(true); sfx.dress(); say(`Oh, it is you! I saw your picture in the paper. Let me ask... Yes! ${H.name} would love to meet you. I call you in a moment.`, [], 'It is in your diary.'); }], ['Can I only look?', () => say('From the street, of course. The street belongs to everybody. The garden does not.')], ['Goodbye', () => g.bubble.hide()]]);
  }
  private meet(h: HostId) {
    const { w, g } = this, H = HOSTS[h], C = CRAFT[h], a = this.folk.find((f) => f.p.host === h)!.host.a, met = this.t.estate.met[h] !== undefined, say = (words: string, r: [string, () => void][] = [], small = '') => w.talk2(a, words, r, H.name, small);
    say(met ? 'You are back! Good. What do we do today?' : H.hi, [[C.name, () => this.make(h)], ['Drink something together', () => { sfx.munch(); say(H.tea, [['What else do we do?', () => this.meet(h)]]); }], ['Take a picture together', () => { g.bubble.hide(); a.pose = 'wave'; w.bag.photo(); g.later(1.6, () => { a.pose = 'stand'; }); }], ['Goodbye', () => { a.pose = 'wave'; g.later(1.4, () => { a.pose = 'stand'; }); say('Goodbye! The guard will let you out. Come again next month.'); }]], H.job);
  }
  /** Three choices, and something new exists. */
  private make(h: HostId, got: string[] = []) {
    const { w, g, t } = this, H = HOSTS[h], C = CRAFT[h], a = this.folk.find((f) => f.p.host === h)!.host.a, me = g.folk.me, step = C.steps[got.length];
    if (step) { w.talk2(a, got.length ? step.q : `${C.ask} ${step.q}`, step.a.map(([label, part]): [string, () => void] => [label, () => { sfx.count(got.length + 2); me.p.jump(3); me.a.pose = 'up'; g.later(0.5, () => { me.a.pose = 'stand'; }); this.make(h, [...got, part]); }]), H.name, `${got.length + 1} of 3`); return; }
    const r = visited(t, h); g.money(true); g.keep(true); this.stars(); sfx.cheer(); a.pose = 'up'; me.p.jump(5); g.later(1.2, () => { a.pose = 'stand'; });
    w.talk2(a, C.end(got[0], got[1], got[2]), [['That was wonderful!', () => { g.bubble.hide(); this.meet(h); }]], H.name, r.first ? `A golden sun with this name lies on the Star square now. ${r.n} of ${HOST_IDS.length} famous friends.` : 'People talk about you two.');
  }

  // ---- every frame
  tick(dt: number, here: boolean) {
    const { g, w, t } = this, land = landAt(w.x, w.z) === 'hills', now = t.jobs + t.fate.clock, map = g.place === 'town'; this.clock += dt;
    if (this.month !== now) { this.month = now; if (!g.visiting && t.estate.let.length) { const n = rent(t); if (n) { g.money(true); g.keep(true); if (here && g.bubble.e.hidden) w.think(`The rent has come: ${n} coins from my villas.`); } } }
    if (this.wait > 0 && here && t.estate.date && (this.wait -= dt) <= 0) this.wait = 0;
    if (here && t.estate.date && !this.wait && this.guest !== t.estate.date && !g.visiting && g.bubble.idle && !document.querySelector('.page') && !w.sits && !w.jail.chased) { this.guest = t.estate.date as HostId; sfx.bell(); const H = HOSTS[this.guest], p = PLOTS.find((q) => q.host === this.guest)!; w.think(`A call from ${H.guard}: "${H.name} is ready for you now! The gate of ${p.name}, on ${p.z < 480 ? 'Palm Avenue' : 'Sunset Walk'}, is open for you."`); }
    this.group.visible = land && (w.z > 425 || map); if (!this.group.visible) { this.inside = null; return; } if (!this.plots.length) this.build();
    for (const o of this.plots) { o.g.visible = map || (Math.abs(o.p.x - w.x) < 34 && Math.abs(o.p.z + 8 - w.z) < 42); if (o.board) o.board.visible = o.g.visible; }
    for (const f of this.folk) for (const [i, q] of [f.host, f.guard].entries()) { const at = i ? post(f.p) : hostAt(f.p), d = this.d(at); q.a.visible = !map && d < 30 && (!!i || this.guest === f.p.host || this.clock % 40 < 26); if (!q.a.visible) continue; const stop = !!i && this.inside === f.p && !this.welcome(f.p); q.p.ry = d < 5 || stop ? Math.atan2(w.x - at[0], w.z - at[1]) : 0; if (i) q.a.pose = stop ? 'hold' : 'stand'; q.p.tick(dt); q.a.tick(dt); }
    if (here) this.watch(dt);
  }
  /** A gate without a yes. First a warning, then a little time to turn around, then the police. */
  private watch(dt: number) {
    const { g, w } = this, p = this.plot; if (g.visiting || w.jail.chased) return;
    if (p !== this.inside) { const was = this.inside; this.inside = p; this.late = 0; if (was && !this.welcome(was)) { if (!w.jail.chased) w.think('I walked out again. A gate is a gate, also when it is open.'); } if (!p) { return; } if (!this.welcome(p)) { this.late = PATIENCE; sfx.whistle(); const f = this.folk.find((q) => q.p === p), words = 'Stop, please! This is a private garden. Nobody invited you. Please turn around now.'; if (f) w.talk2(f.guard.a, words, [], HOSTS[p.host!].guard, 'You can still walk out of the gate.'); else w.think('A sign: "Private garden. No entry without an invitation." A dog barks. I should turn around now.'); } }
    if (p && this.late > 0 && !this.welcome(p) && (this.late -= dt) <= 0) this.trespass(p);
  }
  trespass(p: Plot) { const { w } = this, away = () => { const [x, z] = gate(p); w.stand(x - 1.1, z + 0.6); }; if (!this.g.hooks.thieves()) { away(); w.think('Somebody took me by the hand and led me out. A private garden is private. That is the law, and it protects my garden, too.'); return; } w.jail.after = away; w.jail.steal({ name: 'The closed garden', worth: 8, from: p.host ? HOSTS[p.host].name : `the family of ${p.name}`, kind: 'enter' }); }
}
