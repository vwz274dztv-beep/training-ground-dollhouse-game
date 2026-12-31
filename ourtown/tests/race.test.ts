import assert from 'node:assert/strict';
import test from 'node:test';
import { finish, grid, grip, LAPS, LONG, mendRacing, spot, tick, boost, PADS, shots, TRACK, WIDE, type Input, type Race } from '../src/world/race.ts';
import { newTown } from '../src/world/town.ts';

const dice = (n: number) => () => { n = (n * 16807) % 2147483647; return n / 2147483647; };
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** Somebody who looks ahead, brakes before bends and uses the boost on straights. */
const good = (q: Race): Input => { if (shots(q) && Math.abs(spot(q.way + 12).bend) < 0.03) boost(q); const a = spot(q.way + 4 + q.v * 0.34), s = -wrap(Math.atan2(a.x - q.x, a.z - q.z) - q.ry) * 2.6; let b = 0; for (let d = 4; d < 14; d += 2) b = Math.max(b, Math.abs(spot(q.way + d).bend)); return { steer: Math.max(-1, Math.min(1, s)), brake: q.v > Math.sqrt((29 * grip(q.tyre, q.rain, q.way / LONG)) / Math.max(b, 0.01)) + 1 }; };
const lazy = (): Input => ({ steer: 0, brake: false });
/** A finger that turns late and never brakes. */
const wild = (q: Race): Input => { const a = spot(q.way + 2 + q.v * 0.2), s = -wrap(Math.atan2(a.x - q.x, a.z - q.z) - q.ry); if (shots(q)) boost(q); return { steer: Math.abs(s) < 0.12 ? 0 : Math.sign(s), brake: false }; };
function run(mode: Race['mode'], who: (q: Race) => Input, n: number, o: Partial<Parameters<typeof grid>[1]> = {}) { let sum = 0, wins = 0, time = 0, grass = 0; for (let i = 1; i <= n; i++) { const q = grid(mode, { tyre: 'hard', ...o }, dice(i * 977)); let k = 0; while (q.state !== 'end') { for (const e of tick(q, who(q), 1 / 60)) if (e === 'grass') grass++; if (k++ > 60 * 240) assert.fail(`never ends ${mode} ${JSON.stringify({ way: q.way, v: q.v, side: q.side })}`); } sum += q.place; wins += q.place === 1 ? 1 : 0; time += q.t; } return { place: sum / n, wins: wins / n, time: time / n, grass: grass / n }; }

test('the track closes, is wide enough and never touches itself', () => {
  assert.ok(LONG > 520 && LONG < 760, String(LONG)); for (let i = 0; i < TRACK.length; i += 4) for (let j = i + 40; j < TRACK.length - 40 + Math.min(i, 40); j += 4) { const d = Math.hypot(TRACK[i].x - TRACK[j].x, TRACK[i].z - TRACK[j].z); if (Math.min(j - i, TRACK.length - j + i) > 40) assert.ok(d > WIDE * 2 + 2, `${i} ${j} ${d}`); } assert.ok(Math.max(...TRACK.map((b) => Math.abs(b.bend))) < 0.13, String(Math.max(...TRACK.map((b) => Math.abs(b.bend)))));
});
test('a race can be won and lost, always ends, and gets harder', () => {
  const all = { 'easy, no hands': run('easy', lazy, 12), 'easy, wild': run('easy', wild, 12), 'easy, good': run('easy', good, 12), 'tricky, wild': run('tricky', wild, 12), 'tricky, good': run('tricky', good, 12), 'tricky top, good': run('tricky', good, 12, { up: 4 }) }; for (const [k, v] of Object.entries(all)) console.log(k, JSON.stringify(v));
  assert.ok(all['easy, wild'].wins > 0.5); assert.ok(all['easy, no hands'].place > all['easy, wild'].place, 'the boost must be worth it'); assert.ok(all['easy, no hands'].place > 1.5); assert.ok(all['tricky, good'].wins > 0.4); assert.ok(all['tricky, wild'].place > all['tricky, good'].place); assert.ok(all['tricky top, good'].place >= all['tricky, good'].place); for (const v of Object.values(all)) assert.ok(v.time > 35 && v.time < 110, String(v.time));
});
test('tyres are a real choice', () => {
  const dry = (['soft', 'hard', 'wet'] as const).map((tyre) => run('tricky', good, 6, { tyre }).time), wet = (['soft', 'hard', 'wet'] as const).map((tyre) => run('tricky', good, 6, { tyre, rain: true }).time); console.log('dry', dry, 'wet', wet); assert.ok(Math.abs(dry[0] - dry[1]) < 3 && dry[2] > dry[1]); assert.ok(wet[2] < wet[0] && wet[2] < wet[1]);
});
test('everybody is paid, and an old save gets the race', () => { const t = newTown(), c = t.coins; finish(t, 1, 21.34); assert.equal(t.racing.best, 21.3); assert.equal(t.racing.wins, 1); finish(t, 6, 30); assert.equal(t.racing.best, 21.3); assert.equal(t.coins, c + 13); assert.equal(mendRacing({ pair: 99 }).pair, 7); assert.equal(LAPS, 3); });
test('the boost works at once, three times, in a bend, too', () => {
  for (const mode of ['easy', 'tricky'] as const) for (const at of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85]) {
    const go = (use: boolean) => { const q = grid(mode, { help: true, alone: true, tyre: 'hard' }, dice(5)); while (q.way < at * LONG) tick(q, lazy(), 1 / 60); q.pads = PADS.map(() => 99); q.push = 0; q.boost = use ? 0.34 : 0; const from = q.way, v = q.v; if (use) { assert.ok(boost(q)); assert.ok(q.v >= v + 4); } let g = 0; for (let i = 0; i < 132; i++) if (tick(q, lazy(), 1 / 60).includes('grass')) g++; return { far: q.way - from, g }; };
    const a = go(false), b = go(true); assert.ok(b.far > a.far * 1.04, `${mode} at ${at}: ${a.far} and ${b.far}`); assert.equal(b.g, 0);
  }
  const q = grid('easy', { tyre: 'hard' }, dice(3)); assert.ok(!boost(q), 'not at the red lights'); while (q.state === 'lights') tick(q, lazy(), 1 / 60); let n = 0; for (let i = 0; i < 60 * 7; i++) { if (boost(q)) n++; tick(q, lazy(), 1 / 60); } assert.ok(n >= 3, String(n));
});
test('with driving help no finger can lose the road, and the arrows change the lane', () => {
  for (const s of [-1, 0, 1]) { const q = grid('tricky', { alone: true, help: true, tyre: 'hard' }, dice(4)); let far = 0; for (let i = 0; i < 60 * 40; i++) { tick(q, { steer: s, brake: false }, 1 / 60); far = Math.max(far, Math.abs(q.side)); } assert.ok(far <= WIDE + 0.5, `${s}: ${far}`); if (s) assert.equal(Math.sign(q.side), s); assert.ok(q.way > LONG); }
});
