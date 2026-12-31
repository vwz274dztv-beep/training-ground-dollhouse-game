// The villa in Sunset Hills, exactly as its owner designs it: what each room is, how it looks, what stands where, and the house and garden outside. No drawing here.
import { homeCost } from './goods.ts';
import { GROUNDS, PAPERS, THEMES_, type Ground, type Paper } from './style.ts';
import { kind, KINDS, span, type Item, type KindId, type Town } from './town.ts';

export const ROOMS = { bed: 'Bedroom', bath: 'Bathroom', kitchen: 'Kitchen', cinema: 'Cinema', dance: 'Dance room', bowl: 'Bowling', free: 'Empty room' } as const; export type RoomKind = keyof typeof ROOMS;
export const STYLES = { terrace: 'Roof terrace', tower: 'Two towers', tiles: 'Red tiles', castle: 'Castle', dome: 'Glass dome', flat: 'One floor' } as const;
export const POOLS = { long: 'Long', oval: 'Oval', bean: 'Bean' } as const;
export const FENCES = { hedge: 'Hedge', roses: 'Rose hedge', fence: 'White fence', stone: 'Stone wall' } as const;
export const EXTRAS = { lights: 'Fairy lights', lamps: 'Garden lamps', flamingos: 'Flamingos', bushes: 'Cut bushes', roses: 'Flower beds', balloons: 'Balloons' } as const; export type Extra = keyof typeof EXTRAS;
/** Only names from this list, because friends read the sign too. */
export const NAMES = ['', 'Villa Sunshine', 'Villa Rainbow', 'Villa Number 7', 'Castle of Dreams', 'The Music House', 'Star House', 'Villa Cloud', 'Adventure House', 'Villa Paradise', 'The Quiet House', 'Champion House'];
export interface RoomLook { is: RoomKind; paper: Paper; wall: string; ground: Ground; floor: string; /** The big furniture. */ main: string }
export interface Out { style: keyof typeof STYLES; wall: string; roof: string; name: number; pool: keyof typeof POOLS; water: string; /** Sunbeds: many colours, none, or one colour. */ beds: string; slide: string; fence: keyof typeof FENCES; stone: string; extras: Extra[] }
export interface Palace { rooms: RoomLook[]; out: Out; things: Item[]; next: number }

const look = (is: RoomKind, paper: Paper, wall: string, ground: Ground, floor: string, main: string): RoomLook => ({ is, paper, wall, ground, floor, main });
export const newPalace = (): Palace => ({
  rooms: [look('bed', 'plain', '#f7c4d8', 'carpet', '#f2d6e4', '#e2466e'), look('bath', 'plain', '#a8e0e4', 'tiles', '#d9f0f2', '#ffffff'), look('kitchen', 'plain', '#ffd98a', 'checks', '#ffe9c4', '#ffffff'), look('cinema', 'plain', '#5b4a9a', 'carpet', '#4b3a86', '#e2466e'), look('dance', 'plain', '#4b3a86', 'marble', '#5b4a7c', '#2d2350'), look('bowl', 'plain', '#ffb48a', 'boards', '#e9c79a', '#7b61e0')],
  out: { style: 'terrace', wall: '#ffffff', roof: '#ffffff', name: 0, pool: 'long', water: '#4fc8f0', beds: 'mix', slide: '#ff7da0', fence: 'hedge', stone: '#f3e6d2', extras: [] }, things: [], next: 1,
});

