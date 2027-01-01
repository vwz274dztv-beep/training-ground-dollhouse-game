// The child's house and purse: plain data and rules, with no drawing. This part can be shared between iPads later.

import { mendFirms, newFirms, type Firms } from './business.ts';
import { mendDuty, newDuty, type Duty } from './duty.ts';
import { mendPolitics, newPolitics, type Politics } from './politics.ts';
import { mendPalace, newPalace, type Palace } from './palace.ts';
import { mendCrime, newCrime, type Crime } from './crime.ts';
import { mendAlive, newAlive, type Alive } from './alive.ts';
import { mendEstate, newEstate, type Estate } from './estate.ts';
import { mendStreet, type Friend } from './street.ts';
import { mendFans, newFans, type Fans } from './fans.ts';
import { mendDeco, mendLook, newDeco, type Charm, type Clip, type Cuff, type Cut, type Deco, type Ear, type Form, type Kick, type Low, type Pack, type Paint } from './style.ts';
import { mendFate, newFate, type Fate } from './fate.ts';
import { mendRich, UNIFORMS, type Uniform } from './rich.ts';
import { mendFarm, newFarm, type Farm } from './farm.ts';
import { mendNeeds, newNeeds, type Life } from './life.ts';
import { mendYear, newYear, type Year } from './year.ts';
import { mendRacing, newRacing, type Racing } from './race.ts';
import { mendPro, newPro, type Pro } from './pro.ts';
import { mendStrip, newStrip, type Strip } from './strip.ts';
import { mendGlobe, newGlobe, type Globe } from './abroad.ts';
import { mendZoo, newZoo, type Zoo } from './pets.ts';
import { mendSpace, newSpace, type Space } from './space.ts';
import { mendMind, newMind, type Mind } from './brain.ts';
import { FAR_LANDS } from './streets.ts';
import { mendSelf } from './self.ts';
import { mendWalk, type FolkId } from './neighbours.ts';
import { DREAMS, FIELD_IDS, newPaths, type Dream, type Field, type Path } from './career.ts';
import { PEOPLE, type Made } from './choices.ts';
import { FIRST_DYE, mendBag, type WareId } from './goods.ts';
import { mendStudy, newStudy, type JobId, type Learnt, type SubjectId } from './study.ts';
import { mendLife, type Deal, type ProjectId } from './deals.ts';

