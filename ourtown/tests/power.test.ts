import assert from 'node:assert/strict';
import { test } from 'node:test';
import { doorOf, empty, firm, found, GOOD, HOTEL_IDS, improve, info, LOTS, reckon, run, sellFirm, TRADE_IDS, wage, worthOf, type Slot } from '../src/world/business.ts';
import { arrestAny, arrestCase, fits, newCase, question, suspended } from '../src/world/duty.ts';
import { addFloor, addLand, bring, built, FIELDS, FLOORS, floors, grow, middle, sellVilla, store, upstairs, villaWorth, wall, west, X0 } from '../src/world/palace.ts';
import { answer, decree, elect, erect, has, isMayor, kept, LAW_IDS, LAWS, LETTERS, mayRun, post, promise, PURSE, ready, rule, start, talk, TERM, VOTERS_, WORK_IDS } from '../src/world/politics.ts';
import { near, open, route, type Spot2 } from '../src/world/streets.ts';
import { mend, newTown } from '../src/world/town.ts';
import { shown } from '../src/world/visit.ts';

const rich = (c = 5000) => { const t = newTown(); t.coins = c; t.villa = true; t.trust = 9; return t; };
const win = (t = rich()) => { assert.ok(start(t)); promise(t, 'library'); promise(t, 'trees'); for (let i = 0; i < 6; i++) talk(t, i, 0); assert.ok(ready(t)); assert.ok(elect(t)!.won); return t; };

