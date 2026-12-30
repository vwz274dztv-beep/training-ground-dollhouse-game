// Visiting a friend: the code with pictures, the knock at the door, and the friend who walks in your town.
import { Group, type Object3D, Vector3 } from 'three';
import type { Play } from './play.ts';
import { Puppet } from './play.ts';
import type { Game } from './save/family.ts';
import { outfit } from './careers.ts';
import { sfx } from './sound/sound.ts';
import { bake, bell, item } from './three/models.ts';
import { Person } from './three/person.ts';
import { balloon, carrot, duck, scooter, sheep } from './three/places.ts';
import { gear } from './three/metro.ts';
import { boat, deer } from './three/venues.ts';
import { button, el, ICON, wide } from './ui.ts';
import { tall } from './world/career.ts';
import { landAt } from './world/streets.ts';
import { borrowed, END, PICTURES, read, shown, Trail, VERSION, type Deed, type Guise, type Msg, type Ride } from './world/visit.ts';

const MODEL: Record<(typeof PICTURES)[number], () => Object3D> = { ball: () => item('ball'), cat: () => item('cat', '#ff9d4d'), duck, balloon: () => balloon('#ff5d5d'), carrot, boat: () => boat('sail'), plant: () => item('plant'), bell, sheep, scooter, lamp: () => item('lamp'), cake: () => bake('cupcake') };
const WORDS: Record<number, string> = {
  [END.late]: 'The code was open for a long time, so the door is closed now. You can make a new one.', [END.no]: 'Your friend cannot open the door right now. Try again later.', [END.none]: 'No open door with this code. Look at the pictures together and try again.',
  [END.old]: 'One iPad has an older town. Close the game on both iPads, open it again, and try once more.', [END.full]: 'Somebody is at this door already.', [END.much]: 'Something went wrong. Please try again.',
};
const SILENT = 20_000;
/** The other child, drawn from the few numbers that arrive. */
class Friend {
  a: Person; p: Puppet; trail = new Trail(); tag = el('you friend'); ride: Ride = ''; private seat = new Group();
  constructor(public name: string, public dress: Guise, public size: number) { this.a = new Person(dress); this.p = new Puppet(this.a); this.tag.textContent = name; this.a.visible = false; }
  join(g: Play) { g.world.add(this.a, this.seat); g.layer.append(this.tag); }
  gone() { this.a.removeFromParent(); this.seat.removeFromParent(); this.tag.remove(); }
  wear(g: Play, name: string, dress: Guise, size: number) { this.gone(); const { x, y, z, ry } = this.p; this.a = new Person(dress); this.p = new Puppet(this.a).to(x, y, z, ry, true); this.name = this.tag.textContent = name; this.dress = dress; this.size = size; this.join(g); }
  tick(g: Play, dt: number) {
    const s = this.trail.at(performance.now()), { a, p } = this; if (!s) return;
    a.visible = true; a.pose = s.pose; a.walking = s.walk; p.want = this.size * (g.place === 'town' ? 1.9 : 1); p.rx = s.pose === 'lie' ? -Math.PI / 2 : 0;
    p.to(s.x, s.y, s.z, s.r, true); p.tick(dt); a.tick(dt);
    if (s.ride !== this.ride) { this.ride = s.ride; this.seat.clear(); if (s.ride) { const own = s.ride === 'bike' || s.ride === 'skate' || s.ride === 'skis' || s.ride === 'car' || s.ride === 'sport' || s.ride === 'classic', m = s.ride === 'scooter' ? scooter() : s.ride === 'deer' ? deer() : s.ride === 'bike' || s.ride === 'skate' || s.ride === 'skis' || s.ride === 'car' || s.ride === 'sport' || s.ride === 'classic' ? gear(s.ride) : boat(s.ride); if (!own && s.ride !== 'scooter' && s.ride !== 'deer') m.rotation.y = Math.PI; this.seat.add(m); } }
    this.seat.position.set(s.x, ['scooter', 'bike', 'skate', 'skis', 'car', 'sport', 'classic'].includes(s.ride) ? -0.12 : s.ride === 'deer' ? -0.1 : -0.14, s.z); this.seat.rotation.y = s.r;
    const { w, h } = g.stage, q = g.stage.point(a.position.clone().add(new Vector3(0, 2.1 * p.size, 0))); // the name waits at the edge when the friend is far away
    const near = Math.abs(q.x - w / 2) < w * 3 && landAt(s.x, s.z) === landAt(g.stage.focus.x, g.stage.focus.z); this.tag.style.visibility = near ? '' : 'hidden';
    this.tag.style.left = `${Math.max(8, Math.min(w - this.tag.offsetWidth - 8, q.x - this.tag.offsetWidth / 2))}px`; this.tag.style.top = `${Math.max(96, Math.min(h - 46, q.y - this.tag.offsetHeight))}px`;
  }
}

