import 'pixi.js/unsafe-eval'; // lets the strict security policy stay on
import { Application, Container, Graphics, Rectangle } from 'pixi.js';
import './style.css';
import { drawMap, MAP, type WorldId } from './art/map.ts';
import { Person, shirt } from './art/person.ts';
import { Toy } from './art/toy.ts';
import { SIZE } from './art/things.ts';
import type { Played } from './learning/games.ts';
import { Scene, type Saved } from './locations/scene.ts';
import { newPlayer, openFamily, repairFamily, repairSaved, today, type Family, type Player, type Time } from './save/family.ts';
import { all, backup, forget, isBackup, load, restore, save } from './save/store.ts';
import { musicOn, setMood, setMusic, setSound, soundOn } from './sound/sound.ts';
import { askNickname, dressPage, Hud, note } from './view/hud.ts';
import { Lobby } from './view/lobby.ts';
import { askWorld, mapPage, placePage, shopPage, stickerPage, whoPage } from './view/pages.ts';
import { gate, parentPage, stretch } from './view/parent.ts';
import { GAMES, PLACES } from './world/places.ts';
import { HAIRS, SHIRTS, type GameId, type Kind, type Look, type PlaceId, type Shirt } from './world/world.ts';

const root = document.getElementById('game')!;
const ui = document.getElementById('ui')!;

let warned = false;
let closed = false; // no more saving once a reset or a backup has replaced everything
function cannotSave(e: unknown) {
  console.error(e);
  if (warned) return;
  warned = true;
  note(ui, 'Grown-up: this iPad is not saving the game right now.', 12);
}
const keep = (store: 'kv' | 'played', value: unknown, key?: string) => { if (!closed) save(store, value, key).catch(cannotSave); };
/** A new version only starts on the map or the player page, never in the middle of play. */
const update = { waiting: null as ServiceWorker | null, ready: false, calm: () => false };
function freshen() {
  if (!update.calm()) return;
  if (update.ready) { update.ready = false; setTimeout(() => location.reload(), 400); } // a moment to finish saving
  else { update.waiting?.postMessage('now'); update.waiting = null; }
}
const copy = (c: HTMLCanvasElement) => {
  const n = document.createElement('canvas');
  n.width = c.width; n.height = c.height;
  n.getContext('2d')!.drawImage(c, 0, 0);
  return n;
};

