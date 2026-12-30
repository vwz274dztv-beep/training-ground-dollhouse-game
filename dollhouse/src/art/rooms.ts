import { Container, Graphics, Text } from 'pixi.js';
import { CELLS } from '../world/more.ts';
import { PLACES } from '../world/places.ts';
import { inBin, value, type PlaceId, type World } from '../world/world.ts';
import type { Round } from '../learning/games.ts';
import { makeBells } from './ground.ts';
import { C, blob, box, curve, deep, line, oval, poly } from './ink.ts';
import { PAINT } from './props.ts';
import { FONT } from './toy.ts';

export const WALLS = [0xffe0c2, 0xcdeee9, 0xd9d2ff, 0xffd3e0, 0xfff0b8, 0xcfe6ff, 0xd8f0c0, 0x5a4a8c];
const C1 = 420, C2 = 1390, C3 = 2360;
const label = (text: string, x: number, y: number, size: number, fill: number) => {
  const t = new Text({ text, resolution: 2, anchor: 0.5, style: { fontFamily: FONT, fontWeight: '800', fontSize: size, fill } });
  t.position.set(x, y);
  return t;
};

function shelf(g: Graphics, s: { left: number; right: number; y: number }, c: number) {
  box(g, s.left, s.y - 2, s.right - s.left, 18, c);
  for (const x of [s.left + 26, s.right - 40]) poly(g, [[x, s.y + 16], [x + 14, s.y + 16], [x + 7, s.y + 36]], deep(c, 0.8));
}
function table(g: Graphics, left: number, right: number, top: number, cloth: number) {
  for (const x of [left + 26, right - 44]) box(g, x, 652, 18, 84, deep(top, 0.8));
  box(g, left, 634, right - left, 24, top);
  g.rect(left + 3, 656, right - left - 6, 12).fill(cloth);
  for (let x = left + 3; x < right - 24; x += 44) g.poly([x, 668, x + 40, 668, x + 20, 690]).fill(cloth);
}
function floor(g: Graphics, W: number, a: number, b: number, boards = false) {
  g.rect(-800, 706, W + 2300, 1500).fill(a);
  if (boards) for (let r = 0; r < 14; r++) { line(g, [[-800, 750 + r * 50], [W + 1000, 750 + r * 50]], 3, b); for (let x = -760 + (r % 3) * 130; x < W + 900; x += 390) line(g, [[x, 700 + r * 50], [x, 750 + r * 50]], 3, b); }
  else for (let r = 0; r < 14; r++) for (let x = -800 + (r % 2) * 90; x < W + 900; x += 180) g.rect(x, 706 + r * 52, 90, 52).fill(b);
  line(g, [[-800, 706], [W + 1000, 706]], 5, deep(b, 0.8));
}
function windowAt(g: Graphics, x: number, y: number, w: number, h: number, frame: number, view: (g: Graphics) => void) {
  box(g, x - 10, y - 10, w + 20, h + 20, frame, { flat: true });
  g.rect(x, y, w, h).fill(C.sky);
  view(g);
  line(g, [[x + w / 2, y], [x + w / 2, y + h]], 8, frame); box(g, x - 20, y + h + 4, w + 40, 16, frame);
}
const sea = (x: number, y: number, w: number, h: number) => (g: Graphics) => {
  g.rect(x, y + h * 0.55, w, h * 0.45).fill(0x2f9fc4).poly([x + w * 0.56, y + h * 0.56, x + w * 0.62, y + h * 0.46, x + w * 0.7, y + h * 0.42, x + w * 0.8, y + h * 0.43, x + w * 0.88, y + h * 0.48, x + w * 0.94, y + h * 0.56]).fill(0x4fae7c).circle(x + w * 0.25, y + h * 0.25, h * 0.11).fill(C.sun);
  for (let i = 0; i < 4; i++) line(g, [[x + w * (0.1 + i * 0.2), y + h * (0.7 + (i % 2) * 0.12)], [x + w * (0.2 + i * 0.2), y + h * (0.7 + (i % 2) * 0.12)]], 3, 0x8fd8ea);
};
function lamps(g: Graphics, xs: number[], c: number) {
  for (const x of xs) { line(g, [[x, 96], [x, 140]], 5, C.ink); poly(g, [[x - 14, 140], [x + 14, 140], [x + 40, 180], [x - 40, 180]], c); g.ellipse(x, 183, 24, 7).fill(0xfff3c4); }
}
function palm(g: Graphics, x: number, y: number) {
  curve(g, [x, y], [x + 26, y - 120], [x + 4, y - 230], 20, C.wood2);
  for (const [dx, dy] of [[-96, 14], [96, 14], [-70, -44], [70, -44], [0, -74]]) blob(g, [[x + 4, y - 230], [x + dx * 0.6, y - 246 + dy], [x + dx, y - 210 + dy], [x + dx * 0.5, y - 220 + dy * 0.7]], 0x3fa860, { line: 3 });
}
/** Couch with room for two. */
function sofa(g: Graphics, left: number, right: number, c: number) {
  box(g, left + 12, 530, right - left - 24, 130, c); box(g, left, 632, right - left, 78, deep(c, 1.12));
  box(g, left - 36, 580, 48, 134, c); box(g, right - 12, 580, 48, 134, c);
}

