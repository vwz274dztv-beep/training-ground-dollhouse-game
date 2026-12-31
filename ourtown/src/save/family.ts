// The players on this iPad. Nicknames only, and nothing leaves the iPad.
import { mendShift, type Mode, type Note, type Shift, type Skill } from '../world/bakery.ts';
import { mendTime, type Felt, type Time } from '../world/report.ts';
import { mendRound, type Round } from '../world/sort.ts';
import { mendTill } from '../world/till.ts';
import { mend, type Town } from '../world/town.ts';
import { mendAlbum, type Picture } from '../world/together.ts';
import { load, save } from './store.ts';

export interface Player { id: string; name: string; mode: Mode; /** The month of the birthday, 1 to 12. It never leaves this iPad. */ born?: number }
/** remind is in minutes, 0 is off. code opens the grown-up page. backed is when the last backup was made. */
export interface Family { players: Player[]; last: string; sound: boolean; music: boolean; remind: number; code: string; backed: number; /** Visits between two iPads. Off until a grown-up says yes. */ visits: boolean; /** Up to three friends at once, not only one. */ crowd: boolean; /** Thieves in the streets. A grown-up can switch them off. */ thieves: boolean; /** The town opens chapter by chapter. A grown-up can open everything. */ chapters: boolean }
/** skill and shift belong to the bakery, the first job. */
export interface Game { town: Town; skill: Skill; shift: Shift | null; till: { skill: Skill; shift: Shift | null }; post: { skill: Skill; round: Round | null }; park: Round | null }
export async function openFamily(): Promise<Family> {
  const f = await load<Family>('family');
  return { players: (Array.isArray(f?.players) ? f.players : []).filter((p) => p && p.id).map((p) => ({ id: String(p.id), name: String(p.name).slice(0, 12), mode: p.mode === 'tricky' ? 'tricky' : 'easy', ...(Number.isInteger(p.born) && p.born! > 0 && p.born! < 13 ? { born: p.born } : {}) })), last: String(f?.last ?? ''), sound: !!f?.sound, music: !!f?.music, remind: [15, 20, 30, 45, 60].includes(Number(f?.remind)) ? Number(f!.remind) : 0, code: /^\d{4}$/.test(String(f?.code)) ? String(f!.code) : '', backed: Number(f?.backed) || 0, visits: f?.visits === true, crowd: f?.crowd === true, thieves: f?.thieves !== false, chapters: f?.chapters !== false };
}
export async function openGame(p: Player): Promise<Game> {
  const g = await load<Game>(`town:${p.id}`);
  const able = (s?: Skill): Skill => ({ level: Math.max(0, Math.min(3, Math.round(Number(s?.level) || 0))), smooth: s?.smooth ? 1 : 0 });
  const skill = able(g?.skill), till = able(g?.till?.skill);
  return {
    town: mend(g?.town), skill, shift: g?.shift ? mendShift(g.shift, p.mode, skill.level) : null,
    till: { skill: till, shift: g?.till?.shift ? mendTill(g.till.shift, p.mode, till.level) : null },
    post: { skill: able(g?.post?.skill), round: mendRound(g?.post?.round) }, park: mendRound(g?.park),
  };
}
export const keepFamily = (f: Family) => save('kv', f, 'family');
export const keepGame = (p: Player, g: Game) => save('kv', g, `town:${p.id}`);
export const keepNote = (p: Player, n: Note) => save('played', { who: p.id, ...n });
export const keepFelt = (p: Player, f: Felt) => save('played', { who: p.id, ...f });
/** Pictures with friends. They stay on this iPad. */
export const openAlbum = async (p: Player) => mendAlbum(await load(`album:${p.id}`));
export const keepAlbum = (p: Player, l: Picture[]) => save('kv', mendAlbum(l), `album:${p.id}`);
export const openTime = async (p: Player) => mendTime(await load<Time>(`time:${p.id}`));
export const keepTime = (p: Player, t: Time) => save('kv', t, `time:${p.id}`);
