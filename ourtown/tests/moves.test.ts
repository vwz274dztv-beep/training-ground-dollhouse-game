import assert from 'node:assert/strict';
import test from 'node:test';
import { LONG, motion, MOVES, shape, type Shape } from '../src/three/moves.ts';
import { read } from '../src/world/visit.ts';

const rest = (): Shape => ({ arms: [{ x: 0, z: 0, e: 0, f: 0 }, { x: 0, z: 0, e: 0, f: 0 }], lean: 0, twist: 0, tilt: 0, crouch: 0, nod: 0, look: 0, roll: 0 });
test('no elbow bends the wrong way, and nobody falls over', () => {
  for (const m of MOVES) for (let n = 0; n < 4; n++) for (let t = 0; t <= LONG[m]; t += 0.02) { const s = rest(); shape(m, t, s, n); for (const a of s.arms) { for (const v of Object.values(a)) assert.ok(Number.isFinite(v)); assert.ok(a.e <= 0.15 && a.e > -2.7, `${m} ${t} ${a.e}`); assert.ok(a.x < 0.7 && a.x > -2.6, `${m} ${t} ${a.x}`); } assert.ok(Math.abs(s.lean) < 0.7 && s.crouch >= 0 && s.crouch <= 1 && Math.abs(s.look) < 0.6); }
});
test('every move begins and ends quietly', () => { for (const m of MOVES) for (const t of [0, LONG[m]]) { const s = rest(); shape(m, t, s, 0); assert.ok(s.crouch < 0.2 && Math.abs(s.lean) < 0.15, `${m} at ${t}`); } });
test('words become moves', () => { for (const [w, m] of [['Nice to meet you!', 'shake'], ['Pick the tomatoes', 'pick'], ['Buy a pizza, 3 coins', 'eat'], ['Buy it for 5 coins', 'give'], ['No, thank you', 'no'], ['Yes, I will look', 'nod'], ['Why do you think so?', 'think'], ['Take the plane', null], ['Go in: Bank', null]] as const) assert.equal(motion(w), m, w); });
test('a friend sees what my hands do, and nonsense is left out', () => { const m = { k: 'at', x: 1, y: 0, z: 1, r: 0, pose: 'stand', walk: false, ride: 'suv' }; assert.deepEqual(read(JSON.stringify({ ...m, act: 'shake' })), { ...m, act: 'shake' }); assert.deepEqual(read(JSON.stringify({ ...m, act: 'explode' })), m); });
