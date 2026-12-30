import { Container, Graphics } from 'pixi.js';
import { drawCafe } from '../art/cafe.ts';
import { drawGround } from '../art/ground.ts';
import { Person } from '../art/person.ts';
import { drawRoom } from '../art/rooms.ts';
import { SIZE } from '../art/things.ts';
import { Toy } from '../art/toy.ts';
import { nextStep, type Step } from '../learning/solve.ts';
import { adjust, ask, check, cheerLine, hint, idle, showsCount, TAGS, type Played, type Round, type Seen, type Skill } from '../learning/games.ts';
import { RULES } from '../learning/rules.ts';
import { sfx, wake } from '../sound/sound.ts';
import { Puppet } from '../view/puppet.ts';
import { Sparkles } from '../view/sparkle.ts';
import { FOOD, GAMES, PLACES, type Place } from '../world/places.ts';
import {
  blend, clamp, drop, dropPerson, empty, H, inBin, isBin, lift, personAt, rest, tidy, value, worn,
  type GameId, type Happening, type Kind, type Look, type PersonId, type PlaceId, type World,
} from '../world/world.ts';

export interface Saved { world: World; round: Round; skills: Record<GameId, Skill>; cam: number }
interface Hooks { save: (s: Saved) => void; played: (p: Played) => void; talk: () => void; tidied: (canUndo: boolean) => void; star: (g: GameId) => void; look: (l: Look) => void; picture: (kind: Kind, v?: string) => HTMLCanvasElement }
/** px,py are screen points, so a finger stays right while the view slides. */
interface Finger { id: string; dx: number; dy: number; sx: number; sy: number; px: number; py: number; moved: boolean; trail: { x: number; y: number; t: number }[] }

const FRONT = 5000;
const FLING = 900;
/** World speed of a finger over the last tenth of a second, from the touch's own clock. */
function speed(f: Finger, now: number, scale: number) {
  const recent = f.trail.filter((p) => now - p.t < 110);
  const a = recent[0], b = recent.at(-1)!;
  if (recent.length < 2 || b.t - a.t < 8) return { vx: 0, vy: 0 };
  const s = (b.t - a.t) / 1000 * scale;
  return { vx: (b.x - a.x) / s, vy: (b.y - a.y) / s };
}
const draw = (place: PlaceId) => (place === 'training' ? drawGround() : place === 'cafe' ? drawCafe() : drawRoom(place));
const LINES: Partial<Record<Kind, string>> = { orange: 'Yum!', apple: 'Crunch!', banana: 'Yummy!', bottle: 'Glug glug!', whistle: 'Tweet!', teddy: 'Cuddle!', duck: 'Quack!', ball: 'My ball!', radio: 'Turn it up!',
  teapot: 'Tea time!', carrot: 'Crunch!', cupcake: 'Party time!', lolly: 'Sweet!',
  trophy: 'We did it!', horn: 'Toot toot!', guitar: 'Rock and roll!', shell: 'I hear the sea!', compass: 'That way!', parrot: 'Squawk!', globe: 'So big!', lantern: 'Cosy!',
  telescope: 'I see a ship!', plant: 'Hello, plant!', stone: 'Heavy!', ice: 'Brrr!', candle: 'Warm!', fishbowl: 'Hello, fish!', key: 'What does it open?' };

/** One place, alive: joins the world rules to the drawings, fingers and sounds. */
export class Scene extends Container {
  /** Short passing remarks. */
  remarks = new Map<PersonId, string>();
  view = { w: 1000, scale: 1, sw: 0, top: 0 };
  private things = new Map<string, { g: Toy; p: Puppet; shadow: Graphics }>();
  private people = new Map<PersonId, { a: Person; p: Puppet; shadow: Graphics }>();
  private sparkles = new Sparkles();
  private glow = new Graphics(); // the hint
  private guide: (Step & { t: number }) | null = null;
  private bells: Record<GameId, Container>;
  private swing = {} as Record<GameId, { r: number; v: number }>;
  private changed: (w: World, r: Round) => void;
  readonly place: PlaceId;
  readonly def: Place;
  private fingers = new Map<number, Finger>();
  private pan: { pointer: number; px: number; v: number; t: number } | null = null;
  private glide = 0;
  private camTo: number | null = null;
  private waits: { t: number; fn: () => void }[] = [];
  private counting: GameId | null = null;
  private before: string | null = null;
  private music = 0;

