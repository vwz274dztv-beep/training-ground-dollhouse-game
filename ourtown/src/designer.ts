// Designing the villa: the owner chooses what each room is, how it looks, what stands in it, and how the house and the garden look outside. Friends see it, and only the owner can change it.
import { Group, Plane, Vector3, type Mesh } from 'three';
import type { Play } from './play.ts';
import { Puppet } from './play.ts';
import { sfx } from './sound/sound.ts';
import { item, LIGHTS } from './three/models.ts';
import { Bubbles } from './three/bubbles.ts';
import { cabin, field, free, outside, roof, room, shaft, storey, topView } from './three/palace.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { View } from './three/stage.ts';
import type { Walk } from './walk.ts';
import { homeCost } from './world/goods.ts';
import { market, TIDE } from './world/estate.ts';
import { addFloor, addLand, back, BACK, become, BIGGEST, bring, built, dress, EXTRAS, FENCES, FIELD_, FIELDS, floorOf, floorPrice, FLOORS as MOST_, floors, grow, HIGH, landPrice, LIFT, middle, NAMES, ONCE, onTop, OUTS, paint, POOLS, put, ROOMS, sellVilla, slotAt, SLOTS, snap, store, STYLES, surprise, thing, turn, villaWorth, wall, WESTEND, whole, type Extra, type Out, type RoomKind, type RoomLook } from './world/palace.ts';
import { near, route, HILLS } from './world/streets.ts';
import { CURTAINS, FLOORS, GROUNDS, PAPERS, ROOFS, THEMES_, WALLS } from './world/style.ts';
import { GROWN, kind, KINDS, type Item, type KindId } from './world/town.ts';

const WALL = new Plane(new Vector3(0, 0, 1), -BACK), PAINT = ['#7b61e0', '#3b82f6', '#1fae9b', '#62c76b', '#ffc83d', '#ff7a59', '#ff7da0', '#ffffff', '#d28f48', '#4b3a86'], WATER = ['#4fc8f0', '#2f9fc8', '#3fae9a', '#7b61e0', '#ff9dc8', '#8fe0ee'], STONE = ['#f3e6d2', '#ffffff', '#cfc7dc', '#d8bd96', '#ffd9e4', '#8fd07a'];
const MAIN: Record<RoomKind, string> = { bed: 'Bed', bath: 'Bathtub', kitchen: 'Kitchen cupboards', cinema: 'Cinema sofa', dance: 'Music corner', bowl: 'Bowling board', gym: 'Running machine', books: 'Shelves', play: 'Ball pool', office: 'Desk', spa: 'Whirlpool', free: '' };
/** Places that are not rooms have numbers from here. */
const POOL_ = 100, GATE_ = 101, WEST_ = 102, ALL = 103, SPOTS = ['Pool', 'Gate and garden', 'The big garden', 'The whole house'] as const, LEVELS = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Fourth floor'];
type Tab = 'room' | 'things' | 'garden' | 'out' | 'build';
export class Designer {
  group = new Group(); on = false;
  private rooms: { m: Mesh; key: string }[] = []; private out: Group | null = null; private outKey = ''; private items = new Map<string, { p: Puppet; key: string }>(); private tops: { m: Mesh; key: string }[] = []; private roof_: Mesh | null = null; private roofKey = ''; private lift: { m: Mesh; n: number } | null = null; private land_: { m: Mesh; key: string } | null = null; private high_ = 99; private dive: { f: () => void; from: number; to: number; t: number } | null = null; private car = cabin(); private baths = [0, 1, 2].map(() => new Bubbles());
  private up_ = button(ICON.next, 'One floor up', () => this.climb(1), 'homeward design lift up'); private down_ = button(ICON.next, 'One floor down', () => this.climb(-1), 'homeward design lift down');
  private panel = el('panel villa'); private tab: Tab = 'room'; private at = 0; private was: string[] = []; private chosen = ''; private hand: { id: number; sx: number; sy: number; item: string; moved: boolean; dx: number; dz: number } | null = null;
  private start = button(ICON.paint, 'Design my villa', () => this.open(), 'homeward design sun');
  constructor(private g: Play, private w: Walk) { this.panel.hidden = this.start.hidden = true; this.start.append(el('', 'Design my villa', 'span')); g.layer.append(this.panel, this.start, this.up_, this.down_); this.up_.hidden = this.down_.hidden = true; this.car.visible = false; this.group.add(this.car, ...this.baths); }
  private get t() { return this.g.t; } private get p() { return this.g.t.palace; }

