// Hidden learning games. The Training Ground ones are here, the Cafe ones are in cafe.ts, the rest in rules.ts. Pure logic only. They never say "wrong", they only tell what they see.
import type { GameId } from '../world/world.ts';
import { FIRST } from './clues.ts';
import { askCafe, cheerCafe, checkCafe, hintCafe, isCafe } from './cafe.ts';
import { RULES } from './rules.ts';

const shared = { theme: 'How we organize ourselves', atl: 'Thinking skills' } as const;
interface Tag { id: string; theme: string; concept: string; atl: string; topic: string }
export const TAGS: Record<GameId, Tag> = {
  ...RULES,
  net: { ...shared, id: 'training.fill-the-net', concept: 'Change', topic: 'Counting to 7' },
  crates: { ...shared, id: 'training.two-boxes', concept: 'Connection', topic: 'Number bonds to 7' },
  tray: { ...shared, id: 'training.fruit-for-friends', concept: 'Change', topic: 'Add and take away to 6' },
  plate: { id: 'cafe.team-plate', theme: 'Who we are', concept: 'Function', atl: 'Thinking skills', topic: 'Sorting food groups' },
  shake: { id: 'cafe.shake-maker', theme: 'How the world works', concept: 'Change', atl: 'Self-management skills', topic: 'Following a recipe' },
  share: { id: 'cafe.fair-share', theme: 'Sharing the planet', concept: 'Responsibility', atl: 'Social skills', topic: 'Equal sharing to 6' },
};

/** What is in each place of a game right now, by kind. */
export type Seen = string[][];
export interface Skill { level: number; smooth: number; last: string } // smooth = easy rounds in a row
export interface Round {
  game: GameId; stage: 'idle' | 'asked' | 'reflect';
  target: number; a: number; b: number; // for fruit: a friends, then b come (or -b leave)
  tries: number; hints: number; seconds: number; line: string;
  want: string[]; // what the rules look for
  show: string[]; // little pictures and words for the bubble
  task?: string; // the wish in its first words, kept in view while line changes
  say?: string; // what to read aloud, when it differs from line
  labels?: Record<string, string>; // words to write on cards
}
/** One finished wish. who is the player's id on this iPad, never a name. */
export interface Played {
  who?: string;
  id: string; when: number; level: number; target: number; a: number; b: number;
  tries: number; hints: number; seconds: number; feeling: string | null;
}

export const TOP = 3;
export const newSkill = (): Skill => ({ level: 0, smooth: 0, last: '' });
export const idle = (): Round => ({ game: 'net', stage: 'idle', target: 0, a: 0, b: 0, tries: 0, hints: 0, seconds: 0, line: '', want: [], show: [] });

/** Low levels show the count as each thing lands. Higher levels leave the counting to the child. */
export const showsCount = (s: Skill, r: Round) => r.stage !== 'asked' || s.level < 2;

/** A new wish, remembered in its first words. */
export function ask(game: GameId, s: Skill, seen: Seen, random = Math.random): Round {
  const r = compose(game, s, seen, random);
  r.task = r.line;
  return r;
}
function compose(game: GameId, s: Skill, seen: Seen, random = Math.random): Round {
  const rule = RULES[game];
  if (rule) {
    let r = { ...idle(), game, stage: 'asked' as const, ...rule.ask(s.level, random) };
    for (let i = 0; i < 8 && keyOf(r) === s.last; i++) r = { ...r, ...rule.ask(s.level, random) };
    return r;
  }
  if (isCafe(game)) return askCafe(game, s, random);
  const counts = seen.map((k) => k.length);
  const int = (lo: number, hi: number) => lo + Math.floor(random() * (hi - lo + 1));
  const have = counts.reduce((x, y) => x + y, 0);
  const r: Round = { ...idle(), game, stage: 'asked' };
  if (game === 'net') {
    const [lo, hi] = [[2, 4], [3, 5], [5, 7], [3, 7]][s.level];
    do r.target = int(lo, hi); while (r.target === have || String(r.target) === s.last);
    r.line = have ? `${have} in the net now. Make it ${r.target}. Then ring the bell!` : 'Put them in the net. Then ring the bell!';
  } else if (game === 'crates') {
    const [lo, hi] = [[3, 4], [4, 5], [5, 7], [7, 7]][s.level];
    do r.target = int(lo, hi); while (lo !== hi && r.target === have);
    r.line = s.level === TOP ? 'Red and blue. Find a new way!' : 'Some in red. Some in blue. Ring the bell!';
  } else {
    const minus = s.level === 2 || (s.level === TOP && random() < 0.5);
    do {
      if (minus) { r.a = int(3, 6); r.b = -int(1, r.a - 1); }
      else { const most = s.level === 0 ? 4 : 6; r.a = int(1, most - 1); r.b = int(1, most - r.a); }
      r.target = r.a + r.b;
    } while (r.target === have);
    const n = Math.abs(r.b);
    r.line = `${r.a} ${r.a === 1 ? 'friend' : 'friends'}. ${n} ${minus ? (n === 1 ? 'goes' : 'go') + ' home' : 'more ' + (n === 1 ? 'comes' : 'come')}. One fruit each!`;
  }
  return r;
}

