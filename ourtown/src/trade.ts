// The new houses: shops with things that do something, the college, the job centre, and the places where you work once you have learned for it.
import { Puppet, type Place, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { Parlour } from './parlour.ts';
import { FEASTS, sale as saleAll } from './world/year.ts';
import { Stay } from './stay.ts';
import { gear } from './three/metro.ts';
import type { Object3D } from 'three';
import { drawn, item } from './three/models.ts';
import { AT } from './three/places.ts';
import { Person, type Dress } from './three/person.ts';
import { el, ICON, button, wide } from './ui.ts';
import { harder, WORK, workRank } from './world/career.ts';
import { later, payday, payLater } from './world/deals.ts';
import { outfit } from './careers.ts';
import { buy, buyHome, cost, homeCost, FINE, FIRST_DYE, FOR_HOME, has, WORN, wear, saleOf, ware, WARE_IDS, type DoorShop, type ShopId, type WareId } from './world/goods.ts';
import { HOUSE_IDS, type House } from './world/streets.ts';
import { careful, hire, JOB_IDS, JOBS, lesson, LESSONS, missing, passed, study, SUBJECT_IDS, SUBJECTS, TRUSTED, wage, type JobId, type SubjectId } from './world/study.ts';
import { KINDS, type KindId } from './world/town.ts';

type At = Exclude<House, 'fight'>;
const STAFF: Record<At, { name: string; at: [number, number]; hi: string; d: Dress }> = {
  beauty: { name: 'Zuri', at: [3.3, -1.1], hi: 'Sit down and close your eyes. When you open them, you look like you, only more.', d: { skin: '#8a5636', hair: '#2d1b3d', style: 'halfup', form: 'f', streak: '#ff7da0', top: '#ffb3d1', legs: '#2d2350', apron: '#ffffff', ear: 'hoop', lips: '#a3375a', nails: '#ff7da0' } },
  lux: { name: 'Madame Odile', at: [3.2, -1.1], hi: 'Welcome to Maison Lumi. Looking costs nothing. Everything else does.', d: { skin: '#f7d3b0', hair: '#e8e4ee', style: 'bun', top: '#1d1a24', legs: '#1d1a24', gown: '#1d1a24', chain: true } },
  jewel: { name: 'Idris', at: [3.2, -1.1], hi: 'Good evening. Gold does not make you kind or clever. But look how it shines!', d: { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#ffffff', legs: '#1d1a24', coat: '#7a5510', trim: true, watch: true } },
  cars: { name: 'Valentina', at: [3.3, -1.1], hi: 'Hello! Sit in, close the door, hear that sound? And you know who drives safely: the clever ones.', d: { skin: '#c98a5b', hair: '#4a2c1d', style: 'long', top: '#ffffff', legs: '#1d2350', coat: '#0f5c66' } },
  hotel: { name: 'Mr Pemberton', at: [3.2, -1.1], hi: 'Good evening, and welcome to the Grand Hotel. Your bed is already warm.', d: { skin: '#a86b43', hair: '#e8e4ee', style: 'short', form: 'm', top: '#ffffff', legs: '#1d1a24', coat: '#7a1f2c', trim: true } },
  dine: { name: 'Chef Aurelio', at: [3.2, -1.1], hi: 'Table for one? For two? In my restaurant nobody eats alone.', d: { skin: '#e0a272', hair: '#2d1b3d', style: 'swept', form: 'm', top: '#ffffff', legs: '#1d1a24', hat: 'chef', apron: '#1d2350' } },
  paws: { name: 'Fifi', at: [3.2, -1.1], hi: 'Four paws are welcome here! Two feet, too.', d: { skin: '#8a5636', hair: '#ffb3d1', style: 'puffs', form: 'f', top: '#c4a8ff', cut: 'cardigan', low: 'pleats', legs: '#ff7da0', charm: 'beads' } },
  teen: { name: 'Juno', at: [3.2, -1.1], hi: 'Hey! There is no right or wrong here. Only: is it you?', d: { skin: '#f0c39a', hair: '#2d1b3d', style: 'buns', form: 'f', streak: '#ff7da0', top: '#c4a8ff', cut: 'varsity', low: 'wide', legs: '#8fb3d9', kick: 'chunky', shoes: '#ffffff', clipc: '#ff7da0', ear: 'hoop' } },
  ski: { name: 'Runa', at: [3.1, -1.4], hi: 'Come in, come in! Cold outside, warm in here. What do you need for the snow?', d: { skin: '#f7d3b0', hair: '#f0b429', style: 'long', top: '#e23b3b', legs: '#2d2350', hat: 'beanie' } },
  books: { name: 'Mr Quill', at: [3.2, -1.2], hi: 'Shh... books are sleeping. Wake one up! Each one teaches you a lesson.', d: { skin: '#a86b43', hair: '#e8e4ee', style: 'short', top: '#7b61e0', legs: '#2d2350', beard: '#e8e4ee' } },
  college: { name: 'Professor Amal', at: [2.1, -0.7], hi: 'Welcome! Here you learn what you need for a job. It costs nothing but your time.', d: { skin: '#c98a5b', hair: '#1f9d6b', style: 'hijab', top: '#ffffff', legs: '#2d2350' } },
  jobs: { name: 'Ms Okoro', at: [2.9, -1.7], hi: 'Hello! I know every free job in the city. Shall we look together?', d: { skin: '#8a5636', hair: '#2d1b3d', style: 'bun', top: '#3a55b8', legs: '#2d2350' } },
  clothes: { name: 'Coco', at: [3.3, -1.1], hi: 'Hello, you! Try it on, look in the mirror, and only then decide.', d: { skin: '#e0a272', hair: '#e2466e', style: 'bob', top: '#ffffff', legs: '#e2466e' } },
  food: { name: 'Hassan', at: [3, -1.2], hi: 'Fresh today! Something to eat, or something to share?', d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'short', top: '#1fae9b', legs: '#2d2350', apron: '#ffffff' } },
  gadgets: { name: 'Pixel', at: [3.2, -1.2], hi: 'Hey! All the shiny things. Think first: what do you need it for?', d: { skin: '#f0c39a', hair: '#1fae9b', style: 'curly', top: '#2d2350', legs: '#7b61e0' } },
  toys: { name: 'Benno', at: [3.2, -1.1], hi: 'Toys! Kites, bubbles and a robot who never sleeps. Look around!', d: { skin: '#f0c39a', hair: '#ff9d2e', style: 'curly', top: '#4fb0f0', legs: '#2d2350' } },
  bikes: { name: 'Mira', at: [3.2, -1.3], hi: 'Two wheels and wind in your face! And a helmet, please.', d: { skin: '#8a5636', hair: '#4a2c1d', style: 'long', top: '#62c76b', legs: '#4b3a86' } },
  hospital: { name: 'Dr Osei', at: [3.3, -1.3], hi: 'Hello! Are you well?', d: { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#4fb0f0', legs: '#2d2350', coat: '#ffffff' } },
  tower: { name: 'Captain Reza', at: [2.4, -0.6], hi: 'From here we talk to every plane in the sky.', d: { skin: '#e0a272', hair: '#2d1b3d', style: 'short', top: '#ffffff', legs: '#2d2350', hat: 'police' } },
  office: { name: 'Rin', at: [3.3, -1.7], hi: 'Mind the plans on the floor! We draw bridges here, and make games.', d: { skin: '#f7d3b0', hair: '#2d1b3d', style: 'bob', top: '#1fae9b', legs: '#2d2350' } },
  eat: { name: 'Chef Lale', at: [3.3, -1.4], hi: 'Welcome! Smell that? Hot from the oven.', d: { skin: '#f0c39a', hair: '#4a2c1d', style: 'bun', top: '#ffffff', legs: '#2d2350', hat: 'chef', apron: '#c23b34' } },
  fire: { name: 'Chief Hana', at: [2.9, -0.5], hi: 'The truck is ready, day and night.', d: { skin: '#e0a272', hair: '#2d1b3d', style: 'bob', top: '#2d2350', legs: '#2d2350', hat: 'hard' } },
  pets: { name: 'Pia', at: [3.2, -1.3], hi: 'Hello! Quiet hands, please. The rabbits are new here.', d: { skin: '#f7d3b0', hair: '#c25b2d', style: 'curly', top: '#3fae7a', legs: '#8a5636' } },
  news: { name: 'Editor Sol', at: [3.3, -1.5], hi: 'What is new? And who says so? Those are my two questions.', d: { skin: '#a86b43', hair: '#e8e4ee', style: 'curly', top: '#ffffff', legs: '#2d2350' } },
};
const DYES: Partial<Record<WareId, string[]>> = { gown: ['#8f1f4a', '#1f4f8f', '#0f6b5a', '#e8b33c', '#1d1a24', '#f0a8c0'], tux: ['#5b1834', '#1d2350', '#0f4f45', '#1d1a24', '#e8e4ee', '#6a3fa0'], handbag: ['#e8b33c', '#c8243c', '#1d1a24', '#f0a8c0', '#dfe4ec'], sport: ['#ff7a1f', '#c8243c', '#f2c81e', '#1f7fd0', '#1d1a24', '#ffffff'], classic: ['#2f6f73', '#7a1f2c', '#e9dcc6', '#1d2350', '#5f7a3a'],
  sequin: ['#c0307a', '#2a5fd0', '#0f8f7a', '#e8b33c', '#1d1a24', '#8a4fe0'], cape: ['#8f1f2f', '#24357f', '#0f5b4a', '#5b3fa8', '#1d1a24', '#f4efe8'], mini: ['#7fd0c4', '#ffd45e', '#ff9db8', '#a8c8f5', '#ffffff', '#d85a4a'], buggy: ['#ffb52e', '#e2466e', '#35b0c8', '#8ccf58', '#ffffff'], jeep: ['#4f7a4a', '#c9a45e', '#3a55a0', '#a83a2a', '#26232b', '#f4efe8'], comet: ['#eef3fb', '#7b61e0', '#1f7fd0', '#e2466e', '#26304a'], limo: ['#1d1a24', '#ffffff', '#ff9dc0', '#5b1834', '#24357f'], suv: ['#2f6fc9', '#f4efe8', '#26232b', '#c8243c', '#5f8f5a', '#c9a45e'], royal: ['#18302a', '#1d1a24', '#5b1834', '#24357f', '#e9e4da'], night: ['#2a1f5c', '#1d1a24', '#c8243c', '#0f8f7a', '#ffc83d', '#ffffff'], riviera: ['#f3ead8', '#ffb8cc', '#a8d8f0', '#c8243c', '#26304a'], pickup: ['#d9502e', '#35b0c8', '#5f7a3a', '#f0c24a', '#26232b'] };
const EVERY = ['#ff7da0', '#ff5d5d', '#ff9d2e', '#ffd45e', '#8fd8a8', '#4fb0f0', '#c4a8ff', '#7b61e0', '#2d2350', '#ffffff']; for (const w of Object.keys(FIRST_DYE) as (keyof typeof FIRST_DYE)[]) DYES[w] = [...new Set([FIRST_DYE[w] as string, ...EVERY])];
const isShop = (p: string): p is ShopId => WARE_IDS.some((w) => ware(w).shop === p);
export const isTrade = (p: Place): p is At => p !== 'fight' && (HOUSE_IDS as string[]).includes(p);

export class Trade {
  private staff = {} as Record<At, Person>; private show: { p: Puppet; w: WareId }[] = [];
  private stay: Stay; private parlour: Parlour;
  constructor(private g: Play) { this.stay = new Stay(g); this.parlour = new Parlour(g); for (const h of Object.keys(STAFF) as At[]) { const s = STAFF[h], a = new Person(s.d); a.position.set(AT[h][0] + s.at[0], 0, AT[h][1] + s.at[1]); a.rotation.y = -0.3; a.busy = h === 'dine' ? 'stir' : h === 'hotel' || h === 'cars' ? 'type' : 'wipe'; this.staff[h] = a; g.world.add(a); } }
  private get t() { return this.g.t; }
  private get h() { return this.g.place as At; }
  private get who() { return this.staff[this.h]; }
  private get name() { return STAFF[this.h].name; }
  private say(words: string, choices: Node[] = [], small = '') { this.g.bubble.show(this.g.head(this.who, 2.1), words, { who: this.name, small, choices, tools: choices.length ? [] : [button(ICON.close, 'Okay', () => this.g.bubble.hide(), 'plain')] }); }
  private out() { return wide('Go outside', () => this.g.go('walk')); }

  enter(p: Place, first = true) {
    if (!isTrade(p)) return; this.leave(); const jobs = JOB_IDS.filter((j) => JOBS[j].at === p), hi = first ? STAFF[p].hi : 'Anything else?';
    if (p === 'college') { this.say(hi, [wide('Choose a subject', () => this.subjects(), 'sun'), this.out()], this.papers()); return; }
    if (p === 'jobs') { this.say(hi, [wide('Show me the jobs', () => this.board(), 'sun'), this.out()], this.t.post ? `You work as a ${JOBS[this.t.post].name.toLowerCase()}.` : ''); return; }
    const mine = jobs.find((j) => j === this.t.post), c: Node[] = [];
    if (mine) c.push(wide('Start work', () => this.work(mine), 'sun')); else for (const j of jobs) c.push(wide(jobs.length > 1 ? `Become ${/^[aeiou]/i.test(JOBS[j].name) ? 'an' : 'a'} ${JOBS[j].name.toLowerCase()}` : 'I want to work here', () => this.want(j), isShop(p) ? '' : 'sun'));
    if (isShop(p)) { c.unshift(wide(p === 'eat' ? 'Order food' : 'Shop', () => { this.g.bubble.hide(); this.shop(p); }, mine ? '' : 'sun')); this.lay(p); }
    if (p === 'hotel') c.unshift(wide('A room, please', () => { this.g.bubble.hide(); this.stay.hotel(() => this.enter('hotel', false)); }, 'sun')); if (p === 'beauty') c.unshift(wide('A treatment, please', () => { this.g.bubble.hide(); this.parlour.open(() => this.enter('beauty', false)); }, 'sun')); if (p === 'dine') c.unshift(wide('A table, please', () => { this.g.bubble.hide(); this.stay.dine(() => this.enter('dine', false)); }, 'sun')); if (p === 'paws') c.unshift(wide('Dress my animal', () => { this.g.bubble.hide(); this.g.walk.zoo.care.boutique(() => this.enter('paws', false)); }, 'sun'));
    if (p === 'pets') c.unshift(wide('Animals', () => { this.g.bubble.hide(); this.g.walk.zoo.book('home', () => { if (this.g.place === 'pets') this.enter('pets', false); }); }, 'sun'));
    this.say(hi, [...c, this.out()], mine ? `You are ${workRank(this.t.work[mine] ?? 0) === 3 ? 'the boss' : `a ${WORK[workRank(this.t.work[mine] ?? 0)].toLowerCase()}`} here. One shift pays ${wage(this.t, mine) + workRank(this.t.work[mine] ?? 0)} coins.` : '');
  }
  private stands: Object3D[] = [];
  leave() { for (const s of this.stands) this.g.world.remove(s); this.stands = []; for (const o of this.show) this.g.world.remove(o.p.g); this.show = []; }
  private papers() { const l = SUBJECT_IDS.filter((s) => passed(this.t, s)).length; return l ? `You have ${l} ${l === 1 ? 'certificate' : 'certificates'}.` : 'Three lessons, and you get a certificate.'; }

  // ---- shopping
  /** Some things stand in front, to look at and to tap. */
  private lay(shop: DoorShop) {
    const every = WARE_IDS.filter((w) => ware(w).shop === shop), l = shop === 'cars' ? [0, 1].map((i) => every[(this.t.jobs * 2 + i + 3) % every.length]) : every.slice(0, 5), [x, z] = AT[shop];
    // Precious little things lie on a cushion, not on the floor.
    const fine = shop === 'lux' || shop === 'jewel'; if (fine) l.forEach((_, i) => { const s = drawn('stand', (k) => { k.tube(0, 0, 0, 0.26, 0.05, '#c9962f').tube(0, 0, 0.05, 0.055, 0.62, '#c9962f').tube(0, 0, 0.67, 0.3, 0.05, '#fffaf0').form(20, 10, '#7a1f2c', (d) => [d.x * 0.26, d.y * 0.24, 0.76 + d.z * 0.06]); }); s.position.set(x - 2.7 + i * 1.15, 0, z + 1.5); this.g.world.add(s); this.stands.push(s); });
    l.forEach((w, i) => { const p = new Puppet(gear(w)); p.size = 0.2; p.want = ['bike', 'skis', 'skate'].includes(w) ? 0.9 : shop === 'cars' ? (w === 'limo' ? 0.56 : 0.78) : 1.35; if (shop === 'cars') { p.to(x - 2.8 + i * 3.4, 0.12, z - 0.6, 0.6 - i * 1.2, true); this.g.world.add(p.g); this.show.push({ p, w }); return; }
      p.to(x - 2.7 + i * 1.15, fine ? 0.82 : w === 'kite' ? 0.7 : 0, z + 1.5, w === 'bike' || w === 'skis' || w === 'skate' ? 0.9 : -0.2, true); this.g.world.add(p.g); this.show.push({ p, w }); });
  }
  private shop(s: DoorShop) {
    const t = this.t, sale = saleOf(t, s);
    this.g.life.panel((list) => {
      const card = (name: string, pic: HTMLElement, price: number, old: number, own: string, f: () => void) => { const b = button('', own ? `${name}, ${own}` : `${name}, ${price} coins`, f, `card ${!own && price > t.coins ? 'short' : ''}`), c = el(`price ${own ? 'mine' : ''}`, own); if (!own) c.innerHTML = `${ICON.coin}${price < old ? `<s>${old}</s> ` : ''}${price}`; b.append(pic, el('', name, 'span'), c); list.append(b); };
      this.g.life.head(list, 'To use outside', saleAll(t) ? `${FEASTS[saleAll(t)!].name}: everything is a quarter cheaper!` : sale ? `Today cheaper: ${ware(sale).name.toLowerCase()}.` : 'It goes into your bag.');
      for (const w of WARE_IDS.filter((x) => ware(x).shop === s)) card(ware(w).name, this.g.picture(`gear${w}`, () => gear(w)), cost(t, w), ware(w).price, has(t, w) ? (ware(w).use === 'eat' ? '' : 'mine') : '', () => this.look(w));
      const home = FOR_HOME[s]; if (home) { this.g.life.head(list, 'For your house', 'It goes into your Things at home.'); for (const k of home) card(KINDS[k].name, this.g.picture(k, () => item(k)), homeCost(t, k), KINDS[k].price, '', () => this.house(k)); }
    }, () => this.enter(s, false));
  }
  /** Try it on first. The mirror is free, and a fine thing can have your colour. */
  private mirror(w: WareId) {
    const t = this.t, q = ware(w), mine = has(t, w), p = cost(t, w), page = el('page bag fine'), sheet = el('sheet photo'), foot = el('pair'), dyes = DYES[w] ?? [], was = t.dye[w];
    const show = () => { const u = { ...t, bag: { ...t.bag, [w]: 1 }, wear: [...t.wear.filter((x) => ware(x).use !== q.use), w] } as typeof t, ride = q.use === 'ride', pic = this.g.stage.thumb(ride ? gear(w, t.dye[w]) : new Person(outfit(u)), q.shop === 'lux' || q.shop === 'jewel' || q.shop === 'cars' ? '#2b2430' : '#e9defa', 420); sheet.querySelector('canvas')?.remove(); sheet.prepend(pic); }, close = (keep: boolean) => { if (!keep && !mine) { if (was) t.dye[w] = was; else delete t.dye[w]; } page.remove(); };
    const row = el('row'); for (const c of dyes) { const b = button('', `Colour ${dyes.indexOf(c) + 1}`, () => { t.dye[w] = c; sfx.dress(); show(); if (mine) { this.g.dress(); this.g.keep(true); } }, 'swatch'); b.style.setProperty('--c', c); row.append(b); }
    foot.append(...(mine ? [wide(t.wear.includes(w) ? 'Take it off' : 'Put it on', () => { wear(t, w); this.g.dress(); this.g.keep(true); sfx.dress(); close(true); }, 'sun')].slice(0, q.use === 'ride' ? 0 : 1) : [wide(`Buy it for ${p} coins`, () => { close(true); if (p > t.coins) this.short(p, q.name, () => this.take(w)); else { this.take(w); if (has(t, w) && WORN.includes(q.use) && !t.wear.includes(w)) { wear(t, w); this.g.dress(); this.g.keep(true); } } }, p > t.coins ? '' : 'sun')]), wide(mine ? 'Done' : 'Only looking', () => { close(mine); if (!mine) { sfx.giggle(); this.say('Looking is half the fun. And your coins are still yours.'); } }, mine || p > t.coins ? 'sun' : ''));
    const rest = t.coins - p; sheet.append(row, el('', q.name, 'h1'), el('', `${q.say}${mine ? '' : rest < 0 ? ` You have ${t.coins} coins.` : ` Then you have ${rest} coins left${rest < 15 ? '. That is not much for a rainy day' : ''}.`}`, 'p'), foot); show(); page.append(sheet); this.g.layer.append(page);
  }
  /** Dear things: a moment to think. That is what real buying is about. */
  private look(w: WareId) {
    const t = this.t, q = ware(w), p = cost(t, w);
    if (FINE.includes(q.shop) || w in FIRST_DYE) { this.mirror(w); return; }
    if (has(t, w) && q.use !== 'eat') { this.say(`You have this one already. ${q.say}`); return; }
    if (p > t.coins) { this.short(p, q.name, () => this.take(w)); return; }
    if (p >= 8) { this.say(`${q.say} It costs ${p} coins, and then you have ${t.coins - p} left. Do you need it, or do you want it?`, [wide('I need it', () => this.take(w)), wide('I want it', () => this.take(w)), wide('I will wait', () => { sfx.giggle(); this.say('Good idea. If you still want it tomorrow, it is still here.'); }, 'sun'), this.pocket(q.name, p)]); return; }
    this.take(w);
  }
  private take(w: WareId) { const t = this.t, q = ware(w); if (buy(t, w) !== 'yes') return; sfx.dress(); this.g.money(true); this.g.keep(true); this.show.find((o) => o.w === w)?.p.jump(5); this.shop(q.shop as DoorShop); this.say(`It is yours! ${q.say}`, [], 'Look into your bag, at the top.'); }
  private house(k: KindId) { const p = homeCost(this.t, k); const f = () => { if (buyHome(this.t, k) !== 'yes') return; sfx.dress(); this.g.money(true); this.g.keep(true); this.shop(this.h as DoorShop); this.say('Good choice! It waits in your Things at home.'); }; if (p > this.t.coins) this.short(p, KINDS[k].name, f); else f(); }
  /** The wrong way. It is there, as in real life, and it has a price. */
  private pocket(name: string, price: number) { return wide(this.h === 'cars' ? 'Drive off without paying' : 'Put it in my pocket', () => this.g.walk.jail.pocket({ name: this.h === 'cars' ? `The car, ${name},` : name, worth: price, from: this.name }, () => this.say('I saw that. And I saw that you put it back. The second one counts more.')), 'soft'); }
  /** Not enough coins: work, wait, or pay the rest later if people trust you. */
  private short(price: number, name: string, f: () => void) {
    const t = this.t, l = later(t, price);
    this.say(`${name} costs ${price}, and you have ${t.coins}.${l ? ` People trust you, so you may pay the rest later: ${l.owe} coins to the bank, bit by bit. One of them is the price of waiting.` : ''}`, [...(l ? [wide('Pay the rest later', () => { if (!payLater(t, price)) return; f(); })] : []), wide('I will save for it', () => { sfx.giggle(); this.say('Saving feels long, and then it feels great.'); }, 'sun'), this.pocket(name, price)], l ? '' : t.bank.owe ? 'First pay back what you owe. Then the shops can wait for you, too.' : 'With 5 trust you can pay later. Help people, and trust grows.');
  }

  // ---- learning
  /** All subjects on one page. The school at home and the college teach the same. */
  subjects(who: Person = this.who, name = this.name) {
    const t = this.t, page = el('page dreams'), sheet = el('sheet wide'), grid = el('grid eight'); this.g.bubble.hide(); sheet.append(el('', 'What do you want to learn?', 'h1'));
    for (const s of SUBJECT_IDS) {
      const n = Math.min(LESSONS, t.study[s].n), job = JOB_IDS.filter((j) => JOBS[j].needs === s).map((j) => JOBS[j].name).join(', '), b = button('', SUBJECTS[s].name, () => { page.remove(); this.learn(s, who, name); }, 'card'), bar = el('grow'), i = el('', '', 'i');
      i.style.width = `${(n / LESSONS) * 100}%`; bar.append(i); b.append(this.g.picture(`gearbook${s}`, () => gear(`book${s}`), '#f1edff'), SUBJECTS[s].name, el('', n >= LESSONS ? `Certificate! ${job}` : `${n} of ${LESSONS} · ${job}`, 'small'), bar); grid.append(b);
    }
    const foot = el('pair'); foot.append(wide('Close', () => { page.remove(); this.back(); }, 'sun')); sheet.append(grid, foot); page.append(sheet); this.g.layer.append(page);
  }
  private back() { if (this.g.place === 'school') this.g.careers.enter('school'); else this.enter(this.h, false); }
  private learn(s: SubjectId, who: Person, name: string) {
    const t = this.t, q = t.study[s];
    this.g.careers.lead({ who, name, n: 2, path: q, make: (i) => lesson(s, this.g.player.mode, harder(this.g.player.mode, q.level), i), end: () => {
      const won = study(t, s), n = t.study[s].n, job = JOB_IDS.find((j) => JOBS[j].needs === s)!; t.jobs++; this.g.money(won); this.g.keep(true); if (won) sfx.cheer();
      const words = won ? `You did it! This is your certificate in ${SUBJECTS[s].name.toLowerCase()}. Now you can ask for the job: ${JOBS[job].name.toLowerCase()}!` : n < LESSONS ? `Lesson ${n} of ${LESSONS} is done. Your head is a little bigger now.` : 'You know this well, and it still helps to practise.';
      this.g.bubble.show(this.g.head(who, 2.1), words, { who: name, choices: [won ? wide('Ask for the job', () => { this.g.go('jobs'); this.want(job); }, 'sun') : wide('Next lesson', () => this.learn(s, who, name), 'sun'), wide('Another subject', () => this.subjects(who, name)), this.out()] });
    } });
  }

  // ---- finding a job
  private board() {
    const t = this.t, page = el('page dreams'), sheet = el('sheet wide'), grid = el('grid eight'); this.g.bubble.hide(); sheet.append(el('', 'Jobs in the city', 'h1'));
    for (const j of JOB_IDS) {
      const q = JOBS[j], m = missing(t, j), now = t.post === j, b = button('', q.name, () => { page.remove(); this.want(j); }, `card ${now ? 'chosen' : ''}`), pay = el('price'); pay.innerHTML = `${ICON.coin}${wage(t, j)}`;
      b.append(this.g.picture(`gearbook${q.needs}`, () => gear(`book${q.needs}`), '#f1edff'), q.name, el('', now ? 'My job' : m.lessons ? `${m.lessons} more ${m.lessons === 1 ? 'lesson' : 'lessons'}: ${SUBJECTS[q.needs].name}` : m.trust ? `${m.trust} more trust` : 'You can ask now!', 'small'), pay); grid.append(b);
    }
    const foot = el('pair'); foot.append(wide('Close', () => { page.remove(); this.enter(this.h, false); }, 'sun')); sheet.append(grid, el('task', `Your trust: ${t.trust}. It grows when you help people, keep your promises and keep others safe.`, 'p'), foot); page.append(sheet); this.g.layer.append(page);
  }
  /** Somebody asks for a job. The answer is honest, and says what comes next. */
  private want(j: JobId) {
    const t = this.t, q = JOBS[j], m = missing(t, j), s = SUBJECTS[q.needs].name.toLowerCase(), job = q.name.toLowerCase();
    if (t.post === j) { this.say(`You are our ${job} already. They wait for you!`, [wide('Go to work', () => this.g.go(q.at), 'sun'), this.out()]); return; }
    if (m.lessons) { this.say(`I like that you want this! For this job you need to know about ${s}. ${m.lessons === LESSONS ? `Take ${LESSONS} lessons` : `Only ${m.lessons} more ${m.lessons === 1 ? 'lesson' : 'lessons'}`}, at school or at the college. Then come back.`, [wide('To the college', () => { this.g.go('college'); }, 'sun'), wide('Later', () => this.enter(this.h, false))], 'A book about it counts as one lesson.'); return; }
    if (m.trust) { this.say(`You know enough! But here people put their life in your hands, so they must trust you first. You need ${m.trust} more trust.`, [wide('How do I get it?', () => this.say('Clean the park, solve a case with the police, listen to people with a problem, share your food, or help somebody who is robbed. Trust grows slowly, and that is why it is worth so much.', [wide('Good', () => this.enter(this.h, false), 'sun')]), 'sun'), this.out()]); return; }
    if (t.trust >= TRUSTED || t.told.includes(`job-${j}`)) { this.say(t.told.includes(`job-${j}`) ? 'I remember you, and you worked well. You can start again at once!' : 'I know your name! So many people told me good things about you. You do not need a test.', [wide('I take the job!', () => this.hired(j), 'sun'), wide('Not now', () => this.enter(this.h, false))]); return; }
    this.say('Sit down, please. Why do you want this job?', [wide(q.why, () => this.test(j, 'That is a good reason. Now show me what you learned.'), 'sun'), wide('I want the coins', () => this.test(j, 'Honest! Everybody needs coins. But on a hard day you need a second reason, too. Now show me what you learned.')), wide('I do not know', () => this.say('Then look around first. You can ask again whenever you want.', [wide('Okay', () => this.enter(this.h, false), 'sun')]))], 'This is a job talk. Everybody is a little nervous.');
  }
  private test(j: JobId, words: string) { const t = this.t, s = JOBS[j].needs, q = t.study[s]; this.say(words, [wide('I am ready', () => { this.leave(); this.g.careers.lead({ who: this.who, name: this.name, n: 1, path: q, make: () => lesson(s, this.g.player.mode, harder(this.g.player.mode, q.level), t.jobs), end: () => this.say('Yes! That is what we need here. We choose you!', [wide('Thank you!', () => this.hired(j), 'sun')]) }); }, 'sun')]); }
  private hired(j: JobId) { const q = JOBS[j]; if (!hire(this.t, j)) return; sfx.cheer(); this.g.dress(); this.g.sync(true); this.g.folk.me.p.jump(5); this.g.money(true); this.g.keep(true); this.say(`Welcome! You are a ${q.name.toLowerCase()} now. These are your work clothes. You work at ${q.place}.`.replace(/a (?=e)/, 'an '), [this.h === q.at ? wide('Start work', () => this.work(j), 'sun') : wide('To my first day', () => this.g.go(q.at), 'sun'), this.out()]); }
  private work(j: JobId) {
    const t = this.t, s = JOBS[j].needs, q = t.study[s]; this.leave(); const from = t.work[j] ?? 0;
    this.g.careers.lead({ who: this.who, name: this.name, n: 2, path: q, make: (i) => lesson(s, this.g.player.mode, harder(this.g.player.mode, q.level), i + from), end: (topics) => { const pay = wage(t, j), paid = payday(t, pay); t.trust += careful(j); this.g.did = topics; this.g.keep(true); sfx.cheer(); this.g.wage(this.who, this.name, pay, paid, j); } });
  }

  // ---- fingers and frames
  poke(x: number, y: number) {
    if (!isTrade(this.g.place) || this.g.careers.leading) return false;
    const hit = this.g.stage.pick(this.show.map((o) => o.p.g), x, y, 24), o = this.show.find((q) => q.p.g === hit);
    if (o) { o.p.jump(4); o.p.boing(5); sfx.lift(); if (this.g.panel.hidden) this.shop(this.h as DoorShop); this.look(o.w); return true; }
    if (this.g.stage.pick([this.who], x, y, 25)) { sfx.giggle(); this.who.pose = 'wave'; this.g.later(1.3, () => { this.who.pose = 'stand'; }); if (this.g.bubble.e.hidden && this.g.panel.hidden) this.enter(this.h, false); }
    return true;
  }
  tick(dt: number) { if (isTrade(this.g.place)) this.who.tick(dt); for (const o of this.show) o.p.tick(dt); }
}
