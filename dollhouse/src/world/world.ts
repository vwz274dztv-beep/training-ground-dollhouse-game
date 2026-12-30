// The facts of the world: who and what exists, where it is, and what happens when things meet.
// No drawing, sound or browser code here, so a second iPad can share it later.

import { PLACES, type BinInfo } from './places.ts';

export const H = 1000;
export const FLOOR = { top: 735, bottom: 950, side: 65 };

// Names of things, places, people and games come from places.ts, so new ones need no change here.
export type Kind = string;
export type Bin = string;
export type PlaceId = string;
export type PersonId = string;
export type GameId = string;
/** free, peg, hand, head, face, or the name of a bin. */
export type At = string;
export type Shirt = 'training' | 'seven' | 'star' | 'heart' | 'bolt' | 'stripes' | 'rainbow' | 'flower' | 'apron';
export type Hair = 'tuft' | 'curls' | 'long' | 'bun' | 'short' | 'spikes';
export interface Look { skin: number; hair: Hair; hairColor: number; shorts: number; shirt: Shirt }

/** x,y is always the bottom middle of the thing. */
export interface Thing { id: string; kind: Kind; at: At; x: number; y: number; slot: number; who: PersonId | null; style: Shirt }
export interface Person { id: PersonId; x: number; y: number; seat: number; look: Look } // seat -1 = standing
/** drink is the colour in the glass (0 = empty), wall is the paint colour, labels are words written on cards. */
export interface World { version: 2; place: PlaceId; things: Record<string, Thing>; people: Record<PersonId, Person>; grow: number; drink: number; wall: number; labels: Record<string, string> }

export type Happening =
  | { type: 'land' | 'hang'; id: string }
  | { type: 'bin'; id: string; bin: Bin }
  | { type: 'hold' | 'wear'; id: string; who: PersonId }
  | { type: 'dress'; id: string; who: PersonId }
  | { type: 'water'; grew: boolean }
  | { type: 'paint' }
  | { type: 'sit' | 'stand'; who: PersonId };

export function newWorld(place: PlaceId): World {
  const def = PLACES[place];
  const things: Record<string, Thing> = {};
  for (const [id, kind, x, y, style] of def.things) things[id] = { id, kind, x, y, at: kind === 'shirt' ? 'peg' : 'free', slot: 0, who: null, style: style ?? 'training' };
  const people = {} as World['people'];
  for (const [id, x, y, look] of def.people) people[id] = { id, x, y, seat: -1, look: { ...look } };
  return { version: 2, place, things, people, grow: 0, drink: 0, wall: 0, labels: {} };
}

export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const isHat = (k: Kind) => k === 'cone' || k === 'crown' || k === 'cap' || k === 'chef';
const spotFor = (k: Kind): 'head' | 'face' | 'hand' => (isHat(k) ? 'head' : k === 'glasses' ? 'face' : 'hand');

/** Where something let go at x,y comes to rest. Always inside the world. */
export function rest(w: World, x: number, y: number): { x: number; y: number } {
  const def = PLACES[w.place];
  x = clamp(x, FLOOR.side, def.w - FLOOR.side);
  if (y < FLOOR.top) {
    const under = def.surfaces.filter((s) => x >= s.left && x <= s.right && y <= s.y + 30).sort((a, b) => a.y - b.y)[0];
    if (under) return { x, y: under.y };
  }
  return { x, y: clamp(y, FLOOR.top, FLOOR.bottom) };
}

const bins = (w: World) => Object.entries(PLACES[w.place].bins) as [Bin, BinInfo][];
export const isBin = (w: World, at: At) => at in PLACES[w.place].bins;
/** What a thing counts as in a game: its written label, its value, or simply its kind. */
export const value = (w: World, t: Thing) => w.labels[t.id] ?? PLACES[w.place].meta?.[t.id]?.v ?? t.kind;
export const inBin = (w: World, bin: Bin) => Object.values(w.things).filter((t) => t.at === bin).sort((a, b) => a.slot - b.slot);
export const worn = (w: World, who: PersonId, at: At) => Object.values(w.things).find((t) => t.who === who && t.at === at);

function closeGaps(w: World) {
  for (const [bin, b] of bins(w)) inBin(w, bin).forEach((t, i) => { t.slot = i; Object.assign(t, b.spot(i, value(w, t))); });
}
function putDown(w: World, t: Thing, x: number, y: number) { t.at = 'free'; t.who = null; Object.assign(t, rest(w, x, y)); }
function hang(w: World, t: Thing) {
  const { pegs, pegY } = PLACES[w.place];
  Object.assign(t, { at: 'peg', who: null, x: pegs[Number(t.id.slice(-1)) - 1], y: pegY });
}

