// A town that lives by itself: small things that happen in the street, and cases to solve with your head. No clock runs, and nothing is lost. No drawing here.
import type { Mode, Note } from './bakery.ts';
import { DOORS, type Door, type Spot2 } from './streets.ts';
import type { Town } from './town.ts';

export interface Alive { helped: number; seen: string[]; cases: number; open: { seed: number; step: number; tries: number } | null }
export const newAlive = (): Alive => ({ helped: 0, seen: [], cases: 0, open: null });

// ---- in the street
/** gather: pick up what lies around. chase: catch what runs. bring: walk somebody to a door. witness: look closely, and remember. map: show the way. talk: decide. */
export type How = 'gather' | 'chase' | 'bring' | 'witness' | 'map' | 'talk';
export interface Scene { how: How; who: string; look: [skin: string, hair: string, style: string, top: string, form: 'm' | 'f']; call: string; say: string; thanks: string; thing?: string; picks?: [label: string, reply: string, good: 0 | 1 | 2][] }
/** good: 0 it made things worse, 1 fine, 2 really helped. */
export const SCENES: Record<string, Scene> = {
  apples: { how: 'gather', who: 'Mrs. Lind', look: ['#f0c39a', '#b9b4c4', 'bun', '#e4603f', 'f'], call: 'Help pick them up', say: 'My bag! The apples roll all over the street!', thanks: 'Not one is missing! Take the biggest one, it is still warm from the sun.', thing: 'apple' },
  papers: { how: 'gather', who: 'Emil', look: ['#c98a5b', '#1d1512', 'short', '#3b82f6', 'm'], call: 'Catch the papers', say: 'The wind took my whole homework! Six weeks of work!', thanks: 'Page one, two, three... all there! You saved six weeks of my life.', thing: 'paper' },
  dog: { how: 'chase', who: 'Yuna', look: ['#f7d3b0', '#1d1512', 'long', '#ff9dbb', 'f'], call: 'I get your dog!', say: 'Biscuit, stop! The lead slipped out of my hand!', thanks: 'Biscuit! Do not do that again. Look, somebody likes you.' },
  bag: { how: 'witness', who: 'Mr. Aziz', look: ['#a86b43', '#cfcad8', 'short', '#5a7d9a', 'm'], call: 'What happened?', say: 'My bag! Somebody ran away with it, right past you!', thanks: 'They found my bag, because you looked closely. All my photos were in it.' },
  tourist: { how: 'map', who: 'Freja', look: ['#f7d3b0', '#e0b050', 'braids', '#ffd84d', 'f'], call: 'Are you lost?', say: 'Excuse me! My map is upside down, or I am.', thanks: 'Of course, now I see it! Your town has the kindest guides.' },
  heavy: { how: 'bring', who: 'Old Mr. Kowal', look: ['#e0a272', '#e8e4ee', 'short', '#7a5236', 'm'], call: 'Can I carry that?', say: 'This box gets heavier with every step. Or I get older.', thanks: 'Do you know what is in it? Letters from my wife, fifty years of them. Thank you.' },
  engine: { how: 'talk', who: 'Rosalie', look: ['#643a24', '#1d1512', 'curls', '#ffb347', 'f'], call: 'Look at the engine', say: 'It only says click. The lamps stay dark, and the radio too. What could it be?', thanks: '', picks: [['The battery is empty', 'Lamps, radio and starter all need electricity! We push, it coughs, it runs. You think like an engineer!', 2], ['A tyre is flat', 'I kick the tyre. Nicely round. And a tyre does not make the lamps dark...', 0], ['No petrol', 'The tank is full. And the lamps do not drink petrol...', 0]] },
  busker: { how: 'talk', who: 'Teo', look: ['#8a5636', '#2d1b3d', 'curls', '#7b61e0', 'm'], call: 'Listen to the music', say: 'I wrote this song last night. You are the first one who stops.', thanks: '', picks: [['Clap to the beat', 'Two people stop, then five. "You brought me a whole audience!"', 2], ['Say what I like about it', '"The quiet part in the middle? Nobody ever noticed that." Teo writes your words down.', 2], ['Walk on', 'Teo plays on, a little more quietly.', 1]] },
  kite: { how: 'talk', who: 'Pia', look: ['#f0c39a', '#c25b2d', 'bob', '#62c76b', 'f'], call: 'Look at the tree', say: 'My kite is in the top of the tree, and the branches are thin!', thanks: '', picks: [['Ask the fire station', 'A ladder, one minute, one kite. "Good that nobody climbed up there!"', 2], ['Climb up myself', 'Crack! The branch breaks, and I land on my bottom in the bush. The kite is still up there, and it laughs...', 0], ['Throw a stone', 'The stone comes down again. Next to a window. That was close...', 0]] },
  shoes: { how: 'talk', who: 'Noor', look: ['#c98a5b', '#1d1512', 'bob', '#8fe0ee', 'f'], call: 'What is going on?', say: 'Those two laugh at my shoes. They were my brother\'s.', thanks: '', picks: [['I stand next to you', 'You say nothing at all. You only stand there. The two look at their feet and go. Noor breathes out.', 2], ['I say: that is enough', '"We were only joking." "Then why does nobody laugh?" It gets quiet. Noor smiles for the first time.', 2], ['Laugh a little, too', 'Now three people laugh, and one does not. It feels wrong right away...', 0]] },
};
export const SCENE_IDS = Object.keys(SCENES);
/** What has not happened yet comes first. */
export function next(t: Town, r: () => number = Math.random): string { const l = SCENE_IDS.filter((x) => !t.alive.seen.includes(x)), all = l.length ? l : SCENE_IDS.filter((x) => x !== t.alive.seen.at(-1)); return all[Math.floor(r() * all.length) % all.length]; }
/** Somebody was helped: a star, trust, and one police warning less. */
export function helped(t: Town, id: string): { warning: boolean } { const a = t.alive, w = t.crime.warn; a.helped++; a.seen = [...a.seen.filter((x) => x !== id), id].slice(-SCENE_IDS.length); t.stars++; if (a.helped % 2 === 0) t.trust++; const k = w.enter >= w.hit ? 'enter' : 'hit', warning = w[k] > 0; if (warning) w[k]--; return { warning }; }

