// Animals of your own: choosing one, reading about it, and having two of them come along.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { animal, flap } from './three/zoo.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { landAt, onDeck } from './world/streets.ts';
import { adopt, ALONG, call, flies, GROUPS, pet, PET_IDS, type Group_, type PetId } from './world/pets.ts';

export class Zoo {
  group = new Group(); private key = ''; private all: { id: PetId; p: Puppet; m: Group; fly: boolean }[] = []; private clock = 0; private still = 0; private n = 0;
  constructor(private g: Play, private w: Walk) {}
  private get t() { return this.g.t; }
  private pic(id: PetId) { return this.g.picture(`pet${id}`, () => { const o = animal(id); o.rotation.y = 0.55; flap(o, 0.35); return o; }); }

  /** The big book of animals: by group, with a picture and a price. */
  book(kind: Group_ = 'home', done?: () => void) {
    document.querySelector('.page.zoo')?.remove(); const { g, t } = this, page = el('page dreams kitchen zoo'), sheet = el('sheet wide'), tabs = el('pair'), grid = el('grid'), close = () => { page.remove(); done?.(); };
    for (const k of Object.keys(GROUPS) as Group_[]) tabs.append(wide(GROUPS[k], () => { sfx.lift(); this.book(k, done); }, k === kind ? 'sun' : ''));
    for (const id of PET_IDS) { const q = pet(id); if (q.group !== kind) continue; const mine = t.zoo.own.includes(id), b = button('', mine ? `${q.name}, yours` : `${q.name}, ${q.price} coins`, () => this.look(id, kind, done), `card ${!mine && q.price > t.coins ? 'short' : ''}`), c = el(`price ${mine ? 'mine' : ''}`, mine ? 'yours' : ''); if (!mine) c.innerHTML = `${ICON.coin}${q.price}`; b.append(this.pic(id), el('', q.name, 'span'), c); grid.append(b); }
    const foot = el('pair'); foot.append(wide('Close', close)); sheet.append(el('', 'Which animal?', 'h1'), tabs, grid, foot); page.append(sheet); g.layer.append(page);
  }
  /** One animal, close up. An animal is no toy, so there is always one honest line. */
  look(id: PetId, kind: Group_, done?: () => void) {
    document.querySelector('.page.zoo')?.remove(); const { g, t } = this, q = pet(id), mine = t.zoo.own.includes(id), page = el('page dreams kitchen zoo'), sheet = el('sheet photo'), foot = el('pair'), o = animal(id); o.rotation.y = 0.55; flap(o, 0.35); const back = () => this.book(kind, done);
    if (mine) { const out = t.zoo.out.includes(id); foot.append(wide(out ? 'Stay at home today' : 'Come with me', () => { call(t, id); g.keep(true); sfx[q.sound](); back(); }, 'sun')); }
    else if (t.coins >= q.price) foot.append(wide(`Take it home for ${q.price} coins`, () => { if (adopt(t, id) !== 'yes') return; g.money(true); g.keep(true); sfx.cheer(); g.later(0.3, () => sfx[q.sound]()); this.look(id, kind, done); }, 'sun'));
    foot.append(wide('All animals', back)); const need = { home: 'It needs food, water and you, every day.', small: 'Quiet hands and a safe corner, that is all it asks for.', farm: 'It needs grass, a stable and a friend.', wild: 'In our town wild animals have a big park behind the houses. In real life they belong in the wild.', bird: 'It needs room to stretch its wings, and company.' }[q.group];
    sheet.append(g.stage.thumb(o, { home: '#ffe9d6', small: '#e9f6d8', farm: '#dff0c8', wild: '#ffe9a8', bird: '#d6eefc' }[q.group], 420), el('', q.name, 'h1'), el('', q.fact, 'p'), el('said', mine ? `It is yours. ${ALONG} animals can come along at once.` : t.coins < q.price ? `${need} It costs ${q.price} coins, and you have ${t.coins}.` : need), foot); page.append(sheet); g.layer.append(page);
  }
  /** On the phone. */
  page() {
    const t = this.t, ph = this.w.phone, list = t.zoo.own; ph.show('My animals', () => ph.home(), el('', list.length ? `${ALONG} of them can walk or fly with you.` : 'You have no animal yet. Pia at the pet shop knows them all, and she brings them to you.', 'p'), ...[...list].reverse().map((id) => { const q = pet(id), out = t.zoo.out.includes(id), r = ph.row(out ? '#ff7da0' : '#d9d0f2', q.name, q.fact, wide(out ? 'Stay' : 'Come', () => { call(t, id); this.g.keep(true); sfx[q.sound](); this.page(); }, out ? '' : 'sun')); r.querySelector('.dot')?.replaceWith(this.pic(id)); r.classList.add('petline'); return r; }), wide('Look at all animals', () => { ph.close(); this.book(); }, 'sun'));
  }
  private get near() { return this.all.find((a) => a.m.visible && !a.fly) ?? this.all.find((a) => a.m.visible); }
  /** After everything else: a kind hand. */
  action() { const a = this.near; if (!a || this.still < 1.2) return null; const q = pet(a.id); return { name: `Stroke: ${q.name}`, f: () => { this.t.zoo.fed++; a.p.jump(4); a.p.boing(6); sfx[q.sound](); if (this.n++ % 3 === 0) this.w.think(q.fact); } }; }
  tick(dt: number, here: boolean) {
    const { t, w } = this, land = landAt(w.x, w.z), key = t.zoo.out.join(); this.clock += dt; if (key !== this.key) { this.key = key; this.group.clear(); this.all = t.zoo.out.map((id) => { const m = animal(id), p = new Puppet(m); p.to(w.x, -0.1, w.z, 0, true); this.group.add(m); return { id, p, m, fly: flies(id) }; }); }
    const me = this.g.folk.me, p = me.p.g.position, moves = me.a.walking || !!w.bag.riding; this.still = here && !moves ? this.still + dt : 0;
    this.all.forEach((a, i) => {
      a.m.visible = here && !w.ending.on && land !== 'moon' && land !== 'station' && (a.fly || !w.sits); if (!a.m.visible) return; const s = Math.sin(w.ry), c = Math.cos(w.ry), side = i ? 1 : -1, big = (pet(a.id).beast?.size ?? pet(a.id).bird?.size ?? 0.5), r = 1.05 + big * 0.4, back = -0.25 - big * 0.1;
      const x = p.x + c * side * r - s * back, z = p.z - s * side * r - c * back, d = Math.hypot(a.p.x - p.x, a.p.z - p.z), y = a.fly ? 1.15 + side * 0.18 + Math.sin(this.clock * 2.2 + i * 2) * 0.14 : -0.1;
      if (d > 9) a.p.to(x, y, z, w.ry, true); else a.p.to(x, y, z, moves ? w.ry : Math.atan2(p.x - x, p.z - z)); if (!a.fly && moves && a.p.hop < 0.01) a.p.jump(Math.max(1.1, 2.1 - big * 0.5));
      if (a.fly) { a.p.vy = 0; a.p.hop = 0; flap(a.m, Math.sin(this.clock * (big < 0.45 ? 30 : 11)) * 0.7); } a.p.tick(dt);
    });
    if (land === 'station' && onDeck(w.z)) this.still = 0;
  }
}
