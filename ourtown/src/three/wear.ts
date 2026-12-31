// Clothes with their own shape, and everything that goes with them: jackets, bags, necklaces, things for the hair. The same pieces hang in the shops.
import { Color, Vector3 } from 'three';
import type { Clip, Cut, Kick } from '../world/style.ts';
import type { Charm, Cuff, Pack } from '../world/style.ts';
import { Kit } from './kit.ts';

type V3 = [number, number, number];
type Tone = (c: Color, d: Vector3, p: Vector3) => void;
export interface Body { sh: number; wa: number; hip: number }
const WHITE = '#ffffff', INK = '#2d1b3d', GOLD = '#e8b33c', DENIM = '#5b83b4';
const soft = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
export const deep = (c: string, k = 0.82) => `#${new Color(c).multiplyScalar(k).getHexString()}`;
const mixed = (a: string, b: string, k: number) => `#${new Color(a).lerp(new Color(b), k).getHexString()}`;
export const cloth = (k: number): Tone => (c, d, p) => { c.multiplyScalar(1 + k * (Math.sin(p.z * 34 + d.x * 5 + Math.sin(d.y * 4) * 2) * 0.035 + d.z * 0.06)); };

/** Whatever is worn on the upper body, from hem to neck. `puff` lets it stand out. */
export function shell(k: Kit, B: Body, c: string, more: number, z0: number, z1: number, o: { open?: number; tone?: Tone; n?: number; m?: number; puff?: (t: number, a: number) => number } = {}) {
  return k.form(o.n ?? 30, o.m ?? 20, c, (q) => {
    const t = (q.z + 1) / 2, s = Math.hypot(q.x, q.y) || 1, out = more + (o.puff?.(t, Math.atan2(q.y, q.x)) ?? 0), w = 0.165 + (0.075 + B.sh) * soft(0.35, 0.85, t) - 0.012 * Math.sin(t * Math.PI) + B.wa * Math.sin(Math.max(0, Math.min(1, (t - 0.22) * 1.6)) * Math.PI) + B.hip * soft(0.4, 0, t) + out, e = Math.min(1, s * (t > 0.5 ? 1.25 : 2.6));
    return [(q.x / s) * w * e, (q.y / s) * (0.125 + 0.012 * t + out) * e + (o.open && q.y < -0.9 ? 0.02 : 0), z0 + (z1 - z0) * (t > 0.5 ? 0.5 + (t - 0.5) * (1 - 0.18 * s * soft(0.8, 1, t)) : t)];
  }, o.tone ?? cloth(1.4));
}
const heart = (k: Kit, x: number, y: number, z: number, r: number, c: string, o = {}) => k.ball(x - r * 0.45, y, z + r * 0.3, r * 0.58, c, [1, 0.4, 1], o).ball(x + r * 0.45, y, z + r * 0.3, r * 0.58, c, [1, 0.4, 1], o).form(12, 8, c, (d) => { const t = (1 - d.z) / 2; return [x + d.x * r * 0.98 * (1 - t * 0.72), y + d.y * r * 0.2, z + r * 0.42 - t * r * 1.42]; });
const star = (k: Kit, x: number, y: number, z: number, r: number, c: string) => { for (let n = 0; n < 5; n++) { const a = n * 1.2566; k.link([x, y, z], [x + Math.sin(a) * r, y, z + Math.cos(a) * r], r * 0.26, c); } return k; };
/** An open front: a strip in the middle shows what is under it. */
const over = (inner: string, w: number, f: Tone): Tone => { const i = new Color(inner); return (c, d, p) => { if (d.y < 0 && Math.abs(p.x) < w + Math.max(0, p.z - 1) * 0.12) { c.copy(i); cloth(1)(c, d, p); } else f(c, d, p); }; };
const plaid = (dark: string): Tone => { const q = new Color(dark); return (c, d, p) => { const a = Math.sin(p.z * 62) > 0.45, b = Math.sin(Math.atan2(d.y, d.x) * 13) > 0.45; if (a) c.lerp(q, 0.55); if (b) c.lerp(q, 0.55); cloth(1)(c, d, p); }; };
const seam = (z: number, k = 36) => Math.abs(Math.sin(z * k));

