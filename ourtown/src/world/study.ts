// Subjects at school and college, and the jobs they open. First you learn it, then you can ask for the job. No drawing here.
import type { Mode } from './bakery.ts';
import type { Path, Task } from './career.ts';
import { mix, rank, WORK, WORK_STEPS, workRank } from './ranks.ts';
import type { House } from './streets.ts';
import type { Town } from './town.ts';

interface Tags { theme: string; concept: string; atl: string }
/** easy and tricky are things to put in order: what you do first, next and last. */
interface Subject { name: string; book: string; page: string; topics: [order: string, number: string]; tags: Tags; easy: [string, string[]][]; tricky: [string, string[]][]; sum: { unit: string; easy: string; tricky: string } }
const WORLD = 'How the world works', ORG = 'How we organize ourselves', PLACE = 'Where we are in place and time', SELF = 'Who we are', SAY = 'How we express ourselves', PLANET = 'Sharing the planet';
export const SUBJECTS = {
  health: { name: 'Health', book: 'Your clever body', page: 'Your heart beats about 100,000 times a day. It is as big as your fist. When you run, it beats faster, to bring air to your legs.', topics: ['First aid steps', 'Measuring medicine'], tags: { theme: SELF, concept: 'Function', atl: 'Self-management skills' }, sum: { unit: 'ml', easy: 'The cough drink needs exactly', tricky: 'The drip bag needs exactly' },
    easy: [['A child has a cut knee. What do you do?', ['Wash your hands', 'Clean the cut', 'Put on a plaster']], ['Somebody has a hot head. What do you do?', ['Say hello kindly', 'Measure the fever', 'Give water and rest']], ['Time to brush teeth!', ['Paste on the brush', 'Brush two minutes', 'Rinse the brush']]],
    tricky: [['Follow the food through the body.', ['Mouth', 'Food pipe', 'Stomach', 'Small intestine', 'Large intestine']], ['Somebody lies on the ground and does not answer.', ['Is it safe for me?', 'Ask loudly: are you okay?', 'Call for an ambulance', 'Stay until help comes']], ['How does a cut heal?', ['The cut bleeds', 'The blood gets thick', 'A crust grows', 'New skin under it', 'The crust falls off']]] },
  animals: { name: 'Animals', book: 'What pets tell us', page: 'A dog that wags its tail is not always happy. Look at the whole body. Is it soft or stiff? Always ask the owner before you touch.', topics: ['Caring for animals', 'Food for animals'], tags: { theme: PLANET, concept: 'Responsibility', atl: 'Social skills' }, sum: { unit: 'g', easy: 'This cat may eat exactly', tricky: 'All the dogs together need exactly' },
    easy: [['You meet a new dog. What do you do?', ['Ask the owner', 'Let it smell your hand', 'Stroke it softly']], ['From egg to hen!', ['Egg', 'Chick', 'Hen']], ['The rabbit box is dirty.', ['Take the rabbit out', 'Clean the box', 'Put in fresh hay']]],
    tricky: [['Build the food chain, from the sun on.', ['Sun', 'Grass', 'Grasshopper', 'Frog', 'Heron']], ['From tadpole to frog.', ['Eggs in the water', 'Tadpole with a tail', 'Back legs grow', 'Front legs grow', 'Frog without a tail']], ['A hurt owl comes to the clinic.', ['Keep it warm and dark', 'Look at the wing', 'Bind the wing', 'Train it to fly', 'Let it go free']]] },
  code: { name: 'Computing', book: 'Talk to a robot', page: 'A computer is fast, but it does not guess. It does exactly what you say, in the order you say it. A mistake in a program is called a bug.', topics: ['Steps of a program', 'Loops'], tags: { theme: WORLD, concept: 'Connection', atl: 'Thinking skills' }, sum: { unit: 'steps', easy: 'The robot must walk exactly', tricky: '' },
    easy: [['Teach the robot to make a sandwich.', ['Take the bread', 'Put cheese on it', 'Close the bread']], ['Teach the robot to cross the road.', ['Stop', 'Look both ways', 'Walk if it is free']], ['Teach the robot to post a letter.', ['Write the letter', 'Put on a stamp', 'Drop it in the box']]],
    tricky: [['The program looks for the biggest number. Order it.', ['Remember the first number', 'Look at the next number', 'If it is bigger, remember it', 'Repeat until the end', 'Show what you remember']], ['A game is made. What comes first?', ['Have an idea', 'Draw it on paper', 'Write the program', 'Test it and find bugs', 'Let friends play it']], ['The robot waters the plants. Order it.', ['Measure how wet it is', 'If it is dry, open the tap', 'Wait ten seconds', 'Close the tap', 'Start again tomorrow']]] },
  cook: { name: 'Cooking', book: 'Why bread grows', page: 'Yeast is alive. It eats sugar and blows tiny bubbles. The bubbles make the dough grow. In the hot oven the bubbles stay, and the bread is soft.', topics: ['Steps of a recipe', 'Weighing for a recipe'], tags: { theme: WORLD, concept: 'Change', atl: 'Self-management skills' }, sum: { unit: 'g', easy: 'The dough needs exactly', tricky: 'For the whole party you need exactly' },
    easy: [['Let us make pizza!', ['Roll the dough', 'Put on the cheese', 'Bake it']], ['Let us make fruit salad!', ['Wash the fruit', 'Cut the fruit', 'Mix it in a bowl']], ['Tidy like a real chef!', ['Wash your hands', 'Cook the soup', 'Clean the kitchen']]],
    tricky: [['Bread from the very beginning.', ['Mix flour, water, yeast', 'Knead the dough', 'Let it rise', 'Shape the loaf', 'Bake it hot']], ['From cocoa tree to chocolate.', ['Pick the cocoa fruit', 'Dry the beans', 'Roast the beans', 'Grind them to a paste', 'Mix with milk and sugar']], ['Six guests come at seven.', ['Ask who cannot eat what', 'Write a shopping list', 'Cook the slow dish', 'Cook the fast dish', 'Serve it all hot']]] },
  build: { name: 'Building', book: 'Strong as a bridge', page: 'A triangle is the strongest shape. Push a square, and it falls over. Push a triangle, and it stays. That is why bridges are full of triangles.', topics: ['Steps of building', 'Measuring lengths'], tags: { theme: WORLD, concept: 'Form', atl: 'Thinking skills' }, sum: { unit: 'm', easy: 'The bridge must be exactly', tricky: 'The bridge must be exactly' },
    easy: [['Let us build a house!', ['Dig a hole', 'Build the walls', 'Put on the roof']], ['Let us build a swing!', ['Draw a plan', 'Fix the posts', 'Hang the seat']], ['The tower is falling!', ['Everybody steps back', 'Make the bottom wide', 'Build it up again']]],
    tricky: [['A new bridge for the town.', ['Ask what people need', 'Measure the river', 'Build a small model', 'Test the model', 'Build the real bridge']], ['Build a house. What comes first?', ['Dig the ground', 'Pour the base', 'Build the walls', 'Put on the roof', 'Paint the rooms']], ['Water comes to your tap.', ['Rain fills the lake', 'The water is cleaned', 'A pump pushes it', 'Pipes run under the road', 'You open the tap']]] },
  earth: { name: 'Maps and flying', book: 'Around the world', page: 'The Earth turns once each day. When it is morning for you, it is night for a child on the other side. That is why clocks are not the same everywhere.', topics: ['Places and times', 'Planning a journey'], tags: { theme: PLACE, concept: 'Connection', atl: 'Research skills' }, sum: { unit: 'km', easy: 'The little plane must fly exactly', tricky: 'The flight is exactly' },
    easy: [['From small to big!', ['My house', 'My town', 'My country']], ['How did people travel? Oldest first!', ['On foot', 'With a horse', 'In a plane']], ['A day goes by.', ['The sun comes up', 'The sun is high', 'The moon comes up']]],
    tricky: [['From the smallest place to the biggest.', ['Street', 'Town', 'Country', 'Continent', 'Planet']], ['Which came first? Oldest at the start.', ['The wheel', 'The sailing ship', 'The steam train', 'The aeroplane', 'The moon rocket']], ['The sun moves on. Where does the new day start first?', ['New Zealand', 'Japan', 'India', 'Italy', 'Brazil']]] },
  rescue: { name: 'Fire and rescue', book: 'Stay low and go', page: 'Smoke goes up, so good air is near the floor. If there is smoke: stay low, go out, and call for help from outside. Never go back for a toy.', topics: ['Steps to stay safe', 'Litres and metres'], tags: { theme: ORG, concept: 'Causation', atl: 'Self-management skills' }, sum: { unit: 'l', easy: 'The fire needs exactly', tricky: 'The tank must hold exactly' },
    easy: [['You smell smoke! What do you do?', ['Stay low', 'Go outside', 'Call for help']], ['The alarm rings at the fire station.', ['Put on the helmet', 'Jump in the truck', 'Drive to the fire']], ['A cat sits high in a tree.', ['Hold the ladder', 'Climb up slowly', 'Carry the cat down']]],
    tricky: [['There is a fire in a tall house.', ['Get the people out', 'Count if all are there', 'Put out the fire', 'Look for hot spots', 'Find out why it began']], ['A flood is coming.', ['Listen to the warning', 'Help the neighbours', 'Go to high ground', 'Wait until it is safe', 'Clean up together']], ['You make an emergency call. What do you say?', ['My name is...', 'I am at this place', 'This is what happened', 'So many people are hurt', 'I wait for questions']]] },
  news: { name: 'Writing', book: 'True or not?', page: 'A good reporter asks two people who do not know each other. If both say the same, it may be true. If a story makes you very angry, check it twice.', topics: ['Building sentences', 'Building a news story'], tags: { theme: SAY, concept: 'Perspective', atl: 'Communication skills' }, sum: { unit: 'words', easy: 'The little story must have exactly', tricky: 'The page has room for exactly' },
    easy: [['Build the sentence!', ['The', 'dog', 'runs', 'home.']], ['Build the sentence!', ['We', 'play', 'in the', 'park.']], ['Build the sentence!', ['A', 'girl', 'finds', 'a key.']]],
    tricky: [['Write a news story. What comes first?', ['What happened', 'Who was there', 'Why it happened', 'What people say', 'What comes next']], ['Check if a story is true.', ['Who tells it?', 'How do they know it?', 'Ask a second person', 'Look for a picture or paper', 'Only now print it']], ['Build the long sentence.', ['Although it rained,', 'the players', 'kept running', 'because they believed', 'they could win.']]] },
} as const satisfies Record<string, Subject>;
export type SubjectId = keyof typeof SUBJECTS;
export const SUBJECT_IDS = Object.keys(SUBJECTS) as SubjectId[];
export const LESSONS = 3;
export type Learnt = Pick<Path, 'n' | 'level' | 'smooth'>;
export const newStudy = () => Object.fromEntries(SUBJECT_IDS.map((s) => [s, { n: 0, level: 0, smooth: 0 }])) as Record<SubjectId, Learnt>;
export const passed = (t: Town, s: SubjectId) => t.study[s].n >= LESSONS;
/** One lesson. Says true at the moment the certificate is won. */
export function study(t: Town, s: SubjectId) { const was = passed(t, s); t.study[s].n++; if (was || !passed(t, s)) return false; t.stars++; t.trust++; return true; }

