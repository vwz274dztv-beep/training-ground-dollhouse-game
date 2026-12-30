// Growing up in a job: practise, try out, do the big show, become known. Also the small tasks behind each career. No drawing here.
import type { Mode, Note } from './bakery.ts';
import { JOBS, onTheWay, STUDY_TIPS, type JobId } from './study.ts';
import { BRAIN_TIPS } from './brain.ts';
import { mix, rank, READY, STEPS, WORK, WORK_STEPS, workRank } from './ranks.ts';
import type { Town } from './town.ts';
export { mix, rank, READY, STEPS, WORK, WORK_STEPS, workRank };

export type Field = 'school' | 'sport' | 'film' | 'music' | 'law' | 'fight';
export const FIELDS: Record<Field, { name: string; ranks: string[]; boss: string; tags: { theme: string; concept: string; atl: string } }> = {
  school: { name: 'School', ranks: ['New pupil', 'Keen learner', 'Class helper', 'Prize pupil', 'Young professor'], boss: 'Ms Finch', tags: { theme: 'How the world works', concept: 'Connection', atl: 'Research skills' } },
  sport: { name: 'Sports club', ranks: ['New player', 'Team player', 'Captain', 'Pro player', 'World star'], boss: 'Coach Dee', tags: { theme: 'Who we are', concept: 'Function', atl: 'Self-management skills' } },
  film: { name: 'Film studio', ranks: ['Extra', 'Actor', 'Lead actor', 'Film star', 'Film legend'], boss: 'Director Noor', tags: { theme: 'How we express ourselves', concept: 'Perspective', atl: 'Communication skills' } },
  music: { name: 'Music hall', ranks: ['Street singer', 'Band member', 'Singer', 'Pop star', 'Rock star'], boss: 'Max', tags: { theme: 'How we express ourselves', concept: 'Form', atl: 'Thinking skills' } },
  law: { name: 'Police station', ranks: ['Helper', 'Officer', 'Detective', 'Captain', 'Chief'], boss: 'Chief Abara', tags: { theme: 'How we organize ourselves', concept: 'Responsibility', atl: 'Thinking skills' } },
  fight: { name: 'Fight school', ranks: ['White belt', 'Yellow belt', 'Green belt', 'Blue belt', 'Black belt'], boss: 'Coach Nia', tags: { theme: 'Who we are', concept: 'Responsibility', atl: 'Self-management skills' } },
};
export const FIELD_IDS = Object.keys(FIELDS) as Field[];
export interface Path { n: number; shows: number; in: boolean; level: number; smooth: number }
export const newPaths = (): Record<Field, Path> => Object.fromEntries(FIELD_IDS.map((f) => [f, { n: 0, shows: 0, in: f === 'school' || f === 'law' || f === 'fight', level: 0, smooth: 0 }])) as Record<Field, Path>;
export const toNext = (n: number) => (rank(n) < 4 ? STEPS[rank(n) + 1] - n : 0);

/** Counts one shift and says what it adds to the wage. */
export function shift(t: Town, place: string) { const was = workRank(t.work[place] ?? 0); t.work[place] = (t.work[place] ?? 0) + 1; const now = workRank(t.work[place]); t.coins += now; return { bonus: now, up: now > was ? WORK[now] : '' }; }

export const KNOWN: [number, string][] = [[0, 'New in town'], [6, 'Known in your street'], [20, 'Town favourite'], [45, 'Famous'], [90, 'World star']];
export const known = (fame: number) => KNOWN.filter(([n]) => fame >= n).at(-1)![1];
export const people = (fame: number) => Math.min(150, 14 + Math.round(fame * 1.5));

/** An honest answer: whoever practised gets in. A no only says what is missing. */
export function audition(t: Town, f: Field): { yes: boolean; more: number } { const p = t.paths[f]; if (p.n >= READY) p.in = true; return { yes: p.in, more: Math.max(0, READY - p.n) }; }
export function practise(t: Town, f: Field) { const p = t.paths[f], was = rank(p.n); p.n++; t.jobs++; if (rank(p.n) > was) t.stars++; return rank(p.n) > was ? FIELDS[f].ranks[rank(p.n)] : ''; }
/** After a show or a case: money, and people who know you or trust you. School makes every job pay a little more. */
export function perform(t: Town, f: Field, big: boolean) {
  const p = t.paths[f], r = rank(p.n), pay = (big ? 10 : 4) + r * 2 + rank(t.paths.school.n), fame = f === 'law' ? 0 : (big ? 8 : 2) + r * 2, trust = f === 'law' ? 1 + r : 0;
  p.shows++; t.fame += fame; t.trust += trust; if (big) t.stars++;
  return { pay, fame, trust, up: practise(t, f) };
}

