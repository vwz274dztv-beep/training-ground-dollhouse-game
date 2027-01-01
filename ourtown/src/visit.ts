// Visiting a friend: the code with pictures, the knock at the door, and the friend who walks in your town.
import { cockpit, roll } from './three/cars.ts';
import { isCar } from './world/goods.ts';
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
import { mount, pace, saddleTop } from './three/zoo.ts';
import { MOUNTS, type MountId } from './world/stable.ts';
import { Duel } from './duel.ts';
import { Together } from './together.ts';
import { front, moveNext, type Front } from './world/street.ts';
import { borrowed, colour, COLOURS, END, FRIENDS, PICTURES, read, shown, Trail, VERSION, type At, type Deed, type Guise, type Msg, type Ride } from './world/visit.ts';

const MODEL: Record<(typeof PICTURES)[number], () => Object3D> = { ball: () => item('ball'), cat: () => item('cat', '#ff9d4d'), duck, balloon: () => balloon('#ff5d5d'), carrot, boat: () => boat('sail'), plant: () => item('plant'), bell, sheep, scooter, lamp: () => item('lamp'), cake: () => bake('cupcake') };
const WORDS: Record<number, string> = {
  [END.late]: 'The code was open for a long time, so the door is closed now. You can make a new one.', [END.no]: 'Your friend cannot open the door right now. Try again later.', [END.none]: 'No open door with this code. Look at the pictures together and try again.',
  [END.old]: 'One iPad has an older town. Close the game on both iPads, open it again, and try once more.', [END.full]: 'This town is full right now. Try again later.', [END.much]: 'Something went wrong. Please try again.', [END.left]: 'The door is closed now. Try again later.',
  [END.many]: 'This town is open for up to four children. Ask a grown-up: they can allow it in the grown-up area.',
};
const isMount = (r: string): r is MountId => r in MOUNTS;
const SILENT = 20_000;
/** Another child, drawn from the few numbers that arrive. */
class Friend {
  a: Person; p: Puppet; trail = new Trail(); tag = el('you friend'); ride: Ride = ''; inside = false; heard = performance.now(); private seat = new Group(); private joined = false; private hands: At['act']; private pace = 0; private px = 0; private pz = 0;
  constructor(public id: number, public name: string, public dress: Guise, public size: number) { this.a = new Person(dress); this.p = new Puppet(this.a); this.tag.textContent = name; this.a.visible = false; this.tag.style.background = COLOURS[colour(id)]; }
  join(g: Play) { this.joined = true; g.world.add(this.a, this.seat); g.layer.prepend(this.tag); /* below the speech bubbles */ }
  gone() { this.a.removeFromParent(); this.seat.removeFromParent(); this.tag.remove(); }
  wear(g: Play, name: string, dress: Guise, size: number) { const shown = this.a.visible; this.gone(); const { x, y, z, ry } = this.p; this.a = new Person(dress); this.p = new Puppet(this.a).to(x, y, z, ry, true); this.name = this.tag.textContent = name; this.dress = dress; this.size = size; this.a.visible = shown; if (this.joined) this.join(g); }
  tick(g: Play, dt: number) {
    const s = this.trail.at(performance.now()), { a, p } = this; if (!s) return;
    a.visible = true; if (s.act !== this.hands) { this.hands = s.act; if (s.act && a.doing?.m !== s.act) a.act(s.act); } a.pose = s.pose; a.walking = s.walk; p.want = this.size * (g.place === 'town' ? 1.9 : 1); p.rx = s.pose === 'lie' ? -Math.PI / 2 : 0;
    p.to(s.x, s.y, s.z, s.r, true); p.tick(dt); a.tick(dt);
    if (s.ride !== this.ride) { this.ride = s.ride; this.seat.clear(); if (s.ride) { const own = s.ride === 'bike' || s.ride === 'skate' || s.ride === 'skis' || isCar(s.ride), m = isMount(s.ride) ? mount(s.ride) : s.ride === 'scooter' ? scooter() : s.ride === 'deer' ? deer() : s.ride === 'bike' || s.ride === 'skate' || s.ride === 'skis' || isCar(s.ride) ? gear(s.ride) : boat(s.ride); if (!own && !isMount(s.ride) && s.ride !== 'scooter' && s.ride !== 'deer') m.rotation.y = Math.PI; this.seat.add(m); } }
    this.seat.position.set(s.x, (isCar(s.ride) || ['scooter', 'bike', 'skate', 'skis'].includes(s.ride)) ? -0.12 : s.ride === 'deer' ? -0.1 : isMount(s.ride) ? s.y - saddleTop(s.ride) + 0.46 * this.p.want : -0.14, s.z); a.astride = isMount(s.ride); if (isMount(s.ride)) { const d = Math.hypot(s.x - this.px, s.z - this.pz); this.pace += ((d < 2 && dt > 0 ? d / dt : 0) - this.pace) * Math.min(1, dt * 6); if (dt > 0) pace(this.seat.children[0] as Group, dt, this.pace < 0.08 ? 0 : this.pace); } this.seat.rotation.y = s.r; if (isCar(s.ride)) { const c = cockpit(s.ride), d = Math.hypot(s.x - this.px, s.z - this.pz); a.drive = { x: c.x, z: c.z, turn: 0 }; roll(this.seat.children[0], d < 2 ? d : 0, 0); } else a.drive = null; this.px = s.x; this.pz = s.z;
    const { w, h } = g.stage, q = g.stage.point(a.position.clone().add(new Vector3(0, 2.1 * p.size, 0))); // the name waits at the edge when the friend is far away
    const near = Math.abs(q.x - w / 2) < w * 3 && landAt(s.x, s.z) === landAt(g.stage.focus.x, g.stage.focus.z); this.tag.style.visibility = near ? '' : 'hidden';
    this.tag.style.left = `${Math.max(8, Math.min(w - this.tag.offsetWidth - 8, q.x - this.tag.offsetWidth / 2))}px`; this.tag.style.top = `${Math.max(96, Math.min(h - 46, q.y - this.tag.offsetHeight))}px`;
  }
}

