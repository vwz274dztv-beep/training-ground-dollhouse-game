// The game year has twelve months. Each month what you own sends a bill, and whoever is not paid goes home. After December comes New Year. No drawing here.
import { isCar, ware, WARE_IDS, type WareId } from './goods.ts';
import { upkeep } from './estate.ts';
import type { Town } from './town.ts';

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
const today = (t: Town) => t.jobs + t.fate.clock;
export const yearOf = (t: Town) => Math.floor(today(t) / 12), monthOf = (t: Town) => today(t) % 12;

/** Two come as soon as you are known. The others you hire. */
export const GUARDS = { bea: { name: 'Bea', wage: 2 }, gus: { name: 'Gus', wage: 2 }, noor: { name: 'Noor', wage: 3 }, tomek: { name: 'Tomek', wage: 3 } } as const;
export type GuardId = keyof typeof GUARDS; export const GUARD_IDS = Object.keys(GUARDS) as GuardId[], MORE = ['noor', 'tomek'] as const;
export const LINES = { guards: 'Your guards', villa: 'The villa: light, water and the pool', cars: 'Your cars: insurance and repairs', animals: 'The animal doctor', home: 'Your house: light and water', houses: 'Your other villas: garden and repairs' } as const;
export type LineId = keyof typeof LINES; export const LINE_IDS = Object.keys(LINES) as LineId[];
export interface Year { /** Up to which month everything is billed. */ done: number; /** Bills that are still open. */ open: Partial<Record<LineId, number>>; more: GuardId[]; /** What the last festivals were. */ feasts: string[]; /** How often the guards came back. */ back: number }
export const newYear = (): Year => ({ done: 0, open: {}, more: [], feasts: [], back: 0 });
/** The two rules of rich.ts, without a circle of imports. */
const known = (t: Town) => (t.fame >= 20 || t.fans.n >= 40) && !t.fate.low;
export const team = (t: Town): GuardId[] => ['bea', 'gus', ...t.year.more];
export const wages = (t: Town) => team(t).reduce((n, g) => n + GUARDS[g].wage, 0);
/** What a month costs, or two or three together. */
export function costs(t: Town, months = 1): Partial<Record<LineId, number>> {
  const o: Partial<Record<LineId, number>> = {}, cars = WARE_IDS.filter((w) => isCar(w) && t.bag[w]).length;
  if (known(t) && t.crew && !t.year.open.guards) o.guards = wages(t); if (t.villa) o.villa = 2 + t.palace.rooms.length / 6 + Math.ceil(t.palace.land / 2); if (cars) o.cars = cars; if (t.zoo.own.length) o.animals = Math.min(5, Math.ceil(t.zoo.own.length / 2)); if (t.parts.walls) o.home = 1; const more = upkeep(t.estate); if (more) o.houses = more; for (const l of LINE_IDS) if (o[l]) o[l]! *= months; return o;
}
export const sum = (o: Partial<Record<LineId, number>>) => Object.values(o).reduce((a, b) => a + b, 0);
/** A new month has begun, and somebody has to pay. While you are down nobody sends a bill. */
export const due = (t: Town) => today(t) > t.year.done, months = (t: Town) => Math.max(1, Math.min(3, today(t) - t.year.done)), billed = (t: Town) => { t.year.done = today(t); };
/** Is New Year in between? */
export const turned = (t: Town) => yearOf(t) > Math.floor(t.year.done / 12);
/** Pays what is ticked. The rest stays open, and has an effect. */
export function settle(t: Town, bill: Partial<Record<LineId, number>>, ticked: LineId[]): { left: LineId[]; paid: number } | null {
  const ids = LINE_IDS.filter((l) => bill[l]), paid = ids.filter((l) => ticked.includes(l)).reduce((n, l) => n + bill[l]!, 0); if (paid > t.coins) return null; t.coins -= paid; const y = t.year, left: LineId[] = [];
  for (const l of ids) if (ticked.includes(l)) delete y.open[l]; else { y.open[l] = (y.open[l] ?? 0) + bill[l]!; left.push(l); }
  if (left.length) t.trust = Math.max(0, t.trust - left.length); else if (ids.length) t.trust++; y.done = today(t); return { left, paid };
}
/** Later is better than never: what was open is paid, and it works again. */
export function payLate(t: Town, l: LineId): boolean { const n = t.year.open[l]; if (!n || t.coins < n) return false; t.coins -= n; delete t.year.open[l]; t.trust++; if (l === 'guards') { t.crew = true; t.year.back++; } return true; }
export const works = (t: Town, l: LineId) => !t.year.open[l];
export function hire(t: Town, g: GuardId): boolean { if (!known(t) || t.year.open.guards || !(MORE as readonly string[]).includes(g)) return false; const m = t.year.more; if (m.includes(g)) m.splice(m.indexOf(g), 1); else m.push(g); return true; }