const W = (p: PlaceId) => PLACES[p].w;

/** What makes each place look like itself. Shelves, tables and game places are added on top. */
const PAINTERS: Record<string, { wood: number; cloth: number[]; paint: (g: Graphics) => void }> = {
  stadium: { wood: 0xffb84d, cloth: [C.blue, C.red], paint(g) {
    const w = W('stadium');
    g.rect(-800, -1300, w + 2300, 2100).fill(0x5fc3ea);
    for (const [x, y] of [[180, 60], [1050, 90], [2250, 55], [2790, 110]]) g.ellipse(x, y, 80, 24).ellipse(x + 40, y - 18, 48, 26).fill({ color: 0xffffff, alpha: 0.8 });
    for (let r = 0; r < 6; r++) {
      box(g, -800, 200 + r * 78, w + 2300, 82, r % 2 ? 0x8f7bea : 0x7b61e0, { flat: true, line: 0 });
      for (let i = 0, x = -780 + (r % 2) * 32; x < w + 900; x += 64, i++) {
        if ((i * 7 + r * 3) % 9 === 0) continue;
        const c = [C.coral, C.sun, C.teal, C.pink, C.blue, C.white][(i * 5 + r * 2) % 6];
        g.roundRect(x - 19, 238 + r * 78, 38, 44, 14).fill({ color: c, alpha: 0.75 }).circle(x, 226 + r * 78, 15).fill([0xe8b088, 0xa5653c, 0xf6c9a4, 0x7d4a2e][(i * 3 + r) % 4]);
      }
    }
    box(g, -800, 640, w + 2300, 68, C.white, { flat: true, line: 0 });
    for (let x = -780, i = 0; x < w + 900; x += 250, i++) { box(g, x, 648, 236, 52, [C.coral, C.teal, C.sun][((i % 3) + 3) % 3], { flat: true }); g.star(x + 118, 674, 5, 17, 8).fill(C.white); }
    g.rect(-800, 706, w + 2300, 1500).fill(C.grass);
    for (let x = -800; x < w + 900; x += 280) g.rect(x, 706, 140, 1500).fill(C.grass2);
    line(g, [[-800, 720], [w + 1000, 720]], 7, C.white); oval(g, 2300, 1000, 260, 110, null, { ink: C.white, line: 7 });
    for (const x of [900, 1900, 2860]) { box(g, x - 9, -60, 18, 700, 0xc9d3e6, { flat: true }); box(g, x - 80, 14, 160, 78, 0x55607a); for (let i = 0; i < 6; i++) oval(g, x - 50 + (i % 3) * 50, 36 + (i > 2 ? 36 : 0), 15, 15, 0xfff3c4, { flat: true, line: 2 }); }
    box(g, 2080, 640, 480, 26, C.coral); for (const x of [2110, 2500]) box(g, x, 664, 24, 72, deep(C.coral, 0.8));
  } },
  shop: { wood: C.sun, cloth: [C.violet, C.teal, C.coral], paint(g) {
    const w = W('shop');
    g.rect(-800, -1300, w + 2300, 2010).fill(0xffd9e6);
    for (let x = -800; x < w + 900; x += 120) g.rect(x, 90, 60, 616).fill(0xffe8f0);
    g.rect(-800, 580, w + 2300, 126).fill(0x12b3a8);
    for (let x = -760; x < w + 900; x += 90) g.circle(x, 642, 10).fill(0x6fe0d6);
    floor(g, w, 0xe9e2ff, 0xd3c8ff);
    g.rect(-800, -1300, w + 2300, 1390).fill(C.violet);
    for (let x = -800, i = 0; x < w + 900; x += 80, i++) g.circle(x + 40, 88, 40).fill(i % 2 ? C.white : C.violet);
    lamps(g, [230, 640, 1200, 1600, 2180, 2600], C.sun);
    for (const x of [960, 1935, 2850]) { box(g, x - 62, 250, 124, 300, C.wood); g.roundRect(x - 48, 264, 96, 272, 20).fill(0xd6f3fb).poly([x - 34, 300, x + 6, 270, x + 22, 270, x - 34, 330]).fill({ color: 0xffffff, alpha: 0.8 }); }
  } },
  market: { wood: C.wood, cloth: [C.coral, 0x12b3a8, C.violet], paint(g) {
    const w = W('market');
    g.rect(-800, -1300, w + 2300, 1800).fill(0xffd9a0).rect(-800, 260, w + 2300, 200).fill(0xffb98a);
    g.circle(1900, 330, 90).fill(0xfff0b8);
    g.rect(-800, 420, w + 2300, 300).fill(0x2a8fb0);
    for (let i = 0; i < 60; i++) line(g, [[-700 + i * 72, 470 + (i * 53) % 190], [-640 + i * 72, 470 + (i * 53) % 190]], 4, 0x6cc4d8);
    for (const x of [930, 1960, 2860]) { poly(g, [[x - 80, 500], [x + 80, 500], [x + 50, 545], [x - 50, 545]], C.wood2); line(g, [[x, 500], [x, 330]], 7, C.wood2); poly(g, [[x + 8, 340], [x + 8, 480], [x + 86, 480]], C.cream); poly(g, [[x - 8, 370], [x - 8, 480], [x - 60, 480]], C.coral); }
    for (const x of [-60, 1905, 2900]) palm(g, x, 700);
    floor(g, w, 0xe2b06f, 0xc08a4c, true);
    for (const [i, c] of [C1, C2, C3].entries()) {
      for (const x of [c - 352, c + 296]) box(g, x, 120, 20, 600, C.wood2);
      const col = [C.coral, 0x12b3a8, C.violet][i];
      for (let k = 0; k < 9; k++) { const x = c - 370 + k * 78; g.poly([x + 12, 60, x + 78, 60, x + 78, 150, x, 150]).fill(k % 2 ? C.cream : col).circle(x + 39, 150, 39).fill(k % 2 ? C.cream : col); }
      line(g, [[c - 360, 60], [c + 332, 60]], 7, deep(col));
    }
  } },
  lab: { wood: 0x9fb0cc, cloth: [0x12b3a8, C.violet, 0x58b845], paint(g) {
    const w = W('lab');
    g.rect(-800, -1300, w + 2300, 2010).fill(0x24546b);
    for (let x = -780; x < w + 900; x += 160) for (let y = 110; y < 700; y += 150) box(g, x, y, 150, 140, 0x2c6480, { flat: true, line: 2 });
    floor(g, w, 0xbfd4dc, 0xa7c2cd);
    for (const [y, c] of [[100, 0xffb347], [128, 0x12b3a8]]) { line(g, [[-800, y], [w + 900, y]], 16, c); for (let x = -700; x < w + 900; x += 340) box(g, x, y - 13, 24, 26, deep(c), { flat: true }); }
    for (const x of [935, 1905]) windowAt(g, x - 80, 250, 160, 200, 0x9fb0cc, (h) => { h.poly([x - 80, 450, x - 14, 320, x + 14, 320, x + 80, 450]).fill(0x5b4a6b).poly([x - 14, 320, x + 14, 320, x + 26, 350, x, 340, x - 24, 352]).fill(C.coral); });
    // the testing pool
    box(g, 2968, 740, 384, 30, 0x55607a); box(g, 2980, 400, 360, 344, 0xcdf3fb, { alpha: 0.35, ink: 0x9fd8ea, flat: true, line: 7 });
    g.rect(2986, 540, 348, 200).fill({ color: 0x3aa7d8, alpha: 0.55 });
    for (let x = 2996; x < 3320; x += 56) curve(g, [x, 541], [x + 14, 530], [x + 28, 541], 5, 0xbfeaf7);
    for (const [x, y] of [[3010, 640], [3300, 690], [3180, 610]]) g.circle(x, y, 6).fill({ color: 0xffffff, alpha: 0.6 });
  } },
  library: { wood: C.wood2, cloth: [0x12b3a8, C.violet, C.coral], paint(g) {
    const w = W('library');
    g.rect(-800, -1300, w + 2300, 2010).fill(0x3f5f5a);
    const wall = [C.coral, C.sun, 0x6fb7c9, C.pink, 0x8f7bea, 0xe8dcc8, 0x58a878];
    for (const [a, b] of [[-800, 40], [1190, 1500], [2160, 2460], [3120, 4300]]) for (let y = 110; y < 690; y += 100) {
      box(g, a, y, b - a, 98, 0x5b3d2b, { flat: true, line: 5 });
      for (let x = a + 8, i = y; x < b - 34; i++) { const t = 18 + (i * 13) % 18, h = 58 + (i * 29) % 28; g.roundRect(x, y + 94 - h, t, h, 3).fill(wall[(i * 5) % 7]); x += t + 3; }
    }
    floor(g, w, 0x9c6a45, 0x7d5233, true);
    oval(g, 1330, 890, 330, 66, C.coral, { flat: true }); oval(g, 1330, 890, 268, 50, 0xffb09c, { flat: true, line: 0 });
    box(g, 556, 178, 470, 470, 0x35514c); box(g, 556, 178, 470, 470, null, { ink: C.wood, line: 12 }); // the story board
    lamps(g, [290, 1080, 1840, 2310, 2800], 0x58a878);
  } },
  studio: { wood: C.cream, cloth: [C.pink, C.sun, C.violet], paint(g) {
    const w = W('studio');
    g.rect(-800, -1300, w + 2300, 2010).fill(0xf3efe6);
    for (let i = 0; i < 70; i++) { const x = -700 + (i * 397) % (w + 1500), y = 110 + (i * 211) % 560, c = [C.coral, C.sun, C.teal, C.pink, C.blue, C.violet][i % 6]; g.circle(x, y, 9 + (i * 7) % 20).circle(x + 26, y + 10, 5).circle(x - 16, y + 22, 4).fill({ color: c, alpha: 0.5 }); }
    floor(g, w, 0xd9cfc0, 0xc7bba8, true);
    for (const x of [925, 1900, 2850]) windowAt(g, x - 85, 210, 170, 240, 0xb7a894, sea(x - 85, 210, 170, 240));
    box(g, 196, 404, 458, 236, C.white, { ink: C.wood, line: 9, flat: true }); // the mirror board
    for (let i = 0; i < 3; i++) for (let k = 0; k < 6; k++) g.roundRect(212 + k * 72, 419 + i * 72, 64, 64, 8).fill(k < 3 ? 0xe9e4da : 0xf6f3ec);
    line(g, [[425, 408], [425, 636]], 5, C.violet);
    lamps(g, [120, 760, 1190, 1620, 2200, 2560], C.teal);
  } },
  home: { wood: C.wood, cloth: [C.coral], paint(g) { den(g, 'home'); } },
  cabin: { wood: C.wood2, cloth: [0x12b3a8], paint(g) { den(g, 'cabin'); } },
};

