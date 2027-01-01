import assert from 'node:assert/strict';
import { test } from 'node:test';
import { back, become, bring, centre, middle, MOST, NAMES, newPalace, onTop, paint, put, slotAt, snap, store, surprise, thing, turn, wetIn, whole } from '../src/world/palace.ts';
import { buy, painted, PLOTS, sell } from '../src/world/estate.ts';
import { near, open, route, VILLA } from '../src/world/streets.ts';
import { KINDS, mend, newTown, type KindId, type Town } from '../src/world/town.ts';
import { BIG, borrowed, shown } from '../src/world/visit.ts';

const rich = () => { const t = newTown(); t.coins = 5000; t.villa = true; return t; };
const all = Object.keys(KINDS) as KindId[], count = (t: Town) => t.palace.things.length + Object.values(t.stock).reduce((a, b) => a + (b ?? 0), 0);
let seed = 7; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);

test('an empty villa is walkable, room by room, and through the gate', () => {
  const t = rich(); for (let i = 0; i < 6; i++) { assert.ok(route(t, [340, 428], [middle(i), 409.8]).length, `room ${i}`); assert.equal(slotAt(middle(i), 407), i); }
  t.villa = false; assert.ok(!open(t, 320, 412), 'somebody else\'s garden');
});
test('things cost coins once, live in one cupboard, and never vanish', () => {
  const t = rich(); t.coins = 10; const sofa = bring(t, 'sofa', middle(0), 409); assert.ok(typeof sofa === 'object'); assert.equal(t.coins, 2); assert.equal(bring(t, 'bed', middle(0), 409), 'coins');
  store(t, sofa.id); assert.equal(t.stock.sofa, 1); assert.equal(t.coins, 2); assert.ok(typeof bring(t, 'sofa', 322, 412) === 'object'); assert.equal(t.coins, 2); assert.equal(t.stock.sofa, 0);
});
test('small things ride on tables, turn with them, and step down when the table goes', () => {
  const t = rich(), desk = bring(t, 'desk', middle(3), 405.5), cup = bring(t, 'trophy', middle(3), 405.5); assert.ok(typeof desk === 'object' && typeof cup === 'object'); assert.equal(cup.on, desk.id);
  put(t.palace, desk.id, middle(3), 409.8); assert.ok(Math.hypot(cup.x - desk.x, cup.z - desk.z) < 1); turn(t.palace, desk.id); assert.equal(onTop(t.palace, desk.id).length, 1); store(t, desk.id); assert.ok(!cup.on && thing(t.palace, cup.id));
});
test('rooms change places, and what does not fit waits in the cupboard', () => {
  const t = rich(); assert.equal(become(t, 0, 'bowl'), 0); assert.equal(t.palace.rooms[5].is, 'bed'); assert.equal(centre(t.palace, 'bowl'), middle(0)); become(t, 1, 'bed'); assert.equal(t.palace.rooms.filter((r) => r.is === 'bed').length, 2);
  become(t, 2, 'free'); assert.equal(centre(t.palace, 'kitchen'), null); for (let i = 0; i < 40; i++) bring(t, 'chair', middle(2) - 2 + (i % 8) * 0.7, 404 + Math.floor(i / 8)); const n = count(t); become(t, 2, 'kitchen'); assert.equal(count(t), n);
});
test('whatever is built, nobody is walled in and a save comes back the same', () => {
  for (let run = 0; run < 25; run++) {
    const t = rich(); for (let n = 0; n < 60; n++) {
      const r = rnd(); if (r < 0.6) bring(t, all[Math.floor(rnd() * all.length)], VILLA.x0 + rnd() * 38, 403 + rnd() * 22); else { const i = t.palace.things[Math.floor(rnd() * t.palace.things.length)]; if (!i) continue; const before = count(t); if (r < 0.72) turn(t.palace, i.id); else if (r < 0.84) put(t.palace, i.id, VILLA.x0 + rnd() * 38, 403 + rnd() * 22); else if (r < 0.9) store(t, i.id); else if (r < 0.96) become(t, Math.floor(rnd() * 6), (['bed', 'bath', 'kitchen', 'cinema', 'dance', 'bowl', 'free'] as const)[Math.floor(rnd() * 7)]); else surprise(t.palace, rnd); assert.equal(count(t), before); }
    }
    const [x, z] = near(t, middle(run % 6), 407); assert.ok(open(t, x, z)); const once = mend(structuredClone(t)), twice = mend(structuredClone(once)); assert.deepEqual(twice.palace, once.palace); assert.equal(count(once), count(t));
    for (const o of once.palace.things) { assert.ok(o.x > 305 && o.x < 347 && o.z > 403 && o.z < 426, `${o.kind} ${o.x},${o.z}`); if (o.on) assert.ok(thing(once.palace, o.on)); }
  }
});
test('looks: one tap, back again, and nothing but known words', () => {
  const t = rich(), s = snap(t.palace); whole(t.palace, 'candy'); paint(t.palace, 0, 'space'); assert.notEqual(snap(t.palace), s); back(t, s); assert.equal(snap(t.palace), s);
  const bad = mend({ ...newTown(), villa: true, palace: { rooms: [{ is: 'bed' }, { is: 'bed', wall: 'red' }, null, 1, 'x', { is: '__proto__' }], out: { name: 99, style: 'constructor', extras: ['x', 'lamps'], beds: '<b>' }, things: [{ kind: 'nope' }, null, { kind: 'sofa', x: 'a' }] } as never }).palace;
  assert.equal(bad.rooms.filter((r) => r.is === 'bed').length, 2); assert.equal(NAMES[bad.out.name], ''); assert.equal(bad.out.style, 'terrace'); assert.deepEqual(bad.out.extras, ['lamps']); assert.equal(bad.out.beds, 'mix'); assert.deepEqual(mend({ ...newTown(), palace: undefined }).palace, newPalace());
});
test('every pool has water at the slide, at the board and in the middle', () => { const p = newPalace(); for (const s of ['long', 'oval', 'bean'] as const) { p.out.pool = s; for (const x of [315.6, 322, 326.8]) assert.ok(wetIn(p, x, 419.7), `${s} ${x}`); } });
test('a friend sees the design, and a full villa still fits into one message', () => {
  const t = rich(); for (let i = 0; i < 300 && t.palace.things.length < MOST; i++) bring(t, all[i % all.length], VILLA.x0 + rnd() * 38, 403 + rnd() * 22); whole(t.palace, 'palace'); const s = JSON.stringify(shown(t)); assert.ok(s.length < BIG / 2, `${s.length}`);
  const seen = borrowed(JSON.parse(s), newTown()); assert.ok(seen.villa); assert.equal(seen.palace.things.length, t.palace.things.length); assert.equal(seen.palace.out.style, 'castle'); t.villa = false; assert.ok(!('palace' in shown(t)));
});
test('a bought villa can be painted anew, and a sold one looks as before', () => {
  const t = rich(); t.jobs = 9; t.fate.low = false as never; const p = PLOTS.find((q) => q.price)!; assert.ok(buy(t, p.id)); t.estate.look[p.id] = { style: 'glass', wall: '#ffd1dc', roof: '#7b61e0' }; assert.equal(painted(t.estate, p).style, 'glass');
  const m = mend(structuredClone(t)); assert.deepEqual(m.estate.look, t.estate.look); m.estate.look[p.id].wall = 'x'; assert.deepEqual(mend(structuredClone(m)).estate.look, {}); sell(t, p.id); assert.deepEqual(painted(t.estate, p), p);
});
