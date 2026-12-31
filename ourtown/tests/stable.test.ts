import assert from 'node:assert/strict';
import { test } from 'node:test';
import { free, onRoad, STABLE } from '../src/world/country.ts';
import { care, careNote, fenceAt, FENCES, homeOf, KEEPER, MOUNTS, MOUNT_IDS } from '../src/world/stable.ts';
import { FAR_TRIPS, open } from '../src/world/streets.ts';
import { newTown } from '../src/world/town.ts';

test('every animal stands free in front of the stable, and the line of fences is open', () => {
  const t = newTown(); for (const id of MOUNT_IDS) { assert.ok(free(...homeOf(id), 0.8), id); assert.ok(!onRoad(...homeOf(id))); } assert.ok(open(t, ...KEEPER)); assert.ok(open(t, ...FAR_TRIPS.country['Horse stable'])); assert.ok(!free(...(STABLE as unknown as [number, number])));
  for (let x = 1244; x < 1292; x += 0.5) assert.ok(open(t, x, FENCES[0][1]), `${x}`);
});
test('a rider meets each fence once, from both sides, and only on the line', () => {
  for (const way of [1, -1]) { const seen: number[] = []; for (let x = way > 0 ? 1244 : 1292; x > 1243 && x < 1293; x += way * 0.15) { const i = fenceAt(x, 509.5, way * 0.15); if (i >= 0 && seen.at(-1) !== i) seen.push(i); } assert.deepEqual(seen, way > 0 ? [0, 1, 2, 3, 4] : [4, 3, 2, 1, 0]); } assert.equal(fenceAt(1249, 503, 0.2), -1); assert.equal(fenceAt(1249, 509, 0), -1);
});
test('the feeding questions are right, and the hint leads to the answer', () => {
  let s = 5; const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < 400; i++) for (const id of MOUNT_IDS) {
    const m = MOUNTS[id]; assert.equal(m.hay, (m.kg / 100) * 2, id); const e = care(id, 'easy', r), [n, k] = e.line.match(/\d+/g)!.map(Number); assert.equal(e.good, String(n - k));
    const h = care(id, 'tricky', r), d = Number(h.line.match(/for (\d+) days/)![1]); assert.equal(h.good, `${m.hay * d} kg`); for (const q of [e, h]) { assert.equal(new Set(q.options).size, 3); assert.ok(q.options.includes(q.good)); assert.ok(q.options.every((o) => parseInt(o) >= 0)); }
  }
  assert.ok(careNote('tricky', 2, 9999).seconds <= 600);
});
test('everybody on four legs can get dressed, but no shell, no spikes and no bird', async () => {
  const { dresses } = await import('../src/world/petcare.ts'); for (const p of ['dog', 'kitten', 'pony', 'elephant'] as const) assert.ok(dresses(p), p); for (const p of ['tortoise', 'hedgehog', 'parrot', 'snake', 'bee'] as const) assert.ok(!dresses(p), p);
});