  // ---- drawing what the design says
  draw(now = false) {
    const p = this.p; const n = floors(p), gone = (o: { m: Mesh } | null) => { if (o) { o.m.removeFromParent(); o.m.geometry.dispose(); } }; while (this.rooms.length > p.rooms.length) gone(this.rooms.pop()!); while (this.tops.length > n) gone(this.tops.pop()!);
    for (let i = 0; i < p.rooms.length; i++) { const key = JSON.stringify(p.rooms[i]), r = this.rooms[i]; if (r?.key === key) continue; if (r) { r.m.removeFromParent(); r.m.geometry.dispose(); } const m = room(p.rooms[i]); m.position.set(middle(i), floorOf(i) * HIGH, BACK); this.group.add(m); this.rooms[i] = { m, key }; }
    for (let f = 0; f < n; f++) { const key = `${p.out.wall}${p.out.roof}${p.open.filter((i) => floorOf(i) === f)}`; if (this.tops[f]?.key === key) continue; gone(this.tops[f] ?? null); const m = storey(f, p.out, p.open); this.group.add(m); this.tops[f] = { m, key }; }
    const top = JSON.stringify([p.out.style, p.out.wall, p.out.roof, p.out.extras.includes('lights')]); if (top !== this.roofKey) { this.roofKey = top; if (this.roof_) gone({ m: this.roof_ }); this.group.add((this.roof_ = roof(p.out))); } this.roof_!.position.y = (n - 1) * HIGH;
    if (n > 1 ? this.lift?.n !== n : this.lift) { gone(this.lift); this.lift = null; if (n > 1) { const m = shaft(n); this.group.add(m); this.lift = { m, n }; } } this.car.visible = n > 1 && this.t.villa;
    const land = p.land ? `${p.land}${p.out.fence}` : ''; if (land !== (this.land_?.key ?? '')) { gone(this.land_); this.land_ = null; if (land) { const m = field(p.land, p.out); this.group.add(m); this.land_ = { m, key: land }; } }
    const key = JSON.stringify(p.out); if (key !== this.outKey) { this.outKey = key; if (this.out) { this.out.removeFromParent(); free(this.out); } this.group.add((this.out = outside(p.out))); }
    const show = this.t.villa; for (const [id, o] of this.items) if (!show || !thing(p, id)) { o.p.g.removeFromParent(); this.items.delete(id); } if (!show) return;
    for (const i of p.things) {
      const look = `${i.kind}${i.colour}${!!i.lit}`; let o = this.items.get(i.id); if (!o) { const g = new Group(); g.add(item(i.kind, i.colour, i.lit)); this.group.add(g); this.items.set(i.id, (o = { p: new Puppet(g), key: look })); o.p.to(...this.spot(i), true); o.p.size = o.p.want = GROWN[(i.big ?? 1) - 1]; if (!now && this.on) { o.p.size = 0.2; o.p.hop = 0.9; } }
      else if (o.key !== look) { o.key = look; o.p.g.clear(); o.p.g.add(item(i.kind, i.colour, i.lit)); } o.p.want = GROWN[(i.big ?? 1) - 1]; if (!o.p.held) o.p.to(...this.spot(i)); o.p.g.visible = (i.f ?? 0) <= this.high_;
    } this.layers();
  }
  /** Floors above the one you are on are lifted away, like the front of a dollhouse. */
  private layers() { const h = this.high_; this.rooms.forEach((r, i) => { r.m.visible = floorOf(i) <= h; }); this.tops.forEach((r, f) => { r.m.visible = f <= h; }); if (this.roof_) this.roof_.visible = h >= floors(this.p) - 1; }
  /** The lift goes up and down with the child in it. */
  climb(by: number) {
    const p = this.p, to = Math.max(0, Math.min(floors(p) - 1, p.at + by)); if (to === p.at || this.dive || this.w.sits) return; const { a, p: me } = this.g.folk.me; sfx.lift(); this.g.bubble.hide(); a.walking = false; [this.w.x, this.w.z] = [LIFT[0], LIFT[1] - 1.5]; me.to(this.w.x, p.at * HIGH - 0.1, this.w.z, 0, true); this.car.position.y = p.at * HIGH - 0.12;
    this.dive = { from: p.at, to, t: 0, f: () => { p.at = to; [this.w.x, this.w.z] = [LIFT[0] - 0.3, LIFT[1] + 0.9]; me.to(this.w.x, to * HIGH - 0.1, this.w.z, 0); sfx.bell(); this.g.frameView(); } };
  }
  get climbing() { return !!this.dive; }
  /** How high the lift is now, while somebody is in it. */
  private rise(dt: number) { const d = this.dive; if (!d) return; d.t += dt / (0.9 + 0.5 * Math.abs(d.to - d.from)); const k = Math.min(1, d.t), e = k * k * (3 - 2 * k), y = (d.from + (d.to - d.from) * e) * HIGH - 0.1; this.car.position.set(LIFT[0], y - 0.02, LIFT[1] - 1.55); this.g.folk.me.p.to(LIFT[0], y, LIFT[1] - 1.5, 0, true); if (k >= 1) { this.dive = null; d.f(); } }
  private spot(i: Item): [number, number, number, number] { const k = kind(i.kind), o = i.on && thing(this.p, i.on), y = (i.f ?? 0) * HIGH; return k.wall ? [i.x, y + 1.85, BACK + 0.06, 0] : [i.x, y + (o ? kind(o.kind).top! - 0.09 : k.flat ? -0.085 : -0.09), i.z, (i.turn * Math.PI) / 2]; }
  body(id: string) { return this.items.get(id)?.p; }
  private wait = 0;
  tick(dt: number, near_: boolean, land: boolean) { this.start.hidden = this.on || !near_ || !this.t.villa || !!this.g.visiting || this.w.sits || !!this.w.bag.riding; if (!land && this.outKey) return; if (this.on || (this.wait -= dt) <= 0) { this.wait = 0.2; this.draw(true); } const p = this.p, inside = land && near_ && this.t.villa && slotAt(this.w.x, this.w.z) >= 0, high = this.on ? (this.at < 100 ? floorOf(this.at) : 99) : this.dive ? Math.max(this.dive.from, this.dive.to) : inside || p.at ? p.at : 99; if (high !== this.high_) { this.high_ = high; this.draw(true); } this.rise(dt); if (!this.dive) this.car.position.set(LIFT[0], p.at * HIGH - 0.12, LIFT[1] - 1.55);
    const lift = !this.on && !this.dive && !this.w.sits && this.t.villa && floors(p) > 1 && (inside || p.at > 0 || Math.hypot(this.w.x - LIFT[0], this.w.z - LIFT[1]) < 3); this.up_.hidden = !lift || p.at >= floors(p) - 1; this.down_.hidden = !lift || p.at < 1;
    const beds = this.out?.getObjectByName('beds'); if (beds) beds.visible = !(this.on && this.at < 100); if (this.on) this.g.folk.me.a.visible = false; for (const o of this.items.values()) o.p.tick(dt); }
  /** Foam in the bath where somebody sits, and steam bubbles in whirlpools. */
  foam(dt: number, at: [number, number, number, number, number] | null, n = 0) { const b = this.baths[n]; if (at) b.at(...at); b.tick(dt, !!at); }

