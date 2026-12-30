// The Cafe's hidden games: sort food on the team plate, follow a shake recipe, share buns fairly.
import { FOOD } from '../world/places.ts';
import type { GameId, Kind } from '../world/world.ts';
import { idle, TOP, type Round, type Seen, type Skill } from './games.ts';

export const isCafe = (g: GameId) => g === 'plate' || g === 'shake' || g === 'share';
const PARTS = ['veg', 'grain', 'strong'] as const;
const PART_NAME = { veg: 'green', grain: 'yellow', strong: 'red' };
const RECIPE: Kind[] = ['berry', 'blueberry', 'banana'];
const MANY: Record<string, string> = { berry: 'strawberries', blueberry: 'blueberries', banana: 'bananas', apple: 'apples', carrot: 'carrots', orange: 'oranges' };
const ONE: Record<string, string> = { berry: 'strawberry', blueberry: 'blueberry', banana: 'banana', bun: 'bun' };
const name = (k: string, n = 1) => (n === 1 ? ONE[k] ?? k : MANY[k] ?? k);
const count = (list: string[], k: string) => list.filter((x) => x === k).length;
const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const big = (s: string) => s[0].toUpperCase() + s.slice(1);

export function askCafe(game: GameId, s: Skill, random: () => number): Round {
  const any = <T>(list: T[]) => list[Math.floor(random() * list.length)];
  const mix = <T>(list: T[]) => list.map((v) => [random(), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  const r: Round = { ...idle(), game, stage: 'asked' };
  for (let i = 0; i < 20; i++) { // a few goes, so the same wish does not come twice
    if (game === 'plate') {
      r.want = s.level === TOP ? [] : mix([['1', '1', '1'], ['2', '1', '1'], ['2', '2', '1']][s.level]);
      r.target = s.level === TOP ? 5 : sum(r.want.map(Number));
      r.line = s.level === TOP ? 'Fill every part. Make green the biggest!' : s.level === 0 ? 'One food in each part. Then ring the bell!' : 'Fill the team plate. Then ring the bell!';
    } else if (game === 'shake') {
      const [a, b, c] = mix(RECIPE);
      r.want = s.level === 0 ? [a, a] : s.level === 1 ? any([[a, b], [a, a, b]]) : s.level === 2 ? any([[a, b, c], [a, a, b, c]]) : mix(any([[a, b, c], [a, b, a]]));
      r.target = r.want.length;
      const kinds = [...new Set(r.want)];
      r.line = s.level === TOP ? 'In this order, please! Then press go.' : `${kinds.map((k) => `${count(r.want, k)} ${name(k, count(r.want, k))}`).join(', ')}. Press go!`;
    } else {
      [r.a, r.b] = any<[number, number]>([[[2, 2], [3, 3]], [[4, 2], [3, 3]], [[6, 2], [6, 3], [4, 2]], [[5, 2], [4, 3], [5, 3], [6, 2], [3, 2]]][s.level] as [number, number][]);
      r.target = Math.floor(r.a / r.b) * r.b;
      r.line = `${r.a} buns, ${r.b} friends. Same for each!${s.level === TOP ? ' Any left are mine.' : ''}`;
    }
    const key = r.want.length ? r.want.join() : `${r.a}/${r.b}`;
    if (key !== s.last) break;
  }
  return r;
}

/** Says what would help next, or null when the wish has come true. */
function next(s: Skill, r: Round, seen: Seen, exact: boolean): string | null {
  const n = seen.map((k) => k.length);
  if (r.game === 'plate') {
    if (!sum(n)) return 'The plate is empty! Tummy rumble.';
    for (const [i, p] of PARTS.entries()) for (const k of seen[i]) {
      const home = FOOD[k as Kind];
      if (home === 'treat') return `Yum, a ${k}! Keep it for the party.`;
      if (home !== p) return exact ? `${big(name(k, k === 'bean' ? 2 : 1))} can go in the ${PART_NAME[home!]} part!` : `Hee hee! Look in the ${PART_NAME[p]} part.`;
    }
    if (!r.want.length) {
      const empty = n.indexOf(0);
      if (empty >= 0) return `The ${PART_NAME[PARTS[empty]]} part is empty!`;
      return n[0] > n[1] && n[0] > n[2] ? null : 'Now make green the biggest!';
    }
    for (const [i, p] of PARTS.entries()) {
      const gap = Number(r.want[i]) - n[i];
      if (gap > 0) return exact ? `${gap} more in the ${PART_NAME[p]} part!` : `The ${PART_NAME[p]} part wants more!`;
      if (gap < 0) return exact ? `Take ${-gap} out of the ${PART_NAME[p]} part!` : `The ${PART_NAME[p]} part is too full!`;
    }
    return null;
  }
  if (r.game === 'shake') {
    const jar = seen[0];
    if (!jar.length) return 'Whirr! Nothing in there yet.';
    for (const k of new Set(jar)) {
      const extra = count(jar, k) - count(r.want, k);
      if (extra > 0) return count(r.want, k) ? `Blub! Take ${extra} ${name(k, extra)} out.` : `Blub! No ${name(k, 2)} in this one.`;
    }
    for (const k of new Set(r.want)) {
      const gap = count(r.want, k) - count(jar, k);
      if (gap > 0) return exact ? `${gap} more ${name(k, gap)}!` : 'Almost! Look at the recipe.';
    }
    if (s.level < TOP) return null;
    const wrong = r.want.findIndex((k, i) => k !== jar[i]);
    return wrong < 0 ? null : `Right fruit! Now ${name(r.want[wrong])} goes in ${['first', 'second', 'third', 'next'][wrong]}.`;
  }
  const used = n.filter((c) => c > 0);
  const each = r.target / r.b;
  if (!used.length) return 'No buns yet! Sad plates.';
  if (used.length < r.b) return exact ? `${r.b} friends need ${r.b} plates!` : 'Someone has no bun!';
  if (used.length > r.b) return `Only ${r.b} friends. Use ${r.b} plates!`;
  if (used.some((c) => c !== used[0])) return `${used.join(' and ')}. Hey, not fair! Make them the same.`;
  if (used[0] < each) return exact ? `Fair! Now use all ${r.a}.` : 'Fair! There are more to share.';
  if (used[0] > each) return `Fair! But that is more than ${r.a} buns.`;
  return null;
}

export function checkCafe(s: Skill, r: Round, seen: Seen) {
  const say = next(s, r, seen, s.level < 2 || r.tries > 1);
  if (say) r.line = say;
  return !say;
}
export function hintCafe(s: Skill, r: Round, seen: Seen) {
  r.line = next(s, r, seen, true) ?? (r.game === 'shake' ? 'Now press go!' : 'Now ring the bell!');
}
export function cheerCafe(r: Round) {
  if (r.game === 'plate') return 'Super team plate!';
  if (r.game === 'shake') return 'Whirr! Best shake ever!';
  const left = r.a - r.target;
  return `${r.target / r.b} each! So fair!${left ? ` ${left} left for me.` : ''}`;
}
