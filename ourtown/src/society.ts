// The places around the house: market, post office, bank, town hall and park. Play lends it the world and the fingers.
import { isMayor } from './world/politics.ts';
import { Group, Vector3, type Object3D } from 'three';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { item, sign } from './three/models.ts';
import { AT, bank, bin, BINS, hall, JAR, jar, market, parcel, park, phone, post, project, rubbish, SHELF, site, SITE } from './three/places.ts';
import { Person, type Dress } from './three/person.ts';
import { GLINT, Puppet, type Drag, type Place, type Play } from './play.ts';
import { button, el, fly, ICON, wide } from './ui.ts';
import { adjust, TAGS, type Order } from './world/bakery.ts';
import { accept, borrow, buyOne, credit, nextCredit, share, buyPack, choices, deposit, give, haggle, pack, payday, PROJECTS, repay, today, TRADERS, value, vote, VOTERS, withdraw, type ProjectId } from './world/deals.ts';
import { finished, litter, parcels, SORT, sortOne } from './world/sort.ts';
import { kind, KINDS, type KindId } from './world/town.ts';

const STAFF: Record<'post' | 'bank' | 'hall' | 'park', { name: string; at: [number, number, number]; d: Dress }> = {
  post: { name: 'Poppy', at: [3.4, 1.4, -0.4], d: { skin: '#f0c39a', hair: '#c25b2d', style: 'long', top: '#5b7fe8', legs: '#2d2350' } },
  bank: { name: 'Ada', at: [2.9, -0.2, -0.35], d: { skin: '#8a5636', hair: '#7b61e0', style: 'hijab', top: '#1fae9b', legs: '#2d2350' } },
  hall: { name: 'Mayor Sunny', at: [-0.9, -1.7, 0], d: { skin: '#a86b43', hair: '#e8e4ee', style: 'curly', top: '#e4603f', legs: '#2d2350' } },
  park: { name: 'Fern', at: [3.2, 0.1, -0.4], d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'bob', top: '#3fae7a', legs: '#8a5636' } },
};
export const SWAPPERS: Dress[] = [
  { skin: '#e0a272', hair: '#2d1b3d', style: 'short', top: '#4fb0f0', legs: '#4b3a86' }, { skin: '#8a5636', hair: '#4a2c1d', style: 'curly', top: '#ffc83d', legs: '#3a55b8' },
  { skin: '#f7d3b0', hair: '#a35a2a', style: 'bob', top: '#ff7da0', legs: '#2d2350' }, { skin: '#c98a5b', hair: '#2d1b3d', style: 'long', top: '#8ccf58', legs: '#7b61e0' },
];
const names = (l: KindId[]) => l.map((k) => `a ${KINDS[k].name.toLowerCase()}`.replace(/^a (a)/, 'an $1')).join(l.length > 2 ? ', ' : ' and ').replace(/, ([^,]*)$/, ' and $1');

export class Society {
  private staff = {} as Record<keyof typeof STAFF, Person>;
  private things: { p: Puppet; home: [number, number, number] }[] = [];
  private spots: Puppet[] = [];
  private guest: Person | null = null;
  private glint = new Person(GLINT);
  private town = new Group(); private towned = '';
  private jar: Puppet; private jarred = -1;
  private began = 0;
  private ring = new Puppet(phone());

