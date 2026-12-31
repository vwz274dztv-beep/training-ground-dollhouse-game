// The evening of lights: every child finds the lantern of the next one, and only together the light goes around the fire.
import { AdditiveBlending, CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial } from 'three';
import { GLOW, lantern as skylight, NANA } from './ending.ts';
import { Puppet } from './play.ts';
import { keepAlbum, keepNote, openAlbum } from './save/family.ts';
import { flash, names, print } from './snaps.ts';
import { sfx, speak } from './sound/sound.ts';
import { drawn } from './three/models.ts';
import { Person } from './three/person.ts';
import type { Ties } from './together.ts';
import { button, el, ICON, wide } from './ui.ts';
import { FUN, landAt, near, type Spot2 } from './world/streets.ts';
import { Evening, GIFTS, MANY, pack, taleNote, type Part } from './world/tale.ts';
import { seat } from './world/together.ts';
import { colour, COLOURS } from './world/visit.ts';

const [X, Z] = FUN.fire, PALE = ['#ff9db4', '#9cc4ff', '#9be8b4', '#ffc27a'], NEAR = 2, HELP = [['I helped somebody', 'Your friend could not see that light. You could.'], ['Somebody helped me', 'It takes courage to be helped. That is part of it, too.'], ['We waited for each other', 'Waiting for somebody is a present that you cannot buy.']] as const;
/** A lantern in the colour of its child, with cold glass or with a flame. */
const lamp = (c: number, on: boolean) => drawn(`lamp${c}${on ? 'on' : ''}`, (k) => {
  k.tube(0, 0, 0, 0.2, 0.06, COLOURS[c], { r2: 0.18 }).tube(0, 0, 0.42, 0.2, 0.14, COLOURS[c], { r2: 0.05 }).ring(0, 0, 0.64, 0.07, 0.016, '#6b5a3c'); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.785, x = Math.cos(a) * 0.155, y = Math.sin(a) * 0.155; k.link([x, y, 0.05], [x, y, 0.43], 0.017, COLOURS[c]); }
  if (on) k.tube(0, 0, 0.06, 0.125, 0.36, '#ffdf8a', { glow: 1.25 }).ball(0, 0, 0.22, 0.07, '#fff6d8', [1, 1, 1.7], { glow: 1.6 }); else k.tube(0, 0, 0.06, 0.125, 0.36, '#c3d3e6').tube(0, 0, 0.06, 0.03, 0.14, '#fffaf0');
});
const haze = (c: string, o: number) => new MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, side: DoubleSide, blending: AdditiveBlending });
/** Soft light, bright in the middle and nothing at the edge. */
let soft: SpriteMaterial | null = null;
const shine = () => { if (!soft) { const c = document.createElement('canvas'), q = c.getContext('2d')!; c.width = c.height = 128; const r = q.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, '#ffcf7ad0'); r.addColorStop(0.4, '#ffb34755'); r.addColorStop(1, '#ffb34700'); q.fillStyle = r; q.fillRect(0, 0, 128, 128); soft = new SpriteMaterial({ map: new CanvasTexture(c), blending: AdditiveBlending, depthWrite: false, depthTest: false }); } return new Sprite(soft); };
class Light {
  g = new Group(); private cold: Mesh; private warm: Mesh; private halo: Sprite; private beam: Mesh; private t: number;
  constructor(public id: number) {
    const c = colour(id); this.t = c; this.cold = lamp(c, false) as Mesh; this.warm = lamp(c, true) as Mesh; this.warm.castShadow = false; this.halo = shine(); this.halo.position.y = 0.25;
    this.beam = new Mesh(new CylinderGeometry(0.42, 0.3, 7, 18, 1, true), haze(PALE[c], 0.26)); this.beam.position.y = 3.5; this.g.add(this.cold, this.warm, this.halo, this.beam); this.g.scale.setScalar(1.25);
  }
  set(on: boolean, beam: boolean, x: number, y: number, z: number, dt: number) { this.t += dt; this.cold.visible = !on; this.warm.visible = this.halo.visible = on; this.beam.visible = beam; this.halo.scale.setScalar(1.9 + Math.sin(this.t * 7) * 0.05); const k = 1 - Math.exp(-dt * 9), p = this.g.position; if (Math.hypot(p.x - x, p.z - z) > 6) p.set(x, y, z); else { p.x += (x - p.x) * k; p.y += (y - p.y) * k; p.z += (z - p.z) * k; } this.g.rotation.y = Math.sin(this.t) * 0.3; }
  gone() { this.g.removeFromParent(); this.beam.geometry.dispose(); }
}

