// On board: where everything stands in the plane, what the crew serves, and the job with the trolley. No drawing here.
import type { Mode, Note } from './bakery.ts';
import type { Fly } from './airport.ts';
import type { Spot2 } from './streets.ts';

/** Where you stand to use a thing. The front of the plane is on the right. */
export const DECKS = { wash: [1902.8, 407.9], galley: [1907, 407.9], front: [1942.6, 408.6], cockpit: [1945.8, 408.4] } as const satisfies Record<string, Spot2>;
export const CURTAIN = 1926.6, AISLE = 408.3;
export const ECONOMY = [0, 1, 2, 3, 4, 5, 6].map((i) => 1923.6 - i * 2), BUSINESS = [0, 1, 2, 3].map((i) => 1939.4 - i * 3.3);
/** The seat that is written on the ticket. */
export function seatOf(f: Pick<Fly, 'cabin' | 'seat'>): Spot2 { const n = Math.max(1, parseInt(f.seat, 10) || 1); return f.cabin === 'business' ? [BUSINESS[(n - 1) % 4], 405.6] : [ECONOMY[(n + 6) % 7], 406]; }

export type Dish = 'cup' | 'towel' | 'bowl' | 'plate' | 'sweet';
export interface Course { ask: string; dish: Dish; of: [name: string, words: string, colour: string][] }
/** Everything on board is part of the ticket. The kitchen cooks something from the country you fly to. */
export function courses(cabin: Fly['cabin'], local: string): Course[] {
  const drink: Course = { ask: 'Something to drink?', dish: 'cup', of: [['Water', 'The air up here is dry. Water is the best friend of a traveller.', '#bfe8f7'], ['Apple juice', 'It wobbles in the cup, because the whole plane hums a little.', '#ffd45e'], ['Tomato juice', 'Up here it tastes sweeter than on the ground. The noise plays a trick on my tongue!', '#e2466e']] };
  if (cabin === 'economy') return [drink, { ask: 'And something to eat?', dish: 'plate', of: [['Cheese sandwich', 'Soft bread, and the cheese looks out on all sides.', '#ffc83d'], ['Warm pasta', 'Careful, hot! A little box full of steam.', '#ff8f4a'], [local, 'That is what they eat where we are going. My mouth is there already!', '#c98d5a']] }];
  return [
    { ask: 'First a hot towel for your hands?', dish: 'towel', of: [['A hot towel', 'Warm, and it smells of lemon. I feel like a film star.', '#ffffff']] },
    { ...drink, ask: 'What may I bring you to drink?', of: [['Mango juice', 'In a real glass, with a little orange on top.', '#ffb52e'], ['Ginger lemonade', 'It tickles in my nose!', '#ffe9a8'], ['Sparkling water', 'A thousand tiny balloons.', '#bfe8f7']] },
    { ask: 'To begin with, soup or salad?', dish: 'bowl', of: [['Tomato soup', 'With a swirl of cream. I draw a plane in it with my spoon.', '#e2466e'], ['Little salad', 'Crunch! So fresh, 11 km above the garden.', '#62c76b']] },
    { ask: 'And your main dish?', dish: 'plate', of: [[local, 'The cook comes from there. You can taste that somebody is a little homesick.', '#c98d5a'], ['Baked fish with rice', 'A real plate, a real fork, and a white cloth. I sit very straight.', '#ffd9a0'], ['Mushroom pasta', 'It smells of a forest after the rain.', '#d9b380']] },
    { ask: 'Do you have room for something sweet?', dish: 'sweet', of: [['Warm chocolate cake', 'It is soft inside, and a river comes out!', '#6b3f2a'], ['Fruit plate', 'Kiwi, melon and berries, cut like little stars.', '#8fd36a'], ['Vanilla ice cream', 'Ice cream above the clouds! Who can say that?', '#fff3c4']] },
  ];
}

/** The job with the trolley: load exactly what the guests want. */
export interface Trolley { words: string; items: { name: string; want: number; have: number }[]; most: number; tries: number; hints: number; hint: string }
export function trolley(mode: Mode, dice = Math.random): Trolley {
  const pick = <T>(l: readonly T[]) => l[Math.floor(dice() * l.length)], made = (words: string, names: string[], want: number[], most: number, hint: string): Trolley => ({ words, items: names.map((name, i) => ({ name, want: want[i], have: 0 })), most, tries: 0, hints: 0, hint });
  if (mode === 'easy') { const a = 1 + Math.floor(dice() * 3), b = 1 + Math.floor(dice() * 3), who = pick(['The family in row 9', 'The two friends in row 11', 'The football team in row 12']); return made(`${who} would like ${a} ${a === 1 ? 'juice' : 'juices'} and ${b} ${b === 1 ? 'water' : 'waters'}. Can you load the trolley?`, ['Juice', 'Water'], [a, b], 6, `Count with me: ${Array.from({ length: a }, (_, i) => i + 1).join(', ')}. That is the juice!`); }
  const all = pick([24, 36, 48, 60]), third = all / 3, quarter = all / 4;
  return made(`${all} guests want to eat. One third takes pasta and one quarter takes fish. All the others take rice. How many of each go on the trolley?`, ['Pasta', 'Fish', 'Rice'], [third, quarter, all - third - quarter], all, `One third of ${all}: share ${all} into 3 equal groups. That is ${third}. For one quarter, make 4 groups.`);
}
/** What is not right yet, in words that help. Empty when all is right. */
export function check(o: Trolley): string { const x = o.items.find((i) => i.have !== i.want); return !x ? '' : `${x.name}: ${x.have < x.want ? 'some guests still look hungry and thirsty. A few more!' : 'the trolley is too heavy now. A few less!'}`; }
export const trolleyNote = (o: Trolley, seconds: number, mode: Mode): Note => ({ at: Date.now(), topic: mode === 'easy' ? 'Counting' : 'Fractions of a number', theme: 'How we organise ourselves', concept: 'Responsibility', atl: 'Social skills', tries: o.tries, hints: o.hints, seconds, level: mode === 'easy' ? 0 : 2 });
