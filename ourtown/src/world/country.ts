// The open countryside: roads, a farm, a village with the police, a lake, a forest, windmills and a stunt park. More than ten times as big as the home town. No drawing here.
export type P2 = [number, number];
export const C = { x0: 1200, x1: 1560, z0: 404, z1: 640 } as const;
/** The middle of each road, and half its width. */
export const H_ROADS = [440, 520, 610], V_ROADS = [1232, 1332, 1440, 1540], HALF = 3.6;
export const onRoad = (x: number, z: number, more = 0) => H_ROADS.some((r) => Math.abs(z - r) < HALF + more) || (V_ROADS.some((r) => Math.abs(x - r) < HALF + more) && z > 440 - HALF && z < 610 + HALF);
export const FARM = { barn: [1254, 453], house: [1318, 453], hanna: [1284, 461], stall: [1290, 446.6], hens: [1304, 480], cow: [1312, 496], sheep: [1294, 500], mill: [1246, 500] } as const satisfies Record<string, readonly [number, number]>;
export const PLOT_AT: P2[] = Array.from({ length: 12 }, (_, i) => [1258 + (i % 4) * 6.4, 472 + Math.floor(i / 4) * 7]);
/** The middle of the horse stable. Its meadow lies in front. */
export const STABLE = [1269, 495] as const;
export const TOWNY = { police: [1354, 454], fuel: [1380, 454], cafe: [1406, 454], camp: [1520, 500], pier: [1490, 459.6], tower: [1282, 566], wash: [1458, 534], stunt: [1492, 562], view: [1386, 598], beach: [1386, 626], ray: [1360, 461], bea: [1470, 458] } as const satisfies Record<string, readonly [number, number]>;
export const POND2 = { x: 1490, z: 484, r: 21 };
export const COTTAGES: P2[] = [[1346, 488], [1362, 488], [1378, 488], [1402, 488], [1418, 488], [1354, 504], [1410, 504]], MILLS: P2[] = [[1352, 548], [1384, 540], [1416, 552], [1366, 580]];
/** Ramps: middle, and which way they go up. */
export const RAMPS: { x: number; z: number; ry: number }[] = [{ x: 1470, z: 556, ry: Math.PI / 2 }, { x: 1512, z: 572, ry: -Math.PI / 2 }, { x: 1492, z: 588, ry: Math.PI / 2 }, { x: 1520, z: 545, ry: Math.PI }];
export const CONES: P2[] = Array.from({ length: 9 }, (_, i) => [1462 + i * 7, 600 - 58 + (i % 2) * 0.4]);
const grain = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
/** Trees: x, z, size and kind. Thick in the forest, a few elsewhere, never on a road. */
export const WOODS: [number, number, number, number][] = (() => {
  const l: [number, number, number, number][] = [], ok = (x: number, z: number) => !onRoad(x, z, 2.4) && l.every(([a, b]) => Math.hypot(a - x, b - z) > 3.4), way = (x: number, z: number) => Math.abs(x - 1282 - Math.sin(z / 9) * 5) < 3 || Math.hypot(x - 1282, z - 566) < 9;
  for (let i = 0; i < 420; i++) { const x = 1238 + grain(i, 1) * 88, z = 526 + grain(i, 2) * 78; if (ok(x, z) && !way(x, z)) l.push([x, z, 0.9 + grain(i, 3) * 0.8, i % 3 ? 1 : 0]); }
  for (let i = 0; i < 110; i++) { const x = 1204 + grain(i, 4) * 352, z = 406 + grain(i, 5) * 26; if (ok(x, z)) l.push([x, z, 1 + grain(i, 6) * 0.9, i % 4 ? 1 : 0]); }
  for (let i = 0; i < 60; i++) { const x = 1204 + grain(i, 7) * 352, z = 617 + grain(i, 8) * 6; if (ok(x, z) && Math.abs(x - 1386) > 12) l.push([x, z, 0.8 + grain(i, 9) * 0.5, 0]); }
  for (let i = 0; i < 70; i++) { const a = grain(i, 10) * 6.28, r = POND2.r + 4.5 + grain(i, 11) * 12, x = POND2.x + Math.cos(a) * r, z = POND2.z + Math.sin(a) * r; if (ok(x, z) && z > 470 && Math.hypot(x - 1520, z - 500) > 7) l.push([x, z, 0.9 + grain(i, 12) * 0.5, i % 2]); }
  for (const x of [1210, 1218, 1548, 1554]) for (let z = 452; z < 606; z += 11) if (ok(x, z)) l.push([x, z, 1, (x + z) % 2 ? 1 : 0]); return l;
})();
export const BOXES: [number, number, number, number][] = [[1246, 1262, 446.4, 458.8], [1311, 1325, 447, 457.6], [1262, 1276, 492, 498], [1285.6, 1294.4, 443.9, 446], [1347, 1361, 447, 457.6], [1373, 1387, 450.4, 456.6], [1400, 1412, 447, 457.6], ...COTTAGES.map(([x, z]): [number, number, number, number] => [x - 4, x + 4, z - 3.4, z + 3.4]), [1454, 1462, 528.4, 530.4], [1454, 1462, 537.6, 539.6], [1517, 1523, 503, 507], [1343, 1371, 591.4, 596.6], [1380.6, 1384.4, 591.7, 596.3], [1386, 1395.4, 591.9, 592.3], [1397.2, 1398, 591.4, 596.6]];
const ROUND: [number, number, number][] = [...WOODS.map(([x, z, s]): [number, number, number] => [x, z, 0.42 * s]), ...MILLS.map(([x, z]): [number, number, number] => [x, z, 1.9]), [FARM.mill[0], FARM.mill[1], 1.9], [TOWNY.tower[0], TOWNY.tower[1] - 4, 2.2]];
/** Only what stands close by is looked at: there are hundreds of trees. */
const CELL = 12, cells = new Map<number, [number, number, number][]>(), key = (x: number, z: number) => Math.floor(x / CELL) * 1000 + Math.floor(z / CELL);
for (const q of ROUND) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const k = key(q[0] + a * CELL, q[1] + b * CELL), l = cells.get(k); if (l) l.push(q); else cells.set(k, [q]); }
export const free = (x: number, z: number, body = 0.35) => !BOXES.some((r) => x > r[0] - body && x < r[1] + body && z > r[2] - body && z < r[3] + body) && !(Math.hypot(x - POND2.x, z - POND2.z) < POND2.r + body && !(Math.abs(x - POND2.x) < 1.5 && z < 476)) && !(cells.get(key(x, z)) ?? []).some(([a, b, r]) => Math.hypot(x - a, z - b) < r + body);
/** The ground under a wheel: up the ramp, and then into the air. */
export function lift(x: number, z: number): number { for (const r of RAMPS) { const dx = x - r.x, dz = z - r.z, along = dx * Math.sin(r.ry) + dz * Math.cos(r.ry), side = Math.abs(dx * Math.cos(r.ry) - dz * Math.sin(r.ry)); if (side < 2.2 && Math.abs(along) < 3) return ((along + 3) / 6) * 1.5; } return 0; }

