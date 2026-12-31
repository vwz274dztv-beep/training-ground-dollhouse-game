// The horse stable: who lives there, what they need, and where the low fences stand. No drawing here.
import type { Mode, Note } from './bakery.ts';
import type { P2 } from './country.ts';

export type MountId = 'horse' | 'white' | 'black' | 'pony' | 'donkey' | 'camel';
/** speed: how much faster than your own feet. kg and hay are what such an animal really weighs and eats in a day. */
export interface Mount { name: string; kind: string; speed: number; kg: number; hay: number; likes: string; fact: string }
export const MOUNTS: Record<MountId, Mount> = {
  horse: { name: 'Cinnamon', kind: 'Brown horse', speed: 1.9, kg: 500, hay: 10, likes: 'carrots', fact: 'A horse sees almost all around, but not right behind it. So never stand there!' },
  white: { name: 'Snowdrop', kind: 'White horse', speed: 1.8, kg: 450, hay: 9, likes: 'apples', fact: 'Most white horses are born dark, and get lighter every year.' },
  black: { name: 'Midnight', kind: 'Black horse', speed: 2.1, kg: 550, hay: 11, likes: 'apples', fact: 'In a gallop all four hooves are in the air for a moment.' },
  pony: { name: 'Button', kind: 'Pony', speed: 1.5, kg: 200, hay: 4, likes: 'carrots', fact: 'A pony is not a young horse. It simply stays small.' },
  donkey: { name: 'Pepper', kind: 'Donkey', speed: 1.3, kg: 150, hay: 3, likes: 'straw', fact: 'A donkey is not stubborn. It stops to think when something looks dangerous.' },
  camel: { name: 'Sandy', kind: 'Camel', speed: 1.55, kg: 600, hay: 12, likes: 'dates', fact: 'A camel moves both legs of one side together, so you rock like in a boat.' },
};
export const MOUNT_IDS = Object.keys(MOUNTS) as MountId[];
/** Where each of them waits, in front of the stable. */
export const homeOf = (id: MountId): P2 => [1257 + MOUNT_IDS.indexOf(id) * 4.7, 501.8];
export const KEEPER: P2 = [1285, 498.6];
/** Five low fences in one long line over the meadow. */
export const FENCES: P2[] = [0, 1, 2, 3, 4].map((i) => [1250 + i * 9, 509]);
/** The fence that a rider reaches in this moment, or -1. */
export const fenceAt = (x: number, z: number, dx: number) => FENCES.findIndex(([a, b]) => Math.abs(z - b) < 1.9 && Math.abs(dx) > 0.01 && (a - x) * Math.sign(dx) > 0 && Math.abs(a - x) < 1.3);

export interface Care { line: string; options: string[]; good: string; hint: string }
const mix = <T,>(l: T[], r: () => number) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** Before a ride somebody has to be fed. The young ones take a treat out of a bucket, the older ones work out the hay. */
export function care(id: MountId, mode: Mode, r: () => number = Math.random): Care {
  const m = MOUNTS[id];
  if (mode === 'easy') { const n = 5 + Math.floor(r() * 5), take = 2 + Math.floor(r() * 3), left = n - take; return { line: `Here are ${n} ${m.likes} in a bucket. ${m.name} gets ${take}. How many are left?`, options: mix([left, left + 1, left - 1], r).map(String), good: String(left), hint: `Put up ${n} fingers, and fold ${take} of them down.` }; }
  const days = 3 + Math.floor(r() * 5), all = m.hay * days; return { line: `${m.name} weighs ${m.kg} kg, and needs 2 kg of hay a day for every 100 kg. How much hay is that for ${days} days?`, options: mix([all, all + m.hay, all * 2], r).map((n) => `${n} kg`), good: `${all} kg`, hint: `For one day it is ${m.kg / 100} times 2 kg, so ${m.hay} kg. Now think of ${days} days.` };
}
export const careNote = (mode: Mode, tries: number, seconds: number): Note => ({ at: Date.now(), topic: mode === 'easy' ? 'Taking away' : 'Ratio and per cent', theme: 'Sharing the planet', concept: 'Responsibility', atl: 'Thinking skills', level: mode === 'easy' ? 1 : 2, tries, hints: tries > 1 ? 1 : 0, seconds: Math.min(600, seconds) });
