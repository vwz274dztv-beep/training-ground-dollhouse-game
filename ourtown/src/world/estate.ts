// Palm Avenue and Sunset Walk: twelve villas. Some are for sale, some belong to famous people, and a garden gate means something. No drawing here.
import { canGuard } from './rich.ts';
import type { Town } from './town.ts';
export type Spot = [number, number];
export type Style = 'cube' | 'casa' | 'deco' | 'glass';
export interface Plot { id: string; x: number; z: number; style: Style; wall: string; roof: string; host?: HostId; price?: number; rent?: number; cost?: number; name: string }
/** Famous people, all invented. */
export const HOSTS = {
  zuzu: { name: 'Zuzu Comet', job: 'Pop singer', guard: 'Ivo', hi: 'You came! I know your face from the posters. Come in, I am only loud on stage.', tea: 'Hot lemon and honey, every day. A voice is like a knee: it needs warm-ups and rest.' },
  brock: { name: 'Brock Thunder', job: 'Film hero', guard: 'Petra', hi: 'Welcome! In films I jump off roofs. At home I am afraid of spiders. Do not tell anybody.', tea: 'Peppermint tea. Heroes on the screen are brave for two minutes. My sister is a nurse, she is brave all night.' },
  odette: { name: 'Odette Fable', job: 'Writes film stories', guard: 'Samir', hi: 'Ah, a visitor with a story in the eyes! Sit down. I write the words before the actors say them.', tea: 'Black tea, very strong. My first story came back eleven times. The twelfth letter said yes.' },
  nino: { name: 'Nino Pepperwood', job: 'Star chef', guard: 'Greta', hi: 'You are hungry, I can see it! In my kitchen everybody works, also famous people.', tea: 'Try this soup. My grandfather cooked it for forty people with one pot and no recipe.' },
  tansy: { name: 'Tansy Rocket', job: 'Football star', guard: 'Milo', hi: 'Finally somebody to play with! The guards are kind, but they never pass the ball.', tea: 'Water and a banana. I missed the biggest penalty of my life. The next morning I was on the grass at seven.' },
  juno: { name: 'Juno Sparks', job: 'Inventor', guard: 'Wanda', hi: 'Careful, that lamp is also a toaster! Come in, I need somebody with fresh ideas.', tea: 'Cocoa from a machine that I built. It took ninety tries. Eighty-nine were soup.' },
} as const;
export type HostId = keyof typeof HOSTS; export const HOST_IDS = Object.keys(HOSTS) as HostId[];
/** z is the back of the house. The garden and the gate look to the south. */
export const PLOTS: Plot[] = [
  { id: 'zuzu', x: 315, z: 456, style: 'glass', wall: '#ffd9ec', roof: '#ff5fa2', host: 'zuzu', name: 'Villa Comet' },
  { id: 'coral', x: 336, z: 456, style: 'casa', wall: '#fff1dc', roof: '#d9734a', price: 90, rent: 4, cost: 1, name: 'Casa Coral' },
  { id: 'brock', x: 366, z: 456, style: 'cube', wall: '#e9edf2', roof: '#3a4460', host: 'brock', name: 'Thunder House' },
  { id: 'fern', x: 387, z: 456, style: 'casa', wall: '#ffe6d0', roof: '#b8573c', name: 'Villa Fern' },
  { id: 'odette', x: 408, z: 456, style: 'deco', wall: '#e6dbff', roof: '#7b61e0', host: 'odette', name: 'The Ink House' },
  { id: 'azure', x: 429, z: 456, style: 'cube', wall: '#dff2f7', roof: '#1f8fb0', price: 140, rent: 6, cost: 2, name: 'Villa Azure' },
  { id: 'nino', x: 315, z: 500, style: 'casa', wall: '#ffe9b8', roof: '#c8503a', host: 'nino', name: 'Villa Pepperwood' },
  { id: 'pearl', x: 336, z: 500, style: 'deco', wall: '#fbf3ea', roof: '#d8a33c', price: 200, rent: 9, cost: 3, name: 'Villa Pearl' },
  { id: 'tansy', x: 366, z: 500, style: 'cube', wall: '#dff5dc', roof: '#2f8f5b', host: 'tansy', name: 'Rocket Park' },
  { id: 'hush', x: 387, z: 500, style: 'glass', wall: '#eef0f6', roof: '#6d7690', name: 'Villa Hush' },
  { id: 'juno', x: 408, z: 500, style: 'glass', wall: '#d5f3ef', roof: '#1fae9b', host: 'juno', name: 'The Spark Lab' },
  { id: 'crown', x: 429, z: 500, style: 'deco', wall: '#ffe2ea', roof: '#a8325a', price: 300, rent: 13, cost: 4, name: 'Villa Crown' },
];
export const plot = (id: string) => PLOTS.find((p) => p.id === id);
/** Where the hedge stands, how wide a plot is, and the middle of the gate. */
export const HEDGE = 14.6, HALF = 9.6, GATE = 5;
export const gate = (p: Plot): Spot => [p.x + GATE, p.z + HEDGE + 1.6], post = (p: Plot): Spot => [p.x + GATE - 2.6, p.z + HEDGE + 1], hostAt = (p: Plot): Spot => [p.x + 2.6, p.z + 9.4];
const inside = (r: readonly number[], x: number, z: number, b = 0) => x > r[0] - b && x < r[1] + b && z > r[2] - b && z < r[3] + b;
/** What stands in the way on one plot, seen from its own middle and back. */
export const WALLS: [number, number, number, number][] = [[-7.2, 7.2, -0.3, 6.3], [-HALF - 0.2, -HALF + 0.2, -0.3, HEDGE], [HALF - 0.2, HALF + 0.2, -0.3, HEDGE], [-HALF, GATE - 1.7, HEDGE - 0.3, HEDGE + 0.3], [GATE + 1.7, HALF, HEDGE - 0.3, HEDGE + 0.3], [-7.6, -1, 8.6, 12.4], [7.2, 8.9, 7.4, 10.8], [-HALF, -7, 0, 0.4], [7, HALF, 0, 0.4]];
export const PALMS: Spot[] = [310, 325.5, 341, 361, 376.5, 397.5, 418.5, 434].map((x): Spot => [x, 479.6]).concat([[320, 494], [344, 488], [360, 494], [392, 494], [404, 487], [424, 493], [441, 486]]);
/** The square between the two streets, with a golden sun for each famous friend. */
export const SQUARE: Spot = [376, 487];
export const free = (x: number, z: number, body: number) => !PLOTS.some((p) => Math.abs(x - p.x) < 11 && z > p.z - 1 && z < p.z + 16 && WALLS.some((r) => inside(r, x - p.x, z - p.z, body))) && !PALMS.some(([a, b]) => Math.hypot(x - a, z - b) < 0.3 + body) && !inside([373.4, 378.6, 481.4, 482.4], x, z, body);
/** Behind which hedge somebody stands. */
export const garden = (x: number, z: number) => PLOTS.find((p) => Math.abs(x - p.x) < HALF && z > p.z && z < p.z + HEDGE + 0.1) ?? null;

