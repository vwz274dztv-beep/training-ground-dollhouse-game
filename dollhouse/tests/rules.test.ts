import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adjust, ask, check, cheerLine, hint, idle, newSkill, TAGS, TOP, type Round, type Seen } from '../src/learning/games.ts';
import { report, themes, TIPS } from '../src/learning/report.ts';
import { GAMES, PLACES, PLACE_IDS } from '../src/world/places.ts';
import { solve } from './solve.ts';
import { nextStep } from '../src/learning/solve.ts';
import { bars, pitch, SONGS } from '../src/sound/music.ts';
import { blend, drop, dropPerson, empty, FLOOR, H, inBin, lift, newWorld, repair, tidy, value, worn, type World } from '../src/world/world.ts';

const wish = (o: object): Round => ({ ...idle(), stage: 'asked' as const, ...o });
const balls = (...n: number[]): Seen => n.map((k) => Array(k).fill('ball'));
const training = () => newWorld('training');
const seen = (w: World, g: string): Seen => GAMES[g].bins.map((b) => inBin(w, b).map((t) => value(w, t)));

test('nothing can be lost: any drop in any place ends inside the world', () => {
  for (const place of PLACE_IDS) {
    const w = newWorld(place), wide = PLACES[place].w;
    const spots = [[-9999, -9999], [9999, 9999], [1500, -500], [0, 5000], [wide / 2, 300], [wide - 1, 640]];
    for (const id of Object.keys(w.things)) for (const [x, y] of spots) {
      lift(w, id); drop(w, id, x, y);
      const t = w.things[id];
      assert.ok(t.x >= 60 && t.x <= wide - 60 && t.y >= 0 && t.y <= FLOOR.bottom, `${place} ${id}`);
    }
    for (const p of Object.keys(w.people)) { dropPerson(w, p, 9e9, -9e9); assert.ok(w.people[p].x < wide && w.people[p].y >= FLOOR.top); }
  }
});

test('every place is well made: things rest where they are put, bins and bells are inside, ids are unique', () => {
  for (const place of PLACE_IDS) {
    const def = PLACES[place], w = newWorld(place);
    assert.equal(Object.keys(w.things).length, def.things.length, `${place} ids`);
    assert.ok(w.people.me, place);
    for (const t of Object.values(w.things)) {
      if (t.at === 'peg') continue;
      const { x, y } = t;
      lift(w, t.id);
      assert.deepEqual([t.x, t.y], [x, y], `${place} ${t.id} does not rest where it starts`);
    }
    for (const [name, b] of Object.entries(def.bins)) for (let i = 0; i < b.max; i++) {
      const s = b.spot(i, 'cork');
      assert.ok(s.x >= b.left && s.x <= b.right && s.y > b.top && s.y <= b.bottom + 1 && s.x < def.w && s.y < H, `${place} ${name} ${i}`);
    }
    for (const g of def.games) { assert.equal(GAMES[g].place, place); assert.ok(w.people[GAMES[g].who], g); assert.ok(TAGS[g]?.theme && TAGS[g].concept && TAGS[g].atl, g); }
  }
});

test('net, boxes and tray line things up, close gaps and refuse other things', () => {
  const w = training();
  for (let i = 1; i <= 7; i++) drop(w, `ball${i}`, 2900, 600);
  assert.equal(inBin(w, 'net').length, 7);
  lift(w, 'ball3'); drop(w, 'ball3', 1740, 700);
  lift(w, 'ball4'); drop(w, 'ball4', 2030, 700);
  assert.deepEqual([inBin(w, 'net').length, inBin(w, 'red').length, inBin(w, 'blue').length], [5, 1, 1]);
  inBin(w, 'net').forEach((t, i) => assert.deepEqual({ x: t.x, y: t.y }, PLACES.training.bins.net.spot(i)));
  drop(w, 'orange1', 700, 600); drop(w, 'duck', 700, 600);
  assert.equal(inBin(w, 'tray').length, 1);
  assert.equal(w.things.duck.at, 'free');
});

