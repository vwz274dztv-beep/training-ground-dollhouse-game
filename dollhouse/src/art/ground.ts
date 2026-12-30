import { Container, Graphics, Text } from 'pixi.js';
import { GAMES, PLACES } from '../world/places.ts';
import { inBin, type GameId, type PlaceId, type World } from '../world/world.ts';
import { C, blob, box, curve, line, oval, poly } from './ink.ts';

const { w: W, surfaces: SURFACES, pegs: PEGS } = PLACES.training;
const ROOM = 1200; // the clubhouse is left of this, the pitch is right of it

const leg = (g: Graphics, x: number, y: number, h: number) => box(g, x, y, 18, h, C.wood2);

function sofa(g: Graphics) {
  box(g, 92, 530, 306, 130, C.violet);
  box(g, 84, 632, 322, 78, 0x8f78ec);
  line(g, [[245, 640], [245, 690]], 4, 0x6a52c9);
  box(g, 58, 580, 44, 134, C.violet);
  box(g, 388, 580, 44, 134, C.violet);
}

function crate(g: Graphics, left: number, c: number) {
  g.rect(left, 632, 288, 116).fill({ color: c, alpha: 0.28 });
  for (const x of [left, left + 270]) box(g, x, 620, 18, 136, c);
  box(g, left, 744, 288, 20, c);
}

/** The bells (or the go button) that count things and finish a wish. */
export function makeBells(place: PlaceId) {
  const bells = {} as Record<GameId, Container>;
  const layer = new Container();
  for (const id of PLACES[place].games) {
    const { x, y, style } = GAMES[id].bell;
    const small = style !== 'post';
    const post = new Graphics();
    if (small) box(post, x - 28, y + 24, 56, 14, style === 'button' ? C.violet : C.wood2);
    else { box(post, x - 9, y - 66, 18, 296, C.wood2); box(post, x - 48, y - 76, 96, 18, C.wood); }
    const bell = new Container();
    const b = new Graphics();
    if (style === 'button') {
      oval(b, 0, 40, 38, 34, 0x4fc95a);
      b.poly([-10, 24, 18, 40, -10, 56]).fill(C.white);
    } else {
      if (!small) oval(b, 0, 66, 10, 10, C.coral);
      blob(b, [[-14, 6], [0, 0], [14, 6], [25, 38], [40, 58], [0, 64], [-40, 58], [-25, 38]], C.sun);
      b.ellipse(-12, 26, 5, 14).fill({ color: 0xffffff, alpha: 0.5 });
      if (small) b.circle(0, 0, 8).fill(C.coral);
    }
    bell.addChild(b);
    bell.scale.set(small ? 0.85 : 1);
    bell.position.set(x, y - (small ? 28 : 58));
    bells[id] = bell;
    layer.addChild(post, bell);
  }
  return { bells, layer };
}

