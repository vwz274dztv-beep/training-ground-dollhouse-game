// The phone: who calls, what your decisions brought, what people say, the radio, and errands through the streets. It rings softly, and you may leave it.
import { rank } from './world/career.ts';
import { isCar } from './world/goods.ts';
import { AdditiveBlending, CylinderGeometry, DoubleSide, Group, Mesh, MeshBasicMaterial } from 'three';
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { album, Camera, whereAmI } from './snaps.ts';
import { feast } from './world/year.ts';
import { setMood, sfx, speak } from './sound/sound.ts';
import type { Mood } from './sound/music.ts';
import { Person } from './three/person.ts';
import { button, el, ICON, wide } from './ui.ts';
import { NAMES, type Walk } from './walk.ts';
import { COINS_OUT, delivered, errand, errandNote, hint, say, settle, way, type Errand, type ErrandKind } from './world/errands.ts';
import { canGuard, UNIFORMS, type Uniform } from './world/rich.ts';
import { calls, card, decide, left, level, news, note, pay, rise, waiting, type Card } from './world/fate.ts';
import { DOORS, landAt, near, open } from './world/streets.ts';

/** So many seconds outside are one day, also without a job. */
const DAY = 200;
export const RADIO: [Mood, string, string][] = [['town', 'Sunny Side', 'Happy tunes for the morning'], ['neon', 'Neon 88', 'Night drives and city lights'], ['breeze', 'Palm Breeze', 'Slow waves from the beach'], ['beat', 'Block Party', 'Drums for dancing'], ['island', 'Far Away', 'Tunes from the islands']];
const CAM = '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linejoin="round"><path d="M6 15h9l4-6h10l4 6h9v24H6z"/><circle cx="24" cy="26" r="7"/></svg>';
export class Phone {
  group = new Group(); station: Mood = 'neon'; private page: HTMLElement | null = null; private clock = 0; private rang = ''; private job: Errand | null = null; private began = 0; private told = false;
  private pill = el('you pill'); private beam = new Mesh(new CylinderGeometry(1.1, 1.1, 9, 28, 1, true), new MeshBasicMaterial({ color: '#ff4fa3', transparent: true, opacity: 0.34, side: DoubleSide, blending: AdditiveBlending, depthWrite: false }));
  constructor(private g: Play, private w: Walk) { this.beam.visible = false; this.beam.position.y = 4.4; this.group.add(this.beam); this.pill.hidden = true; g.layer.append(this.pill); }
  private get t() { return this.g.t; }
  get busy() { return !!this.job; }
  private get btn() { return this.g.bar.children[7] as HTMLElement; }
  leave() { this.close(); this.job = null; this.beam.visible = false; this.pill.hidden = true; }
  close() { this.page?.remove(); this.page = null; }

