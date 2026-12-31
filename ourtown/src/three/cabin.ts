// The plane from the inside, cut open like a dolls' house: washroom, kitchen, economy, business and cockpit.
import { Group } from 'three';
import { AISLE, BUSINESS, CURTAIN, ECONOMY, type Dish } from '../world/cabin.ts';
import { Kit } from './kit.ts';
import { drawn, INK, sign, WOOD } from './models.ts';

const W = '#f4f6fb', V = '#7b61e0', GREY = '#cdd4e2', BLUE = '#4f7fc0', SAND = '#c98d5a';
export function planeInside(): Group {
  const g = new Group(), k = new Kit(), at = (x: number, z: number, y: number, w: number, d: number, h: number, c: string, o = {}) => k.box(x, -z, y, w, d, h, c, o);
  k.shine(); at(1925, 407.5, -0.32, 50, 7.4, 0.2, '#8f98ad', { bev: 0.03 }); at(1925, AISLE, -0.119, 48, 1.7, 0.02, '#5a4aa8', { bev: 0 }); at(1935, 405.6, -0.119, 16.4, 2.9, 0.02, '#e9d8c2', { bev: 0 }); at(1917.6, 405.6, -0.119, 17.6, 2.9, 0.02, '#a9b8d6', { bev: 0 });
  for (let x = 1902; x < 1944; x += 1) for (const z of [407.36, 409.24]) k.ball(x, -z, -0.09, 0.05, '#fff3c4', [1, 1, 0.5], { glow: 1.6 });
  // the belly and the stripe under the floor
  at(1925, 407.6, -1.5, 50, 7, 1.2, W, { bev: 0.5 }); at(1925, 411.16, -0.72, 50, 0.08, 0.2, V, { bev: 0.02 }); for (const [x, s] of [[1950, 2.6], [1900, 2.2]] as const) k.ball(x, -407.6, -0.86, 1, W, [s, 3.4, 0.66]);
  // the wall with its windows, the lockers, the light
  at(1925, 404, -0.12, 50, 0.24, 1.36, W, { bev: 0.02 }); at(1925, 404, 1.96, 50, 0.24, 1.1, W, { bev: 0.02 }); for (let x = 1900.6; x < 1950; x += 2) { at(x + 0.4, 404, 1.2, 1.2, 0.24, 0.8, W, { bev: 0 }); at(x + 1.4, 404.13, 1.18, 0.96, 0.05, 0.08, GREY, { bev: 0.02 }); at(x + 1.4, 404.13, 1.92, 0.96, 0.07, 0.16, GREY, { bev: 0.03 }); for (const s of [-1, 1]) at(x + 1.4 + s * 0.44, 404.13, 1.2, 0.08, 0.05, 0.76, GREY, { bev: 0.02 }); }
  for (let x = 1911; x < 1943; x += 2) { if (Math.abs(x - CURTAIN) < 1) continue; at(x, 404.62, 2.36, 1.94, 1, 0.56, '#ffffff', { bev: 0.16 }); at(x, 405.13, 2.5, 0.3, 0.04, 0.07, V, { bev: 0.02 }); } at(1927, 404.7, 2.3, 32, 0.12, 0.06, '#fff0c9', { glow: 1.6 });
  // washroom and kitchen in the back
  at(1902.6, 405.5, -0.12, 3.4, 2.6, 2.7, '#dfe8f2', { bev: 0.08 }); at(1902.6, 406.83, -0.05, 1.2, 0.08, 2.2, BLUE, { bev: 0.04 }); k.ball(1903.05, -406.92, 1, 0.07, '#ffd84d'); at(1902.6, 406.9, 2.24, 0.5, 0.04, 0.2, '#6fdc8a', { glow: 1.4 });
  at(1907, 405, -0.12, 4.2, 1.6, 1.15, GREY, { bev: 0.05 }); at(1907, 405, 1.02, 4.3, 1.7, 0.08, W, { bev: 0.02 }); at(1907, 404.5, 1.72, 4.2, 0.8, 0.95, GREY, { bev: 0.05 }); for (let i = 0; i < 4; i++) { at(1905.5 + i, 405.82, 0.05, 0.86, 0.04, 0.86, i % 2 ? '#aeb8cc' : '#bcc6d8', { bev: 0.03 }); at(1905.5 + i, 404.92, 1.82, 0.84, 0.04, 0.72, i < 2 ? '#3a3f55' : '#aeb8cc', { bev: 0.03 }); if (i < 2) at(1905.5 + i, 404.95, 2, 0.6, 0.03, 0.36, '#ffb35c', { glow: 1.4 }); }
  k.tube(1905.6, -405.3, 1.1, 0.16, 0.4, '#8d93a8').tube(1906.1, -405.3, 1.1, 0.16, 0.4, '#8d93a8'); for (let i = 0; i < 5; i++) k.tube(1907.1 + i * 0.32, -405.3, 1.1, 0.09, 0.2, ['#ffd45e', '#e2466e', '#bfe8f7', '#ffb52e', '#ffffff'][i], { r2: 0.11 });
  // economy: two seats in every row
  for (const x of ECONOMY) for (const z of [405, 406]) { at(x, z, 0.12, 0.8, 0.86, 0.22, BLUE, { bev: 0.08 }); k.box(x - 0.48, -z, 0.25, 0.2, 0.86, 1.18, BLUE, { bev: 0.09, rot: [0, -0.12, 0] }); at(x - 0.52, z, 1.24, 0.22, 0.56, 0.3, W, { bev: 0.08 }); at(x - 0.63, z, 0.86, 0.05, 0.56, 0.36, INK, { bev: 0.02 }); at(x - 0.66, z, 0.89, 0.02, 0.5, 0.3, '#5fb9ea', { glow: 1.2 }); at(x, z + 0.46, 0.3, 0.72, 0.09, 0.26, '#3a5f96', { bev: 0.03 }); for (const s of [-0.28, 0.28]) at(x + s, z, -0.12, 0.08, 0.7, 0.26, '#8d93a8'); }
  // the curtain, business, the front door
  for (let i = 0; i < 9; i++) k.tube(CURTAIN + Math.sin(i * 2) * 0.05, -(404.3 + i * 0.33), 0, 0.19, 2.5, i % 2 ? V : '#8f78ea'); at(CURTAIN, 405.7, 2.5, 0.1, 3.2, 0.08, '#ffd84d');
  for (const x of BUSINESS) { at(x + 0.05, 405.5, 0.08, 1, 1.3, 0.28, SAND, { bev: 0.1 }); at(x + 1.65, 405.4, -0.1, 0.7, 1.1, 0.46, SAND, { bev: 0.1 }); at(x - 1.1, 405.4, -0.12, 0.14, 2.5, 1.5, '#f0e4d4', { bev: 0.06 }); at(x + 0.4, 404.5, -0.12, 2.8, 0.5, 0.85, WOOD, { bev: 0.05 }); k.tube(x + 1.4, -404.5, 0.73, 0.06, 0.26, '#ffd84d').ball(x + 1.4, -404.5, 1.08, 0.15, '#fff0c9', [1, 1, 0.8], { glow: 1.5 }); at(x + 2.02, 405.3, 0.62, 0.08, 1.15, 0.72, INK, { bev: 0.03 }); at(x + 1.97, 405.3, 0.67, 0.02, 1.05, 0.62, '#5fb9ea', { glow: 1.25 }); }
  at(1942.8, 404.14, -0.1, 1.5, 0.1, 2.4, '#e3e8f2', { bev: 0.05 }); at(1942.8, 404.2, 1.3, 0.4, 0.05, 0.5, '#8fd0f5', { glow: 1.1 }); at(1943.2, 404.22, 0.9, 0.4, 0.07, 0.1, '#e2466e', { bev: 0.02 });
  // cockpit
  at(1944.5, 405.5, -0.12, 0.14, 3, 2.6, W, { bev: 0.04 }); for (const [x, z] of [[1948.1, 405.3], [1947.3, 407.2]] as const) { at(x, z, 0.06, 0.8, 0.84, 0.28, '#3a3f55', { bev: 0.08 }); at(x - 0.46, z, 0.2, 0.2, 0.84, 1.3, '#3a3f55', { bev: 0.08 }); k.link([x + 0.95, -z, 0.4], [x + 0.72, -z, 0.95], 0.05, INK).ring(x + 0.7, -z, 1.02, 0.18, 0.04, INK, { rot: [0, Math.PI / 2, 0] }); }
  k.box(1949.6, -406.4, -0.1, 0.8, 4.6, 1.15, '#4a5068', { bev: 0.12 }); at(1946.6, 404.2, 0.7, 3.2, 0.2, 1.7, '#4a5068', { bev: 0.05 }); const lamp = ['#6fdc8a', '#ffd84d', '#ff7b6b', '#5fd0ff']; for (let r = 0; r < 5; r++) for (let i = 0; i < 10; i++) at(1945.3 + i * 0.28, 404.32, 0.85 + r * 0.29, 0.13, 0.05, 0.12, lamp[(i * 3 + r * 5) % 4], { glow: 1.5, bev: 0.02 }); for (let i = 0; i < 8; i++) at(1949.18, 404.6 + i * 0.5, 0.55 + (i % 2) * 0.22, 0.04, 0.3, 0.2, lamp[i % 4], { glow: 1.5, bev: 0.02 });
  for (const z of [404.2, 406.4, 408.6]) k.link([1950, -z, 1], [1949.1, -z, 2.7], 0.09, W); at(1949.95, 406.4, 0.98, 0.3, 4.8, 0.12, W, { bev: 0.04 });
  g.add(k.done()); for (const [s, x, w, y, z] of [['ECONOMY', 1918, 2.2, 2.66, 405.26], ['BUSINESS', 1934, 2.2, 2.66, 405.26], ['COCKPIT', 1947, 2, 2.52, 404.5]] as const) { const m = sign(s, w, 0.42, V); m.position.set(x, y, z); g.add(m); } return g;
}

