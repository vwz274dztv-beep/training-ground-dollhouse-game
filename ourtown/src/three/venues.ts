// Career buildings, the airport, traffic, the winter land, the big city, crowds and weather. All original, made in code.
import { AdditiveBlending, BoxGeometry, BufferGeometry, Color, DoubleSide, Euler, Float32BufferAttribute, Group, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, PlaneGeometry, Points, PointsMaterial, Quaternion, SphereGeometry, Vector3 } from 'three';
import type { Thing } from '../world/career.ts';
import { CITY_STOPS, CITY_TREES, PARK, SNOW, SNOW_TREES, BOATS, FAR_TREES, LAKE, NORTH, PLANE, ROCK, STOPS, type Land } from '../world/streets.ts';
import { Kit } from './kit.ts';
import { CREAM, DARK, drawn, flower, INK, shade, sign, tree, WOOD } from './models.ts';
import { AT, board, room } from './places.ts';
import { street } from './villa.ts';
import { FUN } from '../world/streets.ts';

// ---- the buildings where careers grow
export function school() {
  const g = new Group(), k = new Kit(); room(k, '#ffe9b8', '#ffdc9a', '#f7efe0', '#e8dcc6', '#3fae7a');
  k.box(-0.4, 2.95, 0.72, 5.6, 0.1, 1.46, DARK).box(-0.4, 2.9, 0.8, 5.4, 0.1, 1.3, '#2f6f5b').box(3.7, 2.6, 0, 1.1, 0.6, 1.9, WOOD); for (let i = 0; i < 12; i++) k.box(3.3 + (i % 6) * 0.15, 2.32, 0.25 + Math.floor(i / 6) * 0.75, 0.11, 0.2, 0.5, ['#ff5d5d', '#4fb0f0', '#ffc83d', '#62c76b'][i % 4], { bev: 0.01 });
  k.tube(-3.8, 2.4, 0, 0.3, 0.6, WOOD).ball(-3.8, 2.4, 0.95, 0.34, '#4fb0f0').ball(-3.7, 2.3, 1.05, 0.2, '#62c76b');
  g.add(k.done()); board(g, 'SCHOOL', 2.6, '#3fae7a', -0.4); return g;
}
export function studio() {
  const g = new Group(), k = new Kit(); room(k, '#4b3a7a', '#3d2f68', '#5d5478', '#524a6c', '#ffc83d');
  k.box(-0.8, 2.9, 0.25, 5.4, 0.1, 2.2, '#8fd8f7').ball(-2.4, 2.86, 1.6, 0.4, '#fff3a0', [1, 0.1, 1], { glow: 1.3 }); for (const [x, h] of [[-3, 0.7], [-1.9, 1.1], [-0.9, 0.8], [0.3, 1.3], [1.4, 0.9]]) k.box(x, 2.84, 0.25, 1, 0.08, h, '#7a6bb8');
  for (const a of [-4, 3.9]) k.link([a, 1.9, 0], [a, 1.9, 2.4], 0.05, INK).box(a, 1.75, 2.3, 0.6, 0.35, 0.45, INK).box(a, 1.55, 2.36, 0.5, 0.06, 0.34, '#fff3a0', { glow: 1.6 });
  k.link([3, -2.2, 0], [3.2, -1.9, 1], 0.04, INK).link([3.5, -2.2, 0], [3.2, -1.9, 1], 0.04, INK).box(3.2, -1.8, 1, 0.5, 0.75, 0.42, '#2d2350').tube(3.2, -1.3, 1.1, 0.14, 0.2, '#8fd8f7', { rot: [-Math.PI / 2, 0, 0] });
  g.add(k.done()); board(g, 'FILM STUDIO', 3.2, '#e4603f', -0.8); return g;
}
export function station() {
  const g = new Group(), k = new Kit(); room(k, '#cfe0f7', '#b9cfee', '#f2f4fa', '#dde4f0', '#3a55b8');
  k.box(-0.8, 2.92, 0.9, 5.2, 0.08, 1.5, '#c98d5a').box(-0.8, 2.88, 0.98, 5, 0.06, 1.34, '#e9c79a'); for (let i = 0; i < 6; i++) k.box(-2.8 + i * 0.8, 2.83, 1.2 + (i % 3) * 0.3, 0.5, 0.03, 0.4, ['#ffffff', '#ffe27a', '#ffb3cc'][i % 3], { bev: 0.01 }); k.link([-2.6, 2.8, 1.4], [-1, 2.8, 1.9], 0.012, '#e23b3b').link([-1, 2.8, 1.9], [0.8, 2.8, 1.5], 0.012, '#e23b3b');
  k.box(3.7, 2.2, 0, 1.3, 1, 0.85, WOOD).box(3.7, 2.2, 0.85, 1.5, 1.2, 0.08, CREAM).box(3.6, 2.1, 0.93, 0.6, 0.1, 0.42, INK);
  g.add(k.done()); board(g, 'POLICE', 2.4, '#3a55b8', -0.8); return g;
}
export function musicHall() {
  const g = new Group(), k = new Kit(); room(k, '#8a2f5b', '#74264c', '#c98d5a', '#bd8050', '#ffc83d');
  for (let i = 0; i < 10; i++) k.tube(-3.9 + i * 0.86, 2.85, 0.1, 0.24, 2.9, i % 2 ? '#e2466e' : '#cf3a60', { n: 9 });
  for (const a of [-3.6, 3.7]) k.box(a, 2.1, 0, 1, 0.8, 1.9, INK).tube(a, 1.72, 0.55, 0.36, 0.08, '#6d6a86', { rot: [Math.PI / 2, 0, 0] }).tube(a, 1.72, 1.35, 0.24, 0.08, '#6d6a86', { rot: [Math.PI / 2, 0, 0] });
  k.tube(-1.7, 1.9, 0.12, 0.42, 0.5, '#ffc83d').tube(-1.7, 1.9, 0.62, 0.42, 0.03, '#ffffff').tube(-1, 2.1, 0.5, 0.26, 0.3, '#ff5d5d').tube(-2.3, 2.2, 0.9, 0.34, 0.03, '#ffe27a').box(1.4, 2, 0.6, 1.9, 0.6, 0.16, INK).box(1.4, 1.8, 0.76, 1.8, 0.26, 0.03, '#ffffff'); for (const a of [0.7, 2.1]) k.link([a, 2, 0], [a, 2, 0.6], 0.05, INK);
  g.add(k.done()); board(g, 'MUSIC HALL', 3, '#4b3a86', -0.2); g.children[g.children.length - 1].position.z += 0.62; return g;
}
export function club() {
  const g = new Group(), k = new Kit(); room(k, '#bfe8c9', '#a9dcb6', '#7fd070', '#69bd5b', '#ffffff');
  for (const a of [-3.1, 2.3]) k.link([a, 1.9, 0], [a, 1.9, 2.55], 0.07, '#ffffff'); k.link([-3.1, 1.9, 2.55], [2.3, 1.9, 2.55], 0.07, '#ffffff'); for (let i = 0; i < 12; i++) k.link([-2.9 + i * 0.45, 2.6, 0.05], [-2.9 + i * 0.45, 2.6, 2.45], 0.012, '#ffffff'); for (let i = 0; i < 6; i++) k.link([-3.1, 2.6, 0.25 + i * 0.42], [2.3, 2.6, 0.25 + i * 0.42], 0.012, '#ffffff');
  k.box(3.6, 2.4, 0, 1.6, 0.6, 0.45, WOOD).tube(3.3, 2.4, 0.45, 0.16, 0.4, '#ffc83d', { r2: 0.22 }).ball(3.9, 2.4, 0.62, 0.17, '#ffffff');
  g.add(k.done()); board(g, 'SPORTS CLUB', 3, '#1fae9b', -0.4); return g;
}
export function arena() {
  const g = new Group(), k = new Kit();
  k.box(0, 0, -0.16, 13.6, 7.4, 0.16, '#3d2f68').box(0, 0, -0.03, 13.2, 7, 0.035, '#5a4a8f').box(0, 3.6, 0, 13.6, 0.2, 5.6, '#2d2350').box(0, 3.46, 1.3, 7.4, 0.08, 2.8, '#7b61e0', { glow: 1.1 }); for (const a of [-6.4, 6.4]) k.box(a, 2.6, 0, 0.5, 0.5, 5.6, '#ffc83d'); k.box(0, 2.6, 5.4, 13.3, 0.5, 0.45, '#ffc83d');
  for (let i = 0; i < 7; i++) k.tube(-5.1 + i * 1.7, 2.3, 5.05, 0.2, 0.35, ['#ff7da0', '#8fe0ee', '#fff3a0'][i % 3], { glow: 1.6 }); for (let i = 0; i < 3; i++) for (const a of [-1, 1]) k.tube(a * (3.2 + i * 0.6), 2.9, 0, 0.09, 0.9 + i * 0.3, '#ff9d2e', { glow: 1.5, r2: 0.02 });
  g.add(k.done()); const s = sign('ARENA', 4.4, 1, '#e2466e'); s.position.set(0, 6.2, -2.4); g.add(s); return g;
}

