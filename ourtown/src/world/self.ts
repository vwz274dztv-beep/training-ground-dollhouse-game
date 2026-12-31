// Knowing yourself: what the play notes say about strengths, what to learn next, and what the child thinks about themself.
import { DREAMS, FIELDS, type Dream, type Field } from './career.ts';
import type { Note } from './bakery.ts';
import { ENOUGH, judge, type Felt, type State } from './report.ts';
import { rank } from './ranks.ts';
import { LESSONS, SUBJECT_IDS, SUBJECTS, type SubjectId } from './study.ts';
import type { Town } from './town.ts';

export type AreaId = 'number' | 'money' | 'word' | 'plan' | 'measure' | 'care' | 'art' | 'safe';
export type Go = 'bakery' | 'market' | 'post' | 'school' | 'college' | 'music' | 'film' | 'sport' | 'law' | 'park' | 'fight';
interface Area { name: string; colour: string; topics: string[]; /** Said when it goes well. */ good: string; /** How to grow, in one small step. */ grow: string; go: Go; place: string; subject?: SubjectId; dreams: Dream[] }
export const AREAS: Record<AreaId, Area> = {
  number: { name: 'Numbers', colour: '#4fb0f0', topics: ['Counting', 'Number bonds', 'Tens and ones', 'Adding', 'Taking away', 'Multiples and factors', 'Fractions of a number', 'Fractions, decimals and per cent', 'Ratio and per cent', 'Fractions and per cent', 'Order of operations', 'Negative numbers', 'Averages', 'Finding x', 'Patterns in numbers'], good: 'You see how numbers fit together.', grow: 'Go slowly and touch each thing as you count.', go: 'bakery', place: 'the bakery', dreams: ['scientist', 'engineer'] },
  money: { name: 'Money', colour: '#ffc83d', topics: ['Counting money', 'Giving change', 'Adding and giving change', 'Per cent of a price', 'Price for one, price for many', 'Decimals and money', 'Comparing offers'], good: 'You know what things cost.', grow: 'Start with the biggest coin, then fill up.', go: 'market', place: 'the market', dreams: ['trader', 'baker'] },
  word: { name: 'Words and stories', colour: '#ff7da0', topics: ['Spelling words', 'Words for big ideas', 'Building sentences', 'Building a news story', 'Order of a story'], good: 'You find the right words.', grow: 'Say it aloud first, then build it.', go: 'school', place: 'the school', subject: 'news', dreams: ['reporter', 'scientist'] },
  plan: { name: 'Thinking in steps', colour: '#7b61e0', topics: ['Steps of a program', 'Loops', 'Using clues', 'Places and times', 'Directions on a map', 'Looking and remembering', 'Planning a journey', 'Steps of a recipe', 'Steps of building', 'Counting ways', 'Planning with numbers', 'Our world'], good: 'You think first, and then you do.', grow: 'Ask yourself: what must come first?', go: 'college', place: 'the college', subject: 'code', dreams: ['coder', 'police', 'pilot'] },
  measure: { name: 'Measuring and making', colour: '#ff9d2e', topics: ['Weight in grams and kilograms', 'Measuring lengths', 'Weighing for a recipe', 'Litres and metres', 'Measuring medicine', 'Food for animals', 'Angles', 'Area and volume', 'Speed and time'], good: 'You measure well, so things fit.', grow: 'Guess first, then measure and look.', go: 'post', place: 'the post office', subject: 'build', dreams: ['engineer', 'chef'] },
  care: { name: 'Caring and feelings', colour: '#e2466e', topics: ['Feelings', 'Playing as a team', 'First aid steps', 'Caring for animals', 'Caring for shared places', 'Nature science', 'Space science'], good: 'You notice how others feel.', grow: 'Look at the face and ask: how would I feel?', go: 'college', place: 'the college', subject: 'health', dreams: ['doctor', 'vet'] },
  art: { name: 'Music and rhythm', colour: '#1fae9b', topics: ['Patterns in music'], good: 'You hear what comes next.', grow: 'Clap the pattern before you play it.', go: 'music', place: 'the music hall', dreams: ['rockstar', 'actor'] },
  safe: { name: 'Moving and staying safe', colour: '#62c76b', topics: ['Left, right, high, low', 'Staying safe', 'Steps to stay safe'], good: 'Your body and your head work together.', grow: 'Watch first, breathe, then move.', go: 'fight', place: 'the fight school', dreams: ['boxer', 'firefighter'] },
};
export const AREA_IDS = Object.keys(AREAS) as AreaId[];
export const areaOf = (topic: string) => AREA_IDS.find((a) => AREAS[a].topics.includes(topic)) ?? null;
export interface Side { id: AreaId; times: number; state: State; /** The first five tasks and the last five, as slips for each task. */ then: number | null; now: number | null }
const slips = (l: Note[]) => l.reduce((n, p) => n + (p.tries + p.hints) / Math.max(1, Number(p.parts) || 1), 0) / l.length;
export function sides(notes: Note[], felt: Felt[]): Side[] {
  return AREA_IDS.map((id) => {
    const list = notes.filter((n) => areaOf(n.topic) === id), said = felt.filter((f) => f.topics.some((x) => areaOf(x) === id)), two = list.length >= ENOUGH * 2;
    return { id, times: list.length, state: list.length ? judge(list, said).state : 'early', then: two ? slips(list.slice(0, ENOUGH)) : null, now: two ? slips(list.slice(-ENOUGH)) : null };
  });
}
/** True when far fewer slips happen than at the start. */
export const grew = (s: Side) => s.then !== null && s.now !== null && s.then - s.now >= 0.5;
export const WORDS: Record<State, string> = { early: 'Not enough played yet', well: 'You are good at this', steady: 'You are growing', help: 'Worth more practice' };
export interface Next { id: AreaId; why: string; go: Go; place: string; subject?: SubjectId }
/** Up to three things to learn next: first what is hard, then what the dream needs, then something new. */
export function nexts(t: Town, all: Side[]): Next[] {
  const out: Next[] = [], add = (s: Side | undefined, why: string) => { if (s && out.length < 3 && !out.some((x) => x.id === s.id)) { const a = AREAS[s.id]; out.push({ id: s.id, why, go: a.go, place: a.place, subject: a.subject }); } };
  for (const s of all.filter((x) => x.state === 'help')) add(s, `This is hard now, and that is okay. ${AREAS[s.id].grow}`);
  if (t.dream) for (const s of all) if (AREAS[s.id].dreams.includes(t.dream) && s.state !== 'well') add(s, `Your dream needs this: ${DREAMS[t.dream].name.toLowerCase()}.`);
  for (const s of [...all].sort((a, b) => a.times - b.times)) if (s.state === 'early') add(s, s.times ? `Only ${s.times} played. ${ENOUGH - s.times} more and I can tell you about it.` : 'You have not tried this yet. Maybe you will love it.');
  for (const s of all.filter((x) => x.state === 'steady')) add(s, AREAS[s.id].grow);
  return out;
}

