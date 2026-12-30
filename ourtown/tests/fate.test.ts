import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COINS_OUT, delivered, doorsIn, errand, hint, settle, way } from '../src/world/errands.ts';
import { apply, calls, card, CARDS, day, decide, left, LUXURY, news, note, pay, rise, UPS, waiting, worth } from '../src/world/fate.ts';
import { FINE, WARES, wear } from '../src/world/goods.ts';
import { moveIn } from '../src/world/rich.ts';
import { DOORS, near, open, route } from '../src/world/streets.ts';
import { TALKS, TIPS } from '../src/world/report.ts';
import { mend, newTown, type Town } from '../src/world/town.ts';
const rnd = (n: number) => () => ((n = (n * 16807) % 2147483647) % 10000) / 10000, copy = (t: Town) => mend(JSON.parse(JSON.stringify(t)));
const rich = () => { const t = newTown(); t.jobs = 9; t.coins = 40; t.fame = 10; t.trust = 5; t.villa = true; t.bag = { car: 1, gown: 1, chain: 1, bike: 1 }; t.wear = ['gown', 'chain']; return t; };
test('every decision has a wise or kind way, a result, and a question for the dinner table', () => {
  for (const [id, c] of Object.entries({ ...CARDS, ...UPS })) { assert.ok(c.picks.length >= 2 && c.picks.some((p) => p.kind !== 'risky'), id); assert.ok(TALKS[`f-${id}`]); for (const p of c.picks) assert.ok(p.days >= 1 && p.later && p.reply, id); }
  for (const c of Object.values(CARDS)) for (const p of c.picks) if (p.kind !== 'risky') { const t = rich(); t.coins = 60; apply(t, p.now); apply(t, p.then); assert.ok(!t.fate.low, `${c.from}: ${p.say}`); }
});
test('nobody calls a beginner, and nobody calls twice for the same thing at once', () => {
  const t = newTown(); assert.equal(calls(t), null); t.jobs = 2; assert.equal(calls(t), null); const r = rich(), id = calls(r)!; assert.ok(id); assert.ok(decide(r, id, 0)); assert.equal(calls(r), null); assert.equal(decide(r, id, 0), null); assert.equal(decide(r, 'nothing', 0), null);
});
test('from rich to rags and back again, and nothing is lost for good', () => {
  const t = rich(); t.fate.seen = Object.keys(CARDS).filter((k) => k !== 'party'); assert.equal(calls(t), 'party'); decide(t, 'party', 0); assert.ok(!waiting(t)); t.jobs += 3; assert.ok(waiting(t)); const n = news(t)!;
  assert.ok(n.fell && t.fate.low); assert.deepEqual([t.coins, t.fate.debt, t.villa, t.crew, t.bag, t.wear], [0, 20, false, false, { bike: 1 }, []]); assert.equal(moveIn({ ...t, coins: 500 }), 'no'); assert.deepEqual(copy(t), t);
  assert.ok(!rise(t)); t.jobs++; const who = calls(t)!; assert.ok(who in UPS); assert.ok(card(who)); t.coins = 12; assert.equal(pay(t), 12); assert.equal(left(t).debt, 8); t.jobs++; t.coins = 10; assert.equal(pay(t), 8); assert.ok(rise(t));
  assert.deepEqual([t.coins, t.villa, t.crew, t.bag, t.wear, t.fate.low, t.fate.rises], [2, true, true, { bike: 1, car: 1, gown: 1, chain: 1 }, ['gown', 'chain'], false, 1]); assert.deepEqual(copy(t), t);
});
test('any way of deciding leads back up', () => {
  for (let s = 1; s < 60; s++) {
    const r = rnd(s * 71), t = rich(); let falls = 0;
    for (let i = 0; i < 160; i++) { t.fate.clock++; if (r() < 0.6) { t.jobs++; t.coins += 5; } while (waiting(t)) if (news(t)!.fell) falls++; const id = calls(t); if (id) assert.ok(decide(t, id, Math.floor(r() * card(id)!.picks.length))); if (t.fate.low) { pay(t); rise(t); } note(t); assert.ok(t.coins >= 0 && t.trust >= 0 && t.fame >= 0 && t.fate.debt >= 0); assert.ok(Number.isFinite(worth(t))); assert.ok(t.fate.low || !t.fate.debt); }
    for (let i = 0; i < 40 && t.fate.low; i++) { t.jobs++; t.coins += 5; pay(t); rise(t); } assert.ok(!t.fate.low, `stuck ${s}`); assert.ok(t.villa); assert.deepEqual(copy(t), t);
  }
});
test('savings meet the storm first', () => { const t = newTown(); t.jobs = 5; t.coins = 30; apply(t, { save: 20 }); assert.deepEqual([t.coins, t.bank.saved], [10, 20]); apply(t, { storm: 25 }); assert.deepEqual([t.coins, t.bank.saved, t.fate.low], [5, 0, false]); });
test('old and broken saves are mended', () => { const t = mend({ coins: 3, fate: { debt: 'x', due: [{ id: 'no', pick: 9 }], log: 5, low: 1, kept: 'a', path: [1, null] }, drops: -3, dye: { gown: 'red', tux: '#112233' } } as never); assert.deepEqual([t.fate.debt, t.fate.due, t.fate.log, t.drops, t.dye], [0, [], [], 0, { tux: '#112233' }]); assert.ok(rise({ ...t, jobs: 9 }) || !t.fate.low || left(t).jobs >= 0); });
test('fine things are worn one of each kind, and the boulevard can be reached', () => {
  const t = newTown(); t.bag = { gown: 1, tux: 1, chain: 1, watch: 1, sneakers: 1, handbag: 1, fedora: 1 }; for (const w of ['gown', 'tux', 'chain', 'watch', 'sneakers', 'handbag', 'fedora'] as const) wear(t, w); assert.equal(t.wear.length, 6); assert.ok(!t.wear.includes('gown')); assert.deepEqual(copy(t).wear, t.wear);
  for (const w of LUXURY) assert.ok(WARES[w].price); for (const s of FINE) { const d = DOORS[s as 'lux']; assert.ok(open(t, d[0], d[1])); const p = route(t, [340, 428.4], d); assert.ok(p.length, s); assert.ok(Math.hypot(p.at(-1)![0] - d[0], p.at(-1)![1] - d[1]) < 1, s); }
});
test('errands: every change can be given, and the way is told right', () => {
  const t = newTown(); for (const land of ['town', 'city', 'hills'] as const) { assert.ok(doorsIn(land).length > 1); for (const kind of ['food', 'drive'] as const) for (const mode of ['easy', 'tricky'] as const) for (let i = 1; i < 60; i++) {
    const e = errand(kind, mode, land, i % 9, rnd(i * 913))!; assert.ok(e && e.from !== e.to && e.paid > e.price); for (const d of [e.from, e.to]) { const [x, z] = DOORS[d], n = near(t, x, z + 0.6); assert.ok(Math.hypot(n[0] - x, n[1] - z - 0.6) < 2, d); }
    assert.ok(hint(e, mode)); assert.ok(!settle(e, mode).ok); let back = e.paid - e.price; for (const c of [...COINS_OUT[mode]].reverse()) while (back >= c) { back -= c; e.given += c; } assert.equal(back, 0); assert.ok(settle(e, mode).ok); } }
  assert.ok(TIPS['Giving change']); assert.equal(errand('food', 'easy', 'north', 0), null); assert.equal(way([0, 0], [10, 0]), '10 metres east'); assert.equal(way([0, 0], [3, -4]), '5 metres north-east'); const d = day(t); delivered(t); assert.deepEqual([t.coins, day(t), t.drops], [5, d + 1, 1]);
});