export interface Kind {
  name: string; price: number;
  /** Width and depth on the floor when not turned. */
  size: [number, number];
  /** Height of a flat top that small things can stand on. */
  top?: number;
  small?: boolean; flat?: boolean; wall?: boolean;
  /** Places to sit: x, z and height, and whether you lie down. */
  seats?: [number, number, number, boolean?][];
  colour?: string;
  /** Only the market sells this. */
  shop?: boolean;
  /** Sold in the special shops only. */
  only?: boolean;
  /** For the garden of the villa. These can grow. `out` never goes into a house. */
  garden?: 'out' | 'any';
  /** You can swim in it, or walk through it. */
  water?: boolean; pass?: boolean;
}
export const KINDS = {
  bed: { name: 'Bed', price: 8, size: [1.8, 2.7], seats: [[0, 0.4, 0.95, true]], colour: '#3b82f6' },
  sofa: { name: 'Sofa', price: 8, size: [2.3, 1], seats: [[-0.45, 0.1, 0.5], [0.45, 0.1, 0.5]], colour: '#7b61e0' },
  armchair: { name: 'Armchair', price: 5, size: [1.2, 1], seats: [[0, 0.1, 0.5]], colour: '#ff7a59' },
  chair: { name: 'Chair', price: 2, size: [0.7, 0.7], seats: [[0, 0.05, 0.5]], colour: '#1fae9b' },
  table: { name: 'Table', price: 4, size: [1.4, 1.4], top: 0.62, colour: '#e3a45e' },
  desk: { name: 'Desk', price: 6, size: [2.2, 0.9], top: 0.87, colour: '#e3a45e' },
  bench: { name: 'Workbench', price: 7, size: [2.2, 1], top: 0.92, colour: '#ff7a59' },
  computer: { name: 'Computer', price: 8, size: [0.9, 0.5], small: true },
  rug: { name: 'Rug', price: 3, size: [2.8, 2.8], flat: true, colour: '#ffb3cc' },
  plant: { name: 'Plant', price: 2, size: [0.7, 0.7], colour: '#ff8a5c' },
  lamp: { name: 'Lamp', price: 3, size: [0.6, 0.6], colour: '#ffc83d' },
  bookcase: { name: 'Bookcase', price: 5, size: [1.5, 0.5], top: 1.72, colour: '#d28f48' },
  wardrobe: { name: 'Wardrobe', price: 6, size: [1.4, 0.75], colour: '#8fd0f0' },
  fridge: { name: 'Fridge', price: 6, size: [0.95, 0.85], colour: '#ff7da0' },
  cooker: { name: 'Cooker', price: 6, size: [1, 0.85], top: 0.95, colour: '#ffffff' },
  fish: { name: 'Fish tank', price: 9, size: [1.4, 0.7], colour: '#7b61e0' },
  goal: { name: 'Goal', price: 6, size: [2.2, 0.8] },
  ball: { name: 'Football', price: 1, size: [0.5, 0.5], small: true },
  trophy: { name: 'Trophy', price: 3, size: [0.4, 0.4], small: true },
  teddy: { name: 'Teddy', price: 2, size: [0.5, 0.5], small: true, colour: '#c98d5a' },
  telescope: { name: 'Telescope', price: 7, size: [1, 1], colour: '#3b82f6' },
  picture: { name: 'Picture', price: 2, size: [1.1, 0.1], wall: true, colour: '#d28f48' },
  shelf: { name: 'Shelf', price: 4, size: [1.7, 0.3], wall: true, colour: '#d28f48' },
  mirror: { name: 'Mirror', price: 3, size: [0.9, 0.1], wall: true, colour: '#ffc83d' },
  dresser: { name: 'Make-over table', price: 7, size: [1.5, 0.7], top: 0.8, colour: '#ffb3cc' },
  counter: { name: 'Kitchen counter', price: 6, size: [1.8, 0.8], top: 0.95, colour: '#8fd0f0' },
  bath: { name: 'Bathtub', price: 9, size: [2, 1.1], seats: [[0, 0, 0.34]], colour: '#ffffff' },
  sink: { name: 'Sink', price: 4, size: [0.8, 0.6], colour: '#ffffff' },
  fireplace: { name: 'Fireplace', price: 9, size: [1.6, 0.6], top: 1.25, colour: '#c96f4a' },
  piano: { name: 'Piano', price: 10, size: [1.7, 0.8], top: 1.2, colour: '#2d2350' },
  bunk: { name: 'High bed', price: 12, size: [1.5, 2.6], seats: [[0, 0.4, 0.78, true]], colour: '#1fae9b' },
  tent: { name: 'Play tent', price: 6, size: [1.7, 1.7], colour: '#ffc83d' },
  swing: { name: 'Hanging chair', price: 8, size: [1.2, 1.2], seats: [[0, 0, 0.55]], colour: '#e3a45e' },
  neon: { name: 'Neon light', price: 5, size: [1.2, 0.12], wall: true, colour: '#ff7da0' },
  ivy: { name: 'Hanging plant', price: 3, size: [0.7, 0.3], wall: true, colour: '#ff8a5c' },
  cat: { name: 'Cat', price: 10, size: [0.5, 0.5], small: true, colour: '#ff9d4d', shop: true },
  dog: { name: 'Dog', price: 12, size: [0.8, 0.9], colour: '#c98d5a', shop: true },
  beanbag: { name: 'Beanbag', price: 5, size: [1.2, 1.1], seats: [[0, 0.1, 0.42]], colour: '#ff7da0', shop: true },
  television: { name: 'Television', price: 9, size: [1.7, 0.6], colour: '#4b3a86', shop: true },
  drums: { name: 'Drums', price: 7, size: [1.5, 1.1], colour: '#ff5d5d', shop: true },
  globe: { name: 'Globe', price: 4, size: [0.5, 0.5], small: true, shop: true },
  guitar: { name: 'Guitar', price: 6, size: [0.7, 0.15], wall: true, colour: '#ff7a59', shop: true },
  clock: { name: 'Clock', price: 3, size: [0.8, 0.12], wall: true, colour: '#1fae9b', shop: true },
  robot: { name: 'Robot', price: 6, size: [0.5, 0.4], small: true, colour: '#4fb0f0', shop: true, only: true },
  train: { name: 'Toy train', price: 7, size: [1.9, 1.3], colour: '#ff5d5d', shop: true, only: true },
  blocks: { name: 'Blocks', price: 3, size: [0.6, 0.5], small: true, shop: true, only: true },
  rabbit: { name: 'Rabbit', price: 9, size: [0.5, 0.5], small: true, colour: '#e8dccb', shop: true, only: true },
  snowglobe: { name: 'Snow globe', price: 5, size: [0.4, 0.4], small: true, shop: true, only: true },
  grand: { name: 'Grand piano', price: 60, size: [1.8, 1.9], colour: '#1d1a24', shop: true, only: true },
  starbed: { name: 'Star bed', price: 50, size: [2.1, 2.8], seats: [[0, 0.4, 0.95, true]], colour: '#5b3fa8', shop: true, only: true },
  crystal: { name: 'Crystal lamp', price: 35, size: [0.8, 0.8], colour: '#bfe8ff', shop: true, only: true },
  pool: { name: 'Swimming pool', price: 20, size: [5, 3.6], colour: '#4fc8f0', water: true, garden: 'out', shop: true, only: true },
  hottub: { name: 'Hot tub', price: 14, size: [2.4, 2.4], seats: [[0, 0, 0.42]], colour: '#8fe0ee', garden: 'any', shop: true, only: true },
  pond: { name: 'Lily pond', price: 12, size: [3, 2.4], colour: '#4fb0c8', garden: 'out', shop: true, only: true },
  fountain: { name: 'Fountain', price: 15, size: [2.4, 2.4], colour: '#f4efe6', garden: 'out', shop: true, only: true },
  lion: { name: 'Stone lion', price: 12, size: [1.1, 1.7], colour: '#cfc7bd', garden: 'any', shop: true, only: true },
  dancer: { name: 'Dancer statue', price: 14, size: [1, 1], colour: '#e8b33c', garden: 'any', shop: true, only: true },
  vase: { name: 'Old vase', price: 5, size: [0.8, 0.8], colour: '#c8643a', garden: 'any', shop: true, only: true },
  ruin: { name: 'Old columns', price: 10, size: [2.6, 1], colour: '#e8dfd0', garden: 'out', shop: true, only: true },
  sundial: { name: 'Sundial', price: 6, size: [0.9, 0.9], colour: '#cfc7bd', garden: 'any', shop: true, only: true },
  dino: { name: 'Dinosaur bones', price: 18, size: [3.2, 1.3], colour: '#f1e6d0', garden: 'any', shop: true, only: true },
  tulips: { name: 'Tulips', price: 3, size: [1.6, 0.9], colour: '#ff5d5d', garden: 'out', shop: true, only: true },
  sunflowers: { name: 'Sunflowers', price: 3, size: [1.6, 0.7], colour: '#ffc83d', garden: 'out', shop: true, only: true },
  lavender: { name: 'Lavender', price: 3, size: [1.6, 0.8], colour: '#9a7be0', garden: 'out', shop: true, only: true },
  roses: { name: 'Rose bush', price: 4, size: [1, 1], colour: '#ff5fa2', garden: 'out', shop: true, only: true },
  rosearch: { name: 'Rose arch', price: 9, size: [2.2, 0.6], colour: '#ff7da0', pass: true, garden: 'out', shop: true, only: true },
  oak: { name: 'Big tree', price: 8, size: [0.9, 0.9], colour: '#4fa95a', garden: 'out', shop: true, only: true },
  cherry: { name: 'Cherry tree', price: 9, size: [0.9, 0.9], colour: '#ffb3d1', garden: 'out', shop: true, only: true },
  apple: { name: 'Apple tree', price: 8, size: [0.9, 0.9], colour: '#ff5d5d', garden: 'out', shop: true, only: true },
  palmtree: { name: 'Palm tree', price: 8, size: [0.8, 0.8], garden: 'out', shop: true, only: true },
  hedge: { name: 'Hedge', price: 2, size: [2, 0.6], colour: '#4fa860', garden: 'out', shop: true, only: true },
  bunny: { name: 'Hedge rabbit', price: 7, size: [1.1, 1], colour: '#4fa860', garden: 'out', shop: true, only: true },
  gazebo: { name: 'Garden house', price: 24, size: [3.2, 3.2], colour: '#8fd0f0', pass: true, garden: 'out', shop: true, only: true },
  parkbench: { name: 'Garden bench', price: 5, size: [1.8, 0.7], seats: [[0, 0.05, 0.5]], colour: '#1fae9b', garden: 'any', shop: true, only: true },
  lantern: { name: 'Garden lantern', price: 4, size: [0.5, 0.5], colour: '#4b3a5a', garden: 'out', shop: true, only: true },
  grill: { name: 'Grill', price: 9, size: [1.1, 0.8], colour: '#e2466e', garden: 'out', shop: true, only: true },
  bouncer: { name: 'Trampoline', price: 12, size: [2.4, 2.4], colour: '#4fb0f0', garden: 'out', shop: true, only: true },
  path: { name: 'Stepping stones', price: 1, size: [1.5, 1.5], flat: true, colour: '#e0d6c6', garden: 'out', shop: true, only: true },
  meadow: { name: 'Flower meadow', price: 2, size: [3, 3], flat: true, colour: '#8fd07a', garden: 'out', shop: true, only: true },
} satisfies Record<string, Kind>;
export type KindId = keyof typeof KINDS;
export const kind = (k: KindId): Kind => KINDS[k];