  constructor(public s: Saved, private hooks: Hooks, private owned: Set<string>) {
    super();
    this.place = s.world.place;
    this.def = PLACES[this.place];
    const { back, bells, changed } = draw(this.place);
    this.bells = bells;
    this.changed = changed;
    for (const g of this.def.games) this.swing[g] = { r: 0, v: 0 };
    const shadows = new Container();
    const layer = new Container({ sortableChildren: true });
    this.addChild(...back, shadows, layer, this.glow, this.sparkles);
    const shade = (w: number) => { const g = new Graphics().ellipse(0, 0, w, w * 0.24).fill({ color: 0x1d2b4a, alpha: 0.2 }); shadows.addChild(g); return g; };
    for (const p of Object.values(s.world.people)) {
      const a = new Person(p.look);
      layer.addChild(a);
      this.people.set(p.id, { a, p: new Puppet(a), shadow: shade(58) });
    }
    for (const t of Object.values(s.world.things)) {
      const g = new Toy(t.kind);
      layer.addChild(g);
      this.things.set(t.id, { g, p: new Puppet(g), shadow: shade(SIZE[t.kind][0] * 0.48) });
      this.redraw(t.id);
    }
    this.settle(false);
  }

  private keep() { this.hooks.save(this.s); }
  private wait(t: number, fn: () => void) { this.waits.push({ t, fn }); }
  private redraw(id: string) {
    const { world } = this.s, t = world.things[id];
    this.things.get(id)!.g.draw({ style: t.style, grow: world.grow, drink: world.drink, v: value(world, t) });
  }
  /** Decorations that are still in the shop are not in the room yet. */
  private away(id: string) { return !!this.def.meta?.[id]?.price && !this.owned.has(`${this.place}:${id}`); }
  bought(id: string) {
    this.owned.add(`${this.place}:${id}`);
    const { p } = this.things.get(id)!;
    p.poke(1.6);
    this.camTo = p.x - this.view.w / 2;
    this.sparkles.burst(p.x, p.y - 60, 24, 380);
    sfx.cheer();
  }
  private seen(game: GameId): Seen { return GAMES[game].bins.map((b) => inBin(this.s.world, b).map((t) => value(this.s.world, t))); }
  private isPerson(id: string): id is PersonId { return id in this.s.world.people; }

  /** The child's character looks the same in every place. */
  setLook(look: Look) {
    this.s.world.people.me.look = { ...look };
    this.people.get('me')!.a.dress(look);
    this.keep();
  }

  /** A small picture of any thing, for the bubbles. */
  picture(kind: Kind, v?: string) { return this.hooks.picture(kind, v); }

  say(who: PersonId, text: string, secs = 1.8) {
    this.remarks.set(who, text);
    this.hooks.talk();
    this.wait(secs, () => { if (this.remarks.get(who) === text) { this.remarks.delete(who); this.hooks.talk(); } });
  }

  /** Sends every drawing to where the world says it is. */
  private settle(fly = true, skip?: string) {
    const { world } = this.s;
    for (const p of Object.values(world.people)) {
      const v = this.people.get(p.id)!;
      v.a.sitting = p.seat >= 0;
      if (this.held(p.id)) continue;
      if (!fly) v.p.place(p.x, p.y);
      else if (Math.hypot(v.p.x - p.x, v.p.y - p.y) > 2) v.p.go(p.x, p.y, 40);
    }
    for (const t of Object.values(world.things)) {
      if (t.id === skip || t.who || this.held(t.id)) continue;
      const { p } = this.things.get(t.id)!;
      if (!fly) p.place(t.x, t.y);
      else if (Math.hypot(p.x - t.x, p.y - t.y) > 2) p.go(t.x, t.y, 60 + Math.random() * 90);
    }
    this.changed(world, this.s.round);
  }

  private held(id: string) { for (const f of this.fingers.values()) if (f.id === id) return true; return false; }

  // ---- looking around --------------------------------------------------------

