// The evening of lights: a story for two, three or four friends. Nobody sees their own lantern, only a friend does. No drawing here.
import type { Note } from './bakery.ts';
import type { Spot2 } from './streets.ts';
import { colour } from './visit.ts';

/** Where a lantern can hide. The first clue is for everybody, the riddle for those who want to think harder. */
export interface Hide { at: Spot2; clue: string; riddle: string }
export const HIDES: Hide[] = [
  { at: [56.4, 3.4], clue: 'It is where you climb up and slide down.', riddle: 'Climb, and you save up energy. Let go, and it turns into speed.' },
  { at: [62.8, 3.6], clue: 'It is where you fly forwards and backwards.', riddle: 'A pendulum for children: however high you go, each trip takes almost the same time.' },
  { at: [70, 3.6], clue: 'It is where every jump goes higher.', riddle: 'The harder you push it down, the higher it pushes you up.' },
  { at: [57, 14.4], clue: 'It is where the floor sings under your feet.', riddle: 'Seven colours lie in a row, and you play them with your shoes.' },
  { at: [52, 24], clue: 'It is where the carrots grow.', riddle: 'Here sunlight, water and air slowly turn into something orange.' },
  { at: [67, 25], clue: 'It is where the sheep live.', riddle: 'They wear your next jumper, and it grows back every year.' },
  { at: [61.4, 21.6], clue: 'It is next to the red barn.', riddle: 'What the summer grows waits here, so that nobody is hungry in winter.' },
  { at: [46.8, 28.8], clue: 'It is where you throw a ball through a ring.', riddle: 'A ring above your head: the ball must go up before it can go through.' },
  { at: [117, 27.4], clue: 'It is by the round lake.', riddle: 'Fresh water all around, but no tide and no way to the sea.' },
  { at: [91, 6], clue: 'It is in front of the school.', riddle: 'Here a mistake is a good thing, because it shows you what comes next.' },
  { at: [33.6, 29.8], clue: 'It is where we play football.', riddle: 'Two gates face each other, and everybody wants to go through the wrong one.' },
];
/** What a child brings to the fire, and how Nana Plum tells it. The second line is for when somebody already brought the same. */
export const GIFTS: { say: string; tale: string; too: string }[] = [
  { say: 'Courage', tale: '{} took the first step into the dark, and the dark was smaller than it looked.', too: '{} was brave, too, and two brave hearts are louder than any wind.' },
  { say: 'A joke', tale: 'Then {} told a joke, and nobody can be afraid while laughing.', too: '{} knew an even sillier joke, and the owl fell off its branch.' },
  { say: 'Patience', tale: '{} looked behind every bush, and then behind every bush again.', too: '{} waited and searched as well, and what you search for slowly is found for good.' },
  { say: 'A good idea', tale: '{} sat down and thought: if I cannot see my own light, I will ask a friend.', too: '{} had an idea, too, and two ideas made a plan.' },
  { say: 'Kindness', tale: '{} took a cold hand and said: come, we go together.', too: '{} was kind, too, so nobody walked alone.' },
  { say: 'A song', tale: '{} hummed a little song, and everybody knew where to go.', too: '{} sang the second voice, and the whole street listened.' },
];
export const MANY = ['', 'one light', 'two lights', 'three lights', 'four lights'] as const;

/** What one child has done. Every iPad only writes about its own child, so two iPads can never disagree for long. */
export interface Part { /** The colours of the friends who were shown their lantern. */ shown: number; found: boolean; sat: boolean; gave: boolean; /** 0 nothing said yet, then the number of the gift. */ word: number; up: boolean }
export const newPart = (): Part => ({ shown: 0, found: false, sat: false, gave: false, word: 0, up: false });
export const pack = (p: Part) => p.shown | (+p.found << 4) | (+p.sat << 5) | (+p.gave << 6) | (p.word << 7) | (+p.up << 10);
export const unpack = (n: number): Part => { const word = (n >> 7) & 7; return { shown: n & 15, found: !!(n & 16), sat: !!(n & 32), gave: !!(n & 64), word: word <= GIFTS.length ? word : 0, up: !!(n & 1024) }; };
/** Nothing that was done is ever undone, even when an older message comes late. */
export const join = (a: Part, b: Part): Part => ({ shown: a.shown | b.shown, found: a.found || b.found, sat: a.sat || b.sat, gave: a.gave || b.gave, word: a.word || b.word, up: a.up || b.up });

