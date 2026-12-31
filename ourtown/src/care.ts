// Time with an animal: patting, feeding, throwing the ball, and the boutique for show dogs.
import { BAG, buyMeals, feedOne, give } from './world/life.ts';
import { Group, type Object3D } from 'three';
import type { Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { drawn } from './three/models.ts';
import { animal, clothes, model } from './three/zoo.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { bowls, buyFor, dresses, isDog, MEALS, OUTFIT_IDS, OUTFITS, putOn, show, taste, type OutfitId } from './world/petcare.ts';
import { flies, LEADS, pet, type PetId } from './world/pets.ts';

const LIKES = ['It leans against your hand.', 'It closes its eyes. That means: I trust you.', 'It gives you a tiny push: again, please!', 'Behind the ears, there it is best.'];
/** The ball that is thrown now: it flies, somebody runs, and brings it back. */
export interface Fetch { id: PetId; x: number; z: number; stage: 'out' | 'back'; t: number }
export class Care {
  group = new Group(); fetch: Fetch | null = null; private ball: Object3D; private from: [number, number] = [0, 0]; private hearts: { m: Object3D; t: number; x: number; z: number; y: number }[] = []; private n = 0;
  constructor(private g: Play, private w: Walk) { this.ball = drawn('petball', (k) => { k.ball(0, 0, 0, 0.13, '#ff5d7d').ring(0, 0, 0, 0.128, 0.018, '#ffffff'); }); this.ball.visible = false; this.group.add(this.ball); }
  private get t() { return this.g.t; }
  love(x: number, y: number, z: number, n = 5) { for (let i = 0; i < n; i++) { const m = drawn('petheart', (k) => { for (const a of [-1, 1]) k.ball(a * 0.045, 0, 0.03, 0.06, '#ff5d7d', [1, 0.5, 1], { glow: 1.2 }); k.tube(0, 0, -0.11, 0.012, 0.13, '#ff5d7d', { r2: 0.092, glow: 1.2 }); }); this.group.add(m); this.hearts.push({ m, t: -i * 0.13, x: x + Math.sin(i * 2.4) * 0.35, y, z: z + Math.cos(i * 2.4) * 0.2 }); m.visible = false; } }
  /** One button in the street, and then the child chooses. */
  with(id: PetId, at: () => { x: number; y: number; z: number }, boing: () => void) {
    const { g, w } = this, q = pet(id), t = this.t, happy = (n: number) => { const p = at(); this.love(p.x, p.y, p.z, n); t.zoo.fed++; give(t, 'fun', 5); boing(); sfx[q.sound](); g.keep(true); }, end = () => g.bubble.hide();
    w.talk2(g.folk.me.a, `${q.name}! What shall we do?`, [
      ['Pat', () => { end(); happy(4); w.think(`${LIKES[this.n++ % LIKES.length]} ${this.n % 3 ? '' : q.fact}`.trim()); }], ['Feed', () => { end(); this.feed(id, happy); }], ['Play ball', () => { end(); this.throw(id); }], ...(pet(id).beast || pet(id).bird ? [[t.zoo.lead ? 'Leash off' : 'Leash on', () => { end(); t.zoo.lead = t.zoo.lead ? '' : LEADS.Red; sfx.dress(); g.keep(true); w.think(t.zoo.lead ? 'Click! Now we walk together. More colours are on my phone.' : 'Free! But stay close to me, please.'); }] as [string, () => void]] : []), ...(dresses(id) ? [['Dress up', () => { end(); this.wardrobe(id); }] as [string, () => void]] : [])], '', dresses(id) ? '' : `It eats and plays with you, and it likes quiet voices.`);
  }
  private feed(id: PetId, happy: (n: number) => void, words = 'Three bowls. Which one is good for me?') {
    const { g } = this, q = pet(id), page = el('page bag fine'), sheet = el('sheet photo'), row = el('pair'), said = el('said', words), buy = wide(`Buy ${BAG.meals} meals, ${BAG.price} coins`, () => { if (!buyMeals(this.t)) { sfx.giggle(); said.textContent = `You have ${this.t.coins}. A small job, and the bowl is full again.`; return; } sfx.dress(); g.money(true); g.keep(true); buy.remove(); said.textContent = 'The bag is full. Now, which bowl?'; }, 'sun');
    const pic = () => { const o = animal(id); clothes(o, id, this.t.zoo.on[id] ?? []); o.rotation.y = 0.5; return o; };
    for (const m of bowls(id)) { const b = button('', MEALS[m].name, () => { const r = taste(id, m); if (r.ok && !feedOne(this.t)) { sfx.giggle(); said.textContent = `That is right, but the food bag is empty! ${BAG.meals} meals cost ${BAG.price} coins.`; if (!buy.isConnected) row.after(buy); return; } if (r.ok) { sfx.munch(); page.remove(); happy(6); this.w.think(`${r.line} ${q.fact}`); } else { sfx.giggle(); b.disabled = true; b.classList.add('short'); said.textContent = r.line; } }, 'card'); b.append(g.picture(`bowl${m}`, () => drawn(`bowl${m}`, (k) => { k.tube(0, 0, 0, 0.3, 0.16, '#4fb0f0', { r2: 0.38 }).tube(0, 0, 0.12, 0.34, 0.04, MEALS[m].c); for (let i = 0; i < 11; i++) k.ball(Math.cos(i * 2.4) * 0.07 * Math.sqrt(i), Math.sin(i * 2.4) * 0.07 * Math.sqrt(i), 0.19 + (11 - i) * 0.008, 0.075, MEALS[m].c, m === 'fish' ? [1.8, 0.7, 0.6] : m === 'grass' ? [0.4, 1.9, 0.5] : [1, 1, 0.85]); }), '#fff6da'), el('', MEALS[m].name, 'span')); row.append(b); }
    sheet.append(g.stage.thumb(pic(), '#e9f6d8', 360), el('', q.name, 'h1'), said, row, wide('Later', () => page.remove())); page.append(sheet); g.layer.append(page);
  }
  /** The ball flies the way you look. */
  private throw(id: PetId) { const { w } = this, s = Math.sin(w.ry), c = Math.cos(w.ry), far = 4.4; this.from = [w.x, w.z]; this.fetch = { id, x: w.x + s * far, z: w.z + c * far, stage: 'out', t: 0 }; sfx.whee(); const a = this.g.folk.me.a; a.pose = 'up'; this.g.later(0.4, () => { a.pose = 'stand'; }); }
  /** Where the animal should be while it plays. */
  goal(id: PetId): [number, number] | null { const f = this.fetch; return f?.id === id ? (f.stage === 'out' ? [f.x, f.z] : [this.w.x, this.w.z]) : null; }
  /** The animal tells where it is; the ball follows. */
  at(id: PetId, x: number, y: number, z: number, ry: number) {
    const f = this.fetch; if (f?.id !== id) return; const home = Math.hypot(x - this.w.x, z - this.w.z);
    if (f.stage === 'out') { if (f.t > 0.8 && (Math.hypot(x - f.x, z - f.z) < 1 || f.t > 5)) { f.stage = 'back'; f.t = 0; sfx.lift(); } }
    else { this.ball.position.set(x + Math.sin(ry) * 0.5, y + 0.45, z + Math.cos(ry) * 0.5); if (home < 1.9 || f.t > 6) { this.fetch = null; this.ball.visible = false; this.t.zoo.fed++; this.love(x, y + 0.7, z, 5); sfx[pet(id).sound](); this.g.keep(true); this.w.think(isDog(id) ? 'Good dog! Again? Again!' : flies(id) ? 'You caught it in the air! Wow!' : 'It brought the ball back! Nobody taught it that.'); } }
  }
  stop() { this.fetch = null; this.ball.visible = false; }
  tick(dt: number) {
    const f = this.fetch; if (f) { f.t += dt; this.ball.visible = true; if (f.stage === 'out') { const u = Math.min(1, f.t / 0.8), [a, b] = this.from; this.ball.position.set(a + (f.x - a) * u, 0.06 + Math.sin(u * Math.PI) * 1.5 + (1 - u) * 1.1, b + (f.z - b) * u); this.ball.rotation.x += dt * 9; } }
    for (const h of [...this.hearts]) { h.t += dt; h.m.visible = h.t > 0; h.m.position.set(h.x + Math.sin(h.t * 5) * 0.07, h.y + h.t * 0.7, h.z); h.m.scale.setScalar(Math.max(0.01, Math.sin(Math.min(1, h.t / 1.5) * Math.PI) * 1.2)); if (h.t > 1.5) { h.m.removeFromParent(); this.hearts.splice(this.hearts.indexOf(h), 1); } }
  }

  // ---- show dogs
  /** What this dog wears, tried on at once. */
  wardrobe(id: PetId, back?: () => void) {
    document.querySelector('.page.zoo')?.remove(); const { g, t } = this, page = el('page dreams kitchen zoo'), sheet = el('sheet wide'), grid = el('grid'), top = el('photo'), draw = () => { const o = animal(id); clothes(o, id, t.zoo.on[id] ?? []); o.rotation.y = 0.75; top.replaceChildren(g.stage.thumb(o, '#ffe9f3', 380)); }, close = () => { page.remove(); back?.(); };
    for (const o of OUTFIT_IDS) { const mine = t.zoo.box.includes(o), q = OUTFITS[o], b = button('', mine ? q.name : `${q.name}, ${q.price} coins`, () => { if (!mine) { this.piece(o, id, back); return; } putOn(t, id, o); sfx.dress(); g.keep(true); this.wardrobe(id, back); }, `card ${t.zoo.on[id]?.includes(o) ? 'chosen' : ''} ${!mine && q.price > t.coins ? 'short' : ''}`), c = el(`price ${mine ? 'mine' : ''}`, mine ? 'yours' : ''); if (!mine) c.innerHTML = `${ICON.coin}${q.price}`; b.append(g.picture(`dog${o}`, () => { const m = model(o); m.rotation.y = 0.75; m.userData.zoom = 0.7; return m; }), el('', q.name, 'span'), c); grid.append(b); }
    const foot = el('pair'); foot.append(wide('Done', close, 'sun')); draw(); sheet.append(el('', `${pet(id).name} gets dressed`, 'h1'), top, grid, foot); page.append(sheet); g.layer.append(page);
  }
  private piece(o: OutfitId, id: PetId | null, back?: () => void) {
    document.querySelector('.page.zoo')?.remove(); const { g, t } = this, q = OUTFITS[o], page = el('page dreams kitchen zoo'), sheet = el('sheet photo'), foot = el('pair'), m = animal(id ?? 'greyhound'); clothes(m, id ?? 'greyhound', [o]); m.rotation.y = 0.75; const home = () => { page.remove(); if (id) this.wardrobe(id, back); else this.boutique(back); };
    if (t.coins >= q.price) foot.append(wide(`Buy it for ${q.price} coins`, () => { if (buyFor(t, o) !== 'yes') return; if (id) putOn(t, id, o); g.money(true); g.keep(true); sfx.cheer(); home(); }, 'sun')); foot.append(wide(t.coins < q.price ? 'I will save for it' : 'Only looking', home));
    sheet.append(g.stage.thumb(m, '#ffe9f3', 400), el('', q.name, 'h1'), el('', q.say, 'p'), el('said', t.coins < q.price ? `It costs ${q.price}, and you have ${t.coins}.` : `Then you have ${t.coins - q.price} coins left.`), foot); page.append(sheet); g.layer.append(page);
  }
  /** Fifi's shop: first the dog, then the clothes. */
  boutique(back?: () => void) {
    document.querySelector('.page.zoo')?.remove(); const { g, t } = this, dogs = t.zoo.own.filter(isDog), all = t.zoo.own.filter(dresses), page = el('page dreams kitchen zoo'), sheet = el('sheet wide'), grid = el('grid'), foot = el('pair');
    for (const id of all) { const b = button('', pet(id).name, () => { page.remove(); this.wardrobe(id, () => this.boutique(back)); }, 'card'), m = animal(id); clothes(m, id, t.zoo.on[id] ?? []); m.rotation.y = 0.75; b.append(g.stage.thumb(m, '#ffe9f3', 220), el('', pet(id).name, 'span')); grid.append(b); }
    if (!all.length) for (const o of OUTFIT_IDS) { const q = OUTFITS[o], b = button('', `${q.name}, ${q.price} coins`, () => this.piece(o, null, back), 'card'), c = el('price'); c.innerHTML = `${ICON.coin}${q.price}`; b.append(g.picture(`dog${o}`, () => { const m = model(o); m.rotation.y = 0.75; m.userData.zoom = 0.7; return m; }), el('', q.name, 'span'), c); grid.append(b); }
    foot.append(wide('Show dogs', () => { page.remove(); this.w.zoo.book('show', () => this.boutique(back)); }, dogs.length ? '' : 'sun'), ...(dogs.length ? [wide('Dog show!', () => { page.remove(); this.contest(dogs, back); }, 'sun')] : []), wide('Close', () => { page.remove(); back?.(); })); sheet.append(el('', all.length ? 'Who gets dressed?' : 'For animals with style', 'h1'), grid, foot); page.append(sheet); g.layer.append(page);
  }
  private contest(dogs: PetId[], back?: () => void) {
    const { g, t } = this, id = [...dogs].sort((a, b) => (t.zoo.on[b]?.length ?? 0) - (t.zoo.on[a]?.length ?? 0))[0], r = show(t, id), page = el('page dreams kitchen zoo'), sheet = el('sheet photo'), m = animal(id); clothes(m, id, t.zoo.on[id] ?? []); m.rotation.y = 0.75; const o = new Group(); o.add(m, drawn('dogstage', (k) => { k.tube(0, 0, -0.14, 0.95, 0.14, '#7b61e0').ring(0, 0, 0, 0.93, 0.03, '#e8b33c'); }));
    g.money(true); g.keep(true); sfx.cheer(); sheet.append(g.stage.thumb(o, '#2b2430', 420), el('', `${pet(id).name} walks the red carpet`, 'h1'), el('', r.looks > 2 ? 'The jury stands up: "What a style!"' : r.looks ? 'The jury smiles: "Simple, and so elegant!"' : 'The jury laughs: "No clothes at all! The most natural dog of the evening."', 'p'), el('said', `${r.love > 2 ? 'And everybody sees that you two are friends.' : 'Pat and feed your dog often. Friendship is the best thing to wear.'}${r.first ? ` You get ${r.coins} coins.` : ' One prize a day is enough.'}`), wide('Wonderful!', () => { page.remove(); this.boutique(back); }, 'sun')); page.append(sheet); g.layer.append(page);
  }
}
