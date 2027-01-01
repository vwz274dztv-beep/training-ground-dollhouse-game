// Ups and downs. Somebody asks, you decide, and some days later the result comes back: from rags to riches, down again, and up once more.
// A fall is never the end. What you worked for is only put away, and it comes back when you have climbed up again. No drawing here.
import { WARES, type WareId } from './goods.ts';
import { info } from './business.ts';
import { built } from './palace.ts';
import type { Town } from './town.ts';
import type { Dress } from '../three/person.ts';

export interface Effect { coins?: number; /** This part of all your coins is gone. */ part?: number; trust?: number; fame?: number; /** Into the bank. */ save?: number; fired?: true; /** Repairs: the bank pays first, then the purse. */ storm?: number }
export interface Pick { say: string; reply: string; now?: Effect; days: number; later: string; then?: Effect; kind: 'wise' | 'kind' | 'risky' }
export interface Card { from: string; d: Dress; need: (t: Town) => boolean; line: string; picks: Pick[]; talk: string }
const D = (skin: string, hair: string, style: string, top: string, more: Partial<Dress> = {}): Dress => ({ skin, hair, style, top, legs: '#2d2350', ...more });
const FLINT = D('#e0a272', '#2d1b3d', 'short', '#ffffff', { coat: '#3f6b4f', trim: true, shades: true });
export const CARDS: Record<string, Card> = {
  double: { from: 'Mr Flint', d: FLINT, need: (t) => t.coins >= 20, line: 'Give me your coins today, and tomorrow you get double! No risk! Only for you, and only today!', talk: 'Somebody promised double money with no risk. How can you tell that an offer is too good to be true?', picks: [
    { say: 'Take most of my coins!', reply: 'Wonderful! You will be so rich. Do not call me, I call you.', now: { part: 0.8 }, days: 2, later: 'Mr Flint does not answer. His office is empty, and so is your purse. "No risk" and "only today" were the warning.', kind: 'risky' },
    { say: 'Only 5 coins, to try', reply: 'Hmm. Better than nothing.', now: { coins: -5 }, days: 2, later: 'The 5 coins are gone. But you only gave what you could lose, and now you know the trick.', then: { trust: 1 }, kind: 'wise' },
    { say: 'No. Nobody can promise that', reply: 'Your loss! Ha!', days: 2, later: 'The police found Mr Flint. Many people lost their coins, and you told your neighbours in time.', then: { trust: 3 }, kind: 'wise' }] },
  party: { from: 'Star Party Ltd', d: D('#f7d3b0', '#e2466e', 'bob', '#b79bff', { chain: true }), need: (t) => t.fame >= 6 || t.coins >= 35, line: 'All famous people give a golden party. Gold plates, gold cake! You pay later, so easy. Shall we?', talk: 'A golden party "to pay later" had a big bill. What is good about paying later, and what is dangerous?', picks: [
    { say: 'Yes, the biggest one!', reply: 'Everybody is talking about you! The bill comes later.', now: { fame: 4 }, days: 3, later: 'The bill is here: 60 coins. The plates were not even real gold, and most guests did not know your name.', then: { coins: -60 }, kind: 'risky' },
    { say: 'A small one, with friends', reply: 'Pizza and music? Well. Cosy, I suppose.', now: { coins: -6, trust: 2 }, days: 2, later: 'Your friends still laugh about that evening. They washed the plates, too.', then: { trust: 1 }, kind: 'kind' },
    { say: 'No party now', reply: 'Boring! But clever.', days: 2, later: 'You still have your coins. Nobody forgot you.', then: { trust: 1 }, kind: 'wise' }] },
  skip: { from: 'Sunny', d: D('#f0c39a', '#f0b429', 'long', '#4fb0f0', { shades: true }), need: (t) => t.jobs >= 4, line: 'Come to the beach! Three days, no work. Just do not tell anybody. They will not even notice!', talk: 'Going away without telling the boss cost trust and coins. What is the difference between a holiday and not turning up?', picks: [
    { say: 'I come, and I tell nobody', reply: 'Yeah! Beach!', days: 2, later: 'People stood in front of a closed door and waited for you. Somebody else has your shifts now.', then: { coins: -10, trust: -4, fired: true }, kind: 'risky' },
    { say: 'First I ask for a free day', reply: 'You ask? Okay, good idea.', days: 2, later: '"Of course," said your boss. "You asked, so I could plan." You had a free day and kept your place.', then: { trust: 2 }, kind: 'wise' },
    { say: 'Not today, people wait for me', reply: 'See you on Sunday, then!', days: 1, later: 'It was a busy day, and you were there. Your boss put 6 extra coins on the table.', then: { coins: 6, trust: 1 }, kind: 'wise' }] },
  watch: { from: 'Man at the corner', d: D('#e0a272', '#7b4a2a', 'short', '#4b3a5a', { hat: 'brim' }), need: (t) => t.coins >= 12, line: 'Psst. A real gold watch. In the shop it costs 35, from me only 12. Do not ask where it comes from.', talk: 'A very cheap watch turned out to be stolen. Why is it wrong to buy something when you guess it was stolen?', picks: [
    { say: 'I buy it, so cheap!', reply: 'Quick, put it away!', now: { coins: -12 }, days: 2, later: 'The watch belongs to Joy. It was stolen from her. It goes back to her, and your 12 coins are gone.', then: { trust: -3 }, kind: 'risky' },
    { say: 'Where does it come from?', reply: 'You ask too much. Bye!', days: 2, later: 'He ran away. A good question was enough.', then: { trust: 1 }, kind: 'wise' },
    { say: 'I tell the police', reply: 'What? No, wait!', days: 2, later: 'Joy has her watch back! It was from her mother. She cried, and gave you 8 coins and a hug.', then: { coins: 8, trust: 3 }, kind: 'kind' }] },
  cart: { from: 'Lou', d: D('#8a5636', '#2d1b3d', 'curly', '#ff9d2e'), need: (t) => t.coins >= 12, line: 'My cart is broken, and without it I cannot sell anything. Can you lend me 10 coins?', talk: 'A neighbour needed help with money. When is it good to lend, and how do you agree on it?', picks: [
    { say: 'Here you are, and good luck', reply: 'You believe in me! I will not forget that.', now: { coins: -10, trust: 1 }, days: 3, later: 'The cart rolls again! Here are your 10 coins, and 5 more from my first day. And if you ever need help, call me first.', then: { coins: 15, trust: 2 }, kind: 'kind' },
    { say: 'Yes, and we write it down', reply: 'Good idea. Then we both remember it.', now: { coins: -10 }, days: 3, later: 'We wrote: 10 coins, back in three days. Here they are. Clear words keep friends.', then: { coins: 10, trust: 2 }, kind: 'wise' },
    { say: 'I act as if I did not hear', reply: '...', days: 3, later: 'Lou found help from somebody else. Today Lou walked past you, and did not wave.', then: { trust: -2 }, kind: 'risky' }] },
  share: { from: 'Rosa', d: D('#c98a5b', '#4a2c1d', 'bun', '#ff7da0', { apron: '#ffffff' }), need: (t) => t.coins >= 25, line: 'I open a second bakery! Whoever helps me to start gets a part of what I earn. It can go well, or it can take long. What do you think?', talk: 'Putting coins into a new bakery is a risk that somebody explains honestly. How is that different from Mr Flint?', picks: [
    { say: 'I put in 15 coins', reply: 'Thank you! I show you every bill, so you know what happens.', now: { coins: -15 }, days: 4, later: 'It took a while, but people love the new bakery. Your part is 24 coins. And I showed you every number.', then: { coins: 24, trust: 1 }, kind: 'wise' },
    { say: 'I put in everything I have', reply: 'Everything? Are you sure? I need time, you know.', now: { part: 1 }, days: 5, later: 'The bakery works, but slowly. You get your start back, bit by bit: 20 coins today. For five days you had nothing for yourself.', then: { coins: 20 }, kind: 'risky' },
    { say: 'I wait and watch', reply: 'That is fine, too. Come and taste the rolls!', days: 3, later: 'The second bakery is open. You did not win anything and did not lose anything.', kind: 'wise' }] },
  secret: { from: 'Gossip News', d: D('#f7d3b0', '#c25b2d', 'short', '#ffffff', { coat: '#8d93a8' }), need: (t) => t.fame >= 5, line: 'You know Rio, the singer? Tell us a secret about Rio. We pay 25 coins, and you get your picture on page one!', talk: 'A paper paid for a friend\'s secret. What is a secret worth, and what does it cost to tell it?', picks: [
    { say: 'I tell it', reply: 'Ooh! Here are your 25 coins. Smile!', now: { coins: 25, fame: 3 }, days: 2, later: 'Rio read it and cried. Now nobody tells you anything, and two shows do not want you any more.', then: { trust: -7, fame: -8, coins: -20 }, kind: 'risky' },
    { say: 'No. A secret is a secret', reply: 'Pity. Somebody will talk.', days: 2, later: 'Nobody talked. Rio heard what you said, and wants to sing with you.', then: { trust: 3, fame: 3 }, kind: 'kind' }] },
  rainy: { from: 'Mr Penny, the bank', d: D('#f0c39a', '#8f8799', 'short', '#ffffff', { coat: '#2d3f8f' }), need: (t) => t.coins >= 30, line: 'You have a lot of coins now. Nice! What if something breaks one day? Shall we put 20 aside for a rainy day?', talk: 'Saving for a rainy day helped, or was missing, when the storm came. What could our family save for?', picks: [
    { say: 'Yes, put 20 aside', reply: 'You will not even miss them. And one day you will be glad.', now: { save: 20 }, days: 3, later: 'A storm broke a window and half a roof: 25 coins! The coins you had put aside pay for it. What luck? No, a plan.', then: { storm: 25, trust: 1 }, kind: 'wise' },
    { say: 'No, I want to spend it', reply: 'It is your money. I only ask.', days: 3, later: 'A storm broke a window and half a roof: 25 coins! What is not in the purse, you now owe.', then: { storm: 25 }, kind: 'risky' }] },
  paper: { from: 'Big Deal Agency', d: D('#a86b43', '#2d1b3d', 'short', '#ffffff', { coat: '#1d2350', trim: true }), need: (t) => t.fame >= 8 || t.trust >= 10, line: 'We make you a superstar! Sign here, quick. The small letters? Nobody reads them!', talk: 'Nobody should sign what they have not read. What do we do with long small letters at home?', picks: [
    { say: 'I sign!', reply: 'Welcome to the family. Our family takes half.', now: { coins: 10, fame: 3 }, days: 3, later: 'In the small letters it says: you pay for the photos, the car and the flowers. That makes 55 coins.', then: { coins: -55 }, kind: 'risky' },
    { say: 'I read it first, with a grown-up', reply: 'Oh. Then... we write it again.', days: 2, later: 'You two found the sentence "you pay for everything". They took it out! The new paper is fair: 20 coins for you.', then: { coins: 20, fame: 2 }, kind: 'wise' }] },
};
/** These come only when somebody is down. */
export const UPS: Record<string, Card> = {
  soup: { from: 'Rosa', d: CARDS.share.d, need: () => true, line: 'I heard it. Come in, sit down, the soup is hot. And I need somebody for the plates this evening. What do you say?', talk: 'After a fall, somebody offered soup and work. How does it feel to accept help?', picks: [
    { say: 'Thank you. I wash them all', reply: 'I knew it. You are not what is in your purse.', now: { coins: 8, trust: 2 }, days: 1, later: 'The plates shine! Rosa tells everybody how hard you work.', then: { trust: 1 }, kind: 'wise' },
    { say: 'I am too famous for plates', reply: 'Are you? The soup is here if you change your mind.', days: 1, later: 'Nobody laughed at you. But the evening was long, and the purse is still empty.', kind: 'risky' }] },
  loan: { from: 'Quick Cash', d: FLINT, need: (t) => t.fate.debt > 0, line: 'You owe money? I give you 20 coins right now! Tomorrow you give me back 40. Easy!', talk: 'New debts to pay old debts made it worse. What helps instead?', picks: [
    { say: 'Yes, give me the 20', reply: 'Smart! See you tomorrow.', now: { coins: 20 }, days: 1, later: 'He wants 40 now. With one hole you cannot fill another hole.', then: { coins: -40 }, kind: 'risky' },
    { say: 'No. I pay it back with work', reply: 'That takes for ever!', days: 1, later: 'It takes a little. But every coin you earn now is really yours.', then: { trust: 2 }, kind: 'wise' }] },
  sorry: { from: 'Kit', d: D('#f0c39a', '#c25b2d', 'curly', '#62c76b'), need: () => true, line: 'People say you were not very nice when you were rich. I do not know. What do you say?', talk: 'Saying sorry, or finding excuses: what changes afterwards?', picks: [
    { say: 'They are right. I am sorry', reply: 'That was not easy to say. Respect.', now: { trust: 3 }, days: 1, later: 'Three neighbours came by. One brought bread, one a joke, and one only sat with you.', then: { trust: 2, coins: 4 }, kind: 'kind' },
    { say: 'It was all bad luck', reply: 'All of it? Hmm.', days: 1, later: 'Some of it was bad luck. The rest you can do in another way next time.', kind: 'risky' }] },
};
export const card = (id: string): Card | undefined => CARDS[id] ?? UPS[id];

