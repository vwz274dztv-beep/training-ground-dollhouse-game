import assert from 'node:assert/strict';
import { test } from 'node:test';
import { arrest, choices, free, mendCrime, week, WEEKS } from '../src/world/crime.ts';
import { newTown } from '../src/world/town.ts';
const loot = { name: 'Skateboard', worth: 40, from: 'Mira' };
test('an arrest costs coins, trust and fans, and lying costs more', () => { const a = newTown(), b = newTown(); for (const t of [a, b]) { t.coins = 50; t.trust = 20; t.fans.n = 100; } const x = arrest(a, loot, false, false), y = arrest(b, loot, true, true); assert.deepEqual([x.fine, a.coins, a.fans.n], [10, 40, 80]); assert.equal(x.trust, 4); assert.equal(y.trust, 7); assert.ok(!a.bag.skate); });
test('nobody falls below zero', () => { const t = newTown(); arrest(t, loot, true, true); assert.deepEqual([t.coins, t.trust, t.fans.n], [0, 0, 0]); });
test('the door opens after four weeks, a month later, and a letter helps', () => { const t = newTown(); t.trust = 10; const day = t.fate.clock; arrest(t, loot, false, false); assert.equal(free(t), null); assert.ok(week(t, 'letter')); assert.ok(!week(t, 'letter')); for (let i = 1; i < WEEKS; i++) { assert.equal(choices(t).length, 3); assert.ok(!choices(t).includes('letter')); assert.ok(week(t, 'yard')); } assert.ok(!week(t, 'yard')); assert.equal(free(t)!.back, 2); assert.equal(t.trust, 8); assert.equal(t.fate.clock, day + 1); assert.equal(t.crime.cell, null); });
test('a broken save is mended', () => { assert.equal(mendCrime(null).cell, null); const c = mendCrime({ cell: { did: ['yard', 'x'], worth: 'a' }, n: -2 }); assert.deepEqual([c.cell!.did, c.cell!.worth, c.n], [['yard'], 0, 0]); });
