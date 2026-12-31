// The race: the track, five other cars, tyres, rain and the boost. Pure rules, nothing is drawn here.
import type { Spot2 } from './streets.ts';
import type { Town } from './town.ts';

export const LAPS = 3, WIDE = 5, WALL = WIDE + 3, CARS = 6, TEAMS = [{ name: 'Puffin', who: 'Ada', c: '#1f7fd0', c2: '#ffffff' }, { name: 'Lantern', who: 'Milo', c: '#ff8a2b', c2: '#26232b' }, { name: 'Fern', who: 'Suri', c: '#2f9f62', c2: '#ffe08a' }, { name: 'Raven', who: 'Otis', c: '#26232b', c2: '#ff5d7d' }, { name: 'Coral', who: 'Yuna', c: '#ff7da0', c2: '#ffffff' }] as const;
/** The corners the track runs through. It closes itself. */
const POINTS: Spot2[] = [[1046, 449], [1070, 449], [1095, 449], [1120, 448], [1139, 441], [1151, 427], [1149, 410], [1135, 399], [1118, 391], [1112, 377], [1123, 363], [1144, 355], [1156, 340], [1149, 322], [1129, 313], [1107, 317], [1094, 331], [1086, 349], [1070, 360], [1052, 357], [1042, 343], [1033, 328], [1018, 320], [1002, 326], [994, 342], [999, 359], [1013, 371], [1021, 387], [1013, 403], [1003, 418], [1006, 436], [1022, 447]];
export interface Bit { x: number; z: number; /** Which way it runs. */ ry: number; /** How much it bends: + is to the left. */ bend: number }
const N = 720;
export const { bits: TRACK, length: LONG } = (() => {
  const n = POINTS.length, raw: Spot2[] = []; for (let i = 0; i < n; i++) { const [a, b, c, d] = [-1, 0, 1, 2].map((k) => POINTS[(i + k + n) % n]); for (let j = 0; j < 60; j++) { const t = j / 60, f = (q: number) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3); raw.push([f(0), f(1)]); } }
  // The same distance between all bits.
  const m = raw.length, way = [0]; for (let i = 0; i < m; i++) way.push(way[i] + Math.hypot(raw[(i + 1) % m][0] - raw[i][0], raw[(i + 1) % m][1] - raw[i][1])); const length = way[m], pts: Spot2[] = []; for (let i = 0, k = 0; i < N; i++) { const s = (i / N) * length; while (way[k + 1] < s) k++; const f = (s - way[k]) / (way[k + 1] - way[k] || 1), a = raw[k], b = raw[(k + 1) % m]; pts.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  const ry = pts.map((p, i) => { const a = pts[(i + N - 2) % N], b = pts[(i + 2) % N]; return Math.atan2(b[0] - a[0], b[1] - a[1]); }), bits: Bit[] = pts.map((p, i) => ({ x: p[0], z: p[1], ry: ry[i], bend: wrap(ry[(i + 5) % N] - ry[(i + N - 5) % N]) / ((10 * length) / N) })); return { bits, length };
})();
function wrap(a: number) { return Math.atan2(Math.sin(a), Math.cos(a)); }
const idx = (s: number) => (((Math.round((s / LONG) * N) % N) + N) % N);
/** The place `s` metres along the way, `l` metres to the right. */
export const spot = (s: number, l = 0) => { const f = (((s / LONG) * N) % N + N) % N, i = Math.floor(f) % N, a = TRACK[i], b = TRACK[(i + 1) % N], t = f - Math.floor(f), ry = a.ry + wrap(b.ry - a.ry) * t; return { x: a.x + (b.x - a.x) * t - Math.cos(ry) * l, z: a.z + (b.z - a.z) * t + Math.sin(ry) * l, ry, bend: a.bend }; };

