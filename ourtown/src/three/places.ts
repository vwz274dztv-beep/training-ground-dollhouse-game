// The market, post office, bank, town hall and park, and what the town builds together. All original.
import { apple, banana, carrotLying, cheese, core, loaf, orange, peel, tomato } from './fruit.ts';
import { Group } from 'three';
import type { ProjectId } from '../world/deals.ts';
import { BEDS, FUN, HOUSES, PITCH, POND, SAND, SEA, TREES } from '../world/streets.ts';
import type { Good } from '../world/till.ts';
import { Kit } from './kit.ts';
import { CREAM, DARK, drawn, flower, INK, shade, sign, TRAY, tree, WOOD } from './models.ts';

/** The middle of every place. The second row stands across the road. */
export const AT = { bakery: [17, 0], market: [34, 0], post: [0, 15.5], bank: [17, 15.5], hall: [34, 15.5], park: [8.5, 15.5], school: [88, 0], film: [104, 0], law: [88, 15.5], music: [104, 15.5], sport: [88, 31], arena: [120, 408], ...HOUSES } as const;
export const SITE: Record<ProjectId, [number, number]> = { play: [25.5, 0.4], fountain: [25.5, 15], bees: [8.3, 0.4] };

/** A room open at the front, like a stage. */
export function room(k: Kit, wall: string, side: string, a: string, b: string, trim: string) {
  k.box(0, 0, -0.16, 9.5, 6.5, 0.16, '#cfc7dc', { bev: 0.05 });
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) k.box(-4 + i, -2.5 + j, -0.03, 0.985, 0.985, 0.035, (i + j) % 2 ? a : b, { bev: 0.008 });
  k.box(0, 3.1, 0, 9.4, 0.18, 3.4, wall).box(-4.6, 0, 0, 0.18, 6.2, 3.4, side).box(0, 2.99, 0, 9, 0.05, 0.3, trim, { bev: 0.015 }).box(-4.48, 0, 0, 0.05, 6, 0.3, trim, { bev: 0.015 });
}
const counter = (k: Kit, c: string) => { k.box(-0.9, -0.9, 0, 5.4, 1.5, 0.92, c, { bev: 0.07 }).box(-0.9, -0.9, 0.9, 5.7, 1.75, 0.11, CREAM, { bev: 0.04 }); for (let i = 0; i < 7; i++) k.box(-3.2 + i * 0.77, -1.67, 0.15, 0.5, 0.05, 0.6, shade(c, 1.15), { bev: 0.02 }); };
export const board = (g: Group, text: string, w = 3, back = '#4b3a86', x = -0.9) => { const s = sign(text, w, 0.62, back); s.position.set(x, 2.62, -2.97); g.add(s); };

const FOOD: Record<Good, (k: Kit) => void> = {
  apple: (k) => { apple(k.shine(), 0, 0, 0, 0.16); },
  milk: (k) => { k.box(0, 0, 0, 0.22, 0.22, 0.34, '#ffffff', { bev: 0.03 }).box(0, 0, 0.08, 0.226, 0.226, 0.13, '#5b9cf0', { bev: 0.02 }).tube(0, 0, 0.34, 0.06, 0.05, '#5b9cf0'); },
  bread: (k) => { loaf(k, 0, 0, 0, 0.46); },
  cheese: (k) => { cheese(k, 0, 0, 0, 0.2); },
  juice: (k) => { k.tube(0, 0, 0, 0.1, 0.26, '#ff9d2e').tube(0, 0, 0.26, 0.1, 0.08, '#ff9d2e', { r2: 0.05 }).tube(0, 0, 0.33, 0.055, 0.05, '#ffffff').box(0, 0, 0.08, 0.205, 0.12, 0.1, '#ffffff', { bev: 0.02 }); },
};
export const good = (g: Good) => drawn(`good-${g}`, FOOD[g]);
const METAL: Record<string, [string, number]> = { c1: ['#d68a4a', 0.15], c2: ['#cfd3e2', 0.165], c5: ['#e2a33c', 0.18], c10: ['#ffc83d', 0.2], p10: ['#d68a4a', 0.15], p20: ['#e2a33c', 0.165], p50: ['#cfd3e2', 0.18], p100: ['#ffc83d', 0.2] };
/** A coin that leans back a little, so that its number can be read. */
export function coin(id: string) {
  const [c, r] = METAL[id], g = new Group(), n = Number(id.slice(1));
  const m = drawn(`coin-${id}`, (k) => { k.tube(0, 0, r - 0.03, r, 0.06, shade(c, 0.82), { rot: [Math.PI / 2 - 0.35, 0, 0] }).tube(0, -0.013, r - 0.026, r * 0.86, 0.06, c, { rot: [Math.PI / 2 - 0.35, 0, 0] }); });
  const s = sign(id[0] === 'c' ? `${n}` : (n / 100).toFixed(2).replace(/^0/, ''), r * 1.5, r * 1.1, c, '#3b2a4a'); s.position.set(0, r + 0.012, 0.05); s.rotation.x = -0.35;
  g.add(m, s); return g;
}
export function dish() { return drawn('dish', (k) => { k.box(0, 0, 0, 1.95, 1.45, 0.06, '#e9f6f3', { bev: 0.03 }); for (const a of [-1, 1]) k.box(a * 0.95, 0, 0, 0.08, 1.5, 0.14, '#1fae9b', { bev: 0.03 }).box(0, a * 0.72, 0, 1.95, 0.08, 0.14, '#1fae9b', { bev: 0.03 }); }); }

