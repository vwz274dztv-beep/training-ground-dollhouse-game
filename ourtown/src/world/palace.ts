// The villa in Sunset Hills, exactly as its owner designs it: what each room is, how it looks, what stands where, and the house and garden outside. No drawing here.
import { market } from './estate.ts';
import { homeCost } from './goods.ts';
import { VILLA_PRICE } from './rich.ts';
import { GROUNDS, PAPERS, THEMES_, type Ground, type Paper } from './style.ts';
import { kind, KINDS, span, type Item, type KindId, type Town } from './town.ts';

export const ROOMS = { bed: 'Bedroom', bath: 'Big washroom', kitchen: 'Kitchen', cinema: 'Cinema', dance: 'Dance room', bowl: 'Bowling', gym: 'Gym', books: 'Library', play: 'Playroom', office: 'Office', spa: 'Spa', free: 'Empty room' } as const; export type RoomKind = keyof typeof ROOMS;
/** Rooms with moving parts. There is only one of each. */
export const ONCE: RoomKind[] = ['cinema', 'dance', 'bowl'];
export const STYLES = { terrace: 'Roof terrace', tower: 'Two towers', tiles: 'Red tiles', castle: 'Castle', dome: 'Glass dome', flat: 'One floor' } as const;
export const POOLS = { long: 'Long', oval: 'Oval', bean: 'Bean' } as const;
export const FENCES = { hedge: 'Hedge', roses: 'Rose hedge', fence: 'White fence', stone: 'Stone wall' } as const;
export const EXTRAS = { lights: 'Fairy lights', lamps: 'Garden lamps', flamingos: 'Flamingos', bushes: 'Cut bushes', roses: 'Flower beds', balloons: 'Balloons' } as const; export type Extra = keyof typeof EXTRAS;
/** Only names from this list, because friends read the sign too. */
export const NAMES = ['', 'Villa Sunshine', 'Villa Rainbow', 'Villa Number 7', 'Castle of Dreams', 'The Music House', 'Star House', 'Villa Cloud', 'Adventure House', 'Villa Paradise', 'The Quiet House', 'Champion House'];
export interface RoomLook { is: RoomKind; paper: Paper; wall: string; ground: Ground; floor: string; /** The big furniture. */ main: string }
export interface Out { style: keyof typeof STYLES; wall: string; roof: string; name: number; pool: keyof typeof POOLS; water: string; /** Sunbeds: many colours, none, or one colour. */ beds: string; slide: string; fence: keyof typeof FENCES; stone: string; extras: Extra[] }
export interface Palace { /** Six on each floor, from the ground up. */ rooms: RoomLook[]; out: Out; things: Item[]; next: number; /** How often the garden has grown to the west. */ land: number; /** Rooms whose wall to the right is gone. */ open: number[]; /** The month when the key was handed over, and how often the villa was sold. */ since: number; sold: number; /** The floor the child stands on. Only for now, and never saved. */ at: number }

const look = (is: RoomKind, paper: Paper, wall: string, ground: Ground, floor: string, main: string): RoomLook => ({ is, paper, wall, ground, floor, main });
export const newPalace = (): Palace => ({
  rooms: [look('bed', 'plain', '#f7c4d8', 'carpet', '#f2d6e4', '#e2466e'), look('bath', 'plain', '#a8e0e4', 'tiles', '#d9f0f2', '#ffffff'), look('kitchen', 'plain', '#ffd98a', 'checks', '#ffe9c4', '#ffffff'), look('cinema', 'plain', '#5b4a9a', 'carpet', '#4b3a86', '#e2466e'), look('dance', 'plain', '#4b3a86', 'marble', '#5b4a7c', '#2d2350'), look('bowl', 'plain', '#ffb48a', 'boards', '#e9c79a', '#7b61e0')],
  out: { style: 'terrace', wall: '#ffffff', roof: '#ffffff', name: 0, pool: 'long', water: '#4fc8f0', beds: 'mix', slide: '#ff7da0', fence: 'hedge', stone: '#f3e6d2', extras: [] }, things: [], next: 1, land: 0, open: [], since: 0, sold: 0, at: 0,
});
const bare = (i: number) => look('free', 'plain', ['#fff3e0', '#e2f3ff', '#f1e6ff', '#e6f7e6', '#ffe9ef', '#fff7cf'][i % 6], 'boards', '#e9c79a', '#7b61e0');

