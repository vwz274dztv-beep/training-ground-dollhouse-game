// The places where a career grows: lessons, training, auditions, shows and police cases. Play lends the world and the fingers.
import type { CostumeId } from './world/life.ts';
import { feast } from './world/year.ts';
import { Group, Vector3, type Object3D } from 'three';
import { Puppet, type Place, type Play } from './play.ts';
import { keepFelt, keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { item, sign } from './three/models.ts';
import { AT } from './three/places.ts';
import { Person, type Dress } from './three/person.ts';
import { arena, club, Crowd, musicHall, school, station, studio, thing, trophyBall, type One } from './three/venues.ts';
import { button, el, fly, ICON, wide } from './ui.ts';
import { adjustPath, audition, DREAM_IDS, DREAMS, FIELDS, harder, help, known, makeTask, noteOf, people, perform, practise, progress, rank, stage, take, tall, toNext, WORK, workRank, YEARS, years, isJob, type Dream, type Path, type Field, type Task, type Thing } from './world/career.ts';
import { payday } from './world/deals.ts';
import { FIRST_DYE, type WareId } from './world/goods.ts';
import { shirt } from './world/strip.ts';
import { JOBS, onTheWay, type JobId } from './world/study.ts';
import { landAt, onDeck } from './world/streets.ts';
import type { KindId, Town } from './world/town.ts';

export const HOMES: Record<Field, Place> = { school: 'school', sport: 'sport', film: 'film', music: 'music', law: 'law', fight: 'fight' };
export const isCareer = (p: Place): p is Field | 'arena' => p in FIELDS || p === 'arena';
const BOSS: Record<Field, { at: [number, number, number]; d: Dress }> = {
  school: { at: [3.7, -0.9, -0.5], d: { skin: '#f0c39a', hair: '#a35a2a', style: 'bun', top: '#3fae7a', legs: '#2d2350' } }, sport: { at: [3.9, -0.8, -0.5], d: { skin: '#8a5636', hair: '#2d1b3d', style: 'short', top: '#ff9d2e', legs: '#2d2350', hat: 'cap' } },
  film: { at: [4, 0.2, -0.6], d: { skin: '#c98a5b', hair: '#2d1b3d', style: 'long', top: '#e4603f', legs: '#2d2350' } }, music: { at: [3.9, -0.6, -0.5], d: { skin: '#e0a272', hair: '#7b61e0', style: 'curly', top: '#2d2350', legs: '#4b3a86' } }, law: { at: [3.9, -0.7, -0.5], d: { skin: '#8a5636', hair: '#2d1b3d', style: 'bun', top: '#3a55b8', legs: '#1d2350', hat: 'police' } },
  fight: { at: [3.6, -0.6, -0.5], d: { skin: '#8a5636', hair: '#2d1b3d', style: 'bun', top: '#ffffff', legs: '#ffffff' } },
};
const WORKWEAR: Record<JobId, Partial<Dress>> = { doctor: { coat: '#ffffff', top: '#4fb0f0' }, vet: { coat: '#ffffff', top: '#3fae7a' }, coder: { top: '#2d2350', legs: '#7b61e0', shades: true }, chef: { top: '#ffffff', hat: 'chef', apron: '#c23b34' }, engineer: { top: '#ff9d2e', legs: '#3a55b8', hat: 'hard' }, pilot: { top: '#ffffff', legs: '#2d2350', hat: 'police' }, fire: { top: '#2d2350', legs: '#2d2350', hat: 'hard' }, reporter: { coat: '#c98d5a', top: '#ffffff' } };
const BELT = ['#ffffff', '#ffc83d', '#62c76b', '#4fb0f0', '#2d2350'];
/** On the Moon and outside the station nobody goes without a suit. */
export const suited = (t: Town) => { const l = landAt(...t.walk); return l === 'moon' || (l === 'station' && !onDeck(t.walk[1])); };
/** On the pitch everybody wears the football shirt. */
export const pitch = { on: false };
export const kitted = (t: Town): Dress => { const s = shirt(t.strip), d: Dress = { ...t.look, ...s, num: false, low: 'shorts', shoes: '#ff5d7d' }; delete d.cut; if (t.age >= 60) d.hair = '#e8e4ee'; return d; };
const JACKETS = ['track', 'tiedye', 'varsity', 'puffer', 'cardigan', 'vest'] as const;
/** What you wear once you live your dream, or for your job. What you put on yourself comes on top. */
export function outfit(t: Town): Dress { if (t.duty.on && !pitch.on && !t.crime.cell) return { ...plainly(t), top: '#3a55b8', legs: '#1d2350', cut: undefined, low: undefined, hat: 'police', coat: undefined, gown: undefined }; if (t.crime.cell && !pitch.on) return { ...plainly(t), top: '#8d95a3', legs: '#6d7584', cut: 'sweater', low: undefined, shoes: '#3e434d' }; const d = pitch.on || !t.needs.costume || feast(t) !== 'halloween' || suited(t) ? dressing(t) : null; return d ?? { ...plainly(t), ...COSTUME[t.needs.costume as CostumeId] }; }
const plainly = (t: Town): Dress => { const { cut: _c, low: _l, ...l } = t.look; return { ...l, num: false }; };
export const COSTUME: Record<CostumeId, Partial<Dress>> = { ghost: { top: '#f6f6fc', legs: '#f6f6fc', coat: '#f6f6fc', cape: '#ececf8', hat: 'ghost', shoes: '#f6f6fc' }, witch: { top: '#4b2f86', legs: '#1d1a24', gown: '#4b2f86', cape: '#1d1a24', hat: 'witch', shoes: '#1d1a24' }, pumpkin: { top: '#f28a1e', legs: '#3f6b2f', coat: '#f28a1e', hat: 'pumpkin', shoes: '#3f6b2f' }, skeleton: { top: '#1d1a24', legs: '#1d1a24', cut: 'sweater', bones: true, shoes: '#1d1a24', paint: 'skull' }, vampire: { top: '#ffffff', legs: '#1d1a24', coat: '#1d1a24', cape: '#8f1022', shoes: '#1d1a24', paint: 'vampire' }, cat: { top: '#26222e', legs: '#26222e', cut: 'sweater', clip: 'ears', clipc: '#26222e', shoes: '#26222e', paint: 'cat' } };
function dressing(t: Town): Dress {
  if (pitch.on) return kitted(t);
  const d = { ...living(t) }, on = (w: WareId) => t.wear.includes(w), hat = (['helmet', 'beanie', 'cap', 'crown', 'tiara'] as const).find(on) ?? (on('fedora') ? 'brim' as const : (['bucket', 'beret', 'visor'] as const).find(on)), dye = (w: keyof typeof FIRST_DYE) => t.dye[w] ?? FIRST_DYE[w];
  if (hat) d.hat = hat; if (hat === 'bucket' || hat === 'beret' || hat === 'visor') d.hatc = dye(hat); if (on('shades')) d.shades = true;
  if (on('kit') || on('raincoat') || on('suit') || on('gown') || on('tux') || on('sequin') || on('blazer') || JACKETS.some(on)) { delete d.coat; delete d.apron; d.glow = false; }
  if (on('kit')) { d.top = '#ffffff'; d.legs = '#2d2350'; d.num = true; } if (on('raincoat')) { d.coat = '#ffc83d'; d.num = false; } if (on('suit')) { d.coat = '#2d3f8f'; d.top = '#ffffff'; d.legs = '#1d2350'; d.num = false; }
  if (on('gown')) { d.gown = d.top = t.dye.gown ?? '#8f1f4a'; d.num = false; } if (on('tux')) { d.coat = t.dye.tux ?? '#5b1834'; d.top = '#ffffff'; d.legs = '#1d1a24'; d.trim = true; d.num = false; }
  if (on('sequin')) { d.coat = t.dye.sequin ?? '#c0307a'; d.top = '#ffffff'; d.legs = '#1d1a24'; d.trim = d.glow = true; d.num = false; } if (on('cape')) d.cape = t.dye.cape ?? '#8f1f2f';
  const j = JACKETS.find(on); if (j) { d.cut = j; d.top = dye(j); d.num = false; } if (on('blazer')) { d.coat = dye('blazer'); d.top = '#2d2350'; d.legs = '#1d1a24'; d.num = false; }
  if (suited(t)) return { skin: d.skin, hair: d.hair, style: ['bun', 'pony', 'afro', 'curly', 'spiky', 'long', 'waves', 'braids', 'buns', 'bubble', 'halfup', 'fringe', 'side', 'puffs', 'swept'].includes(d.style) ? 'bob' : d.style, ...(d.form ? { form: d.form } : {}), top: '#f4f6fb', legs: '#e3e8f2', hat: 'space', shoes: '#c9d2e3', cut: 'hoodie' };
  const has = <T extends string>(l: readonly T[]) => l.find((x) => on(x as unknown as WareId)), shoes = has(['sandals', 'chunky', 'boots'] as const), bag = has(['belt', 'cross'] as const), neck = has(['scarf', 'choker', 'heart'] as const), wrist = has(['bangles', 'smart'] as const), clip = has(['phones', 'ears'] as const);
  if (shoes) { d.kick = shoes; d.shoes = dye(shoes); } if (on('sneakers') || on('silver')) delete d.kick; if (bag) { d.pack = bag; d.packc = dye(bag); } if (on('backpack')) { d.pack = 'backpack'; d.packc = dye('backpack'); } if (neck) { d.charm = neck; d.charmc = dye(neck); } if (wrist) { d.cuff = wrist; d.cuffc = wrist === 'smart' ? dye('smart') : '#e8b33c'; } if (clip) { d.clip = clip; d.clipc = dye(clip); } if (on('drop')) d.ear = 'drop';
  if (on('sneakers')) d.shoes = '#e8b33c'; if (on('silver')) d.shoes = '#dfe5f0'; if (on('chain')) d.chain = true; if (on('pearls')) d.pearls = true; if (on('watch')) d.watch = true; if (on('handbag')) d.bag = t.dye.handbag ?? '#e8b33c';
  return d;
}
/** Clothes for work take the place of your own cut. Hair, face and build are always yours. */
function living(t: Town): Dress { const d = wearing(t); if (d.coat || d.top !== t.look.top) { d.cut = 'plain'; if (d.num) d.cut = 'seven'; } if (d.coat || d.legs !== t.look.legs) delete d.low; return d; }
function wearing(t: Town): Dress {
  const base: Dress = { ...t.look, num: true }; if (t.age >= 60) base.hair = '#e8e4ee'; if (rank(t.paths.fight.n)) base.belt = BELT[rank(t.paths.fight.n)];
  const work: Dress = t.post ? { ...base, num: false, ...WORKWEAR[t.post] } : base;
  if (!t.dream) return work;
  const at = DREAMS[t.dream].at; if (isJob(at)) return work;
  const r = at === 'bakery' || at === 'market' ? workRank(t.work[at] ?? 0) : rank(t.paths[at].n), n = { ...base, num: t.dream === 'footballer' };
  if (t.dream === 'footballer') return { ...n, top: '#ffffff', legs: r > 1 ? '#2d2350' : '#3b82f6' };
  if (!r) return work;
  const all: Partial<Record<Dream, Dress>> = { actor: { ...n, coat: '#2d2350', glow: r > 2 }, rockstar: { ...n, top: r > 2 ? '#e2466e' : '#2d2350', legs: '#2d2350', glow: r > 1 }, police: { ...n, top: '#3a55b8', legs: '#1d2350', hat: 'police' }, scientist: { ...n, coat: '#ffffff' }, baker: { ...n, hat: 'chef', apron: '#ff9d4d' }, trader: { ...n, apron: '#1fae9b' }, boxer: { ...n, top: '#ffffff', legs: '#ffffff', belt: BELT[r] } };
  return all[t.dream] ?? work;
}
/** A lesson, a job talk or a shift somewhere else, with the same tasks to touch. */
export interface Lead { who: Person; name: string; n: number; path: Pick<Path, 'level' | 'smooth'>; make: (i: number) => Task; end: (topics: string[]) => void }
type Mode = 'practise' | 'audition' | 'show' | 'big';

export class Careers {
  private boss = {} as Record<Field, Person>; private crowd = new Crowd(150); private seats: One[] = []; private joy = 0; private clock = 0;
  private things: { p: Puppet; t: Thing; home: [number, number, number]; a?: Person }[] = []; private set = new Group();
  private field: Field = 'sport'; private mode: Mode = 'practise'; private left = 1; private began = 0; private task: Task | null = null; private busy = false;
  private ball = new Puppet(trophyBall()); private topics: string[] = []; private extra: Lead | null = null; private round = 0;
  get leading() { return !!this.extra; }
  /** Whose rules count now, and how the things lie: cards to order, numbers to add, pads to follow, or as the place does it. */
  private get f(): Field | 'study' { return this.extra ? 'study' : this.field; }
  private get style() { const k = this.task, f = this.f; return f === 'study' ? (k?.kind === 'order' ? 'film' : 'sport') : f === 'fight' ? (k?.show ? 'music' : 'film') : f; }
  lead(e: Lead) { this.clear(); this.extra = e; this.round = 0; this.topics = []; this.left = e.n + (this.g.player.mode === 'tricky' ? 1 : 0); this.mode = 'practise'; this.g.did = []; this.next(); this.g.frameView(); }

  constructor(private g: Play) {
    for (const [p, m] of [['school', school()], ['film', studio()], ['law', station()], ['music', musicHall()], ['sport', club()], ['arena', arena()]] as const) { m.position.set(AT[p][0], 0, AT[p][1]); g.world.add(m); if (p === 'law') this.station = m; }
    for (const f of Object.keys(BOSS) as Field[]) { const a = new Person(BOSS[f].d); this.boss[f] = a; g.world.add(a); this.stand(f, f); }
    this.crowd.visible = false; this.ball.g.visible = false; g.world.add(this.crowd, this.set, this.ball.g);
  }
  station!: Object3D; get guard() { return this.boss.law; }
  private get t() { return this.g.t; }
  private get at() { return AT[this.g.place as Field]; }
  private get who() { return this.extra?.who ?? this.boss[this.field]; }
  private get big() { return this.g.place === 'arena'; }
  private stand(f: Field, p: Field | 'arena') { const [x, z, r] = BOSS[f].at; this.boss[f].position.set(AT[p][0] + x + (p === 'arena' ? 1.2 : 0), 0, AT[p][1] + z); this.boss[f].rotation.y = r; }
  private say(words: string, o: { small?: string; choices?: Node[]; tools?: Node[]; row?: Node[] } = {}) { this.g.bubble.show(this.g.head(this.who, this.extra || this.field === 'law' || this.field === 'sport' ? 2.15 : 2), words, { who: this.extra?.name ?? (this.big ? 'Arena' : FIELDS[this.field].boss), ...o }); }

  enter(p: Place) { if (!isCareer(p)) return; if (p !== 'arena') this.field = p; this.menu(); }
  leave() { this.clear(); this.task = null; this.extra = null; this.busy = false; this.crowd.visible = false; for (const f of Object.keys(BOSS) as Field[]) this.stand(f, f); }
  private clear() { this.set.clear(); this.things = []; this.ball.g.visible = false; }
  private menu(first = true) {
    this.clear(); this.task = null; this.busy = false; const t = this.t;
    if (this.big) {
      const can = (['sport', 'film', 'music'] as const).filter((f) => t.paths[f].in && rank(t.paths[f].n) >= 2), names = { sport: 'Play the final', film: 'Film premiere', music: 'Give a big concert' };
      this.field = can[0] ?? 'music'; this.stand(this.field, 'arena');
      if (!can.length) { this.say('This is the biggest stage in the world! Grow in the sports club, the film studio or the music hall first.', { small: 'You need two steps up. Everybody here started small.', choices: [wide('Go outside', () => this.g.go('walk'), 'sun')] }); return; }
      this.seat(true); this.say(first ? 'Thousands of lights. Are you ready?' : 'They want more!', { small: known(t.fame), choices: can.map((f, i) => wide(names[f], () => { this.leave(); this.field = f; this.stand(f, 'arena'); this.seat(true); this.run('big', 3); }, i ? '' : 'sun')) });
      return;
    }
    const f = this.field, p = t.paths[f], r = rank(p.n), more = toNext(p.n), small = `You are: ${FIELDS[f].ranks[r]}. ${more ? `${more} more ${more === 1 ? 'time' : 'times'} to become ${FIELDS[f].ranks[r + 1]}.` : 'You reached the top!'}`;
    const hello: Record<Field, string> = { school: 'Good to see you! Shall we build words today?', sport: 'Shoes on? Training makes the player.', film: p.in ? 'Lights, camera... are you ready?' : 'You want to be in a film? First we practise, then you try out.', music: p.in ? 'The hall is yours tonight!' : 'Everybody starts with three notes. Practise, then try out for the band.', law: 'We keep people safe, and we need proof before we say a name.', fight: r ? 'Good to see you! Strong hands, calm head. Shall we train?' : 'I am Coach Nia. Here you learn to protect yourself and others. We only fight to stop a fight.' };
    const choices: Node[] = [], show = { sport: 'Play the match', film: 'Make the film', music: 'Give a concert' } as Partial<Record<Field, string>>;
    if (f === 'school') choices.push(wide('Words and stories', () => this.run('practise', 1), 'sun'), wide('Learn for a job', () => this.g.shops.subjects(this.who, FIELDS.school.boss)));
    else if (f === 'fight') choices.push(wide('Train', () => this.run('practise', 1), 'sun'), wide(r ? 'What can I do now?' : 'Why learn this?', () => this.say(r ? 'If a thief comes, you can block and hold. If somebody else is in trouble, you can stand in front of them. And you never hit first.' : 'Most of the time a loud voice and quick feet are enough. If they are not, you know how to block. With the yellow belt you can protect others, too.', { choices: [wide('Let us train', () => this.run('practise', 1), 'sun')] })));
    else if (f === 'law') { choices.push(wide('Solve a case', () => this.run('show', 1), 'sun')); if (r) choices.push(wide('Catch a thief', () => { this.g.go('walk'); this.g.walk.lands.chase(); })); if (r) choices.push(wide('My badge', () => this.g.walk.duty.desk())); }
    else { choices.push(wide('Practise', () => this.run('practise', 1), p.in || p.n >= 3 ? '' : 'sun')); choices.push(p.in ? wide(show[f]!, () => this.run('show', 2), 'sun') : wide(f === 'film' ? 'Audition' : 'Try out', () => this.run('audition', 1), p.n >= 3 ? 'sun' : '')); }
    if (f === 'film' && p.in && this.g.walk.chapters.land('country')) choices.push(wide('Shoot outdoors', () => { this.g.go('walk'); const t = this.g.t; if (!t.been.includes('country')) t.been.push('country'); this.g.walk.lands.travel('bus', [1343, 601.4], 'To the film set!', () => this.g.keep(true)); }));
    this.say(hello[f], { small: `${small}${r >= 2 && show[f] ? ' The arena in the big city waits for you, too.' : ''}`, choices });
  }

  // ---- one round
  private run(mode: Mode, n: number) { this.mode = mode; this.left = n; this.topics = []; if (mode === 'show' && this.field !== 'law') this.seat(false); this.next(); this.g.frameView(); }
  get show() { return this.crowd.visible; }
  private seat(big: boolean) {
    const [x, z] = this.at, n = people(this.t.fame) + (big ? 45 : 0); this.crowd.visible = true; this.seats = [];
    for (let i = 0; i < Math.min(150, n); i++) { const row = Math.floor(i / 16), a = i % 16; this.seats.push({ x: x + (a - 7.5) * 0.84 + (row % 2) * 0.4, y: -0.12, z: z + 4.7 + row * 0.85, ry: Math.PI }); }
    this.joy = 1.5;
  }
  private next() {
    this.clear(); this.busy = false; this.task = this.extra ? this.extra.make(this.round++) : makeTask(this.field, this.g.player.mode, harder(this.g.player.mode, this.t.paths[this.field].level)); this.began = performance.now(); this.lay(); this.ask(this.task.line);
    if (this.style === 'music') this.g.later(0.7, () => this.tune());
  }
  private lay() {
    const k = this.task!, [x, z] = this.at, n = k.things.length, s = this.style, own = this.f === s;
    k.things.forEach((t, i) => {
      let home: [number, number, number], o: Object3D, a: Person | undefined, size = 1;
      const mid = i - (n - 1) / 2;
      if (s === 'law') { const q = t.look!; a = new Person({ skin: ['#f0c39a', '#e0a272', '#c98a5b', '#8a5636'][i % 4], hair: q.hair, style: q.style, top: t.colour!, legs: '#2d2350', ...(q.hat ? { hat: 'top' as const } : {}) }); const w = new Group(), l = sign(t.label, 0.95, 0.34, '#ffffff', '#3b2a4a'); l.position.set(0, 0.12, 0.55); w.add(a, l); o = w; home = [x - 0.4 + mid * 1.3, 0, z - 0.4 + (i % 2) * 0.5]; }
      else { o = thing(t, s); if (s === 'music') home = [x - 0.2 + mid * 1.08, 0, z + 0.7]; else if (s === 'sport') home = [x - 0.4 + ((i % 3) - 1) * 1.7, n > 4 ? 1.85 - Math.floor(i / 3) * 1.2 : 1.35, own ? z - 1.75 : z + 0.9]; else if (s === 'film') home = k.kind === 'one' ? [x - 0.3 + mid * 1.35, 0.35, z + 0.3] : [x - 1.9 + (i % 2) * 4.1, n > 4 ? 2.3 - Math.floor(i / 2) * 1 : 1.95 - Math.floor(i / 2) * 1.2, own ? z + 0.2 : z + 1]; else { size = Math.min(1, 8.6 / (n * 0.95)); home = [x + mid * 0.95 * size, 0, z + 0.9]; } }
      if (s === 'sport' && n <= 4) home[0] = x - 0.4 + mid * 1.3;
      const g = new Group(); g.add(o); this.set.add(g); const p = new Puppet(g).to(...home, 0, true); p.size = 0.3; p.want = size; this.things.push({ p, t, home, a });
    });
    if (this.f === 'sport') { this.ball.g.visible = true; this.ball.to(x - 0.4, 0, z + 1.9, 0, true); }
  }
  private ask(words: string) {
    const k = this.task!, tools = [button(ICON.hint, 'Give me a hint', () => this.hint(), `plain ${k.tries && !k.hints ? 'glow' : ''}`), ...(this.style === 'music' ? [button(ICON.music, 'Play it again', () => { k.got = []; this.tune(); }, 'plain')] : [])];
    this.say(words, { small: words === k.line ? k.small : k.line, tools, row: k.pic ? [this.g.picture(k.pic, () => item(k.pic as KindId), '#ffffff')] : [] });
  }
  private tune() {
    const k = this.task; if (!k || this.busy) return; this.busy = true;
    const notes = k.show ?? (/backwards/.test(k.line) ? [...k.need].reverse() : k.need);
    notes.forEach((id, i) => this.g.later(i * 0.55, () => { if (this.task === k) this.note(id); })); this.g.later(notes.length * 0.55, () => { if (this.task === k) this.busy = false; });
  }
  private note(id: string) { const o = this.things.find((q) => q.t.id === id); if (!o) return; sfx.count(this.f === 'music' ? Number(id.slice(1)) : this.things.indexOf(o) + 2); if (this.f === 'fight') this.move(id, this.busy ? this.who : this.g.folk.me.a); o.p.jump(3.2); o.p.boing(7); }
  /** One move, shown with the whole body. */
  private move(id: string, a: Person) { a.pose = id === 'up' ? 'up' : 'hold'; const q = a === this.who ? null : this.g.folk.me.p; if (id === 'low') q?.boing(8); else if (q) q.jump(2.4); const r = this.boss.fight.rotation; if (a === this.who) r.y = -0.5 + (id === 'left' ? 0.7 : id === 'right' ? -0.7 : 0); this.g.later(0.42, () => { a.pose = 'stand'; if (a === this.who) r.y = -0.5; }); }
  private hint() { const k = this.task; if (!k || this.busy) return; const id = help(k), o = this.things.find((q) => q.t.id === id)!; for (let i = 0; i < 3; i++) this.g.later(i * 0.6, () => { o.p.jump(3); o.p.boing(5); }); sfx.lift(); this.ask(k.line); }

  poke(x: number, y: number) {
    if (this.t.crime.cell && this.g.place === 'law') { sfx.giggle(); return true; }
    if (!isCareer(this.g.place) && !this.extra) return false;
    const k = this.task, hit = k && !this.busy && this.g.stage.pick(this.things.map((o) => o.p.g), x, y, 42), o = hit && this.things.find((q) => q.p.g === hit);
    if (k && o) { this.touch(k, o); return true; }
    if (this.g.stage.pick([this.who], x, y, 25)) { sfx.giggle(); this.who.pose = 'wave'; this.g.later(1.3, () => { this.who.pose = 'stand'; }); if (!k && this.g.bubble.e.hidden && !this.extra) this.menu(); return true; }
    return true;
  }
  private touch(k: Task, o: Careers['things'][0]) {
    const r = take(k, o.t.id), me = this.g.folk.me;
    const f = this.f, s = this.style; if (s === 'music') this.note(o.t.id); else if (f !== 'sport') { o.p.boing(6); if (r.ok) sfx.count(k.got.length); else sfx.bounce(); }
    if (f === 'sport') { me.p.jump(3); sfx.land(); this.ball.to(o.home[0], o.home[1] - 0.2, o.home[2] + 0.3); this.ball.jump(r.ok ? 2 : 5); this.busy = !r.done; this.g.later(0.4, () => { o.p.boing(8); sfx.bounce(); }); this.g.later(0.85, () => { if (this.task !== k) return; if (!r.done) this.busy = false; this.ball.to(this.at[0] - 0.4, 0, this.at[1] + 1.9); }); }
    if (f === 'school' && r.ok) { const i = k.got.length - 1, w = Math.min(0.85, 6 / k.need.length); o.p.want = Math.min(1, w / 0.85); o.p.to(this.at[0] - 0.4 + (i - (k.need.length - 1) / 2) * w, 1.35, this.at[1] - 2.2); }
    if (s === 'film' && k.kind === 'order' && r.ok) { const i = k.got.length - 1; o.p.g.add(this.number(i + 1)); o.p.jump(2); }
    if (f === 'law' && !r.ok && o.a) { o.a.pose = 'up'; this.g.later(1, () => { o.a!.pose = 'stand'; }); }
    if (r.done) { this.done(k, o); return; }
    if (r.line) this.ask(r.line);
    if (!r.ok && s === 'music') this.g.later(1.1, () => { if (this.task === k) this.tune(); });
    if (this.show && r.ok) this.joy = 0.6;
  }
  private number(i: number) { const s = sign(String(i), 0.5, 0.5, '#7b61e0'); s.position.set(-1.75, 0.35, 0.14); return s; }
  private done(k: Task, o: Careers['things'][0]) {
    this.busy = true; this.topics.push(k.topic); void keepNote(this.g.player, noteOf(k, Math.min(600, Math.round((performance.now() - this.began) / 1000)))); adjustPath(this.extra?.path ?? this.t.paths[this.field], k);
    const { a, p } = this.g.folk.me; a.pose = 'up'; p.jump(5); this.joy = 2.4; sfx.cheer(); this.g.later(1.4, () => { a.pose = 'stand'; });
    const cheer = { school: `${k.need.join('')}. Yes!`, sport: `${k.topic === 'Decimals and money' ? (k.target / 100).toFixed(2) : k.target}! What a shot!`, film: k.kind === 'one' ? 'I believe you! What a face!' : 'Now it is a story!', music: 'Beautiful! Every note!', law: '', fight: k.show ? 'Quick feet, calm head!' : 'Yes. That keeps you safe.', study: ['That is right!', 'Exactly. You understood it!', 'Yes! I could not say it better.'][this.round % 3] }[this.f];
    if (this.f === 'law') { this.g.later(0.6, () => this.fair(o)); return; }
    this.say(cheer); this.g.later(1.8, () => { if (--this.left > 0) this.next(); else this.end(); });
  }
  /** Finding out who did it is only half of the work. */
  private fair(o: Careers['things'][0]) {
    const how = (words: string, plus: number) => () => { this.t.trust += plus; this.say(words, { choices: [wide('Next', () => this.end(), 'sun')] }); };
    this.g.bubble.show(this.g.head(o.p.g, 2), 'Yes, it was me. I am sorry. What happens now?', { who: o.t.label, choices: [wide('Repair it and say sorry', how('That puts things right for everybody. Fair!', 2), 'sun'), wide('Just go home', how('Hm. And who helps the person who lost something? Next time we ask them, too.', 0)), wide('Prison for ten years', how('That is far too hard for this. A judge looks at how big the mistake was.', 0))] });
  }
  private end() {
    const t = this.t, f = this.field, mode = this.mode, topics = [...new Set(this.topics)]; this.clear(); this.task = null; if (this.extra) { const e = this.extra; this.extra = null; this.busy = false; e.end(topics); return; }
    const face = (i: string, n: string, after: () => void) => button(i, n, () => { sfx.giggle(); void keepFelt(this.g.player, { at: Date.now(), felt: n.toLowerCase() as 'easy', topics }); after(); }, 'plain');
    if (mode === 'practise' && f === 'fight') { const up = practise(t, f); this.g.money(!!up); this.g.keep(true); if (up) { sfx.cheer(); this.g.dress(); this.g.sync(true); } this.say(up ? `${up}! Put it on, you earned it.${rank(t.paths.fight.n) === 1 ? ' Now you can protect yourself and others in the streets.' : ''}` : 'Good! Your body remembers a little more each time.', { choices: [wide('Go on', () => this.menu(false), 'sun')] }); return; }
    if (mode === 'practise') { const up = practise(t, f); this.g.money(!!up); this.g.keep(true); this.grown(up, () => { this.menu(false); }, 'Every time you practise, you get a little better.'); return; }
    if (mode === 'audition') {
      const a = audition(t, f); if (!a.yes) practise(t, f); this.g.keep(true); if (a.yes) sfx.cheer(); else sfx.land();
      this.say(a.yes ? 'We watched ten people today, and we choose you! Welcome!' : 'That was good. But today we choose somebody else. Every star heard "no" many times.', { small: a.yes ? '' : `Practise ${a.more} more ${a.more === 1 ? 'time' : 'times'}, and try again.`, choices: [wide(a.yes ? 'Yes!' : 'I will practise', () => this.menu(false), 'sun')] }); return;
    }
    const r = perform(t, f, mode === 'big'), paid = payday(t, r.pay); this.g.money(true); this.g.keep(true); fly(this.g.layer, this.g.stage.point(this.who.position.clone().add(new Vector3(0, 1.4, 0))), this.g.purse, 6); this.joy = 4;
    const small = [`${r.pay} coins`, r.fame ? `${r.fame} more fame: ${known(t.fame)}` : '', r.trust ? `${r.trust} more trust` : '', paid.back ? `${paid.back} went back to the bank` : ''].filter(Boolean).join(' · ');
    const after = () => this.grown(r.up, () => { this.crowd.visible = false; this.g.frameView(); this.menu(false); }, '');
    this.say(f === 'law' ? 'Case closed. People can sleep well tonight.' : mode === 'big' ? 'The whole city shouts your name!' : 'Listen! They clap for you!', { small, tools: [face(ICON.easy, 'Easy', after), face(ICON.okay, 'Okay', after), face(ICON.tricky, 'Tricky', after), button(ICON.next, 'Skip', after, 'plain')] });
  }
  /** One step up: some years go by. */
  private grown(up: string, then: () => void, words: string) {
    if (up) this.lapse(up, then); else if (words) this.say(words, { choices: [wide('Go on', then, 'sun')] }); else then();
  }
  /** One year in a few seconds: sun and moon run, seasons change, and you grow a little. */
  lapse(up: string, then: () => void) {
    const t = this.t, { from, to } = years(t), page = el('page lapse'), sky = el('sky'), box = el('sheet'), row = el('pair'), big = el('', `${from} years old`, 'h1');
    const pic = (age: number) => { const was = t.age; t.age = age; const d = outfit(t); t.age = was; return this.g.stage.thumb(new Person(d), '#fff6da', 300); };
    const a = pic(from), b = pic(to); a.className = 'was'; b.className = 'now'; b.style.setProperty('--tall', String(tall(to) / 1.14)); a.style.setProperty('--tall', String(tall(from) / 1.14)); row.append(a, b);
    let n = from; const count = window.setInterval(() => { if (n < to) { n++; big.textContent = `${n} years old`; sfx.count(n % 7 + 1); } else clearInterval(count); }, 620);
    const go = wide('Go on', () => { clearInterval(count); page.remove(); this.g.dress(); then(); }, 'sun');
    box.append(big, row, el('task', `${YEARS[Math.min(YEARS.length - 1, Math.floor((to - 8) / 8))]} Now you are ${stage(to)}.`, 'p'), el('', up, 'h2'), go); page.append(sky, box); this.g.layer.append(page); this.g.keep(true); sfx.whee();
  }

  dressed() { return outfit(this.t); }
  portrait() { return new Person(outfit(this.t)); }
  /** The page where a child chooses who they want to become. */
  dreams() {
    const t = this.t, page = el('page dreams'), sheet = el('sheet wide'), grid = el('grid'), close = () => page.remove();
    sheet.append(el('', 'What do you want to become?', 'h1'));
    const who = (d: Dream) => { const at = DREAMS[d].at, u = { ...t, dream: d, work: { ...t.work, bakery: 9, market: 9 }, wear: [], ...(isJob(at) ? { post: at } : {}), paths: at === 'bakery' || at === 'market' || isJob(at) ? t.paths : { ...t.paths, [at]: { ...t.paths[at], n: 20 } } } as Town; return new Person(outfit(u)); };
    for (const d of DREAM_IDS) {
      const p = progress(t, d), b = button('', DREAMS[d].name, () => { t.dream = d; this.g.dress(); this.g.keep(true); sfx.cheer(); close(); this.goal(true); }, `card ${t.dream === d ? 'chosen' : ''}`), bar = el('grow'), i = el('', '', 'i');
      i.style.width = `${Math.min(100, Math.round((p.done / p.all) * 100))}%`; bar.append(i); b.append(this.g.stage.thumb(who(d), '#f1edff', 220), DREAMS[d].name, el('', p.there ? 'You did it!' : p.now, 'small'), bar); grid.append(b);
    }
    const foot = el('pair'), info = el('task', `${known(t.fame)} · fame ${t.fame} · trust ${t.trust} · ${t.age} years old`, 'p');
    const age = (n: number) => { const { to } = years(t, n); this.g.dress(); this.g.sync(true); this.g.keep(true); sfx.count(1 + (to % 7)); info.textContent = `${known(t.fame)} · fame ${t.fame} · trust ${t.trust} · ${t.age} years old`; };
    foot.append(wide('One year younger', () => age(-1)), wide('One year older', () => age(1))); if (t.age > 12) foot.append(wide('Be a child again', () => { t.age = 8; this.g.dress(); this.g.keep(true); close(); }));
    foot.append(wide(t.dream ? 'Back' : 'I do not know yet', close)); sheet.append(grid, info, foot); page.append(sheet); this.g.layer.append(page);
  }
  /** Says the next step to the dream, with a way to get there. */
  goal(fresh = false) {
    const t = this.t; if (!t.dream) return;
    const d = DREAMS[t.dream], p = progress(t, t.dream), w = isJob(d.at) ? onTheWay(t, d.at) : null, to: Place = !w ? (d.at as Place) : w.lessons > 0 ? 'college' : !w.hired ? 'jobs' : JOBS[d.at as JobId].at, place = w ? (w.lessons > 0 ? 'the college' : !w.hired ? 'the job centre' : JOBS[d.at as JobId].place) : d.at === 'bakery' ? 'the bakery' : d.at === 'market' ? 'the market' : `the ${FIELDS[d.at as Field].name.toLowerCase()}`;
    const words = p.there ? `You did it. You are a ${d.name.toLowerCase()}! What do you want to give back to the town?` : `${fresh ? `${d.why} ` : ''}Now I am: ${p.now}. Next step: ${w && !w.lessons && !w.hired ? `ask for the job at ${place}` : `${p.left} more ${w && w.lessons > 0 ? (p.left === 1 ? 'lesson' : 'lessons') : p.left === 1 ? 'time' : 'times'} at ${place}`}.`;
    this.g.bubble.show(this.g.head(this.g.folk.me.a, 2.1), words, { choices: [wide('Take me there', () => this.g.go(to), 'sun'), wide('Later', () => this.g.bubble.hide())] });
  }
  /** One shift in the bakery or the market also counts as a step. */
  shifted(place: string, up: string, then: () => void) { if (up) this.lapse(`${WORK[workRank(this.t.work[place])]} ${place in JOBS ? JOBS[place as JobId].name.toLowerCase() : `of the ${place}`}!`, then); else then(); }

  tick(dt: number) {
    if (!isCareer(this.g.place) && !this.extra) return;
    if (!this.extra) this.who.tick(dt); this.ball.tick(dt); this.clock += dt; this.joy = Math.max(0, this.joy - dt);
    for (const o of this.things) { o.p.tick(dt); o.a?.tick(dt); }
    if (this.crowd.visible) { this.seats.forEach((s, i) => { s.hop = Math.abs(Math.sin(this.clock * (this.joy ? 9 : 2.4) + i * 1.7)) * (this.joy ? 0.3 : 0.04); }); this.crowd.put(this.seats); }
  }
  /** Only the tests use this. */
  where(what: string) { if (this.busy || !this.task) return null; const o = what === 'task:next' ? this.task && this.things.find((q) => q.t.id === help(this.task!)) : what === 'task:wrong' ? this.task && this.things.find((q) => q.t.id !== this.task!.need[0] && q.t.label !== this.task!.need[0]) : null; if (this.busy || !o) return null; if (what === 'task:next') this.task!.hints--; return this.g.stage.point(new Vector3(o.home[0], o.home[1] + (this.f === 'law' ? 0.9 : this.f === 'school' || (this.f === 'film' && this.task!.kind === 'one') ? 0.4 : 0.05), o.home[2])); }
}
