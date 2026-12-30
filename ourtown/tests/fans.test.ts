import assert from 'node:assert/strict'; import { test } from 'node:test';
import { ADS, answer, change, check, counts, crowd, DOUBTER_IDS, DOUBTERS, EVENT_IDS, follow, helped, holding, met, party, PARTY, queue, share, shows, sign, stage, truth, win } from '../src/world/fans.ts';
import { become, CUTS, HAIR, hairs, makeover, SKINS, surprise, THEMES_, undo } from '../src/world/style.ts';
import { get, kind, mend, newTown, type KindId } from '../src/world/town.ts';
import { near, open } from '../src/world/streets.ts';
import { guise, borrowed, shown } from '../src/world/visit.ts';
const day = (t: ReturnType<typeof newTown>) => { t.fate.clock++; };
test('good and bad things move the fans, never below nobody', () => {
  const t = newTown(); assert.equal(follow(t), 0); t.fame += 10; assert.ok(follow(t) >= 80); const n = t.fans.n; t.trust += 3; follow(t); assert.ok(t.fans.n > n); const m = t.fans.n; t.trust -= 3; assert.ok(follow(t) < 0); assert.ok(t.fans.n < m); change(t, -1e9, 'x'); assert.equal(t.fans.n, 0); t.fame = 0; t.trust = 0; follow(t); assert.equal(t.fans.n, 0); assert.ok(t.fans.log.length <= 12);
});
test('a meeting counts once a day, and unkind answers cost fans', () => {
  const t = newTown(); t.fans.n = 1000; assert.ok(met(t, 6) > 0); assert.equal(met(t, 6), 0); day(t); assert.ok(met(t, -4) < 0); assert.equal(t.fans.meets, 3); for (let i = 0; i < 9; i++) assert.equal(new Set(queue(i).map((v) => v.name)).size, 4);
});
test('a party: kind choices bring fans and trust, selfish ones cost both, and nobody pays what they do not have', () => {
  const a = newTown(); assert.equal(party(a, [0, 0, 0]), null); a.coins = PARTY + 2; const r = party(a, [0, 0, 2])!; assert.ok(r.fans > 0 && r.trust > 0 && a.coins === 0); const b = newTown(); b.coins = 50; b.fans.n = 1000; b.trust = 10; const q = party(b, [1, 1, 1])!; assert.ok(q.fans < -100 && q.trust < 0); assert.deepEqual(party(b, [1, 1, 1]), { fans: 0, trust: 0 });
});
test('packing for events is always solvable with the given steps', () => {
  for (const mode of ['easy', 'tricky'] as const) for (const id of EVENT_IDS) for (let d = 0; d < 9; d++) for (let i = 0; i < 40; i++) { const s = share(id, mode, d); assert.ok(Number.isInteger(s.need) && s.need > 0, s.text); assert.ok(s.steps.every(Number.isInteger)); let left = s.need, taps = 0; for (const n of [...s.steps].sort((a, b) => b - a)) { taps += Math.floor(left / n); left %= n; } assert.equal(left, 0, s.text); assert.ok(taps < 30, `${taps} taps: ${s.text}`); assert.notEqual(check(s), ''); s.got = s.need; assert.equal(check(s), ''); }
  const t = newTown(); const r = helped(t, 2); assert.ok(r.trust === 3 && t.stars === 1); assert.deepEqual(helped(t, 2), { fans: 0, trust: 0 }); assert.equal(t.fans.helps, 2); const u = newTown(); u.trust = 5; helped(u, 1); assert.equal(u.trust, 4);
});
test('doubters are won by deeds, and spite only makes it worse', () => {
  for (const id of DOUBTER_IDS) { const d = DOUBTERS[id], t = newTown(); t.fans.n = 500; assert.ok(open(t, ...near(t, ...d.at))); const bad = d.talk.findIndex((r) => !r.good), good = d.talk.findIndex((r) => r.good); answer(t, id, bad); assert.ok(t.fans.n < 500); const n = t.fans.n; answer(t, id, bad); assert.equal(t.fans.n, n); answer(t, id, good); if (d.wish) { assert.ok(!shows(t, id)); assert.equal(win(t, id), 0); if (d.wish.count === 'jobs') t.jobs += d.wish.more; else t.fans[d.wish.count] += d.wish.more; } assert.ok(shows(t, id)); assert.ok(win(t, id) > 0); assert.equal(win(t, id), 0); assert.equal(mend(JSON.parse(JSON.stringify(t))).fans.hearts[id].step, 2); }
});
test('a true poster stays, a lie comes out the next day', () => {
  const t = newTown(); assert.equal(sign(t, 'boots'), false); t.fans.n = 200; t.trust = 10; assert.ok(sign(t, 'drink')); assert.equal(t.coins, ADS.drink.coins); assert.equal(sign(t, 'boots'), false); assert.equal(truth(t), null); day(t); assert.equal(truth(t), ADS.drink); assert.equal(t.trust, 6); assert.equal(t.fans.ad, ''); assert.ok(sign(t, 'bread')); day(t); assert.equal(truth(t), ADS.bread); assert.equal(truth(t), null); assert.equal(t.fans.ad, 'bread');
});
test('posters and crowds grow with the fans', () => { let a = 0, b = 0; for (const n of [0, 20, 99, 100, 799, 800, 4000, 1e6]) { assert.ok(stage(n) >= a && crowd(n) >= b && holding(n) <= crowd(n) && crowd(n) <= 16); a = stage(n); b = crowd(n); } assert.equal(stage(99), 0); assert.equal(a, 3); });
test('old saves get fans for what they did, new ones keep them', () => {
  const old = JSON.parse(JSON.stringify({ ...newTown(), fame: 20, trust: 5 })); delete old.fans; delete old.deco; const t = mend(old); assert.ok(t.fans.n > 100); assert.equal(follow(t), 0); assert.equal(t.deco.paper, 'plain'); assert.deepEqual(mend(JSON.parse(JSON.stringify(t))), t); assert.ok(!counts({ ...t, fans: { ...t.fans, last: { meet: t.jobs + t.fate.clock } } }, 'meet'));
  const odd = mend({ ...old, fans: { n: 'x', last: 7, log: [null], hearts: { gus: { step: 9 }, __proto__: 1 }, ad: 'constructor' }, deco: { paper: 'toString', roof: 'red' }, look: { style: 'constructor', cut: 'x', eyes: 1, form: 'q' } } as never); assert.equal(odd.fans.n, 0); assert.equal(odd.fans.ad, ''); assert.deepEqual(odd.fans.hearts, {}); assert.equal(odd.deco.paper, 'plain'); assert.equal(odd.look.style, 'curly'); assert.equal(odd.look.cut, undefined);
});
test('every hair for everybody, and a surprise is always a whole look', () => {
  const z = newTown().look; become(z, 'f'); assert.equal(z.style, 'long'); z.style = 'bun'; become(z, 'f'); assert.equal(z.style, 'bun'); become(z, 'm'); assert.equal(z.style, 'short'); become(z, 'n'); assert.equal(z.style, 'short');
  for (const f of ['f', 'm', 'n'] as const) { assert.deepEqual([...hairs(f)].sort(), [...HAIR].sort()); for (let i = 0; i < 200; i++) { const t = newTown(); t.look.form = f; t.look.skin = SKINS[1]; surprise(t.look); assert.equal(t.look.skin, SKINS[1]); assert.ok(HAIR.includes(t.look.style as never) && t.look.cut! in CUTS); assert.deepEqual(mend(JSON.parse(JSON.stringify(t))).look, t.look); assert.equal(guise(t.look).style, t.look.style); assert.equal(guise(t.look).cut, t.look.cut); } }
});
test('one tap paints the house, one tap brings it back, and nothing moves', () => {
  const t = newTown(); t.coins = 999; t.parts.walls = true; for (const k of ['sofa', 'lamp', 'cat', 'table'] as KindId[]) get(t, k, 0, 0); const was = JSON.stringify(t);
  for (const id of Object.keys(THEMES_)) { const b = makeover(t, id, (k) => !!kind(k).colour); assert.equal(t.deco.paper, THEMES_[id].deco.paper); const s = borrowed(JSON.parse(JSON.stringify(shown(t))), newTown()); assert.deepEqual(s.deco, t.deco); undo(t, b); assert.equal(JSON.stringify(t), was); }
});
test('all the new things can be bought, placed and kept', () => { for (const k of ['mirror', 'dresser', 'counter', 'bath', 'sink', 'fireplace', 'piano', 'bunk', 'tent', 'swing', 'neon', 'ivy'] as KindId[]) { const t = newTown(); t.coins = 99; t.parts.walls = true; const g = get(t, k, kind(k).wall ? -2.4 : 0, kind(k).wall ? -3 : 0.4); assert.equal(typeof g, 'object', k); assert.equal(mend(JSON.parse(JSON.stringify(t))).items.length, 1, k); } });
