// Football career, animals, space and the hard questions, and the ways through the new worlds.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AREAS_, learn, mendMind, newMind, nut, nutNote, type Field_ } from '../src/world/brain.ts';
import { adopt, call, mendZoo, newZoo, PETS, PET_IDS } from '../src/world/pets.ts';
import { BRAND_IDS, brand, calls, deal, mendPro, offers, played, sign, worth } from '../src/world/pro.ts';
import { TIPS } from '../src/world/report.ts';
import { canGuard, guarded } from '../src/world/rich.ts';
import { checkPack, mendSpace, pack, packHint, packNote, pickRock } from '../src/world/space.ts';
import { CORNERS, DECK, FAR_TRIPS, GATES, isNew, landAt, MOON, near, open, route, step, type Far, type Land, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';

test('two contracts, one of them is better, and both can be worked out', () => {
  for (const mode of ['easy', 'tricky'] as const) for (let i = 0; i < 200; i++) { const t = newTown(); t.paths.sport.n = i % 40; const [a, b] = offers(t, mode); assert.notEqual(worth(a), worth(b)); assert.notEqual(a.club, b.club); assert.equal(a.games, b.games); }
});
test('a career: contract, brand, pay, golden boot, and an end', () => {
  const t = newTown(), [o] = offers(t, 'easy'); assert.ok(!deal(t, 'water')); sign(t, o); assert.equal(t.coins, o.once); assert.ok(t.fans.n >= 10); t.fans.n = 150; assert.ok(calls(t).includes('boom') && !calls(t).includes('world'));
  const before = t.coins; assert.ok(deal(t, 'boom')); assert.equal(t.coins, before + brand('boom').once); t.trust = 10; let ended = false; for (let i = 0; i < 6; i++) { const had = t.coins, p = played(t, 5, 1); assert.equal(t.coins, had + p.all - p.back); ended ||= p.end; } assert.ok(ended); assert.equal(t.trust, 10 + brand('boom').trust); assert.equal(t.pro.goals, 30); assert.equal(t.pro.boots, 1); assert.equal(t.stock.trophy, 3); /* a golden boot, and two golden cups for six wins */ assert.equal(t.pro.brand, '');
  for (const b of BRAND_IDS) assert.ok(brand(b).ask.length > 20); assert.deepEqual(mendPro({ club: 'nobody', goals: -4, brand: 'x', done: ['boom', 'zzz'] }), { ...newTown().pro, done: ['boom'] });
});
test('many animals, each with a true line, and two come along', () => {
  assert.ok(PET_IDS.length >= 50); const t = newTown(); assert.equal(adopt(t, 'lion'), 'coins'); t.coins = 200; for (const p of ['lion', 'owl', 'snail'] as const) assert.equal(adopt(t, p), 'yes'); assert.equal(adopt(t, 'owl'), 'have'); assert.deepEqual(t.zoo.out, ['owl', 'snail']); call(t, 'owl'); assert.deepEqual(t.zoo.out, ['snail']); call(t, 'bear'); assert.equal(t.zoo.out.length, 1);
  assert.deepEqual(mendZoo({ own: ['lion', 'dragon', 'lion'], out: ['dragon', 'lion'], fed: 2.4 }), { ...newZoo(), own: ['lion'], out: ['lion'], fed: 2 }); for (const p of PET_IDS) assert.ok(PETS[p].fact.length > 10 && PETS[p].price > 0);
});
test('hard questions: one right idea, a hint that does not give it away, and quiet steps', () => {
  for (const f of Object.keys(AREAS_) as Field_[]) for (const mode of ['easy', 'tricky'] as const) for (let lv = 0; lv < 4; lv++) for (let i = 0; i < 60; i++) { const k = nut(mode, f, lv); assert.equal(k.options.filter((o) => o === k.good).length, 1, k.line); assert.ok(k.options.length >= 3 && new Set(k.options).size === k.options.length, k.line); assert.ok(TIPS[k.topic], k.topic); assert.ok(k.hint && k.why, k.line); assert.ok(!k.options.some((o) => /NaN|undefined/.test(o)) && !/NaN|undefined/.test(k.line + k.why + k.hint)); }
  const m = newMind(), k = nut('tricky', 'logic', 1); learn(m, k); learn(m, k); assert.equal(m.level, 2); learn(m, { ...k, tries: 2 }); assert.equal(m.level, 1); assert.equal(m.n, 3); assert.ok(TIPS[nutNote(k, 5).topic]); assert.equal(mendMind({ level: 99 }).level, 3);
});
test('packing for space can always be solved, and says what is wrong', () => {
  for (const mode of ['easy', 'tricky'] as const) for (let i = 0; i < 100; i++) { const p = pack(mode, i % 6); assert.ok(checkPack(p)); assert.ok(packHint(p, mode)); p.got = { air: p.air, meals: p.meals }; assert.equal(checkPack(p), ''); assert.ok(TIPS[packNote(p, 9, mode).topic]); }
  const t = newTown(); assert.ok(pickRock(t, 2)); assert.ok(!pickRock(t, 2)); assert.deepEqual(mendSpace({ rocks: [1, 1, 77], panels: 9 }).rocks, [1]); assert.equal(mendSpace({ panels: 9 }).panels, 3);
});
test('guards come with a small crowd, and go when you say so', () => { const t = newTown(); assert.ok(!canGuard(t)); t.fans.n = 40; assert.ok(guarded(t)); t.crew = false; assert.ok(!guarded(t)); });
test('an old save gets everything new, and new places stay known', () => { const t = mend({ coins: 3, been: ['city', 'moon', 'nowhere'], guards: 'gala' } as never); assert.deepEqual(t.been, ['city', 'moon']); assert.equal(t.guards, 'gala'); assert.deepEqual([t.pro.games, t.zoo.own, t.space.trips, t.mind.level, t.fans.quiet], [0, [], 0, 1, false]); });
for (const land of ['stadium', 'fair', 'base', 'moon', 'station'] as Far[]) test(`every sight in the land "${land}" can be reached`, () => {
  const t = newTown(), spots = [...Object.values(FAR_TRIPS[land]), ...(land === 'moon' ? MOON.rocks : land === 'station' ? [DECK.plants, DECK.food, DECK.bed] as unknown as Spot2[] : [])]; assert.ok(isNew(land) && landAt(...GATES[land]) === land && open(t, ...GATES[land])); for (const p of spots) { assert.equal(landAt(...p), land); assert.ok(open(t, ...p), `${land} ${p} is blocked`); let [x, z]: Spot2 = GATES[land]; const way: Spot2[] = route(t, [x, z], p); assert.ok(way.length, `${land} ${p}`); for (const c of way) for (let i = 0; i < 2000 && Math.hypot(c[0] - x, c[1] - z) > 0.12; i++) { const d = Math.hypot(c[0] - x, c[1] - z), s = Math.min(0.09, d); [x, z] = step(t, x, z, ((c[0] - x) / d) * s, ((c[1] - z) / d) * s); } assert.ok(Math.hypot(p[0] - x, p[1] - z) < 0.2, `${land} ${p} stuck ${x},${z}`); }
});
test('there is room in front of every rope where fans wait', () => { const t = newTown(); for (const [l, list] of Object.entries(CORNERS) as [Land, Spot2[]][]) for (const p of list) for (const dx of [-1.5, 0, 1.5]) { const q: Spot2 = [p[0] + dx, p[1] + 0.9]; assert.ok(open(t, ...q) || Math.hypot(near(t, ...q)[0] - q[0], near(t, ...q)[1] - q[1]) < 0.8, `${l} ${q}`); } });