  constructor(private g: Play) {
    const add = (o: Object3D, p: keyof typeof AT, y = 0) => { o.position.set(AT[p][0], y, AT[p][1]); g.world.add(o); };
    add(market(), 'market'); add(post(), 'post'); add(bank(), 'bank'); add(hall(), 'hall'); add(park(), 'park', -0.15);
    for (const p of ['post', 'bank', 'hall', 'park'] as const) { const s = STAFF[p], a = new Person(s.d); a.position.set(AT[p][0] + s.at[0], p === 'park' ? -0.14 : 0, AT[p][1] + s.at[1]); a.rotation.y = s.at[2]; a.busy = p === 'park' ? null : p === 'post' ? 'give' : 'type'; g.world.add(a); this.staff[p] = a; }
    for (let i = 0; i < 4; i++) { const b = bin(i, litter().shelves[i]), [x, , z] = BINS(i); b.position.set(AT.park[0] + x, -0.15, AT.park[1] + z); g.world.add(b); this.spots.push(new Puppet(b).to(b.position.x, b.position.y, b.position.z, 0, true)); }
    this.jar = new Puppet(new Group()).to(AT.bank[0] + JAR.x, JAR.y, AT.bank[1] + JAR.z, 0, true);
    this.glint.position.set(AT.park[0] - 2.6, -0.14, AT.park[1] - 0.2); this.glint.rotation.y = 0.3;
    this.ring.to(AT.bank[0] + 1.1, 1.01, AT.bank[1] + 1, -0.2, true);
    g.world.add(this.town, this.jar.g, this.glint, this.ring.g);
    this.show();
  }
  private get t() { return this.g.t; }
  private get sorting() { return this.g.place === 'post' ? this.g.game.post.round : this.g.place === 'park' ? this.g.game.park : null; }
  private say(words: string, choices: Node[] = [], who: Person = this.boss, name = this.name) { this.g.say(who, words, choices, name); }
  private get boss() { return this.g.place === 'market' ? this.g.counters.market.boss : this.staff[this.g.place as 'post'] ?? this.staff.hall; }
  private get name() { return this.g.place === 'market' ? 'Tula' : STAFF[this.g.place as 'post']?.name ?? ''; }

  /** What the town has built, and how full the jar is. */
  show() {
    const h = this.t.hall, key = `${h.built}${h.now}`;
    if (key !== this.towned) {
      this.towned = key; this.town.clear();
      for (const p of h.built) { const m = project(p); m.position.set(SITE[p][0], 0, SITE[p][1]); this.town.add(m); }
      if (h.now) { const m = site(); m.position.set(SITE[h.now][0], 0, SITE[h.now][1]); const s = sign(PROJECTS[h.now].name, 2.6, 0.6, '#ff7a59'); s.position.set(SITE[h.now][0], 1.2, SITE[h.now][1] + 1.8); this.town.add(m, s); }
    }
    if (this.jarred !== this.t.bank.saved) { this.jarred = this.t.bank.saved; this.jar.g.clear(); this.jar.g.add(jar(this.jarred)); }
    this.glint.visible = this.t.told.includes('glint') && !(this.g.place === 'hall');
  }
  enter(p: Place) {
    this.began = performance.now();
    if (p === 'market') this.market();
    if (p === 'post') this.post();
    if (p === 'park') this.park();
    if (p === 'bank') this.bank();
    if (p === 'hall') this.hall();
  }
  leave() {
    for (const o of this.things) this.g.world.remove(o.p.g);
    this.things = [];
    if (this.guest) this.g.world.remove(this.guest);
    this.guest = null;
  }
  tick(dt: number) {
    for (const a of Object.values(this.staff)) a.tick(dt);
    if (this.glint.visible) this.glint.tick(dt);
    this.guest?.tick(dt); this.jar.tick(dt); this.ring.tick(dt);
    for (const o of this.things) o.p.tick(dt);
    for (const s of this.spots) s.tick(dt);
  }
  owns(p: Puppet) { return this.spots.includes(p) || this.things.some((o) => o.p === p); }
  /** Tapping the people here starts the talk again. */
  poke(x: number, y: number) {
    const p = this.g.place;
    if (p === 'town' || p === 'home' || p === 'walk' || this.g.serving) return false;
    const who = [this.boss, ...(this.guest ? [this.guest] : [])], hit = this.g.stage.pick(who, x, y, 30);
    if (!hit) return false;
    sfx.giggle(); (hit as Person).pose = 'wave'; this.g.later(1.4, () => { (hit as Person).pose = 'stand'; });
    if (this.g.busy || !this.g.bubble.e.hidden) return true;
    if (this.sorting) this.ask(); else if (p === 'market') this.market(); else if (p === 'bank') this.bank(); else if (p === 'hall') this.hall(); else if (p === 'park') this.park();
    return true;
  }

