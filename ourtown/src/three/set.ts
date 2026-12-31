// The outdoor film set: roofs that are only as deep as a cupboard, big cushions, a rope, a hall with light beams and a paper door.
import { Group, Mesh } from 'three';
import { Kit } from './kit.ts';
import { INK, shade, sign, WOOD } from './models.ts';
import { GAPS, HALL, MAT, ROOFS, ROPE, TALL } from '../world/shoot.ts';

const W = '#ffffff', T = Math.PI / 2;
export function filmSet(): { g: Group; beams: Mesh[]; door: Group; rail: Group } {
  const g = new Group(), k = new Kit();
  ROOFS.forEach(([a, b], i) => {
    const w = b - a, x = (a + b) / 2, c = ['#b5563f', '#8d6e5a', '#5b6f8f'][i]; k.box(x, 0, -0.1, w, 5, TALL, c, { bev: 0.04 }).box(x, 0, TALL - 0.14, w + 0.24, 5.24, 0.16, shade(c, 0.72), { bev: 0.03 }).box(b - 0.35, 0, TALL + 0.03, 0.4, 4.8, 0.02, '#ffd02e', { bev: 0 });
    for (let n = 0; n < Math.floor(w / 1.7); n++) for (const z of [0.5, 1.7]) { const q = a + 0.95 + n * 1.7; k.box(q, -2.53, z - 0.08, 0.86, 0.1, 0.96, '#f4ead8', { bev: 0.02 }).box(q, -2.57, z, 0.7, 0.1, 0.8, (n * 3 + i + z) % 2 > 1 ? '#ffe7a0' : '#7fb4dc', { bev: 0.01, glow: 1.05 }).box(q, -2.63, z + 0.38, 0.7, 0.04, 0.05, '#f4ead8', { bev: 0 }); }
    if (i === 1) k.tube(x + 1.6, 1.4, TALL, 0.62, 1.2, WOOD).tube(x + 1.6, 1.4, TALL + 1.2, 0.7, 0.55, '#5a3a2a', { r2: 0.06 }); else k.box(x - 1, 1.6, TALL, 0.9, 0.7, 1, '#c9d2dc', { bev: 0.06 }).ring(x - 1, 1.22, TALL + 0.5, 0.28, 0.05, '#6b7a8c', { rot: [T, 0, 0] });
  });
  for (const [a, b] of [...GAPS, MAT] as [number, number][]) k.form(28, 14, '#4fb0f0', (d) => [(a + b) / 2 + Math.sign(d.x) * Math.abs(d.x) ** 0.5 * (b - a) * 0.52, Math.sign(d.y) * Math.abs(d.y) ** 0.5 * 2.3, 0.28 + d.z * 0.4 * (1 + 0.1 * Math.cos(d.x * 7))], (c, d) => { if (Math.abs(d.y) > 0.72) c.set('#ffc83d'); });
  k.link([ROPE[0], 0, TALL], [ROPE[0], 0, TALL + 3.1], 0.09, INK).link([ROPE[1] + 0.6, 0, -0.1], [ROPE[1] + 0.6, 0, 3.4], 0.09, INK).link([ROPE[0], 0, TALL + 3], [ROPE[1] + 0.6, 0, 3.3], 0.035, '#dfe5f0');
  const [h0, h1] = HALL, mid = (h0 + h1) / 2; k.box(mid, 1.9, -0.1, h1 - h0, 0.16, 3.6, '#2d3550', { bev: 0.03 }).box(mid, 0, -0.12, h1 - h0, 3.9, 0.06, '#5a6384', { bev: 0 }); for (let i = 0; i < 6; i++) { const x = h0 + 0.9 + i * 1.5; k.box(x, 1.78, 0.4, 1.1, 0.06, 1, '#3d4870', { bev: 0.03 }).box(x, 1.74, 2.6, 0.9, 0.05, 0.16, '#8fe0ff', { bev: 0, glow: 1.8 }); }
  const beams: Mesh[] = []; for (let i = 0; i < 3; i++) { const x = h0 + 1.8 + i * 2.7; for (const y of [-1.8, 1.6]) k.box(x, y, -0.1, 0.24, 0.24, 2.5, '#c9d2dc', { bev: 0.04 }); const b = new Kit(); for (let n = 0; n < 5; n++) b.link([x, -1.8, 0.3 + n * 0.45], [x, 1.6, 0.3 + n * 0.45 + (n % 2 ? -0.2 : 0.2)], 0.024, '#ff4d5e'); const m = b.done(); m.traverse((o) => { o.castShadow = false; }); const mesh = m as unknown as Mesh; beams.push(mesh); g.add(m); }
  // The wall with the door, and what stands behind the camera.
  const dx = h1 + 2.2; for (const y of [-1.5, 1.5]) k.box(dx, y, -0.1, 0.24, 1.2, 3.2, '#8a93a8', { bev: 0.03 }); k.box(dx, 0, 2.5, 0.26, 4.2, 0.6, '#8a93a8', { bev: 0.03 });
  const d = new Kit(); d.box(0, 0, 0, 0.12, 1.76, 2.56, '#c9a24a', { bev: 0.04 }).ring(-0.1, 0, 1.4, 0.42, 0.06, '#8a6a22', { rot: [0, T, 0] }).ball(-0.12, 0, 1.4, 0.1, '#8a6a22'); const door = new Group(); door.add(d.done()); door.position.set(dx, -0.1, 0);
  k.box(-3.6, -4.6, -0.1, 1.6, 0.06, 1.1, '#2d2350', { bev: 0.02 }); for (const y of [-6.4, -7]) k.box(28, y, -0.14, 60, 0.08, 0.1, '#8a93a8', { bev: 0.01 }); for (let i = 0; i < 40; i++) k.box(-1.4 + i * 1.5, -6.7, -0.17, 0.24, 1, 0.06, WOOD, { bev: 0.01 });
  g.add(k.done(), door); const c = new Kit(); c.box(0, -6.7, 0, 1.2, 0.9, 0.2, INK, { bev: 0.05 }).tube(0, -6.7, 0.2, 0.07, 0.9, '#5a5368').box(0, -6.8, 1.05, 0.5, 0.9, 0.5, '#2d2350', { bev: 0.06 }).tube(0, -6.35, 1.3, 0.16, 0.4, '#8fd0f0', { rot: [-T, 0, 0] }).tube(-0.02, -6.95, 1.5, 0.24, 0.12, INK, { rot: [0, T, 0] }).tube(0.02, -6.45, 1.5, 0.24, 0.12, INK, { rot: [0, T, 0] }); const rail = new Group(); rail.add(c.done()); g.add(rail); const s = sign('Film set', 2.4, 0.55, '#e4603f', W); s.position.set(-3.6, 1.7, 4.62); g.add(s); return { g, beams, door, rail };
}
