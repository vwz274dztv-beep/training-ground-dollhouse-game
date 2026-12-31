// Being good to an animal: what it eats, how it plays, and what a show dog may wear. No drawing here.
import { pet, type PetId } from './pets.ts';
import type { Town } from './town.ts';

export const MEALS = { meat: { name: 'Meat', c: '#c8503a' }, fish: { name: 'Fish', c: '#8fb3d9' }, grass: { name: 'Hay and grass', c: '#8ccf58' }, seeds: { name: 'Seeds', c: '#d9b45a' }, carrot: { name: 'Vegetables', c: '#ff9d2e' }, fruit: { name: 'Fruit', c: '#e2466e' }, flower: { name: 'Flower juice', c: '#ff9dbb' }, insects: { name: 'Insects', c: '#6a5a3a' }, sweets: { name: 'Chocolate', c: '#6a3a24' } } as const;
export type MealId = keyof typeof MEALS;
const EATS: Partial<Record<PetId, MealId[]>> = {
  kitten: ['meat', 'fish'], fox: ['meat', 'fruit'], redpanda: ['grass', 'fruit'], panda: ['grass'], koala: ['grass'], monkey: ['fruit', 'insects'], bear: ['fish', 'fruit'], icebear: ['fish', 'meat'], hedgehog: ['insects'], squirrel: ['seeds', 'fruit'], hamster: ['seeds', 'carrot'], mouse: ['seeds', 'fruit'], snake: ['meat'], frog: ['insects'], snail: ['carrot', 'grass'], butterfly: ['flower'], bee: ['flower'],
  humming: ['flower', 'insects'], parrot: ['fruit', 'seeds'], budgie: ['seeds'], owl: ['meat'], eagle: ['fish', 'meat'], toucan: ['fruit'], penguin: ['fish'], flamingo: ['insects'], swan: ['grass'], duckling: ['grass', 'insects'], ostrich: ['grass', 'seeds'], lion: ['meat'], tiger: ['meat'], leopard: ['meat'], wolf: ['meat'], piglet: ['carrot', 'fruit'], elephant: ['grass', 'fruit'], guinea: ['grass', 'carrot'], bunny: ['grass', 'carrot'], tortoise: ['grass', 'carrot'],
};
export const eats = (p: PetId): MealId[] => EATS[p] ?? (isDog(p) ? ['meat'] : pet(p).bird ? ['seeds', 'insects'] : ['grass']);
/** Three bowls: one is right. Chocolate stands there sometimes, because everybody should know about it. */
export function bowls(p: PetId, rnd = Math.random): MealId[] {
  const good = eats(p), rest = (Object.keys(MEALS) as MealId[]).filter((m) => !good.includes(m) && m !== 'sweets').sort(() => rnd() - 0.5), l = [good[Math.floor(rnd() * good.length)], rest[0], rnd() < 0.35 ? 'sweets' as const : rest[1]]; return l.sort(() => rnd() - 0.5);
}
export function taste(p: PetId, m: MealId): { ok: boolean; line: string } {
  const n = pet(p).name, good = eats(p).map((x) => MEALS[x].name.toLowerCase()).join(' or ');
  if (eats(p).includes(m)) return { ok: true, line: `Yum! That is just right.` };
  if (m === 'sweets') return { ok: false, line: 'No, thank you! Chocolate tastes good to us, but it makes animals very ill.' };
  return { ok: false, line: `Sniff, sniff... ${n} looks at you and waits. Better: ${good}.` };
}
export const isDog = (p: PetId) => p === 'dog' || pet(p).group === 'show';

/** Everybody on four legs may wear something. A shell or spikes are clothes enough. */
export const dresses = (p: PetId) => { const b = pet(p).beast; return !!b && !['shell', 'armour', 'spikes'].includes(b.extra ?? ''); };

// ---- clothes for animals
export const OUTFITS = {
  collar: { name: 'Sparkling collar', price: 24, at: 'neck', c: '#bfe8ff', say: 'Twelve glass stones. Your animal only cares that it does not scratch.' }, bow: { name: 'Silk bow', price: 9, at: 'neck', c: '#ff7da0', say: 'Tied loosely, so that two fingers fit under it.' }, scarf: { name: 'Bandana', price: 7, at: 'neck', c: '#e2466e', say: 'For cool walks in the city.' },
  coat: { name: 'Quilted coat', price: 28, at: 'back', c: '#7a1f2c', say: 'Greyhounds have thin fur. In winter a coat really helps them.' }, jumper: { name: 'Knitted jumper', price: 18, at: 'back', c: '#8fd8a8', say: 'Hand-knitted, with holes for the legs.' }, rain: { name: 'Raincoat', price: 14, at: 'back', c: '#ffc83d', say: 'Wet fur smells like wet fur. Not this one.' }, cape: { name: 'Royal cape', price: 45, at: 'back', c: '#5b46c9', say: 'Velvet and gold. For the red carpet only.' }, tutu: { name: 'Ballet skirt', price: 16, at: 'back', c: '#ffb3d1', say: 'Light as air. Some animals dance in it, others sit on it.' },
  boots: { name: 'Four little boots', price: 20, at: 'feet', c: '#4fb0f0', say: 'Hot streets burn soft paws. Boots help, and look funny.' }, hat: { name: 'Little top hat', price: 15, at: 'head', c: '#1d1a24', say: 'It stays on for one photo. Maybe two.' }, crown: { name: 'Tiny crown', price: 32, at: 'head', c: '#e8b33c', say: 'Every animal is a king at home.' }, shades: { name: 'Pet sunglasses', price: 12, at: 'eyes', c: '#1d1a24', say: 'With a soft band. Dogs on boats really wear them.' },
} as const;
export type OutfitId = keyof typeof OUTFITS; export const OUTFIT_IDS = Object.keys(OUTFITS) as OutfitId[];
export function buyFor(t: Town, o: OutfitId): 'yes' | 'have' | 'coins' { const z = t.zoo; if (z.box.includes(o)) return 'have'; if (t.coins < OUTFITS[o].price) return 'coins'; t.coins -= OUTFITS[o].price; z.box.push(o); return 'yes'; }
/** On or off. One thing in each place. */
export function putOn(t: Town, p: PetId, o: OutfitId) { const z = t.zoo, l = z.on[p] ?? []; if (!z.box.includes(o) || !z.own.includes(p)) return; z.on[p] = l.includes(o) ? l.filter((x) => x !== o) : [...l.filter((x) => OUTFITS[x].at !== OUTFITS[o].at), o]; }
/** The dog show: a kind jury that never says a bad word. */
export function show(t: Town, p: PetId) { const l = t.zoo.on[p]?.length ?? 0, key = `show-${t.jobs}`, first = !t.told.includes(key), love = Math.min(5, Math.floor(t.zoo.fed / 3)); if (first) { t.told = [...t.told.filter((x) => !x.startsWith('show-')), key]; t.coins += 4 + Math.min(4, l); t.fame += 1 + (l > 1 ? 1 : 0); } return { first, coins: first ? 4 + Math.min(4, l) : 0, love, looks: l }; }