/** The two rooms children decorate. The wall behind is painted separately. */
function den(g: Graphics, place: PlaceId) {
  const w = W(place), sailor = place === 'cabin';
  if (sailor) for (let y = 140; y < 700; y += 70) line(g, [[-800, y], [w + 1000, y]], 5, 0x3b2a4a, 0.16);
  else for (let x = -780; x < w + 900; x += 110) for (let y = 130; y < 680; y += 120) g.star(x + ((y / 120) % 2 | 0) * 55, y, 5, 15, 7).fill({ color: 0xffffff, alpha: 0.5 });
  floor(g, w, sailor ? 0xa8764c : 0xe5b77f, sailor ? 0x865a36 : 0xcf9a5e, true);
  box(g, -800, 684, w + 2300, 24, C.white, { flat: true });
  if (sailor) { for (const x of [400, 2200]) { oval(g, x, 350, 126, 126, 0xc98a2e, { flat: true }); g.circle(x, 350, 104).fill(0x86d3e8).ellipse(x, 412, 92, 44).fill(0x2f9fc4).circle(x - 34, 306, 19).fill(C.sun); } }
  else { windowAt(g, 270, 230, 270, 210, C.white, (h) => { h.poly([270, 440, 270, 412, 330, 392, 405, 384, 480, 394, 540, 414, 540, 440]).fill(C.grass).circle(340, 280, 24).fill(C.sun); }); windowAt(g, 2090, 230, 230, 210, C.white, sea(2090, 230, 230, 210)); }
  // bed
  box(g, 120, 500, 44, 214, C.violet); box(g, 636, 560, 34, 154, C.violet);
  box(g, 150, 640, 496, 58, C.white, { ink: 0xc9bfe6 }); box(g, 330, 632, 316, 62, sailor ? C.blue : C.coral); g.star(490, 664, 5, 20, 9).fill(C.sun);
  blob(g, [[170, 600], [280, 596], [290, 640], [166, 642]], C.white, { ink: 0xc9bfe6 });
  sofa(g, 1290, 1690, sailor ? 0x12b3a8 : C.violet);
  oval(g, 1480, 860, 330, 66, sailor ? 0x2f6f96 : C.pink, { flat: true }); oval(g, 1480, 860, 262, 48, sailor ? 0x6fb7d9 : 0xffc4d5, { flat: true, line: 0 });
  lamps(g, [960, 1490, 1800], C.sun);
}

