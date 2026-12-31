import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DECK, FAR_LANDS, FAR_TRIPS, GATES, landAt, LANDS, open, RACE, type Spot2 } from '../src/world/streets.ts';
import { spot, TRACK, WALL } from '../src/world/race.ts';
import { newTown } from '../src/world/town.ts';

test('the whole racing track, up to its walls, belongs to the racing park', () => {
  for (const b of TRACK) for (let o = -WALL; o <= WALL; o += 1) { const x = b.x + Math.cos(b.ry) * o, z = b.z - Math.sin(b.ry) * o; assert.equal(landAt(x, z), 'track', `${x.toFixed(1)}, ${z.toFixed(1)}`); }
  for (let s = 0; s < 900; s += 5) { const p = spot(s, 0); assert.equal(landAt(p.x, p.z), 'track'); }
});
test('wherever feet can go in a land, and a step beyond, it is still that land', () => {
  const t = newTown(); t.villa = true;
  for (const l of FAR_LANDS) { const e = LANDS[l]; for (let x = e.x0; x <= e.x1; x += 1) for (let z = e.z0; z <= e.z1; z += 1) if (open(t, x, z)) for (const d of [-4, 0, 4]) assert.equal(landAt(x + d, z), l, `${l} ${x + d}, ${z}`); assert.equal(landAt(...GATES[l]), l); for (const p of Object.values(FAR_TRIPS[l] ?? {}) as Spot2[]) assert.equal(landAt(...p), l); }
  assert.equal(landAt(DECK.x1, DECK.z1), 'station'); assert.equal(landAt(...(RACE.car as unknown as Spot2)), 'track');
});
