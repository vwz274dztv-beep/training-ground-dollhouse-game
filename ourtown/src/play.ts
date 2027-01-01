// One child's town: joins the rules, the 3D stage and the buttons.
import type { Camera } from './snaps.ts';
import type { Together } from './together.ts';
import { Desk } from './desk.ts';
import { Group, Vector3, type Object3D } from 'three';
import { keepFelt, keepGame, keepNote, type Game, type Player } from './save/family.ts';
import type { Mood } from './sound/music.ts';
import { live, LOW, NEED_IDS, NEEDS, weak } from './world/life.ts';
import { feast } from './world/year.ts';
import { homeCost } from './world/goods.ts';
import { sfx, setMood } from './sound/sound.ts';
import { bake, bakery, bell, BOX, box, BX, gift, house, item, LIGHTS, PETS, sign, slot, sock, town as makeTown, TRAY } from './three/models.ts';
import { bust, Person, type Dress } from './three/person.ts';
import { become, CHARMS, CLIPS, CUFFS, EARS, FREE, KICKS, NAILS, PACKS, STREAKS, TINTS, CURTAINS, CUTS, EYES, FLOORS, FORM_NAMES, FORMS, FRAMES, GROUNDS, GROWN_NAMES, HAIRS, HAIRS_, hairs, LEGS, LOWS, makeover, PANES, PAPERS, ROOFS, SHOES, SKINS, surprise, THEMES_, TOPS, undo, WALLS, type Before, type Ground, type Low, type Pane, type Paper } from './world/style.ts';
import { Plane, type Stage, type View } from './three/stage.ts';
import { audio, Bubble, button, el, fly, ICON, wide } from './ui.ts';
import { adjust, ask, BAKES, check, hint, money, PAY, PRICE, ROOM, SHIFT, step, TAGS, TOPIC, type Bake, type Order } from './world/bakery.ts';
import { payday } from './world/deals.ts';
import { askTill, checkTill, COINS, GOODS, hintTill, said, stepTill, TILL, worth, type Good } from './world/till.ts';
import { Home, USES } from './home.ts';
import { Jam } from './jam.ts';
import { Society } from './society.ts';
import { Walk } from './walk.ts';
import { Careers, isCareer, outfit } from './careers.ts';
import { shift, tall } from './world/career.ts';
import { isTrade, Trade } from './trade.ts';
import { houses } from './three/metro.ts';
import { DOORS, HOUSE_IDS, landAt, roomAt, type House } from './world/streets.ts';
import type { JobId } from './world/study.ts';
import { WEATHER } from './world/town.ts';
import { AT, coin, dish, good } from './three/places.ts';
import { build, get, itemAt, kind, KINDS, LEFT, PARTS, put, ready, right, riders, seat, span, stand, store, turn, Z, type Item, type KindId, type Look, type PartId, type PersonId, type Town } from './world/town.ts';

export type Place = 'town' | 'home' | 'bakery' | 'market' | 'post' | 'bank' | 'hall' | 'park' | 'walk' | 'school' | 'film' | 'law' | 'music' | 'sport' | 'arena' | House;
const OUT = (p: Place): p is 'town' | 'home' | 'walk' => p === 'town' || p === 'home' || p === 'walk';
type Tray = { b: string; g: Group; at: Vector3 };
type Counter = { x: number; trays: Tray[]; pack: Puppet; ring: Puppet; boss: Person; name: string };
/** Something that can hop, squash and glide to where the rules say it is. */
export class Puppet {
  x = 0; y = 0; z = 0; ry = 0; rx = 0; hop = 0; vy = 0; squash = 0; vs = 0; held = false; size = 1; want = 1;
  constructor(public g: Object3D) { g.rotation.order = 'YXZ'; }
  to(x: number, y: number, z: number, ry = 0, now = false) { this.x = x; this.y = y; this.z = z; this.ry = ry; if (now) { this.g.position.set(x, y, z); this.g.rotation.y = ry; } return this; }
  /** Nobody jumps again in the air, however often a finger taps. Balls may be kicked there. */
  jump(v = 3) { if (this.g instanceof Person && this.hop > 0.12) return; this.vy = v; }
  /** How strongly the ground pulls: less on the Moon. */
  pull = 22;
  boing(v = 4) { this.vs = -v; }
  /** Says true at the moment it lands. */
  tick(dt: number) {
    const k = 1 - Math.exp(-dt * (this.held ? 30 : 13)), p = this.g.position;
    let turnBy = this.ry - this.g.rotation.y; turnBy = Math.atan2(Math.sin(turnBy), Math.cos(turnBy));
    p.x += (this.x - p.x) * k; p.z += (this.z - p.z) * k; this.g.rotation.y += turnBy * k; this.g.rotation.x += (this.rx - this.g.rotation.x) * k;
    let hit = false;
    this.vy -= this.pull * dt; this.hop += this.vy * dt;
    if (this.held || this.hop < 0) { if (this.vy < -3 && !this.held) { hit = true; this.vs = this.vy * 0.45; this.vy *= -0.3; } else this.vy = 0; this.hop = 0; }
    if (this.held) p.y += (this.y - p.y) * k;
    else { const gap = p.y - this.hop - this.y; p.y = this.y + this.hop + gap * (1 - k); }
    this.vs += (-this.squash * 260 - this.vs * 11) * dt; this.squash += this.vs * dt;
    this.squash = Math.max(-0.4, Math.min(0.4, this.squash));
    this.size += (this.want - this.size) * (1 - Math.exp(-dt * 12));
    this.g.scale.set(this.size * (1 - this.squash * 0.5), this.size * (1 + this.squash), this.size * (1 - this.squash * 0.5));
    return hit;
  }
}
export type Drag = { sx: number; sy: number; at: number; moved: boolean; p: Puppet; off: Vector3; item?: string; who?: PersonId; treat?: string; sort?: number; packed?: boolean };
const GROUND = new Plane(new Vector3(0, 1, 0), 0);
export const GLINT: Dress = { skin: '#e0a272', hair: '#4b3a86', style: 'short', top: '#7b61e0', legs: '#2d2350', hat: 'top' };
const FOLK: Dress[] = [
  { skin: '#f0c39a', hair: '#e2466e', style: 'long', top: '#3b82f6' }, { skin: '#8a5636', hair: '#1fae9b', style: 'hijab', top: '#ffd75e', legs: '#7b61e0' },
  { skin: '#e0a272', hair: '#2d1b3d', style: 'short', top: '#ff5d5d', legs: '#2d2350' }, { skin: '#a86b43', hair: '#3b2418', style: 'bun', top: '#8ccf58', legs: '#3a55b8' },
  { skin: '#f0c39a', hair: '#f0b429', style: 'curly', top: '#ff7da0' }, { skin: '#c98a5b', hair: '#7b4a2a', style: 'bob', top: '#7b61e0', legs: '#2d2350' }, { skin: '#8a5636', hair: '#2d1b3d', style: 'curly', top: '#ff9d2e' },
];
export { WALLS } from './world/style.ts';
const PAINTS = ['#7b61e0', '#3b82f6', '#1fae9b', '#62c76b', '#ffc83d', '#ff7a59', '#ff7da0', '#ffffff', '#d28f48', '#4b3a86'];

/** Where a sign may go when its own place is full, in widths and heights of the sign, nearest first. */
const SHIFTS: [number, number][] = [[0, 0], [0, 0.5], [0, -0.5], [0.35, 0], [-0.35, 0], [0, 1], [0, -1], [0.7, 0], [-0.7, 0], [0.5, 0.8], [-0.5, 0.8], [0.5, -0.8], [-0.5, -0.8], [0, 1.6], [0, -1.6], [1.1, 0], [-1.1, 0], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 2.4], [0, -2.4], [1.6, 0], [1.6, 1]];
const FRIENDS_: Record<'bo' | 'nana', Dress> = { bo: { skin: '#e0a272', hair: '#c25b2d', style: 'bun', top: '#ff9d2e', legs: '#3a55b8', hat: 'hard' }, nana: { skin: '#f0c39a', hair: '#e8e4ee', style: 'bob', top: '#3fae7a', legs: '#4b3a86' } };
export class Play {
  place: Place = 'town';
  t: Town;
  items = new Map<string, { p: Puppet; key: string }>();
  folk: Record<PersonId, { p: Puppet; a: Person }>;
  world = new Group();
  home = new Group();
  treats: Puppet[] = [];
  queue: { p: Puppet; a: Person; away?: boolean }[] = [];
  counters: { bakery: Counter; market: Counter };
  /** The other places, and everything about living together. */
  life: Society;
  careers: Careers; shops: Trade; desk: Desk; jam = new Jam(this); /** Only during a visit: the ball, the fire and the picture that friends share. */ together: Together | null = null; /** The camera of the phone, while it is open. */ camera: Camera | null = null; devices = new Home(this);
  /** Out in the streets, on your own feet. */
  walk: Walk;
  /** In the market you can shop, or work at the till. */
  till = false;
  guest: { p: Puppet; a: Person; extra?: Puppet } | null = null;
  drags = new Map<number, Drag>();
  hands = new Map<number, { x: number; y: number }>();
  layer = el('layer');
  bubble: Bubble; second: Bubble; tools: Bubble;
  private door!: HTMLElement; purse = el('purse'); left = el('bar left'); bar = el('bar right');
  panel = el('panel'); pins: { e: HTMLElement; at: Vector3; w?: number; h?: number; spot?: number }[] = [];
  tab: 'build' | 'things' | 'colours' | 'look' = 'build'; private part: 'me' | 'face' | 'hair' | 'clothes' | 'extras' = 'me'; private before: Before | null = null;
  chosen: string | null = null;
  thumbs = new Map<string, HTMLCanvasElement>();
  /** The topics of this job, for the question how it felt. */
  did: string[] = [];
  began = 0; busy = false; saveSoon = 0; waits: { t: number; f: () => void }[] = [];
  board!: Object3D; post!: Object3D;
  /** A question from a story. It comes back until it is answered. */
  asking: (() => void) | null = null;
  pointer: { p: Puppet; until: number }[] = [];

