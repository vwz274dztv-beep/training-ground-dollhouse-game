// The life of a football player: clubs, contracts, matches, brand deals and the golden boot. All clubs and brands are invented. No drawing here.
import type { Mode, Note } from './bakery.ts';
import { payday } from './deals.ts';
import { change } from './fans.ts';
import { mix, rank } from './ranks.ts';
import type { Town } from './town.ts';

export const CLUBS = {
  tide: { name: 'Tidewater', colour: '#1f9fb0', about: 'By the sea. They run all day.' }, fox: { name: 'Foxfield', colour: '#e0672e', about: 'Clever passes and a loud little crowd.' }, polar: { name: 'Polar Lights', colour: '#7b61e0', about: 'From the north. Calm heads, hard shots.' },
} as const;
export type ClubId = keyof typeof CLUBS; export const CLUB_IDS = Object.keys(CLUBS) as ClubId[];
export const LEAGUE = ['Street league', 'Youth league', 'First league', 'Country cup', 'World stage'];
export interface Pro { club: ClubId | ''; wage: number; left: number; games: number; goals: number; wins: number; boots: number; brand: BrandId | ''; ads: number; done: string[] }
export const newPro = (): Pro => ({ club: '', wage: 0, left: 0, games: 0, goals: 0, wins: 0, boots: 0, brand: '', ads: 0, done: [] });
export const league = (t: Town) => rank(t.paths.sport.n);

// ---- contracts: a present at once, or more for every match. Whoever adds it up sees which one is better.
export interface Offer { club: ClubId; once: number; wage: number; games: number }
export const worth = (o: Offer) => o.once + o.wage * o.games;
export function offers(t: Town, mode: Mode, r: () => number = Math.random): Offer[] {
  const up = league(t), int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1)), clubs = mix(r, CLUB_IDS).filter((c) => c !== t.pro.club || t.pro.left > 0).slice(0, 2), easy = mode === 'easy', games = easy ? 3 : int(4, 6);
  const wage = 4 + up * 3, a: Offer = { club: clubs[0], once: easy ? 2 : int(5, 9) + up, wage: wage + (easy ? 2 : 3), games }, b: Offer = { club: clubs[1], once: easy ? 8 : int(16, 22) + up * 2, wage, games }; if (worth(a) === worth(b)) a.once++; return r() < 0.5 ? [a, b] : [b, a];
}
export function sign(t: Town, o: Offer) { Object.assign(t.pro, { club: o.club, wage: o.wage, left: o.games }); t.coins += o.once; change(t, 10 + league(t) * 20, `You play for ${CLUBS[o.club].name} now.`); }

// ---- brands
export interface Brand { name: string; slogan: string; ask: string; fans: number; once: number; per: number; games: number; trust: number; later: string; colour: string }
export const BRANDS = {
  water: { name: 'Hill Spring', slogan: 'Water. That is all!', ask: 'We sell plain water. It is good after sport, and we never say more than that.', fans: 20, once: 6, per: 2, games: 3, trust: 1, later: 'Your little fans drink more water now. Their parents say thank you.', colour: '#3a9fd8' },
  boots: { name: 'Kite Boots', slogan: 'You do the running!', ask: 'Light boots for quick feet. Our workers are paid well, you may visit them.', fans: 100, once: 15, per: 4, games: 4, trust: 0, later: 'The boots are good, and you can look everybody in the eye.', colour: '#1f8f6a' },
  boom: { name: 'Boom Fizz', slogan: 'Drink it and score!', ask: 'It is sugar with bubbles. We say it makes you score. Nobody will check! We pay double.', fans: 100, once: 30, per: 8, games: 4, trust: -4, later: 'A doctor explained on television that Boom Fizz helps nobody to score. Children feel tricked, and they saw your face on it.', colour: '#e2466e' },
  watch: { name: 'Moonhour', slogan: 'On time, every time', ask: 'A fine watch for a fine player. Four photos and one short film.', fans: 800, once: 45, per: 8, games: 5, trust: 0, later: 'The film is everywhere. Even Grandpa Nils has seen it.', colour: '#c9942a' },
  world: { name: 'Orbit Sports', slogan: 'The whole world plays', ask: 'Your own shirts, all over the world. A part of the money builds pitches for children.', fans: 4000, once: 90, per: 15, games: 6, trust: 2, later: 'Eleven new pitches this year. On one of them a girl wears your number.', colour: '#5b46c9' },
} as const satisfies Record<string, Brand>;
export type BrandId = keyof typeof BRANDS; export const BRAND_IDS = Object.keys(BRANDS) as BrandId[];
export const brand = (b: BrandId): Brand => BRANDS[b];
export const calls = (t: Town) => BRAND_IDS.filter((b) => t.fans.n >= brand(b).fans && t.pro.brand !== b && !t.pro.done.includes(b)).slice(-3);
export function deal(t: Town, b: BrandId) { if (t.pro.brand || !t.pro.club || t.fans.n < brand(b).fans) return false; t.pro.brand = b; t.pro.ads = brand(b).games; t.coins += brand(b).once; change(t, 15 + t.fans.n * 0.04, `You are the face of ${brand(b).name}.`); return true; }

