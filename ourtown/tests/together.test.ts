import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FUN, open, PITCH } from '../src/world/streets.ts';
import { aim, centre, GOALS, heir, kick, mendAlbum, newBall, newer, pads, PLACES, readSong, roll, scored, seat, sits, songAt, spot, teams, turn, type Ball } from '../src/world/together.ts';
import { newTown } from '../src/world/town.ts';
import { TUNES } from '../src/world/tunes.ts';
import { allowed, read } from '../src/world/visit.ts';

const rand = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
test('four iPads on a slow network always end with the same ball and the same score', () => {
  for (let run = 0; run < 60; run++) {
    const r = rand(run + 1), balls = [0, 5, 2, 7].map(() => newBall()), ids = [0, 5, 2, 7], line: { at: number; to: number; b: Ball }[] = [], sent = new Map<string, number>(); let now = 0;
    // each line between two iPads keeps the order, as the room does
    const send = (i: number) => ids.forEach((_, j) => { if (j === i) return; const key = `${i}${j}`, at = Math.max(sent.get(key) ?? 0, now + 0.03 + r() * 0.4); sent.set(key, at); line.push({ at, to: j, b: { ...balls[i] } }); });
    const step = (kicks: boolean) => { now += 0.05; line.sort((a, b) => a.at - b.at); while (line.length && line[0].at <= now) { const m = line.shift()!; if (newer(m.b, balls[m.to])) balls[m.to] = { ...m.b }; }
      balls.forEach((b, i) => { const goal = roll(b, 0.05); if (goal && b.by === ids[i] && b.a < GOALS && b.b < GOALS) { scored(b, ids[i], true); send(i); } else if (b.goal && b.by === ids[i] && kicks && r() < 0.1) { centre(b, ids[i]); send(i); } else if (kicks && !b.goal && r() < 0.12) { kick(b, ids[i], r() - 0.5, (r() - 0.5) * 0.4, 13); send(i); } }); };
    for (let k = 0; k < 400; k++) step(true); for (let k = 0; k < 60; k++) step(false); balls.forEach((b, i) => { if (b.by === ids[i]) send(i); }); for (let k = 0; k < 20; k++) step(false);
    const key = (b: Ball) => [b.n, b.by, b.a, b.b, b.goal].join(); assert.equal(new Set(balls.map(key)).size, 1, balls.map(key).join(' | ')); for (const b of balls) assert.ok(Math.hypot(b.x - balls[0].x, b.z - balls[0].z) < 1.5);
  }
});
test('the ball stays on the pitch, and a goal belongs to the right team', () => {
  for (let i = 0; i < 300; i++) { const b = newBall(), r = rand(i + 9); kick(b, 1, r() - 0.5, r() - 0.5, 13); for (let k = 0; k < 200; k++) if (roll(b, 0.016)) { scored(b, 1, true); assert.equal(b.goal === 1 ? b.a : b.b, 1); break; } assert.ok(Math.abs(b.x - PITCH.x) < PITCH.w + 0.4 && Math.abs(b.z - PITCH.z) <= PITCH.d); }
  const b = newBall(4, 6); assert.ok(heir(b, [0, 5], 0)); assert.ok(!heir(b, [0, 5], 5)); assert.ok(!heir(b, [0, 6], 0));
});
test('teams are fair, and a kick finds a friend or the goal', () => {
  for (let i = 0; i < 50; i++) for (const ids of [[0, 1], [0, 1, 2], [0, 1, 2, 3]]) { const [a, b] = teams(ids, rand(i + 1)); assert.deepEqual([...a, ...b].sort(), ids); assert.ok(a.length - b.length < 2 && b.length > 0); }
  const b = newBall(), east = Math.PI / 2; assert.equal(aim(b, east, 1, [], false).goal, true); assert.equal(aim(b, -east, 1, [], true).goal, false); assert.equal(aim(b, 0, 1, [{ id: 3, x: b.x, z: b.z + 3 }], true).to, 3); assert.equal(aim(b, east, 0, [{ id: 3, x: b.x + 3, z: b.z }], true).to, null);
  for (const from of [[20, 26], [22, 31], [29, 25]]) { const q = { ...newBall(), x: from[0], z: from[1] }, k = aim(q, east, 1, [], true); assert.ok(k.goal); kick(q, 1, k.dx, k.dz, k.power); let hit = false; for (let i = 0; i < 300 && !hit; i++) hit = roll(q, 0.016); assert.ok(hit, String(from)); }
});
test('a song goes around the fire, and everybody has a place', () => {
  TUNES.forEach((q, s) => { assert.ok(pads(s).length <= 8); for (let at = 0; at <= q.keys.length; at++) assert.deepEqual(readSong(songAt(s, at)), { song: s, at }); }); assert.equal(readSong(5), null); assert.equal(readSong(9900), null);
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6].map((i) => turn(i, [7, 0, 5])), [0, 0, 5, 5, 7, 7, 0]); assert.equal(new Set([0, 1, 2, 3].map((i) => seat(i).join())).size, 4); for (let i = 0; i < 4; i++) { assert.ok(sits(...seat(i))); assert.ok(open(newTown(), ...seat(i))); } assert.ok(!sits(FUN.fire[0] + 4, FUN.fire[1]));
});
test('nobody stands in a wall for the picture, and the album is clean', () => {
  PLACES.forEach((p, k) => { for (const n of [2, 3, 4]) for (let i = 0; i < n; i++) assert.ok(open(newTown(), ...spot(k, i, n)), `${p.name} ${i} of ${n}`); });
  const src = 'data:image/jpeg;base64,abc='; assert.equal(mendAlbum([{ src }, { src: 'http://x' }, null, 4]).length, 1); assert.equal(mendAlbum(Array.from({ length: 40 }, () => ({ src }))).length, 40); assert.equal(mendAlbum(Array.from({ length: 41 }, (_, i) => ({ src, at: i + 1, fav: i === 0 })))[0].at, 1, 'a heart stays'); assert.deepEqual(mendAlbum('x'), []);
});
test('odd balls, teams and treats are not used', () => {
  const b = { k: 'ball', ...newBall(3) }; assert.ok(read(JSON.stringify(b))); assert.equal(read(JSON.stringify({ ...b, x: 'a' })), null); const far = read(JSON.stringify({ ...b, x: 900, a: 77, goal: 9, word: 'hi' })); assert.ok(far?.k === 'ball' && far.x === 33 && far.a === GOALS && far.goal === 0 && !('word' in far));
  assert.deepEqual(read('{"k":"team","a":[1,"x",2.5,-1],"b":"no"}'), { k: 'team', a: [1], b: [] }); assert.equal(read('{"k":"treat","who":"me","brown":2}'), null); for (const k of ['ball', 'team', 'treat']) assert.ok(allowed(k, false, true) && allowed(k, true, true) && !allowed(k, false, false));
});