  constructor(public stage: Stage, ui: HTMLElement, public player: Player, public game: Game, public hooks: { who: () => void; audio: () => void; thieves: () => boolean; chapters: () => boolean; players: () => Player[]; born: (p: Player, month: number) => void }, /** The friend whose town this is. Empty at home. A guest saves nothing. */ public visiting = '') {
    this.t = game.town;
    ui.append(this.layer);
    this.bubble = new Bubble(this.layer); this.second = new Bubble(this.layer); this.tools = new Bubble(this.layer);
    this.tools.e.classList.add('toolbox');
    const b = bakery(); b.position.x = BX;
    this.world.add(makeTown(), b, this.home);
    const board = sign(`${visiting || player.name}'s house`, 3.4, 0.72); board.position.set(LEFT - 0.2, 1.05, 3.9); this.world.add(board); this.board = board;
    const post = item('table'); post.scale.set(0.12, 1.1, 0.12); post.position.set(LEFT - 0.2, 0, 3.8); this.world.add(post); this.post = post;
    const counter = (x: number, kinds: readonly string[], model: (k: string) => Object3D, tag: (k: string) => string, hold: Object3D, name: string, d: Dress): Counter => {
      const trays = kinds.map((k, i) => {
        const g = new Group(), coins = name !== 'Pim';
        for (let n = 0; n < (coins ? 3 : 6); n++) { const m = model(k); m.position.set(((n % 3) - 1) * 0.42, n < 3 && !coins ? 0.13 : 0, n < 3 && !coins ? -0.19 : 0.12); g.add(m); }
        g.position.set(x + TRAY(i), 1.29, -2.43); g.rotation.x = 0.2; this.world.add(g);
        const s = sign(tag(k), 0.72, 0.3, '#ffffff', '#3b2a4a'); s.position.set(x + TRAY(i), 0.72, -2.1); this.world.add(s);
        return { b: k, g, at: g.position.clone() };
      });
      const boss = new Person(d); boss.busy = 'wipe'; boss.position.set(x + 2.2, 0, -0.9); boss.rotation.y = -0.35;
      const c = { x, trays, boss, name, pack: new Puppet(hold).to(x + BOX.x, BOX.y, BOX.z, 0, true), ring: new Puppet(bell()).to(x + 1.35, 1.01, 1.1, 0, true) };
      this.world.add(c.pack.g, c.ring.g, boss);
      return c;
    };
    this.counters = {
      bakery: counter(BX, BAKES, (k) => bake(k as Bake), (k) => money(PRICE[k as Bake]), box(), 'Pim', { skin: '#f0c39a', hair: '#6b3b21', style: 'short', top: '#ffffff', legs: '#2d2350', hat: 'chef', apron: '#ff9d4d' }),
      market: counter(AT.market[0], COINS[player.mode], coin, (k) => said(worth(k), player.mode), dish(), 'Tula', { skin: '#a86b43', hair: '#2d1b3d', style: 'bun', top: '#ffc83d', legs: '#3a55b8', apron: '#1fae9b' }),
    };
    this.life = new Society(this); this.careers = new Careers(this); this.world.add(houses()); this.shops = new Trade(this); this.desk = new Desk(this); this.walk = new Walk(this);
    const person = (d: Dress) => { const a = new Person(d); this.world.add(a); return { a, p: new Puppet(a) }; };
    this.folk = { me: person(outfit(this.t)), bo: person(FRIENDS_.bo), nana: person(FRIENDS_.nana) };
    stage.scene.add(this.world);
    this.rebuild(); this.sync(true);
    this.left.append(button(ICON.map, 'Town', () => this.go('town'), 'violet'), button(ICON.walk, 'Go outside', () => this.go('walk'), 'sun'), this.purse); this.purse.addEventListener('click', () => { if (!this.visiting && this.place !== 'town') { sfx.lift(); this.walk.living.page(); } });
    this.bar.append(button(ICON.build, 'Build and buy', () => this.open(!!this.panel.hidden), 'sun'), button(ICON.shirt, 'My look', () => { this.go('home'); this.ask(null); this.waits = []; this.open(true, 'look'); }), button(ICON.dream, 'My dream', () => this.careers.dreams()), button(ICON.sun, 'Weather', () => { this.t.weather = WEATHER[(WEATHER.indexOf(this.t.weather) + 1) % WEATHER.length]; sfx.lift(); this.walk.lands.air(); this.keep(); }), button(ICON.moon, 'Day or night', () => { this.t.night = !this.t.night; sfx.lift(); this.walk.lands.air(); this.keep(); }), button(ICON.bag, 'My bag', () => this.walk.bag.page()), button(ICON.pc, 'My computer', () => void this.desk.open()), button(ICON.phone, 'My phone', () => this.walk.phone.home(), 'phone'), this.door = button(ICON.friend, 'My guests', () => this.guests()), ...audio(hooks.audio));
    this.panel.hidden = true;
    this.layer.append(this.left, this.bar, this.panel);
    this.money();
    this.go('walk', true);
  }
  dispose() {
    this.walk.dispose();
    this.keep(true);
    this.stage.scene.remove(this.world);
    this.layer.remove();
  }

  // ---- saving
  keep(now = false) { if (this.visiting) return; clearTimeout(this.saveSoon); this.saveSoon = now ? 0 : window.setTimeout(() => this.keep(true), 150); if (now) { if (live(this.t)) this.money(); void keepGame(this.player, this.game); } }
  later(t: number, f: () => void) { this.waits.push({ t, f }); }

  /** New clothes, or some years older. */
  dress() { const f = this.folk.me, pose = f.a.pose; this.world.remove(f.a); f.a = new Person(outfit(this.t)); f.a.pose = pose; f.a.rotation.copy(f.p.g.rotation); f.a.rotation.order = 'YXZ'; f.a.position.copy(f.p.g.position); f.p.g = f.a; f.p.boing(5); this.world.add(f.a); }

  // ---- moving between places
  go(to: Place, now = false) {
    if (this.walk.jail.inside) to = 'law'; else if (this.walk.jail.chased && to !== 'walk') { this.walk.jail.caught(); return; }
    const cell = this.walk.jail.inside;
    if (!cell && to !== 'walk' && to !== 'town' && !this.walk.chapters.door(to)) { this.walk.chapters.wait(to); return; }
    if (this.visiting && to !== 'walk' && to !== 'town' && to !== 'home') return;
    this.dropAll(); this.walk.leave(to);
    this.place = to; this.did = []; this.busy = false; this.waits = []; this.asking = null; this.point(); this.money();
    this.bubble.hide(); this.second.hide(); this.choose(null); this.panel.hidden = true;
    this.leave(); this.till = false; this.life.leave(); this.careers.leave(); this.shops.leave(); for (const e of this.layer.querySelectorAll('.page')) e.remove();
    for (const q of this.queue) this.world.remove(q.a);
    this.queue = []; while (this.treats.length) this.world.remove(this.treats.pop()!.g);
    for (const p of this.pins) p.e.remove();
    this.pins = [];
    (this.left.firstChild as HTMLElement).replaceWith(to === 'town' || cell ? button(ICON.who, 'Who is playing?', this.hooks.who, 'violet') : button(ICON.map, 'Town', () => this.go('town'), 'violet'));
    (this.left.children[1] as HTMLElement).hidden = to === 'walk' || cell; (this.bar.children[1] as HTMLElement).hidden = to !== 'walk' || this.walk.away; (this.bar.children[2] as HTMLElement).hidden = to !== 'walk' && to !== 'town'; (this.bar.children[3] as HTMLElement).hidden = (this.bar.children[4] as HTMLElement).hidden = to !== 'walk' || this.walk.away;
    (this.bar.firstChild as HTMLElement).hidden = to !== 'home'; (this.bar.children[5] as HTMLElement).hidden = to !== 'walk' && to !== 'home'; (this.bar.children[6] as HTMLElement).hidden = to !== 'home' || !!this.visiting; (this.bar.children[7] as HTMLElement).hidden = (to !== 'walk' && to !== 'home') || !!this.visiting;
    if (this.visiting) { for (let i = 0; i < 6; i++) (this.bar.children[i] as HTMLElement).hidden = true; this.purse.hidden = true; (this.left.firstChild as HTMLElement).hidden = to === 'town'; }
    this.door.hidden = to !== 'home' || !!this.visiting; this.tools_();
    setMood(this.mood());
    this.frameView(now, true);
    if (to === 'town' && !this.walk.away) {
      const pin = (text: string, at: Vector3, f: () => void, cls = '') => { const e = wide(text, f, `place ${cls}`); this.layer.append(e); this.pins.push({ e, at }); };
      pin(this.visiting ? `${this.visiting}'s house` : this.t.jobs ? 'My house' : 'My land', new Vector3((LEFT + right(this.t)) / 2, this.t.parts.walls ? 3.6 : 1.6, 0), () => this.go('home'));
      pin('Bakery', new Vector3(BX, 3.9, 0), () => this.enter('bakery'), this.t.jobs ? '' : 'sun');
      const ch = this.walk.chapters;
      for (const [to, name] of [['market', 'Market'], ['post', 'Post office'], ['bank', 'Bank'], ['hall', 'Town hall'], ['park', 'Park'], ['school', 'School'], ['film', 'Film studio'], ['law', 'Police'], ['music', 'Music hall'], ['sport', 'Sports club'], ['fight', 'Fight school'], ['beauty', 'Beauty parlour']] as const) if (ch.door(to) || ch.soon(to)) pin(name, new Vector3(AT[to][0], to === 'park' ? 1.6 : 3.9, AT[to][1]), () => this.enter(to), ch.door(to) ? '' : 'soon');
    }
    if (to === 'town') this.walk.map();
    if (to === 'walk') this.walk.enter();
    if (to === 'home') this.arrive();
    if (to === 'bakery') this.work();
    if (cell) this.walk.jail.enter(); else if (isCareer(to)) this.careers.enter(to); else if (isTrade(to)) this.shops.enter(to); else if (!OUT(to) && to !== 'bakery') this.life.enter(to);
    this.walk.lands.air(now);
    this.life.show();
    this.sync();
    this.keep();
  }
  /** The dream and the phone come with their chapter. */
  tools_() { const b = this.bar.children, c = this.walk.chapters; if (!c.has(3)) (b[2] as HTMLElement).hidden = true; if (!c.has(2)) (b[7] as HTMLElement).hidden = true; }
  get asked() { return !!this.asking; }
  /** From the map into a house. A guest stops at the door. */
  enter(to: Exclude<Place, 'town' | 'walk'>) { if (this.visiting) this.walk.stand(...DOORS[to]); else this.go(to); }
  /** Next to a friend, wherever that is. */
  meet(x: number, z: number) { if (landAt(x, z) === 'town' && roomAt(this.t, x, z) === 'home') { if (this.place !== 'home') this.go('home'); } else { const r = roomAt(this.t, x, z); this.walk.stand(...(r ? DOORS[r] : [x, z] as const)); } }
  /** The host changed something, and the guest sees it. */
  renew(t: Town) { const me = this.t.people.me; Object.assign(this.t, t); this.t.people.me = me; if (me.seat && !seat(this.t, me.seat)) delete me.seat; this.rebuild(); this.sync(); this.life.show(); this.walk.lands.air(); }
  frameView(now = false, fresh = false) {
    const R = right(this.t), s = this.stage, tall = s.h > s.w, open = !this.panel.hidden || this.walk.villa.design.on;
    s.inset = { right: open && !tall && s.w > 700 ? 312 : 0, bottom: open && (tall || s.w <= 700) ? (this.walk.villa.design.on ? 452 : 312) : 0, top: tall ? 40 : 0 };
    const room = (p: Exclude<Place, 'town' | 'home' | 'walk'>): View => ({ x: AT[p][0], y: 1.4, z: AT[p][1], w: 11.3, h: 6.6, pitch: 0.42 });
    const v: Record<Exclude<Place, House>, View> = {
      town: this.walk.mapView(fresh && this.place === 'town'), walk: this.walk.view(),
      home: this.tab === 'look' && !this.panel.hidden ? { x: this.folk.me.p.x, y: 0.95, z: this.folk.me.p.z, ...(this.part === 'face' || this.part === 'hair' ? { y: 1.36, w: 1.35, h: 1.5 } : { w: 2.6, h: 2.7 }), pitch: 0.16 } : this.guest ? { x: (LEFT + R) / 2 + 0.4, y: 0.7, z: 1.4, w: R - LEFT + 2.4, h: 8.6, pitch: 0.46 } : { x: (LEFT + R) / 2, y: 1.2, z: 0.5, w: R - LEFT + 1.6, h: 7.2, pitch: 0.52 },
      bakery: room('bakery'), market: room('market'), post: room('post'), bank: room('bank'), hall: room('hall'), ...(Object.fromEntries((['school', 'film', 'law', 'music', 'sport', 'arena'] as const).map((p) => [p, { ...room(p), ...(this.careers.show ? { z: AT[p][1] + 1.5, h: 8.4, w: 11.8, pitch: 0.46 } : {}), ...(p === 'arena' ? { w: 14.6, h: 10, y: 1.7 } : {}) }])) as Record<'school' | 'film' | 'law' | 'music' | 'sport' | 'arena', View>), park: { ...room('park'), y: 0.7, w: 9.4, pitch: 0.5 },
    };
    s.go((HOUSE_IDS as string[]).includes(this.place) ? room(this.place as House) : v[this.place as 'home'], now);
  }
  resize() { this.stage.size(); this.frameView(); }