  /** Fits the height of the screen. Wider worlds slide sideways. */
  layout(sw: number, sh: number) {
    const mid = this.s.cam + this.view.w / 2;
    const first = !this.view.sw;
    const scale = Math.min(sh / H, sw / (this.def.fit ?? 860));
    this.view = { w: sw / scale, scale, sw, top: (sh - H * scale) * 0.62 };
    this.scale.set(scale);
    this.moveCam(first ? this.s.cam : mid - this.view.w / 2);
  }
  private moveCam(x: number) {
    this.s.cam = clamp(x, 0, Math.max(0, this.def.w - this.view.w));
    this.position.set(-this.s.cam * this.view.scale, this.view.top);
  }
  goTo(game: GameId, jump = false) {
    const x = GAMES[game].look - this.view.w / 2;
    this.glide = 0;
    if (jump) this.moveCam(x); else this.camTo = x;
  }
  slide(dir: number) { this.glide = 0; this.camTo = clamp((this.camTo ?? this.s.cam) + dir * this.view.w * 0.7, 0, this.def.w - this.view.w); }
  private at(px: number, py: number): [number, number] { return [px / this.view.scale + this.s.cam, (py - this.view.top) / this.view.scale]; }

  // ---- fingers ----------------------------------------------------------------

  private pick(x: number, y: number): string | null {
    const min = 68 / this.view.scale;
    const all: { id: string; z: number; cx: number; cy: number; w: number; h: number }[] = [];
    for (const t of Object.values(this.s.world.things)) {
      if (this.away(t.id)) continue;
      const v = this.things.get(t.id)!;
      const [w, h] = SIZE[t.kind];
      all.push({ id: t.id, z: v.g.zIndex, cx: v.p.x, cy: v.p.y - h / 2, w, h });
    }
    for (const [id, { a, p }] of this.people) all.push({ id, z: a.zIndex, cx: p.x, cy: p.y - 155, w: 140, h: 310 });
    const free = all.filter((a) => !this.held(a.id));
    const inside = (a: (typeof all)[0], m: number) => Math.abs(x - a.cx) < Math.max(a.w, m) / 2 && Math.abs(y - a.cy) < Math.max(a.h, m) / 2;
    const exact = free.filter((a) => inside(a, 0)).sort((a, b) => b.z - a.z)[0];
    if (exact) return exact.id;
    for (const g of this.def.games) {
      const b = GAMES[g].bell;
      if (Math.abs(x - b.x) < Math.max(50, min / 2) && Math.abs(y - b.y + 10) < Math.max(56, min / 2)) return `bell:${g}`;
    }
    // Small things get a bigger invisible edge, and the nearest one wins.
    return free.filter((a) => inside(a, min)).sort((a, b) => Math.hypot(x - a.cx, y - a.cy) - Math.hypot(x - b.cx, y - b.cy))[0]?.id ?? null;
  }

  private puppet(id: string) { return this.isPerson(id) ? this.people.get(id)!.p : this.things.get(id)!.p; }

  down(pointer: number, px: number, py: number, t: number) {
    wake();
    this.camTo = null;
    this.glide = 0;
    const [x, y] = this.at(px, py);
    const id = this.pick(x, y);
    if (!id) { this.pan ??= { pointer, px, v: 0, t }; return; }
    if (id.startsWith('bell:')) return this.ring(id.slice(5) as GameId);
    const p = this.puppet(id);
    p.poke(0.5);
    this.fingers.set(pointer, { id, dx: p.x - x, dy: p.y - y, sx: px, sy: py, px, py, moved: false, trail: [{ x: px, y: py, t }] });
  }

  move(pointer: number, px: number, py: number, now: number) {
    if (this.pan?.pointer === pointer) {
      const d = (this.pan.px - px) / this.view.scale;
      const dt = Math.max(4, now - this.pan.t) / 1000;
      this.pan.v += (d / dt - this.pan.v) * Math.min(1, dt * 25);
      Object.assign(this.pan, { px, t: now });
      return this.moveCam(this.s.cam + d);
    }
    const f = this.fingers.get(pointer);
    if (!f) return;
    Object.assign(f, { px, py });
    f.trail.push({ x: px, y: py, t: now });
    if (f.trail.length > 12) f.trail.shift();
    if (!f.moved) {
      if (Math.hypot(px - f.sx, py - f.sy) < 9) return;
      f.moved = true;
      if (this.before) { this.before = null; this.hooks.tidied(false); }
      this.puppet(f.id).dragged = true;
      sfx.lift();
      if (this.isPerson(f.id)) this.people.get(f.id)!.a.carried = true;
      else {
        lift(this.s.world, f.id);
        this.settle(true, f.id);
        this.keep();
      }
    }
    this.carry(f);
  }

