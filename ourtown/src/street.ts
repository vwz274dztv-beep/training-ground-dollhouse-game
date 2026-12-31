// The street of friends: the houses of the other players on this iPad, and of friends from other iPads, next to your own.
import { Group } from 'three';
import { outfit } from './careers.ts';
import { Puppet, type Play } from './play.ts';
import { keepGame, openGame, type Player } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { house, item, sign } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { lane, lot } from './three/street.ts';
import type { Walk } from './walk.ts';
import { front, PLACES, row, type Friend, type Front } from './world/street.ts';
import { FRIENDS_AT } from './world/streets.ts';
import { itemAt, kind, LEFT, newTown, right, Z, type Town } from './world/town.ts';

const FLOWERS = 3;
interface Home { name: string; x: number; g: Group; a: Person | null; p: Puppet | null; who: Player | null; wave: number }
export class Street {
  group = new Group(); private homes: Home[] = []; private turn = 0; private clock = 0; private read = false; private dress = new Map<string, Dress>();
  constructor(private g: Play, private w: Walk) { this.group.add(lane()); FRIENDS_AT.length = 0; void this.show(); }
  private get t() { return this.g.t; }
  /** Builds the row again: after a visit, or when the game starts. */
  async show() {
    const n = ++this.turn, { g, t } = this, family: (Friend & { p: Player })[] = [];
    if (!g.visiting) for (const p of g.hooks.players()) if (p.id !== g.player.id) { const town = (await openGame(p)).town; this.dress.set(p.id, outfit(town)); family.push({ name: p.name, front: front(town), p }); }
    if (n !== this.turn) return; for (const h of this.homes) { h.g.removeFromParent(); h.a?.removeFromParent(); } this.homes = []; FRIENDS_AT.length = 0;
    const all = g.visiting ? [{ name: g.player.name, front: t.street[0]?.front ?? front(t), away: false }] : row(family, t.street);
    PLACES.forEach((x, i) => {
      const f = all[i], o = f ? this.build(f.name, f.front) : lot(), who = !g.visiting && f && !f.away ? family[i].p : null, a = who ? new Person(this.dress.get(who.id)!) : null; o.position.x = x; this.group.add(o);
      if (f) FRIENDS_AT.push([x + LEFT - 3.2, x + right(f.front as Town) + 0.5, -9, 3.5]); const p = a ? new Puppet(a).to(x + 1.6, -0.1, 4.6, 0, true) : null; if (a) this.group.add(a); this.homes.push({ name: f?.name ?? '', x, g: o, a, p, who, wave: 0 });
    });
  }
  /** The house as its owner left it, with everything that stands in it. */
  private build(name: string, f: Front) {
    const t = { ...newTown(), ...f } as Town, g = new Group(); g.add(house(t));
    for (const i of t.items) { const k = kind(i.kind), m = item(i.kind, i.colour, i.lit), on = i.on && itemAt(t, i.on); if (k.wall) { m.position.set(i.turn ? LEFT + 0.05 : i.x, 1.95, i.turn ? i.z : -Z + 0.06); m.rotation.y = i.turn ? Math.PI / 2 : 0; } else { m.position.set(i.x, on ? kind(on.kind).top! : 0.01, i.z); m.rotation.y = (i.turn * Math.PI) / 2; } g.add(m); }
    const s = sign(`${name}'s house`, 3.4, 0.72), post = item('table'); s.position.set(LEFT - 0.2, 1.05, 3.9); post.scale.set(0.12, 1.1, 0.12); post.position.set(LEFT - 0.2, 0, 3.8); g.add(s, post); return g;
  }
  /** Whose door this is, for the big button and for bad ideas. */
  at() { const { w } = this; return this.homes.find((h) => h.name && Math.abs(w.x - h.x - 1.5) < 5 && w.z > 3 && w.z < 6.6 && w.z < 200) ?? null; }
  action(): { name: string; f: () => void } | null {
    const { w } = this, h = this.at(); if (h) return { name: this.g.visiting ? 'My own house!' : `Ring at ${h.name}'s house`, f: () => this.ring(h) };
    return !this.g.visiting && this.homes.some((q) => !q.name && Math.hypot(w.x - q.x - 1.8, w.z - 3.4) < 2) ? { name: 'Who can live here?', f: () => w.think('A free place next to us! When a friend visits me with their iPad, or somebody else plays on this one, their house stands here.') } : null;
  }
  private ring(h: Home) {
    const { g, w } = this; sfx.bell(); if (g.visiting) { w.think('My house stands right next to my friend\'s house! We are neighbours now.'); return; }
    if (!h.who) { w.think(`Nobody opens. ${h.name} plays on another iPad. But the house looks lovely, and tomorrow I ask for a visit.`); return; }
    h.wave = 2; sfx.giggle(); w.talk2(h.a!, 'Ding dong! Hello, neighbour!', [['Wave', () => { g.folk.me.a.pose = 'wave'; g.later(1.4, () => { g.folk.me.a.pose = 'stand'; }); h.wave = 2; sfx.lift(); w.think(`It is good to live next to ${h.name}.`); }], [`Leave flowers, ${FLOWERS} coins`, () => void this.flowers(h)]], h.name, 'Everything here looks the way it was left.');
  }
  /** A small surprise that waits until the other one plays again. */
  private async flowers(h: Home) {
    const { g, w, t } = this, key = `flowers>${h.who!.id}`; g.bubble.hide(); if (t.told.includes(`${key}:${t.jobs + t.fate.clock}`)) { w.think('My flowers are at the door already. One bunch a month is a real surprise.'); return; }
    if (t.coins < FLOWERS) { sfx.giggle(); w.think('Not enough coins. A drawing would be nice, too.'); return; } t.coins -= FLOWERS; t.trust++; t.told = [...t.told.filter((x) => !x.startsWith(key)), `${key}:${t.jobs + t.fate.clock}`]; g.money(true); g.keep(true); sfx.cheer();
    const o = await openGame(h.who!); o.town.told = [...o.town.told.filter((x) => !x.startsWith('flowers<')), `flowers<${g.player.name}`]; o.town.stars++; await keepGame(h.who!, o); w.think(`The flowers are at the door. ${h.name} will find them when they play again.`);
  }
  tick(dt: number, here: boolean) {
    const { g, w, t } = this, near = w.z < 60; this.clock += dt; this.group.visible = near && w.x < 60; if (!this.group.visible) return; const map = g.place === 'town';
    for (const h of this.homes) { h.g.visible = map || Math.abs(w.x - h.x) < 27; if (h.a && h.p) { h.a.visible = h.g.visible && !map; if (h.a.visible) { h.wave = Math.max(0, h.wave - dt); h.a.pose = h.wave > 0 ? 'wave' : 'stand'; const d = Math.hypot(w.x - h.p.x, w.z - h.p.z); h.p.ry = d < 5 ? Math.atan2(w.x - h.p.x, w.z - h.p.z) : 0; h.p.tick(dt); h.a.tick(dt); } } }
    if (here && !this.read && g.bubble.e.hidden && !document.querySelector('.page')) { const f = t.told.find((x) => x.startsWith('flowers<')); if (f) { this.read = true; t.told = t.told.filter((x) => x !== f); g.keep(true); sfx.cheer(); w.think(`Flowers at my door! The card says: "For my neighbour, from ${f.slice(8)}."`); } }
  }
}
