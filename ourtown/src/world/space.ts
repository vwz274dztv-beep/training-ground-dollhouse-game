// The trip to the Moon and to the station: what to pack, what to find, what to mend. No drawing here.
import type { Mode, Note } from './bakery.ts';
import type { Town } from './town.ts';
export interface Space { trips: number; rocks: number[]; flag: boolean; panels: number; plants: number; walks: number }
export const newSpace = (): Space => ({ trips: 0, rocks: [], flag: false, panels: 0, plants: 0, walks: 0 });
export const ROCKS = [
  { name: 'a grey stone', say: 'Older than any mountain at home: more than 4 thousand million years.' }, { name: 'an orange glass bead', say: 'A volcano threw it out when the Moon was young.' }, { name: 'a white crystal', say: 'The bright parts of the Moon are made of this.' },
  { name: 'a dark basalt', say: 'The dark spots we see from Earth are old seas of lava, made of this.' }, { name: 'a piece of a meteorite', say: 'It flew through space for ages and landed here. There is no air to burn it up.' },
];
export const PANELS = 3;
/** The pack list. Small children count, big ones work it out for the whole crew. */
export interface Pack { crew: number; days: number; air: number; meals: number; got: { air: number; meals: number }; tries: number; hints: number; text: string }
export function pack(mode: Mode, trips: number, r: () => number = Math.random): Pack {
  const int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1)), easy = mode === 'easy', crew = easy ? 1 + int(1, 2) : int(3, 5), days = easy ? 1 : int(3, 5 + Math.min(3, trips)), spare = easy ? 0 : int(2, 5) * 2;
  const air = easy ? crew : crew * days + spare, meals = easy ? crew * 2 : crew * days * 3;
  return { crew, days, air, meals, got: { air: 0, meals: 0 }, tries: 0, hints: 0, text: easy ? `${crew} friends fly. Everybody needs 1 air bottle and 2 meals.` : `${crew} astronauts fly for ${days} days. Each needs 1 air bottle and 3 meals a day. Take ${spare} spare air bottles, too.` };
}
export function checkPack(p: Pack): string {
  const a = p.got.air - p.air, m = p.got.meals - p.meals; if (!a && !m) return ''; p.tries++;
  return a < 0 ? 'Not enough air. Nobody flies like that!' : m < 0 ? 'Somebody would be hungry up there. Count the meals again.' : a > 0 ? 'Too many air bottles. Every kilo needs more fuel.' : 'Too many meals. The rocket is getting heavy.';
}
export const packHint = (p: Pack, mode: Mode) => { p.hints++; return mode === 'easy' ? `Count the friends: ${p.crew}. That is the number of air bottles.` : `One day: ${p.crew} bottles and ${p.crew * 3} meals. Now think of ${p.days} days, and add the spare bottles.`; };
export const packNote = (p: Pack, seconds: number, mode: Mode): Note => ({ at: Date.now(), topic: mode === 'easy' ? 'Counting' : 'Planning with numbers', theme: 'How the world works', concept: 'Responsibility', atl: 'Self-management skills', tries: p.tries, hints: p.hints, seconds, level: mode === 'easy' ? 0 : 2 });
export function pickRock(t: Town, i: number) { if (t.space.rocks.includes(i)) return false; t.space.rocks.push(i); if (t.space.rocks.length === ROCKS.length) t.stars++; return true; }
export function mendSpace(s: unknown): Space { const n = newSpace(), x = (s && typeof s === 'object' ? s : {}) as Partial<Space>, w = (v: unknown, top = 1e6) => Math.max(0, Math.min(top, Math.round(Number(v)) || 0)); n.trips = w(x.trips); n.plants = w(x.plants); n.walks = w(x.walks); n.panels = w(x.panels, PANELS); n.flag = !!x.flag; n.rocks = [...new Set((Array.isArray(x.rocks) ? x.rocks : []).filter((i) => Number.isInteger(i) && i >= 0 && i < ROCKS.length))]; return n; }