  // ---- drawing what the rules say
  rebuild() {
    this.home.clear();
    this.home.add(house(this.t));
  }
  spot(i: Item): [number, number, number, number] {
    const k = kind(i.kind);
    if (k.wall) return i.turn ? [LEFT + 0.05, 1.95, i.z, Math.PI / 2] : [i.x, 1.95, -Z + 0.06, 0];
    const on = i.on && itemAt(this.t, i.on);
    return [i.x, on ? kind(on.kind).top! : k.flat ? 0.005 : 0.01, i.z, (i.turn * Math.PI) / 2];
  }
  sync(now = false) {
    for (const [id, o] of this.items) if (!itemAt(this.t, id)) { this.world.remove(o.p.g); this.items.delete(id); }
    for (const i of this.t.items) {
      const key = `${i.kind}${i.colour}${!!i.lit}`;
      let o = this.items.get(i.id);
      if (!o) { const g = new Group(); g.add(item(i.kind, i.colour, i.lit)); this.world.add(g); o = { p: new Puppet(g), key }; this.items.set(i.id, o); o.p.to(...this.spot(i), true); if (!now) { o.p.size = 0.2; o.p.hop = 0.9; } }
      else if (o.key !== key) { o.key = key; o.p.g.clear(); o.p.g.add(item(i.kind, i.colour, i.lit)); }
      if (!o.p.held) o.p.to(...this.spot(i));
    }
    for (const who of ['me', 'bo', 'nana'] as const) {
      const { p, a } = this.folk[who], s = this.t.people[who], on = s.seat && seat(this.t, s.seat);
      if (who === 'me' && this.walk.sync(now)) continue;
      a.visible = (who !== 'nana' || this.t.told.includes('nana') || this.guest?.a === a) && (who === 'me' || !this.t.out.includes(who) || this.guest?.a === a);
      if (p.held || this.guest?.a === a) continue;
      p.rx = 0;
      p.want = who === 'me' ? tall(this.t.age) : 1;
      // At work you stand in front, where you can see yourself.
      if (who === 'me' && !OUT(this.place)) { const [x, z] = AT[this.place], park = this.place === 'park'; p.to(x - (park ? 3.4 : this.place === 'arena' ? 4.9 : 4.05), park ? -0.14 : 0, z + (park ? 0.9 : 2.3), 0.55, true); a.pose = 'stand'; continue; }
      if (on) { p.to(on.x, on.lie ? on.y : on.y - 0.42, on.z, (on.turn * Math.PI) / 2, now); p.rx = on.lie ? -Math.PI / 2 : 0; a.pose = on.lie ? 'lie' : 'sit'; }
      else { p.to(s.x, 0, s.z, 0, now); if (a.pose === 'sit' || a.pose === 'lie' || a.pose === 'up') a.pose = 'stand'; }
    }
  }
  /** The tune that fits the place, the hour and the feast. */
  mood(): Mood {
    const t = this.t, p = this.place; if (p === 'home') return 'cosy'; const f = t.jobs + t.fate.clock ? feast(t) : null, land = landAt(...t.walk), town = p !== 'walk' || land === 'town' || land === 'city';
    if (town && !isTrade(p)) { if (f === 'halloween') return 'spooky'; if (f === 'christmas') return 'bells'; if (f && ['newyear', 'holi', 'eid', 'music', 'carnival', 'diwali'].includes(f)) return 'fiesta'; }
    if (isTrade(p)) return 'market'; if (p !== 'walk') return p === 'town' || p === 'park' ? 'town' : 'island';
    return ({ town: t.night ? 'evening' : 'town', city: 'city', north: 'snow', hills: 'breeze', stadium: 'beat', fair: 'fiesta', base: 'space', moon: 'space', station: 'space', track: 'neon', country: 'meadow', abroad: 'island', airport: 'breeze', cabin: 'breeze' } as const)[land];
  }
  money(bump = false) {
    this.purse.innerHTML = `${ICON.coin}<span>${this.t.coins}</span>${ICON.star}<span>${this.t.stars}</span>${ICON.heart}<span>${this.t.trust}</span>`;
    this.purse.setAttribute('aria-label', `${this.t.coins} coins and ${this.t.stars} stars, trust ${this.t.trust}`); this.purse.setAttribute('role', 'button'); const n = this.t.needs, bars = el('needs'); for (const k of NEED_IDS) { const b = el('need'), i = document.createElement('i'); i.style.height = `${n[k]}%`; i.style.background = n[k] < LOW ? '#ff4d5e' : NEEDS[k].c; b.append(i); bars.append(b); } this.purse.append(bars);
    if (bump) { this.purse.classList.remove('bump'); void this.purse.offsetWidth; this.purse.classList.add('bump'); }
  }
  earn(n: number, from: Object3D) {
    this.t.coins += n;
    fly(this.layer, this.stage.point(from.position.clone().add(new Vector3(0, 1.4, 0))), this.purse.querySelector('svg') as unknown as HTMLElement, Math.min(n, 8));
    this.later(1, () => this.money(true));
    this.keep(true);
  }
  head = (g: Object3D, up = 1.95) => { if (g instanceof Person) g.speak(); return () => this.stage.point(g.position.clone().add(new Vector3(0, up, 0))); };
  picture(key: string, make: () => Object3D, back?: string) {
    let c = this.thumbs.get(key + back);
    if (!c) this.thumbs.set(key + back, (c = this.stage.thumb(make(), back)));
    const d = document.createElement('canvas'); d.width = d.height = c.width; d.getContext('2d')!.drawImage(c, 0, 0);
    return d;
  }

