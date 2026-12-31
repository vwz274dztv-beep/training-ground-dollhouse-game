// The town lives by itself: somebody needs help around the corner, a case waits on the phone, and small lights on the ground show the way.
import { Group, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { drawn, sign } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { animal, pace } from './three/zoo.ts';
import { el, wide } from './ui.ts';
import { NAMES, type Walk } from './walk.ts';
import { accuse, aim, aliveNote, ASK, asked, begin, close, heading, helped, next, RUN, runner, SCENES, theCase, type Dir, type Runner, type Scene } from './world/alive.ts';
import { doorsIn } from './world/errands.ts';
import { DOORS, landAt, near, route, step, type Door, type Spot2 } from './world/streets.ts';

const FIRST = 22, PAUSE = 70, LIGHTS = 14, THINGS = 5;
interface On { id: string; s: Scene; x: number; z: number; stage: 'wait' | 'busy' | 'done'; age: number; things: { o: Object3D; x: number; z: number }[]; dog: { p: Puppet; o: Group; x: number; z: number; run: number; rest: number; dashes: number } | null; run: { p: Puppet; a: Person; x: number; z: number; t: number; is: Runner } | null; to: Door | null; tries: number; began: number }
const apple = () => drawn('streetapple', (k) => { k.ball(0, 0, 0.16, 0.16, '#e2466e', [1, 1, 0.92]).link([0, 0, 0.28], [0.03, 0, 0.38], 0.014, '#6b4a2f').ball(0.07, 0, 0.36, 0.05, '#4fa860', [1.5, 0.6, 0.4]); }), paper = () => drawn('streetpaper', (k) => { k.box(0, 0, 0.05, 0.42, 0.56, 0.02, '#ffffff', { bev: 0.004, rot: [0.12, 0.08, 0.3] }); for (let i = 0; i < 4; i++) k.box(-0.02, 0.15 - i * 0.1, 0.085 - i * 0.012, 0.28, 0.02, 0.006, '#7b8cc9', { bev: 0, rot: [0.12, 0.08, 0.3] }); });
const parcel = () => drawn('streetbox', (k) => { k.box(0, 0, 0, 0.5, 0.4, 0.34, '#c98d5a', { bev: 0.03 }).box(0, 0, 0.34, 0.1, 0.41, 0.012, '#f3dcb8', { bev: 0 }); });
const light = () => drawn('waylight', (k) => { for (const a of [-1, 1]) k.box(a * 0.13, 0.06, 0, 0.36, 0.12, 0.03, '#ffd84d', { bev: 0.012, rot: [0, 0, a * -0.75], glow: 1.5 }); });
export class Streetlife {
  group = new Group(); private on: On | null = null; private person: Person | null = null; private p: Puppet | null = null; private mark = sign('!', 0.42, 0.5, '#ff9d2e', '#ffffff'); private box = parcel(); private lights = Array.from({ length: LIGHTS }, light);
  private rest = FIRST; private clock = 0; private way: Spot2[] = []; private look = 0; private case_ = 0;
  /** The tests ask for a scene when they need one. */
  off = location.hash === '#test';
  constructor(private g: Play, private w: Walk) { this.group.add(this.mark, this.box, ...this.lights); this.mark.visible = this.box.visible = false; for (const l of this.lights) l.visible = false; }
  private get t() { return this.g.t; }
  private get mode() { return this.g.player.mode; }

  // ---- something happens
  /** Begins a scene close by. False if there is no good place for it. */
  start(id = next(this.t)): boolean {
    const { w, t } = this, s = SCENES[id]; this.clear(); let at: Spot2 | null = null; for (const [dx, dz] of [[5.5, 0.6], [-5.5, 0.6], [5, 3], [-5, 3], [5, -3], [-5, -3], [3.5, 0.5], [-3.5, 0.5]]) { const q = near(t, w.x + dx, w.z + dz); if (Math.hypot(q[0] - w.x, q[1] - w.z) < 13 && Math.hypot(q[0] - w.x, q[1] - w.z) > 2.5 && route(t, [w.x, w.z], q).length) { at = q; break; } } if (!at) return false;
    const to = s.how === 'bring' || s.how === 'map' ? aim([w.x, w.z], doorsIn(landAt(w.x, w.z)).filter((d) => w.chapters.door(d))) : null; if ((s.how === 'bring' || s.how === 'map') && !to) return false;
    const [skin, hair, style, top, form] = s.look, a = new Person({ skin, hair, style, top, form, legs: '#2d2350' } as Dress), [x, z] = at; a.pose = s.how === 'talk' ? 'stand' : 'up'; this.person = a; this.p = new Puppet(a).to(x, -0.1, z, 0, true); this.group.add(a); this.mark.visible = true;
    const o: On = this.on = { id, s, x, z, stage: 'wait', age: 0, things: [], dog: null, run: null, to, tries: 1, began: performance.now() };
    if (s.how === 'gather') for (let i = 0; i < THINGS; i++) { const q = near(t, x + Math.sin(i * 1.26 + 0.4) * (1.8 + (i % 3) * 0.9), z + Math.cos(i * 1.26 + 0.4) * (1.2 + (i % 2) * 0.8)), m = s.thing === 'apple' ? apple() : paper(); m.position.set(q[0], -0.1, q[1]); m.rotation.y = i * 1.7; this.group.add(m); o.things.push({ o: m, x: q[0], z: q[1] }); }
    if (s.how === 'chase') { const q = near(t, x + 2.6, z + 0.8), m = animal('dog'); this.group.add(m); o.dog = { o: m, p: new Puppet(m).to(q[0], -0.1, q[1], 0, true), x: q[0], z: q[1], run: 0, rest: 0, dashes: 0 }; }
    if (s.how === 'witness') this.flee(o, runner());
    return true;
  }
  /** Somebody runs past with a bag. Once, or again if you ask. */
  private flee(o: On, is: Runner) {
    const { w } = this, dir = RUN.way[is.way], a = o.run?.a ?? new Person({ skin: '#e0a272', hair: '#4a2c1d', style: 'short', form: 'm', top: RUN.top[is.top], legs: '#2d2350', ...(RUN.hat[is.hat] ? { hat: RUN.hat[is.hat] } : {}) } as Dress); a.visible = true; a.walking = true; this.group.add(a);
    o.run = { a, p: new Puppet(a).to(w.x - dir * 8, -0.1, w.z + 1.5, dir * Math.PI / 2, true), x: w.x - dir * 8, z: w.z + 1.5, t: 0, is }; sfx.whistle();
  }
  private say(words: string, r: [string, () => void][] = [], small = '') { this.w.talk2(this.person!, words, r, this.on!.s.who, small); }
  private hello() {
    const o = this.on!, s = o.s; this.mark.visible = false; this.person!.pose = 'stand'; o.began = performance.now();
    if (s.how === 'talk') { this.decide(); return; } if (s.how === 'map') { this.ask(); return; } if (s.how === 'witness') { this.remember(0); return; }
    this.say(s.say, [['I help you', () => { this.g.bubble.hide(); o.stage = 'busy'; this.look = 0; sfx.lift(); if (s.how === 'bring') this.say(`To the ${NAMES[o.to!]}, please. Just follow the lights on the ground, and I follow you.`); else if (s.how === 'chase') this.say('Biscuit runs, then Biscuit rests. That is the moment!'); }], ['I have no time', () => { this.say('Oh. Well, have a nice day.'); this.end(); }]]);
  }
  private decide(small = '') {
    const o = this.on!, l = o.s.picks!, n = l.length; this.say(o.s.say, l.map((_, i) => l[(i + Math.abs(Math.round(o.x))) % n]).map(([label, reply, good]): [string, () => void] => [label, () => { if (good === 2) { this.thanks(reply); return; } if (good === 1) { this.say(reply); this.end(); return; } sfx.giggle(); o.tries++; this.say(reply, [['What else could I do?', () => this.decide()]]); }]), small);
  }
  private ask(small = '') {
    const o = this.on!, { w } = this, right = heading([w.x, w.z], DOORS[o.to!]);
    this.say(small || `${o.s.say} I am looking for: ${NAMES[o.to!]}. Which way is it?`, (['north', 'east', 'south', 'west'] as Dir[]).map((d): [string, () => void] => [`${d[0].toUpperCase()}${d.slice(1)}`, () => { if (d === right) { this.note('map', o); this.thanks(o.s.thanks); return; } o.tries++; o.stage = 'busy'; this.look = 0; sfx.giggle(); this.ask(`Hmm, there is something else. Look, small lights lead to it now. Which way do they go?`); }]), this.mode === 'easy' || o.tries > 1 ? 'Up is north, down is south. Right is east, left is west.' : 'On a map, north is up.');
  }
  private remember(i: number, small = '') {
    const o = this.on!, list = asked(this.mode), k = list[i], is = o.run!.is; if (!k) { this.note('witness', o); this.thanks(o.s.thanks); return; }
    const all = k === 'top' ? Object.keys(RUN.top) : k === 'hat' ? Object.keys(RUN.hat) : Object.keys(RUN.way);
    this.say(i || small ? ASK[k] : `${o.s.say} The police ask: ${ASK[k].toLowerCase()}`, [...all.map((v): [string, () => void] => [`${v[0].toUpperCase()}${v.slice(1)}`, () => { if (v === is[k]) { sfx.count(i + 3); this.remember(i + 1); return; } o.tries++; sfx.giggle(); this.remember(i, 'Hmm, I am not sure. Take your time.'); }]), ['I want to see it again', () => { this.g.bubble.hide(); this.flee(o, is); o.stage = 'wait'; this.mark.visible = true; }]], small || 'Close your eyes for a moment, and see it again.');
  }
  private note(k: 'map' | 'witness' | 'case', o: { tries: number; began: number }) { void keepNote(this.g.player, aliveNote(k, o.tries, Math.min(600, Math.round((performance.now() - o.began) / 1000)), this.mode)); }
  private thanks(words: string) { const o = this.on!, r = helped(this.t, o.id); this.person!.pose = 'wave'; sfx.cheer(); this.g.folk.me.p.jump(4); this.g.money(true); this.g.keep(true); this.say(words, [], r.warning ? '1 star. And the police cross out one of your warnings.' : '1 star for you'); this.end(); }
  private end() { const o = this.on!; o.stage = 'done'; o.age = 0; this.mark.visible = this.box.visible = false; }
  private clear() { const o = this.on; if (!o) return; this.person?.removeFromParent(); for (const x of o.things) x.o.removeFromParent(); o.dog?.o.removeFromParent(); o.run?.a.removeFromParent(); this.on = null; this.person = null; this.mark.visible = this.box.visible = false; this.rest = PAUSE; }
  leave() { if (this.on) this.clear(); for (const l of this.lights) l.visible = false; }
  get busy() { return this.on?.stage === 'busy'; }

  // ---- cases
  private get now() { const o = this.t.alive.open; return o ? { o, c: theCase(o.seed, this.mode) } : null; }
  /** The page on the phone. */
  page(back: () => void) {
    const { t, w } = this, n = this.now, ph = w.phone, ready = (['bakery', 'market', 'post', 'bank', 'hall'] as Door[]).every((d) => w.chapters.door(d));
    if (!ready) { ph.show('Cases', back, el('', 'The detectives of the town call you as soon as all streets are open.', 'p')); return; }
    const c = n?.c ?? theCase(t.alive.cases, this.mode), list = n ? c.scenes.slice(0, n.o.step).map((s, i) => ph.row('#7b61e0', `Clue ${i + 1}: ${NAMES[s.door]}`, s.clue)) : [];
    ph.show(c.title, back, el('', `${c.who}: "${c.lost}"`, 'p'), ...list, ...(n ? [n.o.step < 3 ? wide(`To the next clue: ${NAMES[c.scenes[n.o.step].door]}`, () => { ph.close(); this.look = 0; this.w.think('Small lights on the ground show me the way.'); }, 'sun') : wide('Who was it?', () => { ph.close(); this.suspects(); }, 'sun'), wide('Put the case away', () => { t.alive.open = null; this.g.keep(true); sfx.land(); this.page(back); })] : [wide('I take the case', () => { begin(t); this.case_ = performance.now(); this.g.keep(true); sfx.lift(); this.page(back); }, 'sun')]), el('said', t.alive.cases ? `${t.alive.cases} ${t.alive.cases === 1 ? 'case' : 'cases'} solved. ${t.alive.helped} people helped in the street.` : 'Three clues, and then you think. Nobody hurries you.'));
  }
  private clue() {
    const n = this.now!, i = n.o.step; sfx.count(3 + i * 2); n.o.step++; this.g.keep(true); this.look = 0; this.g.folk.me.p.boing(4);
    this.w.talk2(this.g.folk.me.a, n.c.scenes[i].clue, n.o.step < 3 ? [['On to the next clue', () => this.g.bubble.hide()]] : [['Now I think!', () => { this.g.bubble.hide(); this.suspects(); }]], '', `Clue ${i + 1} of 3`);
  }
  /** Everybody who could have done it, and what we know. */
  private suspects(words = '') {
    const n = this.now; if (!n) return; document.querySelector('.page.case')?.remove(); const { g } = this, c = n.c, page = el('page case'), sheet = el('sheet wide'), rows = el('mates');
    c.suspects.forEach((s, i) => { const r = el('mate'), d: Dress = { skin: ['#f0c39a', '#8a5636', '#e0a272', '#c98a5b', '#f7d3b0', '#643a24'][i], hair: ['#c25b2d', '#1d1512', '#e0b050', '#2d1b3d', '#7b4a2a', '#1d1512'][i], style: (['short', 'curls', 'bob', 'short', 'braids', 'bun'] as const)[i], top: s.shirt === 'red' ? '#e2466e' : '#3b82f6', legs: '#2d2350' } as Dress, m = el('', '', 'b'); r.style.borderColor = '#e6dfff'; m.append(s.name, el('', `${s.work[0].toUpperCase()}${s.work.slice(1)}. ${s.wheels === 'bike' ? 'Comes by bike' : 'Goes on foot'}, ${s.hand} on the hands, ${s.shirt} shirt.`, 'small')); r.append(g.stage.thumb(new Person(d), '#ffffff', 200), m, wide(`It was ${s.name}`, () => {
      const a = accuse(c, i); if (a.ok) { page.remove(); this.solved(); return; } n.o.tries++; g.keep(true); sfx.giggle(); this.suspects(`${s.name} shakes the head. And clue ${a.clue + 1} does not fit: "${c.scenes[a.clue].clue}"`); })); rows.append(r); });
    sheet.append(el('', 'Who was it?', 'h1'), ...(words ? [el('said', words)] : []), ...c.scenes.map((s, i) => el('task', `${i + 1}. ${s.clue}`, 'p')), rows, wide('I think about it', () => page.remove())); page.append(sheet); g.layer.append(page); page.scrollTop = 0;
  }
  private solved() {
    const { g, w, t } = this, n = this.now!, c = n.c, s = c.suspects[c.guilty], me = g.folk.me; this.note('case', { tries: n.o.tries, began: this.case_ || performance.now() - 60000 }); sfx.cheer(); me.p.jump(5);
    const done = (how: 'talk' | 'police') => { close(t, how); g.money(true); g.keep(true); w.talk2(me.a, how === 'talk' ? `${s.name} brought it back, and said sorry. ${c.who} thought for a long time, and then shook hands. Sometimes that is the harder way.` : `The police listened to ${s.name}, too. It came back the same day, and the newspaper wrote about the clever detective.`, [], '', how === 'talk' ? '6 coins, 1 star, 2 more trust' : '6 coins, 1 star, 2 more fame'); };
    w.talk2(me.a, `${s.name} looks at the ground. "${c.why}"`, [['We go there together', () => done('talk')], ['I call the police', () => done('police')]], '', 'You found out who it was. What happens now?');
  }

  action(): { name: string; f: () => void } | null {
    const { w } = this, o = this.on; if (this.g.visiting || w.bag.driving) return null;
    if (o?.stage === 'wait' && !(o.run && o.run.t < 2.2) && Math.hypot(o.x - w.x, o.z - w.z) < 2.3) return { name: o.s.call, f: () => this.hello() };
    const n = this.now, d = n && n.o.step < 3 && DOORS[n.c.scenes[n.o.step].door]; return d && !this.busy && Math.hypot(d[0] - w.x, d[1] - w.z) < 2 ? { name: 'Look for clues', f: () => this.clue() } : null;
  }
  /** Where the lights lead to. */
  private get goal(): Spot2 | null {
    const { w } = this, o = this.on; if (o?.to && o.stage === 'busy') return DOORS[o.to]; const e = w.phone.goal(); if (e) return [e.x, e.z]; const gate = w.estates.goal; if (gate) return gate; const n = this.now; return n && n.o.step < 3 ? DOORS[n.c.scenes[n.o.step].door] : null;
  }

  // ---- every frame
  tick(dt: number, here: boolean) {
    const { w, g, t } = this, land = landAt(w.x, w.z), o = this.on; this.clock += dt; this.group.visible = here && !g.visiting; if (g.visiting) { this.leave(); return; } if (!here) return;
    if (!o) { const free = !this.off && t.jobs > 0 && (land === 'town' || land === 'city' || land === 'hills') && g.bubble.e.hidden && !document.querySelector('.page') && !w.sits && !w.bag.riding && !w.jail.chased && !w.games.busy && !w.guard.busy && !w.patrol.busy && !w.phone.busy; if (free && (this.rest -= dt) <= 0 && !this.start()) this.rest = 12; }
    else this.play(o, dt);
    if ((this.look -= dt) <= 0) { this.look = 0.7; const q = this.goal; this.way = q && landAt(...q) === land && Math.hypot(q[0] - w.x, q[1] - w.z) > 2.4 ? route(t, [w.x, w.z], q) : []; }
    // the lights run along the way
    let i = 0; if (this.way.length) { let [x, z] = [w.x, w.z], left = 1.1 + (this.clock * 1.6) % 1.5; for (const [a, b] of this.way) { const d = Math.hypot(a - x, b - z), ry = Math.atan2(-(a - x), -(b - z)); while (left < d && i < LIGHTS) { const l = this.lights[i++]; l.visible = true; l.position.set(x + ((a - x) / d) * left, -0.06, z + ((b - z) / d) * left); l.rotation.y = ry; left += 1.5; } left -= d; x = a; z = b; if (i >= LIGHTS) break; } } for (; i < LIGHTS; i++) this.lights[i].visible = false;
  }
  private play(o: On, dt: number) {
    const { w, t, g } = this, a = this.person!, p = this.p!, d = Math.hypot(o.x - w.x, o.z - w.z); o.age += dt; this.mark.position.set(o.x, 2.35 + Math.sin(this.clock * 3) * 0.1, o.z);
    if (o.run) { const r = o.run; if (r.t < 2.6) { r.t += dt; r.x += RUN.way[r.is.way] * 6.4 * dt; r.p.to(r.x, -0.1, r.z, RUN.way[r.is.way] * Math.PI / 2, true); r.a.tick(dt * 1.8); if (r.t >= 2.6) r.a.visible = false; } }
    if (o.stage === 'busy') {
      if (o.s.how === 'gather' && !w.bag.driving) { for (const x of [...o.things]) if (Math.hypot(x.x - w.x, x.z - w.z) < 0.85) { x.o.removeFromParent(); o.things.splice(o.things.indexOf(x), 1); sfx.count(THINGS - o.things.length + 1); g.folk.me.p.boing(3); } if (!o.things.length) this.thanks(o.s.thanks); }
      if (o.dog) { const q = o.dog, e = Math.hypot(q.x - w.x, q.z - w.z) || 1; if (e < 1.05) { q.p.jump(3); sfx.giggle(); q.x = o.x + 0.8; q.z = o.z + 0.5; q.p.to(...([q.x, -0.1, q.z] as const)); this.thanks(o.s.thanks); return; } if (q.run > 0) { q.run -= dt; const v = 4.6; const [x, z] = step(t, q.x, q.z, ((q.x - w.x) / e) * v * dt, ((q.z - w.z) / e) * v * dt); if (Math.hypot(x - q.x, z - q.z) < v * dt * 0.3) q.run = 0; q.p.ry = Math.atan2(x - q.x, z - q.z) || q.p.ry; q.x = x; q.z = z; if (q.run <= 0) q.rest = 1.1 + q.dashes * 0.5; } else if ((q.rest -= dt) <= 0 && e < 2.6 && q.dashes < 5) { q.run = 0.9; q.dashes++; sfx.bounce(); } }
      if (o.s.how === 'bring') { this.box.visible = true; const m = g.folk.me.a; m.pose = m.walking ? 'hold' : m.pose; this.box.position.set(w.x + Math.sin(w.ry) * 0.42, 0.72, w.z + Math.cos(w.ry) * 0.42); this.box.rotation.y = w.ry; if (d > 1.5) { const v = Math.min(d > 5 ? 6 : 3.4, d * 2) * dt, [x, z] = step(t, o.x, o.z, ((w.x - o.x) / d) * v, ((w.z - o.z) / d) * v); if (Math.hypot(x - o.x, z - o.z) < v * 0.2 && d > 4) [o.x, o.z] = near(t, w.x - Math.sin(w.ry), w.z - Math.cos(w.ry)); else { o.x = x; o.z = z; } a.walking = true; } else a.walking = false; if (o.to && Math.hypot(DOORS[o.to][0] - w.x, DOORS[o.to][1] - w.z) < 2.2) { a.walking = false; m.pose = 'stand'; this.thanks(o.s.thanks); } }
    }
    o.dog?.p.to(o.dog.x, -0.1, o.dog.z, o.dog.p.ry); if (o.dog) { const d = o.dog.o.position, x = d.x, z = d.z; o.dog.p.tick(dt); if (dt > 0) pace(o.dog.o, dt, Math.hypot(d.x - x, d.z - z) / dt); } p.to(o.x, -0.1, o.z, Math.atan2(w.x - o.x, w.z - o.z)); p.tick(dt); a.tick(dt);
    if (d > 34 || (o.stage === 'done' && o.age > 6 && g.bubble.idle) || (o.stage === 'wait' && o.age > 90 && g.bubble.idle)) this.clear();
  }
  /** Only the tests use this. */
  where() { const o = this.on, n = this.now; return { on: o && { id: o.id, x: o.x, z: o.z, stage: o.stage, to: o.to, things: o.things.map((x) => [x.x, x.z]), dog: o.dog && [o.dog.x, o.dog.z], run: o.run?.is, right: o.to && heading([this.w.x, this.w.z], DOORS[o.to]) }, case: n && { step: n.o.step, door: n.o.step < 3 ? DOORS[n.c.scenes[n.o.step].door] : null, guilty: n.c.suspects[n.c.guilty].name, all: n.c.suspects.map((s) => s.name) }, goal: this.goal, lights: this.lights.filter((l) => l.visible).length }; }
}
