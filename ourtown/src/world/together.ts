// What friends do together in one town: one ball for everybody, a song that goes around the fire, and a picture. No drawing here.
import type { Note } from './bakery.ts';
import { FUN, PITCH, type Spot2 } from './streets.ts';
import { TUNES } from './tunes.ts';

// ---- football: whoever touched the ball last looks after it, so a kick is never late for the one who kicks
/** goal: 1 the ball lies in the right goal, 2 in the left one, 0 it is in play. a and b are the goals of the two teams. */
export interface Ball { n: number; by: number; x: number; z: number; vx: number; vz: number; a: number; b: number; goal: 0 | 1 | 2 }
export const newBall = (n = 0, by = 0): Ball => ({ n, by, x: PITCH.x, z: PITCH.z, vx: 0, vz: 0, a: 0, b: 0, goal: 0 });
/** Two children can kick at the same moment. Every iPad then picks the same kick: the higher number, and after that the smaller name number. */
export const newer = (m: Ball, now: Ball) => m.n > now.n || (m.n === now.n && m.by <= now.by);
export const GOALS = 3, MOUTH = 1.6;
/** Rolls on, and bounces at the edge. Says true when it goes into a goal. */
export function roll(b: Ball, dt: number): boolean {
  if (b.goal) return false; const { x, z, w, d } = PITCH;
  for (let left = Math.min(dt, 0.5); left > 0; left -= 0.02) {
    const s = Math.min(left, 0.02), f = Math.exp(-1.1 * s); b.x += b.vx * s; b.z += b.vz * s; b.vx *= f; b.vz *= f;
    if (Math.abs(b.x - x) > w) { if (Math.abs(b.z - z) < MOUTH) return true; b.x = x + Math.sign(b.x - x) * w; b.vx *= -0.6; }
    if (Math.abs(b.z - z) > d) { b.z = z + Math.sign(b.z - z) * d; b.vz *= -0.6; }
  }
  if (Math.hypot(b.vx, b.vz) < 0.05) b.vx = b.vz = 0; return false;
}
/** A goal counts for the team that shoots that way. It is worth many kicks, so that a late kick cannot take it back. */
export function scored(b: Ball, by: number, match: boolean) { b.goal = b.x > PITCH.x ? 1 : 2; if (match) { if (b.goal === 1) b.a++; else b.b++; } b.n += 20; b.by = by; b.vx = b.vz = 0; }
export function kick(b: Ball, by: number, dx: number, dz: number, power: number) { const l = Math.hypot(dx, dz) || 1; b.vx = (dx / l) * power; b.vz = (dz / l) * power; b.n++; b.by = by; }
export function centre(b: Ball, by: number) { Object.assign(b, { ...newBall(b.n + 1, by), a: b.a, b: b.b }); }
/** When the one who looks after the ball goes home, the smallest number takes over. */
export const heir = (b: Ball, ids: number[], me: number) => !ids.includes(b.by) && Math.min(...ids) === me;
/** Two teams, new ones each time. With three children the single one gets Theo in the goal. The first team shoots to the right. */
export function teams(ids: number[], r: () => number = Math.random): [number[], number[]] {
  const l = [...ids]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } const half = Math.ceil(l.length / 2); return [l.slice(0, half), l.slice(half)];
}
/** Where to kick: to a friend in front, or to the goal. A child who needs it gets a kinder aim. */
export function aim(b: Ball, ry: number, side: 1 | -1 | 0, mates: { id: number; x: number; z: number }[], easy: boolean): { to: number | null; dx: number; dz: number; power: number; goal: boolean } {
  const fx = Math.sin(ry), fz = Math.cos(ry), off = (x: number, z: number) => { const l = Math.hypot(x, z) || 1; return Math.acos(Math.max(-1, Math.min(1, (x * fx + z * fz) / l))); };
  if (side) {
    const gx = PITCH.x + side * PITCH.w - b.x, gz = PITCH.z - b.z, far = off(gx, gz);
    const m = mates.map((q) => ({ q, l: Math.hypot(q.x - b.x, q.z - b.z), o: off(q.x - b.x, q.z - b.z) })).filter((q) => q.l > 1.6 && q.l < 11 && q.o < 0.5).sort((p, q) => p.o - q.o)[0];
    if (m && m.o < far) return { to: m.q.id, dx: m.q.x - b.x, dz: m.q.z - b.z, power: Math.min(13, 1.1 * m.l + 2.5), goal: false };
    if (far < (easy ? 1.2 : 0.5)) return easy ? { to: null, dx: gx, dz: gz, power: 15, goal: true } : { to: null, dx: fx, dz: fz, power: 13, goal: true };
  }
  return { to: null, dx: fx, dz: fz, power: 10, goal: false };
}

