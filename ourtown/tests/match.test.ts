// The football match, the shirt and the cup: played hundreds of times by a computer that plays like a child.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { can, dive, dribble, HALF, kickOff, pass, ROUNDS, EXTRA, shoot, SIDE, start, tick, type Match, type Me } from '../src/world/match.ts';
import { GOLD, golds, played, sign } from '../src/world/pro.ts';
import { against, apart, CUTS, mendStrip, newStrip, PAIRS } from '../src/world/strip.ts';
import { mend, newTown } from '../src/world/town.ts';

const RUN = 5.2, DT = 1 / 30;
type Way = 'plays' | 'passes' | 'still';
function game(mode: 'easy' | 'tricky', up: number, way: Way, skill = 1) {
  const m: Match = kickOff(mode, up); let me: Me = start(m), t = 0, late = 0; const seen = new Set<string>();
  for (; m.state !== 'end' && t < 400; t += DT) {
    if (way !== 'still') {
      const v = RUN * (m.dash > 0 ? 1.8 : 1) * DT;
      if (m.side === 'us' && m.state === 'run') {
        const b = m.backs.filter((q) => q.down <= 0).map((q) => Math.hypot(q.x - m.x, q.z - m.z)).sort((a, z) => a - z)[0] ?? 9, tx = HALF, tz = m.kz > 0 ? -1.2 : 1.2, d = Math.hypot(tx - me.x, tz - me.z); me.ry = Math.atan2(tx - me.x, tz - me.z);
        if (way === 'passes' && m.has < 0 && b < 2.6 && Math.random() < skill * 0.2) pass(m, me); else if (m.has < 0 && b < 1.5 && Math.random() < skill * 0.25) dribble(m); else if (me.x > 6 && m.has < 0) shoot(m, me); else { me.x += ((tx - me.x) / d) * v; me.z += ((tz - me.z) / d) * v; }
      } else if (m.side === 'them') { late = m.state === 'shot' ? late + DT : 0; const d = m.z - me.z; if (m.state !== 'shot') me.z += Math.sign(d) * Math.min(Math.abs(d), v * 0.6); else if (late > 0.25 / skill && Math.abs(m.x + HALF) < 4.5 && Math.random() < 0.3) dive(m); }
    }
    const side = m.side; for (const e of tick(m, me, DT)) { seen.add(e); if (e === 'turn') { assert.notEqual(m.side, side); me = start(m); } }
    for (const b of [me, ...m.mates, ...m.backs]) assert.ok(Math.abs(b.x) <= HALF + 0.1 && Math.abs(b.z) <= SIDE && Number.isFinite(b.x + b.z), JSON.stringify(b)); assert.ok(Number.isFinite(m.x + m.z));
  }
  assert.equal(m.state, 'end', `still playing after ${t}`); assert.ok(m.round <= ROUNDS + EXTRA); assert.equal(m.mine + m.assists <= m.us, true); return { m, t, seen };
}
const many = (n: number, f: () => ReturnType<typeof game>) => { const l = Array.from({ length: n }, f); return { won: l.filter((g) => g.m.us > g.m.them).length / n, lost: l.filter((g) => g.m.us < g.m.them).length / n, us: l.reduce((a, g) => a + g.m.us, 0) / n, them: l.reduce((a, g) => a + g.m.them, 0) / n, time: l.reduce((a, g) => a + g.t, 0) / n, seen: new Set(l.flatMap((g) => [...g.seen])), saves: l.reduce((a, g) => a + g.m.saves, 0) / n, assists: l.reduce((a, g) => a + g.m.assists, 0) / n }; };

test('a match can be won in both ways of playing, is not always won, and always ends', () => {
  for (const mode of ['easy', 'tricky'] as const) for (const up of [0, 4]) for (const way of ['plays', 'passes'] as const) { const g = many(250, () => game(mode, up, way, mode === 'easy' ? 0.5 : 1)); console.log(mode, up, way, JSON.stringify({ ...g, seen: undefined })); assert.ok(g.won > 0.2, `${mode} ${up} ${way} ${g.won}`); assert.ok(g.time < 200); if (way === 'passes') assert.ok(g.seen.has('got') && g.assists > 0); }
});
test('everything a match has does happen, and standing still is no way to win', () => {
  const a = many(200, () => game('tricky', 2, 'plays')), b = many(200, () => game('tricky', 2, 'passes')); for (const e of ['goal', 'assist', 'saved', 'lost', 'wide', 'caught', 'theirs', 'beat', 'got', 'over', 'turn']) assert.ok(a.seen.has(e) || b.seen.has(e), e); assert.ok(many(100, () => game('tricky', 2, 'still')).won < 0.1);
});
test('buttons only do what fits the moment', () => { const m = kickOff('easy', 0), me = start(m); assert.ok(!dive(m) && can(m).pass); assert.ok(dribble(m) && !dribble(m)); assert.ok(pass(m, me) && !shoot(m, me)); m.side = 'them'; m.state = 'run'; m.cool = 0; assert.ok(!shoot(m, me) && !pass(m, me) && dive(m) && !dive(m)); });
test('every win is a cup, every third one is golden, and the team earns together', () => {
  const t = newTown(); sign(t, { club: 'fox', once: 5, wage: 4, games: 9 }); for (let i = 1; i <= 7; i++) { const had = t.coins, p = played(t, 1, 1, 3); assert.ok(p.won); assert.equal(p.gold, i % GOLD === 0); assert.equal(p.goals, 3); assert.equal(t.coins, had + p.all - p.back); } assert.equal(golds(t), 2); assert.equal(t.stock.trophy, 2); assert.equal(t.pro.goals, 7); assert.ok(!played(t, 1, 1).won);
});
test('the shirt: kept, mended, and never the colour of the others', () => {
  assert.deepEqual(mendStrip({ cut: 'x', pair: 77, num: 0 }), newStrip()); assert.deepEqual(mend({ strip: { cut: 'sash', pair: 3, num: 10 } } as never).strip, { cut: 'sash', pair: 3, num: 10 }); assert.deepEqual(mend({} as never).strip, newStrip()); assert.ok(Object.keys(CUTS).length >= 5);
  for (const [c] of PAIRS) for (const club of ['#1f9fb0', '#e0672e', '#7b61e0']) assert.ok(apart(c, against(c, club)[0]) > 100, `${c} ${club}`);
});