// ---- where everything is
/** Six rooms side by side, up to five floors, each as high as the other. */
export const X0 = 307, WIDE = 6, BACK = 403.2, FRONT = 410.6, SLOTS = 6, MOST = 160, FLOORS = 5, HIGH = 3.5, WESTEND = 304.4, FIELD_ = 10, FIELDS = 4, DEEP_ = 442;
export const middle = (i: number) => X0 + 3 + (i % SLOTS) * WIDE, floorOf = (i: number) => Math.floor(i / SLOTS), floors = (p: Palace) => Math.round(p.rooms.length / SLOTS);
/** The room at this place on this floor, or -1. */
export const slotAt = (x: number, z: number, f = 0) => (x > X0 && x < X0 + WIDE * SLOTS && z < FRONT + 0.6 && z > BACK - 1 ? f * SLOTS + Math.min(SLOTS - 1, Math.floor((x - X0) / WIDE)) : -1);
/** The first room of this kind, or -1 when the owner has none. */
export const roomOf = (p: Palace, is: RoomKind) => p.rooms.findIndex((r) => r.is === is);
export const centre = (p: Palace, is: RoomKind) => { const i = roomOf(p, is); return i < 0 ? null : middle(i); };
/** The glass lift at the right side of the house. */
export const LIFT: readonly [number, number] = [345, 409.4];
type Rect = readonly [number, number, number, number];
/** What stands in a room of each kind, from its middle. Nobody walks through it. */
const BIG: Record<RoomKind, Rect[]> = { bed: [[-1.5, 1.5, 403, 406.1], [-2.5, 2.5, 403, 404]], bath: [[-2.9, 0.3, 403, 405.7], [0.5, 1.45, 403, 404], [1.55, 2.95, 403, 404.7], [2.1, 2.95, 405.7, 406.5]], kitchen: [[-2.7, 2.7, 403, 404.4]], cinema: [[-2, 2, 407.2, 408.3]], dance: [[-2.8, -1, 403, 404.3], [-0.1, 2.7, 403, 404.2]], bowl: [[-1, 1, 403, 405]], gym: [[-2.8, -1.2, 403, 405.4], [0.6, 2.8, 403, 404.2]], books: [[-2.8, 2.8, 403, 403.8], [-0.9, 0.9, 405.6, 406.8]], play: [[-2.8, 0, 403, 405.6], [1.2, 2.8, 403, 405.4]], office: [[-1.5, 1.5, 404.4, 405.4], [-2.8, -1.9, 403, 404]], spa: [[-1.9, 1.9, 403.4, 406.6]], free: [] };
/** Free for the feet, but no place for furniture. */
const KEEP: Partial<Record<RoomKind, Rect[]>> = { dance: [[-2.5, 2.5, 405.6, 408.9]], bowl: [[-1.4, 2.1, 403, 409.2]], bed: [[-1.5, 1.5, 406, 407]], cinema: [[-1.2, 1.2, 408.3, 409]] };
/** What hangs on the back wall already. */
const HUNG: Partial<Record<RoomKind, [number, number]>> = { bath: [-2.9, 2.9], kitchen: [-2.7, 2.7], cinema: [-2.4, 2.4], bowl: [-1.6, 1.6], books: [-2.9, 2.9], gym: [0.4, 2.9], office: [-1.4, 1.4] };
const POOL: Rect = [314, 330, 416.4, 423], GARDEN: Rect = [305.8, 346.4, 411.3, 425.4];
const OUTSIDE: Rect[] = [[313.4, 330.6, 415.8, 423.6], [330.6, 334.2, 418, 421.4], [311.6, 314, 418.6, 420.8], [338.2, 341.8, 411, 426], [305.6, 306.5, 423.9, 425], [344.5, 345.5, 411.9, 412.9], [344.5, 345.5, 420.5, 421.5]], BEDS: Rect = [314.6, 329.2, 412.4, 414.8];
/** The new land to the west of the house, as far as it goes now. */
export const west = (p: Palace): Rect | null => (p.land ? [WESTEND - p.land * FIELD_, WESTEND, 402.4, DEEP_] : null);
const yards = (p: Palace): Rect[] => { const w = west(p); return w ? [GARDEN, [w[0] + 0.7, w[1], w[2], w[3] - 0.7]] : [GARDEN]; };
const hit = (r: Rect, x: number, z: number, b: number) => x > r[0] - b && x < r[1] + b && z > r[2] - b && z < r[3] + b;
/** Is there water here? The slide and the board end in all three shapes. */
export function wetIn(p: Palace, x: number, z: number) {
  if (p.things.some((o) => { const k = kind(o.kind); if (!k.water || o.f) return false; const [w, d] = span(o); return Math.abs(o.x - x) < w / 2 - 0.3 && Math.abs(o.z - z) < d / 2 - 0.3; })) return true;
  if (!hit(POOL, x, z, 0)) return false; const e = (cx: number, a: number, b: number) => ((x - cx) / a) ** 2 + ((z - 419.7) / b) ** 2 < 1;
  return p.out.pool === 'long' || (p.out.pool === 'oval' ? e(322, 8, 3.3) : e(318.2, 4.2, 3.3) || e(325.8, 4.2, 3.3) || e(322, 4.8, 2.2));
}
const solid = (i: Item) => { const k = kind(i.kind); return !k.small && !k.flat && !k.wall && !k.water && !k.pass; };
/** Does something of the owner's stand in the way of the feet? Only the floor counts on which the child is. */
export function blocks(p: Palace, x: number, z: number, body: number) {
  const w = west(p), f = p.at; if (w && !f && x < X0 && x > w[0] - 1 && ((Math.abs(x - w[0]) < 0.35 + body && z < DEEP_ + 0.4) || (Math.abs(z - DEEP_) < 0.35 + body && x < WESTEND + 0.4) || (Math.abs(x - WESTEND) < 0.35 + body && z > 426.2 - body && z < DEEP_ + 0.4))) return true;
  if (x < (w ? w[0] : X0) - 2 || x > X0 + 40 || z < 402 || z > DEEP_ + 1) return false; const s = slotAt(x, z, f);
  if (s >= 0) for (let i = Math.max(f * SLOTS, s - 1); i <= Math.min(f * SLOTS + SLOTS - 1, s + 1); i++) { const m = middle(i); if (BIG[p.rooms[i]?.is ?? 'free'].some(([a, b, c, d]) => hit([m + a, m + b, c, d], x, z, body)) || (i % SLOTS < SLOTS - 1 && !p.open.includes(i) && hit([m + 2.9, m + 3.1, 403, 405.5], x, z, body))) return true; }
  return p.things.some((o) => { if ((o.f ?? 0) !== f || !solid(o)) return false; const [a, d] = span(o); return Math.abs(o.x - x) < a / 2 + body * 0.8 && Math.abs(o.z - z) < d / 2 + body * 0.8; });
}
/** Upstairs there is the floor, a balcony, and the way to the lift. */
export const upstairs = (p: Palace, x: number, z: number, body: number) => (hit([X0, X0 + 36, BACK, 411.7], x, z, -body) || hit([X0 + 35, 346.6, 408.6, 411.7], x, z, -body)) && !blocks(p, x, z, body);

