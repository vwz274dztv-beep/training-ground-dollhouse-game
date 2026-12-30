// Food that looks like food: dimples, stripes, seeds and wax, painted corner by corner. Made in code, no pictures.
import { Color, type Vector3 } from 'three';
import type { Kit } from './kit.ts';

type V3 = [number, number, number];
/** The same speckle every time. */
const grain = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const mix = (c: Color, to: string, k: number) => c.lerp(new Color(to), Math.max(0, Math.min(1, k)));
const turn = (d: Vector3) => Math.atan2(d.y, d.x);
const leaf = (k: Kit, a: V3, b: V3, w: number, c = '#4c8f3a') => k.form(8, 6, c, (d) => { const t = (1 - d.z) / 2, s = Math.sin(Math.PI * Math.min(1, t * 1.05)) * w, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = -(b[1] - a[1]) / l, uy = (b[0] - a[0]) / l, e = Math.cos(turn(d)); return [a[0] + (b[0] - a[0]) * t + ux * s * e, a[1] + (b[1] - a[1]) * t + uy * s * e, a[2] + (b[2] - a[2]) * t + Math.abs(e) * s * 0.35 + Math.sin(turn(d)) * w * 0.08]; }, (q, d) => { if (Math.abs(Math.cos(turn(d))) < 0.3) mix(q, '#8fbf5a', 0.5); });

