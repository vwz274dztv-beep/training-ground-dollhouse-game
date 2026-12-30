// Real people with real problems. Every choice gets an honest answer, and its result comes back on a later day. No drawing here.
import type { Spot2 } from './streets.ts';
import type { Town } from './town.ts';

export interface Option { say: string; reply: string; coins?: number; trust?: number; fame?: number; later: string }
export interface Person2 { name: string; job: string; at: Spot2; dress: { skin: string; hair: string; style: string; top: string; legs?: string; hat?: 'top' | 'chef' | 'hard' }; line: string; options: Option[]; bye: string; talk: string }
export const PEOPLE: Record<string, Person2> = {
  vera: { name: 'Vera', job: 'Businesswoman', at: [45.6, 5.4], dress: { skin: '#c98a5b', hair: '#2d1b3d', style: 'bob', top: '#2d2350', legs: '#4b3a86' }, line: 'I sell Zing Juice. It is full of sugar. Tell everybody it is healthy, and I pay you 8 coins.', options: [
    { say: 'I say what is true', reply: 'Hmm. "Sweet, for special days." Honest, but okay. Here are 3 coins.', coins: 3, trust: 3, later: 'People liked our honest sign. They come back, because they believe it.' },
    { say: 'Okay, I say healthy', reply: 'Wonderful! Here are 8 coins. Smile for the picture!', coins: 8, fame: 2, trust: -3, later: 'A nurse read the bottle. Now people ask why we said "healthy". They look at you, too.' },
    { say: 'No, thank you', reply: 'Business is business. I will ask somebody else.', trust: 1, later: 'Nobody wanted to say it. So I put less sugar in. You made me think.' }], bye: 'A good name is worth more than one good day.', talk: 'A company paid for a claim that was not true. How do we check what an advert says?' },
  nora: { name: 'Nora Bell', job: 'Politician', at: [40.6, 21], dress: { skin: '#8a5636', hair: '#4a2c1d', style: 'bun', top: '#ff7a59', legs: '#2d2350' }, line: 'Vote for me! I promise free ice cream for everybody, every day!', options: [
    { say: 'Who pays for it?', reply: 'Good question. The money must come from somewhere: maybe from the library.', trust: 2, later: 'Many people asked your question. So I changed my plan: ice cream once a year, and the library stays.' },
    { say: 'Yes! I vote for you', reply: 'Thank you! Tell your friends!', later: 'I won! But the ice cream cost so much that the library closes on Mondays. I did not think of that.' },
    { say: 'I listen to the others first', reply: 'That is fair. A vote is stronger when you know all the plans.', trust: 1, later: 'You heard three plans and chose one. That is more work, and it is what voting is for.' }], bye: 'A promise is easy. A plan is hard.', talk: 'Somebody promised free ice cream for votes. What would we ask before we vote?' },
  stone: { name: 'Mr Stone', job: 'Office clerk', at: [30.2, 20.6], dress: { skin: '#f0c39a', hair: '#e8e4ee', style: 'short', top: '#8a8aa8', legs: '#4b3a5a' }, line: 'Everybody waits for a paper to open a shop. Give me 3 coins, secretly, and yours is first.', options: [
    { say: 'I wait like everybody', reply: 'Your choice. The line is long.', trust: 2, later: 'You waited two days and got your paper. Nobody can ever take it away from you.' },
    { say: 'I tell the Mayor', reply: 'Wait! Please do not!', trust: 4, later: 'The Mayor spoke to me. I had to say sorry to the whole line. It was right.' },
    { say: 'Here are 3 coins', reply: 'Ha! You are first now. Tell nobody.', coins: -3, trust: -3, later: 'An old lady waited three weeks because others paid me. Now everybody knows.' }], bye: 'I take my own place in the line now.', talk: 'Somebody asked for secret money to be quicker. Why does this hurt the people who wait?' },
  ivy: { name: 'Ivy', job: 'Reporter', at: [27.4, 9.7], dress: { skin: '#f7d3b0', hair: '#c25b2d', style: 'curly', top: '#1fae9b', legs: '#2d2350' }, line: 'A window is broken! People say it was the new child, Sami. Can I write that?', options: [
    { say: 'Did anybody see it?', reply: 'Hm, no. "People say" is not proof. I will keep asking.', trust: 3, later: 'It was the wind! If I had written the name, a child would be sad for nothing.' },
    { say: 'Yes, it was Sami', reply: 'Did you see it? Well, I write it down.', trust: -3, fame: 1, later: 'It was the wind. But everybody read the name. I must write "sorry" on the front page. You too?' },
    { say: 'I do not know', reply: 'That is a good answer, when it is true.', trust: 1, later: 'I found out that it was the wind. "I do not know" saved us both from a mistake.' }], bye: 'First ask. Then write.', talk: 'People blamed somebody without proof. What do we do when we hear a rumour?' },
  grand: { name: 'Mr Grand', job: 'Factory owner', at: [3.4, 24], dress: { skin: '#e0a272', hair: '#4a2c1d', style: 'short', top: '#3a55b8', legs: '#2d2350', hat: 'hard' }, line: 'I want a toy factory next to the pond: 50 new jobs! But the water gets a bit dirty.', options: [
    { say: 'Build it. Jobs matter', reply: 'Yes! 50 families will be happy.', later: '50 people have work. But the ducks moved away, and Joy misses them every day.' },
    { say: 'No. Leave the pond', reply: 'Then I build it in another town.', later: 'The ducks are happy. But two families moved away to find work.' },
    { say: 'Can you clean the water?', reply: 'A filter costs a lot. But yes, it is possible.', trust: 2, later: 'We have 40 jobs, not 50, and the ducks stayed. Nobody got everything. Most people are fine with it.' }], bye: 'Big things always cost somebody something.', talk: 'Jobs or a clean pond? What would a fair answer look like for people and for animals?' },
  ben: { name: 'Ben', job: 'He has no home now', at: [14.8, 21.4], dress: { skin: '#a86b43', hair: '#7b4a2a', style: 'long', top: '#8a5636', legs: '#4b3a5a' }, line: 'I lost my job, and then my flat. I sleep at the station. Most people look away.', options: [
    { say: 'Buy him a soup: 2 coins', reply: 'Hot soup! And you looked at me. Thank you.', coins: -2, trust: 2, later: 'That soup was a good day. The baker gave me two hours of work, too.' },
    { say: 'Talk with him', reply: 'I was a carpenter, you know. I made doors. It is nice that somebody asks.', trust: 2, later: 'You asked what I can do. So I asked at the workshop. I start on Monday!' },
    { say: 'I am busy today', reply: 'I understand. Have a good day.', later: 'It was a cold week. A nurse brought me a blanket.' }], bye: 'Anybody can fall. Anybody can stand up, with a hand.', talk: 'Somebody in town had no home. How can that happen, and who can help?' },
  hana: { name: 'Hana', job: 'Your friend', at: [70.6, 5.3], dress: { skin: '#f0c39a', hair: '#2d1b3d', style: 'long', top: '#ff7da0', legs: '#7b61e0' }, line: 'My birthday party is tonight! But you have work, right?', options: [
    { say: 'I come to your party', reply: 'Really? You are the best!', coins: -2, trust: 3, later: 'You missed two coins and I got the best birthday. I will remember it when you need me.' },
    { say: 'I must work', reply: 'Oh. Okay. I keep some cake for you.', coins: 4, later: 'I was a bit sad. But you told me the truth, and we ate the cake on Sunday.' },
    { say: 'I come, and then I forget', reply: 'Yay! See you at six!', trust: -3, later: 'I waited at the door until nine. A no is better than a yes that is not true.' }], bye: 'Friends need time, not only presents.', talk: 'Work or a friend? When did you have to choose between two good things?' },
  reed: { name: 'Judge Reed', job: 'Judge', at: [92.9, 21.2], dress: { skin: '#a86b43', hair: '#e8e4ee', style: 'curly', top: '#2d2350', legs: '#2d2350' }, line: 'Two children both say: "This ball is mine!" One is crying loudly. What would you do?', options: [
    { say: 'Ask both, one at a time', reply: 'Yes. Everybody is heard, and nobody interrupts.', trust: 3, later: 'One child knew about the small star under the paint. It was the quiet one!' },
    { say: 'Give it to the one who cries', reply: 'Loud is not the same as right. But I understand you.', later: 'The quiet child was the owner. We had to do it all again.' },
    { say: 'Nobody gets it', reply: 'Quick, and it is quiet now. Is it fair?', later: 'One child lost a ball and did nothing wrong. I think about that.' }], bye: 'The law is the same for a star and for a baker.', talk: 'Two people wanted the same thing. How can we find out what is fair?' },
  rich: { name: 'Goldie', job: 'Very rich', at: [109, 5.4], dress: { skin: '#f7d3b0', hair: '#f0b429', style: 'bob', top: '#ffc83d', legs: '#ffffff', hat: 'top' }, line: 'I can buy anything! Shall I buy you 100 fans? They clap, but they do not know you.', options: [
    { say: 'No. I want real ones', reply: 'Real ones are slow, darling. But as you like.', trust: 2, later: 'Your real fans came in the rain. My 100 went home when the money stopped.' },
    { say: 'Yes, please!', reply: 'Done! Listen to them clap!', fame: 6, trust: -4, later: 'Ivy wrote about your bought fans. Now even the real ones ask: is this true?' },
    { say: 'Are you happy?', reply: 'Me? Nobody asks me that. I have nine sofas, and I sit alone.', trust: 1, later: 'I gave one sofa to Nana Plum. She made tea. That was my best day this year.' }], bye: 'Tea is better with two cups.', talk: 'Bought fans or real ones? How can you tell who really likes you?' },
};
export const PEOPLE_IDS = Object.keys(PEOPLE);
export interface Made { pick: number; at: number; told: boolean }
/** A day in this game: something was done since. */
const now = (t: Town) => t.jobs + Object.keys(t.life).length + (t.age - 8);
export const waits = (t: Town, id: string) => !t.life[id];
export const newsFrom = (t: Town, id: string) => { const m = t.life[id]; return !!m && !m.told && now(t) >= m.at + 2; };
export function choose(t: Town, id: string, pick: number): Option | null {
  const o = PEOPLE[id]?.options[pick];
  if (!o || t.life[id] || t.coins + (o.coins ?? 0) < 0) return null;
  t.coins += o.coins ?? 0; t.trust = Math.max(0, t.trust + (o.trust ?? 0)); t.fame = Math.max(0, t.fame + (o.fame ?? 0));
  t.life[id] = { pick, at: 0, told: false }; t.life[id].at = now(t); t.told.push(`d-${id}`);
  return o;
}
export function news(t: Town, id: string) { const m = t.life[id]; m.told = true; return PEOPLE[id].options[m.pick].later; }