// ---- putting things down
export const thing = (p: Palace, id: string) => p.things.find((i) => i.id === id);
export const onTop = (p: Palace, id: string) => p.things.filter((i) => i.on === id);
const across = (a: Rect, b: Rect) => a[0] < b[1] - 0.01 && a[1] > b[0] + 0.01 && a[2] < b[3] - 0.01 && a[3] > b[2] + 0.01;
const box = (i: { kind: KindId; turn: number }, x: number, z: number): Rect => { const [w, d] = span(i); return [x - w / 2, x + w / 2, z - d / 2, z + d / 2]; };
function fits(p: Palace, me: Item, x: number, z: number, f = me.f ?? 0) {
  const k = kind(me.kind), b = box(me, x, z), s = slotAt(x, z, f);
  if (s >= 0) { const m = middle(s), is = p.rooms[s]?.is; if (!is || k.garden === 'out' || b[0] < m - 2.95 || b[1] > m + 2.95 || b[2] < BACK || b[3] > FRONT) return false; if (!k.flat && [...BIG[is], ...(k.small ? [] : KEEP[is] ?? [])].some(([a, c, d, e]) => across(b, [m + a, m + c, d, e]))) return false; }
  else { if (f || !yards(p).some((g) => b[0] >= g[0] && b[1] <= g[1] && b[2] >= g[2] && b[3] <= g[3])) return false; if (OUTSIDE.some((r) => across(b, r)) || (p.out.beds !== 'none' && across(b, BEDS))) return false; }
  if (k.flat) return true;
  return p.things.every((o) => { if (o.id === me.id || (o.f ?? 0) !== f || kind(o.kind).flat || kind(o.kind).wall || o.on) return true; if (k.small && kind(o.kind).small) return Math.hypot(o.x - x, o.z - z) > 0.6; return !across(b, box(o, o.x, o.z)); });
}
const level = (i: Item, f: number) => { if (f) i.f = f; else delete i.f; };
/** Puts a thing at the nearest place where it fits, first in the same room. Says false when there is no room, and then nothing changes. */
export function put(p: Palace, id: string, x: number, z: number, f = thing(p, id)?.f ?? 0): boolean {
  const i = thing(p, id); if (!i) return false; const k = kind(i.kind), s = slotAt(x, z, f), N = p.rooms.length;
  if (k.wall) {
    const w = k.size[0] / 2; let best: [number, number] | null = null, far = Infinity;
    for (let n = 0; n < N; n++) { const m = middle(n), h = HUNG[p.rooms[n].is], e = floorOf(n); for (let a = m - 2.9 + w; a <= m + 2.9 - w + 1e-6; a += 0.25) { const d = Math.abs(a - x) + (n === s ? 0 : 50) + Math.abs(e - f) * 100; if (d >= far || (h && a + w > m + h[0] && a - w < m + h[1])) continue; if (p.things.every((o) => o.id === id || (o.f ?? 0) !== e || !kind(o.kind).wall || Math.abs(o.x - a) >= (k.size[0] + kind(o.kind).size[0]) / 2 - 0.01)) { far = d; best = [a, e]; } } }
    if (!best) return false; i.x = best[0]; i.z = BACK; i.turn = 0; level(i, best[1]); return true;
  }
  if (k.small) for (const o of p.things) {
    const top = kind(o.kind).top, [w, d] = span(o); if (!top || o.id === id || (o.f ?? 0) !== f || Math.abs(o.x - x) > w / 2 + 0.15 || Math.abs(o.z - z) > d / 2 + 0.15) continue;
    for (const a of [0, -0.65, 0.65]) for (const b of [0, -0.4, 0.4]) { const cx = o.x + Math.max(-w / 2 + 0.25, Math.min(w / 2 - 0.25, x - o.x + a)), cz = o.z + Math.max(-d / 2 + 0.22, Math.min(d / 2 - 0.22, z - o.z + b)); if (p.things.every((q) => q.id === id || q.on !== o.id || Math.hypot(q.x - cx, q.z - cz) > 0.45)) { i.on = o.id; i.x = cx; i.z = cz; level(i, f); return true; } }
  }
  const snap = (n: number) => Math.round(n * 4) / 4, was = i.on; delete i.on; let best: [number, number, number] | null = null, far = Infinity;
  if (fits(p, i, x, z, f)) best = [x, z, f]; else {
    const scan = ([a, b, c, d]: Rect, more: number, e: number) => { for (let u = snap(a); u <= b; u += 0.25) for (let v = snap(c); v <= d; v += 0.25) { const q = Math.hypot(u - x, v - z) + more; if (q < far && fits(p, i, u, v, e)) { far = q; best = [u, v, e]; } } }, yard = () => { for (const g of yards(p)) scan(g, 0, 0); }, room_ = (n: number) => scan([middle(n) - 3, middle(n) + 3, BACK, FRONT], Math.abs(floorOf(n) - f) * 60, floorOf(n));
    if (s >= 0) room_(s); else yard(); if (!best) { for (let n = 0; n < N; n++) if (n !== s) room_(n); if (s >= 0) yard(); }
  }
  if (!best) { if (was) i.on = was; return false; }
  for (const r of onTop(p, id)) { r.x += best[0] - i.x; r.z += best[1] - i.z; level(r, best[2]); } i.x = best[0]; i.z = best[1]; level(i, best[2]); return true;
}
/** Pools, trees and fountains can grow. Every step costs the price again, and it all comes back when you put the thing away. */
export const BIGGEST = 4;
export function grow(t: Town, id: string, by: 1 | -1): 'yes' | 'coins' | 'space' | 'end' {
  const p = t.palace, i = thing(p, id); if (!i || !kind(i.kind).garden) return 'end'; const was = i.big ?? 1, now = was + by, price = kind(i.kind).price; if (now < 1 || now > BIGGEST) return 'end'; if (by > 0 && t.coins < price) return 'coins';
  const from: [number, number] = [i.x, i.z]; if (now > 1) i.big = now; else delete i.big; const room = () => { if (fits(p, i, i.x, i.z) || (put(p, id, i.x, i.z) && Math.hypot(i.x - from[0], i.z - from[1]) <= 12)) return true; [i.x, i.z] = from; return false; }, stood = i.turn; if (!room() && ((i.turn = (stood + 1) % 4), !room())) { i.turn = stood; [i.x, i.z] = from; if (was > 1) i.big = was; else delete i.big; return 'space'; } t.coins -= by * price; return 'yes';
}
/** Buys a thing for the villa, or takes it out of the cupboard for free. The cupboard is the same one as at home. */
export function bring(t: Town, k: KindId, x: number, z: number, f = 0): Item | 'coins' | 'space' | 'many' {
  const p = t.palace, kept = t.stock[k] ?? 0, price = kept ? 0 : homeCost(t, k); if (p.things.length >= MOST) return 'many'; if (t.coins < price) return 'coins';
  const i: Item = { id: `v${p.next}`, kind: k, x, z, turn: 0, ...(f ? { f } : {}) }; p.things.push(i); if (!put(p, i.id, x, z)) { p.things.pop(); return 'space'; }
  p.next++; t.coins -= price; if (kept) t.stock[k] = kept - 1; return i;
}
/** Into the cupboard. It stays yours. What stood on it is put down beside it. */
export function store(t: Town, id: string) {
  const p = t.palace, i = thing(p, id); if (!i) return; const on = onTop(p, id); p.things = p.things.filter((o) => o.id !== id); t.stock[i.kind] = (t.stock[i.kind] ?? 0) + 1; t.coins += ((i.big ?? 1) - 1) * kind(i.kind).price;
  for (const r of on) { delete r.on; if (!put(p, r.id, r.x, r.z)) store(t, r.id); }
}
export function turn(p: Palace, id: string): boolean {
  const i = thing(p, id); if (!i || kind(i.kind).wall) return false; const was = i.turn; i.turn = (i.turn + 1) % 4; if (i.on) return true;
  if (!fits(p, i, i.x, i.z)) { const from = [i.x, i.z], on = onTop(p, id).map((r) => ({ r, x: r.x, z: r.z })); if (!put(p, id, i.x, i.z) || Math.hypot(i.x - from[0], i.z - from[1]) > 1.6) { i.turn = was; [i.x, i.z] = from; for (const o of on) { o.r.x = o.x; o.r.z = o.z; } return false; } }
  for (const r of onTop(p, id)) { const a = r.x - i.x, b = r.z - i.z; r.x = i.x + b; r.z = i.z - a; r.turn = (r.turn + 1) % 4; } return true;
}
/** After a change: what does not fit any more moves a little, and else waits in the cupboard. Says how many had to go there. */
export function refit(t: Town): number {
  let n = 0; const p = t.palace; for (const i of [...p.things]) { if (i.on || !thing(p, i.id)) continue; if (kind(i.kind).wall ? put(p, i.id, i.x, i.z) : fits(p, i, i.x, i.z) || put(p, i.id, i.x, i.z)) continue; store(t, i.id); n++; } return n;
}

