import { Graphics } from 'pixi.js';
import type { PlaceId } from '../world/world.ts';
import { C, blob, box, curve, deep, line, oval, poly } from './ink.ts';

export type WorldId = 'town' | 'island';
export const MAP = { w: 1000, h: 700 };
/** Where each place stands on its map: the bottom middle of the building. */
export const SPOTS: Record<WorldId, [PlaceId, number, number][]> = {
  town: [['stadium', 500, 270], ['training', 190, 340], ['cafe', 815, 350], ['home', 285, 620], ['shop', 700, 625]],
  island: [['lab', 500, 265], ['library', 195, 350], ['studio', 810, 345], ['market', 690, 620], ['cabin', 290, 625]],
};

const tree = (g: Graphics, x: number, y: number) => { box(g, x - 5, y - 24, 10, 24, C.wood2, { flat: true }); oval(g, x, y - 42, 24, 27, 0x4fb65a); };
function palm(g: Graphics, x: number, y: number) {
  curve(g, [x, y], [x + 10, y - 34], [x, y - 66], 8, C.wood2);
  for (const [a, b] of [[-32, 6], [32, 6], [-22, -16], [22, -16]]) blob(g, [[x, y - 66], [x + a * 0.6, y - 74 + b], [x + a, y - 62 + b], [x + a * 0.5, y - 64 + b * 0.6]], 0x3fa860, { line: 2 });
}