  // ---- in and out
  open(tab?: Tab) {
    if (!this.t.villa || this.g.visiting) return; const s = slotAt(this.w.x, this.w.z, this.p.at); this.on = true; this.was = []; this.tab = s >= 0 ? 'room' : 'out'; this.at = s < 0 ? ALL : s; if (tab) { this.tab = tab; this.at = ALL; } this.g.bubble.hide(); this.g.open(false); this.g.layer.classList.add('designing'); this.panel.hidden = false; sfx.lift(); this.fill(true); this.g.frameView();
  }
  close(gone = false) {
    if (!this.on) return; this.on = false; this.choose(''); this.drop(); this.panel.hidden = true; this.g.layer.classList.remove('designing'); this.draw(); this.g.folk.me.a.visible = true; if (gone) { this.g.keep(true); return; }
    // Nobody stands inside a wall or behind their own sofas.
    if (this.at < 100) this.p.at = floorOf(this.at); else if (this.p.at) this.p.at = 0; const up = this.p.at > 0, to: [number, number] = this.at < 100 ? [middle(this.at), 409.8] : this.at === POOL_ ? [322, 415.2] : this.at === WEST_ ? [WESTEND - 1.5, 424] : [this.w.x, this.w.z], q = near(this.t, ...to), safe = route(this.t, up ? [LIFT[0], LIFT[1] + 1] : [HILLS.gate[0], HILLS.gate[1]], q).length > 0; [this.w.x, this.w.z] = safe ? q : up ? [LIFT[0], LIFT[1] + 1] : near(this.t, 340, 424.4);
    this.g.folk.me.a.visible = true; this.g.folk.me.p.to(this.w.x, this.p.at * HIGH - 0.1, this.w.z, 0, true); this.g.frameView(); this.g.money(); this.g.keep(true); this.w.think(safe ? 'This is my house. I thought of every corner of it myself.' : 'Oops, the room is so full that I cannot get in! I should move something.');
  }
  view(): View { const n = floors(this.p), l = this.p.land; return this.at < 100 ? { x: middle(this.at), y: 1.35 + floorOf(this.at) * HIGH, z: 407.2, w: 7.4, h: 6.2, pitch: 0.42 } : this.at === POOL_ ? { x: 322, y: 0.6, z: 418.4, w: 20, h: 11, pitch: 0.6 } : this.at === GATE_ ? { x: 338, y: 1.2, z: 420.5, w: 16, h: 10, pitch: 0.5 } : this.at === WEST_ ? { x: WESTEND - (l * FIELD_) / 2, y: 0, z: 423, w: Math.max(32, l * FIELD_ + 6), h: 25, pitch: 0.72 } : { x: 325, y: 3.4 + (n - 1) * 1.6, z: 409, w: 43 + n * 2, h: 17 + (n - 1) * 4, pitch: 0.3 }; }
  /** Where the arrows lead: every room, and then outside. */
  private get round() { return [...this.p.rooms.keys(), POOL_, GATE_, ...(this.p.land ? [WEST_] : []), ALL]; }
  private go(n: number) { this.choose(''); const l = this.round; this.at = l[(l.indexOf(this.at) + n + l.length) % l.length]; if (this.tab === 'room' && this.at >= 100) this.tab = this.at === WEST_ ? 'garden' : 'out'; else if ((this.tab === 'out' || this.tab === 'garden') && this.at < 100) this.tab = 'room'; sfx.lift(); this.fill(true); this.g.frameView(); }

