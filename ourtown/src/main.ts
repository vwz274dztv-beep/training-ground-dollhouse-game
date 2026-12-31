import { months } from './birthday.ts';
import './style.css';
import { openFamily, openGame, openTime, keepFamily, keepGame, keepTime, type Family, type Player } from './save/family.ts';
import { musicOn, setMusic, setSound, sfx, soundOn } from './sound/sound.ts';
import { gate, grownPage } from './grown.ts';
import { day, type Time } from './world/report.ts';
import { Play } from './play.ts';
import { Visits } from './visit.ts';
import { Stage } from './three/stage.ts';
import { el, wide } from './ui.ts';
import { Group } from 'three';
import { bakery, BX, house, town } from './three/models.ts';
import { gear } from './three/metro.ts';
import { WARE_IDS } from './world/goods.ts';
import { newTown } from './world/town.ts';
import type { Mode } from './world/bakery.ts';

const root = document.getElementById('game')!, ui = document.getElementById('ui')!;
let family: Family, play: Play | null = null, page: HTMLElement | null = null, grown = false;
let time: Time = { total: 0, days: {} }, fresh = 0, run = 0, touched = Date.now();
const show = (p: HTMLElement | null) => { page?.remove(); page = p; if (p) ui.append(p); };

async function start(p: Player) {
  await visits.stop(); show(null); stage.scene.remove(scenery);
  spend(); play?.dispose(); play = null;
  family.last = p.id; void keepFamily(family);
  time = await openTime(p); run = 0; touched = Date.now();
  play = new Play(stage, ui, p, await openGame(p), hooks);
}
const hooks = { who: () => who(), audio: () => { family.sound = soundOn(); family.music = musicOn(); void keepFamily(family); }, thieves: () => family.thieves, chapters: () => family.chapters, players: () => family.players, born: (p: Player, n: number) => { const q = family.players.find((x) => x.id === p.id); if (!q) return; if (n) q.born = n; else delete q.born; void keepFamily(family); } };
/** A guest plays in a borrowed town. The own town is saved first, and opened again afterwards. */
const visits = new Visits(ui, {
  play: () => play, on: () => family.visits, many: () => family.crowd,
  move: async (to) => { if (!play) return; const p = play.player; spend(); play.dispose(); play = null; const game = to?.game ?? await openGame(p); play = new Play(stage, ui, p, game, hooks, to?.host); },
});
/** Who is playing? Also where a new player begins. */
function who() {
  calm();
  const sheet = el('sheet'), p = el('page');
  p.append(sheet);
  sheet.append(el('', 'Who is playing?', 'h1'));
  const row = el('pair');
  for (const f of family.players) row.append(wide(f.name, () => start(f), 'sun'));
  if (family.players.length < 4) row.append(wide('New player', newPlayer));
  sheet.append(row, el('task', ready ? 'Saved on this iPad. You can play without internet.' : 'Getting ready to play without internet…', 'p'));
  const foot = el('pair'); if (play) foot.append(wide('Back', () => show(null))); foot.append(wide('Grown-ups', () => void grownUps())); sheet.append(foot);
  show(p);
}
function newPlayer() {
  const p = el('page'), sheet = el('sheet'), name = document.createElement('input'), row = el('pair');
  name.placeholder = 'Your play name'; name.maxLength = 12; name.autocomplete = 'off'; name.setAttribute('aria-label', 'Your play name');
  let mode: Mode = 'easy';
  const choice = (m: Mode, a: string, b: string) => { const x = wide(a, () => { mode = m; sfx.lift(); for (const c of row.children) c.classList.toggle('chosen', c === x); }, m === mode ? 'chosen' : ''); x.append(el('', b, 'small')); return x; };
  row.append(choice('easy', 'Little orders', 'Count and pack'), choice('tricky', 'Big orders', 'Fractions, prices, puzzles'));
  let born = 0; const when = months({ name: '' }, (n) => { born = n; });
  const go = async () => {
    const n: Player = { id: `p${Date.now()}`, name: name.value.trim() || 'Captain', mode, ...(born ? { born } : {}) };
    family.players.push(n); await keepFamily(family); await start(n);
  };
  name.addEventListener('keydown', (e) => { if (e.key === 'Enter') void go(); });
  sheet.append(el('', 'Welcome to Our Town!', 'h1'), name, when, row, wide('Play', () => void go(), 'sun'));
  const foot = el('pair'); if (family.players.length) foot.append(wide('Back', who)); foot.append(wide('Grown-ups', () => void grownUps())); sheet.append(foot);
  p.append(sheet);
  show(p);
}

