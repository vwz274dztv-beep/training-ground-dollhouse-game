// The beauty parlour: washing, cutting, colour, nails finger by finger, make-up and painted faces. For everybody, and one pays at the end.
import { Group } from 'three';
import type { Play } from './play.ts';
import { outfit } from './careers.ts';
import { build, bust, Person } from './three/person.ts';
import { sfx } from './sound/sound.ts';
import { button, el, wide } from './ui.ts';
import { give, animals } from './world/life.ts';
import { CHEEKS, GLOSS, HAIRS, HAIRS_, hairs, LIDS, NAILS, PAINTS, SPOOKY, STREAKS, type Paint } from './world/style.ts';
import type { Look } from './world/town.ts';
import { cheaper, feast } from './world/year.ts';

export const CARE_ = { cut: { name: 'Wash and cut', price: 3 }, colour: { name: 'Hair colour', price: 3 }, nails: { name: 'Nails', price: 2 }, make: { name: 'Make-up', price: 2 }, paint: { name: 'Painted face', price: 2 } } as const; export type Care = keyof typeof CARE_;
const coins = (n: number) => `${n} ${n === 1 ? 'coin' : 'coins'}`;
export class Parlour {
  private look!: Look; private did = new Set<Care>(); private back = () => {}; private nail = NAILS[0]; private hand: (string | null)[] = [];
  constructor(private g: Play) {}
  private get t() { return this.g.t; }
  private price(c: Care) { return cheaper(this.t, CARE_[c].price); }
  private get sum() { return [...this.did].reduce((n, c) => n + this.price(c), 0); }
  private page(title: string, ...rest: Node[]) { document.querySelector('.page.salon')?.remove(); const page = el('page bag salon'), sheet = el('sheet photo'); sheet.append(el('', title, 'h1'), ...rest); page.append(sheet); this.g.layer.append(page); return sheet; }
  private close() { document.querySelector('.page.salon')?.remove(); }
  private face(extra: Partial<Look> = {}, px = 380) { const g = new Group(), h = bust({ ...outfit(this.t), ...this.look, hat: undefined, shades: undefined, ...extra }); h.rotation.set(-0.24, 0.3, 0); g.add(h); g.userData.zoom = 0.72; return this.g.stage.thumb(g, '#ffe6f0', px); }
  open(back: () => void) { this.back = back; this.look = structuredClone(this.t.look); this.did.clear(); this.menu(); }
  private menu(words = 'What may we do for you today?') {
    const grid = el('grid'), over = this.sum; for (const c of Object.keys(CARE_) as Care[]) { const on = this.did.has(c), p = this.price(c), dear = !on && over + p > this.t.coins, b = wide('', () => { if (dear) { sfx.giggle(); this.menu(`${CARE_[c].name} costs ${coins(p)}, and that is too much for your purse today.`); return; } sfx.lift(); this[c](); }, `card ${on ? 'chosen' : dear ? 'short' : ''}`); b.setAttribute('aria-label', `${CARE_[c].name}, ${coins(p)}`); b.append(el('', CARE_[c].name, 'b'), el('small', on ? 'Done. Change it?' : coins(p))); grid.append(b); }
    const foot = el('pair'); if (this.did.size) foot.append(wide('Look in the mirror', () => this.mirror(), 'sun')); foot.append(wide(this.did.size ? 'Leave it all as it was' : 'Not today', () => { this.close(); this.back(); })); this.page('Beauty parlour', this.face(), el('said', words), grid, foot);
  }
  /** Every choice shows at once on the big face. */
  private choose(c: Care, title: string, rows: (again: () => void) => Node[]) { const again = () => { this.did.add(c); sfx.dress(); draw(); }, draw = () => { const old = document.querySelector('.salon .picks'), at = old?.scrollTop ?? 0, box = el('picks'); box.append(...rows(again)); this.page(title, this.face(), box, wide('That is it!', () => this.menu('Lovely! Anything else?'), 'sun')); box.scrollTop = at; }; draw(); }
  private swatches(name: string, all: readonly string[], now: string | undefined, f: (c: string | undefined) => void) { const r = el('row'); r.append(el('', name, 'b')); const none = button('', `${name}: nothing`, () => f(undefined), `swatch none ${now ? '' : 'chosen'}`); r.append(none); all.forEach((c, i) => { const b = button('', `${name} ${i + 1}`, () => f(c), `swatch ${now === c ? 'chosen' : ''}`); b.style.setProperty('--c', c); r.append(b); }); return r; }
  // ---- hair: first the washing, step by step
  private cut() { const steps: [string, string][] = [['Warm water', 'Lean back. Is the water warm enough?'], ['Shampoo', 'It smells of apples, and the foam grows and grows.'], ['Rinse', 'All the foam runs away.'], ['Dry it', 'The dryer hums. Your hair is ready for the scissors.']]; let i = 0; const go = () => { if (i === steps.length) { this.did.add('cut'); this.style(); return; } this.page('Wash first', this.face(), el('said', i ? steps[i - 1][1] : 'Zuri puts a soft towel around you.'), wide(steps[i][0], () => { sfx[i % 2 ? 'giggle' : 'drip'](); i++; go(); }, 'sun')); }; if (this.did.has('cut')) this.style(); else go(); }
  private style() { this.choose('cut', 'Which cut?', (again) => { const g = el('grid'); for (const h of hairs(build(this.look))) { const b = button('', `Hair: ${HAIRS_[h]}`, () => { this.look.style = h; again(); }, `card ${this.look.style === h ? 'chosen' : ''}`); b.append(this.g.picture(`cut${h}${this.look.hair}${this.look.skin}`, () => bust({ ...this.t.look, ...this.look, style: h, paint: undefined }), '#f1edff'), el('', HAIRS_[h], 'span')); g.append(b); } return [g]; }); }
  private colour() { this.choose('colour', 'Which colour?', (again) => { const r = this.swatches('Hair', HAIRS, this.look.hair, (c) => { if (c) { this.look.hair = c; again(); } }); r.querySelector('.none')!.remove(); return [r, this.swatches('Strand', STREAKS, this.look.streak, (c) => { if (c) this.look.streak = c; else delete this.look.streak; again(); })]; }); }
  // ---- nails: one finger after the other
  private nails() {
    this.hand = [null, null, null, null, null]; const c = document.createElement('canvas'), x = c.getContext('2d')!, F: [number, number, number, number][] = [[62, 236, -0.85, 92], [140, 108, -0.14, 150], [206, 82, -0.02, 172], [272, 100, 0.1, 156], [334, 150, 0.26, 122]]; c.width = 420; c.height = 420; c.className = 'hand'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'My hand');
    const tip = (i: number) => { const [a, b, r] = F[i]; return [a - Math.sin(r) * 6, b + 14] as const; }, draw = () => { x.clearRect(0, 0, 420, 420); x.fillStyle = this.look.skin; x.beginPath(); x.roundRect(112, 236, 234, 176, 70); x.fill(); F.forEach(([a, b, r, l], i) => { x.save(); x.translate(a, b); x.rotate(r); x.fillStyle = this.look.skin; x.strokeStyle = 'rgb(60 20 20 / .14)'; x.lineWidth = 3; x.beginPath(); x.roundRect(-27, -20, 54, l + 60, 27); x.fill(); x.beginPath(); x.moveTo(-14, l * 0.5); x.lineTo(14, l * 0.5); x.stroke(); x.fillStyle = this.hand[i] ?? '#fff3ee'; x.beginPath(); x.roundRect(-17, -14, 34, 42, 16); x.fill(); x.fillStyle = 'rgb(255 255 255 / .55)'; x.beginPath(); x.roundRect(-11, -8, 7, 22, 4); x.fill(); x.restore(); }); };
    const row = el('row'), said = el('said', 'Take a colour, and tap one finger after the other.'), ready = wide('Let them dry', () => { this.look.nails = this.hand.find((q) => q) ?? this.nail; this.did.add('nails'); sfx.cheer(); this.menu('Five little mirrors! Do not touch anything for a moment.'); }, 'sun'); ready.hidden = true; NAILS.forEach((q, i) => { const b = button('', `Nail colour ${i + 1}`, () => { this.nail = q; sfx.lift(); for (const o of row.children) o.classList.toggle('chosen', o === b); }, `swatch ${q === this.nail ? 'chosen' : ''}`); b.style.setProperty('--c', q); row.append(b); });
    c.addEventListener('pointerdown', (e) => { const r = c.getBoundingClientRect(), px = ((e.clientX - r.left) / r.width) * 420, py = ((e.clientY - r.top) / r.height) * 420, i = [0, 1, 2, 3, 4].map((k) => ({ k, d: Math.hypot(tip(k)[0] - px, tip(k)[1] - py) })).sort((a, b) => a.d - b.d)[0]; if (i.d > 70) return; this.hand[i.k] = this.nail; sfx.count(i.k + 1); draw(); const n = this.hand.filter(Boolean).length; said.textContent = n < 5 ? `${n} of 5. Slowly, it tickles!` : 'All five! The other hand is quick, Zuri does it for you.'; ready.hidden = n < 5; });
    draw(); this.page('Your hand, please', c, said, row, ready);
  }
  // ---- make-up and painted faces
  private make() { const set = (k: 'lips' | 'cheeks' | 'lids', again: () => void) => (c: string | undefined) => { if (c) this.look[k] = c; else delete this.look[k]; again(); }; this.choose('make', 'A little colour', (again) => [this.swatches('Lips', GLOSS, this.look.lips, set('lips', again)), this.swatches('Cheeks', CHEEKS, this.look.cheeks, set('cheeks', again)), this.swatches('Eyes', LIDS, this.look.lids, set('lids', again))]); }
  private paint() { const spook = feast(this.t) === 'halloween', all = (Object.keys(PAINTS) as Paint[]).filter((p) => spook || !SPOOKY.includes(p)).sort((a, b) => Number(SPOOKY.includes(b)) - Number(SPOOKY.includes(a))); this.choose('paint', spook ? 'A Halloween face?' : 'Which face?', (again) => { const g = el('grid'); for (const p of [...all, undefined]) { const b = button('', p ? `Face: ${PAINTS[p]}` : 'No paint', () => { if (p) this.look.paint = p; else delete this.look.paint; again(); }, `card ${this.look.paint === p ? 'chosen' : ''}`); b.append(this.face({ paint: p }, 160), el('', p ? PAINTS[p] : 'No paint', 'span')); g.append(b); } return [g]; }); }
  // ---- the mirror, and the bill
  private mirror() {
    const a = new Person({ ...outfit(this.t), ...this.look, hat: undefined, shades: undefined }); a.pose = 'wave'; for (let i = 0; i < 20; i++) a.tick(0.05); const n = this.sum, t = this.t, foot = el('pair'), pay = (tip: number) => () => { if (t.coins < n + tip) { sfx.giggle(); return; } t.coins -= n + tip; t.look = this.look; if (tip) t.trust++; if (this.did.has('cut')) give(t, 'wash', 100); give(t, 'fun', 15); this.g.dress(); this.g.money(true); this.g.keep(true); sfx.cheer(); this.close(); this.g.folk.me.p.jump(4); this.g.bubble.hide(); this.back(); };
    foot.append(wide(`Pay ${coins(n)}`, pay(0), 'sun')); if (t.coins > n) foot.append(wide(`Pay ${n}, and 1 for Zuri`, pay(1))); foot.append(wide('Change something', () => this.menu())); this.page('Look at you!', this.g.stage.thumb(a, '#ffe6f0', 400), el('said', `${[...this.did].map((c) => `${CARE_[c].name} ${this.price(c)}`).join(' + ')} = ${coins(n)}.${this.did.has('paint') ? ' The painted face stays until your next shower.' : ''}${animals(t) ? ' Your animals will look twice!' : ''}`), foot);
  }
}
