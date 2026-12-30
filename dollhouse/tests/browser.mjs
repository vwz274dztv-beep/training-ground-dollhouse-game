// Plays the built game in a real browser with touch. Run "npm run build" first.
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { preview } from 'vite';
import { GAMES, PLACES } from '../src/world/places.ts';
import { newWorld } from '../src/world/world.ts';
import { solve } from './solve.ts';
const { chromium } = createRequire(import.meta.url)('playwright');
const shots = process.env.SHOTS;
const part = process.argv[2]; // independent parts that can run together, see all.mjs
const port = 4190 + ['room', 'family', 'update', 'tall', 'help', ...Object.keys(PLACES)].indexOf(part);

let server = await preview({ preview: { port, strictPort: true }, logLevel: 'error' });
const url = `http://localhost:${port}/`;
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true });
const problems = [];
const outside = [];
ctx.on('request', (r) => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) outside.push(r.url()); });
let page, cdp;
const attach = async () => {
  page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error') problems.push(m.text()); });
  page.on('pageerror', (e) => problems.push(String(e)));
  cdp = await ctx.newCDPSession(page);
};
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (n) => { if (shots) await page.screenshot({ path: `${shots}/${n}.png` }); };
// World point to screen point, using the saved position of the view.
let cam = 0, place = 'training', who = 'p1';
const look = async () => { cam = (await game())?.cam ?? 0; }; // a place is first saved when it is touched or left
const toScreen = ([x, y]) => {
  const { width: w, height: h } = page.viewportSize();
  const s = Math.min(h / 1000, w / (PLACES[place].fit ?? 860));
  return { x: (x - cam) * s, y: (h - 1000 * s) * 0.62 + y * s };
};
const raw = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
let quick = false;
const touch = (type, pts) => raw(type, pts.map((p, id) => ({ ...toScreen(p), id })));
/** Drags any number of things at the same time, one finger each. */
async function drag(...moves) {
  await touch('touchStart', moves.map((m) => m[0]));
  const n = quick ? 5 : 12;
  for (let i = 1; i <= n; i++) {
    await touch('touchMove', moves.map(([a, b]) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]));
    await wait(16);
  }
  await wait(quick ? 60 : 120);
  await touch('touchEnd', []);
  await wait(quick ? 120 : 900);
}
const tap = async (p) => { await touch('touchStart', [p]); await wait(40); await touch('touchEnd', []); };
const read = (store, key) => page.evaluate(([s, k]) => new Promise((ok) => {
  const o = indexedDB.open('dollhouse', 1);
  o.onsuccess = () => {
    const st = o.result.transaction(s).objectStore(s);
    const r = k ? st.get(k) : st.getAll();
    r.onsuccess = () => { o.result.close(); ok(r.result); };
  };
}), [store, key]);
const game = () => read('kv', `${who}:${place}`);
const inside = async (...bins) => Object.values((await game()).world.things).filter((t) => bins.includes(t.at)).length;
const thing = async (id) => ((await game())?.world ?? newWorld(place)).things[id];
/** Middle of a ball or fruit, where a finger would grab it. */
const grab = async (id) => { const t = await thing(id); return [t.x, t.y - 28]; };
const family = () => read('kv', 'family');
const player = async () => (await family()).players.find((p) => p.id === who);
const press = (name) => page.getByRole('button', { name, exact: true }).click();
const NAMES = { training: 'Training Ground', cafe: 'Cafe', stadium: 'Stadium', shop: 'Kit Shop', home: 'Home', market: 'Market', lab: 'Lab', library: 'Library', studio: 'Art Studio', cabin: 'Cabin' };
/** From the map into a place, and then into free play or one game. */
const enter = async (p, tile = 0) => {
  place = p;
  await press(PLACES[p].world ? 'Explorer Island' : 'Football Town');
  await press(NAMES[p]);
  if (PLACES[p].games.length) await page.locator('.tile').nth(tile).click();
  await wait(700); await look();
};
const write = (key, value) => page.evaluate(([k, v]) => new Promise((ok) => {
  const o = indexedDB.open('dollhouse', 1);
  o.onupgradeneeded = () => { o.result.createObjectStore('kv'); o.result.createObjectStore('played', { autoIncrement: true }); };
  o.onsuccess = () => { const t = o.result.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = () => { o.result.close(); ok(); }; };
}), [key, value]);
const LOOK = { skin: 0xe8a878, hair: 'curls', hairColor: 0x5a3825, shorts: 0x3d8bf2, shirt: 'seven' };
const person = (id, nickname, world, o = {}) => ({ id, nickname, world, stars: 0, coins: 0, stickers: [], owned: [], look: LOOK, ...o });
/** Skips the first launch, which the room part checks. */
const begin = async (players, more = {}) => {
  await page.goto(url);
  await page.waitForSelector('.hello');
  await write('family', { players, last: players[0].id, sound: false, remind: 0, code: '', ...more });
  await page.reload();
  await page.waitForSelector(players.length > 1 ? '.who' : '.map');
};
/** Plays every game of a place to the end with real touches. */
async function playAll(p, level) {
  quick = true;
  place = p;
  if (level) { // ask for the hardest wishes straight away
    await enter(p); await press('Map'); await wait(200);
    const s = await game();
    for (const k of Object.values(s.skills)) k.level = level;
    await write(`${who}:${p}`, s);
  }
  for (const [i, g] of PLACES[p].games.entries()) {
    await enter(p, i + 1);
    let s = await game();
    assert.equal(s.round.game, g);
    if (p === 'training') { await page.getByLabel('Tidy up').click(); await wait(900); s = await game(); }
    await shot(`${p}-${g}`);
    for (const [b, list] of solve(s.round, s.world).entries()) {
      const bin = PLACES[p].bins[GAMES[g].bins[b]];
      for (const id of list) {
        const n = await inside(GAMES[g].bins[b]);
        const at = bin.spot(n);
        await drag([await grab(id), [at.x, at.y - 14]]);
        assert.equal((await thing(id)).at, GAMES[g].bins[b], `${g}: ${id} did not land in ${GAMES[g].bins[b]}`);
      }
    }
    const { x, y } = GAMES[g].bell;
    const before = (await player()).stars;
    await tap([x, y - 8]);
    await page.getByLabel('Just right').waitFor({ timeout: 20000 }).catch(async () => { await shot('stuck'); throw new Error(`${g} did not finish: ${JSON.stringify((await game()).round)}`); });
    await shot(`${p}-${g}-done`);
    await page.getByLabel('Just right').click();
    await wait(150);
    const me = await player();
    assert.equal(me.stars, before + 1);
    assert.ok(me.stickers.includes(g));
    await press('Map');
  }
  quick = false;
  step(`${NAMES[p]}: every game played to the end by touch${level ? ' at the hardest step' : ''}`);
}
/** Waits until the saved game says so, however busy the computer is. */
const until = async (f, ms = 12000) => { for (const end = Date.now() + ms; Date.now() < end; await wait(150)) if (f(await game())) return; };
const step = (t) => console.log('ok  ' + t);