export interface Hands {
  play: () => Play | null;
  /** A grown-up has switched visits on. */
  on: () => boolean;
  /** Up to three friends at once. */
  many: () => boolean;
  /** Puts the child into a friend's town, or back home with null. */
  move: (to: { game: Game; host: string } | null) => Promise<void>;
}
export class Visits {
  private ws: WebSocket | null = null; private role: 'host' | 'guest' | '' = ''; private inside = false; private code = '';
  private friends = new Map<number, Friend>(); private max = 1; private most = 0; private last = ''; private knocked = -1; private asked = false; private page: HTMLElement | null = null; private box = el('visits'); private news = el('news'); private drawn = '';
  private beat = 0; private heard = 0; private sent = ''; private sentAt = 0; private pinged = 0; private looked = 0; private seen = ''; private worn = '';
  duel: Duel; together: Together; private you = 0;
  constructor(private ui: HTMLElement, private h: Hands) { this.news.hidden = true; ui.append(this.box, this.news); const pals = () => this.here.map((f) => ({ id: f.id, name: f.name, x: f.p.g.position.x, z: f.p.g.position.z, pose: f.a.pose })), show = (...n: Node[]) => this.show(...n), me = () => this.you; this.together = new Together(ui, { shake: () => { this.send({ k: 'do', deed: 'shake' }); sfx.giggle(); }, play: h.play, send: (m) => this.send(m), pals, me, show, ask: (g, n) => this.duel.ask(g, n) }); this.duel = new Duel(ui, { play: h.play, send: (m, to) => this.send(m, to), pals, me, show, tog: () => this.together }); }
  private get here() { return [...this.friends.values()].filter((f) => f.inside); }
  private get waiting() { return [...this.friends.values()].filter((f) => !f.inside); }
  get active() { return this.inside; }
  /** Only the tests use this. */
  state() { const list = [...this.friends.values()].map((f) => ({ id: f.id, name: f.name, inside: f.inside, x: f.p.g.position.x, y: f.p.g.position.y, z: f.p.g.position.z, pose: f.a.pose, ride: f.ride, shown: f.a.visible, tag: f.tag.style.background })); return { role: this.role, inside: this.inside, code: this.code, friend: list[0] ?? null, friends: list, together: this.inside && this.h.play() ? this.together.state() : null }; }

