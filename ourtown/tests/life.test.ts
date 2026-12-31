import assert from 'node:assert/strict';
import { test } from 'node:test';
import { accept, borrow, choices, deposit, give, haggle, offer, payday, PROJECTS, repay, today, value, vote, withdraw } from '../src/world/deals.ts';
import { finished, litter, mendRound, parcels, SORT, sortOne } from '../src/world/sort.ts';
import { askTill, checkTill, COINS, hintTill, mendTill, stepTill, sum, TILL } from '../src/world/till.ts';
import { mend, newTown } from '../src/world/town.ts';

test('every till wish can be paid, and the hints lead there from any mess', () => {
  for (const mode of ['easy', 'tricky'] as const) for (let level = 0; level < 4; level++) for (let n = 0; n < 400; n++) {
    const o = askTill(mode, level), box: string[] = [];
    assert.ok(o.type in TILL && o.total > 0 && !/NaN|undefined/.test(o.line), o.line);
    for (let k = 0; k < n % 12; k++) box.push(COINS[mode][Math.floor(Math.random() * 4)]);
    let steps = 0;
    for (let s = stepTill(o, box, mode); s.put || s.out !== undefined; s = stepTill(o, box, mode)) { if (s.put) box.push(s.put); else box.splice(s.out!, 1); assert.ok(box.length <= 12 && ++steps < 60, `${o.line} ${box}`); }
    assert.equal(sum(box), o.total); assert.ok(checkTill(o, box, mode).ok);
    hintTill(o, [], mode); assert.ok(o.line.length < 90);
    assert.equal(mendTill(JSON.parse(JSON.stringify({ served: 1, box, order: o })), mode, 0).order.total, o.total);
  }
  assert.equal(mendTill({ order: { type: 'x' } } as never, 'easy', 0).served, 0);
});
test('every parcel has one right shelf', () => {
  const amount = (l: string) => { const s = l.replace(/[%°]| kg| turn/g, ''); const f = s.match(/^(\d+)\/(\d+)$/); return f ? +f[1] / +f[2] : Number(s); };
  for (const mode of ['easy', 'tricky'] as const) for (let level = 0; level < 4; level++) for (let n = 0; n < 300; n++) {
    const o = parcels(mode, level);
    assert.ok(o.type in SORT && o.things.length === 6 && new Set(o.things.map((t) => t.to)).size === 4);
    for (const t of o.things) {
      assert.ok(t.why && !/NaN|undefined/.test(t.why + t.label));
      if (o.type === 'grams') { const g = amount(t.label) * 1000; assert.equal(g <= 250 ? 0 : g <= 500 ? 1 : g <= 750 ? 2 : 3, t.to, t.label); }
      if (o.type === 'share') assert.equal(Math.round(amount(t.label) * 100), parseInt(o.shelves[t.to]), t.label);
      if (o.type === 'times') assert.deepEqual([4, 5, 7, 9].map((d) => +t.label % d === 0), [0, 1, 2, 3].map((i) => i === t.to));
      if (o.type === 'add' || o.type === 'take') { const [a, s, b] = t.label.split(' '); assert.equal(s === '+' ? +a + +b : +a - +b, parseInt(o.shelves[t.to].slice(6))); }
    }
    o.things.forEach((t, i) => { assert.ok(!sortOne(o, i, (t.to + 1) % 4).ok); assert.ok(sortOne(o, i, t.to).ok); });
    assert.ok(finished(o)); assert.equal(o.tries, 6); assert.deepEqual(mendRound(JSON.parse(JSON.stringify(o))), o);
  }
  assert.equal(new Set(litter().things.map((t) => t.to)).size, 4); assert.equal(mendRound({ type: 'litter' } as never), null);
});
test('angles are right', () => {
  const deg: Record<string, number> = { '½ of 90°': 45, '3 × 25°': 75, '90° − 12°': 78, '360° ÷ 8': 45, '¼ turn': 90, '180° ÷ 2': 90, '2 × 45°': 90, '360° ÷ 4': 90, '90° + 35°': 125, '3 × 50°': 150, '180° − 20°': 160, '⅓ turn': 120, '¾ turn': 270, '2 × 110°': 220, '360° − 60°': 300, '5 × 45°': 225 };
  for (let n = 0; n < 60; n++) for (const t of parcels('tricky', 2).things) { const d = deg[t.label]; assert.equal(d < 90 ? 0 : d === 90 ? 1 : d < 180 ? 2 : 3, t.to, t.label); }
});
test('the bank never loses or invents coins', () => {
  const t = newTown(); t.coins = 30;
  assert.equal(deposit(t, 100), 30); assert.equal(withdraw(t, 5), 5); assert.deepEqual([t.coins, t.bank.saved], [5, 25]);
  assert.deepEqual(payday(t, 12), { grew: 2, back: 0, less: 0 }); assert.deepEqual([t.coins, t.bank.saved, t.jobs], [17, 27, 1]);
  assert.ok(borrow(t) && !borrow(t)); assert.equal(t.coins, 27); assert.equal(payday(t, 12).back, 3); assert.equal(repay(t, 50), 8); assert.equal(t.bank.owe, 0);
});
test('votes always decide, and neighbours pay half', () => {
  const wins = new Set<boolean>();
  for (let n = 0; n < 200; n++) {
    const t = newTown(); t.coins = 60;
    while (choices(t).length) {
      const c = choices(t); if (c.length > 1) { const v = vote(t, [c[0], c[1]], c[0]); assert.equal(v.count[0] + v.count[1], 5); wins.add(v.won === c[0]); } else t.hall.now = c[0];
      const was = t.coins, p = t.hall.now!; let built = null; while (!built) built = give(t, 1 + (n % 5)).built;
      assert.equal(was - t.coins, PROJECTS[p].cost / 2);
    }
    assert.equal(t.hall.built.length, 3); assert.deepEqual(mend(JSON.parse(JSON.stringify(t))), t);
  }
  assert.equal(wins.size, 2);
});
test('swaps: asking for a fair price always helps', () => {
  const ends = new Set<string>();
  for (let n = 0; n < 500; n++) {
    const t = newTown(); t.coins = 40; const d = { ...today(t, n % 2 > 0)! }, v = value(d.things);
    const h = haggle(t); ends.add(h!);
    if (h === 'gone') { assert.ok(d.cost > v && !d.honest); assert.equal(today(t, true), null); t.jobs++; assert.ok(today(t, true)); continue; }
    assert.ok(t.hall.deal!.cost <= v); assert.equal(accept(t), 'fair'); assert.equal(Object.values(t.stock).reduce((a, b) => a + b, 0), d.things.length);
  }
  assert.equal(ends.size, 3); const p = newTown(); p.hall = { ...p.hall, deal: offer(false), dealAt: 0 }; assert.equal(accept(p), 'coins');
});
