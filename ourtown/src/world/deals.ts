// How people live together: saving, borrowing, voting, building with neighbours, and fair swaps.
import { lost } from './life.ts';
import { kind, type KindId, KINDS, type Town } from './town.ts';
type R = () => number;
const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));

// ---- bank
export const LOAN = { get: 10, back: 11, each: 3 };
/** The more people trust you, the more the bank lends, and the easier it is. */
export const CREDIT: { trust: number; name: string; get: number; back: number }[] = [{ trust: 0, name: 'New here', get: LOAN.get, back: LOAN.back }, { trust: 5, name: 'Known', get: 20, back: 21 }, { trust: 12, name: 'Trusted', get: 40, back: 42 }, { trust: 25, name: 'Very trusted', get: 80, back: 84 }];
export const credit = (trust: number) => CREDIT.filter((c) => trust >= c.trust).at(-1)!;
export const nextCredit = (trust: number) => CREDIT.find((c) => c.trust > trust) ?? null;
/** What goes back after each job: never less than 3, and never forever. */
export const share = (owe: number) => Math.max(LOAN.each, Math.ceil(owe / 8));
/** Buy now, pay later: the shop asks the bank, and the bank asks how much people trust you. One coin is the price of waiting. */
export function later(t: Town, price: number) { const miss = price - t.coins; if (miss <= 0 || t.trust < CREDIT[1].trust || t.bank.owe + miss + 1 > credit(t.trust).back) return null; return { now: t.coins, owe: miss + 1 }; }
export function payLater(t: Town, price: number) { const l = later(t, price); if (!l) return false; t.bank.owe += l.owe; t.coins = price; return true; }
export function deposit(t: Town, n: number) { n = Math.min(n, t.coins); t.coins -= n; t.bank.saved += n; return n; }
export function withdraw(t: Town, n: number) { n = Math.min(n, t.bank.saved); t.bank.saved -= n; t.coins += n; return n; }
export function borrow(t: Town) { if (t.bank.owe) return false; const c = credit(t.trust); t.bank.owe = c.back; t.coins += c.get; return true; }
/** Whoever pays everything back is trusted a little more. */
export function repay(t: Town, n: number) { n = Math.min(n, t.bank.owe, t.coins); t.bank.owe -= n; t.coins -= n; if (n && !t.bank.owe) t.trust++; return n; }
/** After each paid job: wages, a little back to the bank if you borrowed, and savings that grow. */
export function payday(t: Town, pay: number): { grew: number; back: number; less: number } {
  if (t.politics.laws.includes('wage')) pay++; const less = lost(t, pay); t.coins += pay - less; t.stars++; t.jobs++;
  const back = repay(t, share(t.bank.owe)), grew = Math.min(3, Math.floor(t.bank.saved / 10));
  t.bank.saved += grew; t.bank.grew += grew;
  return { grew, back, less };
}

// ---- the town builds together
export const PROJECTS = {
  play: { name: 'Playground', cost: 16, say: 'A slide and swings, for everybody!' },
  fountain: { name: 'Fountain', cost: 20, say: 'Cool water, and benches to sit and talk.' },
  bees: { name: 'Bee garden', cost: 24, say: 'Flowers for bees, and honey for us.' },
} as const;
export type ProjectId = keyof typeof PROJECTS;
export const VOTERS = { Bo: { play: 'Children need a place to play.', fountain: 'I love building pipes!', bees: 'Bees help our fruit grow.' }, 'Nana Plum': { play: 'I like to hear children laugh.', fountain: 'I need a bench to rest on.', bees: 'Flowers make me happy.' }, Pim: { play: 'My helpers have children.', fountain: 'Fresh water on hot days!', bees: 'Honey for my cakes!' }, Ada: { play: 'It costs the least.', fountain: 'Friends can meet there.', bees: 'It will grow every year.' } } as const;
export const choices = (t: Town) => (Object.keys(PROJECTS) as ProjectId[]).filter((p) => !t.hall.built.includes(p));
/** Four neighbours and one child: five votes, so two choices never end equal. */
export function vote(t: Town, two: [ProjectId, ProjectId], mine: ProjectId, r: R = Math.random) {
  const votes = Object.keys(VOTERS).map((who) => ({ who, for: two[int(r, 0, 1)] }));
  const n = (p: ProjectId) => votes.filter((v) => v.for === p).length + (mine === p ? 1 : 0);
  const won = n(two[0]) > n(two[1]) ? two[0] : two[1];
  t.hall.now = won; t.hall.fund = 0;
  return { votes, won, count: [n(two[0]), n(two[1])] as [number, number] };
}
/** For every coin the child gives, the neighbours give one too. */
export function give(t: Town, n: number): { gave: number; built: ProjectId | null } {
  const p = t.hall.now;
  if (!p) return { gave: 0, built: null };
  const gave = Math.min(n, t.coins, Math.ceil((PROJECTS[p].cost - t.hall.fund) / 2));
  t.coins -= gave; t.hall.fund = Math.min(PROJECTS[p].cost, t.hall.fund + gave * 2);
  if (t.hall.fund < PROJECTS[p].cost) return { gave, built: null };
  t.hall.built.push(p); t.hall.now = null; t.hall.fund = 0; t.stars++;
  return { gave, built: p };
}