  // ---- pages
  private show(...what: Node[]) { this.page?.remove(); this.page = null; this.knocked = -1; if (!what.length) return; const p = el('page'), s = el('sheet wide code'); s.append(...what); p.append(s); this.page = p; this.ui.append(p); }
  private pic(i: number) { return this.h.play()!.picture(`code${PICTURES[i]}`, MODEL[PICTURES[i]], '#ffffff'); }
  /** The first page: you invite, or you go. */
  open() {
    if (this.inside || !this.h.on()) return;
    this.show(el('', 'Visit a friend', 'h1'), el('task', this.h.many() ? 'You need two, three or four iPads with internet.' : 'You need two iPads with internet.', 'p'), this.pair(wide(this.h.many() ? 'Invite friends' : 'Invite a friend', () => this.invite(), 'sun'), wide('Go to a friend', () => this.type())), wide('Back', () => this.show()));
  }
  private pair(...b: Node[]) { const p = el('pair'); p.append(...b); return p; }
  private note(title: string, words: string) { this.show(el('', title, 'h1'), el('', words, 'p'), wide('Okay', () => this.show(), 'sun')); }
  private invite() {
    this.max = this.h.many() ? FRIENDS : 1;
    this.show(el('', 'Opening your door…', 'h1'), wide('Stop', () => this.stop())); this.call('new', 'host');
  }
  private door() {
    const row = el('codes');
    for (const c of this.code) { const e = el('slot'); if (c >= 'a') { const n = c.charCodeAt(0) - 97; e.append(this.pic(n), el('', PICTURES[n], 'small')); } else e.append(el('num', c)); row.append(e); }
    this.show(el('', 'Your door is open!', 'h1'), el('', this.max > 1 ? 'Show this to your friends, or say it on the phone.' : 'Show this to your friend, or say it on the phone.', 'p'), row, el('task', `Waiting for somebody to knock… The code works for 10 minutes, ${this.max > 1 ? 'for up to three friends' : 'and only once'}.`, 'p'),
      this.inside ? this.pair(wide('Close the door', () => { this.send({ k: 'shut' }); this.show(); }), wide('Back to the town', () => this.show(), 'sun')) : wide('Close the door', () => this.stop()));
  }
  private type() {
    let code = ''; const row = el('codes'), pads = el('keys'), nums = el('keys nums'), back = wide('Take one back', () => { code = code.slice(0, -1); paint(); });
    const add = (c: string) => { if (code.length >= 6 || (c >= 'a') !== (code.length < 3)) return; code += c; sfx.count(code.length); paint(); if (code.length === 6) { this.code = code; this.show(el('', 'Knock, knock…', 'h1'), el('', 'One moment…', 'p'), wide('Stop', () => this.stop())); this.call(code, 'guest'); } };
    PICTURES.forEach((n, i) => { const b = button('', n, () => add(String.fromCharCode(97 + i)), 'card'); b.append(this.pic(i)); pads.append(b); });
    for (let i = 0; i < 10; i++) nums.append(wide(String((i + 1) % 10), () => add(String((i + 1) % 10))));
    const paint = () => { row.replaceChildren(...Array.from({ length: 6 }, (_, i) => { const e = el(`slot ${i === code.length ? 'now' : ''}`), c = code[i]; if (c) e.append(c >= 'a' ? this.pic(c.charCodeAt(0) - 97) : el('num', c)); return e; })); pads.hidden = code.length >= 3; nums.hidden = code.length < 3; back.disabled = !code; };
    paint(); this.show(el('', 'What is the code?', 'h1'), row, pads, nums, this.pair(back, wide('Stop', () => this.show())));
  }