// ---- how it looks
/** This room becomes something else. If there is one of that kind already, the two rooms change places. */
export function become(t: Town, i: number, is: RoomKind): number {
  const r = t.palace.rooms, j = ONCE.includes(is) ? r.findIndex((q) => q.is === is) : -1; if (r[i].is === is) return 0;
  if (j >= 0) [r[i], r[j]] = [r[j], r[i]]; else r[i].is = is; return refit(t);
}
/** What each look means for the outside. */
export const OUTS: Record<string, Partial<Out>> = {
  sea: { style: 'terrace', wall: '#ffffff', roof: '#5b7fe8', water: '#4fc8f0', beds: '#3b82f6', slide: '#ffc83d', fence: 'fence', stone: '#f4e6d0', extras: ['lamps'] },
  forest: { style: 'tiles', wall: '#c98d5a', roof: '#3f7a55', water: '#3fae9a', beds: '#e4603f', slide: '#62c76b', fence: 'hedge', stone: '#d8bd96', extras: ['bushes', 'lamps'] },
  space: { style: 'dome', wall: '#5b5f7d', roof: '#7b61e0', water: '#7b61e0', beds: '#8fd0f0', slide: '#b79bff', fence: 'stone', stone: '#b9bdd6', extras: ['lights', 'lamps'] },
  candy: { style: 'tower', wall: '#ffd1dc', roof: '#ff7da0', water: '#ff9dc8', beds: 'mix', slide: '#b79bff', fence: 'roses', stone: '#fff1f6', extras: ['balloons', 'roses', 'flamingos'] },
  pitch: { style: 'flat', wall: '#ffffff', roof: '#3fae7a', water: '#4fc8f0', beds: '#ffffff', slide: '#2d2350', fence: 'fence', stone: '#8fd07a', extras: ['balloons'] },
  loft: { style: 'terrace', wall: '#c96f4a', roof: '#5b5f7d', water: '#2f9fc8', beds: '#ffc83d', slide: '#4b3a86', fence: 'stone', stone: '#cfc7dc', extras: ['lights'] },
  palace: { style: 'castle', wall: '#f3e6d0', roof: '#7a1f2c', water: '#4fc8f0', beds: '#e8b33c', slide: '#e8b33c', fence: 'stone', stone: '#f4f1ec', extras: ['bushes', 'roses', 'lamps'] },
  dream: { style: 'dome', wall: '#dff3ff', roof: '#8fb4e8', water: '#8fe0ee', beds: '#ffffff', slide: '#ffb3cc', fence: 'roses', stone: '#ffffff', extras: ['balloons', 'lights'] },
};
/** One tap for a room, or for the whole outside. What the room is, and every thing in it, stays. */
export function paint(p: Palace, i: number, id: string) { const m = THEMES_[id], r = p.rooms[i]; if (!m || !r) return; r.paper = m.deco.paper; r.wall = m.wall; r.ground = m.deco.ground; r.floor = m.floor; r.main = m.paint[i % m.paint.length]; }
export function dress(p: Palace, id: string) { if (OUTS[id]) Object.assign(p.out, structuredClone(OUTS[id])); }
export function whole(p: Palace, id: string) { for (let i = 0; i < p.rooms.length; i++) paint(p, i, id); dress(p, id); }
/** A little of everything, and a different one each time. */
export function surprise(p: Palace, r: () => number = Math.random) {
  const pick = <T>(l: readonly T[]) => l[Math.floor(r() * l.length)], ids = Object.keys(THEMES_); for (let i = 0; i < p.rooms.length; i++) paint(p, i, pick(ids)); dress(p, pick(ids));
  p.out.style = pick(Object.keys(STYLES)) as Out['style']; p.out.pool = pick(Object.keys(POOLS)) as Out['pool']; p.out.extras = (Object.keys(EXTRAS) as Extra[]).filter(() => r() < 0.5);
}
/** Looks only, to go back one step. Things stay where they are. */
export const snap = (p: Palace) => JSON.stringify({ rooms: p.rooms, out: p.out, open: p.open });
export function back(t: Town, s: string) { const o = JSON.parse(s) as Pick<Palace, 'rooms' | 'out' | 'open'>; t.palace.rooms = [...o.rooms, ...t.palace.rooms.slice(o.rooms.length)]; t.palace.open = o.open; t.palace.out = o.out; return refit(t); }