// ---- things to tap in the tasks
const FACE: Record<string, (k: Kit) => void> = {
  happy: (k) => k.cut(0, -0.4, 0.42, 0.2, '#7a1f34', [1, 0.42, 0.95], [0, 0, 0], [0, 0, 1]), proud: (k) => k.link([-0.17, -0.45, 0.4], [0, -0.48, 0.32], 0.035, INK).link([0, -0.48, 0.32], [0.2, -0.45, 0.44], 0.035, INK).link([-0.25, -0.42, 0.77], [-0.09, -0.46, 0.8], 0.03, INK).link([0.25, -0.42, 0.77], [0.09, -0.46, 0.8], 0.03, INK),
  sad: (k) => k.link([-0.17, -0.45, 0.28], [0, -0.48, 0.36], 0.035, INK).link([0, -0.48, 0.36], [0.17, -0.45, 0.28], 0.035, INK).ball(0.2, -0.46, 0.45, 0.05, '#ffffff', [0.8, 0.5, 1.4]), angry: (k) => k.link([-0.16, -0.46, 0.31], [0.16, -0.46, 0.31], 0.04, INK).link([-0.28, -0.42, 0.84], [-0.08, -0.47, 0.73], 0.04, INK).link([0.28, -0.42, 0.84], [0.08, -0.47, 0.73], 0.04, INK),
  scared: (k) => k.ball(0, -0.44, 0.34, 0.11, '#7a1f34', [0.8, 0.5, 1.2]).link([-0.27, -0.42, 0.76], [-0.1, -0.46, 0.84], 0.03, INK).link([0.27, -0.42, 0.76], [0.1, -0.46, 0.84], 0.03, INK), calm: (k) => k.link([-0.1, -0.47, 0.36], [0.1, -0.47, 0.36], 0.035, INK),
};
export function thing(t: Thing, field: string) {
  const g = new Group();
  if (field === 'music' && /^(up|left|right|low)$/.test(t.id)) { const s = sign(t.label, 0.8, 0.34, '#ffffff', '#3b2a4a'); s.position.set(0, 0.22, 0.62); g.add(s); }
  if (field === 'music') g.add(drawn(`pad${t.colour}`, (k) => { k.tube(0, 0, 0, 0.5, 0.14, '#ffffff').tube(0, 0, 0.12, 0.43, 0.1, t.colour!, { glow: 1.1 }); }));
  else if (field === 'film' && FACE[t.id]) { g.add(drawn(`face${t.id}`, (k) => { k.ball(0, 0, 0.52, 0.5, t.colour!, [1, 0.9, 1]); if (t.id === 'calm') for (const a of [-1, 1]) k.link([a * 0.24, -0.42, 0.62], [a * 0.09, -0.46, 0.62], 0.03, INK); else for (const a of [-1, 1]) k.ball(a * 0.17, -0.42, 0.62, t.id === 'scared' ? 0.09 : 0.06, INK, [0.9, 0.5, 1.2]); FACE[t.id](k); })); const s = sign(t.label, 1.15, 0.36, '#ffffff', '#3b2a4a'); s.position.set(0, 0.16, 0.75); g.add(s); }
  else if (field === 'film') { g.add(drawn('scene', (k) => { k.box(0, 0.03, -0.5, 3.85, 0.1, 0.95, '#ffc83d', { bev: 0.05 }); })); const s = sign(t.label, 3.7, 0.8, '#ffffff', '#3b2a4a'); s.position.set(0, -0.02, 0.05); g.add(s); }
  else if (field === 'sport') { g.add(drawn('panel', (k) => { k.tube(0, 0, 0, 0.52, 0.12, '#ff7a59', { rot: [Math.PI / 2, 0, 0] }).tube(0, -0.03, 0, 0.44, 0.12, '#ffffff', { rot: [Math.PI / 2, 0, 0] }); })); const s = sign(t.label, 0.8, 0.5, '#ffffff', '#3b2a4a'); s.position.set(0, 0.06, 0.12); g.add(s); }
  else { const c = ['#ff7da0', '#4fb0f0', '#ffc83d', '#62c76b', '#b79bff'][t.label.charCodeAt(0) % 5]; g.add(drawn(`block${c}`, (k) => { k.box(0, 0, 0, 0.74, 0.74, 0.74, c, { bev: 0.09 }); })); const s = sign(t.label, 0.6, 0.62, '#ffffff', '#3b2a4a'); s.position.set(0, 0.37, 0.38); g.add(s); }
  return g;
}
export const trophyBall = () => drawn('kickball', (k) => { k.ball(0, 0, 0.2, 0.2, '#ffffff'); for (let i = 0; i < 7; i++) { const a = i * 2.4, v = -0.8 + i * 0.27, r = Math.sqrt(1 - v * v); k.ball(Math.cos(a) * r * 0.17, Math.sin(a) * r * 0.17, 0.2 + v * 0.17, 0.05, INK); } });

// ---- people in large numbers: three simple shapes, drawn in one go
const SHIRTS = ['#ff5d5d', '#4fb0f0', '#ffc83d', '#62c76b', '#7b61e0', '#ff7da0', '#ff9d2e', '#1fae9b', '#ffffff'], SKINS = ['#f7d3b0', '#e0a272', '#c98a5b', '#a86b43', '#8a5636'], HAIR = ['#2d1b3d', '#4a2c1d', '#a35a2a', '#f0b429', '#e8e4ee'];
export interface One { x: number; y: number; z: number; ry: number; hop?: number }
/** A whole figure in a few parts: each part is one colour for each person. */
function figure() {
  const V = (d: Vector3, x: number, y: number, z: number): [number, number, number] => [d.x * x, d.y * y, d.z * z], shirt = new Kit(), skin = new Kit(), hair = new Kit(), leg = new Kit();
  shirt.form(14, 10, '#fff', (d) => { const t = (d.z + 1) / 2, s = Math.hypot(d.x, d.y) || 1, e = Math.min(1, s * 1.8), w = 0.16 + 0.08 * t; return [(d.x / s) * w * e, (d.y / s) * 0.13 * e, 0.68 + t * 0.5]; });
  skin.form(14, 12, '#fff', (d) => { const p = V(d, 0.2 * (1 - 0.25 * Math.max(0, -d.z)), 0.225, 0.25); if (d.y < 0) p[1] -= 0.035 * Math.exp(-((d.x / 0.14) ** 2) - ((d.z + 0.12) / 0.16) ** 2); return [p[0], p[1], p[2] + 1.45]; }).tube(0, 0, 1.08, 0.07, 0.2, '#fff', { n: 8 });
  hair.form(16, 12, '#fff', (d) => { const on = d.z > 0.6 - 1.25 * Math.max(0, Math.min(1, (d.y + 0.8) / 1.2)); const k = on ? 1.13 : 0.9; return [d.x * 0.2 * k, d.y * 0.225 * k, 1.45 + d.z * 0.25 * k]; });
  for (const i of [-1, 1]) hair.ball(i * 0.075, -0.212, 1.465, 0.021, '#fff', [1, 0.5, 1.2]);
  for (const i of [-1, 1]) { shirt.link([i * 0.225, 0, 1.1], [i * 0.265, 0, 0.92], 0.06, '#fff'); skin.link([i * 0.262, 0, 0.92], [i * 0.285, -0.03, 0.7], 0.038, '#fff'); }
  leg.link([0, 0, -0.03], [0, 0, -0.62], 0.074, '#fff').form(10, 6, '#fff', (d) => [d.x * 0.065, -0.045 + d.y * 0.125, -0.7 + d.z * 0.045]);
  return [shirt, skin, hair, leg, leg].map((k) => k.geometry());
}
const TROUSERS = ['#34406b', '#5b4a3a', '#2d2350', '#6b7486', '#3d5a4c'];
let shape: BufferGeometry[] | null = null;
export class Crowd extends Group {
  private set: InstancedMesh[]; private last = new Float32Array(0); private go = new Float32Array(0);
  constructor(public max: number) {
    super(); shape ??= figure(); this.last = new Float32Array(max * 2); this.go = new Float32Array(max);
    this.set = shape.map((g, i) => { const q = new InstancedMesh(g, new MeshLambertMaterial(), max); for (let n = 0; n < max; n++) q.setColorAt(n, new Color([SHIRTS, SKINS, HAIR, TROUSERS, TROUSERS][i][(n * [5, 3, 7, 2, 2][i] + (n >> 2)) % [9, 5, 5, 5, 5][i]])); q.frustumCulled = false; q.castShadow = i !== 1; this.add(q); return q; });
  }
  put(list: One[]) {
    const m = new Matrix4(), q = new Quaternion(), e = new Euler(0, 0, 0, 'YXZ'), p = new Vector3(), s = new Vector3(), now = performance.now() / 1000;
    list.slice(0, this.max).forEach((o, i) => {
      const move = Math.hypot(o.x - this.last[i * 2], o.z - this.last[i * 2 + 1]); this.go[i] += ((move > 0.002 && move < 1 ? 1 : 0) - this.go[i]) * 0.2; this.last[i * 2] = o.x; this.last[i * 2 + 1] = o.z;
      const y = o.y + (o.hop ?? 0) * (1 - this.go[i] * 0.85), swing = Math.sin(now * 8.5 + i * 1.7) * 0.55 * this.go[i], tall = 0.93 + ((i * 37) % 11) * 0.016, c = Math.cos(o.ry), n = Math.sin(o.ry); s.set(tall, tall, tall);
      m.compose(p.set(o.x, y, o.z), q.setFromEuler(e.set(0, o.ry, 0)), s); for (const w of this.set.slice(0, 3)) w.setMatrixAt(i, m);
      for (const g of [0, 1]) { const a = (g ? 0.09 : -0.09) * tall; m.compose(p.set(o.x + c * a, y + 0.74 * tall, o.z - n * a), q.setFromEuler(e.set(g ? swing : -swing, o.ry, 0)), s); this.set[3 + g].setMatrixAt(i, m); }
    });
    for (const w of this.set) { w.count = Math.min(this.max, list.length); w.instanceMatrix.needsUpdate = true; }
  }
}