export function market() {
  const g = new Group(), k = new Kit();
  room(k, '#d3f0ea', '#b9e2da', '#f4fbf4', '#cfeede', '#1fae9b');
  k.box(-0.9, 2.55, 0, 6.6, 0.8, 1.0, WOOD, { bev: 0.05 }).box(-0.9, 2.5, 1.0, 6.8, 1.0, 0.09, DARK, { bev: 0.03 });
  for (let i = 0; i < 4; i++) k.box(TRAY(i), 2.45, 1.16, 1.4, 0.85, 0.07, '#c9c4da', { bev: 0.03, rot: [0.38, 0, 0] });
  // fruit stand and striped roof
  k.box(3.5, 2.3, 0, 1.8, 1.1, 0.8, WOOD, { bev: 0.05 }); const fruit = new Kit().shine(); for (const [x, f] of [[2.92, apple], [3.5, tomato], [4.08, orange]] as const) for (let i = 0; i < 6; i++) f(fruit, x - 0.14 + (i % 2) * 0.27, 1.95 + Math.floor(i / 2) * 0.27, 0.8 + Math.floor(i / 2) * 0.07, 0.128, 14); for (let i = 0; i < 4; i++) banana(fruit, 3.5 + (i - 1.5) * 0.04, 1.86 + i * 0.075, 1.02 + i * 0.02, 0.42); g.add(fruit.done());
  for (let i = 0; i < 6; i++) k.box(2.45 + i * 0.42, 2.45, 2.2, 0.41, 1.3, 0.09, i % 2 ? '#ffffff' : '#ff7da0', { bev: 0.02, rot: [0.3, 0, 0] });
  counter(k, '#ff7da0'); g.add(k.done()); board(g, 'MARKET', 3, '#17806f');
  return g;
}
/** Four shelves with names, for parcels. */
export const SHELF = (i: number): [number, number, number] => [-3.55 + i * 1.86, 0.98, -2.45];
export function post() {
  const g = new Group(), k = new Kit();
  room(k, '#dfe6ff', '#c7d2f7', '#ffffff', '#dfe3f5', '#5b7fe8');
  for (let i = 0; i < 4; i++) { const [x] = SHELF(i), c = ['#ff7a59', '#ffc83d', '#1fae9b', '#7b61e0'][i]; k.box(x, 2.5, 0, 1.74, 0.95, 0.96, shade(c, 0.9), { bev: 0.05 }).box(x, 2.95, 0.94, 1.74, 0.08, 1.0, c, { bev: 0.03 }); for (const a of [-1, 1]) k.box(x + a * 0.85, 2.5, 0.94, 0.07, 0.95, 1.0, c, { bev: 0.02 }); }
  k.tube(4.0, 1.9, 0, 0.34, 1.15, '#ff5d5d').cut(4.0, 1.9, 1.15, 0.34, '#ff5d5d', [1, 1, 0.6], [0, 0, 0], [0, 0, -1]).box(4.0, 1.56, 0.86, 0.4, 0.06, 0.08, INK, { bev: 0.02 });
  counter(k, '#5b7fe8'); g.add(k.done()); board(g, 'POST OFFICE', 3.6, '#3a55b8');
  return g;
}
export function parcel(label: string, i: number) {
  const g = new Group(), c = ['#d9a066', '#c98d5a', '#e3b27e'][i % 3];
  g.add(drawn(`parcel${i % 3}`, (k) => { k.box(0, 0, 0, 0.8, 0.5, 0.52, c, { bev: 0.04 }).box(0, 0, 0, 0.12, 0.515, 0.53, ['#ff7a59', '#7b61e0', '#1fae9b'][i % 3], { bev: 0.01 }); }));
  const s = sign(label, 0.76, 0.32, '#ffffff', '#2d2350'); s.position.set(0, 0.27, 0.268); g.add(s);
  return g;
}
export const JAR = { x: -0.9, y: 1.0, z: 0.8 };
export function bank() {
  const g = new Group(), k = new Kit();
  room(k, '#fff0c9', '#f3dfa8', '#fffaf0', '#f3e2bd', '#d99400');
  // the big safe door, and little boxes
  k.box(-0.9, 2.75, 0, 2.6, 0.4, 2.35, '#8d93b8', { bev: 0.08 }).tube(-0.9, 2.5, 1.15, 0.95, 0.2, '#c3c8e4', { rot: [Math.PI / 2, 0, 0] }).tube(-0.9, 2.38, 1.15, 0.78, 0.14, '#a9afd2', { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; k.link([-0.9 - Math.cos(a) * 0.45, 2.25, 1.15 - Math.sin(a) * 0.45], [-0.9 + Math.cos(a) * 0.45, 2.25, 1.15 + Math.sin(a) * 0.45], 0.05, '#ffc83d'); } k.ball(-0.9, 2.22, 1.15, 0.13, '#ffc83d');
  for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) k.box(1.5 + i * 0.75, 2.8, 0.15 + j * 0.56, 0.7, 0.35, 0.52, (i + j) % 2 ? '#1fae9b' : '#33c4b0', { bev: 0.03 }).ball(1.5 + i * 0.75, 2.6, 0.41 + j * 0.56, 0.045, '#ffc83d');
  counter(k, '#d99400'); g.add(k.done()); board(g, 'BANK', 2.4, '#8a5a00');
  return g;
}
/** A glass jar with as many coins as you saved (it shows up to sixty). */
export function jar(saved: number) {
  const k = new Kit(), n = Math.min(60, saved);
  k.tube(0, 0, 0, 0.62, 0.07, '#bfe9f5').ring(0, 0, 1.28, 0.55, 0.05, '#ffffff'); for (let i = 0; i < 8; i++) k.link([Math.cos(i * 0.785) * 0.6, Math.sin(i * 0.785) * 0.6, 0.05], [Math.cos(i * 0.785) * 0.55, Math.sin(i * 0.785) * 0.55, 1.26], 0.014, '#ffffff');
  for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.12 + ((i * 7) % 10) * 0.034; k.tube(Math.cos(a) * q, Math.sin(a) * q, 0.07 + Math.floor(i / 6) * 0.11, 0.15, 0.05, i % 3 ? '#ffc83d' : '#f0b020', { rot: [Math.sin(i) * 0.35, Math.cos(i * 3) * 0.35, 0] }); }
  return k.done();
}
export function phone() { return new Kit().box(0, 0, 0, 0.5, 0.4, 0.16, '#ff5d5d', { bev: 0.05 }).tube(0, -0.06, 0.15, 0.13, 0.04, '#ffffff').link([-0.24, 0.06, 0.27], [0.24, 0.06, 0.27], 0.05, '#ff5d5d').ball(-0.26, 0.04, 0.24, 0.09, '#ff5d5d').ball(0.26, 0.04, 0.24, 0.09, '#ff5d5d').done(); }
export function hall() {
  const g = new Group(), k = new Kit();
  room(k, '#ffe0dc', '#f7c8c2', '#fff7f2', '#f2dcd6', '#e4603f');
  for (const x of [-4.1, 2.3, 4.1]) k.tube(x, 2.7, 0, 0.2, 3.1, '#ffffff').box(x, 2.7, 0, 0.55, 0.5, 0.2, '#ffffff').box(x, 2.7, 3.0, 0.55, 0.5, 0.2, '#ffffff');
  k.box(-0.9, 2.95, 0.75, 4.4, 0.1, 1.55, DARK, { bev: 0.04 }).box(-0.9, 2.9, 0.83, 4.2, 0.06, 1.39, '#f4d9a8', { bev: 0.02 });
  k.tube(3.2, 2.5, 0, 0.05, 2.9, '#ffffff').box(3.58, 2.5, 2.1, 0.75, 0.05, 0.5, '#1fae9b', { bev: 0.02 });
  k.box(-0.9, 0.6, 0, 2.2, 0.8, 0.95, '#c98d5a', { bev: 0.06 }).box(-0.9, 0.6, 0.93, 2.4, 1.0, 0.09, DARK, { bev: 0.03 }); for (const a of [-2.9, 2.6]) k.box(a, -1.3, 0.3, 1.7, 0.5, 0.1, WOOD, { bev: 0.03 }).box(a - 0.65, -1.3, 0, 0.12, 0.4, 0.3, DARK).box(a + 0.65, -1.3, 0, 0.12, 0.4, 0.3, DARK);
  g.add(k.done()); board(g, 'TOWN HALL', 3.4, '#b23c22');
  return g;
}
const BIN = ['#3b82f6', '#1fae9b', '#ffc83d', '#8a5636'];
export const BINS = (i: number): [number, number, number] => [-2.8 + i * 1.65, 1.0, -1.7];
export function bin(i: number, name: string) {
  const g = new Group();
  g.add(drawn(`bin${i}`, (k) => { k.tube(0, 0, 0, 0.42, 1.0, BIN[i], { r2: 0.52 }).ring(0, 0, 1.0, 0.5, 0.05, shade(BIN[i], 0.8)).tube(0, 0, 0.96, 0.46, 0.05, INK); }));
  const s = sign(name, 1.5, 0.42, '#ffffff', '#2d2350'); s.position.set(0, 0.52, 0.56); g.add(s);
  return g;
}
export function park() {
  const g = new Group(), k = new Kit();
  for (const [x, y, s, c] of [[-2.7, 2.9, 0.7, '#62c76b'], [2.7, 2.9, 0.75, '#4fb65a']] as const) tree(k, x, y, s, c);
  k.box(0, 2.9, 0.35, 1.9, 0.5, 0.1, WOOD, { bev: 0.03 }).box(0, 3.14, 0.55, 1.9, 0.08, 0.35, WOOD, { bev: 0.03 }); for (const a of [-0.75, 0.75]) k.box(a, 2.9, -0.15, 0.12, 0.45, 0.5, DARK);
  g.add(k.done()); return g;
}
const RUBBISH: Record<string, (k: Kit) => void> = {
  paper: (k) => { k.box(0, 0, 0, 0.6, 0.42, 0.09, '#ffffff', { bev: 0.02, rot: [0, 0, 0.2] }).box(0, 0, 0.09, 0.42, 0.05, 0.012, INK, { bev: 0, rot: [0, 0, 0.2] }).box(0.03, -0.1, 0.09, 0.4, 0.03, 0.012, '#8d93b8', { bev: 0, rot: [0, 0, 0.2] }); },
  carton: (k) => { k.box(0, 0, 0, 0.55, 0.45, 0.36, '#d9a066', { bev: 0.02 }).box(-0.33, 0, 0.36, 0.26, 0.44, 0.03, '#c98d5a', { bev: 0.005, rot: [0, -0.5, 0] }).box(0.33, 0, 0.36, 0.26, 0.44, 0.03, '#c98d5a', { bev: 0.005, rot: [0, 0.5, 0] }); },
  bottle: (k) => { k.tube(0, 0, 0, 0.14, 0.4, '#3fae7a').tube(0, 0, 0.38, 0.14, 0.14, '#3fae7a', { r2: 0.055 }).tube(0, 0, 0.5, 0.055, 0.16, '#3fae7a').box(0, 0, 0.12, 0.285, 0.16, 0.16, '#fff3c4', { bev: 0.02 }); },
  jar: (k) => { k.tube(0, 0, 0, 0.18, 0.36, '#bfe9f5').ring(0, 0, 0.36, 0.14, 0.03, '#ffffff').tube(0, 0, 0.03, 0.182, 0.12, '#ff9dbb'); },
  can: (k) => { k.tube(0, 0, 0, 0.15, 0.36, '#ff5d5d').tube(0, 0, 0.35, 0.13, 0.03, '#d5d9ea').tube(0, 0, 0.12, 0.153, 0.1, '#ffffff'); },
  cup: (k) => { k.tube(0, 0, 0, 0.12, 0.34, '#ffffff', { r2: 0.17 }).tube(0, 0, 0.33, 0.185, 0.04, '#7b61e0').link([0.03, 0, 0.35], [0.08, 0, 0.6], 0.022, '#ff7a59'); },
  apple: (k) => { core(k, 0, 0, 0, 0.36); },
  banana: (k) => { peel(k, 0, 0, 0, 0.34); },
};
export const rubbish = (id: string) => drawn(`rubbish-${id}`, RUBBISH[id]);

