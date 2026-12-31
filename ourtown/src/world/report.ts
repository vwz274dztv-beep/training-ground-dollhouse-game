// Turns the play notes into plain words for the grown-up page. Says "not enough data yet" when that is true.
import type { Note } from './bakery.ts';
import { CAREER_TIPS } from './career.ts';
import { CARDS, UPS } from './fate.ts';
import { PEOPLE } from './choices.ts';

/** How a whole job felt, tapped by the child. Skipped means nothing is written. */
export interface Felt { at: number; felt: 'easy' | 'okay' | 'tricky'; topics: string[] }
export interface Time { total: number; days: Record<string, number> }
export type State = 'early' | 'well' | 'steady' | 'help';
export interface Line { topic: string; theme: string; concept: string; atl: string; times: number; last: number; level: number | null; state: State; why: string }
export interface ThemeLine { theme: string; times: number; state: State; why: string }

export const ENOUGH = 3;
export const THEMES = ['Who we are', 'Where we are in place and time', 'How we express ourselves', 'How the world works', 'How we organize ourselves', 'Sharing the planet'];
const text = (x: unknown) => typeof x === 'string' && !!x;
const isNote = (x: unknown): x is Note => { const n = x as Note; return !!n && text(n.topic) && text(n.theme) && [n.at, n.tries, n.hints].every(Number.isFinite); };
const isFelt = (x: unknown): x is Felt => { const f = x as Felt; return !!f && Number.isFinite(f.at) && ['easy', 'okay', 'tricky'].includes(f.felt) && Array.isArray(f.topics); };
export const sift = (all: unknown[], who: string) => { const mine = all.filter((x) => (x as { who?: string } | null)?.who === who); return { notes: mine.filter(isNote).sort((a, b) => a.at - b.at), felt: mine.filter(isFelt).sort((a, b) => a.at - b.at) }; };

/** Only the latest five count, so a hard first week is soon forgotten. A round of sorting weighs as much as two customers. */
export function judge(notes: Note[], felt: Felt[]): { state: State; why: string } {
  const near = notes.slice(-5), slips = near.reduce((n, p) => n + (p.tries + p.hints) / Math.max(1, Number(p.parts) || 1), 0) / near.length;
  const said = felt.slice(-3), hard = said.filter((f) => f.felt === 'tricky').length;
  return {
    state: notes.length < ENOUGH ? 'early' : slips >= 2 || hard >= 2 ? 'help' : slips <= 0.7 ? 'well' : 'steady',
    why: `about ${slips.toFixed(1)} wrong tries or hints each time${hard ? `, and it felt tricky after ${hard} of the last ${said.length} jobs` : ''}`,
  };
}
export function report(notes: Note[], felt: Felt[]): Line[] {
  return [...new Set(notes.map((n) => n.topic))].map((topic) => {
    const list = notes.filter((n) => n.topic === topic), l = list.at(-1)!;
    return { topic, theme: l.theme, concept: l.concept, atl: l.atl, times: list.length, last: l.at, level: Number.isFinite(l.level) ? l.level! : null, ...judge(list, felt.filter((f) => f.topics.includes(topic))) };
  }).sort((a, b) => b.last - a.last);
}
/** All tasks of a theme together, so a theme can say something before each single topic can. */
export function themes(notes: Note[], felt: Felt[]): ThemeLine[] {
  return THEMES.flatMap((theme) => {
    const list = notes.filter((n) => n.theme === theme), topics = new Set(list.map((n) => n.topic));
    return list.length ? [{ theme, times: list.length, ...judge(list, felt.filter((f) => f.topics.some((t) => topics.has(t)))) }] : [];
  });
}

/** One small thing to do together, away from the screen, when a topic is hard. */
export const TIPS: Record<string, string> = {
  ...CAREER_TIPS,
  Counting: 'Count spoons as you lay the table, touching each one.',
  'Number bonds': 'Hide some of ten buttons under a cup and ask how many are missing.',
  'Fractions of a number': 'Share twelve grapes into halves, then thirds, then quarters.',
  'Decimals and money': 'Read two prices aloud in a shop and ask what they cost together.',
  'Ratio and per cent': 'Mix juice with 1 part to 3 parts water, then make double.',
  'Counting money': 'Pay for a pretend snack with real coins, in two different ways.',
  'Playing as a team': 'Kick a ball together, and count only the passes: how many can you do without a stop?',
  'Directions on a map': 'Hold a map of your street so that north is up, and say which way the bakery is.',
  'Looking and remembering': 'Look at a table for ten seconds, turn around, and say what was on it.',
  'Giving change': 'Count up from the price to the coin you paid with.',
  'Adding and giving change': 'Add two prices first, then count up to the money you gave.',
  'Per cent of a price': 'Find 10 per cent of a price tag, then double it for 20 per cent.',
  'Price for one, price for many': 'Compare one yoghurt with a pack of six: which is cheaper for each?',
  'Tens and ones': 'Put dried beans into groups of ten, and see how many are left over.',
  Adding: 'Roll two dice and say the total before you count the dots.',
  'Taking away': 'Start with ten biscuits on paper, eat some, and say how many are left.',
  'Weight in grams and kilograms': 'Weigh flour together, and say the amount in grams and in kilograms.',
  'Multiples and factors': 'Put 24 bricks into equal rows, in as many ways as you can.',
  Angles: 'Open a door a little, half way and wide, and name each angle.',
  'Fractions, decimals and per cent': 'Say half a glass in three ways: a half, 0.5 and 50 per cent.',
  'Caring for shared places': 'Sort one day of your own rubbish into the right bins together.',
};
/** What the stories were about, as a question for the dinner table. */
export const TALKS: Record<string, string> = {
  jail: 'In the game something was stolen, and it cost a month behind bars. Ask: what would have been a way to get it honestly? And who was hurt?',
  push: 'In the game somebody was pushed for no reason, and it hurt. Ask: what do you do with your hands when you are angry? Which words help?',
  enter: 'In the game a private garden was entered without asking. Which doors do we knock at, also at home?',
  ...Object.fromEntries(Object.entries({ ...CARDS, ...UPS }).map(([k, c]) => [`f-${k}`, c.talk])),
  ...Object.fromEntries(Object.entries(PEOPLE).map(([k, p]) => [`d-${k}`, p.talk])),
  seller: 'A stranger sold a magic box with nothing useful in it. How can you check something before you pay?',
  nana: 'A lonely neighbour asked to come in. Who around us might like a visit?',
  phone: 'Someone on the phone asked for a secret number. What do we do in our family when that happens?',
  purse: 'Somebody lost a purse in the street. What would we do if we found one?',
  alone: 'A new child was left out of the game. How can we help somebody who is new?',
  stranger: 'A stranger offered sweets and said: tell nobody. Which grown-ups do we trust and tell?',
  glint: 'Somebody who had tricked people asked for a second chance. How does a person earn trust back?',
};

export const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const week = (t: Time, now = new Date()) => Array.from({ length: 7 }, (_, i) => t.days[day(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))] ?? 0).reduce((a, b) => a + b, 0);
export function mendTime(t: Partial<Time> | undefined): Time {
  const n = (x: unknown) => Math.max(0, Number(x) || 0);
  return { total: n(t?.total), days: Object.fromEntries(Object.entries(t?.days ?? {}).filter(([d]) => /^\d{4}-\d\d-\d\d$/.test(d)).sort().slice(-60).map(([d, s]) => [d, n(s)])) };
}
export const spell = (s: number) => (s <= 0 ? 'nothing yet' : s < 60 ? 'under a minute' : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min`);
