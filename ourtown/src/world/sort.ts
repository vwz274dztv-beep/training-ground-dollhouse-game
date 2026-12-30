// Jobs where every thing has a right place: parcels at the post office, and litter in the park.
import type { Mode } from './bakery.ts';
export interface Thing { label: string; to: number; why: string }
export interface Round { type: string; line: string; shelves: string[]; things: Thing[]; done: boolean[]; tries: number; hints: number }
export const SORT: Record<string, string> = { same: 'Counting', tens: 'Tens and ones', add: 'Adding', take: 'Taking away', grams: 'Weight in grams and kilograms', times: 'Multiples and factors', turns: 'Angles', share: 'Fractions, decimals and per cent', litter: 'Caring for shared places' };
type R = () => number;
const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export const shuffle = <T>(l: T[], r: R = Math.random) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = int(r, 0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const round = (type: string, line: string, shelves: string[], things: Thing[]): Round => ({ type, line, shelves, things, done: things.map(() => false), tries: 0, hints: 0 });
/** Six places: every shelf gets at least one parcel. */
const spread = (r: R) => shuffle([0, 1, 2, 3, int(r, 0, 3), int(r, 0, 3)], r);

export function parcels(mode: Mode, level: number, r: R = Math.random): Round {
  if (mode === 'easy') {
    if (level === 0) { const a = int(r, 1, 3); return round('same', 'Count the dots. Which house is it?', [0, 1, 2, 3].map((i) => `House ${a + i}`), spread(r).map((to) => ({ label: '●'.repeat(a + to), to, why: `Touch each dot and count. Look for house ${a + to}!` }))); }
    if (level === 1) return round('tens', 'Which street is it? Look at the first number!', ['10 to 19', '20 to 29', '30 to 39', '40 to 49'], spread(r).map((to) => { const n = (to + 1) * 10 + int(r, 0, 9); return { label: `${n}`, to, why: `${n} has ${to + 1} ten${to ? 's' : ''}. Find the ${(to + 1) * 10} street!` }; }));
    if (level === 2) return round('add', 'Add the numbers to find the house!', [6, 7, 8, 9].map((n) => `House ${n}`), spread(r).map((to) => { const n = 6 + to, a = int(r, 2, n - 1), b = n - a; return { label: `${a} + ${b}`, to, why: `Start at ${Math.max(a, b)} and count ${Math.min(a, b)} more.` }; }));
    return round('take', 'Take away to find the house!', [5, 6, 7, 8].map((n) => `House ${n}`), spread(r).map((to) => { const n = 5 + to, b = int(r, 2, 6); return { label: `${n + b} − ${b}`, to, why: `Start at ${n + b} and count back ${b}.` }; }));
  }
  if (level === 0) {
    const g: [string, string][][] = [[['0.2 kg', '0.2 of 1000 g is 200 g.'], ['1/5 kg', 'Share 1000 g by 5.'], ['0.15 kg', '0.1 kg is 100 g. 0.05 kg is 50 g.'], ['0.09 kg', '0.01 kg is 10 g.']], [['0.3 kg', '0.1 kg is 100 g.'], ['2/5 kg', 'One fifth of 1000 g is 200 g.'], ['0.45 kg', '0.4 kg is 400 g.'], ['0.26 kg', '0.01 kg is 10 g.']], [['0.6 kg', '0.1 kg is 100 g.'], ['0.7 kg', '0.1 kg is 100 g.'], ['3/5 kg', 'One fifth of 1000 g is 200 g.'], ['0.55 kg', '0.5 kg is half of 1000 g.']], [['0.8 kg', '0.1 kg is 100 g.'], ['9/10 kg', 'One tenth of 1000 g is 100 g.'], ['4/5 kg', 'One fifth of 1000 g is 200 g.'], ['0.95 kg', 'It is nearly 1 kg.']]].map((l) => shuffle(l as [string, string][], r));
    return round('grams', 'How heavy is each parcel in grams?', ['up to 250 g', '251 to 500 g', '501 to 750 g', '751 g to 1 kg'], spread(r).map((to) => { const [label, why] = g[to].pop()!; return { label, to, why }; }));
  }
  if (level === 1) {
    const by = [4, 5, 7, 9], seen = new Set<number>();
    return round('times', 'Which number divides it with nothing left?', by.map((n) => `÷ ${n}`), spread(r).map((to) => { let n = 0; do n = by[to] * int(r, 3, 13); while (seen.has(n) || by.some((d, i) => i !== to && n % d === 0)); seen.add(n); return { label: `${n}`, to, why: by.map((d) => (d === by[to] ? `${d} × ${n / d - 1} is ${n - d}. What comes next?` : '')).join('') }; }));
  }
  if (level === 2) {
    const g: [string, string][][] = [[['½ of 90°', 'Half of 90 is 45.'], ['3 × 25°', 'Three quarters of a hundred.'], ['90° − 12°', 'Taking away makes it smaller than 90.'], ['360° ÷ 8', 'Halve 360 three times.']], [['¼ turn', 'A full turn is 360°.'], ['180° ÷ 2', 'Half of a straight line.'], ['2 × 45°', 'Double 45.'], ['360° ÷ 4', 'Share a full turn by 4.']], [['90° + 35°', 'More than a corner, less than a line.'], ['3 × 50°', 'Three fifties.'], ['180° − 20°', 'A bit less than a straight line.'], ['⅓ turn', 'Share 360 by 3.']], [['¾ turn', 'One quarter turn is 90°.'], ['2 × 110°', 'Double 110.'], ['360° − 60°', 'A bit less than a full turn.'], ['5 × 45°', 'Four times 45 is 180.']]].map((l) => shuffle(l as [string, string][], r));
    return round('turns', 'How big is the angle on each parcel?', ['under 90°', 'just 90°', '91° to 179°', 'over 180°'], spread(r).map((to) => { const [label, why] = g[to].pop()!; return { label, to, why }; }));
  }
  const g: [string, string][][] = [[['1/4', 'Share 100 by 4.'], ['0.25', 'Hundredths are per cent.'], ['3/12', 'Make the fraction simpler: share both by 3.'], ['5/20', 'Make the fraction simpler: share both by 5.']], [['2/5', 'One fifth is 20%.'], ['0.4', '0.1 is 10%.'], ['8/20', 'One twentieth is 5%.'], ['4/10', 'One tenth is 10%.']], [['3/5', 'One fifth is 20%.'], ['0.6', '0.1 is 10%.'], ['9/15', 'Make the fraction simpler: share both by 3.'], ['12/20', 'One twentieth is 5%.']], [['3/4', 'One quarter is 25%.'], ['0.75', 'Hundredths are per cent.'], ['6/8', 'Make the fraction simpler: share both by 2.'], ['15/20', 'One twentieth is 5%.']]].map((l) => shuffle(l as [string, string][], r));
  return round('share', 'Find the same amount in per cent!', ['25%', '40%', '60%', '75%'], spread(r).map((to) => { const [label, why] = g[to].pop()!; return { label, to, why }; }));
}
export const LITTER = { paper: [0, 'Paper can become new paper.'], carton: [0, 'A box is thick paper.'], bottle: [1, 'Old glass can become a new bottle.'], jar: [1, 'You can see through it. It is glass.'], can: [2, 'A can is metal. It can be used again.'], cup: [2, 'Light and bendy. It is plastic.'], apple: [3, 'Food scraps turn into good soil.'], banana: [3, 'Food scraps turn into good soil.'] } as const;
export const litter = (r: R = Math.random): Round => round('litter', 'Can you help me tidy? Each thing has its own bin.', ['Paper', 'Glass', 'Cans + plastic', 'Food'], shuffle(Object.entries(LITTER), r).map(([label, [to, why]]) => ({ label, to, why })));
/** Puts a thing in a place. A miss only says something useful. */
export function sortOne(o: Round, i: number, to: number): { ok: boolean; line: string } {
  if (o.done[i]) return { ok: false, line: '' };
  if (o.things[i].to === to) { o.done[i] = true; return { ok: true, line: o.type === 'litter' ? o.things[i].why : '' }; }
  o.tries++;
  return { ok: false, line: o.things[i].why };
}
export const finished = (o: Round) => o.done.every(Boolean);
export function mendRound(x: Partial<Round> | null | undefined): Round | null {
  if (!x || !(x.type! in SORT) || typeof x.line !== 'string' || !Array.isArray(x.shelves) || x.shelves.length !== 4 || !Array.isArray(x.things) || !Array.isArray(x.done) || x.things.length !== x.done.length || !x.things.length) return null;
  if (!x.things.every((t) => t && typeof t.label === 'string' && typeof t.why === 'string' && [0, 1, 2, 3].includes(t.to) && (x.type !== 'litter' || t.label in LITTER))) return null;
  return { type: x.type!, line: x.line, shelves: x.shelves.map(String), things: x.things, done: x.done.map(Boolean), tries: Number(x.tries) || 0, hints: Number(x.hints) || 0 };
}
