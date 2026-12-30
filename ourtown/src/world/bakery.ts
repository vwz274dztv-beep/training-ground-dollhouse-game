// The first job: packing boxes at the bakery. The learning hides in what the customers ask for.
export const BAKES = ['bun', 'cookie', 'cupcake', 'doughnut'] as const;
export type Bake = (typeof BAKES)[number];
export const PRICE: Record<Bake, number> = { bun: 80, cookie: 45, cupcake: 125, doughnut: 95 };
export const ROOM = 12; // what fits in a box
export type Mode = 'easy' | 'tricky';
export interface Order { type: string; line: string; task: string; show: (Bake | string)[]; want: Partial<Record<Bake, number>>; total: number; cost: number; tries: number; hints: number }
export interface Skill { level: number; smooth: number }
/** One shift: who is served, what is in the box, and what is wished for. */
export interface Shift { served: number; box: Bake[]; order: Order }
/** For the grown-up page later: what was practised and how it went. */
export interface Note { at: number; topic: string; theme: string; concept: string; atl: string; tries: number; hints: number; seconds: number; /** How hard the task was, 0 to 3. */ level?: number; /** How many customers this task weighs. */ parts?: number }
export const TOPIC: Record<string, string> = { count: 'Counting', two: 'Counting', rest: 'Number bonds', half: 'Fractions of a number', parts: 'Fractions of a number', spend: 'Decimals and money', ratio: 'Ratio and per cent' };
export const TAGS = { theme: 'How we organize ourselves', concept: 'Function', atl: 'Thinking skills' };
export const SHIFT = 3, PAY = 3;