  // ---- home
  arrive() {
    if (this.visiting) return;
    const { bo } = this.folk, t = this.t;
    if (t.told.includes('owed')) this.ask(() => this.owed());
    else if (!t.jobs && !t.items.length && !t.parts.walls) this.say(bo.a, t.coins ? 'Coins! Tap the hammer and build!' : 'Hi! I am Bo. I build. This land is yours! First, let us earn some coins.', t.coins ? [] : [wide('To the bakery!', () => this.go('bakery'), 'sun')], 'Bo');
    else if (!t.parts.walls && t.coins >= PARTS.walls.price) this.say(bo.a, 'You have enough for walls! Tap the hammer.', [], 'Bo');
    else this.later(1.6, () => this.story());
  }
  say(who: Object3D, words: string, choices: Node[] = [], name = '') {
    const calls = who === this.folk.bo.a && !who.visible; // Bo went home, but Bo still helps
    const mouth = calls ? this.folk.me.a : who; if (mouth instanceof Person) mouth.speak(Math.min(6, 1.2 + words.length / 26));
    this.bubble.show(this.head(calls ? this.folk.me.a : who), words, { who: calls ? 'Bo on the phone' : name, choices, tools: choices.length ? [] : [button(ICON.close, 'Okay', () => this.bubble.hide(), 'plain')] });
    const f = Object.values(this.folk).find((x) => x.a === who);
    if (f && !f.p.held && f.a.pose === 'stand') { f.a.pose = 'wave'; this.later(1.6, () => { if (f.a.pose === 'wave') f.a.pose = 'stand'; }); }
  }
  ask(f: (() => void) | null) { this.asking = f; this.bubble.hide(); }
  open(on: boolean, tab: typeof this.tab = this.tab === 'look' ? 'build' : this.tab) {
    if (tab !== this.tab) this.panel.replaceChildren(); this.tab = tab; this.panel.hidden = !on; this.choose(null); this.bubble.hide();
    this.frameView(); if (on) this.fill();
  }
  fill() {
    const t = this.t, list = el('list'), keepAt = [this.panel.querySelector('.list')?.scrollTop ?? 0, this.panel.querySelector('.list')?.scrollLeft ?? 0];
    const tabs = el('tabs'), tab = (id: typeof this.tab, name: string) => { const b = button('', name, () => { this.tab = id; this.choose(null); this.panel.replaceChildren(); this.fill(); this.frameView(); }, `tab ${this.tab === id ? 'chosen' : ''}`); b.textContent = name; tabs.append(b); };
    if (this.tab === 'look') { const b = wide('Done', () => this.open(false), 'sun'), row = el('tabs'); for (const [id, name] of [['me', 'Me'], ['face', 'Face'], ['hair', 'Hair'], ['clothes', 'Clothes'], ['extras', 'Extras']] as const) { const q = button('', name, () => { this.part = id; this.panel.replaceChildren(); this.fill(); this.frameView(); }, `tab ${this.part === id ? 'chosen' : ''}`); q.textContent = name; row.append(q); } tabs.append(row, b); tabs.className = 'tabs look'; }
    else { tab('build', 'Build'); tab('things', 'Things'); tab('colours', 'Style'); }
    const card = (name: string, pic: HTMLElement, price: number, own: string, f: () => void) => {
      const b = button('', own ? `${name}, ${own}` : `${name}, ${price} coins`, f, `card ${!own && price > t.coins ? 'short' : ''}`);
      const p = el(`price ${own ? 'mine' : ''}`, own); if (!own) p.innerHTML = `${ICON.coin}${price}`;
      b.append(pic, name, p); list.append(b);
    };
    const swatch = (c: string, on: boolean, name: string, f: () => void) => { const b = button('', name, () => { f(); sfx.dress(); this.keep(); this.fill(); }, `swatch ${on ? 'chosen' : ''}`); b.style.setProperty('--c', c); list.append(b); };
    if (this.tab === 'build') for (const p of Object.keys(PARTS) as PartId[]) {
      const shown = { ...t, parts: { ...(p === 'garden' ? {} : { walls: true as const }), [p]: true as const, ...(p === 'roof' ? { window: true as const } : {}) } };
      card(PARTS[p].name, this.picture(`part${p}`, () => house(shown)), PARTS[p].price, t.parts[p] ? 'mine' : '', () => this.buildPart(p));
    }
    if (this.tab === 'things') for (const k of (Object.keys(KINDS) as KindId[]).filter((k) => !kind(k).shop || t.stock[k])) card(KINDS[k].name, this.picture(k, () => item(k)), homeCost(t, k), t.stock[k] ? `have ${t.stock[k]}` : '', () => this.buy(k));
    /** One of a few, with a picture. */
    const pick = (name: string, pic: HTMLElement | null, on: boolean, f: () => void) => { const b = button('', name, () => { f(); sfx.dress(); this.keep(); this.fill(); }, `card ${on ? 'chosen' : ''}`); b.append(...(pic ? [pic] : []), el('', name.replace(/^[A-Z][a-z]+: /, ''), 'span')); list.append(b); };
    if (this.tab === 'colours') {
      const d = t.deco, again = () => { this.rebuild(); this.sync(); this.home.scale.y = 0.96; this.home.userData.v = 0; }, room = (key: string, u: Partial<Town>) => this.picture(`room${key}`, () => house({ ...t, items: [], parts: { walls: true, window: true }, wall: t.wall, floor: t.floor, deco: d, big: 0, ...u } as Town));
      list.append(el('head', 'Change everything'));
      if (this.before) { const b = wide('Back to before', () => { undo(t, this.before!); this.before = null; again(); sfx.dress(); this.keep(true); this.fill(); }, 'all'); list.append(b); }
      for (const [id, m] of Object.entries(THEMES_)) pick(m.name, room(`t${id}`, { wall: m.wall, floor: m.floor, deco: m.deco }), t.wall === m.wall && t.floor === m.floor && d.paper === m.deco.paper, () => { const was = makeover(t, id, (k) => !!kind(k).colour && !PETS.includes(k)); this.before ??= was; this.choose(null); again(); sfx.blend(); this.later(0.4, () => sfx.cheer()); for (const o of this.items.values()) o.p.boing(4); this.say(this.folk.bo.a, t.parts.walls ? 'Tadaa! Everything is new, and nothing is lost.' : 'Lovely floor! Build the walls, and you see all of it.', [], 'Bo'); });
      const key = `${t.wall}${t.floor}`; list.append(el('head', 'Wallpaper')); for (const [id, n] of Object.entries(PAPERS)) pick(`Wallpaper: ${n}`, room(`p${id}${key}`, { deco: { ...d, paper: id as Paper } }), d.paper === id, () => { d.paper = id as Paper; again(); if (!t.parts.walls) this.say(this.folk.bo.a, 'Good choice! Now build the walls.', [], 'Bo'); });
      list.append(el('head', 'Walls')); WALLS.forEach((c, i) => swatch(c, t.wall === c, `Wall colour ${i + 1}`, () => { t.wall = c; again(); if (!t.parts.walls) this.say(this.folk.bo.a, 'Good colour! Now build the walls.', [], 'Bo'); }));
      list.append(el('head', 'Floor')); for (const [id, n] of Object.entries(GROUNDS)) pick(`Floor: ${n}`, room(`g${id}${key}`, { deco: { ...d, ground: id as Ground } }), d.ground === id, () => { d.ground = id as Ground; again(); }); FLOORS.forEach((c, i) => swatch(c, t.floor === c, `Floor colour ${i + 1}`, () => { t.floor = c; again(); }));
      if (t.parts.window) { list.append(el('head', 'Window')); for (const [id, n] of Object.entries(PANES)) pick(`Window: ${n}`, room(`w${id}${key}${d.curtain}`, { deco: { ...d, pane: id as Pane } }), d.pane === id, () => { d.pane = id as Pane; again(); }); list.append(el('head', 'Curtains')); CURTAINS.forEach((c, i) => swatch(c, d.curtain === c, `Curtain colour ${i + 1}`, () => { d.curtain = c; again(); })); }
      if (t.parts.roof) { list.append(el('head', 'Roof')); ROOFS.forEach((c, i) => swatch(c, d.roof === c, `Roof colour ${i + 1}`, () => { d.roof = c; again(); })); }
    }
    if (this.tab === 'look') {
      const l = t.look, me = () => this.dress(), key = JSON.stringify(l), form = l.form ?? 'n', full = (id: string, u: Partial<Look>) => this.picture(`full${id}${key}`, () => new Person({ num: true, ...l, ...u })), head = (id: string, u: Partial<Look>) => this.picture(`bust${id}${key}`, () => new Group().add(bust({ num: true, ...l, ...u })));
      const row = (title: string, cs: string[], now: string, name: string, set: (c: string) => void) => { list.append(el('head', title)); cs.forEach((c, i) => swatch(c, now === c, `${name} ${i + 1}`, () => { set(c); me(); })); };
      if (this.part === 'me') {
        for (const f of FORMS) pick((t.age >= 18 ? GROWN_NAMES : FORM_NAMES)[f], (() => { const u = { ...l }; become(u, f); return full(`f${f}`, u); })(), form === f, () => { become(l, f); me(); }); const dice = el('surprise'); dice.innerHTML = ICON.star; pick('Surprise me!', dice, false, () => { surprise(l); me(); this.folk.me.p.jump(4); sfx.cheer(); });
        row('Skin', SKINS, l.skin, 'Skin', (c) => { l.skin = c; });
      }
      if (this.part === 'face') {
        row('Eyes', EYES, l.eyes ?? '', 'Eyes', (c) => { l.eyes = c; }); list.append(el('head', 'Freckles')); pick('No freckles', head('k0', { freckles: undefined }), !l.freckles, () => { delete l.freckles; me(); }); pick('Freckles', head('k1', { freckles: true }), !!l.freckles, () => { l.freckles = true; me(); });
        list.append(el('head', 'Glasses')); pick('No glasses', head('g0', { glasses: undefined }), !l.glasses, () => { delete l.glasses; me(); }); FRAMES.forEach((c, i) => pick(`Glasses ${i + 1}`, head(`g${c}`, { glasses: c }), l.glasses === c, () => { l.glasses = c; me(); }));
        list.append(el('head', 'Earrings')); const ear = l.ear ?? (l.studs ? 'stud' : 'none'); for (const e of FREE.ear) pick(EARS[e], head(`s${e}`, { ear: e }), ear === e, () => { delete l.studs; l.ear = e; me(); });
      }
      if (this.part === 'hair') {
        for (const h of hairs(form)) pick(`Hair: ${HAIRS_[h]}`, head(`h${h}`, { style: h }), l.style === h, () => { l.style = h; me(); }); row('Hair colour', HAIRS, l.hair, 'Hair colour', (c) => { l.hair = c; });
        list.append(el('head', 'A coloured strand')); pick('No strand', head('x0', { streak: undefined }), !l.streak, () => { delete l.streak; me(); }); STREAKS.forEach((c, i) => pick(`Strand ${i + 1}`, head(`x${c}`, { streak: c }), l.streak === c, () => { l.streak = c; me(); }));
        list.append(el('head', 'In the hair')); for (const id of FREE.clip) pick(`Hair with: ${CLIPS[id]}`, head(`c${id}`, { clip: id }), (l.clip ?? 'none') === id, () => { l.clip = id; me(); }); row('Its colour', TINTS, l.clipc ?? '', 'Hair band', (c) => { l.clipc = c; });
      }
      if (this.part === 'clothes') {
        const worn = this.careers.dressed(); if (worn.coat || worn.top !== l.top) list.append(el('head', 'You wear your work clothes now. These are for your free days.'));
        for (const id of FREE.cut) pick(`Top: ${CUTS[id]}`, full(`t${id}`, { cut: id }), (l.cut ?? 'seven') === id, () => { l.cut = id; me(); }); row('Colour of the top', TOPS, l.top, 'Shirt', (c) => { l.top = c; });
        list.append(el('head', 'Below')); for (const [id, n] of Object.entries(LOWS)) pick(`Below: ${n}`, full(`l${id}`, { low: id as Low }), (l.low ?? 'trousers') === id, () => { l.low = id as Low; me(); }); row('Colour below', LEGS, l.legs ?? '#34508f', 'Trousers', (c) => { l.legs = c; }); row('Shoes', SHOES, l.shoes ?? '', 'Shoes', (c) => { l.shoes = c; });
        for (const id of FREE.kick) pick(`Shoes: ${KICKS[id]}`, full(`o${id}`, { kick: id }), (l.kick ?? 'plain') === id, () => { l.kick = id; me(); });
      }
      if (this.part === 'extras') {
        list.append(el('head', 'More of these wait in the shops: NOVA in Sunset Hills and the clothes shop in the big city.'));
        const some = <K extends 'pack' | 'charm' | 'cuff'>(title: string, key: K, all: Record<string, string>, own: readonly string[], tint: 'packc' | 'charmc' | 'cuffc') => { list.append(el('head', title)); for (const id of own) pick(`${title}: ${all[id]}`, full(`${key}${id}`, { [key]: id }), (l[key] ?? 'none') === id, () => { (l as unknown as Record<string, string>)[key] = id; me(); }); TINTS.forEach((c, i) => swatch(c, l[tint] === c, `${title}, colour ${i + 1}`, () => { l[tint] = c; me(); })); };
        some('Bag', 'pack', PACKS, FREE.pack, 'packc'); some('Neck', 'charm', CHARMS, FREE.charm, 'charmc'); some('Wrist', 'cuff', CUFFS, FREE.cuff, 'cuffc');
        list.append(el('head', 'Nails')); pick('Plain nails', null, !l.nails, () => { delete l.nails; me(); }); NAILS.forEach((c, i) => swatch(c, l.nails === c, `Nails ${i + 1}`, () => { l.nails = c; me(); }));
      }
    }
    this.panel.replaceChildren(tabs, list);
    [list.scrollTop, list.scrollLeft] = keepAt;
  }
  poor(price: number) {
    const n = price - this.t.coins;
    this.say(this.folk.bo.a, `${n} more coin${n === 1 ? '' : 's'} and it is yours. Shall we work a little?`, [wide('To the bakery!', () => this.go('bakery'), 'sun'), wide('Later', () => this.bubble.hide())], 'Bo');
  }
  buildPart(p: PartId) {
    const t = this.t, bo = this.folk.bo.a;
    if (t.parts[p]) return this.say(bo, 'That one is yours already!', [], 'Bo');
    if (!ready(t, p)) return this.say(bo, 'We need walls first. Then this can hold on!', [], 'Bo');
    if (!build(t, p)) return this.poor(PARTS[p].price);
    sfx.blend(); this.later(0.5, () => sfx.cheer());
    this.rebuild(); this.sync(); this.money(true); this.keep(true); this.fill(); this.frameView();
    this.home.scale.y = 0.05; this.home.userData.v = 0;
    for (const k of ['me', 'bo'] as const) this.folk[k].p.jump(5);
    this.say(bo, PARTS[p].say, p === 'roof' ? [wide('Show me!', () => this.go('town'), 'sun')] : [], 'Bo');
  }
  buy(k: KindId) {
    const t = this.t, kd = kind(k);
    if (kd.wall && !t.parts.walls) return this.say(this.folk.bo.a, 'It needs a wall to hang on. Walls first!', [], 'Bo');
    const got = get(t, k, kd.wall ? -2.4 : (LEFT + right(t)) / 2, kd.wall ? -Z : 0.4, homeCost(t, k)); // on sale days it costs what the label says
    if (got === 'coins') return this.poor(homeCost(t, k));
    if (got === 'space') return this.say(this.folk.bo.a, 'The house is full! Put something away, or build bigger.', [], 'Bo');
    this.bubble.hide(); this.sync(); this.money(true); this.keep(true); this.fill(); sfx.dress(); this.choose(got.id);
  }
  /** The little buttons above a thing. */
  choose(id: string | null) {
    this.chosen = id;
    const i = id && itemAt(this.t, id);
    if (!i) { this.tools.hide(); return; }
    const o = this.items.get(i.id)!, k = kind(i.kind), row: Node[] = [];
    if ((i.kind === 'mirror' || i.kind === 'dresser') && !this.visiting) row.push(button(ICON.shirt, 'Make-over', () => { this.choose(null); this.open(true, 'look'); }, 'sun'));
    if (i.kind === 'computer' && !this.visiting) row.push(button(ICON.pc, 'Use the computer', () => void this.desk.open(), 'sun'));
    const use = USES[i.kind]; if (use && !this.visiting) row.push(wide(use[0], () => this.devices.use(i), 'sun'));
    if (!k.wall) row.push(button(ICON.turn, 'Turn', () => { if (turn(this.t, i.id)) { o.p.boing(3); sfx.lift(); } else { o.p.boing(6); this.say(this.folk.bo.a, 'No space to turn here. Move it a little!', [], 'Bo'); } this.sync(); this.keep(); }));
    if (k.colour) row.push(button(ICON.paint, 'Colour', () => { const at = PAINTS.indexOf(i.colour ?? k.colour!); i.colour = PAINTS[(at + 1) % PAINTS.length]; o.p.boing(3); sfx.dress(); this.sync(); this.keep(); }));
    row.push(button(ICON.store, 'Put away', () => { store(this.t, i.id); sfx.land(); this.choose(null); this.sync(); this.keep(); if (!this.panel.hidden) this.fill(); }));
    this.tools.show(this.head(o.p.g, k.wall ? 0.6 : k.top ? k.top + 0.5 : 1.3), '', {});
    const r = el('row'); r.append(...row); this.tools.e.replaceChildren(r);
  }