// ---- building, growing and selling
export const floorPrice = (p: Palace) => 20 + floors(p) * 10, landPrice = (p: Palace) => 20 + p.land * 10;
/** Six new rooms on top of the house. */
export function addFloor(t: Town): boolean { const p = t.palace, c = floorPrice(p); if (!t.villa || floors(p) >= FLOORS || t.coins < c) return false; t.coins -= c; for (let i = 0; i < SLOTS; i++) p.rooms.push(bare(i)); return true; }
/** Ten more metres of garden. */
export function addLand(t: Town): boolean { const p = t.palace, c = landPrice(p); if (!t.villa || p.land >= FIELDS || t.coins < c) return false; t.coins -= c; p.land++; return true; }
/** Two rooms become one big room, and back. */
export function wall(p: Palace, i: number): boolean { if (i % SLOTS === SLOTS - 1 || !p.rooms[i]) return false; p.open = p.open.includes(i) ? p.open.filter((q) => q !== i) : [...p.open, i]; return true; }
/** Everything that was ever built here, in coins. */
export const built = (p: Palace) => { let n = VILLA_PRICE; for (let f = 1; f < floors(p); f++) n += 20 + f * 10; for (let l = 0; l < p.land; l++) n += 20 + l * 10; return n; };
/** What somebody pays for it today. In the month you get the key, nobody pays more than it cost. */
export const villaWorth = (t: Town) => Math.round((built(t.palace) * market(t, t.palace.since)) / 100);
/** The furniture goes into the cupboard. The next villa begins with one floor again. */
export function sellVilla(t: Town): number { if (!t.villa) return 0; const n = villaWorth(t), p = t.palace; for (const i of [...p.things]) store(t, i.id); const sold = p.sold + 1, look_ = p.out; t.palace = newPalace(); t.palace.out = look_; t.palace.sold = sold; t.villa = false; t.coins += n; return n; }