export const SHAPED: Cut[] = ['sweater', 'big', 'checks', 'denim', 'heart', 'rainbow', 'varsity', 'puffer', 'cardigan', 'track', 'tiedye', 'vest'];
export function tops(k: Kit, cut: Cut, c: string, B: Body) {
  const pale = c.toLowerCase() === WHITE, dark = deep(c, 0.62), two = pale ? '#ff7da0' : WHITE, F = { n: 72, m: 60 };
  if (cut === 'sweater') { shell(k, B, c, 0.014, 0.69, 1.19, { ...F, tone: (q, d, p) => { q.multiplyScalar(0.9 + 0.14 * Math.abs(Math.sin(Math.atan2(d.y, d.x) * 15 + Math.sin(p.z * 60) * 0.7)) + (p.z < 0.745 ? -0.08 : 0)); } }); k.ring(0, 0.005, 1.165, 0.085, 0.028, deep(c, 0.92)); }
  if (cut === 'big') { shell(k, B, c, 0.03, 0.6, 1.185, { puff: (t) => 0.01 * (1 - t) }); k.ring(0, 0.005, 1.15, 0.083, 0.015, deep(c)); const y = -0.176; k.tube(0, y - 0.004, 0.92, 0.052, 0.012, pale ? '#ffb347' : '#ffe27a', { rot: [Math.PI / 2, 0, 0] }); for (let i = 0; i < 3; i++) k.link([-0.075 + i * 0.012, y + 0.002, 0.845 - i * 0.022], [0.075 - i * 0.012, y + 0.002, 0.845 - i * 0.022], 0.007, two); }
  if (cut === 'checks') { shell(k, B, c, 0.018, 0.66, 1.185, { ...F, tone: over(pale ? '#4b3a5a' : WHITE, 0.045, plaid(dark)) }); for (const i of [-1, 1]) k.form(10, 8, c, (q) => [i * 0.06 + q.x * 0.05, -0.105 + q.y * 0.016 - Math.max(0, -q.z) * 0.025, 1.14 + q.z * 0.036 - i * q.x * 0.016]); }
  if (cut === 'denim') { shell(k, B, DENIM, 0.024, 0.7, 1.187, { ...F, tone: over(c, 0.05, (q, d, p) => { q.multiplyScalar(0.92 + 0.12 * Math.sin(p.x * 330) * 0.4 + 0.1 * Math.sin(p.z * 9 + d.x * 4)); if (Math.abs(p.z - 1.0) < 0.004 || Math.abs(p.z - 0.735) < 0.004) q.set('#e8b878'); }) }); for (const i of [-1, 1]) k.form(10, 8, deep(DENIM, 0.85), (q) => [i * 0.07 + q.x * 0.055, -0.11 + q.y * 0.018 - Math.max(0, -q.z) * 0.025, 1.14 + q.z * 0.04 - i * q.x * 0.018]).box(i * 0.115, -0.158, 0.955, 0.075, 0.012, 0.07, deep(DENIM, 0.88), { bev: 0.006 }).ball(i * 0.115, -0.168, 1.01, 0.008, GOLD); }
  if (cut === 'heart') { shell(k, B, c, 0, 0.7, 1.19); k.ring(0, 0.005, 1.15, 0.083, 0.017, deep(c)); heart(k, 0, -0.147, 0.955, 0.065, c === '#ff5d5d' || c === '#ff7da0' ? WHITE : '#ff5d7d'); }
  if (cut === 'rainbow') { const l = ['#ff8fa8', '#ffc36b', '#ffe98a', '#9fe0a8', '#8fcdf5', '#c4a8ff'].map((x) => new Color(x)); shell(k, B, c, 0.004, 0.7, 1.19, { ...F, tone: (q, d, p) => { const n = Math.floor((p.z - 0.84) / 0.032); if (n >= 0 && n < 6) q.copy(l[5 - n]); cloth(1)(q, d, p); } }); k.ring(0, 0.005, 1.15, 0.083, 0.017, deep(c)); }
  if (cut === 'varsity') { shell(k, B, c, 0.022, 0.69, 1.187, { ...F, tone: (q, d, p) => { if (p.z < 0.745) q.set(Math.sin(p.z * 330) > 0 ? two : c); cloth(1)(q, d, p); } }); k.ring(0, 0.005, 1.15, 0.092, 0.022, two); star(k, 0.1, -0.166, 1.0, 0.045, GOLD); for (let n = 0; n < 5; n++) k.ball(0, -0.166, 1.09 - n * 0.075, 0.011, two, [1, 0.6, 1]); }
  if (cut === 'puffer') { shell(k, B, c, 0.034, 0.68, 1.187, { ...F, puff: (t) => 0.02 * seam(t * 0.507 + 0.03, 31), tone: (q, _d, p) => { q.multiplyScalar(0.78 + 0.28 * seam(p.z - 0.65, 31)); } }); k.ring(0, 0.005, 1.17, 0.095, 0.036, deep(c, 0.95)).link([0, -0.185, 1.12], [0, -0.185, 0.72], 0.007, two); }
  if (cut === 'cardigan') { shell(k, B, c, 0.02, 0.64, 1.185, { ...F, tone: over(pale ? '#ffc3d3' : WHITE, 0.03, (q, d) => { q.multiplyScalar(0.92 + 0.12 * Math.abs(Math.sin(Math.atan2(d.y, d.x) * 17))); }) }); for (let n = 0; n < 4; n++) k.ball(0.042, -0.164, 0.95 - n * 0.075, 0.012, GOLD, [1, 0.6, 1]); for (const i of [-1, 1]) k.box(i * 0.11, -0.153, 0.7, 0.085, 0.014, 0.075, deep(c, 0.92), { bev: 0.006 }); }
  if (cut === 'track') { shell(k, B, c, 0.018, 0.69, 1.187); k.link([0, -0.162, 1.13], [0, -0.166, 0.72], 0.006, two).ring(0, 0.005, 1.165, 0.088, 0.024, c).link([-0.2, -0.105, 1.08], [-0.02, -0.158, 1.0], 0.009, two).link([0.2, -0.105, 1.08], [0.02, -0.158, 1.0], 0.009, two); }
  if (cut === 'tiedye') { const l = [WHITE, '#8fd0f0', '#ffb3cc', '#ffe27a'].map((x) => new Color(x)); shell(k, B, c, 0.01, 0.66, 1.188, { ...F, tone: (q, d, p) => { const r = Math.hypot(p.x, p.z - 0.95), a = Math.atan2(p.z - 0.95, p.x), v = Math.sin(r * 62 + a * 2 + (d.y > 0 ? 2 : 0)); if (v > 0.1) q.lerp(l[Math.floor(((a + 3.15) / 6.3) * 3.99) % 4], soft(0.1, 0.5, v) * 0.9); } }); k.ring(0, 0.005, 1.15, 0.083, 0.015, deep(c)); }
  if (cut === 'vest') { shell(k, B, WHITE, 0, 0.72, 1.19); const q2 = new Color(two), q3 = new Color(dark); shell(k, B, c, 0.014, 0.69, 1.165, { ...F, tone: (q, d, p) => { if (d.y < 0 && p.z > 1.03 + Math.abs(p.x) * 1.5) { q.set(WHITE); return; } const u = ((p.x + 0.045) / 0.09 + 50) % 1 - 0.5, v = ((p.z - 0.72) / 0.13 + 50) % 1 - 0.5; if (Math.abs(u) + Math.abs(v) < 0.4) q.lerp(Math.floor((p.x + 0.545) / 0.09) % 2 ? q2 : q3, 0.75); if (p.z < 0.735) q.multiplyScalar(0.85); } }); for (const i of [-1, 1]) k.form(10, 8, '#f3f3f8', (q) => [i * 0.05 + q.x * 0.045, -0.105 + q.y * 0.016 - Math.max(0, -q.z) * 0.02, 1.14 + q.z * 0.034 - i * q.x * 0.016]); }
}
/** How the sleeves go with it. Null: like a plain shirt. */
export function sleeve(cut: Cut | undefined, c: string): { long: boolean; c: string; cuff: string; fat: number; line?: string; puff?: boolean } | null {
  const w = c.toLowerCase() === WHITE ? '#ff7da0' : WHITE;
  switch (cut) {
    case 'sweater': return { long: true, c, cuff: deep(c, 0.86), fat: 0.01 }; case 'big': return { long: false, c, cuff: '', fat: 0.02 }; case 'checks': return { long: true, c: mixed(c, deep(c, 0.62), 0.35), cuff: c, fat: 0.004 };
    case 'denim': return { long: true, c: DENIM, cuff: deep(DENIM, 0.85), fat: 0.008 }; case 'varsity': return { long: true, c: c.toLowerCase() === '#fff6e4' ? '#c9a45e' : '#fff6e4', cuff: c, fat: 0.01 }; case 'puffer': return { long: true, c, cuff: deep(c, 0.8), fat: 0.016, puff: true };
    case 'cardigan': return { long: true, c, cuff: deep(c, 0.88), fat: 0.006 }; case 'track': return { long: true, c, cuff: deep(c, 0.85), fat: 0.004, line: w }; case 'vest': return { long: true, c: WHITE, cuff: '#eef0f6', fat: 0 };
    default: return null;
  }
}