/** r is half the width; z is the lowest point. */
export function apple(k: Kit, x: number, y: number, z: number, r: number, n = 22) {
  k.form(n, Math.round(n * 0.75), '#c4182c', (d) => { const a = turn(d), s = Math.hypot(d.x, d.y), top = Math.max(0, d.z), low = Math.max(0, -d.z), R = r * (1 + 0.035 * Math.cos(a * 5) * low) * (0.9 + 0.13 * d.z + 0.1 * s); return [Math.cos(a) * s * R, Math.sin(a) * s * R, r * 0.9 + d.z * r * 0.94 - r * 0.42 * Math.exp(-((s / 0.3) ** 2)) * top + r * 0.16 * Math.exp(-((s / 0.3) ** 2)) * low]; },
    (q, d) => { const a = turn(d), s = Math.hypot(d.x, d.y), side = Math.max(0, Math.cos(a - 0.9)); mix(q, '#e8b04a', 0.55 * side ** 3 * (0.6 + 0.4 * Math.sin(a * 17))); mix(q, '#7d0f22', 0.35 * Math.max(0, Math.sin(a * 23 + d.z * 3))); if (d.z > 0) mix(q, '#b9b04a', Math.exp(-((s / 0.32) ** 2))); else mix(q, '#6a3a22', Math.exp(-((s / 0.16) ** 2))); if (grain(d.x, d.y, d.z) > 0.86) mix(q, '#f3d59a', 0.16); }, [x, y, z]);
  k.bend([[x, y, z + r * 1.4], [x + r * 0.04, y, z + r * 1.75], [x + r * 0.16, y, z + r * 2.12]], (t) => r * (0.045 + t * 0.03), '#5a3a20', 6); if (n > 14) leaf(k, [x + r * 0.08, y, z + r * 1.86], [x + r * 0.8, y - r * 0.15, z + r * 2.02], r * 0.24);
  return k;
}
export function orange(k: Kit, x: number, y: number, z: number, r: number, n = 22) {
  k.form(n, Math.round(n * 0.75), '#f08a18', (d) => { const s = Math.hypot(d.x, d.y), b = r * (0.99 + 0.018 * grain(d.x, d.y, d.z)), e = d.z > 0 ? Math.exp(-((s / 0.15) ** 2)) : 0; return [d.x * b, d.y * b, r * 0.95 + d.z * b * 0.95 - e * r * 0.09]; }, (q, d) => { const g = grain(d.x, d.y, d.z); mix(q, g > 0.5 ? '#ffb347' : '#cf6a08', Math.abs(g - 0.5) * 0.5); if (d.z > 0.97) mix(q, '#6f8a3a', 0.9); }, [x, y, z]);
  return k.tube(x, y, z + r * 1.8, r * 0.1, r * 0.06, '#5e6f2c', { n: 6 });
}
export function tomato(k: Kit, x: number, y: number, z: number, r: number, n = 26) {
  k.form(n, Math.round(n * 0.7), '#d8261c', (d) => { const a = turn(d), s = Math.hypot(d.x, d.y), R = r * (1 + 0.045 * Math.cos(a * 6) * (0.4 + 0.6 * Math.max(0, d.z))); return [d.x * R, d.y * R, r * 0.8 + d.z * r * 0.8 - (d.z > 0 ? 0.2 * r * Math.exp(-((s / 0.3) ** 2)) : 0)]; }, (q, d) => { const s = Math.hypot(d.x, d.y); if (d.z > 0) mix(q, '#ee8a35', 0.6 * Math.exp(-((s / 0.4) ** 2))); mix(q, '#9d1414', 0.3 * Math.max(0, -d.z)); }, [x, y, z]);
  for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3; leaf(k, [x, y, z + r * 1.46], [x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, z + r * (1.5 + (i % 2) * 0.1)], r * 0.09, '#3f7d2c'); }
  return k.link([x, y, z + r * 1.44], [x + r * 0.08, y, z + r * 1.8], r * 0.055, '#4e7a30');
}
export function strawberry(k: Kit, x: number, y: number, z: number, r: number) {
  k.form(20, 16, '#d31b2c', (d) => { const s = Math.hypot(d.x, d.y), t = (d.z + 1) / 2, R = r * (0.62 + 0.42 * Math.sqrt(t)); return [(d.x / (s || 1)) * s * R, (d.y / (s || 1)) * s * R, r * 1.15 + d.z * r * 1.15]; }, (q, d) => { mix(q, '#f0a08a', 0.7 * Math.max(0, d.z - 0.75) * 4); mix(q, '#8f0f20', 0.3 * Math.max(0, -d.z)); }, [x, y, z]);
  for (let i = 0; i < 26; i++) { const v = 0.75 - (i / 26) * 1.6, a = i * 2.4, s = Math.sqrt(1 - v * v), R = r * (0.63 + 0.42 * Math.sqrt((v + 1) / 2)); k.ball(x + Math.cos(a) * s * R, y + Math.sin(a) * s * R, z + r * 1.15 + v * r * 1.15, r * 0.055, '#f0cf6a', [1, 1, 1.5]); }
  for (let i = 0; i < 7; i++) { const a = i * 0.9; leaf(k, [x, y, z + r * 2.3], [x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, z + r * 2.25], r * 0.16); }
  return k.link([x, y, z + r * 2.3], [x + r * 0.1, y, z + r * 2.75], r * 0.06, '#5c8f3c');
}
export function banana(k: Kit, x: number, y: number, z: number, L: number, ry = 0) {
  const line: V3[] = []; for (let i = 0; i <= 14; i++) { const a = -1 + (i / 14) * 2, h = L * 0.62 * (1 - Math.cos(a)); line.push([x + Math.sin(a) * L * 0.62 * Math.cos(ry), y + Math.sin(a) * L * 0.62 * Math.sin(ry), z + L * 0.13 + h]); }
  return k.bend(line, (t) => L * (t < 0.05 ? 0.035 : t > 0.88 ? 0.035 + (1 - t) * 0.25 : 0.062 + 0.068 * Math.sin(Math.PI * Math.min(1, t * 1.08)) ** 0.6), '#f2c81e', 10, (q, t, a) => { if (t < 0.06) mix(q, '#3a2a18', 0.9); else if (t > 0.86) mix(q, '#8f9a36', 0.75); mix(q, '#c99a12', 0.3 * Math.max(0, Math.cos(a * 5))); if (grain(Math.round(t * 14), Math.round(a * 3), 1) > 0.88) mix(q, '#7a5216', 0.55); });
}
/** Lies on its side, from the green end to the tip. */
export function carrotLying(k: Kit, x: number, y: number, z: number, L: number, up = false) {
  const at = (t: number, s = 0): V3 => (up ? [x + s, y, z + L * (1 - t)] : [x + L * (0.4 - t), y + s, z + L * 0.13]), line: V3[] = []; for (let i = 0; i <= 18; i++) line.push(at(i / 18));
  k.bend(line, (t) => L * (t < 0.03 ? 0.06 : 0.14 * (1 - t * 0.86) * (1 + 0.035 * Math.sin(t * 61))), '#ef7a1a', 12, (q, t, a) => { if (Math.sin(t * 61 + Math.round(a)) < -0.55) mix(q, '#b9520c', 0.55); if (t < 0.08) mix(q, '#8a8a34', 0.5); });
  for (let i = 0; i < 6; i++) { const a = (i - 2.5) * 0.09, b = at(0), e = at(-0.42 - (i % 3) * 0.08, a * L * 3.4); k.link(b, e, L * 0.014, '#5f9a3e'); for (const v of [0.45, 0.65, 0.85, 1]) for (const g of [-1, 1]) { const p = b.map((n, j) => n + (e[j] - n) * v) as V3; leaf(k, p, up ? [p[0] + g * L * 0.09, p[1], p[2] + L * 0.05] : [p[0] + L * 0.05, p[1] + g * L * 0.09, p[2] + L * 0.03], L * 0.022, '#4f9a3a'); } }
  return k;
}
export function cheese(k: Kit, x: number, y: number, z: number, r: number) {
  k.tube(x, y, z, r, r * 0.85, '#f3bd3a', { n: 3, bev: r * 0.06 }).tube(x, y, z - 0.004, r * 1.03, r * 0.1, '#d98a1e', { n: 3, bev: 0.004 });
  for (const [a, b, h, s] of [[0.1, -0.5, 0.5, 0.17], [-0.32, -0.47, 0.3, 0.1], [0.42, -0.48, 0.28, 0.12], [-0.05, 0.05, 0.84, 0.13], [0.28, -0.2, 0.84, 0.09]]) k.ball(x + a * r, y + b * r, z + h * r, s * r, '#b97a16', [1, h > 0.8 ? 1 : 0.35, h > 0.8 ? 0.35 : 1]);
  return k;
}
export function loaf(k: Kit, x: number, y: number, z: number, w: number) {
  return k.form(44, 18, '#c07f3a', (d) => { const p = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e; return [p(d.x, 0.6) * w * 0.5, p(d.y, 0.7) * w * 0.25, w * 0.2 + p(d.z, 0.7) * w * (d.z > 0 ? 0.26 : 0.2) - (d.z > 0.3 ? Math.max(0, Math.cos(d.x * 13)) ** 6 * w * 0.05 : 0)]; }, (q, d, p) => { if (d.z > 0.2) mix(q, '#fbe8bd', 1.3 * Math.max(0, Math.cos(d.x * 13)) ** 4); else mix(q, '#8a5220', 0.35); mix(q, '#9b5c22', 0.3 * grain(p.x, p.y, p.z)); }, [x, y, z]);
}
export function salad(k: Kit, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 9; i++) { const a = i * 2.4, o = i < 3 ? 0.25 : 0.62; k.form(16, 8, '#6fae3e', (d) => { const b = 1 + 0.16 * Math.sin(turn(d) * 9); return [d.x * r * 0.6 * b, d.y * r * 0.6 * b, r * 0.55 + d.z * r * 0.24 + Math.hypot(d.x, d.y) ** 2 * r * (i < 3 ? 0.55 : 0.25) * b]; }, (q, d) => mix(q, Math.hypot(d.x, d.y) < 0.35 ? '#e6efb4' : '#3f8a2c', Math.hypot(d.x, d.y) < 0.35 ? 0.8 : 0.4 * grain(d.x, d.y, i)), [x + Math.cos(a) * r * o, y + Math.sin(a) * r * o, z + (i < 3 ? r * 0.2 : 0)]); }
  return k;
}
/** One half of an apple: the good bits and the core. */
export function core(k: Kit, x: number, y: number, z: number, h: number) {
  k.form(16, 16, '#f6e7bd', (d) => { const s = Math.hypot(d.x, d.y) || 1, R = h * (0.12 + 0.24 * Math.abs(d.z) ** 1.6 + 0.03 * grain(d.x, d.y, 3)) * Math.min(1, s * 2.4); return [(d.x / s) * R, (d.y / s) * R, h / 2 + (d.z * h) / 2]; }, (q, d) => { if (Math.abs(d.z) > 0.72) mix(q, '#c4182c', 0.9); else mix(q, '#c99a55', 0.4 * grain(d.x, d.y, d.z)); }, [x, y, z]);
  return k.ball(x, y - h * 0.13, z + h * 0.5, h * 0.04, '#4a2c1d', [0.7, 0.6, 1.5]).link([x, y, z + h * 0.95], [x + h * 0.08, y, z + h * 1.2], h * 0.03, '#5a3a20');
}
/** The empty skin of a banana, thrown on the ground. */
export function peel(k: Kit, x: number, y: number, z: number, r: number) {
  for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, c = Math.cos(a), s = Math.sin(a), l: V3[] = [[0.02, 0.62], [0.2, 0.6], [0.45, 0.42], [0.7, 0.16], [0.95, 0.05], [1.15, 0.05]].map(([d, h]) => [x + c * d * r, y + s * d * r, z + h * r]); k.bend(l, (t) => r * 0.17 * Math.sin(Math.PI * (0.25 + t * 0.7)), '#eec327', 7, (q, t) => { mix(q, '#6a4a18', t > 0.85 ? 0.7 : 0.1); if (grain(i, Math.round(t * 9), 2) > 0.7) mix(q, '#8a6a1c', 0.4); }); }
  return k.link([x, y, z + r * 0.55], [x + r * 0.05, y, z + r * 0.95], r * 0.08, '#8f8a30');
}
