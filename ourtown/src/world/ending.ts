// The evening at the fire: the people whose lives the child touched come back and say what changed.
// Only what really happened is told, mistakes too. Nobody is made up, and nobody comes to blame. No drawing here.
import './town.ts'; // first: the cards and the town need each other, and the town has to start
import { PEOPLE } from './choices.ts';
import { DOUBTER_IDS, DOUBTERS, heart } from './fans.ts';
import { CARDS } from './fate.ts';
import type { FolkId } from './neighbours.ts';
import type { Town } from './town.ts';

/** Where the face comes from: a neighbour, somebody with a decision, a caller, somebody who had doubts, or the town. */
export type From = { folk: FolkId } | { person: string } | { card: string } | { doubter: string } | { town: 'mayor' | 'police' };
export interface Guest { id: string; name: string; from: From; /** good: you helped. learnt: something went wrong, and it was put right. */ kind: 'good' | 'learnt'; line: string }
type Line = [kind: Guest['kind'], line: string];

/** For each decision, one line per answer that the child could give. */
const PEOPLE_SAY: Record<string, Line[]> = {
  vera: [['good', 'My sign says "for special days". It is honest, and people trust it. That was you.'], ['learnt', 'We said "healthy", and it was not true. I changed the sign. I am glad that we still talk.'], ['good', 'There is less sugar in my juice now. Your "no" made me think.']],
  nora: [['good', 'The library is open every day. You asked who pays, and that saved it.'], ['learnt', 'My free ice cream closed the library on Mondays. It is open again. Next time we both ask about the plan.'], ['good', 'I listen to everybody before I decide now. I learnt that from you.']],
  stone: [['good', 'There is only one line now, and nobody can buy a better place. You waited like everybody.'], ['good', 'You told the Mayor, and I was angry. Now I sleep well. Thank you.'], ['learnt', 'I gave your 3 secret coins to the old lady who had to wait. Now the line is fair for all.']],
  ivy: [['good', 'You asked me for proof. Now I always ask, too. No child gets blamed for the wind.'], ['learnt', 'We blamed Sami, and it was the wind. I wrote "sorry" on page one. Sami read it, and smiled.'], ['good', 'You said "I do not know", and it saved me from a big mistake.']],
  grand: [['learnt', 'I built a filter in the end. The water is clean, and the ducks are back!'], ['learnt', 'The pond is clean. And I found work for the two families. It only took me longer.'], ['good', 'Forty jobs and a clean pond! You asked the question that nobody asked.']],
  ben: [['good', 'Look, a key! I have my own door again. It all began with a hot soup.'], ['good', 'I make doors again! You asked what I can do. Nobody had asked me that before.'], ['learnt', 'You were busy that day, and that is okay. I have a home now. Will you come for soup?']],
  hana: [['good', 'You came to my party. So I came to your evening. That is how friends do it.'], ['good', 'You told me the truth about your work, and we ate the cake on Sunday. I trust you.'], ['learnt', 'I waited for you until nine that day. Today you are here, and so am I. Let us start again.']],
  reed: [['good', 'You heard both children, one at a time. I tell every young judge about you.'], ['learnt', 'The ball went to the quiet child in the end. Now we both listen to the quiet ones.'], ['learnt', 'The child has the ball back. Being fair takes longer than being quick. We both know it now.']],
  rich: [['good', 'My hundred paid fans went home. Your people came by themselves. Now I want real friends, too.'], ['learnt', 'We bought you 100 fans, remember? Not one of them is here. But look who came!'], ['good', 'You asked if I was happy. So I gave away eight sofas. Now I am!']],
};
const FOLK_SAY: [told: string, id: FolkId, name: string, line: string][] = [
  ['alone', 'sami', 'Sami', 'I was new, and you played with me. Last week a new girl came. I asked her to play.'],
  ['cat', 'mina', 'Mina', 'Pip sleeps on my bed every night. You looked for him when he was lost.'],
  ['purse', 'omar', 'Omar', 'You gave me my purse back, and my family had a warm dinner. I never forgot it.'],
];
/** Card, answer, and what they say. */
const CARD_SAY: [card: string, pick: number, name: string, ...Line][] = [
  ['cart', 0, 'Lou from the cart', 'good', 'My cart rolls every day! You believed in me when I had nothing.'], ['cart', 1, 'Lou from the cart', 'good', 'We wrote it down, and we both kept our word. My cart is a real shop now!'], ['cart', 2, 'Lou from the cart', 'learnt', 'You did not hear me that day. Today you listen. That is why I came.'],
  ['skip', 1, 'Sunny', 'good', 'I ask for my free days now, like you. I still have my job, and I am proud of it!'],
  ['secret', 0, 'Rio', 'learnt', 'You told my secret, and it hurt. You never did it again. So I want to sit with you today.'], ['secret', 1, 'Rio', 'good', 'You kept my secret when they gave you money for it. That is a real friend.'],
];
const DOUBT_SAY: Record<string, string> = {
  gus: 'I carried my own chair here. For you! But do not tell anybody.', petra: 'You had luck, and you worked hard. I saw both. Here, take TWO biscuits.', milo: 'My sister wanted to come, too. She fell asleep in the bus, with your autograph in her hand.', dana: 'I am still no fan. But I did not want to miss this evening with you.',
};
/** Everybody who has something to tell, the closest stories first. */
export function guests(t: Town): Guest[] {
  const l: Guest[] = [], add = (g: Guest) => { if (!l.some((x) => x.id === g.id)) l.push(g); };
  for (const [told, folk, name, line] of FOLK_SAY) if (t.told.includes(told)) add({ id: folk, name, from: { folk }, kind: 'good', line });
  for (const [id, m] of Object.entries(t.life)) { const s = PEOPLE_SAY[id]?.[m.pick]; if (s) add({ id, name: PEOPLE[id].name, from: { person: id }, kind: s[0], line: s[1] }); }
  if (t.fate.rises) add({ id: 'baker', name: CARDS.share.from, from: { card: 'share' }, kind: 'good', line: 'You lost everything once, and you stood up again. When my bakery was slow, I thought of you.' });
  for (const [card, pick, name, kind, line] of CARD_SAY) if (t.fate.log.some((x) => x.id === card && x.pick === pick && x.done)) add({ id: card, name, from: { card }, kind, line });
  for (const id of DOUBTER_IDS) if (heart(t, id) === 2) add({ id, name: DOUBTERS[id].name, from: { doubter: id }, kind: 'good', line: DOUBT_SAY[id] });
  if (t.safe) add({ id: 'police', name: 'Officer Ray', from: { town: 'police' }, kind: 'good', line: 'You stood up for somebody, and nobody got hurt. The whole street feels safer.' });
  if (t.fans.helps) add({ id: 'mayor', name: 'Mayor Sunny', from: { town: 'mayor' }, kind: 'good', line: 'You helped when others needed us. Some people had a bad year, and you made it better.' });
  else if (t.hall.built.length) add({ id: 'mayor', name: 'Mayor Sunny', from: { town: 'mayor' }, kind: 'good', line: 'Look what we built together! Children play there who do not even know that it was you.' });
  return l;
}
export const FRIENDS = 5, DEEDS = 3, SEATS = 5;
export const deeds = (t: Town) => guests(t).filter((g) => g.kind === 'good').length;
/** Who comes tonight: one mistake that was put right, if there was one, and else the good stories, not all of one kind. */
export function tonight(t: Town): Guest[] {
  const all = guests(t), bad = all.filter((g) => g.kind === 'learnt').slice(-1), kinds = new Map<string, Guest[]>(); for (const g of all) if (g.kind === 'good') { const k = Object.keys(g.from)[0]; kinds.set(k, [...(kinds.get(k) ?? []), g]); }
  const good: Guest[] = [], rows = [...kinds.values()]; while (good.length < SEATS - bad.length && rows.some((r) => r.length)) for (const r of rows) if (r.length && good.length < SEATS - bad.length) good.push(r.shift()!);
  good.splice(Math.max(1, good.length - 1), 0, ...bad); return good; // the mistake comes before the last good story, so that the evening ends warm
}
/** Nobody is asked to celebrate while they are down. */
export const evening = (t: Town) => t.met.length >= FRIENDS && deeds(t) >= DEEDS && !t.fate.low;
export function close(t: Town) { if (t.ended) return false; t.ended = true; t.stars += 3; return true; }
export const BEST: { say: string; reply: string }[] = [
  { say: 'Helping somebody', reply: 'I thought so. Look around this fire: they all think so, too.' }, { say: 'Building my house', reply: 'It began with an empty piece of land. And now there is a light in the window.' },
  { say: 'When I was brave', reply: 'Being brave means you are afraid, and you do it anyway. I saw it.' }, { say: 'My friends', reply: 'Houses are made of walls. A home is made of people.' },
];
