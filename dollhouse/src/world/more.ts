// The other eight places. Most share one floor plan: a table with a bell, shelves above it and a friend beside it.
import type { BinInfo, GameInfo, Place } from './places.ts';
import type { GameId, Hair, Kind, Look, PersonId, PlaceId, Shirt } from './world.ts';

type Things = Place['things'];
const SKIN = [0xfbd9bd, 0xf6c9a4, 0xe8a878, 0xc98556, 0xa5653c, 0x7d4a2e, 0x5a3524];
const look = (skin: number, hair: Hair, hairColor: number, shorts: number, shirt: Shirt): Look => ({ skin: SKIN[skin], hair, hairColor, shorts, shirt });
const ME = look(2, 'short', 0x5a3825, 0x3d8bf2, 'training');
const [NAVY, RED, TEAL, VIOLET, BLUE] = [0x2f3b66, 0xf0503f, 0x12b3a8, 0x7b61e0, 0x3d8bf2];

/** A row of places on a table, filled from left to right. */
const row = (x: number, n: number, gap: number, takes: Kind[], color: number, y = 632, style: 'slots' | 'box' = 'slots', text?: string): BinInfo => ({
  left: x - gap / 2 - 8, right: x + (n - 1) * gap + gap / 2 + 8, top: y - 150, bottom: y + 60, max: n, takes,
  spot: (s) => ({ x: x + s * gap, y }), draw: { style, color, text, n },
});
/** A box where things stand in two rows. */
const box = (mid: number, cols: number, gap: number, takes: Kind[], color: number, text?: string): BinInfo => ({
  left: mid - (cols * gap) / 2 - 8, right: mid + (cols * gap) / 2 + 8, top: 470, bottom: 692, max: cols * 2, takes,
  spot: (s) => ({ x: mid + ((s % cols) - (cols - 1) / 2) * gap, y: s < cols ? 630 : 566 }), draw: { style: 'box', color, text },
});
const line = (ids: [string, Kind][], x: number, gap: number, y: number): Things => ids.map(([id, k], i) => [id, k, x + i * gap, y]);
const many = (prefix: string, kind: Kind, n: number, x: number, gap: number, y: number): Things =>
  Array.from({ length: n }, (_, i) => [`${prefix}${i + 1}`, kind, x + i * gap, y]);

const C1 = 420, C2 = 1390, C3 = 2360;
const shelves = (c: number, low = 440, high = 290) => [{ left: c - 330, right: c + 270, y: low }, { left: c - 330, right: c + 270, y: high }];
const table = (c: number) => ({ left: c - 330, right: c + 300, y: 640 });
const stand = (id: PersonId, c: number, l: Look): [PersonId, number, number, Look] => [id, c + 400, 800, l];
const game = (place: PlaceId, who: PersonId, bins: string[], c: number, style: 'table' | 'button' = 'table'): GameInfo =>
  ({ place, who, bins, bell: { x: c + 250, y: 600, style }, look: c + 60, shot: c - 10 });
const base = { pegs: [], pegY: 0, seats: [] as number[], w: 2960 };
const cs = (l: number[]) => l.map((c) => [c - 330, c + 300] as [number, number]);

const LETTERS = [...'abcdeggklnopprrttul']; // enough for every word in the game
const COLORS = ['red', 'blue', 'yellow', 'green'];
const COINS = ['1', '1', '1', '1', '2', '2', '2', '5', '5', '10'];
const WEIGHTS = ['1', '1', '½', '0.5', '¼', '0.25', '⅕', '0.2', '1/10', '0.1', '0.05'];
const CHANGE = ['5.00', '2.00', '1.00', '1.00', '0.50', '0.20', '0.20', '0.10', '0.05'];
export const TAGS = ['2.50', '2.80', '3.10', '3.40', '3.70', '4.20', '4.60', '5.00'];
const SHAPES = ['triangle', 'pentagon', 'square', 'circle', 'hexagon', 'octagon', 'kite', 'star', 'L-shape'];
/** Does it float in water? */
export const FLOATS: Record<Kind, boolean> = { cork: true, plank: true, ice: true, candle: true, apple: true, stone: false, key: false, coin: false, egg: false };
const CARE = ['sun', 'shade', 'lots', 'little', 'soil', 'sand'];