async function main() {
  let family: Family = repairFamily(undefined);
  try { family = await openFamily(); } catch (e) { cannotSave(e); }
  setSound(family.sound); setMusic(family.music);
  const keepFamily = () => keep('kv', family, 'family');

  const app = new Application();
  await app.init({
    preference: 'webgl', antialias: true, autoDensity: true, backgroundColor: 0xbfe3e0,
    resolution: Math.min(2, window.devicePixelRatio || 1), width: root.clientWidth, height: root.clientHeight,
  });
  const view = app.canvas;
  root.append(view);

  let me: Player = family.players.find((p) => p.id === family.last) ?? family.players[0] ?? newPlayer('p1', 'Captain', 'town');
  let scene: Scene | null = null;
  let hud: Hud | null = null;
  const lobby = new Lobby(me.look);
  app.stage.addChild(lobby);

  const fit = () => {
    const w = root.clientWidth, h = root.clientHeight;
    if (!w || !h) return;
    app.renderer.resize(w, h);
    scene?.layout(w, h);
    lobby.layout(w, h);
  };
  fit();
  new ResizeObserver(fit).observe(root);

  // ---- little pictures, drawn once and kept
  const snap = (target: Container, x: number, y: number, w: number, h: number, wide: number) =>
    app.renderer.extract.canvas({ target, frame: new Rectangle(x, y, w, h), resolution: wide / w }) as HTMLCanvasElement;
  const kept = new Map<string, HTMLCanvasElement>();
  const picture = (kind: Kind, v?: string) => {
    const key = `${kind}|${v ?? ''}`;
    if (!kept.has(key)) {
      const toy = new Toy(kind).draw(v === undefined ? { drink: 0xff9dbb } : { v, drink: 0xff9dbb });
      const box = new Container();
      box.addChild(toy);
      const [w, h] = SIZE[kind], side = Math.max(w, h) + 14;
      kept.set(key, kind === 'card' ? snap(box, -215, -70, 430, 76, 430) : snap(box, -side / 2, -h / 2 - side / 2, side, side, 180));
      box.destroy({ children: true });
    }
    return copy(kept.get(key)!);
  };
  const mapOf = (w: WorldId) => {
    const key = `map:${w}`;
    if (!kept.has(key)) { const g = drawMap(w); kept.set(key, snap(g, 0, 0, MAP.w, MAP.h, 1400)); g.destroy(); }
    return copy(kept.get(key)!);
  };
  const maps = () => ({ town: mapOf('town'), island: mapOf('island') });
  const portrait = (look: Look, wide: number, y = -366, h = 216) => {
    const p = new Person(look);
    p.live(0.001, null);
    const box = new Container();
    box.addChild(p);
    const c = snap(box, -104, y, 208, h, wide);
    box.destroy({ children: true });
    return c;
  };

  // ---- places. Only one is awake at a time, which keeps the iPad cool.
  function leave() {
    if (!scene) return;
    scene.letGo();
    keep('kv', scene.s, `${me.id}:${scene.place}`);
    hud?.remove(); hud = null;
    scene.destroy({ children: true });
    scene = null;
  }
  async function visit(place: PlaceId) {
    leave();
    let saved: Saved | undefined;
    try { saved = await load<Saved>(`${me.id}:${place}`); } catch (e) { cannotSave(e); }
    const s = repairSaved(saved, place);
    s.world.people.me.look = { ...me.look };
    const player = me;
    scene = new Scene(s, {
      save: (x) => keep('kv', x, `${player.id}:${place}`),
      played: (p) => keep('played', { ...p, who: player.id }),
      talk: () => hud?.draw(),
      tidied: (u) => hud?.tidied(u),
      look: (l) => { player.look = { ...l }; keepFamily(); },
      star: (g) => {
        player.stars++; player.coins += 2;
        const fresh = !player.stickers.includes(g);
        if (fresh) { player.stickers.push(g); note(ui, 'New sticker!', 3); }
        hud?.star(player.stars, player.coins);
        keepFamily();
      },
      picture,
    }, new Set(player.owned));
    app.stage.addChildAt(scene, 0);
    hud = new Hud(ui, scene, audio, () => home(), PLACES[place].paint ? () => shop(place) : null);
    hud.star(player.stars, player.coins, false);
    hud.draw();
    fit();
    return scene;
  }
  const audio = () => { family.sound = soundOn(); family.music = musicOn(); keepFamily(); };

  // ---- pages
  let page: HTMLElement | null = null;
  let busy = false; // a second tap while a page opens does nothing
  const once = <A extends unknown[]>(f: (...a: A) => Promise<unknown>) => (...a: A) => { if (busy) return; busy = true; f(...a).catch((e) => { console.error(e); note(ui, 'Oops! Please try that again.'); }).finally(() => { busy = false; freshen(); }); };
  let resting = false; // on the map or the player page
  update.calm = () => resting && !busy;
  const show = (inGame: boolean) => { resting = false; page?.remove(); page = null; if (scene) scene.visible = inGame; lobby.visible = !inGame; hud?.show(inGame); };

  const play = (g: GameId | null) => {
    show(true);
    if (g && scene) { scene.goTo(g, true); if (!(scene.s.round.stage === 'asked' && scene.s.round.game === g)) scene.start(g); }
    hud?.draw();
  };
  const home = () => {
    leave();
    show(false);
    lobby.inside = false; fit();
    lobby.dress(me.look);
    setMood(me.world);
    page = mapPage(ui, {
      player: me, maps: maps(), audio, go: once(open), dress, stickers, who, grown,
      world: (w) => { me.world = w; setMood(w); keepFamily(); },
    });
    resting = true; freshen();
  };
  /** A place with games first shows them as tiles. A room to decorate opens at once. */
  async function open(place: PlaceId) {
    const s = await visit(place);
    setMood(PLACES[place].paint ? 'cosy' : PLACES[place].world ? 'island' : 'town');
    if (!PLACES[place].games.length) return play(null);
    s.visible = true;
    s.update(0.001); // everything in place before the pictures are taken
    const holder = s.parent!;
    const old = [s.x, s.y, s.scale.x];
    s.position.set(0); s.scale.set(1);
    lobby.visible = false;
    const pics = Object.fromEntries(PLACES[place].games.map((g) => [g, snap(holder, GAMES[g].shot - 290, 330, 580, 520, 420)])) as Record<GameId, HTMLCanvasElement>;
    const big = snap(holder, place === 'library' ? 560 : 100, 60, 1500, 880, 1000);
    s.position.set(old[0], old[1]); s.scale.set(old[2]);
    show(false);
    lobby.inside = true; fit();
    page = placePage(ui, { player: me, place, big, pics, play, back: home });
  }
  const shop = (place: PlaceId) => {
    show(false);
    lobby.inside = true; fit();
    const player = me;
    page = shopPage(ui, {
      player, place, picture, back: () => play(null),
      buy: (id, price) => { player.coins -= price; player.owned.push(`${place}:${id}`); keepFamily(); play(null); scene?.bought(id); hud?.star(player.stars, player.coins); },
    });
  };
  const stickers = () => { show(false); lobby.inside = true; fit(); page = stickerPage(ui, { player: me, picture, back: home }); };
  const dress = () => {
    show(false);
    lobby.inside = false; fit();
    const shirts = Object.fromEntries(SHIRTS.map((s) => {
      const g = new Graphics();
      shirt(g, s, 0, 0);
      const c = snap(g, -58, -6, 116, 122, 180);
      g.destroy();
      return [s, c];
    })) as Record<Shirt, HTMLCanvasElement>;
    const hairs = Object.fromEntries(HAIRS.map((hair) => [hair, portrait({ ...me.look, hair }, 200)]));
    page = dressPage(ui, { look: me.look, stars: me.stars, shirts, hairs, change: (l) => { me.look = l; lobby.dress(l); keepFamily(); }, done: home });
  };
  const become = (id: string) => { me = family.players.find((p) => p.id === id)!; family.last = id; played = 0; reminded = 0; keepFamily(); home(); };
  const who = () => {
    leave(); show(false);
    lobby.inside = true; fit();
    page = whoPage(ui, { players: family.players, faces: Object.fromEntries(family.players.map((p) => [p.id, portrait(p.look, 300)])), pick: become, add: once(add), grown });
    resting = true; freshen();
  };
  async function add() {
    show(false);
    lobby.inside = true; fit();
    const nickname = await askNickname(ui, family.players.length > 0);
    if (nickname === null) return who();
    const world = await askWorld(ui, maps());
    const n = 1 + Math.max(0, ...family.players.map((p) => Number(p.id.slice(1)) || 0));
    me = newPlayer(`p${n}`, nickname, world);
    family.players.push(me);
    family.last = me.id;
    keepFamily();
    lobby.dress(me.look);
    dress(); // a new player makes their own character first
  }
  const grown = once(async () => {
    if (!(await gate(ui, family, (c) => { family.code = c; keepFamily(); }))) return;
    keepTime();
    const list = await all<Played>('played');
    const times = Object.fromEntries(await Promise.all(family.players.map(async (p) => [p.id, (await load<Time>(`${p.id}:time`)) ?? { total: 0, days: {} }] as const)));
    leave(); show(false);
    lobby.inside = true; fit();
    page = parentPage(ui, {
      family, played: list, times,
      remind: (m) => { family.remind = m; reminded = played = 0; keepFamily(); },
      exportFile: async () => {
        try {
          const file = new File([JSON.stringify(await backup())], `dollhouse-backup-${today()}.json`, { type: 'application/json' });
          if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [file] })) {
            try { await navigator.share({ files: [file] }); return 'Backup saved or shared where you chose.'; }
            catch (e) { if ((e as Error).name === 'AbortError') return 'Closed without saving a backup.'; }
          }
          const a = document.createElement('a');
          a.href = URL.createObjectURL(file);
          a.download = file.name;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
          return `Look for ${file.name} in your downloads.`;
        } catch (e) { console.error(e); return 'The backup could not be made. Nothing was changed.'; }
      },
      importFile: async (f) => {
        try {
          const b: unknown = JSON.parse(await f.text());
          if (!isBackup(b)) return 'This is not a backup from this game. Nothing was changed.';
          closed = true;
          await restore(b);
          location.reload();
          return 'Done. Starting again…';
        } catch (e) { closed = false; console.warn(e); return 'This file could not be read. Nothing was changed.'; }
      },
      reset: async (id) => {
        closed = true;
        const players = family.players.filter((p) => p.id !== id);
        try { await forget(id, { ...family, players }); location.reload(); } catch (e) { closed = false; cannotSave(e); }
      },
      back: () => (family.players.length > 1 ? who() : home()),
    });
  });

  // ---- time played, counted only while the game is open in front of the child
  let played = 0, reminded = 0, fresh = 0;
  function keepTime() {
    const s = Math.round(fresh), id = me.id;
    if (!s || !family.players.includes(me)) return;
    fresh = 0;
    load<Time>(`${id}:time`).then((t) => {
      const time = t ?? { total: 0, days: {} };
      time.total += s;
      time.days[today()] = (time.days[today()] ?? 0) + s;
      keep('kv', time, `${id}:time`);
    }).catch(cannotSave);
  }

  // Every finger is followed on its own, so two children can play at once.
  const at = (e: PointerEvent): [number, number, number, number] => [e.pointerId, e.clientX, e.clientY, e.timeStamp];
  view.addEventListener('pointerdown', (e) => {
    if (e.button > 0) return;
    if (!scene?.visible) return lobby.hello();
    view.setPointerCapture(e.pointerId);
    scene.down(...at(e));
  });
  view.addEventListener('pointermove', (e) => scene?.move(...at(e)));
  view.addEventListener('pointerup', (e) => scene?.up(e.pointerId, e.timeStamp));
  for (const n of ['pointercancel', 'lostpointercapture'] as const) view.addEventListener(n, (e) => scene?.up(e.pointerId));
  for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) {
    document.addEventListener(n, (e) => { if (e.target === view || n === 'gesturestart') e.preventDefault(); }, { passive: false });
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    if (scene) { scene.letGo(); keep('kv', scene.s, `${me.id}:${scene.place}`); }
    keepTime();
  });
  // iPadOS may drop the drawing surface while asleep. Everything is saved, so just start again.
  view.addEventListener('webglcontextlost', () => {
    const again = () => { if (!document.hidden) location.reload(); };
    document.addEventListener('visibilitychange', again);
    setTimeout(again, 600);
  });

  app.ticker.add((t) => {
    const real = Math.min(1, t.deltaMS / 1000), dt = Math.min(0.033, real);
    if (scene?.visible) {
      played += real; fresh += real;
      if (fresh > 20) keepTime();
      if (family.remind && played - reminded > family.remind * 60) { reminded = played; stretch(ui, Math.round(played / 60)); }
      scene.update(dt);
      hud?.follow(root.clientWidth, root.clientHeight);
    } else lobby.update(dt);
  });

  if (!family.players.length) { add().catch((e) => console.error(e)); navigator.storage?.persist?.().catch(() => {}); }
  else if (family.players.length > 1) who();
  else home();
}

/** Gets the game ready for offline play, and finds new versions by itself. */
async function goOffline() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  const sw = navigator.serviceWorker;
  let had = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (had) { update.ready = true; freshen(); } had = true; });
  const reg = await sw.register('./sw.js');
  const found = () => {
    const next = reg.installing;
    next?.addEventListener('statechange', () => { if (next.state === 'installed' && sw.controller) { update.waiting = next; freshen(); } });
  };
  reg.addEventListener('updatefound', found);
  found();
  if (reg.waiting && sw.controller) { update.waiting = reg.waiting; freshen(); }
  // Coming back to a sleeping game looks for a new version too. Without internet nothing happens.
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  const first = !had;
  await sw.ready;
  if (first) note(ui, 'Ready to play without internet.');
}

main().catch((e) => { console.error(e); note(ui, 'Grown-up: the game could not start. Close it and open it again.', 60); });
goOffline().catch((e) => { console.error(e); note(ui, 'Grown-up: offline play is not ready. Open once with internet.', 10); });
