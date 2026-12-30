// Being known: posters and banners with your face, fans who wave them, people who do not like you, and what you do for others.
import { CanvasTexture, Color, DoubleSide, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Euler, SRGBColorSpace, Vector3, type Object3D } from 'three';
import { Puppet, type Play } from './play.ts';
import { keepNote } from './save/family.ts';
import { sfx } from './sound/sound.ts';
import { drawn, INK, item, sign as board } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { button, el, ICON, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { ADS, AD_FANS, answer, check, club, counts, DOUBTER_IDS, DOUBTERS, doubts, EVENT_IDS, EVENTS, follow, heart, helped, holding, label, met, party, PARTY, PRESS, queue, share, shareNote, shows, sign, stage, STEPS, tip, truth, win, type Share, type Visitor } from './world/fans.ts';
import { near, type Spot2 } from './world/streets.ts';

export const LOOKS: Record<string, Dress> = {
  gus: { skin: '#f0c39a', hair: '#8d8794', style: 'short', form: 'm', top: '#6d7a5a', legs: '#4a4038', beard: '#8d8794', hat: 'cap' }, petra: { skin: '#e0a272', hair: '#4a2c1d', style: 'pony', form: 'f', top: '#d9762b', legs: '#34508f', apron: '#5d6470' }, milo: { skin: '#a86b43', hair: '#1d1512', style: 'locs', form: 'm', top: '#3f7a55', cut: 'hoodie', legs: '#2d2350' }, dana: { skin: '#fbe0c8', hair: '#c8481f', style: 'waves', form: 'f', top: '#2d2350', cut: 'dress', glasses: '#2d1b3d' },
  Ivo: { skin: '#f0c39a', hair: '#f0b429', style: 'spiky', form: 'm', top: '#3b82f6', cut: 'stripes' }, Suki: { skin: '#f7d3b0', hair: '#1d1512', style: 'braids', form: 'f', top: '#ff7da0', cut: 'dress' }, Omar: { skin: '#c98a5b', hair: '#1d1512', style: 'curly', form: 'm', top: '#1fae9b', cut: 'shirt', low: 'shorts' }, Bee: { skin: '#8a5636', hair: '#1d1512', style: 'afro', form: 'f', top: '#ffc83d', cut: 'star', low: 'skirt' }, Noor: { skin: '#e0a272', hair: '#7b61e0', style: 'hijab', form: 'f', top: '#8fd0f0', cut: 'plain' }, Pepe: { skin: '#e0a272', hair: '#4a2c1d', style: 'fade', form: 'm', top: '#ff5d5d', cut: 'hoodie', glasses: '#2d1b3d' }, Lina: { skin: '#fbe0c8', hair: '#a35a2a', style: 'pony', form: 'f', top: '#62c76b', cut: 'plain', freckles: true, clip: 'bow' }, Teo: { skin: '#643a24', hair: '#1d1512', style: 'buzz', form: 'm', top: '#ff9d2e', cut: 'seven', num: true },
};
/** Where the posters hang: x, height, z, width, height of the picture, and how known you must be. A pole stands under it, or it is on a wall. */
const PLACES: { p: [number, number, number, number, number]; from: 1 | 2 | 3; ad?: boolean; pole?: 'post' | 'lamp' }[] = [
  ...[8.6, 25.6, 45.4, 96, 112].map((x, i) => ({ p: [x, 1.75, 5.05, 1.25, 1.75] as [number, number, number, number, number], from: 1 as const, ad: i === 1 || i === 3, pole: 'post' as const })),
  ...[1, 3, 7, 10, 13].map((i) => ({ p: [78 + i * 9.4, 6.4, 402.35, 4, 5.6] as [number, number, number, number, number], from: 2 as const, ad: i === 3 || i === 10 })),
  ...[0, 1, 2, 6, 8, 10, 12, 14].map((i) => ({ p: [84 + i * 9.6 + 0.48, 1.85, 423.7, 0.72, 1.05] as [number, number, number, number, number], from: 2 as const, pole: 'lamp' as const })),
];

export class Fame {
  group = new Group(); private wall = new Group(); private key = ''; private doubters: { id: string; a: Person; p: Puppet; at: Spot2; mark: Object3D }[] = [];
  private flags: InstancedMesh | null = null; private pals: Person[] = []; private clock = 0; private seen = -1; private note = el('fanfare'); private began = 0; private textures: CanvasTexture[] = [];
  constructor(private g: Play, private w: Walk) {
    this.note.hidden = true; g.layer.append(this.note); this.group.add(this.wall);
    for (const id of DOUBTER_IDS) { const at = near(g.t, ...DOUBTERS[id].at), a = new Person(LOOKS[id]), mark = new Group(), p = new Puppet(a).to(at[0], -0.1, at[1], 0.2, true); mark.add(board('?', 0.42, 0.5, '#5d6470', '#ffffff')); mark.position.y = 2.3; a.add(mark); a.visible = false; this.doubters.push({ id, a, p, at, mark }); this.group.add(a); }
    for (const n of ['Suki', 'Teo', 'Bee']) { const a = new Person(LOOKS[n]); a.scale.setScalar(0.86); a.visible = false; this.pals.push(a); this.group.add(a); }
  }
  private get t() { return this.g.t; }
  private save() { this.g.money(true); this.g.keep(true); }
  private show(title: string, back: (() => void) | null, ...body: Node[]) { this.w.phone.show(title, back, ...body); }

  // ---- posters
  private art(kind: 'star' | 'ad' | 'flag') {
    const c = document.createElement('canvas'), W = kind === 'flag' ? 256 : 512, H = Math.round(W * 1.4), q = c.getContext('2d')!, ad = kind === 'ad' ? ADS[this.t.fans.ad] : null, back = ad ? ad.colour : '#e2466e'; c.width = W; c.height = H;
    const sky = q.createLinearGradient(0, 0, W, H); sky.addColorStop(0, `#${new Color(back).lerp(new Color('#ffffff'), 0.25).getHexString()}`); sky.addColorStop(1, `#${new Color(back).multiplyScalar(0.55).getHexString()}`); q.fillStyle = sky; q.fillRect(0, 0, W, H);
    q.save(); q.translate(W / 2, H * 0.44); q.fillStyle = 'rgb(255 255 255 / .16)'; for (let i = 0; i < 12; i++) { q.rotate(Math.PI / 6); q.beginPath(); q.moveTo(0, 0); q.lineTo(-W * 0.11, -H); q.lineTo(W * 0.11, -H); q.fill(); } q.restore();
    const cut = this.g.stage.thumb(this.g.careers.portrait(), '#fe01fd', 440), s = document.createElement('canvas'); s.width = s.height = 440; const z = s.getContext('2d')!; z.drawImage(cut, 0, 0); const data = z.getImageData(0, 0, 440, 440), k = data.data, b = [k[0], k[1], k[2]]; for (let i = 0; i < k.length; i += 4) { const d = Math.abs(k[i] - b[0]) + Math.abs(k[i + 1] - b[1]) + Math.abs(k[i + 2] - b[2]); if (d < 60) k[i + 3] = 0; } z.putImageData(data, 0, 0);
    // Head and shoulders, big.
    const n = W * 1.62; q.drawImage(s, (W - n) / 2, H * 0.02, n, n);
    const write = (text: string, y: number, size: number, ink: string) => { let f = size; do q.font = `900 ${f}px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif`; while (q.measureText(text).width > W * 0.88 && (f -= 2) > 10); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; q.lineWidth = f * 0.2; q.strokeStyle = 'rgb(43 27 74 / .85)'; q.strokeText(text, W / 2, y); q.fillStyle = ink; q.fillText(text, W / 2, y); };
    q.fillStyle = 'rgb(43 27 74 / .8)'; q.fillRect(0, H * 0.76, W, H * 0.24); write(this.g.player.name.toUpperCase(), H * 0.835, W * 0.18, '#ffffff'); write(ad ? ad.slogan : kind === 'flag' ? 'We love you!' : 'LIVE IN OUR TOWN', H * 0.93, W * 0.075, '#ffd257'); if (ad) write(ad.name, H * 0.065, W * 0.1, '#ffffff'); else if (kind === 'star') { q.fillStyle = '#ffd257'; for (const x of [0.12, 0.88]) { q.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.628 - 1.57, r = W * (i % 2 ? 0.028 : 0.066); q.lineTo(W * x + Math.cos(a) * r, H * 0.08 + Math.sin(a) * r); } q.fill(); } }
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; this.textures.push(t); return t;
  }
  /** New posters when you look different, are better known, or have a new contract. */
  private hang() {
    const t = this.t, lv = this.g.visiting ? 0 : stage(t.fans.n), key = lv ? `${lv}${t.fans.ad}${JSON.stringify(this.g.careers.dressed())}` : ''; if (key === this.key) return; this.key = key; this.wall.clear(); for (const x of this.textures) x.dispose(); this.textures = []; this.flags = null; for (const b of this.w.lands.buses) for (const c of [...b.children]) if (c.name === 'ad') b.remove(c); if (!lv) return;
    const paint = (x: CanvasTexture) => new MeshBasicMaterial({ map: x }), star = paint(this.art('star')), ad = t.fans.ad ? paint(this.art('ad')) : star, frame = drawn('postframe', (k) => { k.box(0, 0.04, -0.94, 1.37, 0.07, 1.88, '#ffffff', { bev: 0.03 }); for (const a of [-0.55, 0.55]) k.box(a, 0.06, -1.84, 0.08, 0.08, 1.9, INK, { bev: 0.02 }); }), arm = drawn('lamparm', (k) => { for (const z of [0.55, -0.55]) k.link([-0.48, 0, z], [0.34, 0, z], 0.022, INK); }), edge = drawn('billframe', (k) => { k.box(0, 0.06, -2.95, 4.3, 0.1, 5.9, INK, { bev: 0.03 }); for (const a of [-1.3, 0, 1.3]) k.link([a, -0.5, 3.3], [a, 0, 2.9], 0.04, INK).ball(a, -0.52, 3.26, 0.1, '#fff3c4', [1, 1, 1], { glow: 1.7 }); });
    for (const q of PLACES) { if (q.from > lv) continue; const [x, y, z, w, h] = q.p, m = new Mesh(new PlaneGeometry(w, h), q.ad ? ad : star), f = (q.pole === 'post' ? frame : q.pole === 'lamp' ? arm : edge).clone(); m.position.set(x, y, z); if (q.pole === 'lamp') { m.material = m.material.clone(); m.material.side = DoubleSide; } f.position.set(x, y, z - (q.pole ? 0 : 0.02)); this.wall.add(m, f); }
    for (const b of this.w.lands.buses) for (const a of [-1, 1]) { const m = new Mesh(new PlaneGeometry(1.5, 0.52), new MeshBasicMaterial({ map: this.strip() })); m.name = 'ad'; m.position.set(-0.1, 0.45, a * 0.605); m.rotation.y = a > 0 ? 0 : Math.PI; b.add(m); }
    const flag = new MeshBasicMaterial({ map: this.art('flag'), side: DoubleSide }); this.flags = new InstancedMesh(new PlaneGeometry(0.46, 0.64), flag, 16); this.flags.frustumCulled = false; this.flags.count = 0; this.wall.add(this.flags);
  }
  private strip_: CanvasTexture | null = null;
  private strip() { if (this.strip_) return this.strip_; const c = document.createElement('canvas'), q = c.getContext('2d')!; c.width = 384; c.height = 133; q.fillStyle = '#e2466e'; q.fillRect(0, 0, 384, 133); q.fillStyle = '#fff'; q.textAlign = 'center'; q.textBaseline = 'middle'; let f = 84; do q.font = `900 ${f}px ui-rounded, system-ui, sans-serif`; while (q.measureText(`${this.g.player.name}!`).width > 350 && (f -= 3) > 12); q.fillText(`${this.g.player.name}!`, 192, 70); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return (this.strip_ = t); }

  // ---- every frame
  tick(dt: number, here: boolean) {
    const { g, w, t } = this; this.clock += dt; this.hang(); this.wall.visible = !g.visiting;
    if (!g.visiting && here) {
      const d = follow(t), had = t.trust, bad = truth(t); if (d) g.keep(); if (this.seen < 0) this.seen = t.fans.n; const more = t.fans.n - this.seen; if (more && g.bubble.e.hidden && !document.querySelector('.page')) { this.seen = t.fans.n; this.tell(more); }
      if (bad && !document.querySelector('.page')) { this.save(); if (bad.trust < 0) { follow(t); this.g.keep(true); this.show('A letter about the poster', null, el('', bad.later, 'p'), el('said', `${had - t.trust} less trust`), el('', 'The poster is gone now. The coins stay, but was it worth it?', 'p'), wide('Next time I look closer', () => w.phone.close(), 'sun')); } else w.think(bad.later); }
    }
    // Posters over the heads of the fans.
    const l = w.lands, hold = here && !g.visiting ? holding(t.fans.n) : 0, m = new Matrix4(), q = new Quaternion(); if (this.flags) { const list = l.stand.filter((_, i) => i % 2 === 0).slice(0, hold); this.flags.count = list.length; list.forEach((o, i) => this.flags!.setMatrixAt(i, m.compose(new Vector3(o.x, o.y + 1.98 + (o.hop ?? 0), o.z), q.setFromEuler(new Euler(0, 0, Math.sin(this.clock * (l.joy ? 7 : 2.4) + i) * 0.16)), new Vector3(1, 1, 1)))); this.flags.instanceMatrix.needsUpdate = true; }
    // Three of them come close enough to look into their faces.
    const me = g.folk.me.a, spot = l.spot, close = here && !me.walking && t.fans.n >= 40 && l.stand.length > 5 && !!spot && Math.hypot(spot[0] - w.x, spot[1] - w.z) < 7; this.pals.forEach((a, i) => { const [x, z] = [(spot?.[0] ?? 0) + [-2.9, 2.9, 3.6][i], (spot?.[1] ?? 0) + [0.2, 0.2, -0.5][i]]; a.visible = close && near(t, x, z).every((v, n) => Math.abs(v - [x, z][n]) < 0.05); if (!a.visible) return; a.position.set(x, -0.1 + Math.abs(Math.sin(this.clock * 4 + i)) * (l.joy ? 0.22 : 0.05), z); a.rotation.y = Math.atan2(w.x - x, w.z - z) * 0.45 + 0; a.pose = l.joy ? 'up' : 'wave'; a.tick(dt); });
    for (const d of this.doubters) { const far = Math.hypot(d.at[0] - w.x, d.at[1] - w.z), on = !g.visiting && doubts(t) && (here ? far < 40 : false); d.a.visible = on; if (!on) continue; d.mark.visible = heart(t, d.id) === 0 || shows(t, d.id); d.p.to(d.at[0], -0.1, d.at[1], far < 3.4 ? Math.atan2(w.x - d.at[0], w.z - d.at[1]) : 0.2); if (d.a.pose !== 'wave') d.a.pose = heart(t, d.id) === 2 && far < 6 && Math.sin(this.clock * 0.9) > 0.6 ? 'wave' : 'stand'; else if (Math.sin(this.clock * 0.9) < 0.4) d.a.pose = 'stand'; d.p.tick(dt); d.a.tick(dt); }
  }
  private tell(d: number) { const e = this.note; e.textContent = d > 0 ? `${label(d)} new ${d === 1 ? 'fan' : 'fans'}!` : `${label(-d)} ${d === -1 ? 'fan has' : 'fans have'} left`; e.classList.toggle('less', d < 0); e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; this.g.later(3.6, () => { e.hidden = true; }); }
  leave() { this.note.hidden = true; }
  where(id: string) { const d = this.doubters.find((x) => x.id === id); return d ? { x: d.at[0], z: d.at[1] } : null; }

  // ---- people who do not like you
  action() { if (!doubts(this.t)) return null; const d = this.doubters.find((x) => Math.hypot(x.at[0] - this.w.x, x.at[1] - this.w.z) < 1.9); return d ? { name: `Talk to ${DOUBTERS[d.id].name}`, f: () => this.doubt(d.id) } : null; }
  private doubt(id: string) {
    const t = this.t, d = DOUBTERS[id], a = this.doubters.find((x) => x.id === id)!.a, say = (words: string, r: [string, () => void][] = [], small = '') => this.w.talk2(a, words, r, d.name, small);
    if (heart(t, id) === 2) { a.pose = 'wave'; sfx.giggle(); say(d.after); return; }
    if (shows(t, id)) { win(t, id); this.save(); sfx.cheer(); a.pose = 'wave'; this.w.lands.hurray(2); say(d.won, [], '2 more trust'); return; }
    if (heart(t, id) === 1) { say('I am still waiting to see it.', [], d.wish!.ask); return; }
    say(d.line, d.talk.map((r, i) => [r.say, () => { const x = answer(t, id, i); this.save(); if (x.good) sfx.lift(); else sfx.drip(); if (x.good && !d.wish) { win(t, id); this.save(); sfx.cheer(); say(x.reply, [['Then we are fine', () => say(d.won, [], '2 more trust')]]); } else say(x.reply, [], x.good ? d.wish?.ask ?? '' : 'Come back and try another way.'); }]), 'Not everybody is a fan.');
  }

  // ---- fans
  /** In the street: the ones who are around you now. */
  greet() { const me = this.g.folk.me.a; this.w.talk2(me, 'They came because of me! What do I do?', [['Wave', () => { this.g.bubble.hide(); this.w.lands.hurray(); sfx.cheer(); me.pose = 'wave'; this.g.later(1.8, () => { me.pose = 'stand'; }); }], ['Autographs and pictures', () => { this.g.bubble.hide(); this.meet(); }]], ''); }
  private pic(people: Dress[], pose: ('stand' | 'up' | 'wave')[], back: string, px = 300, props: Object3D[] = []) { const o = new Group(); people.forEach((d, i) => { const a = new Person(d); a.pose = pose[i % pose.length]; for (let n = 0; n < 24; n++) a.tick(0.05); a.position.set((i - (people.length - 1) / 2) * 0.74, 0, i % 2 ? 0.1 : 0); a.rotation.y = -((i - (people.length - 1) / 2) * 0.12); o.add(a); }); for (const p of props) o.add(p); const f = el('me wide'); f.append(this.g.stage.thumb(o, back, px)); return f; }
  private get mine(): Dress { return this.g.careers.dressed(); }
  page() {
    const t = this.t, f = t.fans, home = () => this.w.phone.home(), big = el('fans', label(f.n)), won = DOUBTER_IDS.filter((d) => heart(t, d) === 2).length;
    const list = [...f.log].slice(-5).reverse().map((l) => this.w.phone.row(l.d > 0 ? '#1fae9b' : '#ff7a59', `${l.d > 0 ? '+' : '−'}${label(Math.abs(l.d))}`, l.why)), go = (name: string, small: string, fn: () => void) => { const b = wide(name, () => { sfx.lift(); fn(); }, 'sun'); return small ? [b, el('said', small)] : [b]; };
    this.show('My fans', home, big, el('said', club(f.n)), ...(f.n ? [el('', f.quiet ? 'It is your own time now. Nobody waits for you, and that is fine.' : 'Your fans wait behind a golden rope at a corner. They do not run after you. Go to them when you like.', 'p'), wide(f.quiet ? 'My fans may come again' : 'My own time: no fans now', () => { f.quiet = !f.quiet; sfx.lift(); this.g.keep(true); this.page(); }, f.quiet ? 'sun' : '')] : []), ...(f.n ? go('Meet my fans', counts(t, 'meet') ? '' : 'You did this today. Again is fine, just for fun.', () => this.meet()) : [el('', 'Do what you love, be kind, and people will notice.', 'p')]), ...go(`Throw a party, ${PARTY} coins`, '', () => this.party()), ...(f.n >= AD_FANS ? go('My face on a poster', '', () => this.ads()) : []), ...(doubts(t) ? [el('said', won === DOUBTER_IDS.length ? 'Everybody who doubted you talks with you now.' : `${DOUBTER_IDS.length - won} people in town and in the city do not like you yet. Look for the grey question mark.`)] : []), ...list);
  }
  private meet() {
    const line = queue(this.t.fans.meets), t = this.t; let i = 0, hearts = 0;
    const next = () => { if (i < line.length) one(line[i++]); else { const d = met(t, hearts); this.seen = t.fans.n; this.save(); sfx.cheer(); this.w.lands.hurray(5); this.show('What a day!', null, this.pic([LOOKS[line[0].name], this.mine, LOOKS[line[1].name]], ['up'], '#ffe9a8'), el('', hearts >= 4 ? 'You had time for everybody. They will talk about it for weeks.' : hearts > 0 ? 'Most of them go home happy.' : 'Some of them went home sad. Tomorrow is a new day.', 'p'), ...(d ? [el('said', d > 0 ? `${label(d)} new fans` : `${label(-d)} fans have left`)] : [el('said', 'Just for fun this time. One day has to pass.')]), wide('Okay', () => this.w.phone.close(), 'sun')); } };
    const one = (v: Visitor) => {
      const title = `${i} of ${line.length}: ${v.name}`;
      if (v.wish === 'talk') { this.show(title, null, this.pic([LOOKS[v.name]], ['stand'], '#dff0fb'), el('', v.line, 'p'), ...v.says!.map((s) => wide(s.say, () => { hearts += s.heart; if (s.heart > 0) sfx.cheer(); else sfx.drip(); this.show(title, null, this.pic([LOOKS[v.name]], [s.heart > 0 ? 'up' : 'stand'], s.heart > 0 ? '#ffe9a8' : '#cfd6e6'), el('', s.reply, 'p'), wide('Next', next, 'sun')); }))); return; }
      if (v.wish === 'photo') { let n = 0; const poses = ['wave', 'up', 'stand'] as const, view = (done = false) => { this.show(title, null, this.pic([LOOKS[v.name], this.mine], [poses[n]], ['#ffe0ec', '#dff0fb', '#e6dbff'][n], 420), el('', done ? 'Click! That one goes on the wall at home.' : v.line, 'p'), ...(done ? [wide('Next', next, 'sun')] : [wide('Another pose', () => { n = (n + 1) % 3; sfx.dress(); view(); }), wide('Take the picture', () => { hearts++; sfx.count(7); view(true); }, 'sun')])); }; view(); return; }
      const pad = document.createElement('canvas'), q = pad.getContext('2d')!; pad.width = 600; pad.height = 300; pad.className = 'pad2'; let ink = false; const blank = () => { q.fillStyle = '#fffdf6'; q.fillRect(0, 0, 600, 300); q.drawImage(this.g.stage.thumb(this.g.careers.portrait(), '#ffe0ec', 200), 16, 50); ink = false; }; blank();
      const dots = new Map<number, [number, number]>(), at = (e: PointerEvent): [number, number] => { const r = pad.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 600, ((e.clientY - r.top) / r.height) * 300]; }; pad.onpointerdown = (e) => { e.preventDefault(); pad.setPointerCapture(e.pointerId); dots.set(e.pointerId, at(e)); }; pad.onpointermove = (e) => { const a = dots.get(e.pointerId); if (!a) return; const b = at(e); q.strokeStyle = '#3a2a9c'; q.lineWidth = 8; q.lineCap = 'round'; q.beginPath(); q.moveTo(...a); q.lineTo(...b); q.stroke(); dots.set(e.pointerId, b); ink = true; }; pad.onpointerup = pad.onpointercancel = (e) => { dots.delete(e.pointerId); };
      this.show(title, null, el('', v.line, 'p'), pad, el('said', 'Write or draw with your finger.'), wide('Clean card', () => { blank(); sfx.land(); }), wide('Here you are!', () => { if (!ink) { sfx.giggle(); pad.classList.remove('hop'); void pad.offsetWidth; pad.classList.add('hop'); return; } hearts++; sfx.cheer(); next(); }, 'sun'));
    };
    next();
  }
  private party() {
    const t = this.t, back = () => this.page(), guests = ['Suki', 'Teo', 'Bee', 'Omar'].map((n) => LOOKS[n]); if (t.coins < PARTY) { this.show('A party', back, el('', `Food and music cost ${PARTY} coins. You have ${t.coins}.`, 'p'), wide('Okay', back, 'sun')); return; }
    const picks: number[] = [], ask = () => { const q = STEPS[picks.length]; if (!q) { const r = party(t, picks); if (!r) { back(); return; } this.seen = t.fans.n; this.save(); if (r.fans >= 0 && r.trust >= 0) sfx.cheer(); else sfx.drip(); this.show('The day after', null, el('', r.fans < 0 || r.trust < 0 ? 'People talk about your party. Some are cross.' : 'What a night! Everybody had a place, and the street still likes you.', 'p'), ...(r.fans || r.trust ? [el('said', [r.fans ? `${label(Math.abs(r.fans))} ${r.fans > 0 ? 'new fans' : 'fans have left'}` : '', r.trust ? `${Math.abs(r.trust)} ${r.trust > 0 ? 'more' : 'less'} trust` : ''].filter(Boolean).join(' · '))] : [el('said', 'Two parties on one day? Then it is just for fun.')]), wide('Okay', () => this.w.phone.close(), 'sun')); return; }
      this.show('My party', picks.length ? null : back, this.pic([guests[picks.length], this.mine, guests[picks.length + 1]], picks.length < 2 ? ['up', 'wave'] : ['stand'], ['#ffd1ec', '#3b2f7a', '#bfe6f5'][picks.length], 340), el('', q.ask, 'p'), ...q.options.map((o, i) => wide(o.say, () => { picks.push(i); if (o.trust < 0) sfx.drip(); else sfx.tune(); this.show('My party', null, el('', o.reply, 'p'), wide('And then?', ask, 'sun')); }))); }; ask();
  }
  private ads() {
    const t = this.t, back = () => this.page(), free = counts(t, 'ad'); this.show('My face on a poster', back, el('', free ? 'Three firms want your face. People believe you, so look closely at what you say yes to.' : 'You signed one today. Tomorrow you can think about a new one.', 'p'), ...Object.entries(ADS).flatMap(([id, a]) => [this.w.phone.row(a.colour, `${a.name} · ${a.coins} coins`, a.ask), ...(free ? [wide(`Yes: ${a.name}`, () => { if (!sign(t, id)) return; this.seen = t.fans.n; this.save(); this.hang(); sfx.cheer(); const c = (this.textures[1].image as HTMLCanvasElement), v = el('me wide'); c.classList.add('poster'); v.append(c); this.show('The new poster', null, v, el('said', `${a.coins} coins for you`), wide('Let us look at it outside', () => this.w.phone.close(), 'sun')); })] : [])]), ...(t.fans.ad ? [wide('Take my poster down', () => { t.fans.ad = ''; this.save(); sfx.land(); this.ads(); }, 'soft')] : []));
  }

  // ---- help in town
  events() {
    const t = this.t; this.show('Help in town', () => this.w.phone.home(), el('', 'Nobody has everything, and anybody can need help one day. Where do you want to help?', 'p'), ...EVENT_IDS.map((id) => this.w.phone.row({ soup: '#ff9d2e', coats: '#3b82f6', books: '#7b61e0', beach: '#1fae9b' }[id]!, EVENTS[id].name, EVENTS[id].about, button(ICON.next, `Help: ${EVENTS[id].name}`, () => { this.began = performance.now(); this.pack(share(id, this.g.player.mode, t.fans.helps)); }, 'sun'))), el('said', t.fans.helps ? `You helped ${t.fans.helps} ${t.fans.helps === 1 ? 'time' : 'times'}.` : 'Your first time brings a star.'));
  }
  private pack(s: Share, words = '') {
    const e = EVENTS[s.id], easy = s.steps.length === 1, row = el('coins'), what = easy ? (s.got === 1 ? e.unit : e.units) : e.gram[2], tray = el('tray', s.got ? `In the box: ${s.got} ${what}` : 'The box is empty');
    for (const n of s.steps) { row.append(wide(`+${n}`, () => { s.got = Math.min(99999, s.got + n); sfx.count((s.got % 7) + 1); this.pack(s); }, 'coin')); row.append(wide(`−${n}`, () => { s.got = Math.max(0, s.got - n); sfx.land(); this.pack(s); }, 'coin less')); }
    const pair = el('pair'); pair.append(wide('Give a hint', () => this.pack(s, tip(s))), wide('That is enough', () => { const no = check(s); if (no) { sfx.giggle(); this.pack(s, no); return; } void keepNote(this.g.player, shareNote(s, Math.min(600, Math.round((performance.now() - this.began) / 1000)))); sfx.cheer(); this.press(s.id); }, 'sun')); const pics = easy && s.id === 'soup' && s.got ? [(() => { const b = el('goods'); for (let i = 0; i < Math.min(20, s.got); i++) b.append(el('roll')); return b; })()] : [];
    this.show(e.name, () => this.events(), el('', s.text, 'p'), ...(words ? [el('said', words)] : []), tray, ...pics, row, pair);
  }
  private press(id: string) {
    const e = EVENTS[id], who = ['Omar', 'Noor'].map((n) => LOOKS[n]), table = item(id === 'books' ? 'bookcase' : 'table'); table.position.z = id === 'books' ? -0.7 : 0.75; const me = { ...this.mine, apron: '#ffffff', coat: undefined } as Dress; delete me.coat;
    this.show(e.name, null, this.pic([who[0], me, who[1]], ['wave'], '#ffeccf', 360, [table]), el('', `${e.end} Then somebody asks: "Can I film you, for all your fans?"`, 'p'), ...PRESS.map((p, i) => wide(p.say, () => { const r = helped(this.t, i); follow(this.t); this.seen = this.t.fans.n; this.save(); if (p.trust > 0) sfx.cheer(); else sfx.drip(); this.show(e.name, null, el('', p.reply, 'p'), el('said', [r.trust ? `${Math.abs(r.trust)} ${r.trust > 0 ? 'more' : 'less'} trust` : '', r.fans ? `${label(r.fans)} new fans` : ''].filter(Boolean).join(' · ') || 'Helping twice on one day is still helping.'), wide('Okay', () => this.w.phone.close(), 'sun')); })));
  }
}