export const project = (id: ProjectId) => drawn(`project-${id}`, (k) => {
  if (id === 'play') {
    k.box(0, 0, -0.14, 6, 5, 0.06, '#f4d9a8', { bev: 0.02 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.link([-1.7 + a * 0.5, 0.9 + b * 0.5, 0], [-1.7 + a * 0.5, 0.9 + b * 0.5, 1.9], 0.07, '#7b61e0');
    k.box(-1.7, 0.9, 1.2, 1.2, 1.2, 0.1, '#ffc83d').tube(-1.7, 0.9, 1.9, 0.95, 0.7, '#ff7a59', { r2: 0.03, n: 4, rot: [0, 0, Math.PI / 4] }).box(-1.7, -0.55, 0.52, 0.8, 2.2, 0.08, '#4fb0f0', { bev: 0.03, rot: [0.6, 0, 0] });
    for (const a of [0.4, 2.6]) k.link([a, 0.4, 0], [a, 0.9, 2.1], 0.06, '#1fae9b').link([a, 1.4, 0], [a, 0.9, 2.1], 0.06, '#1fae9b'); k.link([0.4, 0.9, 2.1], [2.6, 0.9, 2.1], 0.06, '#1fae9b');
    for (const x of [1, 2]) { for (const a of [-0.2, 0.2]) k.link([x + a, 0.9, 2.1], [x + a, 0.8, 0.6], 0.018, INK); k.box(x, 0.8, 0.54, 0.5, 0.26, 0.07, '#ff5d5d', { bev: 0.02 }); }
    k.link([1.0, -1.5, 0.2], [2.8, -1.5, 0.7], 0.08, '#ff7da0').tube(1.9, -1.5, 0, 0.2, 0.42, '#7b61e0', { r2: 0.08 });
  } else if (id === 'fountain') {
    k.tube(0, 0, -0.14, 2.6, 0.06, '#efe6d8').tube(0, 0, -0.1, 1.5, 0.5, '#d5d0e6').tube(0, 0, 0.3, 1.32, 0.12, '#6fd0f5', { glow: 1.1 }).tube(0, 0, 0.3, 0.2, 0.9, '#d5d0e6', { r2: 0.13 }).tube(0, 0, 1.1, 0.35, 0.2, '#d5d0e6', { r2: 0.65 }).tube(0, 0, 1.26, 0.55, 0.06, '#6fd0f5', { glow: 1.1 }).link([0, 0, 1.3], [0, 0, 1.85], 0.07, '#bfeaff');
    for (let i = 0; i < 8; i++) { const a = i * 0.785; k.link([Math.cos(a) * 0.6, Math.sin(a) * 0.6, 1.26], [Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0.45], 0.035, '#bfeaff').ball(Math.cos(a) * 0.3, Math.sin(a) * 0.3, 1.75, 0.05, '#e6f8ff'); }
    for (const a of [-1, 1]) k.box(a * 2.6, -1.4, 0.3, 1.5, 0.45, 0.1, WOOD).box(a * 2.6 - 0.55, -1.4, -0.15, 0.12, 0.4, 0.45, DARK).box(a * 2.6 + 0.55, -1.4, -0.15, 0.12, 0.4, 0.45, DARK);
  } else {
    k.box(0, 0, -0.14, 5.4, 4.6, 0.12, '#9a6238', { bev: 0.05 });
    ['#ff7da0', '#ffc83d', '#ffffff', '#ff7a59', '#b79bff'].forEach((c, r) => { for (let i = 0; i < 9; i++) flower(k, -2.3 + i * 0.57, 1.2 - r * 0.72, c); });
    for (const x of [-1.5, 1.4]) k.box(x, 1.9, 0, 0.9, 0.7, 0.8, '#ffe27a', { bev: 0.06 }).box(x, 1.9, 0.8, 1.05, 0.85, 0.14, '#ff9d4d', { bev: 0.04 }).box(x, 1.54, 0.12, 0.4, 0.04, 0.09, INK, { bev: 0.01 });
    for (const [x, y, z] of [[-0.8, 0.5, 1], [0.7, -0.2, 1.2], [1.9, 0.8, 0.95], [-1.9, -0.7, 1.05]]) k.ball(x, y, z, 0.09, '#ffc83d', [1.4, 1, 1]).ball(x + 0.03, y, z, 0.075, INK, [0.4, 1.25, 1.25]).ball(x, y + 0.08, z + 0.1, 0.06, '#ffffff', [0.7, 1.3, 0.3]).ball(x, y - 0.08, z + 0.1, 0.06, '#ffffff', [0.7, 1.3, 0.3]);
  }
});
/** Ropes around the place where the town is building now. */
export const site = () => drawn('site', (k) => { k.box(0, 0, -0.14, 5, 4, 0.06, '#c98d5a', { bev: 0.02 }); for (const a of [-1, 1]) for (const b of [-1, 1]) k.tube(a * 2.4, b * 1.9, 0, 0.16, 0.5, '#ff7a59', { r2: 0.03 }).tube(a * 2.4, b * 1.9, 0.2, 0.125, 0.12, '#ffffff', { r2: 0.09 }); for (let i = 0; i < 4; i++) k.box(-0.9, 0.3, i * 0.13, 1.6 - i * 0.2, 0.5, 0.12, WOOD, { bev: 0.02 }); for (let i = 0; i < 6; i++) k.box(1 + (i % 3) * 0.36, 0.4, Math.floor(i / 3) * 0.2, 0.34, 0.3, 0.19, '#e4603f', { bev: 0.02 }); });

/** The green south of the houses: a football pitch, a pond, trees and benches. */
export function green() {
  const k = new Kit(), { x, z, w, d } = PITCH, line = (a: number, b: number, l: number, m: number) => k.box(a, -b, -0.115, l, m, 0.012, '#ffffff', { bev: 0 });
  for (let i = 0; i < 7; i++) k.box(x - w + 1 + i * 2, -z, -0.17, 2, d * 2, 0.05, i % 2 ? '#7fd070' : '#69bd5b', { bev: 0 });
  line(x, z - d, w * 2, 0.1); line(x, z + d, w * 2, 0.1); for (const a of [-w, 0, w]) line(x + a, z, 0.1, d * 2); for (const a of [-1, 1]) { line(x + a * (w - 1.7), z, 0.08, 4.4); for (const b of [-2.2, 2.2]) line(x + a * (w - 0.85), z + b, 1.7, 0.08); }
  k.ring(x, -z, -0.105, 1.3, 0.05, '#ffffff', { s: [1, 1, 0.15] });
  k.tube(POND.x, -POND.z, -0.17, POND.r + 0.25, 0.08, '#e9d9b4', { r2: POND.r + 0.1 }).tube(POND.x, -POND.z, -0.12, POND.r, 0.06, '#6fd0f5', { glow: 1.05 });
  for (const [a, b, r] of [[-1.7, 1.1, 0.36], [1.5, -1.3, 0.42], [0.4, 2, 0.3]]) k.tube(POND.x + a, -POND.z + b, -0.05, r, 0.03, '#4fb65a').ball(POND.x + a, -POND.z + b, 0.05, 0.1, '#ff9dbb', [1, 1, 0.7]);
  k.box(17, -23.4, -0.172, 1.6, 7, 0.05, '#efe6d8', { bev: 0.02 });
  for (const [a, b] of [[8, 23], [17.0, 32.8], [25, 33.4]]) { k.box(a, -b, 0.3, 1.7, 0.45, 0.1, WOOD, { bev: 0.03 }); for (const c of [-0.65, 0.65]) k.box(a + c, -b, -0.15, 0.12, 0.4, 0.45, DARK); }
  TREES.slice(9, 16).forEach(([a, b], i) => tree(k, a, -b, 1 + (i % 3) * 0.25, ['#4fb65a', '#62c76b', '#8ccf58'][i % 3]));
  for (let i = 0; i < 26; i++) { const a = -12 + ((i * 17) % 56), b = 22 + ((i * 7) % 12); if (Math.hypot(a - POND.x, b - POND.z) > 3.8 && (Math.abs(a - x) > w + 1 || Math.abs(b - z) > d + 0.6)) flower(k, a, -b, ['#ff7da0', '#ffc83d', '#ffffff', '#b79bff'][i % 4]); }
  return k.done();
}
export const duck = () => drawn('duck', (k) => { k.ball(0, 0, 0.1, 0.24, '#fff3c4', [0.8, 1.25, 0.7]).ball(0, -0.24, 0.36, 0.14, '#fff3c4').tube(0, -0.36, 0.33, 0.05, 0.1, '#ff9d2e', { r2: 0.03, rot: [Math.PI / 2, 0, 0] }).ball(0, 0.28, 0.2, 0.09, '#fff3c4', [0.7, 1.1, 0.7]); for (const a of [-1, 1]) k.ball(a * 0.07, -0.35, 0.41, 0.022, INK).ball(a * 0.18, 0.02, 0.14, 0.14, '#f3dfa0', [0.4, 1.2, 0.7]); });
export const purse = () => drawn('purse', (k) => { k.ball(0, 0, 0.16, 0.24, '#e4603f', [1.1, 0.6, 0.75]).box(0, 0, 0.27, 0.38, 0.12, 0.06, '#ffc83d', { bev: 0.02 }).ball(0, 0, 0.36, 0.05, '#ffc83d'); });

/** Playground, farm, camp and beach. Each is its own mesh, so that only what you see is drawn. */
export function fun() {
  const g = new Group(), k = new Kit(), [sx, sz] = FUN.slide, [wx, wz] = FUN.swing, [tx, tz] = FUN.tramp;
  k.box(60.5, -1.6, -0.172, 19.5, 6.4, 0.05, '#f4d9a8', { bev: 0.02 });
  // slide
  for (const a of [-0.55, 0.55]) for (const b of [0, 1]) k.link([sx + a, -sz + b, 0], [sx + a, -sz + b, 3.1], 0.07, '#7b61e0');
  k.box(sx, -sz + 0.5, 2.0, 1.3, 1.2, 0.1, '#ffc83d').tube(sx, -sz + 0.5, 3.1, 1.05, 0.75, '#ff7a59', { r2: 0.03, n: 4, rot: [0, 0, Math.PI / 4] });
  for (const a of [-0.3, 0, 0.3]) k.link([sx + a, -sz, 2.02], [sx + a, -sz - 2.7, 0.3], 0.17, '#4fb0f0').link([sx + a, -sz - 2.7, 0.3], [sx + a, -sz - 3.3, 0.2], 0.17, '#4fb0f0'); for (const a of [-0.5, 0.5]) k.link([sx + a, -sz, 2.25], [sx + a, -sz - 2.8, 0.5], 0.08, '#ffffff');
  for (const a of [-0.4, 0.4]) k.link([sx + a, -sz + 1.9, 0], [sx + a, -sz + 1.1, 2.1], 0.05, '#ffffff'); for (let i = 1; i < 6; i++) k.link([sx - 0.4, -sz + 1.9 - i * 0.14, i * 0.36], [sx + 0.4, -sz + 1.9 - i * 0.14, i * 0.36], 0.045, '#ff7da0');
  // swing frame
  for (const a of [-2, 2]) k.link([wx + a, -wz - 0.9, 0], [wx + a, -wz, 2.8], 0.08, '#1fae9b').link([wx + a, -wz + 0.9, 0], [wx + a, -wz, 2.8], 0.08, '#1fae9b'); k.link([wx - 2, -wz, 2.8], [wx + 2, -wz, 2.8], 0.08, '#1fae9b');
  // trampoline
  k.tube(tx, -tz, 0, 1.85, 0.16, '#3a55b8').tube(tx, -tz, 0.14, 1.55, 0.04, '#2d2350').ring(tx, -tz, 0.16, 1.72, 0.14, '#ff7da0', { s: [1, 1, 0.6] });
  // balloon stand
  const [bx, bz] = FUN.balloon; k.box(bx, -bz + 0.9, -0.1, 1.2, 0.6, 0.8, '#ff7da0', { bev: 0.06 }).box(bx, -bz + 0.9, 0.7, 1.4, 0.8, 0.09, CREAM, { bev: 0.03 }); [['#ff5d5d', -0.5], ['#ffc83d', 0], ['#4fb0f0', 0.5]].forEach(([c, a], i) => { k.link([bx, -bz + 0.9, 0.8], [bx + Number(a), -bz + 0.9, 2.1 + (i % 2) * 0.3], 0.012, '#ffffff').ball(bx + Number(a), -bz + 0.9, 2.35 + (i % 2) * 0.3, 0.3, String(c), [1, 1, 1.15]); });
  TREES.slice(16, 21).forEach(([a, b], i) => tree(k, a, -b, 1 + (i % 3) * 0.15, ['#4fb65a', '#8ccf58', '#62c76b'][i % 3])); g.add(k.done());
  // farm
  const f = new Kit(), [ax, az] = FUN.barn; f.box(ax, -az, -0.12, 6.4, 3.2, 2.6, '#d64a3a', { bev: 0.06 }).box(ax, -az - 0.85, 2.7, 6.9, 2.2, 0.16, '#5a4632', { bev: 0.04, rot: [0.5, 0, 0] }).box(ax, -az + 0.85, 2.7, 6.9, 2.2, 0.16, '#5a4632', { bev: 0.04, rot: [-0.5, 0, 0] }).box(ax, -az - 1.62, -0.1, 1.9, 0.08, 1.9, '#ffffff', { bev: 0.02 }).box(ax, -az - 1.66, -0.08, 1.7, 0.08, 1.78, '#a8352a', { bev: 0.02 }).link([ax - 0.8, -az - 1.72, 0], [ax + 0.8, -az - 1.72, 1.65], 0.05, '#ffffff').link([ax + 0.8, -az - 1.72, 0], [ax - 0.8, -az - 1.72, 1.65], 0.05, '#ffffff'); for (const a of [-2.3, 2.3]) f.box(ax + a, -az - 1.62, 0.9, 0.9, 0.08, 0.8, '#ffffff', { bev: 0.02 }).box(ax + a, -az - 1.65, 0.98, 0.74, 0.08, 0.64, '#8fd8f7', { bev: 0.02 });
  for (const [a, b] of BEDS) f.box(a, -b, -0.16, 1.35, 1.5, 0.12, '#8a5636', { bev: 0.05 }); f.ball(51, -22.4, 0.4, 0.55, '#ffd75e', [1.1, 0.9, 0.8]).ball(51.9, -23, 0.3, 0.42, '#f0c24a', [1.1, 0.9, 0.8]);
  for (let i = 0; i < 5; i++) for (const z of [22.4, 33]) f.link([60.6 + i * 1.5, -z, 0], [60.6 + i * 1.5, -z, 0.75], 0.07, WOOD); for (const z of [22.4, 33]) for (const h of [0.35, 0.65]) f.link([60.4, -z, h], [66.8, -z, h], 0.045, WOOD);
  TREES.slice(21, 24).forEach(([a, b]) => tree(f, a, -b, 1.1, '#62c76b')); g.add(f.done());
  // camp
  const c = new Kit(), [cx, cz] = FUN.fire; for (let i = 0; i < 9; i++) c.ball(cx + Math.cos(i * 0.7) * 0.62, -cz + Math.sin(i * 0.7) * 0.62, -0.02, 0.17, '#a9a4bd'); for (let i = 0; i < 3; i++) c.link([cx + Math.cos(i * 2.1) * 0.4, -cz + Math.sin(i * 2.1) * 0.4, 0], [cx - Math.cos(i * 2.1) * 0.1, -cz - Math.sin(i * 2.1) * 0.1, 0.4], 0.09, DARK);
  for (const a of [-2, 2]) c.link([cx + a, -cz - 0.8, 0.12], [cx + a, -cz + 0.8, 0.12], 0.24, '#8a5636'); c.tube(cx, -cz + 3.4, -0.1, 1.7, 2.4, '#ff9d4d', { r2: 0.05, n: 4, rot: [0, 0, Math.PI / 4] }).tube(cx, -cz + 2.72, -0.08, 0.72, 1.4, '#5a3a22', { r2: 0.03, n: 4, rot: [0, 0, Math.PI / 4] });
  TREES.slice(24, 30).forEach(([a, b], i) => { for (let n = 0; n < 3; n++) c.tube(a, -b, 0.6 + n * 0.75, 1.15 - n * 0.28, 1.1, ['#2f8f5b', '#3fa65a'][i % 2], { r2: 0.05, n: 9 }); c.tube(a, -b, -0.1, 0.18, 0.8, '#8a5636'); }); g.add(c.done());
  // beach and sea
  const b = new Kit(); b.box(57, -(SAND + 5), -0.19, 174, 10.6, 0.08, '#f7e2ae', { bev: 0.05 }).box(57, -(SEA + 24), -0.13, 174, 48, 0.05, '#4fc0ee', { bev: 0.02 }).box(57, -(SEA + 0.5), -0.09, 174, 0.5, 0.02, '#e6f8ff', { bev: 0 }).box(57, -(SEA + 2.6), -0.09, 174, 0.16, 0.02, '#bfeaff', { bev: 0 });
  TREES.slice(30).forEach(([a, z]) => { b.link([a, -z, -0.1], [a + 0.25, -z, 1.5], 0.15, '#b98550').link([a + 0.25, -z, 1.5], [a + 0.65, -z, 2.9], 0.12, '#b98550'); for (let i = 0; i < 7; i++) { const q = i * 0.9; b.link([a + 0.65, -z, 2.95], [a + 0.65 + Math.cos(q) * 0.8, -z + Math.sin(q) * 0.8, 3.1], 0.12, '#3fae5a').link([a + 0.65 + Math.cos(q) * 0.8, -z + Math.sin(q) * 0.8, 3.1], [a + 0.65 + Math.cos(q) * 1.45, -z + Math.sin(q) * 1.45, 2.6], 0.08, '#4fc26b'); } });
  for (const [x, c1] of [[6.5, '#ff5d5d'], [38, '#4fb0f0'], [60, '#ffc83d']] as const) { b.link([x, -39, -0.1], [x, -39, 2.2], 0.05, '#ffffff').tube(x, -39, 1.9, 1.4, 0.55, c1, { r2: 0.05, n: 8 }).box(x + 0.9, -39.7, -0.12, 0.9, 2, 0.05, '#ffffff', { bev: 0.02 }).box(x + 0.9, -39.7, -0.1, 0.45, 2, 0.05, c1, { bev: 0.02 }); }
  for (let i = 0; i < 36; i++) b.ball(-11 + i * 4.2, -(38.4 + ((i * 13) % 9) * 0.45), -0.08, 0.1, ['#ffd1dc', '#ffffff', '#ffb27a'][i % 3], [1.2, 1, 0.5]); g.add(b.done());
  return g;
}
export const swing = () => drawn('swing', (k) => { for (const a of [-0.3, 0.3]) k.link([a, 0, 0], [a, 0, -2.15], 0.025, INK); k.box(0, 0, -2.2, 0.75, 0.32, 0.08, '#ff5d5d', { bev: 0.03 }); });
export const tile = (c: string) => drawn(`tile${c}`, (k) => { k.box(0, 0, 0, 1.42, 2.8, 0.1, c, { bev: 0.04 }); });
export const scooter = () => drawn('scooter', (k) => { k.box(0, 0, 0.12, 0.34, 1.15, 0.07, '#ff7a59', { bev: 0.03 }).link([0, -0.52, 0.16], [0, -0.6, 1.0], 0.04, '#d5d9ea').link([-0.28, -0.6, 1.0], [0.28, -0.6, 1.0], 0.045, INK); for (const y of [-0.62, 0.55]) k.tube(-0.05, y, 0.12, 0.13, 0.1, INK, { rot: [0, Math.PI / 2, 0] }); });
export const balloon = (c: string) => drawn(`balloon${c}`, (k) => { k.ball(0, 0, 1.0, 0.34, c, [1, 1, 1.15]).tube(0, 0, 0.58, 0.06, 0.06, c).link([0, 0, 0], [0, 0, 0.6], 0.012, '#ffffff'); });
export const sheep = () => drawn('sheep', (k) => { for (const a of [-0.15, 0.15]) for (const b of [-0.2, 0.22]) k.link([a, b, 0], [a, b, 0.3], 0.05, INK); k.ball(0, 0, 0.5, 0.33, '#ffffff', [0.95, 1.2, 0.85]); for (let i = 0; i < 12; i++) k.ball(Math.cos(i * 2.4) * 0.24, -0.3 + i * 0.055, 0.5 + Math.sin(i * 2.4) * 0.2, 0.15, i % 2 ? '#ffffff' : '#f4f0fa'); k.ball(0, -0.5, 0.62, 0.17, '#4b3a5a', [0.85, 1, 1]); for (const a of [-1, 1]) k.ball(a * 0.18, -0.46, 0.68, 0.07, '#4b3a5a', [1.4, 0.6, 0.7]).ball(a * 0.07, -0.655, 0.66, 0.035, '#ffffff').ball(a * 0.07, -0.685, 0.66, 0.018, INK); });
export const carrot = () => drawn('carrot', (k) => { carrotLying(k, 0, 0, 0, 0.42, true); });
export const flame = () => drawn('flame', (k) => { k.tube(0, 0, 0, 0.26, 0.75, '#ff7a2e', { r2: 0.02, glow: 1.5 }).tube(0.06, -0.08, 0, 0.17, 0.5, '#ffd75e', { r2: 0.02, glow: 1.7 }); });
export const sandcastle = (n: number) => drawn(`castle${n}`, (k) => {
  const S = '#e9c77f', D = '#d9b066', tower = (x: number, y: number, r: number, h: number) => { k.tube(x, y, 0, r, h, S, { r2: r * 0.86 }); for (let i = 0; i < 5; i++) k.box(x + Math.cos(i * 1.257) * r * 0.66, y + Math.sin(i * 1.257) * r * 0.66, h, r * 0.4, r * 0.4, r * 0.34, D, { bev: 0.01 }); };
  k.ball(0, 0, -0.02, 0.75, S, [1.1, 1, 0.2]); tower(0, 0, 0.34, 0.6); if (n > 1) for (const a of [-1, 1]) tower(a * 0.55, -0.1, 0.22, 0.45); if (n > 2) { tower(0, 0.05, 0.24, 1.15); k.box(0, -0.36, 0, 0.24, 0.1, 0.34, '#8a5636', { bev: 0.04 }); }
  if (n > 3) { k.link([0, 0.05, 1.15], [0, 0.05, 1.85], 0.02, '#ffffff').box(0.2, 0.05, 1.55, 0.36, 0.02, 0.26, '#ff5d7d', { bev: 0.005 }); for (let i = 0; i < 6; i++) k.ball(Math.cos(i * 1.05) * 0.82, Math.sin(i * 1.05) * 0.75, 0.04, 0.08, ['#ffd1dc', '#ffffff'][i % 2], [1.2, 1, 0.6]); }
});