// ---- the campfire: everybody has one place, and the song goes around
export const SEATS: Spot2[] = [[-2, 0], [2, 0], [-1.25, -1.65], [1.25, -1.65]];
export const seat = (place: number): Spot2 => [FUN.fire[0] + SEATS[place % 4][0], FUN.fire[1] + SEATS[place % 4][1]];
export const sits = (x: number, z: number) => Math.hypot(x - FUN.fire[0], z - FUN.fire[1]) < 2.6;
/** A song and how far it is, in one number that can travel. */
export const songAt = (song: number, at: number) => (song + 1) * 100 + at;
export function readSong(n: number): { song: number; at: number } | null { const song = Math.floor(n / 100) - 1, at = n % 100; return TUNES[song] && at <= TUNES[song].keys.length ? { song, at } : null; }
/** Two notes each, then the next one plays. */
export const turn = (at: number, ids: number[]) => [...ids].sort((a, b) => a - b)[Math.floor(at / 2) % Math.max(1, ids.length)];
export const pads = (song: number) => [...new Set(TUNES[song].keys)].sort((a, b) => a - b);
/** How brown the marshmallow is. */
export const ROAST = ['Still white and cold.', 'It gets warm. Turn it!', 'A little golden.', 'Golden all around. Perfect!', 'Oh, black! Crunchy outside, soft inside.'] as const;

// ---- the picture
export const PLACES: { name: string; words: string; at: Spot2 }[] = [
  { name: 'At the playground', words: 'At the playground', at: [51, 5] }, { name: 'On the football pitch', words: 'On the pitch', at: [PITCH.x, PITCH.z - 2] },
  { name: 'By the campfire', words: 'By the campfire', at: [FUN.fire[0], FUN.fire[1] + 2] }, { name: 'On the beach', words: 'On the beach', at: [22, 41] },
];
/** Side by side, and nobody in front of anybody else. */
export function spot(place: number, i: number, n: number): Spot2 { const [x, z] = PLACES[place % PLACES.length].at; return [x + (i - (n - 1) / 2) * 1.05, z + (i % 2 ? -0.35 : 0)]; }
export interface Picture { at: number; words: string; names: string[]; src: string; /** Pictures with a heart always stay. */ fav?: boolean }
export const ALBUM = 40;
export function mendAlbum(l: unknown): Picture[] {
  const all: Picture[] = (Array.isArray(l) ? l : []).filter((p): p is Picture => !!p && typeof p.src === 'string' && /^data:image\/jpeg;base64,[\w+/=]+$/.test(p.src) && p.src.length < 600_000).map((p) => ({ at: Number(p.at) || 0, words: String(p.words ?? '').slice(0, 30), names: (Array.isArray(p.names) ? p.names : []).slice(0, 4).map((n) => String(n).slice(0, 12)), src: p.src, ...(p.fav ? { fav: true } : {}) }));
  while (all.length > ALBUM) { const i = all.findIndex((p) => !p.fav); all.splice(Math.max(0, i), 1); } return all;
}
/** What a child says helped the team. */
export const teamNote = (seconds: number): Note => ({ at: Date.now(), topic: 'Playing as a team', theme: 'Who we are', concept: 'Responsibility', atl: 'Social skills', level: 1, tries: 1, hints: 0, seconds });