  // ---- the panel
  private step(f: () => void, much = false) {
    this.was.push(snap(this.p)); if (this.was.length > 30) this.was.shift(); this.choose(''); f(); this.after(much);
  }
  private after(much = false) { this.draw(); if (much) { sfx.blend(); this.g.later(0.35, () => sfx.cheer()); for (const o of this.items.values()) o.p.boing(3); } else sfx.dress(); this.g.keep(); this.fill(); }
  private put_(n: number) { if (n) this.tell(`${n} ${n === 1 ? 'thing has' : 'things have'} no place here now. ${n === 1 ? 'It waits' : 'They wait'} in the cupboard.`); }
  private tell(words: string) { const old = this.g.layer.querySelector('.quietly'); old?.remove(); const s = el('quietly', words); this.g.layer.append(s); setTimeout(() => s.remove(), 3200); }
  private pic(key: string, make: () => Mesh | Group, back_ = '#eaf7ff') { const made: (Mesh | Group)[] = [], c = this.g.picture(`villa${key}`, () => { const m = make(); made.push(m); return m; }, back_); for (const m of made) free(m); return c; }
  fill(top = false) {
    const p = this.p, list = el('list'), old = this.panel.querySelector('.list'), keep = top ? [0, 0] : [old?.scrollTop ?? 0, old?.scrollLeft ?? 0], inRoom = this.at < 100;
    const nav = el('tabs where'), name = inRoom ? `${ROOMS[p.rooms[this.at].is]}${floors(p) > 1 ? ` · ${LEVELS[floorOf(this.at)]}` : ''}` : SPOTS[this.at - 100], prev = button(ICON.next, 'Room before', () => this.go(-1), 'prev'), next = button(ICON.next, 'Next room', () => this.go(1)); nav.append(prev, el('', name, 'b'), next);
    this.panel.classList.toggle('building', this.tab === 'build');
    const tabs = el('tabs'), tab = (id: Tab, label: string) => { const b = button('', label, () => { this.choose(''); this.tab = id; if (id === 'room' && this.at >= 100) this.at = this.p.at * SLOTS; if (id === 'out' && (this.at < 100 || this.at === WEST_)) this.at = ALL; if (id === 'build') this.at = ALL; if (id === 'garden' && (this.at < 100 || this.at === ALL)) this.at = this.p.land ? WEST_ : GATE_; this.fill(true); this.g.frameView(); }, `tab ${this.tab === id ? 'chosen' : ''}`); b.textContent = label; tabs.append(b); }; tab('room', 'Room'); tab('things', 'Things'); tab('garden', 'Garden'); tab('out', 'Outside'); tab('build', 'Build');
    const head = (s: string) => list.append(el('head', s)), card = (label: string, pic: HTMLElement, on: boolean, f: () => void, words = label.replace(/^[^:]*: /, '')) => { const b = button('', label, f, `card ${on ? 'chosen' : ''}`); b.append(pic, el('', words, 'span')); list.append(b); }, colours = (cs: string[], now: string, label: string, set: (c: string) => void) => cs.forEach((c, i) => { const b = button('', `${label} ${i + 1}`, () => this.step(() => set(c)), `swatch ${now === c ? 'chosen' : ''}`); b.style.setProperty('--c', c); list.append(b); }), star = () => { const d = el('surprise'); d.innerHTML = ICON.star; return d; }, line = (words: string, f: () => void) => list.append(wide(words, f, 'all'));
    if (this.tab !== 'things' && this.was.length) line('Back one step', () => { const s = this.was.pop(); if (!s) return; this.choose(''); this.put_(back(this.t, s)); this.after(); });
    if (this.tab === 'room' && inRoom) this.roomPage(p.rooms[this.at], { head, card, colours, line, star });
    if (this.tab === 'out') this.outPage(p.out, { head, card, colours, line, star });
    if (this.tab === 'build') this.buildPage(head, line);
    if (this.tab === 'things' || this.tab === 'garden') {
      const yard = this.tab === 'garden'; head(yard ? 'Tap one, and it stands in the garden. Drag it, and tap Bigger to let it grow.' : inRoom ? 'Tap one, and it stands in this room. Then drag it.' : 'Tap one, and it stands in the garden. Then drag it.'); if (yard && p.land < FIELDS) line(`More garden: ${landPrice(p)} coins`, () => this.land());
      for (const k of (Object.keys(KINDS) as KindId[]).filter((k) => (yard ? !!kind(k).garden : !kind(k).garden && (!kind(k).shop || this.t.stock[k])) && (inRoom || !kind(k).wall))) { const have = this.t.stock[k], price = homeCost(this.t, k), b = button('', have ? `${KINDS[k].name}, have ${have}` : `${KINDS[k].name}, ${price} coins`, () => this.buy(k), `card ${!have && price > this.t.coins ? 'short' : ''}`), tag = el(`price ${have ? 'mine' : ''}`, have ? `have ${have}` : ''); if (!have) tag.innerHTML = `${ICON.coin}${price}`; b.append(this.g.picture(k, () => item(k)), KINDS[k].name, tag); list.append(b); }
    }
    if (this.extra && this.tab === 'build') list.insertBefore(this.extra, list.lastChild); this.extra = null; this.panel.replaceChildren(nav, tabs, list, wide('Done', () => this.close(), 'sun')); list.scrollTop = keep[0]; list.scrollLeft = keep[1];
  }
  private roomPage(r: RoomLook, u: Tools) {
    const i = this.at, p = this.p, bare = (x: Partial<RoomLook>): RoomLook => ({ ...r, is: 'free', ...x });
    u.head('What is this room?'); for (const [id, n] of Object.entries(ROOMS) as [RoomKind, string][]) u.card(`Room: ${n}`, this.pic(`is2${id}`, () => room({ ...r, is: id, paper: 'plain', wall: '#bfe6f5', ground: 'boards', floor: '#eec088', main: '#e2466e' })), r.is === id, () => { const other = ONCE.includes(id) && r.is !== id && p.rooms.some((q) => q.is === id); this.step(() => this.put_(become(this.t, i, id))); if (other) this.tell('The two rooms change places!'); });
    if (i % SLOTS < SLOTS - 1) u.line(p.open.includes(i) ? 'Build the wall to the next room' : 'Take away the wall: one big room', () => this.step(() => { wall(p, i); }, true));
    u.head('One tap, all new'); for (const [id, m] of Object.entries(THEMES_)) u.card(m.name, this.pic(`th${id}`, () => room({ is: 'free', paper: m.deco.paper, wall: m.wall, ground: m.deco.ground, floor: m.floor, main: '#ffffff' })), r.paper === m.deco.paper && r.wall === m.wall && r.floor === m.floor, () => this.step(() => paint(p, i, id), true));
    u.line('This look in every room', () => this.step(() => { p.rooms.forEach((q) => Object.assign(q, { paper: r.paper, wall: r.wall, ground: r.ground, floor: r.floor })); }, true));
    u.head('Wallpaper'); for (const [id, n] of Object.entries(PAPERS)) u.card(`Wallpaper: ${n}`, this.pic(`p${id}${r.wall}`, () => room(bare({ paper: id as RoomLook['paper'], ground: 'boards', floor: '#eec088' }))), r.paper === id, () => this.step(() => { r.paper = id as RoomLook['paper']; }));
    u.head('Walls'); u.colours([...WALLS, '#f7c4d8', '#5b4a9a'], r.wall, 'Wall colour', (c) => { r.wall = c; });
    u.head('Floor'); for (const [id, n] of Object.entries(GROUNDS)) u.card(`Floor: ${n}`, this.pic(`g${id}${r.floor}`, () => room(bare({ ground: id as RoomLook['ground'], paper: 'plain', wall: '#ffffff' }))), r.ground === id, () => this.step(() => { r.ground = id as RoomLook['ground']; })); u.colours([...FLOORS, '#4b3a86', '#d9f0f2'], r.floor, 'Floor colour', (c) => { r.floor = c; });
    if (MAIN[r.is]) { u.head(MAIN[r.is]); u.colours([...PAINT, ...CURTAINS.filter((c) => !PAINT.includes(c)), '#e2466e'], r.main, `${MAIN[r.is]} colour`, (c) => { r.main = c; }); }
  }
  private outPage(o: Out, u: Tools) {
    const p = this.p, set = (x: Partial<Out>) => () => this.step(() => Object.assign(o, x)), dot = (c: string) => { const d = el('surprise'); d.style.background = c; return d; };
    u.head('All of it, inside and outside'); for (const [id, m] of Object.entries(THEMES_)) u.card(`Whole villa: ${m.name}`, this.pic(`all${id}`, () => topView(o, OUTS[id])), false, () => this.step(() => whole(p, id), true)); u.card('Surprise me!', u.star(), false, () => this.step(() => surprise(p), true));
    u.head('Only outside'); for (const [id, m] of Object.entries(THEMES_)) u.card(`Outside: ${m.name}`, this.pic(`all${id}`, () => topView(o, OUTS[id])), false, () => this.step(() => dress(p, id), true));
    u.head('House'); for (const [id, n] of Object.entries(STYLES)) u.card(`House: ${n}`, this.pic(`st${id}${o.wall}${o.roof}`, () => topView(o, { style: id as Out['style'] })), o.style === id, set({ style: id as Out['style'] }));
    u.head('Walls'); u.colours(WALLS, o.wall, 'House colour', (c) => { o.wall = c; }); u.head('Roof'); u.colours([...ROOFS, '#ffffff'].filter((c, i, l) => l.indexOf(c) === i), o.roof, 'Roof colour', (c) => { o.roof = c; });
    u.head('Name above the gate'); NAMES.forEach((n, i) => u.line(`${o.name === i ? '✓ ' : ''}${n || 'No name'}`, () => { this.at = GATE_; set({ name: i })(); this.g.frameView(); }));
    const pool = (f: () => void) => () => { this.at = POOL_; f(); this.g.frameView(); }, gate = (f: () => void) => () => { this.at = GATE_; f(); this.g.frameView(); };
    u.head('Pool'); for (const [id, n] of Object.entries(POOLS)) { const d = el(`surprise shape ${id}`); d.append(el('')); (d.firstChild as HTMLElement).style.background = o.water; u.card(`Pool: ${n}`, d, o.pool === id, pool(set({ pool: id as Out['pool'] }))); }
    u.head('Water'); u.colours(WATER, o.water, 'Water colour', (c) => { this.at = POOL_; o.water = c; this.g.frameView(); }); u.head('Slide'); u.colours(PAINT, o.slide, 'Slide colour', (c) => { this.at = POOL_; o.slide = c; this.g.frameView(); }); u.head('Sunbeds'); u.card('Sunbeds: many colours', dot('linear-gradient(90deg,#ff7da0 25%,#ffc83d 25% 50%,#8ccf58 50% 75%,#4fb0f0 75%)'), o.beds === 'mix', pool(set({ beds: 'mix' })), 'Many colours'); u.card('Sunbeds: none', dot('#efe9f7'), o.beds === 'none', pool(set({ beds: 'none' })), 'None'); u.colours(PAINT, o.beds, 'Sunbed colour', (c) => { this.at = POOL_; o.beds = c; this.g.frameView(); });
    u.head('Terrace'); u.colours(STONE, o.stone, 'Terrace colour', (c) => { o.stone = c; }); u.head('Fence'); for (const [id, n] of Object.entries(FENCES)) u.line(o.fence === id ? `✓ ${n}` : n, gate(set({ fence: id as Out['fence'] })));
    u.head('In the garden'); for (const [id, n] of Object.entries(EXTRAS) as [Extra, string][]) { const has = o.extras.includes(id); u.line(has ? `✓ ${n}` : n, () => { if (id !== 'lights') this.at = id === 'flamingos' ? POOL_ : id === 'balloons' ? ALL : GATE_; else this.at = ALL; set({ extras: has ? o.extras.filter((e) => e !== id) : [...o.extras, id] })(); this.g.frameView(); }); }
  }

