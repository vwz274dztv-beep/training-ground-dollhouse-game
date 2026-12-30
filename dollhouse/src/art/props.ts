import type { Graphics } from 'pixi.js';
import type { Kind } from '../world/world.ts';
import { C, blob, box, curve, deep, line, oval, poly } from './ink.ts';

export const PROP_SIZE: Record<Kind, [number, number]> = {
  letter: [56, 60], trophy: [84, 104], horn: [96, 60], plant: [80, 118], sock: [66, 78], boot: [84, 84], coin: [54, 54], roller: [84, 100], shell: [64, 54],
  fishbowl: [94, 90], guitar: [84, 190], globe: [80, 108], lamp: [96, 176], weight: [70, 74], tag: [104, 62], compass: [60, 70], lantern: [64, 104], parrot: [84, 104],
  cork: [46, 54], stone: [70, 48], candle: [40, 78], key: [78, 42], plank: [98, 32], ice: [56, 54], drop: [48, 62], care: [82, 80], card: [420, 64], vivid: [146, 58], link: [146, 58],
  paint: [66, 66], shape: [70, 70], num: [112, 62], telescope: [150, 190],
};
export const PAINT: Record<string, number> = { red: 0xf0503f, blue: 0x3d8bf2, yellow: 0xffc83d, green: 0x58b845 };
const COIN = (v: string) => (Number(v) >= 5 ? C.sun : Number(v) >= 1 ? 0xf2a94b : 0xc9d3e6);

/** Words painted on a thing: text, height above the floor, size, colour. */
export function written(kind: Kind, v: string): { text: string; y: number; size: number; color: number; wrap?: number } | null {
  if (kind === 'letter') return { text: v, y: 31, size: 40, color: C.ink };
  if (kind === 'coin' && v !== 'coin') return { text: Number(v) < 1 ? v.slice(1) : String(Number(v)), y: 27, size: Number(v) < 1 ? 20 : 27, color: C.ink };
  if (kind === 'weight') return { text: v, y: 27, size: v.length > 3 ? 23 : 28, color: C.white };
  if (kind === 'tag') return { text: v, y: 31, size: 27, color: C.ink };
  if (kind === 'num') return { text: v, y: 31, size: 32, color: C.ink };
  if (kind === 'vivid' || kind === 'link') return { text: v, y: 29, size: 27, color: C.ink };
  if (kind === 'card') return { text: v, y: 32, size: 22, color: C.ink, wrap: 396 };
  if (kind === 'care' && v !== 'care') return { text: v, y: 18, size: 19, color: C.ink };
  return null;
}

const around = (n: number, r: number, cy: number, turn = -Math.PI / 2): [number, number][] =>
  Array.from({ length: n }, (_, i) => [Math.cos(turn + (i * 2 * Math.PI) / n) * r, cy + Math.sin(turn + (i * 2 * Math.PI) / n) * r]);

