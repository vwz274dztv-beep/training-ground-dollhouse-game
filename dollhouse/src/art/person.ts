import { Container, Graphics } from 'pixi.js';
import type { Look, Shirt } from '../world/world.ts';
import { C, blob, box, curve, deep, line, oval, poly } from './ink.ts';

const BASE: Record<Shirt, number> = { training: C.teal, seven: C.white, star: C.violet, heart: C.pink, bolt: C.blue, stripes: C.sun, rainbow: C.white, flower: 0x6fce5b, apron: C.white };

export function shirt(g: Graphics, s: Shirt, cx: number, top: number) {
  const p = (x: number, y: number): [number, number] => [cx + x, top + y];
  const at = (pts: [number, number][]) => pts.map(([x, y]) => p(x, y));
  const c = BASE[s];
  poly(g, at([[-24, 0], [24, 0], [50, 12], [43, 46], [46, 108], [-46, 108], [-43, 46], [-50, 12]]), c);
  const bar = (y: number, h: number, col: number) => g.poly(at([[-41, y], [41, y], [42, y + h], [-42, y + h]]).flat()).fill(col);
  if (s === 'training') { bar(56, 9, C.sun); bar(74, 9, C.sun); }
  if (s === 'seven') line(g, at([[-15, 40], [16, 40], [-4, 88]]), 12);
  if (s === 'stripes') for (const y of [30, 54, 78]) bar(y, 12, C.coral);
  if (s === 'rainbow') [C.red, 0xff9d3b, C.sun, 0x6fce5b, C.blue, C.violet].forEach((k, i) => bar(30 + i * 11, 11, k));
  if (s === 'apron') {
    poly(g, at([[-24, 34], [24, 34], [38, 106], [-38, 106]]), C.coral);
    line(g, at([[-20, 34], [-14, 4]]), 5, C.coral); line(g, at([[20, 34], [14, 4]]), 5, C.coral);
    line(g, at([[-16, 74], [-16, 90], [16, 90], [16, 74]]), 4, C.cream);
  }
  if (s === 'star') g.star(cx, top + 62, 5, 26, 12).fill(C.sun);
  if (s === 'bolt') g.poly(at([[8, 30], [-18, 66], [-2, 66], [-9, 96], [19, 56], [3, 56]]).flat()).fill(C.sun);
  if (s === 'heart') blob(g, at([[0, 46], [16, 36], [27, 52], [0, 86], [-27, 52], [-16, 36]]), C.red, { line: 0 });
  if (s === 'flower') { for (let i = 0; i < 5; i++) g.circle(cx + Math.cos(i * 1.257) * 15, top + 62 + Math.sin(i * 1.257) * 15, 10).fill(C.white); g.circle(cx, top + 62, 9).fill(C.sun); }
  g.poly(at([[-44, 92], [44, 92], [46, 107], [-46, 107]]).flat()).fill({ color: deep(c, 0.5), alpha: 0.16 });
  curve(g, p(-20, 1), p(0, 20), p(20, 1), 6, deep(c, 0.75));
}

type P = [number, number];
function hairBack(g: Graphics, l: Look) {
  const c = l.hairColor;
  if (l.hair === 'long') blob(g, [[-66, -30], [-46, -78], [0, -92], [46, -78], [66, -30], [76, 40], [62, 92], [28, 84], [-28, 84], [-62, 92], [-76, 40]], c);
  if (l.hair === 'bun') oval(g, 0, -92, 33, 30, c);
  if (l.hair === 'curls') for (const [x, y] of [[-66, 6], [66, 6], [-72, -28], [72, -28], [-56, -60], [56, -60], [-24, -84], [24, -84]] as P[]) oval(g, x, y, 28, 27, c);
}
function hairFront(g: Graphics, l: Look) {
  const c = l.hairColor;
  if (l.hair === 'tuft') blob(g, [[-63, -14], [-68, -50], [-44, -78], [-12, -74], [6, -98], [36, -86], [64, -60], [66, -12], [40, -40], [0, -34], [-40, -40]], c);
  else if (l.hair === 'spikes') poly(g, [[-64, -12], [-80, -48], [-54, -52], [-58, -88], [-28, -72], [-10, -108], [10, -74], [38, -98], [44, -66], [76, -70], [66, -14], [36, -38], [-36, -38]], c);
  else if (l.hair === 'curls') for (const [x, y] of [[-42, -50], [-14, -62], [16, -62], [43, -50]] as P[]) oval(g, x, y, 23, 20, c);
  else blob(g, [[-63, -6], [-66, -44], [-40, -74], [0, -80], [40, -74], [66, -44], [63, -6], [50, -34], [18, -42], [-14, -30], [-48, -30]], c);
}