  // ---- pages
  show(title: string, back: (() => void) | null, ...body: Node[]) {
    if (!this.page?.isConnected) { this.page = el('page mobile'); this.g.bubble.hide(); this.g.layer.append(this.page); }
    const s = el('screen'), top = el('top'), main = el('main'), text = () => [title, ...[...main.querySelectorAll('p, h2, .line b, .line span')].map((e) => e.textContent)].join('. ');
    top.append(back ? button(ICON.next, 'Back', () => { sfx.lift(); back(); }, 'back') : button(ICON.close, 'Put it away', () => { sfx.land(); this.close(); }), el('', title, 'h1'), button(ICON.read, 'Read it to me', () => speak(text())));
    main.append(...body); s.append(top, main); this.page.replaceChildren(s);
  }
  row(colour: string, head: string, words: string, ...tools: Node[]) { const r = el('line'), d = el('dot'), m = el('mid'); d.style.background = colour; m.append(el('', head, 'b'), el('', words, 'span')); r.append(d, m, ...tools); return r; }
  home() {
    if (this.g.visiting) return; const t = this.t, ring = waiting(t) || !!calls(t), l = left(t), list: Node[] = [];
    if (ring) list.push(wide(waiting(t) ? 'You have news' : 'Somebody is calling', () => { sfx.lift(); this.answer(); }, 'sun'));
    if (t.fate.low) list.push(this.up(() => this.home()));
    const grid = el('apps'), app = (name: string, colour: string, icon: string, f: () => void) => { const b = button('', name, () => { sfx.lift(); f(); }, 'app'), i = el('icon'); i.innerHTML = icon; i.style.background = colour; b.append(i, name); grid.append(b); };
    app('My life', '#e85a9c', ICON.heart, () => this.w.living.page(() => this.home())); app('Errands', '#ff7a1f', ICON.map, () => this.errands()); app('Cases', '#5d6470', ICON.hint, () => this.w.alive.page(() => this.home())); app('Camera', '#1d2350', CAM, () => { this.close(); new Camera(this.g, whereAmI(this.g)); }); app('My pictures', '#2b8a4e', ICON.friend, () => void album(this.g, () => this.home())); app('Radio', '#7b61e0', ICON.music, () => this.radio()); app('Town talk', '#ff4fa3', ICON.who, () => this.talk()); app('Ups and downs', '#1fae9b', ICON.dream, () => this.path()); if (feast(t) === 'halloween') app('Costumes', '#ff8a1f', ICON.shirt, () => this.w.living.costumes());
    app('My fans', '#e2466e', ICON.star, () => this.w.fame.page()); app('Big questions', '#5b46c9', ICON.hint, () => this.w.brains.page()); app('My animals', '#3fae7a', ICON.star, () => this.w.zoo.page()); if (canGuard(t)) app('My guards', '#1d2350', ICON.who, () => this.guards());
    app('My passport', '#2f8dcf', ICON.next, () => { document.querySelector('.page.phone')?.remove(); this.w.worlds.desk.passport(); }); app('My year', '#ff9d2e', ICON.sun, () => this.year()); app('Help in town', '#62a83c', ICON.who, () => this.w.fame.events());
    app('Business', '#b8741e', ICON.coin, () => this.w.business.desk()); app(t.politics.mayor >= 0 ? 'Mayor' : 'Election', '#8a3fa8', ICON.star, () => this.w.politics.desk()); if (rank(t.paths.law.n)) app('My badge', '#3a55b8', ICON.who, () => this.w.duty.desk()); app('Moves', '#e0701f', ICON.who, () => { this.close(); if (this.g.place === 'walk') this.w.moves(); });
    this.show('My phone', null, ...list, ...(l.debt || t.fate.low || ring ? [] : [el('', 'Nobody is calling. Go out and live your day!', 'p')]), grid);
  }
  /** What is still to do on the way up. */
  private up(again: () => void) {
    const t = this.t, l = left(t), box = el('climb'); box.append(el('', 'Climbing back up', 'h2'), el('', l.debt ? `Pay back ${l.debt} coins${l.jobs ? `, and do ${l.jobs === 1 ? 'one more job' : 'two jobs'}` : ''}. Then everything the bank keeps for you comes back.` : `The debt is gone! ${l.jobs === 1 ? 'One more job' : 'Two jobs'}, and everything comes back.`, 'p'));
    if (l.debt && t.coins) box.append(wide(`Pay back ${Math.min(l.debt, t.coins)} coins`, () => { pay(t); sfx.count(6); this.g.money(true); this.g.keep(true); if (!this.risen()) again(); }, 'sun')); return box;
  }
  private face(c: Card) { const f = el('me'); f.append(this.g.stage.thumb(new Person(c.d), '#dff0fb', 240)); return f; }
  /** News first, then whoever calls. */
  private answer() {
    const t = this.t, n = news(t);
    if (n) {
      this.g.dress(); this.w.lands.air(); this.g.life.show(); this.told = false; if (!open(t, this.w.x, this.w.z)) [this.w.x, this.w.z] = near(t, this.w.x, this.w.z); t.told = [...t.told.filter((x) => x !== `f-${n.id}`), `f-${n.id}`]; this.g.money(true); this.g.keep(true); const e = n.pick.then ?? {}, good = (e.trust ?? 0) >= 0 && (e.coins ?? 0) >= 0 && !n.fell && n.pick.kind !== 'risky'; if (good) sfx.cheer(); else sfx.drip();
      const small = [n.coins ? `${Math.abs(n.coins)} coins ${n.coins > 0 ? 'for you' : 'gone'}` : '', e.trust ? `${Math.abs(e.trust)} ${e.trust > 0 ? 'more' : 'less'} trust` : '', e.fame ? `${Math.abs(e.fame)} ${e.fame > 0 ? 'more' : 'less'} fame` : ''].filter(Boolean).join(' · ');
      this.show(n.card.from, null, this.face(n.card), el('said', `You said: "${n.pick.say}"`), el('', n.pick.later, 'p'), ...(small ? [el('said', small)] : []), wide(n.fell ? 'Oh no. What now?' : 'Okay', () => { if (n.fell) this.fell(); else if (!this.risen()) this.close(); }, 'sun')); return;
    }
    const id = calls(t), c = id && card(id); if (!id || !c) { this.home(); return; }
    this.show(c.from, null, this.face(c), el('', c.line, 'p'), ...c.picks.map((p, i) => wide(p.say, () => {
      const done = decide(t, id, i); if (!done) return; sfx.lift(); this.g.money(true); this.g.keep(true); this.show(c.from, null, this.face(c), el('', done.reply, 'p'), el('said', 'We will see what comes of it. Some answers take days.'), wide('Okay', () => { if (!this.risen()) this.close(); }, 'sun'));
    })), wide('I think about it', () => { sfx.land(); this.close(); }, 'soft'));
  }
  private fell() {
    const k = this.t.fate.kept, l = left(this.t), gone = [k?.villa ? 'the villa' : '', k?.bag.some((w) => isCar(w)) ? 'your car' : '', k?.bag.some((w) => !isCar(w)) ? 'the fine clothes' : ''].filter(Boolean), list = gone.length > 1 ? `${gone.slice(0, -1).join(', ')} and ${gone.at(-1)}` : gone[0] ?? '';
    const me = el('me'); me.append(this.g.stage.thumb(this.g.careers.portrait(), '#cfd6e6', 240));
    this.show('A hard day', null, me, el('', `You owe ${l.debt} coins, and you cannot pay them today.${list ? ` The bank takes care of ${list} until you can.` : ''}`, 'p'), el('', 'Your own house stays yours, and so do your friends and everything you can do. Many people fell once, and stood up again.', 'p'), wide('I get up again', () => { sfx.lift(); this.home(); }, 'sun'));
  }
  /** Up again. */
  private risen() {
    const t = this.t, k = t.fate.kept, villa = !!k?.villa; if (!rise(t)) return false; this.g.dress(); this.w.lands.air(); this.g.money(true); this.g.keep(true); sfx.cheer(); this.g.folk.me.p.jump(6);
    const me = el('me'); me.append(this.g.stage.thumb(this.g.careers.portrait(), '#ffe9a8', 240)); this.show('You did it!', null, me, el('', `The debt is paid, with your own work.${villa ? ' Marlow stands at the gate with your key.' : ''}${k?.bag.length ? ' The bank gives back what it kept for you.' : ''}`, 'p'), el('', 'Now you know something that rich people often do not know: you can start again.', 'p'), el('said', '3 more trust'), wide('On we go!', () => this.close(), 'sun')); return true;
  }
  private path() {
    const t = this.t, f = t.fate, pts = [...f.path], lo = Math.min(0, ...pts), hi = Math.max(20, ...pts), X = (i: number) => 14 + (i / Math.max(1, pts.length - 1)) * 372, Y = (v: number) => 128 - ((v - lo) / (hi - lo)) * 112, pic = el('chart');
    if (pts.length > 1) pic.innerHTML = `<svg viewBox="0 0 400 142" role="img" aria-label="How rich you were, day by day"><line x1="8" x2="392" y1="${Y(0)}" y2="${Y(0)}" stroke="#b9b0d6" stroke-width="2" stroke-dasharray="5 6"/><polyline points="${pts.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="#1fae9b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(pts.length - 1)}" cy="${Y(pts.at(-1)!)}" r="8" fill="#ff7a1f"/></svg>`;
    const log = f.log.slice(-8).reverse().map((d) => { const c = card(d.id)!, p = c.picks[d.pick]; return this.row({ wise: '#1fae9b', kind: '#ff7da0', risky: '#ff9d2e' }[p.kind], `${c.from}: "${p.say}"`, d.done ? p.later : 'We do not know yet what comes of it.'); });
    this.show('Ups and downs', () => this.home(), el('', level(t), 'h2'), ...(f.low ? [this.up(() => this.path())] : []), ...(pts.length > 1 ? [pic, el('', 'The line goes up when you own more, and down when you own less. It does not show how good you are.', 'p')] : [el('', 'Your line starts here. Work, decide, and look again tomorrow.', 'p')]), ...log);
  }
  private talk() {
    const t = this.t, f = t.fate, d = [...f.log].reverse().find((x) => x.done), k = d && card(d.id)!.picks[d.pick].kind, l: [string, string, string][] = [];
    if (f.low) l.push(['#1fae9b', 'Rosa', 'I saw somebody working hard today. You know who you are. The soup is hot.'], ['#8d93a8', 'Gossip News', 'From the villa back to the bakery! What a story. Who reads this, anyway?']);
    else if (f.rises) l.push(['#1fae9b', 'Lou', 'Down, up, and still says hello to everybody. That is what I call rich.']);
    if (k === 'risky') l.push(['#ff9d2e', 'Kit', 'We all fall for something once. I bought a magic bean.']); if (k === 'kind') l.push(['#ff7da0', 'Joy', 'Somebody was very kind this week. Pass it on!']); if (k === 'wise') l.push(['#4fb0f0', 'Officer Ray', 'Thinking first and signing later: more of this, please.']);
    if (t.villa) l.push(['#7b61e0', 'Marlow', 'The pool lights are on. Welcome home!']); if (t.wear.some((w) => ['gown', 'tux', 'chain', 'watch', 'sneakers'].includes(w))) l.push(['#e8b33c', 'Madame Odile', 'I saw my work on the street today. It looked almost as good as the smile.']);
    if (t.trust >= 10) l.push(['#62c76b', 'Mina', 'I left my door open for our friend. I trust nobody else with Pip.']); if (t.runs) l.push(['#e2466e', 'Coach Kipa', '42 kilometres, and still waving at the end!']); l.push(['#4fb0f0', 'Town hall', t.night ? 'The street lamps are on. Look up, the stars are out as well.' : 'The sea is warm and the boats are ready.']);
    this.show('Town talk', () => this.home(), el('', 'What people say changes with what you do. Not everything on a phone is true, and not everything matters.', 'p'), ...l.map((x) => this.row(...x)));
  }
  private year(): void { this.w.yearend.calendar((title, ...n) => this.show(title, () => this.home(), ...n), (...a) => this.row(...a), () => this.year()); }
  /** Two people who look out for you, in clothes you choose. */
  private guards(): void {
    const t = this.t, pair = el('me wide'), two = new Group(); this.w.villa.dressed().forEach((d, i) => { const a = new Person(d); for (let n = 0; n < 6; n++) a.tick(0.05); a.position.x = i ? 0.42 : -0.42; two.add(a); }); pair.append(this.g.stage.thumb(two, '#dff0fb', 300)); const grid = el('pair');
    for (const u of Object.keys(UNIFORMS) as Uniform[]) grid.append(wide(UNIFORMS[u], () => { t.guards = u; sfx.dress(); this.g.keep(true); this.guards(); }, t.guards === u ? 'chosen sun' : ''));
    this.show('My guards', () => this.home(), pair, ...this.w.yearend.staff(() => this.guards()), el('', t.year.open.guards ? 'A fair wage for good work: that is how it goes.' : t.crew ? 'Bea and Gus walk with you. They keep a little space around you, and they are always polite.' : 'Bea and Gus have a break. Tell them when you need them.', 'p'), wide(t.crew ? 'Take a break, please' : 'Come with me, please', () => { t.crew = !t.crew; sfx.lift(); this.g.keep(true); this.guards(); }), el('', 'What do they wear?', 'h2'), grid);
  }
  private radio() {
    this.show('Radio', () => this.home(), el('', 'The radio plays in your car. Turn on the music button to hear it.', 'p'), ...RADIO.map(([m, name, about]) => { const r = this.row(this.station === m ? '#ff4fa3' : '#d9d0f2', name, about, wide(this.station === m ? 'Playing' : 'Play', () => { this.station = m; sfx.lift(); setMood(m); this.radio(); }, this.station === m ? 'sun' : '')); return r; }));
  }