export interface Estate { own: string[]; let: string[]; /** Up to which month the rent has come. */ paid: number; /** Who waits for you. */ date: HostId | ''; /** Famous friends, and when you last were there. */ met: Partial<Record<HostId, number>>; /** Villas that their owner painted anew. */ look: Record<string, Paint>; /** In which month each was bought. */ since: Record<string, number> }
export interface Paint { style: Plot['style']; wall: string; roof: string }
export const SHAPES: Record<Plot['style'], string> = { cube: 'White boxes', casa: 'Arches and tiles', deco: 'Round corners', glass: 'Glass' };
/** The plot as it looks now. */
export const painted = (e: Estate, p: Plot): Plot => (e.look[p.id] && e.own.includes(p.id) ? { ...p, ...e.look[p.id] } : p)
export const newEstate = (): Estate => ({ own: [], let: [], paid: 0, date: '', met: {}, look: {}, since: {} });
const today = (t: Town) => t.jobs + t.fate.clock;
/** What houses are worth this month, in per cent of what they cost. In the month you buy, you get a little less back. */
export const TIDE = [104, 110, 118, 125, 121, 113, 106, 112, 120, 130, 122, 108];
export const market = (t: Town, since: number) => (today(t) <= since ? 90 : TIDE[today(t) % 12]);
export function buy(t: Town, id: string): boolean { const p = plot(id); if (!p?.price || t.estate.own.includes(id) || t.fate.low || t.coins < p.price) return false; t.coins -= p.price; t.estate.own.push(id); t.estate.since[id] = today(t); t.stars++; return true; }
/** What somebody pays today. Who waits for a good month earns something. */
export const back = (t: Town, p: Plot) => Math.floor(((p.price ?? 0) * market(t, t.estate.since[p.id] ?? -1)) / 100);
export function sell(t: Town, id: string): number { const p = plot(id), e = t.estate; if (!p || !e.own.includes(id)) return 0; const n = back(t, p); e.own = e.own.filter((x) => x !== id); e.let = e.let.filter((x) => x !== id); delete e.look[id]; delete e.since[id]; t.coins += n; return n; }
export function letOut(t: Town, id: string): boolean { const e = t.estate; if (!e.own.includes(id)) return false; if (!e.let.length) e.paid = today(t); if (e.let.includes(id)) e.let = e.let.filter((x) => x !== id); else e.let.push(id); return true; }
/** The rent of the last months, at most three at once. */
export function rent(t: Town): number { const e = t.estate, n = Math.min(3, today(t) - e.paid); e.paid = today(t); if (n <= 0) return 0; const c = e.let.reduce((s, id) => s + (plot(id)?.rent ?? 0), 0) * n; t.coins += c; return c; }
export const upkeep = (e: Estate) => e.own.reduce((s, id) => s + (plot(id)?.cost ?? 0), 0);
/** Only somebody whom people know gets an appointment, and only one at a time. Each star has time once a month. */
export function ask(t: Town, h: HostId): 'yes' | 'unknown' | 'busy' | 'other' { const e = t.estate; if (!canGuard(t)) return 'unknown'; if (e.date === h) return 'yes'; if (e.date) return 'other'; if (e.met[h] === today(t)) return 'busy'; e.date = h; return 'yes'; }
/** The visit is over. The first one brings the most. */
export function visited(t: Town, h: HostId): { first: boolean; n: number } { const e = t.estate, first = e.met[h] === undefined; if (e.date === h) e.date = ''; if (e.met[h] !== today(t)) { t.fame += first ? 2 : 1; t.needs.fun = 100; if (first) t.stars++; } e.met[h] = today(t); return { first, n: Object.keys(e.met).length }; }