export function drawProp(kind: Kind, g: Graphics, v: string) {
  switch (kind) {
    case 'letter':
      box(g, -27, -58, 54, 56, 0xffe9b8);
      break;
    case 'trophy':
      curve(g, [-24, -88], [-52, -78], [-20, -52], 7, C.sun); curve(g, [24, -88], [52, -78], [20, -52], 7, C.sun);
      box(g, -26, -16, 52, 15, C.violet); box(g, -7, -42, 14, 28, C.sun);
      blob(g, [[-30, -100], [30, -100], [26, -62], [0, -42], [-26, -62]], C.sun);
      g.star(0, -76, 5, 13, 6).fill(C.white);
      break;
    case 'horn':
      poly(g, [[-44, -34], [22, -56], [44, -58], [44, -4], [22, -8], [-44, -24]], C.coral);
      oval(g, 44, -31, 8, 27, 0xffa08a, { flat: true }); box(g, -48, -36, 10, 16, C.sun);
      break;
    case 'plant':
      for (const [x, y] of [[-30, -78], [30, -78], [-14, -104], [14, -104]]) blob(g, [[0, -34], [x - 11, y + 16], [x, y], [x + 11, y + 14]], 0x4fb65a, { line: 3 });
      poly(g, [[-28, -40], [28, -40], [20, -2], [-20, -2]], C.teal);
      break;
    case 'sock': {
      const c = PAINT[v] ?? C.pink;
      blob(g, [[-14, -72], [16, -72], [15, -34], [30, -18], [22, -3], [-6, -6], [-15, -26]], c);
      box(g, -17, -76, 36, 15, C.white, { ink: deep(c) });
      line(g, [[-13, -46], [14, -46]], 5, C.white);
      break;
    }
    case 'boot': {
      const k = 0.5 + (Number(v) || 3) * 0.1;
      const at = (p: [number, number][]) => p.map(([x, y]): [number, number] => [x * k, y * k]);
      blob(g, at([[-26, -80], [6, -80], [8, -42], [36, -30], [40, -8], [-26, -8]]), C.teal);
      g.roundRect(-30 * k, -12 * k, 74 * k, 11 * k, 5).fill(C.ink);
      for (const y of [-62, -48]) line(g, at([[-8, y], [8, y]]), 4, C.white);
      g.circle(0, 0, 0);
      break;
    }
    case 'coin':
      oval(g, 0, -27, 25, 25, COIN(v), { flat: true });
      oval(g, 0, -27, 18, 18, null, { line: 2, ink: deep(COIN(v), 0.8) });
      if (v === 'coin' || !v) g.star(0, -27, 5, 12, 6).fill(C.white);
      break;
    case 'roller':
      line(g, [[0, -4], [0, -46], [34, -46], [34, -76]], 7, 0x7f8fb5);
      box(g, -9, -40, 18, 38, C.coral); box(g, -40, -98, 70, 30, C.violet);
      break;
    case 'shell':
      blob(g, [[0, -52], [24, -42], [31, -20], [12, -3], [-12, -3], [-31, -20], [-24, -42]], C.pink);
      for (const x of [-18, 0, 18]) line(g, [[x * 0.4, -6], [x, -40]], 3, 0xe57f9f);
      break;
    case 'fishbowl':
      oval(g, 0, -44, 45, 42, 0xcdf3fb, { alpha: 0.7, ink: 0x7fb9cf });
      g.ellipse(0, -34, 40, 28).fill({ color: 0x74cdea, alpha: 0.75 });
      oval(g, -4, -36, 14, 9, C.coral, { line: 3 }); poly(g, [[8, -36], [20, -45], [20, -27]], C.coral, { line: 3 });
      g.circle(-11, -38, 2.500).fill(C.ink); g.circle(14, -56, 3).circle(20, -66, 2).fill(C.white);
      box(g, -24, -90, 48, 9, 0xcdf3fb, { ink: 0x7fb9cf, flat: true });
      break;
    case 'guitar':
      box(g, -7, -170, 14, 90, C.wood2); box(g, -14, -188, 28, 26, C.wood);
      blob(g, [[0, -98], [26, -88], [22, -62], [38, -30], [20, -3], [-20, -3], [-38, -30], [-22, -62], [-26, -88]], C.coral);
      oval(g, 0, -52, 12, 12, C.ink, { flat: true });
      for (const x of [-3, 3]) line(g, [[x, -166], [x, -24]], 1.500, C.cream);
      break;
    case 'globe':
      box(g, -26, -12, 52, 11, C.wood2); box(g, -5, -26, 10, 16, C.wood2);
      oval(g, 0, -62, 36, 36, C.sky);
      blob(g, [[-22, -80], [-4, -86], [2, -68], [-14, -58]], C.grass, { line: 2 }); blob(g, [[6, -58], [24, -62], [22, -44], [8, -40]], C.grass, { line: 2 });
      break;
    case 'lamp':
      box(g, -30, -12, 60, 11, C.violet); box(g, -5, -112, 10, 102, C.violet);
      poly(g, [[-22, -172], [22, -172], [46, -108], [-46, -108]], C.sun);
      g.ellipse(0, -106, 36, 6).fill(0xfff3c4);
      break;
    case 'weight':
      line(g, [[-12, -52], [-12, -68], [12, -68], [12, -52]], 8, 0x55607a);
      poly(g, [[-22, -54], [22, -54], [33, -2], [-33, -2]], 0x6f7da3);
      break;
    case 'tag':
      poly(g, [[-32, -60], [50, -60], [50, -3], [-32, -3], [-51, -31]], C.cream, { ink: 0xc9a25a });
      g.circle(-35, -31, 5).fill(0xc9a25a);
      break;
    case 'compass':
      oval(g, 0, -62, 7, 7, 0xc98a2e, { flat: true }); oval(g, 0, -30, 28, 28, 0xe0a840); oval(g, 0, -30, 20, 20, C.white, { flat: true, line: 2 });
      g.poly([0, -48, 6, -30, -6, -30]).fill(C.red).poly([0, -12, 6, -30, -6, -30]).fill(C.blue);
      break;
    case 'lantern':
      curve(g, [-18, -82], [0, -118], [18, -82], 5, 0x55607a);
      box(g, -22, -86, 44, 13, 0x55607a); box(g, -25, -14, 50, 13, 0x55607a);
      box(g, -20, -74, 40, 61, 0xfff0b5, { ink: 0x55607a, flat: true });
      blob(g, [[0, -62], [9, -40], [0, -24], [-9, -40]], C.coral, { line: 0 }); g.circle(0, -32, 5).fill(C.sun);
      break;
    case 'parrot':
      blob(g, [[14, -30], [36, -8], [30, -2], [4, -16]], C.blue, { line: 3 });
      blob(g, [[-20, -68], [14, -72], [24, -36], [6, -8], [-18, -14], [-26, -40]], 0x2fae6b);
      oval(g, -8, -80, 23, 21, 0x2fae6b); oval(g, 6, -38, 11, 19, C.sun, { flat: true, line: 3 });
      blob(g, [[-26, -86], [-42, -74], [-34, -62], [-24, -72]], 0xffb347, { line: 3 });
      g.circle(-12, -84, 6).fill(C.white).circle(-13, -84, 3).fill(C.ink);
      line(g, [[-8, -10], [-8, -2]], 4, 0xff9d3b); line(g, [[2, -10], [2, -2]], 4, 0xff9d3b);
      break;
    case 'cork':
      poly(g, [[-20, -50], [20, -50], [15, -2], [-15, -2]], 0xd9a870);
      g.circle(-7, -36, 2.500).circle(6, -26, 2.500).circle(-3, -14, 2.500).fill(0xa87842);
      break;
    case 'stone':
      blob(g, [[-32, -8], [-28, -32], [-6, -46], [22, -38], [34, -14], [24, -2], [-22, -2]], 0x9aa3b8);
      break;
    case 'candle':
      box(g, -14, -52, 28, 50, 0xfff0d0, { ink: 0xd9b98a });
      line(g, [[0, -52], [0, -60]], 3); blob(g, [[0, -80], [7, -66], [0, -58], [-7, -66]], C.sun, { line: 2 });
      break;
    case 'key':
      line(g, [[-8, -20], [34, -20], [34, -6]], 8, 0xc98a2e); line(g, [[22, -20], [22, -9]], 8, 0xc98a2e);
      oval(g, -22, -20, 15, 15, null, { line: 8, ink: 0xc98a2e });
      break;
    case 'plank':
      box(g, -48, -28, 96, 26, C.wood); line(g, [[-34, -15], [-4, -15]], 2, C.wood2); line(g, [[10, -17], [36, -17]], 2, C.wood2);
      break;
    case 'ice':
      box(g, -26, -52, 52, 50, 0xbfeaf7, { ink: 0x74b9d6 });
      line(g, [[-14, -20], [2, -38]], 4, C.white); line(g, [[4, -14], [14, -26]], 4, C.white);
      break;
    case 'drop':
      blob(g, [[0, -60], [14, -34], [20, -18], [0, -2], [-20, -18], [-14, -34]], PAINT[v] ?? C.sky);
      break;
    case 'care':
      box(g, -40, -78, 80, 76, C.cream, { ink: 0xc9b48a });
      if (v === 'sun') { for (const [x, y] of around(8, 22, -50)) line(g, [[x * 0.7, -50 + (y + 50) * 0.7], [x, y]], 4, 0xf2a900); oval(g, 0, -50, 12, 12, C.sun, { line: 0 }); }
      else if (v === 'shade') { g.ellipse(-8, -46, 20, 12).ellipse(12, -46, 18, 14).ellipse(2, -56, 15, 13).fill(0x8b97b5); }
      else if (v === 'lots' || v === 'little') for (const x of v === 'lots' ? [-20, 0, 20] : [0]) blob(g, [[x, -68], [x + 9, -48], [x, -36], [x - 9, -48]], C.blue, { line: 2 });
      else { blob(g, [[-28, -32], [-14, -54], [6, -62], [22, -50], [29, -32]], v === 'soil' ? 0x7a4f35 : 0xf2d08a, { line: 3 }); for (const x of [-12, 2, 14]) g.circle(x, -42, 2).fill(v === 'soil' ? 0x4f3120 : 0xc9a25a); }
      break;
    case 'card':
      box(g, -208, -62, 416, 60, C.cream, { ink: 0xc9a25a });
      break;
    case 'vivid': case 'link':
      box(g, -71, -56, 142, 54, kind === 'link' ? 0xc8f3ee : 0xe6dfff, { ink: kind === 'link' ? C.teal : C.violet });
      break;
    case 'num':
      box(g, -54, -60, 108, 57, 0xfff0c9, { ink: 0xe0a21e });
      break;
    case 'paint':
      box(g, -32, -65, 64, 63, PAINT[v] ?? C.white);
      break;
    case 'shape': {
      const c = { triangle: C.coral, square: C.blue, hexagon: C.sun, kite: C.pink, 'L-shape': C.teal, pentagon: C.violet, circle: 0x58b845, octagon: 0xff9d3b, star: C.red }[v] ?? C.sun;
      if (v === 'circle') oval(g, 0, -34, 31, 31, c);
      else poly(g, v === 'kite' ? [[0, -68], [27, -44], [0, -2], [-27, -44]] : v === 'L-shape' ? [[-30, -66], [2, -66], [2, -34], [32, -34], [32, -3], [-30, -3]]
        : v === 'star' ? around(10, 1, 0).map(([x, y], i): [number, number] => [x * (i % 2 ? 15 : 34), -33 + y * (i % 2 ? 15 : 34)])
          : v === 'triangle' ? [[0, -62], [34, -3], [-34, -3]] : v === 'square' ? [[-29, -62], [29, -62], [29, -3], [-29, -3]]
            : around({ hexagon: 6, pentagon: 5 }[v] ?? 8, 33, -34, v === 'octagon' ? Math.PI / 8 : -Math.PI / 2), c);
      break;
    }
    case 'telescope':
      for (const x of [-34, 0, 34]) line(g, [[0, -96], [x, -3]], 8, C.wood2);
      poly(g, [[-68, -104], [46, -164], [58, -138], [-58, -84]], 0xe0a840); poly(g, [[44, -170], [66, -180], [80, -148], [58, -134]], C.violet);
      oval(g, 0, -100, 10, 10, C.violet, { flat: true });
      break;
  }
}