// ---- traffic
/** A street car whose front looks to the right, like the bus. */
export const car = (c: string) => { const g = new Group(), m = street(c); m.rotation.y = Math.PI / 2; m.scale.setScalar(0.92); m.position.y = -0.06; g.add(m); return g; };
export const bus = () => drawn('bus', (k) => {
  const p = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e; k.shine(); k.form(40, 22, '#f7b92c', (d) => [p(d.x, 0.3) * 1.72, p(d.y, 0.35) * 0.59, 0.92 + p(d.z, 0.4) * 0.74]).form(40, 14, '#27405a', (d) => [p(d.x, 0.25) * 1.735, p(d.y, 0.3) * 0.602, 1.13 + p(d.z, 0.4) * 0.25]).box(0, 0, 1.64, 2.6, 0.7, 0.07, '#ffffff', { bev: 0.03 }).box(0, 0, 0.3, 3.3, 1.19, 0.07, '#4b3a86', { bev: 0.02 });
  for (const a of [-1, 1]) { for (const x of [-1.2, -0.62, -0.04, 0.54]) k.box(x, a * 0.6, 0.86, 0.07, 0.03, 0.54, '#f7b92c', { bev: 0.01 }); k.box(1.12, a * 0.602, 0.36, 0.5, 0.025, 1.0, '#cfe3ef', { bev: 0.01 }).box(1.12, a * 0.61, 0.36, 0.03, 0.03, 1.0, '#4b3a86', { bev: 0 }); for (const x of [-1.05, 0.72]) k.tube(x, a * 0.6, 0.28, 0.27, 0.13, '#1c1a20', { rot: [Math.PI / 2, 0, 0] }).tube(x, a * 0.6, 0.28, 0.13, 0.15, '#dfe4ec', { rot: [Math.PI / 2, 0, 0] }); k.ball(1.73, a * 0.4, 0.5, 0.09, '#fff6d8', [0.4, 1.2, 0.9], { glow: 1.6 }).ball(-1.73, a * 0.42, 0.52, 0.08, '#ff3b30', [0.4, 1, 1.2], { glow: 1.4 }).link([1.6, a * 0.55, 1.1], [1.86, a * 0.72, 1.16], 0.025, INK).box(1.88, a * 0.74, 0.98, 0.04, 0.1, 0.22, INK, { bev: 0.015 }); }
  k.box(1.7, 0, 1.42, 0.08, 0.7, 0.16, '#1c1a20', { bev: 0.02 }).box(1.745, 0, 1.46, 0.02, 0.5, 0.07, '#ffd257', { bev: 0, glow: 1.6 });
});
export const plane = () => drawn('plane', (k) => { k.link([-3.6, 0, 1.5], [3.4, 0, 1.5], 0.95, '#ffffff').box(-0.2, 0, 1.0, 2, 9.4, 0.18, '#7b61e0', { bev: 0.08 }).box(-4.2, 0, 1.9, 1.1, 3.4, 0.14, '#7b61e0', { bev: 0.06 }).box(-4.3, 0, 1.9, 1.2, 0.18, 1.7, '#ff7a59', { bev: 0.08 }).box(0, 0, 1.12, 8.2, 1.94, 0.22, '#ff7a59', { bev: 0.1 }); for (let i = 0; i < 8; i++) for (const a of [-1, 1]) k.ball(-3 + i * 0.75, a * 0.91, 1.75, 0.15, '#8fd8f7', [1, 0.4, 1.2]); k.ball(3.85, 0, 1.8, 0.5, '#8fd8f7', [0.8, 1.1, 0.7]); for (const a of [-2.2, 2.2]) k.tube(0.6, a + 0.0, 0.62, 0.36, 1.1, '#e8e4f4', { rot: [0, Math.PI / 2, 0] }); for (const [a, b] of [[2.6, 0], [-0.8, 0.7], [-0.8, -0.7]]) k.link([a, b, 0.3], [a, b, 0.9], 0.07, INK).tube(a, b + 0.08, 0, 0.26, 0.16, INK, { rot: [Math.PI / 2, 0, 0] }); });
/** The airport at home, the bus stops and more houses. */
export function airport() {
  const g = new Group(), k = new Kit(), [px, pz] = PLANE.town;
  k.box(126, 0.2, -0.15, 11.6, 5, 2.9, '#f2f4fa', { bev: 0.12 }).box(126, -2.32, 0.2, 10.6, 0.1, 1.9, '#8fd8f7', { glow: 1.1 }).box(126, 0, 2.75, 12.4, 6, 0.3, '#7b61e0', { bev: 0.1 }).box(130, 1, 2.9, 1.6, 1.6, 2.2, '#f2f4fa').box(130, 1, 5, 2.4, 2.4, 0.9, '#8fd8f7', { bev: 0.15 }).box(130, 1, 5.9, 2.7, 2.7, 0.2, '#ff7a59'); for (let i = 0; i < 5; i++) k.box(121.6 + i * 2.2, -2.4, 0.1, 0.12, 0.1, 2.1, '#ffffff');
  k.box(px, -pz, -0.172, 27, 8, 0.05, '#7d7a94', { bev: 0.01 }); for (let i = 0; i < 8; i++) k.box(px - 12 + i * 3.4, -pz, -0.125, 1.6, 0.22, 0.012, '#ffffff', { bev: 0 }); k.box(126, -4.4, -0.165, 2.4, 2.5, 0.05, '#efe6d8', { bev: 0.02 }).box(126, -12.4, -0.166, 2.4, 6.6, 0.05, '#efe6d8', { bev: 0.02 });
  for (const n of ['school', 'film', 'law', 'music', 'sport', 'fight'] as const) { const [x, z] = AT[n]; k.box(x, -(z + 4.2), -0.166, 2.4, 2.4, 0.05, '#efe6d8', { bev: 0.02 }); } k.box(96, -14.2, -0.168, 1.8, 11, 0.05, '#efe6d8', { bev: 0.02 }).box(96, -19.6, -0.17, 26, 1.2, 0.05, '#efe6d8', { bev: 0.02 }).box(96, -27.6, -0.168, 1.8, 16, 0.05, '#efe6d8', { bev: 0.02 }).box(92, -35.2, -0.17, 9.8, 1.2, 0.05, '#efe6d8', { bev: 0.02 });
  for (const [x, z] of Object.values(STOPS)) k.link([x, -z + 0.1, -0.1], [x, -z + 0.1, 1.9], 0.05, '#4b3a86');
  [['#cfe3ff', '#5b7fe8'], ['#ffe0cc', '#ff9d4d'], ['#d9f5d2', '#3fae7a'], ['#e6dbff', '#7b61e0'], ['#ffd1dc', '#ff7da0'], ['#fff1cf', '#1fae9b'], ['#cfe3ff', '#ff7a59']].forEach(([c, r], i) => { const x = 84.5 + i * 7.6 + (i > 4 ? 0 : 0), h = 2.7 + (i % 3) * 0.6; k.box(x, 9, -0.15, 4.2, 3, h, c, { bev: 0.06 }).box(x, 9, h - 0.15, 4.5, 3.3, 0.25, r, { bev: 0.08 }).box(x - 1, 7.5, -0.15, 0.85, 0.12, 1.5, r, { bev: 0.03 }).box(x + 0.9, 7.5, 0.6, 1.2, 0.12, 0.9, '#a9e6ff', { bev: 0.02 }); });
  for (const [x, z] of FAR_TREES) tree(k, x, -z, 1.15, '#62c76b'); for (let i = 0; i < 26; i++) { const a = 96 + ((i * 17) % 42), b = 26.4 + ((i * 7) % 9); if (Math.hypot(a - LAKE.x, b - LAKE.z) > LAKE.r + 0.8 && !(a < 110 && b < 28)) flower(k, a, -b, ['#ff7da0', '#ffc83d', '#ffffff'][i % 3]); }
  k.tube(LAKE.x, -LAKE.z, -0.17, LAKE.r + 0.35, 0.08, '#e9d9b4').tube(LAKE.x, -LAKE.z, -0.13, LAKE.r, 0.06, '#4fb8e8', { glow: 1.05 }); for (const [x, y] of [[-2.6, 1.6], [2.4, 2], [1.4, -2.6]]) k.tube(LAKE.x + x, -LAKE.z + y, -0.06, 0.42, 0.03, '#4fb65a').ball(LAKE.x + x, -LAKE.z + y, 0.03, 0.11, '#ffffff', [1, 1, 0.7]); for (let i = 0; i < 9; i++) k.link([LAKE.x + 3.4 + (i % 3) * 0.3, -LAKE.z + 1.4 + (i >> 1) * 0.28, -0.1], [LAKE.x + 3.5 + (i % 3) * 0.3, -LAKE.z + 1.4 + (i >> 1) * 0.28, 0.9 + (i % 4) * 0.15], 0.03, '#3fa65a');
  for (let i = 0; i < 6; i++) k.box(119.3 + i * 0.52, -28.6, 0.02, 0.46, 1.3, 0.09, WOOD, { bev: 0.02 });
  for (const x of [57, 74, 91, 108, 121, 136]) k.tube(x + 2, -5.75, -0.1, 0.055, 2.1, '#4b3a86').ball(x + 2, -5.75, 2.1, 0.19, '#fff3c4', [1, 1, 1], { glow: 1.3 });
  g.add(k.done()); const s = sign('AIRPORT', 4, 0.8, '#7b61e0'); s.position.set(124.6, 3.55, 2.7); g.add(s);
  for (const [x, z] of Object.values(STOPS)) { const b = sign('BUS', 0.9, 0.5, '#ffc83d', '#3b2a4a'); b.position.set(x, 1.95, z); g.add(b); }
  const p = plane(); p.position.set(px, -0.1, pz); g.add(p); return g;
}

