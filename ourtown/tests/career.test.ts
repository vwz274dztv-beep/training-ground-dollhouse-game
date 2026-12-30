import assert from 'node:assert/strict';
import test from 'node:test';
import { isJob, DREAM_IDS, DREAMS, progress, tall, years, adjustPath, audition, FIELD_IDS, help, makeTask, perform, practise, rank, shift, take, value } from '../src/world/career.ts';
import { choose, news, newsFrom, PEOPLE, PEOPLE_IDS } from '../src/world/choices.ts';
import { BOATS, float, GATES, LANDS, ROCK, WATER, wind, NORTH, open, route, step, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';

test('every task can be solved by following the hints, at every level', () => {
  for (const f of FIELD_IDS) for (const mode of ['easy', 'tricky'] as const) for (let level = 0; level < 4; level++) for (let n = 0; n < 150; n++) {
    const k = makeTask(f, mode, level); let done = false;
    for (let i = 0; i < 30 && !done; i++) { const r = take(k, help(k)); assert.ok(r.ok, `${f} ${mode} ${level} ${k.line} ${k.got}`); done = r.done; }
    assert.ok(done && !k.tries, `${f} ${mode} ${level}: ${k.line}`);
    assert.equal(new Set(k.things.map((t) => t.id)).size, k.things.length);
  }
});
test('the clues fit exactly one person', () => {
  for (let n = 0; n < 1500; n++) {
    const k = makeTask('law', n % 2 ? 'easy' : 'tricky', n % 4), said = k.line.split('We know: ')[1].replace(/\.$/, '').split(', '), hair: Record<string, string> = { 'short hair': 'short', 'long hair': 'long', 'a bun': 'bun', 'curly hair': 'curly' }, tops: Record<string, string> = { '#ff5d5d': 'red', '#ffc83d': 'yellow', '#3b82f6': 'blue', '#3fae7a': 'green' };
    const fit = k.things.filter((t) => said.every((c) => { const s = t.look!; assert.equal(tops[t.colour!], s.top); if (c === 'a hat') return s.hat; if (c === 'no hat') return !s.hat; if (c in hair) return s.style === hair[c]; let m = c.match(/^either (.*) or (.*)$/); if (m) return [hair[m[1]], hair[m[2]]].includes(s.style); m = c.match(/^not a (\w+) shirt$/); if (m) return s.top !== m[1]; m = c.match(/^a (\w+) shirt$/); assert.ok(m, c); return s.top === m[1]; }));
    assert.deepEqual(fit.map((t) => t.id), k.need, k.line);
  }
});
test('a wrong tap changes no progress in a sum, and says what is still missing', () => {
  const k = makeTask('sport', 'easy', 0); while (k.target - value(k) >= 4) take(k, 'n4'); while (k.target - value(k) > 1) take(k, 'n1'); const was = value(k), r = take(k, 'n4'); assert.ok(!r.ok && value(k) === was && /Too much/.test(r.line)); assert.equal(k.tries, 1);
});
test('practice opens the door, ranks grow, and pay grows with them', () => {
  const t = newTown(); assert.deepEqual(audition(t, 'film'), { yes: false, more: 3 }); for (let i = 0; i < 3; i++) practise(t, 'film'); assert.ok(audition(t, 'film').yes); assert.equal(rank(t.paths.film.n), 1);
  const a = perform(t, 'film', false); for (let i = 0; i < 20; i++) practise(t, 'film'); const b = perform(t, 'film', true); assert.ok(b.pay > a.pay && b.fame > a.fame); assert.equal(perform(t, 'law', false).fame, 0); assert.ok(t.trust > 0);
  assert.deepEqual([1, 2, 3].map(() => shift(t, 'bakery')).at(-1), { bonus: 1, up: 'Senior' });
  const p = t.paths.music; for (let i = 0; i < 9; i++) adjustPath(p, makeTask('music', 'easy', 0)); assert.equal(p.level, 3);
});
test('decisions are made once, cost what they cost, and come back later', () => {
  const t = newTown(); assert.equal(choose(t, 'ben', 0), null, 'no coins'); t.coins = 2; assert.ok(choose(t, 'ben', 0)); assert.equal(t.coins, 0); assert.equal(choose(t, 'ben', 1), null);
  assert.ok(!newsFrom(t, 'ben')); t.jobs += 2; assert.ok(newsFrom(t, 'ben')); assert.match(news(t, 'ben'), /soup/); assert.ok(!newsFrom(t, 'ben'));
  for (const id of PEOPLE_IDS) { assert.equal(PEOPLE[id].options.length, 3); assert.ok(PEOPLE[id].options.some((o) => (o.coins ?? 0) >= 0)); }
  assert.deepEqual(mend(JSON.parse(JSON.stringify(t))), t); assert.deepEqual(mend({ paths: 3, life: { ben: { pick: 9 }, x: 1 }, fame: 'a', been: [1] } as never).life, {});
});
test('you can walk everywhere in the other lands', () => {
  const t = newTown();
  for (const [land, spots] of [['north', [NORTH.cocoa, NORTH.shop, [-11, 409], [6.4, 421], [11, 416], [-3, 409]]], ['city', [[120, 412.6], [103, 420], [137, 420], [120, 418]]]] as const) for (const p of spots) {
    assert.ok(open(t, p[0], p[1]), `${land} ${p}`); let [x, z] = GATES[land]; assert.ok(open(t, x, z), land); const way = route(t, [x, z], p as unknown as Spot2); assert.ok(way.length, `${land} ${p}`);
    for (const c of way) for (let i = 0; i < 900 && Math.hypot(c[0] - x, c[1] - z) > 0.12; i++) { const d = Math.hypot(c[0] - x, c[1] - z), s = Math.min(0.09, d); [x, z] = step(t, x, z, ((c[0] - x) / d) * s, ((c[1] - z) / d) * s); } assert.ok(Math.hypot(p[0] - x, p[1] - z) < 0.2, `${land} ${p} stuck ${x},${z}`);
  }
  assert.ok(LANDS.north.x1 < LANDS.city.x0);
});
test('you can become everything you choose, and years go by', () => {
  for (const d of DREAM_IDS) { const t = newTown(), at = DREAMS[d].at; if (isJob(at)) continue; t.dream = d; let n = 0; while (!progress(t, d).there && n++ < 40) { if (at === 'bakery' || at === 'market') shift(t, at); else practise(t, at); assert.ok(progress(t, d).left >= 0); } assert.ok(progress(t, d).there && n <= 20, `${d} ${n}`); }
  const t = newTown(); assert.deepEqual(years(t), { from: 8, to: 9 }); assert.deepEqual(years(t, -1), { from: 9, to: 8 }); assert.equal(years(t, -5).to, 8); assert.ok(tall(12) > tall(8)); for (let i = 0; i < 80; i++) years(t); assert.equal(t.age, 72); assert.equal(mend(JSON.parse(JSON.stringify(t))).age, 72);
});
test('boats stay on the water, and the wind matters', () => {
  let p: [number, number] = [39, 47]; for (let i = 0; i < 4000; i++) { p = float(p[0], p[1], Math.sin(i / 40) * 0.12 + 0.02, Math.cos(i / 23) * 0.12); assert.ok(p[0] >= WATER.x0 && p[0] <= WATER.x1 && p[1] >= WATER.z0 && p[1] <= WATER.z1 && Math.hypot(p[0] - ROCK[0], p[1] - ROCK[1]) > 3.39); }
  assert.ok(wind(Math.PI / 2) > wind(0) && wind(0) > wind(-Math.PI / 2) && wind(-Math.PI / 2) > 0.3); const t = newTown(); for (const b of Object.values(BOATS)) assert.ok(open(t, b[0], b[1])); assert.deepEqual(mend({ fish: ['cod', 'cod', 'x'], night: 1 } as never).fish, ['cod']);
});
