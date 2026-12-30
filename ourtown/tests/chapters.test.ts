import assert from 'node:assert/strict'; import { test } from 'node:test';
import { CHAPTERS, chapterOf, doorOpen, landOpen, LAST, next, ready, turn } from '../src/world/chapters.ts';
import { DOORS, type Door } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';
const doors = Object.keys(DOORS) as Door[];
test('a new town begins with home and the bakery, and every door opens in the end', () => {
  const t = newTown(); assert.deepEqual(doors.filter((d) => doorOpen(t, d)), ['home', 'bakery']); t.chap = LAST; assert.ok(doors.every((d) => doorOpen(t, d)));
  for (let n = 1, was = 0; n <= LAST; n++) { t.chap = n; const c = doors.filter((d) => doorOpen(t, d)).length; assert.ok(c > was); was = c; }
});
test('every step can be done with what is open, and the last chapter never ends', () => {
  const t = newTown(); assert.equal(turn(t), false);
  t.jobs = 1; t.work.bakery = 1; assert.equal(next(t)!.say, 'Say hi to a neighbour'); t.met.push('kit'); assert.ok(turn(t)); assert.ok(!ready(t));
  t.jobs = 2; t.parts.walls = true; assert.ok(turn(t)); assert.ok(doorOpen(t, 'school') && !doorOpen(t, 'college'));
  t.dream = 'actor'; t.paths.film.n = 3; assert.ok(turn(t)); assert.ok(landOpen(t, 'north') && !landOpen(t, 'city'));
  t.been.push('north'); t.lights = 1; assert.ok(turn(t)); assert.ok(doorOpen(t, 'college') && !doorOpen(t, 'lux'));
  t.been.push('city'); Object.values(t.study)[0].n = 2; assert.ok(turn(t)); assert.equal(t.chap, LAST); assert.equal(turn(t), false); assert.equal(t.stars, 5);
});
test('old towns keep every door, new ones keep their chapter, and odd saves are mended', () => {
  const old = JSON.parse(JSON.stringify({ ...newTown(), jobs: 3 })); delete old.chap; assert.equal(mend(old).chap, LAST); const empty = JSON.parse(JSON.stringify(newTown())); delete empty.chap; assert.equal(mend(empty).chap, 1);
  assert.equal(mend({ ...newTown(), chap: 3, jobs: 9 }).chap, 3); for (const [x, n] of [[99, LAST], [-4, 1], ['x', 1]] as const) assert.equal(mend({ ...newTown(), chap: x as number }).chap, n);
  assert.equal(mend(undefined).chap, 1);
});
test('a land you have visited stays open', () => { const t = newTown(); t.been.push('hills'); assert.ok(doorOpen(t, 'lux')); assert.equal(chapterOf('lux'), 6); assert.equal(CHAPTERS.length, LAST); });