// ---- the winter land
export function north() {
  const g = new Group(), k = new Kit(), S = '#f3f8ff', at = NORTH, cabin = (x: number, z: number, c: string, w = 5) => {
    k.box(x, -z, -0.15, w, 3, 2.1, c, { bev: 0.05 }).box(x, -z - 0.85, 2.35, w + 0.7, 2.1, 0.16, '#5a4632', { rot: [0.62, 0, 0] }).box(x, -z + 0.85, 2.35, w + 0.7, 2.1, 0.16, '#5a4632', { rot: [-0.62, 0, 0] }).box(x, -z - 0.87, 2.52, w + 0.8, 2.15, 0.2, S, { rot: [0.62, 0, 0], bev: 0.09 }).box(x, -z + 0.87, 2.52, w + 0.8, 2.15, 0.2, S, { rot: [-0.62, 0, 0], bev: 0.09 });
    k.box(x, -z - 1.52, -0.1, 0.95, 0.08, 1.6, '#5a3a22').box(x + 1.5, -z, 2.6, 0.5, 0.5, 1.2, '#a9a4bd').box(x + 1.5, -z, 3.75, 0.56, 0.56, 0.14, S); for (const a of [-1.5, 1.5]) k.box(x + a, -z - 1.52, 0.7, 0.95, 0.1, 0.85, '#ffffff').box(x + a, -z - 1.56, 0.78, 0.78, 0.08, 0.7, '#ffd980', { glow: 1.35 }); for (let i = 0; i < 9; i++) k.ball(x - w / 2 + (i * w) / 8, -z - 1.85, 1.92 - Math.abs(Math.sin(i * 1.57)) * 0.12, 0.07, ['#ff5d5d', '#ffc83d', '#62c76b', '#4fb0f0'][i % 4], [1, 1, 1], { glow: 1.6 });
  };
  k.box(-8, -419, -0.95, 142, 68, 0.8, S, { bev: 0.4 }).box(-8, -419, -1.5, 141, 67, 0.8, '#bcd3ea', { bev: 0.3 });
  k.box(56.5, -418, -0.17, 13, 60, 0.06, '#4a8fc4', { bev: 0.01 }); for (let i = 0; i < 6; i++) k.box(52 + (i * 5) % 9, -(402 + i * 4.4), -0.1, 1.5, 0.08, 0.02, '#cfe8fa', { bev: 0 });
  for (const [x, z, h, r] of [[-30, 385, 15, 12], [-14, 380, 20, 15], [4, 384, 14, 12], [20, 379, 22, 16], [38, 385, 16, 13], [-48, 380, 21, 15], [-66, 386, 16, 13], [54, 379, 21, 15]]) k.tube(x, -z, -1, r, h, '#8aa4cc', { r2: 0.3, n: 7 }).tube(x, -z, h * 0.52 - 1, r * 0.5, h * 0.49, '#ffffff', { r2: 0.28, n: 7 });
  cabin(at.shop[0], 401.7, '#c23b34', 6); cabin(-14, 401.7, '#e3a02f'); cabin(-23, 408, '#3a6fb8'); cabin(-23, 418, '#c23b34'); cabin(3, 397, '#3f8f6a'); cabin(-5, 396.6, '#c23b34');
  cabin(33, 396, '#e3a02f'); cabin(-34, 396.4, '#3f8f6a'); cabin(46, 396.6, '#3a6fb8');
  // the sledge hill, with steps at the side
  const [hx] = SNOW.hill; for (let i = 0; i < 9; i++) k.box(hx, -(401.6 + i * 1.75), -0.2, 8.6 - i * 0.12, 2.1, 4.6 - i * 0.52, i % 2 ? '#eaf2fc' : S, { bev: 0.3 }); for (const a of [-1.6, 1.6]) for (let i = 0; i < 6; i++) k.link([hx + a, -(403 + i * 2.6), 4.6 - i * 0.77], [hx + a, -(403 + i * 2.6), 5.3 - i * 0.77], 0.05, i % 2 ? '#e23b3b' : '#4fb0f0'); k.box(hx, -401.2, 4.4, 4, 0.12, 0.14, '#e23b3b');
  // igloos, the hot spring, the hole in the ice
  for (const [x, z, q] of [[SNOW.igloo[0], 404.4, 1.9], [-39.6, 405, 1.6]]) { k.cut(x, -z, -0.15, q, '#e6f0fb', [1, 1, 0.95], [0, 0, 0], [0, 0, -1]).tube(x, -z - q * 0.8, 0.0, 0.62, 0.9, '#dbe8f7', { rot: [Math.PI / 2, 0, 0] }).tube(x, -z - q * 0.8 - 0.42, 0.0, 0.44, 0.12, '#ffd980', { rot: [Math.PI / 2, 0, 0], glow: 1.3 }); for (let i = 1; i < 4; i++) k.ring(x, -z, -0.15 + q * 0.95 * Math.sin(i * 0.4), q * Math.cos(i * 0.4) + 0.01, 0.02, '#bcd3ea'); }
  const [sx, sz] = SNOW.spring; for (let i = 0; i < 14; i++) k.ball(sx + Math.sin(i * 0.449) * 2.2, -sz + Math.cos(i * 0.449) * 2.2, 0, 0.42 + (i % 3) * 0.08, ['#a9a4bd', '#938eab', '#c3bed4'][i % 3], [1.1, 1, 0.7]); k.tube(sx, -sz, -0.15, 2.1, 0.2, '#6fd6e0', { glow: 1.15 }); for (let i = 0; i < 6; i++) k.ball(sx - 1.2 + (i % 3) * 1.2, -sz + (i > 2 ? 0.8 : -0.6), 0.5 + (i % 3) * 0.35, 0.3, '#eefaff', [1.2, 1, 0.7]);
  const [ox, oz] = SNOW.hole; k.tube(ox, -oz, -0.17, 3.4, 0.09, '#ffffff').tube(ox, -oz, -0.13, 3.1, 0.05, '#a9def7', { glow: 1.05 }).tube(ox, -oz, -0.1, 0.75, 0.04, '#2f6fa8'); 
  // the ice castle
  const [kx] = SNOW.castle, I = '#a9def7', J = '#cfeefc'; k.box(kx, -406.5, -0.15, 7, 5, 3.2, I, { bev: 0.15, glow: 1.05 }).box(kx, -409.05, -0.15, 1.7, 0.2, 2.1, '#4a8fc4', { bev: 0.1 }); for (const [a, b, h] of [[-3.8, 409, 4.6], [3.8, 409, 4.6], [-3.6, 404.4, 6], [3.6, 404.4, 6], [0, 405.2, 7.4]]) k.tube(kx + a, -b, -0.15, 1.1, h, J, { r2: 0.95, glow: 1.05 }).tube(kx + a, -b, h - 0.15, 1.35, 1.9, '#7b9ff0', { r2: 0.03, n: 12 }).ball(kx + a, -b, h + 1.85, 0.16, '#ffe27a', [1, 1, 1], { glow: 1.7 }); for (let i = 0; i < 7; i++) k.box(kx - 3 + i, -409, 3, 0.55, 0.3, 0.45, J);
  // the snowball shelf and the husky huts
  k.box(SNOW.tins[0], -421.1, -0.1, 5.4, 0.5, 0.7, WOOD).box(SNOW.tins[0], -421.1, 0.6, 5.6, 0.7, 0.1, CREAM); for (const a of [10.4, 13.6]) k.box(a, -433.6, -0.1, 1.9, 1.6, 1.1, '#c23b34').box(a, -433.6, 1, 2.2, 1.9, 0.3, S, { bev: 0.12 }).box(a, -434.42, -0.05, 0.7, 0.05, 0.75, INK);
  for (const [a, b] of SNOW_TREES) { const h = 1 + ((a * a + b) % 5) * 0.1; for (let n = 0; n < 3; n++) k.tube(a, -b, (0.5 + n * 0.75) * h, (1.15 - n * 0.28) * h, 1.05 * h, '#3f8f6a', { r2: 0.05, n: 9 }).tube(a, -b, (1.02 + n * 0.75) * h, (0.62 - n * 0.16) * h, 0.55 * h, S, { r2: 0.04, n: 9 }); k.tube(a, -b, -0.1, 0.16, 0.8, '#7a4a28'); }
  // a path of lanterns through the snow
  for (let i = 0; i < 17; i++) { const x = -58 + i * 6.3; if (Math.abs(x) > 5) k.link([x, -421.6, -0.1], [x, -421.6, 1.3], 0.045, '#7a4a28').ball(x, -421.6, 1.45, 0.16, '#ffd980', [1, 1, 1], { glow: 1.7 }); } k.box(-8, -422.8, -0.158, 108, 1.5, 0.02, '#dbe6f4', { bev: 0.005 });
  // the cocoa stall
  const [cx, cz] = [at.cocoa[0], 403.4]; k.box(cx, -cz, -0.1, 3.4, 1.3, 0.95, '#a8632f').box(cx, -cz, 0.85, 3.6, 1.5, 0.1, CREAM); for (const a of [-1.65, 1.65]) k.link([cx + a, -cz - 0.55, 0], [cx + a, -cz - 0.55, 2.1], 0.06, WOOD); for (let i = 0; i < 6; i++) k.box(cx - 1.5 + i * 0.6, -cz, 2.1, 0.6, 1.9, 0.12, i % 2 ? '#ffffff' : '#e23b3b'); for (let i = 0; i < 4; i++) k.tube(cx - 1.1 + i * 0.7, -cz - 0.3, 0.95, 0.13, 0.24, ['#e23b3b', '#3f8f6a'][i % 2]).ball(cx - 1.1 + i * 0.7, -cz - 0.3, 1.2, 0.1, '#ffffff');
  // the big tree
  const [tx, tz] = at.tree; k.tube(tx, -tz, -0.1, 0.45, 1.2, '#7a4a28'); for (let i = 0; i < 5; i++) { const r = 2.5 - i * 0.44; k.tube(tx, -tz, 0.8 + i * 1.15, r, 1.7, '#2f7f52', { r2: r * 0.3, n: 16 }).ring(tx, -tz, 0.86 + i * 1.15, r * 0.94, 0.09, S); }
  // ice
  const [ix, iz] = at.ice; k.tube(ix, -iz, -0.17, 4.1, 0.09, '#ffffff').tube(ix, -iz, -0.13, 3.75, 0.05, '#a9def7', { glow: 1.05 }).link([ix - 2, -iz + 1, -0.07], [ix + 1, -iz - 1.6, -0.07], 0.012, '#ffffff').link([ix + 2, -iz + 1.6, -0.07], [ix - 0.6, -iz - 1, -0.07], 0.012, '#ffffff');
  // snowman, sleigh
  const [mx, mz] = at.man; k.ball(mx, -mz, 0.4, 0.58, S).ball(mx, -mz, 1.14, 0.42, S).ball(mx, -mz, 1.72, 0.3, S).tube(mx, -mz - 0.3, 1.66, 0.06, 0.32, '#ff8a3d', { r2: 0.01, rot: [Math.PI / 2, 0, 0] }).ring(mx, -mz, 1.44, 0.29, 0.08, '#e23b3b'); for (const a of [-0.1, 0.1]) k.ball(mx + a, -mz - 0.27, 1.8, 0.035, INK); for (const a of [-1, 1]) k.link([mx + a * 0.36, -mz, 1.25], [mx + a * 0.95, -mz, 1.6], 0.03, DARK);
  for (const [a, b, h] of [[-17.5, 406, 1.3], [17.6, 411, 1.2], [-17, 421, 1.4], [17.4, 423, 1.3], [3.6, 403, 0.9], [-21, 426, 1.5], [21, 418, 1.3], [-20, 412, 1.2]]) { for (let n = 0; n < 3; n++) k.tube(a, -b, (0.5 + n * 0.75) * h, (1.15 - n * 0.28) * h, 1.05 * h, '#3f8f6a', { r2: 0.05, n: 9 }).tube(a, -b, (1.02 + n * 0.75) * h, (0.62 - n * 0.16) * h, 0.55 * h, S, { r2: 0.04, n: 9 }); k.tube(a, -b, -0.1, 0.16, 0.8, '#7a4a28'); }
  for (let i = 0; i < 26; i++) { const a = i / 25, x = -9 + a * 18, y = 3.1 - Math.sin(a * Math.PI * 3) * 0.28 - 0.3; k.ball(x, -408.6, y + 0.6, 0.085, ['#ffd980', '#ff5d5d', '#62c76b', '#4fb0f0'][i % 4], [1, 1, 1], { glow: 1.7 }); } for (const x of [-9, -3, 3, 9]) k.link([x, -408.6, -0.1], [x, -408.6, 3.6], 0.06, '#7a4a28');
  for (let i = 0; i < 9; i++) k.box(0, -(414.8 + i * 1.2), -0.158, 1.5, 0.95, 0.02, '#dbe6f4', { bev: 0.005 });
  const old = sign('Sledge hill', 2.6, 0.6, '#3a6fb8'); old.position.set(hx, 5.5, 401.3); g.add(old);
  g.add(k.done()); for (const [t, x, z, w] of [['Santa workshop', at.shop[0], 403.36, 3.2], ['Hot cocoa', cx, 404.4, 2]] as const) { const s = sign(t, w, 0.55, '#c23b34'); s.position.set(x, t[0] === 'S' ? 1.95 : 1.95, z); g.add(s); }
  const p = plane(); p.position.set(PLANE.north[0], -0.1, PLANE.north[1]); g.add(p); return g;
}
export const star = () => drawn('treestar', (k) => { for (let i = 0; i < 5; i++) k.link([0, 0, 0], [Math.sin(i * 1.2566) * 0.5, 0, Math.cos(i * 1.2566) * 0.5], 0.13, '#ffe27a'); });
export const bauble = (c: string) => drawn(`bauble${c}`, (k) => { k.ball(0, 0, 0, 0.2, c, [1, 1, 1], { glow: 1.45 }).tube(0, 0, 0.17, 0.06, 0.07, '#ffe27a'); });
export const deer = () => drawn('deer', (k) => { const B = '#a8703f'; for (const a of [-0.16, 0.16]) for (const b of [-0.36, 0.36]) k.link([a, b, 0], [a, b, 0.65], 0.06, B); k.ball(0, 0, 0.9, 0.36, B, [0.8, 1.5, 0.85]).link([0, -0.42, 1], [0, -0.62, 1.42], 0.14, B).ball(0, -0.76, 1.52, 0.2, B, [0.8, 1.25, 0.85]).ball(0, -1, 1.5, 0.08, '#e23b3b').ball(0, 0.56, 1.02, 0.1, '#ffffff').ring(0, -0.5, 1.12, 0.17, 0.05, '#e23b3b', { rot: [0.9, 0, 0] }); for (const a of [-1, 1]) k.ball(a * 0.12, -0.86, 1.6, 0.035, INK).ball(a * 0.2, -0.62, 1.68, 0.07, B, [1.5, 0.6, 0.8]).link([a * 0.09, -0.64, 1.7], [a * 0.3, -0.6, 2.1], 0.035, '#e9d3b0').link([a * 0.2, -0.62, 1.9], [a * 0.42, -0.66, 1.95], 0.03, '#e9d3b0').link([a * 0.3, -0.6, 2.1], [a * 0.22, -0.66, 2.32], 0.03, '#e9d3b0'); });
export const present = (c: string) => drawn(`present${c}`, (k) => { k.box(0, 0, 0, 0.5, 0.44, 0.42, c, { bev: 0.04 }).box(0, 0, 0, 0.11, 0.455, 0.43, '#ffe27a', { bev: 0.01 }).ball(-0.1, 0, 0.47, 0.09, '#ffe27a').ball(0.1, 0, 0.47, 0.09, '#ffe27a'); });
/** Green and violet light in the northern sky. */
export function aurora() {
  const g = new Group();
  ['#5dffb0', '#6ee0ff', '#b48cff'].forEach((c, n) => { const w = 48, p = new PlaneGeometry(90, 13, w, 1), q = p.attributes.position, col: number[] = [], C = new Color(c); for (let i = 0; i < q.count; i++) { const up = q.getY(i) > 0, x = q.getX(i); q.setZ(i, Math.sin(x * 0.14 + n) * 3.5); q.setY(i, q.getY(i) + Math.sin(x * 0.09 + n * 2) * 2); col.push(C.r, C.g, C.b, up ? 0 : 0.5); } p.setAttribute('color', new Float32BufferAttribute(col, 4)); const m = new Mesh(p, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide })); m.position.set(0, 23 + n * 3.5, 368 - n * 5); g.add(m); });
  return g;
}

