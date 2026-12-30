// Finds one answer to any wish with the real things in the room, keeping what the child has already done well.
// The hint uses it to point at one next step. The tests use it to prove that every wish can come true.
import { FLOATS } from '../world/more.ts';
import { GAMES, PLACES } from '../world/places.ts';
import { inBin, value, type World } from '../world/world.ts';
import type { Round, Skill } from './games.ts';
import { TESSELLATES } from './rules.ts';

/** Finds things worth exactly n, if there are any (and exactly k of them, if k is given). */
function pay(list: [string, number][], n: number, k = 0, used: string[] = []): string[] | null {
  if (n === 0 && (!k || used.length === k)) return used;
  if (n <= 0 || !list.length || (k && used.length >= k)) return null;
  const [[id, v], ...rest] = list;
  return pay(rest, n - v, k, [...used, id]) ?? pay(rest, n, k, used);
}
const HUNDRED: Record<string, number> = { '½': 50, '¼': 25, '⅕': 20, '1/10': 10 };
const FOOD_PARTS = [['carrot', 'apple', 'broccoli'], ['bread', 'rice', 'pasta'], ['egg', 'beans', 'cheese']];

/** Which things go into which bin to make this wish come true. Throws when there is no answer. */
export function solve(r: Round, w: World, last = ''): string[][] {
  const { bins, look } = GAMES[r.game];
  const now = bins.map((b) => inBin(w, b));
  const has = (i: number, v: string) => now[i]?.some((t) => value(w, t) === v);
  // Things already in place come first, then the nearest ones.
  const far = (t: World['things'][string]) => (bins.includes(t.at) ? -1 : Math.abs(t.x - look) + (t.who ? 5000 : 0));
  const left = Object.values(w.things).sort((a, b) => far(a) - far(b)).map((t) => [t.id, value(w, t), t.at] as const);
  const need = <T,>(x: T | null | undefined): T => { if (!x) throw new Error(`${r.game} cannot be done: ${JSON.stringify(r)}`); return x; };
  /** Takes one thing of this value, first from the bin it belongs in. */
  const take = (v: string, bin = 0) => {
    let i = left.findIndex((t) => t[1] === v && t[2] === bins[bin]);
    if (i < 0) i = left.findIndex((t) => t[1] === v);
    if (i < 0) throw new Error(`${r.game}: no ${v} left for ${JSON.stringify(r)}`);
    return left.splice(i, 1)[0][0];
  };
  const all = (p: string, f: (v: string) => number) => left.filter(([id]) => id.startsWith(p)).map(([id, v]): [string, number] => [id, f(v)]);
  const cents = (v: string) => Math.round(Number(v) * 100);
  const first = (l: string[], i = 0) => [...l].sort((a, b) => Number(has(i, b)) - Number(has(i, a)));
  switch (r.game) {
    case 'net': return [Array.from({ length: r.target }, () => take('ball'))];
    case 'crates': {
      const ways = Array.from({ length: r.target - 1 }, (_, i) => i + 1).filter((a) => last !== `${r.target}:${a}+${r.target - a}`);
      const a = ways.sort((x, y) => Math.abs(x - now[0].length) - Math.abs(y - now[0].length) || x - y)[0];
      return [Array.from({ length: a }, () => take('ball', 0)), Array.from({ length: r.target - a }, () => take('ball', 1))];
    }
    case 'tray': return [left.filter((t) => ['orange', 'apple', 'banana'].includes(t[1])).slice(0, r.target).map((t) => t[0])];
    case 'plate': {
      const n = r.want.length ? r.want.map(Number) : [3, 1, 1];
      return FOOD_PARTS.map((f, i) => first(f, i).slice(0, n[i]).map((v) => take(v, i)));
    }
    case 'shake': return [r.want.map((v) => take(v))];
    case 'share': {
      const plates = [0, 1, 2].sort((a, b) => now[b].length - now[a].length || a - b).slice(0, r.b);
      return [0, 1, 2].map((i) => (plates.includes(i) ? Array.from({ length: r.target / r.b }, () => take('bun', i)) : []));
    }
    case 'word': return [[...r.want[0]].map((v) => take(v))];
    case 'sound': return [[...new Set(left.map((t) => t[1]))].filter((k) => PLACES.stadium.bins.sound.takes.includes(k) && k[0] === r.want[0]).slice(0, r.target).map((v) => take(v))];
    case 'pattern': case 'rule': case 'story': case 'link': return [r.want.map((v) => take(v))];
    case 'sizes': { const s = ['1', '2', '3', '4', '5']; return [(r.a > 0 ? s : s.reverse()).slice(0, r.target).map((v) => take(v))]; }
    case 'coins': return [need(pay(all('coin', Number), r.target))];
    case 'weigh': return [need(pay(all('weight', (v) => HUNDRED[v] ?? cents(v)), r.target, r.a))];
    case 'change': return [need(pay(all('coin', cents), r.target))];
    case 'price': return [[need(all('tag', cents).find(([, p]) => p <= Number(r.want[0]) && r.b * (p - r.a) >= r.target))[0]]];
    case 'float': case 'tiles': {
      const good = r.game === 'float' ? FLOATS : TESSELLATES;
      const names = Object.keys(good).sort((a, b) => Number(has(0, b) || has(1, b)) - Number(has(0, a) || has(1, a))).slice(0, r.target);
      return [names.filter((k) => good[k]).map((v) => take(v, 0)), names.filter((k) => !good[k]).map((v) => take(v, 1))];
    }
    case 'ratio': return [[...Array(r.a).fill('blue'), ...Array(r.b).fill('yellow')].map((v) => take(v))];
    case 'fair': {
      const g: Record<string, string[]> = { light: ['sun', 'shade'], water: ['lots', 'little'], ground: ['soil', 'sand'] };
      const plan = Object.entries(g).map(([k, o]) => {
        if (k === r.want[0]) return has(0, o[1]) || has(1, o[0]) ? [o[1], o[0]] : o;
        const same = o.includes(r.want[1]) ? r.want[1] : has(0, o[1]) || has(1, o[1]) ? o[1] : o[0];
        return [same, same];
      });
      return [0, 1].map((i) => plan.map((p) => take(p[i], i)));
    }
    case 'vivid': return [r.want.map((o, i) => { const l = o.split('/'), there = now[0][i] && value(w, now[0][i]); return take(there && l.includes(there) ? there : l[0]); })];
    case 'mirror': return r.want.map((c, i) => (c ? [take(c, i)] : []));
  }
  throw new Error(`no solution written for ${r.game}`);
}