  /** Where the dragged thing should be: a little above the finger, never outside the world. */
  private spot(f: Finger): [number, number] {
    const [x, y] = this.at(f.px, f.py);
    const half = this.s.cam, wide = this.view.w;
    return [clamp(x + f.dx, Math.max(30, half + 20), Math.min(this.def.w - 30, half + wide - 20)), clamp(y + f.dy - 14, 90, H - 20)];
  }
  private carry(f: Finger) { this.puppet(f.id).follow(...this.spot(f)); }

  /** now is missing when the touch was taken away, and then nothing is kicked. */
  up(pointer: number, now = Infinity) {
    wake();
    if (this.pan?.pointer === pointer) {
      if (now - this.pan.t < 80) this.glide = clamp(this.pan.v, -3500, 3500);
      this.pan = null;
      return this.keep();
    }
    const f = this.fingers.get(pointer);
    if (!f) return;
    this.fingers.delete(pointer);
    if (!f.moved) return this.tap(f.id);
    const { world } = this.s;
    const p = this.puppet(f.id);
    p.dragged = false;
    let [x, y] = this.spot(f);
    if (this.isPerson(f.id)) {
      this.people.get(f.id)!.a.carried = false;
      return this.happen(dropPerson(world, f.id, x, y), f.id);
    }
    // A quick flick kicks the ball.
    let arc = 0;
    const { vx, vy } = speed(f, now, this.view.scale);
    if (world.things[f.id].kind === 'ball' && Math.hypot(vx, vy) > FLING) {
      // If its path crosses the goal it goes in, so a wild kick still scores.
      const { net } = this.def.bins;
      for (let k = 0; k <= 1; k += 0.05) {
        const gx = x + vx * 0.28 * k, gy = y + vy * 0.2 * k;
        if (k > 0.95 || (net && gx > net.left && gx < net.right && gy > net.top && gy < net.bottom)) { x = clamp(gx, 30, this.def.w - 30); y = gy; break; }
      }
      arc = 90;
    }
    this.happen(drop(world, f.id, x, y), f.id, arc);
  }

  /** The iPad took the touch away (a call, a rotation): everything is put down safely. */
  letGo() {
    this.pan = null;
    for (const [n, f] of [...this.fingers]) { if (f.moved) this.up(n); else this.fingers.delete(n); }
  }

  // ---- reactions ------------------------------------------------------------------

  private cheer(who: PersonId, secs: number) { const v = this.people.get(who)!; v.a.happy = secs; v.p.poke(); }