// ---- where everything is
export const X0 = 307, WIDE = 6, BACK = 403.2, FRONT = 410.6, SLOTS = 6, MOST = 70;
export const middle = (i: number) => X0 + 3 + i * WIDE;
export const slotAt = (x: number, z: number) => (x > X0 && x < X0 + WIDE * SLOTS && z < FRONT + 0.6 && z > BACK - 1 ? Math.min(SLOTS - 1, Math.floor((x - X0) / WIDE)) : -1);
/** The middle of the room of this kind, or null when the owner has none. */
export const centre = (p: Palace, is: RoomKind) => { const i = p.rooms.findIndex((r) => r.is === is); return i < 0 ? null : middle(i); };
type Rect = readonly [number, number, number, number];
/** What stands in a room of each kind, from its middle. Nobody walks through it. */
const BIG: Record<RoomKind, Rect[]> = { bed: [[-1.5, 1.5, 403, 406.1], [-2.5, 2.5, 403, 404]], bath: [[-1.8, 1.2, 403, 405.3], [1.7, 2.7, 403, 404.1]], kitchen: [[-2.7, 2.7, 403, 404.4]], cinema: [[-2, 2, 407.2, 408.3]], dance: [[-2.8, -1, 403, 404.3], [-0.1, 2.7, 403, 404.2]], bowl: [[-1, 1, 403, 405]], free: [] };
/** Free for the feet, but no place for furniture. */
const KEEP: Partial<Record<RoomKind, Rect[]>> = { dance: [[-2.5, 2.5, 405.6, 408.9]], bowl: [[-1.4, 2.1, 403, 409.2]], bed: [[-1.5, 1.5, 406, 407]], cinema: [[-1.2, 1.2, 408.3, 409]] };
/** What hangs on the back wall already. */
const HUNG: Partial<Record<RoomKind, [number, number]>> = { bath: [1.6, 2.8], kitchen: [-2.7, 2.7], cinema: [-2.4, 2.4], bowl: [-1.6, 1.6] };
const POOL: Rect = [314, 330, 416.4, 423], GARDEN: Rect = [305.8, 346.4, 411.3, 425.4];
const OUTSIDE: Rect[] = [[313.4, 330.6, 415.8, 423.6], [330.6, 334.2, 418, 421.4], [311.6, 314, 418.6, 420.8], [338.2, 341.8, 411, 426], [305.6, 306.5, 423.9, 425], [344.5, 345.5, 411.9, 412.9], [344.5, 345.5, 420.5, 421.5]], BEDS: Rect = [314.6, 329.2, 412.4, 414.8];
const hit = (r: Rect, x: number, z: number, b: number) => x > r[0] - b && x < r[1] + b && z > r[2] - b && z < r[3] + b;
/** Is there water here? The slide and the board end in all three shapes. */
export function wetIn(p: Palace, x: number, z: number) {
  if (!hit(POOL, x, z, 0)) return false; const e = (cx: number, a: number, b: number) => ((x - cx) / a) ** 2 + ((z - 419.7) / b) ** 2 < 1;
  return p.out.pool === 'long' || (p.out.pool === 'oval' ? e(322, 8, 3.3) : e(318.2, 4.2, 3.3) || e(325.8, 4.2, 3.3) || e(322, 4.8, 2.2));
}
const solid = (i: Item) => { const k = kind(i.kind); return !k.small && !k.flat && !k.wall; };
/** Does something of the owner's stand in the way of the feet? */
export function blocks(p: Palace, x: number, z: number, body: number) {
  if (x < X0 - 2 || x > X0 + 40 || z < 402 || z > 426) return false; const s = slotAt(x, z);
  if (s >= 0) for (let i = Math.max(0, s - 1); i <= Math.min(SLOTS - 1, s + 1); i++) { const m = middle(i); if (BIG[p.rooms[i].is].some(([a, b, c, d]) => hit([m + a, m + b, c, d], x, z, body))) return true; }
  return p.things.some((o) => { if (!solid(o)) return false; const [w, d] = span(o); return Math.abs(o.x - x) < w / 2 + body * 0.8 && Math.abs(o.z - z) < d / 2 + body * 0.8; });
}