const v = (names: string[], values: string[]) => Object.fromEntries(names.map((id, i) => [id, { v: values[i] }]));
const ids = (p: string, n: number) => Array.from({ length: n }, (_, i) => `${p}${i + 1}`);
const cell = (r: number, c: number): BinInfo => {
  const x = C1 + 5 + c * 72 + 36, y = 632 - (2 - r) * 72;
  return { left: x - 36, right: x + 36, top: y - 36, bottom: y + 36, max: 1, takes: ['paint'], spot: () => ({ x, y }), draw: { style: 'none', color: 0 } };
};
export const CELLS = Array.from({ length: 9 }, (_, i) => `cell${i}`);

export const MORE: Record<PlaceId, Place> = {
  stadium: {
    ...base, surfaces: [...shelves(C1), table(C1), ...shelves(C2), table(C2), { left: 2080, right: 2560, y: 648 }],
    seats: [2160, 2320, 2480],
    tables: cs([C1, C2]),
    bins: { word: row(C1 - 280, 6, 78, ['letter'], NAVY), sound: box(C2 - 50, 5, 82, ['ball', 'bun', 'banana', 'cap', 'can', 'carrot', 'duck', 'pot', 'pasta', 'plant'], BLUE) },
    games: ['word', 'sound'],
    meta: v(ids('letter', 19), LETTERS),
    things: [
      ...many('letter', 'letter', 10, C1 - 298, 60, 440), ...many('letter', 'letter', 19, C1 - 298 - 600, 60, 290).slice(10),
      ...line([['ball', 'ball'], ['cap', 'cap'], ['pasta', 'pasta'], ['duck', 'duck'], ['bun', 'bun']], C2 - 280, 118, 440),
      ...line([['plant', 'plant'], ['carrot', 'carrot'], ['can', 'can'], ['banana', 'banana'], ['pot', 'pot']], C2 - 280, 118, 290),
      ['trophy', 'trophy', 2700, 900], ['whistle', 'whistle', 2240, 648], ['radio', 'radio', 2060, 920], ['ball2', 'ball', 2400, 930], ['crown', 'crown', 2560, 940], ['horn', 'horn', 1900, 930],
    ],
    people: [['me', 1010, 915, ME], stand('kiko', C1, look(3, 'long', 0x2b2030, RED, 'star')), stand('otto', C2, look(0, 'curls', 0xf2c14e, NAVY, 'stripes'))],
  },
  shop: {
    ...base, surfaces: [...shelves(C1), table(C1), ...shelves(C2), table(C2), ...shelves(C3), table(C3)],
    tables: cs([C1, C2, C3]),
    bins: { socks: row(C1 - 200, 4, 92, ['sock'], VIOLET), boots: row(C2 - 270, 5, 104, ['boot'], TEAL), till: box(C3 - 50, 6, 70, ['coin'], 0xffb52e) },
    games: ['pattern', 'sizes', 'coins'],
    meta: { ...v(ids('sock', 12), [...COLORS.slice(0, 3), ...COLORS.slice(0, 3), ...COLORS.slice(0, 3), ...COLORS.slice(0, 3)]), ...v(ids('boot', 5), ['3', '1', '5', '2', '4']), ...v(ids('coin', 10), COINS) },
    things: [
      ...many('sock', 'sock', 6, C1 - 270, 98, 440), ...many('sock', 'sock', 12, C1 - 270 - 588, 98, 290).slice(6),
      ...many('boot', 'boot', 5, C2 - 270, 116, 440),
      ['cap', 'cap', C2 - 260, 290], ['glasses', 'glasses', C2 - 130, 290], ['crown', 'crown', C2, 290], ['chef', 'chef', C2 + 130, 290],
      ...many('coin', 'coin', 10, C3 - 292, 59, 440), ['teddy', 'teddy', C3 - 200, 290], ['ball', 'ball', C3 - 40, 290], ['trophy', 'trophy', C3 + 130, 290],
    ],
    people: [['me', 1010, 915, ME], stand('mina', C1, look(4, 'bun', 0x2b2030, VIOLET, 'heart')), stand('gus', C2, look(1, 'spikes', 0xff7a45, TEAL, 'bolt')), stand('penny', C3, look(5, 'curls', 0xa8662e, BLUE, 'flower'))],
  },
  home: {
    ...base, w: 2700, surfaces: [{ left: 160, right: 640, y: 640 }, { left: 740, right: 1180, y: 470 }, { left: 740, right: 1180, y: 320 }, { left: 1290, right: 1690, y: 650 }, { left: 1900, right: 2500, y: 640 }],
    seats: [300, 1390, 1580], tables: [[1890, 2510]], paint: true, bins: {}, games: [],
    meta: { fishbowl: { price: 4 }, guitar: { price: 6 }, globe: { price: 8 }, lamp: { price: 5 }, trophy: { price: 10 }, plant: { price: 3 } },
    things: [
      ['roller', 'roller', 800, 900], ['teddy', 'teddy', 560, 640], ['duck', 'duck', 800, 470], ['ball', 'ball', 1230, 930], ['crown', 'crown', 920, 320], ['cap', 'cap', 1080, 320], ['glasses', 'glasses', 1060, 470],
      ['radio', 'radio', 2580, 920], ['cupcake', 'cupcake', 2000, 640], ['teapot', 'teapot', 2110, 640], ['apple', 'apple', 2220, 640], ['bottle', 'bottle', 2320, 640], ['shell', 'shell', 920, 470],
      ['can', 'can', 1750, 925], ['pot', 'pot', 1900, 930],
      ['fishbowl', 'fishbowl', 2430, 640], ['guitar', 'guitar', 700, 800], ['globe', 'globe', 810, 320], ['lamp', 'lamp', 1230, 790], ['trophy', 'trophy', 1150, 470], ['plant', 'plant', 1780, 780],
    ],
    people: [['me', 1000, 880, ME], ['nana', 2180, 880, look(2, 'bun', 0xd9dbe8, VIOLET, 'flower')]],
  },
  market: {
    ...base, world: 'explorer', surfaces: [...shelves(C1), table(C1), ...shelves(C2), table(C2), ...shelves(C3), table(C3)],
    tables: cs([C1, C2, C3]),
    bins: { pan: box(C1 - 50, 6, 74, ['weight'], 0x7f8fb5), purse: box(C2 - 50, 6, 74, ['coin'], 0xc98a2e), tag: row(C3 - 90, 1, 120, ['tag'], TEAL) },
    games: ['weigh', 'change', 'price'],
    meta: { ...v(ids('weight', 11), WEIGHTS), ...v(ids('coin', 9), CHANGE), ...v(ids('tag', 8), TAGS) },
    things: [
      ...many('weight', 'weight', 7, C1 - 285, 88, 440), ...many('weight', 'weight', 11, C1 - 285 - 616, 88, 290).slice(7),
      ['bread', 'bread', C1 + 130, 290], ['cheese', 'cheese', C1 + 215, 290],
      ...many('coin', 'coin', 9, C2 - 290, 66, 440), ['orange', 'orange', C2 - 220, 290], ['carrot', 'carrot', C2 - 80, 290], ['shell', 'shell', C2 + 60, 290], ['compass', 'compass', C2 + 190, 290],
      ...many('tag', 'tag', 4, C3 - 260, 142, 440), ...many('tag', 'tag', 8, C3 - 260 - 568, 142, 290).slice(4),
      ['lantern', 'lantern', 860, 935], ['parrot', 'parrot', 2130, 935],
    ],
    people: [['me', 1985, 915, ME], stand('rafi', C1, look(4, 'short', 0x2b2030, NAVY, 'apron')), stand('odell', C2, look(6, 'tuft', 0x2f9e7e, RED, 'stripes')), stand('vesna', C3, look(0, 'long', 0x7b61e0, NAVY, 'training'))],
  },
  lab: {
    ...base, world: 'explorer', w: 3420, surfaces: [...shelves(C1), table(C1), ...shelves(C2), table(C2), ...shelves(C3), table(C3)],
    tables: cs([C1, C2, C3]),
    bins: {
      floats: box(C1 - 192, 4, 64, Object.keys(FLOATS), BLUE, 'floats'), sinks: box(C1 + 88, 4, 64, Object.keys(FLOATS), 0x8a6a4f, 'sinks'),
      beaker: box(C2 - 50, 6, 60, ['drop'], 0x9fb0cc), potA: row(C3 - 268, 3, 78, ['care'], 0xc96f4a, 632, 'box', 'A'), potB: row(C3 + 14, 3, 78, ['care'], 0x4f967a, 632, 'box', 'B'),
      tank: { left: 2990, right: 3330, top: 380, bottom: 745, max: 5, takes: Object.keys(FLOATS), spot: (s, k) => ({ x: 3030 + s * 65, y: FLOATS[k ?? ''] ? 560 : 716 }), draw: { style: 'none', color: 0 } },
    },
    games: ['float', 'ratio', 'fair'],
    meta: { ...v(ids('drop', 12), [...Array(6).fill('blue'), ...Array(6).fill('yellow')]), ...v(ids('care', 12), CARE.flatMap((c) => [c, c])) },
    things: [
      ...line([['cork', 'cork'], ['stone', 'stone'], ['candle', 'candle'], ['key', 'key'], ['plank', 'plank']], C1 - 270, 122, 440),
      ...line([['coin', 'coin'], ['ice', 'ice'], ['egg', 'egg'], ['apple', 'apple']], C1 - 250, 150, 290),
      ...many('drop', 'drop', 6, C2 - 260, 98, 440), ...many('drop', 'drop', 12, C2 - 260 - 588, 98, 290).slice(6),
      ...many('care', 'care', 6, C3 - 280, 100, 440), ...many('care', 'care', 12, C3 - 280 - 600, 100, 290).slice(6),
      ['glasses', 'glasses', 860, 935], ['compass', 'compass', 2130, 935],
    ],
    people: [['me', 1985, 915, ME], stand('ada', C1, look(5, 'bun', 0x3d8bf2, NAVY, 'bolt')), stand('milo', C2, look(1, 'spikes', 0x2b2030, TEAL, 'training')), stand('wren', C3, look(3, 'long', 0xa8662e, VIOLET, 'flower'))],
  },
  library: {
    ...base, world: 'explorer', w: 3380, fit: 1080,
    surfaces: [...[0, 1, 2, 3, 4].map((i) => ({ left: 70, right: 510, y: 230 + i * 76 })), { left: 560, right: 1130, y: 640 }, ...shelves(1840), table(1840), ...shelves(2800), table(2800)],
    tables: [[560, 1130], ...cs([1840, 2800])],
    bins: {
      story: { left: 570, right: 1010, top: 250, bottom: 700, max: 5, takes: ['card'], spot: (s) => ({ x: 790, y: 364 + s * 66 }), draw: { style: 'none', color: 0 } },
      vivid: row(1840 - 190, 2, 210, ['vivid'], VIOLET), link: row(2800 - 90, 1, 210, ['link'], TEAL),
    },
    games: ['story', 'vivid', 'link'],
    meta: { // words for free play, until a wish brings its own
      ...v(ids('card', 5), ['Once, on a quiet island,', 'a door appeared in a tree.', 'Nobody had a key.', 'So somebody knocked.', 'And somebody knocked back.']),
      ...v(ids('vivid', 8), ['brave', 'giggled', 'sleepy', 'stormed', 'golden', 'tiptoed', 'curious', 'sparkled']), ...v(ids('link', 4), ['and', 'then', 'because', 'but']),
    },
    things: [
      ...[0, 1, 2, 3, 4].map((i): Things[0] => [`card${i + 1}`, 'card', 290, 230 + i * 76]),
      ...many('vivid', 'vivid', 4, 1840 - 258, 152, 440), ...many('vivid', 'vivid', 8, 1840 - 258 - 608, 152, 290).slice(4),
      ...many('link', 'link', 4, 2800 - 258, 152, 440), ['globe', 'globe', 2620, 290], ['compass', 'compass', 2800, 290], ['lantern', 'lantern', 2960, 290],
      ['parrot', 'parrot', 1530, 935], ['glasses', 'glasses', 2420, 930],
    ],
    people: [['me', 1400, 915, ME], ['quill', 1225, 800, look(2, 'curls', 0xd9dbe8, NAVY, 'star')], stand('iggy', 1840, look(6, 'spikes', 0xff6fa3, TEAL, 'bolt')), stand('tess', 2800, look(0, 'bun', 0xa8662e, RED, 'heart'))],
  },
  studio: {
    ...base, world: 'explorer', surfaces: [{ left: C1 - 330, right: C1 + 270, y: 350 }, { left: C1 - 330, right: C1 + 270, y: 230 }, table(C1), ...shelves(C2), table(C2), ...shelves(C3), table(C3)],
    tables: cs([C1, C2, C3]),
    bins: {
      ...Object.fromEntries(CELLS.map((id, i) => [id, cell(Math.floor(i / 3), i % 3)])),
      fits: box(C2 - 192, 4, 66, ['shape'], TEAL, 'no gaps'), gaps: box(C2 + 88, 4, 66, ['shape'], RED, 'gaps'), next: row(C3 - 140, 2, 130, ['num'], VIOLET),
    },
    games: ['mirror', 'tiles', 'rule'],
    meta: { ...v(ids('paint', 16), COLORS.flatMap((c) => [c, c, c, c])), ...v(ids('shape', 9), SHAPES), ...v(ids('num', 8), ['3', '7', '12', '20', '25', '36', '48', '60']) },
    things: [
      ...many('paint', 'paint', 8, C1 - 290, 74, 350), ...many('paint', 'paint', 16, C1 - 290 - 592, 74, 230).slice(8),
      ...many('shape', 'shape', 5, C2 - 270, 122, 440), ...many('shape', 'shape', 9, C2 - 220 - 700, 140, 290).slice(5),
      ...many('num', 'num', 4, C3 - 250, 140, 440), ...many('num', 'num', 8, C3 - 250 - 560, 140, 290).slice(4),
      ['roller', 'roller', 860, 935], ['lamp', 'lamp', 2140, 900],
    ],
    people: [['me', 1985, 915, ME], stand('bex', C1, look(3, 'tuft', 0xf0503f, VIOLET, 'rainbow')), stand('marlo', C2, look(5, 'short', 0x2b2030, TEAL, 'star')), stand('suki', C3, look(1, 'long', 0x2b2030, NAVY, 'stripes'))],
  },
  cabin: {
    ...base, world: 'explorer', w: 2700, surfaces: [{ left: 160, right: 640, y: 640 }, { left: 740, right: 1180, y: 470 }, { left: 740, right: 1180, y: 320 }, { left: 1290, right: 1690, y: 650 }, { left: 1900, right: 2500, y: 640 }],
    seats: [300, 1390, 1580], tables: [[1890, 2510]], paint: true, bins: {}, games: [],
    meta: { telescope: { price: 10 }, fishbowl: { price: 4 }, guitar: { price: 6 }, trophy: { price: 8 }, plant: { price: 3 }, lamp: { price: 5 } },
    things: [
      ['roller', 'roller', 800, 900], ['lantern', 'lantern', 800, 470], ['compass', 'compass', 1060, 470], ['shell', 'shell', 940, 470], ['globe', 'globe', 820, 320], ['parrot', 'parrot', 1080, 320],
      ['radio', 'radio', 2580, 920], ['teapot', 'teapot', 2000, 640], ['bread', 'bread', 2110, 640], ['cheese', 'cheese', 2210, 640], ['bottle', 'bottle', 2310, 640], ['stone', 'stone', 1230, 930], ['glasses', 'glasses', 950, 320],
      ['can', 'can', 1750, 925], ['pot', 'pot', 1900, 930],
      ['telescope', 'telescope', 680, 830], ['fishbowl', 'fishbowl', 2430, 640], ['guitar', 'guitar', 1240, 800], ['trophy', 'trophy', 1150, 470], ['plant', 'plant', 1780, 780], ['lamp', 'lamp', 560, 640],
    ],
    people: [['me', 1000, 880, ME], ['captain', 2180, 880, look(4, 'short', 0xd9dbe8, NAVY, 'stripes')]],
  },
};