test('a row keeps the order it is dropped in, and a full small place swaps', () => {
  const w = newWorld('stadium');
  const b = PLACES.stadium.bins.word;
  const put = (id: string, slot: number) => { const s = b.spot(slot); drop(w, id, s.x - 20, s.y); };
  put('letter1', 0); put('letter2', 1); put('letter3', 0);
  assert.deepEqual(inBin(w, 'word').map((t) => t.id), ['letter3', 'letter1', 'letter2']);
  const m = newWorld('market'), t = PLACES.market.bins.tag.spot(0);
  drop(m, 'tag1', t.x, t.y); drop(m, 'tag2', t.x, t.y);
  assert.deepEqual(inBin(m, 'tag').map((x) => x.id), ['tag2']);
  assert.equal(m.things.tag1.y, 440);
});

test('people swap shirts, hold, wear and sit without sharing a seat', () => {
  const w = training();
  const { x, y } = w.people.me;
  const worn0 = w.people.me.look.shirt;
  drop(w, 'shirt1', x, y - 120);
  assert.equal(w.people.me.look.shirt, 'seven');
  assert.equal(w.things.shirt1.style, worn0);
  drop(w, 'orange1', x, y - 100); drop(w, 'bottle', x, y - 100);
  assert.equal(worn(w, 'me', 'hand')?.id, 'bottle');
  assert.equal(w.things.orange1.at, 'free');
  drop(w, 'crown', x, y - 250); drop(w, 'glasses', x, y - 200);
  assert.ok(worn(w, 'me', 'head') && worn(w, 'me', 'face'));
  dropPerson(w, 'me', 1370, 700); dropPerson(w, 'pim', 1370, 700);
  assert.ok(w.people.me.seat >= 0 && w.people.pim.seat !== w.people.me.seat);
});

test('tidy keeps clothes, the flower and the wall colour', () => {
  const w = training();
  for (let i = 0; i < 5; i++) drop(w, 'can', w.things.pot.x, w.things.pot.y - 60);
  drop(w, 'shirt1', w.people.tavi.x, w.people.tavi.y - 100);
  drop(w, 'ball1', 2900, 600);
  tidy(w);
  assert.equal(w.grow, 3);
  assert.equal(w.people.tavi.look.shirt, 'seven');
  assert.equal(inBin(w, 'net').length, 0);
  const h = newWorld('home');
  assert.ok(drop(h, 'roller', 1500, 300).some((e) => e.type === 'paint'));
  tidy(h);
  assert.equal(h.wall, 1);
});

test('the blender mixes a colour and gives the fruit back', () => {
  const w = newWorld('cafe');
  drop(w, 'berry1', 660, 500); drop(w, 'banana1', 660, 500);
  assert.equal(blend(w).length, 2);
  assert.ok(w.drink > 0 && inBin(w, 'jar').length === 0 && w.things.berry1.y === 480);
});

test('a saved world comes back the same, a broken one is repaired', () => {
  const w = training();
  dropPerson(w, 'tavi', 1400, 700); dropPerson(w, 'me', 900, 900);
  drop(w, 'ball2', 2900, 600); drop(w, 'crown', w.people.me.x, w.people.me.y - 200); drop(w, 'banana1', 700, 600); drop(w, 'duck', 1500, 640);
  assert.deepEqual(repair(JSON.parse(JSON.stringify(w)), 'training'), w);
  // a save from before there was more than one place
  const old = JSON.parse(JSON.stringify(w));
  for (const k of ['place', 'drink', 'wall', 'labels']) delete old[k];
  assert.deepEqual(repair(old, 'training'), w);
  for (const place of PLACE_IDS) for (const bad of [null, 5, {}, { version: 1 }, { version: 2, things: { ball1: { at: 'moon', x: NaN } }, people: { me: { look: { hair: 'x' } } }, grow: 99, wall: 'x', labels: { card1: 7 } }]) {
    const r = repair(bad, place);
    assert.equal(Object.keys(r.things).length, PLACES[place].things.length);
    assert.ok(Object.values(r.things).every((t) => Number.isFinite(t.x) && t.y <= FLOOR.bottom));
  }
});

