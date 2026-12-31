// "My life": eating, sleeping, washing, fun, the animals, and what a month costs. Also the costumes for Halloween.
import type { Play } from './play.ts';
import { Person } from './three/person.ts';
import { sfx } from './sound/sound.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { eat, has, isCar, ware, WARE_IDS } from './world/goods.ts';
import { animals, BAG, buyMeals, COSTUME_IDS, COSTUMES, feedAll, give, LOW, lowest, NEEDS, SNACK, snack, soup, weak, type Need } from './world/life.ts';
import { costs, feast, FEASTS, LINE_IDS, LINES, MONTHS, monthOf, nextFeast, sale, sellCar, sum, yearOf } from './world/year.ts';
import { outfit } from './careers.ts';

export const inMonths = (n: number) => `in ${n} ${n === 1 ? 'month' : 'months'}`;
export class Living {
  private calm = 0; private told = -1;
  constructor(private g: Play, private w: Walk) {}
  private get t() { return this.g.t; }
  private done(words: string, back?: () => void) { this.g.money(true); this.g.keep(true); this.page(back, words); }
  /** Says it once a month, in a quiet moment. */
  tick(dt: number, here: boolean) {
    const { t, g } = this, day = t.jobs + t.fate.clock, n = lowest(t), pets = animals(t) > 0 && t.needs.pets < LOW; if (!here || g.visiting || this.told === day || (!n && !pets)) return;
    if (!g.bubble.e.hidden || document.querySelector('.page') || this.w.sits ) { this.calm = 0; return; } if ((this.calm += dt) < 9) return; this.calm = 0; this.told = day; this.w.think(n ? `${NEEDS[n].low} I tap my coins to see what I need.` : 'My animals look at me with big eyes. They are hungry!');
  }
  page(back?: () => void, said = '') {
    if (this.w.jail.inside || this.w.jail.chased) { sfx.giggle(); return; }
    const { g, t, w } = this, l = t.needs, ph = w.phone, again = (words: string) => this.done(words, back), away = () => ph.close(), full = (n: Need) => l[n] > 92;
    const bar = (n: Need, ...b: Node[]) => { const r = ph.row(NEEDS[n].c, NEEDS[n].name, l[n] < LOW ? 'Very low!' : l[n] < 55 ? 'Could be better' : 'Good', ...b), m = el('meter'), i = document.createElement('i'); i.style.width = `${l[n]}%`; i.style.background = l[n] < LOW ? '#ff4d5e' : NEEDS[n].c; m.append(i); r.querySelector('.mid')!.append(m); return r; };
    const mine = WARE_IDS.find((x) => ware(x).use === 'eat' && has(t, x)), food: Node[] = full('food') ? [] : [soup(t) ? wide('Nana’s soup, free', () => { give(t, 'food', 50); sfx.munch(); again('Nana Plum fills your bowl twice. "Nobody in my town goes to bed hungry."'); }, 'sun') : mine ? wide(`Eat: ${ware(mine).name}`, () => { eat(t, mine); sfx.munch(); again('Mmmh! That was good.'); }, 'sun') : wide(`A sandwich, ${SNACK} coins`, () => { if (!snack(t)) { sfx.giggle(); return; } sfx.munch(); again('Bread, cheese and a tomato. I feel strong again!'); }, 'sun')];
    const bed = t.items.some((i) => ['bed', 'bunk', 'starbed'].includes(i.kind)), rest: Node[] = full('rest') ? [] : [bed ? wide('Go home to bed', () => { away(); g.go('home'); g.later(0.6, () => g.say(g.folk.me.a, 'My own bed! I only have to tap it.', [], '')); }) : wide('Nana’s sofa', () => { give(t, 'rest', 60); t.fate.clock++; sfx.lift(); again('A sofa, a blanket and a clock that ticks. A bed of my own would be even better.'); })];
    const wash = full('wash') ? [] : [wide('Take a shower', () => { give(t, 'wash', 100); const p = t.look.paint; delete t.look.paint; sfx.drip(); if (p) g.dress(); again(p ? 'Clean again! And the paint is gone from my face.' : 'The sports club has free showers for everybody. Fresh as a daisy!'); })];
    const f = feast(t), n = nextFeast(t), now = costs(t), cars = WARE_IDS.filter((x) => isCar(x) && t.bag[x]), nodes: Node[] = []; if (said) nodes.push(el('said', said)); else if (weak(t)) nodes.push(el('said', `You are ${weak(t) === 'food' ? 'hungry' : 'tired'}. You walk slowly, and at work a third of the coins gets lost.`));
    nodes.push(bar('food', ...food), bar('rest', ...rest), bar('wash', ...wash), bar('fun', ...(full('fun') ? [] : [wide('Go and play', () => { away(); g.go('walk'); })])));
    if (animals(t)) { const r = ph.row('#3fae7a', `Your animals (${animals(t)})`, `${l.pets < LOW ? 'Hungry!' : l.pets < 55 ? 'They look at their bowls' : 'Fed and happy'}. ${l.meals} meals in the bag.`, l.meals ? wide('Feed them', () => { const k = feedAll(t); sfx.munch(); again(`${k} ${k === 1 ? 'bowl is' : 'bowls are'} empty again. Happy noises everywhere!`); }, 'sun') : wide(`${BAG.meals} meals, ${BAG.price} coins`, () => { if (!buyMeals(t)) { sfx.giggle(); this.page(back, `A bag costs ${BAG.price} coins, and you have ${t.coins}. A small job first?`); return; } sfx.dress(); again('A heavy bag of food. The animals smell it already.'); }, 'sun')); nodes.push(r); }
    nodes.push(el('', `${MONTHS[monthOf(t)]}, year ${yearOf(t) + 1}`, 'h2'), el('', `${f ? `This month: ${FEASTS[f].name}, at the festival beach.` : `Next: ${FEASTS[n.id].name}, ${inMonths(n.days)}.`}${sale(t) ? ' All shops are cheaper now!' : ''}`, 'p')); const kids = w.birthday.today(); for (const k of kids) nodes.push(ph.row('#ff8fc0', k.mine ? 'It is your birthday!' : `${k.name} has birthday!`, k.done ? 'What a party that was.' : 'The cake waits near your house.', ...(k.done ? [] : [wide('To the cake', () => { away(); w.birthday.lead(); }, 'sun')])));
    nodes.push(el('', `Each month you pay ${sum(now)} coins`, 'h2'), ...(sum(now) ? LINE_IDS.filter((x) => now[x]).map((x) => ph.row('#7b61e0', LINES[x], `${now[x]} coins`, ...(x === 'guards' ? [wide('A break for them', () => { t.crew = false; again('Bea and Gus have time off now, and you save their wage. Call them back when you like.'); })] : x === 'cars' ? [wide('Sell one', () => this.sell(cars, back))] : []))) : [el('', 'Nothing yet! Houses, cars, guards and animals cost money every month, not only once.', 'p')]));
    if (sum(now) > Math.max(4, t.coins / 3)) nodes.push(el('', 'That is a lot for your purse. Earn more, or need less: both work.', 'p'));
    if (f === 'halloween') nodes.push(wide('My costume', () => this.costumes(), 'sun')); nodes.push(wide('Our birthdays', () => w.birthday.dates(() => this.page(back)))); ph.show('My life', back ?? null, ...nodes);
  }
  private sell(cars: string[], back?: () => void) { const { t, w } = this, ph = w.phone; ph.show('Which one can go?', () => this.page(back), el('', 'You get half of the price. The rest stays with the buyer: things lose value when they are used.', 'p'), ...cars.map((c) => { const x = c as (typeof WARE_IDS)[number]; return ph.row('#ff9d2e', ware(x).name, `${Math.floor(ware(x).price / 2)} coins for you`, wide('Sell it', () => { if (w.bag.riding === x) w.bag.leave(); const n = sellCar(t, x); sfx.cheer(); this.done(`${n} coins, and one bill less every month.`, back); })); })); }
  /** Free for everybody, all through October. */
  costumes() {
    const { g, t, w } = this, ph = w.phone, grid = el('grid'), back = () => this.page(); for (const c of [...COSTUME_IDS, '' as const]) { const b = wide('', () => { t.needs.costume = c; sfx.dress(); g.dress(); g.keep(true); this.costumes(); }, `card ${t.needs.costume === c ? 'chosen' : ''}`); b.setAttribute('aria-label', c ? `Costume: ${COSTUMES[c]}` : 'No costume'); const u = { ...t, needs: { ...t.needs, costume: c } } as typeof t; b.append(g.stage.thumb(new Person(outfit(u)), '#3a2b5c', 220), el('', c ? COSTUMES[c] : 'Only me', 'span')); grid.append(b); }
    ph.show('Costumes', back, el('', 'Choose one, and knock at the doors in town: "Trick or treat!" The beauty parlour paints the face to go with it.', 'p'), grid);
  }
  /** Knocking at a door in October. */
  treat(door: string, name: string) { const { t, g, w } = this, key = `${yearOf(t)}:${door}`; if (t.needs.doors.includes(key)) return; t.needs.doors = [...t.needs.doors.filter((x) => x.startsWith(`${yearOf(t)}:`)), key]; const n = t.needs.doors.length; give(t, 'fun', 15); t.coins++; if (n === 5) t.stars++; sfx[n % 2 ? 'giggle' : 'whee'](); g.later(0.5, () => sfx.munch()); g.folk.me.p.jump(4); g.money(true); g.keep(true);
    w.think(n === 5 ? 'Five doors! My bag is heavy, and I get a star for the best costume in the street.' : [`"Aaah, a ${t.needs.costume}!" ${name} drops a sweet and a coin into my bag.`, `${name}: "Do not eat me! Here, take this!"`, `The door creaks... and then somebody laughs. One more sweet!`, `${name} jumps so high that a hat falls off. Hihi!`][(n - 1) % 4]); }
  treated(door: string) { return this.t.needs.doors.includes(`${yearOf(this.t)}:${door}`); }
}