export class Tale {
  group = new Group(); private e: Evening | null = null; private lights = new Map<number, Light>(); private small: { g: Mesh; t: number; x: number; z: number }[] = []; private names = new Map<number, string>(); private nana: { a: Person; p: Puppet } | null = null;
  private box = el('story'); private drawn = ''; private was = ''; private news = ''; private newsFor = 0; private told = 0; private began = 0; private hints = 0; private help = 0; private line = 0; private fly = 0; private flew = 0; private shot: { src: string; c: HTMLCanvasElement } | null = null; private lines: string[] = [];
  constructor(ui: HTMLElement, private l: Ties) { this.box.hidden = true; ui.append(this.box); }
  private get g() { return this.l.play()!; }
  private get me() { return this.l.me(); }
  private get hard() { return this.g.player.mode !== 'easy'; }
  private name(id: number) { return this.names.get(id) ?? 'Your friend'; }
  get on() { return !!this.e; }
  get late() { return !!this.e && this.e.phase !== 'seek'; }

  start(seed: number, ids: number[]) {
    this.stop(); this.e = new Evening(ids, seed); this.began = performance.now(); this.hints = this.help = this.line = this.fly = 0; this.was = 'seek'; this.names.clear(); this.names.set(this.me, this.g.player.name); for (const p of this.l.pals()) this.names.set(p.id, p.name);
    for (const i of this.e.ring) { const q = new Light(i), [x, z] = this.e.hide(i).at; q.g.position.set(x, 0, z); this.lights.set(i, q); this.group.add(q.g); } this.say('The wind blew out every light in town!', 6); this.g.walk.lands.air(); sfx.tune();
  }
  /** Says what I have done. It is said again and again, so that nothing gets lost. */
  private tell() { this.told = 0; if (this.e) this.l.send({ k: 'game', game: 'tale', s: 'step', n: pack(this.e.part(this.me)) }); }
  private did(p: Partial<Part>) { const e = this.e; if (!e) return; e.hear(this.me, pack({ ...e.part(this.me), ...p })); this.tell(); this.drawn = ''; }
  private say(words: string, secs = 5) { this.news = words; this.newsFor = secs; this.drawn = ''; }
  hear(id: number, s: string, n: number) {
    const e = this.e; if (!e) return; if (s === 'no') { this.away(id); return; } if (s !== 'step') return;
    const mine = e.shown(this.me), a = e.part(id), was = { ...a }; e.hear(id, n); const now = e.part(id);
    if (!mine && e.shown(this.me)) { sfx.cheer(); this.say(`${this.name(id)} found your lantern!`); this.help = 0; } else if (!was.found && now.found) { sfx.count(4); this.say(`${this.name(id)} has the lantern!`, 3); }
    if (!was.gave && now.gave) sfx.dress(); this.drawn = '';
  }
  /** Somebody went home. The others close the circle and go on. */
  private away(id: number) {
    const e = this.e; if (!e?.ring.includes(id) || this.fly) return; e.leave(id); this.lights.get(id)?.gone(); this.lights.delete(id); this.say(`${this.name(id)} had to go. We close the circle.`);
    if (e.ring.length < 2) { this.stop(); this.l.show(el('', 'The lanterns wait for you', 'h1'), el('', 'This story needs at least two friends. You can start it again any time.', 'p'), wide('Back to the town', () => this.l.show(), 'sun')); }
  }
  quit() { if (!this.e) return; this.l.send({ k: 'game', game: 'tale', s: 'no', n: 0 }); this.stop(); }
  stop() {
    const on = this.on; this.e = null; this.box.hidden = true; this.drawn = ''; this.news = ''; this.newsFor = 0; for (const q of this.lights.values()) q.gone(); this.lights.clear(); for (const q of this.small) q.g.removeFromParent(); this.small = []; if (this.nana) { this.nana.a.removeFromParent(); this.nana = null; } this.shot = null; this.group.removeFromParent();
    const g = this.l.play(); if (!g || !on) return; g.walk.fun.off(); g.folk.me.a.pose = 'stand'; g.walk.lands.air(); if (g.place === 'walk') g.frameView(true);
  }