function building(g: Graphics, id: PlaceId, x: number, y: number) {
  const door = (dx: number, c: number, h = 46) => { box(g, x + dx - 16, y - h, 32, h, c); g.circle(x + dx + 8, y - h / 2, 3).fill(C.sun); };
  const pane = (dx: number, dy: number, s = 30) => box(g, x + dx - s / 2, y + dy, s, s, 0xbfeaf7, { ink: C.white, flat: true });
  const roof = (w: number, top: number, h: number, c: number) => poly(g, [[x - w, y + top], [x - w * 0.6, y + top - h], [x + w * 0.6, y + top - h], [x + w, y + top]], c);
  g.ellipse(x, y + 2, 120, 16).fill({ color: 0x1d2b4a, alpha: 0.16 });
  if (id === 'stadium') {
    oval(g, x, y - 64, 140, 62, C.violet, { flat: true }); oval(g, x, y - 82, 118, 42, 0x5438b8, { flat: true }); oval(g, x, y - 78, 90, 28, C.grass, { flat: true, line: 3 });
    for (let i = -4; i <= 4; i++) box(g, x + i * 28 - 7, y - 44 + Math.abs(i) * -5, 14, 28, C.sun, { flat: true, line: 2 });
    for (const d of [-120, 120]) { line(g, [[x + d, y - 60], [x + d, y - 158]], 7, 0xc9d3e6); box(g, x + d - 24, y - 178, 48, 26, 0xfff3c4, { ink: 0x9fb0cc }); }
  } else if (id === 'training') {
    box(g, x - 96, y - 84, 130, 84, C.cream); poly(g, [[x - 108, y - 80], [x - 31, y - 134], [x + 46, y - 80]], C.coral); door(-60, C.teal); pane(0, -66);
    line(g, [[x + 52, y], [x + 52, y - 66], [x + 130, y - 66], [x + 130, y]], 7, C.white); for (let i = 1; i < 5; i++) line(g, [[x + 52 + i * 15, y - 62], [x + 52 + i * 15, y]], 1.500, C.white);
    oval(g, x + 92, y - 10, 13, 13, C.white, { flat: true }); g.circle(x + 92, y - 10, 5).fill(C.ink);
  } else if (id === 'cafe') {
    box(g, x - 84, y - 104, 168, 104, 0xd8f3ee); for (let i = 0; i < 7; i++) g.poly([x - 98 + i * 28, y - 82, x - 98 + (i + 1) * 28, y - 82, x - 84 + i * 24, y - 116, x - 84 + (i + 1) * 24, y - 116].slice(0, 4).concat([x - 84 + (i + 1) * 24, y - 116, x - 84 + i * 24, y - 116])).fill(i % 2 ? C.white : C.coral);
    door(-44, C.violet); box(g, x - 8, y - 66, 74, 40, 0xbfeaf7, { ink: C.white, flat: true });
    poly(g, [[x - 20, y - 158], [x + 20, y - 158], [x + 14, y - 122], [x - 14, y - 122]], C.pink); line(g, [[x + 6, y - 158], [x + 14, y - 178]], 5, C.teal);
  } else if (id === 'home') {
    box(g, x - 74, y - 90, 148, 90, 0xffe0c2); box(g, x + 32, y - 164, 24, 50, C.wood2); poly(g, [[x - 92, y - 86], [x, y - 164], [x + 92, y - 86]], C.violet); door(0, C.coral); pane(-46, -66, 28); pane(46, -66, 28); g.star(x, y - 112, 5, 14, 7).fill(C.sun);
  } else if (id === 'shop') {
    box(g, x - 88, y - 112, 176, 112, 0xffd3e0); roof(104, -108, 24, C.sun); door(50, C.teal); box(g, x - 72, y - 78, 86, 56, 0xbfeaf7, { ink: C.white, flat: true });
    poly(g, [[x - 44, y - 66], [x - 14, y - 66], [x - 2, y - 52], [x - 12, y - 46], [x - 16, y - 26], [x - 42, y - 26], [x - 46, y - 46], [x - 56, y - 52]], C.white);
  } else if (id === 'market') {
    for (const [d, c] of [[-62, C.coral], [40, 0x12b3a8]]) { for (const k of [-40, 40]) box(g, x + d + k - 4, y - 84, 8, 84, C.wood2, { flat: true }); for (let i = 0; i < 4; i++) g.rect(x + d - 50 + i * 25, y - 104, 25, 26).circle(x + d - 37 + i * 25, y - 78, 12.500).fill(i % 2 ? C.cream : c); box(g, x + d - 46, y - 40, 92, 24, C.wood); for (let i = 0; i < 3; i++) oval(g, x + d - 24 + i * 24, y - 48, 11, 11, [C.sun, C.red, 0x58b845][i], { flat: true, line: 2 }); }
  } else if (id === 'lab') {
    box(g, x - 86, y - 78, 172, 78, 0x9fc4d6); oval(g, x + 30, y - 82, 50, 44, 0x24546b); g.rect(x - 24, y - 78, 108, 44).fill(0x9fc4d6); poly(g, [[x + 40, y - 122], [x + 74, y - 152], [x + 84, y - 140], [x + 54, y - 108]], 0xffb347);
    door(-52, C.violet); pane(10, -58, 26); pane(52, -58, 26); poly(g, [[x - 62, y - 130], [x - 46, y - 130], [x - 30, y - 84], [x - 78, y - 84]], 0x9ff0c0, { ink: 0x3fa860 });
  } else if (id === 'library') {
    box(g, x - 86, y - 92, 172, 92, 0xe8dcc8); poly(g, [[x - 100, y - 90], [x, y - 146], [x + 100, y - 90]], 0x58a878); for (const d of [-66, -30, 30, 66]) box(g, x + d - 7, y - 88, 14, 86, C.white, { flat: true, ink: 0xc9b48a }); door(0, C.coral, 52);
    poly(g, [[x, y - 118], [x + 26, y - 126], [x + 26, y - 106], [x, y - 98], [x - 26, y - 106], [x - 26, y - 126]], C.sun, { line: 3 });
  } else if (id === 'studio') {
    box(g, x - 82, y - 96, 164, 96, C.white, { ink: 0xc7bba8 }); poly(g, [[x - 92, y - 92], [x - 92, y - 128], [x, y - 92], [x, y - 128], [x + 92, y - 92]], C.pink);
    for (const [dx, dy, c] of [[-52, -58, C.sun], [-26, -40, C.teal], [58, -62, C.violet], [36, -34, C.coral]]) g.circle(x + dx, y + dy, 13).circle(x + dx + 14, y + dy + 8, 5).fill(c); door(4, C.blue);
  } else {
    box(g, x - 78, y - 84, 156, 84, C.wood); for (const d of [-64, -44, -24]) line(g, [[x - 74, y + d], [x + 74, y + d]], 3, C.wood2); poly(g, [[x - 98, y - 80], [x, y - 146], [x + 98, y - 80]], 0x12b3a8); door(-34, C.wood2); oval(g, x + 32, y - 46, 19, 19, 0xbfeaf7, { flat: true, ink: C.sun }); line(g, [[x, y - 146], [x, y - 186]], 5, C.wood2); poly(g, [[x, y - 186], [x + 40, y - 174], [x, y - 160]], C.coral);
  }
}