  // ---- jobs with a right place for everything
  private post() {
    const b = this.g.game.post;
    if (!b.round || finished(b.round)) b.round = parcels(this.g.player.mode, b.skill.level);
    this.lay();
  }
  private park() {
    if (this.t.clean === this.t.jobs && !this.g.game.park) { this.say('Look how clean it is! Thank you. More litter comes when the town is busy again.', [wide('To the town', () => this.g.go('town'), 'sun')]); return; }
    this.g.game.park ??= litter();
    this.lay();
  }
  private lay() {
    const o = this.sorting!, post = this.g.place === 'post', [cx, cz] = AT[post ? 'post' : 'park'];
    this.leave();
    this.shelves?.forEach((s) => this.g.world.remove(s)); this.shelves = [];
    if (post) o.shelves.forEach((s, i) => { const [x, y, z] = SHELF(i), m = sign(s, 1.62, 0.44, '#ffffff', '#2d2350'); m.position.set(cx + x, y - 0.3, cz + z + 0.47); this.g.world.add(m); this.shelves.push(m); });
    o.things.forEach((t, i) => {
      const home: [number, number, number] = post ? [cx - 3.32 + i * 0.96, 1.01, cz + 1.1] : [cx - 2.6 + (i % 4) * 1.6 + (i > 3 ? 0.5 : 0), -0.14, cz + 0.5 + Math.floor(i / 4) * 1.15];
      const w = new Group(); w.add(post ? parcel(t.label, i) : rubbish(t.label)); if (!post) w.scale.setScalar(1.25);
      const p = new Puppet(new Group()); p.g.add(w); this.g.world.add(p.g); p.to(...home, 0, true);
      this.things.push({ p, home });
      if (o.done[i]) this.away(i, true);
    });
    this.g.later(0.6, () => this.ask());
  }
  private shelves: Object3D[] = [];
  private spot(i: number): Vector3 { const post = this.g.place === 'post', [x, y, z] = post ? SHELF(i) : BINS(i), [cx, cz] = AT[post ? 'post' : 'park']; return new Vector3(cx + x, y, cz + z); }
  private away(i: number, now = false) {
    const o = this.sorting!, to = o.things[i].to, p = this.things[i].p, at = this.spot(to);
    if (this.g.place === 'park') { p.want = 0.01; p.to(at.x, at.y - 0.3, at.z, 0, now); if (now) p.size = 0.01; return; }
    const n = o.things.slice(0, i).filter((t, k) => t.to === to && o.done[k]).length + o.things.slice(i + 1).filter((t, k) => t.to === to && o.done[i + 1 + k]).length;
    p.want = 0.86; p.to(at.x + (n % 2 ? 0.4 : -0.4) * (n < 2 ? 1 : 0), at.y + (n > 1 ? 0.46 : 0), at.z, 0, now);
  }
  private ask(words = '') {
    const o = this.sorting;
    if (!o || this.g.busy || finished(o)) return;
    const head = this.g.head(this.boss, 1.95), [cx, cz] = AT[this.g.place as 'post'], high = this.g.place === 'post' ? 2.15 : 1.35;
    this.g.bubble.show(() => { const p = head(); return { x: p.x, y: Math.min(p.y, this.g.stage.point([cx, high, cz - 2.4]).y) }; }, words || o.line, { small: words ? o.line : '', who: this.name, tools: [button(ICON.hint, 'Give me a hint', () => this.help(), `plain ${o.tries && !o.hints ? 'glow' : ''}`)] });
  }
  private help() {
    const o = this.sorting!, i = o.done.indexOf(false);
    if (i < 0) return;
    o.hints++; sfx.lift(); this.things[i].p.jump(4);
    if (this.g.player.mode === 'easy' || o.hints > 1) { const s = this.g.place === 'park' ? this.spots[o.things[i].to] : null; s?.boing(7); if (!s) { const m = this.shelves[o.things[i].to]; m.scale.setScalar(1.18); this.g.later(1.6, () => m.scale.setScalar(1)); } }
    this.ask(o.type === 'litter' ? o.things[i].why : `${o.things[i].label}: ${o.things[i].why}`.replace(/^●+: /, '')); this.g.keep();
  }
  grab(x: number, y: number): { p: Puppet; sort: number } | null {
    const o = this.sorting;
    if (!o || this.g.busy || !this.things.length) return null;
    const free = this.things.filter((t, i) => !o.done[i] && !t.p.held), hit = this.g.stage.pick(free.map((t) => t.p.g), x, y, 40), i = this.things.findIndex((t) => t.p.g === hit);
    return i < 0 ? null : { p: this.things[i].p, sort: i };
  }
  drop(i: number, x: number, y: number, moved: boolean) {
    const o = this.sorting, it = this.things[i];
    if (!o || !it) return;
    const back = () => { it.p.to(...it.home); it.p.hop = 0; };
    if (!moved) { it.p.boing(5); back(); sfx.land(); return; }
    const at = [0, 1, 2, 3].map((s) => this.g.stage.point(this.spot(s).add(new Vector3(0, 0.35, 0)))), wide = Math.abs(at[1].x - at[0].x), to = at.findIndex((p) => Math.abs(p.x - x) < wide * 0.52 && Math.abs(p.y - y) < wide * 0.75);
    if (to < 0) { back(); sfx.land(); return; }
    const r = sortOne(o, i, to);
    if (!r.ok) { back(); it.p.jump(3); if (this.g.place === 'park') this.spots[to].boing(4); sfx.bounce(); this.ask(r.line); this.g.keep(); return; }
    this.away(i); sfx.count(o.done.filter(Boolean).length); if (this.g.place === 'park') { this.spots[to].boing(6); this.ask(r.line); } else if (o.tries || o.hints) this.ask();
    if (finished(o)) this.done(); else this.g.keep();
  }
  private done() {
    const g = this.g, o = this.sorting!, isPost = g.place === 'post', boss = this.boss, name = this.name;
    g.busy = true;
    g.did.push(SORT[o.type]);
    void keepNote(g.player, { at: Date.now(), parts: 2, ...(isPost ? { level: g.game.post.skill.level } : {}), topic: SORT[o.type], ...TAGS, ...(isPost ? {} : { theme: 'Sharing the planet', concept: 'Responsibility', atl: 'Social skills' }), tries: o.tries, hints: o.hints, seconds: Math.min(900, Math.round((performance.now() - this.began) / 1000)) });
    // Earned and saved first. The show comes after.
    let paid = { grew: 0, back: 0 };
    if (isPost) { adjust(g.game.post.skill, o as unknown as Order); g.game.post.round = null; paid = payday(this.t, 12); } else { g.game.park = null; this.t.clean = this.t.jobs; this.t.stars++; }
    g.keep(true); sfx.cheer(); boss.pose = 'up'; g.folk.me.a.pose = 'up';
    g.bubble.show(g.head(boss), isPost ? 'All sorted! Off they go.' : 'So clean! The birds will come back.', { who: name });
    g.later(1.8, () => { boss.pose = 'stand'; g.folk.me.a.pose = 'stand'; g.busy = false; g.wage(boss, name, isPost ? 12 : 0, paid); });
  }
  where(what: string) {
    const [k, n] = what.split(':'), i = Number(n);
    return this.g.stage.point(k === 'shelf' ? this.spot(i).add(new Vector3(0, 0.35, 0)) : this.things[i].p.g.position.clone().add(new Vector3(0, 0.2, 0)));
  }

