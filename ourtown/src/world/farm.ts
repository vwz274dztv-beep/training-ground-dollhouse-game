// The farm: sow, water, wait a little, pick, sell or take it home. And the kitchen at home: a fridge that keeps things, and what you can cook. No drawing here.
import { give } from './life.ts';
import type { Mode } from './bakery.ts';
import type { Town } from './town.ts';

interface Crop { name: string; many: string; seed: number; sell: number; /** Seconds until it is ripe, with water. */ secs: number; gives: number; c: string; say: string }
export const CROPS = {
  carrot: { name: 'Carrot', many: 'Carrots', seed: 0, sell: 1, secs: 25, gives: 2, c: '#ff8a2e', say: 'Carrots were purple first. The orange ones came later.' }, tomato: { name: 'Tomato', many: 'Tomatoes', seed: 1, sell: 2, secs: 40, gives: 3, c: '#e8402e', say: 'A tomato is a fruit: it has its seeds inside.' }, potato: { name: 'Potato', many: 'Potatoes', seed: 1, sell: 1, secs: 35, gives: 4, c: '#c99a5a', say: 'Potatoes come from the high mountains of Peru.' },
  corn: { name: 'Corn', many: 'Corn cobs', seed: 2, sell: 3, secs: 55, gives: 2, c: '#ffcf3d', say: 'A corn cob nearly always has an even number of rows. Count them!' }, berry: { name: 'Strawberry', many: 'Strawberries', seed: 2, sell: 2, secs: 45, gives: 5, c: '#e2304f', say: 'A strawberry wears its seeds outside: about 200 of them.' }, wheat: { name: 'Wheat', many: 'Wheat', seed: 1, sell: 2, secs: 50, gives: 3, c: '#e3b34a', say: 'Flour comes from wheat. One loaf needs about 400 ears.' },
  pumpkin: { name: 'Pumpkin', many: 'Pumpkins', seed: 3, sell: 8, secs: 80, gives: 1, c: '#f28a1e', say: 'A pumpkin is nine parts water and one part pumpkin.' }, sunflower: { name: 'Sunflower', many: 'Sunflowers', seed: 1, sell: 3, secs: 60, gives: 1, c: '#ffc21e', say: 'Young sunflowers turn their heads with the sun.' },
} as const satisfies Record<string, Crop>;
export type CropId = keyof typeof CROPS; export const CROP_IDS = Object.keys(CROPS) as CropId[];
/** What animals give, and what comes out of the pot. */
export const MADE = {
  egg: { name: 'Egg', many: 'Eggs', sell: 1, c: '#f6e2c4' }, milk: { name: 'Milk', many: 'Milk', sell: 2, c: '#ffffff' }, wool: { name: 'Wool', many: 'Wool', sell: 4, c: '#fff6e6' },
  onion: { name: 'Onion', many: 'Onions', sell: 0, c: '#d98a4a' }, mushroom: { name: 'Mushroom', many: 'Mushrooms', sell: 0, c: '#e8d8c0' }, apple: { name: 'Apple', many: 'Apples', sell: 0, c: '#d8322e' }, banana: { name: 'Banana', many: 'Bananas', sell: 0, c: '#ffd83d' }, cheese: { name: 'Cheese', many: 'Cheese', sell: 0, c: '#ffc83d' }, bread: { name: 'Bread', many: 'Bread', sell: 0, c: '#c98a4a' }, rice: { name: 'Rice', many: 'Rice', sell: 0, c: '#fbf6ea' }, honey: { name: 'Honey', many: 'Honey', sell: 0, c: '#f2a01e' }, fish: { name: 'Fish', many: 'Fish', sell: 0, c: '#8fb8d0' },
  sandwich: { name: 'Cheese sandwich', many: 'Cheese sandwiches', sell: 0, c: '#d9a05a' }, honeybread: { name: 'Honey bread', many: 'Honey bread', sell: 0, c: '#f2a01e' }, fruitsalad: { name: 'Fruit salad', many: 'Fruit salad', sell: 0, c: '#ff8fa8' }, pizza: { name: 'Pizza', many: 'Pizza', sell: 0, c: '#ffb04a' }, fishrice: { name: 'Fish with rice', many: 'Fish with rice', sell: 0, c: '#ffd9a0' }, ricepan: { name: 'Mushroom rice', many: 'Mushroom rice', sell: 0, c: '#e8cf9a' }, applepie: { name: 'Apple pie', many: 'Apple pie', sell: 0, c: '#d9a05a' },
  soup: { name: 'Vegetable soup', many: 'Vegetable soup', sell: 0, c: '#f0903a' }, salad: { name: 'Fresh salad', many: 'Fresh salad', sell: 0, c: '#8ccf58' }, pancakes: { name: 'Pancakes', many: 'Pancakes', sell: 0, c: '#eab765' }, omelette: { name: 'Omelette', many: 'Omelette', sell: 0, c: '#ffd45e' }, shake: { name: 'Berry milk', many: 'Berry milk', sell: 0, c: '#ffb0c4' }, pie: { name: 'Pumpkin pie', many: 'Pumpkin pie', sell: 0, c: '#d9762a' }, fries: { name: 'Oven potatoes', many: 'Oven potatoes', sell: 0, c: '#e8b84a' },
} as const;
export type Food = CropId | keyof typeof MADE; export const FOOD_IDS = [...CROP_IDS, ...(Object.keys(MADE) as (keyof typeof MADE)[])] as Food[];
export const food = (f: Food): { name: string; many: string; sell: number; c: string } => (f in CROPS ? CROPS[f as CropId] : MADE[f as keyof typeof MADE]);
export const eatable = (f: Food) => f !== 'wool' && f !== 'wheat' && f !== 'sunflower';
/** Raw potatoes, eggs and fish go into the pot first. */
export const raw = (f: Food) => f === 'potato' || f === 'egg' || f === 'pumpkin' || f === 'onion' || f === 'mushroom' || f === 'rice' || f === 'fish';
export const RECIPES: Partial<Record<Food, Partial<Record<Food, number>>>> = { soup: { carrot: 2, potato: 1 }, salad: { tomato: 2, corn: 1 }, pancakes: { wheat: 1, egg: 2, milk: 1 }, omelette: { egg: 3, tomato: 1 }, shake: { berry: 4, milk: 1 }, pie: { pumpkin: 1, egg: 2, wheat: 1 }, fries: { potato: 3 }, sandwich: { bread: 1, cheese: 1, tomato: 1 }, honeybread: { bread: 1, honey: 1 }, fruitsalad: { apple: 1, banana: 1, berry: 2 }, pizza: { wheat: 1, tomato: 2, cheese: 1 }, fishrice: { fish: 1, rice: 1, onion: 1 }, ricepan: { rice: 1, mushroom: 2, onion: 1 }, applepie: { apple: 3, wheat: 1, egg: 1 } };
export type DishId2 = keyof typeof RECIPES;

