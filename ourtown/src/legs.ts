// How legs really work: a paw stays where it stands, the body goes on over it, then the leg bends, lifts and reaches forward.
// Only numbers here, no drawing.
export type Way = 'four' | 'plod' | 'hop' | 'two';
/** One paw below its own hip: how far in front (+) or behind, how high above the ground, and whether it stands. */
export interface Foot { z: number; y: number; down: boolean }
/** Hind left, hind right, front left, front right: when in the round each paw comes down. */
const WALK = [0, 0.5, 0.25, 0.75], TROT = [0, 0.5, 0.5, 1], RUN = [0, 0.14, 0.5, 0.64], HOP = [0, 0, 0.62, 0.68], TWO = [0, 0.5, 0, 0];
const mix = (a: number, b: number, k: number) => a + (b - a) * k, clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x)), soft = (x: number) => { const q = clamp(x); return q * q * (3 - 2 * q); };

export class Legs {
  /** Where in the round the legs are, 0 to 1. */ round = 0;
  /** 0 walks, 1 trots, 2 gallops. */ gait = 0;
  /** 0 stands, 1 moves. */ on = 0;
  /** How the body goes with it: up, nose down (+), and from side to side. */ up = 0; pitch = 0; roll = 0;
  /** Which part of the round a paw is on the ground, how far it reaches, and how many rounds in a second. */ hold = 0.64; reach = 0; beat = 0;
  readonly feet: Foot[] = [0, 1, 2, 3].map(() => ({ z: 0, y: 0, down: true }));
  /** `leg` is how long the legs are, in metres. */
  readonly leg: number; readonly way: Way;
  constructor(leg: number, way: Way = 'four') { this.leg = leg; this.way = way; }
  tick(dt: number, v: number) {
    if (dt <= 0) return this; const { leg: l, way } = this, u = v / Math.sqrt(9.8 * l), ease = (k: number) => 1 - Math.exp(-dt * k);
    this.on += ((v > 0.12 ? 1 : 0) - this.on) * ease(v > 0.12 ? 14 : 9); if (this.on < 0.004) { this.on = 0; }
    // Long legs still walk where short ones already have to run. The change comes softly, and not back and forth.
    const want = way !== 'four' ? 0 : u > (this.gait > 1.5 ? 1.35 : 1.6) ? 2 : u > (this.gait > 0.5 ? 0.65 : 0.8) ? 1 : 0; this.gait += clamp(want - this.gait, -dt * 5, dt * 5);
    const fast = clamp(u / 2), run = clamp(this.gait - 1), trot = clamp(this.gait);
    this.reach = l * (way === 'hop' ? 0.45 + 0.25 * fast : 0.3 + 0.26 * fast);
    // While a paw stands, the ground goes by exactly as far as the leg swings. So nothing ever slides.
    let hold = way === 'hop' ? 0.36 : way === 'two' ? mix(0.62, 0.36, soft((u - 0.7) / 0.9)) : way === 'plod' ? mix(0.7, 0.55, fast) : mix(mix(0.64, 0.46, trot), 0.3, run), beat = (v * hold) / (2 * this.reach);
    const most = way === 'hop' ? 3.1 : 5.2; if (beat > most) { hold = (2 * this.reach * most) / v; beat = most; } this.hold = hold; this.beat = beat; this.round = (this.round + beat * dt) % 1;
    const at = way === 'hop' ? HOP : way === 'two' ? TWO : WALK.map((w, i) => mix(mix(w, TROT[i], trot), RUN[i], run)), lift = l * (way === 'hop' ? 0.42 : mix(0.2, 0.42, fast));
    this.feet.forEach((f, i) => { const p = (this.round - at[i] + 2) % 1, down = p < hold, q = clamp((p - hold) / (1 - hold)); f.down = down || !this.on; f.z = (down ? this.reach * (1 - (2 * p) / hold) : this.reach * (2 * soft(q) - 1)) * this.on; f.y = down ? 0 : Math.sin(Math.PI * Math.pow(q, 0.8)) * lift * this.on; });
    // The body: a walk sways, a trot bounces twice in a round, a gallop rocks once, a hop flies.
    const w = this.round * Math.PI * 2, air = beat ? (1 - hold) / beat : 0;
    if (way === 'hop') { const p = (this.round - hold + 1) % 1, fly = p < 1 - hold, q = p / (1 - hold), high = clamp(2.2 * air * air, 0.05, l * 0.5 + 0.12); this.up = (fly ? 4 * q * (1 - q) * high : -Math.sin(((p - 1 + hold) / hold) * Math.PI) * l * 0.16) * this.on; this.pitch = (fly ? (q - 0.45) * 0.42 : 0.23 - ((p - 1 + hold) / hold) * 0.42) * this.on; this.roll = 0; return this; }
    const bounce = way === 'two' ? l * mix(0.05, 0.1, fast) : l * mix(0.025, 0.07, trot) + clamp(0.5 * air * air, 0, l * 0.12) * run;
    this.up = (-l * mix(0.04, 0.12, fast) + bounce * mix(Math.cos(w * 2 - Math.PI * 2 * hold), Math.sin(w - 0.6) * 1.5, run)) * this.on;
    this.pitch = (mix(Math.sin(w * 2) * 0.012, 0, trot) + Math.sin(w + 0.4) * 0.1 * run) * this.on; this.roll = Math.cos(w) * (way === 'two' ? 0.09 : mix(0.03, 0.012, trot) * (1 - run)) * this.on;
    return this;
  }
}
/** A leg of two equal parts from the hip to a paw `z` in front and `y` up (down is less than 0). How far the thigh and then the shin turn; `knee` 1 points forward, -1 back. */
export function bend(z: number, y: number, long: number, knee: 1 | -1): [thigh: number, shin: number] {
  const d = clamp(Math.hypot(z, y), long * 0.35, long * 0.9995), open = Math.acos(d / long), to = Math.atan2(-z, -y); return [to - knee * open, knee * 2 * open];
}
