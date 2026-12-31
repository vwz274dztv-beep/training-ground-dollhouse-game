// The action film: how far the roofs reach, how a jump flies, and when the light beams sleep. No drawing here.
import type { Mode } from './bakery.ts';
import type { Town } from './town.ts';
/** Where the set stands in the countryside: its left end. */
export const SET: [number, number] = [1343, 594];
export const TALL = 3, ROOFS: [number, number][] = [[0, 8], [10.2, 17.4], [19.8, 28]], GAPS: [number, number][] = [[8, 10.2], [17.4, 19.8]], ROPE: [number, number] = [27.4, 38.6], MAT: [number, number] = [37.6, 41.4], HALL: [number, number] = [43, 52.4], DOOR = 54.6, END = 58.4;
export const BEAMS = [0, 1, 2].map((i) => HALL[0] + 1.8 + i * 2.7);
export const floor = (x: number) => (ROOFS.some(([a, b]) => x >= a - 0.25 && x <= b + 0.25) ? TALL : [...GAPS, MAT].some(([a, b]) => x > a && x < b) ? 0.68 : 0);
/** Beams blink. For a small child they sleep longer. */
export const awake = (i: number, t: number, mode: Mode) => { const c = mode === 'easy' ? 3.6 : 2.6; return (t + i * 0.9) % c < (mode === 'easy' ? 1.2 : 1.5); };
export type Phase = 'run' | 'rope' | 'fly' | 'hall' | 'door' | 'out' | 'end';
export interface Take { phase: Phase; x: number; y: number; vy: number; air: boolean; k: number; beam: number; takes: number; wait: number }
export const newTake = (): Take => ({ phase: 'run', x: 0.8, y: TALL, vy: 0, air: false, k: 0, beam: 0, takes: 1, wait: 1.4 });
/** The one button of the scene. False: it was too early, and nothing bad happens. */
export function deed(s: Take, t: number, mode: Mode): 'jump' | 'grab' | 'let' | 'go' | 'buzz' | 'kick' | '' {
  if (s.wait > 0) return ''; if (s.phase === 'run' && !s.air) { s.vy = 6.6; s.air = true; return 'jump'; } if (s.phase === 'rope') { s.phase = 'fly'; s.k = 0; return 'grab'; } if (s.phase === 'fly' && s.k > 0.8) { land(s); return 'let'; }
  if (s.phase === 'hall' && s.x >= BEAMS[s.beam] - 1.3) { if (awake(s.beam, t, mode)) { s.takes++; return 'buzz'; } s.beam++; return 'go'; } if (s.phase === 'door') { s.phase = 'out'; return 'kick'; } return '';
}
function land(s: Take) { s.phase = 'hall'; s.x = Math.max(MAT[0] + 0.8, s.x); s.vy = 2.4; s.air = true; }
export function play(s: Take, dt: number): 'soft' | 'done' | '' {
  if (s.wait > 0) { s.wait -= dt; return ''; } const v = 4.3;
  if (s.phase === 'run') {
    s.x += v * dt; if (s.air) { s.vy -= 15 * dt; s.y += s.vy * dt; } const f = floor(s.x);
    if (s.air && s.vy < 0 && s.y <= f && s.y > f - 0.9) { s.y = f; s.air = false; s.vy = 0; } else if (!s.air && s.y > f + 0.1) { s.air = true; s.vy = 0; }
    const hole = GAPS.find(([a, b]) => s.x > a - 0.4 && s.x < b + 0.6); if (hole && s.y <= 1.2) { s.x = hole[0] - 4.6; s.y = TALL; s.vy = 0; s.air = false; s.takes++; s.wait = 1.5; return 'soft'; }
    if (s.x >= ROPE[0] - 0.5 && !s.air) { s.x = ROPE[0] - 0.5; s.phase = 'rope'; }
  } else if (s.phase === 'fly') { s.k = Math.min(1, s.k + dt * 0.52); s.x = ROPE[0] + (ROPE[1] - ROPE[0]) * s.k; s.y = TALL + 0.9 + (0.95 - TALL - 0.9) * s.k - Math.sin(s.k * Math.PI) * 0.35; if (s.k >= 1) land(s); }
  else if (s.phase === 'hall') { const f = floor(s.x), stop = s.beam < 3 ? BEAMS[s.beam] - 0.9 : DOOR - 1.1; if (s.air || s.y > f) { s.vy -= 15 * dt; s.y += s.vy * dt; if (s.y <= f && s.vy < 0) { s.y = f; s.vy = 0; s.air = false; } } s.x = Math.min(stop, s.x + v * dt); if (s.beam === 3 && s.x >= stop - 0.01) s.phase = 'door'; }
  else if (s.phase === 'out') { s.x += v * 1.25 * dt; if (s.x >= END) { s.phase = 'end'; return 'done'; } } return '';
}
export const TITLES = ['Agent Comet', 'The Stolen Star', 'One Minute to Moonrise'] as const;
/** The film is in the cinema. */
export function premiere(t: Town) { const f = t.paths.film; f.n++; f.shows++; t.fame += 3; t.fans.n += 8; const pay = 10 + Math.min(10, f.shows * 2); t.coins += pay; return pay; }
