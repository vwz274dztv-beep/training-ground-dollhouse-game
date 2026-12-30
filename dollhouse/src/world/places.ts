// What makes each place different: its size, furniture, things, people and games. Numbers only, no drawing.
import type { Bin, GameId, Kind, Look, PersonId, PlaceId, Shirt } from './world.ts';
import { MORE, MORE_GAMES } from './more.ts';

type Spot = (slot: number, v?: string) => { x: number; y: number };
export interface BinInfo { left: number; right: number; top: number; bottom: number; max: number; takes: Kind[]; spot: Spot; draw?: { style: 'slots' | 'box' | 'none'; color: number; text?: string; n?: number } }
export interface GameInfo { place: PlaceId; who: PersonId; bins: Bin[]; bell: { x: number; y: number; style: 'post' | 'table' | 'button' }; look: number; shot: number }
export interface Place {
  w: number;
  fit?: number; // the width one game needs, so a tall screen shows all of it (860 if left out)
  surfaces: { left: number; right: number; y: number }[];
  seats: number[];
  pegs: number[]; pegY: number;
  bins: Record<Bin, BinInfo>;
  games: GameId[];
  /** v is what a thing counts as, price means it is bought with play coins. */
  meta?: Record<string, { v?: string; price?: number }>;
  /** Tables for the shared drawing code: left and right edge. */
  tables?: [number, number][];
  paint?: boolean; // the wall colour can be changed with the roller
  world?: 'explorer';
  things: [string, Kind, number, number, Shirt?][];
  people: [PersonId, number, number, Look][];
}

export const FRUIT: Kind[] = ['orange', 'apple', 'banana'];
/** Which part of the team plate each food belongs to. Treats are fine too, just not for this plate. */
export const FOOD: Partial<Record<Kind, 'veg' | 'grain' | 'strong' | 'treat'>> = {
  apple: 'veg', carrot: 'veg', broccoli: 'veg', berry: 'veg', blueberry: 'veg', banana: 'veg', orange: 'veg',
  bread: 'grain', rice: 'grain', pasta: 'grain', bun: 'grain', egg: 'strong', cheese: 'strong', beans: 'strong', cupcake: 'treat', lolly: 'treat',
};
const FOODS = Object.keys(FOOD) as Kind[];
export const BLENDABLE: Kind[] = ['berry', 'blueberry', 'banana', 'apple', 'carrot', 'orange'];

const ME: Look = { skin: 0xe8a878, hair: 'short', hairColor: 0x5a3825, shorts: 0x3d8bf2, shirt: 'training' };
const crate = (mid: number): Spot => (s) => (s < 4 ? { x: mid - 99 + s * 66, y: 752 } : { x: mid - 66 + (s - 4) * 66, y: 690 });
/** One part of the team plate: two in front, one behind. */
const part = (left: number): BinInfo => ({
  left, right: left + 156, top: 470, bottom: 690, max: 3, takes: FOODS,
  spot: (s) => (s < 2 ? { x: left + 44 + s * 68, y: 628 } : { x: left + 78, y: 578 }),
});
/** One small plate for sharing: buns pile up as 3, 2, 1. */
const dish = (mid: number): BinInfo => ({
  left: mid - 82, right: mid + 82, top: 470, bottom: 690, max: 6, takes: ['bun'],
  spot: (s) => (s < 3 ? { x: mid - 48 + s * 48, y: 628 } : s < 5 ? { x: mid - 24 + (s - 3) * 48, y: 592 } : { x: mid, y: 556 }),
});

const row = (kinds: [string, Kind][], x: number, gap: number, y: number): [string, Kind, number, number][] => kinds.map(([id, k], i) => [id, k, x + i * gap, y]);
const PEG_Y = 470;