/** What goes past behind the windows. The two halves of the ground follow each other without an end. */
export function outside(): { ground: Group; clouds: Group; wing: Group } {
  const ground = new Group(), clouds = new Group(), wing = new Group();
  for (const s of [0, 1]) { const m = drawn('underplane', (k) => { k.box(0, 0, -0.4, 120, 60, 0.4, '#86cf7a').box(0, -16, 0, 120, 8, 0.05, '#7d829a', { bev: 0 }); for (let i = 0; i < 17; i++) k.box(-56 + i * 7, -16, 0.05, 3, 0.4, 0.02, '#ffffff', { bev: 0 }); for (let i = 0; i < 26; i++) { const x = -58 + i * 4.6, y = -6 + (i * 37) % 30; k.tube(x, y, 0, 0.25, 1.4, '#8a5a32').ball(x, y, 2.3, 1.3, ['#4fb65a', '#62c76b', '#3fa65a'][i % 3]); } for (let i = 0; i < 6; i++) k.box(-50 + i * 20, 12, 0, 5, 4, 3, ['#ffd9e6', '#ffe3b8', '#bfe6ef'][i % 3], { bev: 0.1 }).box(-50 + i * 20, 12, 3, 5.6, 4.6, 0.5, '#e2466e', { bev: 0.1 }); }); m.position.x = s * 120; ground.add(m); }
  for (let i = 0; i < 12; i++) { const m = drawn(`puff${i % 3}`, (k) => { for (let n = 0; n < 5; n++) k.ball((n - 2) * 1.1, 0, Math.sin(n * 1.9 + i) * 0.25, 0.8 + (n % 2) * 0.45, '#ffffff', [1.2, 0.8, 0.75]); }); clouds.add(m); }
  wing.add(drawn('wing', (k) => { k.box(0, 6, 0, 4.6, 16, 0.28, W, { bev: 0.1 }).box(0, 14, 0, 2.6, 0.5, 0.8, V, { bev: 0.1 }).tube(0.6, 5, -1.3, 0.8, 1, W); })); return { ground, clouds, wing };
}
export const cart = () => drawn('cart', (k) => { k.box(0, 0, 0.1, 0.56, 0.62, 0.86, GREY, { bev: 0.05 }).box(0, -0.32, 0.18, 0.46, 0.03, 0.66, V, { bev: 0.03 }).box(0, 0, 0.96, 0.62, 0.68, 0.05, W, { bev: 0.02 }); for (const x of [-0.2, 0.2]) for (const y of [-0.22, 0.22]) k.ball(x, y, 0.06, 0.07, INK); ['#ffd45e', '#e2466e', '#bfe8f7', '#ffb52e'].forEach((c, i) => k.tube(-0.18 + i * 0.12, 0.16, 1, 0.055, i % 2 ? 0.34 : 0.28, c)); for (let i = 0; i < 4; i++) k.tube(-0.16 + (i % 2) * 0.13, -0.18 + Math.floor(i / 2) * 0.13, 1, 0.05, 0.12, '#ffffff', { r2: 0.06 }); k.box(0.17, -0.12, 1, 0.2, 0.26, 0.1, '#ff8f4a', { bev: 0.03 }); });
export const board = (soft: boolean) => drawn(`trayt${soft}`, (k) => { k.box(0, 0, 0, 0.56, soft ? 0.95 : 0.74, 0.05, soft ? '#ffffff' : '#e3e8f2', { bev: 0.02 }); if (soft) k.box(0, -0.4, 0.05, 0.04, 0.04, 0.03, GREY); });
/** Something on the table in front of you. */
export const dish = (d: Dish, c: string) => drawn(`dish${d}${c}`, (k) => {
  if (d === 'cup') k.tube(0, 0, 0, 0.075, 0.2, '#ffffff', { r2: 0.095 }).tube(0, 0, 0.17, 0.085, 0.04, c); else if (d === 'towel') { k.box(0, 0, 0, 0.2, 0.34, 0.03, V).tube(0, 0, 0.03, 0.001, 0.001, W); k.link([0, -0.12, 0.09], [0, 0.12, 0.09], 0.06, c); }
  else if (d === 'bowl') { k.tube(0, 0, 0, 0.1, 0.12, '#ffffff', { r2: 0.19 }).tube(0, 0, 0.1, 0.17, 0.03, c).ball(0.05, 0, 0.13, 0.04, '#ffffff'); } else { k.tube(0, 0, 0, 0.2, 0.03, '#ffffff', { r2: 0.22 }); if (d === 'sweet') k.tube(0, 0, 0.03, 0.12, 0.12, c, { r2: 0.1 }).ball(0, 0, 0.19, 0.045, '#e2466e'); else { k.ball(-0.04, 0.03, 0.05, 0.12, c, [1, 1, 0.6]).ball(0.09, -0.06, 0.06, 0.05, '#62c76b').ball(0.1, 0.05, 0.06, 0.045, '#e2466e'); } k.box(0, -0.27, 0, 0.26, 0.025, 0.015, '#8d93a8', { bev: 0 }); }
});
export const quilt = () => drawn('quilt', (k) => { k.box(0, 0, 0, 1.25, 0.86, 0.3, V, { bev: 0.13 }).box(-0.5, 0, 0.2, 0.3, 0.88, 0.12, W, { bev: 0.05 }); });
