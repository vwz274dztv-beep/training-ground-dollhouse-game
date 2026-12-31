// The cell at the police station: brick, bars, a hard bed and a small window. And a bag that somebody forgot.
import { Group } from 'three';
import { Kit } from './kit.ts';
import { drawn, sign } from './models.ts';
import { room } from './places.ts';
export const BED = [-2.2, 0.8, -1.7] as const, INSIDE = [-0.2, -0.9] as const, OUTSIDE = [3.3, 2.6] as const;
export function cell() {
  const g = new Group(), k = new Kit(); room(k, '#a9b0bb', '#979faa', '#8f949e', '#868b95', '#5d6470');
  // rows of bricks on the back wall
  for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) { const x = -4.2 + i * 1.04 + (r % 2 ? 0.5 : 0); if (x > 4.4 || (Math.abs(x - 0.6) < 1.2 && r > 5)) continue; k.box(x, 2.95, 0.1 + r * 0.33, 0.98, 0.05, 0.28, ['#b4bac4', '#a5acb7', '#adb4be'][(r * 3 + i) % 3], { bev: 0.02 }); }
  // a small window, high up, with bars
  k.box(0.6, 2.9, 2.12, 1.6, 0.08, 0.86, '#6d7480').box(0.6, 2.85, 2.2, 1.36, 0.06, 0.7, '#bfe6ff', { bev: 0, glow: 1.25 }); for (let i = 0; i < 5; i++) k.link([0.04 + i * 0.28, 2.78, 2.16], [0.04 + i * 0.28, 2.78, 2.94], 0.035, '#4b515c');
  // the bed: a steel frame on chains, a thin mattress, a grey blanket
  k.box(-3.1, 1.7, 0.42, 2.5, 1.05, 0.1, '#5d6470', { bev: 0.03 }).box(-3.1, 1.7, 0.52, 2.4, 0.98, 0.14, '#dfe3ea', { bev: 0.06 }).box(-2.7, 1.68, 0.6, 1.6, 1.02, 0.1, '#7a8496', { bev: 0.05 }).box(-4.05, 1.7, 0.64, 0.42, 0.7, 0.14, '#ffffff', { bev: 0.06 }); for (const x of [-4.2, -2]) k.link([x, 1.25, 0.46], [x, 2.85, 1.5], 0.025, '#4b515c');
  // a steel basin with a tap, a table, a stool, a tray and three books
  k.tube(2.1, 2.55, 0.75, 0.34, 0.2, '#c8ced8', { r2: 0.4 }).tube(2.1, 2.55, 0.93, 0.3, 0.03, '#8d95a3').box(2.1, 2.7, 0.1, 0.24, 0.24, 0.66, '#aeb5c1').bend([[2.1, 2.82, 0.95], [2.1, 2.8, 1.3], [2.1, 2.58, 1.28], [2.1, 2.56, 1.14]], () => 0.035, '#dfe4ec', 8);
  k.box(3.7, 2.2, 0.72, 1.3, 0.8, 0.07, '#8a6a4a', { bev: 0.02 }); for (const [x, y] of [[3.15, 1.9], [4.25, 1.9], [3.15, 2.5], [4.25, 2.5]]) k.box(x, y, 0, 0.08, 0.08, 0.72, '#6b5138', { bev: 0.01 }); k.tube(3.4, 1.35, 0, 0.26, 0.42, '#6b5138', { r2: 0.22 });
  k.box(3.45, 2.15, 0.79, 0.56, 0.4, 0.03, '#c8ced8', { bev: 0.01 }).tube(3.35, 2.15, 0.82, 0.13, 0.06, '#ffffff', { r2: 0.16 }).ball(3.35, 2.15, 0.88, 0.1, '#e8b33c', [1, 1, 0.4]).tube(3.62, 2.2, 0.82, 0.055, 0.13, '#8fd0f5'); ['#c8503a', '#3a55b8', '#3fae7a'].forEach((c, i) => k.box(4.08, 2.25, 0.79 + i * 0.07, 0.34, 0.26, 0.065, c, { bev: 0.01 }));
  // the bars in front, and the door in them
  for (let i = 0; i < 19; i++) { const x = -4.5 + i * 0.5; k.link([x, -0.35, 0], [x, -0.35, 2.75], 0.042, '#3e434d'); } for (const z of [0.12, 1.4, 2.7]) k.box(0, -0.35, z, 9.1, 0.1, 0.1, '#3e434d', { bev: 0.02 }); for (const x of [0.75, 2.25]) k.box(x, -0.35, 0, 0.13, 0.15, 2.75, '#2f333b', { bev: 0.02 }); k.box(2.02, -0.46, 1.1, 0.3, 0.14, 0.4, '#8d95a3', { bev: 0.03 }).tube(2.02, -0.54, 1.32, 0.045, 0.05, '#1d1a24', { rot: [Math.PI / 2, 0, 0] });
  // outside: the desk lamp of the officer and a yellow line on the floor
  k.box(0, -1.1, 0.01, 9, 0.1, 0.02, '#e8b33c', { bev: 0 }); g.add(k.done()); const s = sign('CELL 3', 1.3, 0.4, '#3a55b8'); s.position.set(-3.4, 2.98, 0.42); g.add(s); return g;
}
/** Four lines on the wall, one for each week. */
export const tally = (n: number) => { const g = new Group(); g.add(drawn(`tally${n}`, (k) => { for (let i = 0; i < n; i++) k.link([-1.75 + i * 0.2, 2.86, 1.62], [-1.71 + i * 0.2, 2.86, 2.06], 0.024, '#ffffff'); if (!n) k.box(0, 4, 0, 0.01, 0.01, 0.01, '#ffffff'); })); return g; };
/** A rucksack with a tablet that looks out. */
export const rucksack = () => drawn('rucksack', (k) => { k.form(22, 16, '#2f7fc0', (d) => [d.x * 0.24, d.y * 0.16, 0.3 + d.z * 0.3]).form(16, 10, '#246299', (d) => [d.x * 0.18, -0.13 + d.y * 0.08, 0.2 + d.z * 0.14]).box(0.02, 0.02, 0.46, 0.26, 0.03, 0.3, '#26232b', { bev: 0.015, rot: [0.1, 0.12, 0] }).box(0.02, -0.005, 0.5, 0.22, 0.012, 0.23, '#9fe0ff', { bev: 0, glow: 1.3, rot: [0.1, 0.12, 0] }); for (const s of [-1, 1]) k.bend([[s * 0.12, 0.12, 0.54], [s * 0.17, 0.26, 0.4], [s * 0.14, 0.15, 0.1]], () => 0.026, '#1d4f7c', 8); k.ring(0, 0.06, 0.62, 0.05, 0.014, '#1d4f7c', { rot: [Math.PI / 2, 0, 0] }); });