export interface Plot { crop: CropId; /** When it was sown, in milliseconds. */ at: number; wet: boolean }
export interface Farm { plots: (Plot | null)[]; basket: Partial<Record<Food, number>>; fridge: Partial<Record<Food, number>>; hens: number; cow: number; sheep: number; sold: number; picked: number }
export const PLOTS = 12, REST = 60_000, ROOM = 60;
export const newFarm = (): Farm => ({ plots: Array.from({ length: PLOTS }, () => null), basket: {}, fridge: {}, hens: 0, cow: 0, sheep: 0, sold: 0, picked: 0 });
/** From 0 to 1. Dry plants stop half way and wait: nothing ever dies. */
export const grown = (p: Plot, now = Date.now()) => Math.max(0, Math.min(p.wet ? 1 : 0.5, (now - p.at) / 1000 / CROPS[p.crop].secs));
export const total = (s: Partial<Record<Food, number>>) => Object.values(s).reduce((a, b) => a + b, 0);
const add = (s: Partial<Record<Food, number>>, f: Food, n: number) => { const v = (s[f] ?? 0) + n; if (v > 0) s[f] = v; else delete s[f]; };
export function sow(t: Town, i: number, crop: CropId, now = Date.now()): boolean { const q = CROPS[crop]; if (t.farm.plots[i] || t.coins < q.seed) return false; t.coins -= q.seed; t.farm.plots[i] = { crop, at: now, wet: false }; return true; }
/** Water moves it on from where it stopped. */
export function water(t: Town, i: number, now = Date.now()): boolean { const p = t.farm.plots[i]; if (!p || p.wet) return false; const g = grown(p, now); p.wet = true; p.at = now - g * CROPS[p.crop].secs * 1000; return true; }
export function pick(t: Town, i: number, now = Date.now()): { crop: CropId; n: number } | null { const p = t.farm.plots[i]; if (!p || grown(p, now) < 1) return null; const n = CROPS[p.crop].gives; t.farm.plots[i] = null; add(t.farm.basket, p.crop, n); t.farm.picked += n; return { crop: p.crop, n }; }
/** Eggs, milk and wool. The animals need a rest in between. */
export const ANIMALS = { hens: { gives: 'egg', n: 3, say: 'Thank you, hens! Three eggs, still warm.' }, cow: { gives: 'milk', n: 2, say: 'Slowly and gently. She likes your quiet hands.' }, sheep: { gives: 'wool', n: 1, say: 'Snip, snip! The sheep feels cool and light now. It does not hurt at all.' } } as const; export type Giver = keyof typeof ANIMALS;
export function gather(t: Town, a: Giver, now = Date.now()): boolean { const f = t.farm; if (f[a] && now - f[a] < REST) return false; f[a] = now; add(f.basket, ANIMALS[a].gives, ANIMALS[a].n); return true; }
export const move = (t: Town, f: Food, to: 'fridge' | 'basket'): boolean => { const [a, b] = to === 'fridge' ? [t.farm.basket, t.farm.fridge] : [t.farm.fridge, t.farm.basket]; if (!a[f] || (to === 'fridge' && total(b) >= ROOM)) return false; add(a, f, -1); add(b, f, 1); return true; };
export function eatFood(t: Town, f: Food): boolean { const s = t.farm.fridge[f] ? t.farm.fridge : t.farm.basket; if (!s[f] || !eatable(f) || raw(f)) return false; add(s, f, -1); give(t, 'food', f in RECIPES ? 60 : 25); return true; }
export const missing = (t: Town, d: Food): [Food, number][] => Object.entries(RECIPES[d] ?? {}).map(([f, n]): [Food, number] => [f as Food, n! - (t.farm.fridge[f as Food] ?? 0) - (t.farm.basket[f as Food] ?? 0)]).filter(([, n]) => n > 0);
export function cook(t: Town, d: Food): boolean { const r = RECIPES[d]; if (!r || missing(t, d).length) return false; for (const [f, n] of Object.entries(r) as [Food, number][]) { const a = Math.min(n, t.farm.fridge[f] ?? 0); if (a) add(t.farm.fridge, f, -a); if (n > a) add(t.farm.basket, f, a - n); } add(t.farm.fridge, d, 1); return true; }

