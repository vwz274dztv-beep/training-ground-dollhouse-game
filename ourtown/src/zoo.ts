// Animals of your own: choosing one, reading about it, and having two of them come along.
import { type Group as G_, Group, InstancedMesh, type Mesh, CylinderGeometry, Matrix4, MeshLambertMaterial, Quaternion, Vector3 } from 'three';
import { Care } from './care.ts';
import { Gait } from './gait.ts';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { animal, belt, clothes, flap, pace } from './three/zoo.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { dresses } from './world/petcare.ts';
import { landAt, onDeck } from './world/streets.ts';
import { adopt, ALONG, call, flies, GROUPS, LEADS, pet, PET_IDS, type Group_, type PetId } from './world/pets.ts';

interface Along { id: PetId; p: Puppet; m: G_; fly: boolean; gait: Gait; belt: Mesh | null; rope: Rope | null; side: number; turn: number }
const BITS = 9, UP = new Vector3(0, 1, 0), ROD = new CylinderGeometry(0.028, 0.028, 1, 6);
/** The lead: it hangs a little, and pulls straight when somebody is far. */
class Rope extends InstancedMesh {
  constructor(c: string) { super(ROD, new MeshLambertMaterial({ color: c }), BITS); this.frustumCulled = false; this.castShadow = true; }
  span(a: Vector3, b: Vector3) { const sag = Math.max(0.03, 0.42 - a.distanceTo(b) * 0.2), at = (t: number) => new Vector3().lerpVectors(a, b, t).add(new Vector3(0, -Math.sin(t * Math.PI) * sag, 0)), m = new Matrix4(), q = new Quaternion(), d = new Vector3(); for (let i = 0; i < BITS; i++) { const u = at(i / BITS), v = at((i + 1) / BITS); d.subVectors(v, u); const l = d.length() || 0.001; q.setFromUnitVectors(UP, d.divideScalar(l)); m.compose(u.add(v).multiplyScalar(0.5), q, new Vector3(1, l * 1.06, 1)); this.setMatrixAt(i, m); } this.instanceMatrix.needsUpdate = true; }
}
export class Zoo {
  group = new Group(); private key = ''; private all: Along[] = []; private clock = 0; private still = 0;
  readonly care: Care;
  constructor(private g: Play, private w: Walk) { this.care = new Care(g, w); }
  private get t() { return this.g.t; }
  private pic(id: PetId) { return this.g.picture(`pet${id}`, () => { const o = animal(id); o.rotation.y = 0.95; flap(o, 0.35); return o; }); }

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
    foot.append(wide('All animals', back)); const need = { home: 'It needs food, water and you, every day.', small: 'Quiet hands and a safe corner, that is all it asks for.', farm: 'It needs grass, a stable and a friend.', wild: 'In our town wild animals have a big park behind the houses. In real life they belong in the wild.', bird: 'It needs room to stretch its wings, and company.', show: 'It needs a brush, long walks and a sofa that belongs to it.' }[q.group];
    sheet.append(g.stage.thumb(o, { home: '#ffe9d6', small: '#e9f6d8', farm: '#dff0c8', wild: '#ffe9a8', bird: '#d6eefc', show: '#ffe9f3' }[q.group], 420), el('', q.name, 'h1'), el('', q.fact, 'p'), el('said', mine ? `It is yours. ${ALONG} animals can come along at once.` : t.coins < q.price ? `${need} It costs ${q.price} coins, and you have ${t.coins}.` : need), foot); page.append(sheet); g.layer.append(page);
  }
  /** On the phone. */
  page() {
    const t = this.t, ph = this.w.phone, list = t.zoo.own; ph.show('My animals', () => ph.home(), el('', list.length ? `${ALONG} of them can walk or fly with you.` : 'You have no animal yet. Pia at the pet shop knows them all, and she brings them to you.', 'p'), ...[...list].reverse().map((id) => { const q = pet(id), out = t.zoo.out.includes(id), r = ph.row(out ? '#ff7da0' : '#d9d0f2', q.name, q.fact, wide(out ? 'Stay' : 'Come', () => { call(t, id); this.g.keep(true); sfx[q.sound](); this.page(); }, out ? '' : 'sun')); r.querySelector('.dot')?.replaceWith(this.pic(id)); r.classList.add('petline'); if (dresses(id)) r.append(wide('Dress', () => { ph.close(); this.care.wardrobe(id); })); return r; }), ...(list.length ? [el('', t.zoo.lead ? 'The colour of the leash:' : 'No leash now. Tap a colour, and they walk on one again.', 'p'), this.leads()] : []), wide('Look at all animals', () => { ph.close(); this.book(); }, 'sun'));
  }
  /** Which lead they walk on. */
  private leads() { const t = this.t, row = el('row'), set = (c: string) => { t.zoo.lead = c; this.g.keep(true); sfx.dress(); this.page(); }; for (const [n, c] of Object.entries(LEADS)) { const b = button('', `${n} lead`, () => set(c), `swatch ${t.zoo.lead === c ? 'chosen' : ''}`); b.style.background = c; row.append(b); } row.append(wide('No leash', () => set(''), t.zoo.lead ? '' : 'sun')); return row; }
  /** Only the tests use this. */
  get posts() { return this.all.map((a) => ({ id: a.id, x: a.p.x, z: a.p.z, v: a.gait.v, lead: !!a.rope?.visible, out: a.m.visible })); }
  private get near() { return this.all.find((a) => a.m.visible && !a.fly) ?? this.all.find((a) => a.m.visible); }
  /** After everything else: a kind hand. */
  action() { const a = this.near; if (!a || this.still < 1.2) return null; const q = pet(a.id); if (this.care.fetch) return null; return { name: `Be with: ${q.name}`, f: () => this.care.with(a.id, () => ({ x: a.p.x, y: a.m.position.y + 0.8, z: a.p.z }), () => a.p.boing(2.5)) }; }
  /** The leash goes from your hand to the harness. */
  private hold(a: Along) { if (!a.rope || !a.belt) return; const me = this.g.folk.me.a, n = a.side > 0 ? 1 : 0; me.lead[n] = true; a.m.updateMatrixWorld(); a.rope.span(me.hand(n), new Vector3(0, a.belt.userData.top as number, a.belt.userData.front as number).applyMatrix4(a.belt.matrixWorld)); }
  tick(dt: number, here: boolean) {
    const { t, w } = this, land = landAt(w.x, w.z), key = t.zoo.out.map((p) => `${p}${t.zoo.on[p] ?? ''}`).join() + t.zoo.lead, me = this.g.folk.me, p = me.p.g.position; this.clock += dt; this.care.tick(dt); if (!here) this.care.stop();
    if (key !== this.key) { this.key = key; for (const a of this.all) if (a.rope) { (a.rope.material as MeshLambertMaterial).dispose(); a.rope.dispose(); } this.group.clear(); this.group.add(this.care.group); this.care.stop(); this.all = t.zoo.out.map((id, i) => { const m = animal(id), q = new Puppet(m); clothes(m, id, t.zoo.on[id] ?? []); const b = t.zoo.lead ? belt(id, t.zoo.lead) : null, rope = b && new Rope(t.zoo.lead); if (b) m.add(b); if (rope) this.group.add(rope); this.group.add(m); q.to(w.x, -0.1, w.z, 0, true); return { id, p: q, m, fly: flies(id), gait: new Gait(), belt: b, rope, side: i ? 1 : -1, turn: 0 }; }); }
    const moves = me.a.walking || !!w.bag.riding; this.still = here && !moves ? this.still + dt : 0; const s = Math.sin(w.ry), c = Math.cos(w.ry); me.a.lead[0] = me.a.lead[1] = false; me.a.updateMatrixWorld();
    // You turned around? They change hands instead of running around you.
    const run = this.all.filter((a) => !a.fly), up = this.all.filter((a) => a.fly), local = (a: Along) => (a.gait.x - p.x) * c - (a.gait.z - p.z) * s; if (run.length === 1) { const v = local(run[0]); if (Math.abs(v) > 0.5) run[0].side = v > 0 ? 1 : -1; } else if (run.length === 2 && local(run[0]) - local(run[1]) > 0 !== run[0].side > run[1].side && Math.abs(local(run[0]) - local(run[1])) > 1) [run[0].side, run[1].side] = [run[1].side, run[0].side];
    if (run.length === 1 && up.length === 1) up[0].side = -run[0].side;
    this.all.forEach((a, i) => {
      // In a car the animals wait at home: nobody should run next to wheels.
      const shown = a.m.visible = here && !w.ending.on && !w.worlds.busy && land !== 'moon' && land !== 'station' && !w.bag.driving && !w.lands.water.boat && (a.fly || !w.sits); if (a.rope) a.rope.visible = shown; if (!shown) { a.gait.put(0, 0); return; }
      const q = pet(a.id), big = q.beast?.size ?? q.bird?.size ?? 0.5, r = 0.95 + big * 0.35, back = -0.2 - big * 0.1, ball = this.care.goal(a.id), x = ball?.[0] ?? p.x + c * a.side * r - s * back, z = ball?.[1] ?? p.z - s * a.side * r - c * back; if (ball && a.rope) a.rope.visible = false; if (ball) this.care.at(a.id, a.p.x, a.m.position.y, a.p.z, a.p.ry);
      if (a.fly) { const side = i ? 1 : -1, d = Math.hypot(a.p.x - p.x, a.p.z - p.z); a.p.to(x, (ball ? 0.5 : 1.15) + side * 0.18 + Math.sin(this.clock * 2.2 + i * 2) * 0.14, z, moves ? w.ry : Math.atan2(p.x - x, p.z - z), d > 9); a.p.vy = 0; a.p.hop = 0; flap(a.m, Math.sin(this.clock * (big < 0.45 ? 30 : 11)) * 0.7); a.p.tick(dt); if (!ball) this.hold(a); return; }
      const g = a.gait, was = g.ry, jump = g.go(t, x, z, dt, { max: 13, look: w.ry + a.side * -0.25, me: p, room: 0.55 + big * 0.3, beside: !ball }), go = Math.min(1, g.v / 1.2); a.p.to(g.x, -0.1, g.z, g.ry, true); if (jump) { a.p.hop = 0; a.turn = 0; } else if (dt > 0) a.turn += (Math.abs(Math.atan2(Math.sin(g.ry - was), Math.cos(g.ry - was))) / dt - a.turn) * Math.min(1, dt * 12);
      // The legs go as far as the ground does, and somebody who only turns takes small steps too.
      pace(a.m, dt, Math.max(g.v, a.turn * big * 0.3)); if (a.id === 'snake') a.m.rotation.y += Math.sin(this.clock * 7) * 0.22 * go; a.p.tick(dt);
      if (!ball) this.hold(a);
    });
    if (land === 'station' && onDeck(w.z)) this.still = 0;
  }
}
