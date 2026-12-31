// What a feast does to the streets: garlands over every door and something small on both sides of it. Also the birthday table.
import { Group } from 'three';
import { FEASTS, type FeastId } from '../world/year.ts';
import { Kit } from './kit.ts';
import { drawn, INK, WOOD } from './models.ts';

const W = '#ffffff', T = Math.PI / 2; type P = [number, number, number];
/** A pumpkin with a face, as far as it is carved: two eyes, a nose, a mouth, and the light. */
export function jack(k: Kit, x: number, y: number, z: number, s: number, n = 4) {
  k.form(28, 10, '#f28a1e', (d) => { const a = Math.atan2(d.y, d.x), h = Math.hypot(d.x, d.y), r = s * h * (1 + 0.08 * Math.abs(Math.cos(a * 5))); return [x + Math.cos(a) * r, y + Math.sin(a) * r, z + s * (0.75 + d.z * 0.76 * (0.8 + 0.2 * h))]; }, (c, d) => { c.multiplyScalar(0.8 + 0.22 * Math.abs(Math.cos(Math.atan2(d.y, d.x) * 5))); }).tube(x, y, z + s * 1.35, s * 0.13, s * 0.36, '#5f7f33', { r2: s * 0.08 });
  const o = { glow: n > 3 ? 2 : 0.35 }, c = n > 3 ? '#ffd45e' : '#7a3208', at = (u: number, v: number): P => [x + u * s, y - s * (1.05 - u * u * 0.45), z + s * (0.75 + v)];
  if (n > 0) for (const i of [-1, 1]) k.link(at(i * 0.22, 0.12), at(i * 0.5, 0.12), s * 0.06, c, o).link(at(i * 0.24, 0.14), at(i * 0.36, 0.34), s * 0.06, c, o).link(at(i * 0.48, 0.14), at(i * 0.36, 0.34), s * 0.06, c, o); if (n > 1) k.ball(...at(0, 0.02), s * 0.07, c, [1, 0.6, 1.2], o);
  if (n > 2) { const m: P[] = [[-0.56, -0.12], [-0.36, -0.3], [-0.18, -0.24], [0, -0.38], [0.18, -0.24], [0.36, -0.3], [0.56, -0.12]].map(([u, v]) => at(u, v)); for (let i = 0; i < 6; i++) k.link(m[i], m[i + 1], s * 0.055, c, o); } return k;
}
export const carved = (n: number) => drawn(`carved${n}`, (k) => { jack(k, 0, 0, 0, 1.25, n); });
export const crowns = (n: number) => drawn(`blooms${n}`, (k) => { k.tube(0, 0, 0, 0.8, 0.7, WOOD).tube(0, 0, 0.7, 0.95, 0.07, '#d9b27a').ring(0, 0, 0.86, 0.6, 0.05, '#5fae4a'); for (let i = 0; i < n; i++) { const a = i * 1.047; for (let q = 0; q < 5; q++) k.ball(Math.cos(a) * 0.6 + Math.cos(q * 1.2566) * 0.1, Math.sin(a) * 0.6 + Math.sin(q * 1.2566) * 0.1, 0.95, 0.075, ['#ff8fc0', W, '#ffd84d'][i % 3]); k.ball(Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0.99, 0.06, i % 3 === 2 ? '#c8503a' : '#ffb52e'); } });
/** Garlands and little things for a row of doors: [x, z] is where one walks in. */
export function street(f: FeastId, doors: (readonly [number, number])[]): Group {
  const g = new Group(), k = new Kit(), c = FEASTS[f].c as readonly string[], lit = ['newyear', 'diwali', 'christmas', 'music', 'halloween'].includes(f);
  doors.forEach(([x, z], j) => {
    const y = -z + 0.72, n = 12, p = (t: number): P => [x - 4.4 + t * 8.8, y, 3.02 - Math.abs(Math.sin(t * Math.PI * 2)) * 0.42];
    for (let i = 0; i < n; i++) { const u = p(i / n), v = p((i + 1) / n), q = c[(i + j) % c.length]; k.link(u, v, 0.018, f === 'christmas' ? '#1f8f5a' : W); if (f === 'lantern') k.form(10, 8, q, (d) => [u[0] + d.x * 0.19, u[1] + d.y * 0.19, u[2] - 0.24 + d.z * 0.17], (h) => { h.multiplyScalar(1.4); }); else if (lit) k.form(8, 6, q, (d) => [u[0] + d.x * 0.11, u[1] + d.y * 0.11, u[2] - 0.13 + d.z * 0.13], (h) => { h.multiplyScalar(1.7); }); else k.box(u[0] + 0.3, u[1], u[2] - 0.3, 0.26, 0.02, 0.26, q, { bev: 0 }); }
    for (const i of [-1, 1]) { const a = x + i * 1.75, b = y - 0.42, q = c[(j + (i > 0 ? 1 : 0)) % c.length];
      if (f === 'halloween') jack(k, a, b, -0.05, i > 0 ? 0.34 : 0.26); else if (f === 'harvest') { k.tube(a, b, -0.05, 0.3, 0.36, '#d9b45a').ring(a, b, 0.13, 0.3, 0.02, '#a8752e'); k.form(18, 8, '#f28a1e', (d) => [a + d.x * 0.24, b + d.y * 0.24, 0.45 + d.z * 0.17]); }
      else if (f === 'christmas') { k.tube(a, b, -0.05, 0.06, 0.2, WOOD); for (let n = 0; n < 3; n++) k.tube(a, b, 0.1 + n * 0.28, 0.4 - n * 0.1, 0.42, n % 2 ? '#1f8f5a' : '#1a7a4c', { r2: 0.04 }); for (let n = 0; n < 6; n++) k.form(8, 6, c[n % 3], (d) => [a + Math.cos(n * 2.4) * (0.33 - n * 0.045) + d.x * 0.055, b + Math.sin(n * 2.4) * (0.33 - n * 0.045) + d.y * 0.055, 0.22 + n * 0.11 + d.z * 0.055], (h) => { h.multiplyScalar(1.5); }); }
      else if (f === 'diwali') { for (let n = 0; n < 3; n++) k.tube(a + (n - 1) * 0.26, b, -0.05, 0.08, 0.07, '#c8603c', { r2: 0.12 }).ball(a + (n - 1) * 0.26, b - 0.03, 0.09, 0.045, '#ffd45e', [0.7, 0.7, 1.6], { glow: 2.1 }); for (let n = 0; n < 9; n++) k.ball(a + Math.cos(n * 0.7) * 0.34, b - 0.5 + Math.sin(n * 0.7) * 0.34, -0.08, 0.06, c[n % 3], [1, 1, 0.3]); }
      else if (f === 'spring') { k.tube(a, b, -0.05, 0.26, 0.2, '#c99a62', { r2: 0.32 }); for (let n = 0; n < 4; n++) k.ball(a + Math.cos(n * 1.57) * 0.13, b + Math.sin(n * 1.57) * 0.13, 0.22, 0.11, ['#ff7da0', '#4fb0f0', '#ffd45e', '#b79bff'][n], [1, 1, 1.3]); }
      else if (f === 'newyear' || f === 'music' || f === 'carnival' || f === 'holi') for (let n = 0; n < 3; n++) { const X = a + (n - 1) * 0.2, Z = 1.25 + (n % 2) * 0.32; k.link([a, b, 0], [X, b, Z], 0.008, W).ball(X, b, Z + 0.18, 0.17, c[(n + j) % c.length], [1, 1, 1.2]); }
      else { k.tube(a, b, -0.05, 0.2, 0.32, f === 'eid' ? '#1fae9b' : '#c8603c', { r2: 0.26 }); for (let n = 0; n < 7; n++) k.ball(a + Math.cos(n * 2.4) * 0.17, b + Math.sin(n * 2.4) * 0.17, 0.42 + (n % 3) * 0.1, 0.1, n % 3 ? q : '#5fae4a'); } }
  });
  // In the home town the whole street joins in: a long chain from lamp to lamp, and something big on every post.
  if (doors.some(([, z]) => z < 100)) { const X = [-6, 5.5, 11.8, 23.6, 29.4, 40.5, 59, 76, 93, 110, 123, 138], y = -5.75;
    X.forEach((x, j) => { const q = c[j % c.length], to = X[j + 1]; if (to && to - x < 18) { const n = Math.round((to - x) * 1.1), p = (t: number): P => [x + (to - x) * t, y, 2.05 - Math.sin(t * Math.PI) * 0.4]; for (let i = 0; i < n; i++) { const u = p(i / n), v = p((i + 1) / n), e = c[(i + j) % c.length]; k.link(u, v, 0.02, f === 'christmas' ? '#1f8f5a' : W); if (f === 'halloween' && i % 4 === 2) { for (const s of [-1, 1]) k.bend([[u[0], y, u[2] - 0.2], [u[0] + s * 0.16, y, u[2] - 0.06], [u[0] + s * 0.36, y, u[2] - 0.2]], (t) => 0.075 * (1 - t * 0.8), '#2a1c42', 6); k.ball(u[0], y - 0.02, u[2] - 0.2, 0.085, '#2a1c42'); } else if (lit || f === 'lantern') { const s = f === 'lantern' ? 0.21 : 0.12; k.form(10, 8, e, (d) => [u[0] + d.x * s, u[1] + d.y * s, u[2] - s - 0.04 + d.z * s * 1.15], (h) => { h.multiplyScalar(1.6); }); } else k.box(u[0] + 0.4, y, u[2] - 0.4, 0.34, 0.02, 0.36, e, { bev: 0 }); } }
      if (f === 'halloween') { k.form(18, 14, '#f7f7ff', (d) => { const t = (1 - d.z) / 2, a = Math.atan2(d.y, d.x), h = Math.hypot(d.x, d.y); return [x + Math.cos(a) * h * (0.2 + t * 0.14 + 0.03 * t * Math.sin(a * 5)), y - 0.3 + Math.sin(a) * h * (0.2 + t * 0.1), 1.25 + d.z * 0.4]; }); for (const s of [-1, 1]) k.ball(x + s * 0.08, y - 0.53, 1.45, 0.035, INK); k.ball(x, y - 0.54, 1.34, 0.045, INK, [0.8, 1, 1.3]); }
      else if (f === 'christmas') { k.ring(x, y - 0.1, 1.45, 0.3, 0.085, '#1f8f5a', { rot: [T, 0, 0] }); for (let n = 0; n < 6; n++) k.ball(x + Math.cos(n * 1.047) * 0.3, y - 0.19, 1.45 + Math.sin(n * 1.047) * 0.3, 0.05, '#e23b3b', [1, 1, 1], { glow: 1.3 }); for (const s of [-1, 1]) k.ball(x + s * 0.09, y - 0.2, 1.14, 0.09, '#e23b3b', [1.3, 0.6, 0.8]); }
      else { k.ring(x, y - 0.08, 1.45, 0.24, 0.05, q, { rot: [T, 0, 0] }); for (let n = 0; n < 8; n++) k.ball(x + Math.cos(n * 0.785) * 0.24, y - 0.12, 1.45 + Math.sin(n * 0.785) * 0.24, 0.085, c[n % c.length]); for (const s of [-1, 1]) k.box(x + s * 0.09, y - 0.08, 0.78, 0.1, 0.02, 0.44, q, { bev: 0 }); } });
  }
  g.add(k.done()); return g;
}

