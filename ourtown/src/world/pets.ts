// Animals and birds that can live with you: what they cost, how they are built, and what is true about them. No drawing here.
import type { Town } from './town.ts';
/** How a four-legged friend is built. Numbers are sizes next to a cat. */
export interface Beast { size: number; c: string; belly?: string; leg?: number; neck?: number; snout?: number; ears?: 'up' | 'long' | 'round' | 'flop' | 'big' | 'none'; tail?: 'long' | 'bushy' | 'short' | 'curl' | 'tuft' | 'none'; mark?: 'stripes' | 'spots' | 'patches' | 'mask'; ink?: string; extra?: 'mane' | 'trunk' | 'horns' | 'antlers' | 'spikes' | 'wool' | 'pouch' | 'horsehair' | 'shell' | 'armour' | 'hump' }
export interface Bird { size: number; c: string; wing?: string; belly?: string; beak: string; bill?: 'short' | 'hook' | 'big' | 'flat'; leg?: number; neck?: number; crest?: string; fan?: boolean; walks?: boolean; big?: boolean }
export type Group_ = 'home' | 'farm' | 'wild' | 'bird' | 'small';
export interface Pet { name: string; price: number; group: Group_; fact: string; sound: 'giggle' | 'quack' | 'baa' | 'burp' | 'drip'; beast?: Beast; bird?: Bird; odd?: 'snake' | 'frog' | 'snail' | 'butterfly' | 'bee' }
const b = (name: string, price: number, group: Group_, fact: string, beast: Beast, sound: Pet['sound'] = 'giggle'): Pet => ({ name, price, group, fact, beast, sound });
const f = (name: string, price: number, fact: string, bird: Bird, sound: Pet['sound'] = 'quack'): Pet => ({ name, price, group: 'bird', fact, bird, sound });
export const PETS = {
  kitten: b('Kitten', 10, 'home', 'A cat purrs when it is happy, and sometimes to calm itself.', { size: 0.8, c: '#ff9d4d', belly: '#fff1dc', ears: 'up', tail: 'long', mark: 'stripes', ink: '#d9762b' }),
  dog: b('Spotty dog', 14, 'home', 'A dog can smell thousands of times better than you.', { size: 1.1, c: '#ffffff', ears: 'flop', tail: 'long', snout: 1.2, mark: 'spots', ink: '#3b2a34' }),
  bunny: b('Rabbit', 8, 'home', 'Happy rabbits jump and twist in the air. It is called a binky.', { size: 0.62, c: '#c9b29a', belly: '#ffffff', ears: 'long', tail: 'short', leg: 0.6 }),
  hamster: b('Hamster', 5, 'small', 'It carries food in its cheeks, almost half as much as it weighs.', { size: 0.42, c: '#e0a565', belly: '#ffffff', ears: 'round', tail: 'none', leg: 0.4 }),
  guinea: b('Guinea pig', 6, 'small', 'It needs a friend. In Switzerland you may not keep one alone.', { size: 0.52, c: '#8a5636', ears: 'round', tail: 'none', leg: 0.4, mark: 'patches', ink: '#ffffff' }),
  mouse: b('Mouse', 4, 'small', 'Mice sing to each other, too high for our ears.', { size: 0.34, c: '#b9b4c4', ears: 'big', tail: 'long', leg: 0.5 }),
  hedgehog: b('Hedgehog', 8, 'small', 'It has about 5000 spikes, and rolls into a ball when it is afraid.', { size: 0.5, c: '#8a6a4c', belly: '#ecd9bf', ears: 'round', tail: 'none', leg: 0.4, snout: 1.3, extra: 'spikes' }),
  squirrel: b('Squirrel', 9, 'small', 'It forgets some of its nuts, and trees grow from them.', { size: 0.5, c: '#b5562a', belly: '#fff1dc', ears: 'up', tail: 'bushy', leg: 0.7 }),
  tortoise: b('Tortoise', 12, 'small', 'Some tortoises live longer than 150 years.', { size: 0.62, c: '#8fae5a', ears: 'none', tail: 'short', leg: 0.5, neck: 0.4, extra: 'shell' }),
  lamb: b('Lamb', 12, 'farm', 'Sheep know the faces of about 50 other sheep.', { size: 0.95, c: '#fffaf0', ears: 'flop', tail: 'short', extra: 'wool' }, 'baa'),
  goat: b('Goat', 12, 'farm', 'Its pupils are lying rectangles, so it sees almost all around.', { size: 1, c: '#e9dccb', ears: 'flop', tail: 'short', extra: 'horns', ink: '#7a6a5a' }, 'baa'),
  piglet: b('Piglet', 11, 'farm', 'Pigs are clean and clever. Some learn simple computer games.', { size: 0.85, c: '#ffb3c1', ears: 'up', tail: 'curl', leg: 0.7, snout: 1.1 }, 'burp'),
  calf: b('Calf', 18, 'farm', 'Cows have best friends, and are calmer next to them.', { size: 1.45, c: '#ffffff', ears: 'flop', tail: 'tuft', mark: 'patches', ink: '#3b2a34', snout: 1.2 }, 'burp'),
  pony: b('Pony', 30, 'farm', 'Horses can sleep standing up.', { size: 1.6, c: '#a8632f', ears: 'up', tail: 'bushy', neck: 1.3, leg: 1.3, snout: 1.4, extra: 'horsehair', ink: '#4a2c1d' }),
  alpaca: b('Alpaca', 24, 'farm', 'Alpacas hum to each other.', { size: 1.35, c: '#f0dcc0', ears: 'up', tail: 'short', neck: 2, leg: 1.2, extra: 'wool' }),
  camel: b('Camel', 32, 'farm', 'The hump is full of fat, not water.', { size: 1.8, c: '#d9a860', ears: 'round', tail: 'tuft', neck: 1.8, leg: 1.5, snout: 1.3, extra: 'hump' }, 'burp'),
  fox: b('Fox', 20, 'wild', 'It hears a mouse under deep snow.', { size: 0.95, c: '#e4703f', belly: '#ffffff', ears: 'up', tail: 'bushy', snout: 1.4 }),
  wolf: b('Wolf', 28, 'wild', 'A pack is a family: parents and their children.', { size: 1.25, c: '#8d93a8', belly: '#e6e9f2', ears: 'up', tail: 'bushy', snout: 1.4, leg: 1.2 }),
  redpanda: b('Red panda', 26, 'wild', 'It is no bear. It has a family all of its own.', { size: 0.9, c: '#b5432a', belly: '#2d1b24', ears: 'round', tail: 'bushy', mark: 'mask', ink: '#ffffff' }),
  panda: b('Panda', 40, 'wild', 'It eats bamboo up to 14 hours a day.', { size: 1.5, c: '#ffffff', ears: 'round', tail: 'short', leg: 0.8, mark: 'mask', ink: '#26202c' }),
  koala: b('Koala', 26, 'wild', 'Its fingerprints look almost like yours.', { size: 0.85, c: '#a4a9b8', belly: '#eef0f6', ears: 'big', tail: 'none', leg: 0.7 }),
  monkey: b('Monkey', 24, 'wild', 'Monkeys clean the fur of their friends. It keeps friendships strong.', { size: 0.9, c: '#8a5636', belly: '#e8c39c', ears: 'big', tail: 'curl', leg: 1 }),
  kangaroo: b('Kangaroo', 30, 'wild', 'A new baby is as small as a bean.', { size: 1.35, c: '#c08a58', belly: '#f0dcc0', ears: 'long', tail: 'long', leg: 1.2, snout: 1.3, extra: 'pouch' }),
  bear: b('Bear cub', 36, 'wild', 'Bears find their way home over many kilometres.', { size: 1.4, c: '#7a4a2c', belly: '#a8703f', ears: 'round', tail: 'short', snout: 1.2 }, 'burp'),
  icebear: b('Polar bear cub', 42, 'wild', 'Under the white fur its skin is black.', { size: 1.45, c: '#f6f8ff', ears: 'round', tail: 'short', snout: 1.3 }, 'burp'),
  lion: b('Lion', 45, 'wild', 'You can hear it roar 8 kilometres away.', { size: 1.55, c: '#e3a850', belly: '#f6dfb4', ears: 'round', tail: 'tuft', snout: 1.2, extra: 'mane', ink: '#a8562a' }, 'burp'),
  tiger: b('Tiger', 45, 'wild', 'No two tigers have the same stripes.', { size: 1.55, c: '#f08a30', belly: '#ffffff', ears: 'round', tail: 'long', mark: 'stripes', ink: '#2d1b24', snout: 1.1 }, 'burp'),
  leopard: b('Cheetah', 45, 'wild', 'The fastest runner on land: over 100 km in an hour, but only for a short time.', { size: 1.35, c: '#efc068', belly: '#ffffff', ears: 'round', tail: 'long', mark: 'spots', ink: '#3b2a24', leg: 1.25 }),
  zebra: b('Zebra', 38, 'wild', 'The stripes confuse biting flies.', { size: 1.65, c: '#ffffff', ears: 'up', tail: 'tuft', neck: 1.3, leg: 1.3, snout: 1.4, mark: 'stripes', ink: '#26202c', extra: 'horsehair' }),
  giraffe: b('Giraffe', 55, 'wild', 'Its neck has seven bones. Yours, too!', { size: 1.7, c: '#f2c879', ears: 'up', tail: 'tuft', neck: 3.4, leg: 1.8, snout: 1.3, mark: 'spots', ink: '#a8632f', extra: 'antlers' }),
  elephant: b('Elephant', 60, 'wild', 'Elephants remember friends for many years. They need a big family.', { size: 2.1, c: '#9aa3b8', ears: 'big', tail: 'tuft', leg: 1.05, extra: 'trunk' }, 'burp'),
  rhino: b('Rhino', 50, 'wild', 'Its horn is made of the same stuff as your nails.', { size: 1.8, c: '#8f93a3', ears: 'up', tail: 'tuft', leg: 0.8, snout: 1.6, extra: 'armour' }, 'burp'),
  deer: b('Fawn', 24, 'wild', 'The white spots hide it in sunlight between the leaves.', { size: 1.15, c: '#b87b45', belly: '#f6e6d0', ears: 'up', tail: 'short', neck: 1.3, leg: 1.4, mark: 'spots', ink: '#fff1dc' }),
  snake: { name: 'Snake', price: 16, group: 'wild', fact: 'It smells with its tongue.', sound: 'drip', odd: 'snake' }, frog: { name: 'Tree frog', price: 7, group: 'small', fact: 'Frogs drink through their skin.', sound: 'burp', odd: 'frog' },
  snail: { name: 'Snail', price: 3, group: 'small', fact: 'A garden snail has thousands of tiny teeth.', sound: 'drip', odd: 'snail' }, butterfly: { name: 'Butterfly', price: 4, group: 'small', fact: 'It tastes with its feet.', sound: 'giggle', odd: 'butterfly' }, bee: { name: 'Bumblebee', price: 4, group: 'small', fact: 'Bees dance to show the way to flowers.', sound: 'drip', odd: 'bee' },
  parrot: f('Parrot', 18, 'Parrots give each other names.', { size: 0.8, c: '#e23b3b', wing: '#3b6fe0', belly: '#ffc83d', beak: '#3b3440', bill: 'hook' }), budgie: f('Budgie', 7, 'It can turn its head almost all the way round.', { size: 0.42, c: '#8ccf58', wing: '#4f9a4a', belly: '#d8f0a0', beak: '#e0a050' }),
  owl: f('Owl', 20, 'It flies so quietly that a mouse hears nothing.', { size: 0.85, c: '#a87c50', wing: '#80583a', belly: '#f0dcbc', beak: '#e0a030', bill: 'hook', big: true }), eagle: f('Eagle', 34, 'It sees a rabbit from 3 kilometres away.', { size: 1.15, c: '#5a3d2a', belly: '#5a3d2a', beak: '#ffc83d', bill: 'hook', crest: '#ffffff' }),
  toucan: f('Toucan', 22, 'The big beak is light, and keeps the bird cool.', { size: 0.8, c: '#26202c', belly: '#ffe9a0', beak: '#ff9d2e', bill: 'big' }), penguin: f('Penguin', 26, 'Penguins fly under water.', { size: 1, c: '#2d2f44', belly: '#ffffff', beak: '#ff9d2e', walks: true }),
  duckling: f('Duckling', 6, 'It follows whoever it sees first.', { size: 0.5, c: '#ffd84d', beak: '#ff9d2e', bill: 'flat', walks: true }), chick: f('Chick', 5, 'It talks to its mother from inside the egg.', { size: 0.38, c: '#ffe27a', beak: '#ff9d2e', walks: true }),
  rooster: f('Rooster', 10, 'It closes its ears a little when it crows.', { size: 0.85, c: '#c9552b', wing: '#2f6f73', belly: '#e08a3a', beak: '#ffc83d', crest: '#e23b3b', walks: true }), flamingo: f('Flamingo', 24, 'It is pink because of the food it eats.', { size: 1, c: '#ff9dbb', beak: '#3b3440', bill: 'hook', leg: 3, neck: 2.4, walks: true }),
  peacock: f('Peacock', 30, 'The colours come from light, not from paint.', { size: 1, c: '#1f6fd0', wing: '#1f8f6a', beak: '#c9b9a0', crest: '#35c0c6', fan: true, neck: 1.5, walks: true }), swan: f('Swan', 22, 'Swans often stay together for life.', { size: 1.1, c: '#ffffff', beak: '#ff8a2e', bill: 'flat', neck: 2, walks: true }),
  ostrich: f('Ostrich', 36, 'Its eye is bigger than its brain.', { size: 1.3, c: '#3b3440', wing: '#ffffff', beak: '#e0b080', leg: 2.6, neck: 2.2, walks: true }), humming: f('Hummingbird', 14, 'It is the only bird that can fly backwards.', { size: 0.3, c: '#1fae7a', wing: '#8fe0c8', belly: '#ffffff', beak: '#26202c', bill: 'short' }),
} as const satisfies Record<string, Pet>;
export type PetId = keyof typeof PETS; export const PET_IDS = Object.keys(PETS) as PetId[];
export const pet = (p: PetId): Pet => PETS[p];
export const flies = (p: PetId) => { const q = pet(p); return !!(q.bird && !q.bird.walks) || q.odd === 'butterfly' || q.odd === 'bee'; };
export const GROUPS: Record<Group_, string> = { home: 'At home', small: 'Small friends', farm: 'From the farm', wild: 'Wild animals', bird: 'Birds' };
/** All your animals, and the two who come along right now. */
export interface Zoo { own: PetId[]; out: PetId[]; fed: number }
export const newZoo = (): Zoo => ({ own: [], out: [], fed: 0 }); export const ALONG = 2;
export function adopt(t: Town, p: PetId): 'yes' | 'have' | 'coins' { if (t.zoo.own.includes(p)) return 'have'; if (t.coins < pet(p).price) return 'coins'; t.coins -= pet(p).price; t.zoo.own.push(p); call(t, p, true); return 'yes'; }
export function call(t: Town, p: PetId, on = !t.zoo.out.includes(p)) { const z = t.zoo; if (!z.own.includes(p)) return; z.out = z.out.filter((x) => x !== p); if (on) z.out = [...z.out, p].slice(-ALONG); }
export function mendZoo(s: unknown): Zoo { const z = newZoo(), x = (s && typeof s === 'object' ? s : {}) as Partial<Zoo>, l = (v: unknown) => [...new Set((Array.isArray(v) ? v : []).filter((p) => Object.hasOwn(PETS, String(p))))] as PetId[]; z.own = l(x.own); z.out = l(x.out).filter((p) => z.own.includes(p)).slice(-ALONG); z.fed = Math.max(0, Math.min(1e6, Math.round(Number(x.fed)) || 0)); return z; }
