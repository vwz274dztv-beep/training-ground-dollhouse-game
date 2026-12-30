import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adjust, ask, BAKES, check, hint, mendShift, ROOM, step, type Bake } from '../src/world/bakery.ts';
import { covered, build, get, itemAt, kind, KINDS, LEFT, mend, newTown, PARTS, put, right, seat, span, stand, store, turn, Z, type KindId, type PartId, type Town } from '../src/world/town.ts';

for (const mode of ['easy', 'tricky'] as const) test(`every ${mode} order can be packed, and hints lead there from a muddle`, () => {
  for (let level = 0; level < 4; level++) for (let i = 0; i < 400; i++) {
    const o = ask(mode, level);
    assert.ok(o.total <= ROOM && Object.values(o.want).every((n) => Number.isInteger(n) && n > 0), JSON.stringify(o));
    assert.ok(o.line.length < 80, o.line);
    const box: Bake[] = Array.from({ length: i % 5 }, () => BAKES[Math.floor(Math.random() * 4)]);
    let n = 0;
    for (;;) {
      const c = check(o, box, mode);
      const h = { ...o }; hint(h, box, mode);
      assert.ok(h.line && !/undefined|NaN/.test(h.line + c.line), h.line);
      const s = step(o, box);
      if (s.put) box.push(s.put); else if (s.out !== undefined) box.splice(s.out, 1); else { assert.ok(c.ok, JSON.stringify([o, box])); break; }
      assert.ok(++n < 40);
    }
  }
});
test('orders get harder after smooth ones and easier after a struggle', () => {
  const s = { level: 1, smooth: 0 }, o = ask('easy', 1);
  adjust(s, o); adjust(s, o); assert.equal(s.level, 2);
  adjust(s, { ...o, tries: 3 }); assert.equal(s.level, 1);
  assert.equal(mendShift({ served: 1, box: ['bun', 'sock' as Bake], order: o }, 'easy', 0).box.length, 1);
  assert.equal(mendShift(undefined, 'easy', 0).served, 0);
});

function sound(t: Town) {
  for (const i of t.items) {
    const k = kind(i.kind), [w, d] = span(i);
    if (k.wall) { assert.ok(i.turn < 2 && (i.turn ? i.x === LEFT : i.z === -Z)); continue; }
    assert.ok(i.x - w / 2 >= LEFT - 0.01 && i.x + w / 2 <= right(t) + 0.01 && i.z - d / 2 >= -Z - 0.01 && i.z + d / 2 <= Z + 0.01, `${i.kind} is outside ${JSON.stringify(i)}`);
    if (i.on) assert.ok(itemAt(t, i.on), 'stands on nothing');
    if (!k.small && !k.flat) for (const o of t.items) if (o.id !== i.id && !kind(o.kind).small && !kind(o.kind).flat && !kind(o.kind).wall) {
      const [ow, od] = span(o);
      assert.ok(Math.abs(o.x - i.x) >= (w + ow) / 2 - 0.02 || Math.abs(o.z - i.z) >= (d + od) / 2 - 0.02, `${i.kind} and ${o.kind} overlap`);
    }
  }
  for (const p of Object.values(t.people)) if (p.seat) assert.ok(seat(t, p.seat));
  for (const i of t.items) if (kind(i.kind).small && !i.on) assert.ok(!covered(t, i.x, i.z, 0), `${i.kind} is hidden`);
  for (const p of Object.values(t.people)) if (!p.seat) assert.ok(!covered(t, p.x, p.z, 0) && p.x <= right(t), `someone is hidden ${JSON.stringify([p, t.items.filter((i) => Math.hypot(i.x - p.x, i.z - p.z) < 2), !!t.parts.big])}`);
  const seats = Object.values(t.people).filter((p) => p.seat).map((p) => p.seat!.join());
  assert.equal(new Set(seats).size, seats.length, 'two people on one seat');
}
test('a wild hour of decorating: nothing overlaps, floats, gets lost or costs twice', () => {
  const ids = Object.keys(KINDS) as KindId[], r = (a: number, b: number) => a + Math.random() * (b - a);
  for (let g = 0; g < 40; g++) {
    const t = newTown(); t.coins = 400;
    let owned = 0;
    for (let n = 0; n < 150; n++) {
      const i = t.items[Math.floor(Math.random() * t.items.length)], what = Math.random();
      if (what < 0.3) {
        const k = ids[Math.floor(Math.random() * ids.length)], coins = t.coins, kept = t.stock[k] ?? 0, got = get(t, k, r(-5, 9), r(-4, 4));
        if (typeof got === 'string') assert.equal(t.coins, coins); else { assert.equal(t.coins, coins - (kept ? 0 : KINDS[k].price)); if (!kept) owned++; }
      } else if (what < 0.34) build(t, (Object.keys(PARTS) as PartId[])[Math.floor(Math.random() * 5)]);
      else if (what < 0.5) stand(t, (['me', 'bo', 'nana'] as const)[n % 3], r(-5, 9), r(-4, 6));
      else if (i && what < 0.75) put(t, i.id, r(-9, 12), r(-9, 9));
      else if (i && what < 0.92) turn(t, i.id);
      else if (i) store(t, i.id);
      sound(t);
      assert.equal(t.items.length + Object.values(t.stock).reduce((a, b) => a + b, 0), owned);
      assert.ok(t.coins >= 0);
    }
    const back = mend(JSON.parse(JSON.stringify(t)));
    sound(back);
    assert.equal(back.items.length + Object.values(back.stock).reduce((a, b) => a + b, 0), owned, 'saving keeps everything');
  }
});
test('a broken save still opens', () => {
  for (const bad of [undefined, {}, { items: [{ kind: 'dragon' }, null, { kind: 'sofa', x: 'a' }] }, { people: { me: { x: 1, z: 1, seat: ['i5', 0] } }, coins: -5 }]) sound(mend(bad as never));
  assert.equal(mend({ items: [{ kind: 'sofa' }] } as never).items.length, 1);
});
