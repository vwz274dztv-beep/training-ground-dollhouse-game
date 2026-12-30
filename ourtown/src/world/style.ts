// How a child looks, and how the house is painted. Everything here is free, and everything fits everybody. No drawing here.
import type { Item, KindId, Look, Town } from './town.ts';

export const FORMS = ['f', 'm', 'n'] as const; export type Form = (typeof FORMS)[number];
export const FORM_NAMES: Record<Form, string> = { f: 'Girl', m: 'Boy', n: 'Just me' }, GROWN_NAMES: Record<Form, string> = { f: 'Woman', m: 'Man', n: 'Just me' };
export const HAIRS_ = { curly: 'Curls', short: 'Short', spiky: 'Spiky', fade: 'Short sides', buzz: 'Very short', long: 'Long', waves: 'Long waves', pony: 'Ponytail', braids: 'Two braids', bun: 'Bun', bob: 'Bob', afro: 'Afro', locs: 'Locs', hijab: 'Hijab', turban: 'Turban' } as const;
export type HairId = keyof typeof HAIRS_; export const HAIR = Object.keys(HAIRS_) as HairId[];
/** Which ones the page shows first. All of them are there for everybody. */
export const FIRST: Record<Form, HairId[]> = { f: ['long', 'waves', 'pony', 'braids', 'bun', 'bob'], m: ['short', 'fade', 'spiky', 'buzz', 'curly', 'afro'], n: [] };
export const hairs = (f: Form) => [...FIRST[f], ...HAIR.filter((h) => !FIRST[f].includes(h))];
export const CUTS = { seven: 'Number 7', plain: 'T-shirt', stripes: 'Stripes', star: 'Star', hoodie: 'Hoodie', shirt: 'Shirt', dress: 'Dress' } as const; export type Cut = keyof typeof CUTS;
export const LOWS = { trousers: 'Trousers', shorts: 'Shorts', skirt: 'Skirt' } as const; export type Low = keyof typeof LOWS;
export const CLIPS = { none: 'Nothing', bow: 'Bow', band: 'Band', flower: 'Flower' } as const; export type Clip = keyof typeof CLIPS;
export const SKINS = ['#fbe0c8', '#f7d3b0', '#f0c39a', '#e0a272', '#c98a5b', '#a86b43', '#8a5636', '#643a24'], HAIRS = ['#2d1b3d', '#1d1512', '#4a2c1d', '#7b4a2a', '#a35a2a', '#c8481f', '#f0b429', '#f3dfa2', '#e2466e', '#1fae9b', '#3b82f6', '#7b61e0'], TOPS = ['#ffffff', '#ff5d5d', '#3b82f6', '#ffc83d', '#1fae9b', '#7b61e0', '#ff9d2e', '#ff7da0', '#2d2350', '#8fd0f0', '#62c76b', '#7a1f2c'];
export const EYES = ['#4a2a18', '#7a5228', '#3f7fae', '#4d8a55', '#7d8792'], LEGS = ['#34508f', '#2d2350', '#8a7a5c', '#5d6470', '#7a1f2c', '#3f7a55', '#ff7da0', '#ffffff'], SHOES = ['#e85a3c', '#ffffff', '#2d2350', '#3b82f6', '#62c76b', '#ff7da0', '#8a5a32'], FRAMES = ['#2d1b3d', '#e2466e', '#3b82f6', '#c9962f'];
const pick = <T>(l: readonly T[], r: () => number) => l[Math.floor(r() * l.length) % l.length];
/** Girl or boy, with a hair that goes with it to start from. After that every hair is there again. */
export function become(l: Look, f: Form) { l.form = f; if (f !== 'n' && !FIRST[f].includes(l.style as HairId)) { l.style = FIRST[f][0]; if (f === 'm') l.clip = 'none'; } }
/** A whole new look. Skin and build stay, because that is you. */
export function surprise(l: Look, r: () => number = Math.random) {
  l.style = pick(hairs(l.form ?? 'n').slice(0, l.form === 'f' || l.form === 'm' ? 8 : 15), r); l.hair = pick(HAIRS, r); l.cut = pick(Object.keys(CUTS) as Cut[], r); l.low = pick(l.form === 'm' ? ['trousers', 'shorts'] as Low[] : Object.keys(LOWS) as Low[], r); l.top = pick(TOPS, r); l.legs = pick(LEGS, r); l.shoes = pick(SHOES, r);
  l.clip = l.form === 'm' ? 'none' : pick(Object.keys(CLIPS) as Clip[], r); if (r() < 0.3) l.glasses = pick(FRAMES, r); else delete l.glasses; if (l.form === 'm' && l.cut === 'dress') l.cut = 'shirt';
}
const hex = (x: unknown) => (/^#[0-9a-f]{6}$/i.test(String(x)) ? String(x) : null);
/** The newer parts of a look, from an old save or from another iPad. */
export function mendLook(l: Look, s: unknown) {
  const x = (s && typeof s === 'object' ? s : {}) as Partial<Look>; if (FORMS.includes(x.form!)) l.form = x.form; for (const k of ['eyes', 'legs', 'shoes', 'glasses'] as const) { const c = hex(x[k]); if (c) l[k] = c; }
  if (Object.hasOwn(CUTS, x.cut ?? '')) l.cut = x.cut; if (Object.hasOwn(LOWS, x.low ?? '')) l.low = x.low; if (Object.hasOwn(CLIPS, x.clip ?? '')) l.clip = x.clip; if (x.freckles === true) l.freckles = true; if (x.studs === true) l.studs = true; if (!Object.hasOwn(HAIRS_, l.style)) l.style = 'curly'; return l;
}

// ---- the house
export const PAPERS = { plain: 'Plain', stripes: 'Stripes', dots: 'Dots', wood: 'Wood', brick: 'Bricks', stars: 'Stars', clouds: 'Clouds', balls: 'Footballs', gold: 'Gold frames' } as const; export type Paper = keyof typeof PAPERS;
export const GROUNDS = { boards: 'Boards', checks: 'Checks', tiles: 'Tiles', carpet: 'Carpet', marble: 'Marble', grass: 'Pitch' } as const; export type Ground = keyof typeof GROUNDS;
export const PANES = { square: 'Square', round: 'Round', wide: 'Wide' } as const; export type Pane = keyof typeof PANES;
export interface Deco { paper: Paper; ground: Ground; pane: Pane; curtain: string; roof: string }
export const newDeco = (): Deco => ({ paper: 'plain', ground: 'boards', pane: 'square', curtain: '#ff7a59', roof: '#ff9270' });
export const WALLS = ['#9fdcf2', '#ffd1dc', '#fff1cf', '#d9f5d2', '#e6dbff', '#ffd9b8', '#ffffff', '#8fb4e8', '#2f3a6b', '#c96f4a', '#6fa58a', '#f3e6d0'], FLOORS = ['#eec088', '#c98d5a', '#f4e6d0', '#cfc7dc', '#a9dcc3', '#ffc4d6', '#8a5a3c', '#5fb35a', '#5b5f7d', '#f4f1ec'], CURTAINS = ['#ff7a59', '#3b82f6', '#ffc83d', '#1fae9b', '#ff7da0', '#7b61e0', '#ffffff', '#7a1f2c'], ROOFS = ['#ff9270', '#5b7fe8', '#3fae7a', '#7b61e0', '#5b5f7d', '#ff7da0', '#8a5a3c', '#ffc83d'];
interface Theme { name: string; wall: string; floor: string; deco: Deco; paint: string[] }
export const THEMES_: Record<string, Theme> = {
  sea: { name: 'Seaside', wall: '#bfe6f5', floor: '#f4e6d0', deco: { paper: 'stripes', ground: 'boards', pane: 'round', curtain: '#3b82f6', roof: '#5b7fe8' }, paint: ['#3b82f6', '#ffffff', '#ffc83d'] },
  forest: { name: 'Forest cabin', wall: '#c98d5a', floor: '#8a5a3c', deco: { paper: 'wood', ground: 'boards', pane: 'square', curtain: '#3f7a55', roof: '#3fae7a' }, paint: ['#3f7a55', '#d28f48', '#e4603f'] },
  space: { name: 'Night sky', wall: '#2f3a6b', floor: '#5b5f7d', deco: { paper: 'stars', ground: 'tiles', pane: 'round', curtain: '#7b61e0', roof: '#5b5f7d' }, paint: ['#7b61e0', '#8fd0f0', '#ffc83d'] },
  candy: { name: 'Sweet shop', wall: '#ffd1dc', floor: '#ffc4d6', deco: { paper: 'dots', ground: 'checks', pane: 'round', curtain: '#ffffff', roof: '#ff7da0' }, paint: ['#ff7da0', '#b79bff', '#ffffff'] },
  pitch: { name: 'Football club', wall: '#ffffff', floor: '#5fb35a', deco: { paper: 'balls', ground: 'grass', pane: 'wide', curtain: '#2d2350', roof: '#3fae7a' }, paint: ['#ffffff', '#2d2350', '#62c76b'] },
  loft: { name: 'City loft', wall: '#c96f4a', floor: '#c98d5a', deco: { paper: 'brick', ground: 'boards', pane: 'wide', curtain: '#5d6470', roof: '#5b5f7d' }, paint: ['#4b3a86', '#ffc83d', '#8a7a5c'] },
  palace: { name: 'Palace', wall: '#f3e6d0', floor: '#f4f1ec', deco: { paper: 'gold', ground: 'marble', pane: 'wide', curtain: '#7a1f2c', roof: '#7a1f2c' }, paint: ['#7a1f2c', '#e8b33c', '#ffffff'] },
  dream: { name: 'Cloud room', wall: '#9fdcf2', floor: '#f4e6d0', deco: { paper: 'clouds', ground: 'carpet', pane: 'round', curtain: '#ffffff', roof: '#8fb4e8' }, paint: ['#ffffff', '#8fd0f0', '#ffb3cc'] },
};
export interface Before { wall: string; floor: string; deco: Deco; colours: Record<string, string | undefined> }
/** One tap paints everything, and gives back how it was. No thing is moved. */
export function makeover(t: Town, id: string, paints: (k: KindId) => boolean): Before {
  const m = THEMES_[id], was: Before = { wall: t.wall, floor: t.floor, deco: { ...t.deco }, colours: Object.fromEntries(t.items.map((i: Item) => [i.id, i.colour])) }; if (!m) return was;
  t.wall = m.wall; t.floor = m.floor; t.deco = { ...m.deco }; let n = 0; for (const i of t.items) if (paints(i.kind)) i.colour = m.paint[n++ % m.paint.length]; return was;
}
export function undo(t: Town, b: Before) { t.wall = b.wall; t.floor = b.floor; t.deco = b.deco; for (const i of t.items) if (i.id in b.colours) { const c = b.colours[i.id]; if (c) i.colour = c; else delete i.colour; } }
export function mendDeco(s: unknown): Deco {
  const d = newDeco(), x = (s && typeof s === 'object' ? s : {}) as Partial<Deco>; if (Object.hasOwn(PAPERS, x.paper ?? '')) d.paper = x.paper!; if (Object.hasOwn(GROUNDS, x.ground ?? '')) d.ground = x.ground!; if (Object.hasOwn(PANES, x.pane ?? '')) d.pane = x.pane!; d.curtain = hex(x.curtain) ?? d.curtain; d.roof = hex(x.roof) ?? d.roof; return d;
}
