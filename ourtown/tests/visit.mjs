// Two iPads, one town. Runs the real room on this computer (nothing goes online). Run "npm run build" first.
// Parts: door, walk, home, drop. Without a name all of them run side by side.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const PARTS = ['door', 'walk', 'home', 'drop'], part = process.argv[2];
if (!part) {
  const codes = await Promise.all(PARTS.map((p) => new Promise((done) => spawn('node', ['tests/visit.mjs', p], { stdio: 'inherit' }).on('exit', done))));
  console.log(codes.every((c) => c === 0) ? 'all visit parts passed' : 'some visit parts failed'); process.exit(codes.some(Boolean) ? 1 : 0);
}
const port = 8790 + PARTS.indexOf(part), url = `http://localhost:${port}/`, T0 = Date.now(), bad = [];
const server = spawn('node_modules/.bin/wrangler', ['dev', '--port', String(port), '--ip', '127.0.0.1', '--persist-to', mkdtempSync(`${tmpdir()}/room-`), '--show-interactive-dev-session=false', '--inspector-port', '0'], { stdio: ['ignore', 'pipe', 'pipe'], detached: true, env: { ...process.env, CI: '1', WRANGLER_SEND_METRICS: 'false' } });
let log = ''; for (const s of [server.stdout, server.stderr]) s.on('data', (d) => { log += d; });
const quit = (c) => { try { process.kill(-server.pid); } catch { /* gone */ } process.exit(c); };
process.on('uncaughtException', (e) => { console.error(e, '\n', bad, log.slice(-1500)); quit(1); });
process.on('unhandledRejection', (e) => { throw e; });
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), ok = (s) => console.log(`${((Date.now() - T0) / 1000).toFixed(0).padStart(3)}s ${part}: ok  ${s}`);
const until = async (f, what, ms = 25000) => { const end = Date.now() + ms; for (;;) { if (await f().catch(() => false)) return; if (Date.now() > end) throw new Error(`waited for ${what}`); await nap(120); } };
await until(async () => (await fetch(url)).ok, 'the server', 40000);
const browser = await chromium.launch();
class Pad {
  static async open(name, town, visits = true) {
    const p = new Pad(); p.name = name; p.ctx = await browser.newContext({ viewport: process.env.SHOTS ? { width: 1180, height: 820 } : { width: 760, height: 580 }, hasTouch: true }); p.page = await p.ctx.newPage();
    p.page.on('pageerror', (e) => bad.push(`${name}: ${e}`)); p.page.on('console', (m) => { if (m.type() === 'error' && !/WebSocket/.test(m.text())) bad.push(`${name}: ${m.text()}`); });
    p.ctx.on('request', (r) => { if (!r.url().startsWith(url) && !/^(data|blob):/.test(r.url())) bad.push(`outside: ${r.url()}`); });
    await p.page.goto(`${url}#test`); await p.page.waitForSelector('.sheet');
    await p.page.evaluate(([n, t, v]) => new Promise((done) => { const o = indexedDB.open('ourtown', 1); o.onsuccess = () => { const s = o.result.transaction('kv', 'readwrite').objectStore('kv'); s.put({ players: [{ id: 'p1', name: n, mode: 'easy' }], last: 'p1', visits: v }, 'family'); s.put({ town: { ...window.town.newTown(), chap: 6, ended: true, ...t }, skill: { level: 0, smooth: 0 }, shift: null }, 'town:p1').onsuccess = () => { o.result.close(); done(); }; }; }), [name, town, visits]);
    await p.page.reload(); await until(() => p.page.evaluate(() => !!window.town?.place()), `${name}'s town`); return p;
  }
  press(n) { return this.page.getByRole('button', { name: n, exact: true }).first().click(); }
  has(t) { return until(() => this.page.getByText(t).first().isVisible(), `${this.name} to read "${t}"`); }
  visit() { return this.page.evaluate(() => window.town.visit()); }
  town() { return this.page.evaluate(() => window.town.game().town); }
  saved() { return this.page.evaluate(() => new Promise((done) => { const o = indexedDB.open('ourtown', 1); o.onsuccess = () => { const r = o.result.transaction('kv').objectStore('kv').get('town:p1'); r.onsuccess = () => { o.result.close(); done(r.result.town); }; }; })); }
  go(x, z) { return this.page.evaluate((w) => { window.town.where(w); }, `walk:${x},${z}`); }
  async invite() { await this.press('Visit a friend'); await this.press('Invite a friend'); await until(async () => !!(await this.visit()).code && (await this.page.locator('.slot').count()) === 6, 'the code'); return (await this.visit()).code; }
  async type(code) { await this.press('Visit a friend'); await this.press('Go to a friend'); for (const c of code) await this.press(c >= 'a' ? PICTURES[c.charCodeAt(0) - 97] : c); }
  async shot(n) { if (process.env.SHOTS) await this.page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }); }
}
const { PICTURES } = await import('../src/world/visit.ts');
const host = { coins: 42, stars: 6, jobs: 5, told: ['seller', 'nana', 'cat', 'purse', 'alone', 'stranger'], met: ['kit', 'lou', 'sami', 'rosa'], dream: 'baker', parts: { walls: true, window: true, roof: true }, wall: '#8fe0ee', weather: 'snow', night: false, items: [{ id: 'i1', kind: 'sofa', x: 0, z: 0, turn: 0 }], next: 2 };
const mine = { coins: 13, stars: 2, jobs: 2, told: ['seller', 'nana', 'stranger'], met: ['kit'], dream: 'police', parts: { walls: true } };
const [A, B] = await Promise.all([Pad.open('Comet', host), Pad.open('Rocket', mine)]);
// the room itself, without the game
const raw = (path, origin = url.slice(0, -1)) => new Promise((done) => { const got = [], w = new WebSocket(`ws://localhost:${port}/room/${path}`, { headers: { Origin: origin } }); w.onmessage = (e) => got.push(e.data); w.onclose = (e) => done({ code: e.code, got, w }); w.onopen = () => { w.got = got; setTimeout(() => done({ code: 0, got, w }), 700); }; });
const meet = async () => { const c = await A.invite(); await B.type(c); await A.has('Rocket is at your door!'); await A.press('Come in!'); await B.has("Welcome to Comet's town"); return c; };
if (part === 'door') {
const off = await Pad.open('Shy', {}, false); assert.equal(await off.page.getByRole('button', { name: 'Visit a friend' }).count(), 0); await off.ctx.close(); ok('without a grown-up there is no visit button');

assert.equal((await raw('new?v=2', 'http://elsewhere.example')).code, 1006); assert.equal((await fetch(`${url}room/new`)).status, 426); assert.equal((await fetch(`${url}room/list`)).status, 404);
assert.equal((await raw('aaa000?v=2')).code, 4004); assert.equal((await raw('new?v=0')).code, 4006); ok('other sites, wrong codes and old versions stay out');

const code = await A.invite(); await A.shot('v-code'); await B.type(code.replace(/\d{3}$/, (n) => String((Number(n) + 1) % 1000).padStart(3, '0'))); await B.has('No open door with this code'); await B.press('Okay'); ok('a wrong code gets a kind answer');
await B.press('Visit a friend'); await B.press('Go to a friend'); await B.press('cat'); await B.shot('v-type'); await B.press('Stop');
await B.type(code); await A.has('Rocket is at your door!'); assert.equal((await B.visit()).inside, false); await A.shot('v-knock');
assert.equal((await raw(`${code}?v=2`)).code, 4009); ok('a third iPad cannot come in');
await A.press('Not now'); await B.has('cannot open the door right now'); await B.press('Okay'); ok('the host can say not now');
await B.type(code); await A.has('Rocket is at your door!'); await B.press('Stop'); await until(async () => !(await A.page.getByText('Rocket is at your door!').count()), 'the knock to end'); assert.equal((await A.visit()).code, code); ok('a guest who walks away leaves the door open');
}
if (part === 'walk') {
const before = await B.saved(); await meet(); ok('knock, open, and both are in one town');
const t = await B.town(); assert.equal(t.wall, '#8fe0ee'); assert.equal(t.weather, 'snow'); assert.equal(t.items.length, 1); assert.equal(t.coins, 0); assert.equal(t.look.top, before.look.top);
const same = async (from, to, near = 0.5) => { const w = await from.page.evaluate(() => window.town.where('walk:me')), f = (await to.visit()).friend; return f?.shown && Math.hypot(f.x - w.x, f.z - w.z) < near; };
await A.go(3, 5); await until(() => same(A, B), 'the guest to see the host'); await B.go(5, 5.4); await until(() => same(B, A), 'the host to see the guest'); await nap(900); await A.shot('v-host'); await B.shot('v-guest'); ok('each one sees where the other stands');
await B.page.keyboard.down('ArrowRight'); await nap(1500); const xs = []; for (let i = 0; i < 6; i++) { xs.push((await A.visit()).friend.x); await nap(150); } await B.page.keyboard.up('ArrowRight'); assert.ok(xs.at(-1) > xs[0] + 0.2 && xs.every((x, i) => !i || x >= xs[i - 1] - 0.01), xs.join()); await until(() => same(B, A), 'both to agree again'); ok('running looks smooth on the other iPad');
await B.press('Wave'); await until(async () => (await A.visit()).friend.pose === 'wave', 'a wave'); await A.press('Cheer'); await until(async () => (await B.visit()).friend.pose === 'up', 'a cheer'); await B.press('Jump'); ok('wave, cheer and jump');
for (const n of ['My look', 'My dream', 'Weather', 'Day or night', 'Build and buy']) assert.equal(await B.page.getByRole('button', { name: n, exact: true }).isVisible(), false, `the guest has no ${n}`);
await A.go(60, 5); await until(() => same(A, B), 'the host far away'); await B.press('Go to Comet'); await until(async () => { const f = (await A.visit()).friend; return Math.hypot(f.x - 60, f.z - 5) < 4; }, 'the guest to come along'); ok('go to your friend');
await A.go(125, 6); await A.page.evaluate(() => window.town.where('walk:0,420')); await B.page.waitForTimeout(900); await B.press('Go to Comet'); await until(async () => { const f = (await A.visit()).friend; return f.z > 400; }, 'the guest in the winter land'); await nap(800); await B.shot('v-north'); ok('and even to the winter land');
await A.go(74, 52); await B.page.waitForTimeout(900); await B.press('Go to Comet'); await until(async () => (await A.visit()).friend.z < 60, 'both back in town'); ok('and home again');
}
if (part === 'home') {
const before = await B.saved(), hosted = await A.saved(), code = await meet();
await A.press('Weather'); await until(async () => (await B.town()).weather !== 'snow', 'new weather'); await A.press('Day or night'); await until(async () => (await B.town()).night, 'night'); ok('weather and night arrive too');
await A.press('Town'); await A.press('My house'); await until(async () => (await A.page.evaluate(() => window.town.place())) === 'home', 'home'); await nap(600); await B.press('Go to Comet'); await until(async () => (await B.page.evaluate(() => window.town.place())) === 'home', 'the guest inside');
await A.press('Build and buy'); await A.press('Things'); await A.press('Lamp, 3 coins'); await until(async () => (await B.town()).items.length === 2, 'the new lamp'); await nap(500); await B.shot('v-home'); assert.equal(await B.page.getByRole('button', { name: 'Build and buy', exact: true }).isVisible(), false); ok('the guest sees new furniture, and cannot buy');
assert.deepEqual(await B.saved(), before); ok('the own town of the guest is untouched during the visit');
await B.press('Go home'); await B.press('Bye-bye!'); await A.has('What a nice visit!'); await A.press('Okay'); await nap(700);
const back = await B.town(); assert.equal(back.coins, 13); assert.equal(back.stars, 2); assert.deepEqual(back.parts, { walls: true }); const now = await A.saved(); assert.equal(now.coins, 39); assert.equal(now.stars, hosted.stars); assert.deepEqual(now.life, hosted.life); ok('home again: both towns are right');
await A.press('Go outside'); await B.type(code); await B.has('No open door with this code'); await B.press('Okay'); ok('a used code is dead');

}
if (part === 'drop') {
// the internet goes away
await meet();
await A.ctx.close(); await B.has('You are back in your own town'); assert.equal((await B.town()).coins, 13); await B.shot('v-back'); await B.press('Okay'); ok('the friend disappears: the guest is gently home');
const h = await raw('new?v=2'), hc = JSON.parse(h.got[0]).code; await B.type(hc); await until(async () => h.got.some((x) => x.includes('"me"')), 'a knock'); const seen = h.got.filter((x) => x.includes('"me"'))[0]; assert.ok(!/coins|jobs|life|p1/.test(seen), seen);
h.w.send('{"k":"in"}'); h.w.send(JSON.stringify({ k: 'me', name: 'Quiet', dress: {}, tall: 1 })); h.w.send(JSON.stringify({ k: 'town', town: { items: 'rubbish', coins: 999 } })); h.w.send('{"k":"chat","text":"hello"}'); await B.has("Welcome to Quiet's town"); assert.equal((await B.town()).coins, 0);
await B.has('You are back in your own town'); assert.equal((await B.town()).coins, 13); await B.press('Okay'); ok('silence for 20 seconds also brings the guest home');
const f = await raw('new?v=2'); for (let i = 0; i < 160; i++) f.w.send('{"k":"at"}'); await nap(700); assert.equal(f.w.readyState, 1); for (let i = 0; i < 120; i++) f.w.send('{"k":"at"}'); await until(async () => f.w.readyState === 3, 'the room to stop a flood'); ok('a flood of messages is stopped');
await B.page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => {}); await B.ctx.setOffline(true); await B.page.reload(); await until(() => B.page.evaluate(() => !!window.town?.place()), 'the town with no internet'); assert.equal((await B.town()).coins, 13);
await B.press('Visit a friend'); await B.press('Invite a friend'); await B.has('The other town does not answer'); await B.press('Okay'); ok('no internet: the town works, and a visit says so kindly');
}
assert.deepEqual(bad, []); ok('no errors and nothing sent outside'); await browser.close(); quit(0);