  private happen(list: Happening[], moved: string, arc = 0) {
    const { world, round, skills } = this.s;
    for (const h of list) {
      if (h.type === 'sit' || h.type === 'stand') {
        const v = this.people.get(h.who)!;
        const at = world.people[h.who];
        v.a.sitting = h.type === 'sit';
        v.p.go(at.x, at.y, 0, () => { sfx.land(); if (h.type === 'sit') this.say(h.who, 'Ahh!', 1); });
      } else if (h.type === 'land' || h.type === 'bin') {
        const t = world.things[h.id];
        const { p } = this.things.get(h.id)!;
        const game = h.type === 'bin' ? this.def.games.find((g) => GAMES[g].bins.includes(h.bin))! : null;
        const n = h.type === 'bin' ? inBin(world, h.bin).length : 0;
        p.go(t.x, t.y, h.id === moved ? arc : 80, () => {
          if (game) {
            this.sparkles.burst(t.x, t.y - 30, 6, 200);
            if (!RULES[game] && (round.game !== game || showsCount(skills[game], round))) { this.sparkles.number(n, t.x, t.y - 90); sfx.count(n); } else sfx.bounce();
            if (round.stage === 'asked' && round.game === game) this.swing[game].v += 3; // the bell stirs, a small reminder
          } else if (t.at === 'tank') { sfx.drip(); this.sparkles.burst(t.x, 540, 10, 240); }
          else if (t.kind === 'ball') { sfx.bounce(); p.hop(34, () => p.hop(10)); }
          else if (t.kind === 'duck') sfx.quack();
          else sfx.land();
        });
      } else if (h.type === 'dress') {
        const { p } = this.things.get(h.id)!;
        const v = this.people.get(h.who)!;
        const at = world.people[h.who];
        v.a.dress(at.look);
        this.redraw(h.id);
        if (h.who === 'me') this.hooks.look(at.look);
        p.go(world.things[h.id].x, world.things[h.id].y, 120);
        v.p.poke(1.4);
        this.cheer(h.who, 1.6);
        this.sparkles.burst(at.x, at.y - 150, 14);
        sfx.dress();
        this.say(h.who, at.look.shirt === 'seven' ? 'Number 7!' : 'Looking good!');
      } else if (h.type === 'hang') {
        const t = world.things[h.id];
        const { p } = this.things.get(h.id)!;
        p.go(t.x, t.y, 0, () => p.wiggle());
      } else if (h.type === 'wear') {
        this.cheer(h.who, 1.4); sfx.giggle();
        const k = world.things[h.id].kind;
        this.say(h.who, k === 'crown' ? 'I rule!' : k === 'glasses' ? 'So cool!' : k === 'chef' ? 'Yes, chef!' : k === 'cone' ? 'My hat!' : 'Nice cap!');
      } else if (h.type === 'paint') { sfx.dress(); const { p } = this.things.get(moved)!; this.sparkles.burst(p.x, p.y - 200, 24, 520); }
      else if (h.type === 'hold') this.use(h.id);
      else if (h.type === 'water') {
        this.things.get('can')!.p.wiggle(2);
        sfx.drip();
        this.wait(0.45, () => {
          this.redraw('pot');
          const v = this.things.get('pot')!.p;
          v.poke(1.6);
          this.sparkles.burst(v.x, v.y - 120, h.grew ? 12 : 5, 220);
        });
      }
    }
    this.changed(world, this.s.round);
    this.keep();
  }

  private noise(kind: Kind) {
    if (FOOD[kind]) sfx.munch();
    else if (kind === 'bottle' || kind === 'can' || kind === 'teapot' || kind === 'glass') sfx.drip();
    else if (kind === 'whistle') sfx.whistle();
    else if (kind === 'duck') sfx.quack();
    else if (kind === 'parrot') sfx.quack();
    else if (kind === 'horn') sfx.whistle();
    else if (kind === 'guitar') sfx.cheer();
    else if (kind === 'radio') this.party();
    else sfx.giggle();
  }

  /** Someone uses what is in their hand. */
  private use(id: string) {
    const t = this.s.world.things[id];
    if (!t.who) return;
    const { p } = this.things.get(id)!;
    p.poke(1.5);
    p.wiggle();
    this.cheer(t.who, 1.2);
    this.noise(t.kind);
    if (t.kind === 'glass') {
      this.say(t.who, this.s.world.drink ? 'Slurp! Yum!' : 'All gone!');
      this.s.world.drink = 0;
      return this.wait(0.5, () => { this.redraw('glass'); this.keep(); });
    }
    this.say(t.who, t.kind === 'pot' && this.s.world.grow === 3 ? 'So pretty!' : LINES[t.kind] ?? (FOOD[t.kind] ? 'Yummy!' : 'Got it!'));
  }

  private party() { if (this.music <= 0) sfx.tune(); this.music = 5.3; }

  private tap(id: string) {
    if (this.isPerson(id)) {
      const game = this.def.games.find((g) => GAMES[g].who === id);
      this.cheer(id, 0.9);
      sfx.giggle();
      const { round } = this.s;
      if (!game) return this.say(id, ['Hee hee!', 'Let us play!', 'Hello!'][Math.floor(Math.random() * 3)], 1.2);
      if (round.stage === 'asked' && round.game === game) this.help();
      else if (!(round.stage === 'reflect' && round.game === game)) this.start(game);
      return;
    }
    const t = this.s.world.things[id];
    const { p } = this.things.get(id)!;
    if (t.at === 'hand') return this.use(id);
    if (t.kind === 'roller' && this.def.paint) {
      this.s.world.wall = (this.s.world.wall + 1) % 8;
      return this.happen([{ type: 'paint' }], id);
    }
    if (t.who || t.kind === 'shirt') { p.wiggle(1.4); sfx.lift(); return; }
    if (t.kind === 'pot') this.sparkles.burst(p.x, p.y - 70, 5, 180);
    if (['whistle', 'can', 'duck', 'radio', 'teapot', 'parrot', 'horn', 'guitar'].includes(t.kind)) { p.wiggle(1.6); this.noise(t.kind); }
    if (p.resting) p.hop(t.kind === 'ball' ? 110 : 40, () => (t.kind === 'ball' ? sfx.bounce() : sfx.land()));
  }