// ---- Every wish is played to the end with the real things in the real room.

for (const place of PLACE_IDS.filter((p) => PLACES[p].games.length)) test(`every wish in ${place} can really be done, and wrong tries only get a friendly line`, () => {
  for (const game of PLACES[place].games) for (let level = 0; level <= TOP; level++) for (let i = 0; i < 150; i++) {
    const w = newWorld(place), skill = { level, smooth: 0, last: '' };
    const r = ask(game, skill, seen(w, game));
    Object.assign(w.labels, r.labels);
    assert.ok(r.line.length > 5 && r.line.length < 130, r.line);
    const clue = { ...r }; hint(skill, clue, []); assert.ok(clue.line.length > 10 && clue.line.length < 90 && !/undefined|NaN/.test(clue.line), clue.line);
    assert.equal(r.task, r.line);
    const start = check(skill, { ...r }, seen(w, game));
    assert.equal(start, false, `${game} is already done`);
    const plan = solve(r, w);
    const talk = (line: string) => assert.ok(line && !/undefined|\bNaN\b|\bnull\b|\bwrong!|\bfail/.test(line), `${game}: ${line}`);
    plan.forEach((list, b) => list.forEach((id) => {
      const bin = PLACES[place].bins[GAMES[game].bins[b]];
      const n = inBin(w, GAMES[game].bins[b]).length;
      assert.ok(bin.takes.includes(w.things[id].kind) && n < bin.max, `${game} ${id}`);
      const s = bin.spot(n);
      lift(w, id); drop(w, id, s.x, s.y);
      assert.equal(w.things[id].at, GAMES[game].bins[b], `${game} ${id} landed elsewhere`);
      const h = { ...r }; hint(skill, h, seen(w, game)); talk(h.line);
      const c = { ...r, tries: i % 3 }; check(skill, c, seen(w, game)); talk(c.line);
    }));
    assert.ok(check(skill, r, seen(w, game)), `${game} level ${level}: ${r.line} ${JSON.stringify(r)} ${JSON.stringify(seen(w, game))}`);
    talk(cheerLine(r, seen(w, game)));
    empty(w, GAMES[game].bins);
    assert.equal(seen(w, game).flat().length, 0);
  }
});

for (const place of PLACE_IDS.filter((p) => PLACES[p].games.length)) test(`the hint in ${place} always leads home, even from a muddle`, () => {
  for (const game of PLACES[place].games) for (let level = 0; level <= TOP; level++) for (let i = 0; i < 60; i++) {
    const w = newWorld(place), skill = { level, smooth: 0, last: game === 'crates' && i % 2 ? '7:3+4' : '' };
    const r = ask(game, skill, seen(w, game)), { bins, look } = GAMES[game];
    Object.assign(w.labels, r.labels);
    const put = (id: string, bin?: string) => {
      const at = bin ? PLACES[place].bins[bin].spot(inBin(w, bin).filter((t) => t.id !== id).length) : { x: look, y: 930 };
      lift(w, id); drop(w, id, at.x, at.y);
    };
    for (let k = i % 5; k > 0; k--) { // a child tries things first
      const bin = bins[Math.floor(Math.random() * bins.length)], b = PLACES[place].bins[bin];
      const free = Object.values(w.things).filter((t) => b.takes.includes(t.kind) && !bins.includes(t.at));
      if (free.length && inBin(w, bin).length < b.max) put(free[Math.floor(Math.random() * free.length)].id, bin);
    }
    let steps = 0;
    for (let s = nextStep(r, w, skill); ; s = nextStep(r, w, skill)) {
      assert.ok(s, `${game} ${level}: no hint for ${JSON.stringify(r)} ${JSON.stringify(seen(w, game))}`);
      if (!s.id) break;
      put(s.id, s.bin);
      assert.ok(++steps < 30, `${game} ${level}: hints go round in circles ${JSON.stringify(r)} ${JSON.stringify(seen(w, game))} ${JSON.stringify(s)}`);
    }
    assert.ok(check(skill, r, seen(w, game)), `${game} level ${level}: ${r.line} ${JSON.stringify(r)} ${JSON.stringify(seen(w, game))}`);
  }
});