  // ---- the line between the two iPads
  private call(path: string, role: 'host' | 'guest') {
    this.hang(); this.role = role; this.heard = performance.now();
    const ws = this.ws = new WebSocket(`${location.origin.replace(/^http/, 'ws')}/room/${path}?v=${VERSION}&n=${this.h.many() ? FRIENDS : 1}`);
    ws.onopen = () => { if (role === 'guest') this.send({ k: 'ask' }); };
    ws.onmessage = (e) => { if (this.ws === ws) void this.hear(e.data as unknown); };
    ws.onclose = (e) => { if (this.ws === ws) void this.over(e.code); };
    this.beat = window.setInterval(() => this.pulse(), 125);
  }
  private hang() { clearInterval(this.beat); this.duel.stop(false); this.together.stop(); this.you = 0; const ws = this.ws; this.ws = null; if (ws && ws.readyState < 2) ws.close(1000); this.role = ''; this.inside = false; this.sent = this.seen = this.worn = ''; for (const f of this.friends.values()) f.gone(); this.friends.clear(); this.asked = false; this.news.hidden = true; }
  private send(m: Msg, to?: number) { if (this.ws?.readyState === 1) this.ws.send(JSON.stringify(to === undefined ? m : { ...m, to })); }
  private me(now = false) {
    const g = this.h.play(); if (!g) return;
    const m: Msg = { k: 'me', name: g.player.name, dress: outfit(g.t), tall: tall(g.t.age) }, s = JSON.stringify(m); if (now || s !== this.worn) { this.worn = s; this.send(m); }
  }
  /** The town as it looks now: for all when something changed, or for one who just came. */
  private town(to?: number) { const g = this.h.play(); if (!g || this.role !== 'host') return; const town = shown(g.t), s = JSON.stringify(town); if (to !== undefined) this.send({ k: 'town', town }, to); else if (s !== this.seen) { this.seen = s; this.send({ k: 'town', town }); } }
  /** Eight times a second, and only when something moved. */
  private pulse() {
    const now = performance.now(), g = this.h.play();
    if (!this.inside && now - this.heard > SILENT) { void this.over(0); return; }
    if (this.inside) for (const f of this.here) if (now - f.heard > SILENT) { // a guest needs the host. A host can go on with the others
      if (this.role === 'host') { this.send({ k: 'out' }, f.id); this.drop(f.id); if (this.friends.size) continue; } else if (f.id) continue;
      void this.over(0); return;
    }
    if (now - this.pinged > 7000 && this.ws?.readyState === 1) { this.pinged = now; this.ws.send('ping'); }
    if (!this.inside || !g) return;
    const { a, p } = g.folk.me, r = (n: number) => Math.round(n * 100) / 100, m: Msg = { k: 'at', x: r(p.g.position.x), y: r(p.g.position.y), z: r(p.g.position.z), r: r(p.g.rotation.y), pose: a.pose, walk: a.walking, ride: g.place === 'walk' ? g.walk.ride : '', ...(a.doing ? { act: a.doing.m } : {}) }, s = JSON.stringify(m);
    if (s !== this.sent || now - this.sentAt > 3000) { this.sent = s; this.sentAt = now; this.send(m); }
    if (now - this.looked > 1000) { this.looked = now; this.town(); this.me(); }
  }
  private async hear(data: unknown) {
    // While nobody is inside, the answer to a ping is enough. In a visit only the friends count.
    if (data === 'pong') { this.heard = performance.now(); return; }
    const m = read(data), g = this.h.play(), line = this.ws; if (!m || !g) return; const id = m.f ?? 0, host = this.role === 'host', f = this.friends.get(id); this.heard = performance.now(); if (f) f.heard = this.heard;
    if (m.k === 'code' && host) { this.code = m.code; this.door(); sfx.dress(); }
    else if (m.k === 'ask' && host) this.send({ k: 'here', names: this.names() }, id);
    else if (m.k === 'here' && !host && !this.inside) this.look(m.names);
    else if (m.k === 'me') {
      if (f && !f.inside) return; // one knock is enough
      if (f) { f.wear(g, m.name, m.dress, m.tall); return; }
      const n = new Friend(id, m.name, m.dress, m.tall); this.friends.set(id, n);
      if (host) { if (this.knocked < 0 && !this.duel.busy) this.knock(); return; }
      n.inside = true; this.together.hello(); this.most = Math.max(this.most, this.friends.size); this.me(true); this.sentAt = 0; // so that the new one sees me, too
      if (g.visiting) { n.join(g); if (this.heard - this.came > 4000) this.tell(`${n.name} came in!`); }
    }
    else if (m.k === 'bye') this.drop(id);
    else if (m.k === 'in' && !host) { this.inside = true; this.you = m.you ?? 1; }
    else if (m.k === 'at') f?.trail.push(m, performance.now());
    else if (m.k === 'do') this.deed(m.deed, f);
    else if (m.k === 'note') { if (f?.inside) this.duel.note(m.tool, m.n); }
    else if (m.k === 'ball') { if (f?.inside && g) this.together.heard(m, id); }
    else if (m.k === 'team') { if (f?.inside) this.duel.team(m, id); }
    else if (m.k === 'treat') { if (f?.inside) this.together.treat(m, id); }
    else if (m.k === 'game') { if (!f?.inside || this.together.hear(m, id)) return; if (m.s === 'ask' && this.waiting.length) this.send({ k: 'game', game: m.game, s: 'no', n: 0 }); else this.duel.hear(m, id); }
    else if (m.k === 'home' && host) { const f = this.friends.get(id); if (f?.inside) { moveNext(g.t, f.name, m.front); g.walk.street.show(); g.keep(true); } }
    else if (m.k === 'town' && !host && this.inside) {
      if (g.visiting) { g.renew(borrowed(m.town, g.t)); return; }
      const skill = () => ({ level: 0, smooth: 0 as const }), name = f?.name ?? 'Friend';
      const mine = front(g.t); this.next = { name, front: front(borrowed(m.town, g.t)) }; await this.h.move({ host: name, game: { town: borrowed(m.town, g.t), skill: skill(), shift: null, till: { skill: skill(), shift: null }, post: { skill: skill(), round: null }, park: null } });
      const n = this.h.play(); if (this.ws !== line || !n) { if (n?.visiting) await this.back(); return; } this.send({ k: 'home', front: mine });
      this.came = performance.now(); this.show(); for (const x of this.friends.values()) x.join(n); this.find(); this.me(true); this.sentAt = 0; sfx.cheer();
      n.say(n.folk.me.a, `Welcome to ${name}'s town! You are the guest here.`);
    }
  }
  private names() { const g = this.h.play(); return [g?.player.name ?? '', ...this.here.map((f) => f.name)]; }
  /** The guest looks through the window first: who is there? With only the host inside, the guest knocks at once. */
  private look(names: string[]) {
    const [host, ...more] = names, knock = () => { this.asked = true; this.me(true); wait(); };
    const wait = () => this.show(el('', 'Knock, knock…', 'h1'), el('', `${host} can see you at the door.`, 'p'), ...(more.length ? [el('task', `Inside now: ${names.join(', ')}`, 'p')] : []), wide('Stop', () => this.stop()));
    if (this.asked) wait(); else if (!more.length) knock();
    else this.show(el('', `${host}'s town`, 'h1'), el('', `Inside now: ${names.join(', ')}`, 'p'), el('task', 'Do you want to go in?', 'p'), this.pair(wide('Not now', () => this.stop()), wide('Knock', knock, 'sun')));
  }
  /** Somebody waits at the door. One after the other. */
  private knock() {
    const f = this.waiting[0], g = this.h.play()!; if (!f) { if (this.inside) this.show(); else this.door(); return; }
    const big = g.stage.thumb(new Person(f.dress), '#ffffff', 300); big.className = 'caller'; sfx.count(3); sfx.giggle();
    this.show(el('', `${f.name} is at your door!`, 'h1'), big, el('', 'Open only for somebody you know.', 'p'), this.pair(wide('Not now', () => { this.send({ k: 'no' }, f.id); this.friends.delete(f.id); this.knock(); }), wide('Come in!', () => this.welcome(f), 'sun'))); this.knocked = f.id;
  }
  private welcome(f: Friend) {
    const g = this.h.play(); if (!g || !this.friends.has(f.id)) return;
    this.send({ k: 'in' }, f.id); this.inside = f.inside = true; f.heard = this.heard = performance.now(); this.most = Math.max(this.most, this.here.length); this.sentAt = 0;
    this.me(true); this.pulse(); this.town(f.id); f.join(g); this.together.hello(); sfx.cheer(); this.roster(); if (this.waiting.length) this.knock(); else this.show();
  }
  /** Those who still wait at the door always know who is inside. */
  private roster() { if (this.role === 'host') for (const f of this.waiting) this.send({ k: 'here', names: this.names() }, f.id); }
  private drop(id: number) {
    const f = this.friends.get(id); if (!f) return; f.gone(); this.friends.delete(id); this.last = f.name;
    if (f.inside) { this.tell(`${f.name} went home.`); this.roster(); }
    if (this.role === 'host' && this.knocked === id) this.knock();
  }
  private tell(words: string) { this.news.textContent = words; this.news.hidden = false; clearTimeout(this.quiet); this.quiet = window.setTimeout(() => { this.news.hidden = true; }, 5000); }
  private quiet = 0; private came = 0;
  /** The visit is over, whoever ended it. Nobody loses anything. */
  private async over(why: number) {
    const was = this.inside, role = this.role, host = this.friends.get(0)?.name ?? 'Your friend', name = [...this.friends.values()][0]?.name ?? (this.last || 'Your friend'), next = this.most > 1 ? ' Whose town do you visit next time?' : ''; this.hang(); this.most = 0; this.last = '';
    if (this.h.play()?.visiting) await this.back();
    if (was) this.note(why === END.left ? 'What a nice visit!' : why === END.out ? `${host} says goodbye for today!` : 'The visit is over', role === 'guest' ? `You are back in your own town, and everything is as you left it.${next}` : next ? `Your friends went home. Your town is safe.${next}` : `${name} went home. Your town is safe.`);
    else this.note('Oh!', WORDS[why] ?? 'The other town does not answer. Check the internet, and try again.');
  }
  /** Stops everything quietly, and brings a guest home. */
  async stop() { this.show(); this.hang(); this.most = 0; this.last = ''; if (this.h.play()?.visiting) await this.back(); }
  /** Home again. The friend's house stays: from now on it stands in your street. */
  private next: { name: string; front: Front } | null = null;
  private async back() { const was = this.h.play(); if (was?.visiting && this.next) this.next.front = front(was.t); await this.h.move(null); const g = this.h.play(), n = this.next; this.next = null; if (g && !g.visiting && n) { moveNext(g.t, n.name, n.front); g.walk.street.show(); g.keep(true); } }

