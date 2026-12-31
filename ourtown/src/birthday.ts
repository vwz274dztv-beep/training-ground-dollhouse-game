// A birthday party for everybody who plays on this iPad, once in each game year. The names and months stay on the iPad.
import { Group } from 'three';
import type { Play } from './play.ts';
import { Paper } from './paper.ts';
import type { Player } from './save/family.ts';
import { musicOn, setSound, sfx, sing, soundOn, wake } from './sound/sound.ts';
import { gear } from './three/metro.ts';
import { sign } from './three/models.ts';
import { cake, CAKES, table, type CakeId } from './three/season.ts';
import { Crowd, type One } from './three/venues.ts';
import { button, el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { ware, type WareId } from './world/goods.ts';
import { partied, party } from './world/life.ts';
import { MONTHS, monthOf, yearOf } from './world/year.ts';

const X = -8.7, Z = 1.2, GIFTS: WareId[] = ['crown', 'kite', 'bubbles'];
const SONG = (n: string) => ['Happy birthday to you,', 'happy birthday to you,', `happy birthday, dear ${n},`, 'happy birthday to you!'];
export class Birthday {
  group = new Group(); private key = ''; private crowd = new Crowd(12); private clock = 0; private calm = 0; private told = ''; private paper: Paper | null = null; private rain = 0; private shown: Group | null = null;
  constructor(private g: Play, private w: Walk) { const t = table(); t.position.set(X, -0.1, Z); this.group.add(t, this.crowd); this.group.visible = false; }
  private get t() { return this.g.t; }
  /** Who has birthday in this month of the game. */
  today() { const { g, t } = this; return g.hooks.players().filter((p) => p.born === monthOf(t) + 1).map((p) => ({ id: p.id, name: p.name, mine: p.id === g.player.id, done: partied(t, p.id, yearOf(t)) })).sort((a, b) => Number(b.mine) - Number(a.mine)); }
  lead() { const { g, w } = this; w.bag.leave(); if (g.place !== 'walk') g.go('walk'); w.stand(X - 1.1, Z + 1.9); }
  action(): { name: string; f: () => void } | null { const k = this.group.visible && Math.hypot(this.w.x - X, this.w.z - Z) < 3.4 ? this.today().find((q) => !q.done) : null; return k ? { name: k.mine ? 'My birthday cake!' : `A cake for ${k.name}`, f: () => this.choose(k) } : null; }
  tick(dt: number, here: boolean) {
    this.clock += dt; const l = this.g.visiting ? [] : this.today(), key = l.map((k) => k.id + k.name).join(); if (key !== this.key) { this.key = key; this.shown?.removeFromParent(); this.shown = null; if (l.length) { const g = this.shown = new Group(), s = sign(`Happy birthday, ${l.map((k) => k.name).join(' and ')}!`, 5.2, 0.62, '#e2466e'), c = cake('rainbow', 6, 6); s.position.set(0, 4.05, 0.1); c.position.y = 0.92; c.scale.setScalar(0.62); g.add(s, c); g.position.set(X, -0.1, Z); this.group.add(g); } }
    this.group.visible = l.length > 0 && here && this.w.z < 200; if (this.paper && (this.rain -= dt) < 0) { this.paper.end(); this.paper = null; } this.paper?.tick(dt); if (!this.group.visible) return;
    const p: One[] = []; for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1; p.push({ x: X + s * (3.7 + (i % 4 > 1 ? 0.9 : 0)), y: -0.1, z: Z - 0.4 + Math.floor(i / 4) * 1.1, ry: -s * 1.2, hop: Math.abs(Math.sin(this.clock * 3 + i)) * 0.12 }); } this.crowd.put(p);
    const k = l.find((q) => !q.done), id = `${k?.id}${yearOf(this.t)}`; if (k && this.told !== id && this.g.bubble.e.hidden && !document.querySelector('.page')  && !this.w.sits) { if ((this.calm += dt) > 1.5) { this.calm = 0; this.told = id; sfx.cheer(); this.call(k); } } else this.calm = 0;
  }
  private page(title: string, ...rest: Node[]) { document.querySelector('.page.cake')?.remove(); const page = el('page bag cake'), sheet = el('sheet photo'); sheet.append(el('', title, 'h1'), ...rest); page.append(sheet); this.g.layer.append(page); return page; }
  private close() { document.querySelector('.page.cake')?.remove(); }
  private pic(c: CakeId, lit: number) { const g = new Group(), m = cake(c, this.candles, lit); m.rotation.x = 0.35; g.add(m); return this.g.stage.thumb(g, '#ffe3ef', 420); }
  private get candles() { return Math.min(12, Math.max(5, this.t.age)); }
  private call(k: { id: string; name: string; mine: boolean }) { const p = el('pair'); p.append(wide('To the party!', () => { this.close(); this.lead(); }, 'sun'), wide('A little later', () => this.close())); this.page(k.mine ? `Happy birthday, ${k.name}!` : `It is ${k.name}'s birthday!`, this.pic('rainbow', 99), el('', k.mine ? 'The whole town knows it already. Everybody stands near your house, there are balloons, and the table is full of presents.' : `The neighbours put up balloons near your house. Will you sing for ${k.name}, too?`, 'p'), p); }
  /** First the cake, and the birthday child decides. */
  private choose(k: { id: string; name: string; mine: boolean }) { const row = el('grid'); for (const c of Object.keys(CAKES) as CakeId[]) { const b = button('', `Cake: ${CAKES[c]}`, () => this.sing(k, c), 'card'); b.append(this.pic(c, 99), el('', CAKES[c], 'span')); row.append(b); } this.page(k.mine ? 'Which cake is yours?' : `Which cake does ${k.name} like?`, row, wide('Later', () => this.close())); }
  private sing(k: { id: string; name: string; mine: boolean }, c: CakeId, sung = false) {
    const words = el('song'), lines = SONG(k.name).map((s) => el('', s, 'p')); words.append(...lines); const foot = el('pair'), n = this.candles; let lit = n;
    const page = this.page(k.mine ? 'Everybody sings for you!' : `We sing for ${k.name}!`, this.pic(c, n), words, foot), blow = () => { if (!page.isConnected) return; foot.replaceChildren(wide('Blow!', () => { lit = Math.max(0, lit - Math.ceil(n / 3)); sfx.whee(); page.querySelector('canvas')!.replaceWith(this.pic(c, lit)); if (!lit) { foot.replaceChildren(); sfx.cheer(); this.g.later(0.9, () => { if (page.isConnected) this.gift(k); }); } }, 'sun')); lines.forEach((l) => l.classList.remove('now')); words.replaceChildren(el('', k.mine ? 'Close your eyes, make a wish, and tell nobody.' : `Help ${k.name} to blow!`, 'p')); };
    const start = () => { const long = sing(); foot.replaceChildren(wide('Now the candles', blow)); [1 / 27, 7 / 27, 13 / 27, 19.5 / 27].forEach((a, i) => window.setTimeout(() => { if (page.isConnected && words.contains(lines[i])) lines.forEach((l, j) => l.classList.toggle('now', i === j)); }, a * long * 1000)); window.setTimeout(() => { if (words.contains(lines[0])) blow(); }, long * 1000 + 400); };
    if (!sung) foot.append(wide('Sing!', start, 'sun')); if (!sung && !soundOn() && !musicOn()) foot.append(wide('Sound on, and sing', () => { setSound(true); wake(); this.g.hooks.audio(); window.setTimeout(start, 250); }));
  }
  private gift(k: { id: string; name: string; mine: boolean }) {
    const { g, t } = this, end = (w: WareId | null) => { if (!party(t, k.id, yearOf(t), k.mine)) { this.close(); return; } if (w) t.bag[w] = 1; g.money(true); g.keep(true); this.close(); this.lead(); sfx.cheer(); g.folk.me.p.jump(5); g.folk.me.a.pose = 'up'; g.later(3, () => { g.folk.me.a.pose = 'stand'; }); this.paper?.end(); this.paper = new Paper(this.group, X, Z); this.rain = 9; this.w.think(k.mine ? `${w ? `${ware(w).name}! ` : ''}And 15 coins and 2 stars from all the neighbours. This is the best day of the year!` : `${k.name} will be so happy! The neighbours give me 3 coins for helping.`); };
    if (!k.mine) { end(null); return; } const row = el('grid'); for (const w of GIFTS) { const b = button('', `Present: ${ware(w).name}`, () => end(w), 'card'); b.append(g.picture(`gear${w}`, () => gear(w)), el('', ware(w).name, 'span')); row.append(b); } this.page('Your present', el('', 'Three presents are on the table. You may choose one, and the coins and stars come with it.', 'p'), row);
  }
  /** Where a grown-up or a child says when the birthdays are. */
  dates(back: () => void) { const { g, w } = this; w.phone.show('Our birthdays', back, el('', 'When this month comes in the game, the whole town celebrates. The months stay on this iPad.', 'p'), ...g.hooks.players().map((p) => w.phone.row('#ff8fc0', p.name, p.born ? MONTHS[p.born - 1] : 'Not chosen yet', months(p, (n) => { g.hooks.born(p, n); this.dates(back); })))); }
}
/** A list with the twelve months. */
export function months(p: Pick<Player, 'name' | 'born'>, done: (n: number) => void) { const s = document.createElement('select'); s.className = 'months'; s.setAttribute('aria-label', `Birthday month${p.name ? ` of ${p.name}` : ''}`); s.append(new Option('Birthday month', '0'), ...MONTHS.map((m, i) => new Option(m, String(i + 1)))); s.value = String(p.born ?? 0); s.addEventListener('change', () => done(Number(s.value))); return s; }