test('the music is whole bars of real notes', () => {
  for (const [mood, song] of Object.entries(SONGS)) {
    const all = bars(song);
    assert.ok(all.length >= 16 && all.length % 8 === 0, mood);
    for (const [chord, line] of all) {
      const l = line.split(' ');
      assert.equal(l.length, all[0][1].split(' ').length, `${mood}: ${line}`);
      for (const n of l) if (n !== '.') { const f = pitch(song, Number(n)); assert.ok(f > 200 && f < 1500, `${mood} ${n} ${f}`); }
      assert.ok(pitch(song, chord, -2) > 50);
    }
  }
});

test('the same wish does not come twice in a row', () => {
  for (const g of Object.keys(GAMES)) for (let level = 0; level <= TOP; level++) {
    if (['net', 'crates', 'tray', 'plate', 'sizes', 'float', 'tiles'].includes(g)) continue; // these change with the level or the room
    let s = { level, smooth: 0, last: '' }, twice = 0;
    for (let i = 0; i < 60; i++) {
      const r = ask(g, s, GAMES[g].bins.map(() => []));
      const last = adjust({ ...s }, r, GAMES[g].bins.map(() => [])).last;
      if (last === s.last) twice++;
      s = { ...s, last };
    }
    assert.ok(twice < 4, `${g} ${level} ${twice}`);
  }
});

test('two boxes: both need balls, and the top level wants a new way', () => {
  const r = wish({ game: 'crates', target: 7 });
  assert.equal(check(newSkill(), r, balls(7, 0)), false);
  assert.match(r.line, /lonely/);
  assert.equal(check(newSkill(), r, balls(3, 4)), true);
  const top = { level: TOP, smooth: 0, last: '7:3+4' };
  assert.equal(check(top, r, balls(3, 4)), false);
  assert.equal(check(top, r, balls(4, 3)), true);
});

test('the grown-up page only judges when there is enough play', () => {
  const one = (o: object) => ({ id: TAGS.net.id, when: 1, level: 0, target: 3, a: 0, b: 0, tries: 1, hints: 0, seconds: 9, feeling: null, ...o });
  assert.deepEqual(report([]), []);
  assert.equal(report([one({}), one({})])[0].state, 'early');
  assert.equal(report([one({}), one({}), one({})])[0].state, 'well');
  assert.equal(report([1, 2, 3].map(() => one({ tries: 3, hints: 2 })))[0].state, 'help');
  assert.equal(report([...[1, 2, 3].map(() => one({ tries: 6, hints: 2 })), ...[1, 2, 3, 4, 5].map(() => one({ when: 2 }))])[0].state, 'well', 'an old hard week is forgotten');
  // Two topics of one theme speak for the theme before either speaks for itself.
  const mix = [one({}), one({ id: TAGS.crates.id }), one({ id: TAGS.tray.id })];
  assert.deepEqual(report(mix).map((l) => l.state), ['early', 'early', 'early']);
  assert.deepEqual(themes(mix).map((t) => [t.theme, t.times, t.state]), [[TAGS.net.theme, 3, 'well']]);
  assert.deepEqual(themes([one({})]).map((t) => t.state), ['early']);
  for (const g of Object.keys(TAGS)) assert.ok(TIPS[g]?.length > 10, g);
});

test('difficulty moves quietly', () => {
  const r = wish({ game: 'net', target: 3, seconds: 20 });
  assert.equal(check(newSkill(), r, balls(3)), true);
  let s = adjust(newSkill(), r, balls(3));
  assert.equal(s.level, 0);
  s = adjust(s, r, balls(3));
  assert.equal(s.level, 1);
  const hard = wish({ game: 'net', target: 3 });
  for (let i = 0; i < 3; i++) assert.equal(check(s, hard, balls(0)), false);
  assert.equal(adjust(s, hard, balls(3)).level, 0);
  hint(newSkill(), r, balls(2));
  assert.match(r.line, /1 more/);
});
