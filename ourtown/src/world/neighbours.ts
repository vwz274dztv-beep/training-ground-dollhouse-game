// The people who live in the streets: what they say, and the small stories that start with them. No drawing here.
import type { Spot2 } from './streets.ts';
import type { Town } from './town.ts';

export type FolkId = 'kit' | 'lou' | 'sami' | 'rosa' | 'omar' | 'mina' | 'theo' | 'joy';
type Chat = { line: string; replies: [string, string][] };
export const NEIGHBOURS: Record<FolkId, { name: string; haunts: Spot2[]; hello: string; chats: Chat[] }> = {
  kit: { name: 'Kit', haunts: [[34, 5.6], [25.5, 5.6], [11.5, 5.6], [57, 5.4], [66.6, 5.2]], hello: 'Hi, new neighbour! I am Kit. I swap things at the town hall.', chats: [
    { line: 'Yesterday I asked too much for a lamp. Nobody bought it!', replies: [['Ask a fair price', 'You are right. A fair price makes friends, too.'], ['Try again tomorrow', 'I will. And I will look at the shop price first.']] },
    { line: 'I fix old toys. Old does not mean bad.', replies: [['Good idea!', 'Fixing costs time, and saves money.'], ['Can I help?', 'Yes! Bring me something broken one day.']] }] },
  lou: { name: 'Lou', haunts: [[17, 5.4], [8.8, 9.6], [-6.2, 9.6], [59.8, 23.4], [73, 30]], hello: 'Hello! I am Lou. I bring bread to people who cannot walk far.', chats: [
    { line: 'Mr Oak is ill today. I bring him soup.', replies: [['That is kind', 'One day I may be ill. Then somebody helps me.'], ['Say hello from me', 'He will smile when I tell him!']] },
    { line: 'My bag is heavy. But I like my job.', replies: [['Why?', 'Because people are happy when I come.'], ['Take a rest', 'Good idea. I will sit in the park.']] }] },
  sami: { name: 'Sami', haunts: [[17.6, 25.6], [18.6, 23.6], [19, 25.4]], hello: 'Hi. I am Sami. I moved here last week.', chats: [
    { line: 'In my old town I knew every street. Here I still get lost!', replies: [['Do you miss it?', 'Sometimes. It helps to talk about it.'], ['Teach me a word', '"Salaam" means peace. We say it for hello.']] },
    { line: 'I know more names now. Yours was the first!', replies: [['I am glad', 'Me too, friend.'], ['Who is next?', 'I will ask Joy. She knows all the ducks.']] }] },
  rosa: { name: 'Rosa', haunts: [[40.3, 9.6], [40.3, 19.8], [25.5, 20.6], [30, 39.6], [20, 41]], hello: 'Good day! I am Rosa. I am a nurse. I work at night.', chats: [
    { line: 'I slept in the day and worked in the night. The town never stops.', replies: [['Who else works at night?', 'Bakers, bus drivers and the police.'], ['Sleep well!', 'Thank you. That is the nicest thing to say to a nurse.']] },
    { line: 'Somebody shouted at me today. He was afraid, not bad.', replies: [['Were you sad?', 'A little. Then I took a deep breath.'], ['Shouting is not okay', 'True. I told him that, in a calm voice.']] }] },
  omar: { name: 'Omar', haunts: [[9.6, 5.6], [3.5, 9.6], [69.4, 13.6], [52.5, 9.8]], hello: 'Hello there! I am Omar. The yellow bus is mine to drive.', chats: [
    { line: 'My bus takes forty people. Think of forty cars instead!', replies: [['So many!', 'Yes. One bus makes less noise and less smoke.'], ['Can I ride?', 'Of course! Wait at a bus stop. It is free for children.']] },
    { line: 'Look left, right and left again before you cross.', replies: [['I always do', 'Then you are my favourite walker.'], ['Why at the stripes?', 'Because drivers look for people there.']] }] },
  mina: { name: 'Mina', haunts: [[-6.4, 11], [-6.4, 20], [2.5, 21.2]], hello: 'Oh, hello. I am Mina.', chats: [
    { line: 'Pip sleeps on my books. So I cannot do my homework!', replies: [['Clever cat!', 'Too clever. My teacher does not believe me.'], ['Read it to Pip', 'I tried. Pip likes the sad stories.']] }] },
  theo: { name: 'Theo', haunts: [[31, 28]], hello: 'I am Theo, the keeper. Run into the ball and try to score!', chats: [
    { line: 'I let in ten goals yesterday. Today I try again.', replies: [['Never give up!', 'Never! That is how you learn.'], ['Shall I shoot?', 'Come on! I am ready.']] },
    { line: 'A good player passes the ball, too.', replies: [['I agree', 'Then we are a team.'], ['I like to score', 'Me too. But a goal needs many feet.']] }] },
  joy: { name: 'Joy', haunts: [[8, 23.6], [2.6, 29.8], [12.4, 25.4]], hello: 'Hello, dear. I am Joy. I am eighty, and these ducks are my friends.', chats: [
    { line: 'When I was small, there was no road here. Only grass and ducks.', replies: [['What was it like?', 'Quiet! But the next shop was one hour away.'], ['Do you miss it?', 'The quiet, yes. The long walk, no!']] },
    { line: 'Ducks like peas and oats. Bread makes them ill.', replies: [['I did not know', 'Nobody knows everything. That is why we talk.'], ['I will tell others', 'Good! That is how a town gets wiser.']] }] },
};
export const FOLK_IDS = Object.keys(NEIGHBOURS) as FolkId[];
/** Where Pip the cat may hide. */
export const HIDING: Spot2[] = [[43.5, 6], [23.2, 22], [-12, 14.5], [36.5, 23.6]];
export const PURSE: Spot2 = [21, 9.7];
export const WORTH = 5;
const has = (t: Town, s: string) => t.told.includes(s);
const swap = (t: Town, out: string[], add: string) => { t.told = [...t.told.filter((x) => !out.includes(x)), add]; };

