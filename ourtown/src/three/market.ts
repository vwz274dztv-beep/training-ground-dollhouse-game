// The farmers market: five stalls with full crates, a recipe board, and flags above.
import { Group, Mesh, type BufferGeometry, type Material } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { food, type Food } from '../world/farm.ts';
import { RECIPE_BOARD, STALL_IDS, STALLS, type StallId } from '../world/market.ts';
import { produce } from './farm.ts';
import { Kit } from './kit.ts';
import { sign, WOOD } from './models.ts';

/** The goods never move, so they are melted into one piece for each paint. Many small pieces would make the football next door slow. */
function melt(g: Group): Group {
  g.updateMatrixWorld(true); const by = new Map<Material, BufferGeometry[]>(), out = new Group(), gone: Mesh[] = [];
  g.traverse((o) => { if (!(o instanceof Mesh) || !o.userData.good) return; const m = o.material as Material, q = (o.geometry as BufferGeometry).clone().applyMatrix4(o.matrixWorld); by.set(m, [...(by.get(m) ?? []), q.index ? q.toNonIndexed() : q]); gone.push(o); });
  for (const o of gone) o.removeFromParent(); for (const [m, l] of by) { const q = new Mesh(mergeGeometries(l)!, m); q.receiveShadow = true; out.add(q); } g.add(out); return g;
}
/** Where a kind of food lies on its stall: in front, and one step higher behind. */
const place = (l: Food[], i: number): [number, number, number] => { const n = l.length > 4 ? Math.ceil(l.length / 2) : l.length, row = i >= n ? 1 : 0, m = row ? l.length - n : n, w = Math.min(0.98, 2.9 / m); return [(i - row * n - (m - 1) / 2) * w, row ? 0.42 : -0.18, row ? 1.02 : 0.78]; };
export function stall(id: StallId): Group {
  const s = STALLS[id], g = new Group(), k = new Kit(), l = s.goods, top = '#fffaf0';
  k.box(0, 0, -0.12, 3.1, 1.1, 0.8, WOOD, { bev: 0.04 }).box(0, -0.57, -0.05, 3.14, 0.04, 0.6, s.c, { bev: 0.02 }).box(0, 0.42, 0.66, 3.1, 0.5, 0.26, WOOD, { bev: 0.03 }); for (let i = 0; i < 9; i++) k.box(-1.4 + i * 0.35, -0.6, 0.44, 0.33, 0.03, 0.13, i % 2 ? top : s.c, { bev: 0 });
  for (const x of [-1.5, 1.5]) k.link([x, 1.75, -0.1], [x, 1.75, 2.75], 0.045, top).link([x, 0.75, -0.1], [x, 0.75, 2.45], 0.045, top); for (let i = 0; i < 8; i++) k.box(-1.488 + i * 0.425, 1.2, 2.5, 0.425, 1.3, 0.06, i % 2 ? top : s.c, { bev: 0.015, rot: [0.26, 0, 0] }).form(10, 5, i % 2 ? top : s.c, (d) => [-1.488 + i * 0.425 + d.x * 0.2, 0.58 + d.y * 0.032, 2.36 + d.z * 0.14]);
  l.forEach((f, i) => { const [x, y, z] = place(l, i), c = food(f).c; k.box(x, y, z - 0.08, Math.min(0.86, 2.8 / Math.max(3, l.length > 4 ? 4 : l.length)), 0.6, 0.14, '#b98550', { bev: 0.02 }); if (!['milk', 'honey', 'rice', 'cheese', 'bread', 'fish', 'pumpkin', 'corn', 'wheat', 'banana'].includes(f)) for (let n = 0; n < 9; n++) { const a = x - 0.22 + (n % 3) * 0.22, b = y - 0.18 + Math.floor(n / 3) * 0.18; k.form(9, 6, c, (d) => [a + d.x * 0.105, b + d.y * 0.1, z + 0.08 + d.z * 0.09]); } k.box(x, y - 0.32, z - 0.02, 0.26, 0.02, 0.16, '#ffffff', { bev: 0 }); });
  if (id === 'fish') { for (let i = 0; i < 26; i++) k.box(-1.3 + (i % 13) * 0.217, -0.38 + Math.floor(i / 13) * 0.36, 0.71, 0.2, 0.22, 0.09, i % 2 ? '#e6f5fc' : '#cfeaf6', { bev: 0, rot: [0, 0, i] }); }
  g.add(k.done()); l.forEach((f, i) => { const [x, y, z] = place(l, i); for (const o of l.length < 3 ? [-0.7, 0.7] : l.length < 5 ? [-0.2, 0.2] : [0]) { const m = produce(f); m.userData.good = true; m.scale.setScalar(l.length > 4 ? 0.72 : 0.62); m.position.set(x + o, z + 0.08, -y + (o > 0 && l.length >= 3 ? 0.12 : 0)); m.rotation.y = i * 0.7 + o; g.add(m); } });
  const t = sign(s.name.toUpperCase(), 2.5, 0.4, s.c, id === 'bread' ? '#3b2a4a' : '#ffffff'); t.position.set(0, 2.72, -0.5); g.add(t); g.position.set(s.at[0], 0, s.at[1]); return g;
}
export function market(): Group {
  const g = new Group(), k = new Kit(), [bx, bz] = RECIPE_BOARD; for (const id of STALL_IDS) g.add(stall(id));
  k.box(23, -36.2, -0.125, 24, 5.6, 0.02, '#f0ddb8', { bev: 0 }); for (let i = 0; i < 46; i++) k.box(11.7 + (i % 23) * 1.02, -34.8 - Math.floor(i / 23) * 2.4 - (i % 2) * 0.7, -0.112, 0.7, 0.45, 0.02, i % 3 ? '#e3cc9f' : '#f7e9cc', { bev: 0 });
  for (const x of [-0.85, 0.85]) k.link([bx + x, -bz, -0.1], [bx + x, -bz, 2.1], 0.05, WOOD); k.box(bx, -bz, 0.7, 1.9, 0.1, 1.35, '#2f5f4a', { bev: 0.04 }); for (let i = 0; i < 4; i++) k.box(bx - 0.25, -bz - 0.06, 1.72 - i * 0.24, 0.9 - (i % 2) * 0.25, 0.02, 0.05, '#ffffff', { bev: 0 }).ball(bx + 0.55, -bz - 0.06, 1.74 - i * 0.24, 0.07, ['#e8402e', '#ffc83d', '#8ccf58', '#ff8a2e'][i], [1, 0.3, 1]);
  for (const [x, z] of [[11.6, 34], [34.4, 34.2], [11.6, 38.6], [34.4, 38.6]]) k.link([x, -z, -0.1], [x, -z, 3.4], 0.06, '#fffaf0').ball(x, -z, 3.45, 0.12, '#ffc83d'); for (const z of [34.1, 38.6]) for (let i = 0; i < 24; i++) { const x = 12.1 + i * 0.95, h = 3.3 - Math.sin((i + 0.5) / 24 * Math.PI) * 0.7; if (z > 38) continue; k.box(x, -z, h - 0.3, 0.42, 0.02, 0.32, ['#e2466e', '#ffc83d', '#1fae9b', '#7b61e0', '#4fb0f0'][i % 5], { bev: 0 }); }
  g.add(k.done()); melt(g); const t = sign('RECIPES', 1.5, 0.34, '#ffc83d', '#3b2a4a'); t.position.set(bx, 2.25, bz + 0.05); g.add(t); return g;
}
