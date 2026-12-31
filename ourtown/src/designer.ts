// Designing the villa: the owner chooses what each room is, how it looks, what stands in it, and how the house and the garden look outside. Friends see it, and only the owner can change it.
import { Group, Plane, Vector3, type Mesh } from 'three';
import type { Play } from './play.ts';
import { Puppet } from './play.ts';
import { sfx } from './sound/sound.ts';
import { item, LIGHTS } from './three/models.ts';
import { free, outside, room, topView } from './three/palace.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { View } from './three/stage.ts';
import type { Walk } from './walk.ts';
import { homeCost } from './world/goods.ts';
import { back, BACK, become, bring, dress, EXTRAS, FENCES, middle, NAMES, onTop, OUTS, paint, POOLS, put, ROOMS, slotAt, SLOTS, snap, store, STYLES, surprise, thing, turn, whole, type Extra, type Out, type RoomKind, type RoomLook } from './world/palace.ts';
import { near, route, HILLS } from './world/streets.ts';
import { CURTAINS, FLOORS, GROUNDS, PAPERS, ROOFS, THEMES_, WALLS } from './world/style.ts';
import { kind, KINDS, type Item, type KindId } from './world/town.ts';

const GROUND = new Plane(new Vector3(0, 1, 0), 0.1), WALL = new Plane(new Vector3(0, 0, 1), -BACK), PAINT = ['#7b61e0', '#3b82f6', '#1fae9b', '#62c76b', '#ffc83d', '#ff7a59', '#ff7da0', '#ffffff', '#d28f48', '#4b3a86'], WATER = ['#4fc8f0', '#2f9fc8', '#3fae9a', '#7b61e0', '#ff9dc8', '#8fe0ee'], STONE = ['#f3e6d2', '#ffffff', '#cfc7dc', '#d8bd96', '#ffd9e4', '#8fd07a'];
const MAIN: Record<RoomKind, string> = { bed: 'Bed', bath: 'Bathtub', kitchen: 'Kitchen cupboards', cinema: 'Cinema sofa', dance: 'Music corner', bowl: 'Bowling board', free: '' };
const SPOTS = ['Pool', 'Gate and garden', 'The whole house'] as const, POOL_ = SLOTS, GATE_ = SLOTS + 1, ALL = SLOTS + 2;
type Tab = 'room' | 'things' | 'out';
export class Designer {
  group = new Group(); on = false;
  private rooms: { m: Mesh; key: string }[] = []; private out: Group | null = null; private outKey = ''; private items = new Map<string, { p: Puppet; key: string }>();
  private panel = el('panel villa'); private tab: Tab = 'room'; private at = 0; private was: string[] = []; private chosen = ''; private hand: { id: number; sx: number; sy: number; item: string; moved: boolean; dx: number; dz: number } | null = null;
  private start = button(ICON.paint, 'Design my villa', () => this.open(), 'homeward design sun');
  constructor(private g: Play, private w: Walk) { this.panel.hidden = this.start.hidden = true; this.start.append(el('', 'Design my villa', 'span')); g.layer.append(this.panel, this.start); }
  private get t() { return this.g.t; } private get p() { return this.g.t.palace; }

  // ---- drawing what the design says
  draw(now = false) {
    const p = this.p; for (let i = 0; i < SLOTS; i++) { const key = JSON.stringify(p.rooms[i]), r = this.rooms[i]; if (r?.key === key) continue; if (r) { r.m.removeFromParent(); r.m.geometry.dispose(); } const m = room(p.rooms[i]); m.position.set(middle(i), 0, BACK); this.group.add(m); this.rooms[i] = { m, key }; }
    const key = JSON.stringify(p.out); if (key !== this.outKey) { this.outKey = key; if (this.out) { this.out.removeFromParent(); free(this.out); } this.group.add((this.out = outside(p.out))); }
    const show = this.t.villa; for (const [id, o] of this.items) if (!show || !thing(p, id)) { o.p.g.removeFromParent(); this.items.delete(id); } if (!show) return;
    for (const i of p.things) {
      const look = `${i.kind}${i.colour}${!!i.lit}`; let o = this.items.get(i.id); if (!o) { const g = new Group(); g.add(item(i.kind, i.colour, i.lit)); this.group.add(g); this.items.set(i.id, (o = { p: new Puppet(g), key: look })); o.p.to(...this.spot(i), true); if (!now && this.on) { o.p.size = 0.2; o.p.hop = 0.9; } }
      else if (o.key !== look) { o.key = look; o.p.g.clear(); o.p.g.add(item(i.kind, i.colour, i.lit)); } if (!o.p.held) o.p.to(...this.spot(i));
    }
  }
  private spot(i: Item): [number, number, number, number] { const k = kind(i.kind), o = i.on && thing(this.p, i.on); return k.wall ? [i.x, 1.85, BACK + 0.06, 0] : [i.x, o ? kind(o.kind).top! - 0.09 : k.flat ? -0.085 : -0.09, i.z, (i.turn * Math.PI) / 2]; }
  body(id: string) { return this.items.get(id)?.p; }
  private wait = 0;
  tick(dt: number, near_: boolean, land: boolean) { this.start.hidden = this.on || !near_ || !this.t.villa || !!this.g.visiting || this.w.sits || !!this.w.bag.riding; if (!land && this.outKey) return; if (this.on || (this.wait -= dt) <= 0) { this.wait = 0.2; this.draw(true); } const beds = this.out?.getObjectByName('beds'); if (beds) beds.visible = !(this.on && this.at < SLOTS); if (this.on) this.g.folk.me.a.visible = false; for (const o of this.items.values()) o.p.tick(dt); }