export function meet(t: Town, id: FolkId) { if (t.met.includes(id)) return false; t.met.push(id); return true; }
export const hiding = (t: Town): Spot2 | null => (has(t, 'cat?') ? HIDING[t.jobs % HIDING.length] : null);
export const purseLies = (t: Town) => t.met.length >= 2 && !['purse', 'purse?', 'purse-'].some((k) => has(t, k));
/** Somebody with a wish. A little sign shows above them. */
export const wish = (t: Town, id: FolkId) => (id === 'mina' ? !has(t, 'cat') && !has(t, 'cat?') : id === 'omar' ? has(t, 'purse?') || has(t, 'purse-') : id === 'sami' ? !has(t, 'alone') : false);
export const strangerComes = (t: Town) => t.met.length >= 4 && !has(t, 'stranger');

export function seek(t: Town) { if (!has(t, 'cat') && !has(t, 'cat+')) swap(t, [], 'cat?'); }
export function pick(t: Town) { if (has(t, 'cat?')) swap(t, ['cat?'], 'cat+'); }
export function bringCat(t: Town) { if (!has(t, 'cat+')) return false; swap(t, ['cat+'], 'cat'); t.stars++; return true; }
export function takePurse(t: Town, keep: boolean) { if (!purseLies(t)) return; swap(t, [], keep ? 'purse-' : 'purse?'); if (keep) t.coins += WORTH; }
/** Gives the purse back. Whoever kept the money gives back what is still there, and never less than nothing. */
export function givePurse(t: Town): { back: number; thanks: number } {
  const kept = has(t, 'purse-');
  if (!kept && !has(t, 'purse?')) return { back: 0, thanks: 0 };
  const back = kept ? Math.min(WORTH, t.coins) : 0, thanks = kept ? 0 : 2;
  t.coins += thanks - back; t.stars++; swap(t, ['purse-', 'purse?'], 'purse');
  return { back, thanks };
}
export function tell(t: Town, what: 'alone' | 'stranger', star: boolean) { if (has(t, what)) return; t.told.push(what); if (star) t.stars++; }
/** Seconds until a carrot is ready. Nothing ever dries out: it simply waits. */
export const GROW = 40, CASTLES = 12;
export const ripe = (planted: number, now = Date.now()) => (planted ? Math.min(1, Math.max(0, (now - planted) / 1000 / GROW)) : 0);
/** Builds on the closest castle, or starts a new one. The oldest makes room, like after a big wave. */
export function castle(t: Town, x: number, z: number): 'new' | 'taller' | 'done' {
  const c = t.castles.find((q) => Math.hypot(q[0] - x, q[1] - z) < 1.5);
  if (c) { if (c[2] >= 4) return 'done'; c[2]++; return 'taller'; }
  t.castles = [...t.castles, [Math.round(x * 100) / 100, Math.round(z * 100) / 100, 1] as [number, number, number]].slice(-CASTLES);
  return 'new';
}
export function mendWalk(t: Town, s: Partial<Town>) {
  t.met = Array.isArray(s.met) ? [...new Set(s.met.filter((m) => m in NEIGHBOURS))] : [];
  t.garden = Array.from({ length: 6 }, (_, i) => Math.max(0, Number(s.garden?.[i]) || 0));
  t.castles = (Array.isArray(s.castles) ? s.castles : []).filter((c) => Array.isArray(c) && c.length === 3 && c.every(Number.isFinite)).slice(-CASTLES).map(([x, z, n]) => [x, z, Math.max(1, Math.min(4, Math.round(n)))]);
  const w = s.walk; t.walk = Array.isArray(w) && w.length === 2 && w.every(Number.isFinite) ? [w[0], w[1]] : [0, 4.8];
}
