// Thieves, and how to stay safe. Nobody is hurt here: you shout, step back, block and hold until the police come. No drawing.
import type { Mode } from './bakery.ts';
import { rank } from './career.ts';
import { has } from './goods.ts';
import type { Town } from './town.ts';

export const belt = (t: Town) => rank(t.paths.fight.n);
export const trained = (t: Town) => belt(t) >= 1;
export const MOVES = { high: 'Block high', low: 'Block low', side: 'Step aside' } as const;
export type Move = keyof typeof MOVES;
export interface Bout { cues: { say: string; need: Move }[]; at: number; tries: number }
const EASY: { say: string; need: Move }[] = [{ say: 'The hand comes from above!', need: 'high' }, { say: 'The hand grabs low, at your bag!', need: 'low' }, { say: 'The thief runs straight at you!', need: 'side' }];
const TRICKY: { say: string; need: Move }[] = [{ say: 'Shoulders up, arm goes back... it comes over your head!', need: 'high' }, { say: 'Eyes on your face, but the knees bend. Watch the knees!', need: 'low' }, { say: 'Weight on the front foot. All of it comes at you!', need: 'side' }, { say: 'A low trick first, then the real one from above. Guard the real one!', need: 'high' }, { say: 'The other hand drops to the strap of your bag.', need: 'low' }];
/** Two moves to hold off for beginners, one more with a tricky eye. The same move never comes twice in a row. */
export function bout(mode: Mode, r: () => number = Math.random): Bout {
  const l = mode === 'easy' ? EASY : TRICKY, cues: Bout['cues'] = [];
  while (cues.length < (mode === 'easy' ? 2 : 3)) { const c = l[Math.floor(r() * l.length)]; if (cues.at(-1)?.need !== c.need) cues.push(c); }
  return { cues, at: 0, tries: 0 };
}
export function guard(b: Bout, m: Move): { ok: boolean; done: boolean } { const ok = b.cues[b.at]?.need === m; if (ok) b.at++; else b.tries++; return { ok, done: b.at >= b.cues.length }; }

/** A thief only comes to somebody who has something, and never on the first days. */
export const worthIt = (t: Town) => t.jobs >= 2 && t.coins >= 4;
export const QUIET = 80;
/** Coins given away to be safe. The police bring them back a little later. */
export function handOver(t: Town) { const n = has(t, 'lock') ? 0 : Math.min(3, t.coins); t.coins -= n; t.lost += n; return n; }
export function bringBack(t: Town) { const n = t.lost; t.coins += n; t.lost = 0; return n; }
export type How = 'shout' | 'phone' | 'gave' | 'guard' | 'listen';
/** What it means to others when you act. Protecting somebody weighs most. */
export function thanked(t: Town, how: How, other: boolean): { trust: number; coins: number; fame: number } {
  const g = other ? { shout: [2, 0, 0], phone: [2, 0, 0], gave: [0, 0, 0], guard: [4, 3, 2], listen: [5, 3, 2] }[how] : { shout: [1, 0, 0], phone: [1, 0, 0], gave: [0, 0, 0], guard: [2, 0, 1], listen: [3, 0, 1] }[how];
  t.trust += g[0]; t.coins += g[1]; t.fame += g[2]; if (other && how !== 'gave') { t.safe++; if (t.safe === 1 || t.safe % 5 === 0) t.stars++; }
  return { trust: g[0], coins: g[1], fame: g[2] };
}
export const RULE = 'In real life: give it, shout, run to people, and tell a grown-up. A thing can come back. You are worth more.';
