import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FUN, open } from '../src/world/streets.ts';
import { Evening, GIFTS, HIDES, hides, join, newPart, pack, taleNote, unpack, type Part } from '../src/world/tale.ts';
import { newTown } from '../src/world/town.ts';
import { GAMES, read } from '../src/world/visit.ts';

const rand = (s: number) => () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
test('every hiding place can be reached, and no two lanterns lie together', () => {
  const t = newTown(); t.hall.built.push('fountain'); for (const h of HIDES) { assert.ok(open(t, ...h.at), h.clue); assert.ok(h.riddle !== h.clue); for (const q of HIDES) if (q !== h) assert.ok(Math.hypot(h.at[0] - q.at[0], h.at[1] - q.at[1]) > 5, h.clue); assert.ok(Math.hypot(h.at[0] - FUN.fire[0], h.at[1] - FUN.fire[1]) > 6); }
  for (let s = 0; s < 500; s++) { const l = hides(s); assert.equal(new Set(l).size, 4); assert.deepEqual(l, hides(s)); }
  assert.equal(new Set(Array.from({ length: 200 }, (_, s) => hides(s)[0])).size, HIDES.length, 'every place is used');
});
test('what a child has done travels in one number, and is never undone', () => {
  for (let n = 0; n < 2048; n++) { const p = unpack(n); assert.deepEqual(unpack(pack(p)), p); assert.ok(p.word <= GIFTS.length); assert.deepEqual(join(p, newPart()), p); }
  const m = read(JSON.stringify({ k: 'game', game: 'tale', s: 'step', n: 2047, f: 5 })); assert.ok(m?.k === 'game' && m.n === 2047); assert.ok(GAMES.includes('tale'));
});
/** Does one thing that this child can do right now. Says whether there was one. */
function act(e: Evening, me: number, r: () => number): Partial<Part> | null {
  const p = e.part(me), to = e.next(me);
  if (e.phase === 'seek') { if (!e.shown(to)) return { shown: p.shown | (1 << (to % 4)) }; if (e.shown(me) && !p.found) return { found: true }; if (p.found && !p.sat) return { sat: true }; return null; }
  if (e.phase === 'pass') return e.holder === me ? { gave: true } : null; if (e.phase === 'word') return p.word ? null : { word: 1 + Math.floor(r() * GIFTS.length) }; if (e.phase === 'tale') return p.up ? null : { up: true }; return null;
}
test('on slow networks, and when somebody goes home, the evening always reaches the sky', () => {
  for (let run = 0; run < 300; run++) {
    const r = rand(run + 1), ids = [0, 5, 2, 7].slice(0, 2 + (run % 3)), pads = ids.map((id) => ({ id, e: new Evening(ids, run), line: [] as (() => void)[] })), here = new Set(ids); let gone = run % 4 ? -1 : 20 + Math.floor(r() * 40);
    // The room keeps one order for everybody, but each iPad reads as slowly as it likes.
    const tell = (from: number, f: (e: Evening) => void) => pads.forEach((q) => { if (q.id !== from && here.has(q.id)) q.line.push(() => f(q.e)); });
    for (let k = 0; k < 3000; k++) {
      const q = pads[Math.floor(r() * pads.length)]; if (!here.has(q.id)) continue; if (q.line.length && r() < 0.6) { q.line.shift()!(); continue; }
      if (gone-- === 0 && here.size > 2) { here.delete(q.id); tell(q.id, (e) => e.leave(q.id)); continue; }
      const a = act(q.e, q.id, r); if (a && r() < 0.5) { q.e.hear(q.id, pack({ ...q.e.part(q.id), ...a })); const n = pack(q.e.part(q.id)); tell(q.id, (e) => e.hear(q.id, n)); }
    }
    const left = pads.filter((q) => here.has(q.id)); for (const q of left) while (q.line.length) q.line.shift()!();
    for (const q of left) { assert.equal(q.e.phase, 'sky', `run ${run}: ${q.id} waits for ${q.e.waits}`); assert.deepEqual(q.e.tale(String), left[0].e.tale(String)); assert.equal(q.e.tale(String).length, here.size + 2); }
  }
});
test('nobody can do it alone: without one child nothing goes on', () => {
  for (const quiet of [0, 5, 2, 7]) { const e = new Evening([0, 5, 2, 7], 3), r = rand(4); for (let k = 0; k < 200; k++) for (const me of e.ring) if (me !== quiet) { const a = act(e, me, r); if (a) e.hear(me, pack({ ...e.part(me), ...a })); } assert.equal(e.phase, 'seek'); assert.ok(e.waits.includes(quiet)); assert.equal(e.shown(e.next(quiet)), false); }
});
test('the flame goes around once, and the same gift is told in two ways', () => {
  const e = new Evening([7, 0, 5], 1); for (const i of e.ring) e.hear(i, pack({ ...newPart(), found: true, sat: true })); assert.equal(e.phase, 'pass'); assert.deepEqual(e.ring.map((i) => e.lit(i)), [true, false, false]);
  e.hear(0, pack({ ...newPart(), gave: true })); assert.equal(e.holder, 5); assert.deepEqual(e.ring.map((i) => e.lit(i)), [true, true, false]); e.leave(5); assert.equal(e.holder, 7); assert.ok(e.lit(7)); e.hear(7, 64); assert.equal(e.phase, 'word'); e.hear(0, 2 << 7); e.hear(7, 2 << 7); const l = e.tale((i) => `N${i}`); assert.ok(l[1].includes('N0') && l[2].includes('N7') && l[1].replace('N0', '') !== l[2].replace('N7', '')); assert.ok(!l.join().includes('{}'));
  assert.ok(taleNote(99999, 1, true).seconds <= 1800);
});