// ---- driving
export interface Wheel { /** Metres in a second, and which way the nose looks. */ v: number; ry: number; /** How far it slides to the side. */ slip: number }
/** One moment of driving. The stick says where to go; a quick car needs more room to turn, and slides if it turns too hard. */
export function drive(q: Wheel, dx: number, dz: number, top: number, dt: number, road = true): Wheel {
  const push = Math.min(1, Math.hypot(dx, dz)); let { v, ry, slip } = q; const max = top * (road ? 1 : 0.62);
  if (push < 0.08) { v *= Math.exp(-dt * 0.75); if (Math.abs(v) < 0.25) v = 0; return { v, ry, slip: slip * Math.exp(-dt * 5) }; }
  const want = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(want - ry), Math.cos(want - ry)), back = Math.abs(turn) > 2.35;
  if (back && v > 1.2) return { v: Math.max(0, v - dt * 17), ry, slip: slip * Math.exp(-dt * 5) }; // the brake
  if (back && v <= 1.2) { const w = Math.atan2(-dx, -dz), r = Math.atan2(Math.sin(w - ry), Math.cos(w - ry)); v = Math.max(-3.4, v - dt * 7); return { v, ry: ry + Math.max(-1, Math.min(1, r)) * dt * 1.2, slip: 0 }; } // slowly backwards
  const quick = 3.5 / (1 + Math.max(0, v) * 0.055), grip = Math.min(1, 0.25 + Math.abs(v) / 4); ry += Math.max(-1, Math.min(1, turn * 1.7)) * quick * grip * dt; const goal = max * push * (1 - Math.min(0.55, Math.abs(turn) * 0.4)); v += (goal - v) * (1 - Math.exp(-dt * (goal > v ? 0.95 : 1.9))); slip += (Math.max(-1, Math.min(1, turn)) * Math.max(0, v / top - 0.45) - slip) * (1 - Math.exp(-dt * 4)); return { v, ry, slip };
}
export const kmh = (v: number) => Math.round(Math.abs(v) * 3.6 * 1.25);
/** In the village and at the school people walk: thirty. Elsewhere on the road it is eighty. */
export const limit = (x: number, z: number) => (z > 200 && x > 1334 && x < 1438 && z < 517 ? 40 : z < 200 || x < 500 ? 60 : 100);