/** The town is saved and put away first, so that nothing can write over a backup that is put back. */
async function grownUps() {
  if (grown) return;
  grown = true;
  try {
    if (!(await gate(ui, family))) return;
    await visits.stop(); spend(); if (play) { await keepGame(play.player, play.game); play.dispose(); play = null; stage.scene.add(scenery); stage.go({ x: 8, y: 0.6, z: 1, w: 31, h: 17, pitch: 0.6 }, true); }
    await grownPage(ui, family);
    setSound(family.sound); setMusic(family.music);
    if (family.players.length) who(); else newPlayer();
  } finally { grown = false; }
}
// ---- play time: only while the game is open and somebody plays
function spend() {
  const s = Math.round(fresh); fresh = 0;
  if (!s || !play) return;
  time.total += s; time.days[day()] = (time.days[day()] ?? 0) + s; void keepTime(play.player, time);
}
function clock(s: number) {
  if (!play || page || grown || document.hidden || Date.now() - touched > 90_000) return;
  fresh += s; run += s;
  if (fresh >= 20) spend();
  if (!family.remind || run < family.remind * 60 || play.busy || play.drags.size) return;
  const p = el('page'), sheet = el('sheet'); run = 0;
  sheet.append(el('', 'Time to stretch!', 'h1'), el('', `You played for ${family.remind} minutes. Drink some water and look out of a window.`), wide('Okay', () => show(null), 'sun'));
  p.append(sheet); show(p);
}
document.addEventListener('pointerdown', () => { if (Date.now() - touched > 300_000) run = 0; touched = Date.now(); }, true);

const stage = new Stage(root), scenery = new Group(), shop = bakery();
shop.position.x = BX; scenery.add(town(), shop, house({ ...newTown(), parts: { walls: true, window: true, garden: true, roof: true } })); stage.scene.add(scenery);
// ---- fingers: every finger can hold its own thing
const canvas = stage.renderer.domElement, began = new Map<number, [number, number, boolean]>();
canvas.addEventListener('pointerdown', (e) => { if (!play || page) return; canvas.setPointerCapture(e.pointerId); (document.activeElement as HTMLElement | null)?.blur(); play.down(e.pointerId, e.clientX, e.clientY); began.set(e.pointerId, [e.clientX, e.clientY, play.free(e.pointerId)]); });
canvas.addEventListener('pointermove', (e) => play?.move(e.pointerId, e.clientX, e.clientY));
const end = (lost: boolean) => (e: PointerEvent) => {
  const b = began.get(e.pointerId); began.delete(e.pointerId);
  play?.up(e.pointerId, lost);
  if (b?.[2] && !lost && Math.hypot(e.clientX - b[0], e.clientY - b[1]) < 12) play?.poke(e.clientX, e.clientY);
};
canvas.addEventListener('pointerup', end(false)); canvas.addEventListener('pointercancel', end(true));
for (const n of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(n, (e) => e.preventDefault());
document.addEventListener('touchmove', (e) => { if (e.target === canvas && e.cancelable) e.preventDefault(); }, { passive: false });
addEventListener('resize', () => { if (play) play.resize(); else stage.size(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { spend(); play?.keep(true); } });
addEventListener('pagehide', () => { spend(); play?.keep(true); });

let last = 0;
stage.renderer.setAnimationLoop((t) => {
  const real = Math.min(1, (t - last) / 1000 || 0.016), dt = Math.min(0.05, real); last = t; clock(real);
  play?.tick(dt); stage.frame(dt); play?.after(); visits.tick(dt);
});

// ---- offline, and new versions only at a calm moment
let waiting: ServiceWorker | null = null;
/** Every file is on the iPad now. */
let ready = false;
function calm() { if (!visits.active) waiting?.postMessage('now'); }
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) location.reload(); });
  void navigator.serviceWorker.ready.then(() => { ready = true; for (const e of document.querySelectorAll('.sheet p.task')) if (e.textContent!.startsWith('Getting')) e.textContent = 'Saved on this iPad. You can play without internet.'; });
  void navigator.serviceWorker.register('./sw.js').then((r) => {
    const look = () => { waiting = r.waiting; if (waiting && !play && !grown) calm(); };
    look(); r.addEventListener('updatefound', () => r.installing?.addEventListener('statechange', look));
  }).catch(() => {});
}
void navigator.storage?.persist?.();

void openFamily().then(async (f) => {
  family = f; setSound(f.sound); setMusic(f.music);
  if (location.hash === '#test') stage.sun.shadow.mapSize.set(512, 512); // test computers have no graphics chip
  if (location.hash === '#test') Object.assign(window, { town: { body: () => play?.folk.me.a, face: (r: number) => { if (play) play.walk.ry = r; }, blank: () => WARE_IDS.filter((w) => { try { gear(w); return false; } catch { return true; } }), visit: () => visits.state(), where: (w: string) => play?.where(w), game: () => play && JSON.parse(JSON.stringify(play.game)), place: () => play?.place, load: () => ({ calls: stage.renderer.info.render.calls, corners: stage.renderer.info.render.triangles }), story: () => play?.go('home'), newTown, clock, days: (n: number) => { if (play) play.t.fate.clock += n; }, earn: (coins: number, jobs: number) => { if (play) { play.t.coins += coins; play.t.jobs += jobs; } } } });
  const p = f.players.find((x) => x.id === f.last) ?? f.players[0];
  if (p) { await start(p); if (f.players.length > 1) who(); } else newPlayer();
});