  // ---- who is in the house
  /** Everybody who is here now, and a kind way to say goodbye. */
  guests() {
    if (this.guest) { this.say(this.folk.me.a, 'Somebody is at the door right now. I answer first.', []); return; }
    const { t } = this, page = el('page'), sheet = el('sheet wide'), rows = el('mates'), close = () => page.remove(), again = () => { close(); this.guests(); };
    const row = (e: Node, name: string, label: string, f: () => void, sun = false) => { const r = el('mate'), b = wide(label, f, sun ? 'sun' : ''); b.setAttribute('aria-label', `${label}: ${name}`); r.style.borderColor = '#e6dfff'; r.append(e, el('', name, 'b'), b); rows.append(r); };
    for (const [w, name] of [['bo', 'Bo'], ['nana', 'Nana Plum']] as const) { if (w === 'nana' && !t.told.includes('nana')) continue; const out = t.out.includes(w), face = this.stage.thumb(new Person(FRIENDS_[w]), '#ffffff', 200); row(face, name, out ? 'Invite in' : 'Send home', () => { if (out) { t.out = t.out.filter((x) => x !== w); t.people[w] = { x: 1.4, z: 2.6 }; } else { t.out.push(w); delete t.people[w].seat; } this.sync(); this.keep(true); if (out) { sfx.bell(); close(); this.folk[w].p.jump(3); this.say(this.folk[w].a, 'You called, and here I am!', [], name); } else { sfx.lift(); close(); this.say(this.folk.me.a, `Bye-bye, ${name}! Thank you for coming. See you another day.`, []); } }, out); }
    for (const f of t.street) row(this.stage.thumb(item('plant'), '#ffffff', 200), `${f.name}'s house`, 'Move away', () => { t.street = t.street.filter((x) => x !== f); this.walk.street.show(); this.keep(true); sfx.lift(); again(); });
    sheet.append(el('', 'Who is at my house?', 'h1'), el('task', 'It is your house. You may say goodbye at any time, and everybody comes back when you ask.', 'p'), rows, wide('Okay', close, 'sun')); page.append(sheet); this.layer.append(page);
  }

