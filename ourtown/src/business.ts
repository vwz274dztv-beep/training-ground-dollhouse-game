// The child as an owner: founding a shop, buying a hotel, setting the price, paying people, and standing behind the counter.
import { Group } from 'three';
import type { Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { house } from './three/civic.ts';
import { free } from './three/palace.ts';
import { Crowd } from './three/venues.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { advice, better, called, doorOf, empty, EVENTS, firm, found, GOOD, hands, HOTELS, HOTEL_IDS, improve, info, LOTS, price, put, reckon, run, sellFirm, SIGNS, TRADES, TRADE_IDS, wage, WHERE, worthOf, type Firm, type HotelId, type Slot, type Trade } from './world/business.ts';
import { landAt } from './world/streets.ts';
import { WALLS } from './world/style.ts';

const SLOTS = [...HOTEL_IDS, ...LOTS] as Slot[], ORDERS = ['please!', 'and a smile, please.', 'for my family.', 'to take away.', 'quickly, my bus is coming!'];
export class Business {
  group = new Group(); private built = new Map<Slot, { g: Group; key: string }>(); private crowd = new Crowd(18); private clock = 0;
  constructor(private g: Play, private w: Walk) { this.group.add(this.crowd); this.crowd.visible = false; }
  private get t() { return this.g.t; }
  private draw() { for (const s of SLOTS) { const f = firm(this.t, s), key = f ? `${f.kind}${f.name}${f.c}${f.good}${f.last?.guests ?? ''}` : ''; const o = this.built.get(s); if (o && o.key === key) continue; if (o) { o.g.removeFromParent(); free(o.g); } const g = house(s, f); this.group.add(g); this.built.set(s, { g, key }); } }
  tick(dt: number, here: boolean) {
    const t = this.t; if (here && !this.g.visiting && t.firms.list.length && run(t)) { this.g.keep(); const l = t.firms.list, sum = l.reduce((n, f) => n + (f.last?.profit ?? 0), 0); this.toast(l.length === 1 ? `${called(l[0])}: ${l[0].last!.guests} guests this month, ${sum < 0 ? `${-sum} coins lost` : `${sum} coins earned`}.` : `My ${l.length} businesses: ${sum < 0 ? `${-sum} coins lost` : `${sum} coins earned`} this month.`); }
    const near = landAt(this.w.x, this.w.z) === 'hills' && this.w.x < 345; this.group.visible = near; if (!near) return; this.clock += dt; this.draw();
    for (const s of LOTS) { const top = this.built.get(s)?.g.getObjectByName('top'); if (top) top.rotation.y = this.clock * 0.7; }
    const people: { x: number; y: number; z: number; ry: number; hop?: number }[] = []; for (const f of t.firms.list) { const [x, z] = doorOf(f.slot), n = Math.min(f.slot[0] === 'h' ? 5 : 4, Math.ceil((f.last?.guests ?? 2) / 2)); for (let i = 0; i < n && people.length < 18; i++) { const k = (this.clock * 0.08 + i / n + f.slot.charCodeAt(1) * 0.17) % 1, out = k > 0.5, u = out ? (1 - k) * 2 : k * 2, side = i % 2 ? 1 : -1; people.push({ x: x + side * (1 - u) ** 1.5 * 5.4, y: -0.1, z: z + (1 - u) * 1.9 + 0.1, ry: out ? side * 1.2 : Math.PI + side * 0.9 * (1 - u) }); } } this.crowd.visible = people.length > 0; if (people.length) { while (people.length < 18) people.push({ x: 282, y: -9, z: 500, ry: 0 }); this.crowd.put(people); }
  }
  toast(words: string) { document.querySelector('.quietly')?.remove(); const s = el('quietly', words); this.g.layer.append(s); setTimeout(() => s.remove(), 4200); }
  action() {
    const { w, t, g } = this; if (w.x > 303 || w.z < 448 || landAt(w.x, w.z) !== 'hills') return null; const s = SLOTS.find((q) => { const [x, z] = doorOf(q); return Math.abs(w.x - x) < 3 && Math.abs(w.z - z) < 2.2; }); if (!s) return null; const f = firm(t, s), me = g.folk.me.a;
    if (g.visiting) return f ? { name: `Visit: ${called(f)}`, f: () => { sfx.bell(); w.think(`${g.visiting} built this! ${f.kind === 'hotel' ? 'I would like a room with a view of the sea.' : `I take one ${info(f).one}, please.`}`); } } : null;
    if (f) return { name: `My ${f.kind === 'hotel' ? 'hotel' : 'shop'}`, f: () => this.page(f) };
    if (s[0] === 'h') { const h = HOTELS[s as HotelId]; return { name: 'Look at the hotel', f: () => w.talk2(me, `${h.name}: ${h.rooms} rooms, ${h.cost} coins. Guests pay me for every night, and I pay for water, light and people.`, [[`Buy it for ${h.cost} coins`, () => this.buy(s, 'hotel')], ['What would it bring?', () => { const k: Firm = { slot: s, kind: 'hotel', name: 0, price: h.fair, staff: 1, good: 0, till: 0, since: 0, c: h.c, last: null, n: 0 }, m = reckon(t, k, 0, true); w.talk2(me, `In a normal month about ${m.guests} nights at ${h.fair} coins. That is ${m.sales}. Then ${m.mat + m.pay + m.keep} go out for breakfast, people, light and water. ${m.profit} stay with me.`, [[`Buy it for ${h.cost} coins`, () => this.buy(s, 'hotel')], ['I think about it', () => g.bubble.hide()]], '', g.player.mode === 'tricky' ? `${h.cost} ÷ ${m.profit} = how many months?` : ''); }], ['Not now', () => g.bubble.hide()]], '') }; }
    return { name: 'Start a business', f: () => this.choose(s) };
  }
  private buy(s: Slot, kind: Trade | 'hotel') {
    const { g, t, w } = this, c = price(t, s, kind); if (!found(t, s, kind)) { sfx.giggle(); w.think(t.fate.low ? 'First I have to get back on my feet.' : `It costs ${c} coins, and I have ${t.coins}. I still need ${c - t.coins}. Every big boss began with saving.`); return; } document.querySelector('.page.firm')?.remove(); g.bubble.hide(); g.money(true); g.keep(true); sfx.cheer(); g.folk.me.p.jump(6); g.folk.me.a.act('cheer'); this.draw(); const f = firm(t, s)!; g.later(1, () => this.page(f));
  }
  /** From the desk at home, or from the phone: all businesses at a glance. */
  desk(back?: () => void) {
    const { t, g } = this; run(t); const sheet = this.sheet('My businesses'), l = el('pair'); if (!t.firms.list.length) sheet.append(el('task', 'I do not own a business yet. West of my villa lies the Hotel Mile. Three hotels are for sale there, and three empty pieces of land wait for an idea.', 'p')); for (const f of t.firms.list) l.append(wide(`${called(f)} · till ${f.till}`, () => this.page(f))); sheet.append(l); const all = t.firms.list.reduce((n, f) => n + Math.max(0, f.till), 0), foot = el('pair');
    if (all) foot.append(wide(`Empty all tills: ${all} coins`, () => { for (const f of t.firms.list) if (f.till > 0) empty(t, f); sfx.cheer(); g.money(true); g.keep(true); this.desk(back); }, 'sun')); if (landAt(this.w.x, this.w.z) === 'hills' && !this.w.sits) foot.append(wide('Go to the Hotel Mile', () => { this.close(); this.w.phone.close(); t.palace.at = 0; this.w.stand(281, 465.4); })); foot.append(wide('Close', () => { this.close(); back?.(); })); sheet.append(foot);
  }
  private close() { document.querySelector('.page.firm')?.remove(); }
  private sheet(title: string) { this.close(); this.g.bubble.hide(); const page = el('page dreams firm'), s = el('sheet wide'); s.append(el('', title, 'h1')); page.append(s); this.g.layer.append(page); return s; }
  private pic(s: Slot, f: Firm | undefined, key: string) { let made: Group | null = null; const c = this.g.picture(key, () => (made = house(s, f)), '#dff3ff'); if (made) free(made); return c; }
  private choose(s: Slot) {
    const { t } = this, sheet = this.sheet('What shall it be?'), grid = el('grid'); sheet.append(el('task', 'A good idea, a bit of money, and the courage to open the door in the morning.', 'p'));
    for (const k of TRADE_IDS) { const q = TRADES[k], f: Firm = { slot: s, kind: k, name: 0, price: q.fair, staff: 0, good: 1, till: 0, since: 0, c: q.c, last: null, n: 0 }, b = button('', `${q.name}, ${q.cost} coins`, () => this.buy(s, k), `card ${q.cost > t.coins ? 'short' : ''}`), tag = el('price'); tag.innerHTML = `${ICON.coin}${q.cost}`; b.append(this.pic(s, f, `trade${k}`), el('', q.name, 'span'), tag); grid.append(b); }
    sheet.append(grid, wide('Not now', () => this.close()));
  }
  page(f: Firm, said = '') {
    const { t, g } = this, i = info(f), easy = g.player.mode === 'easy', sheet = this.sheet(called(f)), m = reckon(t, f, 0, true), again = (w = '') => { g.keep(); this.page(f, w); }, one = f.kind === 'hotel' ? 'night' : 'piece';
    if (f.last) sheet.append(el('said', `Last month: ${f.last.guests} guests${f.last.away ? `, and ${f.last.away} went home because nobody had time for them` : ''}. ${EVENTS[f.last.event].say} ${f.last.profit < 0 ? `I lost ${-f.last.profit} coins.` : `${f.last.profit} coins stayed with me.`}`, 'p'));
    const row = el('steps'), step = (label: string, value: string, what: 'price' | 'staff', why: string) => { const c = el('step'), r = el('row'), less = button('', `Less: ${label}`, () => { if (put(f, what, -1)) { sfx.land(); again(); } }, 'less'), more = button('', `More: ${label}`, () => { if (put(f, what, 1)) { sfx.lift(); again(); } }, 'less'); less.textContent = '–'; more.textContent = '+'; r.append(less, el('num', value), more); c.append(el('', label, 'b'), r, el('small', why, 'small')); row.append(c); };
    step(`Price for one ${one}`, String(f.price), 'price', `It costs me ${i.mat}.`); step('Helpers', String(f.staff), 'staff', `Each costs ${wage(t)} a month.`); sheet.append(row);
    const plan = el('plan'); if (easy) plan.append(el('', `In a normal month ${m.guests} ${m.guests === 1 ? 'guest comes' : 'guests come'}, and ${m.profit < 0 ? `I lose ${-m.profit}` : `I keep ${m.profit}`} coins.`, 'b')); else plan.append(el('', `${m.guests} guests × ${f.price} = ${m.sales}`, 'span'), el('', `− ${m.guests} × ${i.mat} for what we use${m.pay ? `, − ${m.pay} for helpers` : ''}${m.keep ? `, − ${m.keep} for light and water` : ''}`, 'span'), el('', `= ${m.profit} coins in a normal month`, 'b')); plan.classList.toggle('bad', m.profit < 0); sheet.append(plan, el('task', said || advice(t, f), 'p'));
    const act = el('pair'); if (f.till) act.append(wide(f.till > 0 ? `Empty the till: ${f.till} coins` : `Put ${-f.till} coins in the till`, () => { const n = f.till; if (!empty(t, f)) { sfx.giggle(); again('I do not have enough coins for that.'); return; } sfx.cheer(); g.money(true); g.keep(true); again(n > 0 ? 'Earned by myself. That feels different from finding it.' : 'Paid. Now I have to change something, or it happens again.'); }, 'sun'));
    act.append(wide('Work here today', () => this.counter(f), f.till ? '' : 'sun')); if (f.good < GOOD) act.append(wide(`Make it nicer: ${better(f)} coins`, () => { if (!improve(t, f)) { sfx.giggle(); again(`That costs ${better(f)} coins. I have ${t.coins}.`); return; } sfx.blend(); g.later(0.3, () => sfx.cheer()); g.money(true); g.keep(true); again('New paint, better chairs, and a smile at the door. People will talk about it.'); }));
    act.append(wide('Name and colour', () => this.look(f)), wide(`Sell it for ${Math.max(0, worthOf(t, f) + f.till)} coins`, () => this.sell(f)), wide('Close', () => { this.close(); g.keep(true); })); sheet.append(act); void hands;
  }
  private look(f: Firm) {
    const { g } = this, sheet = this.sheet(called(f)), names = el('pair'), cs = el('grid swatches'), again = () => { sfx.dress(); g.keep(); this.look(f); }; SIGNS.forEach((n, i) => names.append(wide(n || info(f).name, () => { f.name = i; again(); }, f.name === i ? 'chosen' : ''))); WALLS.forEach((c, i) => { const b = button('', `Colour ${i + 1}`, () => { f.c = c; again(); }, `swatch ${f.c === c ? 'chosen' : ''}`); b.style.setProperty('--c', c); cs.append(b); }); sheet.append(names, cs, wide('Done', () => this.page(f), 'sun'));
  }
  private sell(f: Firm) {
    const { t, g } = this, n = Math.max(0, worthOf(t, f) + f.till), sheet = this.sheet('Sell it?'), p = el('pair'); sheet.append(el('task', `A new owner pays ${n} coins today. The price goes up and down with the months, as with houses.`, 'p')); p.append(wide(`Sell for ${n} coins`, () => { sellFirm(t, f); this.close(); sfx.dress(); g.money(true); g.keep(true); this.draw(); this.w.think('I built it, and now somebody else opens the door in the morning. What do I build next?'); }), wide('Keep it', () => this.page(f), 'sun')); sheet.append(p);
  }
  /** Three customers, and a counter. Younger ones put together the price, older ones give the change. */
  private counter(f: Firm, n = 0) {
    const { t, g } = this, i = info(f), easy = g.player.mode === 'easy'; if (n === 3) { t.jobs++; t.stars++; f.till += 4; run(t); sfx.cheer(); g.money(true); g.keep(true); this.page(f, 'Three customers, three smiles, and 4 coins of tips in the till. A whole day flew by.'); return; }
    const many = (f.kind === 'hotel' ? 2 : 1) + ((f.n * 3 + n * 2 + t.jobs) % (easy ? 3 : 6)), sum = many * f.price, gave = easy ? 0 : Math.ceil((sum + 1) / 10) * 10 + ((n + t.jobs) % 2 ? 10 : 0), want = easy ? sum : gave - sum, sheet = this.sheet(`Customer ${n + 1} of 3`), said = el('said', easy ? `"${many} ${many === 1 ? i.one : f.kind === 'hotel' ? 'nights' : `times ${i.one}`}, ${ORDERS[(n + t.jobs) % ORDERS.length]}" One costs ${f.price} coins. How much is it?` : `"${f.kind === 'hotel' ? `${many} nights` : `${many} times ${i.one}`}, ${ORDERS[(n + t.jobs) % ORDERS.length]}" One costs ${f.price}. The customer gives you ${gave} coins. What do you give back?`, 'p'), num = el('num big', '0'), row = el('pair'); let put_ = 0;
    const set = (v: number) => { put_ = Math.max(0, Math.min(200, v)); num.textContent = String(put_); }; for (const c of easy ? [1, 2, 5] : [1, 5, 10]) row.append(wide(`+ ${c}`, () => { set(put_ + c); sfx.count(1 + (c % 7)); })); row.append(wide('Start again', () => { set(0); sfx.land(); }));
    const foot = el('pair'); foot.append(wide(easy ? 'That is the price' : 'Here is your change', () => { if (put_ === want) { sfx.bell(); g.folk.me.a.act('give'); this.counter(f, n + 1); return; } sfx.giggle(); said.textContent = easy ? `"Hm?" ${Array(many).fill(f.price).join(' + ')}. Count with me.` : put_ < want ? `"Is that all? I gave you ${gave}." ${many} × ${f.price} is ${sum}. From there up to ${gave}?` : `"Oh, that is too much!" An honest customer. ${many} × ${f.price} is ${sum}. From there up to ${gave}?`; }, 'sun'), wide('Stop for today', () => this.page(f))); sheet.append(said, num, row, foot);
  }
  /** Only the tests use this. */
  where(what: string) { const s = what.slice(5) as Slot; return WHERE[s] ? { x: doorOf(s)[0], z: doorOf(s)[1] } : null; }
}
