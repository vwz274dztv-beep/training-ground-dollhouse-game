// The map, the page of one place, players, stickers and the decorating shop.
import { MAP, SPOTS, type WorldId } from '../art/map.ts';
import type { Player } from '../save/family.ts';
import { PLACES } from '../world/places.ts';
import type { GameId, Kind, PlaceId } from '../world/world.ts';
import { button, el, ICON, pic, audioButtons } from './hud.ts';

export const NAMES: Record<PlaceId, string> = {
  training: 'Training Ground', cafe: 'Cafe', stadium: 'Stadium', shop: 'Kit Shop', home: 'Home',
  market: 'Market', lab: 'Lab', library: 'Library', studio: 'Art Studio', cabin: 'Cabin',
};
export const WORLDS: Record<WorldId, string> = { town: 'Football Town', island: 'Explorer Island' };
export const TILES: Record<GameId, string> = {
  net: 'Goal Count', crates: 'Two Boxes', tray: 'Fruit Friends', plate: 'Team Plate', shake: 'Shake Maker', share: 'Fair Share',
  word: 'Big Word', sound: 'Sound Box', pattern: 'Sock Rows', sizes: 'Boot Line', coins: 'Pay the Till',
  weigh: 'Odd Weights', change: 'Right Change', price: 'Name Your Price', float: 'Sink or Float', ratio: 'Colour Lab', fair: 'Fair Test',
  story: 'Story Order', vivid: 'Strong Words', link: 'Missing Link', mirror: 'Mirror Art', tiles: 'No Gaps', rule: 'Crack the Rule',
};
/** The picture on each sticker. */
const STICKER: Record<GameId, [Kind, string?]> = {
  net: ['ball'], crates: ['cone'], tray: ['orange'], plate: ['broccoli'], shake: ['glass'], share: ['bun'], word: ['letter', 'a'], sound: ['horn'], pattern: ['sock', 'red'], sizes: ['boot', '4'], coins: ['coin', '5'],
  weigh: ['weight', '½'], change: ['coin', '2'], price: ['tag', '3.40'], float: ['ice'], ratio: ['drop', 'blue'], fair: ['plant'], story: ['parrot'], vivid: ['lantern'], link: ['compass'], mirror: ['paint', 'yellow'], tiles: ['shape', 'hexagon'], rule: ['num', '144'],
};
type Picture = (kind: Kind, v?: string) => HTMLCanvasElement;
const words = (cls: string, text: string, act: () => void, label = text) => { const b = button('', label, act, cls); b.textContent = text; return b; };
const back = (act: () => void, label = 'Back') => button(ICON.left, label, act);
function purse(p: Player) {
  const pill = el('pill');
  pill.append(pic('starpic', ICON.star), el('count', String(p.stars)), pic('starpic', ICON.coin), el('count', String(p.coins)));
  return pill;
}
function put(root: HTMLElement, page: HTMLElement) { root.append(page); return page; }

interface MapNeeds {
  player: Player; maps: Record<WorldId, HTMLCanvasElement>; audio: () => void;
  go: (p: PlaceId) => void; world: (w: WorldId) => void; dress: () => void; stickers: () => void; who: () => void; grown: () => void;
}
export function mapPage(root: HTMLElement, o: MapNeeds) {
  const page = el('page home');
  const top = el('hometop'), tools = el('tools'), me = el('tools'), side = el('side'), tabs = el('places'), holder = el('mapbox'), left = el('mine');
  me.append(button(ICON.friend, 'Change player', o.who, 'person'), el('nick', o.player.nickname));
  tools.append(purse(o.player), ...audioButtons(o.audio).all, button(ICON.grown, 'For grown-ups', o.grown));
  top.append(me, tools);
  const draw = (w: WorldId) => {
    tabs.replaceChildren(...(Object.keys(WORLDS) as WorldId[]).map((k) => words(`tab ${k === w ? 'chosen' : ''}`, WORLDS[k], () => { o.world(k); draw(k); })));
    const map = el('map');
    map.append(o.maps[w], ...SPOTS[w].map(([id, x, y]) => {
      const b = words('pin', '', () => o.go(id), NAMES[id]);
      b.style.left = `${(x / MAP.w) * 100}%`;
      b.style.top = `${((y - 60) / MAP.h) * 100}%`;
      b.append(el('label', NAMES[id]));
      return b;
    }));
    holder.replaceChildren(map);
  };
  draw(o.player.world);
  side.append(tabs, holder);
  left.append(words('wide sun', 'My Look', o.dress, 'Change my look'), button(ICON.book, 'My stickers', o.stickers));
  page.append(top, left, side);
  return put(root, page);
}

