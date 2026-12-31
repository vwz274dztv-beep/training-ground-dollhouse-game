// The camera in the phone, and the book of moments. The pictures never leave this iPad.
import type { Play } from './play.ts';
import { keepAlbum, openAlbum } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import type { View } from './three/stage.ts';
import { button, el, ICON, wide } from './ui.ts';
import { landOf } from './three/venues.ts';
import { NAMES } from './walk.ts';
import { DOORS, landAt, TRIPS, type Door, type Spot2 } from './world/streets.ts';
import { ALBUM, type Picture } from './world/together.ts';

const POSE = [['wave', 'Wave'], ['up', 'Hands up'], ['sit', 'Sit'], ['stand', 'Stand']] as const, WORDS = ['A nice day', 'So funny!', 'I did it!', 'My favourite place'] as const;
export const names = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`);
/** What the stage shows now, on white card with words below it. */
export function print(g: Play, view: View | null, big: string, small: string): HTMLCanvasElement {
  const st = g.stage, c = document.createElement('canvas'), q = c.getContext('2d')!, W = 900, H = 600, font = getComputedStyle(document.body).fontFamily; if (view) st.go(view, true); st.frame(0);
  const d = st.renderer.domElement, dw = Math.min(d.width, d.height * 1.5), dh = dw / 1.5; c.width = W + 48; c.height = H + 118; q.fillStyle = '#fffdf8'; q.fillRect(0, 0, c.width, c.height); q.drawImage(d, (d.width - dw) / 2, (d.height - dh) / 2, dw, dh, 24, 24, W, H);
  c.className = 'group'; label(c, big, small, font); return c;
}
function label(c: HTMLCanvasElement, big: string, small: string, font = getComputedStyle(document.body).fontFamily) { const q = c.getContext('2d')!; q.fillStyle = '#fffdf8'; q.fillRect(0, 626, c.width, 92); q.textAlign = 'center'; q.fillStyle = '#3b2a4a'; q.font = `800 38px ${font}`; q.fillText(big, c.width / 2, 672, 900); q.font = `600 22px ${font}`; q.fillStyle = '#7a6b8c'; q.fillText(small, c.width / 2, 702, 900); }
export const flash = (ui: HTMLElement) => { const e = el('flash'); ui.append(e); setTimeout(() => e.remove(), 500); sfx.count(7); };

export class Camera {
  private me = true; private near = 0; private bar = el('poses snap'); private frame = el('finder');
  constructor(private g: Play, private place: string) {
    g.camera?.close(); g.camera = this; if (g.place === 'walk') g.walk.free(); g.bubble.hide(); g.layer.classList.add('posing'); g.layer.append(this.frame, this.bar); this.draw(); sfx.lift(); if (this.walks) { g.folk.me.a.pose = 'wave'; g.walk.ry = 0; }
  }
  private get walks() { return this.g.place === 'walk'; }
  /** Close to your face, or far away with everything around you. */
  view(): View | null {
    if (!this.walks) return null; const w = this.g.walk, n = this.near, y = this.g.folk.me.p.y + 0.1, tall = this.g.stage.h > this.g.stage.w; return this.me ? { x: w.x, y: y + 0.88 - (tall ? 0.7 : 0.62), z: w.z, w: 3.4 - n, h: 3.7 - n * 1.2, pitch: 0.1 } : { x: w.x, y: y + 1.1, z: w.z, w: 12 - n * 3, h: 7.4 - n * 1.6, pitch: 0.24 };
  }
  private draw() {
    const a = this.g.folk.me.a, tools = el('pair'), poses = el('pair'); if (this.walks) { tools.append(wide(this.me ? 'Show the place' : 'Show me', () => { this.me = !this.me; sfx.lift(); this.draw(); }), wide(this.near ? 'Further away' : 'Closer', () => { this.near = this.near ? 0 : 1; sfx.lift(); this.draw(); })); for (const [p, name] of POSE) poses.append(wide(name, () => { a.pose = p; this.g.folk.me.p.boing(4); sfx.lift(); })); }
    const foot = el('pair'), shot = button('', 'Take the picture', () => this.click(), 'shutter'); foot.append(wide('My pictures', () => { this.close(); void album(this.g, () => this.g.walk.phone.home()); }), shot, wide('Close', () => this.close())); this.bar.replaceChildren(...(this.walks ? [poses, tools] : []), foot);
  }
  close() { const g = this.g; if (g.camera !== this) return; g.camera = null; this.bar.remove(); this.frame.remove(); g.layer.classList.remove('posing'); if (this.walks) { g.folk.me.a.pose = 'stand'; g.frameView(true); } }
  private click() {
    const g = this.g, v = this.view(), date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }), c = print(g, v && { ...v, y: v.y + (this.me ? 0.5 : 0) }, g.player.name, `${this.place} · ${date}`), small = `${this.place} · ${date}`, who = g.player; this.close(); flash(g.layer);
    const page = el('page bag'), sheet = el('sheet photo'), row = el('pair'); let words = ''; const keep = (again: boolean) => { page.remove(); const p: Picture = { at: Date.now(), words: words || this.place, names: [who.name], src: c.toDataURL('image/jpeg', 0.84) }; void openAlbum(who).then((l) => keepAlbum(who, [...l, p])).then(() => { if (!again) return; g.camera = new Camera(g, this.place); }).catch(() => { /* a full iPad: the game goes on */ }); sfx.cheer(); };
    for (const s of WORDS) { const b = wide(s, () => { words = words === s ? '' : s; label(c, words || who.name, small); for (const o of row.children) o.classList.toggle('chosen', o === b && !!words); sfx.lift(); }); row.append(b); }
    const foot = el('pair'); foot.append(wide('Again', () => { page.remove(); g.camera = new Camera(g, this.place); }), wide('Keep it', () => keep(false), 'sun')); sheet.append(c, el('', 'What do you write on it?', 'p'), row, foot); page.append(sheet); g.layer.append(page);
  }
}

/** The book of moments: all pictures, small. A tap shows one big. */
export async function album(g: Play, back: () => void) {
  const ph = g.walk.phone, who = g.player, list = await openAlbum(who).catch(() => [] as Picture[]), save = () => void keepAlbum(who, list).catch(() => { /* still shown */ }), pic = (p: Picture) => { const i = new Image(); i.src = p.src; i.alt = `${names(p.names)}. ${p.words}`; i.className = 'group'; return i; };
  const all = () => { const grid = el('grid moments'); for (const [i, p] of [...list.entries()].reverse()) { const b = button('', `${p.words}, ${i + 1}`, () => { sfx.lift(); one(i); }, 'card'); b.append(pic(p)); if (p.fav) { const h = el('fav'); h.innerHTML = ICON.heart; b.append(h); } grid.append(b); } ph.show('My pictures', back, wide('Open the camera', () => { ph.close(); new Camera(g, whereAmI(g)); }, 'sun'), ...(list.length ? [grid, el('said', `${list.length} of ${ALBUM} places in your book. When it is full, the oldest picture without a heart makes room.`)] : [el('', 'No pictures yet. Take the first one!', 'p')])); };
  const one = (i: number, sure = false) => { const p = list[i], row = el('pair'), move = el('pair'); if (i < list.length - 1) move.append(wide('Newer', () => one(i + 1))); if (i > 0) move.append(wide('Older', () => one(i - 1)));
    if (sure) row.append(wide('Yes, throw it away', () => { list.splice(i, 1); save(); sfx.land(); all(); }), wide('No, keep it', () => one(i), 'sun')); else row.append(wide(p.fav ? 'Take the heart away' : 'Give it a heart', () => { p.fav = !p.fav; save(); sfx.count(p.fav ? 7 : 2); one(i); }, p.fav ? 'chosen' : ''), wide('Throw it away', () => one(i, true)));
    ph.show(p.words, all, pic(p), el('', new Date(p.at).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }), 'p'), row, ...(move.childElementCount ? [move] : [])); };
  all();
}
/** The words under a picture: the place where you stand. */
export function whereAmI(g: Play): string {
  const w = g.walk, land = landAt(w.x, w.z), up = (n: string) => { const q = n.replace(/^the /, ''); return q[0].toUpperCase() + q.slice(1); }; if (g.place === 'home') return 'At home'; if (g.place !== 'walk') return up(NAMES[g.place as Door] ?? 'Our Town');
  if (land === 'abroad') return w.worlds.trip ? w.worlds.trip.city : up(landOf[land]); if (land !== 'town') return up(landOf[land]);
  const l = [...Object.entries(TRIPS), ...(Object.keys(DOORS) as Door[]).map((d) => [NAMES[d], DOORS[d]] as [string, Spot2])].map(([n, at]) => ({ n, d: Math.hypot(at[0] - w.x, at[1] - w.z) })).sort((a, b) => a.d - b.d)[0]; return l.d < 7 ? l.n : 'Our Town';
}
