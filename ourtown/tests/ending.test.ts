import assert from 'node:assert/strict'; import { test } from 'node:test';
import { invited, LAST } from '../src/world/chapters.ts';
import { PEOPLE, PEOPLE_IDS } from '../src/world/choices.ts';
import { close, deeds, evening, guests, SEATS, tonight } from '../src/world/ending.ts';
import { mend, newTown } from '../src/world/town.ts';
const full = () => { const t = newTown(); t.chap = LAST; t.met = ['kit', 'lou', 'sami', 'mina', 'omar']; t.told = ['alone', 'cat', 'purse']; return t; };
test('nobody comes to an empty story, and only what happened is told', () => {
  const t = newTown(); assert.deepEqual(guests(t), []); assert.ok(!evening(t)); t.told = ['cat']; assert.deepEqual(guests(t).map((g) => g.id), ['mina']);
  for (const id of PEOPLE_IDS) for (let i = 0; i < PEOPLE[id].options.length; i++) { const u = newTown(); u.life[id] = { pick: i, at: 0, told: true }; const g = guests(u); assert.equal(g.length, 1); assert.ok(g[0].line.length < 120, g[0].line); }
  t.fans.hearts = { gus: { step: 1, from: 0 } }; assert.equal(guests(t).length, 1); t.fans.hearts.gus.step = 2; assert.equal(guests(t).length, 2);
});
test('one mistake is told, never first and never last', () => {
  const t = full(); for (const id of ['vera', 'nora', 'ivy']) t.life[id] = { pick: 1, at: 0, told: true }; t.safe = 2; t.fans.helps = 1; const l = tonight(t);
  assert.equal(l.length, SEATS); assert.equal(new Set(l.map((g) => g.id)).size, SEATS); const at = l.findIndex((g) => g.kind === 'learnt'); assert.equal(l.filter((g) => g.kind === 'learnt').length, 1); assert.ok(at > 0 && at < l.length - 1); assert.equal(deeds(t), 5);
});
test('the letter comes at the end of the last chapter, once, and never while somebody is down', () => {
  const t = full(); assert.ok(invited(t)); t.chap = 3; assert.ok(!invited(t) && invited(t, false)); t.chap = LAST; t.fate.low = true; assert.ok(!invited(t)); t.fate.low = false; const s = t.stars; assert.ok(close(t)); assert.ok(!close(t) && !invited(t)); assert.equal(t.stars, s + 3);
  assert.equal(mend(JSON.parse(JSON.stringify(t))).ended, true); const old = JSON.parse(JSON.stringify(full())); delete old.ended; assert.equal(mend(old).ended, false);
});