// ---- the big city
export function city(name: string) {
  const g = new Group(), k = new Kit(), tower = (x: number, z: number, w: number, h: number, c: string) => { k.box(x, -z, -0.15, w, w * 0.8, h, c, { bev: 0.08 }); for (let i = 0; i < Math.floor(h / 1.25) - 1; i++) for (let j = 0; j < Math.floor(w / 1.05); j++) if ((i * 7 + j * 5 + Math.round(x)) % 5) k.box(x - w / 2 + 0.6 + j * 1.05, -z - w * 0.4, 0.9 + i * 1.25, 0.6, 0.08, 0.7, (i + j) % 3 ? '#ffe49a' : '#bfe8ff', { bev: 0, glow: 1.3 }); k.box(x, -z, h - 0.15, w + 0.25, w * 0.8 + 0.25, 0.25, shade(c, 0.7)); };
  k.box(152, -419, -0.95, 164, 64, 0.8, '#b9b4cc', { bev: 0.3 }).box(152, -419, -1.5, 163, 63, 0.8, '#8a86a3', { bev: 0.3 }).box(152, -421.8, -0.17, 164, 2.6, 0.05, '#4d4a66', { bev: 0.01 }); for (let x = 73; x < 232; x += 2.2) k.box(x, -421.8, -0.125, 1, 0.12, 0.015, '#ffffff', { bev: 0 });
  // the river behind the promenade, with a rail and lights on the other side
  k.box(152, -457, -0.75, 170, 13, 0.3, '#3f7fc0', { bev: 0.1 }); for (let i = 0; i < 24; i++) k.box(76 + i * 6.6, -(453 + (i * 3) % 7), -0.44, 1.8, 0.1, 0.02, '#9fd0f5', { bev: 0 }); for (let x = 80; x <= 224; x += 3) k.link([x, -448.6, -0.1], [x, -448.6, 0.55], 0.045, '#4b3a86'); k.link([80, -448.6, 0.55], [224, -448.6, 0.55], 0.045, '#4b3a86');
  // zebra crossings, the shopping walk and the long pavements
  for (const x of [92, 120, 144, 160, 176, 192, 208]) for (let i = 0; i < 5; i++) k.box(x - 1 + i * 0.5, -421.8, -0.118, 0.28, 2.4, 0.015, '#ffffff', { bev: 0 }); k.box(180, -440.6, -0.165, 90, 3.4, 0.03, '#d9cfe8', { bev: 0.01 }).box(88, -440.6, -0.165, 13, 3.4, 0.03, '#d9cfe8', { bev: 0.01 }).box(180, -415, -0.165, 90, 4, 0.03, '#d9cfe8', { bev: 0.01 }).box(96, -415, -0.165, 27, 4, 0.03, '#d9cfe8', { bev: 0.01 });
  for (let i = 0; i < 15; i++) { const x = 84 + i * 9.6; if (x > 104 && x < 136) continue; k.tube(x, -423.7, -0.1, 0.055, 2.3, '#2d2350').ball(x, -423.7, 2.35, 0.2, '#fff3c4', [1, 1, 1], { glow: 1.6 }); if (i % 2) k.box(x + 3, -416.6, 0.2, 1.7, 0.5, 0.1, WOOD).box(x + 3, -416.36, 0.35, 1.7, 0.08, 0.4, WOOD).box(x + 3, -416.6, -0.1, 1.3, 0.3, 0.3, '#4b3a86'); }
  // the green park with its pond, ramp, wall and truck
  k.box(113.4, -440.4, -0.172, 37, 15.6, 0.05, '#7fd070', { bev: 0.01 }); for (let i = 0; i < 30; i++) { const a = 96.4 + ((i * 13) % 35), b = 434.4 + ((i * 5) % 13); if (Math.hypot(a - PARK.pond[0], b - PARK.pond[1]) > 3.2) flower(k, a, -b, ['#ff7da0', '#ffc83d', '#ffffff'][i % 3]); } const [ox, oz] = PARK.pond; k.tube(ox, -oz, -0.16, 2.8, 0.08, '#ece8f5').tube(ox, -oz, -0.12, 2.5, 0.06, '#6fd0f5', { glow: 1.1 }); for (const [a, b] of [[-1, 0.6], [1.1, -0.4]]) k.tube(ox + a, -oz + b, -0.05, 0.36, 0.03, '#4fb65a').ball(ox + a, -oz + b, 0.04, 0.1, '#ff9dbb');
  const [rx, rz] = PARK.ramp; k.box(rx, -rz, -0.16, 9, 4.6, 0.06, '#a9a4bd', { bev: 0.02 }); for (const a of [-1, 1]) for (let i = 0; i < 6; i++) k.box(rx + a * (2.6 + i * 0.34), -rz, -0.12, 0.36, 4.2, 0.08 + i * i * 0.045, i % 2 ? '#ff9d2e' : '#ffc83d', { bev: 0.01 });
  k.box(PARK.wall[0], -430.5, -0.15, 6.4, 0.5, 2.5, '#ece8f5', { bev: 0.05 }).box(PARK.wall[0], -430.5, 2.3, 6.6, 0.62, 0.14, '#a9a4bd'); const [fx] = PARK.truck; k.box(fx, -431.2, 0.25, 4, 1.8, 1.9, '#ff7da0', { bev: 0.18 }).box(fx - 0.3, -432.14, 1, 2.4, 0.08, 0.8, INK, { bev: 0.02 }).box(fx - 0.3, -432.4, 0.9, 2.6, 0.5, 0.08, CREAM); for (let i = 0; i < 5; i++) k.box(fx - 1.3 + i * 0.5, -432.5, 1.86, 0.5, 0.75, 0.08, i % 2 ? '#ffffff' : '#e2466e', { bev: 0.01 }); for (const a of [-1.2, 1.2]) k.tube(fx + a, -432, 0.2, 0.3, 0.2, INK, { rot: [Math.PI / 2, 0, 0] });
  for (const [x, z] of CITY_TREES) tree(k, x, -z, 1.1, '#5fbf86'); for (const [x, z] of Object.values(CITY_STOPS)) k.link([x, -z + 0.1, -0.1], [x, -z + 0.1, 1.9], 0.05, '#2d2350');
  for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) k.box(107 + i * 2, -(413.4 + j * 2), -0.16, 1.96, 1.96, 0.02, '#cdc8de', { bev: 0 });
  const C = ['#5d6aa8', '#7a5da8', '#a85d7a', '#4d86a8', '#5da88a', '#a8895d']; [...Array.from({ length: 17 }, (_, i): [number, number, number, number] => [78 + i * 9.4, 399.6 - (i % 2) * 0.5, 5.6, 10 + ((i * 5) % 7) * 1.3]).filter(([x]) => Math.abs(x - 120) > 9), ...Array.from({ length: 13 }, (_, i): [number, number, number, number] => [76 + i * 12.8, 391, 6.4, 17 + ((i * 7) % 6) * 1.9])].forEach(([x, z, w, h], i) => tower(x, z, w, h, C[i % 6]));
  for (const x of [111, 129]) { k.tube(x, -418.5, -0.16, 1.7, 0.4, '#ece8f5').tube(x, -418.5, 0.2, 1.45, 0.06, '#6fd0f5', { glow: 1.1 }).tube(x, -418.5, 0, 0.25, 1.1, '#ece8f5').ball(x, -418.5, 1.25, 0.3, '#ffc83d', [1, 1, 1], { glow: 1.2 }); }
  for (const x of [107.6, 115, 125, 132.4]) k.tube(x, -420, -0.1, 0.055, 2.3, '#2d2350').ball(x, -420, 2.35, 0.2, '#fff3c4', [1, 1, 1], { glow: 1.6 }); for (const x of [110.9, 129.1]) k.link([x, -404, 0], [x, -404, 6.4], 0.08, INK);
  g.add(k.done()); for (const [t, x, c] of [[name, 110.9, '#e2466e'], ['BIG CITY', 129.1, '#3a55b8']] as const) { const s = sign(t, 4.4, 1.4, c); s.position.set(x, 6.7, 404.2); g.add(s); }
  for (const [x, z] of Object.values(CITY_STOPS)) { const b = sign('BUS', 0.9, 0.5, '#ffc83d', '#3b2a4a'); b.position.set(x, 1.95, z); g.add(b); }
  const p = plane(); p.position.set(PLANE.city[0], -0.1, PLANE.city[1]); g.add(p); return g;
}

