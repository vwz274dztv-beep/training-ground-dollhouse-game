import assert from 'node:assert/strict';
import { test } from 'node:test';
import { TIPS } from '../src/world/report.ts';
import { add, along, bury, clue, COURSE, DISH_IDS, gate, GATES_N, give, guarded, hide, meal, mealNote, moveIn, served, taste, wild, type FoodId } from '../src/world/rich.ts';
import { open, route, step, wet, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';
const rnd = (n: number) => () => ((n = (n * 16807) % 2147483647) % 10000) / 10000;
test('the villa: a present for the famous, or 80 saved coins, and never twice', () => {
  const t = newTown(); t.coins = 79; assert.equal(moveIn(t), 'no'); t.coins = 85; assert.equal(moveIn(t), 'paid'); assert.deepEqual([t.coins, t.villa, t.bag.car], [5, true, 1]); assert.equal(moveIn(t), 'have');
  const f = newTown(); f.fame = 20; f.coins = 3; assert.ok(guarded(f)); assert.equal(moveIn(f), 'gift'); assert.equal(f.coins, 3); f.crew = false; f.runs = 2; f.chef = { n: 3, level: 1 }; f.been = ['hills']; assert.deepEqual(mend(JSON.parse(JSON.stringify(f))), f);
  assert.ok(!give(f)); f.coins = 10; const trust = f.trust; assert.ok(give(f)); assert.deepEqual([f.coins, f.trust], [0, trust + 3]); const old = mend({ coins: 4 } as never); assert.ok(!old.villa && old.crew && old.chef.level === 0);
  assert.ok(!open(newTown(), 322, 420) && open(t, 322, 420) && wet(t, 322, 420));
});
test('the marathon can be run on real feet, gate after gate', () => {
  const t = newTown(); let [x, z] = [along(0).x, along(0).z]; assert.ok(COURSE > 250);
  for (let i = 1; i <= GATES_N; i++) { const g = gate(i); for (const c of route(t, [x, z], [g.x, g.z] as Spot2)) for (let n = 0; n < 2000 && Math.hypot(c[0] - x, c[1] - z) > 0.12; n++) { const d = Math.hypot(c[0] - x, c[1] - z), s = Math.min(0.09, d); [x, z] = step(t, x, z, ((c[0] - x) / d) * s, ((c[1] - z) / d) * s); } assert.ok(Math.hypot(g.x - x, g.z - z) < 1, `gate ${i}`); }
});
test('hiding places, treasure and clues', () => {
  const t = newTown(); for (let i = 1; i < 80; i++) { const h = hide(rnd(i * 91)); assert.equal(new Set(h.map(String)).size, 3); for (const [x, z] of h) assert.ok([[0, 0.9], [1, 0], [-1, 0], [0, -1.2]].some(([a, b]) => open(t, x + a, z + b)), `${x},${z}`); const b = bury(rnd(i * 57)); let near = 99; for (let a = -1.2; a <= 1.2; a += 0.2) for (let c = -1.2; c <= 1.2; c += 0.2) if (open(t, b[0] + a, b[1] + c)) near = Math.min(near, Math.hypot(a, c)); assert.ok(near < 1.2, String(b)); }
  assert.match(clue('tricky', [0, 40], [10, 40]), /10 metres to the east/); assert.match(clue('tricky', [0, 40], [0, 36]), /north$/); assert.match(clue('tricky', [5, 40], [-5, 41]), /west$/); assert.match(clue('easy', [0, 40], [3, 40]), /Hot/); assert.match(clue('easy', [0, 40], [1, 40]), /Dig/);
});
test('every recipe works out in whole numbers, and the hint of the pot leads to the dish', () => {
  for (const mode of ['easy', 'tricky'] as const) for (const d of DISH_IDS) for (let l = 0; l < 3; l++) for (let i = 1; i < 20; i++) {
    const m = meal(mode, d, l, rnd(i * 37)); assert.ok(Object.values(m.need).every((n) => Number.isInteger(n) && n > 0 && n <= 40)); assert.ok(TIPS[m.topic], m.topic); if (mode === 'tricky') assert.ok(m.people > 2);
    let n = 0, r = taste(m); while (!r.ok && n++ < 9) { add(m, r.food!, m.need[r.food!]! - (m.pot[r.food!] ?? 0)); r = taste(m); } assert.ok(r.ok); const t = newTown(); served(t, m); assert.equal(t.chef.n, 1); assert.ok(mealNote(m, 5).tries > 0);
  }
  assert.ok(wild({}).length && wild({ milk: 1 }).length && wild({ milk: 1, carrot: 3, berry: 2 } as Partial<Record<FoodId, number>>).startsWith('Carrots with berries'));
});