  // ---- the hidden learning games ------------------------------------------------------

  /** Only one wish at a time, so it stays calm. */
  start(game: GameId) {
    const s = this.s;
    if (s.round.stage === 'reflect') this.reflected(null);
    const who = GAMES[game].who;
    if (RULES[game]) empty(s.world, GAMES[game].bins); // a clean table for a new puzzle
    s.round = ask(game, s.skills[game], this.seen(game));
    Object.assign(s.world.labels, s.round.labels);
    for (const id of Object.keys(s.round.labels ?? {})) this.redraw(id);
    this.settle();
    this.remarks.delete(who);
    this.cheer(who, 0.9);
    this.hooks.talk();
    this.keep();
  }

  /** The light bulb, or a tap on the friend. First some words, then a glow on one next step. */
  help() {
    const { round, skills, world } = this.s;
    if (round.stage !== 'asked') return;
    const { game } = round;
    hint(skills[game], round, this.seen(game));
    this.remarks.delete(GAMES[game].who);
    if (round.hints > 1 || !this.def.world) this.point(nextStep(round, world, skills[game]));
    this.hooks.talk();
    this.keep();
  }
  /** Shows one step: this thing, that place, or the bell. It never moves anything for the child. */
  private point(step: Step | null) {
    this.guide = step && { ...step, t: 6 };
    if (!step) return;
    const { bell } = GAMES[this.s.round.game];
    if (!step.id) { this.swing[this.s.round.game].v += 4; return; }
    const { p } = this.things.get(step.id)!;
    p.hop(45);
    this.sparkles.burst(p.x, p.y - 40, 8, 220);
    const x = this.s.world.things[step.id].x, to = step.bin ? this.def.bins[step.bin] : null;
    const l = Math.min(x, to ? to.left : x), r = Math.max(x, to ? to.right : bell.x);
    if (l < this.s.cam + 20 || r > this.s.cam + this.view.w - 20) this.camTo = r - l < this.view.w - 80 ? (l + r) / 2 - this.view.w / 2 : x - this.view.w / 2;
  }
  private drawGuide(dt: number) {
    const g = this.glow, s = this.guide;
    g.clear();
    if (!s) return;
    s.t -= dt;
    const there = !!s.id && (s.bin ? this.s.world.things[s.id].at === s.bin && !this.held(s.id) : this.held(s.id));
    if (s.t <= 0 || there || this.s.round.stage !== 'asked') { this.guide = null; return; }
    const beat = Math.sin(s.t * 6), a = Math.min(1, s.t * 2);
    const ring = (x: number, y: number, r: number) => g.circle(x, y, r + beat * 5).stroke({ width: 16, color: 0xffffff, alpha: 0.9 * a }).circle(x, y, r + beat * 5).stroke({ width: 9, color: 0xffb400, alpha: a });
    const arrow = (x: number, y: number) => g.poly([x - 13, y - 62, x + 13, y - 62, x + 13, y - 30, x + 32, y - 30, x, y, x - 32, y - 30, x - 13, y - 30]).fill({ color: 0xffb400, alpha: a }).stroke({ width: 6, color: 0xffffff, alpha: a, join: 'round' });
    const { bell } = GAMES[this.s.round.game];
    if (!s.id) { ring(bell.x, bell.y - 8, 56); return; }
    const p = this.things.get(s.id)!.p;
    const wide = SIZE[this.s.world.things[s.id].kind][0];
    if (!p.dragged && wide < 84) ring(p.x, p.y - 32, 50);
    else if (!p.dragged) { // a frame, so the words on a card stay readable
      const w = wide + 26 + beat * 6, h = 74 + beat * 6, y = p.y - 24 - h / 2;
      g.roundRect(p.x - w / 2, y, w, h, 20).stroke({ width: 14, color: 0xffffff, alpha: 0.9 * a }).roundRect(p.x - w / 2, y, w, h, 20).stroke({ width: 8, color: 0xffb400, alpha: a });
    }
    if (s.bin) { const b = this.def.bins[s.bin]; arrow((b.left + b.right) / 2, b.top + 30 + beat * 8); }
  }