export const PARTS = {
  walls: { name: 'Walls', price: 6, say: 'Walls! Now it is a real room.' },
  window: { name: 'Window', price: 4, say: 'Hello, sunshine!' },
  roof: { name: 'Roof', price: 8, say: 'No more rain on your head! See it from the town.' },
  garden: { name: 'Garden', price: 6, say: 'Flowers, a tree and a gate. Lovely!' },
  lights: { name: 'Fairy lights', price: 5, say: 'Look how it glows! Turn the day into night to see it best.' },
  porch: { name: 'Front door mat and letterbox', price: 4, say: 'Now everybody sees who lives here.' },
  treehouse: { name: 'Tree house', price: 12, say: 'Your own little house up in the tree!' },
  big: { name: 'Bigger house', price: 14, say: 'So much space! What will you put here?' },
} as const;
export type PartId = keyof typeof PARTS;
/** The roof and the window need walls to hold them. */
export const ready = (t: Town, p: PartId) => p === 'garden' || p === 'walls' || p === 'porch' || (p === 'treehouse' ? !!t.parts.garden : !!t.parts.walls);

/** turn is in quarters. For wall things turn 0 is the back wall and 1 the side wall, and h is always the same. */
export interface Item { id: string; kind: KindId; x: number; z: number; turn: number; colour?: string; on?: string; lit?: boolean; /** In the villa: the floor, and how much it has grown. */ f?: number; big?: number }
export type PersonId = 'me' | 'bo' | 'nana';
export interface Spot { x: number; z: number; seat?: [string, number] }
export interface Look { skin: string; hair: string; style: string; top: string; form?: Form; eyes?: string; freckles?: boolean; glasses?: string; clip?: Clip; studs?: boolean; cut?: Cut; low?: Low; legs?: string; shoes?: string; kick?: Kick; pack?: Pack; charm?: Charm; cuff?: Cuff; ear?: Ear; nails?: string; streak?: string; clipc?: string; packc?: string; charmc?: string; cuffc?: string; /** From the beauty parlour: gloss, cheeks, lids, and a painted face until the next shower. */ lips?: string; cheeks?: string; lids?: string; paint?: Paint }
export interface Town {
  version: 1; coins: number; stars: number; parts: Partial<Record<PartId, true>>; wall: string; floor: string; deco: Deco;
  items: Item[]; stock: Partial<Record<KindId, number>>; people: Record<PersonId, Spot>; next: number;
  /** Which little stories have happened: seller, nana. */
  /** People helped in the street, and the open case. */ alive: Alive; /** Who was asked to go home for now. */ out: PersonId[]; told: string[]; jobs: number; look: Look;
  bank: { saved: number; owe: number; grew: number; visits: number };
  /** What the town builds together, and the swap a neighbour offers today. */
  hall: { built: ProjectId[]; now: ProjectId | null; fund: number; deal: Deal | null; dealAt: number };
  /** How many jobs were done when the park was last cleaned. */
  clean: number;
  /** Where the child stands in the streets, and which neighbours they know. */
  walk: [number, number]; met: FolkId[];
  /** When each carrot was planted (0 is empty), and sandcastles as x, z, height. */
  garden: number[]; castles: [number, number, number][];
  /** Careers, shifts in each shop, and how many people know you or trust you. */
  paths: Record<Field, Path>; work: Record<string, number>; fame: number; trust: number; life: Record<string, Made>;
  /** Lands you have visited, lights on the big tree, and today's weather. */
  been: string[]; lights: number; weather: Weather;
  /** What the child wants to be, and how old they are in the story. */
  dream: Dream | ''; age: number;
  night: boolean; /** What you have pulled out of the water so far. */ fish: string[];
  /** Things you own for outside, and what you wear of them. */
  bag: Partial<Record<WareId, number>>; wear: WareId[];
  /** Lessons in each subject, and the job you hold. */
  study: Record<SubjectId, Learnt>; post: JobId | '';
  /** Coins a thief has, until the police bring them back. How often you protected somebody. */
  lost: number; safe: number;
  /** What the child said about themself at the computer: the question and the answer. */
  self: Record<string, number>;
  /** Rich and famous: the villa, whether security walks along, marathons run, and meals cooked. */
  /** Shops and hotels of your own, votes and laws, and the badge. */ firms: Firms; politics: Politics; duty: Duty;
  villa: boolean; /** The villa as its owner designed it. */ palace: Palace; crew: boolean; runs: number; chef: { n: number; level: number };
  /** Decisions that come back later, debts, and the way up again. The colours of fine clothes. */
  fate: Fate; /** Who follows you, and why they came or left. */ fans: Fans; /** Errands done. */ drops: number; /** How far the story is. Each chapter opens more doors. */ chap: number; /** The evening at the fire has been. */ ended: boolean; dye: Partial<Record<WareId, string>>;
  /** The football player, the animals, the trips into space, and how far the hard nuts are. */
  pro: Pro; zoo: Zoo; space: Space; mind: Mind; /** What the two guards wear. */ guards: Uniform; /** Your football shirt. */ strip: Strip; /** The racing car. */ racing: Racing; /** The game year: bills, guards and feasts. */ year: Year; /** Food, sleep, washing and fun. */ needs: Life; /** The fields, the basket and the fridge. */ farm: Farm; /** Travelling the world, and the passport. */ globe: Globe; /** What was stolen, and the month behind bars. */ crime: Crime; /** Other villas, rent, and famous friends. */ estate: Estate; /** Friends from other iPads whose houses stand in your street. */ street: Friend[];
}
/** What bites: name, colour, and what to know about it. */
export const CATCH: Record<string, { name: string; colour: string; say: string; where: 'sea' | 'lake' | 'both' }> = {
  cod: { name: 'a cod', colour: '#b9a06a', say: 'Cod live deep down where it is cold.', where: 'sea' }, mackerel: { name: 'a mackerel', colour: '#4fb0f0', say: 'Mackerel swim in huge groups, like one big fish.', where: 'sea' }, puffer: { name: 'a puffer fish', colour: '#ffc83d', say: 'It makes itself big when it is afraid. Quick, back into the water!', where: 'sea' },
  trout: { name: 'a trout', colour: '#d98a6a', say: 'Trout need clean and cool water. So this lake is healthy!', where: 'lake' }, perch: { name: 'a perch', colour: '#62c76b', say: 'Its stripes hide it between the plants.', where: 'lake' }, baby: { name: 'a very small fish', colour: '#ff9dbb', say: 'It is a baby. We let it grow, so there are fish next year, too.', where: 'both' },
  boot: { name: 'an old boot', colour: '#8a5636', say: 'Not a fish! But now the water is cleaner.', where: 'both' }, bottle: { name: 'a plastic bottle', colour: '#8fe0ee', say: 'A bottle stays in the sea for hundreds of years. Good that you took it out!', where: 'both' },
};
export const WEATHER = ['sun', 'rain', 'snow'] as const;
export type Weather = (typeof WEATHER)[number];
export const newTown = (): Town => ({
  version: 1, coins: 0, stars: 0, parts: {}, wall: '#9fdcf2', floor: '#eec088', deco: newDeco(), items: [], stock: {},
  people: { me: { x: -0.8, z: 1 }, bo: { x: 1.6, z: 0.6 }, nana: { x: 1.8, z: 2.6 } }, next: 1, told: [], out: [], alive: newAlive(), jobs: 0,
  look: { skin: '#c98a5b', hair: '#4a2c1d', style: 'curly', top: '#ffffff' },
  bank: { saved: 0, owe: 0, grew: 0, visits: 0 }, hall: { built: [], now: null, fund: 0, deal: null, dealAt: -1 }, clean: -1, walk: [0, 4.8], met: [], garden: [0, 0, 0, 0, 0, 0], castles: [],
  paths: newPaths(), work: {}, fame: 0, trust: 0, life: {}, been: [], lights: 0, weather: 'sun', dream: '', age: 8, night: false, fish: [], bag: {}, wear: [], study: newStudy(), post: '', lost: 0, safe: 0, self: {}, villa: false, firms: newFirms(), politics: newPolitics(), duty: newDuty(), palace: newPalace(), crew: true, runs: 0, chef: { n: 0, level: 0 }, fate: newFate(), year: newYear(), needs: newNeeds(), farm: newFarm(), globe: newGlobe(), crime: newCrime(), estate: newEstate(), street: [], fans: newFans(), drops: 0, chap: 1, ended: false, dye: {}, pro: newPro(), zoo: newZoo(), space: newSpace(), mind: newMind(), guards: 'suit', strip: newStrip(), racing: newRacing(),
});

