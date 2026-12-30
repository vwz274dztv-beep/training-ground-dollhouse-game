// The chapters on the screen: what to do next, ribbons in front of doors that open later, and the page when a new chapter begins.
import { Group, type Object3D } from 'three';
import type { Play } from './play.ts';
import { sfx, speak } from './sound/sound.ts';
import { bake, drawn, item, sign } from './three/models.ts';
import { bauble, bus, trophyBall } from './three/venues.ts';
import { flame } from './three/places.ts';
import { auto } from './three/villa.ts';
import { button, el, ICON, wide } from './ui.ts';
import { NAMES, type Walk } from './walk.ts';
import { chapterFor, chapterOf, CHAPTERS, doorOpen, invited, LAST, landOpen, next, now, ready, turn } from './world/chapters.ts';
import { DOORS, landAt, type Door, type Land } from './world/streets.ts';

const ART: (() => Object3D)[] = [() => bake('cupcake'), () => item('sofa'), trophyBall, () => bauble('#e2466e'), bus, () => auto('classic')], BACK = ['#fff0c9', '#dff0fb', '#d9f5df', '#dfe4ff', '#e6dcff', '#ffe3cf'];
const ribbon = () => drawn('ribbon', (k) => {
  for (const a of [-1.7, 1.7]) k.tube(a, 0, 0, 0.16, 0.07, '#4b3a86').tube(a, 0, 0.05, 0.05, 0.95, '#ffc83d').ball(a, 0, 1.05, 0.1, '#ffc83d');
  k.box(0, 0, 0.72, 3.4, 0.03, 0.17, '#e2466e'); for (const a of [-1, 1]) k.ball(a * 0.24, -0.05, 0.84, 0.17, '#f0668a', [1.35, 0.5, 0.85]).link([0, -0.06, 0.78], [a * 0.24, -0.08, 0.34], 0.05, '#e2466e'); k.ball(0, -0.08, 0.82, 0.1, '#c9315a');
});

export class Chapters {
  group = new Group(); private pill = wide('', () => (invited(this.t) ? this.letter() : this.page()), 'chap'); private key = ''; private clock = 0; private asked = false;
  constructor(private g: Play, private w: Walk) { this.pill.hidden = true; g.layer.append(this.pill); }
  private get t() { return this.g.t; }
  /** A guest sees the friend's town as it is, and a grown-up can open everything. */
  /** The button with the next step stays until the evening at the fire. */
  private get tale() { return !this.g.visiting && this.g.hooks.chapters() && (this.t.chap < LAST || !this.t.ended); }
  get on() { return !this.g.visiting && this.g.hooks.chapters() && this.t.chap < LAST; }
  /** Whether something that belongs to a later chapter is shown already. */
  has(n: number) { return !this.on || this.t.chap >= n; }
  door(d: Door) { return !this.on || doorOpen(this.t, d); }
  land(l: Land) { return !this.on || landOpen(this.t, l); }
  /** On the map only the doors of the next chapter are shown, so that there is one thing to look forward to. */
  soon(d: Door) { return chapterOf(d) === this.t.chap + 1; }

  private hint(n: number) { const g = next(this.t); return `Chapter ${n}: ${CHAPTERS[n - 1].name}.${g ? ` First: ${g.say.toLowerCase()}.` : ''}`; }
  /** Somebody wants to go where the story has not been yet. */
  wait(d: Door) {
    sfx.land(); if (this.g.place === 'town') { this.page(`${NAMES[d]}: not open yet. It opens in chapter ${chapterOf(d)}.`); return; } // on the map the names of the places would cover a bubble
    this.g.bubble.show(this.g.head(this.g.folk.me.a, 2.1), `${NAMES[d]}: not open yet. It opens in a later chapter!`, { small: this.hint(chapterOf(d)), choices: [wide('What do I do now?', () => { this.g.bubble.hide(); this.page(); }, 'sun'), wide('Okay', () => this.g.bubble.hide())] });
  }
  flight() { const l = (['north', 'city', 'hills'] as Land[]).find((x) => !this.land(x)); return l ? this.hint(chapterFor(l)) : ''; }