/** Bags, in the space of the body. The one on the arm is drawn with the arm. */
export function pack(k: Kit, p: Pack, c: string) {
  const d = deep(c, 0.8), body = (x: number, y: number, z: number, w: number, t: number, h: number, q = c) => k.form(22, 16, q, (v) => { const e = (n: number) => Math.sign(n) * Math.abs(n) ** 0.5; return [x + (e(v.x) * w) / 2, y + (e(v.y) * t) / 2, z + (e(v.z) * h) / 2]; }, cloth(1));
  if (p === 'backpack') { body(0, 0.215, 0.95, 0.26, 0.17, 0.34); body(0, 0.305, 0.87, 0.19, 0.07, 0.14, d); k.link([-0.08, 0.342, 0.93], [0.08, 0.342, 0.93], 0.006, GOLD).ring(0, 0.2, 1.13, 0.035, 0.011, d, { rot: [Math.PI / 2, 0, 0] }); for (const i of [-1, 1]) k.bend([[i * 0.1, 0.13, 1.12], [i * 0.125, 0.02, 1.2], [i * 0.13, -0.115, 1.12], [i * 0.15, -0.14, 0.98], [i * 0.185, -0.06, 0.86], [i * 0.14, 0.13, 0.82]], () => 0.018, d, 7); heart(k, 0.075, 0.345, 0.85, 0.022, WHITE); }
  if (p === 'cross') { body(0.175, -0.085, 0.74, 0.17, 0.09, 0.13); body(0.178, -0.115, 0.765, 0.175, 0.055, 0.08, d); k.ball(0.18, -0.148, 0.745, 0.014, GOLD).bend([[0.2, -0.05, 0.79], [0.09, -0.16, 0.93], [-0.03, -0.165, 1.03], [-0.115, -0.11, 1.15], [-0.12, 0.02, 1.185], [-0.03, 0.155, 1.05], [0.12, 0.15, 0.88], [0.21, 0.0, 0.78]], () => 0.011, d, 7); }
  if (p === 'belt') { body(0, -0.18, 0.77, 0.23, 0.085, 0.1); k.link([-0.08, -0.224, 0.785], [0.08, -0.224, 0.785], 0.005, GOLD).ring(0, 0, 0.775, 0.172, 0.013, d, { s: [1.03, 0.86, 1] }); }
}
/** Around the neck. */
export function charm(k: Kit, h: Charm, c: string) {
  const round = (r: number, z: number, drop: number, t: number, q: string, n = 24) => k.bend(Array.from({ length: n + 1 }, (_, i) => { const a = -Math.PI * (0.02 + (i / n) * 0.96); return [Math.cos(a) * r, -0.02 + Math.sin(a) * r * 1.2, z + Math.sin(a) * drop] as V3; }), () => t, q, 6);
  if (h === 'choker') { k.ring(0, 0.01, 1.185, 0.075, 0.011, c, { s: [1, 1.02, 1] }).ball(0, -0.074, 1.18, 0.016, GOLD); }
  if (h === 'heart') { round(0.092, 1.15, 0.075, 0.005, GOLD); heart(k, 0, -0.155, 1.055, 0.026, c, { glow: 1.1 }); }
  if (h === 'star') { round(0.092, 1.15, 0.07, 0.005, '#dfe5f0'); star(k, 0, -0.155, 1.06, 0.03, GOLD); }
  if (h === 'beads') for (let i = 0; i < 19; i++) { const a = -Math.PI * (0.05 + (i / 18) * 0.9), l = [c, WHITE, '#ffe27a', '#8fd0f0']; k.ball(Math.cos(a) * 0.1, -0.02 + Math.sin(a) * 0.13, 1.15 + Math.sin(a) * 0.06, 0.0165, l[i % 4]); }
  if (h === 'scarf') { k.form(34, 12, c, (q) => { const a = Math.atan2(q.y, q.x), s = Math.hypot(q.x, q.y); return [Math.cos(a) * (0.075 + s * 0.045), 0.005 + Math.sin(a) * (0.075 + s * 0.05), 1.165 + q.z * 0.05 + 0.012 * Math.sin(a * 3)]; }, (q, d) => { q.multiplyScalar(0.88 + 0.18 * Math.sin(Math.atan2(d.y, d.x) * 16)); }); k.form(14, 16, c, (q) => [0.055 + q.x * 0.045, -0.165 + q.y * 0.017, 1.0 + Math.sign(q.z) * Math.abs(q.z) ** 0.7 * 0.15], (q, _d, p) => { if (Math.sin(p.z * 95) > 0.35) q.lerp(new Color(c.toLowerCase() === WHITE ? '#ff7da0' : WHITE), 0.8); }); }
}
/** Around the wrist, in the space of the arm. */
export function cuff(k: Kit, h: Cuff, c: string, x: number, z: number) {
  const l = h === 'friends' ? [c, '#ffe27a', '#8fd0f0'] : h === 'bangles' ? [GOLD, '#dfe5f0', GOLD] : []; l.forEach((q, i) => k.ring(x, -0.012, z + i * 0.019, 0.041, h === 'bangles' ? 0.0055 : 0.0085, q));
  if (h === 'smart') k.ring(x, -0.012, z, 0.041, 0.012, c).box(x + 0.041, -0.012, z - 0.024, 0.014, 0.046, 0.048, INK, { bev: 0.005 }).box(x + 0.049, -0.012, z - 0.017, 0.004, 0.032, 0.034, '#8fe0ee', { bev: 0, glow: 1.4 });
}
/** In and on the hair, in head units. `out` is how far the hair stands out. */
export function clip(k: Kit, h: Clip, c: string, out: number) {
  if (h === 'ears') { k.bend(Array.from({ length: 25 }, (_, n) => { const a = (n / 24) * Math.PI; return [Math.cos(a) * 0.37 * out, -0.06, Math.sin(a) * 0.465 * out - 0.01] as V3; }), () => 0.018, c, 7); for (const i of [-1, 1]) k.tube(i * 0.2 * out, -0.06, 0.4 * out, 0.1, 0.17, c, { r2: 0.012, rot: [0, i * 0.35, 0] }).tube(i * 0.205 * out, -0.1, 0.405 * out, 0.062, 0.12, '#ffd6e0', { r2: 0.01, rot: [0, i * 0.35, 0] }); }
  if (h === 'phones') { k.bend(Array.from({ length: 25 }, (_, n) => { const a = (n / 24) * Math.PI; return [Math.cos(a) * 0.4 * out, 0, Math.sin(a) * 0.5 * out - 0.02] as V3; }), () => 0.028, c, 9); for (const i of [-1, 1]) k.tube(i * 0.41 * out, 0, -0.1, 0.13, 0.1, c, { rot: [0, Math.PI / 2, 0], bev: 0.03 }).ball(i * 0.35 * out, 0, -0.05, 0.12, INK, [0.45, 1, 1]).ring(i * 0.465 * out, 0, -0.05, 0.075, 0.012, WHITE, { rot: [0, Math.PI / 2, 0] }); }
  if (h === 'clips') for (const [i, z, q] of [[1, 0.24, c], [1, 0.16, '#ffe27a'], [-1, 0.22, '#8fd0f0'], [-1, 0.14, c]] as const) k.link([i * 0.2 * out, -0.33 * out, z + 0.02], [i * 0.31 * out, -0.24 * out, z - 0.03], 0.02, q);
  if (h === 'butterflies') for (const [x, y, z, q] of [[0.24, -0.2, 0.32, c], [-0.26, -0.17, 0.3, '#ffe27a'], [0.34, 0, 0.24, '#8fd0f0'], [-0.12, -0.2, 0.42, '#c4a8ff']] as const) for (const i of [-1, 1]) k.ball(x * out + i * 0.032, y * out - 0.02, z * out + 0.015, 0.036, q, [1, 0.35, 1.25]).ball(x * out + i * 0.024, y * out - 0.02, z * out - 0.03, 0.022, q, [1, 0.35, 1]);
  if (h === 'bandana') { k.form(40, 12, c, (q) => { const a = Math.atan2(q.y, q.x), s = Math.hypot(q.x, q.y); return [Math.cos(a) * 0.355 * out * (0.94 + s * 0.08), Math.sin(a) * 0.4 * out * (0.94 + s * 0.08), 0.2 + q.z * 0.055 - Math.sin(a) * 0.05]; }, (q, d) => { const a = Math.atan2(d.y, d.x); if (Math.sin(a * 24) > 0.6 && Math.abs(d.z) < 0.5) q.set(c.toLowerCase() === WHITE ? '#e2466e' : WHITE); }); for (const i of [-1, 1]) k.ball(i * 0.07, 0.43 * out, 0.13, 0.06, c, [1, 0.6, 0.55]); }
}
/** Hats from the shops, in head units. */
export function hat(k: Kit, h: string, c: string) {
  if (h === 'bucket') k.form(34, 16, c, (q) => { const a = Math.atan2(q.y, q.x), s = Math.min(1, Math.hypot(q.x, q.y) * 1.6); return [Math.cos(a) * 0.42 * s, 0.02 + Math.sin(a) * 0.45 * s, 0.22 + Math.max(-0.05, q.z) * 0.32]; }, cloth(1)).form(38, 8, deep(c, 0.92), (q) => { const a = Math.atan2(q.y, q.x), s = Math.hypot(q.x, q.y); return [Math.cos(a) * (0.36 + s * 0.24), 0.02 + Math.sin(a) * (0.38 + s * 0.24), 0.28 - s * 0.14 + q.z * 0.014]; }, (q, d) => { if (Math.sin(Math.hypot(d.x, d.y) * 60) > 0.8) q.multiplyScalar(0.85); });
  if (h === 'beret') k.form(34, 16, c, (q) => [0.05 + q.x * 0.5, 0.06 + q.y * 0.48, 0.34 + q.z * 0.12 + q.x * 0.07], cloth(1.4)).ring(0, 0, 0.24, 0.36, 0.035, deep(c, 0.85)).link([0.07, 0.07, 0.45], [0.08, 0.08, 0.52], 0.018, deep(c, 0.85));
  if (h === 'visor') { k.ring(0, 0, 0.2, 0.4, 0.045, c, { s: [1, 1.08, 1] }).form(24, 8, c, (q) => { const y = Math.max(0, -q.y); return [q.x * 0.36, -0.36 - y * 0.32, 0.2 - y * 0.08 + q.z * 0.02]; }); }
}
/** Shoes, around the foot at height fz. */
export function kick(k: Kit, h: Kick, c: string, skin: string, sock: string, fz: number) {
  const foot = (q: string, w: number, l: number, top: number, sole: number, sc: string) => k.form(18, 12, q, (d) => { const f = Math.max(0, -d.y); return [d.x * (w + 0.012 * f), -0.045 + d.y * l, fz + 0.03 + sole + (d.z > 0 ? d.z * (top - top * 0.46 * f) : d.z * 0.03)]; }, (e, d) => { if (d.y < -0.75) e.multiplyScalar(0.88); }).form(18, 8, sc, (d) => { const f = Math.max(0, -d.y); return [d.x * (w + 0.006 + 0.012 * f), -0.045 + d.y * (l + 0.008), fz + 0.004 + sole * 0.5 + d.z * (0.008 + sole * 0.62)]; }), ring = (z: number, r: number, t: number, q: string) => k.ring(0, 0.012, fz + z, r, t, q), cream = '#f6f1e8', laces = (q: string) => { for (let n = 0; n < 4; n++) k.link([-0.028, -0.058 - n * 0.022, fz + 0.115 - n * 0.013], [0.028, -0.058 - n * 0.022, fz + 0.115 - n * 0.013], 0.006, q); };
  if (h === 'high') { foot(c, 0.062, 0.125, 0.075, 0.014, WHITE); k.tube(0, 0.012, fz + 0.06, 0.062, 0.13, c, { r2: 0.066 }); ring(0.185, 0.062, 0.009, deep(c, 0.85)); laces(WHITE); k.ball(0, -0.155, fz + 0.045, 0.045, WHITE, [1.2, 0.7, 0.6]); for (const i of [-1, 1]) k.ball(i * 0.063, 0.01, fz + 0.12, 0.022, WHITE, [0.3, 1, 1]); }
  if (h === 'chunky') { foot(c, 0.07, 0.132, 0.08, 0.034, WHITE); laces(deep(c, 0.6)); for (const i of [-1, 1]) k.link([i * 0.07, 0.03, fz + 0.1], [i * 0.074, -0.08, fz + 0.075], 0.011, c.toLowerCase() === WHITE ? '#ff7da0' : WHITE); ring(0.13, 0.055, 0.012, deep(c, 0.9)); }
  if (h === 'boots') { foot(c, 0.066, 0.128, 0.08, 0.02, deep(c, 0.5)); k.tube(0, 0.012, fz + 0.05, 0.068, 0.19, c, { r2: 0.076 }); ring(0.235, 0.074, 0.01, deep(c, 0.78)); laces(cream); }
  if (h === 'ballet') { foot(skin, 0.052, 0.112, 0.05, 0.004, deep(c, 0.7)); k.form(18, 10, c, (d) => { const f = Math.max(0, -d.y); return [d.x * (0.058 + 0.01 * f), -0.045 + d.y * 0.118, fz + 0.028 + (d.z > 0 ? d.z * (0.02 + 0.026 * f) : d.z * 0.024)]; }).link([-0.05, -0.02, fz + 0.075], [0.05, -0.02, fz + 0.075], 0.008, c); for (const i of [-1, 1]) k.ball(i * 0.02, -0.135, fz + 0.062, 0.017, GOLD, [1.2, 0.8, 0.8]); }
  if (h === 'sandals') { foot(skin, 0.052, 0.112, 0.05, 0.004, deep(c, 0.6)); k.link([-0.06, -0.1, fz + 0.045], [0.06, -0.1, fz + 0.045], 0.017, c).link([-0.055, -0.04, fz + 0.065], [0.055, -0.04, fz + 0.065], 0.015, c); ring(0.085, 0.052, 0.011, c); k.ball(0.055, -0.04, fz + 0.07, 0.013, GOLD); }
  if (h === 'ballet' || h === 'sandals') return; k.bend([[0, 0.012, fz + 0.2], [0, 0.012, fz + 0.11]], () => 0.044, sock, 10);
}
/** The same things in a shop, on their own. */
export function shown(k: Kit, w: string, c: string) {
  const B = { sh: 0.004, wa: 0, hip: 0 }, S = SHAPED.find((x) => x === w), u = new Kit();
  if (S) { tops(u, S, c, B); const s = sleeve(S, c); for (const i of [-1, 1]) u.bend([[i * 0.22, 0, 1.1], [i * 0.29, 0, 0.98], [i * 0.33, 0, s?.long ? 0.76 : 0.94]], (t) => 0.066 + (s?.fat ?? 0) - t * 0.018, s?.c ?? c, 12); k.take(u.fit(1.05, 0, 0, -0.7)); return; }
  if (['backpack', 'cross', 'belt'].includes(w)) { pack(u, w as Pack, c); k.take(u.fit(1.35, w === 'cross' ? -0.08 : 0, 0, w === 'backpack' ? -1 : -0.92)); return; }
  if (['choker', 'heart', 'star', 'beads', 'scarf'].includes(w)) { charm(u, w as Charm, c); k.take(u.fit(w === 'scarf' ? 1.5 : 1.9, 0, 0.1, w === 'scarf' ? -1.26 : -1.86)); return; }
  if (['friends', 'bangles', 'smart'].includes(w)) { cuff(u, w as Cuff, c, 0, 0); k.take(u.fit(3.6, 0, 0, 0.12)); return; }
  if (['ears', 'phones', 'clips', 'butterflies', 'bandana'].includes(w)) { clip(u, w as Clip, c, 1); k.take(u.fit(0.62, 0, 0, w === 'clips' || w === 'butterflies' ? -0.08 : 0.08)); return; }
  if (['bucket', 'beret', 'visor'].includes(w)) { hat(u, w, c); k.take(u.fit(0.62, 0, 0, -0.04)); return; }
  if (['high', 'chunky', 'boots', 'ballet', 'sandals'].includes(w)) for (const i of [-1, 1]) { const q = new Kit(); kick(q, w as Kick, c, '#efe2d2', WHITE, 0); k.take(q.fit(1.9, i * 0.15, 0.05, 0)); }
  if (w === 'tote') { k.form(18, 12, c, (q) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** 0.45; return [p(q.x) * 0.2, p(q.y) * 0.06, 0.2 + p(q.z) * 0.2]; }).ring(0, 0, 0.42, 0.13, 0.016, deep(c, 0.8), { rot: [Math.PI / 2, 0, 0] }); heart(k, 0, -0.07, 0.2, 0.08, WHITE); }
}
