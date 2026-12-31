// The airport from the inside: where everything stands, the ticket, the gates, and packing by weight. No drawing here.
import { COUNTRIES, type CountryId } from './abroad.ts';
import type { Mode, Note } from './bakery.ts';
import type { Land, Spot2 } from './streets.ts';

/** Where you stand to use a thing. */
export const AIR = { door: [1736, 407], info: [1741, 407.6], board: [1746, 406], desk: [1752.5, 408], wash: [1759.4, 405.4], guard: [1765, 411], pass: [1770.5, 408], shop: [1776, 408], cafe: [1783, 408], host: [1794, 412.2], sofa: [1794, 405.6], massage: [1791, 408.4], buffet: [1798.4, 406], piano: [1798.4, 410], shower: [1790.4, 405], play: [1776, 417] } as const satisfies Record<string, Spot2>;
/** The four gates along the big window. */
export const GATE: Spot2[] = [[1806, 406], [1816, 406], [1826, 406], [1836, 406]];
/** The moving walkway: the upper belt runs to the gates, the lower one runs back. */
export const BELT = { x0: 1762, x1: 1802, z0: 419.2, mid: 420.8, z1: 422.4, v: 2.6 };
export const belt = (x: number, z: number) => (x < BELT.x0 || x > BELT.x1 || z < BELT.z0 || z > BELT.z1 ? 0 : z < BELT.mid ? BELT.v : -BELT.v);

export type Goal = Land | `to:${CountryId}`;
export interface Fly { to: Goal; cabin: 'economy' | 'business'; paid: number; no: number; gate: number; seat: string; /** The bag is on the belt. */ bag: boolean; /** Through the arch. */ safe: boolean }
export const countryOf = (g: Goal): CountryId | null => { const c = g.slice(3) as CountryId; return g.startsWith('to:') && Object.hasOwn(COUNTRIES, c) ? c : null; };
export function ticket(to: Goal, cabin: Fly['cabin'], paid: number, dice = Math.random): Fly {
  return { to, cabin, paid, no: 100 + Math.floor(dice() * 800), gate: 1 + Math.floor(dice() * GATE.length), seat: `${cabin === 'business' ? 1 + Math.floor(dice() * 4) : 8 + Math.floor(dice() * 20)}${'ABCDEF'[Math.floor(dice() * 6)]}`, bag: false, safe: false };
}
const GOALS = ['town', 'north', 'city', 'hills', 'stadium', 'fair', 'base', 'track', 'country'];
export function mendFly(s: unknown): Fly | undefined {
  if (!s || typeof s !== 'object') return undefined; const o = s as Partial<Fly>, to = String(o.to) as Goal, w = (v: unknown, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(Number(v)) || lo)); if (!GOALS.includes(to) && !countryOf(to)) return undefined;
  return { to, cabin: o.cabin === 'business' ? 'business' : 'economy', paid: w(o.paid, 0, 99), no: w(o.no, 100, 999), gate: w(o.gate, 1, GATE.length), seat: /^\d{1,2}[A-F]$/.test(String(o.seat)) ? String(o.seat) : '12A', bag: !!o.bag, safe: !!o.safe };
}
export const clock = (min: number) => { const m = ((min % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
export interface Row { no: number; to: string; at: number; gate: number; mine: boolean }
/** What the big board says: four flights by the clock, and yours is one of them. */
export function rows(f: Fly | undefined, name: string, places: string[], seed: number): Row[] {
  const now = 480 + ((seed * 37) % 60) * 10, l: Row[] = [0, 1, 2, 3].map((i) => ({ no: 110 + ((seed * 53 + i * 211) % 780), to: places[(seed + i * 5) % places.length], at: now + 35 + i * 25, gate: 1 + ((seed + i) % GATE.length), mine: false }));
  if (f) { const i = f.no % 4, was = l[i].gate, other = l.find((r) => r.gate === f.gate)!; other.gate = was; l[i] = { no: f.no, to: name, at: l[i].at, gate: f.gate, mine: true }; } return l;
}
export const now = (seed: number) => 480 + ((seed * 37) % 60) * 10;

// ---- the bag
export interface Pack { name: string; kg: number; in: boolean }
export interface Bag { limit: number; things: Pack[]; tries: number; hints: number }
const STUFF: [string, number][] = [['Warm jumper', 1], ['Rain boots', 2], ['Books', 3], ['Football', 1], ['Camera', 2], ['Tent', 4], ['Board game', 2], ['Skates', 3]];
export const sum = (b: Bag) => Math.round(b.things.reduce((n, t) => n + (t.in ? t.kg : 0), 0) * 10) / 10;
/** The most that can go in without breaking the limit. */
export function best(b: Bag): number { let top = 0; for (let m = 0; m < 1 << b.things.length; m++) { let n = 0; b.things.forEach((t, i) => { if (m & (1 << i)) n += t.kg; }); n = Math.round(n * 10) / 10; if (n <= b.limit && n > top) top = n; } return top; }
/** Everything is in the bag, and it is a little too heavy. */
export function bag(mode: Mode, seed: number): Bag {
  const n = mode === 'easy' ? 4 : 6, things = Array.from({ length: n }, (_, i) => { const [name, kg] = STUFF[(seed + i) % STUFF.length]; return { name, kg: mode === 'easy' ? kg : Math.round((kg * 1.5 + ((seed * 3 + i * 7) % 9) / 10) * 10) / 10, in: true }; }), b: Bag = { limit: 0, things, tries: 0, hints: 0 };
  const all = sum(b); b.limit = mode === 'easy' ? all - 2 : Math.floor(all - 4); return b;
}
export function bagWords(b: Bag, mode: Mode): string { const n = sum(b), over = Math.round((n - b.limit) * 10) / 10; return over > 0 ? (mode === 'easy' ? `${n} kg. That is ${over} kg too much.` : `The scales say ${n} kg. How much has to go?`) : `${n} kg. It fits!`; }
export const bagHint = (b: Bag): string => { const over = Math.round((sum(b) - b.limit) * 10) / 10; if (over <= 0) return 'It is light enough. Put it on the belt!'; const one = b.things.filter((t) => t.in && t.kg >= over).sort((x, y) => x.kg - y.kg)[0]; return one ? `${over} kg too much. Look for one thing of about ${one.kg} kg.` : `${over} kg too much. Two things have to stay here.`; };
export const bagNote = (b: Bag, seconds: number, mode: Mode): Note => ({ at: Date.now(), topic: mode === 'easy' ? 'Adding' : 'Decimals and money', theme: 'How we organise ourselves', concept: 'Responsibility', atl: 'Thinking skills', tries: b.tries, hints: b.hints, seconds, level: mode === 'easy' ? 0 : 2 });
export const boardNote = (tries: number, seconds: number, mode: Mode): Note => ({ at: Date.now(), topic: 'Places and times', theme: 'Where we are in place and time', concept: 'Function', atl: 'Research skills', tries, hints: 0, seconds, level: mode === 'easy' ? 0 : 2 });

// ---- the tray at the arch: what goes in, and what must not fly in your hand
export const TRAY = [{ name: 'Keys', tray: true }, { name: 'Phone', tray: true }, { name: 'Belt', tray: true }, { name: 'Teddy', tray: false }, { name: 'Full water bottle', tray: false }] as const;