/** Every person is made of parts so every bit can move. Feet are at 0,0. */
export class Person extends Container {
  private bodyParts = new Container();
  private top = new Graphics();
  private shorts = new Graphics();
  private arms = [new Graphics(), new Graphics()];
  private legs = [new Graphics(), new Graphics()];
  private knees = new Graphics();
  private head = new Container();
  private back = new Graphics();
  private face = new Graphics();
  private front = new Graphics();
  private pupils = new Graphics();
  private lids = new Graphics();
  private calm = new Graphics();
  private wide = new Graphics();
  private time = Math.random() * 9;
  private blink = 2;
  happy = 0;
  dance = false;
  carried = false;
  sitting = false;
  holding = false;

  constructor(look: Look) {
    super();
    this.legs.forEach((g, i) => g.position.set(i ? 20 : -20, -90));
    this.arms.forEach((g, i) => g.position.set(i ? 40 : -40, -178));
    this.pupils.circle(-23, 6, 8).circle(23, 6, 8).fill(C.ink).circle(-20, 3, 2.6).circle(26, 3, 2.6).fill(C.white);
    curve(this.calm, [-14, 30], [0, 44], [14, 30], 5);
    blob(this.wide, [[-18, 28], [0, 31], [18, 28], [11, 46], [0, 50], [-11, 46]], 0x8c2f3f, { line: 0 });
    this.wide.ellipse(0, 44, 8, 4).fill(C.pink);
    this.head.addChild(this.back, this.face, this.front, this.pupils, this.lids, this.calm, this.wide);
    this.head.position.set(0, -240);
    this.bodyParts.addChild(...this.legs, this.shorts, ...this.arms, this.top, this.head, this.knees);
    this.addChild(this.bodyParts);
    this.dress(look);
  }

  dress(l: Look) {
    for (const g of [this.top, this.shorts, ...this.arms, ...this.legs, this.knees, this.back, this.face, this.front, this.lids]) g.clear();
    this.legs.forEach((g, i) => {
      const o = i ? 1 : -1; // toes point outwards
      box(g, -13, -4, 26, 66, l.skin);
      box(g, -14, 38, 28, 26, C.cream);
      blob(g, [[-15 * o, 60], [12 * o, 58], [26 * o, 75], [25 * o, 90], [-17 * o, 90]], C.coral);
      line(g, [[-14 * o, 88], [23 * o, 88]], 5, C.white);
    });
    for (const o of [-1, 1]) {
      oval(this.knees, 23 * o, -62, 20, 18, l.skin);
      box(this.knees, 24 * o - 13, -48, 26, 34, C.cream);
      oval(this.knees, 27 * o, -11, 23, 13, C.coral);
    }
    poly(this.shorts, [[-42, -106], [42, -106], [47, -62], [5, -62], [0, -76], [-5, -62], [-47, -62]], l.shorts);
    for (const g of this.arms) {
      box(g, -10, 0, 20, 66, l.skin, { flat: true });
      oval(g, 0, 70, 14, 14, l.skin, { flat: true });
      box(g, -13, -4, 26, 30, BASE[l.shirt], { flat: true });
    }
    shirt(this.top, l.shirt, 0, -196);
    hairBack(this.back, l);
    const f = this.face;
    oval(f, -64, 4, 13, 15, l.skin, { flat: true });
    oval(f, 64, 4, 13, 15, l.skin, { flat: true });
    blob(f, [[-60, -10], [-57, 30], [-28, 56], [0, 60], [28, 56], [57, 30], [60, -10], [40, -56], [0, -68], [-40, -56]], l.skin);
    f.circle(-40, 28, 10).circle(40, 28, 10).fill({ color: 0xff6b6b, alpha: 0.32 });
    f.ellipse(-23, 5, 13, 15).ellipse(23, 5, 13, 15).fill(C.white);
    curve(f, [-5, 18], [0, 23], [5, 18], 4, deep(l.skin));
    hairFront(this.front, l);
    for (const o of [-23, 23]) {
      this.lids.ellipse(o, 5, 14, 16).fill(l.skin);
      curve(this.lids, [o - 11, 7], [o, 14], [o + 11, 7], 4, deep(l.skin, 0.5));
    }
  }

