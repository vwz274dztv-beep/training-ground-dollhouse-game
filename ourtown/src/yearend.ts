// The letter at the end of every month: what everything costs, who is paid, and who says goodbye. Also the calendar.
import type { Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { inMonths } from './living.ts';
import { billed, costs, due, FEAST_IDS, months, SALES, turned, FEASTS, feast, GUARDS, hire, LINE_IDS, LINES, MONTHS, monthOf, MORE, nextFeast, payLate, settle, sum, team, wages, yearOf, type LineId } from './world/year.ts';

export class YearEnd {
  private ticked = new Set<LineId>(LINE_IDS); private calm = 0; private since = 999; private all: Partial<Record<LineId, number>> = {};
  constructor(private g: Play, private w: Walk) {}
  private get t() { return this.g.t; }
  private page(title: string, ...rest: Node[]) { document.querySelector('.page.bill')?.remove(); const page = el('page bill letter'), sheet = el('sheet'); sheet.append(el('', title, 'h1'), ...rest); page.append(sheet); this.g.layer.append(page); return page; }
  private close() { document.querySelector('.page.bill')?.remove(); }
  /** The bill waits for a quiet moment. */
  tick(dt: number, here: boolean) {
    const { g, t } = this; if (!due(t) || !here || g.visiting) { this.calm = 0; return; } this.since += dt; if (t.fate.low || !sum(costs(t))) { billed(t); g.keep(); return; } if (this.since < 150) return;
    if (!g.bubble.e.hidden || document.querySelector('.page') || this.w.sits || this.w.bag.driving || this.w.patrol.busy) { this.calm = 0; return; } if ((this.calm += dt) > 2.5) { this.calm = 0; sfx.bell(); this.ticked = new Set(LINE_IDS); this.since = 0; this.all = costs(t, months(t)); this.bill(); }
  }
  private bill(said = '') {
    const t = this.t, all = this.all, n = months(t), new_ = turned(t), won = t.coins - t.needs.purse, list = el('lines'), ids = LINE_IDS.filter((l) => all[l]), need = ids.filter((l) => this.ticked.has(l)).reduce((n, l) => n + all[l]!, 0);
    for (const l of ids) { const b = wide('', () => { if (this.ticked.has(l)) this.ticked.delete(l); else this.ticked.add(l); sfx.lift(); this.bill(); }, this.ticked.has(l) ? 'chosen' : ''); b.setAttribute('aria-label', `${LINES[l]}, ${all[l]} coins, ${this.ticked.has(l) ? 'I pay this' : 'not now'}`); b.append(el('tick', this.ticked.has(l) ? '✓' : ''), el('', LINES[l], 'span'), el('num', String(all[l]))); list.append(b); }
    const hard = this.g.player.mode !== 'easy', foot = el('pair'); foot.append(wide(need ? `Pay ${hard ? 'what I ticked' : `${need} coins`}` : 'Pay nothing now', () => {
      if (need > t.coins) { sfx.giggle(); this.bill(`${ids.filter((l) => this.ticked.has(l)).map((l) => all[l]).join(' + ')} makes ${need}, and you have ${t.coins}. What can wait?`); return; }
      const r = settle(t, all, [...this.ticked])!; t.needs.purse = t.coins; this.g.money(true); this.g.keep(true); if (!r.left.length) { sfx.cheer(); this.page('All paid!', el('', `${r.paid} coins paid. You look after what you own, and that is half of being rich.`, 'p'), wide(new_ ? 'Happy New Year!' : 'On to the next month', () => this.close(), 'sun')); return; } this.after(r.left);
    }, 'sun'));
    this.page(new_ ? 'The year is over!' : `${MONTHS[(monthOf(t) + 11) % 12]} is over`, el('', `${new_ ? `Year ${yearOf(t)} is done, and a new one begins. ` : ''}${n > 1 ? `${n} months went by.` : 'A month went by.'} Everything you own costs something. ${won > 0 ? `Your purse has ${won} coins more than at the last bill` : won < 0 ? `Your purse has ${-won} coins less than at the last bill` : 'Your purse is as full as at the last bill'}: ${t.coins} coins.`, 'p'), list, el('said', said || (hard ? 'Tap a line to take its tick away. Can you pay them all? Add them up first.' : `All together: ${sum(all)} coins. Tap a line if it has to wait.`)), foot);
  }
  /** What happens without the money. Nobody is angry, but it has an effect. */
  private after(left: LineId[]) {
    const words: Record<LineId, string> = { guards: `${team(this.t).map((g) => GUARDS[g].name).join(', ').replace(/, ([^,]*)$/, ' and $1')}: "We like you, really. But we have families, and we worked a whole month. Without our wage we have to go. Call us when you can pay."`, villa: 'Marlow turned off the pool lights to save money. He is worried about the villa.', cars: 'The garage keeps your car keys until the insurance is paid. That is the law.', animals: 'The animal doctor helps your animals anyway, and writes it down for later.', home: 'The water company sends a friendly letter. They wait a little.', houses: 'The gardener of your other villas stays at home until you pay. The hedges grow and grow.' };
    sfx.drip(); this.page('Not everything is paid', ...left.map((l) => el('', words[l], 'p')), el('said', 'You find what is open on your phone, under "My year". You can pay it any day.'), wide('I understand', () => { this.g.dress(); this.close(); }, 'sun'));
  }
  /** The page on the phone. */
  calendar(show: (title: string, ...n: Node[]) => void, row: (c: string, name: string, about: string, ...b: HTMLElement[]) => HTMLElement, again: () => void) {
    const t = this.t, now = costs(t), open = LINE_IDS.filter((l) => t.year.open[l]), n = nextFeast(t), f = feast(t);
    show('My year', el('', `It is ${MONTHS[monthOf(t)]} of year ${yearOf(t) + 1}. ${f ? `This month: ${FEASTS[f].name}, at the festival beach!` : `Next: ${FEASTS[n.id].name}, ${inMonths(n.days)}.`}`, 'h2'), ...(open.length ? [el('', 'Still open', 'h2'), ...open.map((l) => row('#e2466e', LINES[l], `${t.year.open[l]} coins`, wide(t.coins < t.year.open[l]! ? 'Not enough yet' : 'Pay it', () => { if (!payLate(t, l)) { sfx.giggle(); return; } sfx.cheer(); this.g.money(true); this.g.keep(true); if (l === 'guards') { document.querySelector('.page.phone')?.remove(); this.w.think('Bea and Gus are back! They said: "You kept your word. That is worth more than being famous."'); return; } again(); }, 'sun')))] : []),
      el('', `The bill each month, as it looks today: ${sum(now)} coins`, 'h2'), ...(sum(now) ? LINE_IDS.filter((l) => now[l]).map((l) => row('#7b61e0', LINES[l], `${now[l]} coins`)) : [el('', 'You own nothing that costs money every month. That is also a kind of freedom.', 'p')]), el('', 'The whole year', 'h2'), ...FEAST_IDS.map((id) => row((FEASTS[id].c as readonly string[])[0], MONTHS[FEASTS[id].month], `${FEASTS[id].name}${SALES.includes(id) ? ', with cheaper shops' : ''}${id === f ? '. Now!' : ''}`)), el('', `New Year comes ${inMonths(12 - monthOf(t))}. A clever person puts something aside at the bank.`, 'p'));
  }
  /** On the page of the guards: who works for you, and for how much. */
  staff(again: () => void): Node[] {
    const t = this.t, gone = t.year.open.guards; if (gone) return [el('', `They left, because the wage of last month is open: ${gone} coins.`, 'p'), wide(t.coins < gone ? `You need ${gone} coins, and have ${t.coins}` : `Pay ${gone} coins and say sorry`, () => { if (!payLate(t, 'guards')) { sfx.giggle(); return; } sfx.cheer(); this.g.money(true); this.g.keep(true); again(); }, 'sun')];
    const p = el('pair'); for (const g of MORE) { const on = t.year.more.includes(g); p.append(wide(on ? `Say goodbye to ${GUARDS[g].name}` : `Hire ${GUARDS[g].name}, ${GUARDS[g].wage} a month`, () => { hire(t, g); sfx.lift(); this.g.keep(true); again(); }, on ? 'chosen' : '')); }
    return [el('', 'More guards?', 'h2'), p, el('said', `${team(t).length} guards cost ${wages(t)} coins every month.`)];
  }
}