/** What a child can choose to become. Every dream has a place to grow in. */
export const DREAMS = {
  footballer: { name: 'Footballer', at: 'sport', why: 'I love to run and score.' }, actor: { name: 'Film star', at: 'film', why: 'I love to be somebody else.' }, rockstar: { name: 'Rock star', at: 'music', why: 'I love to be loud!' },
  police: { name: 'Police chief', at: 'law', why: 'I want things to be fair.' }, scientist: { name: 'Scientist', at: 'school', why: 'I always ask why.' }, baker: { name: 'Bakery boss', at: 'bakery', why: 'I love to make things.' }, trader: { name: 'Shop owner', at: 'market', why: 'I am good with money.' },
  boxer: { name: 'Black belt', at: 'fight', why: 'I want to protect others.' }, doctor: { name: JOBS.doctor.name, at: 'doctor', why: JOBS.doctor.why }, vet: { name: JOBS.vet.name, at: 'vet', why: JOBS.vet.why }, coder: { name: JOBS.coder.name, at: 'coder', why: JOBS.coder.why },
  chef: { name: JOBS.chef.name, at: 'chef', why: JOBS.chef.why }, engineer: { name: JOBS.engineer.name, at: 'engineer', why: JOBS.engineer.why }, pilot: { name: JOBS.pilot.name, at: 'pilot', why: JOBS.pilot.why }, firefighter: { name: JOBS.fire.name, at: 'fire', why: JOBS.fire.why }, reporter: { name: JOBS.reporter.name, at: 'reporter', why: JOBS.reporter.why },
} as const satisfies Record<string, { name: string; at: Field | JobId | 'bakery' | 'market'; why: string }>;
export const isJob = (at: string): at is JobId => at in JOBS;
export type Dream = keyof typeof DREAMS;
export const DREAM_IDS = Object.keys(DREAMS) as Dream[];
/** How far the dream is, as steps done out of all steps, and what you are now. */
export function progress(t: Town, d: Dream): { now: string; done: number; all: number; left: number; there: boolean } {
  const at = DREAMS[d].at;
  if (isJob(at)) return onTheWay(t, at);
  if (at === 'bakery' || at === 'market') { const n = t.work[at] ?? 0, r = workRank(n); return { now: WORK[r], done: n, all: WORK_STEPS[3], left: r < 3 ? WORK_STEPS[r + 1] - n : 0, there: r === 3 }; }
  const n = t.paths[at].n; return { now: FIELDS[at].ranks[rank(n)], done: n, all: STEPS[4], left: toNext(n), there: rank(n) === 4 };
}
/** One birthday for every big step. A child can also turn the years forwards or back by hand. */
export function years(t: Town, n = 1) { const from = t.age; t.age = Math.max(8, Math.min(72, t.age + n)); return { from, to: t.age }; }
export const tall = (age: number) => (age < 12 ? 0.88 : age < 16 ? 0.97 : age < 20 ? 1.06 : 1.14);
export const stage = (age: number) => (age < 12 ? 'a child' : age < 20 ? 'a teenager' : age < 40 ? 'a young adult' : age < 60 ? 'a grown-up' : 'a wise old friend');
export const YEARS = ['You practise when others sleep.', 'Some days go wrong. You try again.', 'Old friends call. You find time for them.', 'New children ask how you did it.', 'You teach somebody what you know.'];

