// Behind the wheel: a car that gets faster, brakes, slides and jumps, with a dial, a horn, lights, an engine you hear and a battery to charge.
import { Smoke } from './smoke.ts';
import { cockpit, pipes } from './three/cars.ts';
import { CircleGeometry, Group, Mesh, MeshBasicMaterial, PlaneGeometry } from 'three';
import type { Play } from './play.ts';
import { engine, horn, screech, sfx, siren } from './sound/sound.ts';
import { el } from './ui.ts';
import type { Walk } from './walk.ts';
import { drive, kmh, lift, limit, onRoad, ranRed, type Wheel } from './world/country.ts';
import { CARS, isCar } from './world/goods.ts';
import { landAt, step } from './world/streets.ts';

const RUN = 5.2, RANGE = 1500;
export class Wheels {
  group = new Group(); q: Wheel = { v: 0, ry: 0, slip: 0 }; alt = 0; private vy = 0; private was = 0; private flew = 0; private on = false; private lights = false; battery = 1; private warned = false; private told = 0; private fast = 0; private clock = 0; private bump = 0;
  private box = el('dial'); private n = el('num', '0'); private lim = el('limit'); private bar = el('charge'); private lamp!: HTMLButtonElement;
  private beam = new Mesh(new CircleGeometry(4.4, 28).rotateX(-Math.PI / 2), new MeshBasicMaterial({ color: '#fff2b8', transparent: true, opacity: 0.4, depthWrite: false }));
  private marks: Mesh[] = []; private mark = 0; private smoke = new Smoke(44); private idle = 0; private old = 0; private drop = 0;
  constructor(private g: Play, private w: Walk) {
    const M = new PlaneGeometry(0.22, 0.75).rotateX(-Math.PI / 2); this.beam.visible = false; this.group.add(this.beam);
    for (let i = 0; i < 70; i++) { const m = new Mesh(M, new MeshBasicMaterial({ color: '#2a2630', transparent: true, opacity: 0, depthWrite: false })); m.visible = false; this.marks.push(m); this.group.add(m); }
    this.group.add(this.smoke.group);
    const b = (name: string, f: () => void) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'btn'; e.textContent = name; e.addEventListener('click', f); return e; }, row = el('keys'); this.lamp = b('Lights', () => { this.lights = !this.lights; this.lamp.classList.toggle('chosen', this.lights); sfx.lift(); });
    row.append(b('Horn', () => { horn(); this.w.worlds.beep(); }), this.lamp, b('Get out', () => { this.w.bag.stop(); })); const face = el('face'); face.append(this.n, el('unit', 'km/h')); const side = el('side'); side.append(this.lim, this.bar); const top = el('top'); top.append(face, side); this.box.append(top, row); this.box.hidden = true; g.layer.append(this.box);
  }
  get active() { return this.w.bag.driving && this.g.place === 'walk'; }
  /** How far ahead the camera looks, and how much more it sees. */
  get ahead() { const v = Math.max(0, this.q.v); return this.active ? { x: Math.sin(this.q.ry) * v * 0.3, z: Math.cos(this.q.ry) * v * 0.22, more: v * 0.55 } : { x: 0, z: 0, more: 0 }; }
  private set(on: boolean) { this.on = on; this.box.hidden = !on; this.g.layer.classList.toggle('driving', on); this.q = { v: 0, ry: this.w.ry, slip: 0 }; this.alt = this.vy = this.was = 0; if (!on) { engine(-1); this.beam.visible = false; } }
  charge() { this.battery = 1; this.warned = false; }
  tick(dt: number) {
    this.clock += dt; if (this.active !== this.on) this.set(this.active); this.told -= dt; this.bump -= dt;
    for (const m of this.marks) if (m.visible) { const k = m.material as MeshBasicMaterial; k.opacity -= dt * 0.055; if (k.opacity <= 0) m.visible = false; }
    this.smoke.tick(dt);
    if (!this.on) return; const { w, q } = this, top = this.top; const night = this.g.t.night || this.lights; this.beam.visible = night && this.lights; if (this.beam.visible) { this.beam.position.set(w.x + Math.sin(q.ry) * 5, -0.05, w.z + Math.cos(q.ry) * 5); this.beam.rotation.y = q.ry; this.beam.scale.set(0.8, 1, 1.25); }
    this.exhaust(dt);
    engine(this.w.lands.busy || document.querySelector('.page') ? -1 : Math.min(1, Math.abs(q.v) / 16), Math.abs(q.v) > 0.5 ? 0.6 : 0.1); const speed = kmh(q.v), max = limit(w.x, w.z), land = landAt(w.x, w.z), text = String(speed); if (this.n.textContent !== text) this.n.textContent = text; this.box.style.setProperty('--k', String(Math.min(1, Math.abs(q.v) / top))); if (this.lim.textContent !== String(max)) this.lim.textContent = String(max); this.lim.classList.toggle('over', speed > max + 3); this.bar.style.setProperty('--b', String(this.battery));
    // Friendly police: nobody pays, but everybody hears why.
    if (land === 'country' && speed > max + 8) this.fast += dt; else this.fast = 0; if (this.fast > 3.5 && this.told < 0 && this.g.bubble.e.hidden) { this.told = 25; this.fast = 0; siren(); w.think(`A siren! The officer says: ${max === 40 ? 'children live here, so we drive 40.' : `here we drive ${max}.`} At twice the speed a car needs four times the way to stop.`); }
    if (this.battery < 0.15 && !this.warned) { this.warned = true; w.think('The car is nearly empty! I drive to Sun power in the countryside. Until then the car goes slowly.'); }
  }
  private get top() { const r = this.w.bag.riding; return RUN * (isCar(r) ? CARS[r] : 2) * (this.battery <= 0.02 ? 0.45 : 1); }
  /** One step on the road. Gives back how far the car went. */
  go(dx: number, dz: number, dt: number): number {
    const { w } = this, t = this.g.t, land = landAt(w.x, w.z), rough = w.bag.riding === 'jeep' || w.bag.riding === 'buggy', road = land !== 'country' || rough || onRoad(w.x, w.z, 0.5) || (w.x > 1447 && w.x < 1537 && w.z > 526 && w.z < 604); const old = this.q.v; if (this.alt > 0.05) { /* In the air nobody can steer. */ } else this.q = drive(this.q, dx, dz, this.top, dt, road); const q = this.q;
    const way = q.ry - q.slip * 0.5, len = q.v * dt, n = Math.max(1, Math.ceil(Math.abs(len) / 0.12)), x0 = w.x, z0 = w.z; let moved = 0;
    for (let i = 0; i < n; i++) { const [x, z] = step(t, w.x, w.z, (Math.sin(way) * len) / n, (Math.cos(way) * len) / n); if (land === 'country' && w.worlds.inWay(x, z)) { if (this.bump < 0) { this.bump = 1.5; sfx.bounce(); horn(); } this.q.v = 0; break; } moved += Math.hypot(x - w.x, z - w.z); w.x = x; w.z = z; }
    if (Math.abs(len) > 0.02 && moved < Math.abs(len) * 0.35 && Math.abs(q.v) > 2) { if (Math.abs(q.v) > 5 && this.bump < 0) { this.bump = 1; sfx.bounce(); this.g.folk.me.p.boing(6); } this.q.v *= 0.35; }
    w.ry = q.ry; this.battery = Math.max(0, this.battery - moved / RANGE); if (Math.abs(q.slip) > 0.3 && q.v > 7 && this.alt < 0.05) { this.skid(); if (this.drop <= 0) { this.drop = 0.5; screech(); } } this.drop -= dt; if (old > 8 && q.v < old - 0.2 && dx * Math.sin(q.ry) + dz * Math.cos(q.ry) < -0.5) this.skid(); if (!road && Math.abs(q.v) > 4 && this.alt < 0.05) this.dust(dt);
    if (land === 'country') { const g = lift(w.x, w.z), up = (g - this.was) / Math.max(dt, 0.004); if (g > this.alt - 0.02) { if (this.flew > 0.35) this.land(); this.alt = g; this.vy = Math.max(0, Math.min(9, up)); this.flew = 0; } else { this.vy -= 13 * dt; this.alt = Math.max(g, this.alt + this.vy * dt); this.flew += dt; } this.was = g; if (this.told < 0 && this.g.bubble.e.hidden && ranRed(x0, z0, w.x, w.z, w.worlds.seconds)) { this.told = 12; siren(); w.think('Oh! That light was red. Red means stop, even when the road looks empty. Next time I wait.'); } } else this.alt = 0; return moved;
  }
  private land() { const s = this.flew; sfx.land(); for (let i = 0; i < 6; i++) this.dust(1); this.g.folk.me.p.boing(5); if (s > 0.7 && this.told < 8) { sfx.cheer(); this.told = 9; this.w.think(`Woohoo! ${s.toFixed(1)} seconds in the air!`); } }
  private skid() { const { w, q } = this; for (const s of [-0.5, 0.5]) { const m = this.marks[this.mark++ % this.marks.length]; m.position.set(w.x - Math.sin(q.ry) * 1 + Math.cos(q.ry) * s, -0.095, w.z - Math.cos(q.ry) * 0.9 - Math.sin(q.ry) * s); m.rotation.y = q.ry - q.slip * 0.5; m.visible = true; (m.material as MeshBasicMaterial).opacity = 0.45; this.smoke.puff(m.position.x, 0.12, m.position.z, { from: 0.35, to: 1.7, life: 1.3, vy: 0.4, c: '#ffffff', dark: 0.5 }); } }
  /** Out of the pipe: a little when the car waits, a lot when it starts. */
  private exhaust(dt: number) { const { w, q } = this, id = w.bag.riding; if (!isCar(id) || !pipes(id) || (this.idle -= dt) > 0) return; const c = cockpit(id), push = Math.max(0, q.v - this.old), hard = push > 0.02 || (q.v > 0.3 && q.v < 6); this.old = q.v; this.idle = hard ? 0.05 : 0.22; if (q.v > 14 && !hard) return; const s = Math.random() < 0.5 ? -0.34 : 0.34, sin = Math.sin(q.ry), cos = Math.cos(q.ry); this.smoke.puff(w.x - sin * (c.tail + 0.1) + cos * s, 0.28 + this.alt, w.z - cos * (c.tail + 0.1) - sin * s, { vx: -sin * 1.3, vz: -cos * 1.3, vy: 0.35, from: 0.14, to: hard ? 0.95 : 0.5, life: hard ? 1.1 : 0.8, dark: hard ? 0.55 : 0.32, c: '#c9ccd8' }); }
  private dust(dt: number) { if ((this.drop -= dt) > 0) return; this.drop = 0.05; const { w, q } = this; this.smoke.puff(w.x - Math.sin(q.ry) * 1.3 + (Math.random() - 0.5), 0.15, w.z - Math.cos(q.ry) * 1.3 + (Math.random() - 0.5), { from: 0.4, to: 1.8, life: 1.2, vy: 0.5, c: '#e9d9b8', dark: 0.5 }); }
}