  later() { this.s.round = idle(); this.changed(this.s.world, this.s.round); this.hooks.talk(); this.keep(); }

  /** A bell always counts what is there, in free play too. */
  private ring(game: GameId) {
    const { bell, bins } = GAMES[game];
    this.swing[game].v += 9;
    sfx.bell();
    this.sparkles.burst(bell.x, bell.y, 4, 160);
    if (this.counting) return;
    this.counting = game;
    const list = () => bins.flatMap((b) => inBin(this.s.world, b));
    const things = list();
    const ids = things.map((t) => t.id).join();
    const counts = !RULES[game]; // the little ones count along, the others just see everything hop
    const show = Math.min(counts ? 0.42 : 0.14, 3 / Math.max(1, things.length));
    things.forEach((t, i) => this.wait(0.45 + i * show, () => {
      if (!isBin(this.s.world, t.at) || this.held(t.id)) return;
      this.things.get(t.id)!.p.hop(50);
      if (counts) this.sparkles.number(Math.min(7, i + 1), t.x, t.y - 90);
      sfx.count(i + 1);
    }));
    this.wait(0.8 + things.length * show, () => {
      this.counting = null;
      const { round } = this.s;
      if (round.stage === 'asked' && round.game === game && list().map((t) => t.id).join() === ids) this.judge();
      else if (game === 'shake') this.whirr();
    });
  }

  /** The blender runs: the drink takes the colour of the fruit, and fresh fruit comes back to the shelf. */
  private whirr() {
    const { world } = this.s;
    if (inBin(world, 'jar').some((t) => this.held(t.id))) return;
    const used = blend(world);
    if (!used.length) return this.say('beni', 'Whirr! Nothing in there yet.');
    sfx.blend();
    for (const [i, id] of used.entries()) {
      const { p } = this.things.get(id)!;
      p.wiggle(3);
      this.wait(0.5 + i * 0.12, () => { if (!this.held(id) && world.things[id].at === 'free') p.go(world.things[id].x, world.things[id].y, 160); });
    }
    this.sparkles.burst(660, 480, 16, 320);
    this.wait(0.9, () => { this.redraw('glass'); const { p } = this.things.get('glass')!; p.poke(1.6); this.sparkles.burst(p.x, p.y - 60, 12, 240); });
    this.keep();
  }

  private judge() {
    const s = this.s;
    const { game } = s.round;
    const { who, bins, bell } = GAMES[game];
    const seen = this.seen(game);
    const things = bins.flatMap((b) => inBin(s.world, b));
    const v = this.people.get(who)!;
    this.remarks.delete(who);
    if (check(s.skills[game], s.round, seen)) {
      s.skills[game] = adjust(s.skills[game], s.round, seen);
      s.round.stage = 'reflect';
      for (const { a } of this.people.values()) a.happy = 2.6;
      sfx.cheer();
      this.sparkles.burst(v.p.x, v.p.y - 220, 22, 420);
      this.sparkles.burst((bell.x + GAMES[game].look) / 2, 520, 26, 460);
      v.p.hop(70);
      if (game === 'shake') this.whirr();
      else for (const t of things) this.things.get(t.id)!.p.hop(60 + Math.random() * 70);
      this.say(who, cheerLine(s.round, seen), 2.2);
      this.hooks.star(game); // for finishing, never for being quick or perfect
    } else {
      sfx.burp();
      for (const t of things) this.things.get(t.id)!.p.poke(1.6);
      v.p.wiggle();
    }
    this.hooks.talk();
    this.keep();
  }

  /** After the tiny reflection (or a skip) the round is written down for the grown-up page. */
  reflected(feeling: string | null) {
    const { round: r, skills } = this.s;
    if (r.stage !== 'reflect') return;
    this.hooks.played({
      id: TAGS[r.game].id, when: Date.now(), level: skills[r.game].level, target: r.target, a: r.a, b: r.b,
      tries: r.tries, hints: r.hints, seconds: Math.round(r.seconds), feeling,
    });
    if (feeling) this.cheer(GAMES[r.game].who, 1);
    this.s.round = idle();
    this.changed(this.s.world, this.s.round);
    this.hooks.talk();
    this.keep();
  }