const IN_ORDER = ['word', 'pattern', 'rule', 'story', 'link', 'sizes', 'vivid'];
/** The next small step: put this thing in that bin, take this thing out (no bin), or ring the bell (neither). */
export interface Step { id?: string; bin?: string }
export function nextStep(r: Round, w: World, s: Skill): Step | null {
  let plan: string[][];
  try { plan = solve(r, w, r.game === 'crates' && s.level === 3 ? s.last : ''); } catch { return null; }
  const { bins } = GAMES[r.game];
  const v = (id: string) => value(w, w.things[id]);
  const now = bins.map((b) => inBin(w, b).map((t) => t.id));
  if (IN_ORDER.includes(r.game) || (r.game === 'shake' && s.level === 3)) {
    for (const [i, id] of now[0].entries()) if (!plan[0][i] || v(plan[0][i]) !== v(id)) return { id };
    const id = plan[0][now[0].length];
    // The very thing may already sit further along, so look for the first planned one that is not in place yet.
    return id ? { id: now[0].includes(id) ? plan[0].find((x) => !now[0].includes(x)) : id, bin: bins[0] } : {};
  }
  for (const [i, l] of now.entries()) for (const id of l) if (!plan[i].includes(id)) {
    const j = plan.findIndex((p) => p.includes(id));
    return j < 0 ? { id } : { id, bin: bins[j] };
  }
  for (const [i, l] of plan.entries()) for (const id of l) if (!now[i].includes(id)) return { id, bin: bins[i] };
  return {};
}