export const TYRES = { soft: { name: 'Soft', c: '#e2466e', say: 'Fast at the start, tired at the end.' }, hard: { name: 'Hard', c: '#f4f4f4', say: 'Never the fastest, but the same in every lap.' }, wet: { name: 'Rain', c: '#2f7fd0', say: 'Deep lines push the water away. Slow on a dry track.' } } as const;
export type Tyre = keyof typeof TYRES;
/** How well a tyre holds, after so many laps. */
export const grip = (t: Tyre, rain: boolean, laps: number) => (t === 'wet' ? (rain ? 1 : 0.88) : (t === 'soft' ? 1.12 - 0.075 * laps : 1.01 - 0.012 * laps) * (rain ? 0.74 : 1));
export interface Rival { s: number; l: number; want: number; v: number; skill: number; done: number }
export interface Race { mode: 'easy' | 'tricky'; /** The car holds the road by itself, and the child chooses the lane. */ help: boolean; lane: number; pads: number[]; alone: boolean; rain: boolean; tyre: Tyre; r: () => number; state: 'lights' | 'go' | 'end'; t: number; x: number; z: number; ry: number; v: number; at: number; /** Metres since the line. */ way: number; side: number; boost: number; push: number; lost: number; lap: number; lapT: number; best: number; place: number; rivals: Rival[] }
export type Event = 'light' | 'go' | 'lap' | 'last' | 'bump' | 'grass' | 'ready' | 'help' | 'pad' | 'up' | 'down' | 'finish';
export interface Input { steer: number; brake: boolean }

const TOP = { easy: 23, tricky: 29 }, HOLD = { easy: 27, tricky: 29 };
/** Golden arrows on the road: how far along the lap, and how far to the right. Whoever drives over them gets a push. */
export const PADS: [number, number][] = [[0.09, 2.2], [0.3, -2.2], [0.47, 2.2], [0.62, -2.2], [0.8, 0], [0.94, 2.2]], SHOTS = 3, PUSH = 2.2;
export function grid(mode: Race['mode'], o: { help?: boolean; alone?: boolean; rain?: boolean; tyre: Tyre; up?: number }, r: () => number = Math.random): Race {
  const way = -4 - (o.alone ? 0 : 3) * 4.4, l = o.alone ? 0 : -1.5, p = spot(way, l), up = Math.min(4, o.up ?? 0), base = mode === 'easy' ? 1.025 : 1.045 + up * 0.009;
  return { mode, help: o.help ?? mode === 'easy', lane: l, pads: PADS.map(() => 0), alone: !!o.alone, rain: !!o.rain, tyre: o.tyre, r, state: 'lights', t: 0, x: p.x, z: p.z, ry: p.ry, v: 0, at: idx(way), way, side: l, boost: 1, push: 0, lost: 0, lap: 0, lapT: 0, best: 0, place: 4, rivals: o.alone ? [] : [0, 1, 2, 4, 5].map((n, i) => { const k = n % 2 ? -1.5 : 1.5; return { s: -4 - n * 4.4, l: k, want: k, v: 0, skill: base + (4 - i) * 0.017 + r() * 0.02, done: 0 }; }) };
}
const limit = (s: number, hold: number, top: number, brake: number) => { let v = top; for (let d = 0; d < 26; d += 2) { const b = Math.abs(TRACK[idx(s + d)].bend), c = Math.sqrt(hold / Math.max(b, 0.004)); v = Math.min(v, Math.sqrt(c * c + 2 * brake * Math.max(0, d - 1))); } return v; };
export const LIGHTS = 3.6;
/** Three boosts are ready at the start, and they fill up again while you drive. It kicks at once, in a bend, too. */
export const shots = (q: Race) => Math.floor(q.boost * SHOTS + 0.001);
export function boost(q: Race) { if (q.state !== 'go' || shots(q) < 1 || q.push > 0.3) return false; q.push = PUSH; q.boost -= 1 / SHOTS; q.v += 5; return true; }