// ---- feasts, each once a year
export const FEASTS = {
  newyear: { month: 0, name: 'New Year', act: 'Light the fireworks', c: ['#ffd84d', '#6ecbff', '#ffffff'], hi: 'Ten, nine, eight... Come, we light the fireworks together!', fact: 'The new year begins first on small islands in the Pacific Ocean, and last on others not far away.' },
  lantern: { month: 1, name: 'Lantern Festival', act: 'Let a lantern fly', c: ['#e2364f', '#ffc83d', '#ff7a4a'], hi: 'Write a wish in your head, and let your lantern go up.', fact: 'The Lantern Festival ends the Chinese New Year, on the first full moon.' },
  holi: { month: 2, name: 'Holi, the feast of colours', act: 'Throw colours', c: ['#ff4fa3', '#35c5e6', '#ffd84d'], hi: 'Today nobody stays clean! Choose a colour and throw it high!', fact: 'Holi comes from India. It welcomes the spring, and friends forgive each other.' },
  spring: { month: 3, name: 'Easter and spring', act: 'Look for eggs', c: ['#8fd8a8', '#ffd84d', '#ffb3d1'], hi: 'Twelve painted eggs are hidden here. Do you see them?', fact: 'Eggs stand for new life in many countries, much longer than there has been chocolate.' },
  eid: { month: 4, name: 'Eid', act: 'Share sweets', c: ['#1fae9b', '#ffffff', '#e8b33c'], hi: 'Eid Mubarak! Take some sweets, and give some to somebody.', fact: 'Eid comes after Ramadan, a month of fasting. Its day moves, because it follows the Moon.' },
  summer: { month: 5, name: 'Midsummer', act: 'Weave a flower crown', c: ['#ffd84d', '#ff8fc0', '#ffffff'], hi: 'The longest day! Six flowers make a crown. Shall we?', fact: 'In the far north the sun does not set at all around midsummer.' },
  music: { month: 6, name: 'The big music festival', act: 'Go on stage', c: ['#7b61e0', '#ff4fa3', '#35e0e6'], hi: 'Three days of music! Stand in the crowd, or go up on the stage and play.', fact: 'Sound needs about one second for 340 metres. The last row hears the drum later than it sees it.' },
  carnival: { month: 7, name: 'Carnival', act: 'Dance in the parade', c: ['#ff9d2e', '#62c76b', '#ff4fa3'], hi: 'Feathers, drums and a parade! Nobody dances wrong at a carnival.', fact: 'The samba of Brazil grew from the music of African people who were brought there.' },
  harvest: { month: 8, name: 'Harvest feast', act: 'Weigh the pumpkin', c: ['#ff9d2e', '#c8503a', '#e8b33c'], hi: 'The fields are full! How heavy is this giant?', fact: 'The heaviest pumpkins in the world weigh more than a small car.' },
  halloween: { month: 9, name: 'Halloween', act: 'Carve the pumpkin', c: ['#ff8a1f', '#5b3a8f', '#8fd84d'], hi: 'Booo! Did I scare you? A little? Take a costume from my box, and knock at the doors in town!', fact: 'It began over two thousand years ago as a Celtic feast at the end of summer. The first lanterns were turnips!' },
  diwali: { month: 10, name: 'Diwali, the feast of lights', act: 'Light the lamps', c: ['#ffb52e', '#e2466e', '#7b61e0'], hi: 'Happy Diwali! Every small lamp says: light is stronger than the dark.', fact: 'Diwali means a row of lamps. Families clean the house, light lamps and share sweets.' },
  christmas: { month: 11, name: 'Christmas', act: 'Decorate the tree', c: ['#e23b3b', '#1f8f5a', '#ffd84d'], hi: 'Merry Christmas! The tree is still bare. Will you help me?', fact: 'People in many cold countries bring a green tree inside, because it stays green all winter.' },
} as const;
export type FeastId = keyof typeof FEASTS; export const FEAST_IDS = Object.keys(FEASTS) as FeastId[];
export const feast = (t: Town): FeastId | null => FEAST_IDS.find((f) => FEASTS[f].month === monthOf(t)) ?? null;
/** On the big feasts the shops take a quarter off everything. Not on the very first day of the game. */
export const SALES: FeastId[] = ['newyear', 'eid', 'halloween', 'diwali', 'christmas']; export const sale = (t: Town): FeastId | null => { const f = today(t) ? feast(t) : null; return f && SALES.includes(f) ? f : null; };
export const cheaper = (t: Town, p: number) => (sale(t) && p > 1 ? p - Math.max(1, Math.floor(p / 4)) : p);
/** Selling a car brings half of its price, and one bill less. */
export function sellCar(t: Town, w: WareId): number { if (!isCar(w) || !t.bag[w]) return 0; delete t.bag[w]; t.wear = t.wear.filter((x) => x !== w); const n = Math.floor(ware(w).price / 2); t.coins += n; return n; }
/** The next one, and how many days until then. */
export function nextFeast(t: Town): { id: FeastId; days: number } { const m = monthOf(t), l = FEAST_IDS.map((id) => ({ id, days: (FEASTS[id].month - m + 12) % 12 })).sort((a, b) => a.days - b.days); return l[0]; }
/** Joining in brings something the first time each year. */
export function join(t: Town, f: FeastId) { const key = `${f}${yearOf(t)}`, first = !t.year.feasts.includes(key), ever = !t.year.feasts.some((x) => x.startsWith(f)); if (first) { t.year.feasts = [...t.year.feasts, key].slice(-40); t.coins += 4; t.trust++; t.needs.fun = 100; if (ever) t.stars++; } return { first, ever }; }

export function mendYear(t: Town, s: Partial<Town>) {
  const y = newYear(), o = (s.year && typeof s.year === 'object' ? s.year : null) as Partial<Year> | null, n = (x: unknown) => (Number.isFinite(Number(x)) ? Math.max(0, Math.min(1e6, Math.round(Number(x)))) : 0);
  if (!o) y.done = today(t); else { y.done = Math.min(n(o.done), today(t)); y.back = n(o.back); for (const l of LINE_IDS) { const v = n(o.open?.[l]); if (v) y.open[l] = v; } y.more = MORE.filter((g) => Array.isArray(o.more) && o.more.includes(g)); y.feasts = (Array.isArray(o.feasts) ? o.feasts : []).map(String).filter((x) => FEAST_IDS.some((f) => x.startsWith(f))).slice(-40); }
  t.year = y;
}
