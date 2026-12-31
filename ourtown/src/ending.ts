// The evening at the campfire. The neighbours come one after the other, and the child only has to listen.
import { Group, Mesh, MeshBasicMaterial, SphereGeometry } from 'three';
import { DRESS, type Walk } from './walk.ts';
import { LOOKS } from './fame.ts';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { drawn } from './three/models.ts';
import { flame } from './three/places.ts';
import { Person, type Dress } from './three/person.ts';
import { button, el, ICON, wide } from './ui.ts';
import { PEOPLE } from './world/choices.ts';
import { BEST, close, tonight, type From, type Guest } from './world/ending.ts';
import { CARDS } from './world/fate.ts';
import { FUN } from './world/streets.ts';

const [X, Z] = FUN.fire; export const NANA: Dress = { skin: '#f0c39a', hair: '#e8e4ee', style: 'bob', top: '#3fae7a', legs: '#4b3a86' }; const BO: Dress = { skin: '#e0a272', hair: '#c25b2d', style: 'bun', top: '#ff9d2e', legs: '#3a55b8', hat: 'hard' };
const TOWN: Record<'mayor' | 'police', Dress> = { mayor: { skin: '#a86b43', hair: '#e8e4ee', style: 'curly', top: '#e4603f', legs: '#2d2350' }, police: { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#3a55b8', legs: '#1d2350', hat: 'police' } };
const RIO: Dress = { skin: '#8a5636', hair: '#ff4fa3', style: 'spiky', top: '#2d2350', legs: '#4b3a86' };
const look = (id: string, f: From): Dress => id === 'secret' ? RIO : 'folk' in f ? DRESS[f.folk] : 'person' in f ? (PEOPLE[f.person].dress as Dress) : 'card' in f ? CARDS[f.card].d : 'doubter' in f ? LOOKS[f.doubter] : TOWN[f.town];
/** Shines by itself, also in the dark. */
export const GLOW = new MeshBasicMaterial({ vertexColors: true }), glow = (m: Mesh) => { m.material = GLOW; m.castShadow = m.receiveShadow = false; return m; };
export const lantern = () => drawn('skylight', (k) => { k.tube(0, 0, 0, 0.15, 0.34, '#ffb347', { r2: 0.2, glow: 1.5 }).tube(0, 0, 0.33, 0.2, 0.05, '#ff8a3d', { r2: 0.12, glow: 1.3 }).tube(0, 0, -0.03, 0.1, 0.04, '#8a5636'); });

interface One { a: Person; p: Puppet; at: [number, number]; here: boolean }
export class Ending {
  group = new Group(); on = false; private cast: One[] = []; private lights: { g: Mesh | Group; wait: number; x: number; z: number; t: number }[] = []; private leaveIt = button(ICON.close, 'Leave the fire', () => { this.g.go('walk'); }, 'scenes'); private stars = new Group(); private best = ''; private fire = glow(flame() as Mesh); private clock = 0;
  constructor(private g: Play, private w: Walk) {
    this.leaveIt.hidden = true; g.layer.append(this.leaveIt); this.group.visible = false; const s = new SphereGeometry(0.11, 5, 4), m = new MeshBasicMaterial({ color: '#fff6d8' });
    for (let i = 0; i < 46; i++) { const q = new Mesh(s, m); q.position.set(X - 34 + ((i * 11.3) % 68), 9.5 + ((i * 5.7) % 15), Z - 42); this.stars.add(q); } this.group.add(this.stars); this.fire.scale.set(1.12, 1.2, 1.12); this.fire.position.set(X, 0.05, Z); this.group.add(this.fire);
  }
  view() { const tall = this.g.stage.h > this.g.stage.w; return { x: X, y: this.lights.length ? 2.5 : 1.75, z: Z - 0.6, w: tall ? 7.6 : 9.4, h: this.lights.length ? 7.4 : 5.9, pitch: 0.2 }; }
  /** Where somebody stands: a half circle behind the fire. The child sits at the left end of it. */
  private seat(i: number, n: number): [number, number] { const a = -1.12 + (i / Math.max(1, n - 1)) * 2.44; return [X + Math.sin(a) * 3.35, Z + 0.1 - Math.cos(a) * 2.4]; }
  private bring(d: Dress, i: number, n: number, now = false) {
    const at = this.seat(i, n), a = new Person(d), p = new Puppet(a), o: One = { a, p, at, here: now }; p.to(now ? at[0] : X + (at[0] - X) * 2.2 + (i % 2 ? 1 : -1), -0.1, now ? at[1] : Z - 8.5, 0, true); this.group.add(a); this.cast.push(o); return o;
  }

  start() {
    const g = this.g, w = this.w; if (g.visiting) return; g.go('walk'); const list = tonight(g.t), n = list.length + 2;
    this.on = true; this.best = ''; this.group.visible = true; this.leaveIt.hidden = false; g.layer.classList.add('scene'); g.bubble.hide(); w.x = X - 2; w.z = Z + 0.1; g.folk.me.p.to(w.x, -0.02, w.z, 0.95, true); g.folk.me.a.pose = 'sit'; g.frameView(true); w.lands.air(true); sfx.tune();
    const nana = this.bring(NANA, 0, n, true), bo = this.bring(BO, n - 1, n, true); nana.a.pose = 'wave';
    this.after(1.4, () => { nana.a.pose = 'stand'; this.say(nana, 'Nana Plum', 'There you are! Sit down, my dear. The fire is warm, and somebody wants to see you.', [['Who is it?', () => this.next(list, 0, n, nana, bo)]]); });
  }
  private after(t: number, f: () => void) { this.g.later(t, () => { if (this.on) f(); }); }
  private say(o: One, who: string, words: string, r: [string, () => void][]) { this.g.bubble.show(this.g.head(o.a, 2.05), words, { who, choices: r.map(([a, f], i) => wide(a, () => { sfx.lift(); this.g.bubble.hide(); f(); }, i ? '' : 'sun')) }); }
  private next(list: Guest[], i: number, n: number, nana: One, bo: One) {
    const q = list[i]; if (!q) { this.after(0.5, () => this.say(bo, 'Bo', 'And I remember an empty piece of land, and somebody who asked: what do I do now?', [['That was me!', () => this.ask(nana)]])); return; }
    const o = this.bring(look(q.id, q.from), i + 1, n), on = () => { o.a.pose = 'stand'; this.next(list, i + 1, n, nana, bo); }; sfx.count(i + 1);
    this.after(2.3, () => { o.a.pose = q.kind === 'good' ? 'wave' : 'stand'; this.say(o, q.name, q.line, q.kind === 'good'
      ? [[['I am so glad!', 'You did that!', 'Thank you for coming'][i % 3], () => { o.p.jump(4); o.p.boing(4); sfx.giggle(); this.after(0.9, on); }]]
      : [['I am sorry', () => this.say(o, q.name, 'Thank you. That is a big word, and it is never too late for it.', [['Sit with us', on]])], ['I learnt from it', () => this.say(o, q.name, 'So did I. People who never make a mistake have not tried much.', [['Sit with us', on]])]]); });
  }
  private ask(nana: One) {
    const end = (words: string) => this.say(nana, 'Nana Plum', words, [['Look, lights!', () => this.fly()]]);
    this.after(0.6, () => this.say(nana, 'Nana Plum', 'Now I ask you. What was the best part of your story?', [...BEST.map((b): [string, () => void] => [b.say, () => { this.best = b.say; end(b.reply); }]), ['I do not know yet', () => end('Then the best part is still to come. How exciting!')]]));
  }
  /** One light for everybody who came, and some for those who will come. */
  private fly() {
    sfx.cheer(); for (const o of this.cast) { o.a.pose = 'up'; o.p.jump(4); } this.g.folk.me.a.pose = 'up';
    for (let i = 0; i < 16; i++) { const g = glow(lantern()); g.visible = false; this.group.add(g); this.lights.push({ g, wait: i * 0.28, x: X - 4.2 + ((i * 2.63) % 8.4), z: Z - 1 - (i % 4) * 1.3, t: 0 }); }
    this.after(2.6, () => { for (const o of this.cast) o.a.pose = 'stand'; this.g.folk.me.a.pose = 'sit'; }); this.after(6.5, () => this.end());
  }
  private end() {
    const g = this.g, photo = this.photo(), first = close(g.t), page = el('page chapters theend'), sheet = el('sheet');
    page.append(sheet); g.money(first); g.keep(true); if (first) sfx.cheer();
    sheet.append(el('num', 'This book is full'), el('', `The story of ${g.player.name}`, 'h1'), photo, el('', `${this.best ? `The best part: ${this.best.toLowerCase()}. ` : ''}But the town is still here tomorrow, and so are we.`, 'h2'), wide('Tomorrow is a new day', () => { page.remove(); g.go('walk'); }, 'sun'));
    g.layer.append(page);
  }
  /** Everybody in one picture, taken from where the child looks. */
  private photo() { const s = this.g.stage, c = document.createElement('canvas'), q = c.getContext('2d')!; s.frame(0); const d = s.renderer.domElement, w = d.width, h = Math.min(d.height, w * 0.6); c.width = 900; c.height = Math.round((900 * h) / w); q.drawImage(d, 0, (d.height - h) * 0.5, w, h, 0, 0, c.width, c.height); c.className = 'group'; return c; }

  tick(dt: number) {
    const { a, p } = this.g.folk.me; a.walking = false; p.to(this.w.x, -0.02, this.w.z, 0.95); if (a.pose !== 'up') a.pose = 'sit'; this.clock += dt; this.fire.rotation.y += dt * 2; this.fire.scale.y = 1.2 + Math.sin(this.clock * 11) * 0.14;
    for (const o of this.cast) {
      const [x, z] = o.at, dx = x - o.p.x, dz = z - o.p.z, d = Math.hypot(dx, dz), s = Math.min(d, 3.7 * dt); o.a.walking = d > 0.05; if (!o.a.walking) o.here = true;
      const face = o.here ? Math.atan2(this.w.x + 1.6 - x, this.w.z + 1.6 - z) : Math.atan2(dx, dz); o.p.to(o.p.x + (d ? (dx / d) * s : 0), -0.1, o.p.z + (d ? (dz / d) * s : 0), face); o.p.tick(dt); o.a.tick(dt);
    }
    for (const l of this.lights) { if ((l.wait -= dt) > 0) continue; l.t += dt; l.g.visible = true; l.g.position.set(l.x + Math.sin(l.t * 0.8 + l.x) * 0.35, 1.5 + l.t * 0.62, l.z); }
  }
  leave() {
    if (!this.on) return; this.on = false; this.group.visible = false; this.leaveIt.hidden = true; this.g.layer.classList.remove('scene'); this.g.bubble.hide(); this.g.folk.me.a.pose = 'stand'; for (const o of this.cast) this.group.remove(o.a); for (const l of this.lights) this.group.remove(l.g); this.cast = []; this.lights = []; [this.w.x, this.w.z] = [X, Z + 3.1]; this.w.lands.air(true);
  }
}
