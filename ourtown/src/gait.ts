// How somebody walks along with you: feet that match the ground, soft turns, never through a wall and never through you.
import { near, step } from './world/streets.ts';
import type { Town } from './world/town.ts';

export class Gait {
  x = 0; z = 0; ry = 0; /** How fast the feet really go. */ v = 0; /** How far they went, for the legs. */ way = 0; /** Where in a step the legs are. */ step = 0; walking = false; private vx = 0; private vz = 0;
  put(x: number, z: number, ry = 0) { this.x = x; this.z = z; this.ry = ry; this.v = this.vx = this.vz = 0; this.walking = false; }
  /** Towards a place that may move itself. `me` is the one you never walk through. True when it had to be put there. */
  go(t: Town, tx: number, tz: number, dt: number, o: { max: number; look: number; me: { x: number; z: number }; room: number }): boolean {
    let dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d > 9 || (!this.x && !this.z)) { const [x, z] = near(t, tx, tz); this.put(x, z, o.look); return true; }
    if (dt <= 0) return false;
    // Start late and stop softly: nobody trips on the spot.
    if (!this.walking && d > 0.55) this.walking = true; else if (this.walking && d < 0.12 && this.v < 0.6) this.walking = false;
    // In the way? Around you, not through you.
    const mx = o.me.x - this.x, mz = o.me.z - this.z, m = Math.hypot(mx, mz) || 1, along = (mx * dx + mz * dz) / (d || 1); if (along > 0 && along < d && m < o.room * 2.2) { const off = (mx * dz - mz * dx) / (d || 1); if (Math.abs(off) < o.room) { const s = off >= 0 ? 1 : -1, k = (o.room - Math.abs(off)) * 2.4; const nx = -dz / d, nz = dx / d; dx += nx * s * k; dz += nz * s * k; d = Math.hypot(dx, dz) || 1; } }
    const want = this.walking ? Math.min(o.max, d * 4.2) : 0, k = 1 - Math.exp(-dt * 9); this.vx += ((d ? dx / d : 0) * want - this.vx) * k; this.vz += ((d ? dz / d : 0) * want - this.vz) * k;
    const [x, z] = step(t, this.x, this.z, this.vx * dt, this.vz * dt), gone = Math.hypot(x - this.x, z - this.z); this.x = x; this.z = z; this.way += gone; this.v += (gone / dt - this.v) * Math.min(1, dt * 10);
    const q = Math.hypot(o.me.x - this.x, o.me.z - this.z) || 1; if (q < o.room * 0.8) { const e = o.room * 0.8 - q; [this.x, this.z] = step(t, this.x, this.z, ((this.x - o.me.x) / q) * e, ((this.z - o.me.z) / q) * e); }
    const to = this.v > 0.5 ? Math.atan2(this.vx, this.vz) : o.look; let turn = to - this.ry; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); this.ry += turn * (1 - Math.exp(-dt * (this.v > 0.5 ? 9 : 3.5)));
    return false;
  }
}
