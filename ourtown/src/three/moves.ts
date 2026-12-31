// How people move their hands and their backs: waving, shaking hands, picking something up, working. Only numbers, no drawing.
export const MOVES = ['wave', 'shake', 'pick', 'give', 'talk', 'think', 'clap', 'eat', 'nod', 'no', 'point', 'throw', 'dig', 'type', 'stir', 'wipe', 'wash', 'shrug', 'cheer'] as const;
export type Move = (typeof MOVES)[number];
/** An arm: forward, out to the side, the elbow, and the lower arm to the side. Angles in radians, zero is hanging down. */
export interface Arm { x: number; z: number; e: number; f: number }
/** The left and the right arm, and the rest: lean from the hips, turn, tilt, bent knees (0 to 1), nod and look of the head. */
export interface Shape { arms: [Arm, Arm]; lean: number; twist: number; tilt: number; crouch: number; nod: number; look: number; roll: number }
export const LONG: Record<Move, number> = { wave: 1.7, shake: 1.9, pick: 1.35, give: 1.3, talk: 1.5, think: 2.2, clap: 1.6, eat: 1.9, nod: 1, no: 1.2, point: 1.5, throw: 0.95, dig: 2, type: 2.4, stir: 2.4, wipe: 2.4, wash: 2.2, shrug: 1.2, cheer: 1.6 };
const { sin, max, min, abs, PI } = Math, bump = (k: number) => sin(max(0, min(1, k)) * PI), hold = (k: number) => min(1, min(k, 1 - k) * 5);
const set = (a: Arm, x: number, z: number, e: number, f = 0) => { a.x = x; a.z = z; a.e = e; a.f = f; };
/** Puts the body into a move, `t` seconds after it began. `n` picks one of several ways to talk. */
export function shape(m: Move, t: number, s: Shape, n = 0) {
  const [l, r] = s.arms, k = t / LONG[m], h = hold(k);
  if (m === 'wave') { set(r, 0, 1.5 * h, -0.15, (1.4 + sin(t * 10) * 0.42) * h); s.tilt = 0.03 * h; s.roll = 0.1 * h; }
  else if (m === 'shake') { const up = sin(t * 13) * (k > 0.2 && k < 0.85 ? 0.13 : 0); set(r, (-0.72 + up) * h, -0.12 * h, (-0.6 + up) * h); s.lean = 0.1 * h; s.nod = 0.12 * h + max(0, up); s.twist = 0.16 * h; }
  else if (m === 'pick') { const d = bump(k * 1.05) ** 0.7, up = k > 0.55; s.crouch = d; s.lean = 0.62 * d; s.nod = 0.25 * d; set(r, (up ? -0.95 : -0.75) * h, 0.02, (up ? -0.9 : -0.1) * h); set(l, -0.35 * d, 0.2 * d, -0.9 * d); }
  else if (m === 'give') { const o = bump(k); set(r, -0.95 * o, 0.05, -0.55 * h, -0.1); set(l, -0.6 * h, 0.05, -1 * h, -0.15); s.lean = 0.1 * o; s.nod = 0.15 * o; }
  else if (m === 'talk') {
    const b = sin(t * 7) * 0.12;
    if (n % 4 === 0) { set(r, (-0.45 + b) * h, 0.28 * h, -1.05 * h, 0.35 * h); set(l, (-0.45 + b) * h, 0.28 * h, -1.05 * h, 0.35 * h); }
    else if (n % 4 === 1) { set(r, (-0.6 + b) * h, 0.2 * h, (-1.25 - b) * h, 0.2 * h); s.twist = 0.08 * h; }
    else if (n % 4 === 2) { set(l, (-0.55 - b) * h, 0.15 * h, (-1.2 + b) * h); set(r, -0.2 * h, 0.1, -0.6 * h); s.twist = -0.08 * h; }
    else { set(r, (-0.7 + b) * h, 0.05, -1.35 * h, -0.25 * h); set(l, (-0.5 - b) * h, 0.05, -1.3 * h, -0.35 * h); }
    s.nod = 0.05 + max(0, sin(t * 6)) * 0.09; s.roll = sin(t * 2.4 + n) * 0.06;
  } else if (m === 'think') { set(r, -0.75 * h, -0.1 * h, -2.1 * h, -0.35 * h); set(l, -0.45 * h, -0.05, -1.5 * h, -0.9 * h); s.roll = 0.13 * h; s.nod = -0.1 * h; s.look = 0.3 * h; }
  else if (m === 'clap') { const c = abs(sin(t * 11)) * 0.32; for (const a of s.arms) set(a, -0.75 * h, (0.02 + c) * h, -1.05 * h, -0.3 * h); s.nod = 0.06 * h; }
  else if (m === 'eat') { const b = (0.5 + 0.5 * sin(t * 6.5)) * h; set(r, -0.6 * h - 0.3 * b, 0, -1.2 * h - 0.95 * b, -0.3 * h); set(l, -0.5 * h, 0.03, -1.35 * h, -0.4 * h); s.nod = 0.14 * b; }
  else if (m === 'nod') s.nod = max(0, sin(t * 12)) * 0.24 * h; else if (m === 'no') { s.look = sin(t * 11) * 0.36 * h; set(r, -0.5 * h, 0.1, -1.2 * h, sin(t * 11) * 0.3 * h); }
  else if (m === 'point') { set(r, -1.45 * h, 0.12 * h, -0.05); s.twist = 0.12 * h; s.nod = -0.04; } else if (m === 'throw') { const a = k < 0.45 ? k / 0.45 : 1 - (k - 0.45) / 0.2; set(r, k < 0.45 ? 0.5 * a - 2.4 * a : -2 + min(1, (k - 0.45) / 0.2) * 1.5, 0.15, k < 0.45 ? -1.4 * a : -0.15); set(l, -0.7 * h, 0.15, -0.4 * h); s.twist = k < 0.45 ? -0.35 * a : 0.3 * h; s.lean = k < 0.45 ? -0.08 : 0.18 * h; }
  else if (m === 'dig') { const d = 0.5 + 0.5 * sin(t * 6.3); s.lean = (0.28 + 0.24 * d) * h; s.crouch = 0.35 * d * h; set(r, (-0.7 - 0.3 * d) * h, 0, (-0.75 + 0.45 * d) * h, -0.3 * h); set(l, (-0.45 - 0.3 * d) * h, 0, (-1 + 0.45 * d) * h, -0.35 * h); s.nod = 0.2 * h; }
  else if (m === 'type') { set(r, -0.5 * h, 0, (-1.05 + sin(t * 17) * 0.09) * h, -0.15 * h); set(l, -0.5 * h, 0, (-1.05 + sin(t * 17 + 2) * 0.09) * h, -0.15 * h); s.nod = 0.2 * h; s.look = sin(t * 1.4) * 0.1; }
  else if (m === 'stir') { set(r, (-0.62 + sin(t * 7) * 0.14) * h, 0.03, -0.95 * h, (-0.2 + sin(t * 7 + 1.6) * 0.22) * h); set(l, -0.5 * h, 0.1 * h, -1 * h, -0.25 * h); s.nod = 0.24 * h; s.lean = 0.05 * h; }
  else if (m === 'wipe') { set(r, -0.78 * h, sin(t * 4.5) * 0.28 * h, -0.5 * h, sin(t * 4.5) * 0.2 * h); set(l, -0.35 * h, 0.12, -0.6 * h); s.lean = 0.13 * h; s.nod = 0.18 * h; s.twist = sin(t * 4.5) * 0.09 * h; }
  else if (m === 'wash') { set(r, -0.6 * h, 0, (-0.9 + sin(t * 12) * 0.13) * h, -0.4 * h); set(l, -0.6 * h, 0, (-0.9 - sin(t * 12) * 0.13) * h, -0.4 * h); s.nod = 0.2 * h; s.lean = 0.07 * h; }
  else if (m === 'shrug') { for (const a of s.arms) set(a, -0.25 * h, 0.35 * h, -1.3 * h, 0.6 * h); s.roll = 0.16 * h; } else if (m === 'cheer') for (const a of s.arms) set(a, 0, (2.5 + sin(t * 14) * 0.2) * h, -0.1, 0.25 * h);
}
/** What the body does when somebody says or does this. */
export function motion(words: string): Move | null {
  const w = words.toLowerCase(), has = (r: RegExp) => r.test(w);
  if (has(/shake hands|nice to meet|deal/)) return 'shake'; if (has(/\b(throw|shoot|snowball)\b/)) return 'throw'; if (has(/\b(dig|sow|plant)\b/)) return 'dig'; if (has(/\b(pick|collect|harvest|gather|tidy|catch|milk|find|take a|take the)\b/)) return has(/take the (bus|train|metro|plane|lift)/) ? null : 'pick';
  if (has(/\b(eat|taste|drink|roast|cocoa|pizza|marshmallow)\b/)) return 'eat'; if (has(/\b(buy|pay|give|feed|donate|share|lend|here it is|bring|put)\b/)) return 'give'; if (has(/\b(pet|stroke|wash|brush|water)\b/)) return 'wash'; if (has(/\b(cook|mix|stir|bake)\b/)) return 'stir'; if (has(/\b(read|write|sign|type)\b/)) return 'type'; if (has(/\b(bye|hello|say hi|wave)\b/)) return 'wave';
  if (has(/^(no|not|never)\b/)) return 'no'; if (has(/^(yes|okay|sure|of course|i will|i help|thank)/)) return 'nod'; if (has(/\b(look|where|show me)\b/)) return 'point'; if (has(/^(why|how|what|who|think|maybe)\b|\?$/)) return 'think'; return null;
}