  // ---- what this child can do now
  private at = ([x, z]: Spot2, r = NEAR) => this.g.place === 'walk' && Math.hypot(this.g.walk.x - x, this.g.walk.z - z) < r;
  /** The big button. */
  action(): { name: string; f: () => void } | null {
    const e = this.e; if (!e) return null; if (this.late) return { name: '', f: () => {} }; const me = this.me, my = e.part(me), to = e.next(me);
    if (!e.shown(to) && this.at(e.hide(to).at)) return { name: `Call ${this.name(to)}`, f: () => { this.did({ shown: my.shown | (1 << colour(to)) }); sfx.cheer(); this.g.folk.me.a.act('point'); this.say(`${this.name(to)} can see it now. Thank you!`); this.help = 0; } };
    if (e.shown(me) && !my.found && this.at(e.hide(me).at)) return { name: 'Take my lantern', f: () => { this.did({ found: true }); sfx.dress(); this.g.folk.me.p.jump(3); } };
    if (my.found && !my.sat && this.at(FUN.fire, 3.4)) return { name: 'Sit down with my lantern', f: () => { this.did({ sat: true }); this.sit(); } }; return null;
  }
  private sit() { const g = this.g, w = g.walk; if (g.place !== 'walk') g.go('walk'); w.bag.leave(); w.free(); [w.x, w.z] = seat(colour(this.me)); w.fun.on = { kind: 'sit', t: 0, n: colour(this.me) }; w.ry = Math.atan2(X - w.x, Z - w.z); sfx.tune(); g.frameView(true); }
  private walkTo(at: Spot2) { const g = this.g, w = g.walk; sfx.lift(); if (g.place !== 'walk') g.go('walk'); if (landAt(w.x, w.z) !== 'town') { w.free(); [w.x, w.z] = near(g.t, X, Z + 3.4); g.frameView(true); } if (w.fun.on) w.fun.off(); w.go2(at, null); }
  private way = (at: Spot2, name = 'Take me there') => wide(name, () => this.walkTo(at), 'sun');

  private seek(e: Evening): { words: string; tools: Node[] } {
    const me = this.me, my = e.part(me), to = e.next(me), T = this.name(to), own = e.shown(me) && !my.found;
    if (!e.shown(to)) {
      const h = e.hide(to), riddle = this.hard && !this.help, more = own ? ' Your own lantern shines, too!' : '';
      return { words: `Only you can find the lantern of ${T}. ${riddle ? h.riddle : h.clue}${more}`, tools: [...(riddle || (this.hard && this.help < 2) ? [wide(riddle ? 'A small clue' : 'One more clue', () => { this.help++; this.hints++; sfx.lift(); this.drawn = ''; })] : [this.way(h.at)]), ...(own ? [this.way(e.hide(me).at, 'To my lantern')] : [])] };
    }
    if (own) return { words: `Your lantern shines for you. ${e.hide(me).clue}`, tools: [this.way(e.hide(me).at)] };
    if (!my.found) return { words: `Nobody can see their own light. ${this.name(e.before(me))} is looking for yours.`, tools: [] };
    if (!my.sat) return { words: 'Bring your lantern to the campfire.', tools: [this.way([X, Z + 2.4])] };
    const w = e.waits.map((i) => this.name(i)); return { words: `We keep a warm place for ${names(w)}. No hurry!`, tools: [] };
  }
  private rest(e: Evening): { words: string; tools: Node[]; who?: string; wait?: boolean } {
    const me = this.me, my = e.part(me), ph = e.phase, wait = (what: string) => ({ words: `${names(e.waits.map((i) => this.name(i)))} ${what}`, tools: [], wait: true });
    if (ph === 'pass') { const h = e.holder; return h === me ? { words: h === e.ring[0] ? 'I have one small flame left. Take it, and give it on.' : 'Your lantern is burning. Who needs the light now?', who: 'Nana Plum', tools: [wide(e.ring.at(-1) === me ? 'Hold it up for all' : `Light the lantern of ${this.name(e.next(me))}`, () => { this.did({ gave: true }); sfx.count(e.ring.indexOf(me) + 3); this.g.folk.me.p.boing(5); }, 'sun')] } : { words: `${this.name(h)} has the flame now.`, tools: [] }; }
    if (ph === 'word') return my.word ? wait(e.waits.length > 1 ? 'are still thinking.' : 'is still thinking.') : { words: 'I want to tell this evening as a story. What did you bring to it?', who: 'Nana Plum', tools: GIFTS.map((q, i) => wide(q.say, () => { this.did({ word: i + 1 }); sfx.dress(); })) };
    if (ph === 'tale') { const last = this.line >= this.lines.length - 1, words = this.lines[this.line] ?? ''; if (my.up) return wait(e.waits.length > 1 ? 'are still listening.' : 'is still listening.'); return { words, who: 'Nana Plum', tools: [button(ICON.read, 'Read it to me', () => speak(words), 'plain'), last ? wide('Lift my lantern', () => { this.did({ up: true }); sfx.lift(); this.g.folk.me.p.boing(5); }, 'sun') : wide('And then?', () => { this.line++; sfx.lift(); this.drawn = ''; }, 'sun')] }; }
    return { words: 'Look up!', tools: [] };
  }
  private paint(e: Evening) {
    this.box.hidden = !!document.querySelector('.page') || this.fly > 1.4; const late = this.late, news = this.newsFor > 0 ? this.news : '', key = [e.phase, e.ring.map((i) => pack(e.part(i))), news, this.help, this.line, late].join('|'); if (key === this.drawn) return; this.drawn = key;
    const q: { words: string; tools: Node[]; who?: string } = late ? this.rest(e) : this.seek(e), row = el('chips'), waits = e.waits, pair = el('pair'); this.box.className = late ? 'fireside story' : 'story';
    for (const i of e.ring) { const p = e.part(i), c = el('', '', 'span'), s = late ? (waits.includes(i) ? '' : 'yes') : p.sat ? 'at the fire' : p.found ? 'has it' : e.shown(i) ? 'can see it' : 'looking'; c.append(el('', i === this.me ? 'You' : this.name(i), 'b'), ...(late ? [] : [el('', s, 'small')])); c.style.background = COLOURS[colour(i)]; if (late ? s : p.sat) c.classList.add('done'); row.append(c); }
    pair.append(...q.tools, ...(late ? [] : [button(ICON.close, 'Leave the story', () => this.sure(), 'small')])); const said = el('said'); if (q.who) said.append(el('who', q.who)); if (news && !late) said.append(el('', news, 'b')); said.append(el('', q.words)); this.box.replaceChildren(row, said, ...(pair.children.length ? [pair] : [])); if (e.phase === 'word' && q.tools.length) pair.classList.add('gifts');
  }
  private sure() { this.l.show(el('', 'Leave the story?', 'h1'), el('', 'The others can go on without you, and you stay in the town.', 'p'), (() => { const p = el('pair'); p.append(wide('Leave', () => { this.l.show(); this.quit(); }), wide('Stay with my friends', () => this.l.show(), 'sun')); return p; })()); }

