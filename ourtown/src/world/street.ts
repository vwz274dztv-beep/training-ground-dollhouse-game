// The street of friends: the houses of everybody who plays on this iPad, and of friends who came to visit, stand next to yours. No drawing here.
import { mend, type Town } from './town.ts';
/** What another child sees of a house. Nothing else ever leaves an iPad. */
export type Front = Pick<Town, 'parts' | 'wall' | 'floor' | 'deco' | 'items'>;
export interface Friend { name: string; front: Front }
/** The middle of each place, seen from the own house. The first one is the closest neighbour. */
export const PLACES = [-23.5, -40, -56.5] as const;
export const front = (t: Town): Front => ({ parts: t.parts, wall: t.wall, floor: t.floor, deco: t.deco, items: t.items.slice(0, 120) });
const clean = (s: unknown) => String(s ?? '').replace(/[^\p{L}\p{M}\p{N} ]/gu, '').trim().slice(0, 12) || 'Friend';
/** Anything odd from another iPad is mended or thrown away. */
export function mendFront(s: unknown): Front { const x = (s && typeof s === 'object' ? s : {}) as Front; return front(mend({ parts: x.parts, wall: x.wall, floor: x.floor, deco: x.deco, items: Array.isArray(x.items) ? x.items.slice(0, 120) : [] })); }
export function mendStreet(s: unknown): Friend[] { return (Array.isArray(s) ? s : []).filter((f) => f && typeof f === 'object').slice(-PLACES.length).map((f) => ({ name: clean((f as Friend).name), front: mendFront((f as Friend).front) })); }
/** A friend moves in, or their house is renewed. The newest is closest. */
export function moveNext(t: Town, name: string, f: Front) { const n = clean(name); t.street = [...t.street.filter((x) => x.name !== n), { name: n, front: f }].slice(-PLACES.length); }
/** Who lives in the street: first the family, then friends from other iPads. */
export function row(family: Friend[], friends: Friend[]): (Friend & { away: boolean })[] { return [...family.map((f) => ({ ...f, away: false })), ...[...friends].reverse().map((f) => ({ ...f, away: true }))].slice(0, PLACES.length); }
