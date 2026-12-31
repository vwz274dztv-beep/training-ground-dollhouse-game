// Taking what is not yours: a loud heart, an alarm, two officers who are faster, and a month behind bars. In the end the door always opens.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx, siren } from './sound/sound.ts';
import { BED, cell, INSIDE, OUTSIDE, rucksack, tally } from './three/cell.ts';
import { Person, type Dress } from './three/person.ts';
import { AT } from './three/places.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { FIELDS } from './world/career.ts';
import { arrest, choices, CHORES, free, serious, warning, week, WEEKS, type Chore, type Loot } from './world/crime.ts';
import { landAt, near, step, type Land, type Spot2 } from './world/streets.ts';

const BLUE: Dress = { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#3a55b8', legs: '#1d2350', hat: 'police' };
const LEFT: Partial<Record<Land, Spot2>> = { town: [79, 9.9], city: [150, 423.4], country: [1372, 461] };
const LAWS = ['A judge must listen to both sides before saying anything. That rule is over two thousand years old.', 'You count as innocent until somebody can prove it. That protects everybody, also you.', 'Every shop pays for what is stolen, and then everything there costs more, for all of us.', 'In many countries you can put things right instead of paying: you repair, you help, and you say sorry to the person.'];
const LETTER: [string, string][] = [['What I did was wrong. I am sorry, and I will put it right.', ''], ['Bad luck that you saw me.', 'Read it again as if you got this letter. Would you forgive that?'], ['Everybody does it.', 'Does everybody? And does it feel better for the other person?']];
export class Jail {
  group = new Group(); private room = cell(); private lines = tally(0); private cops = [BLUE, { ...BLUE, skin: '#f0c39a', hair: '#a35a2a', style: 'bun', form: 'f' } as Dress].map((d) => { const a = new Person(d); a.visible = false; return { a, p: new Puppet(a), x: 0, z: 0 }; });
  private bag = new Puppet(rucksack()); private loot: Loot | null = null; private run: { t: number; far: number; x: number; z: number; held: boolean } | null = null; private asleep = false; private sound = 0; private facts = 0;
  constructor(private g: Play, private w: Walk) { this.room.position.set(AT.law[0], 0, AT.law[1]); this.lines.position.copy(this.room.position); this.room.visible = this.lines.visible = false; g.world.add(this.room, this.lines); this.group.add(this.bag.g, ...this.cops.map((c) => c.a)); }
  private get t() { return this.g.t; }
  get inside() { return !this.g.visiting && !!this.t.crime.cell; }
  /** While they run after you, or stand in front of you. */
  get chased() { return !!this.run; }
  get held() { return !!this.run?.held; }

  // ---- the moment before
  private key(l: Land) { return `${this.t.jobs + this.t.fate.clock}:${l}`; }
  private get lies(): Spot2 | null { const l = landAt(this.w.x, this.w.z), at = LEFT[l]; return at && !this.g.visiting && !this.run && this.t.jobs > 0 && !this.t.crime.seen.includes(this.key(l)) ? at : null; }
  action(): { name: string; f: () => void } | null { if (this.run) return this.run.held ? { name: '', f: () => {} } : { name: 'Stop, hands up', f: () => this.caught() }; const at = this.lies; return at && !this.w.bag.riding && Math.hypot(at[0] - this.w.x, at[1] - this.w.z) < 1.5 ? { name: 'Look at the rucksack', f: () => this.found() } : null; }
  private done() { this.t.crime.seen = [...this.t.crime.seen, this.key(landAt(this.w.x, this.w.z))].slice(-12); this.g.keep(true); }
  private found() { const { g, w } = this; w.talk2(g.folk.me.a, 'Somebody forgot this rucksack. There is a tablet in it, almost new. Nobody looks at me.', [['Bring it to the police', () => { this.done(); this.t.trust++; this.t.coins += 2; g.money(true); g.keep(true); sfx.cheer(); w.think('A name was inside, and the owner cried with joy. 2 coins as a thank you, and people trust me more.'); }], ['Leave it there', () => { sfx.lift(); w.think('The owner will surely come back and look here first.'); }], ['Take it for me', () => { this.done(); this.pocket({ name: 'The tablet', worth: 24, from: 'the owner' }, () => { w.think('I put it back. Phew. My heart is quiet again.'); }); }]], ''); }
  /** It is in the pocket, but it is not too late. */
  pocket(l: Loot, back: () => void) { const { g } = this; sfx.land(); g.bubble.show(g.head(g.folk.me.a, 2), `${l.name} is in my pocket, and nobody said a word. But my heart beats so loud! It belongs to ${l.from}.`, { choices: [wide('Put it back', () => { sfx.lift(); g.bubble.hide(); back(); }, 'sun'), wide(g.place === 'walk' ? 'Run away with it' : 'Walk out with it', () => this.steal(l))], small: 'You can still turn around.' }); }
  /** Two officers come running: after a theft, a shove, or a garden that is not yours. */
  steal(l: Loot) {
    if (this.run) return;
    const { g, w } = this; g.bubble.hide(); if (g.place !== 'walk') g.go('walk'); w.free(); w.bag.leave(); this.loot = l; this.run = { t: 0, far: 0, x: w.x, z: w.z, held: false }; this.sound = 0;
    this.cops.forEach((c, i) => { [c.x, c.z] = near(this.t, w.x + (i ? -10.5 : 9.5), w.z + (i ? 0.6 : 1.2)); c.p.to(c.x, -0.1, c.z, 0, true); c.a.visible = true; c.a.pose = 'stand'; }); const p = el('shout', 'Stop! Police!'); g.layer.append(p); setTimeout(() => p.remove(), 1700);
  }
  /** Every way ends here. Nobody outruns the police for long. */
  caught() {
    const r = this.run, l = this.loot; if (!r || !l || r.held) return; r.held = true; const { g, w } = this, c = [...this.cops].sort((a, b) => Math.hypot(a.x - w.x, a.z - w.z) - Math.hypot(b.x - w.x, b.z - w.z))[0], a = c.a, ran = r.far > 5; g.folk.me.a.walking = false; g.folk.me.a.pose = 'up'; sfx.whistle();
    [c.x, c.z] = near(this.t, w.x + (c.x < w.x ? -1.3 : 1.3), w.z + 0.2);
    const kind = l.kind ?? 'take', month = serious(this.t, kind), cell: [string, () => void][] = [['Go with them', () => { arrest(this.t, l, ran, lied_); this.over(); g.dress(); g.money(true); sfx.land(); g.go('law', true); g.keep(true); }]]; let lied_ = false;
    const go = (lied: boolean) => {
      lied_ = lied; if (kind === 'take') { const words = lied ? `The alarm, the camera and ${l.from} all tell the same story. A lie on top makes it heavier.` : 'Thank you for telling the truth. That was the first right step today.'; w.talk2(a, `${words} ${l.name} goes back to ${l.from}. And you stay with us for one month.`, cell, 'Officer Tarek'); return; }
      const why = kind === 'hit' ? 'Everybody has the right not to be hurt. That is the law, for children and for presidents.' : 'A garden is like a room without a roof. Whoever goes in needs a yes. That is the law.', first = lied ? 'Two people saw you. The truth would have been cheaper.' : 'Good that you say it yourself.';
      if (month) { w.talk2(a, `${first} ${why} We warned you two times. This time you stay with us for one month.`, cell, 'Officer Tarek'); return; }
      const r = warning(this.t, kind, lied); g.money(true); g.keep(true); w.talk2(a, `${first} ${why} I write it down: ${r.left ? 'this is your first warning' : 'this is your last warning. Next time it is a month'}.`, [[kind === 'hit' ? 'I go and say sorry' : 'I walk out of the gate', () => { this.over(); g.bubble.hide(); this.after?.(); }]], 'Officer Tarek', `${r.fine ? `${r.fine} coins fine · ` : ''}${r.trust} less trust${r.fans ? ` · ${r.fans} fans went away` : ''}`);
    };
    const ask = { take: ['Stop, please, and show me your pockets. Where does this come from?', 'I took it. I am sorry', 'It is mine!'], hit: [`Stop, please. ${l.from} is hurt and says it was you. Is that true?`, 'Yes. I am sorry', 'I did nothing!'], enter: [`Stop, please. This garden belongs to ${l.from}, and nobody invited you. What are you doing here?`, 'I wanted to look. I am sorry', 'I live here!'] }[kind];
    w.talk2(a, `Police! ${ran ? 'You are fast, but there are two of us, and a radio. ' : ''}${ask[0]}`, [[ask[1], () => go(false)], [ask[2], () => go(true)]], 'Officer Tarek');
  }
  /** What happens after a warning, for example walking out of the gate. */
  after: (() => void) | null = null;
  private over() { this.run = null; this.loot = null; for (const c of this.cops) c.a.visible = false; const { a } = this.g.folk.me; a.pose = 'stand'; }
  leave() { if (this.run && !this.inside) this.over(); }

  // ---- behind bars
  private get officer() { return this.g.careers.guard; }
  private say(words: string, c: Node[], small = '') { this.g.bubble.show(this.g.head(this.officer, 2.15), words, { who: FIELDS.law.boss, small, choices: c }); }
  enter() {
    const n = this.t.crime.cell!.did.length; this.asleep = false; this.show(true); this.mark(n); this.me(); if (n >= WEEKS) { this.open(); return; }
    this.g.later(0.5, () => { if (this.inside && !this.asleep) this.ask(n ? '' : 'click'); });
  }
  private mark(n: number) { this.lines.clear(); this.lines.add(tally(n)); }
  private show(on: boolean) { this.room.visible = this.lines.visible = on; this.g.careers.station.visible = !on; if (on) { this.w.party.undress(); this.officer.position.set(AT.law[0] + OUTSIDE[0], 0, AT.law[1] + OUTSIDE[1]); this.officer.rotation.y = -2.2; } }
  /** Where the child is: at the bars, or on the bed. */
  private me() { const { a, p } = this.g.folk.me, [X, Z] = AT.law; a.visible = true; a.walking = false; a.pose = this.asleep ? 'lie' : 'stand'; p.want = 1; p.rx = this.asleep ? -1.5 : 0; if (this.asleep) p.to(X + BED[0], BED[1], Z + BED[2], Math.PI / 2); else p.to(X + INSIDE[0], 0, Z + INSIDE[1], 0.35); }
  private ask(first = '') {
    const n = this.t.crime.cell!.did.length; if (first) { sfx.land(); sfx.bell(); } this.say(first ? 'Click. That was the door. Breakfast at seven, light out at nine. The window is small, but the month goes by. What do you do in the first week?' : ['', 'One week is over, three to go. Your friends play football today, and you can hear them.', 'Half of it is over. At work somebody else does your job now.', 'The last week! Tomorrow you count the hours.'][n], choices(this.t).map((c, i) => wide(CHORES[c], () => this.week(c), i ? '' : 'sun')), `Week ${n + 1} of ${WEEKS}`);
  }
  private week(c: Chore) {
    if (c === 'letter') { this.letter(); return; } const fact = LAWS[(this.t.crime.n + this.facts++) % LAWS.length], said = { kitchen: 'Sixty potatoes and forty plates. My hands are like prunes! Kitchen work pays 2 coins.', book: `I read until the light goes out. ${fact}`, yard: 'One hour in the yard, round and round a high wall. I saw one bird, and it flew where it wanted.', visit: 'Nana sits behind the glass. "I do not like what you did. But I like you, and I wait for you." I cannot hug her.' }[c]; this.pass(c, said);
  }
  private letter(help = '') { const { g } = this; g.bubble.show(g.head(g.folk.me.a, 2), help || `Dear reader, I write to you about ${this.t.crime.cell!.name[0].toLowerCase()}${this.t.crime.cell!.name.slice(1)}...`, { small: help ? 'Try another sentence.' : `The letter goes to ${this.t.crime.cell!.from}.`, choices: [LETTER[1], LETTER[0], LETTER[2]].map(([line, no]) => wide(line, () => { if (no) { sfx.giggle(); this.letter(no); return; } this.pass('letter', 'That was hard to write. I read it three times, and then I gave it to the officer.'); })) }); }
  /** The week goes by, and there is one more line on the wall. */
  private pass(c: Chore, words: string) {
    const { g } = this; if (!week(this.t, c)) return; const n = this.t.crime.cell!.did.length; g.money(c === 'kitchen'); g.keep(true); if (c === 'kitchen') sfx.dress(); else sfx.lift();
    g.bubble.show(g.head(g.folk.me.a, 2), words, { choices: [wide(n < WEEKS ? 'Sleep' : 'The last night', () => { g.bubble.hide(); this.asleep = true; this.me(); g.later(1.8, () => { if (!this.inside || g.place !== 'law') return; this.asleep = false; this.me(); this.mark(n); sfx.count(n); if (n < WEEKS) this.ask(); else this.open(); }); }, 'sun')] });
  }
  private open() { this.say('Four lines on the wall. Your month is over. Here are your shoes and your things. I hope I see you again, but only in the street, to say hello.', [wide('What did it cost me?', () => this.count(), 'sun')]); }
  private count() {
    const { g, t } = this, k = t.crime.cell!; g.bubble.hide(); const page = el('page world cost'), sheet = el('sheet'), row = (a: string, b: string) => g.walk.phone.row('#5d6470', a, b), sorry = k.did.includes('letter');
    sheet.append(el('', 'What it cost', 'h1'), row(k.name, k.kind ? `It hurt ${k.from}, and it is written down.` : `It went back to ${k.from}.`), row('The fine', `${k.fine} ${k.fine === 1 ? 'coin' : 'coins'}`), row('Trust', k.trust ? `${k.trust} less. It comes back slowly.` : 'There was none left to lose.'), ...(k.fans ? [row('Fans', `${k.fans} went away.`)] : []), row('A whole month', 'No work, no pay, no friends. The bills came all the same.'), el('said', 'In real life children do not go to prison. Parents, police and shop sit down together, and you put it right.'), wide('Walk out of the door', () => { page.remove(); const r = free(t); if (!r) return; this.show(false); g.careers.leave(); g.dress(); g.go('walk'); g.frameView(true); g.money(true); g.keep(true); sfx.cheer(); g.folk.me.p.jump(4); this.w.think(sorry ? `Air! Sky! And there is an answer to my letter: "It takes courage to write that. Come by, the door is open." It is from ${k.from}.` : `Air! Sky! I think I should still say sorry to ${k.from}.`); }, 'sun')); page.append(sheet); g.layer.append(page);
  }

  // ---- every frame
  tick(dt: number, here: boolean) {
    const { w } = this, at = here ? this.lies : null; this.bag.g.visible = !!at; if (at) { this.bag.to(at[0], -0.1, at[1], 0.5, Math.hypot(this.bag.x - at[0], this.bag.z - at[1]) > 1); this.bag.tick(dt); }
    const r = this.run; if (!r || !here) return; if (!r.held) { r.t += dt; r.far += Math.hypot(w.x - r.x, w.z - r.z); if ((this.sound -= dt) < 0) { siren(); this.sound = 2.6; } } r.x = w.x; r.z = w.z;
    for (const [i, c] of this.cops.entries()) {
      const d = Math.hypot(w.x - c.x, w.z - c.z), stop = r.held ? (i ? 1.7 : 1.3) : 1.1; c.a.walking = d > stop + 0.1; if (c.a.walking && d > 0.01) { const v = Math.min(d - stop, (r.t < 1 ? 3 : 6.1) * dt); const [x, z] = step(this.t, c.x, c.z, ((w.x - c.x) / d) * v, ((w.z - c.z) / d) * v), stuck = Math.hypot(x - c.x, z - c.z) < v * 0.3; c.x = x; c.z = z; if (stuck) [c.x, c.z] = step(this.t, c.x, c.z, 0, (c.z < w.z || w.z > 6 ? 1 : -1) * v); }
      c.p.to(c.x, -0.1, c.z, Math.atan2(w.x - c.x, w.z - c.z)); c.p.tick(dt); c.a.tick(dt);
    }
    if (!r.held && r.t > 0.8 && (r.t > 11 || this.cops.some((c) => Math.hypot(c.x - w.x, c.z - w.z) < 1.35))) this.caught();
  }
  /** Inside, Play draws the child, and the cell says where. */
  hold() { if (this.g.place === 'law' && this.inside) this.me(); }
}
