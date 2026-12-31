// The farmers market by the beach: choose, pay, look what a dish needs, and send the basket home to the fridge.
import { Group } from 'three';
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { produce } from './three/farm.ts';
import { market } from './three/market.ts';
import { Person, type Dress } from './three/person.ts';
import { Crowd, type One } from './three/venues.ts';
import { button, el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { food, missing, RECIPES, total, type Food } from './world/farm.ts';
import { give } from './world/life.ts';
import { bill, bringHome, buy, count, fact, front, hasFridge, lines, MANY, marketNote, pay, price, RECIPE_BOARD, sellerOf, STALL_IDS, STALLS, type Cart, type Pay, type StallId } from './world/market.ts';
type Act = { name: string; f: () => void } | null;
const SELLERS: Record<StallId, { name: string; hi: string; d: Dress }> = {
  veg: { name: 'Hulda', hi: 'Everything here slept in the earth last night!', d: { skin: '#f0c39a', hair: '#e8e4ee', style: 'bun', form: 'f', top: '#3f8f5a', legs: '#5a3a22', apron: '#fff6e0', hat: 'brim' } },
  fruit: { name: 'Kofi', hi: 'Sweet, sweeter, my strawberries!', d: { skin: '#643a24', hair: '#1d1512', style: 'short', form: 'm', top: '#ffc83d', legs: '#2d3a66', apron: '#e2466e' } },
  dairy: { name: 'Frieda', hi: 'My cows say good morning. They say it all day.', d: { skin: '#f7d3b0', hair: '#e0b050', style: 'braids', form: 'f', top: '#4fb0f0', legs: '#3a3f55', apron: '#ffffff' } },
  bread: { name: 'Samir', hi: 'Smell that? The bread is still warm.', d: { skin: '#c98a5b', hair: '#1d1512', style: 'curls', form: 'm', top: '#ffffff', legs: '#3a3f55', apron: '#ffb52e' } },
  fish: { name: 'Mara', hi: 'Fresh from the boat, and the seagulls are jealous.', d: { skin: '#a86b43', hair: '#2d1b3d', style: 'long', form: 'f', top: '#2f6fc9', legs: '#1d2350', apron: '#cfeaf6' } },
};
export class Market {
  group = new Group(); private folk = new Map<StallId, Person>(); private crowd = new Crowd(7); private clock = 0; private cart: Cart = {}; private plan: Food | null = null; private tasted = new Set<StallId>();
  constructor(private g: Play, private w: Walk) {
    this.group.add(market(), this.crowd); for (const id of STALL_IDS) { const a = new Person(SELLERS[id].d); a.position.set(STALLS[id].at[0], -0.1, STALLS[id].at[1] - 0.85); a.busy = id === 'fish' || id === 'dairy' ? 'wipe' : 'give'; a.traverse((o) => { o.castShadow = false; }); this.folk.set(id, a); this.group.add(a); }
  }
  private get t() { return this.g.t; }
  private near = (x: number, z: number, r: number) => Math.hypot(x - this.w.x, z - this.w.z) < r;
  private page(title: string, ...rest: Node[]) { document.querySelector('.page.home')?.remove(); const page = el('page home warm market'), sheet = el('sheet wide'); sheet.append(el('', title, 'h1'), ...rest); page.append(sheet); this.g.layer.append(page); return page; }
  private save(f = false) { this.g.money(f); this.g.keep(true); }
  private say(id: StallId, words: string, r: [string, () => void][] = []) { this.w.talk2(this.folk.get(id)!, words, r, SELLERS[id].name); }
  private pic(f: Food) { return this.g.picture(`farm${f}`, () => produce(f), '#fff6da'); }
  private row(...l: HTMLElement[]) { const p = el('pair'); p.append(...l); return p; }
  action(): Act {
    if (this.w.z < 35 || this.w.z > 38.4) return null; if (this.near(RECIPE_BOARD[0], RECIPE_BOARD[1] + 0.9, 1.5)) return { name: 'Look at the recipes', f: () => this.board() };
    const id = STALL_IDS.find((s) => this.near(...front(s), 1.75)); return id ? { name: `Buy from ${SELLERS[id].name}`, f: () => this.open(id) } : null;
  }
  private open(id: StallId) { if (this.g.visiting) { this.say(id, `${SELLERS[id].hi} Taste as much as you like, and buy in your own town, where your fridge is!`); sfx.munch(); return; } this.cart = {}; this.stall(id); }
  // ---- one stall
  private stall(id: StallId, said = '') {
    const { t, cart } = this, s = STALLS[id], grid = el('grid'), need = this.plan ? Object.fromEntries(missing(t, this.plan)) as Cart : {}, n = lines(cart);
    for (const f of s.goods) { const short = (need[f] ?? 0) - (cart[f] ?? 0), b = button('', `${food(f).many}, ${price(f)} coins`, () => { if ((cart[f] ?? 0) >= MANY) { this.stall(id, `Nine is a lot! Leave some for ${SELLERS[id].name}'s other guests.`); return; } cart[f] = (cart[f] ?? 0) + 1; sfx.land(); this.stall(id); }, `card ${short > 0 ? 'chosen' : ''}`); b.append(this.pic(f), el('', food(f).many, 'span'), el('', short > 0 ? `${price(f)} coins, I need ${short}` : `${price(f)} ${price(f) === 1 ? 'coin' : 'coins'}`, 'small')); if (cart[f]) b.append(el('count', String(cart[f]))); grid.append(b); }
    const page = this.page(s.name, el('said', said || (n.length ? `In my hands: ${n.map(([f, k]) => count(f, k)).join(', ')}.` : `${SELLERS[id].name}: "${SELLERS[id].hi}"`)), grid), foot = el('pair');
    if (n.length) foot.append(wide('Put one back', () => { const [f, k] = lines(cart).at(-1)!; if (k > 1) cart[f] = k - 1; else delete cart[f]; sfx.lift(); this.stall(id); }), wide('Pay', () => { const c = bill(cart); if (c > t.coins) { sfx.giggle(); this.stall(id, `That is ${c} coins together, and I have ${t.coins}. Something goes back, or I do a small job first.`); return; } this.till(id, pay(cart, this.g.player.mode)); }, 'sun'));
    else { if (!this.tasted.has(id)) foot.append(wide('May I taste?', () => { this.tasted.add(id); const l = s.goods.filter((f) => f !== 'fish' && f !== 'wheat'), f = l[Math.floor(this.clock) % Math.max(1, l.length)] ?? s.goods[0]; give(t, 'food', 4); this.save(); sfx.munch(); this.g.folk.me.p.boing(4); this.stall(id, `Mmmh! ${fact(f)}`); })); foot.append(wide('Close', () => page.remove(), 'sun')); }
    page.firstElementChild!.append(foot);
  }
  private till(id: StallId, q: Pay, said = '', began = performance.now()) {
    const row = el('pair'), hint = el('said', said || 'Look closely, and take your time.'); this.page('Paying', hint, el('', q.say, 'p'), row, this.row(wide('Count with me', () => { q.hints++; hint.textContent = q.hint; }), wide('Back', () => this.stall(id))));
    for (const n of q.pick) row.append(wide(`${n} ${n === 1 ? 'coin' : 'coins'}`, () => {
      if (n !== q.right) { q.tries++; sfx.giggle(); hint.textContent = q.hint; return; } const got = lines(this.cart); if (!buy(this.t, this.cart)) return; void keepNote(this.g.player, marketNote(q, Math.min(600, Math.round((performance.now() - began) / 1000)), this.g.player.mode)); this.cart = {}; this.save(true); sfx.count(5); this.folk.get(id)!.act('give'); this.g.folk.me.a.act('pick'); this.packed(id, `Exactly! ${fact(got[0][0])}`);
    }));
  }
  private packed(id: StallId, words: string) {
    const t = this.t, plan = this.plan, less = plan ? missing(t, plan) : []; if (plan && !less.length) words = `Now I have everything for ${food(plan).name.toLowerCase()}! ${words}`;
    const l: [string, () => void][] = [['Buy more here', () => { this.g.bubble.hide(); this.stall(id); }]]; if (less.length) { const s = sellerOf(less[0][0]); if (s && s !== id) l.push([`Next: ${food(less[0][0]).many.toLowerCase()}`, () => this.go(s)]); } l.push(['Bring it to my fridge', () => this.bring(id)], ['I carry it myself', () => this.say(id, 'Strong arms! Your basket keeps everything fresh until you are home.')]); document.querySelector('.page.home')?.remove(); this.say(id, words, l);
  }
  private bring(id: StallId) { const t = this.t; if (!hasFridge(t)) { this.say(id, 'I would love to, but there is no fridge in your house yet. You find one under "furniture" at home. Your basket keeps the food until then.'); return; } const n = bringHome(t); this.save(); sfx.whee(); this.say(id, n ? `My nephew is already on his bike! ${n} ${n === 1 ? 'thing is' : 'things are'} in your fridge now${total(t.farm.basket) ? ', and what needs no cold stays in your basket' : ''}. Your cooker waits.` : 'Your fridge is full to the top! Cook something first.'); }
  private go(s: StallId) { this.g.bubble.hide(); document.querySelector('.page.home')?.remove(); this.w.go2(front(s), () => this.open(s)); }
  // ---- the recipes
  private board() {
    const t = this.t, grid = el('grid'); for (const d of Object.keys(RECIPES) as Food[]) { const less = missing(t, d), b = button('', food(d).name, () => { sfx.lift(); this.recipe(d); }, `card ${less.length ? '' : 'chosen'}`); b.append(this.pic(d), el('', food(d).name, 'span'), el('', less.length ? `${less.reduce((n, [, k]) => n + k, 0)} missing` : 'I have it all!', 'small')); grid.append(b); }
    const page = this.page('What shall we cook?', el('said', 'Choose a dish, and I tell you what you still need.'), grid, wide('Close', () => page.remove(), 'sun'));
  }
  private recipe(d: Food) {
    const t = this.t, less = missing(t, d), grid = el('grid'), foot = el('pair'); this.plan = less.length ? d : null; for (const [f, n] of Object.entries(RECIPES[d]!) as [Food, number][]) { const have = (t.farm.fridge[f] ?? 0) + (t.farm.basket[f] ?? 0), s = sellerOf(f), c = el(`card ${have >= n ? 'chosen' : ''}`); c.append(this.pic(f), el('', count(f, n), 'span'), el('', have >= n ? 'I have it' : `${have} of ${n}, from ${s ? SELLERS[s].name : 'the farm'}`, 'small')); grid.append(c); }
    const s = less.length && !this.g.visiting ? sellerOf(less[0][0]) : null; foot.append(wide('Other dishes', () => this.board())); if (s) foot.append(wide(`Walk to ${SELLERS[s].name}`, () => this.go(s), 'sun')); else foot.append(wide('Close', () => page.remove(), 'sun'));
    const page = this.page(food(d).name, this.g.stage.thumb(produce(d), '#fff6da', 220), el('said', less.length ? `Still missing: ${less.map(([f, n]) => count(f, n)).join(', ')}.` : 'Everything is there. Off to the cooker at home!'), grid, foot);
  }
  tick(dt: number, here: boolean) {
    this.clock += dt; const { w } = this, c = this.clock; this.group.visible = !here || Math.abs(w.x - 23) < 24 && w.z > 17; if (!this.group.visible) return;
    const busy = !!this.g.together?.state().match; this.crowd.visible = !busy; // during a match the football has the picture for itself
    for (const [id, a] of this.folk) { const d = Math.hypot(a.position.x - w.x, a.position.z - w.z); a.visible = !busy && (!here || d < 9); if (!a.visible) continue; const want = here && d < 5 ? Math.atan2(w.x - a.position.x, w.z - a.position.z) : 0; a.rotation.y += Math.atan2(Math.sin(want - a.rotation.y), Math.cos(want - a.rotation.y)) * Math.min(1, dt * 7); a.pose = here && d < 5.4 && d > 3.6 && Math.sin(c + STALL_IDS.indexOf(id)) > 0.2 ? 'wave' : 'stand'; a.tick(dt); }
    const l: One[] = []; for (let i = 0; i < 7; i++) { if (i < 4) { const s = STALLS[STALL_IDS[(i * 2 + Math.floor(c / 14)) % 5]].at; l.push({ x: s[0] + 1.05, y: -0.1, z: 36 + (i % 2) * 0.12, ry: Math.PI - 0.2 }); } else { const way = i % 2 ? 1 : -1, u = ((c * 0.8 * way + i * 9) % 22 + 22) % 22; l.push({ x: 12 + u, y: -0.1, z: 37.7 + (i - 4) * 0.55, ry: way * Math.PI / 2 }); } }
    this.crowd.put(this.g.camera ? l.filter((o) => o.z < w.z - 1) : l.filter((o) => Math.hypot(o.x - w.x, o.z - w.z) > 0.9));
  }
}
