// Palm Avenue and Sunset Walk: villas in four building styles, each with a garden, a pool, a hedge and a gate. Made in code.
import { Group } from 'three';
import { GATE, HALF, HEDGE, PALMS, PLOTS, SQUARE, type HostId, type Plot } from '../world/estate.ts';
import type { Kit } from './kit.ts';
import { drawn, flower, shade, sign } from './models.ts';
import { palm_ as palm, street } from './villa.ts';

const GLASS = '#bfe8ff', WARM = '#ffe6a6', WHITE = '#ffffff', LEAF = '#4fa860', GOLD = '#e8b33c';
const win = (k: Kit, x: number, y: number, z: number, w: number, h: number, lit = false) => k.box(x, y, z, w + 0.16, 0.08, h + 0.16, WHITE, { bev: 0.02 }).box(x, y - 0.03, z + 0.08, w, 0.08, h, lit ? WARM : GLASS, { bev: 0.01, glow: lit ? 1.25 : 1.08 }).box(x, y - 0.08, z + 0.08, 0.05, 0.04, h, WHITE, { bev: 0 });
/** Tiles in soft waves, like on old houses by the sea. */
const tiles = (k: Kit, x: number, y: number, z: number, w: number, d: number, c: string) => { const s = 0.42, l = d / 2 / Math.cos(s); for (const a of [-1, 1]) { k.box(x, y + a * d / 4, z + d / 4 * Math.tan(s) - 0.06, w, l + 0.08, 0.14, c, { bev: 0.03, rot: [-a * s, 0, 0] }); const n = Math.round(w / 0.42); for (let i = 0; i < n; i++) k.link([x - w / 2 + (i + 0.5) * w / n, y + a * d / 2, z + 0.06], [x - w / 2 + (i + 0.5) * w / n, y + a * 0.05, z + d / 2 * Math.tan(s) + 0.06], 0.1, i % 3 ? shade(c, 1.05) : shade(c, 0.88)); } k.link([x - w / 2, y, z + d / 2 * Math.tan(s) + 0.08], [x + w / 2, y, z + d / 2 * Math.tan(s) + 0.08], 0.15, shade(c, 0.8)); };
const arch = (k: Kit, x: number, y: number, r: number, h: number, c: string, back: string) => { k.box(x, y + 0.05, -0.1, r * 2, 0.1, h, back, { bev: 0.01 }).tube(x, y + 0.1, h - 0.15, r, 0.1, back, { rot: [Math.PI / 2, 0, 0] }).ring(x, y, h - 0.1, r + 0.05, 0.11, c, { rot: [Math.PI / 2, 0, 0] }); for (const a of [-1, 1]) k.tube(x + a * (r + 0.05), y, -0.1, 0.13, h, c); };
const door = (k: Kit, x: number, y: number, c: string) => { k.box(x, y, -0.1, 1.5, 0.14, 2.5, WHITE, { bev: 0.04 }).box(x, y - 0.05, -0.1, 1.2, 0.14, 2.25, c, { bev: 0.03 }).box(x, y - 0.13, 1.1, 0.7, 0.03, 0.8, shade(c, 1.15), { bev: 0.01 }).ball(x + 0.42, y - 0.18, 0.95, 0.07, GOLD).box(x, y - 0.75, -0.14, 2.2, 1.1, 0.12, '#efe6da', { bev: 0.03 }); };
/** The house itself, from its back wall at y 0 to its front at y -6. */
const HOUSE: Record<Plot['style'], (k: Kit, w: string, r: string) => void> = {
  // white boxes on boxes, a roof terrace and a long window
  cube: (k, w, r) => {
    k.box(0, -3, -0.12, 14, 6, 3, w, { bev: 0.08 }).box(-2.4, -2.7, 2.9, 8.6, 5.2, 2.7, shade(w, 0.96), { bev: 0.08 }).box(0, -3, 2.84, 14.4, 6.4, 0.18, WHITE, { bev: 0.05 }).box(-2.4, -2.9, 5.55, 9.4, 6, 0.2, r, { bev: 0.05 }).box(5, -5.96, -0.1, 3.2, 0.1, 2.2, '#5a6272', { bev: 0.03 });
    for (let i = 0; i < 4; i++) k.box(5, -6.03, 0.25 + i * 0.5, 2.9, 0.04, 0.04, '#7e8798', { bev: 0 }); win(k, -4.4, -6.03, 0.5, 4, 1.7); win(k, -0.7, -6.03, 0.5, 1.8, 1.7, true); win(k, -4.4, -5.33, 3.5, 2.6, 1.5, true); win(k, -0.6, -5.33, 3.5, 3, 1.5); door(k, 2.2, -6, r);
    for (let i = 0; i < 6; i++) k.link([2.3 + i * 0.9, -5.9, 3], [2.3 + i * 0.9, -5.9, 3.75], 0.03, WHITE); k.link([2.3, -5.9, 3.75], [6.9, -5.9, 3.75], 0.045, WHITE).tube(4.4, -3, 3, 0.05, 2.1, WHITE).tube(4.4, -3, 4.7, 1.3, 0.5, r, { r2: 0.06, n: 10 }).box(4.4, -4.3, 3, 1.6, 0.7, 0.35, r, { bev: 0.08 });
  },
  // warm walls, arches and red tiles, with a small tower
  casa: (k, w, r) => {
    k.box(-1, -3.2, -0.12, 12, 5.6, 3.1, w, { bev: 0.12 }).box(-4.6, -3.4, 2.9, 4.4, 4.6, 2.4, w, { bev: 0.12 }).tube(5.6, -3.4, -0.12, 1.5, 5.4, w, { bev: 0.06 }).tube(5.6, -3.4, 5.2, 1.75, 1.4, r, { r2: 0.06, n: 14 }).ball(5.6, -3.4, 6.65, 0.12, GOLD);
    tiles(k, 1.4, -3.2, 2.95, 7.6, 6.4, r); tiles(k, -4.6, -3.4, 5.25, 5, 5.4, r); for (const x of [-5.4, -3.2, -1]) { arch(k, x, -6.05, 0.75, 1.75, WHITE, '#7fb8d8'); } door(k, 2.2, -6.02, shade(r, 0.8)); k.box(2.2, -6.5, 2.5, 2.4, 1, 0.12, r, { bev: 0.04 }); win(k, -4.6, -5.74, 3.4, 1.7, 1.2, true); win(k, 5.6, -4.92, 3.1, 0.8, 1.2, true); win(k, 5.6, -4.92, 0.9, 0.8, 1.2);
    k.box(-4.6, -6, 3, 2.6, 0.7, 0.1, WHITE, { bev: 0.03 }); for (let i = 0; i < 7; i++) k.link([-5.8 + i * 0.4, -6.28, 3.1], [-5.8 + i * 0.4, -6.28, 3.6], 0.025, '#3b3148'); k.link([-5.85, -6.28, 3.6], [-3.35, -6.28, 3.6], 0.035, '#3b3148'); for (let i = 0; i < 7; i++) k.ball(-5.7 + i * 0.37, -6.34, 3.14, 0.13, ['#ff5fa2', '#ffb347', '#ffffff'][i % 3]);
  },
  // round corners, fins and gold lines, like an old cinema
  deco: (k, w, r) => {
    k.box(0, -3, -0.12, 10, 5.8, 4.8, w, { bev: 0.1 }); for (const a of [-1, 1]) { k.tube(a * 5, -3.2, -0.12, 2.1, 3.7, w, { bev: 0.06 }).tube(a * 5, -3.2, 3.55, 2.25, 0.2, r); for (const q of [-0.9, 0, 0.9]) { const s = Math.sin(q), c = Math.cos(q); k.box(a * 5 + s * 2.08, -3.2 - c * 2.08, 1, 0.9, 0.08, 1.5, q ? GLASS : WARM, { bev: 0.02, glow: q ? 1.08 : 1.25, rot: [0, 0, s ? -q * -1 : 0] }); } for (const z of [0.6, 2.75]) k.ring(a * 5, -3.2, z, 2.13, 0.045, GOLD); }
    k.box(0, -3, 4.65, 10.4, 6.2, 0.2, r, { bev: 0.05 }).box(0, -5.6, 4.8, 3.2, 0.7, 1.6, w, { bev: 0.08 }).box(0, -5.7, 6.35, 3.6, 0.9, 0.18, r, { bev: 0.05 }); for (const x of [-1.1, -0.55, 0, 0.55, 1.1]) k.box(x, -6, 2.9 - Math.abs(x) * 0.5, 0.14, 0.3, 3.2, GOLD, { bev: 0.04 });
    door(k, 2.2, -5.92, shade(r, 0.85)); win(k, -1.6, -5.92, 0.6, 2.6, 1.7); win(k, -2.6, -5.92, 3.1, 1.2, 1.1, true); win(k, 2.6, -5.92, 3.1, 1.2, 1.1, true); k.box(2.2, -6.5, 2.55, 3, 1.3, 0.14, r, { bev: 0.05 }); for (let i = 0; i < 7; i++) k.ball(0.9 + i * 0.43, -7.16, 2.62, 0.055, '#fff3c4', [1, 1, 1], { glow: 1.6 });
  },
  // a house of glass under one long roof
  glass: (k, w, r) => {
    k.box(0, -3, -0.12, 13.6, 5.6, 0.2, '#efe6da').box(-5.2, -3, 0, 3, 5.4, 3.2, w, { bev: 0.06 }).box(1.4, -1, 0, 10.2, 1.4, 3.2, shade(w, 0.93), { bev: 0.05 }); for (let i = 0; i < 6; i++) if (i !== 3) k.box(-2.8 + i * 1.7, -5.7, 0.05, 1.6, 0.07, 3, '#cdeffd', { bev: 0.01, glow: 1.12 }); for (let i = 0; i < 7; i++) k.link([-3.65 + i * 1.7, -5.72, 0], [-3.65 + i * 1.7, -5.72, 3.1], 0.055, WHITE);
    k.box(6.6, -3.2, 0.05, 0.07, 4.8, 3, '#cdeffd', { bev: 0.01, glow: 1.12 }).box(0.3, -3.4, 3.1, 15, 7, 0.24, WHITE, { bev: 0.06 }).box(0.3, -3.2, 3.32, 14.2, 6.2, 0.12, r, { bev: 0.04 }).box(-3.4, -2.6, 3.4, 6, 4, 2, w, { bev: 0.08 }).box(-3.4, -2.6, 5.35, 6.6, 4.8, 0.18, r, { bev: 0.05 }); win(k, -3.4, -4.62, 3.75, 4.6, 1.3, true); door(k, 2.3, -5.76, shade(r, 0.9));
    // you see a bit of the room: a sofa and a lamp
    k.box(-1.4, -3.4, 0.08, 2, 0.8, 0.45, r, { bev: 0.1 }).box(-1.4, -3, 0.4, 2, 0.24, 0.5, r, { bev: 0.08 }).tube(5, -3, 0.08, 0.05, 1.5, GOLD).tube(5, -3, 1.5, 0.36, 0.4, '#fff0b8', { r2: 0.2, glow: 1.4 }).box(-5.2, -5.74, 1.2, 1.6, 0.08, 1.2, WARM, { bev: 0.02, glow: 1.2 });
  },
};
/** What each star is proud of stands in the garden. */
const PRIDE: Record<HostId, (k: Kit) => void> = {
  zuzu: (k) => { k.link([0, 0, 0.5], [0, 0, 1.9], 0.09, '#8d93a8').ball(0, 0, 2.3, 0.42, '#d7dbe8').ring(0, 0, 2.2, 0.42, 0.06, '#ff5fa2'); for (let i = 0; i < 5; i++) k.ring(0, 0, 2.02 + i * 0.13, Math.sqrt(Math.max(0.02, 0.176 - (i * 0.13 - 0.28) ** 2)), 0.018, '#8d93a8'); },
  brock: (k) => { k.box(0, 0, 0.9, 1.1, 0.6, 0.7, '#2b2f3a', { bev: 0.08 }).tube(0.75, 0, 1.25, 0.2, 0.5, '#5a6272', { rot: [0, Math.PI / 2, 0], r2: 0.28 }); for (const a of [-0.3, 0.3]) k.tube(a, 0.12, 1.95, 0.32, 0.24, GOLD, { rot: [Math.PI / 2, 0, 0] }); for (const a of [-0.5, 0, 0.5]) k.link([0, 0, 0.95], [a, a ? 0.3 : -0.45, 0.45], 0.05, '#8d93a8'); },
  odette: (k) => { for (const a of [-1, 1]) k.box(a * 0.5, 0, 1.0, 1.02, 0.12, 1.2, '#fffaf0', { bev: 0.03, rot: [0.25, 0, a * -0.22] }).box(a * 0.52, 0.08, 0.95, 1.1, 0.08, 1.3, '#7b61e0', { bev: 0.03, rot: [0.25, 0, a * -0.22] }); for (let i = 0; i < 5; i++) for (const a of [-1, 1]) k.box(a * 0.5, -0.24 + i * 0.045, 1.2 + i * 0.17, 0.7, 0.02, 0.03, '#8d86a0', { bev: 0, rot: [0.25, 0, a * -0.22] }); k.link([0.9, -0.3, 0.6], [1.15, -0.1, 2.3], 0.035, GOLD); },
  nino: (k) => { k.tube(0, 0, 0.6, 0.62, 0.7, '#c23b34', { r2: 0.72, bev: 0.06 }).tube(0, 0, 1.26, 0.7, 0.05, '#ffcf7a', { glow: 1.1 }); for (const [a, b, c] of [[0.2, 0.1, '#ff5d3a'], [-0.25, -0.1, '#62c76b'], [0.05, -0.3, '#ffd84d'], [-0.1, 0.3, '#ff9d2e']] as const) k.ball(a, b, 1.34, 0.15, c); for (const a of [-1, 1]) k.ring(a * 0.78, 0, 1.05, 0.16, 0.05, '#8a2a24', { rot: [Math.PI / 2, 0, 0] }); k.link([0.3, 0.2, 1.3], [0.7, 0.4, 2.2], 0.05, '#a8632f'); },
  tansy: (k) => { k.ball(0, 0, 1.35, 0.72, GOLD); for (let i = 0; i < 12; i++) { const v = 1 - (i + 0.5) / 6, r = Math.sqrt(1 - v * v), a = i * 2.4; k.ball(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, 1.35 + v * 0.6, 0.17, '#b9801e', [1, 1, 1]); } },
  juno: (k) => { k.box(0, 0, 0.75, 0.9, 0.7, 0.85, '#8fd8d0', { bev: 0.1 }).box(0, 0, 1.68, 0.66, 0.56, 0.5, '#d7dbe8', { bev: 0.1 }).link([0, 0, 2.15], [0, 0, 2.5], 0.03, '#5a6272').ball(0, 0, 2.58, 0.1, '#ff5d5d', [1, 1, 1], { glow: 1.5 }); for (const a of [-1, 1]) k.ball(a * 0.16, -0.29, 1.95, 0.09, '#26304a').link([a * 0.5, 0, 1.45], [a * 0.85, -0.25, 1.05], 0.08, '#5a6272').ball(a * 0.85, -0.25, 1, 0.12, '#ffc83d').tube(a * 0.24, 0, 0.5, 0.12, 0.3, '#5a6272'); for (let i = 0; i < 3; i++) k.ball(-0.22 + i * 0.22, -0.36, 1.15, 0.06, ['#ff5d5d', '#ffc83d', '#62c76b'][i], [1, 1, 1], { glow: 1.4 }); },
};
/** One whole plot. */
export function villa(p: Plot) {
  const g = new Group(), F = -HEDGE; g.add(drawn(`plot${p.id}${p.style}${p.wall}${p.roof}`, (k) => {
    HOUSE[p.style](k, p.wall, p.roof);
    // lawn, the path from the gate to the door, the pool with two sunbeds
    k.box(0, -10.2, -0.17, HALF * 2, 8.6, 0.05, '#86cf63', { bev: 0.02 }).box(GATE, -10.6, -0.15, 2.2, 8.4, 0.07, '#f3e6d2', { bev: 0.02 }).box(3.4, -7.1, -0.148, 5, 1.4, 0.07, '#f3e6d2', { bev: 0.02 }).box(-4.3, -10.5, -0.16, 6.6, 3.8, 0.12, WHITE, { bev: 0.05 }).box(-4.3, -10.5, -0.12, 5.6, 2.8, 0.1, '#4fc8f0', { bev: 0.03, glow: 1.1 }); for (let i = 0; i < 6; i++) k.box(-6.4 + ((i * 5) % 9) * 0.5, -(9.5 + ((i * 3) % 5) * 0.45), -0.012, 0.8, 0.07, 0.01, '#d6f6ff', { bev: 0 });
    for (const x of [-5.6, -3.4]) k.box(x, -7.7, 0.12, 0.7, 1.6, 0.1, p.roof, { bev: 0.04 }).box(x, -7.05, 0.18, 0.7, 0.1, 0.5, p.roof, { rot: [-0.4, 0, 0], bev: 0.04 }).box(x, -7.7, -0.12, 0.6, 1.3, 0.24, WHITE); k.link([-4.5, -7.5, -0.1], [-4.5, -7.5, 2.1], 0.04, WHITE).tube(-4.5, -7.5, 1.85, 1, 0.4, shade(p.roof, 1.15), { r2: 0.05, n: 10 });
    // the hedge with flowers, two gate posts with lamps
    for (const [a, b] of [[-HALF, GATE - 1.7], [GATE + 1.7, HALF]]) k.box((a + b) / 2, F, -0.12, b - a, 0.6, 1.05, LEAF, { bev: 0.18 }); for (const x of [-HALF, HALF]) k.box(x, F / 2, -0.12, 0.5, HEDGE, 1.05, LEAF, { bev: 0.18 }); for (let i = 0; i < 15; i++) { const x = -HALF + 0.5 + i * 0.85; if (x < GATE - 2) k.ball(x, F - 0.28, 0.35 + (i % 3) * 0.2, 0.1, ['#ff8ec4', WHITE, '#ffd45e'][i % 3]); }
    for (const x of [GATE - 1.7, GATE + 1.7]) k.box(x, F, -0.12, 0.7, 0.8, 1.9, WHITE, { bev: 0.05 }).box(x, F, 1.75, 0.86, 0.96, 0.12, p.roof, { bev: 0.03 }).ball(x, F, 2.08, 0.22, '#fff3c4', [1, 1, 1], { glow: 1.6 }); for (const x of [-8.3, 8.5]) palm(k, x, x < 0 ? -13 : -12.6, 3.4 + ((p.x * 3) % 7) / 9); flower(k, 1.2, -13.6, p.roof); flower(k, 0.4, -13.7, '#ffd45e'); flower(k, 2, -13.7, WHITE);
    if (p.host) { k.tube(0.8, -9.6, -0.12, 0.75, 0.55, WHITE, { bev: 0.05 }).tube(0.8, -9.6, 0.4, 0.62, 0.12, p.roof); }
  }));
  if (p.host) { const s = drawn(`pride${p.host}`, (k) => PRIDE[p.host!](k)); s.position.set(0.8, 0, 9.6); g.add(s); }
  if (!p.price) { const c = street(shade(p.roof, 1.1)); c.position.set(8.05, -0.1, 9.1); g.add(c); }
  const n = sign(p.host || p.price ? p.name : 'Private', 2.5, 0.42, p.host ? '#ffffff' : '#4b3a5a', p.host ? '#4b3a5a' : '#ffffff'); n.position.set(p.host ? -0.9 : 1.3, 0.45, HEDGE + 0.36); g.add(n);
  g.position.set(p.x, 0, p.z); return g;
}
/** Only the house, for the cards. */
export const houseView = (q: Pick<Plot, 'style' | 'wall' | 'roof'>) => drawn(`house${q.style}${q.wall}${q.roof}`, (k) => HOUSE[q.style](k, q.wall, q.roof));
/** A board on two posts in front of a villa that is for sale, or sold, or let. */
export function boardAt(p: Plot, text: string, back: string) { const g = new Group(), s = sign(text, 3.2, 0.86, back); s.position.set(0, 1.55, 0.06); g.add(s, drawn('saleposts', (k) => { for (const a of [-1.2, 1.2]) k.link([a, 0, -0.1], [a, 0, 1.7], 0.06, WHITE).ball(a, 0, 1.78, 0.1, GOLD); })); g.position.set(p.x - 3.4, 0, p.z + HEDGE + 1.1); return g; }
/** The two streets, the square with the golden suns, palms and lamps. */
export function avenue() {
  const g = new Group(); g.add(drawn('avenue', (k) => {
    for (const z of [475, 519]) k.box(372, -z, -0.17, 142, z === 475 ? 5 : 3.4, 0.05, z === 475 ? '#6d6a86' : '#f3e3d6', { bev: 0.01 }); for (const z of [471.9, 478.1]) k.box(372, -z, -0.168, 142, 1, 0.09, '#efe6d8', { bev: 0.02 }); for (let i = 0; i < 40; i++) k.box(303 + i * 3.55, -475, -0.118, 1.5, 0.13, 0.012, WHITE, { bev: 0 });
    for (const x of [351, 442.4]) k.box(x, -476.5, -0.166, 4.6, 88, 0.05, '#efe0c8', { bev: 0.01 }); const [sx, sz] = SQUARE; k.box(sx, -sz, -0.16, 22, 11, 0.05, '#f7e9d2', { bev: 0.02 });
    for (let i = 0; i < 24; i++) k.box(sx - 9.6 + (i % 12) * 1.75, -(sz + (i < 12 ? -4.7 : 4.7)), -0.115, 0.7, 0.7, 0.012, '#ffb98a', { bev: 0, rot: [0, 0, 0.785] }); for (const x of [-6, 6]) k.tube(sx + x, -sz + 3.4, -0.12, 1, 0.5, WHITE, { bev: 0.06 }).tube(sx + x, -sz + 3.4, 0.36, 0.86, 0.06, '#7a5236'); for (const x of [-6, 6]) for (let i = 0; i < 9; i++) k.ball(sx + x + Math.cos(i * 2.4) * 0.6, -sz + 3.4 + Math.sin(i * 2.4) * 0.6, 0.55 + (i % 3) * 0.1, 0.17, ['#ff5fa2', '#ffffff', '#ffb347'][i % 3]);
    k.box(sx, -481.9, 0.25, 5, 0.6, 0.1, '#a8632f').box(sx, -481.6, 0.5, 5, 0.1, 0.4, '#a8632f'); for (const a of [-2.2, 2.2]) k.box(sx + a, -481.9, -0.1, 0.2, 0.6, 0.38, '#4b3a5a');
    for (const [x, z] of PALMS) palm(k, x, -z, 3.4 + ((x * 7) % 10) / 9); for (let i = 0; i < 12; i++) { const x = 308 + i * 12; if (PLOTS.some((p) => Math.abs(p.x + GATE - x - 0.5) < 2.4)) continue; for (const z of [471.5, 515.9]) k.link([x + 0.5, -z, -0.1], [x + 0.5, -z, 2.7], 0.05, '#4b3a5a').ball(x + 0.5, -z, 2.8, 0.2, '#fff3c4', [1, 1, 1], { glow: 1.6 }); }
    for (let i = 0; i < 48; i++) k.link([304 + i * 3, -519.8, -0.1], [304 + i * 3, -519.8, 0.75], 0.045, WHITE); k.link([304, -519.8, 0.75], [445, -519.8, 0.75], 0.055, WHITE);
  })); return g;
}
/** One golden sun in the ground of the square, with the name of a friend. */
export function sun(name: string, i: number) { const g = new Group(), n = sign(name, 2.3, 0.36, '#4b3a5a', '#ffe08a'); g.add(drawn('goldsun', (k) => { k.tube(0, 0, -0.115, 0.62, 0.03, GOLD); for (let j = 0; j < 12; j++) k.box(Math.cos(j * 0.5236) * 0.84, Math.sin(j * 0.5236) * 0.84, -0.115, 0.26, 0.13, 0.025, GOLD, { bev: 0.01, rot: [0, 0, j * 0.5236] }); }), n); n.position.set(0, -0.06, 1.3); n.rotation.x = -Math.PI / 2; g.position.set(SQUARE[0] + (i % 2 ? 1 : -1) * (1.5 + 3 * Math.floor((i % 6) / 2)), 0, SQUARE[1] - 0.4); return g; }