// ---- a match
/** Every third win is a big one. */
export const GOLD = 3; export const golds = (t: Town) => Math.floor(t.pro.wins / GOLD);
export interface Pay { wage: number; goals: number; ad: number; all: number; back: number; fame: number; up: number; won: boolean; gold: boolean; boot: boolean; end: boolean; news: Brand | null }
/** After the match. `goals` are your own, `ours` are those of the whole team. A draw is a result, too. */
export function played(t: Town, goals: number, them: number, ours = goals): Pay {
  const p = t.pro, was = league(t), b = p.brand ? brand(p.brand) : null, wage = p.club ? p.wage : 2, ad = b ? b.per : 0, all = wage + ours + ad, fame = p.club ? 2 + ours + was : 1;
  p.games++; p.goals += goals; const won = ours > them; if (won) p.wins++; const gold = won && p.wins % GOLD === 0; if (gold) { t.stock.trophy = (t.stock.trophy ?? 0) + 1; t.stars++; t.fame += 4; } t.paths.sport.n++; t.paths.sport.shows++; t.fame += fame; const { back } = payday(t, all);
  let news: Brand | null = null; if (b && --p.ads <= 0) { news = b; p.done = [...p.done.filter((x) => x !== p.brand), p.brand].slice(-2); p.brand = ''; p.ads = 0; t.trust = Math.max(0, t.trust + b.trust); }
  const end = !!p.club && --p.left <= 0; if (end) p.left = 0;
  const boot = Math.floor(p.goals / 25) > p.boots; if (boot) { p.boots++; t.stock.trophy = (t.stock.trophy ?? 0) + 1; t.stars += 2; t.fame += 8; }
  return { wage, goals: ours, ad, all, back, fame, up: league(t) > was ? league(t) : 0, won, gold, boot, end, news };
}
export const matchNote = (tries: number, seconds: number, level: number): Note => ({ at: Date.now(), topic: 'Comparing offers', theme: 'How we organize ourselves', concept: 'Function', atl: 'Thinking skills', tries, hints: 0, seconds, level });
export function mendPro(s: unknown): Pro {
  const p = newPro(), x = (s && typeof s === 'object' ? s : {}) as Partial<Pro>, n = (v: unknown, top = 1e6) => Math.max(0, Math.min(top, Math.round(Number(v)) || 0));
  if (Object.hasOwn(CLUBS, x.club ?? '')) p.club = x.club!; for (const k of ['wage', 'left', 'games', 'goals', 'wins', 'boots', 'ads'] as const) p[k] = n(x[k]); if (Object.hasOwn(BRANDS, x.brand ?? '') && p.ads) p.brand = x.brand!; else p.ads = 0;
  p.done = (Array.isArray(x.done) ? x.done : []).filter((b) => Object.hasOwn(BRANDS, String(b))).slice(-2); return p;
}
