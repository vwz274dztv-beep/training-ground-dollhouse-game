import assert from 'node:assert/strict';
import { test } from 'node:test';
import { board, COUNTRIES, COUNTRY_IDS, did, mendGlobe, NEED, PRICE } from '../src/world/abroad.ts';
import { FACTS_, nut, AREAS_, type Field_ } from '../src/world/brain.ts';
import { along, BOXES, COTTAGES, drive, free, LOOPS, onRoad, PLOT_AT, ranRed, TOWNY } from '../src/world/country.ts';
import { buyer, cook, CROP_IDS, food, grown, guesses, mendFarm, missing, move, newFarm, pick, REST, gather, sell, sow, water } from '../src/world/farm.ts';
import { bowls, buyFor, eats, OUTFIT_IDS, OUTFITS, putOn, taste } from '../src/world/petcare.ts';
import { PET_IDS } from '../src/world/pets.ts';
import { BEAMS, deed, GAPS, newTake, play, premiere, ROOFS } from '../src/world/shoot.ts';
import { bill, dinner, DISH, menu, rest, ROOMS_, tips, type DishKey } from '../src/world/stay.ts';
import { BEACH, FAR_TRIPS, GATES, open, route, TRIPS, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';
import { press, TUNES, WHITE, BLACK } from '../src/world/tunes.ts';
import { allowed, GAMES, read } from '../src/world/visit.ts';
import { costs, due, feast, FEAST_IDS, FEASTS, hire, join, payLate, settle, sum, team, nextFeast } from '../src/world/year.ts';

const rnd = (s: number) => () => (s = (s * 16807) % 2147483647) / 2147483647;
test('there are at least 20 countries, each with its own hello, sight, food, fun and question', () => {
  assert.ok(COUNTRY_IDS.length >= 20 && COUNTRY_IDS.includes('india') && COUNTRY_IDS.includes('uae')); const seen = new Set<string>();
  for (const c of COUNTRY_IDS) { const q = COUNTRIES[c]; assert.ok(q.hi && q.says && q.sight[1].length > 20 && q.food[1].length > 10 && q.fun.length >= 3 && q.ask[3].length > 10, c); assert.ok(!seen.has(q.sight[0])); seen.add(q.sight[0]); assert.equal(new Set(q.fun.map((f) => f[0])).size, q.fun.length); }
});
test('a ticket, three things to do, and a stamp only once', () => {
  const t = newTown(); assert.equal(board(t, 'india', 'economy'), false); t.coins = 20; assert.ok(board(t, 'india', 'economy')); assert.equal(t.coins, 20 - PRICE.economy); assert.ok(board(t, 'uae', 'business')); assert.equal(t.coins, 2); assert.deepEqual(t.globe.did, []);
  const got = ['hello', 'hello', 'food', 'sight', 'x'].map((w) => did(t, w)); assert.deepEqual(got, ['new', '', 'new', 'stamp', 'new']); assert.equal(NEED, 3); assert.deepEqual(t.globe.pass, ['uae']); t.coins = 10; board(t, 'uae', 'economy'); assert.ok(!['hello', 'food', 'sight'].map((w) => did(t, w)).includes('stamp'));
  const g = mendGlobe({ at: 'mars', pass: ['india', 'india', 'nowhere'], did: 7, miles: -3 }); assert.deepEqual(g.pass, ['india']); assert.ok(COUNTRY_IDS.includes(g.at)); assert.equal(mendGlobe(undefined).pass.length, 0);
});
test('the farm: sow, water, wait, pick, sell and cook', () => {
  const t = newTown(); t.coins = 50; for (const [i, c] of CROP_IDS.entries()) { assert.ok(sow(t, i, c, 0), c); assert.equal(sow(t, i, c, 0), false); assert.equal(grown(t.farm.plots[i]!, 1e9), 0.5); assert.equal(pick(t, i, 1e9), null); assert.ok(water(t, i, 0)); assert.ok(pick(t, i, 1e9)!.n > 0); assert.equal(t.farm.plots[i], null); }
  assert.ok(gather(t, 'hens', REST * 2)); assert.equal(gather(t, 'hens', REST * 2 + 5), false); t.farm.basket = { carrot: 3, potato: 1, egg: 2 }; assert.deepEqual(missing(t, 'soup'), []); assert.ok(move(t, 'carrot', 'fridge')); assert.ok(cook(t, 'soup')); assert.equal(cook(t, 'soup'), false); assert.equal(t.farm.fridge.soup ?? t.farm.basket.soup, 1);
  for (let s = 1; s < 60; s++) for (const m of ['easy', 'tricky'] as const) { const b = buyer(t, m, rnd(s)); if (!b) continue; assert.equal(b.right, m === 'easy' ? b.n * b.price : b.right); const g = guesses(b, rnd(s)); assert.ok(g.includes(b.right) && new Set(g).size === 3); }
  const b = buyer(t, 'easy', rnd(3))!, c = t.coins; assert.equal(sell(t, b), t.coins - c); assert.deepEqual(mendFarm({ plots: 'x', basket: { gold: 9, carrot: -2 } }).plots, newFarm().plots); assert.equal(food('carrot').many, 'Carrots');
});
test('everything in the countryside can be reached, and cars keep to the road', () => {
  const t = newTown(), from = GATES.country; for (const [n, p] of Object.entries(FAR_TRIPS.country)) { assert.ok(open(t, ...p), n); const r = route(t, from, p); assert.ok(r.length, n); }
  for (const [x, z] of PLOT_AT) assert.ok(free(x, z)); for (const l of LOOPS) for (let s = 0; s < 400; s += 7) { const p = along(l, s); assert.ok(onRoad(p.x, p.z), `${p.x},${p.z}`); } assert.ok(COTTAGES.length > 4 && BOXES.length > 8 && TOWNY.police);
});
test('a car speeds up, brakes and rolls to a stop', () => {
  let q = { v: 0, ry: Math.PI / 2, slip: 0 }, far = 0; for (let i = 0; i < 600; i++) { q = drive(q, 1, 0.1, 14, 1 / 60); far = Math.max(far, q.v); assert.ok(Number.isFinite(q.v) && Number.isFinite(q.ry)); } assert.ok(far > 8 && far <= 14); for (let i = 0; i < 60; i++) q = drive(q, -1, 0, 14, 1 / 60); assert.ok(q.v < 2, 'the brake works'); for (let i = 0; i < 500; i++) q = drive(q, 0, 0, 14, 1 / 60); assert.equal(q.v, 0); assert.equal(typeof ranRed, 'function');
});
test('the bill of the month: guards who are not paid leave, and come back when you pay', () => {
  const t = newTown(); assert.equal(sum(costs(t)), 0); t.villa = true; t.crew = true; t.fame = 60; t.fans.n = 900; t.jobs = 12; assert.ok(due(t)); const b = costs(t); assert.ok(b.guards! >= 4 && b.villa! > 0); assert.equal(settle(t, b, ['guards']), null); t.coins = b.villa!; const r = settle(t, b, ['villa'])!; assert.deepEqual(r.left.includes('guards'), true); assert.equal(t.coins, 0); assert.equal(due(t), false); assert.equal(hire(t, 'noor'), false); assert.equal(payLate(t, 'guards'), false); t.coins = 200; assert.ok(payLate(t, 'guards')); assert.equal(t.year.open.guards, undefined); assert.ok(hire(t, 'noor')); assert.equal(team(t).length, 3);
  const old = mend({ ...newTown(), year: { done: -4, open: { guards: 'x', gold: 3 }, more: ['zz'], feasts: 5 } } as never); assert.deepEqual(old.year.open, {}); assert.deepEqual(old.year.more, []); const late = mend({ ...newTown(), year: undefined, jobs: 40 } as never); assert.equal(due(late), false); // an old town does not wake up with a debt
});
test('each feast comes once a year, and is celebrated by the sea', () => {
  const t = newTown(), seen: string[] = []; for (let d = 0; d < 12; d++) { t.jobs = d; const f = feast(t); if (f) { seen.push(f); const c = t.coins; assert.ok(join(t, f).first); assert.equal(join(t, f).first, false); assert.equal(t.coins, c + 4); } assert.ok(nextFeast(t).days < 12); } assert.equal(new Set(seen).size, FEAST_IDS.length); assert.equal(new Set(FEAST_IDS.map((f) => FEASTS[f].month)).size, FEAST_IDS.length); assert.ok(FEAST_IDS.length >= 8); t.jobs = 12; assert.ok(join(t, 'newyear').first);
  assert.ok(open(t, ...(TRIPS['Festival beach'] as Spot2))); assert.equal(open(t, ...BEACH), false);
});
test('the stunt: a clean take, a late jump, and beams that wake up', () => {
  const run = (jump: boolean) => { const s = newTake(); let soft = 0, buzz = 0; for (let i = 0, t = 0; i < 9000 && s.phase !== 'end'; i++, t += 1 / 60) { const near = GAPS.some(([a]) => s.x > a - 1 && s.x < a + 0.1); if (s.phase === 'run' ? near && (jump || soft > 1) : true) { const r = deed(s, t, 'tricky'); if (r === 'buzz') buzz++; } if (play(s, 1 / 60) === 'soft') soft++; assert.ok(s.y > -0.5 && s.y < 9); } return { s, soft, buzz }; };
  const good = run(true); assert.equal(good.s.phase, 'end'); assert.equal(good.soft, 0); const bad = run(false); assert.equal(bad.s.phase, 'end'); assert.ok(bad.soft >= 2 && bad.s.takes > 2); assert.equal(BEAMS.length, ROOFS.length); const t = newTown(); assert.ok(premiere(t) >= 10); assert.equal(t.paths.film.shows, 1);
});
test('animals get the right food, and only dogs that are yours get dressed', () => {
  for (const p of PET_IDS) { const b = bowls(p, rnd(4)); assert.ok(b.some((m) => taste(p, m).ok), p); assert.ok(b.some((m) => !taste(p, m).ok), p); assert.ok(eats(p).length); }
  const t = newTown(), o = OUTFIT_IDS[0]; assert.equal(buyFor(t, o), 'coins'); t.coins = 500; assert.equal(buyFor(t, o), 'yes'); assert.equal(buyFor(t, o), 'have'); assert.equal(t.coins, 500 - OUTFITS[o].price); putOn(t, 'dog', o); assert.equal(t.zoo.on.dog, undefined); t.zoo.own.push('dog'); putOn(t, 'dog', o); assert.deepEqual(t.zoo.on.dog, [o]);
});
test('the hotel and the restaurant', () => {
  const t = newTown(), k = Object.keys(ROOMS_)[0] as keyof typeof ROOMS_; assert.equal(rest(t, k), false); t.coins = 300; assert.ok(rest(t, k)); const l = (['start', 'main', 'sweet'] as const).map((c) => menu(c)[0]) as DishKey[], b = bill(l); assert.equal(b, l.reduce((n, d) => n + DISH[d].price, 0)); assert.ok(tips(b, b + Math.ceil(b / 10), false).ok); assert.equal(tips(b, b - 1, false).ok, false); const c = t.coins; dinner(t, l, b); assert.equal(t.coins, c - b);
});
test('every tune can be played on the keys that are there', () => { for (const q of TUNES) { assert.equal(q.keys.length, q.long.length); let at = 0; for (const k of q.keys) { assert.ok(WHITE.includes(k) || BLACK.includes(k)); at = press(q, at, k); } assert.equal(at, q.keys.length); assert.equal(press(q, 0, -1), 0); } });
test('no question has its answer twice, or a wrong one that is right', () => {
  let n = 0; for (const f of Object.keys(AREAS_) as Field_[]) for (let lv = 0; lv < 4; lv++) for (let s = 1; s < 400; s++) for (const m of ['easy', 'tricky'] as const) { const q = nut(m, f, lv, rnd(s * 77 + lv)); n++; assert.equal(q.options.filter((o) => o === q.good).length, 1, q.line); assert.equal(new Set(q.options).size, q.options.length, q.line); assert.ok(q.options.length >= 2 && q.hint && q.why, `${q.line} ${q.options}`); if (m === 'tricky') assert.ok(q.options.length >= 3, `${q.line}: ${q.options}`); }
  assert.ok(n > 1000); const lines = Object.values(FACTS_).flat().map((x) => x[1]); assert.equal(new Set(lines).size, lines.length); assert.ok(lines.length >= 50);
});
test('games and music between iPads: only known words travel', () => {
  for (const k of ['note', 'game']) { assert.ok(allowed(k, false, true) && allowed(k, true, true)); assert.ok(!allowed(k, false, false)); } for (const g of GAMES) assert.deepEqual(read(JSON.stringify({ k: 'game', game: g, s: 'end', n: 142.4, words: 'hi', f: 2 })), { k: 'game', game: g, s: 'end', n: 142, f: 2 });
  for (const m of [{ k: 'game', game: 'x', s: 'ask', n: 0 }, { k: 'game', game: 'race', s: 'hello', n: 0 }, { k: 'note', tool: 'horn', n: 3 }, { k: 'note', tool: 'piano', n: 'x' }]) assert.equal(read(JSON.stringify(m)), null);
});
test('a car on the country road never jumps, and its nose always points where it drives', () => {
  for (const l of LOOPS) for (let s = 0; s < 700; s += 0.1) { const a = along(l, s), b = along(l, s + 0.1), d = Math.hypot(b.x - a.x, b.z - a.z); assert.ok(d > 0.09 && d < 0.105, `step ${d} at ${s}`); assert.ok(Math.sin(a.ry) * (b.x - a.x) + Math.cos(a.ry) * (b.z - a.z) > 0.99 * d, `sideways at ${s}`); }
});