type R = () => number;
const int = (r: R, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
/** A task from a subject: things to do in the right order, or an exact amount to put together. */
export function lesson(s: SubjectId, mode: Mode, level: number, n: number, r: R = Math.random): Task {
  const q: Subject = SUBJECTS[s], easy = mode === 'easy', base = { field: 'study' as const, level, got: [], tries: 0, hints: 0, target: 0, need: [] as string[], small: '', tags: q.tags };
  if (n % 2 === 0) {
    const l = q[mode], [line, steps] = l[int(r, 0, l.length - 1)];
    let things = mix(r, steps.map((b, i) => ({ id: `b${i}`, label: b }))); if (things.every((x, i) => x.id === `b${i}`)) things = [...things.slice(1), things[0]];
    return { ...base, topic: q.topics[0], kind: 'order', need: steps.map((_, i) => `b${i}`), line, small: s === 'news' && easy ? 'Tap the words, one after the other.' : 'What comes first? And then?', things };
  }
  const block = (v: number[]) => mix(r, v).map((x) => ({ id: `n${x}`, label: String(x) }));
  if (easy) { const target = int(r, 5 + level * 3, 8 + level * 4); return { ...base, topic: q.topics[1], kind: 'sum', target, line: `${q.sum.easy} ${target} ${q.sum.unit}.`, small: 'Tap the numbers. They add up.', things: block(level > 1 ? [1, 2, 3, 5, 6] : [1, 2, 3, 4]) }; }
  if (s === 'code') { const target = [12, 18, 24, 36, 40, 48, 60][int(r, 0, 3 + level)]; return { ...base, topic: q.topics[1], kind: 'times', target, line: `Loops inside loops! The robot must take exactly ${target} steps.`, small: 'Each number repeats everything before it.', things: block([2, 3, 4, 5, 6]) }; }
  if (s === 'build' && level) { const target = 25 * int(r, 9, 9 + level * 4); return { ...base, topic: q.topics[1], kind: 'sum', part: 100, target, line: `${q.sum.tricky} ${(target / 100).toFixed(2)} m long.`, small: 'Lay the beams in one line.', things: mix(r, [25, 50, 75, 125, 150]).map((x) => ({ id: `n${x}`, label: (x / 100).toFixed(2) })) }; }
  const people = int(r, 3, 5 + level * 2), each = [25, 50, 75][int(r, 0, 2)], target = people * each;
  return { ...base, topic: q.topics[1], kind: 'sum', target, line: { health: `${people} patients, ${each} ml for each.`, animals: `${people} dogs, ${each} g for each.`, cook: `${people} guests, ${each} g of rice for each.`, build: `${people} beams of ${each} m.`, earth: `${people} hours in the air, ${each} km in each hour.`, rescue: `${people} hoses, ${each} litres from each.`, news: `${people} stories, ${each} words each.`, code: '' }[s], small: `How much is that together? Put it together from the numbers.`, things: block([25, 50, 75, 100, 150]) };
}

export type JobId = 'doctor' | 'vet' | 'coder' | 'chef' | 'engineer' | 'pilot' | 'fire' | 'reporter';
export const JOBS: Record<JobId, { name: string; needs: SubjectId; trust: number; pay: number; at: House; boss: string; place: string; why: string }> = {
  doctor: { name: 'Doctor', needs: 'health', trust: 3, pay: 18, at: 'hospital', boss: 'Dr Osei', place: 'the hospital', why: 'I want people to feel better.' },
  vet: { name: 'Vet', needs: 'animals', trust: 1, pay: 15, at: 'pets', boss: 'Pia', place: 'the pet shop', why: 'Animals cannot say where it hurts.' },
  coder: { name: 'Game maker', needs: 'code', trust: 0, pay: 16, at: 'office', boss: 'Rin', place: 'the design office', why: 'I want to make my own games.' },
  chef: { name: 'Chef', needs: 'cook', trust: 0, pay: 14, at: 'eat', boss: 'Chef Lale', place: 'the restaurant', why: 'Good food makes friends.' },
  engineer: { name: 'Engineer', needs: 'build', trust: 1, pay: 17, at: 'office', boss: 'Rin', place: 'the design office', why: 'I want to build bridges.' },
  pilot: { name: 'Pilot', needs: 'earth', trust: 3, pay: 19, at: 'tower', boss: 'Captain Reza', place: 'the airport tower', why: 'I want to see the world.' },
  fire: { name: 'Firefighter', needs: 'rescue', trust: 2, pay: 16, at: 'fire', boss: 'Chief Hana', place: 'the fire station', why: 'I run to where others run away.' },
  reporter: { name: 'Reporter', needs: 'news', trust: 1, pay: 14, at: 'news', boss: 'Editor Sol', place: 'the newspaper', why: 'People need to know what is true.' },
};
export const JOB_IDS = Object.keys(JOBS) as JobId[];
/** What is still missing for a job. An honest answer, never just a no. */
export function missing(t: Town, j: JobId): { lessons: number; trust: number } { const q = JOBS[j]; return { lessons: Math.max(0, LESSONS - t.study[q.needs].n), trust: Math.max(0, q.trust - t.trust) }; }
export const fits = (t: Town, j: JobId) => { const m = missing(t, j); return !m.lessons && !m.trust; };
/** People who trust you do not need a test. The lessons are needed by everybody. */
export const TRUSTED = 12;
export function hire(t: Town, j: JobId) { if (!fits(t, j)) return false; t.post = j; if (!t.told.includes(`job-${j}`)) { t.told.push(`job-${j}`); t.stars++; } return true; }
export const wage = (t: Town, j: JobId) => JOBS[j].pay + rank(t.paths.school.n);
/** Helping people for real makes them trust you. */
export const careful = (j: JobId) => (j === 'doctor' || j === 'fire' || j === 'vet' ? 1 : 0);
/** Lessons and shifts together, for the dream. */
export function onTheWay(t: Town, j: JobId) { const l = Math.min(LESSONS, t.study[JOBS[j].needs].n), w = t.work[j] ?? 0, r = workRank(w), hired = t.told.includes(`job-${j}`); return { now: hired ? `${r ? `${WORK[r]} ` : ''}${JOBS[j].name.toLowerCase()}`.replace(/^./, (c) => c.toUpperCase()) : l ? `${SUBJECTS[JOBS[j].needs].name}: lesson ${l} of ${LESSONS}` : 'Not started', done: l + Math.min(WORK_STEPS[2], w), all: LESSONS + WORK_STEPS[2], left: hired ? (r < 2 ? WORK_STEPS[r + 1] - w : 0) : LESSONS - l, there: hired && r >= 2, hired, lessons: LESSONS - l }; }
export function mendStudy(t: Town, s: Partial<Town>) {
  for (const i of SUBJECT_IDS) { const q = s.study?.[i], n = (x: unknown, top: number) => Math.max(0, Math.min(top, Math.round(Number(x) || 0))); t.study[i] = { n: n(q?.n, 999), level: n(q?.level, 3), smooth: q?.smooth ? 1 : 0 }; }
  t.post = s.post && s.post in JOBS && t.told.includes(`job-${s.post}`) ? s.post : '';
}
export const STUDY_TIPS: Record<string, string> = {
  'First aid steps': 'Play plaster doctor with a teddy, and say each step aloud.', 'Measuring medicine': 'Pour exactly 50 ml of water with a measuring cup, then 75 ml.', 'Caring for animals': 'Watch a dog or a cat for five minutes, and say what its body tells you.', 'Food for animals': 'Weigh one portion of pet food or rice, then work out three days.',
  'Steps of a program': 'Be a robot: your child tells you step by step how to butter bread, and you do only what they say.', Loops: 'Clap a pattern, then say: repeat it three times. How many claps is that?', 'Steps of a recipe': 'Cook something with four steps and let your child say what comes next.', 'Weighing for a recipe': 'Weigh flour for pancakes, then work it out for two more people.',
  'Steps of building': 'Build a tower from cards, and talk about why the bottom must be wide.', 'Measuring lengths': 'Measure the table with two rulers and add the parts.', 'Places and times': 'Find your street, town, country and continent on a map together.', 'Planning a journey': 'Plan the way to school or to grandparents, and add the parts of it.',
  'Steps to stay safe': 'Walk your fire escape way at home, and choose a meeting place outside.', 'Litres and metres': 'Fill a bucket with bottles and count the litres.', 'Building sentences': 'Cut a sentence into words and let your child put it back.', 'Building a news story': 'Tell the news of your family today: what, who, why, and what comes next.',
  'Staying safe': 'Practise a loud "Stop!" together, and name three grown-ups your child can run to.', 'Left, right, high, low': 'Stand face to face and play mirror, then play it the other way round.',
};
