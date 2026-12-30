// Curious people with hard questions. Nobody counts points: a wrong idea brings a hint, and the answer brings a reason.
import type { Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { Person, type Dress } from './three/person.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { AREAS_, learn, nut, nutNote, type Field_ } from './world/brain.ts';

const WHO: Record<Field_, { name: string; about: string; c: string; d: Dress }> = {
  numbers: { name: 'Nils and his numbers', about: 'He counts everything, even clouds.', c: '#3b82f6', d: { skin: '#f0c39a', hair: '#e8e4ee', style: 'short', top: '#3b82f6', legs: '#2d2350', beard: '#e8e4ee' } }, space: { name: 'Commander Ilse', about: 'She was up there four times.', c: '#5b46c9', d: { skin: '#f7d3b0', hair: '#c8481f', style: 'bob', top: '#3a55b8', legs: '#1d2350' } },
  nature: { name: 'Pia from the vet', about: 'Every animal tells her something.', c: '#3fae7a', d: { skin: '#f7d3b0', hair: '#c25b2d', style: 'curly', top: '#3fae7a', legs: '#8a5636' } }, world: { name: 'Zara, who travels', about: 'She asks people in every country.', c: '#e2466e', d: { skin: '#8a5636', hair: '#2d1b3d', style: 'curly', top: '#e2466e', legs: '#2d2350' } }, logic: { name: 'Detective Ray', about: 'He believes in proof, not in luck.', c: '#c9942a', d: { skin: '#a86b43', hair: '#2d1b3d', style: 'short', top: '#ffffff', coat: '#c98d5a', legs: '#2d2350' } },
};
export class Brains {
  private seen: string[] = [];
  constructor(private g: Play, private w: Walk) {}
  private show(title: string, back: (() => void) | null, ...b: Node[]) { this.w.phone.show(title, back, ...b); }
  /** Who is curious today? */
  page() {
    const n = this.g.t.mind.n; this.show('Big questions', () => this.w.phone.home(), el('', this.g.player.mode === 'easy' ? 'These people wonder about things. Can you help them?' : 'These people wonder about hard things. Think as long as you like. Nobody is waiting.', 'p'), ...(Object.keys(AREAS_) as Field_[]).map((f) => this.w.phone.row(WHO[f].c, AREAS_[f], `${WHO[f].name}. ${WHO[f].about}`, wide(`Ask: ${AREAS_[f]}`, () => { sfx.lift(); this.ask(f, () => this.page()); }, 'sun'))), ...(n ? [el('said', `You cracked ${n} ${n === 1 ? 'question' : 'questions'} so far.`)] : []));
  }
  /** One question from somebody. It gets harder, or easier, without a word about it. */
  ask(f: Field_, back: (() => void) | null, name = WHO[f].name, d: Dress | null = WHO[f].d) {
    const { g } = this, t = g.t, k = nut(g.player.mode, f, t.mind.level, Math.random, this.seen), began = performance.now(), gone = new Set<string>(), face = () => { const e = el('me'); if (d) e.append(g.stage.thumb(new Person(d), '#dff0fb', 200)); return e; }; this.seen = [...this.seen, k.line].slice(-40);
    const again = () => this.ask(f, back, name, d), draw = (words: string) => { const list = el('answers'); for (const o of k.options) if (!gone.has(o)) list.append(wide(o, () => choose(o))); this.show(name, back, ...(d ? [face()] : []), el('', k.line, 'p'), ...(words ? [el('said', words)] : []), list, wide('Give me a hint', () => { k.hints++; sfx.lift(); draw(k.hint); }, 'soft')); };
    const choose = (o: string) => {
      if (o !== k.good) { k.tries++; gone.add(o); sfx.giggle(); draw(`Hmm, not "${o}". ${k.hint}`); return; }
      learn(t.mind, k); void keepNote(g.player, nutNote(k, Math.min(600, Math.round((performance.now() - began) / 1000)))); const gift = t.mind.n % 3 === 0; if (gift) t.coins += 3; if (t.mind.n % 10 === 0) t.stars++; g.money(gift); g.keep(true); sfx.cheer();
      this.show(name, back, ...(d ? [face()] : []), el('', `${k.good}!`, 'h2'), el('', k.why, 'p'), ...(gift ? [el('said', 'Three questions cracked. Here are 3 coins for your thinking.')] : []), wide('One more!', again, 'sun'), wide('Enough for now', () => { if (back) back(); else this.w.phone.close(); }));
    }; draw('');
  }
}