/** Who is at this point? The one in front wins. */
export function personAt(w: World, x: number, y: number): Person | undefined {
  return Object.values(w.people).filter((p) => Math.abs(x - p.x) < 80 && y > p.y - 320 && y < p.y + 15).sort((a, b) => b.y - a.y)[0];
}

/** A finger lifts a thing. It stays in a safe place in the saved world until it is let go. */
export function lift(w: World, id: string) {
  const t = w.things[id];
  if (!t) return;
  const p = t.who && w.people[t.who];
  putDown(w, t, p ? p.x : t.x, p ? p.y : t.y);
  closeGaps(w);
}

export function drop(w: World, id: string, x: number, y: number): Happening[] {
  const t = w.things[id];
  if (!t) return [];
  const p = personAt(w, x, y - 30);
  if (p) {
    if (t.kind === 'shirt') {
      [p.look.shirt, t.style] = [t.style, p.look.shirt]; // the old shirt goes back on the peg
      hang(w, t);
      return [{ type: 'dress', id, who: p.id }];
    }
    const at = spotFor(t.kind);
    const old = worn(w, p.id, at);
    const out: Happening[] = [];
    if (old && old !== t) {
      putDown(w, old, p.x + (p.x > PLACES[w.place].w - 200 ? -130 : 130), Math.max(p.y, FLOOR.top));
      out.push({ type: 'land', id: old.id });
    }
    Object.assign(t, { at, who: p.id, x: p.x, y: p.y });
    out.push({ type: at === 'hand' ? 'hold' : 'wear', id, who: p.id });
    return out;
  }
  if (t.kind === 'shirt' && x < 430 && y > 300 && y < 600) { hang(w, t); return [{ type: 'hang', id }]; }
  for (const [bin, b] of bins(w)) {
    if (b.takes.includes(t.kind) && x > b.left && x < b.right && y > b.top && y < b.bottom && (inBin(w, bin).length < b.max || b.max < 3)) {
      if (inBin(w, bin).length >= b.max) { // a small place is full: the nearest one goes home and makes room
        const old = inBin(w, bin).sort((p, q) => Math.abs(p.x - x) - Math.abs(q.x - x))[0];
        const home = newWorld(w.place).things[old.id];
        putDown(w, old, home.x, home.y);
        t.at = bin; t.slot = old.slot; t.who = null;
        closeGaps(w);
        return [{ type: 'land', id: old.id }, { type: 'bin', id, bin }];
      }
      // It slips in where it was dropped, so a row can be put in any order.
      const row = inBin(w, bin);
      const gaps = row.map((_, i) => { const s = b.spot(i, ''); return Math.hypot(s.x - x, s.y - y); });
      const end = b.spot(row.length, '');
      const near = gaps.indexOf(Math.min(...gaps));
      const slot = row.length && gaps[near] < Math.hypot(end.x - x, end.y - y) ? near - 0.5 : 99;
      Object.assign(t, { at: bin, who: null, slot });
      closeGaps(w);
      return [{ type: 'bin', id, bin }];
    }
  }
  const pot = w.things.pot;
  if (t.kind === 'can' && pot?.at === 'free' && Math.abs(x - pot.x) < 110 && y > pot.y - 190 && y < pot.y + 50) {
    const grew = w.grow < 3;
    w.grow = Math.min(3, w.grow + 1);
    putDown(w, t, 0, 0);
    Object.assign(t, { x: pot.x + (pot.x > 200 ? -110 : 110), y: pot.y });
    return [{ type: 'land', id }, { type: 'water', grew }];
  }
  putDown(w, t, x, y);
  if (t.kind === 'roller' && PLACES[w.place].paint && y < 700) { w.wall = (w.wall + 1) % 8; return [{ type: 'land', id }, { type: 'paint' }]; }
  return [{ type: 'land', id }];
}

export function dropPerson(w: World, id: PersonId, x: number, y: number): Happening[] {
  const p = w.people[id];
  const { w: wide, seats } = PLACES[w.place];
  x = clamp(x, 90, wide - 90);
  if (y > 520 && y < 765) {
    const taken = new Set(Object.values(w.people).filter((o) => o !== p).map((o) => o.seat));
    const seat = seats.map((sx, i) => ({ i, d: Math.abs(sx - x) })).filter((s) => s.d < 110 && !taken.has(s.i)).sort((a, b) => a.d - b.d)[0];
    if (seat) {
      Object.assign(p, { seat: seat.i, x: seats[seat.i], y: FLOOR.top });
      return [{ type: 'sit', who: id }];
    }
  }
  Object.assign(p, { seat: -1, x, y: clamp(y, FLOOR.top, FLOOR.bottom) });
  return [{ type: 'stand', who: id }];
}

