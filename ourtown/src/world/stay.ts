// What a night and a dinner cost, and what is right to pay. No drawing here.
import { give } from './life.ts';
import type { Town } from './town.ts';
export const ROOMS_ = {
  cosy: { name: 'Cosy room', price: 10, c: '#ffe3cf', say: 'Small, with a window to the garden and a very soft bed.', night: 'The rain taps on the window, and you are inside. Is there anything better?', morning: 'Pancakes for breakfast! And somebody drew a smile on yours.' },
  suite: { name: 'Garden suite', price: 24, c: '#d8f0d8', say: 'Two rooms, a balcony, and a bath with lion feet.', night: 'You try both sofas, all the lamps and three kinds of soap.', morning: 'Breakfast on the balcony. A small bird would like a crumb, too.' },
  royal: { name: 'Royal suite', price: 50, c: '#e9d8ff', say: 'The bed is so big that you can get lost in it. The piano plays by itself.', night: 'From up here all of Sunset Hills glitters. Big rooms are lovely, and a little lonely. You call a friend.', morning: 'Seven kinds of fruit, on silver. You put an apple in your pocket for somebody.' },
} as const; export type RoomKey = keyof typeof ROOMS_;
export const SPA = { bath: { name: 'Rose bath', price: 6, say: 'Warm water, a hundred petals, and nobody who wants anything from you.' }, mask: { name: 'Cucumber mask', price: 4, say: 'Two slices on your eyes. You eat the third one.' }, breath: { name: 'Quiet breathing', price: 1, say: 'Breathe in for four, hold for four, out for six. You can do that everywhere, and it is always free.' } } as const; export type SpaKey = keyof typeof SPA;
export function rest(t: Town, r: RoomKey) { const p = ROOMS_[r].price; if (t.coins < p) return false; t.coins -= p; t.night = false; give(t, 'rest', 100); give(t, 'wash', 100); return true; }

export const COURSES = ['start', 'main', 'sweet'] as const; export type Course = (typeof COURSES)[number];
export interface Dish { name: string; price: number; at: Course; say: string; c: [string, string, string]; soup?: boolean; tall?: boolean }
export const DISH = {
  pumpkin: { name: 'Pumpkin soup', price: 4, at: 'start', say: 'With seeds on top. People have grown pumpkins for 7000 years.', c: ['#ff9d2e', '#fff6e4', '#62c76b'], soup: true }, salad: { name: 'Garden salad', price: 3, at: 'start', say: 'Eleven leaves, and you know only four of them.', c: ['#8ccf58', '#e2466e', '#ffc83d'] }, bread: { name: 'Warm bread with olives', price: 2, at: 'start', say: 'An olive tree can live for a thousand years.', c: ['#e8b878', '#5f7a3a', '#3b2a5c'] },
  risotto: { name: 'Mushroom risotto', price: 9, at: 'main', say: 'The cook stirs it for twenty minutes and is not allowed to stop.', c: ['#f3e3c0', '#a87c50', '#62c76b'] }, fish: { name: 'Fish with lemon', price: 12, at: 'main', say: 'Aurelio only buys from boats that leave enough fish in the sea.', c: ['#f0dcc8', '#ffe27a', '#8ccf58'] }, curry: { name: 'Golden curry', price: 8, at: 'main', say: 'Turmeric makes it yellow. It also makes your shirt yellow, so careful!', c: ['#f0b429', '#ff7a4a', '#62c76b'] },
  tower: { name: 'Chocolate tower', price: 6, at: 'sweet', say: 'Cocoa beans were once money. You are about to eat a small fortune.', c: ['#6a3a24', '#fff6e4', '#e2466e'], tall: true }, mango: { name: 'Mango ice', price: 5, at: 'sweet', say: 'The mango is the national fruit of India, and there are hundreds of kinds.', c: ['#ffb52e', '#ffe27a', '#62c76b'], soup: true }, fruit: { name: 'Fruit from the market', price: 4, at: 'sweet', say: 'Rosa brings it every morning, on her bike.', c: ['#e2466e', '#7b61e0', '#8ccf58'] },
} as const satisfies Record<string, Dish>;
export type DishKey = keyof typeof DISH; export const menu = (c: Course) => (Object.keys(DISH) as DishKey[]).filter((k) => DISH[k].at === c);
export const bill = (l: DishKey[]) => l.reduce((n, k) => n + DISH[k].price, 0);
/** Little ones pay exactly. Big ones think of the waiter: a tenth more, or somewhat above it. */
export function tips(b: number, put: number, easy: boolean): { ok: boolean; line: string } {
  if (put < b) return { ok: false, line: `Not yet. It is a little more than ${put}.${easy ? '' : ` All together it is ${b}, and then the tenth.`}` };
  if (easy) return put === b ? { ok: true, line: 'Exactly right! Aurelio bows as if you were a king.' } : { ok: false, line: `That is too much. ${put} is ${put - b} more than it costs.` };
  const least = Math.ceil(b * 1.1), most = Math.max(least + 2, Math.ceil(b * 1.3)); return put < least ? { ok: false, line: `It costs ${b}. A tenth of ${b} is ${(b / 10).toFixed(1)}. So how much do you leave?` } : put > most ? { ok: false, line: 'So kind! But this is much too much. Keep some of it, says Aurelio.' } : { ok: true, line: `${b} for the food and ${put - b} for the people who carried it. Aurelio's whole kitchen waves at you.` };
}
export function dinner(t: Town, l: DishKey[], put: number) { t.coins -= put; give(t, 'food', 100); const key = 'luna', first = !t.told.includes(key); if (first) { t.told.push(key); t.stars++; } if (put > bill(l)) t.trust++; return first; }
