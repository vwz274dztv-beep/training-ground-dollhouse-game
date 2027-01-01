// On duty as a police officer: a description, four people who look alike, and the rule that nobody is arrested without proof. No drawing here.
import type { Town } from './town.ts';
import { rank } from './career.ts';

type R = () => number;
export const TOPS = { red: '#e23b3b', blue: '#3b6fe0', green: '#3f9a4f', yellow: '#f2c230', purple: '#7b4fc8' } as const, HAIRS = { black: '#2d1b3d', blond: '#e8b94a', red: '#c25b2d', grey: '#c9c6d2' } as const, STYLES = { short: 'short', long: 'long', curly: 'curly' } as const;
export type Top = keyof typeof TOPS; export type Hair = keyof typeof HAIRS; export type Style = keyof typeof STYLES;
export interface Face { top: Top; hair: Hair; style: Style; shades: boolean; hat: boolean }
/** What was taken, and what the right person says when you ask. `slip` shows that they know more than they should. */
export const CRIMES = [
  { what: 'The silver cup from the sports club', slip: 'A cup? I never touched a silver cup! ... Wait. Did you say silver?', bag: 'There is something shiny in the bag.', fair: 'A cup? I drink from a bottle. Look, here it is.' },
  { what: 'Nana Plum\'s red bicycle', slip: 'I found that red bicycle! It was... already open. I think.', bag: 'In the bag lies a lock. Somebody cut it.', fair: 'I came by bus. My ticket is still in my hand.' },
  { what: 'Six cakes from the bakery', slip: 'Six? No! Maybe four fell into my bag by themselves.', bag: 'The bag smells of cherry, and there are crumbs.', fair: 'I am allergic to eggs. Cake is not for me.' },
  { what: 'The money box of the animal home', slip: 'I only wanted to keep it safe! In my cellar.', bag: 'The box is in the bag. A paw is painted on it.', fair: 'I gave two coins into it this morning.' },
  { what: 'A painting from the town hall', slip: 'That painting was ugly anyway! I mean, I heard so.', bag: 'A roll of canvas. The paint is old.', fair: 'I was at the dentist. Do you want to see my teeth?' },
] as const;
export interface Duty { on: boolean; /** Solved cases, people arrested by mistake, and in which month the last case was. */ solved: number; wrong: number; month: number; n: number }
export const newDuty = (): Duty => ({ on: false, solved: 0, wrong: 0, month: -1, n: 0 });
const today = (t: Town) => t.jobs + t.fate.clock;
export const PAY = 7;
/** Officers only. Everybody can become one at the police station. */
export const officer = (t: Town) => rank(t.paths.law.n) >= 1;
export interface Case { crime: number; faces: Face[]; guilty: number; /** What the witness remembers. */ tells: string[]; asked: number[]; proof: boolean }
const one = <T,>(l: readonly T[], r: R) => l[Math.floor(r() * l.length)];
export const fits = (f: Face, g: Face) => (Object.keys(f) as (keyof Face)[]).filter((k) => f[k] === g[k]).length;
/** Four people. Everybody else differs in one or two things, so you have to look closely. Older children get a witness who remembers less, and says what it was not. */
export function newCase(t: Town, tricky: boolean, r: R = Math.random): Case {
  const tops = Object.keys(TOPS) as Top[], hairs = Object.keys(HAIRS) as Hair[], styles = Object.keys(STYLES) as Style[], g: Face = { top: one(tops, r), hair: one(hairs, r), style: one(styles, r), shades: r() < 0.5, hat: r() < 0.5 }, other = <T,>(l: readonly T[], now: T) => one(l.filter((x) => x !== now), r);
  // Each of the others is wrong in something that the witness remembers.
  const a: Face = { ...g, top: other(tops, g.top) }, b: Face = { ...g, hair: other(hairs, g.hair) }, c: Face = { ...g, shades: !g.shades }, more = [() => { a.hat = !a.hat; }, () => { b.style = other(styles, b.style); }, () => { c.style = other(styles, c.style); }]; if (!tricky) for (const f of more) f();
  const guilty = Math.floor(r() * 4), faces = [a, b, c]; faces.splice(guilty, 0, g); 
  const tells = tricky ? [`The jacket was not ${tops.filter((x) => x !== g.top).join(', not ')}.`, `The hair was not ${hairs.filter((x) => x !== g.hair).join(', and not ')}.`, g.shades ? 'I could not see the eyes.' : 'No sunglasses. I saw the eyes, and they looked left and right.'] : [`A ${g.top} jacket.`, `${g.hair[0].toUpperCase()}${g.hair.slice(1)} hair, ${g.style}.`, g.shades ? 'With sunglasses.' : 'No glasses.'];
  return { crime: t.duty.n % CRIMES.length, faces, guilty, tells, asked: [], proof: false };
}
/** Asks somebody. Only the right person gives themself away. */
export function question(c: Case, i: number): { line: string; proof: boolean } { if (!c.asked.includes(i)) c.asked.push(i); const q = CRIMES[c.crime]; if (i !== c.guilty) return { line: q.fair, proof: false }; c.proof = true; return { line: q.slip, proof: true }; }
export type Verdict = 'right' | 'luck' | 'wrong';
/** The judge looks at the proof. The right person without proof goes free, like everybody else. */
export function arrestCase(t: Town, c: Case, i: number): Verdict {
  const d = t.duty, now = today(t) + 1; if (i === c.guilty && c.proof) { d.month = now; t.jobs++; d.solved++; d.n++; t.coins += PAY + (rank(t.paths.law.n) - 1); t.trust += 2; t.paths.law.n++; return 'right'; } if (i === c.guilty) return 'luck'; d.wrong++; t.trust = Math.max(0, t.trust - 2); return 'wrong';
}
/** Anybody else in the streets, without a case. The judge opens the door again. */
export function arrestAny(t: Town): void { t.duty.wrong++; t.trust = Math.max(0, t.trust - 2); }
/** Too many people in handcuffs who did nothing: the badge stays in the drawer until trust is back. */
export const suspended = (t: Town) => t.duty.wrong >= 3;
export function mendDuty(s: unknown): Duty { const o = (s && typeof s === 'object' ? s : {}) as Partial<Duty>, int = (v: unknown, a = 0) => (Number.isFinite(Number(v)) && v != null ? Math.max(a, Math.min(1e6, Math.round(Number(v)))) : a); return { on: false, solved: int(o.solved), wrong: int(o.wrong), month: int(o.month, -1), n: int(o.n) }; }