export interface Due { id: string; pick: number; at: number }
export interface Fate {
  debt: number; /** Down, until the debt is paid and two jobs are done. */ low: boolean; /** Jobs done at the time of the fall. */ fell: number; falls: number; rises: number;
  /** Days that go by without a job. */ clock: number; last: number; due: Due[]; seen: string[];
  log: { id: string; pick: number; done: boolean }[]; /** How it went up and down. */ path: number[]; at: number;
  /** What the bank keeps for you while you are down. */ kept: { villa: boolean; crew: boolean; bag: WareId[]; wear: WareId[] } | null;
}
export const newFate = (): Fate => ({ debt: 0, low: false, fell: 0, falls: 0, rises: 0, clock: 0, last: 0, due: [], seen: [], log: [], path: [], at: -1, kept: null });
export const LUXURY: WareId[] = ['tux', 'gown', 'sneakers', 'fedora', 'handbag', 'chain', 'watch', 'sequin', 'cape', 'silver', 'tiara', 'pearls', 'sport', 'classic', 'car', 'mini', 'buggy', 'jeep', 'comet', 'limo', 'drop', 'blazer', 'suv', 'royal', 'night', 'riviera', 'pickup'];
export const day = (t: Town) => t.jobs + t.fate.clock;
export const worth = (t: Town) => t.coins + t.bank.saved - t.bank.owe - t.fate.debt + (t.villa ? built(t.palace) : 0) + t.firms.list.reduce((n, f) => n + info(f).cost, 0) + LUXURY.reduce((n, w) => n + (t.bag[w] ? Math.round(WARES[w].price / 2) : 0), 0);
export function level(t: Town) { const w = worth(t); return t.fate.low ? 'Climbing back up' : w >= 150 ? 'Rich' : w >= 60 ? 'Comfortable' : w >= 20 ? 'Doing well' : 'Starting out'; }