/** Every iPad hides the lanterns in the same places, because the one who asks sends one number. */
export function hides(seed: number): Hide[] {
  let s = (seed * 7919 + 17) % 2147483648; const l = [...HIDES]; for (let i = l.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = Math.floor((s / 2147483648) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l.slice(0, 4);
}
export type Phase = 'seek' | 'pass' | 'word' | 'tale' | 'sky';
export class Evening {
  ring: number[]; parts = new Map<number, Part>(); /** Lanterns that a friend showed who had to go home. */ private kept = 0; readonly places: Hide[];
  constructor(ids: number[], seed: number) { this.ring = [...ids].sort((a, b) => a - b); for (const i of this.ring) this.parts.set(i, newPart()); this.places = hides(seed); }
  part(id: number) { return this.parts.get(id) ?? newPart(); }
  hear(id: number, n: number) { if (this.parts.has(id)) this.parts.set(id, join(this.part(id), unpack(n))); }
  /** Somebody goes home: the circle closes, and the next one takes over. */
  leave(id: number) { if (!this.ring.includes(id)) return; this.kept |= this.part(id).shown; this.ring = this.ring.filter((i) => i !== id); this.parts.delete(id); }
  next(id: number) { return this.ring[(this.ring.indexOf(id) + 1) % this.ring.length]; }
  before(id: number) { return this.ring[(this.ring.indexOf(id) - 1 + this.ring.length) % this.ring.length]; }
  hide(id: number) { return this.places[colour(id)]; }
  /** A friend has shown where this one's lantern is. */
  shown(id: number) { return !!((this.kept | this.ring.reduce((s, i) => s | this.part(i).shown, 0)) & (1 << colour(id))); }
  /** Nana Plum lights the first lantern, and then each child the next one. */
  lit(id: number) { const i = this.ring.indexOf(id); return this.phase !== 'seek' && i >= 0 && (i === 0 || this.ring.slice(0, i).every((q) => this.part(q).gave)); }
  /** Who holds the flame and has not given it on yet. */
  get holder() { return this.ring.find((i) => !this.part(i).gave) ?? -1; }
  private all(f: (p: Part) => boolean) { return this.ring.every((i) => f(this.part(i))); }
  get phase(): Phase { return !this.all((p) => p.found && p.sat) ? 'seek' : !this.all((p) => p.gave) ? 'pass' : !this.all((p) => p.word > 0) ? 'word' : !this.all((p) => p.up) ? 'tale' : 'sky'; }
  /** Who still has something to do before it goes on. */
  get waits() { const f = { seek: (p: Part) => p.found && p.sat, pass: (p: Part) => p.gave, word: (p: Part) => p.word > 0, tale: (p: Part) => p.up, sky: () => true }[this.phase]; return this.ring.filter((i) => !f(this.part(i))); }
  /** The tale of this one evening, in the same words on every iPad. */
  tale(name: (id: number) => string): string[] {
    const had = new Set<number>(); return ['Once the wind blew out every light in town, and it thought: now they will all stay at home.',
      ...this.ring.map((i) => { const w = this.part(i).word, g = GIFTS[w - 1] ?? GIFTS[0], too = had.has(w); had.add(w); return (too ? g.too : g.tale).replace('{}', name(i)); }),
      'Nobody could see their own light. That is how it is with people: what shines in you, a friend often sees first.'];
  }
}
export const taleNote = (seconds: number, hints: number, hard: boolean): Note => ({ at: Date.now(), topic: 'Helping each other', theme: 'Who we are', concept: 'Connection', atl: 'Social skills', level: hard ? 2 : 1, tries: 1, hints, seconds: Math.min(1800, seconds) });