/** Who ran past with the bag: three things to remember. */
export const RUN = { top: { red: '#e2466e', yellow: '#ffc83d', green: '#3fae7a' }, hat: { 'a cap': 'cap', 'a chef hat': 'chef', 'no hat': '' }, way: { left: -1, right: 1 } } as const;
export interface Runner { top: keyof typeof RUN.top; hat: keyof typeof RUN.hat; way: keyof typeof RUN.way }
export function runner(r: () => number = Math.random): Runner { const one = <K extends string>(o: Record<K, unknown>) => { const l = Object.keys(o) as K[]; return l[Math.floor(r() * l.length) % l.length]; }; return { top: one(RUN.top), hat: one(RUN.hat), way: one(RUN.way) }; }
export const asked = (mode: Mode): (keyof Runner)[] => (mode === 'easy' ? ['top', 'way'] : ['top', 'hat', 'way']);
export const ASK: Record<keyof Runner, string> = { top: 'What colour was the shirt?', hat: 'What was on the head?', way: 'Which way did they run?' };

/** The four directions, seen on a map where north is up. */
export type Dir = 'north' | 'south' | 'east' | 'west';
export function heading([x, z]: Spot2, [a, b]: Spot2): Dir { const dx = a - x, dz = b - z; return Math.abs(dx) >= Math.abs(dz) ? (dx > 0 ? 'east' : 'west') : dz < 0 ? 'north' : 'south'; }
/** A door that lies clearly in one direction. */
export function aim(from: Spot2, doors: Door[], r: () => number = Math.random): Door | null { const l = doors.filter((d) => { const dx = Math.abs(DOORS[d][0] - from[0]), dz = Math.abs(DOORS[d][1] - from[1]), big = Math.max(dx, dz); return big > 9 && big < 75 && Math.min(dx, dz) < big * 0.6; }); return l.length ? l[Math.floor(r() * l.length) % l.length] : null; }