test('a house grows floor by floor and never higher than five, and the garden four fields wide', () => {
  const t = rich(); while (addFloor(t)); assert.equal(floors(t.palace), FLOORS); while (addLand(t)); assert.equal(t.palace.land, FIELDS); const w = west(t.palace)!; assert.ok(w[0] < X0 - 35);
  const poor = rich(5); assert.ok(!addFloor(poor) && !addLand(poor)); assert.equal(poor.coins, 5);
  assert.ok(route(t, [340, 428], [X0 - 30, 430]).length, 'into the garden'); for (let f = 1; f < FLOORS; f++) { t.palace.at = f; for (let i = 0; i < 6; i++) assert.ok(route(t, [345, 409.8], [middle(i), 409.8]).length, `floor ${f} room ${i}`); assert.ok(!open(t, 322, 412.6), 'over the balcony'); assert.ok(open(t, 340, 430), 'people in the garden walk on'); } t.palace.at = 2; assert.equal(mend(structuredClone(t)).palace.at, 0); assert.ok(upstairs(t.palace, 345, 409.4, 0.3));
  assert.ok(wall(t.palace, 2)); assert.deepEqual(mend(structuredClone(t)).palace.open, t.palace.open); assert.ok(!wall(t.palace, 5));
});
test('a pool as big as you want, as long as there is room and money', () => {
  const t = rich(); for (let i = 0; i < 3; i++) addLand(t); const p = bring(t, 'pool', X0 - 15, 420); assert.ok(typeof p === 'object'); let n = 0; while (grow(t, p.id, 1) === 'yes') n++; assert.equal(n, 3); assert.equal(grow(t, p.id, 1), 'end'); assert.equal(grow(t, p.id, -1), 'yes'); t.coins = 0; assert.equal(grow(t, p.id, 1), 'coins'); assert.equal(mend(structuredClone(t)).palace.things[0].big, 3);
});
test('a villa is sold for what was built, and nothing in it is lost', () => {
  const t = rich(); const bed = bring(t, 'bed', middle(0), 408); assert.ok(typeof bed === 'object'); addFloor(t); addFloor(t); addLand(t); t.palace.since = -4; const best = Math.max(...Array.from({ length: 12 }, () => { t.jobs++; return villaWorth(t); })); assert.ok(best > built(t.palace), 'a good month'); const had = t.coins, got = sellVilla(t); assert.equal(t.coins, had + got); assert.ok(!t.villa); assert.equal(t.stock.bed, 1); assert.equal(floors(t.palace), 1); assert.equal(sellVilla(t), 0); void store;
});
test('every business can live at its fair price, and none of them prints money', () => {
  for (const s of [...HOTEL_IDS, ...LOTS] as Slot[]) for (const k of s[0] === 'h' ? (['hotel'] as const) : TRADE_IDS) {
    const t = rich(), f = found(t, s, k)!; assert.ok(f); let best = -99; for (let price = 1; price <= 14; price++) for (let staff = 0; staff <= 4; staff++) { f.price = price; f.staff = staff; best = Math.max(best, reckon(t, f, 0, true).profit); } assert.ok(best > 0, `${s} ${k} ${best}`); assert.ok(best < info(f).cost / 2, `${s} ${k} earns ${best}`);
    f.price = 14; f.staff = 4; assert.ok(reckon(t, f, 0, true).profit < best); assert.ok(route(t, [282, 465.4], doorOf(s)).length, `door ${s}`); assert.ok(!found(t, s, k), 'only once');
  }
});
test('months fill the till, debts stay with the shop, and a save keeps it all', () => {
  const t = rich(), f = found(t, 'b1', 'pizza')!; run(t); const before = t.coins; for (let i = 0; i < 12; i++) { t.jobs++; run(t); } assert.equal(t.coins, before); assert.ok(f.last); assert.deepEqual(mend(structuredClone(t)).firms, t.firms); const n = f.till; if (n > 0) assert.equal(empty(t, f), n); f.till = -9; t.coins = 3; assert.equal(empty(t, f), 0); assert.equal(f.till, -9); t.coins = 900; while (improve(t, f)); assert.equal(f.good, GOOD); const w = worthOf(t, f); assert.equal(sellFirm(t, f), Math.max(0, w - 9)); assert.ok(!firm(t, 'b1'));
  for (const bad of [null, 7, { list: 'x' }, { list: [{ slot: 'b9', kind: 'ice' }, { slot: 'b1', kind: 'hotel' }, { slot: 'b2', kind: '__proto__' }, null] }]) assert.deepEqual(mend({ ...newTown(), firms: bad } as never).firms.list, []);
});
test('only an election makes a mayor, and bad promises lose it', () => {
  const t = rich(); assert.equal(decree(t, 'slow'), 'no'); assert.ok(!erect(t, 'library') && !isMayor(t)); t.trust = 0; assert.equal(mayRun(t), 'trust'); t.trust = 9; win(t); assert.ok(isMayor(t)); assert.equal(mayRun(t), 'mayor');
  const s = rich(); start(s); promise(s, 'sweets'); promise(s, 'holiday'); for (let i = 0; i < 6; i++) talk(s, i, 1); assert.ok(!elect(s)!.won); assert.ok(!isMayor(s)); assert.equal(mayRun(s), 'wait'); s.jobs++; assert.equal(mayRun(s), 'yes'); assert.equal(VOTERS_.length, 6); assert.ok(PURSE > 0);
});
test('laws: the judge refuses the unfair ones, and the town can go on for a whole year', () => {
  const t = win(); for (const l of LAW_IDS) { t.politics.town = 99; const r = decree(t, l); assert.equal(r === 'no', 'no' in LAWS[l], l); } assert.ok(has(t, 'slow')); assert.equal(wage(t), 5); assert.equal(decree(t, 'slow'), 'off');
  const u = win(); u.politics.town = 60; assert.ok(erect(u, 'library')); assert.ok(kept(u, 'library')); assert.ok(!erect(u, 'library')); let ended = false; for (let i = 0; i < TERM + 1; i++) { u.jobs++; if (post(u)) assert.ok(answer(u, 0) || answer(u, 2) || answer(u, 1)); if (!has(u, 'trees')) decree(u, 'trees'); const r = rule(u); if (r.news === 'over') ended = true; assert.notEqual(r.news, 'fell'); } assert.ok(ended && !isMayor(u)); assert.deepEqual(u.politics.built, ['library'], 'what was built stays'); for (const l of LETTERS) assert.ok(l.a.length > 1);
});
test('whatever the mayor builds, everybody still gets through the town', () => {
  const t = newTown(), goals = (): Spot2[] => [[9.5, 9.4], [42, 9.4], [61, 9], [72, 22], [46, 24], [92.9, 21.2], [126, 4.4], [62.9, 18.8], [70.3, 18.8], [77.7, 18.9], [42.5, 16.7], [97, 26.2]].map(([x, z]) => near(t, x, z)); t.politics.built = [...WORK_IDS]; for (const g of goals()) assert.ok(route(t, [24, 9.4], g).length, String(g)); assert.ok(!open(t, 64, 15.4));
  const s = win(); erect(s, 'grove'); const m = mend(structuredClone(s)); assert.deepEqual(m.politics, s.politics); assert.equal((shown(s).politics as typeof s.politics).mayor, -1, 'friends see the buildings, not the desk'); assert.deepEqual(mend({ ...newTown(), politics: { laws: ['free', 'x', 'slow'], built: 'no', mood: 1e9 } } as never).politics.laws, ['slow']);
});
test('a witness always points at one person, and an arrest needs proof', () => {
  let seed = 3; const r = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  for (let i = 0; i < 400; i++) { const t = rich(), c = newCase(t, i % 2 > 0, r), g = c.faces[c.guilty]; assert.equal(c.faces.length, 4); assert.equal(c.faces.filter((f) => fits(f, g) === 5).length, 1); const wrong = (c.guilty + 1) % 4; assert.ok(!question(c, wrong).proof); assert.equal(arrestCase(t, c, c.guilty), 'luck'); assert.ok(question(c, c.guilty).proof); const coins = t.coins; assert.equal(arrestCase(t, c, c.guilty), 'right'); assert.ok(t.coins > coins); }
  const t = rich(), trust = t.trust; for (let i = 0; i < 3; i++) arrestAny(t); assert.equal(t.trust, trust - 6); assert.ok(suspended(t)); assert.ok(suspended(mend(structuredClone(t))), 'a reload does not wash it off'); assert.equal(mend({ ...newTown(), duty: 'x' } as never).duty.wrong, 0);
});