  /** Moves arms, legs and eyes. look is where the busiest finger is, in the same space. */
  live(dt: number, look: { x: number; y: number } | null) {
    this.time += dt;
    this.happy = Math.max(0, this.happy - dt);
    this.blink -= dt;
    if (this.blink < -0.13) this.blink = 1.8 + Math.random() * 3;
    this.lids.visible = this.blink < 0;
    const t = this.time;
    const party = this.dance && !this.carried;
    const glad = this.happy > 0 || this.carried || party;
    this.calm.visible = !glad;
    this.wide.visible = glad;
    const ease = 1 - Math.exp(-dt * 12);
    const to = (c: Container, r: number) => { c.rotation += (r - c.rotation) * ease; };
    const kick = this.carried ? Math.sin(t * 11) * 0.45 : party ? Math.sin(t * 8) * 0.18 : 0;
    const wave = Math.sin(t * 16) * 0.3;
    const beat = Math.sin(t * 8);
    to(this.legs[0], kick);
    to(this.legs[1], -kick);
    to(this.arms[0], this.carried ? 2.3 + kick : this.happy > 0 ? 2.5 + wave : party ? 1.5 + beat : 0.22 + Math.sin(t * 1.8) * 0.05);
    to(this.arms[1], this.holding ? -1.15 : this.carried ? -2.3 + kick : this.happy > 0 ? -2.5 + wave : party ? -1.5 + beat : -0.22 - Math.sin(t * 1.8) * 0.05);
    const sit = this.sitting && !this.carried;
    this.knees.visible = sit;
    this.legs[0].visible = this.legs[1].visible = !sit;
    this.bodyParts.y = (sit ? 8 : 0) - (party && !sit ? Math.abs(beat) * 12 : 0);
    this.head.y = -240 + Math.sin(t * 2.2) * 1.8 - (this.happy > 0 ? Math.abs(Math.sin(t * 9)) * 7 : 0);
    this.head.rotation = party ? beat * 0.12 : Math.sin(t * 1.1) * 0.025;
    let ex = 0, ey = 0;
    if (look) {
      const dx = look.x - this.x, dy = look.y - (this.y - 240), d = Math.hypot(dx, dy) || 1;
      ex = (dx / d) * 5; ey = (dy / d) * 5;
    }
    this.pupils.x += (ex - this.pupils.x) * ease;
    this.pupils.y += (ey - this.pupils.y) * ease;
  }

  /** Where a held or worn thing sits, in world space. */
  spot(at: 'hand' | 'head' | 'face') {
    const c = Math.cos(this.rotation), s = Math.sin(this.rotation), a = this.arms[1].rotation;
    const [hx, hy] = at === 'head' ? [0, -56] : [0, 24];
    const hr = this.head.rotation;
    const [x, y] = (at === 'hand'
      ? [40 - Math.sin(a) * 76, -178 + Math.cos(a) * 76 + 26]
      : [hx * Math.cos(hr) - hy * Math.sin(hr), this.head.y + hx * Math.sin(hr) + hy * Math.cos(hr)]);
    const sx = x * this.scale.x, sy = (y + this.bodyParts.y) * this.scale.y;
    return { x: this.x + sx * c - sy * s, y: this.y + sx * s + sy * c };
  }
}
