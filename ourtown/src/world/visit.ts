// The rules of a visit between two, three or four iPads. The game and the little room on the server both read them. No drawing here.
import { MOVES, type Move } from '../three/moves.ts';
import { HAIRS_, mendLook } from './style.ts';
import { CUTS, type Shirt } from './strip.ts';
import { FOLK_IDS } from './neighbours.ts';
import { PEOPLE_IDS } from './choices.ts';
import { front, mendFront, type Front } from './street.ts';
import { GOALS, type Ball } from './together.ts';
import { CATCH, mend, newTown, type Look, type Town } from './town.ts';

/** Both iPads need the same one. Raise it when the messages change. */
export const VERSION = 8;
/** A code is three pictures and three numbers, like "abk407". */
export const PICTURES = ['ball', 'cat', 'duck', 'balloon', 'carrot', 'boat', 'plant', 'bell', 'sheep', 'scooter', 'lamp', 'cake'] as const;
export const isCode = (s: string) => /^[a-l]{3}\d{3}$/.test(s);
export function newCode(below: (n: number) => number) {
  let s = ''; for (let i = 0; i < 3; i++) s += String.fromCharCode(97 + below(PICTURES.length)); for (let i = 0; i < 3; i++) s += below(10);
  return s;
}
/** Why a visit ended. The room says it with these numbers. */
export const END = { left: 4000, late: 4001, no: 4003, none: 4004, old: 4006, much: 4008, full: 4009, out: 4010, many: 4011 } as const;
/** How long a code waits for a friend, and the longest visit. */
export const WAIT = 10 * 60_000, LONGEST = 3 * 3600_000;
/** How many friends fit into one town, beside the child who lives there. */
export const FRIENDS = 3;
/** A number says who somebody is: 0 lives here. The last part of it is the colour, and nobody shares one. */
export const colour = (id: number) => id % (FRIENDS + 1);
/** The host is red, and each guest has one of the others. */
export const COLOURS = ['#e2466e', '#2f6fd6', '#2b8a4e', '#b45a00'] as const;
export const BIG = 48_000, SMALL = 600;

export const POSES = ['stand', 'up', 'sit', 'hold', 'wave', 'lie'] as const;
export const RIDES = ['', 'scooter', 'deer', 'kayak', 'sail', 'board', 'bike', 'skate', 'skis', 'car', 'sport', 'classic', 'mini', 'buggy', 'jeep', 'comet', 'limo', 'suv', 'royal', 'night', 'riviera', 'pickup', 'horse', 'white', 'black', 'pony', 'donkey', 'camel'] as const;
export const DEEDS = ['wave', 'jump', 'cheer', 'shake'] as const;
export type Pose = (typeof POSES)[number]; export type Ride = (typeof RIDES)[number]; export type Deed = (typeof DEEDS)[number];
export const HATS = ['hard', 'top', 'chef', 'santa', 'police', 'cap', 'helmet', 'beanie', 'crown', 'brim', 'space', 'tiara', 'bucket', 'beret', 'visor', 'witch', 'ghost', 'pumpkin', 'party'] as const; export type Hat = (typeof HATS)[number];
/** Only how the avatar looks. The nickname is the only word that ever travels. */
export interface Guise extends Look { legs?: string; num?: boolean; hat?: Hat; shades?: boolean; apron?: string; coat?: string; glow?: boolean; gown?: string; trim?: boolean; chain?: boolean; watch?: boolean; shoes?: string; bag?: string; hatc?: string; cape?: string; pearls?: boolean; bones?: boolean; strip?: Shirt }
/** What friends can do together, and what they play on. */
export const GAMES = ['tale', 'ball', 'fire', 'photo', 'race', 'quiz', 'jam'] as const, SAYS = ['ask', 'yes', 'no', 'go', 'step', 'end'] as const, TOOLS = ['piano', 'guitar', 'drums', 'synth'] as const; export type GameId = (typeof GAMES)[number];
export interface At { x: number; y: number; z: number; r: number; pose: Pose; walk: boolean; ride: Ride; /** What the hands do. */ act?: Move }
export type Msg =
  | { k: 'code'; code: string } | { k: 'in'; /** Your own number. */ you?: number } | { k: 'no' } | { k: 'out' } | { k: 'bye' } | { k: 'ask' } | { k: 'door' } | { k: 'shut' } | { k: 'here'; names: string[] }
  | { k: 'me'; name: string; dress: Guise; tall: number }
  | ({ k: 'at' } & At) | { k: 'do'; deed: Deed } | { k: 'note'; tool: (typeof TOOLS)[number]; n: number } | { k: 'game'; game: GameId; s: (typeof SAYS)[number]; n: number } | { k: 'town'; town: Partial<Town> } | { k: 'home'; front: Front }
  | ({ k: 'ball' } & Omit<Ball, 'by'>) | { k: 'team'; a: number[]; b: number[] } | { k: 'treat'; who: number; brown: number };
