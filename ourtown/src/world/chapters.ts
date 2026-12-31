// The story opens the town chapter by chapter. Free play is never closed, and what is open stays open. No drawing here.
import { deeds, DEEDS, evening, FRIENDS } from './ending.ts';
import { DOORS, landAt, type Door, type Land } from './streets.ts';
import { LAST, type Town } from './town.ts';

export interface Goal { say: string; done: (t: Town) => boolean }
export interface Chapter { name: string; /** How the chapter begins. */ story: string; /** What opens. */ opens: string[]; goals: Goal[] }
const learnt = (t: Town) => Object.values(t.study).reduce((n, s) => n + s.n, 0), practised = (t: Town) => learnt(t) + Object.values(t.paths).reduce((n, p) => n + p.n, 0);
export const CHAPTERS: Chapter[] = [
  { name: 'A place of my own', story: 'You have a piece of land and an empty purse. Every big story starts small.', opens: ['My land', 'Bakery', 'Playground', 'Farm', 'Farmers market', 'Beach', 'Lake'], goals: [{ say: 'Work in the bakery', done: (t) => t.jobs > 0 }, { say: 'Say hi to a neighbour', done: (t) => t.met.length > 0 }] },
  { name: 'Our street', story: 'People know you now, and they open their doors for you.', opens: ['Market', 'Post office', 'Bank', 'Town hall', 'Park', 'My phone', 'The countryside'], goals: [{ say: 'Try a different job', done: (t) => t.jobs > (t.work.bakery ?? 0) }, { say: 'Build walls for my house', done: (t) => !!t.parts.walls }] },
  { name: 'What do I love?', story: 'You can work and you can build. But what makes your heart jump? Go and find out!', opens: ['School', 'Sports club', 'Film studio', 'Music hall', 'Police', 'Fight school', 'My dream'], goals: [{ say: 'Choose a dream', done: (t) => !!t.dream }, { say: 'Practise or learn three times', done: (t) => practised(t) >= 3 }] },
  { name: 'Far away', story: 'Captain June waves at you from the airport. Your first flight is a present!', opens: ['Winter land', 'Merrymoon Park', 'Football stadium', 'Racing park', 'The whole world', 'Snow shop'], goals: [{ say: 'Fly to the winter land', done: (t) => t.been.includes('north') }, { say: 'Hang a light on the big tree', done: (t) => t.lights > 0 }] },
  { name: 'The big city', story: 'So many lights, and so many doors! What you have learnt opens them.', opens: ['Big city', 'Star Base', 'Moon and station', 'College', 'Job centre', 'Shops', 'Arena'], goals: [{ say: 'Fly to the big city', done: (t) => t.been.includes('city') }, { say: 'Take two lessons at the college', done: (t) => learnt(t) >= 2 }] },
  { name: 'It is up to me', story: 'No door is closed any more. What happens now is your own story.', opens: ['Sunset Hills', 'Everything!'], goals: [{ say: 'Know five neighbours', done: (t) => t.met.length >= FRIENDS }, { say: 'Help three people', done: (t) => deeds(t) >= DEEDS }] },
];
export { LAST };
const HERE: Partial<Record<Door, number>> = { home: 1, bakery: 1, market: 2, post: 2, bank: 2, hall: 2, park: 2 };
const LANDS: Record<Land, number> = { town: 1, north: 4, fair: 4, stadium: 4, city: 5, base: 5, moon: 5, station: 5, track: 4, hills: 6, country: 2, abroad: 4, airport: 4, cabin: 4 };
/** In which chapter a door opens. */
export const chapterOf = (d: Door): number => { const l = landAt(...DOORS[d]); return l === 'town' ? HERE[d] ?? 3 : LANDS[l]; };
export const chapterFor = (l: Land) => LANDS[l];
/** Wherever you have been once, you may always go again. */
export const landOpen = (t: Town, l: Land) => t.chap >= LANDS[l] || t.been.includes(l);
export const doorOpen = (t: Town, d: Door) => { const l = landAt(...DOORS[d]); return l === 'town' ? t.chap >= chapterOf(d) : landOpen(t, l); };
export const now = (t: Town) => CHAPTERS[t.chap - 1];
export const next = (t: Town) => now(t).goals.find((g) => !g.done(t)) ?? null;
/** True when everything in this chapter is done and the next one can begin. */
export const ready = (t: Town) => t.chap < LAST && !next(t);
/** The neighbours light a fire once the last chapter is done. In an open town the chapters do not count. */
export const invited = (t: Town, chapters = true) => !t.ended && evening(t) && (t.chap === LAST || !chapters);
export function turn(t: Town) { if (!ready(t)) return false; t.chap++; t.stars++; return true; }