export function tick(q: Race, i: Input, dt: number): Event[] {
  const e: Event[] = [], easy = q.mode === 'easy', help = q.help; if (q.state === 'end') return e; const was = q.t; q.t += dt;
  if (q.state === 'lights') { if (Math.floor(q.t / 0.7) !== Math.floor(was / 0.7) && q.t < LIGHTS) e.push('light'); if (q.t >= LIGHTS) { q.state = 'go'; q.t = 0; e.push('go'); } return e; }
  // ---- your car
  const here = TRACK[q.at], hold = HOLD[q.mode] * grip(q.tyre, q.rain, Math.max(0, q.way / LONG)) * (q.push ? 1.55 : 1), off = Math.abs(q.side) > WIDE + 0.5; q.push = Math.max(0, q.push - dt); const top = TOP[q.mode] * (0.55 + 0.45 * Math.min(1.05, hold / HOLD[q.mode] / (q.push ? 1.55 : 1))) * (q.push ? 1.42 : 1) * (off ? 0.42 : 1);
  if (help) q.lane = Math.max(-WIDE + 1.5, Math.min(WIDE - 1.5, q.lane + i.steer * 6.5 * dt)); const ahead = spot(q.way + 4 + q.v * 0.32, help ? q.lane : 0), auto = Math.max(-1, Math.min(1, wrap(Math.atan2(ahead.x - q.x, ahead.z - q.z) - q.ry) * -2.6)), steer = Math.max(-1, Math.min(1, help ? auto * 1.15 : i.steer * 1 + auto * (i.steer ? 0.15 : 0.45)));
  let want = top; if (help) want = Math.min(want, limit(q.way, hold * (q.push ? 1.3 : 0.95), top, 16)); if (i.brake) want = 0;
  q.v += Math.max(-(i.brake ? 21 : off ? 26 : 17) * dt, Math.min((q.push ? 18 : 9.5) * dt, want - q.v)); q.v = Math.max(0, q.v);
  // The faster, the wider the bend. Whoever is too fast slides to the outside, and the tyres slow the car down.
  const most = Math.min(2.6, (hold * 1.12) / Math.max(q.v, 4)), turn = steer * 2.6, real = Math.max(-most, Math.min(most, turn)); if (Math.abs(turn) > most * 1.5) q.v -= 3.2 * dt; q.ry -= real * dt * Math.min(1, q.v / 3); q.x += Math.sin(q.ry) * q.v * dt; q.z += Math.cos(q.ry) * q.v * dt;
  let best = 1e9, n = q.at; for (let k = -14; k <= 24; k++) { const j = (q.at + k + N) % N, b = TRACK[j], d = (b.x - q.x) ** 2 + (b.z - q.z) ** 2; if (d < best) { best = d; n = j; } } const moved = ((n - q.at + N + N / 2) % N) - N / 2; q.at = n; q.way += (moved * LONG) / N; const b = TRACK[n]; q.side = -(q.x - b.x) * Math.cos(b.ry) + (q.z - b.z) * Math.sin(b.ry);
  if (!off && Math.abs(q.side) > WIDE + 0.5) e.push('grass');
  // A soft wall of tyres. Nobody is hurt, and nobody is out.
  if (Math.abs(q.side) > WALL) { const s = Math.sign(q.side) * WALL, over = q.side - s; q.x += Math.cos(b.ry) * over; q.z -= Math.sin(b.ry) * over; q.side = s; if (q.v > 7) { q.v *= 0.6; e.push('bump'); } q.ry += wrap(b.ry - q.ry) * Math.min(1, dt * 5); }
  // Lost the way? Somebody puts the car back.
  const wrong = Math.abs(wrap(b.ry - q.ry)) > 1.9 || (q.v < 2 && !i.brake && Math.abs(q.side) > WIDE); q.lost = wrong ? q.lost + dt : 0; if (q.lost > 1.4) { q.lost = 0; q.x = b.x; q.z = b.z; q.ry += wrap(b.ry - q.ry); q.v = 5; q.side = q.lane = 0; e.push('help'); } void here;
  if (q.boost < 1 && !q.push && !off) { const had = shots(q); q.boost = Math.min(1, q.boost + dt / (easy ? 13 : 20)); if (shots(q) > had) e.push('ready'); }
  PADS.forEach(([f, l], n) => { q.pads[n] = Math.max(0, q.pads[n] - dt); const d = (((q.way - f * LONG) % LONG) + LONG) % LONG; if (d < 2.4 && Math.abs(q.side - l) < 1.7 && !q.pads[n]) { q.pads[n] = 5; q.push = Math.max(q.push, 1.4); q.v += 4; e.push('pad'); } });
  // ---- the others
  for (const o of q.rivals) {
    const old = o.s, close = q.way - o.s, pace = easy ? (close < -16 ? 0.94 : close > 16 ? 1.04 : 1) : close > 30 ? 1.03 : close < -36 ? 0.965 : 1, wet = q.rain ? 0.985 : 1; let v = limit(o.s, HOLD[q.mode] * wet, TOP[q.mode], 14) * o.skill * pace;
    const front = [...q.rivals.filter((p) => p !== o).map((p) => ({ s: p.s, l: p.l, v: p.v })), { s: q.way, l: q.side, v: q.v }].filter((p) => p.s > o.s && p.s - o.s < 6.5 && Math.abs(p.l - o.l) < 1.7).sort((a, c) => a.s - c.s)[0];
    if (front) { o.want = front.l > 0 ? -2.6 : 2.6; if (front.s - o.s < 3.6) v = Math.min(v, front.v * 0.98); } else if (q.r() < dt * 0.25) o.want = (q.r() - 0.5) * 6;
    o.v += Math.max(-18 * dt, Math.min(8 * dt, v - o.v)); o.s += o.v * dt; o.l += Math.max(-2.4 * dt, Math.min(2.4 * dt, o.want - o.l)); if (!o.done && o.s >= LAPS * LONG && old < LAPS * LONG) o.done = q.t;
    const ds = q.way - o.s, dl = q.side - o.l; if (Math.abs(ds) < 3 && Math.abs(dl) < 1.55) { const push = (1.55 - Math.abs(dl)) * (dl >= 0 ? 1 : -1) * 0.5; q.x -= Math.cos(b.ry) * push; q.z += Math.sin(b.ry) * push; o.l -= push * (q.push ? 2.5 : 1); if (q.push) o.want = o.l - Math.sign(dl || 1) * 2; else if (ds < 0) q.v = Math.min(q.v, Math.max(5, o.v * 0.97)); else o.v = Math.min(o.v, q.v * 0.95); if (Math.abs(ds) < 2.9 && q.lapT - (q as { hit?: number }).hit! > 1 || (q as { hit?: number }).hit === undefined) { (q as { hit?: number }).hit = q.lapT; e.push('bump'); } }
  }
  const place = 1 + q.rivals.filter((o) => o.s > q.way).length; if (place !== q.place) { e.push(place < q.place ? 'up' : 'down'); q.place = place; }
  // ---- the line
  q.lapT += dt; const lap = Math.max(0, Math.floor(q.way / LONG)); if (lap > q.lap) { if (!q.best || q.lapT < q.best) q.best = q.lapT; q.lapT = 0; delete (q as { hit?: number }).hit; q.lap = lap; if (!q.alone && lap >= LAPS) { q.state = 'end'; e.push('finish'); } else e.push(!q.alone && lap === LAPS - 1 ? 'last' : 'lap'); }
  return e;
}