  // ---- the side panel, shared by the bank and the market
  panel(fill: (list: HTMLElement) => void, back = () => this.enter(this.g.place)) {
    const p = this.g.panel, was = p.querySelector('.list'), at = [was?.scrollTop ?? 0, was?.scrollLeft ?? 0], first = p.hidden, tabs = el('tabs'), list = el('list');
    tabs.append(wide('Done', () => { p.hidden = true; this.g.frameView(); this.g.bubble.hide(); back(); }, 'sun'));
    fill(list); p.replaceChildren(tabs, list); p.hidden = false;
    if (first) this.g.frameView(); else [list.scrollTop, list.scrollLeft] = at;
  }
  head(list: HTMLElement, text: string, small = '', big = false) { const h = el(`head ${big ? 'big' : ''}`, text); if (small) h.append(el('', small, 'small')); list.append(h); }

  // ---- market
  private market() { this.say('Hello! Do you want to work at the till, or look in the shop?', [wide('Work', () => this.work(), 'sun'), wide('Shop', () => { this.g.bubble.hide(); this.shop(); })]); }
  work() { this.g.till = true; this.g.bubble.hide(); this.g.work(); this.g.keep(); }
  private shop() {
    const t = this.t, short = (n: number) => this.say(`You need ${n - t.coins} more. You can work here and come back!`, [wide('Work', () => { this.g.panel.hidden = true; this.g.frameView(); this.work(); }, 'sun'), wide('Later', () => this.g.bubble.hide())]);
    const bought = (words: string) => { sfx.dress(); this.g.money(true); this.g.keep(true); this.say(words); this.shop(); };
    this.panel((list) => {
      const card = (name: string, k: KindId, price: number, f: () => void) => { const b = button('', `${name}, ${price} coins`, f, `card ${price > t.coins ? 'short' : ''}`), c = el('price'); c.innerHTML = `${ICON.coin}${price}`; b.append(this.g.picture(k, () => item(k)), el('', name, 'span'), c); list.append(b); };
      const p = pack(t), one = KINDS[p.kind], many = `${p.n} ${one.name.toLowerCase()}s`;
      this.head(list, 'Pack of today', `One ${one.name.toLowerCase()} costs ${one.price}. Is the pack cheaper?`);
      card(many, p.kind, p.price, () => {
        const q = buyPack(t), alone = one.price * p.n;
        if (!q) return short(p.price);
        bought(alone > q.price ? `Good eye! One by one they cost ${alone}. You saved ${alone - q.price}.` : `They are yours! But one by one they cost ${alone}. A pack is not always cheaper.`);
      });
      card(one.name, p.kind, one.price, () => (buyOne(t, p.kind) ? bought('It is in your Things at home.') : short(one.price)));
      this.head(list, 'Only here');
      for (const k of (Object.keys(KINDS) as KindId[]).filter((x) => kind(x).shop && !kind(x).only && x !== p.kind)) card(KINDS[k].name, k, KINDS[k].price, () => (buyOne(t, k) ? bought(k === 'cat' || k === 'dog' ? 'A new friend! They wait for you at home, in your Things.' : 'Good choice! It is in your Things at home.') : short(KINDS[k].price)));
    });
  }

