// On duty: blue clothes, a witness, four people who look alike, and the button that can arrest anybody. Without proof the judge opens the door again.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { siren, sfx } from './sound/sound.ts';
import { sign } from './three/models.ts';
import { Person } from './three/person.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { arrestAny, arrestCase, CRIMES, HAIRS, newCase, officer, PAY, question, STYLES, suspended, TOPS, type Case } from './world/duty.ts';
import { landAt, near } from './world/streets.ts';

const SKINS = ['#f0c39a', '#8a5636', '#e0a272', '#c98a5b'];
export class Duty {
  group = new Group(); private c: Case | null = null; private four: { a: Person; p: Puppet; x: number; z: number; gone: number }[] = []; private card = el('wanted'); private cuff = button(ICON.who, 'Arrest', () => this.grab(), 'homeward cuff'); private rest = 0; private walkoff: { i: number; t: number } | null = null; private clock = 0;
  constructor(private g: Play, private w: Walk) { this.card.hidden = this.cuff.hidden = true; this.cuff.append(el('', 'Arrest', 'span')); g.layer.append(this.card, this.cuff); }
  private get t() { return this.g.t; }
  get on() { return this.t.duty.on; }
  /** At the police station, or from the phone. */
  desk(back?: () => void) {
    const { g, t, w } = this; document.querySelector('.page.firm')?.remove(); g.bubble.hide(); const page = el('page dreams firm'), s = el('sheet'), close = () => page.remove(); page.append(s); g.layer.append(page); s.append(el('', this.on ? 'On duty' : 'My badge', 'h1'));
    if (!officer(t)) s.append(el('task', 'The badge belongs to officers. Solve some cases with Chief Abara at the police station first. She starts everybody with the same question: how do you know that?', 'p'));
    else if (suspended(t) && !this.on) { s.append(el('task', `Three people sat behind bars, and they had done nothing. Chief Abara keeps my badge in her drawer. I can learn the rules again. That takes a month.`, 'p'), wide('Learn the rules again', () => { t.duty.wrong = 0; t.jobs++; g.keep(true); sfx.dress(); close(); w.think('First ask. Then look. Then think. And only then the handcuffs. I wrote it on my hand.'); }, 'sun')); }
    else if (this.on) s.append(el('task', `${t.duty.solved} cases solved. ${t.duty.wrong ? `${t.duty.wrong} ${t.duty.wrong === 1 ? 'person was' : 'people were'} arrested by mistake.` : 'Nobody was arrested by mistake.'}`, 'p'), wide('Take off the uniform', () => { close(); this.stop(); w.think('Shoes off. The town is safe, and I am only me again.'); }, 'sun'));
    else s.append(el('task', `A uniform, a notebook, and a lot of responsibility. I may stop and arrest anybody, but the judge wants to see proof. Every solved case pays ${PAY} coins. Solved so far: ${t.duty.solved}.`, 'p'), wide('Put on the uniform', () => { close(); w.phone.close(); this.start(); }, 'sun'));
    s.append(wide('Close', () => { close(); back?.(); }));
  }
  start() { const { g, t, w } = this; t.duty.on = true; g.dress(); siren(); if (g.place !== 'walk') g.go('walk'); this.rest = 2.5; g.folk.me.a.act('salute'); if (!['town', 'city'].includes(landAt(w.x, w.z))) w.think('On duty! My cases are in Our Town and in the big city. But I keep my eyes open everywhere.'); }
  stop() { if (!this.t.duty.on) return; this.t.duty.on = false; this.clear(); this.g.dress(); this.g.keep(true); }
  private clear() { this.c = null; this.walkoff = null; for (const f of this.four) f.a.removeFromParent(); this.four = []; this.card.hidden = true; }
  leave() { this.clear(); this.card.hidden = this.cuff.hidden = true; this.rest = 1.5; }
  private open() {
    const { g, t, w } = this, c = (this.c = newCase(t, g.player.mode === 'tricky')); siren(); c.faces.forEach((f, i) => { const a = new Person({ skin: SKINS[(i + t.duty.n) % 4], hair: HAIRS[f.hair], style: STYLES[f.style], top: TOPS[f.top], legs: '#2d2350', shades: f.shades, ...(f.hat ? { hat: 'top' as const } : {}) }), ang = -0.9 + i * 0.6 + (i % 2) * 0.15, [x, z] = near(t, w.x + Math.sin(ang) * (5 + i * 1.3) * (i % 2 ? 1 : -1), Math.max(5.4, w.z + 1.6 * (i - 1.5))), p = new Puppet(a).to(x, -0.1, z, 0.2, true), n = sign(String(i + 1), 0.4, 0.44, '#3a55b8', '#ffffff'), m = new Group(); m.add(n); m.position.y = f.hat ? 2.75 : 2.25; m.name = 'n'; a.add(m); this.group.add(a); this.four.push({ a, p, x, z, gone: 0 }); });
    this.fill(); this.g.later(0.4, () => w.think(`${CRIMES[c.crime].what} is gone! A witness saw somebody. Who fits? I look first, and then I ask.`));
  }
  private fill() { const c = this.c; if (!c) { this.card.hidden = true; return; } this.card.replaceChildren(el('', CRIMES[c.crime].what, 'b'), ...c.tells.map((s) => el('', s, 'span')), el('', c.proof ? '✓ I have proof' : 'No proof yet', c.proof ? 'strong' : 'em')); this.card.hidden = false; }
  private close_() { let best = -1, far = 2.1; this.four.forEach((f, i) => { const d = Math.hypot(f.x - this.w.x, f.z - this.w.z); if (d < far && !f.gone) { far = d; best = i; } }); return best; }
  action() {
    if (!this.on || !this.c || this.walkoff) return null; const i = this.close_(); if (i < 0) return null; const c = this.c, a = this.four[i].a, { w } = this; if (c.asked.includes(i) && !(i === c.guilty && c.proof)) return { name: 'Look into the bag', f: () => { a.act('give'); w.talk2(a, i === c.guilty ? CRIMES[c.crime].bag : 'A book, an apple and a spare sock. "Everything all right, officer?"', [['Thank you, have a nice day', () => { this.g.bubble.hide(); a.pose = 'stand'; }]], `Number ${i + 1}`); if (i === c.guilty) { c.proof = true; this.fill(); } } };
    if (i === c.guilty && c.proof) return { name: `Arrest number ${i + 1}`, f: () => this.judge(i) }; return { name: `Ask number ${i + 1}`, f: () => { const r = question(c, i); a.act('talk'); w.talk2(a, `${['Good day, officer.', 'Yes? Is something wrong?', 'Me?', 'Oh, hello.'][i]} ${r.line}`, [], `Number ${i + 1}`, r.proof ? 'How does this person know that?' : ''); if (r.proof) { sfx.bell(); this.fill(); } } };
  }
  /** The button that works on anybody. */
  private grab() {
    const { w } = this, i = this.close_(); if (this.c && i >= 0) { this.judge(i); return; } const f = w.friend(); if (!f) return; this.g.folk.me.a.act('point'); siren(); w.talk2(f.a, 'Me? I have done nothing! I was only standing here. What is this about?', [['Sorry. That was a mistake', () => { sfx.giggle(); w.talk2(f.a, 'Phew! It takes courage to say that in a uniform. Have a good day, officer.', [], f.name); }], ['I arrest you anyway', () => { arrestAny(this.t); this.g.money(); this.g.keep(true); f.a.act('shrug'); w.talk2(f.a, `Judge Reed read one page and opened the door again. "Where is the proof? There is none. ${f.name} goes home, and you say sorry." Everybody in the street saw it.`, [], f.name, `2 less trust · mistake ${this.t.duty.wrong} of 3`); if (suspended(this.t)) this.fired(); }]], f.name);
  }
  private judge(i: number) {
    const { t, g, w } = this, c = this.c; if (!c || this.walkoff) return; const v = arrestCase(t, c, i), a = this.four[i].a; g.folk.me.a.act('point'); siren();
    if (v === 'right') { a.pose = 'up'; this.card.hidden = true; g.money(true); g.keep(true); sfx.cheer(); w.talk2(a, 'All right, all right. It was me. I will bring it back, and I will say sorry.', [], `Number ${i + 1}`, `Judge Reed: "Good proof, good work." ${PAY} coins or more, and 2 more trust`); this.walkoff = { i, t: 0 }; return; }
    g.keep(true); if (v === 'luck') { w.talk2(a, 'You have no proof! The judge says I may go.', [], `Number ${i + 1}`, 'Judge Reed: "You may be right. But show me how you know it. Ask first!"'); sfx.giggle(); return; }
    g.money(); a.act('shrug'); w.talk2(a, 'Three hours in a cell, and it was not me. Please look more closely next time, officer.', [], `Number ${i + 1}`, `2 less trust · mistake ${t.duty.wrong} of 3`); sfx.giggle(); if (suspended(t)) this.fired();
  }
  private fired() { this.g.later(3.5, () => { this.stop(); this.w.think('Chief Abara puts my badge into her drawer. Three people lost a day because of me. Power needs proof. I can learn it again.'); }); }
  tick(dt: number, here: boolean) {
    this.clock += dt; const { w, g } = this, land = landAt(w.x, w.z), work = here && this.on && !g.visiting; this.cuff.hidden = !work || w.sits || !!this.walkoff || !document.querySelector('.act .btn, .act') || (this.close_() < 0 && !w.friend()) || !g.bubble.e.hidden; if (!work) { if (this.c && !here) this.leave(); return; }
    this.card.hidden = !this.c || !!this.walkoff || (!g.bubble.e.hidden && (innerWidth < 1000 || innerHeight < 500));
    if (!this.c && g.bubble.e.hidden && !document.querySelector('.page') && !w.sits && !w.bag.driving && (land === 'town' || land === 'city') && (this.rest -= dt) < 0) this.open();
    if (this.c && this.four.length && Math.hypot(this.four[0].x - w.x, this.four[0].z - w.z) > 40) this.leave();
    for (const [i, f] of this.four.entries()) { const d = Math.hypot(f.x - w.x, f.z - w.z), off = this.walkoff?.i === i; if (off) { const k = this.walkoff!; k.t += dt; if (k.t > 2.6) { f.a.pose = 'stand'; f.a.walking = true; f.x += dt * 2.6; f.p.ry = Math.PI / 2; } } else f.p.ry = d < 4 ? Math.atan2(w.x - f.x, w.z - f.z) : 0.2 + Math.sin(this.clock * 0.5 + i) * 0.5; f.p.to(f.x, -0.1, f.z, f.p.ry); f.p.tick(dt); f.a.tick(dt); const n = f.a.getObjectByName('n'); if (n) n.rotation.y = -f.a.rotation.y; }
    if (this.walkoff && this.walkoff.t > 7) { this.clear(); this.rest = 14; }
  }
  /** Only the tests use this. */
  where(what: string) { const k = what.slice(5), c = this.c; if (!c) return null; const f = this.four[k === 'right' ? c.guilty : k === 'wrong' ? (c.guilty + 1) % 4 : Number(k)]; return f ? { x: f.x, z: f.z } : null; }
}
