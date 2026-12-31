import assert from 'node:assert/strict';
import test from 'node:test';
import { AIR, bag, bagHint, best, belt, BELT, clock, GATE, mendFly, rows, sum, ticket } from '../src/world/airport.ts';
import { mendGlobe } from '../src/world/abroad.ts';
import { GATES, landAt, open, route, type Spot2 } from '../src/world/streets.ts';
import { newTown } from '../src/world/town.ts';

test('every place in the airport can be reached on foot, from the door and from the last gate', () => {
  const t = newTown(), last: Spot2 = [GATE[3][0], 406.6]; assert.equal(landAt(...GATES.airport), 'airport'); assert.ok(open(t, ...GATES.airport));
  for (const [k, p] of [...Object.entries(AIR), ...GATE.map((g, i) => [`gate ${i + 1}`, g] as const)]) for (const from of [GATES.airport, last]) { const r = route(t, from, [p[0], p[1]]); assert.ok(r.length, `no way to ${k}`); const e = r.at(-1)!; assert.ok(Math.hypot(e[0] - p[0], e[1] - p[1]) < 1.2, `${k}: ${e}`); }
});
test('the bag is always too heavy at first, and always can be made to fit', () => { for (const mode of ['easy', 'tricky'] as const) for (let i = 0; i < 60; i++) { const b = bag(mode, i); assert.ok(sum(b) > b.limit); assert.ok(b.limit > 0 && best(b) > 0 && best(b) <= b.limit); assert.ok(bagHint(b).length > 10); if (mode === 'easy') assert.ok(b.things.every((t) => Number.isInteger(t.kg))); } });
test('the big board shows my flight at my gate, and every gate once', () => { for (let i = 0; i < 200; i++) { const f = ticket('north', 'economy', 2), l = rows(f, 'Winter land', ['A', 'B', 'C', 'D', 'E', 'F', 'G'], i); assert.equal(new Set(l.map((r) => r.gate)).size, 4); const me = l.filter((r) => r.mine); assert.equal(me.length, 1); assert.equal(me[0].gate, f.gate); assert.equal(me[0].no, f.no); } assert.equal(clock(605), '10:05'); });
test('a ticket is kept, and nonsense is thrown away', () => { const f = ticket('to:india', 'business', 14); assert.deepEqual(mendGlobe({ fly: f }).fly, f); for (const x of [null, 7, { to: 'mars' }, { to: 'to:nowhere' }, { to: 'to:constructor' }]) assert.equal(mendFly(x), undefined); });
test('the walkway runs both ways', () => { assert.ok(belt(1780, BELT.z0 + 0.4) > 0); assert.ok(belt(1780, BELT.z1 - 0.4) < 0); assert.equal(belt(1780, 415), 0); });