  // ---- little stories about people
  story() {
    const t = this.t;
    if (this.place !== 'home' || this.guest || !this.panel.hidden) return;
    if (t.jobs >= 1 && t.coins >= 5 && !t.told.includes('seller')) this.seller();
    else if (t.jobs >= 2 && !t.told.includes('nana') && t.items.some((i) => i.kind !== 'bed' && kind(i.kind).seats)) this.nana();
  }
  visit(a: Person, extra?: Object3D) {
    this.world.add(a); a.visible = true;
    const p = a === this.folk.nana.a ? this.folk.nana.p : new Puppet(a), R = right(this.t);
    p.to(R + 5, 0, 4.7, -Math.PI / 2, true); p.to(1.4, 0, 4.3, -0.15);
    p.g.position.x = R + 5; a.walking = true;
    this.guest = { p, a };
    this.frameView();
    if (extra) { a.pose = 'hold'; this.world.add(extra); this.guest.extra = new Puppet(extra); }
  }
  leave() {
    const g = this.guest; this.guest = null;
    if (g && this.place === 'home') this.frameView();
    if (g?.extra) this.world.remove(g.extra.g);
    if (g && g.a !== this.folk.nana.a) this.world.remove(g.a);
    if (g?.a === this.folk.nana.a) g.a.walking = false;
  }
  seller() {
    const a = new Person(GLINT), t = this.t, bo = this.folk.bo.a;
    this.visit(a, gift());
    const tell = () => { t.told.push('seller'); this.keep(true); };
    const bye = () => { const g = this.guest; if (!g) return; g.a.walking = true; g.p.to(right(t) + 6, 0, 4.7, Math.PI / 2); this.later(2.2, () => this.leave()); };
    const no = () => { this.ask(null); tell(); t.stars++; this.money(true); sfx.cheer(); bye(); this.say(bo, 'You can always say no. A fair seller tells you what is inside. Smart!', [], 'Bo'); };
    const buy = () => {
      this.ask(null);
      tell(); t.coins -= 5; t.told.push('owed'); this.keep(true); this.money(true); sfx.dress();
      const g = this.guest!; this.world.remove(g.extra!.g); const s = sock(); s.scale.setScalar(1.6); s.position.set(1.2, 0.2, 3.4); this.world.add(s); g.extra = new Puppet(s).to(1.2, 0.2, 3.4); g.extra.want = 1.7; g.extra.jump(5); a.pose = 'stand';
      this.say(a, 'Ta-da! One old sock. Bye-bye!', [], 'Mr Glint');
      this.later(3, () => { if (this.guest) { this.guest.a.walking = true; this.guest.p.to(right(t) + 6, 0, 4.7, Math.PI / 2); } this.ask(() => this.owed()); });
    };
    const offer = (asked = false) => t.coins < 5 ? (this.ask(null), bye()) : this.bubble.show(this.head(a, 2.4), asked ? 'Inside? Er... a secret! Hurry, hurry, last one!' : 'A magic box! It is the best thing ever. Only 5 coins. Quick!', {
      who: 'Mr Glint', small: asked ? 'Bo: Hmm. He will not say what it is.' : '', choices: [...(asked ? [] : [wide('What is inside?', () => { sfx.giggle(); this.ask(() => offer(true)); })]), wide('No, thank you', no), wide('Buy it', buy)],
    });
    this.later(1.8, () => { a.walking = false; this.ask(() => offer()); });
  }
  /** The town gives the coins back, also when the child left in the middle of the story. */
  owed() {
    const bo = this.folk.bo.a;
    this.say(bo, 'Oh no, a trick! It happens to grown-ups too. It is not your fault. Shall we tell the town hall?', [wide('Yes, tell them', () => { this.ask(null); this.leave(); this.t.told = this.t.told.filter((x) => x !== 'owed'); this.earn(5, bo); sfx.cheer(); this.say(bo, 'They got your 5 coins back. Telling someone you trust helps everyone!', [], 'Bo'); }, 'sun')], 'Bo');
  }
  nana() {
    const { a, p } = this.folk.nana, t = this.t;
    this.visit(a);
    this.later(1.8, () => { a.walking = false; this.ask(() => this.say(a, 'Hello, neighbour. My house is so quiet today. May I sit with you?', [wide('Come in!', () => { this.ask(null); t.told.push('nana'); t.people.nana = { x: 1.4, z: 2.6 }; this.leave(); this.say(a, 'Thank you! Will you help me to a seat?', [], 'Nana Plum'); this.sync(); p.jump(3); this.keep(true); }, 'sun'), wide('Not today', () => { this.ask(null); a.walking = true; p.to(right(t) + 6, 0, 4.7, Math.PI / 2); this.later(2.2, () => { this.leave(); this.sync(true); }); })], 'Nana Plum')); });
  }
  sat(who: PersonId) {
    const { a, p } = this.folk[who], t = this.t;
    sfx.giggle(); p.boing(4);
    if (who !== 'nana' || t.told.includes('sat')) return;
    t.told.push('sat'); t.stars++; t.stock.plant = (t.stock.plant ?? 0) + 1; this.money(true); this.keep(true); sfx.cheer();
    this.say(a, 'Now I feel warm inside. This plant is for you. It is in your Things.', [], 'Nana Plum');
  }

  // ---- the bakery
  /** Bakery and market: the same counter with another trade. */
  get c() { return this.counters[this.place === 'market' ? 'market' : 'bakery']; }
  get serving() { return this.place === 'bakery' || (this.place === 'market' && this.till); }
  get book() { return this.place === 'market' ? this.game.till : this.game; }
  get trade() {
    const m = this.player.mode;
    return this.place === 'market'
      ? { model: (k: string): Object3D => coin(k), ask: (l: number) => askTill(m, l), check: (o: Order, b: string[]) => checkTill(o, b, m), step: (o: Order, b: string[]): { put?: string; out?: number } => stepTill(o, b, m), hint: (o: Order, b: string[]) => hintTill(o, b, m), topic: TILL, full: 'The dish is full! Try bigger coins.', thanks: ['That is right. Thank you!', 'Every coin is there!', 'You are fast with money!'] }
      : { model: (k: string): Object3D => bake(k as Bake), ask: (l: number) => ask(m, l), check: (o: Order, b: string[]) => check(o, b as Bake[], m), step: (o: Order, b: string[]): { put?: string; out?: number } => step(o, b as Bake[]), hint: (o: Order, b: string[]) => hint(o, b as Bake[], m), topic: TOPIC, full: 'The box is full! 12 is the most.', thanks: ['Perfect! Thank you!', 'Just right! Here are your coins.', 'Yum! You packed it so well.'] };
  }
  get shift() { return (this.book.shift ??= { served: 0, box: [], order: this.trade.ask(this.book.skill.level) }); }
  work() {
    for (const q of this.queue) this.world.remove(q.a);
    this.queue = [];
    const s = this.shift, first = (this.t.jobs * SHIFT) % FOLK.length;
    for (let i = s.served; i < SHIFT; i++) { const a = new Person(FOLK[(first + i) % FOLK.length]); this.world.add(a); this.queue.push({ a, p: new Puppet(a) }); }
    while (this.treats.length) this.world.remove(this.treats.pop()!.g);
    this.line(true); this.fillBox(true); this.began = performance.now();
    this.later(0.7, () => this.order());
  }
  line(now = false) { this.queue.filter((q) => !q.away).forEach((q, i) => { q.p.to(this.c.x + 2.7 + i * 0.95, 0, 1.9 - i * 1.25, i ? -0.75 : -0.35, now); }); }
  fillBox(now = false) {
    const b = this.shift.box;
    while (this.treats.length > b.length) this.world.remove(this.treats.pop()!.g);
    b.forEach((k, i) => {
      let p = this.treats[i];
      if (!p || p.g.userData.k !== k) { if (p) this.world.remove(p.g); const m = this.trade.model(k); m.userData.k = k; this.world.add(m); p = this.treats[i] = new Puppet(m); if (!now) { p.hop = 0.35; } const [x, y, z] = slot(i); p.to(this.c.x + x, y, z, 0, true); }
      const [x, y, z] = slot(i); p.to(this.c.x + x, y, z);
    });
  }
  order() {
    if (!this.serving || this.busy || !this.queue.length) return;
    const o = this.shift.order, q = this.queue.find((c) => !c.away)!;
    const row = o.show.map((s) => (BAKES.includes(s as Bake) ? this.picture(`bake${s}`, () => bake(s as Bake), '#ffffff') : GOODS.includes(s as Good) ? this.picture(`good${s}`, () => good(s as Good), '#ffffff') : el('', s, 'span')));
    const head = this.head(q.a, 1.95); // high enough to leave the trays free
    this.bubble.show(() => { const p = head(); return { x: p.x, y: Math.min(p.y, this.stage.point([this.c.x, 1.95, -2.6]).y) }; }, o.line, { row, small: o.line === o.task ? '' : o.task, tools: [button(ICON.hint, 'Give me a hint', () => this.help(), `plain ${o.tries && !o.hints ? 'glow' : ''}`)] });
  }
  help() {
    const { order: o, box: b } = this.shift;
    this.trade.hint(o, b);
    if (o.hints > 1 || this.player.mode === 'easy') {
      const s = this.trade.step(o, b), t = s.put && this.c.trays.find((x) => x.b === s.put);
      const p = t ? new Puppet(t.g).to(t.at.x, t.at.y, t.at.z) : s.out !== undefined ? this.treats[s.out] : this.c.ring;
      this.point(); if (t) p.rx = 0.2;
      this.pointer = [{ p, until: performance.now() + 2600 }]; p.boing(6);
    }
    this.order(); this.keep(); sfx.lift();
  }
  /** Ends the hopping hint, with every tray back in its place. */
  point() { for (const q of this.pointer) q.p.g.scale.setScalar(1); for (const c of Object.values(this.counters)) for (const t of c.trays) t.g.position.copy(t.at); this.pointer = []; }
  add(k: string) {
    const s = this.shift;
    if (this.busy) return;
    if (s.box.length >= ROOM) { this.c.pack.boing(5); sfx.bounce(); this.second.show(this.head(this.c.boss, 2.4), this.trade.full, { who: this.c.name }); this.later(2.5, () => this.second.hide()); return; }
    s.box.push(k as Bake); this.fillBox(); this.c.pack.boing(2.5); sfx.count(s.box.length); this.keep();
  }
  takeOut(i: number) { if (this.busy) return; this.shift.box.splice(i, 1); this.fillBox(); sfx.lift(); this.keep(); }
  serve() {
    if (this.busy) return;
    const s = this.shift, o = s.order, c = this.trade.check(o, s.box), q = this.queue.find((x) => !x.away);
    this.c.ring.boing(7); sfx.bell();
    if (!q) return;
    if (!c.ok) { o.tries++; o.line = c.line; q.p.boing(4); this.order(); this.keep(); return; }
    this.busy = true;
    this.did.push(this.trade.topic[o.type]);
    void keepNote(this.player, { at: Date.now(), level: this.book.skill.level, topic: this.trade.topic[o.type], ...TAGS, tries: o.tries, hints: o.hints, seconds: Math.min(600, Math.round((performance.now() - this.began) / 1000)) });
    adjust(this.book.skill, o);
    // Everything is earned and saved first. The show comes after.
    const done = s.served + 1 >= SHIFT;
    this.earn(PAY, q.a);
    let paid = { grew: 0, back: 0, less: 0 };
    if (done) { paid = payday(this.t, PAY); this.book.shift = null; } else { s.served++; s.box = []; s.order = this.trade.ask(this.book.skill.level); }
    this.keep(true);
    sfx.cheer(); q.a.pose = 'up'; q.p.jump(5);
    this.bubble.show(this.head(q.a), this.trade.thanks[this.t.coins % 3], {});
    for (const p of this.treats) p.want = 0.01;
    this.later(1.5, () => { q.away = true; q.a.pose = 'stand'; q.a.walking = true; q.p.to(this.c.x + 13, 0, 4.4, Math.PI / 2); this.bubble.hide(); for (const p of this.treats) this.world.remove(p.g); this.treats = []; this.line(); });
    this.later(2.4, () => {
      this.world.remove(q.a); this.queue = this.queue.filter((x) => x !== q);
      if (!done) { this.busy = false; this.began = performance.now(); this.order(); return; }
      this.wage(this.c.boss, this.c.name, PAY, paid);
    });
  }
  /** The end of every job: a feeling, the wage, and what the bank did. */
  wage(boss: Person, name: string, pay: number, paid: { grew: number; back: number; less?: number }, job?: JobId) {
    const here0 = !!job || ['bakery', 'market', 'post'].includes(this.place);
    const step = pay && here0 ? shift(this.t, job ?? this.place) : { bonus: 0, up: '' }; pay += step.bonus; this.keep(true);
    this.money(true);
    if (pay) fly(this.layer, this.stage.point(boss.position.clone().add(new Vector3(0, 1.4, 0))), this.purse.querySelector('svg') as unknown as HTMLElement, Math.min(8, pay));
    const here = this.place, again = () => { this.go(here); if (here === 'market') this.life.work(); };
    const words = pay ? `Good work! Here are ${pay} coins from me.${step.bonus ? ` You are a ${['', 'senior', 'manager', 'boss'][step.bonus]} now, so ${step.bonus} of them ${step.bonus === 1 ? 'is' : 'are'} extra.` : ''}${paid.less ? ` You were so ${weak(this.t) === 'rest' ? 'tired' : 'hungry'} that ${paid.less} ${paid.less === 1 ? 'is' : 'are'} missing. Look after yourself first!` : ''}${paid.back ? ` ${paid.back} went back to the bank.` : ''}${paid.grew ? ` Your savings grew by ${paid.grew}!` : ''}` : 'Thank you! Nobody paid you, and you helped everybody.';
    const end = () => this.careers.shifted(job ?? here, step.up, last), last = () => this.bubble.show(this.head(boss, 2.4), words, { who: name, choices: [wide('Go home', () => this.go('home'), 'sun'), wide('Go outside', () => this.go('walk')), ...(pay ? [wide('Work again', again)] : [wide('To the town', () => this.go('town'))])] });
    const topics = [...new Set(this.did)]; this.did = [];
    const face = (i: string, n: string) => button(i, n, () => { sfx.giggle(); if (topics.length) void keepFelt(this.player, { at: Date.now(), felt: n.toLowerCase() as 'easy', topics }); end(); }, 'plain');
    this.bubble.show(this.head(boss, 2.4), 'How did it feel?', { who: name, tools: [face(ICON.easy, 'Easy'), face(ICON.okay, 'Okay'), face(ICON.tricky, 'Tricky'), button(ICON.next, 'Skip', end, 'plain')] });
  }