const hex = (c: unknown, or: string) => (/^#[0-9a-f]{6}$/i.test(String(c)) ? String(c) : or), own = <T extends object>(o: T, k: unknown, or: keyof T) => (Object.hasOwn(o, String(k)) ? (k as keyof T) : or);
/** From an old save, a damaged one, or a friend's iPad. A thing without a place goes into the cupboard. */
export function mendPalace(t: Town, s: unknown): void {
  const p = (t.palace = newPalace()), x = (s && typeof s === 'object' ? s : {}) as Partial<Palace>, seen = new Set<string>();
  const many = Array.isArray(x.rooms) ? x.rooms.length : 0, int = (v: unknown, top: number) => Math.max(0, Math.min(top, Math.round(Number(v)) || 0)); p.land = int(x.land, FIELDS); p.since = int(x.since, 1e6); p.sold = int(x.sold, 1e6);
  if (many >= SLOTS && many % SLOTS === 0) { for (let i = SLOTS; i < Math.min(many, FLOORS * SLOTS); i++) p.rooms.push(bare(i)); p.open = [...new Set((Array.isArray(x.open) ? x.open : []).map(Number))].filter((i) => Number.isInteger(i) && i >= 0 && i < p.rooms.length && i % SLOTS < SLOTS - 1); p.rooms = p.rooms.map((d, i) => { const r = (x.rooms![i] ?? {}) as Partial<RoomLook>; let is = own(ROOMS, r.is, 'free'); if (seen.has(is)) is = 'free'; if (ONCE.includes(is)) seen.add(is); return { is, paper: own(PAPERS, r.paper, d.paper), wall: hex(r.wall, d.wall), ground: own(GROUNDS, r.ground, d.ground), floor: hex(r.floor, d.floor), main: hex(r.main, d.main) }; }); }
  const o = (x.out && typeof x.out === 'object' ? x.out : {}) as Partial<Out>, d = p.out, n = Math.round(Number(o.name));
  p.out = { style: own(STYLES, o.style, d.style), wall: hex(o.wall, d.wall), roof: hex(o.roof, d.roof), name: n > 0 && n < NAMES.length ? n : 0, pool: own(POOLS, o.pool, d.pool), water: hex(o.water, d.water), beds: o.beds === 'none' ? 'none' : hex(o.beds, 'mix'), slide: hex(o.slide, d.slide), fence: own(FENCES, o.fence, d.fence), stone: hex(o.stone, d.stone), extras: (Object.keys(EXTRAS) as Extra[]).filter((e) => Array.isArray(o.extras) && o.extras.includes(e)) };
  const all = (Array.isArray(x.things) ? x.things : []).filter((i) => i && Object.hasOwn(KINDS, i.kind)).slice(0, MOST), ids = new Map<unknown, string>();
  for (const i of [...all.filter((q) => !kind(q.kind).small), ...all.filter((q) => kind(q.kind).small)]) {
    const m: Item = { id: `v${p.next++}`, kind: i.kind, x: Number(i.x) || 0, z: Number(i.z) || 0, turn: ((Math.round(Number(i.turn) || 0) % 4) + 4) % 4 }; if (i.colour) m.colour = hex(i.colour, '#ffffff'); if (i.lit === true) m.lit = true; const f = int(i.f, floors(p) - 1), big = int(i.big, BIGGEST); if (f) m.f = f; if (big > 1 && kind(m.kind).garden) m.big = big; ids.set(i.id, m.id); p.things.push(m);
    const under = i.on ? ids.get(i.on) : undefined, o = under && thing(p, under); if (o && kind(m.kind).small && kind(o.kind).top && (o.f ?? 0) === (m.f ?? 0) && Math.abs(o.x - m.x) <= span(o)[0] / 2 && Math.abs(o.z - m.z) <= span(o)[1] / 2) { m.on = o.id; continue; }
    if (!put(p, m.id, m.x, m.z)) { p.things.pop(); t.stock[m.kind] = (t.stock[m.kind] ?? 0) + 1; t.coins += ((m.big ?? 1) - 1) * kind(m.kind).price; }
  }
}
