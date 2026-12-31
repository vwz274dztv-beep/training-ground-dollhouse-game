// Stealing, and what it costs: the thing goes back, there is a fine, people trust you less, and a whole month is gone. No drawing here.
import type { Town } from './town.ts';
export interface Loot { name: string; worth: number; /** Who it belongs to. */ from: string }
export const WEEKS = 4;
export const CHORES = { letter: 'Write a letter to say sorry', kitchen: 'Work in the kitchen', book: 'Read a book about the law', yard: 'An hour in the yard', visit: 'Nana comes to visit' } as const;
export type Chore = keyof typeof CHORES; export const CHORE_IDS = Object.keys(CHORES) as Chore[];
export interface Cell extends Loot { did: Chore[]; fine: number; trust: number; fans: number }
export interface Crime { cell: Cell | null; /** How often it happened. */ n: number; /** Things in the streets that are dealt with, by month. */ seen: string[] }
export const newCrime = (): Crime => ({ cell: null, n: 0, seen: [] });
/** Arrested. Running away and lying make it worse. */
export function arrest(t: Town, l: Loot, ran: boolean, lied: boolean): Cell {
  const fine = Math.min(t.coins, 40, Math.max(2, Math.ceil(l.worth / 4))), trust = Math.min(t.trust, 4 + Math.min(4, t.crime.n * 2) + (ran ? 1 : 0) + (lied ? 2 : 0)), fans = Math.floor(t.fans.n / 5);
  t.coins -= fine; t.trust -= trust; t.fans.n -= fans; t.crime.n++; if (!t.told.includes('jail')) t.told.push('jail'); return (t.crime.cell = { ...l, did: [], fine, trust, fans });
}
/** What there is to do this week. Three things, new ones first, and the letter only once. */
export function choices(t: Town): Chore[] { const did = t.crime.cell?.did ?? [], fresh = CHORE_IDS.filter((c) => !did.includes(c)); return [...fresh, ...(['kitchen', 'yard', 'book'] as const).filter((c) => did.includes(c))].slice(0, 3); }
export function week(t: Town, c: Chore): boolean { const k = t.crime.cell; if (!k || k.did.length >= WEEKS || (c === 'letter' && k.did.includes(c))) return false; k.did.push(c); if (c === 'kitchen') t.coins += 2; return true; }
/** The door opens. A month has gone by without work, and the bills came all the same. */
export function free(t: Town): { back: number; cell: Cell } | null {
  const k = t.crime.cell; if (!k || k.did.length < WEEKS) return null; const back = (k.did.includes('letter') ? 2 : 0) + (k.did.includes('book') ? 1 : 0); t.trust += back; t.crime.cell = null; const l = t.needs; l.food = Math.max(l.food, 88); l.rest = Math.max(l.rest, 88); l.wash = Math.max(l.wash, 85); l.fun = Math.min(l.fun, 40); t.fate.clock++; return { back, cell: k };
}
export function mendCrime(s: unknown): Crime {
  const o = newCrime(), x = (s && typeof s === 'object' ? s : {}) as Partial<Crime>, n = (v: unknown) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(1e6, Math.round(Number(v)))) : 0); o.n = n(x.n); o.seen = (Array.isArray(x.seen) ? x.seen : []).map(String).slice(-12);
  const c = x.cell; if (c && typeof c === 'object') o.cell = { name: String(c.name ?? 'Something').slice(0, 40), from: String(c.from ?? 'the shop').slice(0, 40), worth: n(c.worth), fine: n(c.fine), trust: n(c.trust), fans: n(c.fans), did: (Array.isArray(c.did) ? c.did : []).filter((d) => Object.hasOwn(CHORES, String(d))).slice(0, WEEKS) }; return o;
}
