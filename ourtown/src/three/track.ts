// The racing park: track, kerbs, stands, garage and the fast open cars. Teams and names are our own.
import { BufferAttribute, BufferGeometry, Color, Group, Mesh } from 'three';
import { PLANE, RACE, RACE_TREES } from '../world/streets.ts';
import { spot, TRACK, WIDE } from '../world/race.ts';
import { Kit, PAINT } from './kit.ts';
import { drawn, INK, sign, tree } from './models.ts';
import { plane } from './venues.ts';

const T = Math.PI / 2, WHITE = '#ffffff';
/** A band along the whole track, from l0 to l1 metres beside the middle. No colour means: nothing here. */
function band(l0: (i: number) => number, l1: (i: number) => number, y: number, paint: (i: number) => string | null) {
  const pos: number[] = [], col: number[] = [], n = TRACK.length, c = new Color(), at = (i: number, l: number) => { const b = TRACK[i % n]; pos.push(b.x - Math.cos(b.ry) * l, y, b.z + Math.sin(b.ry) * l); };
  for (let i = 0; i < n; i++) { const p = paint(i); if (!p) continue; const j = (i + 1) % n; at(i, l0(i)); at(i, l1(i)); at(j, l0(j)); at(i, l1(i)); at(j, l1(j)); at(j, l0(j)); c.set(p); for (let q = 0; q < 6; q++) col.push(c.r, c.g, c.b); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3)); const up = new Float32Array(pos.length); for (let i = 1; i < up.length; i += 3) up[i] = 1; g.setAttribute('normal', new BufferAttribute(up, 3)); const m = new Mesh(g, PAINT); m.receiveShadow = true; return m;
}
/** Where the crowd sits: x, height, z. */
export const RACE_SEATS: [number, number, number][] = []; for (let r = 0; r < 3; r++) for (let i = 0; i < 22; i++) RACE_SEATS.push([1046 + i * 1.75 + (r % 2) * 0.5, 0.62 + r * 0.6, 405.9 - r * 1.15]);
export function track() {
  const g = new Group(), k = new Kit(), put = (m: Mesh | Group, x: number, y: number, z: number, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; g.add(m); }, green = '#7cc46c'; k.box(1067, -440, -0.5, 136, 96, 0.36, green, { bev: 0.05 }); for (let i = 0; i < 40; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 23421.6; k.tube(1006 + (a - Math.floor(a)) * 122, -(398 + (b - Math.floor(b)) * 76), -0.2, 2 + (i % 4), 0.07, i % 2 ? '#8acb79' : '#74bb65', { bev: 0.01, n: 18 }); }
  k.box(1067, -469.5, -0.17, 112, 17, 0.06, '#d9dde6', { bev: 0.02 });
  g.add(band(() => -WIDE - 1.6, () => WIDE + 1.6, -0.122, (i) => (Math.abs(TRACK[i].bend) > 0.035 ? '#d9c79a' : null)), band(() => -WIDE - 0.1, () => WIDE + 0.1, -0.108, (i) => (i % 9 < 4 ? '#55525f' : '#585562')), band(() => -WIDE + 0.12, () => -WIDE + 0.3, -0.096, () => WHITE), band(() => WIDE - 0.3, () => WIDE - 0.12, -0.096, () => WHITE));
  for (const s of [-1, 1]) g.add(band(() => s * (WIDE - 0.05), () => s * (WIDE + 0.75), -0.088, (i) => (Math.abs(TRACK[i].bend) > 0.035 ? (Math.floor(i / 3) % 2 ? '#e2364f' : WHITE) : null)));
  // Where many tyres have gone, the road is darker.
  g.add(band((i) => Math.max(-1.8, Math.min(1.8, -TRACK[i].bend * 26)) - 0.7, (i) => Math.max(-1.8, Math.min(1.8, -TRACK[i].bend * 26)) + 0.7, -0.1, () => '#4b4855'));
  // the line, the grid and the lights above it
  for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) { const p = spot(j * 0.5, -WIDE + 0.5 + i * 0.6); k.box(p.x, -p.z, -0.085, 0.5, 0.6, 0.012, (i + j) % 2 ? INK : WHITE, { bev: 0 }); } for (let n = 0; n < 6; n++) { const p = spot(-2 - n * 4.4, n % 2 ? -1.5 : 1.5); k.box(p.x, -p.z, -0.085, 0.12, 2, 0.012, WHITE, { bev: 0 }); for (const s of [-1, 1]) k.box(p.x - 0.4, -p.z + s, -0.085, 0.9, 0.12, 0.012, WHITE, { bev: 0 }); }
  const S = spot(5); for (const s of [-1, 1]) k.link([S.x, -S.z + s * 6.9, -0.1], [S.x, -S.z + s * 6.9, 5], 0.16, '#dfe5f0'); k.box(S.x, -S.z, 4.5, 0.5, 14.2, 1, INK, { bev: 0.08 });
  // walls of tyres outside the bends
  for (let i = 0; i < TRACK.length; i += 3) { const b = TRACK[i]; if (Math.abs(b.bend) < 0.05) continue; const l = Math.sign(b.bend) * 7.7, x = b.x - Math.cos(b.ry) * l, z = b.z + Math.sin(b.ry) * l; if (TRACK.some((q) => Math.hypot(q.x - x, q.z - z) < 7)) continue; for (let h = 0; h < 2; h++) k.tube(x, -z, -0.1 + h * 0.36, 0.42, 0.35, h ? (Math.floor(i / 9) % 2 ? '#e2466e' : WHITE) : '#2a2731', { bev: 0.09, n: 14 }); }
  // the stand
  for (let r = 0; r < 3; r++) k.box(1064.6, -(406.1 - r * 1.15), -0.1, 40, 1.15, 0.72 + r * 0.6, r % 2 ? '#3a78c9' : '#2f66b0', { bev: 0.03 }); for (let i = 0; i < 6; i++) k.link([1046 + i * 7.6, -402.2, 0], [1046 + i * 7.6, -402.2, 4.6], 0.1, '#dfe5f0'); k.box(1065, -403.6, 4.6, 42, 4.6, 0.18, WHITE, { bev: 0.05, rot: [-0.08, 0, 0] });
  // garage: three open doors, tools and a tower
  const [gx, gz] = RACE.garage; k.box(gx, -gz, -0.1, 22, 5.4, 3.2, '#f4f6fb', { bev: 0.1 }).box(gx, -gz, 3.1, 22.6, 6, 0.3, '#e2364f', { bev: 0.08 }); for (let i = 0; i < 3; i++) { const x = gx - 7 + i * 7; k.box(x, -gz - 2.68, -0.08, 5.2, 0.12, 2.5, '#3a3742', { bev: 0.02 }); for (let n = 0; n < 3; n++) k.tube(x - 1.6 + n * 0.75, -gz - 2.9, -0.1, 0.33, 0.62, '#26232b', { bev: 0.06, n: 14 }).ring(x - 1.6 + n * 0.75, -gz - 2.9, 0.53, 0.2, 0.03, ['#e2466e', '#f4f4f4', '#2f7fd0'][n]); k.box(x + 1.5, -gz - 2.95, -0.1, 0.9, 0.45, 0.85, ['#e2466e', '#ffc83d', '#1f7fd0'][i], { bev: 0.05 }); }
  // a fence with little flags, so that feet stay off the road
  for (let x = 1040; x <= 1122; x += 3) { k.link([x, -460.1, -0.1], [x, -460.1, 1], 0.05, '#dfe5f0'); if (x < 1122) k.link([x, -460.1, 0.95], [x + 3, -460.1, 0.95], 0.03, '#dfe5f0').link([x, -460.1, 0.45], [x + 3, -460.1, 0.45], 0.03, '#dfe5f0'); if (x % 2) k.box(x + 0.22, -460.1, 0.98, 0.42, 0.02, 0.28, ['#e2466e', '#ffc83d', '#2f7fd0', '#2f9f62'][Math.floor(x / 3) % 4], { bev: 0 }); }
  k.tube(...([RACE.car[0], -RACE.car[1]] as const), -0.12, 2.5, 0.12, '#3a55b8', { bev: 0.03, n: 40 }).ring(RACE.car[0], -RACE.car[1], 0.01, 2.4, 0.05, '#ffc83d', { s: [1, 1, 0.4] });
  k.box(RACE.cups[0], -RACE.cups[1], -0.1, 4.6, 0.7, 0.9, '#3a55b8', { bev: 0.05 }); for (const [a, b, s] of RACE_TREES) tree(k, a, -b, s, ['#4f9f52', '#5fb060', '#3f8f56'][(a | 0) % 3]);
  g.add(k.done()); put(sign('SILVER BEND', 7, 0.9, '#e2364f', WHITE), gx, 2.4, gz + 3.06); put(sign('Silver Bend', 7, 0.74, INK, '#ffe27a'), S.x + 0.27, 5, S.z, T); put(sign('Silver Bend', 7, 0.74, INK, '#ffe27a'), S.x - 0.27, 5, S.z, -T); ['Kite Boots', 'Orbit Sports', 'Moonhour', 'Lumi Bread', 'Hill Spring'].forEach((n, i) => put(sign(n, 4.4, 0.62, ['#1f8f6a', '#5b46c9', '#c9942a', '#e2466e', '#3a9fd8'][i], WHITE), 1047 + i * 8.8, 0.32, 406.75)); put(plane(), PLANE.track[0], 0, PLANE.track[1]); return g;
}
/** One lamp of the start lights. */
export const lamp5 = (on: boolean) => drawn(`race5${on}`, (k) => { k.ball(0, 0, 0, 0.3, on ? '#ff3040' : '#4a3038', [0.5, 1, 1], on ? { glow: 2 } : {}); });
/** A fast open car. The driver sits in it already: from behind you only see the helmet. */
export function racer(c: string, c2: string, helmet: string, num: number): Group {
  const g = new Group(); g.add(drawn(`racer${c}${c2}${helmet}`, (k) => {
    k.shine(); k.form(30, 18, c, (d) => { const y = d.y, w = y < -0.1 ? 0.13 + 0.17 * (1 + y) : 0.32 - 0.1 * Math.max(0, y - 0.3); return [d.x * w, y * 1.72, 0.3 + (d.z > 0 ? d.z * (0.13 + 0.17 * Math.max(0, Math.min(1, y + 0.75))) : d.z * 0.14)]; }, (q, d) => { if (Math.abs(d.x) < 0.24 && d.z > 0.2) q.set(c2); });
    for (const s of [-1, 1]) { k.form(18, 12, c, (d) => [s * 0.46 + d.x * 0.22, 0.42 + d.y * 0.72, 0.3 + d.z * 0.17]).box(s * 0.47, -0.27, 0.22, 0.26, 0.06, 0.18, INK, { bev: 0.02 }).box(s * 0.46, 0.4, 0.45, 0.2, 0.7, 0.03, c2, { bev: 0.01 });
      for (const [y, r, w] of [[-1.12, 0.31, 0.27], [1.14, 0.34, 0.36]] as const) { k.tube(s * 0.79 - w / 2, y, r - 0.02, r, w, '#1d1b22', { rot: [0, T, 0], n: 22, bev: 0.05 }).ring(s * (0.79 + w / 2 - 0.02) , y, r - 0.02, r * 0.7, 0.02, '#ffc83d', { rot: [0, T, 0] }).ball(s * (0.79 + w / 2 - 0.05), y, r - 0.02, r * 0.4, '#c9ced9', [0.35, 1, 1]).link([s * 0.18, y - 0.18, 0.34], [s * 0.7, y, 0.34], 0.022, '#3a3742').link([s * 0.18, y + 0.16, 0.24], [s * 0.7, y, 0.26], 0.022, '#3a3742'); }
      k.box(s * 0.9, -1.72, 0.08, 0.05, 0.42, 0.26, c2, { bev: 0.015 }).box(s * 0.62, 1.66, 0.34, 0.045, 0.5, 0.62, c, { bev: 0.015 }).link([s * 0.3, -0.42, 0.52], [s * 0.26, 0.24, 0.94], 0.035, '#2a2731'); }
    k.box(0, -1.74, 0.09, 1.8, 0.3, 0.045, c, { bev: 0.015 }).box(0, -1.62, 0.19, 1.74, 0.16, 0.035, c2, { bev: 0.012 }).box(0, 1.66, 0.88, 1.24, 0.36, 0.05, c, { bev: 0.015, rot: [0.16, 0, 0] }).box(0, 1.76, 0.68, 1.24, 0.22, 0.04, c2, { bev: 0.012 });
    k.box(0, 0.04, 0.09, 1.1, 2, 0.05, '#2a2731', { bev: 0.02 }).form(16, 10, '#17151b', (d) => [d.x * 0.22, 0.02 + d.y * 0.4, 0.52 + d.z * 0.06]).bend([[-0.26, 0.24, 0.94], [-0.2, -0.3, 0.98], [0, -0.44, 0.97], [0.2, -0.3, 0.98], [0.26, 0.24, 0.94]], () => 0.035, '#2a2731', 8).link([0, -0.44, 0.97], [0, -0.66, 0.5], 0.03, '#2a2731');
    k.form(12, 10, c, (d) => [d.x * 0.17, 0.52 + d.y * 0.36, 0.72 + d.z * 0.24]).ball(0, 0.2, 1.06, 0.075, INK).ball(0, 0.02, 0.8, 0.205, helmet, [0.95, 1.08, 1]).form(14, 8, '#20304a', (d) => [d.x * 0.17, -0.12 + d.y * 0.1, 0.81 + d.z * 0.06]).ball(0, 0.02, 1, 0.05, c2, [1, 3, 0.4]).ball(0, 1.78, 0.4, 0.06, '#ff3040', [1.6, 0.5, 1], { glow: 1.7 });
  })); const n = sign(String(num), 0.42, 0.34, c2, new Color(c2).getHSL({ h: 0, s: 0, l: 0 }).l > 0.5 ? INK : WHITE); n.position.set(0, 0.98 + 0.16, -1.6); n.rotation.y = Math.PI; g.add(n); return g;
}