/** Remembers a wish, so the same one does not come twice in a row. */
const keyOf = (r: Round) => (r.want.length ? r.want.join() : `${r.a}/${r.b}/${r.target}`);
const split = (r: Round, c: number[]) => `${r.target}:${c.join('+')}`;

function gapLine(r: Round, counts: number[], exact: boolean) {
  const have = counts.reduce((x, y) => x + y, 0);
  const gap = r.target - have;
  const what = r.game === 'tray' ? 'fruit' : 'balls';
  if (have === 0) return r.game === 'tray' ? 'The tray is empty! Tummies rumble.' : r.game === 'net' ? 'The net is hungry! Feed it.' : 'The boxes are hungry! Feed them.';
  if (gap > 0) return exact ? `I see ${have}. ${gap} more!` : `I see ${have} ${what}. Some more!`;
  return exact ? `Burp! ${have} is too full. Take ${-gap} out!` : `Burp! ${have} is too full!`;
}

/** Tapping the friend again gives a little help. */
export function hint(s: Skill, r: Round, seen: Seen) {
  r.hints++;
  if (!seen.flat().length) { r.line = FIRST[r.game](r); return; }
  const rule = RULES[r.game];
  if (rule) { r.line = rule.next(r, seen, true, s) ?? 'Looks right! Ring the bell.'; return; }
  if (isCafe(r.game)) return hintCafe(s, r, seen);
  const counts = seen.map((k) => k.length);
  const have = counts.reduce((x, y) => x + y, 0);
  r.line = have !== r.target ? gapLine(r, counts, true) : r.game === 'crates' && counts.includes(0) ? 'Put some in the other box too!' : 'Now ring the bell!';
}

/** The bell rang and everything was counted aloud. True when the wish came true. */
export function check(s: Skill, r: Round, seen: Seen): boolean {
  r.tries++;
  const rule = RULES[r.game];
  if (rule) {
    const say = rule.next(r, seen, s.level < 1 || r.tries > 1, s);
    if (say) r.line = say;
    return !say;
  }
  if (isCafe(r.game)) return checkCafe(s, r, seen);
  const counts = seen.map((k) => k.length);
  const have = counts.reduce((x, y) => x + y, 0);
  if (have !== r.target) { r.line = gapLine(r, counts, s.level < 2 || r.tries > 1); return false; }
  if (r.game === 'crates') {
    if (counts.includes(0)) { r.line = 'One box is lonely! Share some.'; return false; }
    if (s.level === TOP && s.last === split(r, counts)) { r.line = `${counts.join(' and ')} again! Find a new way.`; return false; }
  }
  return true;
}

export const cheerLine = (r: Round, seen: Seen, c = seen.map((k) => k.length)) =>
  RULES[r.game] ? RULES[r.game].cheer(r, seen) : isCafe(r.game) ? cheerCafe(r) : r.game === 'crates' ? `${c[0]} and ${c[1]} make ${r.target}!` : r.game === 'tray' ? `${r.a} ${r.b < 0 ? 'take away' : 'and'} ${Math.abs(r.b)} is ${r.target}!` : `Yes! ${r.target}!`;

/** Quietly makes the next wish a bit bigger or a bit gentler. */
export function adjust(s: Skill, r: Round, seen: Seen): Skill {
  const last = r.game === 'crates' ? split(r, seen.map((k) => k.length)) : RULES[r.game] ? keyOf(r) : r.want.length ? r.want.join() : r.game === 'share' ? `${r.a}/${r.b}` : String(r.target);
  if (r.tries >= 3 || r.hints >= 3) return { level: Math.max(0, s.level - 1), smooth: 0, last };
  if (!(r.tries === 1 && r.hints === 0 && r.seconds < 150)) return { level: s.level, smooth: 0, last };
  return s.smooth >= 1 ? { level: Math.min(TOP, s.level + 1), smooth: 0, last } : { level: s.level, smooth: 1, last };
}
