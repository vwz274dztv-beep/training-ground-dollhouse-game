// The football shirt: your own colours, pattern and number. All of them are our own design. No drawing here.
export const CUTS = { plain: 'Plain', sash: 'Sash', halves: 'Two halves', zigzag: 'Zigzag', dots: 'Dots' } as const;
export type StripCut = keyof typeof CUTS;
/** Shirt and second colour. */
export const PAIRS: [string, string][] = [['#ffffff', '#2d2350'], ['#ff6f59', '#ffe9c9'], ['#18a999', '#fff3c4'], ['#7b4fd0', '#ffd23f'], ['#9be8c7', '#5b2a6b'], ['#2b2b38', '#ff9d2e'], ['#ff8fc0', '#3a2a5a'], ['#3f7fe0', '#ffb347']];
export interface Strip { cut: StripCut; pair: number; num: number }
export const newStrip = (): Strip => ({ cut: 'plain', pair: 0, num: 7 });
export function mendStrip(s: unknown): Strip {
  const x = (s && typeof s === 'object' ? s : {}) as Partial<Strip>, n = newStrip(), int = (v: unknown, a: number, b: number, d: number) => (Number.isInteger(v) && (v as number) >= a && (v as number) <= b ? (v as number) : d);
  return { cut: Object.hasOwn(CUTS, String(x.cut)) ? x.cut! : n.cut, pair: int(x.pair, 0, PAIRS.length - 1, 0), num: int(x.num, 1, 99, 7) };
}
/** What a shirt needs to be drawn. */
export interface Shirt { cut: StripCut; c2: string; num: number }
export const shirt = (s: Strip): { top: string; legs: string; strip: Shirt } => ({ top: PAIRS[s.pair][0], legs: PAIRS[s.pair][1], strip: { cut: s.cut, c2: PAIRS[s.pair][1], num: s.num } });
const rgb = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const apart = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]); };
/** Two teams never look the same: the guests change when their colour is too close to yours. */
export const against = (mine: string, club: string): [string, string] => (apart(mine, club) > 150 ? [club, '#ffffff'] : apart(mine, '#ffffff') > 150 ? ['#ffffff', club] : ['#ffc83d', club]);
