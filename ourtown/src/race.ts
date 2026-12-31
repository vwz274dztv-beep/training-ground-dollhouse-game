// The racing park: getting into the car, the buttons, the camera behind the car, and the podium. The rules are in world/race.ts.
import { BufferAttribute, BufferGeometry, Group, LineBasicMaterial, LineSegments, type Mesh } from 'three';
import { Paper } from './paper.ts';
import type { Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { Person, type Dress } from './three/person.ts';
import { Crowd } from './three/venues.ts';
import { flame5, lamp5, racer, RACE_SEATS, streaks } from './three/track.ts';
import { cup, podium } from './three/worlds.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { boost, finish, grid, LAPS, LONG, SHAPES, SHOTS, shots, spot, TEAMS, tick, TRACK, TYRES, type Race, type Tyre } from './world/race.ts';
import { PAIRS } from './world/strip.ts';
import { GATES, RACE } from './world/streets.ts';

const PIC = {
  left: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M30 8L12 24l18 16z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>',
  right: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M18 8l18 16-18 16z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/></svg>',
  boost: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M27 3L10 27h12l-3 18 19-26H25z" fill="currentColor"/></svg>',
  brake: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round"><circle cx="24" cy="24" r="12"/><path d="M24 17v8M24 30v.5M8 12a20 20 0 000 24M40 12a20 20 0 010 24"/></svg>',
};
const x0 = Math.min(...TRACK.map((b) => b.x)) - 5, z0 = Math.min(...TRACK.map((b) => b.z)) - 5, MAP = `${x0} ${z0} ${Math.max(...TRACK.map((b) => b.x)) + 5 - x0} ${Math.max(...TRACK.map((b) => b.z)) + 5 - z0}`;
const DRIVERS: Dress[] = [{ skin: '#c98a5b', hair: '#2d1b3d', style: 'bob', form: 'f', top: '#1f7fd0', legs: '#ffffff' }, { skin: '#f0c39a', hair: '#a35a2a', style: 'short', form: 'm', top: '#ff8a2b', legs: '#26232b' }, { skin: '#8a5636', hair: '#1d1512', style: 'braids', form: 'f', top: '#2f9f62', legs: '#ffe08a' }, { skin: '#643a24', hair: '#1d1512', style: 'fade', form: 'm', top: '#26232b', legs: '#ff5d7d' }, { skin: '#f7d3b0', hair: '#1d1512', style: 'pony', form: 'f', top: '#ff7da0', legs: '#ffffff' }];
const nth = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][n] ?? 'th'}`;

export class Racing {
  on = false; private q: Race | null = null; private mine: Group | null = null; private look = ''; private cars: Group[]; private lamps: Mesh[] = []; private lit = 0; private crowd = new Crowd(RACE_SEATS.length); private clock = 0; private cheer = 0;
  private brake = false; private keyed = false; /** Fingers on the two arrows. */ private held = { l: false, r: false }; private wheel = 0; private arrows = el('steer-keys'); private fire = flame5(); private lines = streaks(); private board = el('match-board'); private keys = el('kicks'); private small = el('race-map'); private dots: SVGElement[] = []; private out!: HTMLButtonElement; private said = ''; private tyre: Tyre = 'hard'; private rain = false;
  private party = 0; private stage = podium(); private people: Person[] = []; private prize: Mesh | null = null; private paper: Paper | null = null; private drops: LineSegments; private done: ReturnType<typeof finish> | null = null;
  constructor(private g: Play, private w: Walk, private land: Group) {
    this.cars = TEAMS.map((t, i) => racer(t.c, t.c2, ['#ffc83d', '#1f9f8a', '#ffffff', '#ff5d7d', '#5b46c9'][i], [4, 11, 23, 8, 16][i], [0, 1, 0, 2, 1][i])); this.fire.visible = this.lines.visible = false; const S = spot(5); this.stage.position.set(1076, 0, 467); this.stage.visible = false;
    const v = new Float32Array(260 * 6); for (let i = 0; i < 260; i++) { const x = (Math.random() - 0.5) * 34, y = Math.random() * 11, z = (Math.random() - 0.5) * 34; v.set([x, y, z, x - 0.05, y + 0.5, z], i * 6); } const b = new BufferGeometry(); b.setAttribute('position', new BufferAttribute(v, 3)); this.drops = new LineSegments(b, new LineBasicMaterial({ color: '#dcecff', transparent: true, opacity: 0.6 })); this.drops.frustumCulled = false; this.drops.visible = false;
    land.add(this.crowd, this.stage, this.drops, this.fire, this.lines, ...this.cars); void S; this.lights(0); this.home(); this.shelf();
  }
  private get t() { return this.g.t; }
  private get help() { return this.t.racing.help ?? this.g.player.mode === 'easy'; }
  private get pair() { return PAIRS[this.t.racing.pair]; }
  private paint() { const n = this.t.strip.num, k = `${this.t.racing.pair}-${n}-${this.t.racing.shape}`; if (k === this.look) return; this.look = k; this.mine?.removeFromParent(); const [a, b] = this.pair; this.mine = racer(a, b, '#ffffff', n, this.t.racing.shape); this.land.add(this.mine); }
  private set(m: Group, x: number, z: number, ry: number, lean = 0) { m.position.set(x, -0.1, z); m.rotation.order = 'YXZ'; m.rotation.y = ry; m.rotation.z = lean; }
  /** Nobody races: your car turns on its plate, the others wait on the grid. */
  private home() { this.paint(); this.set(this.mine!, RACE.car[0], RACE.car[1], 0.6); this.cars.forEach((m, i) => { const p = spot(-4 - i * 4.4, i % 2 ? -1.5 : 1.5); m.visible = true; this.set(m, p.x, p.z, p.ry); }); }
  private lights(n: number) { if (n === this.lit && this.lamps.length) return; this.lit = n; for (const l of this.lamps) l.removeFromParent(); const S = spot(5); this.lamps = [0, 1, 2, 3, 4].map((i) => { const l = lamp5(i < n); l.position.set(S.x - 0.3, 4.1, S.z - 1.6 + i * 0.8); l.rotation.y = Math.PI / 2; this.land.add(l); return l; }); }
  private cups = new Group();
  private shelf() { this.land.add(this.cups); this.cups.clear(); for (let i = 0; i < Math.min(5, this.t.racing.wins); i++) { const c = cup(this.t.racing.wins > 5); c.scale.setScalar(0.8); c.position.set(RACE.cups[0] - 1.7 + i * 0.85, 0.8, RACE.cups[1]); this.cups.add(c); } }
  private shout(s: string) { document.querySelector('.shout')?.remove(); const e = el('shout', s); this.g.layer.append(e); setTimeout(() => e.remove(), 1300); }

  // ---- before the race
  page(fresh = true) {
    const ph = this.w.phone, t = this.t, tricky = this.g.player.mode === 'tricky', row = el('row'); if (fresh) this.rain = Math.random() < 0.34; this.paint(); PAIRS.forEach(([a, b], i) => { const q = button('', `Car colours ${i + 1}`, () => { t.racing.pair = i; sfx.dress(); this.g.keep(true); this.home(); this.page(false); }, `swatch ${t.racing.pair === i ? 'chosen' : ''}`); q.style.background = `linear-gradient(135deg, ${a} 55%, ${b} 55%)`; row.append(q); });
    const [a, b] = this.pair, me = racer(a, b, '#ffffff', t.strip.num, t.racing.shape); me.rotation.y = 0.8; const pic = this.g.stage.thumb(new Group().add(me), this.rain ? '#c3d3e2' : '#dff0fb', 300); pic.className = 'racepic'; const forms = el('pair three'); SHAPES.forEach((n, i) => forms.append(wide(n, () => { t.racing.shape = i; sfx.dress(); this.g.keep(true); this.home(); this.page(false); }, t.racing.shape === i ? 'chosen' : '')));
    const help = this.help, aid = ph.row(help ? '#3fae7a' : '#d9d0f2', 'Driving help', help ? 'On: the car holds the road, and you choose the lane.' : 'Off: you steer and brake by yourself.', wide(help ? 'Turn it off' : 'Turn it on', () => { t.racing.help = !help; sfx.lift(); this.g.keep(true); this.page(false); }));
    const tyres = (Object.keys(TYRES) as Tyre[]).map((k) => { const r = ph.row(TYRES[k].c, `${TYRES[k].name} tyres`, TYRES[k].say, wide('Take these', () => { this.tyre = k; ph.close(); this.begin(false); }, 'sun')); return r; });
    ph.show('Silver Bend', () => ph.close(), pic, ...(tricky ? [] : [wide('Start the race!', () => { this.tyre = this.rain ? 'wet' : 'hard'; ph.close(); this.begin(false); }, 'sun')]), row, forms, el('', this.rain ? 'It rains today, and the road is wet.' : 'The sun is out, and the road is dry.', 'h2'), el('said', `${LAPS} laps. The car drives by itself. Hold an arrow to steer, and press Boost!${tricky ? ' Which tyres are right for today?' : ''}`), aid, ...(tricky ? tyres : []), wide('Drive alone, without a race', () => { this.tyre = this.rain ? 'wet' : 'hard'; ph.close(); this.begin(true); }), el('said', t.racing.n ? `${t.racing.n} ${t.racing.n === 1 ? 'race' : 'races'} · ${t.racing.wins} won · best lap ${t.racing.best.toFixed(1)} s` : 'Your first race!'));
  }

  // ---- driving
  begin(alone: boolean) {
    this.stop(); if (this.w.bag.riding) this.w.bag.stop(); this.paint(); this.on = true; this.brake = this.keyed = this.held.l = this.held.r = false; this.wheel = 0; this.q = grid(this.g.player.mode, { help: this.help, alone, rain: this.rain, tyre: this.tyre, up: Math.floor(this.t.racing.wins / 2) }); this.cars.forEach((m) => { m.visible = !alone; }); this.said = ''; this.drops.visible = this.rain;
    if (this.rain) this.g.stage.mood('#9fb4c8', '#dfe8f5', 1, 1.8); const hold = this.key(PIC.brake, 'Brake', 'blue', () => { this.brake = true; }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) hold.addEventListener(e, () => { this.brake = false; });
    this.keys.replaceChildren(hold, this.key(PIC.boost, 'Boost', 'sun', () => { const q = this.q!; if (boost(q)) { sfx.whee(); this.shout('Boost!'); return; } if (q.push > 0) return; sfx.land(); this.shout(q.state === 'lights' ? 'Wait for green!' : 'It fills up again'); }));
    const side = (pic: string, name: string, k: 'l' | 'r') => { const b = this.key(pic, name, 'white', () => { this.held[k] = true; }); for (const e of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(e, () => { this.held[k] = false; }); b.addEventListener('click', (e) => { if (!e.detail) setTimeout(() => { this.held[k] = false; }, 300); }); return b; }; this.arrows.replaceChildren(side(PIC.left, 'Left', 'l'), side(PIC.right, 'Right', 'r'));
    const svg = (n: string, a: Record<string, string>) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; }, s = svg('svg', { viewBox: MAP, 'aria-hidden': 'true' }), d = `M${TRACK.filter((_, i) => i % 6 === 0).map((b) => `${b.x.toFixed(1)} ${b.z.toFixed(1)}`).join('L')}Z`; s.append(svg('path', { d, fill: 'none', stroke: '#2d2350', 'stroke-width': '5.5' }), svg('path', { d, fill: 'none', stroke: '#fff', 'stroke-width': '3' }));
    this.dots = [...(alone ? [] : TEAMS.map((q) => svg('circle', { r: '2.6', fill: q.c, stroke: '#2d2350', 'stroke-width': '0.8' }))), svg('circle', { r: '4', fill: this.pair[0], stroke: '#2d2350', 'stroke-width': '1.6' })]; s.append(...this.dots); this.small.replaceChildren(s);
    this.out = button(ICON.close, 'Stop the race', () => { this.stop(); this.land_(); this.w.think('Back to the garage. The car waits for me.'); }, 'leave'); this.g.layer.classList.add('match'); this.g.layer.classList.add('racing'); this.g.layer.append(this.board, this.small, this.arrows, this.keys, this.out); const q = this.q; this.g.stage.turn(q.ry + Math.PI, true); this.g.frameView(true); this.g.stage.turn(q.ry + Math.PI, true);
  }
  private key(pic: string, name: string, cls: string, f: () => void) { const b = button(pic, name, () => {}, `kick ${cls}`); b.append(el('', name, 'span')); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); try { b.setPointerCapture(e.pointerId); } catch { /* a test finger */ } f(); }); b.addEventListener('click', (e) => { if (!e.detail) { f(); if (name === 'Brake') setTimeout(() => { this.brake = false; }, 300); } }); return b; }
  private land_() { [this.w.x, this.w.z] = [1061, 467.4]; this.w.arrive(); }
  stop() {
    if (!this.on) return; this.on = false; this.q = null; this.party = 0; this.board.remove(); this.keys.remove(); this.arrows.remove(); this.fire.visible = this.lines.visible = false; this.g.layer.classList.remove('racing'); this.small.remove(); this.out?.remove(); this.g.layer.classList.remove('match'); this.drops.visible = this.stage.visible = false; for (const p of this.people) p.removeFromParent(); this.people = []; this.prize?.removeFromParent(); this.prize = null; this.paper?.end(); this.paper = null; this.g.folk.me.a.visible = true; this.g.folk.me.a.pose = 'stand'; this.g.folk.me.a.rotation.z = 0; this.lights(0); this.home(); this.g.stage.turn(0, true); this.w.lands.air(true); this.shelf();
  }
  view() { const q = this.q!, f = 2.4 + q.v * 0.12; return this.party ? { x: 1076, y: 1.3, z: 467, w: 7, h: 5, pitch: 0.22 } : { x: q.x + Math.sin(q.ry) * f, y: 0.9, z: q.z + Math.cos(q.ry) * f, w: 12 + q.v * 0.12 + (q.push ? 2.4 : 0), h: 7.2 + q.v * 0.05 + (q.push ? 1.2 : 0), pitch: 0.29 }; }
  /** Moves the car. True while somebody races. */
  carry(dt: number) {
    if (!this.on) return false; const q = this.q!, { a } = this.g.folk.me, w = this.w; if (this.party) { this.feast(dt); return true; } a.visible = false; a.walking = false; if (document.querySelector('.page')) return true;
    const p = w.push, keys = p.keys; if (keys) this.keyed = p.dz > 0.4; else this.keyed = false; dt = Math.min(dt, 0.1); const n = Math.ceil(dt / 0.02), old = q.ry, turn = Number(this.held.r) - Number(this.held.l) || Math.max(-1, Math.min(1, p.dx * 1.25)); this.wheel += (turn - this.wheel) * (1 - Math.exp(-dt * (turn ? 7 : 12)));
    for (let i = 0; i < n && this.on && !this.party; i++) for (const e of tick(q, { steer: this.wheel, brake: this.brake || this.keyed }, dt / n)) {
      if (e === 'light') { sfx.count(1); this.lights(Math.min(5, Math.floor(q.t / 0.7))); } else if (e === 'go') { this.lights(0); this.shout('Go!'); sfx.whistle(); this.cheer = 3; } else if (e === 'lap') { sfx.count(3); this.shout(q.alone ? `Lap ${q.lap}: ${(q.best).toFixed(1)} s` : `Lap ${q.lap + 1}`); this.cheer = 2; } else if (e === 'last') { sfx.tune(); this.shout('Last lap!'); this.cheer = 3; } else if (e === 'bump') sfx.bounce(); else if (e === 'grass') sfx.land(); else if (e === 'ready') sfx.count(2); else if (e === 'pad') { sfx.whee(); this.shout('Whoosh!'); } else if (e === 'up') this.cheer = Math.max(this.cheer, 1); else if (e === 'help') this.shout('Back on the road!'); else if (e === 'finish') { this.over(); return true; }
    }
    if (!this.on) return true; w.x = q.x; w.z = q.z; w.ry = q.ry; this.g.stage.turn(q.ry + Math.PI); this.set(this.mine!, q.x, q.z, q.ry, Math.max(-0.05, Math.min(0.05, ((q.ry - old) / Math.max(dt, 0.001)) * 0.03))); if (Math.abs(q.side) > 4.2) this.mine!.position.y += Math.random() * 0.05;
    q.rivals.forEach((o, i) => { const s = spot(o.s, o.l); this.set(this.cars[i], s.x, s.z, s.ry); this.dots[i].setAttribute('cx', String(s.x)); this.dots[i].setAttribute('cy', String(s.z)); }); const me = this.dots[this.dots.length - 1]; me.setAttribute('cx', String(q.x)); me.setAttribute('cy', String(q.z)); this.score();
    const hot = q.push > 0, m = this.mine!; this.fire.visible = this.lines.visible = hot; if (hot) { this.fire.position.set(q.x - Math.sin(q.ry) * 1.7, m.position.y, q.z - Math.cos(q.ry) * 1.7); this.fire.rotation.y = q.ry; const s = 0.8 + Math.random() * 0.5; this.fire.scale.set(1, 1, s * Math.min(1, q.push * 2)); this.lines.position.set(q.x + Math.sin(q.ry) * ((this.clock * -30) % 4), 0, q.z + Math.cos(q.ry) * ((this.clock * -30) % 4)); this.lines.rotation.y = q.ry; }
    if (this.drops.visible) { this.drops.position.set(q.x, -((this.clock * 11) % 3), q.z); } return true;
  }
  private score() {
    const q = this.q!, words = q.state === 'lights' ? 'Watch the lights' : q.alone ? `Lap ${q.lap + 1}` : `Lap ${Math.min(LAPS, q.lap + 1)} of ${LAPS}`, text = `${q.place}|${words}`; if (text !== this.said) { this.said = text; const s = el('score'); s.append(q.alone ? el('', 'Free drive', 'b') : el('', nth(q.place), 'b'), ...(q.alone ? [] : [el('', `of ${q.rivals.length + 1}`, 'span')])); this.board.replaceChildren(s, el('small', words)); }
    const b = this.keys.querySelector<HTMLElement>('.sun')!; const n = shots(q); b.classList.toggle('rest', n < 1); b.style.setProperty('--full', `${Math.round(q.boost * 100)}%`); const label = b.querySelector('span')!, words2 = `Boost ${'●'.repeat(n)}${'○'.repeat(SHOTS - n)}`; if (label.textContent !== words2) label.textContent = words2;
  }
  // ---- the end
  private over() {
    const q = this.q!; this.done = this.g.visiting ? null : finish(this.t, q.place, q.best); sfx.cheer(); this.shout(q.place === 1 ? 'You win!' : `${nth(q.place)} place!`); this.cheer = 6; this.party = 5; this.keys.replaceChildren(); this.arrows.replaceChildren(); this.fire.visible = this.lines.visible = false; this.stage.visible = true; this.drops.visible = false; this.g.stage.turn(0, true);
    if (this.done) { this.g.money(q.place === 1); this.g.keep(true); } const order = q.rivals.map((o, i) => ({ i, s: o.s })).sort((x, y) => y.s - x.s); let k = 0; this.people = []; for (let n = 1; n <= 3; n++) { if (n === q.place) continue; const p = new Person(DRIVERS[order[k++].i]); p.pose = 'up'; p.position.set(1076 + [0, -1.15, 1.15][n - 1], n === 1 ? 0.48 : 0.24, 467); this.people.push(p); this.land.add(p); }
    if (q.place === 1) { this.prize = cup(this.t.racing.wins % 5 === 0 && !!this.done); this.land.add(this.prize); } if (q.place <= 3) { sfx.tune(); this.paper = new Paper(this.land, 1076, 467); }
  }
  private feast(dt: number) {
    const q = this.q!, { a, p } = this.g.folk.me, w = this.w, n = q.place, x = 1076 + (n === 1 ? 0 : n === 2 ? -1.15 : n === 3 ? 1.15 : 2.5), y = n === 1 ? 0.48 : n <= 3 ? 0.24 : -0.1; a.visible = true; a.walking = false; a.pose = n <= 3 ? 'up' : 'wave'; w.x = x; w.z = 467.2; w.ry = 0; p.to(x, y, 467, 0, true); if (this.prize) { this.prize.position.set(x, p.g.position.y + 1.98 + Math.sin(this.party * 5) * 0.05, 467.05); this.prize.rotation.y += dt * 1.4; } this.paper?.tick(dt); for (const m of this.people) m.tick(dt);
    if ((this.party -= dt) > 0) return; const d = this.done, best = q.best, place = n, ph = w.phone; this.stop(); this.land_(); if (!d) { w.think(`${nth(place)} place at Silver Bend!`); return; }
    ph.show(`${nth(place)} place`, null, el('', place === 1 ? 'You won the race!' : place <= 3 ? 'On the podium!' : 'You drove to the end. That is what racing drivers do.', 'h2'), el('', `Your best lap took ${best.toFixed(1)} seconds.${d.record ? ' That is faster than ever before!' : ''}`, 'p'), el('', `${d.pay} coins and ${d.fame} more fame`, 'p'), el('said', place === 1 ? 'Zadie has polished a place for the cup.' : ['Brake before the bend, not in the bend.', 'The golden arrows on the road push you for free.', 'Rain needs rain tyres. Soft tyres get tired.', 'The way through the inside of a bend is shorter.'][this.t.racing.n % 4]), wide('Race again', () => this.page(), 'sun'), wide('Out of the car', () => ph.close()));
  }
  tick(dt: number) { this.clock += dt; this.cheer = Math.max(0, this.cheer - dt); this.crowd.put(RACE_SEATS.filter((_, i) => (i * 7) % 10 < 8).map(([x, y, z], i) => ({ x, y, z, ry: 0, hop: Math.abs(Math.sin(this.clock * (this.cheer ? 9 : 2.6) + i * 1.3)) * (this.cheer ? 0.4 : 0.03) }))); if (!this.on) this.mine!.rotation.y += dt * 0.25; }
  where() { const q = this.q; return q ? { state: this.party ? 'party' : q.state, place: q.place, lap: q.lap, way: q.way, v: q.v, side: q.side, boost: q.boost, x: q.x, z: q.z } : null; }
  /** Only the tests use this: almost at the end. */
  late() { if (this.q) { this.q.way = LONG * LAPS - 30; this.q.lap = LAPS - 1; const p = spot(this.q.way); Object.assign(this.q, { x: p.x, z: p.z, ry: p.ry, at: Math.round((((this.q.way % LONG) / LONG) * TRACK.length)) % TRACK.length }); } }
}
void GATES;