// ---- the tasks
export interface Thing { id: string; label: string; colour?: string; look?: Suspect }
export interface Suspect { name: string; style: string; hair: string; top: string; hat: boolean }
export interface Task { field: Field | 'study'; /** For lessons: the tags of the subject. */ tags?: { theme: string; concept: string; atl: string }; /** What is shown first, when it is not simply what is needed. */ show?: string[]; /** Hundredths, shown as a decimal. */ part?: number; topic: string; level: number; line: string; small: string; things: Thing[]; kind: 'order' | 'sum' | 'times' | 'one'; need: string[]; target: number; got: string[]; tries: number; hints: number; pic?: string; end?: string }
type Rand = () => number;
const int = (r: Rand, a: number, b: number) => a + Math.floor(r() * (b - a + 1)), one = <T>(r: Rand, l: readonly T[]) => l[Math.floor(r() * l.length)];
export const NOTES = ['#ff5d5d', '#ff9d2e', '#ffc83d', '#62c76b', '#4fb0f0', '#7b61e0', '#ff7da0'];
const COLOURS: Record<string, string> = { red: '#ff5d5d', yellow: '#ffc83d', blue: '#3b82f6', green: '#3fae7a' }, STYLES: Record<string, string> = { short: 'short hair', long: 'long hair', bun: 'a bun', curly: 'curly hair' };
const HAIRS = ['#2d1b3d', '#a35a2a', '#f0b429', '#4a2c1d'], NAMES = ['Ash', 'Bibi', 'Cosmo', 'Dot', 'Eli', 'Fay', 'Gus', 'Hope'];
export const FEELINGS: Record<string, string> = { happy: '#ffc83d', sad: '#4fb0f0', angry: '#ff5d5d', scared: '#b79bff', proud: '#62c76b', calm: '#8fe0ee' };
const SCENES: [string, string][] = [['You find your lost dog!', 'happy'], ['Your ice cream falls on the ground.', 'sad'], ['Somebody breaks your toy and laughs.', 'angry'], ['You hear a strange noise at night.', 'scared'], ['You swim across the pool for the first time!', 'proud'], ['Your best friend moves away.', 'sad'], ['You lie in the grass and look at the clouds.', 'calm'], ['Somebody pushes in front of you in the line.', 'angry'], ['Your team wins, and you helped.', 'proud'], ['You stand on a very high bridge.', 'scared']];
/** Beginning, problem, turning point, end. */
const STORIES: [string, string[]][] = [
  ['The Lost Key', ['Ana locks the shop', 'The key falls in a drain', 'A child has a magnet', 'The shop opens again']], ['Two Bakers', ['Two bakers are friends', 'Both want the big prize', 'They bake one cake together', 'They share the prize']],
  ['The Quiet Drum', ['Leo loves his drum', 'The neighbour cannot sleep', 'They choose a time to play', 'The neighbour sings along']], ['The Last Bus', ['Rain falls at night', 'The last bus breaks down', 'Strangers push together', 'They wave as old friends']],
  ['The New Face', ['A girl joins the class', 'Nobody talks to her', 'She fixes the class robot', 'Now she has a whole team']], ['The Empty Well', ['A village has one well', 'One summer it is dry', 'They dig a long canal', 'Water runs to every door']],
];
const SMALL: [string, string][] = [['cat', 'CAT'], ['dog', 'DOG'], ['bed', 'BED'], ['rug', 'RUG'], ['ball', 'BALL'], ['lamp', 'LAMP'], ['sofa', 'SOFA'], ['desk', 'DESK'], ['clock', 'CLOCK'], ['table', 'TABLE'], ['chair', 'CHAIR'], ['shelf', 'SHELF']];
const BIG: [string, string][] = [['A path around a planet or a star', 'ORBIT'], ['A mountain that can throw out fire', 'VOLCANO'], ['Everybody has a vote', 'DEMOCRACY'], ['The place where an animal lives', 'HABITAT'], ['The money a town collects for schools and roads', 'TAXES'], ['It pulls everything down to Earth', 'GRAVITY'], ['Water turns into this when it boils', 'STEAM'], ['A judge works here', 'COURT'], ['A smart guess that you can test', 'THEORY'], ['The number under the line in a fraction is the...', 'DENOMINATOR']];