// ---- the sea: harbour, boats, lighthouse, and what bites
export function harbour() {
  const k = new Kit(); for (const [x] of Object.values(BOATS)) { for (let i = 0; i < 8; i++) k.box(x + 1.5, -(41.4 + i * 0.62), -0.02, 1.2, 0.54, 0.1, i % 2 ? WOOD : DARK, { bev: 0.02 }); for (const z of [43.4, 46]) for (const a of [0.95, 2.05]) k.link([x + a, -z, -0.6], [x + a, -z, 0.4], 0.09, DARK); }
  const [x, z] = ROCK; k.ball(x, -z, -0.2, 2.6, '#a9a4bd', [1, 0.95, 0.35]).ball(x + 1.3, -z - 0.8, -0.1, 1.2, '#938eab', [1, 1, 0.5]); for (let i = 0; i < 5; i++) k.tube(x, -z, 0.6 + i * 1.05, 0.95 - i * 0.09, 1.06, i % 2 ? '#ffffff' : '#ff5d5d', { r2: 0.86 - i * 0.09 }); k.tube(x, -z, 5.85, 0.8, 0.12, INK).tube(x, -z, 5.95, 0.42, 0.7, '#fff3a0', { glow: 1.6 }).tube(x, -z, 6.6, 0.62, 0.55, '#ff5d5d', { r2: 0.05 });
  for (const [a, b] of [[8, 52], [76, 50], [104, 54], [30, 60]]) k.ball(a, -b, 0.05, 0.4, '#ff7a59').tube(a, -b, 0.2, 0.16, 0.7, '#ffffff', { r2: 0.06 });
  return k.done();
}
export const boat = (b: string) => b === 'kayak' ? drawn('kayak', (k) => { k.ball(0, 0, 0.12, 0.5, '#ff7a59', [0.85, 3.1, 0.55]).ball(0, 0.1, 0.32, 0.3, INK, [0.95, 1.6, 0.35]).link([0, -1.5, 0.3], [0, -0.9, 0.36], 0.04, '#ffffff'); })
  : b === 'board' ? drawn('surf', (k) => { k.ball(0, 0, 0.06, 0.42, '#ffc83d', [0.95, 3, 0.2]).box(0, 0, 0.11, 0.1, 2, 0.05, '#ff5d5d').link([0, -0.35, 0.1], [0, -0.1, 2.5], 0.035, '#ffffff'); for (let i = 0; i < 6; i++) k.box(0.0, 0.08 + (5 - i) * 0.09, 0.55 + i * 0.32, 0.03, 1.15 - i * 0.17, 0.32, ['#ff7da0', '#ffffff'][i % 2], { bev: 0.01 }); })
  : drawn('sailboat', (k) => { k.ball(0, 0, 0.12, 0.8, '#ffffff', [0.9, 2.15, 0.55]).ball(0, 0, 0.02, 0.8, '#3a55b8', [0.92, 2.17, 0.42]).box(0, 0.25, 0.42, 0.95, 1.7, 0.12, WOOD, { bev: 0.05 }).link([0, -0.5, 0.3], [0, -0.5, 4.3], 0.055, DARK).link([0, -0.5, 0.95], [0, 1.4, 0.95], 0.045, DARK); for (let i = 0; i < 27; i++) k.box(0, -0.42 + (1 - i / 27) * 0.92, 1 + i * 0.1167, 0.05, 1.86 * (1 - i / 27.6), 0.12, i % 9 > 2 && i % 9 < 6 ? '#ff7a59' : '#ffffff', { bev: 0.002 }); k.box(0, -0.25, 4.25, 0.03, 0.5, 0.26, '#7b61e0', { bev: 0.005 }); });
