// A small hand in the corner: things a person could do, and should not. There is always a moment to think, and it always has an effect.
import type { Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import type { Person } from './three/person.ts';
import { button, ICON } from './ui.ts';
import { NAMES, type Walk } from './walk.ts';
import type { Loot } from './world/crime.ts';
import { HOSTS } from './world/estate.ts';
import { DOORS, landAt, type Door } from './world/streets.ts';

/** What lies around at every door, what it is worth, and whose it is. */
const LOOT: Partial<Record<Door, [string, number, string]>> = {
  bakery: ['The warm pretzel', 3, 'the bakery'], market: ['The basket of apples', 5, 'the market'], post: ['The parcel', 12, 'somebody who waits for it'], bank: ['The bag of coins', 40, 'the bank, and everybody who saves there'], hall: ['The golden bell', 25, 'the whole town'], school: ['The school laptop', 30, 'the school'], film: ['The film camera', 40, 'the film studio'], music: ['The guitar', 30, 'a young musician'], sport: ['The new ball', 6, 'the sports club'], arena: ['The scarf', 5, 'a football fan'],
  law: ['The police cap', 6, 'Officer Tarek'], fight: ['The black belt', 10, 'the fight school'], beauty: ['The perfume', 9, 'Zuri'], hospital: ['The wheelchair', 40, 'a patient who needs it'], college: ['The microscope', 35, 'the college'], jobs: ['The good pen', 3, 'the job centre'], tower: ['The radio', 25, 'the pilots'], office: ['The secret plans', 30, 'the design office'], fire: ['The fire hose', 25, 'the fire station'], news: ['The bundle of papers', 6, 'the town paper'], hotel: ['The silver tray', 20, 'the Grand hotel'], dine: ['The candle holder', 15, 'Restaurant Luna'],
};
type Chance = { who: { name: string; a: Person; push?: (dx: number, dz: number) => void } | null; loot: Loot | null };
export class Deeds {
  private e = button(ICON.hand, 'A bad idea', () => this.open()); private hush = 0;
  constructor(private g: Play, private w: Walk) { this.e.classList.add('deed'); this.e.hidden = true; g.layer.append(this.e); }
  leave() { this.e.hidden = true; }
  /** Who and what is close enough. */
  private near(): Chance {
    const { w } = this, f = w.friend(), who = f && Math.hypot(f.a.position.x - w.x, f.a.position.z - w.z) < 2.3 ? f : null, p = w.estates.plot, home = w.street.at(); let loot: Loot | null = null;
    if (p && !this.g.t.estate.own.includes(p.id)) loot = { name: 'The silver watering can', worth: 30, from: p.host ? HOSTS[p.host].name : `the owner of ${p.name}` };
    else if (home) loot = { name: 'The garden gnome', worth: 8, from: home.name };
    else { const d = (Object.keys(DOORS) as Door[]).find((q) => q !== 'home' && q !== 'park' && Math.hypot(DOORS[q][0] - w.x, DOORS[q][1] - w.z) < 2.2); if (d) { const l = LOOT[d]; loot = l ? { name: l[0], worth: l[1], from: l[2] } : { name: 'Something from the window', worth: 14, from: NAMES[d] }; } else if (landAt(w.x, w.z) === 'country' && Math.hypot(w.x - 1290, w.z - 449) < 3) loot = { name: 'The basket of eggs', worth: 6, from: 'the farmer' }; }
    if (!loot && who) loot = { name: 'The purse', worth: 10, from: who.name }; return { who, loot };
  }
  tick(here: boolean) {
    const { g, w } = this, ok = here && !g.visiting && g.hooks.thieves() && !!(this.g.t.jobs || this.g.t.met.length) && g.bubble.idle && !w.sits && !w.bag.riding && !w.jail.chased && !w.games.busy && !w.guard.busy && !w.patrol.busy && !w.phone.busy && !['moon', 'station'].includes(landAt(w.x, w.z)), c = ok ? this.near() : null; this.e.hidden = !c || (!c.who && !c.loot);
  }
  private open() {
    const { w, g } = this, c = this.near(), r: [string, () => void][] = [['No. I walk on', () => { g.bubble.hide(); sfx.lift(); }]];
    if (c.loot) { const l = c.loot; r.push([`Take ${l.name[0].toLowerCase()}${l.name.slice(1)}`, () => { w.jail.after = null; w.jail.pocket(l, () => w.think('I put it back. Nobody saw it. But I did.')); }]); } if (c.who) { const q = c.who; r.push([`Push ${q.name}`, () => this.push(q)]); }
    w.talk2(g.folk.me.a, c.who && c.loot?.from === c.who.name ? `${c.who.name} looks the other way. Hm. What is in my head?` : 'Nobody looks at me right now. Hm. What is in my head?', r, '', 'You decide. Everything has an effect.');
  }
  /** One push, no more. The other one is hurt, and that is what the story is about. */
  private push(q: NonNullable<Chance['who']>) {
    const { w, g } = this, dx = q.a.position.x - w.x, dz = q.a.position.z - w.z, d = Math.hypot(dx, dz) || 1, me = g.folk.me; me.a.pose = 'hold'; g.later(0.4, () => { me.a.pose = 'stand'; }); sfx.bounce(); q.push?.((dx / d) * 0.9, (dz / d) * 0.9); q.a.pose = 'up'; g.later(0.7, () => { q.a.pose = 'stand'; }); this.hush++;
    const call = () => { w.jail.after = () => w.talk2(q.a, 'Thank you for coming back. My arm still hurts, but it helps that you say it.', [], q.name); w.jail.steal({ name: 'The push', worth: 20, from: q.name, kind: 'hit' }); };
    w.talk2(q.a, 'Ow! That hurt! Why did you do that? I did nothing to you.', [['I am sorry. Are you okay?', () => { const t = this.g.t; t.trust = Math.max(0, t.trust - 1); t.crime.warn.hit = Math.min(9, t.crime.warn.hit + (this.hush > 1 ? 1 : 0)); g.money(true); g.keep(true); if (t.crime.warn.hit > 2 || this.hush > 2) { w.talk2(q.a, 'You say sorry every time, and then you do it again. I called the police.', [['Oh no', call]], q.name); return; } w.talk2(q.a, 'It hurts a bit. Next time use words when you are angry. Then I can answer you.', [], q.name, '1 less trust'); }], ['It was only fun', () => w.talk2(q.a, 'Fun is when both of us laugh. I do not laugh. I called the police.', [['Oh no', call]], q.name)], ['Run away', () => { g.bubble.hide(); call(); }]], q.name);
  }
}