// ---- the birthday
export const CAKES = { football: 'Football', rainbow: 'Rainbow', chocolate: 'Chocolate', stars: 'Night sky' } as const; export type CakeId = keyof typeof CAKES;
const DRESS: Record<CakeId, [string, string, string]> = { football: ['#6cc04a', '#ffffff', '#4b9a34'], rainbow: ['#ff9dbb', '#fff3c4', '#8fd0f0'], chocolate: ['#7a4326', '#f7e3c8', '#5b2f1a'], stars: ['#3a2f8f', '#ffd84d', '#5b46c9'] };
export const cake = (id: CakeId, all: number, lit: number) => drawn(`cake${id}${all}${lit}`, (k) => {
  const [a, b, c] = DRESS[id]; k.tube(0, 0, 0, 1.15, 0.06, '#e8eef8').tube(0, 0, 0.06, 0.95, 0.5, a, { bev: 0.05 }).tube(0, 0, 0.56, 0.66, 0.42, c, { bev: 0.05 });
  for (const [R, z, n] of [[0.95, 0.54, 26], [0.66, 0.96, 19], [0.98, 0.1, 28]]) for (let i = 0; i < n; i++) k.ball(Math.cos((i / n) * 6.283) * R, Math.sin((i / n) * 6.283) * R, z, 0.075, id === 'rainbow' ? ['#ff7da0', '#ffb52e', '#ffe27a', '#8fd86a', '#6ecbff', '#b79bff'][i % 6] : b, [1, 1, 0.85]);
  for (let i = 0; i < 9; i++) { const t = -T + (i - 4) * 0.34, X = Math.cos(t) * 0.96, Y = Math.sin(t) * 0.96; if (id === 'football') k.ball(X, Y, 0.32, 0.1, W, [1, 0.6, 1]).ball(X * 1.06, Y * 1.06, 0.32, 0.04, INK, [1, 0.6, 1]); else if (id === 'stars') for (let q = 0; q < 5; q++) k.link([X, Y, 0.32], [X + Math.cos(q * 1.2566 + T) * 0.08 * -Math.sin(t), Y + Math.cos(q * 1.2566 + T) * 0.08 * Math.cos(t), 0.32 + Math.sin(q * 1.2566 + T) * 0.08], 0.017, b, { glow: 1.3 }); else k.ball(X, Y, 0.32, 0.055, id === 'rainbow' ? W : '#c8243c', [1, 0.6, 1]); }
  for (let i = 0; i < all; i++) { const t = (i / all) * 6.283 - T, r = all > 1 ? 0.44 : 0, X = Math.cos(t) * r, Y = Math.sin(t) * r; k.tube(X, Y, 0.98, 0.032, 0.3, ['#ff7da0', '#6ecbff', '#ffd84d', '#8fd86a'][i % 4]).link([X, Y, 1.28], [X, Y, 1.33], 0.008, INK); if (i < lit) k.ball(X, Y, 1.4, 0.045, '#ffd45e', [0.8, 0.8, 1.7], { glow: 2.3 }); }
});
/** A long table with presents, and balloons in an arch. */
export const table = () => drawn('birthdaytable', (k) => {
  k.box(0, 0, 0.78, 3.4, 1.5, 0.08, W, { bev: 0.03 }).box(0, -0.76, 0.42, 3.4, 0.02, 0.4, '#ff8fc0', { bev: 0 }); for (const x of [-1.5, 1.5]) for (const y of [-0.6, 0.6]) k.tube(x, y, -0.05, 0.05, 0.85, WOOD); for (let i = 0; i < 9; i++) k.ball(-1.6 + i * 0.4, -0.78, 0.6, 0.09, ['#ffd84d', '#6ecbff', '#8fd86a'][i % 3], [1, 0.4, 1]);
  for (const [x, y, z, s, c, r] of [[-2.2, -0.2, -0.05, 0.6, '#7b61e0', '#ffd84d'], [-2.3, -0.2, 0.55, 0.42, '#ff7da0', W], [2.2, -0.1, -0.05, 0.7, '#1fae9b', '#ff7da0'], [2.75, -0.4, -0.05, 0.42, '#ffb52e', '#7b61e0']] as [number, number, number, number, string, string][]) k.box(x, y, z, s, s, s, c, { bev: 0.03 }).box(x, y, z, s * 0.16, s * 1.03, s * 1.02, r, { bev: 0 }).box(x, y, z, s * 1.03, s * 0.16, s * 1.02, r, { bev: 0 }).ball(x - 0.07, y, z + s * 1.08, s * 0.13, r, [1.5, 0.7, 0.8]).ball(x + 0.07, y, z + s * 1.08, s * 0.13, r, [1.5, 0.7, 0.8]);
  for (let i = 0; i <= 26; i++) { const t = (i / 26) * Math.PI, x = -Math.cos(t) * 3.3, z = 0.1 + Math.sin(t) * 3.5, c = ['#ff7da0', '#ffd84d', '#6ecbff', '#b79bff', '#8fd86a', W][i % 6]; k.form(12, 10, c, (d) => [x + d.x * (0.24 + (i % 3) * 0.04), 0.95 + (i % 2) * 0.16 + d.y * 0.26, z + d.z * (0.27 + (i % 3) * 0.04)], (h, d) => { h.multiplyScalar(0.92 + 0.2 * Math.max(0, d.z - d.y)); }); }
});