  // ---- bank
  private bank() {
    const b = this.t.bank, grew = b.grew; b.visits++; b.grew = 0; this.g.keep();
    if (b.visits > 1 && b.saved && !this.t.told.includes('phone')) { this.phone(); return; }
    const open = [wide('Open my jar', () => { this.g.bubble.hide(); this.jars(); }, 'sun')];
    this.say(grew ? `Welcome back! Your savings grew by ${grew} while you worked.` : b.saved ? `Hello! You have ${b.saved} coins in your jar.` : 'I am Ada. Coins are safe in my jar. Save 10, and you get 1 more after every job!', open);
  }
  private jars() {
    const t = this.t, b = t.bank, moved = (n: number, up: boolean) => {
      if (!n) { this.say(up ? 'Your purse is empty. A job will help!' : 'The jar is empty.'); return; }
      sfx.count(Math.min(8, n)); this.jar.boing(5); this.g.money(true); this.g.keep(true); this.show(); this.jars();
      if (!up) fly(this.g.layer, this.g.stage.point(this.jar.g.position), this.g.purse.querySelector('svg') as unknown as HTMLElement, Math.min(6, n));
    };
    this.panel((list) => {
      this.head(list, `In the jar: ${b.saved}`, b.saved >= 10 ? `After each job it grows by ${Math.min(3, Math.floor(b.saved / 10))}.` : `${10 - b.saved} more and it starts to grow!`, true);
      const put = (n: number, w: string) => list.append(wide(w, () => moved(deposit(t, n), true), 'sun')), take = (n: number, w: string) => list.append(wide(w, () => moved(withdraw(t, n), false)));
      put(1, 'Put in 1'); put(5, 'Put in 5'); take(1, 'Take 1'); take(5, 'Take 5');
      if (b.owe) {
        this.head(list, `You owe ${b.owe}`, `${share(b.owe)} go back after each job. You can pay sooner.`);
        const e = wide('Pay back 5', () => { const n = repay(t, 5); if (!n) { this.say('No coins now? No worry. It goes back bit by bit when you work.'); return; } sfx.count(3); this.g.money(true); this.g.keep(true); if (!b.owe) { sfx.cheer(); this.say('All paid back! You kept your promise, and I trust you.'); } this.jars(); }); e.classList.add('all'); list.append(e);
      } else {
        const c = credit(t.trust), up = nextCredit(t.trust); this.head(list, 'Borrow', `A loan is not a gift. You give it back. Your trust is ${t.trust}${up ? `. With ${up.trust} I can lend you ${up.get}` : ', and that is the most I can ask for'}.`);
        const e = wide(`Borrow ${c.get}`, () => this.say(`${c.trust ? 'I know you, and I trust you. ' : ''}I give you ${c.get} now. You give back ${c.back}, bit by bit: ${share(c.back)} after each job. The extra ${c.back - c.get} is the price of borrowing. Is that okay?`, [wide('Yes, please', () => { if (borrow(t)) { sfx.cheer(); this.g.money(true); this.g.keep(true); this.say(`Here you are! You owe ${b.owe} now.`); this.jars(); } }), wide('No, I will save', () => { sfx.giggle(); this.say('Saving takes longer, and it costs nothing. Good thinking!'); }, 'sun')])); e.classList.add('all'); list.append(e);
      }
    });
  }
  private phone() {
    const t = this.t, end = (words: string, star: boolean) => { t.told.push('phone'); if (star) t.stars++; sfx.cheer(); this.g.money(true); this.g.keep(true); this.say(words, [wide('Open my jar', () => { this.g.bubble.hide(); this.jars(); }, 'sun')]); };
    sfx.bell(); this.ring.jump(5); this.ring.boing(8);
    this.g.bubble.show(this.g.head(this.ring.g, 0.4), 'Ring, ring! "Hello, this is the bank. Quick, tell me your secret number, or your coins are gone!"', { who: 'The phone', choices: [
      wide('Ask Ada', () => end('I am the bank, and I did not call! A real bank never asks for your secret number. Asking me was very smart.', true)),
      wide('Hang up', () => end('Well done! You can always hang up. Then tell a grown-up you trust.', true)),
      wide('Tell the number', () => end('Stop! That was a trick. I changed your number quickly, so your coins are safe. Never tell it to anyone, and always tell a grown-up.', false)),
    ] });
  }