  // ---- together
  private act(deed: Deed) {
    const g = this.h.play(); if (!g) return; const { a, p } = g.folk.me;
    p.jump(deed === 'jump' ? 6.5 : 3); this.send({ k: 'do', deed }); this.sound(deed);
    if (a.pose === 'stand' && deed !== 'jump') { a.pose = deed === 'wave' ? 'wave' : 'up'; g.later(1.8, () => { if (a.pose === 'wave' || a.pose === 'up') a.pose = 'stand'; }); }
  }
  private sound(d: Deed) { if (d === 'wave' || d === 'shake') sfx.giggle(); else if (d === 'jump') sfx.bounce(); else sfx.cheer(); }
  private deed(d: Deed, f?: Friend) { this.sound(d); if (f) f.a.act(d === 'shake' ? 'shake' : null); if (d === 'shake' && f) { const g = this.h.play(), w = g?.walk; if (g && w && g.place === 'walk' && g.folk.me.a.pose === 'stand' && !w.sits && !w.bag.riding && Math.hypot(f.p.x - w.x, f.p.z - w.z) < 1.8) this.together.turn(f.p); } const t = f?.tag; if (t) { t.classList.remove('hop'); void t.offsetWidth; t.classList.add('hop'); } }
  /** To one friend. Without a name: to the one who lives here, or to the first guest. */
  private find(f: Friend | undefined = this.friends.get(0) ?? this.here[0]) { const g = this.h.play(), s = f?.trail.at(performance.now()); if (g && s) g.meet(s.x, s.z); }
  /** Everybody who is here, with a way to each of them. */
  private list() {
    const g = this.h.play(); if (!g) return; const rows = el('mates'), host = this.role === 'host';
    for (const f of this.here) {
      const row = el('mate'), face = g.stage.thumb(new Person(f.dress), '#ffffff', 200), who = el('', f.name, 'b'); row.style.borderColor = COLOURS[colour(f.id)];
      const go = wide('Go there', () => { this.show(); this.find(f); sfx.whee(); }, 'sun'); go.setAttribute('aria-label', `Go to ${f.name}`); row.append(face, who, go);
      if (host) { const bye = wide('Send home', () => this.show(el('', `Say goodbye to ${f.name}?`, 'h1'), this.pair(wide('Stay', () => this.list()), wide('Bye-bye!', () => { if (this.max < 2) { void this.stop(); return; } this.show(); this.send({ k: 'out' }, f.id); }, 'sun')))); bye.setAttribute('aria-label', `Send ${f.name} home`); row.append(bye); }
      rows.append(row);
    }
    const more = host && this.here.length < this.max ? [wide('Invite another friend', () => { this.send({ k: 'door' }); this.door(); }, 'violet')] : [];
    this.show(el('', 'Who is here?', 'h1'), rows, ...more, wide('Back to the town', () => this.show()));
  }
  /** The buttons on the left: one to begin, five during a visit. */
  private paint() {
    const g = this.h.play(), out = !!g && (g.place === 'town' || g.place === 'walk'), here = this.here, many = here.length > 1 || this.role === 'host', key = !g || this.page ? '' : this.inside ? `on ${many} ${here[0]?.name}` : this.h.on() && out ? 'off' : ''; if (key === this.drawn) return; this.drawn = key;
    const name = here[0]?.name ?? 'your friend';
    this.box.replaceChildren(...(key === 'off' ? [button(ICON.friend, 'Visit a friend', () => this.open(), 'violet')] : key ? [button(ICON.wave, 'Wave', () => this.act('wave'), 'sun'), button(ICON.up, 'Jump', () => this.act('jump')), button(ICON.star, 'Cheer', () => this.act('cheer')), button(ICON.music, 'Play together', () => this.duel.menu(), 'sun'), many ? button(ICON.friend, 'Friends', () => this.list(), 'violet') : button(ICON.friend, `Go to ${name}`, () => { this.find(); sfx.whee(); }, 'violet'), button(ICON.home, g!.visiting ? 'Go home' : 'End the visit', () => this.sure())] : []));
  }
  private sure() { const guest = !!this.h.play()?.visiting, here = this.here; this.show(el('', guest ? 'Go home now?' : here.length > 1 ? 'Say goodbye to all your friends?' : `Say goodbye to ${here[0]?.name ?? 'your friend'}?`, 'h1'), this.pair(wide('Stay', () => this.show()), wide('Bye-bye!', () => void this.stop(), 'sun'))); }
  /** After everything else has moved. */
  tick(dt: number) { const g = this.h.play(); this.paint(); if (this.inside) { this.duel.tick(dt); this.together.tick(dt); if (this.role === 'host' && !this.page && this.knocked < 0 && !this.duel.busy && !this.together.still && this.waiting.length) this.knock(); } if (g && this.inside) for (const f of this.friends.values()) if (f.inside) f.tick(g, dt); }
}
