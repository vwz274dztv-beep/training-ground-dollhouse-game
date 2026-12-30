import { Container, Graphics, GraphicsContext, Text } from 'pixi.js';
import { C } from '../art/ink.ts';

/** Little stars and floating numbers, made once and used again and again. */
export class Sparkles extends Container {
  private bits: { g: Graphics; vx: number; vy: number; life: number; max: number }[] = [];
  private nums: { t: Text; life: number; y: number }[] = [];
  private next = 0;

  constructor() {
    super();
    const star = (c: number) => new GraphicsContext().star(0, 0, 4, 15, 5).fill(c).stroke({ width: 3, color: C.ink, join: 'round' });
    const looks = [C.sun, C.coral, C.white, C.pink].map(star);
    for (let i = 0; i < 64; i++) {
      const g = new Graphics(looks[i % 4]);
      g.visible = false;
      this.addChild(g);
      this.bits.push({ g, vx: 0, vy: 0, life: 0, max: 1 });
    }
    for (let i = 0; i <= 7; i++) {
      const t = new Text({
        text: String(i),
        style: { fontFamily: ['ui-rounded', 'Arial Rounded MT Bold', 'sans-serif'], fontWeight: '900', fontSize: 92, fill: C.sun, stroke: { color: C.ink, width: 14, join: 'round' } },
      });
      t.anchor.set(0.5);
      t.visible = false;
      this.addChild(t);
      this.nums.push({ t, life: 0, y: 0 });
    }
  }

  burst(x: number, y: number, count = 8, power = 260) {
    for (let i = 0; i < count; i++) {
      const b = this.bits[this.next++ % this.bits.length];
      const a = Math.random() * Math.PI * 2;
      const v = power * (0.4 + Math.random() * 0.6);
      b.vx = Math.cos(a) * v; b.vy = Math.sin(a) * v - power * 0.5;
      b.life = b.max = 0.5 + Math.random() * 0.4;
      b.g.position.set(x, y);
      b.g.visible = true;
    }
  }

  number(n: number, x: number, y: number) {
    const o = this.nums[n];
    if (!o) return;
    o.life = 0.9; o.y = y;
    o.t.position.set(x, y);
    o.t.visible = true;
  }

  update(dt: number) {
    for (const b of this.bits) if (b.life > 0) {
      b.life -= dt;
      b.vy += 620 * dt;
      b.g.x += b.vx * dt; b.g.y += b.vy * dt;
      b.g.rotation += dt * 5;
      b.g.scale.set(Math.max(0, b.life / b.max) * 1.2);
      b.g.visible = b.life > 0;
    }
    for (const n of this.nums) if (n.life > 0) {
      n.life -= dt;
      const age = 0.9 - n.life;
      n.t.y = n.y - Math.min(1, age * 5) * 50;
      n.t.scale.set(Math.min(1, age * 7));
      n.t.alpha = Math.min(1, Math.max(0, n.life * 5));
      n.t.visible = n.life > 0;
    }
  }
}
