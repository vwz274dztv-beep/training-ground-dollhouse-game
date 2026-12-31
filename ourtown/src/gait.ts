// How somebody walks along with you: feet that match the ground, soft turns, never through a wall and never through you.
import { near, step } from './world/streets.ts';
import type { Town } from './world/town.ts';

export class Gait {
  x = 0; z = 0; ry = 0; /** How fast the feet really go. */ v = 0; /** How far they went, for the legs. */ way = 0; /** Where in a step the legs are. */ step = 0; walking = false; private vx = 0; private vz = 0; private tx = 0; private tz = 0; private ax = 0; private az = 0; private stuck = 0; private hx = NaN; private hz = NaN;
  put(x: number, z: number, ry = 0) { this.x = x; this.z = z; this.ry = ry; this.v = this.vx = this.vz = this.ax = this.az = this.stuck = 0; this.tx = this.tz = NaN; this.walking = false; }
  /** Towards a place that may move itself. `me` is the one you never walk through. True when it had to be put there. */
  go(t: Town, tx: number, tz: number, dt: number, o: { max: number; look: number; me: { x: number; z: number }; room: number; /** Runs beside you, at your own speed, and not after you. */ beside?: boolean }): boolean {
    let dx = tx - this.x, dz = tz - this.z, d = Math.hypot(dx, dz); if (d > 9 || (!this.x && !this.z)) { const [x, z] = near(t, tx, tz); this.put(x, z, o.look); return true; }
    if (dt <= 0) return false;
    // How fast the place itself goes, softly: that is how fast somebody beside you has to go.
    if (o.beside) { const a = (tx - this.tx) / dt, b = (tz - this.tz) / dt, ok = Math.hypot(a, b) < 16, k = 1 - Math.exp(-dt * (Math.hypot(a, b) < Math.hypot(this.ax, this.az) ? 30 : 6)); this.ax += ((ok ? a : 0) - this.ax) * k; this.az += ((ok ? b : 0) - this.az) * k; this.tx = tx; this.tz = tz; }
    const still = Math.hypot(this.ax, this.az) < 0.1;
    // Start late and stop softly: nobody trips on the spot.
    if (!this.walking && d > 0.55 && !(Math.hypot(tx - this.hx, tz - this.hz) < 0.25)) { this.walking = true; this.hx = NaN; } else if (this.walking && d < (o.beside && still ? 0.2 : 0.12) && this.v < 0.6) this.walking = false;
    // In the way? Around you, not through you.
    const mx = o.me.x - this.x, mz = o.me.z - this.z, m = Math.hypot(mx, mz) || 1, along = (mx * dx + mz * dz) / (d || 1); if (along > 0 && along < d && m < o.room * 2.2) { const off = (mx * dz - mz * dx) / (d || 1); if (Math.abs(off) < o.room) { const s = off >= 0 ? 1 : -1, k = (o.room - Math.abs(off)) * 2.4; const nx = -dz / d, nz = dx / d; dx += nx * s * k; dz += nz * s * k; d = Math.hypot(dx, dz) || 1; } }
    const lead = o.beside && this.walking, near_ = d * (o.beside && !still ? 2.8 : 4.2); let wx = 0, wz = 0; if (this.walking) { wx = (d ? dx / d : 0) * near_ + (lead ? this.ax : 0); wz = (d ? dz / d : 0) * near_ + (lead ? this.az : 0); const w = Math.hypot(wx, wz); if (w > o.max) { wx *= o.max / w; wz *= o.max / w; } }
    const k = 1 - Math.exp(-dt * (o.beside ? (still ? 14 : 7) : 9)); this.vx += (wx - this.vx) * k; this.vz += (wz - this.vz) * k;
    const [x, z] = step(t, this.x, this.z, this.vx * dt, this.vz * dt), gone = Math.hypot(x - this.x, z - this.z); this.x = x; this.z = z; this.way += gone; this.v += (gone / dt - this.v) * Math.min(1, dt * 10);
    // A post or a wall just there? Then right next to it is good enough, until you go on.
    if (o.beside && still && this.walking && d < 1.5) { this.stuck = this.v < 0.8 && d > 0.2 ? this.stuck + dt : 0; if (this.stuck > 0.5) { this.walking = false; this.hx = tx; this.hz = tz; this.stuck = 0; } }
    // Behind a wall for a while? Then it found its own way around.
    else if (o.beside) { this.stuck = this.walking && d > 1.5 && this.v < 0.3 ? this.stuck + dt : 0; if (this.stuck > 1.2) { const [a, b] = near(t, tx, tz); this.put(a, b, o.look); return true; } }
    const q = Math.hypot(o.me.x - this.x, o.me.z - this.z) || 1; const own = o.room * (o.beside ? 1 : 0.8); if (q < own) { const e = own - q; [this.x, this.z] = step(t, this.x, this.z, ((this.x - o.me.x) / q) * e, ((this.z - o.me.z) / q) * e); }
    const to = this.v > 0.5 ? Math.atan2(this.vx, this.vz) : o.look; let turn = to - this.ry; turn = Math.atan2(Math.sin(turn), Math.cos(turn)); this.ry += turn * (1 - Math.exp(-dt * (this.v > 0.5 ? 9 : 3.5)));
    return false;
  }
}
