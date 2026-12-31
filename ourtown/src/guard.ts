// Thieves in the streets, the police, and what a child can do. Every way ends safe. Nobody hits, and nobody is hurt.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { sign } from './three/models.ts';
import { Person } from './three/person.ts';
import type { Walk } from './walk.ts';
import { has } from './world/goods.ts';
import { bout, bringBack, guard, handOver, MOVES, QUIET, RULE, thanked, trained, worthIt, type Bout, type How, type Move } from './world/safe.ts';
import { near, step } from './world/streets.ts';

const LOOKS = [{ skin: '#e0a272', hair: '#4a2c1d', style: 'short', top: '#4b3a5a', legs: '#2d2350' }, { skin: '#f0c39a', hair: '#a35a2a', style: 'long', top: '#5d5478', legs: '#2d2350' }, { skin: '#c98a5b', hair: '#2d1b3d', style: 'bob', top: '#3d5a5a', legs: '#4b3a86' }];
const HURT = [{ name: 'Mrs Bell', d: { skin: '#f0c39a', hair: '#e8e4ee', style: 'bun', top: '#ff9d4d', legs: '#8a5636' } }, { name: 'Yusuf', d: { skin: '#a86b43', hair: '#2d1b3d', style: 'short', top: '#62c76b', legs: '#3a55b8' } }, { name: 'Emi', d: { skin: '#f7d3b0', hair: '#2d1b3d', style: 'bob', top: '#ff7da0', legs: '#4b3a86' } }];
const WHY = [['I wanted new shoes like the others have.', 'Shoes do not make friends. But I know who gives good ones away.'], ['My rent was too high this month.', 'The town hall can help with that. You only have to ask.'], ['My friends said I must do it.', 'Friends who say that are not friends. Come and train with us.']];
interface Man { a: Person; p: Puppet; x: number; z: number }
export class Guard {
  group = new Group();
  private robber: Man; private police: Man; private victim: Man; private mark = new Group(); private n = 0;
  private on: '' | 'me' | 'other' = ''; private calm = QUIET * 0.5; private wait = 0; private going = 0; private fight: Bout | null = null; private talked = false; private back = 0;
  constructor(private g: Play, private w: Walk) {
    const man = (d: ConstructorParameters<typeof Person>[0]): Man => { const a = new Person(d); a.visible = false; this.group.add(a); return { a, p: new Puppet(a), x: 0, z: 0 }; };
    this.robber = man(LOOKS[0]); this.victim = man(HURT[0].d); this.police = man({ skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#3a55b8', legs: '#1d2350', hat: 'police' });
    this.mark.add(sign('!', 0.5, 0.6, '#e23b3b')); this.mark.visible = false; this.group.add(this.mark);
  }
  private get t() { return this.g.t; }
  get busy() { return !!this.on; }
  /** A thief runs towards you right now. */
  get chasing() { return this.on === 'me' && !this.talked && !this.going && this.robber.a.visible; }
  /** Bea and Gus were faster. */
  private kept() {
    this.talked = true; const { robber: r } = this; r.a.walking = false; r.a.pose = 'up'; sfx.whistle(); this.place(this.police, r.x + (r.x > this.w.x ? 1.3 : -1.3), r.z); this.police.p.jump(3);
    this.w.talk2(this.w.villa.bea, 'Stop! Not one step closer. Gus, stay with the child. Officer Ray is here already. Are you all right?', [['Yes. Thank you, Bea!', () => { this.g.bubble.hide(); sfx.cheer(); this.g.folk.me.a.pose = 'wave'; this.g.later(1.3, () => { this.g.folk.me.a.pose = 'stand'; }); this.going = 2; }], ['That was scary', () => { this.w.talk2(this.w.villa.bea, 'I believe you. Breathe in slowly, and out again. We are here, and nothing is gone. Good that you say it!', [], 'Bea'); this.going = 2; }]], 'Bea', 'Your guards protect you. Your coins are safe.');
  }
  /** An officer was on the round, just around the corner. */
  private seen() { this.talked = true; const r = this.robber; r.a.walking = false; r.a.pose = 'up'; sfx.whistle(); this.place(this.police, r.x + (r.x > this.w.x ? 1.3 : -1.3), r.z); this.police.p.jump(3); this.w.talk2(this.police.a, 'Stop, police! I saw it from the corner. You are safe, and this one comes with me for a talk. That is why we walk around here every day.', [['Thank you, officer!', () => { this.g.bubble.hide(); sfx.cheer(); this.going = 2; }]], 'Police'); }
  private place(m: Man, x: number, z: number) { [m.x, m.z] = near(this.t, x, z); m.p.to(m.x, -0.1, m.z, 0, true); m.a.visible = true; m.a.pose = 'stand'; }
  private change(m: Man, d: ConstructorParameters<typeof Person>[0]) { this.group.remove(m.a); m.a = new Person(d); m.p.g = m.a; m.a.rotation.order = 'YXZ'; m.a.visible = false; this.group.add(m.a); }
  leave() { this.on = ''; this.fight = null; this.going = 0; this.mark.visible = false; for (const m of [this.robber, this.police, this.victim]) m.a.visible = false; }

  /** Somebody wants the child's bag, or a neighbour's. */
  start(kind: 'me' | 'other') {
    this.leave(); this.n++; this.on = kind; this.wait = 0; this.talked = false; this.calm = QUIET; this.change(this.robber, LOOKS[this.n % LOOKS.length]);
    const side = this.w.x > 60 && this.w.x < 90 ? -1 : 1;
    if (kind === 'me') { this.place(this.robber, this.w.x + 8 * side, this.w.z + 0.6); if (this.w.bag.guarded) { this.w.bag.bark(); } }
    else { this.change(this.victim, HURT[this.n % HURT.length].d); this.place(this.victim, this.w.x + 6.5 * side, this.w.z); this.place(this.robber, this.victim.x + 1.1, this.victim.z); this.victim.a.pose = 'up'; sfx.bell(); }
  }
  get where() { const m = this.on === 'other' ? this.victim : this.robber; return { x: m.x, z: m.z }; }
  action() { return this.on === 'other' && !this.talked && Math.hypot(this.victim.x - this.w.x, this.victim.z - this.w.z) < 3.4 ? { name: `Help ${HURT[this.n % HURT.length].name}!`, f: () => this.help() } : null; }

  private get name() { return HURT[this.n % HURT.length].name; }
  private thief(words: string, r: [string, () => void][], small = '') { this.talked = true; this.w.talk2(this.robber.a, words, r, 'A thief', small); }
  private ways(other: boolean): [string, () => void][] {
    const t = this.t, l: [string, () => void][] = [['Shout: Stop! Help!', () => { sfx.bell(); this.g.folk.me.a.pose = 'up'; this.g.later(1.2, () => { this.g.folk.me.a.pose = 'stand'; }); this.officer('shout', other, other ? 'I heard you from the next street! A loud voice is the strongest thing you have.' : 'I heard you! You were loud, and you stayed out of reach. That was just right.'); }]];
    if (has(t, 'phone')) l.push(['Call the police', () => this.officer('phone', other, 'You called, you said where you are, and you stayed calm. Good work.')]);
    if (trained(t)) l.push([other ? `Stand in front of ${this.name}` : 'Block and hold', () => { this.fight = bout(this.g.player.mode); this.ask(other); }]);
    else l.push([other ? 'Pull the thief away' : 'Fight back', () => this.officer('gave', other, 'Stop, step back! You could get hurt. Learn it first: the fight school is on School street.')]);
    if (!other) l.push(['Give some coins', () => { const n = handOver(t); this.g.money(true); this.g.keep(true); this.officer('gave', false, n ? `You gave ${n} ${n === 1 ? 'coin' : 'coins'} and you are safe. That was wise. I will bring them back to you.` : 'The lock on your bag was too good. Not one coin is gone!'); if (n) this.back = 14; }]);
    return l;
  }
  private help() { this.thief(`Go away, kid! This bag is mine now.`, this.ways(true), `${this.name} holds on to the bag.`); }
  /** One move at a time. A wrong one is only a wobble. */
  private ask(other: boolean, slip = false) {
    const b = this.fight!, c = b.cues[b.at];
    this.thief(slip ? `Ha! ${c.say}` : c.say, (Object.keys(MOVES) as Move[]).map((m) => [MOVES[m], () => {
      const r = guard(b, m), me = this.g.folk.me; me.p.boing(r.ok ? 3 : 8); if (r.ok) { me.a.pose = m === 'high' ? 'up' : 'hold'; if (m === 'side') me.p.jump(3.4); this.robber.p.boing(6); this.robber.p.jump(2.4); sfx.count(b.at + 2); this.g.later(0.5, () => { me.a.pose = 'stand'; }); } else sfx.bounce();
      if (r.done) { this.held(other); return; } this.ask(other, !r.ok);
    }]), slip ? { high: 'Oops, a wobble. High needs a high block.', low: 'Oops, a wobble. Low needs a low block.', side: 'Oops, a wobble. Do not stand in the way.' }[c.need] : `${b.at + 1} of ${b.cues.length}. You only block. You never hit first.`);
  }
  private held(other: boolean) {
    this.fight = null; this.robber.a.pose = 'sit'; sfx.cheer(); this.g.folk.me.a.pose = 'up'; this.g.later(1.4, () => { this.g.folk.me.a.pose = 'stand'; });
    const [why, then] = WHY[this.n % WHY.length];
    this.thief('Okay, okay! I give up. You are quick!', [['Wait here for the police', () => this.officer('guard', other, other ? 'You stood up for somebody else, and nobody was hurt. The whole street talks about you!' : 'You blocked, you held, and you did not hit. That is how it is done.')], ['Why do you do this?', () => this.thief(why, [['Let us find help', () => this.officer('listen', other, `${then} Listening is braver than fighting.`)]])]]);
  }
  private officer(how: How, other: boolean, words: string) {
    const got = thanked(this.t, how, other), small = [got.trust ? `${got.trust} more trust` : '', got.coins ? `${got.coins} coins as a thank you` : '', got.fame ? `${got.fame} more fame` : ''].filter(Boolean).join(' · ') || RULE;
    this.fight = null; this.robber.a.pose = 'up'; this.victim.a.pose = 'stand'; this.place(this.police, this.w.x - 1.5, this.w.z + 0.3); this.police.p.g.position.x -= 5; this.police.p.jump(3); this.police.a.pose = 'stand'; this.g.money(true); this.g.keep(true); this.g.bubble.hide(); this.mark.visible = false; this.on = 'me'; this.talked = true; this.going = -1; this.wait = 0;
    this.g.later(0.7, () => { if (got.trust) sfx.cheer(); this.w.talk2(this.police.a, words, other && how !== 'gave' ? [['You are welcome', () => { this.w.talk2(this.victim.a, 'Thank you! I will tell everybody what you did today.', [], this.name, small); this.going = 4; }]] : [], 'Officer Ray', small); this.going = Math.max(this.going, other && how !== 'gave' ? -1 : 5); });
  }

  tick(dt: number, here: boolean, free: boolean) {
    if (!here) return; const { t, w, robber: r } = this, talk = !this.g.bubble.e.hidden;
    if (t.lost && !this.on && !talk && (this.back -= dt) <= 0) { const n = bringBack(t); this.place(this.police, w.x + 1.4, w.z + 0.4); this.g.money(true); this.g.keep(true); sfx.count(5); w.talk2(this.police.a, `Here ${n === 1 ? 'is your coin' : `are your ${n} coins`} again! We found the thief. You did the right thing.`, [], 'Officer Ray'); this.on = 'me'; this.talked = true; this.going = 5; }
    if (!this.on) {
      if (free && !talk && !document.querySelector('.page') && worthIt(t) && this.g.folk.me.a.walking && (this.calm -= dt) < 0 && Math.random() < dt / 9) this.start(Math.random() < 0.5 ? 'me' : 'other');
      return;
    }
    for (const m of [r, this.police, this.victim]) if (m.a.visible) { m.p.tick(dt); m.a.tick(dt); }
    const face = (m: Man) => { m.p.to(m.x, -0.1, m.z, Math.atan2(w.x - m.x, w.z - m.z)); };
    face(this.police); if (this.victim.a.visible) face(this.victim);
    if (this.going > 0 && !talk && (this.going -= dt * 2) <= 0) { sfx.lift(); this.leave(); this.calm = QUIET; return; }
    if (this.going) { if (this.going < 0 && !talk && (this.wait += dt) > 6) { this.leave(); this.calm = QUIET; } face(r); r.a.walking = false; return; }
    if (this.on === 'other') { this.mark.visible = !this.talked; this.mark.position.set(this.victim.x, 2.5, this.victim.z); r.p.to(r.x, -0.1, r.z, -Math.PI / 2); if (!this.talked && r.p.hop < 0.01 && Math.random() < dt * 2) r.p.jump(2); this.wait += dt; if (!talk && (this.talked || this.wait > 40 || Math.hypot(this.victim.x - w.x, this.victim.z - w.z) > 22)) this.leave(); return; }
    // The thief comes to you. Whoever runs away is safe: nobody can catch a child in this game.
    const d = Math.hypot(w.x - r.x, w.z - r.z); face(r); this.wait += dt;
    if (this.talked) { r.a.walking = false; if (!talk) { this.leave(); sfx.giggle(); } return; }
    if (d > 17 || this.wait > 16) { this.leave(); return; }
    if (this.w.villa.stops(r) && !talk) { this.kept(); return; }
    if (!talk && d < 7 && this.w.patrol.close(r.x, r.z)) { this.seen(); return; }
    if (d > 1.5) { const v = Math.min(d, 4.1 * dt); [r.x, r.z] = step(t, r.x, r.z, ((w.x - r.x) / d) * v, ((w.z - r.z) / d) * v); r.a.walking = true; r.p.to(r.x, -0.1, r.z, r.p.ry); return; }
    r.a.walking = false; r.a.pose = 'hold'; if (!talk) this.thief(has(t, 'lock') ? 'Give me your coins! Oh no, your bag has a lock.' : 'You there! Give me your coins!', this.ways(false), w.bag.guarded ? 'Your puppy barks loudly.' : 'You can always shout, or give it and stay safe.');
  }
}