export const Z = 3, LEFT = -4, WINDOW = 1; // the window is two wide around x = 1
export const right = (t: Town) => (t.parts.big ? 8 : 4);
const snap = (n: number) => Math.round(n * 4) / 4;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
/** How many times as big a garden thing is after each step. */
export const GROWN = [1, 1.5, 2.2, 3];
export const span = (i: { kind: KindId; turn: number; big?: number }): [number, number] => { const s = GROWN[(i.big ?? 1) - 1], [w, d] = KINDS[i.kind].size.map((n) => n * s); return i.turn % 2 && !kind(i.kind).wall ? [d, w] : [w, d]; };
const solid = (i: Item) => { const k = kind(i.kind); return !k.small && !k.flat && !k.wall; };

function free(t: Town, me: Item, x: number, z: number) {
  const [w, d] = span(me);
  return t.items.every((o) => {
    if (o.id === me.id || !solid(o)) return true;
    const [ow, od] = span(o);
    return Math.abs(o.x - x) >= (w + ow) / 2 - 0.01 || Math.abs(o.z - z) >= (d + od) / 2 - 0.01;
  });
}
function freeOnWall(t: Town, me: Item, turn: number, a: number) {
  const w = KINDS[me.kind].size[0];
  if (turn === 0 && t.parts.window && Math.abs(a - WINDOW) < w / 2 + 1.35) return false;
  return t.items.every((o) => o.id === me.id || !kind(o.kind).wall || o.turn !== turn || Math.abs((turn ? o.z : o.x) - a) >= (w + KINDS[o.kind].size[0]) / 2 - 0.01);
}
/** Things standing on this one. */
export const riders = (t: Town, id: string) => t.items.filter((i) => i.on === id);
export const itemAt = (t: Town, id: string) => t.items.find((i) => i.id === id);