function fall(t: Town) {
  const f = t.fate; if (f.low || !f.debt) return; f.low = true; f.fell = t.jobs; f.falls++;
  f.kept = { villa: t.villa, crew: t.crew, bag: LUXURY.filter((w) => t.bag[w]), wear: t.wear.filter((w) => LUXURY.includes(w)) };
  t.villa = false; t.crew = false; for (const w of f.kept.bag) delete t.bag[w]; t.wear = t.wear.filter((w) => !LUXURY.includes(w));
}
export function apply(t: Town, e: Effect = {}) {
  const was = t.coins; t.coins += (e.coins ?? 0) - Math.round(t.coins * (e.part ?? 0));
  if (e.save) { const n = Math.min(t.coins, e.save); t.coins -= n; t.bank.saved += n; }
  if (e.storm) { const n = Math.min(t.bank.saved, e.storm); t.bank.saved -= n; t.coins -= e.storm - n; }
  if (t.coins < 0) { t.fate.debt -= t.coins; t.coins = 0; }
  t.trust = Math.max(0, t.trust + (e.trust ?? 0)); t.fame = Math.max(0, t.fame + (e.fame ?? 0)); if (e.fired) t.post = '';
  fall(t); return t.coins - was;
}
/** Two jobs and no debt: then everything comes back. */
export const left = (t: Town) => ({ debt: t.fate.debt, jobs: Math.max(0, t.fate.fell + 2 - t.jobs) });
export function rise(t: Town) {
  const f = t.fate, l = left(t); if (!f.low || l.debt || l.jobs) return false; const k = f.kept; f.low = false; f.kept = null; f.rises++; t.trust += 3; if (f.rises <= 3) t.stars++;
  if (k) { t.villa ||= k.villa; t.crew = k.crew; for (const w of k.bag) t.bag[w] = 1; t.wear = [...t.wear, ...k.wear.filter((w) => !t.wear.some((x) => WARES[x].use === WARES[w].use))]; } else t.crew = true;
  return true;
}
export function pay(t: Town, n = t.coins) { const p = Math.max(0, Math.min(n, t.coins, t.fate.debt)); t.coins -= p; t.fate.debt -= p; return p; }
/** Who calls now, if anybody. Not too often. */
export function calls(t: Town): string | null {
  const f = t.fate; if (f.due.some((d) => d.at <= day(t))) return null; const wait = f.low ? 1 : 2; if (t.jobs < 2 || day(t) < f.last + wait) return null;
  const open = (all: Record<string, Card>) => { const ids = Object.keys(all).filter((id) => all[id].need(t) && !f.due.some((d) => d.id === id)), fresh = ids.filter((id) => !f.seen.includes(id)); return fresh[0] ?? null; };
  if (f.low) return open(UPS); const id = open(CARDS); if (id) return id;
  if (day(t) >= f.last + 8) { f.seen = f.seen.filter((x) => !(x in CARDS)); return open(CARDS); } return null;
}
export function decide(t: Town, id: string, pick: number): Pick | null {
  const c = card(id), p = c?.picks[pick]; if (!c || !p || calls(t) !== id) return null; const f = t.fate;
  f.last = day(t); f.seen.push(id); f.due.push({ id, pick, at: day(t) + p.days }); f.log = [...f.log, { id, pick, done: false }].slice(-40); apply(t, p.now); return p;
}
/** The result comes back. Whoever is up again also hears it here. */
export function news(t: Town): { id: string; card: Card; pick: Pick; coins: number; fell: boolean } | null {
  const f = t.fate, i = f.due.findIndex((d) => d.at <= day(t)); if (i < 0) return null; const [d] = f.due.splice(i, 1), c = card(d.id)!, p = c.picks[d.pick], low = f.low, coins = apply(t, p.then);
  const l = [...f.log].reverse().find((x) => x.id === d.id && !x.done); if (l) l.done = true; f.last = day(t); if (f.low && !low) f.seen = f.seen.filter((x) => !(x in UPS)); return { id: d.id, card: c, pick: p, coins, fell: f.low && !low };
}
export const waiting = (t: Town) => t.fate.due.some((d) => d.at <= day(t));
/** One more point on the line of ups and downs, each day. */
export function note(t: Town) { const f = t.fate, d = day(t); if (d === f.at) return false; f.at = d; f.path = [...f.path, worth(t)].slice(-40); return true; }
export function mendFate(t: Town, s: Partial<Town>) {
  const f = newFate(), o = (s.fate && typeof s.fate === 'object' ? s.fate : {}) as Partial<Fate>, n = (x: unknown, a = 0, b = 1e6) => (Number.isFinite(Number(x)) ? Math.max(a, Math.min(b, Math.round(Number(x)))) : Math.max(a, 0)), list = <T>(x: unknown) => (Array.isArray(x) ? (x as T[]) : []);
  f.debt = n(o.debt); f.low = !!o.low; f.fell = n(o.fell, 0, t.jobs); f.falls = n(o.falls); f.rises = n(o.rises); f.clock = n(o.clock); f.last = n(o.last, 0, t.jobs + f.clock); f.at = n(o.at, -1); f.path = list(o.path).slice(-40).map((x) => n(x, -1e6)); f.seen = list(o.seen).map(String).filter((x) => card(x));
  const good = (d: { id: string; pick: number }) => !!d && !!card(String(d.id))?.picks[d.pick]; f.due = list<Due>(o.due).filter(good).map((d) => ({ id: d.id, pick: d.pick, at: n(d.at) })); f.log = list<Fate['log'][0]>(o.log).filter(good).slice(-40).map((d) => ({ id: d.id, pick: d.pick, done: !!d.done }));
  if (f.low && o.kept && typeof o.kept === 'object') { const lux = (x: unknown) => list<WareId>(x).filter((w) => LUXURY.includes(w)); f.kept = { villa: !!o.kept.villa, crew: !!o.kept.crew, bag: lux(o.kept.bag), wear: lux(o.kept.wear) }; }
  t.fate = f;
}