  // ---- fingers
  grab(x: number, y: number): Omit<Drag, 'sx' | 'sy' | 'at' | 'moved' | 'off'> | null {
    if (this.place === 'walk') return null;
    if (this.place === 'home') {
      const folk = (Object.keys(this.folk) as PersonId[]).filter((w) => this.folk[w].a.visible && this.guest?.a !== this.folk[w].a);
      const list = [...folk.map((w) => ({ g: this.folk[w].a as Object3D, d: { p: this.folk[w].p, who: w } })), ...[...this.items].map(([id, o]) => ({ g: o.p.g, d: { p: o.p, item: id } }))].filter((l) => !l.d.p.held);
      const flat = (l: (typeof list)[0]) => 'item' in l.d && kind(itemAt(this.t, l.d.item)!.kind).flat;
      const hit = this.stage.pick(list.filter((l) => !flat(l)).map((l) => l.g), x, y) ?? this.stage.pick(list.filter(flat).map((l) => l.g), x, y, 0);
      return list.find((l) => l.g === hit)?.d ?? null;
    }
    if (this.serving && !this.busy) {
      const i = this.treats.findIndex((t) => t.g === this.stage.pick(this.treats.filter((q) => !q.held).map((q) => q.g), x, y, 22));
      if (i >= 0) { const k: string = this.shift.box[i], p = this.treats[i]; this.world.remove(p.g); this.treats.splice(i, 1); this.takeOut(i); return { ...this.carry(k, p.g.position.clone()), packed: true }; }
      const t = this.c.trays.find((o) => o.g === this.stage.pick(this.c.trays.map((q) => q.g), x, y, 40));
      if (t) return this.carry(t.b, t.g.position.clone());
    }
    return this.life.grab(x, y);
  }
  carry(k: string, at: Vector3) { const m = this.trade.model(k); this.world.add(m); const p = new Puppet(m).to(at.x, at.y, at.z, 0, true); p.want = 1.25; return { p, treat: k }; }
  get front() { return new Plane(new Vector3(0, 0, 1), -1.5 - (OUT(this.place) ? 0 : AT[this.place as 'post'][1])); }
  down(id: number, x: number, y: number) {
    this.hands.set(id, { x, y });
    if (this.place === 'walk') { this.walk.down(id, x, y); return; }
    const g = this.grab(x, y);
    if (!g || (this.visiting && g.who !== 'me')) return;
    g.p.held = true;
    const at = g.treat || g.sort !== undefined ? this.stage.on(this.front, x, y) : this.stage.on(GROUND, x, y);
    const off = g.treat || g.sort !== undefined || !at ? new Vector3() : new Vector3(g.p.x - at.x, 0, g.p.z - at.z);
    this.drags.set(id, { ...g, sx: x, sy: y, at: performance.now(), moved: false, off });
  }
  move(id: number, x: number, y: number) {
    const was = this.hands.get(id), d = this.drags.get(id);
    if (!was) return;
    if (this.place === 'walk' && this.walk.move(id, x, y)) { this.hands.set(id, { x, y }); return; }
    if (!d) {
      const other = [...this.hands].find(([k]) => k !== id && !this.drags.has(k))?.[1];
      if (other) this.stage.pinch(Math.hypot(x - other.x, y - other.y) / Math.max(20, Math.hypot(was.x - other.x, was.y - other.y)));
      else if (this.place === 'town') this.walk.pan(x - was.x, y - was.y);
      else this.stage.orbit(x - was.x, y - was.y);
    }
    this.hands.set(id, { x, y });
    if (!d) return;
    if (!d.moved && Math.hypot(x - d.sx, y - d.sy) < 10) return;
    if (!d.moved) {
      d.moved = true; sfx.lift(); if (this.place === 'home') this.bubble.hide(); this.choose(null);
      if (d.who) { const f = this.folk[d.who]; f.a.pose = 'up'; f.p.rx = 0; delete this.t.people[d.who].seat; }
      if (d.item) for (const r of riders(this.t, d.item)) this.items.get(r.id)!.p.held = true;
    }
    if (d.treat || d.sort !== undefined) { const at = this.stage.on(this.front, x, y); if (at) d.p.to(at.x, Math.max(0.2, at.y - 0.1), at.z); return; }
    const i = d.item ? itemAt(this.t, d.item) : undefined;
    if (i && kind(i.kind).wall) {
      const back = this.stage.on(new Plane(new Vector3(0, 0, 1), Z), x, y), side = this.stage.on(new Plane(new Vector3(1, 0, 0), -LEFT), x, y);
      if (back && back.x > LEFT) d.p.to(back.x, Math.min(2.6, Math.max(0.6, back.y)), -Z + 0.3, 0); else if (side) d.p.to(LEFT + 0.3, Math.min(2.6, Math.max(0.6, side.y)), side.z, Math.PI / 2);
      return;
    }
    const at = this.stage.on(GROUND, x, y);
    if (!at) return;
    const R = right(this.t), nx = Math.max(LEFT - 0.6, Math.min(d.who ? R - 0.2 : R + 0.6, at.x + d.off.x)), nz = Math.max(-Z, Math.min(3.8, at.z + d.off.z)), lift = 0.55;
    if (d.item) for (const r of riders(this.t, d.item)) { const o = this.items.get(r.id)!.p; o.to(nx + r.x - i!.x, lift + kind(i!.kind).top!, nz + r.z - i!.z, o.ry); }
    d.p.to(nx, i && kind(i.kind).small ? 1.1 : lift, nz, d.who ? 0 : d.p.ry);
  }
  up(id: number, lost = false) {
    const h = this.hands.get(id), d = this.drags.get(id);
    this.hands.delete(id); this.drags.delete(id); this.walk.up(id);
    if (!d || !h || (d.item && !itemAt(this.t, d.item))) return;
    d.p.held = false;
    if (d.sort !== undefined) { this.life.drop(d.sort, h.x, h.y, d.moved && !lost); return; }
    if (d.treat) {
      const b = this.stage.point(new Vector3(this.c.x + BOX.x, BOX.y + 0.2, BOX.z)), e = this.stage.point(new Vector3(this.c.x + BOX.x + 1.5, BOX.y + 0.2, BOX.z));
      const inside = Math.abs(h.x - b.x) < Math.abs(e.x - b.x) && Math.abs(h.y - b.y) < Math.abs(e.x - b.x) * 0.95;
      this.world.remove(d.p.g);
      // A tap on a tray packs one, a tap in the box takes one out.
      if (!lost && (d.moved ? inside : !d.packed)) this.add(d.treat); else sfx.land();
      return;
    }
    const tap = !d.moved;
    if (d.item) for (const r of riders(this.t, d.item)) this.items.get(r.id)!.p.held = false;
    if (tap) { if (!lost) this.tap(d); this.sync(); return; }
    // What the finger points at wins: a table top for small things, a seat for people.
    const level = (y: number) => this.stage.on(new Plane(new Vector3(0, 1, 0), -y), h.x, h.y);
    let x = d.p.x, z = d.p.z;
    if (d.item && kind(itemAt(this.t, d.item)!.kind).small) for (const i of this.t.items) { const top = kind(i.kind).top, a = top && level(top), [w, l] = span(i); if (a && Math.abs(a.x - i.x) < w / 2 + 0.2 && Math.abs(a.z - i.z) < l / 2 + 0.2) { x = a.x; z = a.z; } }
    if (d.who) { let near = 0.9; for (const i of this.t.items) (kind(i.kind).seats ?? []).forEach((_, n) => { const s = seat(this.t, [i.id, n])!, a = level(s.lie ? 0.5 : s.y + 0.15), f = a ? Math.hypot(a.x - (s.lie ? i.x : s.x), a.z - (s.lie ? i.z : s.z)) - (s.lie ? 0.3 : 0) : 9; if (f < near && !Object.values(this.t.people).some((o) => o.seat?.join() === `${i.id},${n}`)) { near = f; x = s.x; z = s.z; } }); }
    if (d.item) { put(this.t, d.item, x, z); d.p.hop = Math.max(0, d.p.g.position.y - this.spot(itemAt(this.t, d.item)!)[1]); d.p.vy = 0; sfx.land(); this.choose(d.item); }
    if (d.who) { stand(this.t, d.who, x, z); d.p.hop = Math.max(0, d.p.g.position.y * 0.8); this.sync(); if (this.t.people[d.who].seat) this.sat(d.who); else sfx.land(); }
    this.sync(); this.keep();
  }
  dropAll() { for (const id of [...this.hands.keys()]) this.up(id, true); }
  tap(d: Drag) {
    d.p.boing(5);
    if (d.who) { const a = this.folk[d.who].a; d.p.jump(3.5); sfx.giggle(); if (a.pose === 'stand') { a.pose = 'wave'; this.later(1.5, () => { if (a.pose === 'wave') a.pose = 'stand'; }); } if (d.who === 'me') { if (this.panel.hidden || this.tab !== 'look') this.open(true, 'look'); } return; }
    const i = itemAt(this.t, d.item!)!;
    if (LIGHTS.includes(i.kind)) { i.lit = !i.lit; sfx.dress(); this.keep(); } else if (PETS.includes(i.kind)) { d.p.jump(4); sfx.giggle(); } else if (i.kind === 'ball') { d.p.jump(6); sfx.bounce(); } else if (i.kind === 'trophy') { d.p.jump(3); sfx.cheer(); } else if (i.kind === 'teddy') { d.p.jump(3); sfx.giggle(); } else sfx.land();
    this.choose(this.chosen === d.item ? null : d.item!);
  }
  /** A tap that hit nothing to carry. */
  poke(x: number, y: number) {
    if (this.place === 'walk') { this.walk.tap(x, y); return; }
    if (!OUT(this.place) && this.stage.pick([this.folk.me.a], x, y, 0)) { const { a, p } = this.folk.me; p.jump(3.5); sfx.giggle(); a.pose = 'wave'; this.later(1.5, () => { a.pose = 'stand'; }); return; }
    const boss = this.c.boss;
    if (this.serving && this.stage.pick([this.c.ring.g], x, y, 45)) this.serve();
    else if (this.serving && this.stage.pick([boss], x, y, 0)) { sfx.giggle(); boss.pose = 'wave'; this.later(1.5, () => { boss.pose = 'stand'; }); }
    else if (this.careers.poke(x, y)) return;
    else if (this.shops.poke(x, y)) return;
    else if (this.life.poke(x, y)) return;
    else if (this.place === 'home') this.choose(null);
  }
  free(id: number) { return !this.drags.has(id); }

