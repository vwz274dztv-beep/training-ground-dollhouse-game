// Fans come and go with what you do. A good show or a kind day brings them, a broken promise sends them away. No drawing here.
import type { Mode, Note } from './bakery.ts';
import type { Town } from './town.ts';
export interface Fans { n: number; /** Fame and trust when we last counted. */ fame: number; trust: number; meets: number; parties: number; helps: number; /** The day of the last event of each kind. */ last: Record<string, number>; log: { d: number; why: string }[]; /** The poster with your face, and whether people know the truth about it. */ ad: string; told: boolean; /** Time for yourself: nobody waits for you anywhere. */ quiet: boolean; /** Those who do not like you, yet. */ hearts: Record<string, { step: number; from: number }> }
export const newFans = (): Fans => ({ n: 0, fame: 0, trust: 0, meets: 0, parties: 0, helps: 0, last: {}, log: [], ad: '', told: false, quiet: false, hearts: {} });
export function change(t: Town, d: number, why: string) { const f = t.fans, was = f.n; f.n = Math.max(0, Math.min(9_999_999, Math.round(f.n + d))); const real = f.n - was; if (real) f.log = [...f.log, { d: real, why }].slice(-12); return real; }
/** Whatever happened in the town: shows, jobs, promises kept or broken. */
export function follow(t: Town) {
  const f = t.fans, a = t.fame - f.fame, b = t.trust - f.trust; if (!a && !b) return 0; f.fame = t.fame; f.trust = t.trust; let d = 0;
  if (a > 0) d += change(t, a * 8 + f.n * Math.min(0.2, a * 0.02), 'People saw you and talked about you.'); if (b > 0) d += change(t, b * 4 + f.n * Math.min(0.1, b * 0.01), 'You were kind, or kept your word.');
  if (a < 0) d += change(t, -(f.n * Math.min(0.4, -a * 0.04) + -a * 3), 'Bad news went around.'); if (b < 0) d += change(t, -(f.n * Math.min(0.4, -b * 0.06) + -b * 3), 'You let somebody down.'); return d;
}
const today = (t: Town) => t.jobs + t.fate.clock;
/** You may always do it again for fun, but a day must go by before it counts again. */
export const counts = (t: Town, kind: string) => t.fans.last[kind] !== today(t);
export const label = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} million` : String(n).replace(/\B(?=(\d{3})+$)/g, ' '));
export const club = (n: number) => (n >= 20000 ? 'The whole world sings along' : n >= 4000 ? 'Fans in every city' : n >= 800 ? 'A real fan club' : n >= 100 ? 'The whole street knows you' : n ? 'Your first fans' : 'No fans yet. Everybody starts there');

// ---- meeting fans
export type Wish = 'sign' | 'photo' | 'talk';
export interface Say { say: string; reply: string; heart: -2 | -1 | 1 | 2 }
export interface Visitor { name: string; wish: Wish; line: string; says?: Say[] }
export const VISITORS: Visitor[] = [
  { name: 'Ivo', wish: 'sign', line: 'I waited since breakfast! Will you sign my card?' }, { name: 'Suki', wish: 'photo', line: 'A picture with you? My sister will not believe it!' }, { name: 'Omar', wish: 'sign', line: 'It is for my grandma. She sings all your songs.' }, { name: 'Bee', wish: 'photo', line: 'Can we do a silly pose? Please, please?' },
  { name: 'Noor', wish: 'talk', line: 'Noor looks at the floor, and says nothing.', says: [{ say: 'Hello. Take your time', reply: 'I... I am a bit shy. But I practise every day, because of you.', heart: 2 }, { say: 'Next, please!', reply: 'Oh. Okay.', heart: -2 }] },
  { name: 'Pepe', wish: 'talk', line: 'Your last show was not so good, I think.', says: [{ say: 'What would you do better?', reply: 'The end was too fast. You really want to know? Wow!', heart: 2 }, { say: 'You have no idea!', reply: 'I only said what I think. I liked the others.', heart: -2 }, { say: 'Thanks for being honest', reply: 'And thanks for listening.', heart: 1 }] },
  { name: 'Lina', wish: 'talk', line: 'I cannot see! I am too small, everybody pushes.', says: [{ say: 'Make space, please. Small ones first', reply: 'I see you! I really see you!', heart: 2 }, { say: 'Then come earlier', reply: 'But I was here first...', heart: -1 }] },
  { name: 'Teo', wish: 'talk', line: 'I want to be famous, too. Then I never have to do homework!', says: [{ say: 'I practise more than ever', reply: 'Really? Then I start today.', heart: 2 }, { say: 'Right, school is boring', reply: 'Ha! I will tell my mum you said that.', heart: -1 }] },
];
/** Four in a row, with somebody to talk to. */
export function queue(n: number): Visitor[] { const talk = VISITORS.filter((v) => v.wish === 'talk'), rest = VISITORS.filter((v) => v.wish !== 'talk'); return [rest[n % rest.length], talk[n % talk.length], rest[(n + 1) % rest.length], talk[(n + 1) % talk.length]]; }
export function met(t: Town, heart: number) { const fresh = counts(t, 'meet'); t.fans.last.meet = today(t); t.fans.meets++; return fresh ? change(t, heart > 0 ? 6 + heart * 3 + t.fans.n * heart * 0.015 : heart * 4 + t.fans.n * heart * 0.03, heart > 0 ? 'You had time for your fans.' : 'Fans waited, and were sent away.') : 0; }

// ---- a party
export const PARTY = 10;
export interface Step { ask: string; options: { say: string; reply: string; fans: number; trust: number; coins?: number }[] }
export const STEPS: Step[] = [
  { ask: 'Who may come to your party?', options: [{ say: 'Fans, friends and neighbours', reply: 'The garden is full, and nobody stands alone.', fans: 3, trust: 1 }, { say: 'Only famous people', reply: 'Nice photos. But outside the gate somebody asks: why not us?', fans: -1, trust: -1 }, { say: 'The first hundred who write', reply: 'Fair! They bring cake, too.', fans: 2, trust: 0 }] },
  { ask: 'It is late, and the music is very loud. A neighbour has to get up early.', options: [{ say: 'Turn it down and say sorry', reply: 'The neighbour smiles, and stays for one dance.', fans: 1, trust: 1 }, { say: 'Louder! It is my party', reply: 'The next day everybody talks about it. Not in a good way.', fans: -4, trust: -2 }] },
  { ask: 'The party is over. The whole street is full of cups.', options: [{ say: 'We clean up together', reply: 'With music it takes ten minutes. The street is cleaner than before!', fans: 2, trust: 1 }, { say: 'Somebody will do it', reply: 'Somebody did: old Mr Lark, at six in the morning. He told the paper.', fans: -3, trust: -2 }, { say: 'I pay helpers 3 coins', reply: 'They are happy about the job, and the street is clean.', fans: 1, trust: 0, coins: -3 }] },
];
/** Returns what changed, or nothing if the purse is too light. */
export function party(t: Town, picks: number[]): { fans: number; trust: number } | null {
  if (t.coins < PARTY) return null; const fresh = counts(t, 'party'); t.coins -= PARTY; t.fans.last.party = today(t); t.fans.parties++; let s = 2, trust = 0; STEPS.forEach((q, i) => { const o = q.options[picks[i]] ?? q.options[0]; s += o.fans; trust += o.trust; t.coins = Math.max(0, t.coins + (o.coins ?? 0)); });
  if (!fresh) return { fans: 0, trust: 0 }; const was = t.trust; t.trust = Math.max(0, t.trust + trust); t.fans.trust = t.trust; return { fans: change(t, s > 0 ? s * 6 + t.fans.n * s * 0.02 : s * 5 + t.fans.n * s * 0.03, s > 0 ? 'Your party was the talk of the town.' : 'Your party annoyed the street.'), trust: t.trust - was };
}

// ---- helping: people who have little right now
export interface Event { name: string; about: string; who: string; unit: string; units: string; each: string; /** For the older child: so much for so many. */ gram: [number, number, string]; end: string }
export const EVENTS: Record<string, Event> = {
  soup: { name: 'Long table dinner', about: 'Some neighbours have no money for a warm meal this week. We cook, and we all eat at one table.', who: 'guests', unit: 'bread roll', units: 'bread rolls', each: 'Every guest gets', gram: [4, 300, 'grams of rice'], end: 'We all sat at one table. Nobody asked who paid.' },
  coats: { name: 'Warm winter', about: 'It gets cold. We sort good clothes, so that people can choose what they like.', who: 'families', unit: 'coat', units: 'coats', each: 'Every family needs', gram: [2, 5, 'warm things'], end: 'A father found a blue coat, just his colour. Choosing yourself feels good.' },
  books: { name: 'Books for all', about: 'Not every home has books. We pack parcels with stories.', who: 'children', unit: 'book', units: 'books', each: 'Every child gets', gram: [3, 12, 'books'], end: 'One girl read the first page aloud right there, and everybody was quiet.' },
  beach: { name: 'Clean beach day', about: 'The sea belongs to everybody. We go with bags and gloves.', who: 'teams', unit: 'bag', units: 'bags', each: 'Every team needs', gram: [5, 40, 'litres of water to drink'], end: 'Three turtles, no plastic. That is a good beach.' },
};
export const EVENT_IDS = Object.keys(EVENTS);
export interface Share { id: string; people: number; each: number; need: number; got: number; tries: number; hints: number; level: number; steps: number[]; text: string }
export function share(id: string, mode: Mode, done: number, r: () => number = Math.random): Share {
  const e = EVENTS[id], level = Math.min(2, Math.floor(done / 3)), int = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  if (mode === 'easy') { const people = int(2, 3 + level), each = int(1, 2 + level); return { id, people, each, need: people * each, got: 0, tries: 1, hints: 0, level, steps: [1], text: `${people} ${e.who} come. ${e.each} ${each} ${each === 1 ? e.unit : e.units}. How many do we need?` }; }
  const [base, amount, what] = e.gram, people = base * int(2, 4 + level) + (level && base % 2 === 0 ? base / 2 : 0), need = (amount * people) / base, big = Math.max(1, 10 ** Math.floor(Math.log10(need))), steps = [...new Set([Math.max(1, big / 100), Math.max(1, big / 10), big])]; const s = Number.isInteger(need) ? need : Math.ceil(need);
  return { id, people, each: amount / base, need: s, got: 0, tries: 1, hints: 0, level, steps, text: `For ${base} ${e.who} we take ${amount} ${what}. Today ${people} ${e.who} come. How much do we need?${Number.isInteger(need) ? '' : ' Round up, so that it is enough.'}` };
}
export function check(s: Share): string { const d = s.got - s.need; if (!d) return ''; s.tries++; return d > 0 ? `That is ${d} too many. Somebody else could use them.` : s.got ? 'Not enough yet. Somebody would go home with nothing.' : 'The box is still empty.'; }
export function tip(s: Share) { s.hints++; const e = EVENTS[s.id], [base, amount] = e.gram; return s.steps.length === 1 ? `Think of them one by one: ${Array.from({ length: s.people }, () => s.each).join(' + ')}.` : `${s.people} is ${s.people / base} times ${base}. So take ${s.people / base} times ${amount}.`; }
/** Afterwards somebody asks about pictures. */
export const PRESS = [{ say: 'First we ask everybody', reply: 'Most say yes, two say no. So those two are not in the picture. That is how it is done.', fans: 3, trust: 2 }, { say: 'Film it, my fans must see this!', reply: 'Many people clicked. But one woman did not want everybody to know that she needs help. She was sad.', fans: 2, trust: -1 }, { say: 'No pictures today', reply: 'Nobody will read about it. The people at the table will remember it anyway.', fans: 1, trust: 3 }];
export function helped(t: Town, pick: number) { const fresh = counts(t, 'help'), p = PRESS[pick] ?? PRESS[0]; t.fans.last.help = today(t); t.fans.helps++; if (t.fans.helps === 1) t.stars++; if (!fresh) return { fans: 0, trust: 0 }; const was = t.trust; t.trust = Math.max(0, t.trust + p.trust); t.fans.trust = t.trust; return { fans: change(t, p.fans * 5 + t.fans.n * p.fans * 0.015, 'You helped where it was needed.'), trust: t.trust - was }; }
export const shareNote = (s: Share, seconds: number): Note => ({ at: Date.now(), topic: s.steps.length > 1 ? 'Ratio and per cent' : 'Adding', theme: 'Sharing the planet', concept: 'Responsibility', atl: 'Social skills', level: s.level, tries: s.tries, hints: s.hints, seconds });
export function mendFans(t: Town, s: unknown) {
  const f = newFans(), x = (s && typeof s === 'object' ? s : null) as Partial<Fans> | null, n = (v: unknown) => Math.max(0, Math.min(9_999_999, Math.round(Number(v)) || 0)); if (!x) { t.fans = f; follow(t); f.log = []; return; } // an old save: the fans of all the shows so far are there at once
  for (const k of ['n', 'fame', 'trust', 'meets', 'parties', 'helps'] as const) f[k] = n(x[k]); for (const k of ['meet', 'party', 'help', 'ad', ...DOUBTER_IDS.map((d) => `mean-${d}`)]) if (Number.isFinite(x.last?.[k])) f.last[k] = Number(x.last![k]); if (Object.hasOwn(ADS, x.ad ?? '')) f.ad = x.ad!; f.told = !!x.told; f.quiet = !!x.quiet; for (const d of DOUBTER_IDS) { const h = x.hearts?.[d]; if (h && (h.step === 1 || h.step === 2)) f.hearts[d] = { step: h.step, from: n(h.from) }; } f.log = (Array.isArray(x.log) ? x.log : []).filter((l) => l && Number.isFinite(l.d) && typeof l.why === 'string').slice(-12).map((l) => ({ d: l.d, why: l.why })); t.fans = f;
}

// ---- posters, and who puts them up
/** 0: nobody knows you. 1: posters in your own town. 2: banners in the city. 3: your name in lights everywhere. */
export const stage = (n: number): 0 | 1 | 2 | 3 => (n >= 4000 ? 3 : n >= 800 ? 2 : n >= 100 ? 1 : 0);
/** Fans who walk along, and how many of them hold up a poster. */
export const crowd = (n: number) => (n < 20 ? 0 : Math.min(16, 2 + Math.floor(Math.log2(n / 20) * 1.8))); export const holding = (n: number) => (n < 100 ? 0 : Math.ceil(crowd(n) / 2));
export interface Ad { name: string; slogan: string; ask: string; coins: number; fans: number; trust: number; /** What people find out the day after. */ later: string; colour: string }
export const ADS: Record<string, Ad> = {
  boots: { name: 'Football boots', slogan: 'Good boots. Run yourself!', ask: 'We make strong boots. We say what is true: you still have to run yourself.', coins: 8, fans: 40, trust: 0, later: 'The boots are good, and nobody was promised magic.', colour: '#1f8f6a' },
  bread: { name: 'Sunday bread', slogan: 'Baked in your own street', ask: 'The little bakery cannot pay much. But your face would help it a lot.', coins: 3, fans: 25, trust: 2, later: 'The bakery has a queue again, and tells everybody who helped.', colour: '#d9762b' },
  drink: { name: 'Brain drink', slogan: 'Drink it and be clever!', ask: 'It is only sugar and water. But who will notice? We pay very well!', coins: 20, fans: 60, trust: -4, later: 'Children bought the drink with their pocket money. It did nothing, and now they are cross with you.', colour: '#7b3fe0' },
};
export const AD_FANS = 100;
export function sign(t: Town, id: string) { const a = ADS[id]; if (!a || t.fans.n < AD_FANS || !counts(t, 'ad')) return false; t.fans.last.ad = today(t); t.fans.ad = id; t.fans.told = false; t.coins += a.coins; change(t, a.fans, 'Your face is on a big poster.'); return true; }
/** The next day everybody knows whether the poster told the truth. */
export function truth(t: Town): Ad | null { const f = t.fans, a = f.ad ? ADS[f.ad] : null; if (!a || f.told || today(t) <= (f.last.ad ?? 0)) return null; f.told = true; t.trust = Math.max(0, t.trust + a.trust); if (a.trust < 0) f.ad = ''; return a; }

// ---- not everybody is a fan
export interface Reply { say: string; reply: string; good: boolean }
export interface Doubter { name: string; at: [number, number]; line: string; talk: Reply[]; /** What would change their mind. Nobody needs it if there is nothing to change. */ wish?: { ask: string; count: 'helps' | 'jobs' | 'meets'; more: number }; won: string; after: string }
export const DOUBTERS: Record<string, Doubter> = {
  gus: { name: 'Gus', at: [25.5, 9.6], line: 'Famous people think only of themselves. You too, I bet.', talk: [{ say: 'Why do you think so?', reply: 'Hm. You ask? Most of them walk past. Show me that you do something for others. Not for a photo.', good: true }, { say: 'You are only jealous!', reply: 'See? Just what I thought.', good: false }, { say: 'Maybe you are right', reply: 'Well, that is honest. Then do something for others, and we talk again.', good: true }], wish: { ask: 'Help at an event in town. It is in your phone, under Help in town.', count: 'helps', more: 1 }, won: 'I saw you there, with an apron and tired feet. I was wrong about you. That is not easy to say!', after: 'I tell everybody: that one carries the heavy boxes, too.' },
  petra: { name: 'Petra', at: [96, 9.6], line: 'You were lucky, that is all. I work hard every single day.', talk: [{ say: 'Luck helped me. Work, too', reply: 'At least you say it. Do some normal work again, like all of us. Then I believe you.', good: true }, { say: 'Bad luck for you!', reply: 'That was mean. And it was not even funny.', good: false }], wish: { ask: 'Do two more jobs, anywhere.', count: 'jobs', more: 2 }, won: 'Two more jobs, and you were not too fine for it. Good. You may have my last biscuit.', after: 'I hum your songs at work now. Do not tell anybody.' },
  milo: { name: 'Milo', at: [139.5, 415], line: 'My little sister waited for you for two hours. You walked past. She cried.', talk: [{ say: 'I am sorry. I did not see her', reply: 'Tell that to the ones who wait. Take time for them.', good: true }, { say: 'I cannot look after everybody', reply: 'No. But you could say hello.', good: false }], wish: { ask: 'Meet your fans, and take your time.', count: 'meets', more: 1 }, won: 'My sister was in the queue today! She sleeps with your autograph under her pillow. Thank you.', after: 'My sister says hello. She says it ten times a day.' },
  dana: { name: 'Dana', at: [166, 415], line: 'To be honest, I do not like what you do. It is just not for me.', talk: [{ say: 'That is okay. What do you like?', reply: 'Old jazz, and silence! You are the first who did not try to change my mind. I like that.', good: true }, { say: 'Everybody likes me!', reply: 'No. Nobody is liked by everybody. That would be boring, too.', good: false }], won: 'I am still no fan. But I like you as a person, and that is something else.', after: 'Hello, you! Still no fan. Still glad to see you.' },
};
export const DOUBTER_IDS = Object.keys(DOUBTERS);
/** They speak up as soon as people start to know you. */
export const doubts = (t: Town) => t.fans.n >= 20 || DOUBTER_IDS.some((d) => t.fans.hearts[d]);
export const heart = (t: Town, id: string) => t.fans.hearts[id]?.step ?? 0; // 0 doubts, 1 waits to see something, 2 won
const now = (t: Town, c: 'helps' | 'jobs' | 'meets') => (c === 'jobs' ? t.jobs : t.fans[c]);
export const shows = (t: Town, id: string) => { const w = DOUBTERS[id].wish; return heart(t, id) === 1 && (!w || now(t, w.count) >= t.fans.hearts[id].from + w.more); };
/** An answer to somebody who does not like you. Kindness opens a door, spite costs you people who listened. */
export function answer(t: Town, id: string, i: number): Reply { const d = DOUBTERS[id], r = d.talk[i] ?? d.talk[0]; if (heart(t, id)) return r; if (r.good) { t.fans.hearts[id] = { step: 1, from: d.wish ? now(t, d.wish.count) : 0 }; } else if (counts(t, `mean-${id}`)) { t.fans.last[`mean-${id}`] = today(t); change(t, -(2 + t.fans.n * 0.05), 'You were mean to somebody, and people heard it.'); } return r; }
export function win(t: Town, id: string) { if (!shows(t, id)) return 0; t.fans.hearts[id].step = 2; t.trust += 2; t.fans.trust = t.trust; return change(t, 15 + t.fans.n * 0.05, `${DOUBTERS[id].name} thinks better of you now, and says so.`); }
