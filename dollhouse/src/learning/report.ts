// Turns the play notes into plain words for the grown-up page. Says "not enough data yet" when that is true.
import { GAMES } from '../world/places.ts';
import type { GameId } from '../world/world.ts';
import { TAGS, type Played } from './games.ts';

export const ENOUGH = 3;
export interface Line { game: GameId; topic: string; theme: string; concept: string; atl: string; times: number; last: number; level: number; state: 'early' | 'well' | 'steady' | 'help'; why: string }

type State = Line['state'];
/** One rule for a topic and for a whole theme. Only the latest five count, so a hard first week is soon forgotten. */
function judge(list: Played[]): { state: State; why: string } {
  const near = [...list].sort((a, b) => a.when - b.when).slice(-5);
  const mean = (f: (p: Played) => number) => near.reduce((n, p) => n + f(p), 0) / near.length;
  const tries = mean((p) => p.tries), hints = mean((p) => p.hints), hard = near.filter((p) => p.feeling === 'tricky').length;
  return {
    state: list.length < ENOUGH ? 'early' : tries + hints >= 3.5 || hard >= 3 ? 'help' : tries + hints <= 1.6 ? 'well' : 'steady',
    why: `${tries.toFixed(1)} tries and ${hints.toFixed(1)} hints each time${hard ? `, felt tricky ${hard} of the last ${near.length}` : ''}`,
  };
}

export interface ThemeLine { theme: string; times: number; state: State; why: string }
/** All the games of a theme together, so a theme can say something before each single topic can. */
export function themes(played: Played[]): ThemeLine[] {
  return [...new Set(Object.values(TAGS).map((t) => t.theme))].flatMap((theme) => {
    const ids = Object.values(TAGS).filter((t) => t.theme === theme).map((t) => t.id);
    const list = played.filter((p) => ids.includes(p.id));
    return list.length ? [{ theme, times: list.length, ...judge(list) }] : [];
  });
}

/** One small thing to do together, away from the screen, when a topic is hard. */
export const TIPS: Record<GameId, string> = {
  net: 'Count spoons as you lay the table, touching each one.',
  crates: 'Hide some of 7 buttons under a cup and ask how many are missing.',
  tray: 'At snack time, ask how many there will be if two more come, or two go.',
  plate: 'Ask which part of dinner helps us run and which helps us grow.',
  shake: 'Follow a short recipe together, one step at a time.',
  share: 'Let them deal out grapes so that everyone has the same.',
  word: 'Say a short word slowly and find its sounds one by one.',
  sound: 'Play I spy with first sounds, not letter names.',
  pattern: 'Make a colour pattern with socks or bricks and leave the next one out.',
  sizes: 'Line up shoes from smallest to biggest.',
  coins: 'Play shop with real coins and small prices.',
  weigh: 'Weigh flour together and say the amount as a fraction and as a decimal.',
  change: 'Ask for the change before the till shows it, counting up from the price.',
  price: 'Plan a pretend stall: what does it cost, what do you charge, what is left?',
  float: 'Guess first, then test kitchen things in a bowl of water.',
  ratio: 'Mix juice with 1 part to 3 parts water, then make double.',
  fair: 'Test two paper planes and change only one thing between them.',
  story: 'Retell a film scene by scene, then ask what would break if two scenes swapped.',
  vivid: 'Take a dull sentence and trade one word at a time for a stronger one.',
  link: 'Join two short sentences with because, but, so or although, and hear what changes.',
  mirror: 'Fold paper, paint one half and press it to see the other.',
  tiles: 'Look for floors and walls where the shapes leave no gaps.',
  rule: 'Take turns making a number pattern and guessing its rule.',
};

export function report(played: Played[]): Line[] {
  const out: Line[] = [];
  for (const game of Object.keys(GAMES)) {
    const t = TAGS[game];
    const list = played.filter((p) => p.id === t.id).sort((a, b) => a.when - b.when);
    if (!list.length) continue;
    out.push({
      game, topic: t.topic, theme: t.theme, concept: t.concept, atl: t.atl, times: list.length, last: list.at(-1)!.when, level: list.at(-1)!.level, ...judge(list),
    });
  }
  return out;
}