  tidyUp() {
    this.letGo();
    const { world } = this.s;
    if (this.before) { // the same button puts everything back
      this.s.world = JSON.parse(this.before);
      this.before = null;
    } else {
      this.before = JSON.stringify(world);
      tidy(world);
    }
    this.settle();
    this.hooks.tidied(!!this.before);
    sfx.dress();
    this.keep();
  }

  // ---- every frame ---------------------------------------------------------------------

  /** Screen point above someone's head, for the speech bubble. */
  mouth(who: PersonId): [number, number] {
    const { a, p } = this.people.get(who)!;
    const hat = worn(this.s.world, who, 'head') ? 50 : 0;
    const y = p.y - hat - (a.sitting ? 326 : 340);
    return [(p.x - this.s.cam) * this.view.scale, y * this.view.scale + this.view.top];
  }

  update(dt: number) {
    const { world, round } = this.s;
    if (round.stage === 'asked') round.seconds += dt;
    for (const w of this.waits) w.t -= dt;
    const due = this.waits.filter((w) => w.t <= 0);
    if (due.length) { this.waits = this.waits.filter((w) => w.t > 0); for (const w of due) w.fn(); }

    // The view glides after a swipe, follows an arrow, or slides when something is dragged to the edge.
    if (this.camTo !== null) {
      this.moveCam(this.s.cam + (this.camTo - this.s.cam) * (1 - Math.exp(-dt * 6)));
      if (Math.abs(clamp(this.camTo, 0, this.def.w - this.view.w) - this.s.cam) < 1) { this.camTo = null; this.keep(); }
    } else if (Math.abs(this.glide) > 20) {
      this.moveCam(this.s.cam + this.glide * dt);
      this.glide *= Math.exp(-dt * 4);
      if (Math.abs(this.glide) <= 20) this.keep();
    }
    const drags = [...this.fingers.values()].filter((f) => f.moved);
    if (drags.length === 1) {
      const f = drags[0], edge = Math.min(90, this.view.sw * 0.1);
      const push = f.px < edge ? f.px / edge - 1 : f.px > this.view.sw - edge ? 1 - (this.view.sw - f.px) / edge : 0;
      if (push) this.moveCam(this.s.cam + clamp(push, -1, 1) * 850 * dt);
    }
    for (const f of drags) this.carry(f);
    const busy = drags.at(-1);
    const look = busy ? this.puppet(busy.id) : null;

    this.music = Math.max(0, this.music - dt);
    if (this.music > 0 && Math.random() < dt * 4) { const r = this.things.get('radio')!.p; r.poke(0.6); this.sparkles.burst(r.x, r.y - 90, 1, 260); }
    for (const [id, { a, p, shadow }] of this.people) {
      p.update(dt);
      a.dance = this.music > 0;
      a.zIndex = p.dragged ? FRONT : world.people[id].y;
      a.holding = !!worn(world, id, 'hand');
      a.live(dt, look === p ? null : look);
      shadow.position.set(p.x, p.dragged ? rest(world, p.x, Math.max(p.y, 735)).y : world.people[id].y);
    }
    for (const [id, { g, p, shadow }] of this.things) {
      const t = world.things[id];
      g.visible = !this.away(id);
      if (!g.visible) { shadow.visible = false; continue; }
      const mine = p.dragged;
      const by = !mine && t.who ? this.people.get(t.who)! : null;
      if (by) { const s = by.a.spot(t.at as 'hand' | 'head' | 'face'); p.follow(s.x, s.y); }
      p.update(dt);
      g.zIndex = mine ? FRONT + 10 : by ? by.a.zIndex + (t.at === 'hand' ? 0.6 : 0.5) : isBin(world, t.at) ? 640 + t.y / 10 : t.y;
      shadow.visible = !by && t.at !== 'peg' && !(mine && personAt(world, p.x, p.y - 30));
      if (shadow.visible) shadow.position.set(p.x, mine ? rest(world, p.x, p.y).y : t.y);
    }
    for (const id of this.def.games) {
      const s = this.swing[id];
      s.v += (-90 * s.r - 3 * s.v) * dt;
      s.r += s.v * dt;
      this.bells[id].rotation = s.r * (GAMES[id].bell.style === 'post' ? 0.5 : 0.2);
    }
    this.sparkles.update(dt);
    this.drawGuide(dt);
  }
}
