// Where feet can go in the town. No drawing here.
import { free } from './country.ts';
import type { ProjectId } from './deals.ts';
import * as estate from './estate.ts';
import { stands } from './business.ts';
import { inWork } from './politics.ts';
import { blocks, upstairs, wetIn } from './palace.ts';

import { LEFT, right, type Town } from './town.ts';

export type Spot2 = [number, number];
type Rect = [number, number, number, number];
/** Houses that came with the bigger world: shops, the college, the job centre and places to work. Each is the middle of a room. */
export const HOUSES = {
  fight: [104, 31], beauty: [-3, 28], ski: [25, 408],
  books: [88, 408], college: [104, 408], jobs: [136, 408], clothes: [152, 408], food: [168, 408], gadgets: [184, 408], hospital: [200, 408], tower: [216, 408],
  toys: [88, 434], office: [136, 434], eat: [152, 434], fire: [168, 434], bikes: [184, 434], pets: [200, 434], news: [216, 434],
  lux: [400, 408], jewel: [416, 408], cars: [432, 408], hotel: [384, 440], dine: [400, 440], paws: [416, 440], teen: [432, 440],
} as const satisfies Record<string, Spot2>;
export type House = keyof typeof HOUSES;
export const HOUSE_IDS = Object.keys(HOUSES) as House[];
export type Door = House | 'home' | 'bakery' | 'market' | 'post' | 'bank' | 'hall' | 'park' | 'school' | 'film' | 'law' | 'music' | 'sport' | 'arena';
export const DOORS: Record<Door, Spot2> = { home: [0, 4.8], bakery: [17, 4.4], market: [34, 4.4], post: [0, 19.6], bank: [17, 19.6], hall: [34, 19.6], park: [8.5, 17.2], school: [88, 4.4], film: [104, 4.4], law: [88, 19.6], music: [104, 19.6], sport: [88, 35.1], arena: [120, 412.6], ...(Object.fromEntries(HOUSE_IDS.map((h) => [h, [HOUSES[h][0], HOUSES[h][1] + (h === 'fight' || h === 'beauty' ? 4.1 : 4.4)]])) as Record<House, Spot2>) };
export type Land = 'town' | 'north' | 'city' | 'hills' | 'stadium' | 'fair' | 'base' | 'moon' | 'station' | 'track' | 'country' | 'abroad' | 'airport' | 'cabin';
/** Everywhere outside the home town, and the ones built last. */
export type Far = Exclude<Land, 'town'>; export type New = Exclude<Far, 'north' | 'city' | 'hills'>;
export const FAR_LANDS: Far[] = ['north', 'city', 'hills', 'stadium', 'fair', 'base', 'moon', 'station', 'track', 'country', 'abroad', 'airport', 'cabin'], isNew = (l: Land): l is New => l !== 'town' && l !== 'north' && l !== 'city' && l !== 'hills';
type Edge = { x0: number; x1: number; z0: number; z1: number };
/** The home town, a winter land in the north and a big city. Each is an island for feet: you fly between them. */
/** How far the street of friends goes, and the hedge behind it. */
export const WEST = -66, SOUTH = 11.4;
export const LANDS: Record<Land, Edge> = { town: { x0: WEST, x1: 141, z0: -2.6, z1: 45.2 }, north: { x0: -64, x1: 48, z0: 401.5, z1: 446 }, city: { x0: 80, x1: 224, z0: 401.5, z1: 448 }, hills: { x0: 263, x1: 446, z0: 401.5, z1: 519.6 }, stadium: { x0: 500, x1: 576, z0: 401.5, z1: 446 }, fair: { x0: 610, x1: 692, z0: 401.5, z1: 446 }, base: { x0: 736, x1: 806, z0: 401.5, z1: 446 }, moon: { x0: 850, x1: 910, z0: 401.5, z1: 440 }, station: { x0: 950, x1: 986, z0: 404, z1: 433 }, track: { x0: 1008, x1: 1126, z0: 401.5, z1: 477.5 }, country: { x0: 1200, x1: 1560, z0: 404, z1: 640 }, abroad: { x0: 1622, x1: 1682, z0: 404, z1: 440 }, airport: { x0: 1732, x1: 1841.5, z0: 402.4, z1: 424 }, cabin: { x0: 1901.6, x1: 1946.4, z0: 407.5, z1: 409.6 } };
/** The racing track is the widest place: its far bends reach from 986 to 1164, and down to z 304. */
export const landAt = (x: number, z: number): Land => (z < 200 ? 'town' : x < 60 ? 'north' : x < 245 ? 'city' : x < 475 ? 'hills' : x < 593 ? 'stadium' : x < 715 ? 'fair' : x < 828 ? 'base' : x < 930 ? 'moon' : x < 990 && z > 400 ? 'station' : x < 1180 ? 'track' : x < 1595 ? 'country' : x < 1710 ? 'abroad' : x < 1870 ? 'airport' : 'cabin');
/** Where the plane puts you down. */
export const GATES: Record<Land, Spot2> = { town: [126, 4.4], north: [0, 425], city: [120, 425], hills: [357, 431], stadium: [518, 436], fair: [651, 438], base: [754, 437], moon: [880, 415.4], station: [955, 408.4], track: [1056, 470], country: [1242, 446.6], abroad: [1652, 432], airport: [1736, 409], cabin: [1942.6, 408.6] };
export const PLANE: Record<Land, Spot2> = { town: [127, 20], north: [-11, 425.6], city: [109, 425.6], hills: [366, 440], stadium: [510, 441.6], fair: [638, 441.6], base: [746, 441.6], moon: [880, 409], station: [955, 402], track: [1032, 473.6], country: [1216, 450], abroad: [1632, 437], airport: [1806, 391], cabin: [1925, 380] };
/** The bus in the big city. */
export const CITY_STOPS: Record<string, Spot2> = { 'Big square': [120, 420.2], 'Shop street': [160, 420.2], Hospital: [196, 420.2], 'Book corner': [92, 420.2], 'Wheel park': [118, 433.4] };
export const STOPS: Record<string, Spot2> = { 'Home street': [7.6, 5.2], Playground: [57, 5.2], 'School street': [96, 5.2], Airport: [118, 5.2] };
/** The winter land: the tree, the ice, the workshop, the snowman and the reindeer. */
export const NORTH = { tree: [0, 412.5], ice: [-11.5, 414], shop: [11, 404.6], man: [6.4, 419.6], deer: [13, 416.6], cocoa: [-6.4, 405.4] } as const satisfies Record<string, Spot2>;
/** More to do in the snow: a sledge hill, a hot spring, igloos, a hole in the ice with a seal, snowball tins, an ice castle and huskies. */
export const SNOW = { hill: [-50, 419.2], spring: [-41, 432], igloo: [-34, 407], hole: [-18, 437], tins: [34, 424], castle: [39, 412.4], dogs: [12, 436] } as const satisfies Record<string, Spot2>;
/** And in the city: a big wheel, a skate ramp, a wall to paint, a food truck and a pond. */
export const PARK = { wheel: [112, 440.6], ramp: [125, 441], wall: [102, 432.2], truck: [124.5, 433.6], pond: [101, 441.5] } as const satisfies Record<string, Spot2>;
/** Sunset Hills: the villa is one long open floor of six rooms, with a terrace and a pool. */
export const VILLA = { x0: 307, x1: 343, back: 403.2, front: 410.6 }, POOL = { x0: 314, x1: 330, z0: 416.4, z1: 423 };
export const HILLS = { gate: [340, 427.8], vivi: [355, 413], rio: [375, 413], fountain: [366, 420], view: [330, 517], plane: [366, 440] } as const satisfies Record<string, Spot2>;
export const HILL_TREES: Spot2[] = [[306, 424.4], [345, 412.4], [345, 421], [349, 415], [383.6, 414.4], [388, 422], [360, 421.6], [372.4, 424.6], [312, 437], [320, 444], [342, 438], [352, 444], [308, 444], [392, 415], [408, 416], [424, 416], [440, 416], [400, 425.4], [416, 425.4], [432, 425.4], [443, 437], [392, 441], [408, 441], [424, 441]];
export const wet = (t: Town, x: number, z: number) => wetIn(t.palace, x, z);
/** The stadium: the pitch is half as wide and deep as w and d say. */
export const FIELD = { x: 541, z: 414.4, w: 12.4, d: 6.4 }, STAD = { gate: [541, 424.4], nura: [563.4, 412.6], ola: [547.4, 427.4], cups: [569, 412], fans: [528.5, 431] } as const satisfies Record<string, Spot2>;
/** Merrymoon Park. */
export const FAIR = { castle: [651, 411.4], round: [630, 420], whales: [672, 420], train: [618, 408.6], treats: [662.6, 432.6], moony: [643.6, 430], riddle: [676, 431], tree: [651, 422.6], fans: [634, 433.4] } as const satisfies Record<string, Spot2>;
/** The space centre, the Moon and the station. */
export const BASE = { rocket: [786, 414.6], ilse: [759, 411.6], spin: [770.6, 425], dish: [796, 430], pad: [786, 407.4] } as const satisfies Record<string, Spot2>;
export const MOON = { home: [880, 409.6], rover: [872, 419], flag: [891, 417], rocks: [[857, 408], [866, 430], [886, 433], [901, 424], [896, 406]] as Spot2[] } as const;
export const DECK = { x0: 952, x1: 984, z0: 405.4, z1: 410.4, out0: 422, out1: 431.6, fly: [955, 407.6], window: [961, 407.4], plants: [966.4, 407.4], food: [971.4, 407.4], bed: [976, 407.4], lock: [981, 408], hatch: [981, 424.6], panels: [[956, 424.4], [964, 424.4], [972, 424.4]] as Spot2[] } as const;
export const onDeck = (z: number) => z < 416;
/** Where fans meet you. They wait there, behind a rope, and never run after you. */
export const CORNERS: Partial<Record<Land, Spot2[]>> = { town: [[25.6, 11], [45.8, 10.8], [112.6, 11]], city: [[137, 417.6], [180, 418.2]], hills: [[386, 430.6]], stadium: [STAD.fans as unknown as Spot2], fair: [FAIR.fans as unknown as Spot2] };
export const FAR_TRIPS: Record<Far, Record<string, Spot2>> = {
  stadium: { 'The pitch': STAD.gate as unknown as Spot2, 'Nura, your agent': [563.4, 414.2], 'Coach Ola': [547.4, 429], 'Golden cups': [569, 413.6], 'Fan corner': [528.5, 434.4] },
  fair: { 'Moon castle': [651, 412.6], 'Merry-go-round': [630, 425], 'Flying whales': [672, 425], 'Star train': [618, 410], 'Treats': [662.6, 433.8], 'Riddle fox': [676, 432.6] },
  base: { 'The rocket': [786, 416], 'Commander Ilse': [759, 413.4], 'Spin chair': [770.6, 427.6], 'Big ear': [796, 433] },
  moon: { 'Moon lander': [880, 414], 'Moon car': [872, 420.6], Flag: [891, 418.6] },
  track: { 'Racing car': [1061, 467], 'Zadie, the engineer': [1055, 466], 'My racing cups': [1069.5, 465.4] },
  country: { 'The farm': [1284, 463], 'Farm stall': [1290, 449], 'Horse stable': [1269, 504.6], 'Police station': [1354, 460], 'Sun power': [1380, 459], 'Road cafe': [1406, 461], 'Lake pier': [1490, 458], Camp: [1520, 497], 'Lookout tower': [1282, 566], 'Stunt park': [1492, 553], 'Car wash': [1458, 526], Windmills: [1386, 560], 'Film set': [1343, 601.4], 'Quiet beach': [1386, 628] },
  abroad: { Airport: [1652, 433] },
  airport: { 'Way out': [1736, 408.6], 'Big board': [1746, 407], 'Check-in': [1752.5, 408.6], Security: [1765, 411.4], 'Sky Shop': [1776, 408.4], 'Cloud Cafe': [1783, 408.6], Lounge: [1794, 413], 'Play corner': [1776, 418.4], Gates: [1810.5, 408] },
  cabin: { Cockpit: [1945.8, 408.4], 'Business class': [1934.6, 408.3], 'Economy class': [1917.6, 408.3], Kitchen: [1907, 407.9], Washroom: [1902.8, 407.9] },
  station: { 'Big window': [961, 408], 'Space garden': [966.4, 408], Hatch: [981, 408.4] },
  hills: { 'The villa': [340, 428.6], 'Vivi': [357, 414.4], 'Rio': [373.6, 414.4], 'Fountain': [366, 423.2], 'Sunset view': [335, 517], 'Palm Avenue': [351, 474.6], 'Villas for sale': [341, 472.4], 'Sunset Walk': [351, 516.6], 'Star square': [376, 484.4], 'Boulevard': [408, 421], 'Hotel Mile': [282, 465.6], 'My own business': [282, 486.6], 'Grand hotel': [384, 445.6], 'Restaurant Luna': [400, 445.6], 'Animal clothes': [416, 445.6], 'NOVA fashion': [432, 445.6] },
  north: { 'Big tree': [0, 417], 'Santa': [9.3, 407], 'Sledge hill': SNOW.hill, 'Hot spring': [-41, 435.4], Igloos: [-34, 410], 'Ice castle': [39, 413], Huskies: [12, 438], 'Seal hole': [-18, 439] },
  city: { 'Big wheel': [112, 443], 'Skate ramp': [125, 443.4], 'Paint wall': [102, 433], 'Food truck': [124.5, 434.6], Marathon: [131, 428.2] },
};
export const CITY_TREES: Spot2[] = [[97, 436.6], [106, 434.4], [117.6, 435], [106.6, 445], [118.4, 445.6], [131, 446], [95.6, 445.6], [144, 445.4], [160, 445.6], [176, 445.4], [192, 445.6], [208, 445.4], [82, 416], [146, 416.4], [162, 416.4], [178, 416.4], [208, 416.4], [221, 417]];
export const SNOW_TREES: Spot2[] = [[-60, 408], [-58, 424], [-61, 438], [-52, 441], [-44, 412], [-41, 418], [-28, 424], [-27, 434], [-34, 441], [-8, 440], [2, 434], [20, 430], [26, 440], [45, 420], [44, 436], [36, 434], [32, 415.6], [-3, 443.6]];
export const ICE = 3.8;
/** The racing park: where the car stands, the engineer, the garage and the shelf for cups. */
export const RACE = { car: [1061, 464], zadie: [1054.6, 464], garage: [1028, 462], cups: [1069.5, 463] } as const satisfies Record<string, Spot2>;
export const RACE_TREES: [number, number, number][] = [[1012,466,1.4], [1120,470,1.2], [1104,474,1.1], [1016,474.6,1.2], [992.6,451.6,1.3], [983.9,310.9,1.6], [1099.2,375.4,1.3], [983.3,408.9,1.7], [1149.4,384.8,1.3], [1059.4,345.3,1.8], [1056.3,387.2,1.3], [994.9,389.9,1.5], [1067.1,344.8,1.5], [1055.1,396,1.6], [1099,300.1,1.3], [1130.3,416.5,1.4], [1050,377.4,1.3], [1035.3,428.2,1.3], [1094.6,308.9,1.8], [1067.2,417.8,1.4], [978.2,364,1.2], [1172.1,342.2,1.6], [1094.2,436.6,1.7], [1055.3,419.5,1.5], [1152.2,370.3,1.4], [1026.2,351.8,1.1], [1137.8,335.8,1.5], [1095.8,397.7,1.8], [1039.1,405.4,1.2], [1032,393,1.5], [1097.1,416.6,1.6], [988.1,436.1,1.5], [1063,425.5,1.7], [1041.7,314.8,1.3], [990.5,415.9,1.7], [1091.3,301.9,1.4], [1013.9,333.5,1.2], [1095.3,388.4,1.3], [1172.1,321.3,1.3], [995.6,405,1.4], [990,300.1,1.2], [1074.6,309.4,1.9], [1019.7,349.2,1.5], [1008.9,343,1.7], [1021.2,339.6,1.6], [1087.1,430,1.5], [1146.6,377.1,1.2], [1081.7,417.8,1.9], [1099.6,404.7,1.8], [1075.8,433.3,1.9], [1085.4,305.7,1.7], [984.9,445.1,1.1], [986.6,366.6,1.2], [1049.1,424.7,1.5], [1078.3,319.4,1.6], [1030.9,301.5,1.2], [1156.1,441.6,1.8], [1087.8,412.8,1.2], [1160.6,398.8,1.1], [1109.3,404.9,1.5], [1043.4,417,1.8], [1040.1,377.4,1.9], [1026.5,403.6,1.9], [1167.1,398.5,1.6], [1133.4,377.9,1.2], [1147,451.6,1.6], [1164.2,378.7,1.2], [1112.9,423.1,1.2], [997.2,313.2,1.5], [1068,329.1,1.2]];
export const STAD_TREES: Spot2[] = [[504, 424], [506, 410], [513, 404], [517, 416], [573, 418], [571, 436], [556, 440], [540, 443], [522.6, 442], [562, 426]], FAIR_TREES: Spot2[] = [[612, 416], [613, 430], [622, 441], [641, 414.6], [661, 414.6], [684, 414], [688, 428], [682, 441], [668, 440.6], [626, 430]], BASE_TREES: Spot2[] = [[738, 414], [740, 428], [764, 440], [778, 438], [803, 440], [804, 418]];
const FAR: Record<Far, { round: [number, number, number][]; box: Rect[] }> = {
  north: { round: [[...NORTH.tree, 1.5], [...NORTH.man, 0.55], [-17.5, 406, 0.4], [17.6, 411, 0.4], [-17, 421, 0.4], [17.4, 423, 0.4], [3.6, 403, 0.4], [-21, 426, 0.4], [21, 418, 0.4], [SNOW.igloo[0], 404.4, 1.9], [-39.6, 405, 1.6], [...SNOW.spring, 2.3], [...SNOW.hole, 0.9], ...SNOW_TREES.map(([a, b]): [number, number, number] => [a, b, 0.4])], box: [[-26.4, -19.6, 405.8, 410.2], [-26.4, -19.6, 415.8, 420.2], [-55, -45, 400, 417.4], [33.6, 44.4, 400, 411], [9, 15, 432.6, 434.6], [31, 37, 420.6, 421.6], [8, 14, 400, 403.4], [-8.4, -4.4, 402.4, 404.3], [-16.6, -11.4, 400, 403.4], [-16, -6, 424.4, 427]] },
  hills: { round: [[...HILLS.fountain, 2], ...HILL_TREES.map(([a, b]): [number, number, number] => [a, b, 0.3])], box: [[303, 344, 400, 403.4], [351, 363, 400, 410.4], [371, 383, 400, 410.4], [357.4, 374.6, 438.4, 441.6], [328.8, 331.2, 516.4, 517.2], [349.7, 350.3, 428, 428.4], [349.7, 350.3, 433.6, 434],
    [331.2, 332.6, 419, 420.4], [312, 313, 419.4, 420.1], [306.8, 307, 403, 408.6], [343, 343.2, 403, 408.6], [304.9, 337.9, 425.8, 426.6], [342.1, 347.7, 425.8, 426.6], [346.9, 347.7, 402, 426]] },
  stadium: { round: STAD_TREES.map(([a, b]): [number, number, number] => [a, b, 0.4]), box: [[524, 558, 400, 407], [523.4, 527.6, 400, 421.6], [554.4, 558.6, 400, 421.6], [523.4, 538, 421.6, 422.2], [544, 558.6, 421.6, 422.2], [561, 575, 400, 410.4], [501.4, 518.6, 440, 443.2], [525.6, 531.4, 428.8, 429.2], [538.4, 539.2, 422, 422.8], [542.8, 543.6, 422, 422.8]] },
  fair: { round: [[...FAIR.round, 3.7], [...FAIR.whales, 3.4], [...FAIR.tree, 1.6], ...FAIR_TREES.map(([a, b]): [number, number, number] => [a, b, 0.4])], box: [[609, 693, 400, 406.4], [643, 659, 400, 410], [629.4, 646.6, 440, 443.2], [659.6, 665.6, 429, 431.2], [631, 637, 431, 431.4], [646, 647, 434.4, 435.4], [655, 656, 434.4, 435.4]] },
  base: { round: [[...BASE.pad, 4.6], [...BASE.spin, 1.7], [BASE.dish[0], 428, 1.8], ...BASE_TREES.map(([a, b]): [number, number, number] => [a, b, 0.4])], box: [[744, 774, 400, 409.4], [737.4, 754.6, 440, 443.2], [776, 779, 418, 420]] },
  track: { round: RACE_TREES.map(([a, b]): [number, number, number] => [a, b, 0.5]), box: [[1000, 1130, 400, 460.4], [1016.6, 1039.4, 458, 465.4], [1023.4, 1040.6, 472, 475.2], [1058.9, 1063.1, 462.6, 465.6], [1067.2, 1071.8, 462.4, 463.6]] },
  moon: { round: [[880, 409, 2.5], [860, 421, 1], [899, 434, 1.2], [905, 411, 1]], box: [] },
  cabin: { round: [], box: [] }, station: { round: [], box: [] }, country: { round: [], box: [] },
  abroad: { round: [[1636.6, 419.4, 1.6], [1667.6, 419.4, 1.6]], box: [[1600, 1700, 400, 412.6], [1627, 1637, 436.6, 437.8]] },
  airport: { round: [[1748.6, 415.4, 0.6], [1788, 415.4, 0.6], [1802.6, 415.4, 0.6], [1781, 413, 1.2], [1785, 413, 1.2], [1776, 416.2, 0.7]], box: [[1738, 1758.4, 400, 403.9], [1739.6, 1742.4, 400, 406], [1748.2, 1756.8, 400, 406.6], [1757.6, 1761.2, 400, 403.5], [1761.7, 1763.1, 406.6, 412.2], [1766.9, 1767.1, 404, 410.6], [1766.9, 1767.1, 413.4, 417], [1764.4, 1764.8, 409.4, 409.8], [1769, 1772, 400, 406.6], [1773.2, 1778.8, 400, 406.5], [1780.2, 1785.8, 400, 406.6], [1788.3, 1788.5, 401.3, 411.5], [1800.3, 1800.5, 401.3, 411.5], [1788.4, 1792.1, 410.9, 411.5], [1795.9, 1800.4, 410.9, 411.5], [1789.3, 1791.5, 400, 403.5], [1791.8, 1796.6, 400, 404], [1796.8, 1800, 400, 404.6], [1790.3, 1791.6, 406.8, 407.6], [1797, 1799.6, 407, 409], [1792.8, 1793, 412.9, 413.1], [1807.4, 1809.2, 402, 404.7], [1817.4, 1819.2, 402, 404.7], [1827.4, 1829.2, 402, 404.7], [1837.4, 1839.2, 402, 404.7], ...[1810.5, 1821, 1831.5].flatMap((x): Rect[] => [[x - 2.5, x + 2.5, 410.6, 411.5], [x - 2.5, x + 2.5, 414.6, 415.5]])] },
  city: { round: [[111, 418.5, 1.7], [129, 418.5, 1.7], [...PARK.pond, 2.7], ...CITY_TREES.map(([a, b]): [number, number, number] => [a, b, 0.4])], box: [[113, 127, 400, 411.9], [104, 114, 424.4, 427], [106.6, 117.4, 437.6, 439.4], [98.8, 105.2, 430, 431], [122.4, 126.6, 430, 432.4]] },
};
/** Free play, east and south of the houses. */
export const FUN = { slide: [54, 1], swing: [60.5, 1], tramp: [67, 1.6], music: [57, 12], scooter: [71, 11.6], balloon: [66.5, 12.4], barn: [56, 19.6], beds: [55, 26.5], sheep: [63.5, 27.5], fire: [75, 27.5] } as const satisfies Record<string, Spot2>;
export const TRAMP = 1.9, SAND = 37.6, SEA = 43.2;
export const BEDS: Spot2[] = [0, 1, 2, 3, 4, 5].map((i) => [53.4 + (i % 3) * 1.6, 25.4 + Math.floor(i / 3) * 2.2]);
/** Quick ways from the map. */
export const TRIPS: Record<string, Spot2> = { 'Street of friends': [-20, 5.4], Playground: [60.5, 5], Farm: [59.6, 24], 'Farmers market': [31.8, 36.6], Campfire: [75, 30.6], Beach: [22, 39.5], Harbour: [39, 40.6], Airport: [126, 5], Lake: [118.6, 28.6], 'Festival beach': [122, 40.9] };
/** The wooden stage at the beach. */
export const BEACH: Spot2 = [122, 36.1];
/** Boats wait at the harbour. The lighthouse stands on a rock in the sea. */
export const BOATS = { kayak: [34, 42], sail: [39, 42], board: [44, 42] } as const satisfies Record<string, Spot2>;
export type Boat = keyof typeof BOATS;
export const LAKE = { x: 124, z: 30.6, r: 4.4 }, ROCK: Spot2 = [58, 55], WATER: Edge = { x0: -14, x1: 141, z0: 44.4, z1: 66 };
export const FAR_TREES: Spot2[] = [[96, 1.4], [113, 1.6], [81.8, 12.6], [112.6, 14.4], [96.2, 31], [97.6, 24.6], [111.6, 30], [116, 34.4], [112.4, 25], [135, 32], [132, 35.2]];
/** One stroke on the water. The beach and the rock stop a boat softly. */
export function float(x: number, z: number, dx: number, dz: number): Spot2 {
  let a = Math.max(WATER.x0, Math.min(WATER.x1, x + dx)), b = Math.max(WATER.z0, Math.min(WATER.z1, z + dz)); const d = Math.hypot(a - ROCK[0], b - ROCK[1]), r = 3.4;
  if (d < r) { const k = r / Math.max(d, 0.01); a = ROCK[0] + (a - ROCK[0]) * k; b = ROCK[1] + (b - ROCK[1]) * k; }
  return [a, b];
}
/** The wind blows to the east: with it you fly, against it you crawl, across it is good. */
export const wind = (ry: number) => 1.05 + Math.sin(ry) * 0.6;
export const PITCH = { x: 25, z: 28, w: 7, d: 4 }, POND = { x: 8, z: 28, r: 3.2 };
export const TREES: Spot2[] = [[-12.4, 3.6], [42, 3.4], [10.6, 3.6], [-10.5, 12], [44.5, 13], [-8.4, 19], [43, 20.4], [5.8, 12.6], [11.2, 12.6], [-10, 31], [14.6, 32], [4.8, 33.4], [38, 25.5], [41.5, 30.5], [35.5, 32.5], [49.4, 3.2], [73.5, 1.2], [79.5, 3.6], [49.6, 14.4], [79.6, 13], [49.4, 27], [51, 34], [66, 34.6], [70, 22], [74.4, 20.4], [79.4, 22.4], [80.4, 29], [78.6, 34], [70.4, 33.4], [-9, 39.4], [9, 40], [36, 39.2], [50, 40.2], [68, 39.4]];
const BODY = 0.35, SITES: Record<ProjectId, Spot2> = { play: [25.5, 0.4], fountain: [25.5, 15], bees: [8.3, 0.4] };
const ROOMS: [Door, Rect][] = [['bakery', [12.2, 21.8, -9, 3.4]], ['market', [29.2, 38.8, -9, 3.4]], ['post', [-4.8, 4.8, 12.1, 18.9]], ['bank', [12.2, 21.8, 12.1, 18.9]], ['hall', [29.2, 38.8, 12.1, 18.9]], ['school', [83.2, 92.8, -9, 3.4]], ['film', [99.2, 108.8, -9, 3.4]], ['law', [83.2, 92.8, 12.1, 18.9]], ['music', [99.2, 108.8, 12.1, 18.9]], ['sport', [83.2, 92.8, 27.6, 34.4]], ['arena', [113, 127, 400, 411.9]], ...HOUSE_IDS.map((h): [Door, Rect] => { const [x, z] = HOUSES[h]; return [h, [x - 4.8, x + 4.8, z > 400 && z < 410 ? 400 : z - 3.4, z + 3.4]]; })];
/** Houses in the street of friends. Who lives there changes, so the drawing side fills this in. */
export const FRIENDS_AT: Rect[] = [];
const inside = (r: Rect, x: number, z: number, b = 0) => x > r[0] - b && x < r[1] + b && z > r[2] - b && z < r[3] + b;
const house = (t: Town): Rect => [LEFT - 0.6, right(t) + 0.5, -9, 4];
/** The building that stands here, if any. */
export const roomAt = (t: Town, x: number, z: number): Door | null => (inside(house(t), x, z) ? 'home' : ROOMS.find(([, r]) => inside(r, x, z))?.[0] ?? null);