  private sheet(cls: string) { this.g.bubble.hide(); document.querySelector('.chapters')?.remove(); const page = el(`page chapters ${cls}`), sheet = el('sheet wide'); page.append(sheet); this.g.layer.append(page); return { page, sheet }; }
  private art(i: number, size: number) { return this.g.stage.thumb(ART[i](), BACK[i], size); }
  /** The whole story so far, and what is still to do in this chapter. */
  page(why = '') {
    const t = this.t, c = now(t), { page, sheet } = this.sheet(''), goals = el('goals'), grid = el('grid');
    for (const g of c.goals) { const r = el(`goal ${g.done(t) ? 'done' : ''}`); const i = el('tick'); if (g.done(t)) i.innerHTML = ICON.star; r.append(i, el('', g.say, 'span')); goals.append(r); }
    CHAPTERS.forEach((x, i) => { const n = i + 1, e = el(`leaf ${n === t.chap ? 'now' : n > t.chap ? 'later' : ''}`); e.append(this.art(i, 150), el('', `${n}. ${n <= t.chap + 1 ? x.name : '?'}`, 'small')); grid.append(e); });
    sheet.append(el('', `Chapter ${t.chap}: ${c.name}`, 'h1'), ...(why ? [el('num', why)] : []), goals, grid, el('task', 'Take your time. You can play everywhere that is open, in any order.', 'p')); const foot = el('pair');
    foot.append(button(ICON.read, 'Read it to me', () => speak(`Chapter ${t.chap}. ${c.name}. ${c.goals.map((g) => `${g.say}${g.done(t) ? ', done' : ''}`).join('. ')}`)), wide('Back to the town', () => page.remove(), 'sun')); sheet.append(foot);
  }
  /** A letter from the neighbours. It waits as long as the child likes. */
  private letter() {
    this.asked = true; sfx.dress(); const { page, sheet } = this.sheet('fresh letter'), words = `Dear ${this.g.player.name}, tonight we light a fire. Please come! We want to tell you something.`, foot = el('pair');
    foot.append(button(ICON.read, 'Read it to me', () => speak(words)), wide('Later', () => page.remove()), wide('I am coming!', () => { page.remove(); this.w.ending.start(); }, 'sun'));
    sheet.append(el('num', 'A letter for you'), el('', 'From your neighbours', 'h1'), this.g.stage.thumb(flame(), '#2b2f63', 230), el('', words, 'h2'), foot);
  }
  /** A new chapter begins. */
  private begin() {
    const t = this.t; if (!turn(t)) return; this.g.money(true); this.g.keep(true); sfx.cheer(); this.g.folk.me.p.jump(5);
    const c = now(t), { page, sheet } = this.sheet('fresh'), row = el('opens'); for (const o of c.opens) row.append(el('', o, 'span'));
    const foot = el('pair'), go = () => { page.remove(); this.g.go('town'); };
    foot.append(button(ICON.read, 'Read it to me', () => speak(`Chapter ${t.chap}. ${c.name}. ${c.story} Open now: ${c.opens.join(', ')}.`)), wide(this.w.away ? 'Go on' : 'Show me!', this.w.away ? () => page.remove() : go, 'sun'));
    sheet.append(el('num', t.chap === LAST ? 'The last chapter' : `Chapter ${t.chap}`), el('', c.name, 'h1'), this.art(t.chap - 1, 230), el('', c.story, 'h2'), el('', 'Open now', 'p'), row, foot);
  }

  tick(dt: number) {
    const g = this.g, on = this.on, t = this.t, key = `${on}${t.chap}`, tale = this.tale;
    if (key !== this.key) {
      const first = !this.key; this.key = key; this.group.clear();
      if (on) for (const d of Object.keys(DOORS) as Door[]) if (d !== 'park' && landAt(...DOORS[d]) === 'town' && !doorOpen(t, d)) { const r = ribbon(), s = sign(`Chapter ${chapterOf(d)}`, 1.5, 0.36, '#e2466e'); r.position.set(DOORS[d][0], -0.12, DOORS[d][1] - 0.7); s.position.set(0, 1.32, 0); r.add(s); this.group.add(r); }
      if (!first && g.place === 'town') g.go('town');
      g.tools_();
    }
    const calm = !document.querySelector('.page'), place = g.place === 'walk' || g.place === 'town', busy = !!g.layer.querySelector('.pill:not([hidden]), .fanfare:not([hidden])');
    this.pill.classList.toggle('low', g.place === 'town'); this.pill.hidden = !tale || !place || !calm || busy || this.w.ending.on; if (g.visiting || this.w.ending.on) return;
    if ((this.clock -= dt) > 0) return; this.clock = 0.4; const n = next(t), come = invited(t, g.hooks.chapters()), text = n ? `Chapter ${t.chap} · ${n.say}` : come ? 'Come to the fire!' : `Chapter ${t.chap}`; if (this.pill.textContent !== text) this.pill.textContent = text;
    if (!calm || (!place && g.place !== 'home') || !g.bubble.e.hidden || g.asked || busy || (g.place === 'walk' && this.w.sits)) return;
    if (on && ready(t)) this.begin(); else if (come && !this.asked) this.letter();
  }
}