/** Things and people go home. Clothes and the flower are kept. */
export function tidy(w: World) {
  const fresh = newWorld(w.place);
  for (const t of Object.values(fresh.things)) t.style = w.things[t.id].style;
  for (const p of Object.values(fresh.people)) p.look = w.people[p.id].look;
  w.things = fresh.things;
  w.people = fresh.people;
}

const JUICE: Partial<Record<Kind, number>> = { berry: 0xf0405a, blueberry: 0x5a5fe0, banana: 0xffd95e, apple: 0xf08a6a, carrot: 0xff9440, orange: 0xffa93b };

/** Sends what is in these places back to where it lives. */
export function empty(w: World, names: Bin[]) {
  const home = newWorld(w.place).things;
  for (const n of names) for (const t of inBin(w, n)) { t.at = 'free'; t.slot = 0; t.x = home[t.id].x; t.y = home[t.id].y; }
}

/** Mixes the fruit in the blender into a drink. Fresh fruit appears back on the shelf. Returns what was used. */
export function blend(w: World): string[] {
  const used = inBin(w, 'jar');
  if (!used.length) return [];
  const mix = [16, 8, 0].map((s) => Math.round(used.reduce((n, t) => n + (((JUICE[t.kind] ?? 0xffffff) >> s) & 255), 0) / used.length));
  w.drink = (mix[0] << 16) | (mix[1] << 8) | mix[2];
  const home = newWorld(w.place).things;
  for (const t of used) putDown(w, t, home[t.id].x, home[t.id].y);
  return used.map((t) => t.id);
}

export const SHIRTS: Shirt[] = ['training', 'seven', 'stripes', 'star', 'heart', 'bolt', 'flower', 'rainbow', 'apron'];
export const HAIRS: Hair[] = ['short', 'tuft', 'curls', 'long', 'bun', 'spikes'];

/** Repairs a saved world, so an old or damaged save can never lose an object. */
export function repair(saved: unknown, place: PlaceId): World {
  const w = newWorld(place);
  const s = saved as Partial<World> | null;
  if (!s || typeof s !== 'object' || s.version !== 2) return w;
  const num = (n: unknown, d: number) => (typeof n === 'number' && Number.isFinite(n) ? n : d);
  for (const p of Object.values(w.people)) {
    const o = s.people?.[p.id];
    if (!o) continue;
    const l = o.look;
    if (l) p.look = {
      skin: num(l.skin, p.look.skin), hairColor: num(l.hairColor, p.look.hairColor), shorts: num(l.shorts, p.look.shorts),
      hair: HAIRS.includes(l.hair) ? l.hair : p.look.hair, shirt: SHIRTS.includes(l.shirt) ? l.shirt : p.look.shirt,
    };
    dropPerson(w, p.id, num(o.x, p.x), num(o.y, p.y));
  }
  for (const t of Object.values(w.things)) {
    const o = s.things?.[t.id];
    if (!o) continue;
    if (SHIRTS.includes(o.style)) t.style = o.style;
    if (o.at === 'peg' && t.kind === 'shirt') continue;
    if (PLACES[place].bins[o.at as Bin]?.takes.includes(t.kind)) Object.assign(t, { at: o.at, slot: num(o.slot, 99) });
    else if (o.who && w.people[o.who] && t.kind !== 'shirt' && o.at === spotFor(t.kind) && !worn(w, o.who, o.at)) {
      Object.assign(t, { at: o.at, who: o.who, x: w.people[o.who].x, y: w.people[o.who].y });
    } else putDown(w, t, num(o.x, t.x), num(o.y, t.y));
  }
  w.grow = clamp(Math.round(num(s.grow, 0)), 0, 3);
  w.drink = clamp(Math.round(num(s.drink, 0)), 0, 0xffffff);
  w.wall = clamp(Math.round(num(s.wall, 0)), 0, 7);
  for (const [id, text] of Object.entries(s.labels ?? {})) if (w.things[id] && typeof text === 'string') w.labels[id] = text.slice(0, 80);
  closeGaps(w);
  return w;
}