export function placePage(root: HTMLElement, o: { player: Player; place: PlaceId; big: HTMLCanvasElement; pics: Record<GameId, HTMLCanvasElement>; play: (g: GameId | null) => void; back: () => void }) {
  const page = el('page home inside');
  const top = el('hometop'), me = el('tools'), side = el('side'), grid = el('grid');
  me.append(back(o.back, 'Back to the map'), el('nick', NAMES[o.place]));
  top.append(me, purse(o.player));
  const tile = (cls: string, name: string, img: HTMLCanvasElement, act: () => void) => { const b = words(`tile ${cls}`, '', act, name); b.append(img, el('label', name)); return b; };
  const { games } = PLACES[o.place];
  grid.style.setProperty('--n', String(games.length));
  grid.append(tile('big', 'Play!', o.big, () => o.play(null)), ...games.map((g) => tile('', TILES[g], o.pics[g], () => o.play(g))));
  side.append(grid);
  page.append(top, side);
  return put(root, page);
}

export function whoPage(root: HTMLElement, o: { players: Player[]; faces: Record<string, HTMLCanvasElement>; pick: (id: string) => void; add: () => void; grown: () => void }) {
  const page = el('page who');
  const row = el('options');
  row.append(...o.players.map((p) => {
    const b = words('face', '', () => o.pick(p.id), `Play as ${p.nickname}`);
    b.append(o.faces[p.id], el('label', p.nickname));
    return b;
  }));
  if (o.players.length < 4) { const b = button(ICON.plus, 'New player', o.add, 'face new'); b.append(el('label', 'New player')); row.append(b); }
  const corner = button(ICON.grown, 'For grown-ups', o.grown, 'corner');
  page.append(el('title', 'Who is playing?'), row, corner);
  return put(root, page);
}

/** A new player chooses where their adventure starts. Both worlds stay open to everyone. */
export function askWorld(root: HTMLElement, maps: Record<WorldId, HTMLCanvasElement>): Promise<WorldId> {
  return new Promise((done) => {
    const page = el('page who');
    const row = el('options');
    const notes: Record<WorldId, string> = { town: 'Balls, food and fun', island: 'Trade, test and invent' };
    row.append(...(Object.keys(WORLDS) as WorldId[]).map((w) => {
      const b = words('world', '', () => { page.remove(); done(w); }, WORLDS[w]);
      const text = el('label', WORLDS[w]);
      text.append(el('small', notes[w]));
      b.append(maps[w], text);
      return b;
    }));
    page.append(el('title', 'Where do you want to start?'), row, el('foot2', 'You can visit both any time.'));
    put(root, page);
  });
}

export function stickerPage(root: HTMLElement, o: { player: Player; picture: Picture; back: () => void }) {
  const page = el('page sheet');
  const top = el('hometop'), me = el('tools');
  me.append(back(() => { page.remove(); o.back(); }), el('nick', 'My stickers'));
  top.append(me, purse(o.player));
  const book = el('book');
  for (const place of Object.keys(NAMES)) {
    const { games } = PLACES[place];
    if (!games.length) continue;
    const row = el('stickers');
    for (const g of games) {
      const got = o.player.stickers.includes(g);
      const s = el(`sticker ${got ? '' : 'later'}`);
      s.append(o.picture(...STICKER[g]), el('small', TILES[g]));
      s.setAttribute('role', 'img');
      s.setAttribute('aria-label', `${TILES[g]} sticker, ${got ? 'yours' : 'play it once to get this'}`);
      row.append(s);
    }
    const shelf = el('shelf');
    shelf.append(el('words', NAMES[place]), row);
    book.append(shelf);
  }
  page.append(top, book);
  return put(root, page);
}

export function shopPage(root: HTMLElement, o: { player: Player; place: PlaceId; picture: Picture; buy: (id: string, price: number) => void; back: () => void }) {
  const page = el('page sheet');
  const top = el('hometop'), me = el('tools');
  me.append(back(() => { page.remove(); o.back(); }, 'Back to my room'), el('nick', 'Decorate'));
  top.append(me, purse(o.player));
  const row = el('options shop');
  for (const [id, m] of Object.entries(PLACES[o.place].meta ?? {}).sort((a, b) => a[1].price! - b[1].price!)) {
    const mine = o.player.owned.includes(`${o.place}:${id}`), can = o.player.coins >= m.price!;
    const b = words(`card ${mine ? 'chosen' : can ? '' : 'later'}`, '', () => { if (!mine && can) { page.remove(); o.buy(id, m.price!); } }, mine ? `${id}, in your room` : `${id}, ${m.price} play coins`);
    b.append(o.picture(PLACES[o.place].things.find((t) => t[0] === id)![1]));
    const p = el('price');
    if (mine) p.append('Mine'); else p.append(pic('starpic', ICON.coin), el('count', String(m.price)));
    b.append(p);
    row.append(b);
  }
  page.append(top, row, el('foot2', 'Play coins come from playing. Tap the roller in your room to paint the walls.'));
  return put(root, page);
}