// ---- cases
export interface Suspect { name: string; work: string; wheels: 'bike' | 'foot'; hand: 'paint' | 'flour'; shirt: 'red' | 'blue' }
export interface Case { title: string; who: string; lost: string; scenes: { door: Door; clue: string }[]; suspects: Suspect[]; guilty: number; why: string }
const PEOPLE = ['Anton', 'Billie', 'Cosmo', 'Dalia', 'Edda', 'Fritz', 'Gita', 'Hugo'], WORK = ['sells flowers', 'repairs clocks', 'plays the horn', 'bakes at night', 'paints signs', 'drives the bus', 'reads the news', 'builds kites'];
const CASES: { title: string; who: string; lost: string; doors: [Door, Door, Door]; why: string }[] = [
  { title: 'The silent trumpet', who: 'Maestro Lupo', lost: 'My golden trumpet is gone, and the concert is tonight!', doors: ['hall', 'market', 'bakery'], why: 'I wanted to surprise my father. He played this trumpet when he was young. I should have asked. I only wanted to hear him play once more.' },
  { title: 'The empty glass box', who: 'Dr. Finch', lost: 'The oldest coin of our town was in here. Now there is only air!', doors: ['bank', 'post', 'market'], why: 'I collect old coins, and I wanted to hold it for one night. Then I was afraid to bring it back. It is good that you came.' },
  { title: 'The cake with no top', who: 'Pim', lost: 'Three floors of wedding cake, and this morning the top floor is missing!', doors: ['bakery', 'post', 'hall'], why: 'My little sister has her birthday today, and there was no money for a cake. I was ashamed to say it.' },
  { title: 'The bell that did not ring', who: 'Mayor Osei', lost: 'Nobody woke up on time today. Somebody took the town bell!', doors: ['hall', 'bank', 'post'], why: 'I work at night, and the bell wakes me every morning at seven. I have not slept for weeks. Nobody ever asked me.' },
];
/** The same number always gives the same case, so a case can wait until tomorrow. */
function dice(seed: number) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const mix = <T>(l: T[], r: () => number) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const fits = (s: Suspect, g: Suspect, i: number) => (i === 0 ? s.wheels === g.wheels : i === 1 ? s.hand === g.hand : s.shirt === g.shirt);
export function theCase(seed: number, mode: Mode): Case {
  const r = dice(seed + 7), c = CASES[seed % CASES.length], all = mix([0, 1, 2, 3, 4, 5, 6, 7], r), n = mode === 'easy' ? 3 : 6, names = mix(PEOPLE, r), work = mix(WORK, r), easy = mode === 'easy';
  const suspects = all.slice(0, n).map((b, i): Suspect => ({ name: names[i], work: work[i], wheels: b & 1 ? 'bike' : 'foot', hand: b & 2 ? 'paint' : 'flour', shirt: b & 4 ? 'red' : 'blue' })), guilty = Math.floor(r() * n), g = suspects[guilty];
  const clue = [
    g.wheels === 'bike' ? (easy ? 'Here are the tracks of a bike.' : 'One thin line in the mud, and no footprints next to it.') : easy ? 'Here are footprints. Nobody came by bike.' : 'The gate is so narrow that nothing with wheels fits through it.',
    g.hand === 'paint' ? (easy ? 'There is wet paint on the door handle.' : 'The door handle sticks, and it smells of turpentine.') : easy ? 'There is white flour on the door handle.' : 'White dust on the handle. It does not smell, and with water it turns into glue.',
    g.shirt === 'red' ? (easy ? 'A red thread hangs on a nail.' : 'A thread on a nail. It has the colour that also means stop.') : easy ? 'A blue thread hangs on a nail.' : 'A thread on a nail. It is neither red nor green nor yellow. Take one look at the sky.',
  ];
  return { title: c.title, who: c.who, lost: c.lost, scenes: c.doors.map((door, i) => ({ door, clue: clue[i] })), suspects, guilty, why: c.why };
}
/** Wrong is no end: it says which clue does not fit. */
export function accuse(c: Case, i: number): { ok: boolean; clue: number } { const clue = [0, 1, 2].findIndex((k) => !fits(c.suspects[i], c.suspects[c.guilty], k)); return { ok: i === c.guilty, clue }; }
export function begin(t: Town) { return (t.alive.open ??= { seed: t.alive.cases, step: 0, tries: 1 }); }
/** Solved. Talking brings more trust, the police bring more fame. */
export function close(t: Town, how: 'talk' | 'police') { const a = t.alive; if (!a.open) return null; a.open = null; a.cases++; t.coins += 6; t.stars++; if (how === 'talk') t.trust += 2; else t.fame += 2; const w = t.crime.warn; if (w.enter) w.enter--; else if (w.hit) w.hit--; return { coins: 6, how }; }

const TAG = { witness: ['Looking and remembering', 'Who we are', 'Responsibility', 'Research skills'], map: ['Directions on a map', 'Where we are in place and time', 'Connection', 'Thinking skills'], case: ['Using clues', 'How we organize ourselves', 'Causation', 'Thinking skills'] } as const;
export const aliveNote = (k: keyof typeof TAG, tries: number, seconds: number, mode: Mode): Note => ({ at: Date.now(), topic: TAG[k][0], theme: TAG[k][1], concept: TAG[k][2], atl: TAG[k][3], level: mode === 'easy' ? 0 : 2, tries, hints: 0, seconds });
export function mendAlive(s: Partial<Alive> | undefined): Alive {
  const n = (x: unknown) => Math.min(1e6, Math.max(0, Math.round(Number(x) || 0))), o = s?.open; return { helped: n(s?.helped), seen: Array.isArray(s?.seen) ? s.seen.filter((x) => typeof x === 'string' && x in SCENES).slice(-SCENE_IDS.length) : [], cases: n(s?.cases), open: o && typeof o === 'object' ? { seed: n(o.seed), step: Math.min(3, n(o.step)), tries: Math.max(1, n(o.tries)) } : null };
}
