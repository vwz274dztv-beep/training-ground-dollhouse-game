import assert from 'node:assert/strict';
import { test } from 'node:test';
import { payday } from '../src/world/deals.ts';
import { cost, homeCost } from '../src/world/goods.ts';
import { animals, buyMeals, feedAll, feedOne, live, lost, lowest, mendNeeds, party, partied, snack, soup, weak, NEED_IDS } from '../src/world/life.ts';
import { bars, SONGS, type Mood } from '../src/sound/music.ts';
import { GLOSS, mendLook, PAINTS } from '../src/world/style.ts';
import { mend, newTown } from '../src/world/town.ts';
import { cheaper, costs, due, feast, FEAST_IDS, FEASTS, months, sale, sellCar, settle, sum, turned } from '../src/world/year.ts';
import { guise } from '../src/world/visit.ts';

test('months make hungry and tired, and nobody is ever lost', () => {
  const t = newTown(); assert.equal(weak(t), null); for (let i = 1; i <= 5; i++) { t.fate.clock++; assert.ok(live(t)); assert.equal(live(t), false); } assert.ok(weak(t)); assert.equal(lost(t, 9), 3); const c = t.coins, p = payday(t, 9); assert.equal(p.less, 3); assert.equal(t.coins, c + 6);
  t.fate.clock += 500; live(t); for (const n of NEED_IDS) assert.ok(t.needs[n] >= 5); t.coins = 0; assert.ok(soup(t) && !snack(t)); t.coins = 2; assert.ok(snack(t) && t.coins === 0); assert.ok(lowest(t));
});
test('a long absence costs three months at most', () => { const t = newTown(); t.fate.clock = 90; live(t); assert.ok(t.needs.food >= 30); });
test('animals eat from the bag', () => { const t = newTown(); t.zoo.own = ['cat', 'dog'] as never; assert.equal(animals(t), 2); t.coins = 4; assert.ok(buyMeals(t)); assert.equal(t.needs.meals, 5); t.needs.pets = 10; assert.equal(feedAll(t), 2); assert.equal(t.needs.pets, 100); assert.ok(feedOne(t)); assert.equal(t.needs.meals, 2); assert.equal(buyMeals(t), false); });
test('every month sends one bill, and a year has one New Year', () => {
  const t = newTown(); t.villa = true; t.bag.buggy = 1; t.jobs = 11; t.year.done = 10; t.coins = 50; assert.ok(due(t)); assert.equal(months(t), 1); assert.equal(turned(t), false); const one = sum(costs(t)); settle(t, costs(t, months(t)), ['villa', 'cars', 'home', 'animals', 'guards']); assert.equal(t.coins, 50 - one); assert.equal(due(t), false);
  t.jobs = 13; assert.ok(turned(t)); assert.equal(sum(costs(t, 2)), one * 2); t.jobs = 40; assert.equal(months(t), 3); const c = t.coins; assert.ok(sellCar(t, 'buggy') > 0); assert.ok(t.coins > c && sum(costs(t)) < one); assert.equal(sellCar(t, 'kite'), 0);
});
test('twelve months, twelve feasts, and sales on the big ones only', () => {
  const t = newTown(), seen = new Set<string>(); assert.equal(sale(t), null); for (let i = 1; i <= 12; i++) { t.jobs = i; seen.add(feast(t)!); const w = cost(t, 'kite'); if (sale(t)) { assert.ok(w < 5); assert.equal(cheaper(t, 8), 6); } assert.ok(homeCost(t, 'bed') === (sale(t) ? 6 : 8)); } assert.equal(seen.size, 12); assert.equal(new Set(FEAST_IDS.map((f) => FEASTS[f].month)).size, 12); assert.equal(FEASTS.halloween.month, 9);
});
test('a birthday comes once a year for each child', () => { const t = newTown(), c = t.coins; assert.ok(party(t, 'p1', 0, true)); assert.equal(t.coins, c + 15); assert.equal(party(t, 'p1', 0, true), false); assert.ok(party(t, 'p2', 0, false)); assert.ok(partied(t, 'p2', 0) && !partied(t, 'p1', 1)); });
test('old and broken saves get a good life', () => { const t = newTown(); t.jobs = 30; assert.equal(mendNeeds(t, undefined).day, 30); const l = mendNeeds(t, { food: -4, rest: 'x', meals: 9e9, costume: 'bomb', doors: 7, day: 99 }); assert.equal(l.food, 5); assert.equal(l.rest, 90); assert.equal(l.costume, ''); assert.equal(l.day, 30); assert.deepEqual(l.doors, []); assert.ok(mend(JSON.parse(JSON.stringify(t))).needs.food > 50); });
test('make-up and costumes are checked, also from another iPad', () => { const l = { ...newTown().look }; mendLook(l, { paint: 'cat', lips: GLOSS[0], lids: 'red' }); assert.equal(l.paint, 'cat'); assert.equal(l.lips, GLOSS[0]); assert.equal(l.lids, undefined); const g = guise({ ...newTown().look, hat: 'witch', bones: 1, paint: 'nope' }); assert.equal(g.hat, 'witch'); assert.equal(g.bones, true); assert.equal(g.paint, undefined); assert.equal(Object.keys(PAINTS).length, 8); });
test('every tune is written in full bars', () => { for (const m of Object.keys(SONGS) as Mood[]) { const l = bars(SONGS[m]); assert.ok(l.length >= 8, m); const n = l[0][1].split(' ').length; for (const [c, b] of l) { assert.equal(b.split(' ').length, n, m); assert.ok(c >= 0 && b.split(' ').every((x) => x === '.' || Number.isInteger(Number(x)))); } } });