  // ---- in and out
  open() {
    if (!this.t.villa || this.g.visiting) return; const s = slotAt(this.w.x, this.w.z); this.on = true; this.was = []; this.at = s >= 0 ? s : this.w.z < 424 ? POOL_ : GATE_; this.tab = s >= 0 ? 'room' : 'out'; if (s < 0) this.at = ALL; this.g.bubble.hide(); this.g.open(false); this.g.layer.classList.add('designing'); this.panel.hidden = false; sfx.lift(); this.fill(true); this.g.frameView();
  }
  close(gone = false) {
    if (!this.on) return; this.on = false; this.choose(''); this.drop(); this.panel.hidden = true; this.g.layer.classList.remove('designing'); this.draw(); this.g.folk.me.a.visible = true; if (gone) { this.g.keep(true); return; }
    // Nobody stands inside a wall or behind their own sofas.
    const to: [number, number] = this.at < SLOTS ? [middle(this.at), 409.8] : this.at === POOL_ ? [322, 415.2] : [this.w.x, this.w.z], q = near(this.t, ...to), safe = route(this.t, [HILLS.gate[0], HILLS.gate[1]], q).length > 0; [this.w.x, this.w.z] = safe ? q : near(this.t, 340, 424.4);
    this.g.folk.me.a.visible = true; this.g.folk.me.p.to(this.w.x, -0.1, this.w.z, 0, true); this.g.frameView(); this.g.money(); this.g.keep(true); this.w.think(safe ? 'This is my house. I thought of every corner of it myself.' : 'Oops, the room is so full that I cannot get in! I should move something.');
  }
  view(): View { return this.at < SLOTS ? { x: middle(this.at), y: 1.35, z: 407.2, w: 7.4, h: 6.2, pitch: 0.42 } : this.at === POOL_ ? { x: 322, y: 0.6, z: 418.4, w: 20, h: 11, pitch: 0.6 } : this.at === GATE_ ? { x: 338, y: 1.2, z: 420.5, w: 16, h: 10, pitch: 0.5 } : { x: 325, y: 3.4, z: 409, w: 43, h: 17, pitch: 0.3 }; }
  private go(n: number) { this.choose(''); this.at = (n + ALL + 1) % (ALL + 1); if (this.tab === 'room' && this.at >= SLOTS) this.tab = 'out'; else if (this.tab === 'out' && this.at < SLOTS) this.tab = 'room'; sfx.lift(); this.fill(true); this.g.frameView(); }

