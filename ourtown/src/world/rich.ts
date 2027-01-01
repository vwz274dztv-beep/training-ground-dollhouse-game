// Sunset Hills and the games of the free world: who gets the villa, the marathon course, the kitchen, hiding places and treasure. No drawing here.
import type { Note } from './bakery.ts';
import type { Mode } from './bakery.ts';
import type { Spot2 } from './streets.ts';
import type { WareId } from './goods.ts';
import type { Town } from './town.ts';

/** From here on people know your face: security walks with you, and the villa is a present. Or you save for it. */
export const STAR = 20, VILLA_PRICE = 80, CARE = 10;
export const starry = (t: Town) => t.fame >= STAR;
/** The key is a present only once. */
export const gift = (t: Town) => starry(t) && !t.palace.sold;
/** Two people keep you safe as soon as a small crowd knows you. What they wear is up to you. */
export const GUARD_FANS = 40, canGuard = (t: Town) => (starry(t) || t.fans.n >= GUARD_FANS) && !t.fate.low;
export const guarded = (t: Town) => canGuard(t) && t.crew && !t.year.open.guards;
export const UNIFORMS = { suit: 'Dark suits', team: 'Team tracksuits', blue: 'Blue uniforms', gala: 'Gala in gold', vest: 'Bright vests', holiday: 'Holiday shirts' } as const;
export type Uniform = keyof typeof UNIFORMS;
export function moveIn(t: Town): 'have' | 'gift' | 'paid' | 'no' {
  if (t.villa) return 'have'; if (t.fate.low) return 'no'; const free = gift(t); if (!free && t.coins < VILLA_PRICE) return 'no';
  if (!free) t.coins -= VILLA_PRICE; t.villa = true; t.palace.since = t.jobs + t.fate.clock; t.bag.car = 1; t.stars++; return free ? 'gift' : 'paid';
}
/** Coins for the children's hospital. Giving earns more trust than having. */
export function give(t: Town) { if (t.coins < CARE) return false; t.coins -= CARE; t.trust += 3; t.fame++; return true; }

// ---- the marathon: once around the big city
const CORNERS: Spot2[] = [[131, 428.6], [221, 428.6], [221, 415.2], [83, 415.2], [83, 428.6], [128, 428.6]];
const long = (a: Spot2, b: Spot2) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const COURSE = CORNERS.slice(1).reduce((n, c, i) => n + long(CORNERS[i], c), 0), START = CORNERS[0];
/** Where you are after so many steps, and which way it goes. */
export function along(s: number): { x: number; z: number; ry: number } {
  let left = Math.max(0, Math.min(COURSE, s));
  for (let i = 1; i < CORNERS.length; i++) { const a = CORNERS[i - 1], b = CORNERS[i], l = long(a, b); if (left <= l || i === CORNERS.length - 1) { const k = Math.min(1, left / l); return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; } left -= l; }
  return { x: START[0], z: START[1], ry: 0 };
}
export const GATES_N = 14, gate = (i: number) => along((COURSE * i) / GATES_N), WATER_AT = [4, 7, 11];
/** Everybody who arrives wins something. The first medal is a star. */
export function finish(t: Town) { t.runs++; const first = t.runs === 1; if (first) t.stars++; t.coins += 3; t.fame += 2; return { first }; }
export const nth = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

// ---- hide and seek, the hoop, and treasure on the beach
export const SEEK: Spot2 = [62.5, 15.8], HOOP: Spot2 = [45.5, 28], CHEST: Spot2 = [27, 38.7];
export const HIDES: Spot2[] = [[73.5, 1.2], [79.5, 3.6], [49.6, 14.4], [79.6, 13], [49.4, 27], [51, 34], [66, 34.6], [70, 22], [80.4, 29], [78.6, 34]];
export function hide(rnd = Math.random): Spot2[] { const l = [...HIDES], out: Spot2[] = []; while (out.length < 3) out.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); return out; }
export const TREASURES = [
  { name: 'an old coin', say: 'An old coin! Somebody bought bread with it a hundred years ago.', coins: 2 }, { name: 'a spiral shell', say: 'A spiral shell. A small animal built it, a little bigger each year.', coins: 0 },
  { name: 'a message in a bottle', say: 'A message in a bottle: "Hello, whoever you are. Have a good day!"', coins: 1 }, { name: 'a lost ring', say: 'A ring! The police find the owner, and you get a thank you.', coins: 3 },
  { name: 'a toothbrush', say: 'A toothbrush. Not a treasure, but the beach is cleaner now.', coins: 1 }, { name: 'a fossil', say: 'A fossil! This sea animal lived before there were people.', coins: 2 },
];
export const bury = (rnd = Math.random): Spot2 => [Math.round(-8 + rnd() * 56), Math.round((38.6 + rnd() * 3.4) * 10) / 10];
const WAYS = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
/** Little ones hear warm and cold, big ones get a distance and a compass direction. */
export function clue(mode: Mode, from: Spot2, to: Spot2) {
  const dx = to[0] - from[0], dz = to[1] - from[1], d = Math.hypot(dx, dz); if (d < 1.3) return 'Beep beep beep! Dig here!';
  if (mode === 'easy') return d < 4 ? 'Hot! Very close!' : d < 11 ? 'Warm...' : `Cold. Try the other way or go on.`;
  return `${Math.max(2, Math.round(d))} metres to the ${WAYS[((Math.round(Math.atan2(dx, -dz) / (Math.PI / 4)) % 8) + 8) % 8]}`;
}