export interface Hands {
  play: () => Play | null;
  /** A grown-up has switched visits on. */
  on: () => boolean;
  /** Puts the child into a friend's town, or back home with null. */
  move: (to: { game: Game; host: string } | null) => Promise<void>;
}
export class Visits {
  private ws: WebSocket | null = null; private role: 'host' | 'guest' | '' = ''; private inside = false; private code = '';
  private friend: Friend | null = null; private page: HTMLElement | null = null; private box = el('visits'); private drawn = '';
  private beat = 0; private heard = 0; private sent = ''; private sentAt = 0; private pinged = 0; private looked = 0; private seen = ''; private worn = '';
  constructor(private ui: HTMLElement, private h: Hands) { ui.append(this.box); }
  get active() { return this.inside; }
  /** Only the tests use this. */
  state() { return { role: this.role, inside: this.inside, code: this.code, friend: this.friend && { name: this.friend.name, x: this.friend.p.g.position.x, z: this.friend.p.g.position.z, pose: this.friend.a.pose, ride: this.friend.ride, shown: this.friend.a.visible } }; }

  // ---- pages
  private show(...what: Node[]) { this.page?.remove(); this.page = null; if (!what.length) return; const p = el('page'), s = el('sheet wide code'); s.append(...what); p.append(s); this.page = p; this.ui.append(p); }
  private pic(i: number) { return this.h.play()!.picture(`code${PICTURES[i]}`, MODEL[PICTURES[i]], '#ffffff'); }
  /** The first page: you invite, or you go. */
  open() {
    if (this.inside || !this.h.on()) return;
    this.show(el('', 'Visit a friend', 'h1'), el('task', 'You need two iPads with internet.', 'p'), this.pair(wide('Invite a friend', () => this.invite(), 'sun'), wide('Go to a friend', () => this.type())), wide('Back', () => this.show()));
  }
  private pair(...b: Node[]) { const p = el('pair'); p.append(...b); return p; }
  private note(title: string, words: string) { this.show(el('', title, 'h1'), el('', words, 'p'), wide('Okay', () => this.show(), 'sun')); }
  private invite() {
    this.show(el('', 'Opening your door…', 'h1'), wide('Stop', () => this.stop())); this.call('new', 'host');
  }
  private door() {
    const row = el('codes');
    for (const c of this.code) { const e = el('slot'); if (c >= 'a') { const n = c.charCodeAt(0) - 97; e.append(this.pic(n), el('', PICTURES[n], 'small')); } else e.append(el('num', c)); row.append(e); }
    this.show(el('', 'Your door is open!', 'h1'), el('', 'Show this to your friend, or say it on the phone.', 'p'), row, el('task', 'Waiting for somebody to knock… The code works for 10 minutes, and only once.', 'p'), wide('Close the door', () => this.stop()));
  }
  private type() {
    let code = ''; const row = el('codes'), pads = el('keys'), nums = el('keys nums'), back = wide('Take one back', () => { code = code.slice(0, -1); paint(); });
    const add = (c: string) => { if (code.length >= 6 || (c >= 'a') !== (code.length < 3)) return; code += c; sfx.count(code.length); paint(); if (code.length === 6) { this.code = code; this.show(el('', 'Knock, knock…', 'h1'), el('', 'Your friend can see you at the door.', 'p'), wide('Stop', () => this.stop())); this.call(code, 'guest'); } };
    PICTURES.forEach((n, i) => { const b = button('', n, () => add(String.fromCharCode(97 + i)), 'card'); b.append(this.pic(i)); pads.append(b); });
    for (let i = 0; i < 10; i++) nums.append(wide(String((i + 1) % 10), () => add(String((i + 1) % 10))));
    const paint = () => { row.replaceChildren(...Array.from({ length: 6 }, (_, i) => { const e = el(`slot ${i === code.length ? 'now' : ''}`), c = code[i]; if (c) e.append(c >= 'a' ? this.pic(c.charCodeAt(0) - 97) : el('num', c)); return e; })); pads.hidden = code.length >= 3; nums.hidden = code.length < 3; back.disabled = !code; };
    paint(); this.show(el('', 'What is the code?', 'h1'), row, pads, nums, this.pair(back, wide('Stop', () => this.show())));
  }