// ---- what you make together: three choices, and all of them are good
interface Craft { name: string; ask: string; steps: { q: string; a: [string, string][] }[]; end: (a: string, b: string, c: string) => string }
export const CRAFT: Record<HostId, Craft> = {
  odette: { name: 'Write a film opening', ask: 'Every film begins with three questions. Are you ready?', steps: [
    { q: 'First: who is the hero?', a: [['A shy lighthouse keeper', 'A shy lighthouse keeper'], ['A child who repairs clocks', 'A child who repairs clocks'], ['A dog who can read', 'A dog who can read']] },
    { q: 'Good. And where do we meet them?', a: [['An empty station at night', 'waits in an empty station at night'], ['A roof in the rain', 'sits on a roof in the rain'], ['A boat without a captain', 'wakes up on a boat without a captain']] },
    { q: 'Now it hurts a little: what goes wrong?', a: [['The last light goes out', 'the last light goes out'], ['A letter comes too late', 'a letter comes, ten years too late'], ['Nobody believes the hero', 'somebody shouts for help, and nobody believes it']] }],
  end: (a, b, c) => `Listen: "${a} ${b}. Then ${c}." I have goose bumps! We do not know yet how it ends, and that is why people stay in their seats.` },
  zuzu: { name: 'Write a song', ask: 'A song is a feeling with a drum. Help me!', steps: [
    { q: 'What is it about?', a: [['Coming home', 'coming home'], ['A secret', 'a secret'], ['Dancing in the rain', 'dancing in the rain']] },
    { q: 'How should the drum go?', a: [['Slow, like a heart', 'a drum as slow as a heart'], ['Fast, like running', 'a drum as fast as running feet'], ['First quiet, then big', 'a drum that starts quiet and gets big']] },
    { q: 'And what do we sing again and again?', a: [['"Leave the light on"', '"Leave the light on"'], ['"Louder than thunder"', '"Louder than thunder"'], ['"You and me and the moon"', '"You and me and the moon"']] }],
  end: (a, b, c) => `A song about ${a}, with ${b}, and everybody sings ${c}. The part that comes again is called the chorus. That is the part you still hum tomorrow!` },
  brock: { name: 'Plan a safe stunt', ask: 'A stunt looks wild, but it is the most careful work of all. You plan, I fall.', steps: [
    { q: 'What do we check first?', a: [['The rope, two times', 'the rope two times'], ['The wind', 'the wind'], ['The mats on the ground', 'every mat on the ground']] },
    { q: 'How do we practise?', a: [['Slowly, close to the ground', 'slowly and close to the ground'], ['First with a doll', 'first with a doll'], ['Only the landing, twenty times', 'only the landing, twenty times']] },
    { q: 'What do I shout if something feels wrong?', a: [['"Stop!"', '"Stop!"'], ['"Cut!"', '"Cut!"'], ['"Not today!"', '"Not today!"']] }],
  end: (a, b, c) => `We checked ${a}, we practised ${b}, and everybody knows: ${c} means nobody moves. Hup! Did you see that? It looked dangerous, and it was not. That is the whole art.` },
  nino: { name: 'Invent a dish', ask: 'No recipe today! A good dish has something soft, something crunchy and a surprise.', steps: [
    { q: 'What is soft?', a: [['Warm potato cream', 'warm potato cream'], ['Fresh pasta', 'fresh pasta'], ['Coconut rice', 'coconut rice']] },
    { q: 'What goes crunch?', a: [['Roasted nuts', 'roasted nuts'], ['Fried onions', 'fried onions'], ['Tiny toast cubes', 'tiny toast cubes']] },
    { q: 'And the surprise?', a: [['A little orange', 'a little orange'], ['One drop of honey', 'one drop of honey'], ['Fresh mint', 'fresh mint']] }],
  end: (a, b, c) => `${a[0].toUpperCase()}${a.slice(1)}, ${b} on top, and ${c}. Mmm! Sour, sweet, salty: the tongue wants all of them. It goes on my menu, with your name on it.` },
  tansy: { name: 'Train a free kick', ask: 'Eleven metres is easy. A free kick over the wall is a puzzle. Shall we solve it?', steps: [
    { q: 'Where do you look before you run?', a: [['At the keeper', 'at the keeper'], ['At the corner', 'at the corner'], ['Only at the ball', 'only at the ball']] },
    { q: 'How do you hit the ball?', a: [['With the inside of the foot', 'with the inside of the foot, so that it bends'], ['Full power', 'with full power, so that it flies straight'], ['A soft little chip', 'softly from below, so that it goes over the wall']] },
    { q: 'It misses. What now?', a: [['Again, and change one thing', 'you change one thing and try again'], ['Laugh and try again', 'you laugh and try again'], ['Ask a friend to watch', 'you ask a friend what they saw']] }],
  end: (a, b, c) => `You look ${a}, you kick it ${b}, and when it misses, ${c}. Goal! I trained this one kick for two years. People saw it for one second.` },
  juno: { name: 'Build a machine', ask: 'Do not ask what we can build. Ask what somebody needs!', steps: [
    { q: 'Who needs help?', a: [['Somebody who lives alone', 'somebody who lives alone'], ['A tired nurse', 'a tired nurse'], ['Birds in winter', 'birds in winter']] },
    { q: 'What does our machine do?', a: [['It brings warm soup', 'brings warm soup'], ['It tells good news', 'tells good news'], ['It opens doors', 'opens doors']] },
    { q: 'Where does its power come from?', a: [['The sun', 'the sun'], ['Somebody who dances', 'somebody who dances'], ['The wind', 'the wind']] }],
  end: (a, b, c) => `A machine for ${a} that ${b} and runs on ${c}. Bzzz, it works! Well, it sang first and then it exploded a little. The second one will be better. It always is.` },
};
export function mendEstate(t: Town, s: unknown): Estate {
  const e = newEstate(), o = (s && typeof s === 'object' ? s : {}) as Partial<Estate>, l = (x: unknown) => [...new Set((Array.isArray(x) ? x : []).map(String))]; e.own = l(o.own).filter((id) => plot(id)?.price); e.let = l(o.let).filter((id) => e.own.includes(id));
  e.paid = Math.max(0, Math.min(today(t), Math.round(Number(o.paid)) || 0)); if (Object.hasOwn(HOSTS, String(o.date))) e.date = o.date as HostId; for (const h of HOST_IDS) { const n = Number(o.met?.[h]); if (o.met && h in o.met && Number.isFinite(n)) e.met[h] = Math.max(0, Math.round(n)); } for (const id of e.own) { const n = Number(o.since?.[id]); if (o.since && id in o.since && Number.isFinite(n)) e.since[id] = Math.max(0, Math.round(n)); } const ok = (c: unknown) => /^#[0-9a-f]{6}$/i.test(String(c)); for (const id of e.own) { const q = o.look?.[id]; if (q && Object.hasOwn(SHAPES, String(q.style)) && ok(q.wall) && ok(q.roof)) e.look[id] = { style: q.style, wall: q.wall, roof: q.roof }; } return e;
}