export function open(t: Town, x: number, z: number) {
  const land = landAt(x, z), e = LANDS[land];
  if (!(x >= e.x0 && x <= e.x1 && z >= e.z0 && z <= e.z1)) return false;
  if (land === 'hills' && !t.villa && inside([300, 347.7, 400, 426.2], x, z, BODY)) return false; // somebody else's garden
  if (land === 'hills' && t.villa && t.palace.at && x > 303 && x < 349 && z < 413) return upstairs(t.palace, x, z, BODY);
  if (land === 'hills' && blocks(t.palace, x, z, BODY)) return false;
  if (land === 'country') return free(x, z, BODY);
  if (land === 'hills' && z > 452 && !estate.free(x, z, BODY)) return false;
  if (land === 'hills' && stands(t, x, z, BODY)) return false;
  if (land === 'town' && x < -13.5 && (z > SOUTH || FRIENDS_AT.some((r) => inside(r, x, z, BODY)))) return false; // the hedge behind the street of friends
  if (land === 'station') return x >= DECK.x0 && x <= DECK.x1 && ((z >= DECK.z0 && z <= DECK.z1) || (z >= DECK.out0 && z <= DECK.out1));
  if (land !== 'town') return !FAR[land].round.some(([a, b, r]) => Math.hypot(x - a, z - b) < r + BODY) && !FAR[land].box.some((r) => inside(r, x, z, BODY)) && !ROOMS.some(([, r]) => r[2] > 200 && inside(r, x, z, BODY));
  if (inside([120, 132, -9, 2.6], x, z, BODY) || inside([121.5, 132.5, 18.2, 21.8], x, z, BODY)) return false; // the airport and its plane
  if (inside(house(t), x, z, BODY) || ROOMS.some(([, r]) => inside(r, x, z, BODY))) return false;
  if (z > 32 && z < 37 && (Math.abs(x - 13.2) < 1 + BODY && Math.abs(z - 34.8) < 0.3 + BODY || [17, 20.7, 24.4, 28.1, 31.8].some((s) => inside([s - 1.65, s + 1.65, 32.9, 35.4], x, z, 0.3)))) return false; // the farmers market
  if (inside([7.6, 9.4, 12.3, 12.9], x, z, 0.25)) return false; // the park bench
  if (TREES.some(([a, b]) => Math.hypot(x - a, z - b) < 0.3 + BODY)) return false;
  if (inside([117.2, 126.8, 34.9, 37.4], x, z, BODY)) return false; // the festival stage
  if (Math.hypot(x - 45.5, z - 27.5) < 0.5 || inside([26.4, 28, 38.4, 39], x, z, 0.2)) return false; // hoop, chest
  for (let i = 0; i < 4; i++) if (Math.hypot(x - (5.7 + i * 1.65), z - 13.8) < 0.55) return false;
  if (inside([53.4, 54.6, -1, 4], x, z, 0.25) || inside([52.6, 59.4, 17.8, 21.4], x, z, BODY) || Math.hypot(x - FUN.fire[0], z - FUN.fire[1]) < 0.95) return false; // slide, barn, fire
  if (Math.hypot(x - POND.x, z - POND.z) < POND.r + BODY || Math.hypot(x - LAKE.x, z - LAKE.z) < LAKE.r + BODY) return false;
  if (FAR_TREES.some(([a, b]) => Math.hypot(x - a, z - b) < 0.3 + BODY)) return false;
  if (t.politics.built.length && inWork(t, x, z, BODY)) return false;
  if (t.hall.built.includes('fountain') && Math.hypot(x - SITES.fountain[0], z - SITES.fountain[1]) < 1.55 + BODY) return false;
  if (t.hall.now) { const [a, b] = SITES[t.hall.now]; if (inside([a - 2.5, a + 2.5, b - 2, b + 2], x, z, BODY)) return false; }
  return true;
}
/** One step. Walls are slid along, never stuck to. */
export function step(t: Town, x: number, z: number, dx: number, dz: number): Spot2 {
  if (open(t, x + dx, z + dz)) return [x + dx, z + dz];
  const l = Math.hypot(dx, dz);
  if (Math.abs(dx) > l * 0.3 && open(t, x + dx, z)) return [x + dx, z];
  if (Math.abs(dz) > l * 0.3 && open(t, x, z + dz)) return [x, z + dz];
  // Round things, like trees: turn a little to one side.
  for (const a of [0.5, -0.5, 0.95, -0.95, 1.35, -1.35]) { const c = Math.cos(a), s = Math.sin(a), p: Spot2 = [x + (dx * c - dz * s) * c, z + (dx * s + dz * c) * c]; if (open(t, ...p)) return p; }
  return [x, z];
}
/** The closest place where somebody can stand. */
export function near(t: Town, x: number, z: number): Spot2 {
  for (let r = 0; r < 14; r += 0.4) for (let i = 0; i < 16; i++) { const p: Spot2 = [x + Math.sin(i * 0.3927) * r, z + Math.cos(i * 0.3927) * r]; if (open(t, ...p)) return p; }
  return landAt(x, z) === 'town' ? DOORS.home : GATES[landAt(x, z)];
}
const clear = (t: Town, [a, b]: Spot2, [c, d]: Spot2) => { const n = Math.ceil(Math.hypot(c - a, d - b) / 0.1); for (let i = 1; i < n; i++) { const x = a + ((c - a) * i) / n, z = b + ((d - b) * i) / n; if (!open(t, x, z) || (i > 3 && i < n - 3 && !(open(t, x + 0.1, z) && open(t, x - 0.1, z) && open(t, x, z + 0.1) && open(t, x, z - 0.1)))) return false; } return true; };
/** A way around the houses, as corners to walk to. Empty if there is none. */
export function route(t: Town, from: Spot2, goal: Spot2): Spot2[] {
  const to = open(t, ...goal) ? goal : near(t, ...goal);
  const E = LANDS[landAt(...from)], G = landAt(...from) === 'country' ? 1.6 : 0.6;
  if (landAt(...to) !== landAt(...from)) return [];
  if (clear(t, from, to)) return [to];
  const W = Math.ceil((E.x1 - E.x0) / G) + 1, H = Math.ceil((E.z1 - E.z0) / G) + 1;
  const at = (i: number): Spot2 => [E.x0 + (i % W) * G, E.z0 + Math.floor(i / W) * G];
  /** The nearest grid point that can be reached in a straight line. */
  const snap = (p: Spot2) => { const cx = Math.round((p[0] - E.x0) / G), cz = Math.round((p[1] - E.z0) / G); let best = -1, far = 9; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const x = cx + a, z = cz + b; if (x < 0 || z < 0 || x >= W || z >= H) continue; const i = z * W + x, q = at(i), f = Math.hypot(q[0] - p[0], q[1] - p[1]); if (f < far && open(t, ...q) && clear(t, p, q)) { far = f; best = i; } } return best; };
  const a = snap(from), b = snap(to);
  if (a < 0 || b < 0) return [];
  const came = new Int32Array(W * H).fill(-1), line = [b]; came[b] = b;
  for (let n = 0; n < line.length && came[a] < 0; n++) {
    const i = line[n], x = i % W;
    for (const j of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) if (j >= 0 && j < W * H && came[j] < 0 && open(t, ...at(j))) { came[j] = i; line.push(j); }
  }
  if (came[a] < 0) return [];
  const all: Spot2[] = []; for (let i = a; i !== b; i = came[i]) all.push(at(i)); all.push(at(b), to);
  // Pull the string tight, so that nobody walks in stairs.
  const out: Spot2[] = []; let p = from;
  for (let i = 0; i < all.length;) { let j = i; for (let k = Math.min(all.length - 1, i + 24); k > i; k--) if (clear(t, p, all[k])) { j = k; break; } out.push(all[j]); p = all[j]; i = j + 1; }
  return out;
}