  // ---- the panel
  private step(f: () => void, much = false) {
    this.was.push(snap(this.p)); if (this.was.length > 30) this.was.shift(); this.choose(''); f(); this.after(much);
  }
  private after(much = false) { this.draw(); if (much) { sfx.blend(); this.g.later(0.35, () => sfx.cheer()); for (const o of this.items.values()) o.p.boing(3); } else sfx.dress(); this.g.keep(); this.fill(); }
  private put_(n: number) { if (n) this.tell(`${n} ${n === 1 ? 'thing has' : 'things have'} no place here now. ${n === 1 ? 'It waits' : 'They wait'} in the cupboard.`); }
  private tell(words: string) { const old = this.g.layer.querySelector('.quietly'); old?.remove(); const s = el('quietly', words); this.g.layer.append(s); setTimeout(() => s.remove(), 3200); }
  private pic(key: string, make: () => Mesh | Group, back_ = '#eaf7ff') { const made: (Mesh | Group)[] = [], c = this.g.picture(`villa${key}`, () => { const m = make(); made.push(m); return m; }, back_); for (const m of made) free(m); return c; }
  fill(top = false) {
    const p = this.p, list = el('list'), old = this.panel.querySelector('.list'), keep = top ? [0, 0] : [old?.scrollTop ?? 0, old?.scrollLeft ?? 0], inRoom = this.at < SLOTS;
    const nav = el('tabs where'), name = inRoom ? ROOMS[p.rooms[this.at].is] : SPOTS[this.at - SLOTS], prev = button(ICON.next, 'Room before', () => this.go(this.at - 1), 'prev'), next = button(ICON.next, 'Next room', () => this.go(this.at + 1)); nav.append(prev, el('', name, 'b'), next);
    const tabs = el('tabs'), tab = (id: Tab, label: string) => { const b = button('', label, () => { this.choose(''); this.tab = id; if (id === 'room' && this.at >= SLOTS) this.at = 0; if (id === 'out' && this.at < SLOTS) this.at = ALL; this.fill(true); this.g.frameView(); }, `tab ${this.tab === id ? 'chosen' : ''}`); b.textContent = label; tabs.append(b); }; tab('room', 'Room'); tab('things', 'Things'); tab('out', 'Outside');
    const head = (s: string) => list.append(el('head', s)), card = (label: string, pic: HTMLElement, on: boolean, f: () => void, words = label.replace(/^[^:]*: /, '')) => { const b = button('', label, f, `card ${on ? 'chosen' : ''}`); b.append(pic, el('', words, 'span')); list.append(b); }, colours = (cs: string[], now: string, label: string, set: (c: string) => void) => cs.forEach((c, i) => { const b = button('', `${label} ${i + 1}`, () => this.step(() => set(c)), `swatch ${now === c ? 'chosen' : ''}`); b.style.setProperty('--c', c); list.append(b); }), star = () => { const d = el('surprise'); d.innerHTML = ICON.star; return d; }, line = (words: string, f: () => void) => list.append(wide(words, f, 'all'));
    if (this.tab !== 'things' && this.was.length) line('Back one step', () => { const s = this.was.pop(); if (!s) return; this.choose(''); this.put_(back(this.t, s)); this.after(); });
    if (this.tab === 'room' && inRoom) this.roomPage(p.rooms[this.at], { head, card, colours, line, star });
    if (this.tab === 'out') this.outPage(p.out, { head, card, colours, line, star });
    if (this.tab === 'things') {
      head(inRoom ? 'Tap one, and it stands in this room. Then drag it.' : 'Tap one, and it stands in the garden. Then drag it.');
      for (const k of (Object.keys(KINDS) as KindId[]).filter((k) => (!kind(k).shop || this.t.stock[k]) && (inRoom || !kind(k).wall))) { const have = this.t.stock[k], price = homeCost(this.t, k), b = button('', have ? `${KINDS[k].name}, have ${have}` : `${KINDS[k].name}, ${price} coins`, () => this.buy(k), `card ${!have && price > this.t.coins ? 'short' : ''}`), tag = el(`price ${have ? 'mine' : ''}`, have ? `have ${have}` : ''); if (!have) tag.innerHTML = `${ICON.coin}${price}`; b.append(this.g.picture(k, () => item(k)), KINDS[k].name, tag); list.append(b); }
    }
    this.panel.replaceChildren(nav, tabs, list, wide('Done', () => this.close(), 'sun')); list.scrollTop = keep[0]; list.scrollLeft = keep[1];
  }
  private roomPage(r: RoomLook, u: Tools) {
    const i = this.at, p = this.p, bare = (x: Partial<RoomLook>): RoomLook => ({ ...r, is: 'free', ...x });
    u.head('What is this room?'); for (const [id, n] of Object.entries(ROOMS) as [RoomKind, string][]) u.card(`Room: ${n}`, this.pic(`is${id}`, () => room({ ...r, is: id, paper: 'plain', wall: '#bfe6f5', ground: 'boards', floor: '#eec088', main: '#e2466e' })), r.is === id, () => { const other = id !== 'free' && r.is !== id && p.rooms.some((q) => q.is === id); this.step(() => this.put_(become(this.t, i, id))); if (other) this.tell('The two rooms change places!'); });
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

  // ---- furniture
  private buy(k: KindId) {
    const x = this.at < SLOTS ? middle(this.at) : this.at === POOL_ ? 322 : this.at === GATE_ ? 335 : 322, z = this.at < SLOTS ? 408 : this.at === GATE_ ? 420 : 412, got = bring(this.t, k, x, z), g = this.g;
    if (typeof got === 'string') { sfx.giggle(); this.tell(got === 'coins' ? `${KINDS[k].name}: ${homeCost(this.t, k)} coins. I have ${this.t.coins}.` : got === 'many' ? 'The villa is full. Put something away first!' : 'There is no room for this. Move or put away something first!'); return; }
    this.draw(); const s = slotAt(got.x, got.z); if (s !== (this.at < SLOTS ? this.at : -1)) { if (s >= 0) { this.at = s; g.frameView(); this.tell('Here was no space. It stands next door!'); } else if (this.at < SLOTS) { this.at = POOL_; g.frameView(); this.tell('Here was no space. It stands in the garden!'); } } g.money(true); g.keep(true); sfx.dress(); this.fill(); this.choose(got.id);
  }
  choose(id: string) {
    this.chosen = id; const g = this.g, i = id ? thing(this.p, id) : undefined, o = i && this.items.get(id); if (!i || !o) { g.tools.hide(); return; } const k = kind(i.kind), row = el('row'), done = () => { this.draw(); g.keep(); };
    if (LIGHTS.includes(i.kind)) row.append(button(ICON.sun, 'Light', () => { i.lit = !i.lit; if (!i.lit) delete i.lit; sfx.dress(); done(); }));
    if (!k.wall) row.append(button(ICON.turn, 'Turn', () => { if (turn(this.p, id)) { o.p.boing(3); sfx.lift(); } else { o.p.boing(6); sfx.giggle(); this.tell('No space to turn here. Move it a little!'); } done(); }));
    if (k.colour) row.append(button(ICON.paint, 'Colour', () => { i.colour = PAINT[(PAINT.indexOf(i.colour ?? k.colour!) + 1) % PAINT.length]; o.p.boing(3); sfx.dress(); done(); }));
    row.append(button(ICON.store, 'Put away', () => { store(this.t, id); sfx.land(); this.choose(''); done(); this.fill(); })); g.tools.show(g.head(o.p.g, k.wall ? 0.6 : k.top ? k.top + 0.5 : 1.3), '', {}); g.tools.e.replaceChildren(row);
  }

  // ---- fingers
  private find(x: number, y: number) { const all = [...this.items].filter(([id]) => thing(this.p, id)), flat = ([id]: (typeof all)[0]) => !!kind(thing(this.p, id)!.kind).flat, s = this.g.stage, hit = s.pick(all.filter((q) => !flat(q)).map((q) => q[1].p.g), x, y) ?? s.pick(all.filter(flat).map((q) => q[1].p.g), x, y, 0); return all.find((q) => q[1].p.g === hit)?.[0]; }
  down(id: number, x: number, y: number) {
    if (this.hand) return; const f = this.find(x, y); if (!f) return; const i = thing(this.p, f)!, o = this.items.get(f)!.p, a = this.g.stage.on(kind(i.kind).wall ? WALL : GROUND, x, y); o.held = true; this.hand = { id, sx: x, sy: y, item: f, moved: false, dx: a ? i.x - a.x : 0, dz: a ? i.z - a.z : 0 };
  }
  move(id: number, x: number, y: number) {
    const h = this.hand; if (!h || h.id !== id) return; if (!h.moved && Math.hypot(x - h.sx, y - h.sy) < 10) return; const i = thing(this.p, h.item), o = this.items.get(h.item)?.p; if (!i || !o) return; if (!h.moved) { h.moved = true; sfx.lift(); this.choose(''); for (const r of onTop(this.p, h.item)) this.items.get(r.id)!.p.held = true; }
    if (kind(i.kind).wall) { const a = this.g.stage.on(WALL, x, y); if (a) o.to(Math.max(307, Math.min(343, a.x + h.dx)), 1.95, BACK + 0.35, 0); return; } const a = this.g.stage.on(GROUND, x, y); if (!a) return; const nx = Math.max(305.5, Math.min(346.6, a.x + h.dx)), nz = Math.max(403.4, Math.min(425.6, a.z + h.dz)), up = kind(i.kind).small ? 1.1 : 0.55; o.to(nx, up, nz, o.ry); for (const r of onTop(this.p, h.item)) { const q = this.items.get(r.id)!.p; q.to(nx + r.x - i.x, up + kind(i.kind).top!, nz + r.z - i.z, q.ry); }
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
