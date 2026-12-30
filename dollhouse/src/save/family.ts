// The players on this iPad, and what each of them has earned.
import type { WorldId } from '../art/map.ts';
import { idle, newSkill, TAGS, TOP, type Played, type Skill } from '../learning/games.ts';
import type { Saved } from '../locations/scene.ts';
import { GAMES, PLACES } from '../world/places.ts';
import { newWorld, repair, type GameId, type Look, type PlaceId } from '../world/world.ts';
import { all, load, save } from './store.ts';

export interface Player { id: string; nickname: string; world: WorldId; stars: number; coins: number; stickers: GameId[]; owned: string[]; look: Look }
export interface Time { total: number; days: Record<string, number> }
/** remind is in minutes, 0 is off. code opens the grown-up page. */
export interface Family { players: Player[]; last: string; sound: boolean; music: boolean; remind: number; code: string }

export const newPlayer = (id: string, nickname: string, world: WorldId): Player =>
  ({ id, nickname, world, stars: 0, coins: 0, stickers: [], owned: [], look: { ...newWorld('training').people.me.look } });

const whole = (n: unknown) => Math.max(0, Math.round(Number(n) || 0));
export function repairFamily(f: Partial<Family> | undefined): Family {
  const players = (Array.isArray(f?.players) ? f.players : []).filter((p) => p && typeof p.id === 'string').map((p): Player => ({
    ...newPlayer(p.id, String(p.nickname || 'Captain').slice(0, 12), p.world === 'island' ? 'island' : 'town'),
    stars: whole(p.stars), coins: whole(p.coins),
    stickers: (Array.isArray(p.stickers) ? p.stickers : []).filter((g) => g in GAMES), owned: (Array.isArray(p.owned) ? p.owned : []).map(String),
    look: repair({ version: 2, people: { me: { look: p.look } } }, 'training').people.me.look,
  }));
  return { players, last: String(f?.last ?? ''), sound: !!f?.sound, music: !!f?.music, remind: whole(f?.remind), code: /^\d{4}$/.test(String(f?.code)) ? String(f?.code) : '' };
}

/** Opens the saved players. A save from the first version becomes player one, with nothing lost. */
export async function openFamily(): Promise<Family> {
  const f = await load<Family>('family');
  if (f) return repairFamily(f);
  const [old, room] = await Promise.all([load<{ nickname: string; sound: boolean }>('profile'), load<Saved & { stars?: number }>('training')]);
  if (!old) return repairFamily(undefined);
  const played = await all<Played>('played');
  const p = newPlayer('p1', old.nickname, 'town');
  p.stars = whole(room?.stars);
  p.coins = p.stars * 2;
  p.stickers = (Object.keys(GAMES) as GameId[]).filter((g) => played.some((x) => x.id === TAGS[g].id));
  p.look = room?.world?.people?.me?.look ?? p.look;
  const family = repairFamily({ players: [p], last: 'p1', sound: old.sound });
  if (room) await save('kv', room, 'p1:training');
  await save('kv', family, 'family');
  return family;
}

export function repairSaved(s: Partial<Saved> | undefined, place: PlaceId): Saved {
  const skills = {} as Record<GameId, Skill>;
  for (const g of PLACES[place].games) {
    const k = s?.skills?.[g];
    skills[g] = { ...newSkill(), level: Math.min(TOP, whole(k?.level)), smooth: k?.smooth ? 1 : 0, last: String(k?.last ?? '') };
  }
  const r = s?.round;
  const ok = r && PLACES[place].games.includes(r.game) && (r.stage === 'asked' || r.stage === 'reflect') && typeof r.line === 'string' && [r.target, r.a, r.b].every(Number.isFinite);
  return {
    world: repair(s?.world, place), skills, cam: Math.max(0, Number(s?.cam) || 0),
    round: ok ? { ...idle(), ...r, task: typeof r.task === 'string' ? r.task : r.line, want: Array.isArray(r.want) ? r.want : [], show: Array.isArray(r.show) ? r.show : [] } : idle(),
  };
}
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
