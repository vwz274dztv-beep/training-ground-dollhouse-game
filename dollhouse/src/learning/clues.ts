// The first clue for each game, for a child who asks before touching anything: how to begin, never the answer.
import type { GameId } from '../world/world.ts';
import type { Round } from './games.ts';

export const FIRST: Record<GameId, (r: Round) => string> = {
  net: () => 'Pull one ball into the net!',
  crates: () => 'Put one ball in the red box first!',
  tray: () => 'Put one fruit on the tray first!',
  plate: () => 'Green part first. Try a carrot!',
  shake: () => 'Put the first fruit in the jar!',
  share: () => 'Give each friend one bun first!',
  word: (r) => `It starts with ${r.want[0][0]}. Can you find ${r.want[0][0]}?`,
  sound: (r) => `Say it slowly. What starts with ${r.want[0]}?`,
  pattern: () => 'Say the colours out loud. What is next?',
  sizes: (r) => `Find the ${r.a > 0 ? 'smallest' : 'biggest'} boot first!`,
  coins: (r) => `Start with a ${r.target >= 5 ? 5 : r.target >= 2 ? 2 : 1} coin!`,
  weigh: () => 'Start with a big weight that fits. Then look at what is missing.',
  change: () => 'Count up from the cost to what was paid.',
  price: () => 'Price minus cost is the profit on one.',
  float: () => 'Heavy for its size sinks. Light for its size floats.',
  ratio: () => 'Work out how many drops make one part. Then fill each colour.',
  fair: (r) => `Change only the ${r.want[0]}. Keep the rest the same in both pots.`,
  story: () => 'Look for the scene that could open the film.',
  vivid: () => 'Which word paints the picture?',
  link: () => 'Is the second idea a reason, a result or a surprise?',
  mirror: (r) => (r.a === 1 ? 'Begin with a corner. Top left lands at bottom right.' : 'Begin next to the middle line. Those squares stay next to it.'),
  tiles: () => 'Picture copies meeting at one point. Is there a gap left over?',
  rule: () => 'Look at the jump between the numbers. Does the jump change too?',
};
