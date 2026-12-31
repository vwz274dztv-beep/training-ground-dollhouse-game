// Together on two, three or four iPads: a race down the street, five hard nuts, or a band. You ask first, and nobody is pushed.
import { hear, type Tool } from './jam.ts';
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { el, wide } from './ui.ts';
import { AREAS_, learn, nut, nutNote, type Field_ } from './world/brain.ts';
import { teams } from './world/together.ts';
import { GAMES, TOOLS, type GameId, type Msg, type Pose } from './world/visit.ts';
import type { Together } from './together.ts';

export interface Pal { id: number; name: string; x: number; z: number; pose: Pose }
interface Link { play: () => Play | null; send: (m: Msg, to?: number) => void; pals: () => Pal[]; show: (...n: Node[]) => void; me: () => number; tog: () => Together }
const NAME: Record<GameId, [string, string]> = { tale: ['The evening of lights', 'A story for all of you. Everybody finds the light of somebody else.'], ball: ['Football together', 'One ball, two teams, and the first three goals.'], fire: ['Sit by the campfire', 'A song that goes around, and marshmallows to share.'], photo: ['A picture of all of us', 'Choose a place, and how you stand.'], race: ['Race down the street', 'From the bakery to the school, on your own two feet.'], quiz: ['Five hard nuts', 'Five questions each, and each gets questions that fit.'], jam: ['Play in a band', 'You hear each other on all iPads.'] };
export const FROM = 20, TO = 98;
export class Duel {
  private game: GameId | '' = ''; private mine = false; private asker = -1; private extra = 0; private sides: [number[], number[]] = [[], []]; private yes = new Set<number>(); private no = new Set<number>(); private hud = el('duel'); private count = 0; private time = 0; private ends = new Map<number, number>(); private steps = new Map<number, number>(); private done = 0; private wait = 0; private on = false; private seen: string[] = [];
  constructor(ui: HTMLElement, private l: Link) { this.hud.hidden = true; ui.append(this.hud); }
  get running() { return this.on; }
  /** Somebody at the door waits until the question or the game is over. */
  get busy() { return this.on || (!!this.game && this.game !== 'jam'); }
  private pair(...b: Node[]) { const p = el('pair'); p.append(...b); return p; }
  private name(id: number) { return this.l.pals().find((p) => p.id === id)?.name ?? 'Your friend'; }
  /** What shall we play? */
  menu() { this.l.show(el('', 'Play together', 'h1'), ...(this.l.tog().playing ? [wide(this.l.tog().telling ? 'Leave the story' : 'Stop the football match', () => { this.l.tog().quit(); this.l.show(); }, 'violet')] : []), ...GAMES.map((g) => { const b = wide(NAME[g][0], () => (g === 'photo' ? this.l.tog().where() : this.ask(g, g === 'tale' ? Math.floor(Math.random() * 99999) : 0)), 'sun'), e = el('duo'); e.append(b, el('', NAME[g][1], 'p')); return e; }), wide('Back to the town', () => this.l.show())); }
  ask(game: GameId, n = 0) { if (this.l.tog().playing) this.l.tog().quit(); this.game = game; this.extra = n; this.mine = true; this.asker = this.l.me(); this.yes.clear(); this.no.clear(); this.l.send({ k: 'game', game, s: 'ask', n }); this.lobby(); }
  private lobby() { const all = this.l.pals(), ready = all.filter((p) => this.yes.has(p.id)); this.l.show(el('', NAME[this.game as GameId][0], 'h1'), el('', ready.length ? `${ready.map((p) => p.name).join(' and ')} ${ready.length > 1 ? 'are' : 'is'} ready!` : `I am asking ${all.filter((p) => !this.no.has(p.id)).map((p) => p.name).join(' and ')}…`, 'p'), this.pair(...(ready.length ? [wide('Start!', () => { const all = [this.l.me(), ...ready.map((p) => p.id)]; this.sides = this.game === 'ball' ? teams(all) : [all, []]; this.l.send({ k: 'team', a: this.sides[0], b: this.sides[1] }); this.l.send({ k: 'game', game: this.game as GameId, s: 'go', n: this.extra }); this.start(); }, 'sun')] : []), wide('Not now', () => this.stop(true)))); }
  /** The teams come first, then the start. */
  team(m: Extract<Msg, { k: 'team' }>, id: number) { if (id === this.asker && !this.mine) this.sides = [m.a, m.b]; }
  hear(m: Extract<Msg, { k: 'game' }>, id: number) {
    const g = this.l.play(); if (!g) return;
    if (m.s === 'ask') { if (this.busy || this.l.tog().busy) { this.l.send({ k: 'game', game: m.game, s: 'no', n: 0 }); return; } this.game = m.game; this.extra = m.n; this.asker = id; this.mine = false; this.yes.clear(); sfx.count(3); this.l.show(el('', `${this.name(id)} wants to play!`, 'h1'), el('', `${NAME[m.game][0]}. ${NAME[m.game][1]}`, 'p'), this.pair(wide('Not now', () => { this.l.send({ k: 'game', game: m.game, s: 'no', n: 0 }); this.game = ''; this.l.show(); }), wide('Yes, let us play!', () => { this.l.send({ k: 'game', game: m.game, s: 'yes', n: 0 }); this.yes.add(id); this.l.show(el('', 'Ready!', 'h1'), el('', `${this.name(id)} says when it starts.`, 'p'), wide('Stop', () => this.stop(true))); }, 'sun'))); }
    else if (m.game !== this.game) return;
    else if (m.s === 'yes' && this.mine && !this.on) { this.yes.add(id); sfx.dress(); this.lobby(); }
    else if (m.s === 'no') { this.yes.delete(id); this.no.add(id); if (this.mine && !this.on && this.l.pals().some((p) => !this.no.has(p.id))) this.lobby(); else if (this.mine && !this.on) { this.game = ''; this.l.show(el('', `${this.name(id)} cannot play right now.`, 'h1'), wide('Okay', () => this.l.show(), 'sun')); } else if (!this.mine && !this.on && id === this.asker) { this.game = ''; this.l.show(); } }
    else if (m.s === 'go' && !this.mine && id === this.asker) { if (this.yes.has(id)) { this.extra = m.n; this.start(); } else { this.game = ''; this.l.show(); } } // too late for this one
    else if (m.s === 'step') { this.steps.set(id, m.n); this.paint(); } else if (m.s === 'end') { this.ends.set(id, m.n); this.paint(); this.result(); }
  }
  private start() {
    const g = this.l.play()!; this.on = true; this.ends.clear(); this.steps.clear(); this.done = this.time = this.wait = 0; this.l.show(); if (this.game === 'tale' || this.game === 'ball' || this.game === 'fire' || this.game === 'photo') { const what = this.game; this.on = false; this.game = ''; this.yes.clear(); if ([...this.sides[0], ...this.sides[1]].includes(this.l.me())) this.l.tog().start(what, this.extra, this.sides[0], this.sides[1], this.asker); return; } if (this.game === 'jam') { this.on = false; const tools: Tool[] = ['piano', 'drums', 'guitar', 'synth'], me = this.mine ? 0 : 1; g.jam.open(tools[me]); return; }
    if (this.game === 'race') { const w = g.walk; w.free(); w.bag.leave(); if (g.place !== 'walk') g.go('walk'); [w.x, w.z] = [FROM, this.mine ? 6.6 : 8]; w.ry = Math.PI / 2; this.count = 3.6; g.frameView(true); } else this.quiz(0);
    this.paint();
  }
  /** Each child gets questions of its own level, so a younger one can win. */
  private quiz(n: number) {
    const g = this.l.play(); if (!g || !this.on) return; const fields = Object.keys(AREAS_) as Field_[], k = nut(g.player.mode, fields[Math.floor(Math.random() * fields.length)], g.t.mind.level, Math.random, this.seen), began = performance.now(), gone = new Set<string>(); this.seen = [...this.seen, k.line].slice(-30);
    const draw = (words: string) => { const list = el('answers'); for (const o of k.options) if (!gone.has(o)) list.append(wide(o, () => { if (o !== k.good) { k.tries++; gone.add(o); sfx.giggle(); draw(`Hmm, not "${o}". ${k.hint}`); return; } learn(g.t.mind, k); void keepNote(g.player, nutNote(k, Math.min(600, Math.round((performance.now() - began) / 1000)))); sfx.count(n + 2); if (n === 4) { this.finish(); return; } this.l.send({ k: 'game', game: 'quiz', s: 'step', n: n + 1 }); this.quiz(n + 1); })); this.l.show(el('', `Nut ${n + 1} of 5`, 'h1'), el('', k.line, 'p'), ...(words ? [el('said', words)] : []), list); }; draw('');
  }
  private finish() { this.done = Math.max(1, Math.round(this.time * 10)); this.l.send({ k: 'game', game: this.game as GameId, s: 'end', n: this.done }); sfx.cheer(); this.wait = 0; this.l.show(el('', 'You made it!', 'h1'), el('', this.game === 'race' ? `${(this.done / 10).toFixed(1)} seconds. Cheer for the others!` : 'All five cracked! The others are still thinking.', 'p')); this.result(); }
  private result() {
    if (!this.on || !this.done) return; const g = this.l.play()!, here = this.l.pals().filter((p) => this.yes.has(p.id) || this.ends.has(p.id)); if (here.some((p) => !this.ends.has(p.id)) && this.wait < 60) return;
    const all = [{ name: g.player.name, n: this.done }, ...here.filter((p) => this.ends.has(p.id)).map((p) => ({ name: p.name, n: this.ends.get(p.id)! }))].sort((a, b) => a.n - b.n), first = all[0], tie = all[1]?.n === first.n, what = this.game as GameId; this.on = false; this.hud.hidden = true; sfx.cheer();
    const rows = el('mates'); all.forEach((q, i) => { const r = el('mate'); r.append(el('', ['Gold', 'Silver', 'Bronze', 'Star'][tie && i < 2 ? 0 : i], 'span'), el('', q.name, 'b'), el('', `${(q.n / 10).toFixed(1)} s`, 'span')); rows.append(r); });
    this.l.show(el('', tie ? 'Both at the same moment!' : `${first.name} was first!`, 'h1'), rows, el('', what === 'race' ? 'Shake hands, all of you. That was a race!' : 'All of you cracked five hard nuts today.', 'p'), this.pair(wide('Back to the town', () => { this.game = ''; this.l.show(); }), wide('Once more!', () => this.ask(what), 'sun')));
  }
  private paint() { const g = this.l.play(); if (!g || !this.on) { this.hud.hidden = true; return; } const here = this.l.pals().filter((p) => this.yes.has(p.id) || !this.mine), left = (x: number) => (x >= TO ? 'there!' : `${Math.max(0, Math.round(TO - x))} m`); this.hud.hidden = false; if (this.count > 0) { this.hud.replaceChildren(el('go', String(Math.min(3, Math.ceil(this.count))))); return; } this.hud.replaceChildren(...(this.game === 'race' ? [{ name: g.player.name, x: this.done ? TO : g.walk.x, id: -1 }, ...here].sort((a, b) => b.x - a.x).map((p) => el('', `${p.name}: ${this.ends.has(p.id) ? 'there!' : left(p.x)}`)) : here.map((p) => el('', `${p.name}: ${this.ends.has(p.id) ? 5 : this.steps.get(p.id) ?? 0} of 5`)))); }
  private last = 0;
  tick(dt: number) {
    const g = this.l.play(); if (g && g.jam.share === null) g.jam.share = (tool, n) => this.l.send({ k: 'note', tool, n }); if (!this.on && this.game && this.game !== 'jam' && !this.mine && !this.l.pals().some((p) => p.id === this.asker)) { this.game = ''; this.l.show(); } if (!this.on || !g) return; if (!this.l.pals().length) { this.stop(false); return; }
    if (this.count > 0) { const was = Math.ceil(this.count); this.count -= dt; g.walk.x = FROM; if (Math.ceil(this.count) !== was) { if (this.count > 0) sfx.count(4 - Math.ceil(this.count)); else sfx.whistle(); } this.paint(); return; }
    this.time += dt; if (this.done) { this.wait += dt; if (this.wait > 60) this.result(); } else if (this.game === 'race') { if (g.walk.bag.ride) g.walk.bag.leave(); if (g.place === 'walk' && g.walk.x >= TO && g.walk.z < 42) this.finish(); } if ((this.last += dt) > 0.2) { this.last = 0; this.paint(); }
  }
  /** Ends the game quietly, for example when somebody goes home. */
  stop(tell: boolean) { if (tell && this.game) this.l.send({ k: 'game', game: this.game, s: 'no', n: 0 }); this.on = false; this.game = ''; this.yes.clear(); this.hud.hidden = true; const g = this.l.play(); if (!tell && g) g.jam.share = null; if (tell) this.l.show(); }
  note(tool: Tool, n: number) { if (TOOLS.includes(tool)) hear(tool, n); }
}
