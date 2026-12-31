import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accuse, aim, begin, close, fits, heading, helped, mendAlive, next, SCENES, SCENE_IDS, theCase } from '../src/world/alive.ts';
import { doorsIn } from '../src/world/errands.ts';
import { DOORS } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';

test('every case has one answer only, and the clues lead to it', () => {
  for (const mode of ['easy', 'tricky'] as const) for (let s = 0; s < 300; s++) { const c = theCase(s, mode), g = c.suspects[c.guilty]; assert.equal(c.suspects.length, mode === 'easy' ? 3 : 6); assert.equal(c.suspects.filter((x) => [0, 1, 2].every((i) => fits(x, g, i))).length, 1); assert.equal(new Set(c.suspects.map((x) => x.name)).size, c.suspects.length); c.suspects.forEach((_, i) => { const a = accuse(c, i); assert.equal(a.ok, i === c.guilty); assert.equal(a.clue >= 0, i !== c.guilty); }); assert.deepEqual(theCase(s, mode), c); }
});
test('helping in the street takes police warnings away, and all scenes come around', () => {
  const t = newTown(); t.crime.warn = { hit: 2, enter: 1 }; const seen = new Set<string>(); for (let i = 0; i < SCENE_IDS.length; i++) { const id = next(t); assert.ok(!seen.has(id)); seen.add(id); helped(t, id); } assert.deepEqual(t.crime.warn, { hit: 0, enter: 0 }); assert.equal(t.stars, SCENE_IDS.length); assert.notEqual(next(t), t.alive.seen.at(-1)); assert.deepEqual(mend(JSON.parse(JSON.stringify(t))).alive, t.alive);
  for (const s of Object.values(SCENES)) if (s.how === 'talk') assert.ok(s.picks!.some((p) => p[2] === 2));
});
test('north is up, and a tourist asks only for what is clear', () => {
  assert.equal(heading([0, 0], [3, -20]), 'north'); assert.equal(heading([0, 0], [-9, 2]), 'west'); for (let i = 0; i < 100; i++) { const d = aim([50, 9.6], doorsIn('town')); assert.ok(d && DOORS[d]); }
});
test('a case waits, is solved once, and bad saves do no harm', () => {
  const t = newTown(); begin(t); t.alive.open!.step = 2; const m = mend(JSON.parse(JSON.stringify(t))); assert.deepEqual(m.alive.open, { seed: 0, step: 2, tries: 1 }); assert.ok(close(m, 'talk')); assert.equal(close(m, 'talk'), null); assert.equal(m.alive.cases, 1); assert.deepEqual(mendAlive({ seen: ['x', 3] as never, open: { seed: 'a', step: 99 } as never, helped: -4 }), { helped: 0, seen: [], cases: 0, open: { seed: 0, step: 3, tries: 1 } });
});
