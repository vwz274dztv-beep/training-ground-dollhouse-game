// Errands through the streets: bring food, or drive somebody. No clock runs. At the end money is counted out. No drawing here.
import type { Mode, Note } from './bakery.ts';
import { DOORS, landAt, type Land, type Door, type Spot2 } from './streets.ts';
import type { Town } from './town.ts';
export type ErrandKind = 'food' | 'drive';
export interface Errand { kind: ErrandKind; from: Door; to: Door; /** In cents. */ price: number; paid: number; given: number; got: boolean; tries: number; hints: number; level: number }
const START: Partial<Record<Land, Door>> = { town: 'bakery', city: 'eat', hills: 'lux' }, SKIP: Door[] = ['park', 'home'];
const one = <T>(l: T[], r: () => number) => l[Math.floor(r() * l.length) % l.length];
export const doorsIn = (land: Land) => (Object.keys(DOORS) as Door[]).filter((d) => !SKIP.includes(d) && landAt(...DOORS[d]) === land);
export function errand(kind: ErrandKind, mode: Mode, land: Land, done: number, r: () => number = Math.random): Errand | null {
  const all = doorsIn(land), from = kind === 'food' ? START[land] : one(all, r); if (!from || all.length < 2) return null; const to = one(all.filter((d) => d !== from), r), level = Math.min(2, Math.floor(done / 3));
  const price = mode === 'easy' ? 100 * (3 + Math.floor(r() * (level ? 15 : 6))) : 10 * (45 + Math.floor(r() * (level ? 390 : 140))), notes = [500, 1000, 2000, 5000], paid = notes.find((n) => n > price)!;
  return { kind, from, to, price, paid, given: 0, got: false, tries: 1, hints: 0, level };
}
export const COINS_OUT = { easy: [100, 200, 500], tricky: [10, 20, 50, 100, 200, 500, 1000] } as const;
export const say = (c: number, mode: Mode) => (mode === 'easy' ? `${c / 100}` : (c / 100).toFixed(2));
export function settle(e: Errand, mode: Mode): { ok: boolean; words: string } {
  const back = e.paid - e.price, d = e.given - back; if (!d) return { ok: true, words: '' }; e.tries++;
  return { ok: false, words: d > 0 ? `Oh, that is ${say(d, mode)} too much. Lovely, but then you work for nothing!` : `Hmm, ${say(-d, mode)} is still missing. Count up from ${say(e.price, mode)} to ${say(e.paid, mode)}.` };
}
export function hint(e: Errand, mode: Mode) { e.hints++; const next = Math.ceil((e.price + 1) / 100) * 100, step = mode === 'easy' ? 500 : 100, up = mode === 'easy' ? Math.min(e.paid, Math.ceil((e.price + 1) / step) * step) : Math.min(e.paid, next); return up === e.paid ? `From ${say(e.price, mode)} to ${say(e.paid, mode)} it is one jump: ${say(up - e.price, mode)}.` : `First jump: from ${say(e.price, mode)} to ${say(up, mode)}. That is ${say(up - e.price, mode)}. Then go on to ${say(e.paid, mode)}.`; }
/** An errand is a real job, so a day goes by. */
export function delivered(t: Town) { t.coins += 5; t.jobs++; t.drops++; if (t.drops % 5 === 0) t.trust++; return 5; }
export const errandNote = (e: Errand, seconds: number): Note => ({ at: Date.now(), topic: 'Giving change', theme: 'How we organize ourselves', concept: 'Connection', atl: 'Thinking skills', level: e.level, tries: e.tries, hints: e.hints, seconds });
/** North is up, to the back of the map. */
export function way([x, z]: Spot2, [a, b]: Spot2) { const dx = a - x, dz = b - z, ns = Math.abs(dz) > Math.abs(dx) * 0.4 ? (dz < 0 ? 'north' : 'south') : '', ew = Math.abs(dx) > Math.abs(dz) * 0.4 ? (dx > 0 ? 'east' : 'west') : ''; const n = Math.round(Math.hypot(dx, dz)); return `${n} ${n === 1 ? 'metre' : 'metres'} ${[ns, ew].filter(Boolean).join('-')}`; }