// ---- putting things down
export const thing = (p: Palace, id: string) => p.things.find((i) => i.id === id);
export const onTop = (p: Palace, id: string) => p.things.filter((i) => i.on === id);
const across = (a: Rect, b: Rect) => a[0] < b[1] - 0.01 && a[1] > b[0] + 0.01 && a[2] < b[3] - 0.01 && a[3] > b[2] + 0.01;
const box = (i: { kind: KindId; turn: number }, x: number, z: number): Rect => { const [w, d] = span(i); return [x - w / 2, x + w / 2, z - d / 2, z + d / 2]; };
function fits(p: Palace, me: Item, x: number, z: number) {
  const k = kind(me.kind), b = box(me, x, z), s = slotAt(x, z);
  if (s >= 0) { const m = middle(s), is = p.rooms[s].is; if (b[0] < m - 2.95 || b[1] > m + 2.95 || b[2] < BACK || b[3] > FRONT) return false; if (!k.flat && [...BIG[is], ...(k.small ? [] : KEEP[is] ?? [])].some(([a, c, d, e]) => across(b, [m + a, m + c, d, e]))) return false; }
  else { if (b[0] < GARDEN[0] || b[1] > GARDEN[1] || b[2] < GARDEN[2] || b[3] > GARDEN[3]) return false; if (OUTSIDE.some((r) => across(b, r)) || (p.out.beds !== 'none' && across(b, BEDS))) return false; }
  if (k.flat) return true;
  return p.things.every((o) => { if (o.id === me.id || kind(o.kind).flat || kind(o.kind).wall || o.on) return true; if (k.small && kind(o.kind).small) return Math.hypot(o.x - x, o.z - z) > 0.6; return !across(b, box(o, o.x, o.z)); });
}
/** Puts a thing at the nearest place where it fits, first in the same room. Says false when there is no room, and then nothing changes. */
export function put(p: Palace, id: string, x: number, z: number): boolean {
  const i = thing(p, id); if (!i) return false; const k = kind(i.kind), s = slotAt(x, z);
  if (k.wall) {
    const w = k.size[0] / 2; let best: number | null = null, far = Infinity;
    for (let n = 0; n < SLOTS; n++) { const m = middle(n), h = HUNG[p.rooms[n].is]; for (let a = m - 2.9 + w; a <= m + 2.9 - w + 1e-6; a += 0.25) { const d = Math.abs(a - x) + (n === s ? 0 : 50); if (d >= far || (h && a + w > m + h[0] && a - w < m + h[1])) continue; if (p.things.every((o) => o.id === id || !kind(o.kind).wall || Math.abs(o.x - a) >= (k.size[0] + kind(o.kind).size[0]) / 2 - 0.01)) { far = d; best = a; } } }
    if (best === null) return false; i.x = best; i.z = BACK; i.turn = 0; return true;
  }
  if (k.small) for (const o of p.things) {
    const top = kind(o.kind).top, [w, d] = span(o); if (!top || o.id === id || Math.abs(o.x - x) > w / 2 + 0.15 || Math.abs(o.z - z) > d / 2 + 0.15) continue;
    for (const a of [0, -0.65, 0.65]) for (const b of [0, -0.4, 0.4]) { const cx = o.x + Math.max(-w / 2 + 0.25, Math.min(w / 2 - 0.25, x - o.x + a)), cz = o.z + Math.max(-d / 2 + 0.22, Math.min(d / 2 - 0.22, z - o.z + b)); if (p.things.every((q) => q.id === id || q.on !== o.id || Math.hypot(q.x - cx, q.z - cz) > 0.45)) { i.on = o.id; i.x = cx; i.z = cz; return true; } }
  }
  const snap = (n: number) => Math.round(n * 4) / 4, was = i.on; delete i.on; let best: [number, number] | null = null, far = Infinity;
  if (fits(p, i, x, z)) best = [x, z]; else {
    const scan = ([a, b, c, d]: Rect, more: number) => { for (let u = snap(a); u <= b; u += 0.25) for (let v = snap(c); v <= d; v += 0.25) { const f = Math.hypot(u - x, v - z) + more; if (f < far && fits(p, i, u, v)) { far = f; best = [u, v]; } } };
    if (s >= 0) scan([middle(s) - 3, middle(s) + 3, BACK, FRONT], 0); else scan(GARDEN, 0); if (!best) { for (let n = 0; n < SLOTS; n++) if (n !== s) scan([middle(n) - 3, middle(n) + 3, BACK, FRONT], 0); if (s >= 0) scan(GARDEN, 0); }
  }
  if (!best) { if (was) i.on = was; return false; }
  for (const r of onTop(p, id)) { r.x += best[0] - i.x; r.z += best[1] - i.z; } [i.x, i.z] = best; return true;
}
/** Buys a thing for the villa, or takes it out of the cupboard for free. The cupboard is the same one as at home. */
export function bring(t: Town, k: KindId, x: number, z: number): Item | 'coins' | 'space' | 'many' {
  const p = t.palace, kept = t.stock[k] ?? 0, price = kept ? 0 : homeCost(t, k); if (p.things.length >= MOST) return 'many'; if (t.coins < price) return 'coins';
  const i: Item = { id: `v${p.next}`, kind: k, x, z, turn: 0 }; p.things.push(i); if (!put(p, i.id, x, z)) { p.things.pop(); return 'space'; }
  p.next++; t.coins -= price; if (kept) t.stock[k] = kept - 1; return i;
}
/** Into the cupboard. It stays yours. What stood on it is put down beside it. */
export function store(t: Town, id: string) {
  const p = t.palace, i = thing(p, id); if (!i) return; const on = onTop(p, id); p.things = p.things.filter((o) => o.id !== id); t.stock[i.kind] = (t.stock[i.kind] ?? 0) + 1;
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
  const r = t.palace.rooms, j = is === 'free' ? -1 : r.findIndex((q) => q.is === is); if (r[i].is === is) return 0;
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
export function whole(p: Palace, id: string) { for (let i = 0; i < SLOTS; i++) paint(p, i, id); dress(p, id); }
/** A little of everything, and a different one each time. */
export function surprise(p: Palace, r: () => number = Math.random) {
  const pick = <T>(l: readonly T[]) => l[Math.floor(r() * l.length)], ids = Object.keys(THEMES_); for (let i = 0; i < SLOTS; i++) paint(p, i, pick(ids)); dress(p, pick(ids));
  p.out.style = pick(Object.keys(STYLES)) as Out['style']; p.out.pool = pick(Object.keys(POOLS)) as Out['pool']; p.out.extras = (Object.keys(EXTRAS) as Extra[]).filter(() => r() < 0.5);
}
/** Looks only, to go back one step. Things stay where they are. */
export const snap = (p: Palace) => JSON.stringify({ rooms: p.rooms, out: p.out });
export function back(t: Town, s: string) { const o = JSON.parse(s) as Pick<Palace, 'rooms' | 'out'>; t.palace.rooms = o.rooms; t.palace.out = o.out; return refit(t); }

const hex = (c: unknown, or: string) => (/^#[0-9a-f]{6}$/i.test(String(c)) ? String(c) : or), own = <T extends object>(o: T, k: unknown, or: keyof T) => (Object.hasOwn(o, String(k)) ? (k as keyof T) : or);
/** From an old save, a damaged one, or a friend's iPad. A thing without a place goes into the cupboard. */
export function mendPalace(t: Town, s: unknown): void {
  const p = (t.palace = newPalace()), x = (s && typeof s === 'object' ? s : {}) as Partial<Palace>, seen = new Set<string>();
  if (Array.isArray(x.rooms) && x.rooms.length === SLOTS) p.rooms = p.rooms.map((d, i) => { const r = (x.rooms![i] ?? {}) as Partial<RoomLook>; let is = own(ROOMS, r.is, 'free'); if (seen.has(is)) is = 'free'; if (is !== 'free') seen.add(is); return { is, paper: own(PAPERS, r.paper, d.paper), wall: hex(r.wall, d.wall), ground: own(GROUNDS, r.ground, d.ground), floor: hex(r.floor, d.floor), main: hex(r.main, d.main) }; });
  const o = (x.out && typeof x.out === 'object' ? x.out : {}) as Partial<Out>, d = p.out, n = Math.round(Number(o.name));
  p.out = { style: own(STYLES, o.style, d.style), wall: hex(o.wall, d.wall), roof: hex(o.roof, d.roof), name: n > 0 && n < NAMES.length ? n : 0, pool: own(POOLS, o.pool, d.pool), water: hex(o.water, d.water), beds: o.beds === 'none' ? 'none' : hex(o.beds, 'mix'), slide: hex(o.slide, d.slide), fence: own(FENCES, o.fence, d.fence), stone: hex(o.stone, d.stone), extras: (Object.keys(EXTRAS) as Extra[]).filter((e) => Array.isArray(o.extras) && o.extras.includes(e)) };
  const all = (Array.isArray(x.things) ? x.things : []).filter((i) => i && Object.hasOwn(KINDS, i.kind)).slice(0, MOST), ids = new Map<unknown, string>();
  for (const i of [...all.filter((q) => !kind(q.kind).small), ...all.filter((q) => kind(q.kind).small)]) {
    const m: Item = { id: `v${p.next++}`, kind: i.kind, x: Number(i.x) || 0, z: Number(i.z) || 0, turn: ((Math.round(Number(i.turn) || 0) % 4) + 4) % 4 }; if (i.colour) m.colour = hex(i.colour, '#ffffff'); if (i.lit === true) m.lit = true; ids.set(i.id, m.id); p.things.push(m);
    const under = i.on ? ids.get(i.on) : undefined, o = under && thing(p, under); if (o && kind(m.kind).small && kind(o.kind).top && Math.abs(o.x - m.x) <= span(o)[0] / 2 && Math.abs(o.z - m.z) <= span(o)[1] / 2) { m.on = o.id; continue; }
    if (!put(p, m.id, m.x, m.z)) { p.things.pop(); t.stock[m.kind] = (t.stock[m.kind] ?? 0) + 1; }
  }
}