export const PLACES: Record<PlaceId, Place> = {
  training: {
    w: 3200, fit: 1010,
    surfaces: [
      { left: 455, right: 815, y: 480 }, { left: 455, right: 815, y: 330 }, // shelves
      { left: 865, right: 1125, y: 478 }, { left: 535, right: 1005, y: 640 }, // window sill, table
      { left: 80, right: 410, y: 650 }, { left: 1290, right: 1580, y: 648 }, // sofa, bench
    ],
    seats: [165, 325, 1365, 1505],
    pegs: [130, 245, 360], pegY: PEG_Y,
    bins: {
      net: { left: 2665, right: 3125, top: 380, bottom: 778, max: 7, takes: ['ball'], spot: (s) => (s < 5 ? { x: 2735 + s * 80, y: 760 } : { x: 2775 + (s - 5) * 80, y: 690 }) },
      red: { left: 1595, right: 1883, top: 500, bottom: 790, max: 7, takes: ['ball'], spot: crate(1740) },
      blue: { left: 1887, right: 2175, top: 500, bottom: 790, max: 7, takes: ['ball'], spot: crate(2030) },
      tray: { left: 545, right: 925, top: 520, bottom: 690, max: 6, takes: FRUIT, spot: (s) => ({ x: 580 + s * 62, y: 634 }) },
    },
    games: ['net', 'crates', 'tray'],
    things: [
      ...Array.from({ length: 7 }, (_, i): [string, Kind, number, number] => [`ball${i + 1}`, 'ball', 2170 + i * 96, i % 2 ? 890 : 935]),
      ['cone1', 'cone', 1650, 915], ['cone2', 'cone', 3120, 915], ['can', 'can', 1240, 880], ['pot', 'pot', 1390, 930],
      ['radio', 'radio', 1830, 925],
      ...FRUIT.flatMap((k, i): [string, Kind, number, number][] => [[`${k}1`, k, 485 + i * 120, 480], [`${k}2`, k, 545 + i * 120, 480]]),
      ['teddy', 'teddy', 245, 650], ['crown', 'crown', 505, 330], ['cap', 'cap', 600, 330], ['glasses', 'glasses', 700, 330], ['duck', 'duck', 780, 330],
      ['bottle', 'bottle', 900, 478], ['whistle', 'whistle', 975, 478],
      ['shirt1', 'shirt', 130, PEG_Y, 'seven'], ['shirt2', 'shirt', 245, PEG_Y, 'star'], ['shirt3', 'shirt', 360, PEG_Y, 'heart'],
    ],
    people: [
      ['me', 300, 900, ME],
      ['tavi', 2490, 840, { skin: 0xb9744a, hair: 'tuft', hairColor: 0x2f9e7e, shorts: 0x3b2a4a, shirt: 'training' }],
      ['juno', 2320, 830, { skin: 0xf6c9a4, hair: 'bun', hairColor: 0xff7a45, shorts: 0x7b61e0, shirt: 'bolt' }],
      ['pim', 1085, 800, { skin: 0x7d4a2e, hair: 'curls', hairColor: 0x2b2030, shorts: 0xf0503f, shirt: 'stripes' }],
    ],
  },
  cafe: {
    w: 3060, fit: 1150,
    surfaces: [
      { left: 45, right: 435, y: 480 }, { left: 45, right: 435, y: 330 }, // kitchen shelves
      { left: 470, right: 1010, y: 640 }, // counter
      { left: 1170, right: 1690, y: 440 }, { left: 1170, right: 1690, y: 290 }, // food shelves
      { left: 1170, right: 1780, y: 640 }, { left: 1990, right: 2560, y: 640 }, // tables
      { left: 2030, right: 2450, y: 430 }, // bun shelf
      { left: 2750, right: 3000, y: 650 }, // sofa
    ],
    seats: [2795, 2955],
    pegs: [], pegY: PEG_Y,
    bins: {
      jar: { left: 575, right: 745, top: 380, bottom: 700, max: 6, takes: BLENDABLE, spot: (s) => ({ x: 632 + (s % 2) * 56, y: 606 - Math.floor(s / 2) * 56 }) },
      veg: part(1186), grain: part(1344), strong: part(1502),
      p1: dish(2080), p2: dish(2250), p3: dish(2420),
    },
    games: ['plate', 'shake', 'share'],
    things: [
      ...row([['berry1', 'berry'], ['berry2', 'berry'], ['berry3', 'berry'], ['blueberry1', 'blueberry'], ['blueberry2', 'blueberry'], ['blueberry3', 'blueberry']], 80, 64, 480),
      ...row([['banana1', 'banana'], ['banana2', 'banana'], ['banana3', 'banana']], 80, 68, 330),
      ['chef', 'chef', 300, 330], ['teapot', 'teapot', 392, 330], ['glass', 'glass', 940, 640],
      ...row([['bread', 'bread'], ['carrot', 'carrot'], ['egg', 'egg'], ['cupcake', 'cupcake'], ['apple', 'apple'], ['rice', 'rice']], 1214, 86, 440),
      ...row([['beans', 'beans'], ['pasta', 'pasta'], ['broccoli', 'broccoli'], ['lolly', 'lolly'], ['cheese', 'cheese'], ['orange', 'orange']], 1214, 86, 290),
      ...row([['bun1', 'bun'], ['bun2', 'bun'], ['bun3', 'bun'], ['bun4', 'bun'], ['bun5', 'bun'], ['bun6', 'bun']], 2065, 70, 430),
      ['radio', 'radio', 2830, 925], ['duck', 'duck', 1120, 930],
    ],
    people: [
      ['me', 330, 900, ME],
      ['beni', 1095, 800, { skin: 0xc98556, hair: 'short', hairColor: 0x2b2030, shorts: 0x3b2a4a, shirt: 'apron' }],
      ['lula', 1880, 800, { skin: 0x5a3524, hair: 'long', hairColor: 0x7b61e0, shorts: 0x12b3a8, shirt: 'flower' }],
      ['dot', 2660, 800, { skin: 0xfbd9bd, hair: 'spikes', hairColor: 0xf2c14e, shorts: 0xf0503f, shirt: 'rainbow' }],
    ],
  },
};
Object.assign(PLACES, MORE);
export const PLACE_IDS = Object.keys(PLACES) as PlaceId[];

export const GAMES: Record<GameId, GameInfo> = {
  net: { place: 'training', who: 'tavi', bins: ['net'], bell: { x: 2595, y: 510, style: 'post' }, look: 2650, shot: 2410 },
  crates: { place: 'training', who: 'juno', bins: ['red', 'blue'], bell: { x: 2230, y: 510, style: 'post' }, look: 2050, shot: 1900 },
  tray: { place: 'training', who: 'pim', bins: ['tray'], bell: { x: 965, y: 600, style: 'table' }, look: 820, shot: 700 },
  plate: { place: 'cafe', who: 'lula', bins: ['veg', 'grain', 'strong'], bell: { x: 1735, y: 600, style: 'table' }, look: 1560, shot: 1480 },
  shake: { place: 'cafe', who: 'beni', bins: ['jar'], bell: { x: 825, y: 600, style: 'button' }, look: 600, shot: 690 },
  share: { place: 'cafe', who: 'dot', bins: ['p1', 'p2', 'p3'], bell: { x: 2530, y: 600, style: 'table' }, look: 2350, shot: 2250 },
  ...MORE_GAMES,
};