  // ---- errands
  private errands() {
    const t = this.t, out = this.g.place === 'walk', land = landAt(this.w.x, this.w.z), errands = land === 'town' || land === 'city' || land === 'hills', car = this.w.bag.driving, go = (k: ErrandKind) => () => this.start(k);
    this.show('Errands', () => this.home(), el('', this.job ? 'One errand after the other! You can stop this one.' : !out ? 'Go outside first. Errands happen in the streets.' : !errands ? 'Nobody orders anything here. Try it in town, in the big city or in Sunset Hills.' : 'Bring something to somebody. Follow the pink light. There is no hurry.', 'p'), ...(this.job ? [wide('Stop the errand', () => { this.leave(); sfx.land(); })] : out && errands ? [this.row('#ff7a1f', land === 'hills' ? 'Bring a parcel' : 'Bring warm food', 'On foot, by bike or by car. 5 coins.', wide('Start', go('food'), 'sun')), this.row('#ff4fa3', 'Drive somebody', car ? 'They wait at a door. 5 coins.' : 'For this you sit in a car first. The key is in your bag, if you have one.', ...(car ? [wide('Start', go('drive'), 'sun')] : []))] : []), ...(t.drops ? [el('said', `${t.drops} ${t.drops === 1 ? 'errand' : 'errands'} done`)] : []));
  }
  private start(k: ErrandKind) {
    const e = errand(k, this.g.player.mode, landAt(this.w.x, this.w.z), this.t.drops); if (!e) return; this.close(); this.job = e; this.began = performance.now(); sfx.whistle(); this.aim();
    this.w.think(k === 'food' ? `First to the ${NAMES[e.from]}. ${this.thing === 'food' ? 'The food' : 'A parcel'} waits there for me.` : `Somebody stands at the ${NAMES[e.from]}. Seat belt on, and off we go.`);
  }
  private get thing() { return landAt(this.w.x, this.w.z) === 'hills' ? 'parcel' : 'food'; }
  private aim() { const e = this.job!, d = DOORS[e.got ? e.to : e.from]; this.beam.position.x = d[0]; this.beam.position.z = d[1] + 0.6; this.beam.visible = true; }
  /** Only the tests use this. */
  goal() { const e = this.job, d = e && DOORS[e.got ? e.to : e.from]; return d ? { x: d[0], z: d[1] + 0.6 } : null; }
  action(): { name: string; f: () => void } | null {
    const e = this.job; if (!e || this.page?.isConnected) return null; const d = this.goal()!; if (Math.hypot(d.x - this.w.x, d.z - this.w.z) > 2.2) return null;
    if (!e.got) return { name: e.kind === 'food' ? `Take the ${this.thing}` : 'Hop in!', f: () => { if (e.kind === 'drive' && !this.w.bag.driving) { this.w.think('I need the car for this. The key is in my bag.'); return; } e.got = true; sfx.cheer(); this.g.folk.me.p.boing(6); this.aim(); this.w.think(e.kind === 'food' ? `${this.thing === 'food' ? 'It smells so good!' : 'Careful, this side up!'} Now to the ${NAMES[e.to]}.` : `"To the ${NAMES[e.to]}, please! And drive gently."`); } };
    return { name: e.kind === 'food' ? 'Ring the bell' : 'We are here!', f: () => { sfx.bell(); this.money(); } };
  }
  private money(words = '') {
    const e = this.job!, mode = this.g.player.mode, row = el('coins'), tray = el('tray', e.given ? `In your hand: ${say(e.given, mode)}` : 'Your hand is empty');
    for (const c of COINS_OUT[mode]) row.append(wide(say(c, mode), () => { e.given += c; sfx.count(3); this.money(); }, 'coin'));
    this.show('The change', null, el('', words || `It costs ${say(e.price, mode)}. ${e.kind === 'food' ? 'Thank you! Here is' : 'What a nice ride! Here is'} ${say(e.paid, mode)}. How much do I get back?`, 'p'), tray, row, (() => { const p = el('pair'); p.append(wide('Start again', () => { e.given = 0; sfx.land(); this.money(); }), wide('Give a hint', () => this.money(hint(e, mode))), wide('Give it back', () => {
      const r = settle(e, mode); if (!r.ok) { sfx.giggle(); e.given = 0; this.money(r.words); return; }
      void keepNote(this.g.player, errandNote(e, Math.min(600, Math.round((performance.now() - this.began) / 1000)))); const got = delivered(this.t); this.leave(); sfx.cheer(); this.g.money(true); this.g.keep(true); this.g.folk.me.p.jump(5); this.w.think(`Exactly right! ${got} coins for me, and a happy face for free.`);
    }, 'sun')); return p; })());
  }

