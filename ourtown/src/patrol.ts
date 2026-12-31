// The police of Our Town: officers on their round, patrol cars in the streets, and a patrol you can join. Friendly, calm, and there to help.
import { Group } from 'three';
import { Puppet, type Play } from './play.ts';
import { sfx, siren } from './sound/sound.ts';
import { sign } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import type { Walk } from './walk.ts';
import { landAt, near, step, type Land, type Spot2 } from './world/streets.ts';

interface Cop { id: string; name: string; land: Land; round: Spot2[]; at: number; a: Person; p: Puppet; x: number; z: number }
const base: Dress = { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#3a55b8', legs: '#1d2350', hat: 'police' };
const TEAM: { id: string; name: string; land: Land; d: Dress; round: Spot2[] }[] = [
  { id: 'dana', name: 'Officer Dana', land: 'town', d: { ...base, skin: '#f0c39a', hair: '#a35a2a', style: 'bun', form: 'f' }, round: [[8, 9.6], [44, 9.6], [80, 9.6], [112, 9.6], [80, 5.4], [30, 5.4]] }, { id: 'ibo', name: 'Officer Ibo', land: 'city', d: { ...base, skin: '#643a24', form: 'm' }, round: [[100, 423.6], [140, 423.6], [186, 423.6], [214, 423.6], [160, 419.8], [112, 419.8]] }, { id: 'mei', name: 'Officer Mei', land: 'country', d: { ...base, skin: '#f7d3b0', hair: '#1d1512', style: 'bob', form: 'f' }, round: [[1338, 463], [1394, 463], [1428, 463], [1428, 446], [1372, 446], [1338, 446]] },
];
/** What can happen on a round, and what a good officer does. */
const CASES: { say: string; who: string; d: Dress; right: string; wrong: [string, string]; then: string; hint: string }[] = [
  { who: 'Little Ben', d: { skin: '#f0c39a', hair: '#e0b050', style: 'short', top: '#ffd84d', legs: '#3a55b8' }, say: 'I cannot see my dad any more!', right: 'Stay here and call him', wrong: ['Go home alone', 'Run and look'], then: 'Dad! Over there! Thank you, officer!', hint: 'Somebody who is lost stays where he is. Then the others find him.' },
  { who: 'Lena', d: { skin: '#a86b43', hair: '#1d1512', style: 'long', form: 'f', top: '#62c76b', legs: '#2d2350' }, say: 'My bike has no light, and it gets dark soon.', right: 'Push it on the pavement', wrong: ['Ride very fast', 'Ride without looking'], then: 'I will buy a light tomorrow. Safe is safe!', hint: 'With no light, no car sees you. Better on foot today.' },
  { who: 'Mr. Horn', d: { skin: '#e0a272', hair: '#cfcad8', style: 'short', form: 'm', top: '#ff7a59', legs: '#2d2350' }, say: 'I parked in front of the fire station. Only for a minute!', right: 'Please move it now', wrong: ['One minute is fine', 'Shout at him'], then: 'You are right. A minute is long when it burns.', hint: 'The fire engine must get out at once. Say it, and say it politely.' },
  { who: 'Two friends', d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'curls', top: '#7b61e0', legs: '#2d2350' }, say: 'It is my ball! No, mine!', right: 'Listen to both of them', wrong: ['Take the ball away', 'The louder one is right'], then: 'We bought it together. We forgot! Do you want to play?', hint: 'There are always two sides. Hear both first.' },
  { who: 'Mrs. Pohl', d: { skin: '#f7d3b0', hair: '#e8e4ee', style: 'bun', form: 'f', top: '#b79bff', legs: '#5a4a6a' }, say: 'Somebody on the phone wants the number of my bank card.', right: 'Never tell it. Hang up', wrong: ['Tell him half of it', 'Ask him to visit'], then: 'So it was a trick! I will tell all my friends.', hint: 'No real bank asks for that on the phone.' },
  { who: 'Aya', d: { skin: '#8a5636', hair: '#1d1512', style: 'braids', form: 'f', top: '#ff9dbb', legs: '#3a55b8' }, say: 'I found a wallet full of money!', right: 'Bring it to the owner', wrong: ['Share it', 'Leave it there'], then: 'There is a name inside. We make somebody very happy today.', hint: 'Somebody is looking for it right now.' },
];
export class Patrol {
  group = new Group(); private cops: Cop[] = TEAM.map((q) => { const a = new Person(q.d); a.visible = false; return { id: q.id, name: q.name, land: q.land, round: q.round, at: 1, a, p: new Puppet(a), x: q.round[0][0], z: q.round[0][1] }; });
  /** The tests call the officers only when they need them. */
  off = location.hash === '#test';
  private on: { a: Person; n: number; done: number; c: number; x: number; z: number; talked: boolean } | null = null; private other = new Person(CASES[0].d); private mark = new Group(); private clock = 0; private asked = 0;
  constructor(private g: Play, private w: Walk) { this.mark.add(sign('!', 0.42, 0.5, '#3a55b8', '#ffffff')); this.group.add(this.other, this.mark, ...this.cops.map((c) => c.a)); this.other.visible = this.mark.visible = false; }
  private get here() { return landAt(this.w.x, this.w.z); }
  get busy() { return !!this.on; }
  /** An officer who is close enough to help at once. */
  close(x: number, z: number) { return !this.off && this.cops.some((c) => c.land === landAt(x, z) && Math.hypot(c.x - x, c.z - z) < 13); }
  action() {
    const { w } = this; if (w.bag.driving) return null; if (this.on && !this.on.talked && Math.hypot(this.on.x - w.x, this.on.z - w.z) < 2.3) return { name: 'Can I help?', f: () => this.help() };
    const c = !this.off && this.cops.find((q) => q.land === this.here && Math.hypot(q.x - w.x, q.z - w.z) < 1.9); return c && !this.on ? { name: `Talk to ${c.name}`, f: () => this.officer(c.a, c.name) } : null;
  }
  officer(a: Person, name: string) {
    const TIPS = ['Know your address and a phone number by heart. That is better than any alarm.', 'At night wear something bright. A driver sees it five times earlier.', 'If you feel strange about somebody, trust that feeling, and go where people are.', 'A helmet protects your head, but only when it is closed.', 'We drive around so that people see us. Then many bad ideas never start.'];
    this.w.talk2(a, 'Good day! Everything is quiet here, and I would like it to stay so. Can I help you?', [['Can I come on patrol?', () => this.start(a)], ['Give me a tip', () => this.w.talk2(a, TIPS[this.asked++ % TIPS.length], [], name)], ['No, thank you', () => this.w.talk2(a, 'Then have a nice day. I am always here on my round.', [], name)]], name);
  }
  start(a: Person) { this.on = { a, n: 0, done: 0, c: Math.floor(Math.random() * CASES.length), x: 0, z: 0, talked: false }; siren(); this.next(); this.w.talk2(a, 'Three people need us. Here is your badge for today! Look for the blue sign, and go there first. I trust your head.', [], 'On patrol'); }
  private next() { const o = this.on!, t = this.g.t, a = Math.random() * 6.28, r = 7 + Math.random() * 4, [x, z] = near(t, this.w.x + Math.sin(a) * r, this.w.z + Math.cos(a) * r * 0.5); o.c = (o.c + 1) % CASES.length; o.x = x; o.z = z; o.talked = false; this.other.removeFromParent(); this.other = new Person(CASES[o.c].d); this.group.add(this.other); this.other.position.set(x, -0.1, z); this.other.visible = this.mark.visible = true; }
  private help(small = '') {
    const o = this.on!, q = CASES[o.c], l = [q.right, ...q.wrong], w = this.w; const order = [0, 1, 2].sort((a, b) => ((a * 5 + o.c) % 3) - ((b * 5 + o.c) % 3));
    w.talk2(this.other, q.say, order.map((i): [string, () => void] => [l[i], () => { if (i) { sfx.giggle(); this.help(q.hint); return; } o.talked = true; o.done++; this.mark.visible = false; this.other.pose = 'wave'; sfx.count(o.done * 2); w.talk2(this.other, q.then, [], q.who, `${o.done} of 3`); this.g.later(3.2, () => { if (this.on !== o) return; this.other.visible = false; if (o.done < 3) { this.next(); return; } this.on = null; const t = this.g.t; t.coins += 5; t.trust++; this.g.money(true); this.g.keep(true); sfx.cheer(); w.talk2(o.a, 'Three people sleep better tonight, because you listened first. 5 coins are your pay, and the badge is yours for today.', [], 'On patrol', '1 more trust'); }); }]), q.who, small);
  }
  tick(dt: number, here: boolean) {
    this.clock += dt; const { w } = this, t = this.g.t, land = this.here;
    for (const c of this.cops) { c.a.visible = here && c.land === land && !this.off; if (!c.a.visible) continue; const d = Math.hypot(c.x - w.x, c.z - w.z), wait = d < 2.4 && !w.bag.driving; if (wait) { c.a.walking = false; c.p.ry = Math.atan2(w.x - c.x, w.z - c.z); } else { const [x, z] = c.round[c.at], q = Math.hypot(x - c.x, z - c.z); if (q < 0.4) c.at = (c.at + 1) % c.round.length; else { const v = Math.min(q, 1.45 * dt), [a, b] = step(t, c.x, c.z, ((x - c.x) / q) * v, ((z - c.z) / q) * v); if (Math.hypot(a - c.x, b - c.z) < v * 0.3) c.at = (c.at + 1) % c.round.length; c.x = a; c.z = b; c.a.walking = true; c.p.ry = Math.atan2(x - c.x, z - c.z); } } c.p.to(c.x, -0.1, c.z, c.p.ry); c.p.tick(dt); c.a.tick(dt); }
    if (this.on) { if (!here || Math.hypot(this.on.x - w.x, this.on.z - w.z) > 60) { this.leave(); return; } this.mark.position.set(this.on.x, 2.4 + Math.sin(this.clock * 3) * 0.1, this.on.z); this.other.rotation.y = Math.atan2(w.x - this.on.x, w.z - this.on.z); this.other.tick(dt); }
  }
  leave() { this.on = null; this.other.visible = this.mark.visible = false; }
  where() { const c = this.cops.find((q) => q.land === this.here); return this.on ? { x: this.on.x, z: this.on.z, done: this.on.done } : c ? { x: c.x, z: c.z, done: -1 } : null; }
}
