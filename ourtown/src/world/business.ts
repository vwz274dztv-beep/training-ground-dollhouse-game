// Shops and hotels of your own: you choose the price, you pay people, and every month shows whether guests liked it. No drawing here.
import { market } from './estate.ts';
import type { Town } from './town.ts';

/** `fair` is what most people like to pay, `mat` is what one piece costs you, `base` is how many come in a normal month. */
export const TRADES = {
  ice: { name: 'Ice cream bar', one: 'ice cream', cost: 30, base: 6, fair: 2, mat: 1, c: '#ff9dc8', up: [5, 6, 7], down: [0, 1, 11] }, pizza: { name: 'Pizza place', one: 'pizza', cost: 45, base: 6, fair: 4, mat: 2, c: '#ff7a59', up: [10], down: [] },
  flowers: { name: 'Flower shop', one: 'bunch of flowers', cost: 30, base: 6, fair: 3, mat: 1, c: '#62c76b', up: [1, 4], down: [0] }, pets: { name: 'Pet salon', one: 'wash and cut', cost: 40, base: 4, fair: 5, mat: 1, c: '#4fb0f0', up: [3], down: [] },
  toys: { name: 'Toy workshop', one: 'toy', cost: 45, base: 6, fair: 4, mat: 2, c: '#ffc83d', up: [10, 11], down: [1] }, dance: { name: 'Dance studio', one: 'lesson', cost: 50, base: 5, fair: 3, mat: 0, c: '#7b61e0', up: [0, 8], down: [6, 7] },
  books: { name: 'Book café', one: 'story and cocoa', cost: 40, base: 6, fair: 3, mat: 1, c: '#a8632f', up: [9, 10, 0], down: [6] }, bikes: { name: 'Bike workshop', one: 'repair', cost: 40, base: 4, fair: 5, mat: 2, c: '#1fae9b', up: [3, 4, 5], down: [11, 0] },
} as const;
export type Trade = keyof typeof TRADES; export const TRADE_IDS = Object.keys(TRADES) as Trade[];
export const HOTELS = {
  h1: { name: 'Little Star Hotel', cost: 160, rooms: 8, base: 7, fair: 4, mat: 1, keep: 6, c: '#8fd0f0', floors: 2 }, h2: { name: 'Hotel Palmera', cost: 300, rooms: 14, base: 12, fair: 5, mat: 1, keep: 20, c: '#ffb3c8', floors: 3 }, h3: { name: 'The Sunset Crown', cost: 600, rooms: 24, base: 18, fair: 7, mat: 2, keep: 50, c: '#ffe0a0', floors: 5 },
} as const;
export type HotelId = keyof typeof HOTELS; export const HOTEL_IDS = Object.keys(HOTELS) as HotelId[];
export const LOTS = ['b1', 'b2', 'b3'] as const; export type Lot = (typeof LOTS)[number]; export type Slot = HotelId | Lot;
/** The middle of each house. Its door looks to the south. */
export const WHERE: Record<Slot, readonly [number, number]> = { h1: [270, 456.5], h2: [282, 456.5], h3: [294, 456.5], b1: [270, 478.5], b2: [282, 478.5], b3: [294, 478.5] };
export const doorOf = (s: Slot): [number, number] => [WHERE[s][0], s[0] === 'h' ? 462.4 : 483.4];
export const SIGNS = ['', 'The Golden Spoon', 'Happy Corner', 'Number Seven', 'Star & Sons', 'Cloud Nine', 'The Blue Door', 'Little Giant', 'Sunny Side Up', 'Tip Top', 'Wonder Works', 'Good Mood'];
export interface Month { guests: number; away: number; sales: number; mat: number; pay: number; keep: number; profit: number; event: number }
export interface Firm { slot: Slot; kind: Trade | 'hotel'; /** Which name hangs above the door. */ name: number; price: number; staff: number; good: number; till: number; since: number; c: string; last: Month | null; n: number }
export interface Firms { list: Firm[]; day: number }
export const newFirms = (): Firms => ({ list: [], day: -1 });
const today = (t: Town) => t.jobs + t.fate.clock;
export const DEAREST = 14, CREW = 4, GOOD = 3, WAGE = 4, ALONE = 4, EACH = 6;
export const info = (f: Pick<Firm, 'slot' | 'kind'>): { name: string; cost: number; base: number; fair: number; mat: number; keep: number; rooms: number; up: readonly number[]; down: readonly number[]; one: string } => (f.kind === 'hotel' ? { ...HOTELS[f.slot as HotelId], up: [5, 6, 7, 11], down: [1, 10], one: 'night' } : { ...TRADES[f.kind], keep: 0, rooms: 99 });
export const firm = (t: Town, s: Slot) => t.firms.list.find((f) => f.slot === s);
export const called = (f: Pick<Firm, 'slot' | 'kind' | 'name'>) => SIGNS[f.name] || info(f).name;
export const wage = (t: Town) => WAGE + (t.politics.laws.includes('wage') ? 1 : 0);
/** What happens in a month, good and bad. `k` changes how many come. */
export const EVENTS: { say: string; k: number; pay?: number }[] = [
  { say: 'A quiet month.', k: 1 }, { say: 'A school class told everybody about us!', k: 1.35 }, { say: 'It rained for three weeks.', k: 0.7 }, { say: 'A reporter wrote: "Friendly people, good work."', k: 1.25 }, { say: 'A pipe broke. The repair cost 5 coins.', k: 1, pay: 5 }, { say: 'An ordinary month, and regular guests.', k: 1.05 }, { say: 'Roadworks in front of the door. Few people came through.', k: 0.65 }, { say: 'A festival was in town!', k: 1.3 },
];
const dice = (day: number, s: Slot) => { let h = day * 7919 + s.charCodeAt(0) * 31 + s.charCodeAt(1) * 131; h = (h ^ (h >> 7)) * 2654435761; return ((h >>> 8) % EVENTS.length + EVENTS.length) % EVENTS.length; };
/** How many want to come at this price. Cheap brings more, dear brings fewer, and good work brings everybody back. */
export const wanted = (f: Firm) => { const i = info(f); return i.base * Math.max(0, Math.min(1.35, 1 - (0.7 * (f.price - i.fair)) / i.fair)) * (1 + 0.2 * f.good); };
/** How many the team can look after. */
export const hands = (f: Firm) => Math.min(info(f).rooms, ALONE + f.staff * EACH);
export function reckon(t: Town, f: Firm, day: number, quiet = false): Month {
  const i = info(f), m = ((day % 12) + 12) % 12, event = quiet ? 0 : dice(day, f.slot), e = EVENTS[event], season = quiet ? 1 : i.up.includes(m) ? 1.25 : i.down.includes(m) ? 0.8 : 1, want = Math.round(wanted(f) * season * e.k * (1 + Math.min(0.25, t.fame / 400))), guests = Math.min(want, hands(f));
  const sales = guests * f.price, mat = guests * i.mat, pay = f.staff * wage(t), keep = i.keep + (e.pay ?? 0); return { guests, away: want - guests, sales, mat, pay, keep, profit: sales - mat - pay - keep, event };
}
/** Months go by, also while you do something else. Money waits in the till. Who owes too much loses the team. */
export function run(t: Town): number {
  const f = t.firms, now = today(t); if (f.day < 0 || f.day > now) f.day = now; const n = Math.min(6, now - f.day); if (!n) return 0; for (let k = 1; k <= n; k++) for (const q of f.list) { q.last = reckon(t, q, f.day + k); q.till += q.last.profit; q.n++; if (q.till < -15) { q.till = -15; q.staff = 0; } } f.day = now; return n;
}
export const price = (t: Town, s: Slot, kind: Trade | 'hotel') => info({ slot: s, kind }).cost;
export function found(t: Town, s: Slot, kind: Trade | 'hotel'): Firm | null {
  if (firm(t, s) || (kind === 'hotel') !== (s[0] === 'h')) return null; const i = info({ slot: s, kind }); if (t.coins < i.cost || t.fate.low) return null; run(t); t.coins -= i.cost; if (t.firms.day < 0) t.firms.day = today(t);
  const f: Firm = { slot: s, kind, name: 0, price: i.fair, staff: kind === 'hotel' ? 1 : 0, good: 0, till: 0, since: today(t), c: kind === 'hotel' ? HOTELS[s as HotelId].c : TRADES[kind].c, last: null, n: 0 }; t.firms.list.push(f); t.stars++; return f;
}
/** Takes the money out, or pays what is missing. */
export function empty(t: Town, f: Firm): number { const n = f.till; if (n < 0 && t.coins < -n) return 0; t.coins += n; f.till = 0; return n; }
export const better = (f: Firm) => Math.round(info(f).cost / 4) * (f.good + 1);
export function improve(t: Town, f: Firm): boolean { const c = better(f); if (f.good >= GOOD || t.coins < c) return false; t.coins -= c; f.good++; return true; }
export const put = (f: Firm, what: 'price' | 'staff', by: number) => { const top = what === 'price' ? DEAREST : CREW, low = what === 'price' ? 1 : 0, n = Math.max(low, Math.min(top, f[what] + by)), did = n !== f[what]; f[what] = n; return did; };
/** House and good name, by the market of this month. */
export const worthOf = (t: Town, f: Firm) => { let n = info(f).cost; for (let g = 0; g < f.good; g++) n += Math.round(info(f).cost / 4) * (g + 1); return Math.round((n * market(t, f.since)) / 100); };
export function sellFirm(t: Town, f: Firm): number { const n = Math.max(0, worthOf(t, f) + f.till); t.coins += n; t.firms.list = t.firms.list.filter((q) => q !== f); return n; }
/** One thing that would help now. */
export function advice(t: Town, f: Firm): string {
  const i = info(f), now = reckon(t, f, 0, true); if (f.till < 0) return 'The till is empty, and bills wait. Put some coins in, and change something.'; if (now.away > 1) return 'People stand in a line and go home again. One more helper would serve them.'; if (f.staff && hands(f) - now.guests >= EACH) return 'One helper has nothing to do. That costs money every month.'; if (f.price > i.fair * 1.7) return 'People look at the price, and walk on.'; if (f.price < i.fair) return 'Everybody comes, because it is so cheap. But what is left for me?'; if (f.good < GOOD) return 'Make it nicer, and people come back with their friends.'; return 'It runs well. Only small steps now.';
}
/** Is something in the way here? */
export const stands = (t: Town, x: number, z: number, b: number) => x < 303 && z > 448 && ((Object.keys(WHERE) as Slot[]).some((s) => (s[0] === 'h' || !!firm(t, s)) && Math.abs(x - WHERE[s][0]) < (s[0] === 'h' ? 5 : 4) + b && Math.abs(z - WHERE[s][1]) < (s[0] === 'h' ? 4.2 : 3.4) + b));
export function mendFirms(s: unknown): Firms {
  const o = (s && typeof s === 'object' ? s : {}) as Partial<Firms>, f = newFirms(), int = (v: unknown, a: number, b: number) => Math.max(a, Math.min(b, Math.round(Number(v)) || 0)), seen = new Set<string>(); f.day = o.day === undefined ? -1 : int(o.day, -1, 1e6);
  for (const q of Array.isArray(o.list) ? o.list : []) { if (!q || typeof q.slot !== 'string' || !Object.hasOwn(WHERE, q.slot) || seen.has(q.slot) || (q.slot[0] === 'h' ? q.kind !== 'hotel' : typeof q.kind !== 'string' || !Object.hasOwn(TRADES, q.kind))) continue; seen.add(q.slot); const base = { slot: q.slot, kind: q.kind }; f.list.push({ ...base, name: int(q.name, 0, SIGNS.length - 1), price: int(q.price, 1, DEAREST), staff: int(q.staff, 0, CREW), good: int(q.good, 0, GOOD), till: int(q.till, -15, 1e6), since: int(q.since, 0, 1e6), n: int(q.n, 0, 1e6), c: typeof q.c === 'string' && /^#[0-9a-f]{6}$/i.test(q.c) ? q.c : info(base as Firm).name ? '#8fd0f0' : '#ffffff', last: q.last && typeof q.last === 'object' ? { guests: int(q.last.guests, 0, 999), away: int(q.last.away, 0, 999), sales: int(q.last.sales, 0, 1e5), mat: int(q.last.mat, 0, 1e5), pay: int(q.last.pay, 0, 1e5), keep: int(q.last.keep, 0, 1e5), profit: int(q.last.profit, -1e5, 1e5), event: int(q.last.event, 0, EVENTS.length - 1) } : null }); }
  return f;
}