export const paddle = () => drawn('paddle', (k) => { k.link([-1, 0, 0], [1, 0, 0], 0.03, INK); for (const a of [-1, 1]) k.ball(a * 1.12, 0, 0, 0.18, '#ffc83d', [1.3, 0.3, 0.8]); });
export const dolphin = () => drawn('dolphin', (k) => { k.ball(0, 0, 0, 0.4, '#7f9fc9', [0.8, 2.1, 0.85]).ball(0, -0.05, -0.1, 0.36, '#e6eefb', [0.75, 1.9, 0.75]).link([0, -0.8, 0], [0, -1.1, -0.04], 0.09, '#7f9fc9').box(0, 0.1, 0.22, 0.07, 0.36, 0.36, '#6b8cb8', { bev: 0.03, rot: [-0.4, 0, 0] }).box(0, 0.95, -0.04, 0.8, 0.26, 0.08, '#6b8cb8', { bev: 0.03 }); for (const a of [-1, 1]) k.ball(a * 0.25, -0.6, 0.08, 0.045, INK); });
export const caught = (id: string, c: string) => drawn(`catch-${id}`, (k) => { if (id === 'boot') k.box(0, 0, 0, 0.3, 0.3, 0.55, c, { bev: 0.08 }).box(0, -0.2, 0, 0.3, 0.6, 0.22, c, { bev: 0.08 }); else if (id === 'bottle') k.tube(0, 0, 0, 0.16, 0.42, c).tube(0, 0, 0.42, 0.16, 0.14, c, { r2: 0.06 }).tube(0, 0, 0.55, 0.07, 0.08, '#ff5d5d'); else { const s = id === 'baby' ? 0.55 : 1; k.ball(0, 0, 0.3, 0.3 * s, c, id === 'puffer' ? [1, 1.1, 1] : [0.55, 1.6, 0.85]).box(0, 0.5 * s, 0.16 + (1 - s) * 0.1, 0.05, 0.24 * s, 0.32 * s, c, { bev: 0.02 }); for (const a of [-1, 1]) k.ball(a * (id === 'puffer' ? 0.2 : 0.14) * s, -0.26 * s, 0.36, 0.06 * s, '#ffffff').ball(a * (id === 'puffer' ? 0.23 : 0.165) * s, -0.29 * s, 0.36, 0.03 * s, INK); if (id === 'perch') for (let i = 0; i < 3; i++) k.ring(0, -0.14 + i * 0.16, 0.3, 0.24, 0.02, '#2f7f52', { rot: [Math.PI / 2, 0, 0], s: [0.62, 1, 1] }); } });
export const bobber = () => drawn('bobber', (k) => { k.ball(0, 0, 0.05, 0.13, '#ff5d5d').ball(0, 0, 0.12, 0.09, '#ffffff'); });