// ---- the kitchen
export const FOODS = { tomato: { name: 'Tomatoes', one: 'tomato', c: '#ff5d5d' }, cheese: { name: 'Cheese', one: 'piece of cheese', c: '#ffc83d' }, dough: { name: 'Dough', one: 'piece of dough', c: '#f3dcb0' }, carrot: { name: 'Carrots', one: 'carrot', c: '#ff9d2e' }, bread: { name: 'Bread', one: 'slice of bread', c: '#d9a05a' }, salad: { name: 'Salad', one: 'leaf', c: '#8ccf58' }, milk: { name: 'Milk', one: 'cup of milk', c: '#ffffff' }, berry: { name: 'Berries', one: 'berry', c: '#e2466e' }, sugar: { name: 'Sugar', one: 'spoon of sugar', c: '#d5e4f2' } } as const;
export type FoodId = keyof typeof FOODS;
/** What two people need. All numbers are even, so that one and three people work, too. */
export const DISHES = {
  pizza: { name: 'Pizza', gives: 'pizza', two: { dough: 2, tomato: 4, cheese: 6 } }, bread: { name: 'Sandwiches', gives: 'bread', two: { bread: 4, cheese: 2, salad: 2 } },
  soup: { name: 'Carrot soup', gives: 'soup', two: { carrot: 6, tomato: 2, milk: 2 } }, ice: { name: 'Berry ice', gives: 'ice', two: { berry: 8, milk: 4, sugar: 2 } },
} as const satisfies Record<string, { name: string; gives: WareId; two: Partial<Record<FoodId, number>> }>;
export type DishId = keyof typeof DISHES; export const DISH_IDS = Object.keys(DISHES) as DishId[];
export interface Meal { dish: DishId; people: number; level: number; need: Partial<Record<FoodId, number>>; pot: Partial<Record<FoodId, number>>; tries: number; hints: number; topic: string }
/** Easy: the card says exactly what goes in. Tricky: the card is for two, and more people come. */
export function meal(mode: Mode, dish: DishId, level: number, rnd = Math.random): Meal {
  const people = mode === 'easy' ? 2 : [[4, 6], [6, 8, 10], [3, 5, 7]][Math.min(2, level)][Math.floor(rnd() * (level === 0 ? 2 : 3))], two = DISHES[dish].two as Partial<Record<FoodId, number>>;
  const need = Object.fromEntries(Object.entries(two).map(([f, n]) => [f, mode === 'easy' ? n + (level > 1 ? 1 : 0) : (n / 2) * people])) as Meal['need'];
  return { dish, people, level, need, pot: {}, tries: 0, hints: 0, topic: mode === 'easy' ? 'Counting' : level < 2 ? 'Multiples and factors' : 'Ratio and per cent' };
}
export function add(m: Meal, f: FoodId, by: number) { m.pot[f] = Math.max(0, Math.min(60, (m.pot[f] ?? 0) + by)); }
/** Never a no: the wrong pot tastes funny, and says what is too much or too little. */
export function taste(m: Meal): { ok: boolean; food?: FoodId; line: string } {
  for (const f of Object.keys(m.need) as FoodId[]) { const n = m.pot[f] ?? 0, w = m.need[f]!; if (n === w) continue; m.tries++; return { ok: false, food: f, line: n > w ? `Ha! It tastes only of ${FOODS[f].name.toLowerCase()}. Take some out.` : n ? `Hmm, a bit more ${FOODS[f].name.toLowerCase()}, please.` : `Something is missing. Is there ${f === 'tomato' || f === 'carrot' || f === 'berry' ? 'any' : 'some'} ${FOODS[f].name.toLowerCase()} in it?` }; }
  return { ok: true, line: 'Perfect! It smells wonderful.' };
}
/** Food for the bag, and the next card a little harder or easier. */
export function served(t: Town, m: Meal) { const w = DISHES[m.dish].gives; t.bag[w] = Math.min(99, (t.bag[w] ?? 0) + 2); t.chef.n++; t.chef.level = Math.max(0, Math.min(2, t.chef.level + (m.tries + m.hints === 0 ? 1 : m.tries + m.hints > 3 ? -1 : 0))); }
export const mealNote = (m: Meal, seconds: number): Note => ({ at: Date.now(), topic: m.topic, theme: 'Sharing the planet', concept: 'Function', atl: 'Thinking skills', level: m.level, tries: m.tries, hints: m.hints, seconds });
/** Free cooking: every pot has a name. */
export function wild(pot: Meal['pot']): string { const l = (Object.entries(pot) as [FoodId, number][]).filter(([, n]) => n).sort((a, b) => b[1] - a[1]); return !l.length ? 'Air soup! It is very light.' : l.length === 1 ? `${FOODS[l[0][0]].name}, and only ${FOODS[l[0][0]].name.toLowerCase()}. Simple is good.` : `${FOODS[l[0][0]].name} with ${FOODS[l[1][0]].name.toLowerCase()}${l.length > 2 ? ' and a surprise' : ''}. Nobody has ever cooked this before!`; }

export function mendRich(t: Town, s: Partial<Town>) {
  const n = (x: unknown, top: number) => Math.max(0, Math.min(top, Math.round(Number(x)) || 0));
  t.villa = !!s.villa; t.crew = s.crew !== false; t.runs = n(s.runs, 1e6); t.chef = { n: n(s.chef?.n, 1e6), level: n(s.chef?.level, 2) };
}