/** A message with the number of the one who sent it. The room writes that number, so nobody can speak for somebody else. */
export type Heard = Msg & { f?: number };

/** Who may say what: the room lets nothing else through. */
export function allowed(kind: unknown, host: boolean, inside: boolean) {
  if (kind === 'me') return !host || inside;
  if (kind === 'ask') return !host && !inside;
  if (kind === 'in' || kind === 'no' || kind === 'here' || kind === 'door' || kind === 'shut') return host;
  if (kind === 'out') return host && inside;
  if (kind === 'town') return host && inside;
  if (kind === 'home') return !host && inside;
  return (kind === 'at' || kind === 'do' || kind === 'note' || kind === 'game' || kind === 'ball' || kind === 'team' || kind === 'treat') && inside;
}
export const name = (s: unknown) => String(s ?? '').replace(/[^\p{L}\p{M}\p{N} ]/gu, '').trim().slice(0, 12) || 'Friend';
const hex = (s: unknown) => (typeof s === 'string' && /^#[0-9a-f]{6}$/i.test(s) ? s : undefined);
export function guise(d: unknown): Guise {
  const x = (d && typeof d === 'object' ? d : {}) as Partial<Guise>, base = newTown().look;
  const g: Guise = { skin: hex(x.skin) ?? base.skin, hair: hex(x.hair) ?? base.hair, top: hex(x.top) ?? base.top, style: Object.hasOwn(HAIRS_, x.style ?? '') ? x.style! : base.style }; mendLook(g, x);
  for (const k of ['legs', 'apron', 'coat', 'gown', 'shoes', 'bag', 'hatc', 'cape'] as const) { const c = hex(x[k]); if (c) g[k] = c; }
  for (const k of ['trim', 'chain', 'watch', 'pearls'] as const) if (x[k]) g[k] = true; if (x.num) g.num = true; if (x.glow) g.glow = true; if (x.shades) g.shades = true; if (x.bones) g.bones = true; if (HATS.includes(x.hat!)) g.hat = x.hat;
  const s = x.strip; if (s && Object.hasOwn(CUTS, String(s.cut)) && hex(s.c2) && Number.isInteger(s.num) && s.num > 0 && s.num < 100) g.strip = { cut: s.cut, c2: s.c2, num: s.num };
  return g;
}
const within = (x: unknown, a: number, b: number) => (typeof x === 'number' && Number.isFinite(x) ? Math.max(a, Math.min(b, x)) : null);
/** Reads a message from the other iPad. Anything odd is null, and is simply not used. */
export function read(text: unknown): Heard | null {
  const m = open(text); if (!m) return null;
  const said = message(m); return said && Number.isInteger(m.f) && (m.f as number) >= 0 ? { ...said, f: m.f as number } : said;
}
function open(text: unknown): Record<string, unknown> | null {
  if (typeof text !== 'string' || text.length > BIG + 40) return null; // the room adds a number
  let m: Record<string, unknown>; try { m = JSON.parse(text) as Record<string, unknown>; } catch { return null; }
  return m && typeof m === 'object' ? m : null;
}
function message(m: Record<string, unknown>): Msg | null {
  if (m.k === 'in' && Number.isInteger(m.you) && (m.you as number) > 0) return { k: 'in', you: m.you as number };
  if (m.k === 'in' || m.k === 'bye' || m.k === 'ask') return { k: m.k };
  if (m.k === 'here') return Array.isArray(m.names) ? { k: 'here', names: m.names.slice(0, FRIENDS + 1).map(name) } : null;
  if (m.k === 'code') return typeof m.code === 'string' && isCode(m.code) ? { k: 'code', code: m.code } : null;
  if (m.k === 'me') return { k: 'me', name: name(m.name), dress: guise(m.dress), tall: within(m.tall, 0.5, 1.4) ?? 1 };
  if (m.k === 'do') return DEEDS.includes(m.deed as Deed) ? { k: 'do', deed: m.deed as Deed } : null;
  if (m.k === 'note') { const n = within(m.n, 0, 96); return TOOLS.includes(m.tool as 'piano') && n !== null ? { k: 'note', tool: m.tool as 'piano', n: Math.round(n) } : null; }
  if (m.k === 'game') { const n = within(m.n, 0, 100000); return GAMES.includes(m.game as GameId) && SAYS.includes(m.s as 'ask') && n !== null ? { k: 'game', game: m.game as GameId, s: m.s as 'ask', n: Math.round(n) } : null; }
  if (m.k === 'town') return m.town && typeof m.town === 'object' ? { k: 'town', town: m.town as Partial<Town> } : null;
  if (m.k === 'home') return m.front && typeof m.front === 'object' ? { k: 'home', front: mendFront(m.front) } : null;
  if (m.k === 'ball') {
    const [n, x, z, vx, vz, a, b] = [within(m.n, 0, 1e9), within(m.x, 17, 33), within(m.z, 23, 33), within(m.vx, -20, 20), within(m.vz, -20, 20), within(m.a, 0, GOALS), within(m.b, 0, GOALS)];
    return n === null || x === null || z === null || vx === null || vz === null || a === null || b === null ? null : { k: 'ball', n: Math.round(n), x, z, vx, vz, a: Math.round(a), b: Math.round(b), goal: m.goal === 1 || m.goal === 2 ? m.goal : 0 };
  }
  const ids = (l: unknown) => (Array.isArray(l) ? l.filter((i): i is number => Number.isInteger(i) && i >= 0).slice(0, FRIENDS + 1) : []);
  if (m.k === 'team') return { k: 'team', a: ids(m.a), b: ids(m.b) };
  if (m.k === 'treat') { const who = within(m.who, 0, 1e6), brown = within(m.brown, 0, 4); return who === null || brown === null ? null : { k: 'treat', who: Math.round(who), brown: Math.round(brown) }; }
  if (m.k !== 'at') return null;
  const x = within(m.x, -120, 1700), y = within(m.y, -4, 20), z = within(m.z, -40, 660), r = within(m.r, -100, 100);
  if (x === null || y === null || z === null || r === null) return null;
  return { k: 'at', x, y, z, r, pose: POSES.includes(m.pose as Pose) ? (m.pose as Pose) : 'stand', walk: !!m.walk, ride: RIDES.includes(m.ride as Ride) ? (m.ride as Ride) : '', ...(MOVES.includes(m.act as Move) ? { act: m.act as Move } : {}) };
}

/** What a guest may see of a town: houses and weather. Not the coins, the bank, the stories or the decisions. */
export function shown(t: Town): Partial<Town> {
  return { parts: t.parts, wall: t.wall, floor: t.floor, deco: t.deco, items: t.items, firms: { list: t.firms.list.map((f) => ({ ...f, till: 0, last: null })), day: 0 }, politics: { ...newTown().politics, built: t.politics.built }, villa: t.villa, ...(t.villa ? { palace: t.palace } : {}), hall: { ...newTown().hall, built: t.hall.built, now: t.hall.now }, castles: t.castles, garden: t.garden, lights: t.lights, weather: t.weather, night: t.night, told: t.told.filter((x) => x === 'nana'), people: { ...newTown().people, bo: t.people.bo, nana: t.people.nana } };
}
/** The town a guest walks in: the host's houses, the guest's own face. It is never saved. */
export function borrowed(seen: Partial<Town>, mine: Town): Town {
  const s = seen, t = mend({ ...newTown(), parts: s.parts ?? {}, wall: s.wall, floor: s.floor, deco: s.deco, items: Array.isArray(s.items) ? s.items.slice(0, 400) : [], firms: s.firms, politics: { built: s.politics?.built }, villa: s.villa === true, palace: s.palace, hall: s.hall, castles: s.castles, garden: s.garden, lights: s.lights, weather: s.weather, night: s.night, people: s.people } as Partial<Town>);
  // Nothing here waits for an answer from a guest.
  t.told = ['seller', 'cat', 'purse', 'alone', 'stranger', 'sat', ...(Array.isArray(s.told) && s.told.includes('nana') ? ['nana'] : [])];
  t.met = [...FOLK_IDS]; t.fish = Object.keys(CATCH); t.jobs = 1;
  for (const id of PEOPLE_IDS) t.life[id] = { pick: 0, at: 0, told: true };
  t.look = { ...mine.look }; t.dream = mine.dream; t.age = mine.age; t.paths = structuredClone(mine.paths); t.work = { ...mine.work }; t.wear = [...mine.wear]; t.post = mine.post;
  t.people.me = { x: -0.4, z: 2.8 }; t.street = mine.street[0]?.name === '' ? mine.street : [{ name: '', front: front(mine) }]; // the guest's own house stands next door
  return t;
}

const LAG = 190;
/** Smooth steps from a few positions a second: the friend is drawn a blink behind. */
export class Trail {
  private list: { t: number; a: At }[] = [];
  push(a: At, now: number) { this.list.push({ t: now, a }); if (this.list.length > 12) this.list.shift(); }
  at(now: number): At | null {
    const l = this.list, t = now - LAG; if (!l.length) return null;
    while (l.length > 2 && l[1].t <= t) l.shift();
    const [p, q] = l; if (!q || t <= p.t) return p.a;
    if (t >= q.t) return q.a;
    const from = Math.max(p.t, q.t - LAG), k = Math.max(0, (t - from) / Math.max(1, q.t - from)), a = p.a, b = q.a; // after standing still, do not creep
    if (Math.hypot(b.x - a.x, b.z - a.z) > 4) return b;
    const turn = Math.atan2(Math.sin(b.r - a.r), Math.cos(b.r - a.r)), mix = (m: number, n: number) => m + (n - m) * k;
    return { ...b, x: mix(a.x, b.x), y: mix(a.y, b.y), z: mix(a.z, b.z), r: a.r + turn * k };
  }
}