// ---- what the child says. There is no right answer, and every answer can change.
interface Ask { ask: string; options: { say: string; me: string; dreams: Dream[] }[] }
export const ASKS: Record<string, Ask> = {
  joy: { ask: 'When do you forget the time?', options: [{ say: 'When I make things', me: 'You love to make things.', dreams: ['engineer', 'chef', 'baker'] }, { say: 'When I move', me: 'You love to move.', dreams: ['footballer', 'boxer'] }, { say: 'When I am on a stage', me: 'You love to show what you can do.', dreams: ['actor', 'rockstar'] }, { say: 'When I find things out', me: 'You love to find things out.', dreams: ['scientist', 'coder'] }] },
  hard: { ask: 'Something is very hard. What do you do?', options: [{ say: 'I try again and again', me: 'You do not give up easily.', dreams: ['footballer', 'scientist'] }, { say: 'I ask somebody', me: 'You are brave enough to ask.', dreams: ['doctor', 'reporter'] }, { say: 'I take a break first', me: 'You know when you need a break.', dreams: ['pilot', 'vet'] }, { say: 'I get angry', me: 'You feel big feelings, and you say it honestly.', dreams: ['boxer', 'rockstar'] }] },
  friend: { ask: 'What are you like with friends?', options: [{ say: 'I have the ideas', me: 'You bring the ideas.', dreams: ['actor', 'engineer'] }, { say: 'I listen', me: 'You are a good listener.', dreams: ['doctor', 'vet'] }, { say: 'I make them laugh', me: 'You make others laugh.', dreams: ['actor', 'rockstar'] }, { say: 'I like one friend best', me: 'You like a few close friends.', dreams: ['scientist', 'coder'] }] },
  help: { ask: 'How would you like to help the world?', options: [{ say: 'Help people who are ill', me: 'You want people to feel better.', dreams: ['doctor'] }, { say: 'Look after animals', me: 'You care for animals.', dreams: ['vet'] }, { say: 'Keep people safe', me: 'You want people to be safe.', dreams: ['police', 'firefighter', 'boxer'] }, { say: 'Tell what is true', me: 'The truth matters to you.', dreams: ['reporter', 'police'] }] },
  proud: { ask: 'What makes you proud?', options: [{ say: 'I learnt something new', me: 'Learning makes you proud.', dreams: ['scientist', 'pilot'] }, { say: 'I was kind', me: 'Being kind makes you proud.', dreams: ['doctor', 'vet'] }, { say: 'I was brave', me: 'Being brave makes you proud.', dreams: ['firefighter', 'boxer'] }, { say: 'I finished it', me: 'Finishing things makes you proud.', dreams: ['engineer', 'chef'] }] },
};
export const ASK_IDS = Object.keys(ASKS);
/** Two dreams that fit the answers. Only an idea, never a verdict. */
export function ideas(t: Town): Dream[] {
  const n = new Map<Dream, number>(); for (const [k, i] of Object.entries(t.self)) for (const d of ASKS[k].options[i].dreams) n.set(d, (n.get(d) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([d]) => d);
}
export const mendSelf = (s: unknown): Record<string, number> => Object.fromEntries(Object.entries((s && typeof s === 'object' ? s : {}) as Record<string, number>).filter(([k, i]) => Object.hasOwn(ASKS, k) && Number.isInteger(i) && !!ASKS[k].options[i]));
/** What was reached so far, newest worlds last. Only what is true is listed. */
export function story(t: Town): string[] {
  const n = (k: number, one: string, many = `${one}s`) => `${k} ${k === 1 ? one : many}`, l: string[] = [];
  if (t.jobs) l.push(`You did ${n(t.jobs, 'job')} and earned your own coins.`);
  for (const f of Object.keys(FIELDS) as Field[]) if (t.paths[f].n) l.push(`${FIELDS[f].name}: ${FIELDS[f].ranks[rank(t.paths[f].n)]}, after ${n(t.paths[f].n, 'time')}.`);
  for (const s of SUBJECT_IDS) if (t.study[s].n) l.push(t.study[s].n >= LESSONS ? `You have the certificate in ${SUBJECTS[s].name.toLowerCase()}.` : `${SUBJECTS[s].name}: ${t.study[s].n} of ${LESSONS} lessons.`);
  if (t.met.length) l.push(`You know ${n(t.met.length, 'neighbour')} by name.`);
  if (t.safe) l.push(`You kept somebody safe ${n(t.safe, 'time')}.`);
  if (t.hall.built.length) l.push(`You helped the town to build ${n(t.hall.built.length, 'thing')}.`);
  if (t.runs) l.push(`You ran ${n(t.runs, 'marathon')}, all the way.`);
  if (t.chef.n) l.push(`You cooked ${n(t.chef.n, 'meal')} for others.`);
  if (t.fate.rises) l.push(`You fell down ${n(t.fate.falls, 'time')}, and you climbed up again ${n(t.fate.rises, 'time')}.`); else if (t.fate.low) l.push('You are climbing back up. That is the brave part of the story.');
  if (t.villa) l.push('You live in a villa in Sunset Hills. You worked for it.');
  if (t.pro.games) l.push(`You played ${n(t.pro.games, 'football match', 'football matches')} and shot ${n(t.pro.goals, 'goal')}.`);
  if (t.zoo.own.length) l.push(`You take care of ${n(t.zoo.own.length, 'animal')}.`);
  if (t.space.rocks.length) l.push(`You found ${n(t.space.rocks.length, 'Moon stone')}.`);
  if (t.mind.n) l.push(`You cracked ${n(t.mind.n, 'hard question')}.`);
  if (t.fish.length) l.push(`You pulled ${n(t.fish.length, 'different thing')} out of the water.`);
  if (t.been.length) l.push(`You flew to ${t.been.map((b) => ({ north: 'the winter land', city: 'the big city', hills: 'Sunset Hills', stadium: 'the football stadium', fair: 'Merrymoon Park', base: 'Star Base', moon: 'the Moon', station: 'the space station', track: 'the racing park' }[b])).join(' and ')}.`);
  return l;
}