/** Small things keep a little space between them, so that a finger can always find each one. */
function apart(t: Town, me: Item, x: number, z: number, x0: number, x1: number, z0: number, z1: number): [number, number] | null {
  const cx = clamp(x, x0, x1), cz = clamp(z, z0, z1);
  for (let ring = 0; ring < 48; ring++) for (let n = 0; n < (ring ? 10 : 1); n++) {
    const a = cx + Math.cos(n * 0.628) * ring * 0.25, b = cz + Math.sin(n * 0.628) * ring * 0.25;
    if (a < x0 || a > x1 || b < z0 || b > z1) continue;
    if (t.items.every((o) => {
      if (o.id === me.id || kind(o.kind).flat || kind(o.kind).wall) return true;
      if (kind(o.kind).small) return o.on !== me.on || Math.hypot(o.x - a, o.z - b) > 0.65;
      const [w, d] = span(o);
      return !!me.on || Math.abs(o.x - a) > w / 2 + 0.15 || Math.abs(o.z - b) > d / 2 + 0.15;
    })) return [a, b];
  }
  return null;
}
/** Is this spot inside a big piece of furniture? */
export const covered = (t: Town, x: number, z: number, room = 0.1) => t.items.some((o) => { const [w, d] = span(o); return solid(o) && Math.abs(o.x - x) < w / 2 + room && Math.abs(o.z - z) < d / 2 + room; });
/** Nobody and nothing small stays hidden inside furniture. */
function uncover(t: Town) {
  for (const i of [...t.items]) if (kind(i.kind).small && !i.on && covered(t, i.x, i.z)) if (!put(t, i.id, i.x, i.z)) store(t, i.id);
  for (const p of Object.values(t.people)) {
    if (p.seat || !covered(t, p.x, p.z)) continue;
    let far = Infinity, x = p.x, z = 3.4;
    for (let a = LEFT + 0.5; a <= right(t) - 0.3; a += 0.25) for (let b = -Z + 0.5; b <= 3.4; b += 0.25) {
      const f = Math.hypot(a - p.x, b - p.z);
      if (f < far && !covered(t, a, b, 0.2)) { far = f; x = a; z = b; }
    }
    p.x = x; p.z = z;
  }
}
/** Puts a thing at the nearest place where it fits. Says false when there is no room, and then nothing changes. */
export function put(t: Town, id: string, x: number, z: number): boolean {
  const i = itemAt(t, id);
  if (!i) return false;
  const k = kind(i.kind), R = right(t);
  if (k.wall) {
    if (!t.parts.walls) return false;
    const w = k.size[0] / 2 + 0.1;
    const spots: [number, number, number][] = [];
    for (let a = LEFT + w; a <= R - w; a += 0.25) spots.push([0, a, Math.hypot(a - x, -Z - z)]);
    for (let a = -Z + w; a <= Z - w; a += 0.25) spots.push([1, a, Math.hypot(LEFT - x, a - z)]);
    const s = spots.sort((a, b) => a[2] - b[2]).find(([turn, a]) => freeOnWall(t, i, turn, a));
    if (!s) return false;
    i.turn = s[0]; i.x = s[0] ? LEFT : s[1]; i.z = s[0] ? s[1] : -Z;
    return true;
  }
  const [w, d] = span(i);
  const lo = LEFT + w / 2 + 0.1, hi = R - w / 2 - 0.1, back = -Z + d / 2 + 0.1, front = Z - d / 2;
  if (k.small) {
    const was = i.on;
    const below = (more: number) => t.items.find((o) => {
      const top = kind(o.kind).top, [ow, od] = span(o);
      return top && o.id !== id && Math.abs(o.x - x) < ow / 2 + more && Math.abs(o.z - z) < od / 2 + more;
    });
    const under = below(0) ?? below(0.15);
    if (under) {
      const [ow, od] = span(under);
      i.on = under.id;
      const a = Math.max(0, ow / 2 - 0.3), b = Math.max(0, od / 2 - 0.25);
      const s = apart(t, i, x, z, Math.max(lo, under.x - a), Math.min(hi, under.x + a), Math.max(back, under.z - b), Math.min(front, under.z + b));
      if (s) { [i.x, i.z] = s; return true; }
    }
    delete i.on;
    const s = apart(t, i, x, z, lo, hi, back, front);
    if (!s) { if (was) i.on = was; return false; }
    [i.x, i.z] = s;
    return true;
  }
  const px = clamp(snap(x), lo, hi), pz = clamp(snap(z), back, front);
  let best: [number, number] | null = null, far = Infinity;
  if (k.flat || free(t, i, px, pz)) best = [px, pz];
  else for (let a = lo; ; a = Math.min(hi, a + 0.25)) {
    for (let b = back; ; b = Math.min(front, b + 0.25)) {
      const f = Math.hypot(a - x, b - z);
      if (f < far && free(t, i, a, b)) { far = f; best = [a, b]; }
      if (b >= front) break;
    }
    if (a >= hi) break;
  }
  if (!best) return false;
  for (const r of riders(t, id)) { r.x += best[0] - i.x; r.z += best[1] - i.z; }
  [i.x, i.z] = best;
  for (const r of riders(t, id)) if (!put(t, r.id, r.x, r.z)) store(t, r.id);
  uncover(t);
  return true;
}
/** A quarter turn. What stands on it turns too. If it does not fit any more it stays as it was. */
export function turn(t: Town, id: string): boolean {
  const i = itemAt(t, id);
  if (!i || kind(i.kind).wall) return false;
  const was = { ...i }, on = riders(t, id).map((r) => ({ r, x: r.x - i.x, z: r.z - i.z, turn: r.turn }));
  i.turn = (i.turn + 1) % 4;
  for (const o of on) { o.r.x = i.x + o.z; o.r.z = i.z - o.x; o.r.turn = (o.r.turn + 1) % 4; }
  if (put(t, id, i.x, i.z)) return true;
  Object.assign(i, was);
  for (const o of on) { o.r.x = i.x + o.x; o.r.z = i.z + o.z; o.r.turn = o.turn; }
  return false;
}
/** Buys a thing, or takes it back out of the cupboard for free. */
export function get(t: Town, k: KindId, x: number, z: number, asks = KINDS[k].price): Item | 'coins' | 'space' {
  const kept = t.stock[k] ?? 0, price = kept ? 0 : asks;
  if (t.coins < price) return 'coins';
  const i: Item = { id: `i${t.next}`, kind: k, x, z, turn: 0 };
  t.items.push(i);
  if (!put(t, i.id, x, z)) { t.items.pop(); return 'space'; }
  t.next++;
  t.coins -= price;
  if (kept) t.stock[k] = kept - 1;
  return i;
}
/** Back into the cupboard. It stays yours. */
export function store(t: Town, id: string) {
  const i = itemAt(t, id);
  if (!i) return;
  for (const r of riders(t, id)) delete r.on;
  t.items = t.items.filter((o) => o.id !== id);
  t.stock[i.kind] = (t.stock[i.kind] ?? 0) + 1;
  for (const p of Object.values(t.people)) if (p.seat?.[0] === id) { delete p.seat; p.x = clamp(i.x, LEFT + 0.5, right(t) - 0.5); p.z = clamp(i.z + 1, -Z + 0.5, Z - 0.3); }
  uncover(t);
}
export function build(t: Town, p: PartId): boolean {
  if (t.parts[p] || !ready(t, p) || t.coins < PARTS[p].price) return false;
  t.coins -= PARTS[p].price;
  t.parts[p] = true;
  if (p === 'window') for (const i of t.items) if (kind(i.kind).wall && !freeOnWall(t, i, i.turn, i.turn ? i.z : i.x)) if (!put(t, i.id, i.x, i.z)) store(t, i.id);
  return true;
}
/** Where a seat is in the room, and which way it looks. */
export function seat(t: Town, s: [string, number]): { x: number; z: number; y: number; turn: number; lie: boolean } | null {
  const i = itemAt(t, s[0]), e = i && kind(i.kind).seats?.[s[1]];
  if (!i || !e) return null;
  let [x, z] = e;
  for (let k = 0; k < i.turn; k++) [x, z] = [z, -x];
  return { x: i.x + x, z: i.z + z, y: e[2], turn: i.turn, lie: !!e[3] };
}
/** Puts a person down: on a free seat if it is close, or else on the ground. */
export function stand(t: Town, who: PersonId, x: number, z: number) {
  const p = t.people[who];
  delete p.seat;
  let near = 0.75;
  for (const i of t.items) (kind(i.kind).seats ?? []).forEach((_, n) => {
    const s = seat(t, [i.id, n])!, far = Math.hypot(s.x - x, s.z - z);
    const taken = Object.values(t.people).some((o) => o.seat?.[0] === i.id && o.seat[1] === n);
    if (far < near && !taken) { near = far; p.seat = [i.id, n]; }
  });
  p.x = clamp(x, LEFT + 0.5, right(t) - 0.3); p.z = clamp(z, -Z + 0.5, 3.4);
  uncover(t);
}

