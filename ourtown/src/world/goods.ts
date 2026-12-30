// Real shops with things that do something, and the bag they go into. No drawing here.
import { study, SUBJECTS, type SubjectId } from './study.ts';
import { type KindId, KINDS, type Town } from './town.ts';

export type ShopId = 'bikes' | 'clothes' | 'toys' | 'food' | 'books' | 'gadgets' | 'pets' | 'ski' | 'eat' | 'villa' | 'lux' | 'jewel' | 'cars';
/** ride: to go fast. hat, coat, specs: to wear. hold: in the hand. eat: to eat or to share. keep: helps by itself. book: to read. friend: walks with you. */
export type Use = 'ride' | 'hat' | 'coat' | 'specs' | 'hold' | 'eat' | 'keep' | 'book' | 'friend' | 'shoes' | 'neck' | 'wrist' | 'arm';
/** What can be put on, one of each kind. */
export const WORN: Use[] = ['hat', 'coat', 'specs', 'shoes', 'neck', 'wrist', 'arm'];
export interface Ware { name: string; price: number; shop: ShopId; use: Use; say: string; about?: SubjectId }
const books = Object.fromEntries((Object.keys(SUBJECTS) as SubjectId[]).map((s) => [`book${s}`, { name: SUBJECTS[s].book, price: 3, shop: 'books' as const, use: 'book' as const, about: s, say: `Read it once, and you have done one lesson of ${SUBJECTS[s].name}.` }])) as Record<`book${SubjectId}`, Ware>;
export const WARES = {
  bike: { name: 'Bike', price: 24, shop: 'bikes', use: 'ride', say: 'Twice as fast as your feet. Wear a helmet!' }, skate: { name: 'Skateboard', price: 12, shop: 'bikes', use: 'ride', say: 'Fast, and it fits under your arm.' }, helmet: { name: 'Helmet', price: 4, shop: 'bikes', use: 'hat', say: 'With a helmet you may go at full speed.' },
  cap: { name: 'Cap', price: 3, shop: 'clothes', use: 'hat', say: 'Keeps the sun out of your eyes.' }, crown: { name: 'Party crown', price: 9, shop: 'clothes', use: 'hat', say: 'You do not need it. It is just fun.' }, shades: { name: 'Sunglasses', price: 4, shop: 'clothes', use: 'specs', say: 'Cool, and good for your eyes.' },
  kit: { name: 'White kit, 7', price: 8, shop: 'clothes', use: 'coat', say: 'White shirt, dark shorts, number seven.' }, raincoat: { name: 'Raincoat', price: 6, shop: 'clothes', use: 'coat', say: 'Dry in every weather.' }, suit: { name: 'Smart suit', price: 14, shop: 'clothes', use: 'coat', say: 'For big days, like your first day at work.' }, umbrella: { name: 'Umbrella', price: 4, shop: 'clothes', use: 'hold', say: 'Open it when it rains.' },
  apple: { name: 'Apple', price: 1, shop: 'food', use: 'eat', say: 'Healthy, and good to share.' }, bread: { name: 'Sandwich', price: 2, shop: 'food', use: 'eat', say: 'It fills you up.' }, soup: { name: 'Hot soup', price: 2, shop: 'eat', use: 'eat', say: 'Warm from the inside.' }, pizza: { name: 'Pizza', price: 3, shop: 'eat', use: 'eat', say: 'Better with a friend.' }, ice: { name: 'Ice cream', price: 2, shop: 'food', use: 'eat', say: 'Quick, before it melts!' },
  bubbles: { name: 'Bubbles', price: 2, shop: 'toys', use: 'hold', say: 'They float away behind you.' }, kite: { name: 'Kite', price: 5, shop: 'toys', use: 'hold', say: 'Run, and it flies!' },
  phone: { name: 'Phone', price: 10, shop: 'gadgets', use: 'keep', say: 'If somebody bothers you, you can call the police at once.' }, lock: { name: 'Bag lock', price: 4, shop: 'gadgets', use: 'keep', say: 'A thief cannot open your bag.' }, camera: { name: 'Camera', price: 8, shop: 'gadgets', use: 'keep', say: 'Take a picture of where you are.' }, torch: { name: 'Torch', price: 3, shop: 'gadgets', use: 'hold', say: 'Light for dark evenings.' },
  car: { name: 'My car', price: 60, shop: 'villa', use: 'ride', say: 'A red open car. The seat belt comes first.' },
  gown: { name: 'Evening gown', price: 45, shop: 'lux', use: 'coat', say: 'Silk, with a hundred small lights. Made for a red carpet.' }, tux: { name: 'Velvet suit', price: 40, shop: 'lux', use: 'coat', say: 'Velvet with gold edges. You walk differently in it.' }, sneakers: { name: 'Gold trainers', price: 22, shop: 'lux', use: 'shoes', say: 'They shine. They do not run faster than others.' }, fedora: { name: 'Soft hat', price: 16, shop: 'lux', use: 'hat', say: 'With a golden band. A little secret agent, a little star.' }, handbag: { name: 'Small gold bag', price: 28, shop: 'lux', use: 'arm', say: 'Very small. A key, a tissue and a sweet fit in.' },
  chain: { name: 'Gold chain', price: 30, shop: 'jewel', use: 'neck', say: 'Gold is heavy, and it stays gold for thousands of years.' }, watch: { name: 'Gold watch', price: 35, shop: 'jewel', use: 'wrist', say: 'It shows the same time as a watch for 3 coins.' },
  sport: { name: 'Sunset racer', price: 120, shop: 'cars', use: 'ride', say: 'Low, loud and fast. The seat belt comes first.' }, classic: { name: 'Old-timer', price: 75, shop: 'cars', use: 'ride', say: 'Older than your grandpa, and polished every Sunday.' },
  puppy: { name: 'Puppy', price: 14, shop: 'pets', use: 'friend', say: 'Walks with you, and barks when a thief is near.' },
  skis: { name: 'Skis', price: 10, shop: 'ski', use: 'ride', say: 'Very fast on snow. Only on snow!' }, beanie: { name: 'Woolly hat', price: 3, shop: 'ski', use: 'hat', say: 'Warm ears, happy child.' }, lantern: { name: 'Lantern', price: 4, shop: 'ski', use: 'hold', say: 'A small light for long nights.' },
  ...books,
} as const satisfies Record<string, Ware>;
export type WareId = keyof typeof WARES;
export const ware = (w: WareId): Ware => WARES[w];
export const WARE_IDS = Object.keys(WARES) as WareId[];
/** Things for the house that these shops sell, too. They go into Things at home. */
export const FOR_HOME: Partial<Record<ShopId, KindId[]>> = { toys: ['robot', 'train', 'blocks', 'teddy', 'ball', 'drums'], pets: ['rabbit', 'cat', 'dog', 'fish'], books: ['bookcase', 'globe'], gadgets: ['computer', 'television', 'clock'], ski: ['snowglobe'], bikes: ['goal'], clothes: ['wardrobe'] };
export const has = (t: Town, w: WareId) => (t.bag[w] ?? 0) > 0;
const many = (w: WareId) => ware(w).use === 'eat';
/** The boulevard in Sunset Hills, where things cost more than they have to. */
export const FINE: ShopId[] = ['lux', 'jewel', 'cars'];
/** One thing is cheaper each day: whoever waits and looks can save. */
/** Shops with a door. The villa gives its things as a present. */
export type DoorShop = Exclude<ShopId, 'villa'>;
export function saleOf(t: Town, shop: ShopId): WareId | null { const l = WARE_IDS.filter((w) => ware(w).shop === shop && ware(w).price >= 4); return l.length ? l[t.jobs % l.length] : null; }
export const cost = (t: Town, w: WareId) => { const p = ware(w).price; return saleOf(t, ware(w).shop) === w ? p - Math.max(1, Math.floor(p / 4)) : p; };
export function buy(t: Town, w: WareId): 'yes' | 'have' | 'coins' { if (has(t, w) && !many(w)) return 'have'; const p = cost(t, w); if (t.coins < p) return 'coins'; t.coins -= p; t.bag[w] = (t.bag[w] ?? 0) + 1; return 'yes'; }
export function buyHome(t: Town, k: KindId): 'yes' | 'coins' { const p = KINDS[k].price; if (t.coins < p) return 'coins'; t.coins -= p; t.stock[k] = (t.stock[k] ?? 0) + 1; return 'yes'; }
/** Uses up one bite. */
export function eat(t: Town, w: WareId) { if (!has(t, w) || !many(w)) return false; t.bag[w]!--; if (!t.bag[w]) delete t.bag[w]; return true; }
/** Puts something on, or takes it off again. One hat, one coat. */
export function wear(t: Town, w: WareId) { const u = ware(w).use; if (!has(t, w) || !WORN.includes(u)) return; t.wear = t.wear.includes(w) ? t.wear.filter((x) => x !== w) : [...t.wear.filter((x) => ware(x).use !== u), w]; }
/** A book counts as one lesson, once. */
export function readBook(t: Town, w: WareId) { const s = ware(w).about; if (!s || !has(t, w) || t.told.includes(w)) return false; t.told.push(w); study(t, s); return true; }
export function mendBag(t: Town, s: Partial<Town>) {
  for (const w of WARE_IDS) { const n = Math.round(Number(s.bag?.[w]) || 0); if (n > 0) t.bag[w] = many(w) ? Math.min(99, n) : 1; }
  for (const w of (Array.isArray(s.wear) ? s.wear : []).filter((x): x is WareId => x in WARES)) if (!t.wear.includes(w)) wear(t, w);
}