  // ---- building, growing and selling
  private buildPage(head: (s: string) => void, line: (w: string, f: () => void) => void) {
    const p = this.p, t = this.t, n = floors(p), poor = (c: number) => { sfx.giggle(); this.tell(`That costs ${c} coins. I have ${t.coins}.`); };
    head(`My house: ${n} ${n === 1 ? 'floor' : 'floors'}, ${p.rooms.length} rooms.`);
    if (n < MOST_) line(`Build one more floor, six rooms: ${floorPrice(p)} coins`, () => { const c = floorPrice(p); if (!addFloor(t)) { poor(c); return; } this.was = []; sfx.blend(); this.g.later(0.4, () => sfx.cheer()); this.draw(); this.roof_!.position.y += 1.6; this.g.money(true); this.g.keep(true); this.at = n * SLOTS; this.tab = 'room'; this.fill(true); this.g.frameView(); this.tell(`${LEVELS[n]}! Six empty rooms. The glass lift takes you up.`); }); else head('Five floors. Higher is not allowed here, because of the view.');
    if (p.land < FIELDS) line(`More garden, ten metres to the west: ${landPrice(p)} coins`, () => this.land()); else head('The garden is as big as four football halls now.');
    head('Every floor costs 1 coin a month, and every two pieces of land 1 more.');
    const now = villaWorth(t), all = built(p), pc = market(t, p.since); head(`House, floors and land cost ${all} coins. Today somebody pays ${pc} of every 100: ${now} coins.`);
    const chart = el('tide'); TIDE.forEach((v, i) => { const b = el(i === (t.jobs + t.fate.clock) % 12 ? 'now' : ''); b.style.height = `${(v - 90) * 1.5}px`; chart.append(b); }); this.panel.dataset.worth = String(now); head('What houses are worth, month by month:'); this.extra = chart;
    line(`Sell my villa for ${now} coins`, () => this.sale(now, all));
  }
  private extra: HTMLElement | null = null;
  private sale(now: number, all: number) {
    const page = el('page dreams'), sheet = el('sheet'), low = now <= all * 0.95; sheet.append(el('', 'Sell the villa?', 'h1'), el('task', `${now} coins go into my purse. My furniture waits in the cupboard, and the floors and the big garden belong to the new owner. ${low ? 'This is a weak month. Who can wait gets more.' : 'This is a good month to sell.'} The villa was a present once. Next time it costs its price.`, 'p'), wide(`Sell it for ${now} coins`, () => { page.remove(); this.close(true); this.g.folk.me.a.visible = true; const n = sellVilla(this.t); this.draw(true); [this.w.x, this.w.z] = near(this.t, HILLS.gate[0], HILLS.gate[1] + 1); this.g.folk.me.p.to(this.w.x, -0.1, this.w.z, 0, true); this.g.frameView(); this.g.money(true); this.g.keep(true); this.w.lands.air(); sfx.cheer(); this.w.think(`Sold for ${n} coins! I turn around once more and wave. ${n >= all ? 'I waited for the right month, and it paid.' : 'I did not wait for a good month. That was the price of being quick.'}`); }), wide('Keep it', () => page.remove(), 'sun')); page.append(sheet); this.g.layer.append(page);
  }
  private land() { const c = landPrice(this.p); if (!addLand(this.t)) { sfx.giggle(); this.tell(`More garden costs ${c} coins. I have ${this.t.coins}.`); return; } sfx.blend(); this.g.later(0.3, () => sfx.cheer()); this.at = WEST_; this.tab = 'garden'; this.after(); this.fill(true); this.g.money(true); this.g.keep(true); this.g.frameView(); this.tell('Ten more metres of grass. What grows here?'); }