const num = (n: unknown, or = 0) => (Number.isFinite(Number(n)) ? Number(n) : or);
const hex = (c: unknown, or: string) => (/^#[0-9a-f]{6}$/i.test(String(c)) ? String(c) : or);
/** How many chapters the story has. */
export const LAST = 6;
/** Towns from before the chapters keep every door open, unless nothing has happened there yet. */
function mendChapter(t: Town, chap: unknown) {
  const n = Math.round(Number(chap)); t.chap = Number.isFinite(n) && chap != null ? Math.max(1, Math.min(LAST, n)) : t.jobs || t.coins || t.met.length || t.been.length || t.items.length || Object.keys(t.parts).length ? LAST : 1;
}
/** Mends a save from an older version or a damaged one. Nothing is thrown away if it can be kept. */
export function mend(s: Partial<Town> | undefined): Town {
  const t = newTown();
  if (!s || typeof s !== 'object') return t;
  const whole = (x: unknown, top = 1e6) => Math.max(0, Math.min(top, Math.round(num(x))));
  for (const f of FIELD_IDS) { const p = s.paths?.[f]; t.paths[f] = { n: whole(p?.n), shows: whole(p?.shows), in: t.paths[f].in || !!p?.in, level: whole(p?.level, 3), smooth: p?.smooth ? 1 : 0 }; }
  for (const [k, n] of Object.entries(s.work ?? {})) if (/^[a-z]+$/.test(k)) t.work[k] = whole(n);
  for (const [k, m] of Object.entries(s.life ?? {})) if (k in PEOPLE && m && PEOPLE[k].options[m.pick]) t.life[k] = { pick: m.pick, at: whole(m.at), told: !!m.told };
  t.fame = whole(s.fame); t.trust = whole(s.trust); t.lights = whole(s.lights, 24); t.been = (Array.isArray(s.been) ? s.been : []).filter((b) => (FAR_LANDS as string[]).includes(b)); if (WEATHER.includes(s.weather!)) t.weather = s.weather!;
  t.night = !!s.night; t.fish = [...new Set((Array.isArray(s.fish) ? s.fish : []).filter((f) => f in CATCH))];
  if (s.dream && s.dream in DREAMS) t.dream = s.dream; t.age = Math.max(8, whole(s.age, 72));
  t.coins = Math.max(0, Math.round(num(s.coins))); t.stars = Math.max(0, Math.round(num(s.stars))); t.jobs = Math.max(0, Math.round(num(s.jobs)));
  for (const p of Object.keys(PARTS) as PartId[]) if (s.parts?.[p]) t.parts[p] = true;
  t.wall = hex(s.wall, t.wall); t.floor = hex(s.floor, t.floor);
  t.deco = mendDeco(s.deco);
  t.told = Array.isArray(s.told) ? s.told.map(String) : []; t.out = (['bo', 'nana'] as const).filter((w) => Array.isArray(s.out) && s.out.includes(w));
  for (const k of ['skin', 'hair', 'style', 'top'] as const) if (typeof s.look?.[k] === 'string') t.look[k] = k === 'style' ? s.look[k] : hex(s.look[k], t.look[k]);
  mendLook(t.look, s.look);
  for (const k of Object.keys(KINDS) as KindId[]) { const n = Math.round(num(s.stock?.[k])); if (n > 0) t.stock[k] = n; }
  const seen = new Set<string>();
  // Big things first, so that small ones find what they stand on.
  for (const i of (Array.isArray(s.items) ? [...s.items] : []).filter((i) => i && i.kind in KINDS).sort((a, b) => Number(!!kind(a.kind).small) - Number(!!kind(b.kind).small))) {
    const id = seen.has(i.id) || !/^i\d+$/.test(i.id) ? `i${9000 + seen.size}` : i.id;
    seen.add(id);
    const n: Item = { id, kind: i.kind, x: num(i.x), z: num(i.z), turn: ((Math.round(num(i.turn)) % 4) + 4) % 4 };
    if (i.colour) n.colour = hex(i.colour, '#ffffff');
    if (i.lit) n.lit = true;
    t.items.push(n);
    if (!put(t, id, n.x, n.z)) { t.items.pop(); t.stock[n.kind] = (t.stock[n.kind] ?? 0) + 1; }
  }
  t.next = Math.max(num(s.next, 1), 1, ...t.items.map((i) => Number(i.id.slice(1)) + 1));
  for (const w of ['me', 'bo', 'nana'] as const) {
    const p = s.people?.[w];
    if (!p) continue;
    stand(t, w, num(p.x), num(p.z));
    delete t.people[w].seat;
    if (Array.isArray(p.seat) && seat(t, p.seat) && !Object.values(t.people).some((o) => o.seat?.join() === p.seat!.join())) t.people[w].seat = [p.seat[0], p.seat[1]];
  }
  t.self = mendSelf(s.self); t.lost = whole(s.lost, 99); t.safe = whole(s.safe); mendStudy(t, s); mendBag(t, s);
  mendFate(t, s); mendFans(t, s.fans); t.drops = Math.max(0, Math.round(Number(s.drops) || 0)); for (const k of ['gown', 'tux', 'handbag', 'sequin', 'cape', 'classic', 'sport', 'mini', 'buggy', 'jeep', 'comet', 'limo', 'suv', 'royal', 'night', 'riviera', 'pickup', ...Object.keys(FIRST_DYE)] as WareId[]) { const c = s.dye?.[k]; if (c && /^#[0-9a-f]{6}$/i.test(c)) t.dye[k] = c; }
  mendRich(t, s); mendLife(t, s); mendWalk(t, s); mendChapter(t, s.chap); t.ended = s.ended === true;
  t.alive = mendAlive(s.alive); t.pro = mendPro(s.pro); t.zoo = mendZoo(s.zoo); t.space = mendSpace(s.space); t.mind = mendMind(s.mind); t.strip = mendStrip(s.strip); t.racing = mendRacing(s.racing); t.farm = mendFarm(s.farm); t.globe = mendGlobe(s.globe); t.crime = mendCrime(s.crime); t.estate = mendEstate(t, s.estate); t.street = mendStreet(s.street); mendYear(t, s); t.needs = mendNeeds(t, s.needs); if (Object.hasOwn(UNIFORMS, String(s.guards))) t.guards = s.guards!;
  mendPalace(t, s.palace); t.firms = mendFirms(s.firms); t.politics = mendPolitics(s.politics); t.duty = mendDuty(s.duty); uncover(t);
  return t;
}