export const MORE_GAMES: Record<GameId, GameInfo> = {
  word: game('stadium', 'kiko', ['word'], C1), sound: game('stadium', 'otto', ['sound'], C2),
  pattern: game('shop', 'mina', ['socks'], C1), sizes: game('shop', 'gus', ['boots'], C2), coins: game('shop', 'penny', ['till'], C3),
  weigh: game('market', 'rafi', ['pan'], C1), change: game('market', 'odell', ['purse'], C2), price: game('market', 'vesna', ['tag'], C3),
  float: game('lab', 'ada', ['floats', 'sinks'], C1), ratio: game('lab', 'milo', ['beaker'], C2, 'button'), fair: game('lab', 'wren', ['potA', 'potB'], C3),
  story: { place: 'library', who: 'quill', bins: ['story'], bell: { x: 1080, y: 600, style: 'table' }, look: 590, shot: 800 },
  vivid: game('library', 'iggy', ['vivid'], 1840), link: game('library', 'tess', ['link'], 2800),
  mirror: game('studio', 'bex', CELLS, C1), tiles: game('studio', 'marlo', ['fits', 'gaps'], C2), rule: game('studio', 'suki', ['next'], C3),
};
// These bells sit a little further along, clear of a wide row of places.
MORE_GAMES.word.bell.x = MORE_GAMES.mirror.bell.x = C1 + 268;
MORE_GAMES.float.bell.x = C1 + 268; MORE_GAMES.tiles.bell.x = C2 + 268; MORE_GAMES.fair.bell.x = C3 + 268; MORE_GAMES.sizes.bell.x = C2 + 268;
