// The Grand Hotel and the restaurant: a night in a suite, the spa, three courses, and paying the bill like a grown-up.
import { give } from './world/life.ts';
import { Group } from 'three';
import type { Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { drawn } from './three/models.ts';
import { Person } from './three/person.ts';
import { button, el, ICON, wide } from './ui.ts';
import { bill, COURSES, type Course, type Dish, DISH, dinner, menu, ROOMS_, rest, SPA, tips, type DishKey, type RoomKey, type SpaKey } from './world/stay.ts';

export class Stay {
  constructor(private g: Play) {}
  private get t() { return this.g.t; }
  private page(title: string, pic: HTMLElement | null, ...rest_: Node[]) { document.querySelector('.page.stay')?.remove(); const page = el('page bag fine stay'), sheet = el('sheet photo'); if (pic) sheet.append(pic); sheet.append(el('', title, 'h1'), ...rest_); page.append(sheet); this.g.layer.append(page); return page; }
  private me(pose: 'stand' | 'sit' | 'wave' | 'lie', back: string, robe = false) { const a = new Person({ ...this.g.careers.dressed(), ...(robe ? { coat: '#ffffff', top: '#fdf3e4', legs: '#ffffff', hat: undefined, gown: undefined, cape: undefined } : {}) }); a.pose = pose; for (let i = 0; i < 20; i++) a.tick(0.05); return this.g.stage.thumb(new Group().add(a), back, 380); }
  private row(...b: Node[]) { const p = el('pair'); p.append(...b); return p; }
  private price(n: number, text: string, f: () => void) { const b = button('', `${text}, ${n} coins`, f, `card ${n > this.t.coins ? 'short' : ''}`), c = el('price'); c.innerHTML = `${ICON.coin}${n}`; b.append(el('', text, 'span'), c); return b; }
  private close(back: () => void) { document.querySelector('.page.stay')?.remove(); back(); }

  // ---- the hotel
  hotel(back: () => void) {
    const t = this.t, list = (Object.keys(ROOMS_) as RoomKey[]).map((r) => this.price(ROOMS_[r].price, ROOMS_[r].name, () => { const q = ROOMS_[r]; if (t.coins < q.price) { this.page(q.name, null, el('', `${q.say} It costs ${q.price} coins, and you have ${t.coins}.`, 'p'), wide('Back', () => this.hotel(back), 'sun')); return; } this.page(q.name, this.me('stand', q.c), el('', q.say, 'p'), el('said', `One night costs ${q.price} coins. Then you have ${t.coins - q.price} left.`), this.row(wide('Stay for one night', () => this.night(r, back), 'sun'), wide('Back', () => this.hotel(back)))); }));
    this.page('Grand Hotel', this.me('wave', '#f7d9b8'), el('', 'Which room would you like?', 'p'), this.row(...list), this.row(wide('Spa', () => this.spa(back)), wide('Not today', () => this.close(back))));
  }
  private night(r: RoomKey, back: () => void) {
    const t = this.t, q = ROOMS_[r]; if (!rest(t, r)) return; this.g.money(true); this.g.keep(true); sfx.bell();
    this.page('The key to your room', this.me('sit', q.c, true), el('', q.night, 'p'), this.row(wide('Room service, please!', () => { sfx.munch(); this.page('Knock, knock!', this.me('sit', q.c, true), el('', 'Hot chocolate under a silver lid. You say thank you, and the waiter smiles: not everybody does.', 'p'), wide('Good night', () => this.morning(r, back), 'sun')); }), wide('Good night', () => this.morning(r, back), 'sun')));
  }
  private morning(r: RoomKey, back: () => void) { sfx.lift(); this.page('Good morning!', this.me('wave', '#ffe9b8', true), el('', ROOMS_[r].morning, 'p'), el('said', 'You slept so well that you will run faster for a while.'), wide('What a night!', () => { this.g.walk.bag.fresh(); this.close(back); }, 'sun')); }
  private spa(back: () => void) {
    this.page('The spa', this.me('sit', '#c8ece4', true), el('', 'Everything smells of oranges. What do you need today?', 'p'), this.row(...(Object.keys(SPA) as SpaKey[]).map((k) => this.price(SPA[k].price, SPA[k].name, () => { const q = SPA[k]; if (this.t.coins < q.price) { sfx.giggle(); return; } this.t.coins -= q.price; give(this.t, 'wash', 60); give(this.t, 'fun', 40); this.g.money(true); this.g.keep(true); sfx.drip(); this.page(q.name, this.me('sit', '#c8ece4', true), el('', q.say, 'p'), wide('Aaah', () => this.spa(back), 'sun')); }))), wide('Back', () => this.hotel(back)));
  }

  // ---- the restaurant
  private dish(k: DishKey) { const q: Dish = DISH[k]; return this.g.picture(`dish${k}`, () => drawn(`dish${k}`, (o) => { o.tube(0, 0, 0, 0.42, 0.03, '#ffffff', { r2: 0.5 }).ring(0, 0, 0.035, 0.44, 0.012, '#e8b33c'); const [a, b, c] = q.c; if (q.soup) o.tube(0, 0, 0.03, 0.2, 0.16, '#ffffff', { r2: 0.34 }).tube(0, 0, 0.14, 0.31, 0.03, a).ball(0.05, 0, 0.19, 0.05, b).ball(-0.08, 0.05, 0.19, 0.04, c); else if (q.tall) { o.tube(0, 0, 0.03, 0.17, 0.15, a, { r2: 0.15 }).tube(0, 0, 0.18, 0.15, 0.09, b, { r2: 0.13 }).ball(0, 0, 0.32, 0.07, c).ball(0.24, -0.1, 0.06, 0.05, c).ball(-0.25, -0.05, 0.06, 0.04, b); } else { o.form(18, 12, a, (d) => [-0.06 + d.x * 0.22, d.y * 0.16, 0.09 + d.z * 0.07]); for (let i = 0; i < 9; i++) o.ball(0.14 + Math.cos(i * 2.4) * 0.028 * i ** 0.6 * 2, 0.06 + Math.sin(i * 2.4) * 0.028 * i ** 0.6 * 2, 0.08, 0.045, i % 2 ? b : c); } }), '#fff6e8'); }
  dine(back: () => void) { this.page('Restaurant Luna', this.me('sit', '#2b2f5e'), el('', 'A candle, a white tablecloth, and a piano somewhere. "Three courses, as always?" asks Aurelio.', 'p'), this.row(wide('Yes, please', () => this.course(0, [], back), 'sun'), wide('Only looking', () => this.close(back)))); }
  private course(i: number, got: DishKey[], back: () => void): void {
    if (i === COURSES.length) { this.eaten(got, back); return; } const c: Course = COURSES[i];
    this.page(c === 'start' ? 'To begin with' : c === 'main' ? 'The main course' : 'And something sweet', null, el('', `So far: ${got.length ? got.map((k) => `${DISH[k].name} ${DISH[k].price}`).join(' + ') : 'nothing yet'}. You have ${this.t.coins} coins.`, 'p'), this.row(...menu(c).map((k) => { const q = DISH[k], b = this.price(q.price, q.name, () => { sfx.lift(); this.page(q.name, this.dish(k), el('', q.say, 'p'), this.row(wide('I take this', () => this.course(i + 1, [...got, k], back), 'sun'), wide('Something else', () => this.course(i, got, back)))); }); b.prepend(this.dish(k)); return b; })), this.row(...(got.length ? [wide('No more, thank you', () => this.eaten(got, back))] : [wide('Leave', () => this.close(back))])));
  }
  private eaten(got: DishKey[], back: () => void) { sfx.munch(); this.page('Mmmh!', this.me('sit', '#2b2f5e'), el('', `${got.map((k) => DISH[k].name).join(', ')}. ${got.length > 2 ? 'You can hardly move.' : 'Just right.'} Then Aurelio brings a little book with the bill.`, 'p'), wide('The bill, please', () => this.pay(got, 0, back), 'sun')); }
  /** Coins on the plate, until it is right. A wrong sum gets a friendly word. */
  private pay(got: DishKey[], put: number, back: () => void, words = '') {
    const t = this.t, easy = this.g.player.mode === 'easy', b = bill(got), coins = el('mobile'), row = el('coins'), tray = el('tray', `On the plate: ${put}`); for (const c of [1, 2, 5, 10]) row.append(wide(`${c}`, () => { sfx.count(c % 7); this.pay(got, put + c, back); }, 'coin')); coins.append(tray, row);
    if (t.coins < b) { this.page('Oh no, my purse!', null, el('', `The bill is ${b} coins, and you have ${t.coins}. Aurelio laughs: "Then you wash the plates tonight. That is how I started, too!"`, 'p'), wide('Roll up my sleeves', () => { sfx.drip(); this.page('All clean!', this.me('wave', '#cfe6f5'), el('', 'Forty plates later everything shines. Next time you look at the prices first.', 'p'), wide('Lesson learnt', () => this.close(back), 'sun')); }, 'sun')); return; }
    this.page('The bill', null, el('', words || (easy ? `${got.map((k) => DISH[k].price).join(' + ')}. How much is it together?` : `${got.map((k) => DISH[k].price).join(' + ')}, and in a good restaurant you leave a tenth more for the people who worked. A little more is fine.`), 'p'), coins, this.row(wide('Take it back', () => this.pay(got, 0, back)), wide('Here you are', () => {
      const r = tips(b, put, easy); if (put > t.coins) { sfx.giggle(); this.pay(got, 0, back, `You only have ${t.coins} coins in your purse. Try again!`); return; } if (!r.ok) { sfx.giggle(); this.pay(got, 0, back, r.line); return; }
      const first = dinner(t, got, put); this.g.money(first); this.g.keep(true); sfx.cheer(); this.page('Thank you!', this.me('wave', '#2b2f5e'), el('', r.line, 'p'), el('said', 'You will run faster for a while.'), wide('Good night, Aurelio', () => { this.g.walk.bag.fresh(); this.close(back); }, 'sun'));
    }, 'sun')));
  }
}