// ---- what stays afterwards
/** The shape of the car, the driving help (null: as the level says), and which track the best lap belongs to. */
export interface Racing { n: number; wins: number; podium: number; best: number; pair: number; shape: number; help: boolean | null; long: number }
export const SHAPES = ['Arrow', 'Manta', 'Classic'] as const, ROAD = 2;
export const newRacing = (): Racing => ({ n: 0, wins: 0, podium: 0, best: 0, pair: 1, shape: 0, help: null, long: ROAD });
export function mendRacing(s: unknown): Racing { const z = newRacing(), x = (s && typeof s === 'object' ? s : {}) as Partial<Racing>, w = (v: unknown, m = 1e6) => Math.max(0, Math.min(m, Math.round(Number(v)) || 0)); z.n = w(x.n); z.wins = w(x.wins); z.podium = w(x.podium); z.best = x.long === ROAD ? Math.max(0, Math.min(999, Number(x.best) || 0)) : 0; /* a new, longer track: new records */ z.shape = w(x.shape, 2); z.help = typeof x.help === 'boolean' ? x.help : null; if (x.pair !== undefined) z.pair = w(x.pair, 7); return z; }
/** Everybody who arrives is paid: a race needs all six. */
export function finish(t: Town, place: number, best: number) {
  const s = t.racing, pay = [9, 7, 6, 4, 4, 4][place - 1] ?? 4, record = best > 0 && (!s.best || best < s.best); s.n++; if (place === 1) { s.wins++; t.stars++; } if (place <= 3) s.podium++; if (record) s.best = Math.round(best * 10) / 10; t.coins += pay; const fame = place === 1 ? 4 : place <= 3 ? 2 : 1; t.fame += fame; return { pay, fame, record: record && s.n > 1 };
}
