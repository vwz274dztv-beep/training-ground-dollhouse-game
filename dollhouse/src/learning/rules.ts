// Rules for the Stadium, Kit Shop and Explorer Island games. Pure logic, one small block for each game.
import { FLOATS, TAGS as PRICES } from '../world/more.ts';
import type { Round, Seen, Skill } from './games.ts';

type Rnd = () => number;
interface Rule {
  theme: string; concept: string; atl: string; topic: string; id: string;
  ask: (level: number, r: Rnd) => Partial<Round>;
  /** What would help next, or null when the wish has come true. exact = say more. */
  next: (r: Round, seen: Seen, exact: boolean, s: Skill) => string | null;
  cheer: (r: Round, seen: Seen) => string;
}
const T = {
  who: 'Who we are', where: 'Where we are in place and time', express: 'How we express ourselves', works: 'How the world works',
  organize: 'How we organize ourselves', planet: 'Sharing the planet',
};
const pick = <X>(r: Rnd, l: readonly X[]) => l[Math.floor(r() * l.length)];
const mix = <X>(r: Rnd, l: readonly X[]) => l.map((v) => [r(), v] as const).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
const int = (r: Rnd, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const count = (l: string[], k: string) => l.filter((x) => x === k).length;
const money = (c: number) => (c / 100).toFixed(2);
const ORDER = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'];

// ---- Stadium
export const WORDS = [['cap', 'bun', 'pot', 'egg', 'can'], ['ball', 'cone', 'duck'], ['apple', 'bread'], ['orange', 'carrot', 'teapot']];
const STARTS: Record<string, string[]> = { b: ['ball', 'bun', 'banana'], c: ['cap', 'can', 'carrot'], p: ['pot', 'pasta', 'plant'] };
// ---- Market, worked in hundredths so nothing is ever rounded
const HUNDRED: Record<string, number> = { '1': 100, '½': 50, '0.5': 50, '¼': 25, '0.25': 25, '⅕': 20, '0.2': 20, '1/10': 10, '0.1': 10, '0.05': 5 };
const FRACTION: Record<number, string> = { 25: '¼', 50: '½', 75: '¾' };
const asFraction = (n: number) => (n % 100 === 0 ? `${n / 100}` : FRACTION[n % 100] ? `${n >= 100 ? Math.floor(n / 100) : ''}${FRACTION[n % 100]}` : `${n / 100}`);
// ---- Lab
const GROUPS = { light: ['sun', 'shade'], water: ['lots', 'little'], ground: ['soil', 'sand'] } as const;
type Group = keyof typeof GROUPS;
const groupOf = (v: string) => (Object.keys(GROUPS) as Group[]).find((g) => (GROUPS[g] as readonly string[]).includes(v))!;
// ---- Library
export const STORIES = [
  ['Noor found a map in an old boot.', 'It pointed to a cave by the sea.', 'Inside, the path split in two.', 'She chose left and hit a dead end.', 'Behind the wall, something knocked.'],
  ['The village well ran dry.', 'Tomas followed the empty stream uphill.', 'A fallen tree had blocked the spring.', 'He could not move it by himself.', 'By sunset, forty neighbours had ropes.'],
  ['The robot learned to tell jokes.', 'Nobody laughed at the first ninety.', 'So it began to listen instead.', 'It heard what made people smile.', 'Joke ninety-one was worth the wait.'],
  ['Ines entered the raft race.', 'Her raft was mostly plastic bottles.', 'The start gun scared a pelican.', 'It landed on her raft and stayed.', 'They came last and got two medals.'],
];
interface Scene { before: string; mood: string; adj: string[]; verb: string[] }
const VIVID: Scene[] = [
  { before: 'The ▢ ship ▢ through the waves.', mood: 'dangerous', adj: ['battered', 'doomed'], verb: ['crashed', 'lurched'] },
  { before: 'The ▢ river ▢ past the camp.', mood: 'peaceful', adj: ['silver', 'gentle'], verb: ['drifted', 'whispered'] },
  { before: 'A ▢ cat ▢ along the wall.', mood: 'sneaky', adj: ['sly', 'shadowy'], verb: ['slinked', 'crept'] },
  { before: 'The ▢ crowd ▢ into the square.', mood: 'joyful', adj: ['beaming', 'singing'], verb: ['danced', 'poured'] },
];
const LINKS: [string, string][] = [
  ['The bridge was closed, ▢ we took the boat.', 'so'], ['Lena kept rowing ▢ her arms ached.', 'although'], ['We will miss the tide ▢ we leave now.', 'unless'],
  ['The lamp went out ▢ the oil was gone.', 'because'], ['He whispered ▢ nobody would wake.', 'so that'], ['The cave looked small, ▢ it went on for miles.', 'but'],
];
// ---- Studio
export const TESSELLATES: Record<string, boolean> = { triangle: true, square: true, hexagon: true, kite: true, 'L-shape': true, pentagon: false, circle: false, octagon: false, star: false };

export const RULES: Record<string, Rule> = {
  word: {
    id: 'stadium.scoreboard-words', theme: T.express, concept: 'Form', atl: 'Communication skills', topic: 'Building words from sounds',
    ask: (level, r) => {
      const w = pick(r, WORDS[level]);
      return { want: [w], show: [`@${w}`, ...(level === 0 ? [`${[...w].join(' ')}`] : level === 1 ? [`${w[0]}${' _'.repeat(w.length - 1)}`] : [`${w.length} letters`])], say: w, line: 'Build the word. Then ring the bell!' };
    },
    next: (r, [got], exact) => {
      const w = r.want[0];
      if (!got.length) return 'The board is empty! The crowd is waiting.';
      const i = [...w].findIndex((c, k) => got[k] !== c);
      if (i < 0) return got.length > w.length ? 'Too many letters! Take some off.' : null;
      return exact ? (i ? `Good start! Next comes "${w[i]}".` : `It starts with "${w[0]}".`) : `Ooh, look at the ${ORDER[i]} letter.`;
    },
    cheer: (r) => `${r.want[0].toUpperCase()}! The crowd goes wild!`,
  },
  sound: {
    id: 'stadium.first-sounds', theme: T.express, concept: 'Connection', atl: 'Communication skills', topic: 'First letter sounds',
    ask: (level, r) => {
      const l = pick(r, Object.keys(STARTS));
      const n = level < 2 ? 2 : 3;
      return { want: [l], target: n, show: [`#${l}`, ...(level === 0 ? [`@${STARTS[l][0]}`] : [])], say: `Find ${n} things that start with ${l}, like ${STARTS[l][0]}.`, line: `Find ${n} things that start with ${l}!` };
    },
    next: (r, [got], exact) => {
      const l = r.want[0];
      const odd = got.find((k) => k[0] !== l);
      if (!got.length) return 'The box is empty!';
      if (odd) return exact ? `${odd} starts with ${odd[0]}. Swap it!` : `Say it slowly: ${odd}. Hmm!`;
      return got.length < r.target ? `Yes! ${r.target - got.length} more with ${l}.` : null;
    },
    cheer: (_r, [got]) => `${got.join(', ')}! Great ears!`,
  },
  pattern: {
    id: 'shop.sock-patterns', theme: T.organize, concept: 'Form', atl: 'Thinking skills', topic: 'Repeating patterns',
    ask: (level, r) => {
      const [a, b, c] = mix(r, ['red', 'blue', 'yellow']);
      const unit = [[a, b], pick(r, [[a, a, b], [a, b, b]]), [a, b, c], pick(r, [[a, b, c, b], [a, a, b, c]])][level];
      const n = level < 2 ? 2 : 3;
      const all = Array.from({ length: unit.length * 4 }, (_, i) => unit[i % unit.length]);
      const given = Math.max(4, unit.length * 2 - (level === 3 ? 1 : 0));
      return { want: all.slice(given, given + n), show: [...all.slice(0, given).map((x) => `@sock|${x}`), ...Array(n).fill('?')], line: `What comes next? Put ${n} socks in a row.` };
    },
    next: (r, [got], exact) => {
      if (!got.length) return 'Cold feet! No socks yet.';
      const i = r.want.findIndex((c, k) => got[k] !== c);
      if (i < 0) return got.length > r.want.length ? `Just ${r.want.length} socks, please.` : null;
      return got.length <= i ? `So far so good! ${r.want.length - got.length} more.` : exact ? `The ${ORDER[i]} sock should be ${r.want[i]}.` : 'Say the pattern out loud. Something is off!';
    },
    cheer: () => 'Perfect pattern! Happy feet!',
  },
  sizes: {
    id: 'shop.boot-sizes', theme: T.organize, concept: 'Connection', atl: 'Thinking skills', topic: 'Ordering by size',
    ask: (level) => ({ target: Math.min(5, level + 3), a: level === 3 ? -1 : 1, show: level === 3 ? ['@boot|5', '›', '@boot|1'] : ['@boot|1', '›', '@boot|5'], line: `${level === 3 ? 'Big to small' : 'Small to big'}. Line up ${Math.min(5, level + 3)} boots!` }),
    next: (r, [got], exact) => {
      if (!got.length) return 'No boots yet!';
      const i = got.findIndex((x, k) => k > 0 && (Number(x) - Number(got[k - 1])) * r.a < 0);
      if (i > 0) return exact ? `Look at the ${ORDER[i]} boot. It is ${r.a > 0 ? 'smaller' : 'bigger'} than the one before.` : 'Oops, wobbly line! One boot is out of place.';
      return got.length < r.target ? `Nice line! ${r.target - got.length} more.` : got.length > r.target ? `Just ${r.target} boots, please.` : null;
    },
    cheer: () => 'What a neat line!',
  },
  coins: {
    id: 'shop.pay-the-price', theme: T.organize, concept: 'Function', atl: 'Thinking skills', topic: 'Paying with coins to 20',
    ask: (level, r) => { const [lo, hi] = [[2, 5], [5, 8], [8, 12], [12, 20]][level]; const n = int(r, lo, hi); return { target: n, show: [`#${n}`, '@coin|1', `@${pick(r, ['ball', 'cap', 'teddy', 'trophy'])}`], line: `This costs ${n}. Put coins in the till!` }; },
    next: (r, [got], exact) => {
      const have = got.reduce((a, b) => a + Number(b), 0);
      if (!have) return 'The till is hungry!';
      if (have < r.target) return exact ? `That makes ${have}. ${r.target - have} more!` : `That makes ${have}. A bit more!`;
      return have > r.target ? (exact ? `That makes ${have}. Take ${have - r.target} back!` : `Ooh, ${have}! Too much.`) : null;
    },
    cheer: (_r, [got]) => `${got.join(' + ')}. Paid! Ka-ching!`,
  },
  weigh: {
    id: 'market.weigh-it', theme: T.organize, concept: 'Connection', atl: 'Thinking skills', topic: 'Adding fractions and decimals',
    ask: (level, r) => {
      const n = [2, 3, 3, 4][level];
      const target = mix(r, Object.entries(HUNDRED).flatMap(([k, v]) => (k === '1' ? [v, v] : [v]))).slice(0, n).reduce((a, b) => a + b, 0);
      const text = level === 0 ? `${target / 100} kg` : level === 1 ? `${asFraction(target)} kg` : `${target * 10} g`;
      return { target, a: level === 3 ? n : 0, show: [`#${text}`], line: level === 3 ? `Use exactly ${n} weights. The customer is fussy.` : 'Balance the order with my mixed-up weights.' };
    },
    next: (r, [got], exact) => {
      const have = got.reduce((a, b) => a + HUNDRED[b], 0);
      if (!have) return 'An empty pan weighs nothing. I checked.';
      const gap = r.target - have;
      if (gap) return exact ? `You have ${have / 100} kg. That is ${Math.abs(gap) / 100} kg too ${gap > 0 ? 'light' : 'heavy'}.` : gap > 0 ? 'Too light. The customer noticed.' : 'Too heavy. There goes my profit.';
      return r.a && got.length !== r.a ? `Right weight, but that is ${got.length} weights, not ${r.a}. Swap some.` : null;
    },
    cheer: (r) => `Exactly ${r.target / 100} kg. Spot on.`,
  },
  change: {
    id: 'market.right-change', theme: T.organize, concept: 'Function', atl: 'Thinking skills', topic: 'Money, multiplying and percentages',
    ask: (level, r) => {
      const paid = level === 0 ? 500 : 1000;
      let cost = 0, line = '';
      if (level === 0) { cost = int(r, 11, 48) * 10; line = `Costs ${money(cost)}. Paid with ${money(paid)}.`; }
      else if (level === 1) { cost = int(r, 41, 197) * 5; line = `Costs ${money(cost)}. Paid with ${money(paid)}.`; }
      else if (level === 2) { const n = int(r, 3, 6), each = int(r, 15, 32) * 5; cost = n * each; line = `${n} melons at ${money(each)} each. Paid with ${money(paid)}.`; }
      else { const [name, k] = pick(r, [['25% off', 0.75], ['Half price', 0.5], ['20% off', 0.8], ['A tenth off', 0.9]] as const); const full = int(r, 4, 10) * 100; cost = Math.round(full * k); line = `A lamp was ${money(full)}. ${name} today! Paid with ${money(paid)}.`; }
      return { target: paid - cost, a: cost, b: paid, show: ['@coin|1.00', 'change?'], line: `${line} Give the change.` };
    },
    next: (r, [got], exact) => {
      const have = got.reduce((a, b) => a + Math.round(Number(b) * 100), 0);
      if (!have) return 'No change? Bold. The customer is still standing here.';
      if (have === r.target) return null;
      return exact ? `The price comes to ${money(r.a)}. You gave ${money(have)} back.` : have > r.target ? 'Too much. They are smiling suspiciously.' : 'Not enough. They are counting it twice.';
    },
    cheer: (r) => `${money(r.b)} − ${money(r.a)} = ${money(r.target)}. Honest trade.`,
  },
  price: {
    id: 'market.set-the-price', theme: T.organize, concept: 'Causation', atl: 'Thinking skills', topic: 'Profit and planning',
    ask: (level, r) => {
      for (;;) {
        const cost = int(r, 18, 40) * 10, n = pick(r, [[2, 5, 10], [4, 5, 10], [4, 6, 8], [6, 8, 12]][level]), profit = int(r, 1, 8) * 100, most = int(r, 28, 50) * 10;
        const ok = PRICES.map((p) => Math.round(Number(p) * 100)).filter((p) => n * (p - cost) >= profit && p <= most).length;
        if (ok >= 1 && ok <= [3, 2, 2, 1][level]) return { a: cost, b: n, target: profit, want: [String(most)], show: ['@tag|?', `cost ${money(cost)}`], line: `I sell ${n}. I want ${money(profit)} profit or more. Nobody pays over ${money(most)}.` };
      }
    },
    next: (r, [got], exact) => {
      if (!got.length) return 'No price tag. People are just taking them.';
      const p = Math.round(Number(got[0]) * 100), most = Number(r.want[0]);
      if (p > most) return `At ${money(p)}, everyone walked away. 0 sold.`;
      const made = r.b * (p - r.a);
      if (made < 0) return `Sold out! And we lost ${money(-made)}. Impressive.`;
      return made < r.target ? (exact ? `${r.b} × ${money(p - r.a)} is only ${money(made)} profit.` : 'All sold, but the profit is too thin.') : null;
    },
    cheer: (r, [got]) => `Sold out! Profit: ${money(r.b * (Math.round(Number(got[0]) * 100) - r.a))}.`,
  },
  float: {
    id: 'lab.predict-and-test', theme: T.works, concept: 'Causation', atl: 'Research skills', topic: 'Predicting and testing',
    ask: (level) => { const n = [4, 5, 7, 9][level]; return { target: n, show: ['@cork', '@stone', '?'], line: `Predict ${n} things: float or sink? The tank is on the right for testing.` }; },
    next: (r, seen, exact) => {
      const got = seen.flat();
      if (!got.length) return 'No prediction is also a prediction. A bad one.';
      const wrong = [...seen[0].filter((k) => !FLOATS[k]), ...seen[1].filter((k) => FLOATS[k])];
      if (wrong.length) return exact ? `Surprise! The ${wrong[0]} ${FLOATS[wrong[0]] ? 'floats' : 'sinks'}. Try it in the tank.` : `${wrong.length} surprise${wrong.length > 1 ? 's' : ''}! Test them in the tank.`;
      return got.length < r.target ? `All correct so far. ${r.target - got.length} more.` : null;
    },
    cheer: () => 'It is about density, not size. Nicely tested.',
  },
  ratio: {
    id: 'lab.colour-ratio', theme: T.works, concept: 'Connection', atl: 'Thinking skills', topic: 'Ratio and percentage',
    ask: (level, r) => {
      const [a, b, k] = pick(r, [[[1, 2, 1], [2, 1, 1], [1, 3, 1], [2, 3, 1]], [[1, 2, 2], [1, 1, 3], [2, 1, 2]], [[2, 3, 2], [1, 3, 2], [1, 2, 3], [3, 2, 2]], [[1, 3, 2], [2, 3, 2], [3, 2, 2], [1, 1, 5]]][level] as [number, number, number][]);
      const n = (a + b) * k;
      return {
        a: a * k, b: b * k, target: n, show: level === 3 ? [`#${(b / (a + b)) * 100}%`, '@drop|yellow'] : ['@drop|blue', `#${a}:${b}`, '@drop|yellow'],
        line: level === 0 ? 'Mix this ratio of blue to yellow. Press go!' : level === 3 ? `Make it exactly ${(b / (a + b)) * 100}% yellow, with ${n} drops in total.` : `Keep the ratio, but use ${n} drops in total.`,
      };
    },
    next: (r, [got], exact) => {
      const blue = count(got, 'blue'), yellow = count(got, 'yellow');
      if (!got.length) return 'A beaker of nothing. Very clear.';
      if (blue === r.a && yellow === r.b) return null;
      if (blue * r.b === yellow * r.a) return `Right shade! But that is ${got.length} drops, not ${r.target}.`;
      return exact ? `You have ${blue} blue and ${yellow} yellow. Aim for ${r.target} drops in the same ratio.` : blue * r.b > yellow * r.a ? 'Too blue. Moody, but wrong.' : 'Too yellow. My eyes!';
    },
    cheer: (r) => `${r.a} blue, ${r.b} yellow. Perfect shade.`,
  },
  fair: {
    id: 'lab.fair-test', theme: T.works, concept: 'Causation', atl: 'Research skills', topic: 'Planning a fair test',
    ask: (level, r) => {
      const g = pick(r, Object.keys(GROUPS) as Group[]);
      const other = pick(r, (Object.keys(GROUPS) as Group[]).filter((x) => x !== g));
      const fixed = level >= 2 ? pick(r, GROUPS[other]) : '';
      const extra = fixed ? ` Both get ${fixed}${other === 'water' ? ' of water' : ''}.` : '';
      return { want: [g, fixed], show: ['@plant', '#A', '@plant', '#B'], line: `Does ${g} change how plants grow? Set up two pots fairly.${extra}` };
    },
    next: (r, [a, b], exact) => {
      const [g, fixed] = r.want;
      for (const [n, pot] of [['A', a], ['B', b]] as const) for (const x of Object.keys(GROUPS)) {
        const c = pot.filter((k) => groupOf(k) === x).length;
        if (c !== 1) return c ? `Pot ${n} has two kinds of ${x}. Confusing for the plant.` : exact ? `Pot ${n} still needs ${x}.` : `Pot ${n} is missing something.`;
      }
      const same = (x: string) => a.find((k) => groupOf(k) === x) === b.find((k) => groupOf(k) === x);
      const others = Object.keys(GROUPS).filter((x) => x !== g && !same(x));
      if (others.length) return exact ? `If ${others[0]} is different too, how will we know what did it?` : 'Too many differences. That is not a fair test.';
      if (same(g)) return exact ? `Both pots have the same ${g}. What are we testing?` : 'Two identical pots. We will learn nothing.';
      return fixed && !a.includes(fixed) ? `Fair! But the plan said both get ${fixed}.` : null;
    },
    cheer: (r) => `Only ${r.want[0]} is different. A fair test!`,
  },
  story: {
    id: 'library.story-order', theme: T.express, concept: 'Form', atl: 'Communication skills', topic: 'Ordering a story',
    ask: (level, r) => {
      const n = level < 2 ? 4 : 5;
      const want = pick(r, STORIES).slice(0, n);
      const cards = mix(r, want);
      return { want, target: n, labels: Object.fromEntries(Array.from({ length: 5 }, (_, i) => [`card${i + 1}`, cards[i] ?? ''])), show: ['#1', '›', '#2', '›', '#3 …'], line: `Put ${n} scenes in order on the board, first at the top.` };
    },
    next: (r, [got], exact) => {
      const real = got.filter(Boolean);
      if (!real.length) return 'A story with no scenes. Very modern.';
      if (got.length !== real.length) return 'That card is blank. Leave it on the shelf.';
      const i = real.findIndex((x, k) => x !== r.want[k]);
      if (i >= 0) return exact ? `Scene ${i + 1} feels early or late. What must happen before it?` : 'Read it top to bottom. Something happens too soon.';
      return real.length < r.want.length ? `Good so far. ${r.want.length - real.length} more.` : null;
    },
    cheer: () => 'Now that is a story. I want chapter two.',
  },
  vivid: {
    id: 'library.vivid-words', theme: T.express, concept: 'Perspective', atl: 'Communication skills', topic: 'Improving sentences',
    ask: (level, r) => {
      const s = pick(r, VIVID);
      const o = pick(r, VIVID.filter((x) => x !== s));
      const dull = level < 2 ? ['nice', 'went'] : [pick(r, VIVID.filter((x) => x !== s && x !== o)).adj[0], 'went'];
      const words = mix(r, [...s.adj, ...s.verb, o.adj[0], o.verb[0], ...dull]);
      return { want: [s.adj.join('/'), s.verb.join('/')], labels: Object.fromEntries(words.map((w, i) => [`vivid${i + 1}`, w])), show: [s.before], say: s.before.replaceAll('▢', 'blank'), line: `Choose 2 words that make it feel ${s.mood}.` };
    },
    next: (r, [got], exact) => {
      if (got.length < 2) return got.length ? 'One gap left.' : 'Two gaps. Zero words. Awkward.';
      const [adj, verb] = r.want.map((w) => w.split('/'));
      if (adj.includes(got[1]) && verb.includes(got[0])) return 'Good words, wrong gaps. Swap them.';
      if (!adj.includes(got[0])) return exact ? `"${got[0]}" does not fit the mood in the first gap.` : 'The first gap still feels off.';
      return !verb.includes(got[1]) ? (exact ? `"${got[1]}" does not fit the mood in the second gap.` : 'The second gap needs a stronger action.') : null;
    },
    cheer: (_r, [got]) => `"${got[0]}" and "${got[1]}". I can see it!`,
  },
  link: {
    id: 'library.linking-words', theme: T.express, concept: 'Connection', atl: 'Communication skills', topic: 'Linking ideas',
    ask: (level, r) => {
      const [before, word] = pick(r, LINKS);
      const all = LINKS.map((l) => l[1]).filter((w) => w !== word && !(word === 'but' && w === 'although') && !(word === 'although' && w === 'but'));
      const words = mix(r, [word, ...mix(r, all.filter((w) => !(word.startsWith('so') && w.startsWith('so')) && !(w === 'because' && (word === 'so that' || word === 'unless')))).slice(0, 3)]);
      return { want: [word], a: level, labels: Object.fromEntries(words.map((w, i) => [`link${i + 1}`, w])), show: [before], say: before.replace('▢', 'blank'), line: 'Which word joins the two ideas?' };
    },
    next: (r, [got]) => (!got.length ? 'Two ideas, no bridge.' : got[0] === r.want[0] ? null
      : ({ so: 'We need a result.', although: 'We need a surprise, not a reason.', unless: 'We need a warning: what if not?', because: 'We need a reason.', 'so that': 'We need a purpose.', but: 'We need a contrast.' } as Record<string, string>)[r.want[0]]),
    cheer: (r) => `"${r.want[0]}". The ideas hold hands now.`,
  },
  mirror: {
    id: 'studio.symmetry', theme: T.express, concept: 'Form', atl: 'Thinking skills', topic: 'Symmetry and rotation',
    ask: (level, r) => {
      const n = [3, 5, 7, 5][level];
      const colours = mix(r, ['red', 'blue', 'yellow', 'green'].flatMap((c) => [c, c, c]));
      const spots = mix(r, [0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, n);
      return { want: Array.from({ length: 9 }, (_, i) => (spots.includes(i) ? colours[spots.indexOf(i)] : '')), a: level === 3 ? 1 : 0, target: n, show: [level === 3 ? '#½ turn' : '#⇋'], line: level === 3 ? 'Turn the left half by 180° around the middle.' : 'Finish the right half so it mirrors the left.' };
    },
    next: (r, seen, exact) => {
      if (!seen.flat().length) return 'Half a masterpiece. Technically modern art.';
      const bad = r.want.map((c, i) => (c === (seen[i][0] ?? '') ? -1 : i)).filter((i) => i >= 0);
      if (!bad.length) return null;
      const extra = bad.find((i) => !r.want[i]);
      const wrong = bad.find((i) => seen[i].length && r.want[i]);
      const at = (i: number) => `row ${Math.floor(i / 3) + 1}, ${['next to the line', 'in the middle', 'on the edge'][i % 3]}`;
      if (wrong !== undefined) return exact ? `Check ${at(wrong)}. The colour is off.` : 'Close. One colour is off.';
      if (extra !== undefined) return exact ? `Take out ${at(extra)}. The other side is empty there.` : 'There is a square too many.';
      return exact ? `Something is missing: ${at(bad[0])}.` : `${bad.length} still missing.`;
    },
    cheer: () => 'Balanced. The gallery called.',
  },
  tiles: {
    id: 'studio.tessellation', theme: T.express, concept: 'Function', atl: 'Thinking skills', topic: 'Tessellation',
    ask: (level) => { const n = [4, 6, 8, 9][level]; return { target: n, show: ['@shape|hexagon', '@shape|circle', '?'], line: `Which shapes cover a floor with no gaps? Sort ${n}.` }; },
    next: (r, seen, exact) => {
      const got = seen.flat();
      if (!got.length) return 'An empty floor. Minimalist.';
      const wrong = [...seen[0].filter((k) => !TESSELLATES[k]), ...seen[1].filter((k) => TESSELLATES[k])];
      if (wrong.length) return exact ? `Think about the ${wrong[0]}. When its corners meet, do they make exactly 360°?` : `${wrong.length} in the wrong box. Picture the corners meeting.`;
      return got.length < r.target ? `All right so far. ${r.target - got.length} more.` : null;
    },
    cheer: () => 'Corners that make 360° leave no gaps!',
  },
  rule: {
    id: 'studio.pattern-rules', theme: T.express, concept: 'Form', atl: 'Thinking skills', topic: 'Number pattern rules',
    ask: (level, r) => {
      const a = int(r, 1, 6), k = int(r, 3, 12);
      const make: ((i: number, p: number[]) => number)[] = [
        [(i: number) => a + i * k, (i: number) => 100 - a - i * k],
        [(i: number) => a * 2 ** i, (i: number) => Math.min(3, a) * 3 ** i],
        [(i: number) => (i + 1 + (a % 3)) ** 2, (i: number) => a + (i * (i + 1)) / 2 * 2],
        [(_i: number, p: number[]) => (p.length ? p.at(-1)! * 2 + 1 : a), (i: number, p: number[]) => (i < 2 ? a + i : p.at(-1)! + p.at(-2)!)],
      ][level];
      const f = pick(r, make);
      const p: number[] = [];
      for (let i = 0; i < 6; i++) p.push(f(i, p));
      const [x, y] = p.slice(4);
      const step = Math.max(1, Math.abs(y - x));
      const near = [...new Set([x + 1, x - 1, y + 2, y - 2, y + step, x + 3, y + 5, x + 7, y + 9, x + 11].filter((n) => n !== x && n !== y && n >= 0))].slice(0, 6);
      const words = mix(r, [x, y, ...near]);
      return { want: [String(x), String(y)], labels: Object.fromEntries(words.map((w, i) => [`num${i + 1}`, String(w)])), show: [`${p.slice(0, 4).join(', ')} ▢ ▢`], line: 'Find the rule. Place the next two numbers.' };
    },
    next: (r, [got], exact) => {
      if (got.length < 2) return got.length ? 'One more number.' : 'The pattern stops here. How sad.';
      if (got[0] === r.want[1] && got[1] === r.want[0]) return 'Right numbers, wrong order.';
      const i = r.want.findIndex((w, k) => got[k] !== w);
      return i < 0 ? null : exact ? `Check the ${ORDER[i]} one. What happens between each pair?` : 'Not quite. Look at the jumps between numbers.';
    },
    cheer: (r) => `${r.want.join(', ')}. You cracked the rule.`,
  },
};
