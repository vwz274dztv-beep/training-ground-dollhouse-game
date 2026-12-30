import { Container, Graphics } from 'pixi.js';
import { C, oval } from '../art/ink.ts';
import { Person } from '../art/person.ts';
import type { Look } from '../world/world.ts';
import { Puppet } from './puppet.ts';
import { Sparkles } from './sparkle.ts';

/** The child's own character on a little stage, behind the home and dress-up pages. */
export class Lobby extends Container {
  private bg = new Graphics();
  private stand = new Container();
  private person: Person;
  private p: Puppet;
  private sparkles = new Sparkles();
  /** On pages without the character only the background shows. */
  set inside(v: boolean) { this.stand.visible = !v; }
  constructor(look: Look) {
    super();
    const base = new Graphics();
    oval(base, 0, 16, 150, 38, 0x5a44c0, { line: 0, flat: true });
    oval(base, 0, 0, 150, 38, C.sun, { flat: true });
    oval(base, 0, -3, 118, 27, 0xffdc7a, { line: 0, flat: true });
    this.person = new Person(look);
    const holder = new Container();
    holder.addChild(this.person);
    this.p = new Puppet(holder);
    this.stand.addChild(base, holder, this.sparkles);
    this.addChild(this.bg, this.stand);
  }
  dress(l: Look) { this.person.dress(l); this.person.happy = 1.2; this.p.poke(1.3); this.sparkles.burst(0, -170, 12, 300); }
  hello() { this.person.happy = 1.4; this.p.hop(50); }

  layout(w: number, h: number) {
    const g = this.bg.clear();
    g.rect(0, 0, w, h).fill(0x7b61e0);
    for (let i = 0; i < 40; i++) {
      const x = ((i * 197) % 1000) / 1000 * w, y = ((i * 353) % 1000) / 1000 * h, r = 14 + (i * 7) % 26;
      if (i % 3) g.circle(x, y, r).fill({ color: 0xffffff, alpha: 0.06 }); else g.star(x, y, 5, r + 8, (r + 8) / 2).fill({ color: 0xffffff, alpha: 0.08 });
    }
    const wide = w > h;
    const s = wide ? Math.min(h / 560, (w * 0.29) / 310) : Math.min((h * 0.36) / 400, w / 420);
    this.stand.scale.set(s);
    this.stand.position.set(wide ? w * 0.165 : w / 2, wide ? h * 0.84 : h * 0.41);
  }
  update(dt: number) { this.p.update(dt); this.person.live(dt, null); this.sparkles.update(dt); }
}