  // ---- every frame
  tick(dt: number) {
    this.devices.tick(dt);
    const due = this.waits.filter((w) => (w.t -= dt) <= 0);
    this.waits = this.waits.filter((w) => w.t > 0);
    for (const w of due) w.f();
    if (this.asking && this.bubble.e.hidden && this.panel.hidden && !this.drags.size) this.asking();
    const now = performance.now();
    this.pointer = this.pointer.filter((q) => { if (q.p !== this.c.ring && !this.treats.includes(q.p) && !this.life.owns(q.p)) q.p.tick(dt); if (now > q.until) { q.p.g.scale.setScalar(1); const t = this.c.trays.find((x) => x.g === q.p.g); if (t) t.g.position.copy(t.at); return false; } if (Math.abs(q.p.squash) < 0.03 && Math.abs(q.p.vs) < 0.6) { q.p.jump(3); q.p.boing(4); } return true; });
    for (const { p } of this.items.values()) if (p.tick(dt)) sfx.bounce();
    for (const f of Object.values(this.folk)) { f.p.tick(dt); f.a.tick(dt); }
    for (const q of this.queue) { q.p.tick(dt); q.a.tick(dt); }
    if (this.guest) { const g = this.guest; if (g.a !== this.folk.nana.a) { g.p.tick(dt); g.a.tick(dt); } if (g.extra) { if (g.a.pose === 'hold') g.extra.to(g.a.position.x + Math.sin(g.a.rotation.y) * 0.42, 0.5, g.a.position.z + Math.cos(g.a.rotation.y) * 0.42, g.a.rotation.y, true); g.extra.tick(dt); } }
    for (const p of this.treats) p.tick(dt);
    for (const d of this.drags.values()) if (d.treat) d.p.tick(dt);
    for (const c of Object.values(this.counters)) { c.pack.tick(dt); c.ring.tick(dt); c.boss.tick(dt); }
    this.life.tick(dt); this.careers.tick(dt); this.shops.tick(dt); this.walk.tick(dt); this.walk.jail.hold();
    // New walls grow out of the ground with a wobble.
    const h = this.home, v = h.userData as { v?: number };
    if (v.v !== undefined) { v.v += ((1 - h.scale.y) * 170 - v.v * 11) * dt; h.scale.y = Math.max(0.05, h.scale.y + v.v * dt); if (Math.abs(1 - h.scale.y) < 0.002 && Math.abs(v.v) < 0.01) { h.scale.y = 1; delete v.v; } }
    this.board.visible = this.post.visible = OUT(this.place) && this.place !== 'home';
    const roof = h.getObjectByName('roof'); if (roof) roof.visible = OUT(this.place) && this.place !== 'home';
  }
  /** After the camera has moved. */
  after() {
    const { w, h } = this.stage, end = w - this.stage.inset.right, coins = this.bubble.at && h > 700 ? this.purse.getBoundingClientRect() : null, top = coins && coins.top > 80 ? coins.bottom + 8 : 92; // on a tall screen the coins sit under the buttons
    this.bubble.follow(end, h - this.stage.inset.bottom, top); this.second.follow(end, h, top); this.tools.follow(end, h - this.stage.inset.bottom, top);
    this.signs(w, h, top);
  }
  /** The name signs on the map never cover a button or each other: a sign that has no room moves a little to the side. */
  private taken: DOMRect[] = []; private measured = 0;
  private signs(w: number, h: number, top: number) {
    if (!this.pins.length) return; const now = performance.now();
    if (now - this.measured > 400 || this.pins.some((p) => p.w === undefined)) { this.measured = now; this.taken = [...document.querySelectorAll('.bar .btn, .purse, .visits .btn, .arrow, .act .btn, .chap')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0); for (const p of this.pins) { p.w = p.e.offsetWidth; p.h = p.e.offsetHeight + 6; } }
    const put: [number, number, number, number][] = [];
    for (const p of this.pins) {
      const s = this.stage.point(p.at), gone = s.x < -30 || s.x > w + 30 || s.y < 40 || s.y > h + 50; p.e.style.visibility = gone ? 'hidden' : ''; if (gone) continue; const pw = p.w ?? 0, ph = p.h ?? 0, spot = p.spot ?? 0;
      if (p.e.classList.contains('you')) { p.e.style.left = `${s.x - pw / 2}px`; p.e.style.top = `${s.y - ph}px`; continue; }
      const at = (n: number): [number, number, number] => { const [a, b] = SHIFTS[n], x = Math.max(6, Math.min(w - pw - 6, s.x - pw / 2 + a * pw)), y = Math.max(top, Math.min(h - ph - 6, s.y - ph + b * ph)); let bad = 0; const hit = (l: number, t: number, r: number, u: number) => { bad += Math.max(0, Math.min(x + pw, r) - Math.max(x, l) + 4) * Math.max(0, Math.min(y + ph, u) - Math.max(y, t) + 2); }; for (const r of this.taken) hit(r.left, r.top, r.right, r.bottom); for (const r of put) hit(...r); return [x, y, bad]; };
      let best = at(spot); if (best[2] || spot) for (let n = 0; n < SHIFTS.length; n++) { const c = at(n); if (c[2] < best[2] || (!c[2] && n < spot)) { best = c; p.spot = n; } if (!best[2]) break; }
      const [x, y] = best; put.push([x, y, x + pw, y + ph]); p.e.style.left = `${x}px`; p.e.style.top = `${y}px`;
    }
  }
  /** Where things are on the screen. Only the tests use this. */
  where(what: string) {
    if (/^(walk|folk):|^(wheels|patrol|party|film|plot:|alive|stable|villa|firm:|voter:|duty:)/.test(what)) return this.walk.where(what);
    if (what.startsWith('task:')) return this.careers.where(what);
    const g = what === 'bell' ? this.c.ring.g : what === 'box' ? this.c.pack.g : /^(sort|shelf):/.test(what) ? null : what.startsWith('tray:') ? this.c.trays.find((t) => t.b === what.slice(5))!.g : what in this.folk ? this.folk[what as PersonId].a : this.items.get(what)?.p.g ?? (what.startsWith('treat:') ? this.treats[Number(what.slice(6))]?.g : undefined);
    if (g === null) return this.life.where(what);
    if (what.startsWith('floor:')) { const [x, z] = what.slice(6).split(',').map(Number); return this.stage.point([x, 0, z]); }
    return g && this.stage.point(g.position.clone().add(new Vector3(0, what in this.folk ? 1.1 : kind(itemAt(this.t, what)?.kind ?? 'ball').top ?? 0.15, 0)));
  }
}