  // ---- town hall
  private visitor(d: Dress) { if (this.guest) this.g.world.remove(this.guest); const a = (this.guest = new Person(d)); a.position.set(AT.hall[0] + 2.4, 0, AT.hall[1] + 1.0); a.rotation.y = -0.3; this.g.world.add(a); return a; }
  private hall() {
    const t = this.t, told = t.told, sorry = told.includes('seller') && !told.includes('owed') && !told.includes('glint') && !told.includes(`wait${t.jobs}`) && t.jobs >= 3;
    if (sorry) { this.sorry(); return; }
    const left = choices(t).length;
    this.say(left ? 'Welcome to the town hall! What shall we do together?' : 'Everything is built. Our town is beautiful! What now?', [...(left ? [wide(t.hall.now ? 'Help build' : 'Vote', () => this.build(), 'sun')] : []), wide(isMayor(t) ? 'My desk' : t.politics.run ? 'My campaign' : 'Election', () => this.g.walk.politics.desk(), 'violet'), wide('Swap deals', () => this.swap()), wide('Clean the park', () => this.g.go('park'))]);
  }
  private build() {
    const t = this.t, c = choices(t);
    if (t.hall.now) { this.fund(); return; }
    if (c.length === 1) { t.hall.now = c[0]; t.hall.fund = 0; this.g.keep(true); this.fund(); return; }
    const two: [ProjectId, ProjectId] = [c[0], c[1]], [bo, nana] = [VOTERS.Bo, VOTERS['Nana Plum']];
    const cast = (mine: ProjectId) => {
      const v = vote(t, two, mine), n = (p: ProjectId) => PROJECTS[p].name; this.g.keep(true); this.show(); sfx.cheer();
      this.say(`${n(two[0])} ${v.count[0]}, ${n(two[1])} ${v.count[1]}. We build the ${n(v.won).toLowerCase()}!${v.won === mine ? '' : ' Your idea can win next time. Everybody counts the same.'}`, [wide('Let us build', () => this.fund(), 'sun')]);
    };
    this.g.bubble.show(this.g.head(this.boss, 1.95), 'What shall we build first? Everybody has one vote.', { who: this.name, row: two.map((p) => this.g.picture(`project${p}`, () => project(p), '#ffffff')), small: `Bo: "${bo[two[1]]}" Nana Plum: "${nana[two[0]]}"`, choices: two.map((p) => wide(PROJECTS[p].name, () => cast(p))) });
    this.g.bubble.e.classList.add('vote');
  }
  private fund() {
    const t = this.t, h = t.hall, p = PROJECTS[h.now!];
    const pay = (n: number) => () => {
      const r = give(t, n); if (!r.gave) { this.say('Your purse is empty. Work a little and come back. The town waits for you!'); return; }
      this.g.money(true); this.g.keep(true); this.show(); sfx.count(Math.min(8, h.fund / 2 || 8));
      if (!r.built) { this.fund(); return; }
      sfx.cheer(); this.boss.pose = 'up'; this.g.later(2, () => { this.boss.pose = 'stand'; });
      this.say(`We did it together! ${PROJECTS[r.built].say}`, [wide('Show me!', () => this.g.go('town'), 'sun')]);
    };
    this.say(`${p.name}: ${h.fund} of ${p.cost} coins. When you give 1, the neighbours give 1 too!`, [wide('Give 1', pay(1)), wide('Give 5', pay(5), 'sun'), wide('Later', () => this.hall())]);
    const bar = el('bar2'), i = document.createElement('i'); i.style.width = `${(h.fund / p.cost) * 100}%`; bar.append(i); this.g.bubble.e.querySelector('.choices')!.before(bar);
  }
  private swap() {
    const t = this.t, tricky = this.g.player.mode === 'tricky', d = today(t, tricky);
    this.g.keep();
    if (!d) { this.say('No swaps now. Somebody new comes after your next job.', [wide('Okay', () => this.hall(), 'sun')]); return; }
    const a = this.visitor(SWAPPERS[d.from]), name = TRADERS[d.from], worth = value(d.things);
    const over = (words: string) => { t.hall.deal = null; this.g.money(true); this.g.keep(true); this.say(words, [wide('Okay', () => { this.leave(); this.hall(); }, 'sun')]); };
    const show = (words: string) => this.g.bubble.show(this.g.head(a, 1.95), words, {
      who: name, row: d.things.map((k) => this.g.picture(k, () => item(k), '#ffffff')), small: tricky ? `Shop prices: ${[...new Set(d.things)].map((k) => `${KINDS[k].name.toLowerCase()} ${KINDS[k].price}`).join(', ')}` : `In the shop: ${worth} coins`,
      choices: [
        wide('Deal!', () => { const cost = d.cost, r = accept(t); if (r === 'coins') { show(`It costs ${cost} coins, and you have ${t.coins}. Work a little first?`); return; } sfx.dress(); over(r === 'fair' ? 'A fair swap! Both of you are happy. It is in your Things.' : `It is yours! In the shop it costs ${worth}, and you paid ${cost}. Next time you can ask for less.`); }),
        ...(d.asked ? [] : [wide('Can it cost less?', () => { const r = haggle(t); if (r === 'lower') { sfx.giggle(); this.g.keep(true); show(`You are right! ${d.cost} coins is fair.`); } else if (r === 'fair') { this.g.keep(true); show('This is already a fair price. Look at the shop!'); } else { a.walking = true; sfx.bounce(); t.stars++; over(`${name} did not want a fair price and left. Good that you asked!`); } })]),
        wide('No, thank you', () => over('That is fine. You never have to say yes.')),
      ],
    });
    show(`Hi, I am ${name}! ${names(d.things)} for ${d.cost} coin${d.cost === 1 ? '' : 's'}?`.replace(/! a/, '! A'));
  }
  /** The trickster asks for a second chance. Both answers are good ones. */
  private sorry() {
    const t = this.t, a = this.visitor(GLINT);
    this.say('It is me. I tricked people, and now nobody talks to me. I am sorry. May I help in the park?', [
      wide('Yes, one more chance', () => { t.told.push('glint'); t.stock.ball = (t.stock.ball ?? 0) + 1; t.stars++; sfx.cheer(); this.g.money(true); this.g.keep(true); this.say('Thank you! I will show you I can change. This box has a football. Look inside first!', [wide('It is true!', () => { this.leave(); this.hall(); }, 'sun')], a, 'Mr Glint'); }),
      wide('Not yet', () => { t.told = [...t.told.filter((x) => !x.startsWith('wait')), `wait${t.jobs}`]; this.g.keep(true); this.say('That is fair. Trust takes time. I will ask again another day.', [wide('Okay', () => { this.leave(); this.hall(); }, 'sun')], a, 'Mr Glint'); }),
    ], a, 'Mr Glint');
  }
}
export type { Drag };
