import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrest, free, serious, warning, week, WARNINGS } from '../src/world/crime.ts';
import { ask, buy, CRAFT, garden, gate, HOST_IDS, hostAt, letOut, plot, PLOTS, post, rent, sell, upkeep, visited } from '../src/world/estate.ts';
import { moveNext, PLACES, row } from '../src/world/street.ts';
import { FRIENDS_AT, open, route, step, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';
import { allowed, borrowed, read, shown } from '../src/world/visit.ts';
import { costs } from '../src/world/year.ts';

const again = <T>(x: T): T => JSON.parse(JSON.stringify(x)) as T;
test('a villa is bought, let, billed and sold, and all of it is saved', () => {
  const t = newTown(); t.coins = 100; assert.ok(!buy(t, 'crown') && !buy(t, 'zuzu')); assert.ok(buy(t, 'coral') && !buy(t, 'coral')); assert.equal(t.coins, 10); assert.equal(costs(t).houses, 1); assert.equal(upkeep(t.estate), 1);
  assert.ok(letOut(t, 'coral')); assert.equal(rent(t), 0); t.jobs += 2; assert.equal(rent(t), 8); assert.equal(rent(t), 0); assert.equal(t.coins, 18); const m = mend(again(t)); assert.deepEqual(m.estate, t.estate); assert.equal(sell(m, 'coral'), 106); assert.deepEqual(m.estate.own, []); assert.deepEqual(m.estate.let, []); assert.equal(costs(m).houses, undefined);
  for (const p of PLOTS) if (p.price) assert.ok(p.rent! > p.cost!);
});
test('only somebody known gets an appointment, one at a time and once a month', () => {
  const t = newTown(); assert.equal(ask(t, 'odette'), 'unknown'); t.fame = 20; assert.equal(ask(t, 'odette'), 'yes'); assert.equal(ask(t, 'zuzu'), 'other'); assert.deepEqual(visited(t, 'odette'), { first: true, n: 1 }); assert.equal(t.fame, 22); visited(t, 'odette'); assert.equal(t.fame, 22); assert.equal(ask(t, 'odette'), 'busy'); t.jobs++; assert.equal(ask(t, 'odette'), 'yes');
  for (const h of HOST_IDS) { const c = CRAFT[h]; assert.equal(c.steps.length, 3); for (const a of c.steps[0].a) for (const b of c.steps[1].a) for (const d of c.steps[2].a) assert.ok(c.end(a[1], b[1], d[1]).length > 60); }
});
test('every gate, guard and star can be reached on foot, and nobody walks through a hedge', () => {
  const t = newTown(), from: Spot2 = [357, 431]; for (const p of PLOTS) for (const to of [gate(p), ...(p.host ? [hostAt(p)] : []), [p.x + 2.2, p.z + 7.6] as Spot2]) { assert.ok(open(t, ...(to as Spot2)), `${p.id} ${to}`); let [x, z] = from; const way = route(t, from, to as Spot2); assert.ok(way.length, `${p.id} ${to}`); for (const c of way) for (let i = 0; i < 4000 && Math.hypot(c[0] - x, c[1] - z) > 0.12; i++) { const d = Math.hypot(c[0] - x, c[1] - z), s = Math.min(0.09, d); [x, z] = step(t, x, z, ((c[0] - x) / d) * s, ((c[1] - z) / d) * s); } assert.ok(Math.hypot(to[0] - x, to[1] - z) < 0.25, `${p.id} stuck ${x},${z}`); }
  assert.equal(garden(...gate(plot('zuzu')!)), null); assert.equal(garden(...(post(plot('zuzu')!))), null); assert.equal(garden(...hostAt(plot('zuzu')!))?.id, 'zuzu'); assert.ok(!open(t, 315, 459) && !open(t, 312, 470.6));
});
test('two shoves or gates are warnings, the third is a month, and then it starts again', () => {
  const t = newTown(); t.coins = 30; t.trust = 20; assert.ok(serious(t, 'take')); for (let i = 0; i < WARNINGS; i++) { assert.ok(!serious(t, 'hit')); warning(t, 'hit', false); } assert.equal(t.coins, 20); assert.ok(serious(t, 'hit') && !serious(t, 'enter')); assert.deepEqual(mend(again(t)).crime, t.crime);
  arrest(t, { name: 'The push', worth: 20, from: 'Kit', kind: 'hit' }, false, false); assert.deepEqual(mend(again(t)).crime, t.crime); for (const c of ['kitchen', 'letter', 'book', 'yard'] as const) assert.ok(week(t, c)); assert.ok(free(t)); assert.ok(!serious(t, 'hit'));
});
test('the houses of friends stand in a row, and a visit brings a new one', () => {
  const t = newTown(), f = { parts: { walls: true as const }, wall: '#ff0000', floor: t.floor, deco: t.deco, items: [] }; for (const n of ['Ada', 'Bo', 'Cy', 'Di', 'Bo']) moveNext(t, n, f); assert.equal(t.street.length, PLACES.length); assert.deepEqual(row([{ name: 'Sis', front: f }], t.street).map((x) => x.name), ['Sis', 'Bo', 'Di']); assert.deepEqual(mend(again(t)).street, t.street); assert.ok(!('street' in shown(t)) && !('estate' in shown(t)));
  assert.ok(allowed('home', false, true) && !allowed('home', true, true) && !allowed('home', false, false)); const m = read(JSON.stringify({ k: 'home', front: { ...f, wall: 'javascript', items: 'x', coins: 5 }, f: 2 })); assert.ok(m?.k === 'home' && m.front.wall === t.wall && !('coins' in m.front));
  const g = newTown(); g.wall = '#123456'; const b = borrowed(shown(t), g); assert.equal(b.street[0].front.wall, '#123456'); assert.equal(borrowed(shown(t), b).street[0].front.wall, '#123456');
  assert.ok(open(t, -22, 0) && open(t, -22, 5)); FRIENDS_AT.push([-30.7, -19, -9, 3.5]); assert.ok(!open(t, -22, 0) && open(t, -22, 5) && !open(t, -40, 13)); FRIENDS_AT.length = 0;
});
