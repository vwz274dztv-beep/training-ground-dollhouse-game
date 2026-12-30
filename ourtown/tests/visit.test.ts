import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newTown } from '../src/world/town.ts';
import { allowed, borrowed, colour, guise, isCode, name, newCode, read, shown, Trail, type At } from '../src/world/visit.ts';

test('codes are three pictures and three numbers', () => {
  for (let i = 0; i < 500; i++) assert.ok(isCode(newCode((n) => Math.floor(Math.random() * n))));
  for (const bad of ['', 'abc12', 'abz123', 'ABC123', 'abc123 ', '../abc123']) assert.ok(!isCode(bad), bad);
});
test('nobody can do more than their part', () => {
  assert.ok(allowed('me', false, false)); assert.ok(!allowed('me', true, false));
  for (const k of ['at', 'do', 'town', 'in', 'no', 'code', 'bye', 'chat', undefined]) assert.ok(!allowed(k, false, false), String(k)); // knocking only
  for (const k of ['town', 'in', 'no', 'code', 'bye', 'chat']) assert.ok(!allowed(k, false, true), k); // a guest inside
  assert.ok(allowed('town', true, true)); assert.ok(!allowed('town', true, false)); assert.ok(!allowed('chat', true, true));
  for (const k of ['here', 'door', 'shut', 'out']) assert.ok(!allowed(k, false, false) && !allowed(k, false, true) && allowed(k, true, true), k); // only the host has the key
  assert.ok(allowed('ask', false, false) && !allowed('ask', false, true) && !allowed('ask', true, true)); assert.ok(!allowed('out', true, false));
});
test('names at the door are cleaned, and every message can say who sent it', () => {
  const h = read(JSON.stringify({ k: 'here', names: ['Comet', '<i>x</i>!', 5, 'a', 'b', 'c'], f: 0 })); assert.ok(h?.k === 'here'); assert.deepEqual(h.names, ['Comet', 'ixi', '5', 'a']); assert.equal(h.f, 0); assert.equal(read('{"k":"here","names":"x"}'), null);
  assert.equal(read('{"k":"bye","f":6}')?.f, 6); assert.ok(!('f' in read('{"k":"bye","f":"6"}')!)); assert.equal(new Set([0, 5, 10, 7].map(colour)).size, 4);
});
test('odd messages are not used, and words cannot travel', () => {
  for (const t of ['', 'x', 'null', '[]', '{}', '{"k":"chat","text":"hi"}', '{"k":"at","x":"1","y":0,"z":0,"r":0}', '{"k":"at","x":1e999,"y":0,"z":0,"r":0}', '{"k":"do","deed":"kick"}', '{"k":"code","code":"zzz"}', 'x'.repeat(60_000), 5]) assert.equal(read(t), null, String(t).slice(0, 40));
  const me = read(JSON.stringify({ k: 'me', name: '<b>call 0:me!</b> now please', dress: { skin: 'url(x)', top: '#123456', style: 'evil', hat: 'none', text: 'hello' }, tall: 99, more: 'secret' }));
  assert.ok(me?.k === 'me'); assert.ok(me.name.length <= 12 && !/[<>:!/]/.test(me.name)); assert.equal(me.tall, 1.4); assert.deepEqual(Object.keys(me).sort(), ['dress', 'k', 'name', 'tall']);
  assert.equal(me.dress.top, '#123456'); assert.ok(!('text' in me.dress) && !('hat' in me.dress)); assert.match(me.dress.skin, /^#/); assert.equal(name('  '), 'Friend'); assert.equal(guise(null).style, newTown().look.style);
});
test('a guest sees the houses, never the coins or the stories, and keeps the own face', () => {
  const host = { ...newTown(), coins: 77, stars: 9, jobs: 12, trust: 8, fame: 5, parts: { walls: true as const }, wall: '#ff0000', weather: 'snow' as const, night: true, told: ['nana', 'owed', 'purse-'], life: { x: { pick: 1, at: 1, told: false } } };
  const sent = JSON.parse(JSON.stringify(shown(host))) as Partial<typeof host>;
  for (const k of ['coins', 'stars', 'bank', 'life', 'fame', 'trust', 'look', 'dream', 'age', 'paths', 'work', 'fish', 'met', 'jobs']) assert.ok(!(k in sent), k);
  assert.deepEqual(sent.told, ['nana']); assert.equal((sent.people as { me: unknown }).me && JSON.stringify((sent.people as { me: unknown }).me), JSON.stringify(newTown().people.me));
  const mine = { ...newTown(), coins: 30, look: { ...newTown().look, top: '#00ff00' }, age: 20 }, before = structuredClone(mine), t = borrowed(sent, mine);
  assert.equal(t.coins, 0); assert.equal(t.wall, '#ff0000'); assert.ok(t.parts.walls); assert.equal(t.weather, 'snow'); assert.ok(t.night); assert.equal(t.look.top, '#00ff00'); assert.equal(t.age, 20); assert.deepEqual(mine, before);
  for (const bad of [{}, { items: 'x' }, { items: [null, { kind: 'nope' }], hall: 4, people: 7, castles: 'a', garden: null }]) assert.equal(borrowed(bad as never, mine).coins, 0);
});
test('a friend moves smoothly between the positions that arrive', () => {
  const at = (x: number, r = 0): At => ({ x, y: 0, z: 0, r, pose: 'stand', walk: true, ride: '' }), t = new Trail(); assert.equal(t.at(0), null);
  for (let i = 0; i <= 8; i++) t.push(at(i * 0.6), i * 125);
  let last = t.at(300)!.x; for (let now = 300; now <= 1100; now += 16) { const x = t.at(now)!.x; assert.ok(x >= last - 1e-9 && x - last < 1.2, `${now}: ${last} to ${x}`); last = x; }
  t.push(at(90), 1125); assert.equal(t.at(1250)!.x, 90); // a jump across the town is not a walk
  const w = new Trail(); w.push(at(0, 3.1), 0); w.push(at(0, -3.1), 100); assert.ok(Math.abs(w.at(240)!.r) > 3); // turns the short way
  const s = new Trail(); s.push(at(0), 0); s.push(at(0.6), 3000); assert.equal(s.at(3000)!.x, 0);
});