// ---- traffic lights at the four big crossings
export const LIGHTS_AT: P2[] = [[1332, 440], [1440, 440], [1332, 520], [1440, 520]];
/** Green for east and west first, then for north and south, with yellow in between. */
export function lamp(secs: number): { we: 'green' | 'yellow' | 'red'; ns: 'green' | 'yellow' | 'red' } { const s = ((secs % 20) + 20) % 20; return s < 8 ? { we: 'green', ns: 'red' } : s < 10 ? { we: 'yellow', ns: 'red' } : s < 18 ? { we: 'red', ns: 'green' } : { we: 'red', ns: 'yellow' }; }
/** Did the car just roll over a red line? */
export function ranRed(x0: number, z0: number, x1: number, z1: number, secs: number): boolean { const l = lamp(secs), e = HALF + 1.2; return LIGHTS_AT.some(([a, b]) => (l.we === 'red' && Math.abs(z1 - b) < HALF && ((x0 < a - e && x1 >= a - e) || (x0 > a + e && x1 <= a + e))) || (l.ns === 'red' && Math.abs(x1 - a) < HALF && ((z0 < b - e && z1 >= b - e) || (z0 > b + e && z1 <= b + e)))); }
/** The way of the other cars: around the blocks, always on the right side. */
export const LOOPS: P2[][] = [[[1232, 440], [1332, 440], [1332, 520], [1232, 520]], [[1332, 440], [1440, 440], [1440, 520], [1332, 520]], [[1440, 440], [1540, 440], [1540, 610], [1440, 610]], [[1232, 520], [1440, 520], [1440, 610], [1232, 610]]];
export function along(loop: P2[], s: number): { x: number; z: number; ry: number } {
  const n = loop.length, k = 1.7, r = 2.6, arc = (r * Math.PI) / 2, dir = (i: number) => { const a = loop[i % n], b = loop[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { x: (b[0] - a[0]) / l, z: (b[1] - a[1]) / l, l: l - 2 * k - 2 * r }; };
  let all = 0; for (let i = 0; i < n; i++) all += dir(i).l + arc; let left = ((s % all) + all) % all;
  for (let i = 0; i < n; i++) {
    const a = loop[i], d = dir(i), e = dir(i + 1), x = a[0] + d.x * (k + r) - d.z * k, z = a[1] + d.z * (k + r) + d.x * k, ry = Math.atan2(d.x, d.z); if (left <= d.l) return { x: x + d.x * left, z: z + d.z * left, ry }; left -= d.l;
    if (left <= arc) { const q = left / r, S = Math.sin(q), C = 1 - Math.cos(q); return { x: x + d.x * (d.l + r * S) + e.x * r * C, z: z + d.z * (d.l + r * S) + e.z * r * C, ry: ry - q }; } left -= arc; // the bend, always to the right
  }
  return { x: loop[0][0], z: loop[0][1], ry: 0 };
}
