// Real shops with things that do something, and the bag they go into. No drawing here.
import { give } from './life.ts';
import { cheaper } from './year.ts';
import { study, SUBJECTS, type SubjectId } from './study.ts';
import { type KindId, KINDS, type Town } from './town.ts';

export type ShopId = 'bikes' | 'clothes' | 'toys' | 'food' | 'books' | 'gadgets' | 'pets' | 'ski' | 'eat' | 'villa' | 'lux' | 'jewel' | 'cars' | 'teen' | 'paws' | 'hotel' | 'dine' | 'beauty';
/** ride: to go fast. hat, coat, specs: to wear. hold: in the hand. eat: to eat or to share. keep: helps by itself. book: to read. friend: walks with you. */
export type Use = 'ride' | 'hat' | 'coat' | 'specs' | 'hold' | 'eat' | 'keep' | 'book' | 'friend' | 'shoes' | 'neck' | 'wrist' | 'arm' | 'back' | 'clip' | 'ear';
/** What can be put on, one of each kind. */
export const WORN: Use[] = ['hat', 'coat', 'specs', 'shoes', 'neck', 'wrist', 'arm', 'back', 'clip', 'ear'];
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
  sequin: { name: 'Star jacket', price: 55, shop: 'lux', use: 'coat', say: 'Hundreds of little mirrors. On a stage you see it from the last row.' }, cape: { name: 'Velvet cape', price: 48, shop: 'lux', use: 'back', say: 'It flies behind you when you run. Heroes know why.' }, silver: { name: 'Silver boots', price: 34, shop: 'lux', use: 'shoes', say: 'Made by hand, 40 hours for one pair.' },
  tiara: { name: 'Star tiara', price: 65, shop: 'jewel', use: 'hat', say: 'Seven little stars, and one of them is for you.' }, pearls: { name: 'Pearl necklace', price: 42, shop: 'jewel', use: 'neck', say: 'A pearl begins with one grain of sand, and grows for years.' },
  chain: { name: 'Gold chain', price: 30, shop: 'jewel', use: 'neck', say: 'Gold is heavy, and it stays gold for thousands of years.' }, watch: { name: 'Gold watch', price: 35, shop: 'jewel', use: 'wrist', say: 'It shows the same time as a watch for 3 coins.' },
  sport: { name: 'Sunset racer', price: 120, shop: 'cars', use: 'ride', say: 'Low, loud and fast. The seat belt comes first.' }, classic: { name: 'Old-timer', price: 75, shop: 'cars', use: 'ride', say: 'Older than your grandpa, and polished every Sunday.' },
  mini: { name: 'Pebble', price: 40, shop: 'cars', use: 'ride', say: 'Tiny and round. It fits into every gap, and uses very little.' }, buggy: { name: 'Dune hopper', price: 65, shop: 'cars', use: 'ride', say: 'Big soft wheels and no doors. It loves sand.' }, jeep: { name: 'Mountain bear', price: 95, shop: 'cars', use: 'ride', say: 'High and strong. It climbs where others turn back.' }, comet: { name: 'Comet E', price: 170, shop: 'cars', use: 'ride', say: 'All electric, and nearly without a sound. So look out twice for people who walk!' }, limo: { name: 'Long Lady', price: 240, shop: 'cars', use: 'ride', say: 'Six seats and a sky of little lights. Best with friends inside.' },
  suv: { name: 'Big Sky', price: 110, shop: 'cars', use: 'ride', say: 'High seats, five belts and a roof of glass. Clouds ride along for free.' }, royal: { name: 'Grand Safari', price: 290, shop: 'cars', use: 'ride', say: 'Two colours, golden wheels, and silent like a cat. For streets and for mountains.' }, night: { name: 'Night Falcon', price: 360, shop: 'cars', use: 'ride', say: 'Flat as a stone in a river. Fast cars need calm drivers.' }, riviera: { name: 'Riviera Rose', price: 135, shop: 'cars', use: 'ride', say: 'Cream and mint, a long nose, and the wind in your hair.' }, pickup: { name: 'Haystack', price: 80, shop: 'cars', use: 'ride', say: 'Apples, hay, a wet dog: everything fits on the back.' },
  puppy: { name: 'Puppy', price: 14, shop: 'pets', use: 'friend', say: 'Walks with you, and barks when a thief is near.' },
  skis: { name: 'Skis', price: 10, shop: 'ski', use: 'ride', say: 'Very fast on snow. Only on snow!' }, beanie: { name: 'Woolly hat', price: 3, shop: 'ski', use: 'hat', say: 'Warm ears, happy child.' }, lantern: { name: 'Lantern', price: 4, shop: 'ski', use: 'hold', say: 'A small light for long nights.' },
  bucket: { name: 'Bucket hat', price: 5, shop: 'clothes', use: 'hat', say: 'Round, soft, and it fits into every pocket.' },
  backpack: { name: 'Backpack', price: 7, shop: 'clothes', use: 'back', say: 'Books, water, a jumper, and both hands stay free.' },
  scarf: { name: 'Long scarf', price: 4, shop: 'clothes', use: 'neck', say: 'Somebody knitted 20,000 stitches for this.' },
  sandals: { name: 'Sandals', price: 5, shop: 'clothes', use: 'shoes', say: 'Air for ten toes.' },
  track: { name: 'Track jacket', price: 8, shop: 'clothes', use: 'coat', say: 'For running, or for looking as if you had been running.' },
  tiedye: { name: 'Swirl shirt', price: 7, shop: 'clothes', use: 'coat', say: 'Tied, dipped and opened again. No two are the same.' },
  belt: { name: 'Belt bag', price: 5, shop: 'clothes', use: 'arm', say: 'Small things, always at hand.' },
  bangles: { name: 'Bangles', price: 4, shop: 'clothes', use: 'wrist', say: 'They sing a little when you move.' },
  varsity: { name: 'Team jacket', price: 18, shop: 'teen', use: 'coat', say: 'With a gold star. Wear it with your favourite team in your heart.' },
  puffer: { name: 'Puffy jacket', price: 20, shop: 'teen', use: 'coat', say: 'Like a warm cloud with a zip.' },
  cardigan: { name: 'Cardigan', price: 14, shop: 'teen', use: 'coat', say: 'Soft, long, and best with a hot chocolate.' },
  vest: { name: 'Knitted vest', price: 13, shop: 'teen', use: 'coat', say: 'Your grandparents wore one. Now it is new again.' },
  chunky: { name: 'Chunky trainers', price: 16, shop: 'teen', use: 'shoes', say: 'Two centimetres taller at once.' },
  boots: { name: 'Lace-up boots', price: 17, shop: 'teen', use: 'shoes', say: 'For puddles, concerts and long walks.' },
  cross: { name: 'Shoulder bag', price: 12, shop: 'teen', use: 'arm', say: 'Across the shoulder, so nobody can pull it away.' },
  phones: { name: 'Headphones', price: 15, shop: 'teen', use: 'clip', say: 'Your own music. In the street keep one ear free!' },
  ears: { name: 'Cat ears', price: 8, shop: 'teen', use: 'clip', say: 'They do not hear better. They only look as if.' },
  beret: { name: 'Beret', price: 10, shop: 'teen', use: 'hat', say: 'Every painter has one, or wants one.' },
  visor: { name: 'Sun visor', price: 7, shop: 'teen', use: 'hat', say: 'Shade for the eyes, sun for the hair.' },
  choker: { name: 'Velvet choker', price: 8, shop: 'teen', use: 'neck', say: 'A thin band of velvet with one gold drop.' },
  heart: { name: 'Heart locket', price: 12, shop: 'teen', use: 'neck', say: 'There is room for one tiny picture. Whose?' },
  smart: { name: 'Smart watch', price: 18, shop: 'teen', use: 'wrist', say: 'It counts your steps. Only you know why you walked them.' },
  drop: { name: 'Crystal drops', price: 38, shop: 'jewel', use: 'ear', say: 'They catch every light in the room.' },
  blazer: { name: 'White blazer', price: 42, shop: 'lux', use: 'coat', say: 'One button, straight shoulders. Good for a big talk.' },
  ...books,
} as const satisfies Record<string, Ware>;
/** The first colour of everything that comes in many. */
export const FIRST_DYE = { bucket: '#ff7da0', backpack: '#7b61e0', scarf: '#ff5d5d', sandals: '#8a5a32', track: '#3b82f6', tiedye: '#c4a8ff', belt: '#ff9d2e', varsity: '#7b61e0', puffer: '#ff9db8', cardigan: '#a7bd9b', vest: '#c98d5a', chunky: '#ffffff', boots: '#2d2350', cross: '#c4a8ff', phones: '#ff7da0', ears: '#2d2350', beret: '#e2466e', visor: '#8fd8a8', choker: '#2d2350', heart: '#ff5d7d', smart: '#ff7da0', blazer: '#ffffff' } as const;
export type WareId = keyof typeof WARES;
export const ware = (w: WareId): Ware => WARES[w];
export const WARE_IDS = Object.keys(WARES) as WareId[];
/** Things for the house that these shops sell, too. They go into Things at home. */
export const FOR_HOME: Partial<Record<ShopId, KindId[]>> = { toys: ['robot', 'train', 'blocks', 'teddy', 'ball', 'drums'], pets: ['rabbit', 'cat', 'dog', 'fish'], books: ['bookcase', 'globe'], lux: ['grand', 'starbed', 'crystal'], gadgets: ['computer', 'television', 'clock'], ski: ['snowglobe'], bikes: ['goal'], clothes: ['wardrobe'], teen: ['television'] };
/** Everything with a seat belt, and how fast it goes. */
export const CARS = { car: 2.5, sport: 3, classic: 2.1, mini: 2.2, buggy: 2.6, jeep: 2.4, comet: 3.2, limo: 2.3, suv: 2.6, royal: 2.7, night: 3.4, riviera: 2.6, pickup: 2.4 } as const;
export type CarId = keyof typeof CARS; export const isCar = (w: string): w is CarId => Object.hasOwn(CARS, w);
export const has = (t: Town, w: WareId) => (t.bag[w] ?? 0) > 0;
const many = (w: WareId) => ware(w).use === 'eat';
/** The boulevard in Sunset Hills, where things cost more than they have to. */
export const FINE: ShopId[] = ['lux', 'jewel', 'cars', 'teen'];
/** One thing is cheaper each day: whoever waits and looks can save. */
/** Shops with a door. The villa gives its things as a present. */
export type DoorShop = Exclude<ShopId, 'villa'>;
export function saleOf(t: Town, shop: ShopId): WareId | null { const l = WARE_IDS.filter((w) => ware(w).shop === shop && ware(w).price >= 4); return l.length ? l[t.jobs % l.length] : null; }
export const cost = (t: Town, w: WareId) => { const p = ware(w).price; return saleOf(t, ware(w).shop) === w ? p - Math.max(1, Math.floor(p / 4)) : cheaper(t, p); };
export const homeCost = (t: Town, k: KindId) => cheaper(t, KINDS[k].price);
export function buy(t: Town, w: WareId): 'yes' | 'have' | 'coins' { if (has(t, w) && !many(w)) return 'have'; const p = cost(t, w); if (t.coins < p) return 'coins'; t.coins -= p; t.bag[w] = (t.bag[w] ?? 0) + 1; return 'yes'; }
export function buyHome(t: Town, k: KindId): 'yes' | 'coins' { const p = homeCost(t, k); if (t.coins < p) return 'coins'; t.coins -= p; t.stock[k] = (t.stock[k] ?? 0) + 1; return 'yes'; }
/** Uses up one bite. */
export function eat(t: Town, w: WareId) { if (!has(t, w) || !many(w)) return false; give(t, 'food', 30); t.bag[w]!--; if (!t.bag[w]) delete t.bag[w]; return true; }
/** Puts something on, or takes it off again. One hat, one coat. */
export function wear(t: Town, w: WareId) { const u = ware(w).use; if (!has(t, w) || !WORN.includes(u)) return; t.wear = t.wear.includes(w) ? t.wear.filter((x) => x !== w) : [...t.wear.filter((x) => ware(x).use !== u), w]; }
/** A book counts as one lesson, once. */
export function readBook(t: Town, w: WareId) { const s = ware(w).about; if (!s || !has(t, w) || t.told.includes(w)) return false; t.told.push(w); study(t, s); return true; }
export function mendBag(t: Town, s: Partial<Town>) {
  for (const w of WARE_IDS) { const n = Math.round(Number(s.bag?.[w]) || 0); if (n > 0) t.bag[w] = many(w) ? Math.min(99, n) : 1; }
  for (const w of (Array.isArray(s.wear) ? s.wear : []).filter((x): x is WareId => x in WARES)) if (!t.wear.includes(w)) wear(t, w);
}
