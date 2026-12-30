import type { Graphics } from 'pixi.js';

// One hand-made look for everything: chunky shapes, a darker edge of the same colour, soft shine and shade.

/** The same colour, but deeper. */
export const deep = (c: number, k = 0.66) => {
  const part = (n: number, by: number) => Math.min(255, Math.round((n & 255) * by));
  return (part(c >> 16, k) << 16) | (part(c >> 8, k) << 8) | part(c, k + 0.06);
};

export const C = {
  ink: 0x3b2a4a, cream: 0xfff6e3, coral: 0xff6f52, sun: 0xffc83d, teal: 0x12b3a8, mint: 0x9fe3f0,
  grass: 0x86d957, grass2: 0x74ca49, hill: 0x6fae86, hill2: 0x4f967a, wood: 0xd99a5b, wood2: 0xb9743f,
  skin: 0xb9744a, cheek: 0xd98463, white: 0xfffdf8, sky: 0x74cdea, pink: 0xff9dbb, violet: 0x7b61e0, blue: 0x3d8bf2, red: 0xf0503f,
};
type P = [number, number];
interface Look { line?: number; shift?: number; wob?: number; ink?: number; alpha?: number; flat?: boolean }

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

function paint(g: Graphics, pts: P[], fill: number | null, o: Look) {
  const s = o.shift ?? 0;
  if (fill !== null) g.poly(pts.flatMap(([x, y]) => [x + s, y + s])).fill({ color: fill, alpha: o.alpha ?? 1 });
  const line = o.line ?? 4;
  if (line) g.poly(pts.flat()).stroke({ width: line, color: o.ink ?? (fill === null ? C.ink : deep(fill)), join: 'round', cap: 'round' });
}

/** Straight-sided shape drawn with a slightly shaky hand. */
export function poly(g: Graphics, corners: P[], fill: number | null, o: Look = {}) {
  const w = o.wob ?? 0.8;
  const pts: P[] = [];
  corners.forEach(([x, y], i) => {
    const [x2, y2] = corners[(i + 1) % corners.length];
    const n = Math.max(1, Math.round(Math.hypot(x2 - x, y2 - y) / 45));
    for (let k = 0; k < n; k++) pts.push([x + ((x2 - x) * k) / n + rnd() * w, y + ((y2 - y) * k) / n + rnd() * w]);
  });
  paint(g, pts, fill, o);
}

export const box = (g: Graphics, x: number, y: number, w: number, h: number, fill: number | null, o: Look = {}) => {
  const r = Math.min(9, w / 4, h / 4);
  poly(g, [[x + r, y], [x + w - r, y], [x + w, y + r], [x + w, y + h - r], [x + w - r, y + h], [x + r, y + h], [x, y + h - r], [x, y + r]], fill, o);
  if (fill === null || o.flat || w < 14 || h < 14) return;
  const d = Math.min(12, h * 0.2);
  g.rect(x + 2, y + h - d, w - 4, d - 2).fill({ color: deep(fill, 0.5), alpha: 0.16 });
  g.rect(x + 5, y + 3, w - 10, Math.min(5, h * 0.12)).fill({ color: 0xffffff, alpha: 0.3 });
};

/** Soft closed shape running through the points. */
export function blob(g: Graphics, p: P[], fill: number | null, o: Look = {}) {
  const pts: P[] = [];
  const n = p.length;
  for (let i = 0; i < n; i++) {
    const [a, b, c, d] = [p[(i + n - 1) % n], p[i], p[(i + 1) % n], p[(i + 2) % n]];
    for (let k = 0; k < 8; k++) {
      const t = k / 8;
      const at = (j: 0 | 1) =>
        0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3);
      pts.push([at(0), at(1)]);
    }
  }
  paint(g, pts, fill, o);
}

export function oval(g: Graphics, x: number, y: number, rx: number, ry: number, fill: number | null, o: Look = {}) {
  const w = (o.wob ?? 1) * Math.min(1, rx / 25);
  const pts: P[] = [];
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = Math.sin(a * 3 + x) * w;
    pts.push([x + Math.cos(a) * (rx + r), y + Math.sin(a) * (ry + r)]);
  }
  paint(g, pts, fill, o);
  if (fill !== null && !o.flat && rx > 11 && ry > 9) g.ellipse(x - rx * 0.34, y - ry * 0.42, rx * 0.3, ry * 0.2).fill({ color: 0xffffff, alpha: 0.38 });
}

export function line(g: Graphics, pts: P[], width = 5, color = C.ink, alpha = 1) {
  g.moveTo(...pts[0]);
  for (const p of pts.slice(1)) g.lineTo(...p);
  g.stroke({ width, color, alpha, cap: 'round', join: 'round' });
}

export function curve(g: Graphics, a: P, mid: P, b: P, width = 5, color = C.ink) {
  g.moveTo(...a).quadraticCurveTo(...mid, ...b).stroke({ width, color, cap: 'round' });
}