// A saved room from the first version of the game, before there were players and other places.
const w0 = newWorld('training');
Object.assign(w0.things.duck, { x: 1500, y: 900 });
w0.people.me.look.hair = 'spikes';
for (const k of ['place', 'drink', 'wall', 'labels']) delete w0[k];
const OLD = JSON.stringify({ world: w0, round: { game: 'net', stage: 'idle', target: 0, a: 0, b: 0, tries: 0, hints: 0, seconds: 0, line: '' }, skills: { net: { level: 1, smooth: 0, last: '3' } }, stars: 5, cam: 0 });

try {
  await attach();
  if (part === 'room') {
    await page.goto(url);
    await page.waitForSelector('.hello');
    await page.getByText('Ready to play without internet.').waitFor();
    await page.fill('#nick', 'Rocket');
    await page.click('.hello .btn');
    await page.getByRole('button', { name: 'Football Town' }).click();
    await page.getByRole('button', { name: 'Hair curls' }).click();
    await page.getByRole('button', { name: 'Hair colour 6' }).click();
    await wait(1200);
    await shot('1-dress');
    await page.getByRole('button', { name: 'Shirt', exact: true }).click();
    await page.getByRole('button', { name: /Shirt rainbow/ }).click();
    await page.getByRole('button', { name: 'Shirt seven' }).click();
    await wait(300);
    await shot('2-shirts');
    assert.deepEqual([(await player()).look.hair, (await player()).look.shirt], ['curls', 'seven']);
    await page.getByRole('button', { name: 'Done' }).click();
    await wait(900);
    await shot('3-home');
    step('first launch: play name, own character, home page, ready for offline');

    await enter('training', 1);
    let g = await game();
    assert.equal(g.round.game, 'net');
    await shot('4-goal');
    await tap([2595, 520]);
    await until((s) => s.round.tries > 0);
    g = await game();
    assert.deepEqual([g.round.stage, g.round.tries], ['asked', 1]);
    step('an early bell gets a friendly line, not a fail');
    await drag([await grab('ball5'), [2800, 600]], [await grab('ball6'), [2950, 600]]);
    assert.equal(await inside('net'), 2);
    step('two fingers carry two balls at once');
    for (const id of ['ball7', 'ball4'].slice(0, g.round.target - 2)) await drag([await grab(id), [2900, 600]]);
    await tap([2595, 520]);
    await wait(1000 + g.round.target * 420);
    await shot('5-cheer');
    await page.getByLabel('Just right').click({ timeout: 20000 });
    await wait(200);
    assert.equal((await player()).stars, 1);
    step('Goal Count done: star, reflection saved');

    await press('Map');
    await wait(200);
    await write('p1:training', { ...(await game()), cam: 0 });
    await enter('training');
    await wait(300);
    await shot('10-room');
    await drag([await grab('crown'), [300, 660]], [await grab('glasses'), [560, 860]]);
    await drag([await grab('glasses'), [300, 700]]);
    await drag([[245, 410], [300, 780]]);
    let w = (await game()).world;
    assert.deepEqual([w.things.crown.at, w.things.glasses.at, w.people.me.look.shirt], ['head', 'face', 'star']);
    await drag([[300, 835], [165, 600]]);
    w = (await game()).world;
    assert.equal(w.people.me.seat, 0);
    await wait(1200);
    await shot('11-dressed');
    step('hats, glasses, shirts and the sofa work');

    await drag([[1180, 300], [300, 300]]);
    await wait(1200); await look();
    assert.ok(cam > 500, String(cam));
    await drag([await grab('can'), [1390, 850]]);
    assert.equal((await game()).world.grow, 1);
    await tap(await grab('radio'));
    await wait(700);
    await shot('12-party');
    step('swipe to look around, radio party, watering');

    await page.getByLabel('Look left').click();
    await wait(2000); await look();
    const d = toScreen(await grab('duck'));
    await raw('touchStart', [{ ...d, id: 0 }]);
    await raw('touchMove', [{ x: 900, y: 600, id: 0 }]);
    await raw('touchMove', [{ x: 1172, y: 640, id: 0 }]);
    await wait(2500);
    await raw('touchEnd', []);
    await wait(900); await look();
    assert.ok((await thing('duck')).x > 1700, String((await thing('duck')).x));
    step('carry something across the world by holding it at the edge');

    const r = await grab('duck');
    await touch('touchStart', [r]);
    await touch('touchMove', [[r[0] - 200, r[1]]]);
    await page.setViewportSize({ width: 820, height: 1180 });
    await touch('touchCancel', []);
    await wait(900);
    await page.getByRole('button', { name: 'Map', exact: true }).click();
    await wait(700);
    await shot('13-home-portrait');
    await page.getByLabel('Change my look').click();
    await wait(700);
    await shot('14-dress-portrait');
    await page.getByRole('button', { name: 'Done' }).click();
    await enter('training', 1);
    await shot('15-portrait');
    await page.getByLabel('Tidy up').click();
    await wait(1500);
    const had = await inside('net');
    const b = await thing('ball7');
    // A real flick lasts about 60 ms. Sent together, so slow drawing here cannot stretch it.
    await page.evaluate(() => { window.flick = []; for (const n of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) document.addEventListener(n, (e) => window.flick.push([n, Math.round(e.timeStamp), Math.round(e.clientY)]), true); });
    const t0 = Date.now() / 1000;
    await Promise.all([...[0, 14, 44, 84, 129].map((k, i) => cdp.send('Input.dispatchTouchEvent', {
      type: k ? 'touchMove' : 'touchStart', timestamp: t0 + i * 0.016, touchPoints: [{ ...toScreen([b.x + k * 0.6, b.y - 35 - k]), id: 0 }],
    })), cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', timestamp: t0 + 0.075, touchPoints: [] })]);
    await wait(1000);
    assert.equal(await inside('net'), had + 1, JSON.stringify(await page.evaluate(() => window.flick)));
    await page.getByLabel('Sound is off').click();
    await wait(200);
    assert.equal((await family()).sound, true);
    step('rotation in the middle of a drag, a flick scores, sound turns on');

    const before = (await game()).world;
    await page.getByLabel('Tidy up').click();
    await wait(1200);
    assert.equal(await inside('net'), 0);
    await page.getByLabel('Put it back').click();
    await wait(1200);
    assert.deepEqual((await game()).world, before);
    step('tidy up, and put it back');

    await page.close();
    await ctx.setOffline(true);
    await server.close();
    await attach();
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(url);
    await page.waitForSelector('.map');
    assert.deepEqual((await game()).world, before);
    await enter('training');
    await shot('16-offline');
    step('closed, reopened with no internet, room exactly as it was left');
  } else if (part === 'update') {
    // Its own small site, so a new version can be put online in the middle of play.
    await server.close();
    const dir = mkdtempSync(join(tmpdir(), 'dollhouse-'));
    cpSync('dist', dir, { recursive: true });
    server = await preview({ preview: { port, strictPort: true }, build: { outDir: dir }, logLevel: 'error' });
    await begin([person('p1', 'Rocket', 'town')]);
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    await enter('home');
    await drag([await grab('ball'), [900, 900]]);
    const ball = (await thing('ball')).x;
    writeFileSync(join(dir, 'index.html'), readFileSync(join(dir, 'index.html'), 'utf8').replace('<body', '<body data-new="yes"'));
    writeFileSync(join(dir, 'sw.js'), readFileSync(join(dir, 'sw.js'), 'utf8').replace(/dollhouse-\w{12}/, 'dollhouse-new'));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); // the iPad wakes up
    await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration()).waiting, null, { timeout: 15000 });
    await wait(1500);
    assert.equal(await page.locator('body[data-new]').count(), 0, 'play was interrupted');
    assert.equal(await page.locator('.map').count(), 0);
    await press('Map');
    await page.waitForSelector('body[data-new] .map', { timeout: 15000 });
    assert.equal((await thing('ball')).x, ball);
    await enter('home');
    step('a new version waits while the child plays, then starts by itself on the map, with the room kept');
  } else if (part === 'help') {
    await begin([person('p1', 'Rocket', 'town')]);
    assert.equal(await page.getByLabel('Music is off').count(), 1, 'silent at first');
    await page.getByLabel('Music is off').click();
    await wait(1200);
    assert.deepEqual([(await family()).music, (await family()).sound], [true, false]);
    await enter('training', 1);
    const before = (await game()).world.things;
    await page.getByLabel('Give me a hint').click();
    await wait(400);
    await shot('hint-net');
    const one = await game();
    assert.equal(one.round.hints, 1);
    assert.deepEqual(one.world.things, before, 'a hint never plays for the child');
    await press('Map');
    // The older world gives words first, and the glow only when asked again.
    await enter('stadium', 1);
    await page.getByLabel('Give me a hint').click();
    await wait(500);
    await shot('hint-word');
    await press('Map');
    await enter('market', 1);
    await page.getByLabel('Give me a hint').click();
    await wait(500);
    await shot('hint-weigh-words');
    await page.getByLabel('Give me a hint').click();
    await wait(1200);
    await shot('hint-weigh-glow');
    await press('Map');
    for (const g of [2, 3]) {
      await enter('market', g);
      await page.getByLabel('Give me a hint').click();
      await wait(400);
      assert.equal(await page.locator('.task').textContent(), (await game()).round.task);
      await shot(`hint-market-${g}`);
      await press('Map');
    }
    await enter('library', 2);
    await page.getByLabel('Give me a hint').click();
    await wait(300);
    await page.getByLabel('Give me a hint').click();
    await wait(700);
    await shot('hint-vivid');
    await page.setViewportSize({ width: 744, height: 1133 });
    await wait(700);
    await page.getByLabel('Give me a hint').click();
    await wait(900);
    await shot('hint-tall');
    await press('Map');
    await wait(300);
    await shot('map-mini');
    await page.reload();
    await page.waitForSelector('.map');
    assert.equal(await page.getByLabel('Music is on').count(), 1);
    await page.getByLabel('Music is on').click();
    await wait(200);
    assert.equal((await family()).music, false);
    step('hints: words, then a glow on one next step; music has its own button and starts silent');
  } else if (part === 'tall') {
    await page.setViewportSize({ width: 820, height: 1180 });
    await begin([person('p1', 'Rocket', 'town')]);
    for (const p of Object.keys(PLACES)) for (const [i, g] of PLACES[p].games.entries()) {
      await enter(p, i + 1);
      await page.getByLabel('Tidy up').click();
      await wait(1000);
      const s = await game();
      cam = s.cam;
      const need = solve(s.round, s.world).flat().map((id) => [id, s.world.things[id].x, s.world.things[id].y]);
      for (const b of GAMES[g].bins) { const at = PLACES[p].bins[b]; need.push([b, at.left, at.top], [b, at.right, at.bottom]); }
      need.push(['bell', GAMES[g].bell.x, GAMES[g].bell.y]);
      for (const [id, x, y] of need) { const q = toScreen([x, y]); assert.ok(q.x > 15 && q.x < 805 && q.y > 90 && q.y < 1180, `${g}: ${id} is off a tall screen at ${Math.round(q.x)}, ${Math.round(q.y)}`); }
      await shot(`tall-${g}`);
      await press('Map');
    }
    step('on a tall screen every game fits: all it needs, the places to put it and the bell');
  } else if (PLACES[part] && !PLACES[part].world) {
    await begin([person('p1', 'Rocket', 'town')]);
    await playAll(part);
  } else if (PLACES[part]) {
    await begin([person('p1', 'Falcon', 'island')]);
    await playAll(part, 3);
    if (part === 'lab') {
      const s = await game();
      s.world.things.cork.at = s.world.things.stone.at = 'free';
      Object.assign(s.world.things.cork, { x: 2900, y: 900 }); Object.assign(s.world.things.stone, { x: 2700, y: 900 });
      s.cam = 1980;
      await write(`${who}:lab`, s);
      await enter('lab');
      await drag([await grab('cork'), [3100, 600]], [await grab('stone'), [3200, 600]]);
      const w = (await game()).world.things;
      assert.deepEqual([w.cork.at, w.stone.at, w.cork.y, w.stone.y], ['tank', 'tank', 560, 716]);
      await shot('tank');
      step('in the test pool the cork floats and the stone sinks');
    }
  } else {
    // A child who already played the first version keeps everything.
    await page.goto(url);
    await page.waitForSelector('.hello');
    const old = JSON.parse(OLD);
    await write('profile', { nickname: 'Comet', sound: false });
    await write('training', old);
    await page.reload();
    await page.waitForSelector('.map');
    assert.deepEqual([(await player()).nickname, (await player()).stars, (await player()).coins, (await player()).look.hair], ['Comet', 5, 10, 'spikes']);
    await enter('training');
    assert.equal((await game()).world.things.duck.x, 1500);
    step('a game from the first version opens with its stars, look and room');

    await press('Map');
    await page.getByLabel('Change player').click();
    await press('New player');
    await page.fill('#nick', 'Falcon');
    await page.click('.hello .btn.sun');
    await press('Explorer Island');
    await press('Done');
    who = 'p2';
    await shot('map-p2');
    await enter('cabin');
    const roller = await grab('roller');
    await tap(roller);
    await wait(400);
    assert.equal((await game()).world.wall, 1);
    await drag([await grab('stone'), [2100, 905]].map((p, i) => (i ? [Math.min(p[0], cam + 1300), p[1]] : p)));
    const mine = (await game()).world;
    await press('Map');
    await page.getByLabel('Change player').click();
    await press('Play as Comet');
    who = 'p1';
    await enter('cabin');
    assert.equal((await game())?.world.wall ?? 0, 0);
    step('two players: own look, own rooms, own wall colour');

    await page.getByLabel('Decorate').click();
    await wait(300);
    await shot('shop');
    await page.getByLabel('plant, 3 play coins').click();
    await wait(900);
    await shot('bought');
    assert.deepEqual([(await player()).coins, (await player()).owned], [7, ['cabin:plant']]);
    await page.getByLabel('Decorate').click();
    await page.getByLabel(/telescope, 10/).click();
    assert.equal((await player()).coins, 7);
    await page.getByLabel('Back to my room').click();
    await press('Map');
    step('play coins buy a decoration, and never more than the child has');

    await page.getByLabel('For grown-ups').click();
    await page.fill('#code', '1');
    await page.keyboard.press('Enter');
    await page.getByText('Not quite').waitFor();
    const sum = (await page.locator('.gate label').textContent()).match(/(\d+) × (\d+)/);
    await page.fill('#code', String(sum[1] * sum[2]));
    await page.keyboard.press('Enter');
    await page.fill('#code', '4826');
    await page.keyboard.press('Enter');
    await page.waitForSelector('.grown');
    await page.getByText('Not enough data yet').first().waitFor();
    await press('30 min');
    assert.equal((await family()).remind, 30);
    step('grown-up check, a chosen code, honest report, reminder');

    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup' }).click()]);
    const path = await file.path();
    const kept = await family();
    const reset = page.getByRole('button', { name: 'Reset Falcon' });
    await reset.click();
    await page.getByText(/Tap again/).click();
    await page.waitForSelector('.map');
    assert.equal((await family()).players.length, 1);
    who = 'p2'; place = 'cabin';
    assert.equal(await game(), undefined);
    step('reset removes one player only, after a second tap');

    const open = async () => { await page.getByLabel('For grown-ups').click(); await page.fill('#code', '4826'); await page.keyboard.press('Enter'); await page.waitForSelector('.grown'); };
    await open();
    await page.setInputFiles('#backup-file', { name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"other"}') });
    await page.getByRole('button', { name: /replace everything/ }).click();
    await page.getByText('not a backup from this game').waitFor();
    await page.setInputFiles('#backup-file', { name: 'backup.json', mimeType: 'application/json', buffer: readFileSync(path) });
    await page.getByRole('button', { name: /replace everything/ }).click();
    await page.waitForSelector('.who');
    assert.deepEqual(await family(), kept);
    assert.deepEqual((await game()).world, mine);
    step('a wrong file changes nothing, the real backup brings everything back');

    await page.getByLabel('For grown-ups').click();
    await page.fill('#code', '0000');
    await page.keyboard.press('Enter');
    await page.getByText('That is not the code').waitFor();
    await page.getByLabel('Close').click();
    // One wish with a hint and an early bell, left half done, and picked up again.
    await press('Play as Falcon');
    await enter('market', 1);
    const wish = (await game()).round;
    const bell = GAMES.weigh.bell;
    await tap([bell.x, bell.y - 8]);
    await until((s) => s.round.tries > 0);
    await tap([820, 640]);
    await wait(300);
    await shot('hint');
    const r = (await game()).round;
    assert.deepEqual([r.stage, r.tries, r.hints, r.target], ['asked', 1, 1, wish.target]);
    await page.reload();
    await page.waitForSelector('.who');
    await press('Play as Falcon');
    await enter('market');
    assert.equal((await game()).round.target, wish.target);
    await page.getByLabel('Not now').click();
    await wait(200);
    assert.equal((await game()).round.stage, 'idle');
    step('an early bell and a hint stay friendly, a wish survives closing, and "not now" is always allowed');
  }

  // Rough speed check. A computer without a graphics chip is far slower than an iPad.
  const ms = await page.evaluate(() => new Promise((ok) => {
    const t = []; let last = performance.now();
    const f = (n) => { t.push(n - last); last = n; t.length < 120 ? requestAnimationFrame(f) : ok(t.slice(5).sort((a, b) => a - b)); };
    requestAnimationFrame(f);
  }));
  console.log(`info frame time: middle ${ms[ms.length >> 1].toFixed(1)} ms, slow ${ms[Math.floor(ms.length * 0.95)].toFixed(1)} ms`);
  assert.deepEqual(outside, []);
  assert.deepEqual(problems, []);
  step('no errors and nothing sent outside');
} catch (e) {
  await shot('fail');
  console.log(problems, outside);
  throw e;
} finally {
  await browser.close();
  await server.close().catch(() => {});
}
