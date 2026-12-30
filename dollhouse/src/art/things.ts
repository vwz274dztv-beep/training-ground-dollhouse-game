import type { Graphics } from 'pixi.js';
import type { Kind, Shirt } from '../world/world.ts';
import { C, blob, box, curve, line, oval, poly } from './ink.ts';
import { shirt } from './person.ts';
import { drawProp, PROP_SIZE } from './props.ts';

/** Natural size of each thing, for touching. */
export const SIZE: Record<Kind, [number, number]> = {
  ball: [72, 72], cone: [84, 88], can: [110, 92], pot: [84, 84], bottle: [46, 88], orange: [58, 58], whistle: [70, 52], shirt: [100, 118],
  apple: [58, 60], banana: [62, 56], crown: [84, 56], cap: [100, 52], glasses: [92, 38], teddy: [74, 92], duck: [70, 62], radio: [124, 96],
  chef: [96, 84], glass: [58, 88], teapot: [100, 72], berry: [54, 58], blueberry: [52, 54], carrot: [70, 60], broccoli: [70, 70], bread: [72, 60], rice: [74, 60],
  pasta: [76, 62], bun: [60, 44], egg: [66, 52], cheese: [74, 54], beans: [72, 58], cupcake: [60, 72], lolly: [54, 84],
  ...PROP_SIZE,
};

