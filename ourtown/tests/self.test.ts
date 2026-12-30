import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Note } from '../src/world/bakery.ts';
import { FIELDS } from '../src/world/career.ts';
import { TIPS } from '../src/world/report.ts';
import { areaOf, AREA_IDS, AREAS, ASK_IDS, ASKS, grew, ideas, nexts, sides, story } from '../src/world/self.ts';
import { mend, newTown } from '../src/world/town.ts';
const note = (topic: string, slips: number, at = 1): Note => ({ at, topic, theme: FIELDS.school.tags.theme, concept: 'x', atl: 'x', tries: slips, hints: 0, seconds: 9 });
test('every topic of the game belongs to exactly one strength', () => {
  for (const topic of Object.keys(TIPS)) assert.equal(AREA_IDS.filter((a) => AREAS[a].topics.includes(topic)).length, 1, topic);
  for (const a of AREA_IDS) for (const x of AREAS[a].topics) assert.ok(TIPS[x], x);
});
test('nobody is called good or weak before there is enough play', () => {
  assert.ok(sides([], []).every((s) => s.state === 'early')); const by = (l: Note[]) => sides(l, []).find((s) => s.id === 'number')!;
  assert.equal(by([note('Counting', 0), note('Adding', 0)]).state, 'early'); assert.equal(by(Array(3).fill(note('Counting', 0))).state, 'well'); assert.equal(by(Array(3).fill(note('Counting', 4))).state, 'help');
  assert.ok(grew(by([...Array(3).fill(note('Counting', 4)), ...Array(5).fill(note('Adding', 0))]))); assert.ok(!grew(by(Array(5).fill(note('Counting', 0))))); assert.equal(areaOf('nothing'), null);
});
test('what to learn next: first the hard thing, then the dream, never more than three', () => {
  const t = newTown(); t.dream = 'doctor'; const n = nexts(t, sides(Array(4).fill(note('Counting', 5)), [])); assert.equal(n.length, 3); assert.deepEqual([n[0].id, n[1].id], ['number', 'care']); assert.equal(new Set(n.map((x) => x.id)).size, 3);
  assert.equal(nexts(newTown(), sides(AREA_IDS.flatMap((a) => Array(3).fill(note(AREAS[a].topics[0], 0))), [])).length, 0);
});
test('what a child says about themself is kept, and leads to ideas', () => {
  const t = newTown(); assert.deepEqual(ideas(t), []); for (const k of ASK_IDS) { assert.equal(ASKS[k].options.length, 4); t.self[k] = 1; } assert.equal(ideas(t).length, 2);
  assert.deepEqual(mend(JSON.parse(JSON.stringify(t))).self, t.self); assert.deepEqual(mend({ self: { joy: 9, x: 1, help: 2, toString: 0 } } as never).self, { help: 2 }); assert.deepEqual(mend({ self: 'a' } as never).self, {});
  assert.deepEqual(story(newTown()), []); t.jobs = 1; t.safe = 2; assert.deepEqual(story(t).slice(0, 2), ['You did 1 job and earned your own coins.', 'You kept somebody safe 2 times.']);
});
