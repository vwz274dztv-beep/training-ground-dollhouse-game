import type { Container } from 'pixi.js';

/** Gives any drawing a springy body: it follows a finger, flies, lands, squashes and wobbles. */
export class Puppet {
  x = 0; y = 0;
  dragged = false;
  private tx = 0; private ty = 0;
  private fly: { x: number; y: number; t: number; dur: number; arc: number; fall: boolean; done?: () => void } | null = null;
  private squash = 0; private sv = 0;
  private rot = 0; private rv = 0;
  constructor(public node: Container) {}

  place(x: number, y: number) { this.x = this.tx = x; this.y = this.ty = y; this.fly = null; }
  follow(x: number, y: number) { this.fly = null; this.tx = x; this.ty = y; }
  poke(power = 1) { this.sv -= 5 * power; }
  wiggle(power = 1) { this.rv += 7 * power; }
  hop(h = 70, done?: () => void) { this.go(this.tx, this.ty, h, done); }
  get resting() { return !this.fly && !this.dragged; }

  /** Travel to a spot: straight falls speed up like real ones, other trips are an arc. */
  go(x: number, y: number, arc = 0, done?: () => void) {
    const d = Math.hypot(x - this.x, y - this.y);
    const fall = arc === 0;
    const dur = fall ? Math.min(0.5, 0.07 + Math.sqrt(d) * 0.017) : 0.34 + Math.min(0.3, d / 2600);
    this.tx = x; this.ty = y;
    this.fly = { x: this.x, y: this.y, t: 0, dur, arc, fall, done };
  }

  update(dt: number) {
    const ox = this.x;
    const f = this.fly;
    if (f) {
      f.t = Math.min(1, f.t + dt / f.dur);
      const k = f.fall ? f.t * f.t : f.t;
      this.x = f.x + (this.tx - f.x) * f.t;
      this.y = f.y + (this.ty - f.y) * k - f.arc * 4 * f.t * (1 - f.t);
      if (f.t === 1) { this.fly = null; this.poke(); f.done?.(); }
    } else {
      const e = 1 - Math.exp(-dt * 32);
      this.x += (this.tx - this.x) * e;
      this.y += (this.ty - this.y) * e;
    }
    const lean = this.dragged ? Math.max(-0.35, Math.min(0.35, (this.x - ox) / Math.max(dt, 0.001) / 3500)) : 0;
    this.sv += (-260 * this.squash - 15 * this.sv) * dt;
    this.squash += this.sv * dt;
    this.rv += (-200 * (this.rot - lean) - 13 * this.rv) * dt;
    this.rot += this.rv * dt;
    const s = Math.max(-0.35, Math.min(0.35, this.squash));
    const big = this.dragged ? 1.08 : 1;
    this.node.position.set(this.x, this.y);
    this.node.rotation = this.rot;
    this.node.scale.set((1 - s * 0.8) * big, (1 + s) * big);
  }
}
