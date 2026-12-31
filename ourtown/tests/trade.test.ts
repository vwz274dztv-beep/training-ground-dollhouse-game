import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DREAM_IDS, DREAMS, help, isJob, makeTask, noteOf, practise, progress, take, type Task } from '../src/world/career.ts';
import { borrow, credit, later, payday, payLater, repay } from '../src/world/deals.ts';
import { buy, cost, eat, has, readBook, saleOf, ware, WARE_IDS, wear } from '../src/world/goods.ts';
import { THEMES, TIPS } from '../src/world/report.ts';
import { bout, bringBack, guard, handOver, thanked, trained } from '../src/world/safe.ts';
import { DOORS, FAR_TRIPS, GATES, HOUSE_IDS, landAt, open, PARK, roomAt, route, SNOW, step, CITY_STOPS, type Spot2 } from '../src/world/streets.ts';
import { fits, hire, JOB_IDS, JOBS, lesson, LESSONS, missing, study, SUBJECT_IDS } from '../src/world/study.ts';
import { mend, newTown } from '../src/world/town.ts';

const rnd = (n: number) => () => ((n = (n * 16807) % 2147483647) % 10000) / 10000;
const solve = (k: Task) => { for (let i = 0; i < 40; i++) { const r = take(k, help(k)); if (r.done) return i + 1; } return 0; };
test('every lesson and every fight task can be solved by its hints, and has a tip for the grown-ups', () => {
  for (const mode of ['easy', 'tricky'] as const) for (let level = 0; level < 4; level++) for (let i = 1; i < 40; i++) {
    for (const s of SUBJECT_IDS) for (const n of [0, 1]) { const k = lesson(s, mode, level, n, rnd(i * 97 + level)); assert.ok(k.line && k.things.length >= 3 && k.things.length <= 6, k.line); assert.ok(solve(k), `${s} ${mode} ${level} ${k.line}`); const note = noteOf(k, 9); assert.ok(THEMES.includes(note.theme) && TIPS[note.topic], note.topic); }
    const k = makeTask('fight', mode, level, rnd(i * 31)); assert.ok(solve(k), k.line); assert.ok(TIPS[k.topic], k.topic); if (k.show && mode === 'tricky') assert.deepEqual(k.need, k.show.map((x) => ({ left: 'right', right: 'left' })[x] ?? x));
  }
});
test('first learn, then ask: every job needs its lessons and its trust', () => {
  for (const j of JOB_IDS) { const t = newTown(); assert.ok(!hire(t, j) && missing(t, j).lessons === LESSONS); for (let i = 0; i < LESSONS; i++) assert.equal(study(t, JOBS[j].needs), i === LESSONS - 1); t.trust = JOBS[j].trust; assert.ok(fits(t, j) && hire(t, j)); assert.equal(t.post, j); assert.deepEqual(mend(JSON.parse(JSON.stringify(t))), t); }
  for (const d of DREAM_IDS) { const at = DREAMS[d].at; if (!isJob(at)) continue; const t = newTown(); t.trust = 9; for (let i = 0; i < 3; i++) study(t, JOBS[at].needs); hire(t, at); t.work[at] = 8; assert.ok(progress(t, d).there); }
  assert.equal(mend({ post: 'doctor' } as never).post, '');
});
test('shopping never loses or invents coins', () => {
  const t = newTown(); t.coins = 9000; for (const w of WARE_IDS) { const c = t.coins, p = cost(t, w); assert.ok(p > 0 && p <= ware(w).price); assert.equal(buy(t, w), 'yes'); assert.equal(t.coins, c - p); if (ware(w).use !== 'eat') assert.equal(buy(t, w), 'have'); }
  wear(t, 'cap'); wear(t, 'crown'); assert.deepEqual(t.wear, ['crown']); wear(t, 'crown'); assert.deepEqual(t.wear, []); assert.ok(eat(t, 'apple') && !has(t, 'apple') && !eat(t, 'apple'));
  assert.ok(readBook(t, 'bookhealth') && !readBook(t, 'bookhealth')); assert.equal(t.study.health.n, 1); assert.deepEqual(mend(JSON.parse(JSON.stringify(t))), t);
  assert.ok(saleOf(t, 'bikes')); const poor = newTown(); assert.equal(buy(poor, 'bike'), 'coins'); assert.deepEqual(mend({ bag: { bike: 7, x: 2, apple: -3 }, wear: ['cap', 'x'], study: 4, lost: 'a' } as never).bag, { bike: 1 });
});
test('trust opens the bank, and everything borrowed goes back', () => {
  let was = 0; for (const trust of [0, 5, 12, 25, 99]) { const c = credit(trust); assert.ok(c.get > was || trust === 99); was = c.get; const t = newTown(); t.trust = trust; t.coins = 0; borrow(t); assert.equal(t.coins, c.get); assert.equal(t.bank.owe, c.back); assert.equal(mend(JSON.parse(JSON.stringify(t))).bank.owe, c.back); let n = 0; while (t.bank.owe && n++ < 60) payday(t, 12); assert.ok(!t.bank.owe, `${trust}`); assert.equal(t.trust, trust + 1); }
  const t = newTown(); t.coins = 5; assert.equal(later(t, 12), null); t.trust = 5; assert.deepEqual(later(t, 12), { now: 5, owe: 8 }); assert.ok(payLater(t, 12)); assert.equal(t.coins, 12); assert.equal(t.bank.owe, 8); t.coins = 0; assert.equal(later(t, 20), null); t.coins = 9; repay(t, 9); assert.equal(t.bank.owe, 0);
});
test('thieves: every way ends safe, lost coins come back, and helping others counts most', () => {
  const t = newTown(); t.coins = 9; assert.equal(handOver(t), 3); assert.deepEqual([t.coins, t.lost], [6, 3]); assert.equal(bringBack(mend(JSON.parse(JSON.stringify(t)))), 3); bringBack(t); assert.deepEqual([t.coins, t.lost], [9, 0]); t.bag.lock = 1; assert.equal(handOver(t), 0);
  assert.ok(!trained(t)); for (let i = 0; i < 3; i++) practise(t, 'fight'); assert.ok(trained(t));
  for (const how of ['shout', 'phone', 'guard', 'listen'] as const) assert.ok(thanked(newTown(), how, true).trust > thanked(newTown(), how, false).trust); assert.equal(thanked(newTown(), 'gave', true).trust, 0);
  for (const m of ['easy', 'tricky'] as const) for (let i = 1; i < 60; i++) { const b = bout(m, rnd(i * 77)); let n = 0; while (n++ < 9) { const need = b.cues[b.at].need; assert.ok(!guard(b, need === 'high' ? 'low' : 'high').ok); if (guard(b, need).done) break; } assert.equal(n, b.cues.length); }
});
const walks = (land: 'north' | 'city' | 'hills') => () => {
  const t = newTown(); t.villa = true; const doors = HOUSE_IDS.map((h) => DOORS[h]), spots = [...doors, ...Object.values(FAR_TRIPS[land]), ...(land === 'city' ? [...Object.values(PARK), ...Object.values(CITY_STOPS), DOORS.arena] : land === 'north' ? Object.values(SNOW) : [[310, 407], [316, 407], [323, 407], [329, 409.6], [334, 407], [340, 409.6], [322, 420], [331.8, 421.6], [312.6, 421.4], [340, 424]])].filter((p) => landAt(p[0], p[1]) === land) as Spot2[]; assert.ok(spots.length >= 8);
  for (const p of spots) {
    if (!open(t, ...p)) { assert.ok(!doors.includes(p), `door ${p}`); continue; } let [x, z] = GATES[land]; const way = route(t, [x, z], p); assert.ok(way.length, `${land} ${p}`);
    for (const c of way) for (let i = 0; i < 2000 && Math.hypot(c[0] - x, c[1] - z) > 0.12; i++) { const d = Math.hypot(c[0] - x, c[1] - z), s = Math.min(0.09, d); [x, z] = step(t, x, z, ((c[0] - x) / d) * s, ((c[1] - z) / d) * s); } assert.ok(Math.hypot(p[0] - x, p[1] - z) < 0.2, `${land} ${p} stuck ${x},${z}`);
  }
};
test('every new door and sight in the city can be reached', walks('city'));
test('every new door and sight in the winter land can be reached', walks('north'));
test('the fight school stands in the home town with a free door', () => { const t = newTown(), way = route(t, [96, 5.6], DOORS.fight); assert.ok(way.length && roomAt(t, 104, 31) === 'fight'); });
test('the villa, its pool and every room can be reached', walks('hills'));
