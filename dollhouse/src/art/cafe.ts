import { Container, Graphics } from 'pixi.js';
import { PLACES } from '../world/places.ts';
import { C, blob, box, curve, deep, line, oval, poly } from './ink.ts';
import { makeBells } from './ground.ts';

const { w: W, surfaces } = PLACES.cafe;
const WALL = 1040; // kitchen on the left, dining on the right

function table(g: Graphics, left: number, right: number, cloth: number) {
  for (const x of [left + 26, right - 44]) box(g, x, 652, 18, 84, C.wood2);
  box(g, left, 634, right - left, 24, C.wood);
  for (let x = left + 6; x < right - 30; x += 40) g.poly([x, 656, x + 38, 656, x + 19, 690]).fill(cloth);
  g.rect(left + 2, 650, right - left - 4, 10).fill(cloth);
}
function shelf(g: Graphics, s: { left: number; right: number; y: number }, c = C.wood) {
  box(g, s.left, s.y - 2, s.right - s.left, 18, c);
  for (const x of [s.left + 26, s.right - 40]) poly(g, [[x, s.y + 16], [x + 14, s.y + 16], [x + 7, s.y + 36]], deep(c, 0.8));
}

/** The Cafe: everything that never moves, painted past the edges. */
export function drawCafe() {
  const room = new Graphics();
  // walls
  room.rect(-800, -1300, WALL + 800, 2010).fill(0xd8f3ee);
  for (let y = 120; y < 700; y += 58) for (let x = -780 + ((y / 58) % 2 | 0) * 40; x < WALL - 10; x += 80) room.roundRect(x, y, 74, 52, 7).fill(((x + y) / 10 | 0) % 7 === 0 ? 0xb9e8df : 0xe9faf7);
  room.rect(WALL, -1300, W - WALL + 1500, 2010).fill(0xffe3ec);
  for (let x = WALL + 20; x < W + 900; x += 90) room.rect(x, 100, 42, 460).fill(0xffd3e0);
  room.rect(WALL, 560, W - WALL + 1500, 146).fill(0x8f78ec);
  for (let x = WALL + 40; x < W + 900; x += 74) line(room, [[x, 566], [x, 700]], 3, 0x7a62dc);
  box(room, WALL, 546, W - WALL + 1400, 16, C.cream, { flat: true });
  // checked floor
  room.rect(-800, 706, W + 2300, 1500).fill(0xfff3da);
  for (let r = 0; r < 14; r++) for (let x = -800 + (r % 2) * 90; x < W + 900; x += 180) room.rect(x, 706 + r * 52, 90, 52).fill(0xffd98a);
  line(room, [[-800, 706], [W + 1000, 706]], 5, 0xd9a950);
  // striped roof edge
  room.rect(-800, -1300, W + 2300, 1390).fill(0x12b3a8);
  for (let x = -800, i = 0; x < W + 900; x += 72, i++) room.circle(x + 36, 88, 36).fill(i % 2 ? C.white : 0x12b3a8);
  // lamps
  for (const x of [250, 740, 1430, 2250, 2875]) {
    line(room, [[x, 100], [x, 150]], 5, 0x5438b8);
    poly(room, [[x - 16, 150], [x + 16, 150], [x + 44, 196], [x - 44, 196]], C.sun);
    room.ellipse(x, 200, 26, 8).fill(0xfff3c4);
  }

  // kitchen: shelves, counter, blender
  shelf(room, surfaces[0]); shelf(room, surfaces[1]);
  box(room, 540, 230, 380, 120, 0x35614f);
  box(room, 540, 230, 380, 120, null, { ink: C.wood, line: 10 });
  for (const [x, c] of [[610, 0xf0405a], [690, 0x5a5fe0], [770, 0xffd95e]] as const) oval(room, x, 290, 24, 24, c, { line: 0 });
  line(room, [[826, 290], [874, 290]], 7, C.white); line(room, [[856, 274], [874, 290], [856, 306]], 7, C.white);
  box(room, 470, 652, 540, 84, 0x3fc4ba);
  for (let x = 480; x < 1000; x += 132) { box(room, x, 668, 120, 56, 0x6fe0d6); room.circle(x + 60, 684, 6).fill(C.white); }
  box(room, 460, 632, 560, 26, C.white, { ink: 0x9fb0cc });
  // stove end with a pan, just for looks
  box(room, 80, 560, 330, 176, 0xeaf0fa, { ink: 0x9fb0cc });
  box(room, 120, 610, 250, 100, 0x55607a);
  room.rect(140, 628, 210, 60).fill(0xffb347).rect(140, 628, 210, 20).fill({ color: 0xffffff, alpha: 0.2 });
  for (let i = 0; i < 4; i++) oval(room, 130 + i * 76, 586, 11, 11, C.coral);
  const jar = new Graphics();
  box(jar, 596, 606, 128, 34, C.violet);
  poly(jar, [[578, 410], [742, 410], [728, 610], [592, 610]], 0xcdf3fb, { alpha: 0.75, ink: 0x7fb9cf });
  jar.poly([590, 424, 606, 424, 612, 596, 602, 596]).fill({ color: 0xffffff, alpha: 0.7 });
  box(jar, 568, 392, 184, 24, C.violet);
  for (const y of [470, 526, 582]) line(jar, [[716, y], [734, y]], 4, 0x7fb9cf);

  // the team plate
  shelf(room, surfaces[3], 0xffb84d); shelf(room, surfaces[4], 0xffb84d);
  table(room, 1170, 1780, C.coral);
  const plate = new Graphics();
  oval(plate, 1423, 624, 258, 22, C.white, { flat: true, ink: 0x9fb0cc });
  for (const [x, c, icon] of [[1186, 0x6fce5b, 'leaf'], [1344, C.sun, 'bolt'], [1502, C.red, 'arm']] as const) {
    plate.roundRect(x + 3, 500, 150, 124, 22).fill({ color: c, alpha: 0.34 });
    box(plate, x + 4, 612, 148, 16, c, { flat: true });
    oval(plate, x + 78, 500, 24, 24, c, { flat: true });
    if (icon === 'leaf') blob(plate, [[x + 66, 512], [x + 66, 494], [x + 90, 486], [x + 88, 506]], C.white, { line: 0 });
    if (icon === 'bolt') plate.poly([x + 82, 484, x + 66, 503, x + 77, 503, x + 73, 517, x + 91, 497, x + 80, 497]).fill(C.white);
    if (icon === 'arm') line(plate, [[x + 68, 490], [x + 66, 508], [x + 88, 508], [x + 90, 498]], 8, C.white);
  }

  // sharing table
  shelf(room, surfaces[7], 0xffb84d);
  table(room, 1990, 2570, 0x12b3a8);
  for (const [i, x] of [2080, 2250, 2420].entries()) oval(plate, x, 628, 80, 12, [C.pink, C.sun, C.mint][i], { flat: true });
  // round window and pictures
  oval(room, 1885, 330, 92, 92, C.white, { flat: true, ink: 0xe3a6ba });
  room.circle(1885, 330, 76).fill(C.sky).ellipse(1885, 372, 66, 32).fill(C.grass).circle(1912, 298, 17).fill(C.sun);
  oval(room, 2250, 300, 58, 58, C.white, { flat: true, ink: 0x9fb0cc });
  line(room, [[2250, 300], [2250, 264]], 6); line(room, [[2250, 300], [2274, 312]], 6);
  box(room, 2745, 270, 260, 180, C.white, { ink: C.wood, line: 10 });
  room.rect(2758, 283, 234, 154).fill(C.violet);
  room.star(2875, 366, 5, 56, 26).fill(C.sun);
  // sofa corner
  box(room, 2762, 530, 226, 130, C.coral); box(room, 2752, 632, 246, 78, 0xff8f77);
  box(room, 2716, 580, 48, 134, C.coral); box(room, 2988, 580, 48, 134, C.coral);
  // plants and wall post
  for (const x of [1955, 2640]) {
    for (const [dx, dy] of [[-26, -56], [0, -84], [26, -56]]) blob(room, [[x, 640], [x + dx - 13, 640 + dy], [x + dx * 1.3, 624 + dy * 1.4], [x + dx + 13, 640 + dy]], 0x4fb65a, { line: 3 });
    poly(room, [[x - 28, 640], [x + 28, 640], [x + 20, 712], [x - 20, 712]], C.sun);
  }
  box(room, WALL - 14, 92, 28, 644, 0x5438b8);
  // rug
  oval(room, 2300, 880, 300, 62, C.pink, { flat: true }); oval(room, 2300, 880, 244, 46, 0xffc4d5, { line: 0, flat: true });
  curve(room, [1075, 150], [1240, 230], [1390, 150], 4, C.wood2);

  const { bells, layer } = makeBells('cafe');
  return { back: [room, jar, plate, layer] as Container[], bells, changed: () => {} };
}