  tick(dt: number, here: boolean) {
    const t = this.t, g = this.g; if (g.visiting) { this.btn.hidden = true; return; } if (g.place !== 'walk' && g.place !== 'home') return;
    setMood(here && this.w.bag.driving ? this.station : g.mood());
    if (here && !document.querySelector('.page') && (this.clock += dt) > DAY) { this.clock = 0; t.fate.clock++; g.keep(); } if (note(t)) g.keep();
    const id = waiting(t) ? `n${t.fate.due.length}${t.jobs}` : calls(t) ?? '', free = !this.w.games.busy && !this.job; this.btn.classList.toggle('ring', !!id && free); if (id && free && id !== this.rang) { this.rang = id; sfx.bell(); }
    if (t.fate.low && !this.page?.isConnected && free && !document.querySelector('.page') && g.bubble.e.hidden) { const l = left(t); if (!l.debt) this.risen(); else if (!this.told && !l.jobs && t.coins >= l.debt) { this.told = true; this.w.think('I have enough! I can pay everything back now, with my phone.'); } }
    if (this.job && here) { const e = this.job, d = this.goal()!; const text = `${e.got ? NAMES[e.to] : NAMES[e.from]} · ${way([this.w.x, this.w.z], [d.x, d.z])}`; if (this.pill.textContent !== text) this.pill.textContent = text; this.pill.hidden = !!this.page?.isConnected; this.beam.rotation.y += dt; (this.beam.material as MeshBasicMaterial).opacity = 0.3 + Math.sin(performance.now() / 260) * 0.1; if (landAt(this.w.x, this.w.z) !== landAt(...DOORS[e.to])) this.leave(); }
  }
}