  // ---- furniture
  private buy(k: KindId) {
    const out_ = this.at >= 100, x = !out_ ? middle(this.at) : this.at === POOL_ ? 322 : this.at === GATE_ ? 335 : this.at === WEST_ ? WESTEND - 5 - ((this.p.things.length * 3.7) % Math.max(1, this.p.land * FIELD_ - 9)) : 322, z = !out_ ? 408 : this.at === GATE_ ? 420 : this.at === WEST_ ? 412 + ((this.p.things.length * 5) % 22) : 412, f = out_ ? 0 : floorOf(this.at), got = bring(this.t, k, x, z, f), g = this.g;
    if (typeof got === 'string') { sfx.giggle(); this.tell(got === 'coins' ? `${KINDS[k].name}: ${homeCost(this.t, k)} coins. I have ${this.t.coins}.` : got === 'many' ? 'The villa is full. Put something away first!' : 'There is no room for this. Move or put away something first!'); return; }
    const s = slotAt(got.x, got.z, got.f ?? 0), west_ = got.x < WESTEND; if (s < 0 && out_ && west_ !== (this.at === WEST_)) { this.at = west_ ? WEST_ : ALL; g.frameView(); } this.draw(); if (s !== (out_ ? -1 : this.at)) { if (s >= 0) { this.at = s; g.frameView(); this.tell('Here was no space. It stands next door!'); } else if (!out_) { this.at = west_ ? WEST_ : kind(k).garden === 'out' ? GATE_ : POOL_; g.frameView(); if (kind(k).garden === 'out') this.tell('This one wants sun and rain. It stands in the garden!'); else this.tell('Here was no space. It stands in the garden!'); } } g.money(true); g.keep(true); sfx.dress(); this.fill(); this.choose(got.id);
  }
  choose(id: string) {
    this.chosen = id; const g = this.g, i = id ? thing(this.p, id) : undefined, o = i && this.items.get(id); if (!i || !o) { g.tools.hide(); return; } const k = kind(i.kind), row = el('row'), done = () => { this.draw(); g.keep(); };
    if (LIGHTS.includes(i.kind)) row.append(button(ICON.sun, 'Light', () => { i.lit = !i.lit; if (!i.lit) delete i.lit; sfx.dress(); done(); }));
    if (!k.wall) row.append(button(ICON.turn, 'Turn', () => { if (turn(this.p, id)) { o.p.boing(3); sfx.lift(); } else { o.p.boing(6); sfx.giggle(); this.tell('No space to turn here. Move it a little!'); } done(); }));
    if (k.colour) row.append(button(ICON.paint, 'Colour', () => { i.colour = PAINT[(PAINT.indexOf(i.colour ?? k.colour!) + 1) % PAINT.length]; o.p.boing(3); sfx.dress(); done(); }));
    if (k.garden) { const big = (by: 1 | -1) => { const r = grow(this.t, id, by); if (r === 'yes') { sfx.blend(); o.p.boing(4); } else { sfx.giggle(); this.tell(r === 'coins' ? `Bigger costs ${k.price} coins. I have ${this.t.coins}.` : r === 'space' ? 'No space to grow here. Move it, or buy more garden!' : 'It cannot get bigger.'); } this.g.money(r === 'yes'); done(); this.choose(id); }; if ((i.big ?? 1) < BIGGEST) { const b = button('', `Bigger: ${k.price} coins`, () => big(1)); b.append(el('sign', '+')); row.append(b); } if ((i.big ?? 1) > 1) { const b = button('', `Smaller: ${k.price} coins back`, () => big(-1)); b.append(el('sign', '−')); row.append(b); } }
    row.append(button(ICON.store, 'Put away', () => { store(this.t, id); sfx.land(); this.choose(''); done(); this.fill(); })); g.tools.show(g.head(o.p.g, k.wall ? 0.6 : k.water ? 0.5 : k.top ? k.top + 0.5 : 1.3), '', {}); g.tools.e.replaceChildren(row);
  }