// ---- night: soft pools of light on the ground, glowing bulbs, light chains and stars. Nothing here costs a real lamp.
export function lights() {
  const g = new Group(), pool = new BufferGeometry(), p: number[] = [], c: number[] = [], C = new Color('#ffcf7a');
  const disc = (x: number, z: number, r: number, a: number, y = -0.06, up = false, col = C) => { for (let i = 0; i < 18; i++) for (const [q, k] of [[0, 0], [1, i + 1], [1, i]]) { const w = (k * Math.PI) / 9, s = Math.sin(w) * r * q, t = Math.cos(w) * r * q; p.push(x + s, up ? y + t : y, up ? z : z + t); c.push(col.r, col.g, col.b, q ? 0 : a); } };
  const lamps = [...[-6, 5.5, 11.8, 23.6, 29.4, 40.5, 59, 76, 93, 110, 123, 138].map((x) => [x, 5.75])];
  for (const [x, z] of lamps) { disc(x, z + 0.4, 3.6, 0.55); disc(x, z + 0.25, 0.95, 0.85, 2.1, true); }
  for (const n of Object.keys(AT) as (keyof typeof AT)[]) { const [x, z] = AT[n]; if (z < 200) { disc(x, z + 0.6, 6, 0.5, 0.03); disc(x, z + 4, 3.4, 0.4); } } disc(0, 0.5, 5.4, 0.5, 0.04);
  const warm = new Color('#ffb45a'), cool = new Color('#7ad0ff'), pink = new Color('#ff8fc0'); disc(FUN.fire[0], FUN.fire[1], 5.2, 0.8, -0.05, false, warm); disc(FUN.swing[0], 2.5, 6, 0.35); disc(FUN.barn[0], 22, 5, 0.45); disc(8, 28, 4.6, 0.35, -0.03, false, cool); disc(LAKE.x, LAKE.z, 5.4, 0.35, -0.03, false, cool); disc(25, 28, 8, 0.4); disc(126, 4, 7, 0.55); disc(127, 20, 9, 0.35); disc(39, 41, 7, 0.55); disc(39, 47, 8, 0.3, -0.05, false, pink); for (let i = 0; i < 6; i++) disc(-4 + i * 24, 40, 4.4, 0.32, -0.08);
  const bulb = (x: number, y: number, z: number, i: number) => { const q = new Color(['#ffd980', '#ff9dbb', '#8fe0ee', '#b7f0a0'][i % 4]); disc(x, z, 0.13, 1.6, y, true, q); disc(x, z, 0.42, 0.55, y, true, q); };
  // chains of light over the street, along the beach and round the harbour
  for (const [a, b] of [[-6, 5.5], [11.8, 23.6], [29.4, 40.5], [59, 76], [93, 110], [110, 123]]) for (let i = 0; i <= 16; i++) { const u = i / 16; bulb(a + (b - a) * u, 2.15 - Math.sin(u * Math.PI) * 0.55, 5.8, i); }
  for (let i = 0; i <= 26; i++) { const u = i / 26; bulb(32 + u * 16, 2.5 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.5, 41, i); } for (let i = 0; i < 40; i++) bulb(6 + ((i * 7) % 11) - 2.5 + Math.sin(i) * 1.5, 0.5 + (i % 7) * 0.22, 24 + ((i * 5) % 9), 0);
  for (let i = 0; i < 18; i++) for (const s of [-1, 1]) if ((i * 7 + s) % 3) { const x = [-8, -2.6, 3.4, 9.6, 15.4, 21.4, 27.6, 33.8, 39.8, 45.4, 52, 58.6, 65, 71.8, 78.4, 84.5, 92.1, 99.7][i]; disc(x + s * 0.95, -7.2, 1, 0.75, 1.1, true); }
  for (let i = 0; i < 14; i++) { const a = (i * Math.PI) / 7 + 0.2, x = LAKE.x + Math.sin(a) * (LAKE.r + 0.45), z = LAKE.z + Math.cos(a) * (LAKE.r + 0.45); bulb(x, 0.35, z, i); disc(x, z, 1.7, 0.4, -0.04); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 1 + (i % 3) * 1.1; bulb(LAKE.x + Math.sin(a) * r, 0.05, LAKE.z + Math.cos(a) * r, 0); }
  for (const [x, z] of [[97.6, 24.6], [112.4, 25], [96.2, 31], [116, 34.4], [132, 35.2]]) for (let i = 0; i < 7; i++) bulb(x + Math.sin(i * 2.4) * 0.75, 1 + i * 0.2, z + Math.cos(i * 2.4) * 0.75, i);
  pool.setAttribute('position', new Float32BufferAttribute(p, 3)); pool.setAttribute('color', new Float32BufferAttribute(c, 4)); const m = new Mesh(pool, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide })); m.frustumCulled = false; g.add(m);
  // the lighthouse beam and the stars
  const beam = new BufferGeometry(), L = 26; beam.setAttribute('position', new Float32BufferAttribute([0, 0.2, 0, L, 2.4, 2.6, L, -2, 2.6, 0, 0.2, 0, L, 2.4, -2.6, L, -2, -2.6, 0, 0.2, 0, L, 2.4, 2.6, L, 2.4, -2.6], 3)); beam.setAttribute('color', new Float32BufferAttribute(Array.from({ length: 9 }, (_, i) => [1, 0.9, 0.55, i % 3 ? 0 : 0.6]).flat(), 4)); const b = new Mesh(beam, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: AdditiveBlending, side: DoubleSide })); b.name = 'beam'; b.position.set(ROCK[0], 6.2, ROCK[1]); g.add(b);
  const s: number[] = []; for (let i = 0; i < 260; i++) s.push(-70 + ((i * 61.7) % 260), 14 + ((i * 17.3) % 46), -58 - (i % 9)); const st = new BufferGeometry(); st.setAttribute('position', new Float32BufferAttribute(s, 3)); g.add(new Points(st, new PointsMaterial({ color: '#fff6da', size: 0.5, transparent: true, opacity: 0.9 })), moon()); return g;
}
const moon = () => { const m = new Mesh(new SphereGeometry(4, 24, 16), new MeshBasicMaterial({ color: '#fff3c8' })); m.position.set(20, 27, -62); return m; };

// ---- weather: a block of drops or flakes that falls and starts again, so nothing is worked out per drop
export function rain() {
  const p: number[] = []; for (let i = 0; i < 420; i++) { const x = (Math.random() - 0.5) * 34, z = (Math.random() - 0.5) * 30, y = Math.random() * 14; for (const h of [0, 14]) p.push(x, y + h, z, x - 0.05, y + h + 0.55, z); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); const m = new LineSegments(g, new LineBasicMaterial({ color: '#e4f3ff', transparent: true, opacity: 0.7 })); m.frustumCulled = false; return m;
}
export function snow() {
  const p: number[] = []; for (let i = 0; i < 480; i++) { const x = (Math.random() - 0.5) * 36, z = (Math.random() - 0.5) * 32, y = Math.random() * 14; for (const h of [0, 14]) p.push(x, y + h, z); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); const m = new Points(g, new PointsMaterial({ color: '#ffffff', size: 0.17, transparent: true, opacity: 0.95 })); m.frustumCulled = false; return m;
}
/** A thin white cover for the home town. */
export const cover = () => { const m = new Mesh(new BoxGeometry(170, 0.01, 44), new MeshLambertMaterial({ color: '#f5f9ff', transparent: true, opacity: 0.82 })); m.position.set(57, -0.105, 15.4); m.receiveShadow = true; return m; };
export const landOf: Record<Land, string> = { country: 'the countryside', abroad: 'the wide world', airport: 'the airport', cabin: 'the plane', town: 'Our Town', north: 'the winter land', city: 'the big city', hills: 'Sunset Hills', stadium: 'the football stadium', fair: 'Merrymoon Park', base: 'Star Base', moon: 'the Moon', station: 'the space station', track: 'Silver Bend racing park' };