export function drawMap(id: WorldId) {
  const g = new Graphics();
  const at = Object.fromEntries(SPOTS[id].map(([p, x, y]) => [p, [x, y + 14] as [number, number]]));
  const road = (a: PlaceId, m: [number, number], b: PlaceId, c: number, wide: number) => curve(g, at[a], m, at[b], wide, c);
  if (id === 'town') {
    g.rect(0, 0, 1000, 700).fill(C.grass);
    g.ellipse(160, 60, 260, 90).ellipse(860, 40, 300, 80).ellipse(500, 730, 420, 90).fill(C.grass2);
    curve(g, [-20, 470], [240, 400], [470, 480], 46, C.sky); curve(g, [470, 480], [720, 560], [1020, 440], 46, C.sky);
    for (const [c, w] of [[0xd9b36a, 40], [0xffe6b0, 30]]) { road('training', [340, 250], 'stadium', c, w); road('stadium', [680, 250], 'cafe', c, w); road('training', [130, 500], 'home', c, w); road('home', [500, 700], 'shop', c, w); road('cafe', [900, 520], 'shop', c, w); }
    for (const [x, y] of [[60, 210], [330, 130], [690, 130], [940, 190], [60, 620], [480, 560], [520, 410], [920, 640], [440, 395], [330, 420]]) tree(g, x, y);
  } else {
    g.rect(0, 0, 1000, 700).fill(0x2f9fc4);
    for (let i = 0; i < 26; i++) { const x = (i * 173) % 1000, y = (i * 277) % 700; curve(g, [x, y], [x + 12, y - 9], [x + 24, y], 4, 0x74cbe0); }
    blob(g, [[500, 60], [780, 110], [955, 270], [930, 520], [780, 668], [480, 676], [200, 672], [60, 520], [50, 280], [220, 110]], 0xf7d996, { ink: 0xd9b36a, line: 8 });
    blob(g, [[500, 96], [760, 140], [905, 290], [880, 500], [750, 632], [480, 640], [230, 636], [106, 500], [96, 300], [240, 145]], 0x7fcf62, { ink: deep(0x7fcf62, 0.8), line: 5 });
    poly(g, [[380, 470], [470, 330], [530, 330], [620, 470]], 0x7a6488); g.poly([470, 330, 530, 330, 548, 362, 512, 350, 486, 372, 456, 354]).fill(C.coral);
    for (const [c, w] of [[0xc99b5a, 34], [0xf2d08a, 25]]) { road('library', [320, 240], 'lab', c, w); road('lab', [690, 240], 'studio', c, w); road('library', [120, 500], 'cabin', c, w); road('cabin', [490, 700], 'market', c, w); road('studio', [900, 500], 'market', c, w); }
    for (const [x, y] of [[120, 440], [350, 180], [660, 170], [885, 430], [480, 600], [90, 300], [430, 520], [860, 560]]) palm(g, x, y);
  }
  for (const [p, x, y] of SPOTS[id]) building(g, p, x, y);
  return g;
}