  // ---- the picture on the screen
  view() { if (!this.late) return null; const s = this.g.stage, tall = s.h > s.w, low = s.h < 500 && !tall; if (this.e!.phase === 'sky') return { x: X, y: 2.5, z: Z - 0.6, w: tall ? 7 : 10, h: 7.2, pitch: 0.2 }; return { x: X + (low ? 3.2 : 0), y: tall ? -0.2 : low ? 1 : 0.15, z: Z + (tall ? 0.6 : 0.5), w: tall ? 7 : 9.5, h: tall ? 10.5 : 7, pitch: 0.36 }; }
  private phase(e: Evening) {
    const now = e.phase; if (now === this.was) return; this.was = now; this.newsFor = 0; this.drawn = '';
    if (now === 'pass') { document.querySelector('.page.code') && this.l.show(); this.sit(); this.g.bubble.hide(); const a = new Person(NANA), p = new Puppet(a); p.to(X - 3.1, -0.1, Z - 1.9, 0.75, true); a.pose = 'wave'; this.group.add(a); this.nana = { a, p }; sfx.cheer(); }
    if (now === 'word' && this.nana) this.nana.a.pose = 'stand'; if (now === 'tale') { this.lines = e.tale((i) => this.name(i)); this.line = 0; }
    if (now === 'sky') { sfx.cheer(); this.fly = 0.001; this.flew = performance.now(); if (this.nana) this.nana.a.pose = 'up'; for (let i = 0; i < 14; i++) { const g = skylight() as Mesh; g.material = GLOW; g.castShadow = g.receiveShadow = false; g.visible = false; this.group.add(g); this.small.push({ g, t: -0.5 - i * 0.22, x: X - 4.4 + ((i * 2.63) % 8.8), z: Z - 3 - (i % 4) * 1.3 }); } }
  }
  private click(e: Evening) {
    const g = this.g, all = e.ring.map((i) => this.name(i)), c = print(g, { x: X, y: 1.9, z: Z - 0.6, w: 8.6, h: 5.8, pitch: 0.2 }, names(all), 'The evening of lights'), src = c.toDataURL('image/jpeg', 0.84), who = g.player; flash(g.layer); this.shot = { c, src };
    void openAlbum(who).then((l) => keepAlbum(who, [...l, { at: Date.now(), words: 'The evening of lights', names: all, src }])).catch(() => { /* the picture is still shown */ });
  }
  private end(e: Evening) {
    const g = this.g, c = this.shot!.c, n = e.ring.length, felt = el('asks'), pair = el('pair'), foot = el('pair'), all = this.lines.join(' '); void keepNote(g.player, taleNote(Math.round((performance.now() - this.began) / 1000), this.hints, this.hard)); this.stop();
    pair.append(...HELP.map(([a, b]) => wide(a, () => { sfx.giggle(); felt.replaceChildren(el('said', b)); }))); felt.append(el('', 'What was the best moment?', 'p'), pair); foot.append(button(ICON.read, 'Read the story to me', () => speak(all), 'plain'), wide('Back to the town', () => this.l.show(), 'sun'));
    this.l.show(el('', `${MANY[n][0].toUpperCase()}${MANY[n].slice(1)}, one evening`, 'h1'), c, el('', 'Without any one of you, it would still be dark. The picture is in your phone.', 'p'), felt, foot);
  }
  tick(dt: number) {
    const e = this.e; if (!e) return; const g = this.g, w = g.walk, pals = this.l.pals(), me = this.me; if (this.group.parent !== g.world) g.world.add(this.group); this.group.visible = g.place === 'walk' || g.place === 'town';
    for (const i of [...e.ring]) if (i !== me && !pals.some((p) => p.id === i)) this.away(i); if (this.e !== e) return; this.phase(e);
    if ((this.told += dt) > 2.5) this.tell(); if (this.newsFor > 0 && (this.newsFor -= dt) <= 0) this.drawn = '';
    if (this.late) { if (g.place !== 'walk' || w.fun.on?.kind !== 'sit') this.sit(); [w.x, w.z] = seat(colour(me)); const { a, p } = g.folk.me; a.walking = false; a.pose = this.fly || e.part(me).up ? 'up' : 'sit'; p.to(w.x, a.pose === 'sit' ? -0.08 : -0.1, w.z, this.fly ? 0 : Math.atan2(X - w.x, Z - w.z)); }
    if (this.nana) { this.nana.p.tick(dt); this.nana.a.tick(dt); }
    if (this.fly) { const was = this.fly; this.fly = (performance.now() - this.flew) / 1000; if (was < 2.6 && this.fly >= 2.6) this.click(e); if (this.fly > 7) { this.end(e); return; } }
    for (const [i, q] of this.lights) {
      const p = e.part(i), pal = pals.find((f) => f.id === i), [hx, hz] = e.hide(i).at, [sx, sz] = seat(colour(i)), side = sx < X ? -1 : 1, px = i === me ? w.x : pal?.x ?? hx, pz = i === me ? w.z : pal?.z ?? hz; q.g.visible = i !== me || e.shown(me); const lit = e.lit(i);
      if (this.fly) q.set(true, false, sx + Math.sin(this.fly + i) * 0.3, 1.9 + this.fly * 0.55, sz, dt); else if (p.up) q.set(true, false, sx, 1.75, sz, dt); else if (p.sat) q.set(lit, false, sx + side * 0.75, -0.1, sz + 0.3, dt); else if (p.found) q.set(false, false, px + 0.42, 0.42, pz + 0.12, dt); else q.set(false, true, hx, -0.1, hz, dt);
    }
    for (const q of this.small) { q.t += dt; if (q.t < 0) continue; q.g.visible = true; q.g.position.set(q.x + Math.sin(q.t * 0.8 + q.x) * 0.35, 0.8 + q.t * 0.75, q.z); }
    this.paint(e);
  }
  /** Only the tests use this. */
  state() { const e = this.e; return e && { phase: e.phase, ring: e.ring, waits: e.waits, holder: e.holder, next: e.next(this.me), mine: e.part(this.me), shown: e.shown(this.me), sees: [...this.lights].filter(([, q]) => q.g.visible).map(([i]) => i), hide: e.hide(this.me).at, theirs: e.hide(e.next(this.me)).at, fly: this.fly }; }
}