/** Everything that never moves. It is painted past the edges so any iPad shape is filled. */
export function drawGround() {
  // ---- outside
  const far = new Graphics();
  far.rect(-800, -1200, W + 1600, 1700).fill(C.mint);
  far.rect(-800, 200, W + 1600, 220).fill({ color: 0xffffff, alpha: 0.22 });
  far.rect(-800, 360, W + 1600, 320).fill({ color: 0xffffff, alpha: 0.25 });
  far.circle(1640, 190, 100).fill({ color: C.sun, alpha: 0.3 }).circle(1640, 190, 72).fill(C.sun);
  for (const [x, y, s] of [[1400, 120, 1], [1960, 100, 1.2], [2360, 200, 0.9], [2780, 110, 1.2], [3080, 220, 0.8], [1300, -130, 1], [2100, -190, 1.2], [700, -150, 1.1], [2800, -160, 1]]) {
    far.circle(x - 50 * s, y, 34 * s).circle(x, y - 18 * s, 46 * s).circle(x + 54 * s, y, 32 * s).roundRect(x - 84 * s, y - 4 * s, 170 * s, 38 * s, 19 * s).fill(C.white);
  }
  blob(far, [[1000, 760], [1300, 480], [1700, 430], [2100, 520], [2500, 420], [2900, 500], [3400, 430], [3900, 760]], 0x7fd3a4, { line: 0 });
  // little stand full of flags and seats
  box(far, 1610, 392, 560, 250, 0xdfe7f5);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 11; i++) far.roundRect(1628 + i * 49, 470 + r * 54, 38, 36, 9).fill([C.coral, C.sun, C.blue][(i + r) % 3]);
  poly(far, [[1580, 392], [2200, 392], [2170, 336], [1610, 336]], C.blue);
  for (let i = 0; i < 5; i++) {
    const x = 1630 + i * 126;
    line(far, [[x, 336], [x, 268]], 6, C.wood2);
    poly(far, [[x, 268], [x + 54, 284], [x, 302]], [C.red, C.sun, C.violet, C.pink, C.teal][i], { line: 3 });
  }
  for (const [x, s] of [[1255, 1.1], [2290, 1.2], [2440, 0.9], [2560, 1.15], [3170, 1.3], [3330, 1]]) {
    box(far, x - 11, 660 - 90 * s, 22, 80 * s, C.wood2);
    for (const [dx, dy, r] of [[-34, -120, 42], [34, -122, 42], [0, -168, 50]]) far.circle(x + dx * s, 640 + dy * s, r * s).fill(0x4fb65a);
    far.circle(x - 14 * s, 640 - 182 * s, 18 * s).fill({ color: 0xffffff, alpha: 0.18 });
  }
  for (let x = 1210; x < W + 500; x += 62) { box(far, x, 588, 40, 76, C.white, { line: 3 }); }
  box(far, 1200, 606, W - 700, 14, C.white, { line: 3 });
  far.rect(ROOM, 655, W + 600, 1400).fill(C.grass);
  for (let i = 0; i < 18; i += 2) {
    const x = ROOM + i * 150;
    far.poly([x, 655, x + 150, 655, x + 190, 2000, x - 20, 2000]).fill(C.grass2);
  }
  line(far, [[ROOM, 655], [W + 600, 655]], 4, 0x5aa83a);
  curve(far, [2590, 805], [2900, 862], [3230, 805], 9, C.white);
  line(far, [[ROOM + 60, 968], [W + 400, 968]], 9, C.white);
  for (const [x, y] of [[1480, 800], [1260, 960], [1700, 850], [1960, 860], [2140, 830], [2950, 890], [3060, 960], [2420, 985], [1900, 990]]) {
    line(far, [[x - 10, y - 14], [x - 4, y], [x, y - 20], [x + 5, y], [x + 12, y - 13]], 4, 0x5aa83a);
    if (x % 100 === 60) far.circle(x + 22, y - 12, 6).fill(C.white).circle(x + 22, y - 12, 2.5).fill(C.sun);
  }

  // ---- clubhouse
  const room = new Graphics();
  room.rect(-800, 96, ROOM + 800, 610).fill(0xffe1b0);
  for (let x = -760; x < ROOM; x += 80) room.rect(x, 96, 38, 610).fill(0xffd99c);
  room.rect(-800, 560, ROOM + 800, 146).fill(0xff9f7a);
  for (let x = -790; x < ROOM; x += 70) line(room, [[x, 566], [x, 700]], 3, 0xe98660);
  box(room, -800, 548, ROOM + 800, 16, C.cream, { flat: true });
  room.rect(-800, 706, ROOM + 800, 1400).fill(0xe0a062);
  for (let y = 740, i = 0; y < 1300; y += 46, i++) {
    line(room, [[-800, y], [ROOM, y]], 3, 0xc98748);
    for (let x = -700 + (i % 2) * 130; x < ROOM; x += 260) line(room, [[x, y], [x, y + 46]], 3, 0xc98748);
  }
  line(room, [[-800, 706], [ROOM, 706]], 5, 0xc98748);
  oval(room, 690, 868, 330, 74, C.teal, { flat: true });
  oval(room, 690, 868, 280, 56, 0x6fe0d6, { line: 0, flat: true });
  oval(room, 690, 868, 215, 38, C.teal, { line: 0, flat: true });
  // roof and flags
  poly(room, [[-900, 100], [ROOM + 60, 100], [ROOM - 20, -40], [-900, -40]], C.coral);
  for (let x = -860; x < ROOM + 40; x += 64) room.circle(x + 30, 102, 32).fill(x % 128 === 36 || x % 128 === -92 ? C.white : C.coral);
  curve(room, [30, 150], [240, 226], [450, 150], 4, C.wood2);
  for (let i = 0; i < 6; i++) { const x = 66 + i * 62, y = 164 + Math.sin(((i + 0.5) / 6) * Math.PI) * 24; poly(room, [[x, y], [x + 40, y], [x + 20, y + 40]], [C.blue, C.sun, C.red, C.violet, C.teal, C.pink][i], { line: 3 }); }
  // shirt rail
  line(room, [[70, 334], [420, 334]], 12, C.wood);
  for (const x of PEGS) { line(room, [[x, 336], [x, 350]], 5, C.wood2); }
  for (const x of [70, 420]) oval(room, x, 334, 11, 11, C.sun);
  sofa(room);
  // shelves
  for (const s of SURFACES.slice(0, 2)) {
    box(room, s.left, s.y - 2, s.right - s.left, 18, C.wood);
    for (const x of [s.left + 26, s.right - 40]) poly(room, [[x, s.y + 16], [x + 14, s.y + 16], [x + 7, s.y + 36]], C.wood2);
  }
  // window
  box(room, 870, 196, 250, 270, C.white);
  room.rect(886, 212, 218, 238).fill(C.sky);
  room.circle(1060, 262, 24).fill(C.sun);
  room.poly([886, 450, 886, 398, 950, 370, 1020, 402, 1104, 376, 1104, 450]).fill(C.grass);
  box(room, 989, 206, 12, 250, C.white, { flat: true });
  box(room, 880, 326, 230, 12, C.white, { flat: true });
  box(room, 855, 464, 280, 18, C.wood);
  for (const [a, b] of [[862, 910], [1080, 1128]]) box(room, a, 178, b - a, 200, C.pink);
  // table
  for (const x of [560, 960]) leg(room, x, 652, 84);
  box(room, 535, 634, 470, 24, C.wood);
  box(room, 545, 628, 380, 12, C.white);
  // door post
  box(room, ROOM - 22, 96, 28, 640, C.wood2);

  // ---- pitch furniture
  const pitch = new Graphics();
  leg(pitch, 1312, 655, 76); leg(pitch, 1540, 655, 76);
  box(pitch, 1290, 580, 290, 26, C.wood);
  line(pitch, [[1322, 606], [1322, 646]], 8, C.wood2); line(pitch, [[1550, 606], [1550, 646]], 8, C.wood2);
  box(pitch, 1284, 640, 302, 24, C.wood);
  crate(pitch, 1595, C.red);
  crate(pitch, 1887, C.blue);
  leg(pitch, 1876, 560, 180);
  box(pitch, 1735, 450, 300, 116, 0x35614f);
  box(pitch, 1735, 450, 300, 116, null, { ink: C.wood, line: 10 });
  const l = 2665, r = 3125, t = 380;
  pitch.poly([l, t, r, t, r - 34, 700, l + 34, 700]).fill({ color: C.white, alpha: 0.42 });
  for (let i = 0; i <= 11; i++) line(pitch, [[l + ((r - l) * i) / 11, t], [l + 34 + ((r - l - 68) * i) / 11, 700]], 3, 0xffffff, 0.75);
  for (let i = 1; i <= 8; i++) line(pitch, [[l + 34 * (i / 8), t + 40 * i], [r - 34 * (i / 8), t + 40 * i]], 3, 0xffffff, 0.75);
  line(pitch, [[l + 34, 700], [l, 738]], 6, 0xc9d3e6); line(pitch, [[r - 34, 700], [r, 738]], 6, 0xc9d3e6);
  box(pitch, l - 11, t, 22, 360, C.white, { ink: 0x9fb0cc }); box(pitch, r - 11, t, 22, 360, C.white, { ink: 0x9fb0cc });
  box(pitch, l - 16, t - 14, r - l + 32, 25, C.white, { ink: 0x9fb0cc });

  const { bells, layer } = makeBells('training');
  const sum = new Text({ text: '', style: { fontFamily: ['ui-rounded', 'Arial Rounded MT Bold', 'sans-serif'], fontWeight: '900', fontSize: 64, fill: C.white } });
  sum.anchor.set(0.5);
  sum.position.set(1885, 508);
  /** The chalk board turns the balls in the boxes into a sum. */
  const changed = (w: World) => {
    const a = inBin(w, 'red').length, b = inBin(w, 'blue').length;
    sum.text = a + b ? `${a} + ${b}` : '? + ?';
  };
  return { back: [far, room, pitch, layer, sum] as Container[], bells, changed };
}