// ---- the stall: somebody asks, you say how much it costs
export interface Buyer { f: Food; n: number; price: number; right: number; say: string }
/** Little ones multiply small numbers. Big ones get two for less, or give change. */
export function buyer(t: Town, mode: Mode, rnd = Math.random): Buyer | null {
  const l = (Object.keys(t.farm.basket) as Food[]).filter((f) => food(f).sell > 0); if (!l.length) return null; const f = l[Math.floor(rnd() * l.length)], q = food(f), n = Math.max(1, Math.min(t.farm.basket[f]!, 1 + Math.floor(rnd() * (mode === 'easy' ? 4 : 8)))), of = n === 1 ? q.name.toLowerCase() : q.many.toLowerCase();
  if (mode === 'easy') return { f, n, price: q.sell, right: n * q.sell, say: `${n} ${of}, please! One costs ${q.sell}. How much is it?` };
  const pay = Math.ceil((n * q.sell + 1) / 10) * 10; return rnd() < 0.5 ? { f, n, price: q.sell, right: n * q.sell, say: `I take ${n} ${of}, at ${q.sell} each. How much do you get?` } : { f, n, price: q.sell, right: pay - n * q.sell, say: `${n} ${of}, at ${q.sell} each. Here are ${pay}. How much do I get back?` };
}
/** Three numbers to choose from, never two the same. */
export function guesses(b: Buyer, rnd = Math.random): number[] { const s = new Set([b.right]); for (const d of [b.price, -b.price, 1, 2, 10, 3]) if (s.size < 3 && b.right + d >= 0) s.add(b.right + d); return [...s].sort(() => rnd() - 0.5); }
export function sell(t: Town, b: Buyer): number { const coins = b.n * b.price; if ((t.farm.basket[b.f] ?? 0) < b.n) return 0; add(t.farm.basket, b.f, -b.n); t.coins += coins; t.farm.sold += b.n; if (t.farm.sold >= 20 && !t.told.includes('farmer')) { t.told.push('farmer'); t.stars++; } return coins; }

export function mendFarm(s: unknown): Farm {
  const f = newFarm(), o = (s && typeof s === 'object' ? s : {}) as Partial<Farm>, n = (x: unknown, b = 9999) => (Number.isFinite(Number(x)) ? Math.max(0, Math.min(b, Math.round(Number(x)))) : 0), now = Date.now();
  for (let i = 0; i < PLOTS; i++) { const p = Array.isArray(o.plots) ? o.plots[i] : null; if (p && Object.hasOwn(CROPS, String(p.crop))) f.plots[i] = { crop: p.crop, at: Math.min(now, n(p.at, 1e15)), wet: !!p.wet }; }
  for (const k of ['basket', 'fridge'] as const) for (const id of FOOD_IDS) { const v = n((o[k] as Record<string, unknown> | undefined)?.[id], 999); if (v) f[k][id] = v; } for (const k of ['hens', 'cow', 'sheep'] as const) f[k] = Math.min(now, n(o[k], 1e15)); f.sold = n(o.sold, 1e6); f.picked = n(o.picked, 1e6); return f;
}