export function drawThing(kind: Kind, g: Graphics, extra: { style: Shirt; grow: number; drink: number; v?: string }) {
  g.clear();
  switch (kind) {
    case 'ball':
      oval(g, 0, -35, 34, 34, C.white);
      poly(g, [[0, -49], [14, -39], [9, -23], [-9, -23], [-14, -39]], C.ink, { line: 2, wob: 0.5 });
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        line(g, [[Math.cos(a) * 15, -35 + Math.sin(a) * 15], [Math.cos(a) * 25, -35 + Math.sin(a) * 25]], 4);
        const b = (d: number): [number, number] => [Math.cos(a + d) * 31, -35 + Math.sin(a + d) * 31];
        poly(g, [[Math.cos(a) * 24, -35 + Math.sin(a) * 24], b(0.32), b(-0.32)], C.ink, { line: 2, shift: 0, wob: 0.3 });
      }
      break;
    case 'cone':
      poly(g, [[-8, -84], [8, -84], [28, -14], [-28, -14]], C.coral);
      poly(g, [[-15, -56], [16, -56], [21, -37], [-20, -37]], C.cream, { line: 0 });
      box(g, -40, -16, 80, 15, C.coral);
      break;
    case 'can':
      curve(g, [-24, -60], [-66, -72], [-30, -16], 9, C.teal);
      poly(g, [[26, -40], [54, -78], [62, -70], [30, -18]], C.sun);
      line(g, [[47, -84], [68, -66]], 9);
      box(g, -30, -64, 60, 62, C.sun);
      line(g, [[-20, -44], [18, -44]], 4, C.coral);
      break;
    case 'pot': {
      const h = [0, 34, 62, 92][extra.grow];
      if (h) {
        curve(g, [0, -54], [-10, -54 - h / 2], [2, -54 - h], 7, C.hill2);
        blob(g, [[0, -66], [18, -82], [36, -78], [22, -64]], C.hill, { line: 4 });
        if (h === 34) blob(g, [[0, -80], [-14, -98], [-30, -94], [-18, -78]], C.hill, { line: 4 });
        else blob(g, [[-4, -84], [-22, -100], [-38, -94], [-24, -80]], C.hill, { line: 4 });
        if (extra.grow === 2) blob(g, [[2, -104], [16, -120], [2, -140], [-12, -120]], C.pink, { line: 4 });
        if (extra.grow === 3) {
          for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            oval(g, 2 + Math.cos(a) * 22, -152 + Math.sin(a) * 22, 14, 14, C.pink, { line: 4 });
          }
          oval(g, 2, -152, 14, 14, C.sun, { line: 4 });
        }
      }
      poly(g, [[-32, -46], [32, -46], [22, -2], [-22, -2]], C.coral);
      box(g, -38, -60, 76, 17, C.coral);
      break;
    }
    case 'bottle':
      box(g, -19, -66, 38, 65, C.sky);
      box(g, -11, -84, 22, 18, C.coral);
      line(g, [[-9, -40], [9, -40]], 5, C.white);
      line(g, [[-9, -26], [4, -26]], 5, C.white);
      break;
    case 'orange':
      oval(g, 0, -27, 27, 26, 0xff9d3b);
      blob(g, [[2, -52], [14, -64], [26, -58], [14, -50]], C.grass, { line: 4 });
      g.circle(-9, -30, 2).circle(6, -20, 2).circle(10, -34, 2).fill(C.coral);
      break;
    case 'whistle':
      curve(g, [-22, -28], [-44, -62], [-8, -46], 5, C.coral);
      oval(g, -8, -22, 22, 21, C.sun);
      box(g, 2, -42, 34, 17, C.sun);
      oval(g, -8, -21, 7, 7, C.ink, { line: 0, shift: 0 });
      break;
    case 'shirt':
      line(g, [[-30, -106], [0, -122], [30, -106]], 5, C.wood2);
      shirt(g, extra.style, 0, -112);
      break;
    case 'apple':
      blob(g, [[0, -48], [18, -54], [29, -34], [16, -3], [0, -6], [-16, -3], [-29, -34], [-18, -54]], C.red);
      g.ellipse(-13, -38, 6, 9).fill({ color: 0xffffff, alpha: 0.4 });
      curve(g, [0, -48], [0, -58], [6, -64], 5, C.wood2);
      break;
    case 'banana':
      blob(g, [[-30, -46], [-20, -26], [4, -18], [28, -30], [30, -20], [8, -1], [-18, -6], [-35, -36]], C.sun);
      line(g, [[-31, -46], [-32, -53]], 7, C.wood2);
      break;
    case 'chef':
      for (const [x, y, r] of [[-24, -52, 22], [24, -52, 22], [0, -62, 25]]) oval(g, x, y, r, r, C.white, { flat: true, ink: 0x9fb0cc });
      g.rect(-28, -58, 56, 30).fill(C.white);
      box(g, -34, -32, 68, 30, C.white, { ink: 0x9fb0cc });
      break;
    case 'glass':
      poly(g, [[-26, -76], [26, -76], [19, -2], [-19, -2]], 0xd9f5fc, { ink: 0x7fb9cf, alpha: 0.8 });
      if (extra.drink) {
        g.poly([-22, -58, 22, -58, 17, -6, -17, -6]).fill(extra.drink);
        g.ellipse(0, -58, 22, 5).fill({ color: 0xffffff, alpha: 0.45 });
      }
      line(g, [[4, -20], [14, -90]], 6, C.coral);
      break;
    case 'teapot':
      curve(g, [-30, -52], [-66, -44], [-30, -14], 8, C.blue);
      poly(g, [[26, -34], [52, -58], [58, -50], [32, -14]], C.blue);
      oval(g, 0, -29, 36, 28, C.blue);
      oval(g, 0, -58, 20, 7, C.sun, { flat: true });
      g.circle(0, -66, 6).fill(C.coral);
      g.circle(-10, -26, 5).circle(8, -30, 5).circle(0, -14, 5).fill(C.white);
      break;
    case 'berry':
      blob(g, [[0, -46], [22, -44], [22, -22], [0, -2], [-22, -22], [-22, -44]], 0xf0405a);
      for (const [x, y] of [[-10, -32], [8, -34], [0, -20], [-12, -20], [12, -21]]) g.ellipse(x, y, 2, 3).fill(0xffe08a);
      blob(g, [[0, -42], [16, -50], [5, -52], [0, -60], [-5, -52], [-16, -50]], 0x4fb65a, { line: 3 });
      break;
    case 'blueberry':
      oval(g, 0, -25, 24, 24, 0x5a5fe0);
      g.star(0, -40, 5, 9, 4).fill(0x3a3fae);
      break;
    case 'carrot':
      for (const [x, y] of [[20, -62], [34, -54], [36, -40]]) line(g, [[18, -42], [x, y]], 7, 0x4fb65a);
      blob(g, [[6, -48], [24, -44], [24, -28], [-6, -10], [-34, -2], [-20, -26]], 0xff9440);
      line(g, [[-2, -34], [4, -28]], 3, 0xd96f1e); line(g, [[-14, -22], [-9, -17]], 3, 0xd96f1e);
      break;
    case 'broccoli':
      box(g, -11, -34, 22, 33, 0xa9dc7c);
      for (const [x, y, r] of [[-19, -42, 16], [19, -42, 16], [0, -52, 18]]) oval(g, x, y, r, r, 0x46a84f, { flat: true });
      break;
    case 'bread':
      blob(g, [[-28, -2], [-29, -30], [-34, -46], [-14, -57], [14, -57], [34, -46], [29, -30], [28, -2]], 0xd9944a);
      blob(g, [[-20, -9], [-21, -32], [-24, -43], [-10, -49], [10, -49], [24, -43], [21, -32], [20, -9]], 0xffe2ab, { line: 0 });
      break;
    case 'rice':
      oval(g, 0, -34, 27, 18, C.white, { flat: true, ink: 0xc9d3e6 });
      for (const [x, y] of [[-12, -42], [2, -46], [14, -40]]) g.ellipse(x, y, 4, 2).fill(0xdfe5f2);
      poly(g, [[-34, -34], [34, -34], [20, -2], [-20, -2]], C.blue);
      break;
    case 'pasta':
      for (const [x, y] of [[-16, -40], [0, -46], [16, -40], [-6, -38], [8, -37]]) oval(g, x, y, 11, 8, 0xffd36b, { line: 3, flat: true });
      g.circle(-2, -52, 6).circle(12, -48, 5).fill(C.red);
      poly(g, [[-35, -34], [35, -34], [21, -2], [-21, -2]], C.coral);
      break;
    case 'bun':
      blob(g, [[-25, -5], [-26, -22], [-12, -38], [12, -38], [26, -22], [25, -5], [0, -1]], 0xe8a352);
      g.ellipse(-8, -28, 9, 4).fill({ color: 0xffffff, alpha: 0.5 });
      for (const x of [-12, 0, 12]) g.ellipse(x, -20 - (x ? 0 : 6), 3, 2).fill(0xfff3da);
      break;
    case 'egg':
      blob(g, [[-31, -8], [-24, -34], [-4, -46], [20, -40], [32, -18], [20, -3], [-14, -2]], C.white, { ink: 0xc9d3e6 });
      oval(g, 0, -23, 13, 12, 0xffb52e);
      break;
    case 'cheese':
      poly(g, [[-34, -22], [28, -50], [34, -22]], 0xffe07a);
      box(g, -34, -24, 68, 23, C.sun);
      g.circle(-14, -12, 5).circle(12, -14, 6).circle(26, -32, 4).fill(0xe0a21e);
      break;
    case 'beans':
      for (const [x, y] of [[-16, -38], [0, -44], [16, -38], [-4, -36], [8, -35]]) oval(g, x, y, 10, 7, 0xa84b35, { line: 3, flat: true });
      poly(g, [[-33, -32], [33, -32], [20, -2], [-20, -2]], 0x6fce5b);
      break;
    case 'cupcake':
      poly(g, [[-22, -30], [22, -30], [15, -2], [-15, -2]], C.blue);
      blob(g, [[-27, -28], [-24, -44], [-8, -58], [8, -58], [24, -44], [27, -28]], C.pink);
      oval(g, 0, -62, 8, 8, C.red, { line: 3 });
      g.circle(-12, -40, 3).fill(C.sun).circle(4, -46, 3).fill(C.white).circle(14, -36, 3).fill(C.teal);
      break;
    case 'lolly':
      line(g, [[0, -30], [0, -3]], 7, 0xe8dcc8);
      oval(g, 0, -56, 25, 25, C.pink);
      curve(g, [-14, -56], [0, -78], [12, -56], 5, C.white); curve(g, [12, -56], [2, -40], [-4, -56], 5, C.white);
      break;
    case 'crown':
      poly(g, [[-38, -4], [-42, -48], [-20, -28], [0, -56], [20, -28], [42, -48], [38, -4]], C.sun);
      for (const [x, c] of [[-20, C.red], [0, C.blue], [20, C.red]]) g.circle(x, -14, 6).fill(c);
      break;
    case 'cap':
      blob(g, [[-42, -8], [-38, -36], [0, -50], [38, -36], [42, -8]], C.blue);
      blob(g, [[4, -14], [42, -16], [60, -4], [40, 0], [6, -4]], C.sun);
      break;
    case 'glasses':
      line(g, [[-44, -22], [44, -22]], 6, C.violet);
      oval(g, -23, -18, 18, 17, C.ink, { ink: C.violet, line: 6 });
      oval(g, 23, -18, 18, 17, C.ink, { ink: C.violet, line: 6 });
      break;
    case 'teddy': {
      const c = 0xc98a52;
      for (const o of [-1, 1]) { oval(g, 24 * o, -80, 11, 11, c, { flat: true }); oval(g, 27 * o, -32, 11, 14, c, { flat: true }); oval(g, 19 * o, -9, 14, 10, c, { flat: true }); }
      oval(g, 0, -28, 26, 25, c, { flat: true });
      oval(g, 0, -63, 29, 25, c, { flat: true });
      oval(g, 0, -55, 13, 10, C.cream, { line: 0, flat: true });
      g.circle(-11, -67, 4).circle(11, -67, 4).circle(0, -58, 4).fill(C.ink);
      break;
    }
    case 'duck':
      blob(g, [[-34, -26], [-22, -20], [4, -26], [30, -20], [24, -2], [-20, -2]], C.sun);
      oval(g, 12, -42, 18, 17, C.sun);
      blob(g, [[26, -42], [42, -40], [40, -33], [26, -34]], 0xff9d3b, { line: 3 });
      g.circle(17, -46, 4).fill(C.ink);
      break;
    case 'radio':
      curve(g, [-36, -70], [0, -112], [36, -70], 8, C.violet);
      box(g, -60, -74, 120, 72, C.violet);
      for (const x of [-33, 33]) { oval(g, x, -36, 21, 21, C.ink, { flat: true }); oval(g, x, -36, 9, 9, C.sun, { line: 0, flat: true }); }
      box(g, -9, -58, 18, 14, C.mint, { line: 3 });
      g.circle(0, -22, 6).fill(C.coral);
      break;
    default: drawProp(kind, g, extra.v ?? '');
  }
}