const int = (r: () => number, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
const some = (r: () => number, n: number) => { const l = [...BAKES]; const out: Bake[] = []; while (out.length < n) out.push(l.splice(Math.floor(r() * l.length), 1)[0]); return out; };
export const many = (b: Bake, n: number) => (n === 1 ? b : `${b}s`);
export const money = (c: number) => (c / 100).toFixed(2);
export const count = (box: Bake[], b: Bake) => box.filter((x) => x === b).length;
export const cost = (box: Bake[]) => box.reduce((s, b) => s + PRICE[b], 0);

export function ask(mode: Mode, level: number, r: () => number = Math.random): Order {
  const make = (type: string, want: Order['want'], line: string, show: Order['show']): Order => {
    const total = Object.values(want).reduce((a, b) => a + b, 0);
    return { type, line, task: line, show, want, total, cost: Object.entries(want).reduce((a, [b, n]) => a + PRICE[b as Bake] * n, 0), tries: 0, hints: 0 };
  };
  const [a, b, c] = some(r, 3);
  if (mode === 'easy') {
    if (level === 0) { const n = int(r, 2, 5); return make('count', { [a]: n }, `${n} ${many(a, n)}, please!`, [`${n}`, a]); }
    if (level === 1) { const n = int(r, 1, 4), m = int(r, 1, 4); return make('two', { [a]: n, [b]: m }, `${n} ${many(a, n)} and ${m} ${many(b, m)}!`, [`${n}`, a, '+', `${m}`, b]); }
    const total = level === 2 ? int(r, 4, 6) : int(r, 7, 10), n = int(r, 1, total - 1);
    return make('rest', { [a]: n, [b]: total - n }, `${total} in the box. ${n} ${many(a, n)}, the rest ${b}s!`, [`${total}`, '=', `${n}`, a, '+', '?', b]);
  }
  if (level === 0) { const [t, f, d] = [[8, '½', 2], [12, '⅓', 3], [8, '¼', 4], [10, '⅕', 5], [12, '¼', 4], [9, '⅓', 3]][int(r, 0, 5)] as [number, string, number]; return make('half', { [a]: t / d, [b]: t - t / d }, `A box of ${t}. ${f} are ${a}s, the rest are ${b}s.`, [`${t}:`, f, a, '+', b]); }
  if (level === 1) { const [f, g, x, y] = [['¼', '½', 3, 6], ['⅓', '½', 4, 6], ['⅙', '¾', 2, 9], ['¼', '⅓', 3, 4]][int(r, 0, 3)] as [string, string, number, number]; return make('parts', { [a]: x, [b]: y, [c]: 12 - x - y }, `A dozen: ${f} ${a}s, ${g} ${b}s, and ${c}s for the rest.`, ['12:', f, a, g, b, '+', c]); }
  if (level === 2) { const n = int(r, 1, 3), m = int(r, 1, 3), o = make('spend', { [a]: n, [b]: m }, '', []); const line = `Exactly ${o.total} treats that cost ${money(o.cost)} in all.`; return { ...o, line, task: line, show: [`${o.total}`, '=', money(o.cost)] }; }
  const [t, pc, k] = [[10, 40, 2], [12, 25, 2], [10, 20, 3], [8, 25, 2]][int(r, 0, 3)], n = (t * pc) / 100, m = (t - n) / (k + 1);
  return make('ratio', { [a]: n, [b]: m * k, [c]: m }, `A box of ${t}. ${pc}% ${a}s, and ${k} ${b}s for every ${many(c, 1)}.`, [`${t}:`, `${pc}%`, a, `${k} : 1`, b, c]);
}

/** Looks in the box. Never "wrong": it says what is there, or what is missing. */
export function check(o: Order, box: Bake[], mode: Mode): { ok: boolean; line: string } {
  const no = (line: string) => ({ ok: false, line });
  if (!box.length) return no('An empty box! That is very light.');
  if (o.type === 'spend') {
    if (box.length !== o.total) return no(`I count ${box.length}. The wish is ${o.total} treats.`);
    return cost(box) === o.cost ? { ok: true, line: '' } : no(`This box costs ${money(cost(box))}. The wish is ${money(o.cost)}.`);
  }
  const odd = BAKES.find((b) => count(box, b) && !o.want[b]);
  if (odd) return no(`Ooh, a ${odd}! Nice, but not in this box.`);
  if (mode === 'tricky' && box.length !== o.total) return no(`The box has ${box.length}. It should have ${o.total}.`);
  for (const b of BAKES) {
    const n = count(box, b), w = o.want[b] ?? 0;
    if (n === w) continue;
    if (mode === 'tricky') return no(`Look at the ${b}s again. ${n} is ${n < w ? 'too few' : 'too many'}.`);
    return no(n < w ? `${w - n} more ${many(b, w - n)}!` : `Oops, take out ${n - w} ${many(b, n - w)}!`);
  }
  return { ok: true, line: '' };
}
const START: Record<string, (o: Order) => string> = {
  count: (o) => `Count with me. Put in one ${key(o)[0]}!`, two: (o) => `Start with the ${key(o)[0]}s!`,
  rest: (o) => `First ${o.want[key(o)[0]]} ${many(key(o)[0], o.want[key(o)[0]]!)}. Then fill up to ${o.total}!`,
  half: (o) => `Split ${o.total} into equal groups first.`, parts: () => 'Find each fraction of 12, one at a time.',
  spend: () => 'Look at the price tags. Try one dearer treat first.', ratio: (o) => `Find the per cent of ${o.total} first. Then share the rest.`,
};
const key = (o: Order) => Object.keys(o.want) as Bake[];
/** One step that helps: put this in, take this out, or ring the bell. */
export function step(o: Order, box: Bake[]): { put?: Bake; out?: number } {
  const out = box.findIndex((b, i) => count(box.slice(0, i + 1), b) > (o.want[b] ?? 0));
  if (o.type === 'spend' && box.length === o.total && cost(box) === o.cost) return {};
  if (out >= 0) return { out };
  const next = key(o).find((b) => count(box, b) < o.want[b]!);
  return next ? { put: next } : {};
}
export function hint(o: Order, box: Bake[], mode: Mode) {
  o.hints++;
  const c = check(o, box, mode);
  o.line = c.ok ? 'It looks perfect. Ring the bell!' : box.length ? c.line : START[o.type](o);
}
/** Quietly easier or harder, from how it went. */
export function adjust(s: Skill, o: Order) {
  if (o.tries >= 3 || o.hints >= 3) { s.level = Math.max(0, s.level - 1); s.smooth = 0; }
  else if (o.tries === 0 && o.hints === 0) { if (++s.smooth >= 2) { s.level = Math.min(3, s.level + 1); s.smooth = 0; } }
}
export function mendShift(x: Partial<Shift> | undefined, mode: Mode, level: number): Shift {
  const o = x?.order;
  const ok = o && o.type in TOPIC && typeof o.line === 'string' && typeof o.task === 'string' && Array.isArray(o.show) && o.want && Object.keys(o.want).every((b) => BAKES.includes(b as Bake)) && [o.total, o.cost, o.tries, o.hints].every(Number.isFinite);
  if (!ok) return { served: 0, box: [], order: ask(mode, level) };
  return { served: Math.min(SHIFT - 1, Math.max(0, Math.round(Number(x!.served) || 0))), box: (Array.isArray(x!.box) ? x!.box : []).filter((b) => BAKES.includes(b)).slice(0, ROOM), order: o };
}
