import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bend, Legs, type Way } from '../src/legs.ts';

const DT = 1 / 120, run = (l: Legs, v: number, s: number) => { for (let t = 0; t < s; t += DT) l.tick(DT, v); };
test('a paw that stands does not slide over the ground, at any speed and for any size', () => {
  for (const way of ['four', 'plod', 'hop', 'two'] as Way[]) for (const leg of [0.1, 0.28, 0.44, 0.8, 1.05]) for (const v of [0.4, 0.8, 1.5, 3, 5.2, 9]) {
    const l = new Legs(leg, way); run(l, v, 2); let body = 0, slid = 0, seen = 0; const was: (number | null)[] = [null, null, null, null];
    for (let i = 0; i < 360; i++) { l.tick(DT, v); body += v * DT; l.feet.forEach((f, n) => { const at = body + f.z; if (f.down && was[n] !== null) { slid = Math.max(slid, Math.abs(at - was[n]!)); seen++; } was[n] = f.down ? at : null; }); }
    assert.ok(seen > 0, `${way} ${leg} ${v}: no paw ever stood`); assert.ok(slid < 0.004, `${way} ${leg} ${v}: slid ${slid}`);
  }
});
test('a dog walks slowly, trots faster and gallops when you run', () => {
  const gait = (v: number, leg = 0.44) => { const l = new Legs(leg); run(l, v, 3); return Math.round(l.gait); };
  assert.equal(gait(1), 0); assert.equal(gait(2.4), 1); assert.equal(gait(5.2), 2); assert.equal(gait(2, 1.05), 0, 'long legs still walk'); assert.equal(gait(2, 0.1), 2, 'short legs already run');
});
test('no flicker between two gaits, and it stands still in the end', () => {
  const l = new Legs(0.44); run(l, 5.2, 2); let turns = 0, was = l.gait; for (let i = 0; i < 600; i++) { l.tick(DT, 3.1 + Math.sin(i / 7) * 0.12); if (Math.abs(l.gait - was) > 1e-6) turns++; was = l.gait; } assert.ok(turns < 40);
  run(l, 0, 2); for (const f of l.feet) { assert.equal(Math.abs(f.z), 0); assert.equal(Math.abs(f.y), 0); } assert.equal(Math.abs(l.up), 0);
});
test('a walk always has a paw on the ground, a gallop flies for a moment', () => {
  const least = (v: number) => { const l = new Legs(0.44); run(l, v, 2); let n = 9; for (let i = 0; i < 400; i++) { l.tick(DT, v); n = Math.min(n, l.feet.filter((f) => f.down).length); } return n; };
  assert.ok(least(1) >= 2); assert.equal(least(5.2), 0);
});
test('thigh and shin reach the paw, and the knee points the right way', () => {
  for (const knee of [1, -1] as const) for (const [z, y] of [[0, -0.9], [0.4, -0.8], [-0.5, -0.7], [0.1, -0.5]]) { const [a, b] = bend(z, y, 1, knee), kz = -Math.sin(a) / 2, ky = -Math.cos(a) / 2; assert.ok(Math.abs(kz - Math.sin(a + b) / 2 - z) < 1e-6 && Math.abs(ky - Math.cos(a + b) / 2 - y) < 1e-6); assert.ok(Math.sign(kz - z / 2) === knee, `${knee} ${z} ${y}`); }
});
test('an animal of yours runs beside you, not behind, and stops when you stop', async () => {
  const { Gait } = await import('../src/gait.ts'), T = await import('../src/world/town.ts'), t = T.newTown(), g = new Gait(), dt = 1 / 60; let x = 20; const z = 6; g.put(x - 0.3, z + 1.3, 1.57);
  const go = (v: number, s: number) => { for (let i = 0; i < s * 60; i++) { x += v * dt; g.go(t, x - 0.3, z + 1.3, dt, { max: 13, look: 1.57, me: { x, z }, room: 0.85, beside: true }); } };
  go(5.2, 2); assert.ok(Math.abs(g.x - (x - 0.3)) < 0.35, `behind by ${x - 0.3 - g.x}`); assert.ok(Math.abs(g.v - 5.2) < 0.4); go(0, 1.5); assert.ok(Math.abs(g.x - (x - 0.3)) < 0.3 && g.v < 0.15);
});
