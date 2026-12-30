// The computer at home: about me, what I am good at, what to learn next, my story, and what is new in town. Nothing leaves the iPad.
import type { Play } from './play.ts';
import { sfx, speak } from './sound/sound.ts';
import { all } from './save/store.ts';
import { button, el, ICON, wide } from './ui.ts';
import { DREAMS, known } from './world/career.ts';
import { credit } from './world/deals.ts';
import { cost, saleOf, ware, type ShopId } from './world/goods.ts';
import { ENOUGH, sift } from './world/report.ts';
import { AREAS, ASK_IDS, ASKS, grew, ideas, nexts, sides, story, WORDS, type Side } from './world/self.ts';
import { JOB_IDS, JOBS, LESSONS, missing } from './world/study.ts';

type App = 'good' | 'learn' | 'who' | 'story' | 'news';
const APPS: [App, string, string, string][] = [
  ['good', 'What I am good at', '#62c76b', ICON.star], ['learn', 'What to learn next', '#ffc83d', ICON.hint], ['who', 'Who am I?', '#ff7da0', ICON.who], ['story', 'My story', '#7b61e0', ICON.dream], ['news', 'Town today', '#4fb0f0', ICON.map],
];
export class Desk {
  private page: HTMLElement | null = null; private sides: Side[] = [];
  constructor(private g: Play) {}
  private get t() { return this.g.t; }
  async open() {
    if (this.page) return;
    const t = this.t, page = (this.page = el('page desk')); this.g.bubble.hide(); this.g.layer.append(page); sfx.dress();
    if (!t.told.includes('pc')) { t.told.push('pc'); t.stock.computer = (t.stock.computer ?? 0) + 1; this.g.keep(true); }
    // The newest note may still be on its way to the disk, so it is read each time.
    const { notes, felt } = sift(await all<unknown>('played').catch(() => []), this.g.player.id); this.sides = sides(notes, felt);
    if (this.page === page) this.home();
  }
  close() { this.page?.remove(); this.page = null; }
  private screen(title: string, back: boolean, ...body: Node[]) {
    const s = el('screen'), top = el('top'), main = el('main'), words = () => [title, ...[...main.querySelectorAll('p, h2, .line b, .line span')].map((e) => e.textContent)].join('. ');
    top.append(back ? button(ICON.next, 'Back', () => { sfx.lift(); this.home(); }, 'back') : button(ICON.close, 'Turn off', () => { sfx.land(); this.close(); }), el('', title, 'h1'), button(ICON.read, 'Read it to me', () => speak(words())));
    main.append(...body); s.append(top, main); this.page!.replaceChildren(s, el('foot')); main.scrollTop = 0;
  }
  private home() {
    const t = this.t, grid = el('apps');
    for (const [id, name, colour, icon] of APPS) { const b = button('', name, () => { sfx.lift(); this[id](); }, 'app'), i = el('icon'); i.innerHTML = icon; i.style.background = colour; b.append(i, name); grid.append(b); }
    const best = this.sides.filter((s) => s.state === 'well').sort((a, b) => b.times - a.times)[0];
    this.screen(`Hello, ${this.g.player.name}!`, false, el('', best ? `You are good at: ${AREAS[best.id].name.toLowerCase()}. ${AREAS[best.id].good}` : `${this.t.age} years old · ${known(t.fame)}. Play a little, and I can tell you what you are good at.`, 'p'), grid);
  }
  private row(colour: string, head: string, text: string, tools: Node[] = [], fill = -1) {
    const r = el('line'), dot = el('dot'), mid = el('mid'); dot.style.background = colour; mid.append(el('', head, 'b'), el('', text, 'span'));
    if (fill >= 0) { const bar = el('grow'), i = el('', '', 'i'); i.style.width = `${Math.round(Math.min(1, fill) * 100)}%`; i.style.background = colour; bar.append(i); mid.append(bar); }
    r.append(dot, mid, ...tools); return r;
  }
  /** The bar is how much was practised. It never goes down. */
  private good() {
    const order = { well: 0, steady: 1, help: 2, early: 3 }, list = [...this.sides].sort((a, b) => order[a.state] - order[b.state] || b.times - a.times);
    this.screen('What I am good at', true, el('', 'The bar shows how much you have practised. Nobody is born good at things. You grow by doing.', 'p'), ...list.map((s) => {
      const a = AREAS[s.id]; return this.row(a.colour, a.name, s.state === 'early' ? `${WORDS.early}: ${s.times} of ${ENOUGH}.` : `${WORDS[s.state]}. ${s.state === 'well' ? a.good : a.grow}${grew(s) ? ' Much easier than at the start!' : ''}`, [], s.times / 20);
    }));
  }
  private learn() {
    const go = (to: Parameters<Play['go']>[0]) => wide('Go', () => { this.close(); this.g.go(to); }, 'sun'), list = nexts(this.t, this.sides);
    this.screen('What to learn next', true, ...(list.length ? list.map((n) => this.row(AREAS[n.id].colour, AREAS[n.id].name, `${n.why} Go to ${n.place}.`, [go(n.go)])) : [el('', 'Everything goes well. Now teach a friend: that is how you learn it twice.', 'p')]),
      wide(this.t.dream ? `My dream: ${DREAMS[this.t.dream].name}` : 'Choose a dream', () => { this.close(); this.g.careers.dreams(); }));
  }
  private who() {
    const t = this.t, open = ASK_IDS.find((k) => !(k in t.self)), said = ASK_IDS.filter((k) => k in t.self).map((k) => el('', ASKS[k].options[t.self[k]].me, 'h2'));
    if (open) {
      const q = ASKS[open], c = el('choices'); q.options.forEach((o, i) => c.append(wide(o.say, () => { t.self[open] = i; this.g.keep(true); sfx.lift(); this.who(); })));
      this.screen('Who am I?', true, el('', q.ask, 'h2'), el('', 'There is no right answer. Only you know.', 'p'), c); return;
    }
    const l = ideas(t), c = el('choices'); for (const d of l) c.append(wide(DREAMS[d].name, () => { t.dream = d; this.g.dress(); this.g.keep(true); this.close(); this.g.careers.goal(true); }, 'sun'));
    c.append(wide('Ask me again', () => { t.self = {}; this.g.keep(true); this.who(); }));
    this.screen('This is me', true, ...said, el('', 'People change, and you may change too. These could be fun for you to try:', 'p'), c);
  }
  private story() {
    const t = this.t, l = story(t), me = el('me'); me.append(this.g.stage.thumb(this.g.careers.portrait(), '#fff6da', 260));
    const fire = t.ended ? [wide('The evening at the fire', () => { this.close(); this.g.walk.ending.start(); }, 'sun')] : [];
    this.screen('My story', true, me, ...fire, el('', `${t.age} years old · ${known(t.fame)} · fame ${t.fame} · trust ${t.trust}`, 'p'), ...(l.length ? l.map((x) => this.row('#7b61e0', x, '')) : [el('', 'Your story starts today. Go outside and say hello to somebody!', 'p')]));
  }
  private news() {
    const t = this.t, c = credit(t.trust), sale = (['bikes', 'clothes', 'gadgets'] as ShopId[]).flatMap((s) => { const w = saleOf(t, s); return w ? [`${ware(w).name}: ${cost(t, w)} coins`] : []; });
    const gap = (j: (typeof JOB_IDS)[number]) => { const m = missing(t, j); return t.post === j ? 'This is your job.' : m.lessons ? `Take ${m.lessons === LESSONS ? 'three lessons' : `${m.lessons} more`} at the college.` : m.trust ? `${m.trust} more trust.` : 'You can ask for it now!'; };
    this.screen('Town today', true, this.row('#ffc83d', 'My money', `${t.coins} coins in the purse, ${t.bank.saved} saved at the bank${t.bank.owe ? `, ${t.bank.owe} to pay back` : ''}${t.bank.owe ? '.' : `. With your trust the bank can lend you ${c.get}.`}`), this.row('#e2466e', 'Cheaper today', `${sale.join(', ')}.`), ...JOB_IDS.map((j) => this.row('#4fb0f0', `${JOBS[j].name}, ${JOBS[j].pay} coins a day`, gap(j))));
  }
}