/** Draws any place that uses the shared floor plan. */
export function drawRoom(place: PlaceId) {
  const def = PLACES[place], art = PAINTERS[place];
  const wall = new Graphics(), room = new Graphics(), live = new Graphics(), text = new Container();
  art.paint(room);
  const tables = def.tables ?? [];
  for (const s of def.surfaces) if (s.y < 600) shelf(room, s, art.wood);
  tables.forEach(([l, r], i) => table(room, l, r, art.wood, art.cloth[i % art.cloth.length]));
  for (const [name, b] of Object.entries(def.bins)) {
    const d = b.draw!;
    const y = b.spot(0).y;
    if (d.style === 'slots') for (let i = 0; i < (d.n ?? b.max); i++) {
      const s = b.spot(i), gap = b.max > 1 ? b.spot(1).x - b.spot(0).x : b.right - b.left - 16;
      room.roundRect(s.x - gap / 2 + 4, y - 74, gap - 8, 80, 14).fill({ color: d.color, alpha: 0.26 }).stroke({ width: 4, color: d.color, alpha: 0.75 });
    }
    if (d.style === 'box') {
      if (name === 'beaker') { box(room, b.left - 6, 456, 14, 180, 0x9fd8ea, { flat: true }); box(room, b.right - 8, 456, 14, 180, 0x9fd8ea, { flat: true }); }
      room.roundRect(b.left, 474, b.right - b.left, 160, 18).fill({ color: d.color, alpha: 0.24 }).stroke({ width: 5, color: d.color });
      box(room, b.left - 6, 628, b.right - b.left + 12, 16, d.color, { flat: true });
      if (d.text) { box(room, (b.left + b.right) / 2 - 62, 650, 124, 40, d.color, { flat: true }); text.addChild(label(d.text, (b.left + b.right) / 2, 670, 26, C.white)); }
    }
  }
  const { bells, layer } = makeBells(place);
  const board = place === 'stadium' ? label('', C1 - 30, 158, 66, C.sun) : null;
  if (board) { box(room, C1 - 330, 108, 600, 104, 0x2f3b66); box(room, C1 - 330, 108, 600, 104, null, { ink: C.white, line: 6 }); text.addChild(board); }
  if (place === 'library') text.addChild(label('My story', 791, 230, 30, C.white));
  if (place === 'lab') text.addChild(label('try it here', 3160, 374, 30, C.white));

  /** The parts of the room that follow what is happening. */
  const changed = (w: World, round: Round) => {
    if (def.paint) wall.clear().rect(-800, -1300, def.w + 2300, 2010).fill(WALLS[(w.wall + (place === 'cabin' ? 1 : 0)) % 8]);
    if (board) board.text = inBin(w, 'word').map((t) => value(w, t)).join('') || '· · ·';
    if (place === 'lab') {
      live.clear();
      const drops = inBin(w, 'beaker').map((t) => value(w, t)), n = drops.length;
      if (n) {
        const k = drops.filter((d) => d === 'yellow').length / n;
        const mix = k < 0.5 ? [61 + (88 - 61) * k * 2, 139 + (184 - 139) * k * 2, 242 + (69 - 242) * k * 2] : [88 + (255 - 88) * (k * 2 - 1), 184 + (200 - 184) * (k * 2 - 1), 69 - 8 * (k * 2 - 1)];
        const { left, right } = def.bins.beaker, high = Math.min(150, n * 13);
        live.rect(left + 4, 630 - high, right - left - 8, high).fill({ color: (Math.round(mix[0]) << 16) | (Math.round(mix[1]) << 8) | Math.round(mix[2]), alpha: 0.85 });
      }
    }
    if (place === 'studio') {
      live.clear();
      if (round.game === 'mirror') CELLS.forEach((_, i) => {
        const c = PAINT[round.want[i]];
        if (!c) return;
        const r = Math.floor(i / 3), k = i % 3, row = round.a ? 2 - r : r;
        live.roundRect(212 + (2 - k) * 72, 419 + row * 72, 64, 64, 8).fill(c).stroke({ width: 4, color: deep(c) });
      });
    }
  };
  return { back: [wall, room, live, layer, text] as Container[], bells, changed };
}