const SAFE: [string, string[]][] = [['Somebody wants your bag.', ['Step back', 'Shout "Stop!"', 'Run to people']], ['A big child pushes you.', ['Stand tall', 'Say "Stop!" loudly', 'Tell a grown-up']], ['Two children fight.', ['Keep away from the fists', 'Call "Stop!"', 'Get a grown-up']]];
const SAFER: [string, string[]][] = [['Somebody grabs your bag and pulls.', ['Let go of the bag', 'Step out of reach', 'Shout for help', 'Run to people', 'Remember how they look']], ['A friend is pushed around at school.', ['Look: is it safe for me?', 'Say loudly "Leave them!"', 'Stand next to your friend', 'Walk away together', 'Tell a teacher']], ['You are so angry that you want to hit.', ['Feel your hot face', 'Breathe out slowly', 'Put your hands down', 'Say what you do not like', 'Look for a fair way']]];
const PADS: [string, string, string][] = [['up', 'Up', '#ff5d5d'], ['left', 'Left', '#4fb0f0'], ['right', 'Right', '#62c76b'], ['low', 'Low', '#ffc83d']];
const FLIP: Record<string, string> = { left: 'right', right: 'left', up: 'up', low: 'low' };
export function makeTask(field: Field, mode: Mode, level: number, r: Rand = Math.random): Task {
  const easy = mode === 'easy', base = { field, level, got: [], tries: 0, hints: 0, target: 0, need: [] as string[], small: '' };
  if (field === 'sport') {
    if (!easy && level < 2) { const target = one(r, level ? [36, 40, 48, 60, 72] : [12, 18, 20, 24, 30]); return { ...base, topic: 'Multiples and factors', kind: 'times', target, line: `Every hit multiplies! Make exactly ${target}.`, small: 'Shoot at the numbers.', things: mix(r, [2, 3, 4, 5, 6, 8]).map((n) => ({ id: `n${n}`, label: String(n) })) }; }
    if (!easy) { const target = 25 * int(r, 5, level > 2 ? 15 : 10); return { ...base, topic: 'Decimals and money', kind: 'sum', target, line: `Make exactly ${(target / 100).toFixed(2)}.`, small: 'Shoot at the numbers. They add up.', things: mix(r, [25, 50, 75, 100, 125, 150]).map((n) => ({ id: `n${n}`, label: (n / 100).toFixed(2) })) }; }
    const target = level ? int(r, 6 + level * 2, 10 + level * 3) : int(r, 4, 7); return { ...base, topic: 'Adding', kind: 'sum', target, line: `Make ${target}!`, small: 'Kick at the numbers. They add up.', things: mix(r, level > 1 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4]).map((n) => ({ id: `n${n}`, label: String(n) })) };
  }
  if (field === 'music') {
    const pads = easy ? 5 : 7, len = (easy ? 3 : 5) + Math.min(level, 2), tune = Array.from({ length: len }, () => `p${int(r, 1, pads)}`), back = !easy && level > 1;
    return { ...base, topic: 'Patterns in music', kind: 'order', need: back ? [...tune].reverse() : tune, line: back ? 'Listen. Now play it backwards!' : 'Listen, then play it back!', small: back ? 'Start with the last note.' : '', things: Array.from({ length: pads }, (_, i) => ({ id: `p${i + 1}`, label: '', colour: NOTES[i] })) };
  }
  if (field === 'film') {
    if (easy) { const [scene, feel] = one(r, SCENES), others = mix(r, Object.keys(FEELINGS).filter((f) => f !== feel)).slice(0, 2 + Math.min(level, 2)); return { ...base, topic: 'Feelings', kind: 'one', need: [feel], line: scene, small: 'How do you look? Choose the face.', things: mix(r, [feel, ...others]).map((f) => ({ id: f, label: f, colour: FEELINGS[f] })) }; }
    const [name, beats] = one(r, STORIES); return { ...base, topic: 'Order of a story', kind: 'order', need: beats.map((_, i) => `b${i}`), line: `The film is called "${name}". Put the scenes in order.`, small: 'Beginning, problem, turning point, end.', things: mix(r, beats.map((b, i) => ({ id: `b${i}`, label: b }))) };
  }
  if (field === 'law') {
    const n = easy ? 3 + Math.min(level, 1) : 5 + Math.min(level, 1), names = mix(r, NAMES), all: Suspect[] = [];
    while (all.length < n) { const s = { name: names[all.length], style: one(r, Object.keys(STYLES)), hair: one(r, HAIRS), top: one(r, Object.keys(COLOURS)), hat: r() < 0.5 }; if (!all.some((q) => q.style === s.style && q.top === s.top && q.hat === s.hat)) all.push(s); }
    const who = int(r, 0, n - 1), it = all[who], left = (test: (s: Suspect) => boolean, l: Suspect[]) => l.filter(test);
    const tops = Object.keys(COLOURS), wrong = (l: string[], v: string) => one(r, l.filter((x) => x !== v));
    const clues: [string, (s: Suspect) => boolean][] = mix(r, easy
      ? [[`a ${it.top} shirt`, (s) => s.top === it.top], [STYLES[it.style], (s) => s.style === it.style], [it.hat ? 'a hat' : 'no hat', (s) => s.hat === it.hat]]
      : (() => { const a = wrong(tops, it.top), b = wrong(tops.filter((x) => x !== a), it.top), c = wrong(Object.keys(STYLES), it.style); return [[`not a ${a} shirt`, (s: Suspect) => s.top !== a], [`not a ${b} shirt`, (s: Suspect) => s.top !== b], [`either ${STYLES[it.style]} or ${STYLES[c]}`, (s: Suspect) => s.style === it.style || s.style === c], [it.hat ? 'a hat' : 'no hat', (s: Suspect) => s.hat === it.hat]] as [string, (s: Suspect) => boolean][]; })());
    const said: string[] = []; let rest = all; for (const [w, f] of clues) { const l = left(f, rest); if (l.length < rest.length) { rest = l; said.push(w); } if (rest.length === 1) break; }
    if (rest.length > 1) { const [w, f]: [string, (s: Suspect) => boolean] = [`a ${it.top} shirt`, (s) => s.top === it.top]; rest = left(f, rest); said.push(w); }
    if (rest.length > 1) said.push(STYLES[it.style], it.hat ? 'a hat' : 'no hat');
    const what = one(r, ['took the red bicycle', 'painted on the school wall', 'took the coins from the fountain', 'broke the bakery window']);
    return { ...base, topic: 'Using clues', kind: 'one', need: [`s${who}`], line: `Somebody ${what}. We know: ${[...new Set(said)].join(', ')}.`, small: 'Who can it be? Be sure before you say a name.', things: all.map((s, i) => ({ id: `s${i}`, label: s.name, colour: COLOURS[s.top], look: s })), end: what };
  }
  if (field === 'fight') {
    if (r() < 0.34) { const [line, steps] = one(r, easy ? SAFE : SAFER), l = steps.map((b, i) => ({ id: `b${i}`, label: b })); let things = mix(r, l); if (things.every((x, i) => x === l[i])) things = [...l.slice(1), l[0]]; return { ...base, topic: 'Staying safe', kind: 'order', need: l.map((x) => x.id), line, small: 'What do you do first? And then?', things }; }
    const show = Array.from({ length: (easy ? 3 : 4) + Math.min(level, 2) }, () => one(r, PADS)[0]), turn = !easy;
    return { ...base, topic: 'Left, right, high, low', kind: 'order', show, need: turn ? show.map((x) => FLIP[x]) : show, line: turn ? 'Coach Nia faces you, so her left is your right. Block her moves!' : 'Watch the moves, then do the same!', small: turn ? 'Up stays up, and low stays low.' : '', things: PADS.map(([id, label, colour]) => ({ id, label, colour })) };
  }
  const [pic, word] = easy ? one(r, SMALL.filter(([, w]) => (level ? w.length > 3 : w.length < 5))) : one(r, BIG.filter(([, w]) => (level > 1 ? w.length > 6 : w.length < 8)));
  const extra = easy ? mix(r, [...'EIOUMNRS'].filter((c) => !word.includes(c))).slice(0, 1 + level) : [];
  return { ...base, topic: easy ? 'Spelling words' : 'Words for big ideas', kind: 'order', need: [...word], line: easy ? 'Can you build this word?' : pic, small: easy ? `It starts with ${word[0]}.` : `${word.length} letters.`, things: mix(r, [...word, ...extra]).map((c, i) => ({ id: `l${i}`, label: c })), ...(easy ? { pic } : {}) };
}
export const value = (k: Task) => k.got.reduce((n, id) => (k.kind === 'times' ? n * Number(id.slice(1)) : n + Number(id.slice(1))), k.kind === 'times' ? 1 : 0);
const show = (k: Task, n: number) => (k.topic === 'Decimals and money' || k.part ? (n / 100).toFixed(2) : String(n));
/** One tap. A wrong one changes nothing and says something useful. */
export function take(k: Task, id: string): { ok: boolean; done: boolean; line: string } {
  const no = (line: string) => { k.tries++; return { ok: false, done: false, line }; }, thing = k.things.find((t) => t.id === id);
  if (!thing) return { ok: false, done: false, line: '' };
  if (k.kind === 'sum' || k.kind === 'times') {
    const n = Number(id.slice(1)), now = value(k), next = k.kind === 'sum' ? now + n : now * n;
    if (k.kind === 'sum' ? next > k.target : k.target % next !== 0) return no(k.kind === 'sum' ? `That makes ${show(k, next)}. Too much! You need ${show(k, k.target - now)} more.` : `${now} times ${n} is ${next}. ${k.target} does not fit in there. You still need times ${k.target / now}.`);
    k.got.push(id); const done = next === k.target; return { ok: true, done, line: done ? `${show(k, next)}! Exactly!` : `${show(k, next)}. ${k.kind === 'sum' ? `${show(k, k.target - next)} more.` : `Now times ${k.target / next}.`}` };
  }
  if (k.kind === 'one') { if (id === k.need[0]) { k.got.push(id); return { ok: true, done: true, line: '' }; } return no(k.field === 'law' ? `${thing.label} does not fit every clue. Look again before we say a name.` : `Hmm, ${thing.label}? Think how it feels inside you.`); }
  const want = k.need[k.got.length], ok = k.field === 'school' ? thing.label === want && !k.got.includes(id) : id === want;
  if (!ok) { if (k.field === 'music' || k.show) k.got = []; return no(k.field === 'music' ? 'Almost! Listen once more.' : k.show ? 'Oops, a soft bump! Look once more.' : k.field !== 'school' ? 'Could that come later? What must happen before it?' : k.got.includes(id) ? 'That one is used already.' : 'Good try. Say the word slowly.'); }
  k.got.push(id); return { ok: true, done: k.got.length === k.need.length, line: '' };
}
/** The thing that helps next. */
export function help(k: Task): string {
  k.hints++;
  if (k.kind === 'sum') { const left = k.target - value(k); return k.things.filter((t) => Number(t.id.slice(1)) <= left).sort((a, b) => Number(b.id.slice(1)) - Number(a.id.slice(1)))[0].id; }
  if (k.kind === 'times') { const left = k.target / value(k); return k.things.filter((t) => left % Number(t.id.slice(1)) === 0).sort((a, b) => Number(b.id.slice(1)) - Number(a.id.slice(1)))[0].id; }
  if (k.kind === 'one') return k.need[0];
  return k.field === 'school' ? k.things.find((t) => t.label === k.need[k.got.length] && !k.got.includes(t.id))!.id : k.need[k.got.length];
}
/** The older child starts one step up in everything, and goes on from there. */
export const harder = (mode: Mode, level: number) => (mode === 'tricky' ? Math.min(3, level + 1) : level);
export const noteOf = (k: Task, seconds: number): Note => ({ at: Date.now(), topic: k.topic, level: k.level, ...(k.tags ?? FIELDS[k.field as Field].tags), tries: k.tries, hints: k.hints, seconds });
export function adjustPath(p: Pick<Path, 'level' | 'smooth'>, k: Task) { if (k.tries >= 3 || k.hints >= 3) { p.level = Math.max(0, p.level - 1); p.smooth = 0; } else if (!k.tries && !k.hints && ++p.smooth >= 2) { p.level = Math.min(3, p.level + 1); p.smooth = 0; } }
export const CAREER_TIPS: Record<string, string> = {
  ...STUDY_TIPS, ...BRAIN_TIPS, 'Comparing offers': 'Compare two phone plans or two ice cream deals: which one is really better, and why?', 'Planning with numbers': 'Plan a picnic for five: how many rolls, how much water, and who carries what?',
  'Patterns in music': 'Clap a short rhythm and let your child clap it back, then swap.', Feelings: 'Pause a film and ask: how does this person feel, and how can you see it?', 'Order of a story': 'Tell a bedtime story in the wrong order and let your child repair it.',
  'Using clues': 'Play "Who am I thinking of?" in the family, with one clue at a time.', 'Spelling words': 'Build three words from the fridge or the kitchen with paper letters.', 'Words for big ideas': 'Pick one word from the news at dinner and explain it together.',
};
