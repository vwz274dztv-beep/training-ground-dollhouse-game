import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clean } from '../src/save/store.ts';
import { TAGS, TOPIC } from '../src/world/bakery.ts';
import { day, mendTime, report, sift, spell, themes, TIPS, week } from '../src/world/report.ts';
import { SORT } from '../src/world/sort.ts';
import { TILL } from '../src/world/till.ts';

const note = (at: number, topic: string, tries = 0, hints = 0, more = {}) => ({ who: 'p1', at, topic, ...TAGS, tries, hints, seconds: 30, ...more });
test('it says "not enough data" until there are three tasks', () => {
  const r = (n: number) => { const s = sift(Array.from({ length: n }, (_, i) => note(i, 'Counting', 5)), 'p1'); return report(s.notes, s.felt)[0]?.state; };
  assert.deepEqual([r(0), r(1), r(2), r(3)], [undefined, 'early', 'early', 'help']);
});
test('only the latest five count, feelings count, and a sorting round weighs two', () => {
  const s = (l: unknown[]) => { const x = sift(l, 'p1'); return report(x.notes, x.felt)[0].state; };
  assert.equal(s([...Array.from({ length: 5 }, (_, i) => note(i, 'Angles', 9)), ...Array.from({ length: 5 }, (_, i) => note(10 + i, 'Angles'))]), 'well');
  const calm = [1, 2, 3].map((i) => note(i, 'Angles')), felt = (at: number, f = 'tricky') => ({ who: 'p1', at, felt: f, topics: ['Angles'] });
  assert.equal(s([...calm, felt(4)]), 'well'); assert.equal(s([...calm, felt(4), felt(5)]), 'help'); assert.equal(s([...calm, felt(1), felt(2), felt(4, 'easy'), felt(5, 'easy')]), 'well');
  assert.equal(s([1, 2, 3].map((i) => note(i, 'Angles', 3))), 'help'); assert.equal(s([1, 2, 3].map((i) => note(i, 'Angles', 3, 0, { parts: 2 }))), 'steady');
});
test('children are kept apart, broken notes are skipped, themes add up', () => {
  const s = sift([note(1, 'Counting'), note(2, 'Adding'), note(3, 'Angles'), { ...note(4, 'Counting'), who: 'p2' }, null, 7, { who: 'p1' }, { who: 'p1', topic: 'x', at: 'y' }], 'p1');
  assert.equal(s.notes.length, 3); assert.deepEqual(themes(s.notes, s.felt).map((t) => [t.times, t.state]), [[3, 'well']]);
});
test('every topic has a tip', () => { for (const t of [...Object.values(TOPIC), ...Object.values(TILL), ...Object.values(SORT)]) assert.ok(TIPS[t], t); });
test('time by day', () => {
  const now = new Date(2027, 2, 2, 9), d = (n: number) => day(new Date(2027, 2, 2 - n));
  assert.equal(d(0), '2027-03-02'); assert.equal(week({ total: 0, days: { [d(0)]: 60, [d(6)]: 30, [d(7)]: 500 } }, now), 90);
  assert.deepEqual([0, 20, 90, 3599, 3660, 7199].map(spell), ['nothing yet', 'under a minute', '2 min', '60 min', '1 h 1 min', '1 h 59 min']);
  assert.deepEqual(mendTime({ total: -4, days: { x: 1, '2027-01-01': 'q' } } as never), { total: 0, days: { '2027-01-01': 0 } });
});
test('a backup file is checked and only its own parts are taken', () => {
  const good = { app: 'ourtown', version: 1, kv: { family: { players: [{ id: 'p1', name: 'A' }] }, 'town:p1': {}, 'time:p1': {}, 'town:p9': {}, other: 1 }, played: [{ who: 'p1' }, { who: 'p9' }, null] };
  const c = clean(good)!; assert.deepEqual(Object.keys(c.kv), ['family', 'town:p1', 'time:p1']); assert.equal(c.played.length, 1);
  for (const bad of [null, 3, [], {}, { ...good, app: 'dollhouse' }, { ...good, version: 2 }, { ...good, kv: null }, { ...good, kv: { family: { players: [{}] } } }, { ...good, played: 0 }]) assert.equal(clean(bad), null);
});
