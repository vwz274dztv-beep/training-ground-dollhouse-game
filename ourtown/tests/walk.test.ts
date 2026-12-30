import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bringCat, FOLK_IDS, givePurse, HIDING, meet, NEIGHBOURS, pick, PURSE, purseLies, seek, takePurse } from '../src/world/neighbours.ts';
import { PEOPLE, PEOPLE_IDS } from '../src/world/choices.ts';
import { castle, CASTLES, GROW, ripe } from '../src/world/neighbours.ts';
import { BEDS, DOORS, open, POND, roomAt, route, step, TRIPS, STOPS, GATES, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';

const towns = () => { const a = newTown(), b = newTown(), c = newTown(); b.hall.built = ['play', 'fountain', 'bees']; b.parts = { walls: true, big: true }; c.hall.now = 'fountain'; return [a, b, c]; };
test('every door, meeting place and hiding place can be reached from every other one', () => {
  const all: Spot2[] = [...Object.values(DOORS), ...FOLK_IDS.flatMap((f) => NEIGHBOURS[f].haunts), ...HIDING, PURSE, ...Object.values(TRIPS), ...BEDS, ...Object.values(STOPS), GATES.town, ...PEOPLE_IDS.map((p) => PEOPLE[p].at)].filter((p) => p[1] < 200);
  for (const t of towns()) for (const p of all) {
    assert.ok(open(t, ...p), `${p}`);
    for (const from of [DOORS.home, DOORS.hall, DOORS.bakery]) {
      const r = route(t, from, p); assert.ok(r.length, `${from} to ${p}`); assert.deepEqual(r.at(-1), p);
      // Walk it for real, step by step, as the game does.
      let [x, z] = from; for (const c of r) { for (let i = 0; i < 2500 && Math.hypot(c[0] - x, c[1] - z) > 0.12; i++) { const d = Math.hypot(c[0] - x, c[1] - z), s = Math.min(0.09, d); [x, z] = step(t, x, z, ((c[0] - x) / d) * s, ((c[1] - z) / d) * s); } assert.ok(Math.hypot(c[0] - x, c[1] - z) <= 0.12, `${from} to ${p} is stuck at ${x},${z}`); }
    }
  }
});
test('nobody walks into a house, the pond or out of the world', () => {
  for (const t of towns()) for (let n = 0; n < 60; n++) {
    let [x, z] = DOORS.home as Spot2; const a = n * 0.7;
    for (let i = 0; i < 2500; i++) { const b = a + Math.sin(i / 40 + n) * 2; [x, z] = step(t, x, z, Math.sin(b) * 0.09, Math.cos(b) * 0.09); assert.ok(open(t, x, z)); assert.equal(roomAt(t, x, z), null); assert.ok(Math.hypot(x - POND.x, z - POND.z) > POND.r); }
  }
});
test('the lost cat, and the purse in both ways', () => {
  const t = newTown(); assert.equal(bringCat(t), false); seek(t); pick(t); assert.ok(bringCat(t)); assert.equal(bringCat(t), false); assert.equal(t.stars, 1);
  assert.equal(purseLies(t), false); assert.ok(meet(t, 'kit')); assert.equal(meet(t, 'kit'), false); meet(t, 'lou'); assert.ok(purseLies(t));
  const h = structuredClone(t); takePurse(h, false); assert.deepEqual([givePurse(h), h.coins, h.stars], [{ back: 0, thanks: 2 }, 2, 2]); assert.deepEqual(givePurse(h), { back: 0, thanks: 0 });
  takePurse(t, true); takePurse(t, true); assert.equal(t.coins, 5); t.coins = 3; assert.deepEqual([givePurse(t).back, t.coins, purseLies(t)], [3, 0, false]);
});
test('old and broken saves get a place to stand', () => {
  const { walk: _w, met: _m, ...old } = newTown(); assert.deepEqual(mend(old as never).walk, [0, 4.8]); assert.deepEqual(mend({ walk: ['x', 1], met: ['kit', 'kit', 'nobody'] } as never).met, ['kit']);
});
test('castles grow, the oldest makes room, and carrots simply wait', () => {
  const t = newTown(); assert.equal(castle(t, 20, 40), 'new'); assert.deepEqual([castle(t, 20.5, 40), castle(t, 20, 40), castle(t, 20, 40), castle(t, 20, 40)], ['taller', 'taller', 'taller', 'done']);
  for (let i = 0; i < 20; i++) castle(t, i * 3 - 10, 42); assert.equal(t.castles.length, CASTLES); assert.deepEqual(mend(t).castles, t.castles);
  assert.deepEqual([ripe(0), ripe(1000, 1000), ripe(1000, 1000 + GROW * 500), ripe(1000, 9e12)], [0, 0, 0.5, 1]); assert.equal(mend({ garden: ['x', 5] } as never).garden.length, 6);
});