  // ---- the line between the two iPads
  private call(path: string, role: 'host' | 'guest') {
    this.hang(); this.role = role; this.heard = performance.now();
    const ws = this.ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/room/${path}?v=${VERSION}`);
    ws.onopen = () => { if (role === 'guest') this.me(true); };
    ws.onmessage = (e) => { if (this.ws === ws) void this.hear(e.data as unknown); };
    ws.onclose = (e) => { if (this.ws === ws) void this.over(e.code); };
    this.beat = window.setInterval(() => this.pulse(), 125);
  }
  private hang() { clearInterval(this.beat); const ws = this.ws; this.ws = null; if (ws && ws.readyState < 2) ws.close(1000); this.role = ''; this.inside = false; this.sent = this.seen = this.worn = ''; this.friend?.gone(); this.friend = null; }
  private send(m: Msg) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(m)); }
  private me(now = false) {
    const g = this.h.play(); if (!g) return;
    const m: Msg = { k: 'me', name: g.player.name, dress: outfit(g.t), tall: tall(g.t.age) }, s = JSON.stringify(m); if (now || s !== this.worn) { this.worn = s; this.send(m); }
  }
  private town() { const g = this.h.play(); if (!g || this.role !== 'host') return; const town = shown(g.t), s = JSON.stringify(town); if (s !== this.seen) { this.seen = s; this.send({ k: 'town', town }); } }
  /** Eight times a second, and only when something moved. */
  private pulse() {
    const now = performance.now(), g = this.h.play();
    if (now - this.heard > SILENT) { void this.over(0); return; }
    if (now - this.pinged > 7000 && this.ws?.readyState === 1) { this.pinged = now; this.ws.send('ping'); }
    if (!this.inside || !g) return;
    const { a, p } = g.folk.me, r = (n: number) => Math.round(n * 100) / 100, m: Msg = { k: 'at', x: r(p.g.position.x), y: r(p.g.position.y), z: r(p.g.position.z), r: r(p.g.rotation.y), pose: a.pose, walk: a.walking, ride: g.place === 'walk' ? g.walk.ride : '' }, s = JSON.stringify(m);
    if (s !== this.sent || now - this.sentAt > 3000) { this.sent = s; this.sentAt = now; this.send(m); }
    if (now - this.looked > 1000) { this.looked = now; this.town(); this.me(); }
  }
  private async hear(data: unknown) {
    // While nobody is inside, the answer to a ping is enough. In a visit only the friend counts.
    if (data === 'pong') { if (!this.inside) this.heard = performance.now(); return; }
    const m = read(data), g = this.h.play(), line = this.ws; if (!m || !g) return; this.heard = performance.now();
    if (m.k === 'code' && this.role === 'host') { this.code = m.code; this.door(); sfx.dress(); }
    else if (m.k === 'me') {
      if (this.friend && !this.inside) return; // one knock is enough
      if (this.friend) this.friend.wear(g, m.name, m.dress, m.tall); else this.friend = new Friend(m.name, m.dress, m.tall);
      if (!this.inside && this.role === 'host') this.knock(); else if (this.inside) this.friend.join(g);
    }
    else if (m.k === 'bye' && this.role === 'host' && !this.inside) { this.friend = null; this.door(); }
    else if (m.k === 'in' && this.role === 'guest') this.inside = true;
    else if (m.k === 'at') this.friend?.trail.push(m, performance.now());
    else if (m.k === 'do') this.deed(m.deed);
    else if (m.k === 'town' && this.role === 'guest' && this.inside) {
      if (g.visiting) { g.renew(borrowed(m.town, g.t)); return; }
      const skill = () => ({ level: 0, smooth: 0 as const }), host = this.friend?.name ?? 'Friend';
      await this.h.move({ host, game: { town: borrowed(m.town, g.t), skill: skill(), shift: null, till: { skill: skill(), shift: null }, post: { skill: skill(), round: null }, park: null } });
      const n = this.h.play(); if (this.ws !== line || !n) { if (n?.visiting) await this.h.move(null); return; }
      this.show(); this.friend?.join(n); this.find(); this.me(true); sfx.cheer();
      n.say(n.folk.me.a, `Welcome to ${host}'s town! You are the guest here.`);
    }
  }
  private knock() {
    const f = this.friend!, g = this.h.play()!, big = g.stage.thumb(new Person(f.dress), '#ffffff', 300); big.className = 'caller'; sfx.count(3); sfx.giggle();
    this.show(el('', `${f.name} is at your door!`, 'h1'), big, el('', 'Open only for somebody you know.', 'p'), this.pair(wide('Not now', () => { this.send({ k: 'no' }); this.friend = null; this.door(); }), wide('Come in!', () => this.welcome(), 'sun')));
  }
  private welcome() {
    const g = this.h.play(); if (!g || !this.friend) return;
    this.send({ k: 'in' }); this.inside = true; this.heard = performance.now(); this.me(true); this.pulse(); this.town(); this.friend.join(g); this.show(); sfx.cheer();
  }
  /** The visit is over, whoever ended it. Nobody loses anything. */
  private async over(why: number) {
    const was = this.inside, role = this.role, name = this.friend?.name ?? 'Your friend'; this.hang();
    if (this.h.play()?.visiting) await this.h.move(null);
    if (was) this.note(why === END.left ? 'What a nice visit!' : 'The visit is over', role === 'guest' ? 'You are back in your own town, and everything is as you left it.' : `${name} went home. Your town is safe.`);
    else this.note('Oh!', WORDS[why] ?? 'The other town does not answer. Check the internet, and try again.');
  }
  /** Stops everything quietly, and brings a guest home. */
  async stop() { this.show(); this.hang(); if (this.h.play()?.visiting) await this.h.move(null); }

  // ---- together
  private act(deed: Deed) {
    const g = this.h.play(); if (!g) return; const { a, p } = g.folk.me;
    p.jump(deed === 'jump' ? 6.5 : 3); this.send({ k: 'do', deed }); this.sound(deed);
    if (a.pose === 'stand' && deed !== 'jump') { a.pose = deed === 'wave' ? 'wave' : 'up'; g.later(1.8, () => { if (a.pose === 'wave' || a.pose === 'up') a.pose = 'stand'; }); }
  }
  private sound(d: Deed) { if (d === 'wave') sfx.giggle(); else if (d === 'jump') sfx.bounce(); else sfx.cheer(); }
  private deed(d: Deed) { this.sound(d); const t = this.friend?.tag; if (t) { t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); } }
  private find() { const g = this.h.play(), s = this.friend?.trail.at(performance.now()); if (g && s) g.meet(s.x, s.z); }
  /** The buttons on the left: one to begin, five during a visit. */
  private paint() {
    const g = this.h.play(), out = !!g && (g.place === 'town' || g.place === 'walk'), key = !g || this.page ? '' : this.inside ? `on ${this.friend?.name}` : this.h.on() && out ? 'off' : ''; if (key === this.drawn) return; this.drawn = key;
    const name = this.friend?.name ?? 'your friend';
    this.box.replaceChildren(...(key === 'off' ? [button(ICON.friend, 'Visit a friend', () => this.open(), 'violet')] : key ? [button(ICON.wave, 'Wave', () => this.act('wave'), 'sun'), button(ICON.up, 'Jump', () => this.act('jump')), button(ICON.star, 'Cheer', () => this.act('cheer')), button(ICON.friend, `Go to ${name}`, () => { this.find(); sfx.whee(); }, 'violet'), button(ICON.home, g!.visiting ? 'Go home' : 'End the visit', () => this.sure())] : []));
  }
  private sure() { const guest = !!this.h.play()?.visiting; this.show(el('', guest ? 'Go home now?' : `Say goodbye to ${this.friend?.name}?`, 'h1'), this.pair(wide('Stay', () => this.show()), wide('Bye-bye!', () => void this.stop(), 'sun'))); }
  /** After everything else has moved. */
  tick(dt: number) { const g = this.h.play(); this.paint(); if (g && this.inside) this.friend?.tick(g, dt); }
}