// ---- swaps with neighbours: anybody can ask too much, so look at the price and not at the face
export interface Deal { from: number; things: KindId[]; cost: number; honest: boolean; asked?: boolean }
export const TRADERS = ['Kit', 'Lou', 'Sami', 'Rosa'];
const SWAP: KindId[] = ['chair', 'plant', 'lamp', 'rug', 'teddy', 'ball', 'table', 'armchair', 'picture', 'trophy', 'shelf', 'globe'];
export const value = (l: KindId[]) => l.reduce((s, k) => s + kind(k).price, 0);
export function offer(tricky: boolean, r: R = Math.random): Deal {
  const things = Array.from({ length: tricky ? int(r, 2, 3) : 1 }, () => SWAP[int(r, 0, SWAP.length - 1)]), v = value(things), kindOf = r();
  if (kindOf < 0.4) return { from: int(r, 0, 3), things, cost: Math.max(1, v - int(r, 0, 1)), honest: true };
  return { from: int(r, 0, 3), things, cost: v + int(r, 2, 4), honest: kindOf < 0.7 };
}
/** The deal for today, or null if it is over. A new one comes after the next job. */
export function today(t: Town, tricky: boolean, r: R = Math.random): Deal | null {
  if (t.hall.dealAt !== t.jobs) { t.hall.dealAt = t.jobs; t.hall.deal = offer(tricky, r); }
  return t.hall.deal;
}
export function accept(t: Town): 'coins' | 'fair' | 'dear' | null {
  const d = t.hall.deal;
  if (!d) return null;
  if (t.coins < d.cost) return 'coins';
  t.coins -= d.cost;
  for (const k of d.things) t.stock[k] = (t.stock[k] ?? 0) + 1;
  t.hall.deal = null;
  return d.cost > value(d.things) ? 'dear' : 'fair';
}
export function haggle(t: Town): 'fair' | 'lower' | 'gone' | null {
  const d = t.hall.deal;
  if (!d) return null;
  if (d.cost <= value(d.things)) { d.asked = true; return 'fair'; }
  if (d.honest) { d.cost = value(d.things); d.asked = true; return 'lower'; }
  t.hall.deal = null;
  return 'gone';
}

// ---- the market's pack: sometimes cheaper, sometimes not
export function pack(t: Town): { kind: KindId; n: number; price: number } {
  const l: KindId[] = ['chair', 'plant', 'teddy', 'lamp', 'globe'], k = l[t.jobs % l.length], n = 3;
  return { kind: k, n, price: kind(k).price * n + (t.jobs % 2 ? -2 : 1) };
}
export function buyPack(t: Town) { const p = pack(t); if (t.coins < p.price) return null; t.coins -= p.price; t.stock[p.kind] = (t.stock[p.kind] ?? 0) + p.n; return p; }
export function buyOne(t: Town, k: KindId) { const p = KINDS[k].price; if (t.coins < p) return false; t.coins -= p; t.stock[k] = (t.stock[k] ?? 0) + 1; return true; }

const whole = (n: unknown) => Math.max(0, Math.round(Number(n) || 0));
export function mendLife(t: Town, s: Partial<Town>) {
  const b = s.bank, h = s.hall;
  t.bank = { saved: whole(b?.saved), owe: Math.min(CREDIT.at(-1)!.back, whole(b?.owe)), grew: whole(b?.grew), visits: whole(b?.visits) };
  t.hall.built = [...new Set((Array.isArray(h?.built) ? h.built : []).filter((p) => p in PROJECTS))];
  t.hall.now = h?.now && h.now in PROJECTS && !t.hall.built.includes(h.now) ? h.now : null;
  t.hall.fund = t.hall.now ? Math.min(PROJECTS[t.hall.now].cost - 1, whole(h?.fund)) : 0;
  t.hall.dealAt = Number.isFinite(h?.dealAt) ? Math.round(h!.dealAt) : -1;
  const d = h?.deal;
  t.hall.deal = d && Array.isArray(d.things) && d.things.length && d.things.every((k) => k in KINDS) && whole(d.cost) > 0 ? { from: whole(d.from) % TRADERS.length, things: d.things.slice(0, 3), cost: whole(d.cost), honest: !!d.honest, asked: !!d.asked } : null;
  t.clean = Number.isFinite(s.clean) ? Math.round(s.clean!) : -1;
}
