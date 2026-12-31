// Living: food, sleep, washing and fun. Nobody ever dies here. Who forgets to eat or sleep gets slow and earns less, and is back on their feet with a bowl of soup.
import type { Town } from './town.ts';
export const NEEDS = { food: { name: 'Food', low: 'My tummy rumbles. I should eat something.', fall: 18, c: '#ff9d2e' }, rest: { name: 'Sleep', low: 'I am so tired. My bed is calling.', fall: 16, c: '#7fb4ff' }, wash: { name: 'Washing', low: 'Hm, is that me who smells? Time for a shower!', fall: 13, c: '#5fd8d0' }, fun: { name: 'Fun', low: 'Only work, work, work... I need some fun today.', fall: 11, c: '#ff8fc0' } } as const;
export type Need = keyof typeof NEEDS; export const NEED_IDS = Object.keys(NEEDS) as Need[];
export const COSTUMES = { ghost: 'Ghost', witch: 'Wizard and witch', pumpkin: 'Pumpkin', skeleton: 'Skeleton', vampire: 'Vampire', cat: 'Black cat' } as const; export type CostumeId = keyof typeof COSTUMES; export const COSTUME_IDS = Object.keys(COSTUMES) as CostumeId[];
export interface Life extends Record<Need, number> { /** How full the animals are, and how many meals wait in the bag. */ pets: number; meals: number; /** Up to which month all this is counted. */ day: number; /** Coins when the last bill came. */ purse: number; costume: CostumeId | ''; /** Birthday parties: whose, and in which year. */ parties: string[]; /** Doors where you said trick or treat this year. */ doors: string[] }
export const newNeeds = (): Life => ({ food: 90, rest: 90, wash: 90, fun: 80, pets: 80, meals: 0, day: 0, purse: 0, costume: '', parties: [], doors: [] });
const today = (t: Town) => t.jobs + t.fate.clock, cap = (n: number) => Math.max(5, Math.min(100, Math.round(n)));
export const animals = (t: Town) => t.zoo.own.length;
/** A month goes by. At most three at once, so that a long day at work is not a disaster. */
export function live(t: Town): boolean { const l = t.needs, d = Math.min(3, today(t) - l.day); if (d <= 0) { l.day = Math.min(l.day, today(t)); return false; } l.day = today(t); for (const n of NEED_IDS) l[n] = cap(l[n] - NEEDS[n].fall * d); if (animals(t)) l.pets = cap(l.pets - 20 * d); return true; }
export const LOW = 25;
export const weak = (t: Town): Need | null => (t.needs.food < LOW ? 'food' : t.needs.rest < LOW ? 'rest' : null);
export const lowest = (t: Town): Need | null => { const n = [...NEED_IDS].sort((a, b) => t.needs[a] - t.needs[b])[0]; return t.needs[n] < LOW ? n : null; };
export function give(t: Town, n: Need, much: number) { t.needs[n] = cap(t.needs[n] + much); }
/** A tired or hungry worker makes mistakes: a third less. */
export const lost = (t: Town, pay: number) => (weak(t) ? Math.floor(pay / 3) : 0);
export const SNACK = 2, BAG = { price: 4, meals: 5 };
export function snack(t: Town) { if (t.coins < SNACK) return false; t.coins -= SNACK; give(t, 'food', 45); return true; }
/** Nana always has a bowl for you. Real towns have places like this, too. */
export const soup = (t: Town) => t.needs.food < 45 && t.coins < 6;
export function buyMeals(t: Town) { if (t.coins < BAG.price) return false; t.coins -= BAG.price; t.needs.meals += BAG.meals; return true; }
/** One meal for each animal, as far as the bag goes. */
export function feedAll(t: Town): number { const n = Math.min(animals(t), t.needs.meals); if (!n) return 0; t.needs.meals -= n; t.needs.pets = cap(t.needs.pets + (100 * n) / animals(t)); return n; }
export function feedOne(t: Town) { if (!t.needs.meals) return false; t.needs.meals--; t.needs.pets = cap(t.needs.pets + 100 / Math.max(1, animals(t))); return true; }
/** The birthday party happens once a year for each child on this iPad. */
export const partied = (t: Town, id: string, year: number) => t.needs.parties.includes(`${id}:${year}`);
export function party(t: Town, id: string, year: number, mine: boolean) { if (partied(t, id, year)) return false; t.needs.parties = [...t.needs.parties, `${id}:${year}`].slice(-30); t.needs.fun = 100; if (mine) { t.coins += 15; t.stars += 2; } else { t.coins += 3; t.trust++; } return true; }
export function mendNeeds(t: Town, s: unknown): Life {
  const l = newNeeds(), x = (s && typeof s === 'object' ? s : null) as Partial<Life> | null; if (!x) { l.day = today(t); l.purse = t.coins; return l; } const n = (v: unknown, d: number, m = 100) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(m, Math.round(Number(v)))) : d);
  for (const k of [...NEED_IDS, 'pets'] as const) l[k] = Math.max(5, n(x[k], l[k])); l.meals = n(x.meals, 0, 500); l.day = Math.min(today(t), n(x.day, today(t), 1e6)); l.purse = n(x.purse, t.coins, 1e6); if (Object.hasOwn(COSTUMES, String(x.costume))) l.costume = x.costume!; for (const k of ['parties', 'doors'] as const) l[k] = (Array.isArray(x[k]) ? x[k]! : []).map(String).slice(-60); return l;
}
