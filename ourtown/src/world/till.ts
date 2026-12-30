// The market job: the same counter as the bakery, but the box is a dish and the treats are coins.
import { money, SHIFT, type Mode, type Order, type Shift } from './bakery.ts';
export const GOODS = ['apple', 'milk', 'bread', 'cheese', 'juice'] as const;
export type Good = (typeof GOODS)[number];
export const COINS = { easy: ['c1', 'c2', 'c5', 'c10'], tricky: ['p10', 'p20', 'p50', 'p100'] } as const;
export const worth = (k: string) => Number(k.slice(1));
export const said = (n: number, mode: Mode) => (mode === 'easy' ? `${n}` : money(n));
export const sum = (box: readonly string[]) => box.reduce((s, k) => s + worth(k), 0);
export const TILL: Record<string, string> = { pay: 'Counting money', change: 'Giving change', two: 'Adding and giving change', off: 'Per cent of a price', each: 'Price for one, price for many' };
const int = (r: () => number, a: number, b: number) => a + Math.floor(r() * (b - a + 1));

export function askTill(mode: Mode, level: number, r: () => number = Math.random): Order {
  const a = GOODS[int(r, 0, 4)], b = GOODS[(GOODS.indexOf(a) + int(r, 1, 4)) % 5];
  const make = (type: string, total: number, cost: number, line: string, show: string[]): Order => ({ type, line, task: line, show, want: {}, total, cost, tries: 0, hints: 0 });
  if (mode === 'easy') {
    if (level < 2) { const n = level ? int(r, 6, 14) : int(r, 2, 7); return make('pay', n, 0, `The ${a} costs ${n}. Help me pay!`, [a, '=', `${n}`]); }
    const paid = level === 2 ? 10 : 20, n = level === 2 ? int(r, 4, 9) : int(r, 8, 18);
    return make('change', paid - n, n, `The ${a} costs ${n}. I gave ${paid}. My change?`, [`${paid}`, '−', `${n}`, a]);
  }
  if (level === 0) { const n = int(r, 11, 46) * 10; return make('change', 500 - n, n, `The ${a} costs ${money(n)}. I gave 5.00. My change?`, ['5.00', '−', money(n)]); }
  if (level === 1) { const n = int(r, 12, 38) * 10, m = int(r, 9, 42) * 10; return make('two', 1000 - n - m, n + m, `${a}: ${money(n)}, ${b}: ${money(m)}. I gave 10.00. My change?`.replace(/^./, (c) => c.toUpperCase()), ['10.00', '−', a, '−', b]); }
  if (level === 2) { const [p, pc] = ([[200, 10], [300, 10], [400, 10], [250, 20], [350, 20], [450, 20], [400, 25], [600, 25], [500, 30], [300, 30]] as const)[int(r, 0, 9)]; return make('off', p - (p * pc) / 100, pc, `The ${a} was ${money(p)}. Today it is ${pc}% off. Help me pay!`, [money(p), `−${pc}%`]); }
  const one = int(r, 3, 9) * 10, n = int(r, 2, 4), m = n + int(r, 1, 3);
  return make('each', one * m, n, `${n} ${a}s cost ${money(one * n)}. I want ${m}. Help me pay!`.replace('breads', 'loaves').replace('milks', 'bottles of milk'), [`${n} = ${money(one * n)}`, `${m} = ?`]);
}
export function checkTill(o: Order, box: string[], mode: Mode): { ok: boolean; line: string } {
  const s = sum(box), n = (x: number) => said(x, mode);
  if (s === o.total) return { ok: true, line: '' };
  if (!box.length) return { ok: false, line: 'The dish is empty! Coins, please.' };
  if (o.type === 'pay') return { ok: false, line: s < o.total ? `That is ${n(s)}. We need ${n(o.total)}.` : `That is ${n(s)}. A little too much!` };
  if (mode === 'easy') return { ok: false, line: `That is ${n(s)}. Count up from ${o.cost} to ${o.cost + o.total}.` };
  return { ok: false, line: `That is ${n(s)}. It should be ${s < o.total ? 'more' : 'less'}.` };
}
export function stepTill(o: Order, box: string[], mode: Mode): { put?: string; out?: number } {
  const left = o.total - sum(box);
  if (left === 0) return {};
  const least = box.reduce((m, k, i) => (worth(k) < worth(box[m]) ? i : m), 0);
  if (left < 0) return { out: box.length - 1 };
  let need = 0, rest = left;
  for (const k of [...COINS[mode]].reverse()) { need += Math.floor(rest / worth(k)); rest %= worth(k); }
  if (box.length + need > 12) return { out: least }; // too many little coins to fit the rest
  return { put: [...COINS[mode]].reverse().find((k) => worth(k) <= left)! };
}
const START: Record<string, (o: Order, m: Mode) => string> = {
  pay: (o) => `Start with a big coin that is not more than ${o.total}.`, change: (o, m) => `Count up from ${said(o.cost, m)}. How far is it?`,
  two: () => 'Add the two prices first. Then count up to 10.00.', off: (o) => `Find 10% first. Then think how many tens are in ${o.cost}%.`, each: (o) => `How much is one? Share by ${o.cost} first.`,
};
export function hintTill(o: Order, box: string[], mode: Mode) {
  o.hints++;
  const c = checkTill(o, box, mode);
  o.line = c.ok ? 'It looks right. Ring the bell!' : o.hints > 1 && box.length ? c.line : START[o.type](o, mode);
}
export function mendTill(x: Partial<Shift> | undefined, mode: Mode, level: number): Shift {
  const o = x?.order, fine = o && o.type in TILL && typeof o.line === 'string' && typeof o.task === 'string' && Array.isArray(o.show) && [o.total, o.cost, o.tries, o.hints].every(Number.isFinite) && o.total > 0 && (mode === 'easy' || o.total % 10 === 0);
  if (!fine) return { served: 0, box: [], order: askTill(mode, level) };
  return { served: Math.min(SHIFT - 1, Math.max(0, Math.round(Number(x!.served) || 0))), box: (Array.isArray(x!.box) ? x!.box : []).filter((b: string) => (COINS[mode] as readonly string[]).includes(b)).slice(0, 12), order: o };
}