  // ---- fingers
  private find(x: number, y: number) { const all = [...this.items].filter(([id, o]) => thing(this.p, id) && o.p.g.visible), flat = ([id]: (typeof all)[0]) => { const k = kind(thing(this.p, id)!.kind); return !!(k.flat || k.water); }, s = this.g.stage, hit = s.pick(all.filter((q) => !flat(q)).map((q) => q[1].p.g), x, y) ?? s.pick(all.filter(flat).map((q) => q[1].p.g), x, y, 0); return all.find((q) => q[1].p.g === hit)?.[0]; }
  down(id: number, x: number, y: number) {
    if (this.hand) return; const f = this.find(x, y); if (!f) return; const i = thing(this.p, f)!, o = this.items.get(f)!.p, a = this.g.stage.on(kind(i.kind).wall ? WALL : this.ground(i.f), x, y); o.held = true; this.hand = { id, sx: x, sy: y, item: f, moved: false, dx: a ? i.x - a.x : 0, dz: a ? i.z - a.z : 0 };
  }
  private ground(f = 0) { return new Plane(new Vector3(0, 1, 0), 0.1 - f * HIGH); }
  move(id: number, x: number, y: number) {
    const h = this.hand; if (!h || h.id !== id) return; if (!h.moved && Math.hypot(x - h.sx, y - h.sy) < 10) return; const i = thing(this.p, h.item), o = this.items.get(h.item)?.p; if (!i || !o) return; if (!h.moved) { h.moved = true; sfx.lift(); this.choose(''); for (const r of onTop(this.p, h.item)) this.items.get(r.id)!.p.held = true; }
    if (kind(i.kind).wall) { const a = this.g.stage.on(WALL, x, y); if (a) o.to(Math.max(307, Math.min(343, a.x + h.dx)), (i.f ?? 0) * HIGH + 1.95, BACK + 0.35, 0); return; } const a = this.g.stage.on(this.ground(i.f), x, y); if (!a) return; const nx = Math.max(i.f ? 307.3 : this.p.land ? WESTEND + 1 - this.p.land * FIELD_ : 305.5, Math.min(346.6, a.x + h.dx)), nz = Math.max(403.4, Math.min(i.f ? 410.4 : a.x + h.dx < WESTEND ? 441.2 : 425.6, a.z + h.dz)), up = (i.f ?? 0) * HIGH + (kind(i.kind).small ? 1.1 : 0.55); o.to(nx, up, nz, o.ry); for (const r of onTop(this.p, h.item)) { const q = this.items.get(r.id)!.p; q.to(nx + r.x - i.x, up + kind(i.kind).top!, nz + r.z - i.z, q.ry); }
  }
  up(id: number) {
    const h = this.hand; if (!h || h.id !== id) return; this.hand = null; const o = this.items.get(h.item)?.p; if (!o) return; o.held = false; for (const r of onTop(this.p, h.item)) { const q = this.items.get(r.id); if (q) q.p.held = false; }
    if (!h.moved) { o.boing(4); sfx.land(); this.choose(this.chosen === h.item ? '' : h.item); this.draw(); return; } if (put(this.p, h.item, o.x, o.z)) { o.hop = Math.max(0, o.g.position.y - this.spot(thing(this.p, h.item)!)[1]); o.vy = 0; sfx.land(); } else sfx.giggle(); this.draw(); this.g.keep(); this.choose(h.item);
  }
  private drop() { if (this.hand) this.up(this.hand.id); }
  /** A tap beside everything. */
  tap(x: number, y: number) { if (!this.find(x, y)) this.choose(''); }
  /** Only the tests use this. */
  get state() { return { on: this.on, at: this.at, tab: this.tab, chosen: this.chosen }; }
}
interface Tools { head(s: string): void; card(label: string, pic: HTMLElement, on: boolean, f: () => void, words?: string): void; colours(cs: string[], now: string, label: string, set: (c: string) => void): void; line(words: string, f: () => void): void; star(): HTMLElement }
