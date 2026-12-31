import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cook, eatable, FOOD_IDS, food, mendFarm, missing, RECIPES, type Food } from '../src/world/farm.ts';
import { bill, bringHome, buy, fact, front, pay, price, RECIPE_BOARD, sellerOf, STALL_IDS, STALLS, type Cart } from '../src/world/market.ts';
import { DOORS, open, route, TRIPS, type Spot2 } from '../src/world/streets.ts';
import { newTown } from '../src/world/town.ts';

test('every stall and the recipe board can be reached from home, and the stalls stand in the way', () => {
  const t = newTown(); for (const p of [...STALL_IDS.map(front), [RECIPE_BOARD[0], RECIPE_BOARD[1] + 0.9], TRIPS['Farmers market']] as Spot2[]) { assert.ok(open(t, ...p), `${p}`); const e = route(t, DOORS.home, p).at(-1)!; assert.ok(Math.hypot(e[0] - p[0], e[1] - p[1]) < 1, `${p}`); }
  for (const s of STALL_IDS) assert.equal(open(t, ...STALLS[s].at), false);
});
test('the market sells whatever a dish needs, and never cheaper than the farm stall pays', () => {
  for (const [d, r] of Object.entries(RECIPES)) for (const f of Object.keys(r!) as Food[]) assert.ok(sellerOf(f), `${d}: ${f}`);
  for (const s of STALL_IDS) for (const f of STALLS[s].goods) { assert.ok(price(f) > food(f).sell, f); assert.ok(fact(f), f); }
});
test('every dish: buy it, bring it home, cook it', () => {
  for (const [d, r] of Object.entries(RECIPES) as [Food, Cart][]) { const t = newTown(); t.coins = 100; assert.ok(buy(t, r)); assert.equal(t.coins, 100 - bill(r)); assert.deepEqual(missing(t, d), []); bringHome(t); for (const f of FOOD_IDS) assert.ok(!t.farm.basket[f] || !eatable(f)); assert.ok(cook(t, d), d); assert.equal(t.farm.fridge[d], 1); assert.deepEqual(mendFarm(JSON.parse(JSON.stringify(t.farm))).fridge, t.farm.fridge); }
});
test('paying: one right answer among three, and nothing is sold without enough coins', () => {
  const c: Cart = { carrot: 3, onion: 1 }, t = newTown(); assert.equal(bill(c), 7); t.coins = 6; assert.equal(buy(t, c), false); assert.equal(t.coins, 6); assert.equal(buy(t, {}), false);
  for (const mode of ['easy', 'tricky'] as const) for (let n = 1; n < 10; n++) for (const f of ['onion', 'pumpkin', 'fish'] as Food[]) { const q = pay({ [f]: n, apple: 2 }, mode), sum = n * price(f) + 2; assert.equal(new Set(q.pick).size, 3); assert.ok(q.pick.includes(q.right) && q.pick.every((x) => x > 0)); if (mode === 'easy') assert.equal(q.right, sum); else { const note = Number(q.say.match(/give me (\d+)/)![1]); assert.equal(note - q.right, sum); assert.ok(q.right <= 10); } }
});
