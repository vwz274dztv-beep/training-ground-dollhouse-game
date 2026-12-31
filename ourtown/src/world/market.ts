// The farmers market by the beach: who sells what, what it costs, paying, and the way into the fridge at home. No drawing here.
import type { Mode, Note } from './bakery.ts';
import { CROPS, eatable, food, FOOD_IDS, move, type CropId, type Food } from './farm.ts';
import type { Spot2 } from './streets.ts';
import type { Town } from './town.ts';

export type StallId = 'veg' | 'fruit' | 'dairy' | 'bread' | 'fish';
export const STALLS: Record<StallId, { name: string; at: Spot2; c: string; goods: Food[] }> = {
  veg: { name: 'Vegetables', at: [17, 34.7], c: '#62c76b', goods: ['carrot', 'potato', 'tomato', 'onion', 'corn', 'mushroom', 'pumpkin'] },
  fruit: { name: 'Fruit', at: [20.7, 34.7], c: '#e2466e', goods: ['apple', 'banana', 'berry'] },
  dairy: { name: 'Milk and eggs', at: [24.4, 34.7], c: '#4fb0f0', goods: ['milk', 'egg', 'cheese'] },
  bread: { name: 'Bread and honey', at: [28.1, 34.7], c: '#ffb52e', goods: ['bread', 'wheat', 'rice', 'honey'] },
  fish: { name: 'From the sea', at: [31.8, 34.7], c: '#7b61e0', goods: ['fish'] },
};
export const STALL_IDS = Object.keys(STALLS) as StallId[], RECIPE_BOARD: Spot2 = [13.2, 35];
/** Where you stand in front of a stall, and what is in the way of the feet. */
export const front = (s: StallId): Spot2 => [STALLS[s].at[0], STALLS[s].at[1] + 1.7];
/** Always more than the farm stall pays, so that nobody gets rich by carrying carrots around. */
const PRICE: Partial<Record<Food, number>> = { carrot: 2, potato: 2, tomato: 3, corn: 4, pumpkin: 9, berry: 3, wheat: 3, egg: 2, milk: 3, onion: 1, mushroom: 2, apple: 1, banana: 1, cheese: 3, bread: 2, rice: 2, honey: 3, fish: 4 };
export const price = (f: Food) => PRICE[f] ?? 0;
export const sellerOf = (f: Food): StallId | null => STALL_IDS.find((s) => STALLS[s].goods.includes(f)) ?? null;
const FACTS: Partial<Record<Food, string>> = { onion: 'Onions make you cry because they send a tiny cloud into the air when you cut them.', mushroom: 'A mushroom is not a plant and not an animal. It is something of its own.', apple: 'Put an apple into water. It swims, because a quarter of it is air!', banana: 'Bananas grow upwards, towards the sun. That is why they are bent.', cheese: 'You need about ten litres of milk for one kilo of this cheese.', bread: 'Baked at five this morning, while the whole town was asleep.', rice: 'More than half of all people on earth eat rice every day.', honey: 'One bee makes less than a small spoon of honey in her whole life.', fish: 'This one was still swimming this morning. We only catch what grows back.', milk: 'My cows wear bells, so that I find them in the fog.', egg: 'Put an egg into water: a fresh one lies down, an old one stands up.' };
export const fact = (f: Food): string => FACTS[f] ?? (f in CROPS ? CROPS[f as CropId].say : '');

export type Cart = Partial<Record<Food, number>>;
export const MANY = 9, lines = (c: Cart) => (Object.entries(c) as [Food, number][]).filter(([, n]) => n > 0);
export const bill = (c: Cart) => lines(c).reduce((s, [f, n]) => s + n * price(f), 0);
export const count = (f: Food, n: number) => `${n} ${(n === 1 ? food(f).name : food(f).many).toLowerCase()}`;
export interface Pay { say: string; right: number; hint: string; pick: number[]; tries: number; hints: number }
/** Little ones add up. Big ones multiply, add up and find the change. */
export function pay(c: Cart, mode: Mode, rnd = Math.random): Pay {
  const l = lines(c), sum = bill(c), list = l.map(([f, n]) => `${count(f, n)} at ${price(f)}`).join(', '); let right = sum, say = `${list}. How many coins is that?`, hint = '';
  if (mode === 'easy') { let s = 0; const run = l.flatMap(([f, n]) => Array.from({ length: n }, () => (s += price(f)))); hint = `Count with me: ${run.join(', ')}.`; }
  else { const note = Math.ceil((sum + 1) / 10) * 10; right = note - sum; say = `${list}. You give me ${note}. How much do you get back?`; hint = `${l.map(([f, n]) => `${n} × ${price(f)} = ${n * price(f)}`).join(', ')}. Together that is ${sum}. How far is it to ${note}?`; }
  const s = new Set([right]); for (const d of [1, -1, 2, 3, 4]) if (s.size < 3 && right + d > 0) s.add(right + d); return { say, right, hint, pick: [...s].sort(() => rnd() - 0.5), tries: 0, hints: 0 };
}
export function buy(t: Town, c: Cart): boolean { const n = bill(c); if (!n || t.coins < n) return false; t.coins -= n; for (const [f, k] of lines(c)) t.farm.basket[f] = (t.farm.basket[f] ?? 0) + k; return true; }
export const hasFridge = (t: Town) => t.items.some((i) => i.kind === 'fridge');
/** Somebody carries the basket home and puts everything into the fridge that belongs there. */
export function bringHome(t: Town): number { let n = 0; for (const f of FOOD_IDS) while (eatable(f) && t.farm.basket[f] && move(t, f, 'fridge')) n++; return n; }
export const marketNote = (q: Pay, seconds: number, mode: Mode): Note => ({ at: Date.now(), topic: mode === 'easy' ? 'Adding' : 'Money and change', theme: 'How we organise ourselves', concept: 'Connection', atl: 'Thinking skills', tries: q.tries, hints: q.hints, seconds, level: mode === 'easy' ? 0 : 2 });
