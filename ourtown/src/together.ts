// Together in one town: the same ball for everybody, a song that goes around the campfire, and a picture of all friends.
import { Group, type Mesh } from 'three';
import type { Pal } from './duel.ts';
import type { Play } from './play.ts';
import { keepAlbum, keepNote, openAlbum } from './save/family.ts';
import { note, sfx } from './sound/sound.ts';
import { flash, names, print } from './snaps.ts';
import { Tale } from './tale.ts';
import { drawn } from './three/models.ts';
import { el, wide } from './ui.ts';
import { aim, centre, GOALS, heir, kick, newBall, newer, pads, PLACES, readSong, ROAST, roll, scored, seat, sits, songAt, spot, teamNote, turn, type Ball } from './world/together.ts';
import { FUN, landAt, PITCH } from './world/streets.ts';
import { NAMES_, TUNES, WHITE } from './world/tunes.ts';
import { colour, type GameId, type Msg } from './world/visit.ts';

export interface Ties { shake: () => void; play: () => Play | null; send: (m: Msg) => void; pals: () => Pal[]; me: () => number; show: (...n: Node[]) => void; ask: (g: GameId, n?: number) => void }
const VOICES = ['piano', 'guitar', 'flute', 'synth'] as const, POSE = [['wave', 'Wave'], ['up', 'Hands up'], ['sit', 'Sit down'], ['stand', 'Stand still']] as const;
const spark = () => drawn('firespark', (k) => { k.ball(0, 0, 0, 0.055, '#ffd84d', [1, 1, 1.4]); for (let i = 0; i < 4; i++) k.ball(Math.cos(i * 1.57) * 0.05, Math.sin(i * 1.57) * 0.05, 0.02, 0.025, '#fff6d8'); });
const stick = (brown: number) => drawn(`marsh${brown}`, (k) => { k.link([0, 0, 0], [0, -0.75, 0.16], 0.014, '#8a5636').tube(0, -0.8, 0.1, 0.075, 0.13, ['#fffaf0', '#fff0d2', '#f0c47a', '#d9923f', '#3a2a24'][brown], { r2: 0.07 }).ball(0, -0.8, 0.235, 0.055, ['#ffffff', '#fff6e2', '#f7d79a', '#eeb060', '#5a4338'][brown], [1, 1, 0.5]); });

export class Together {
  group = new Group(); private ball: Ball = newBall(); private told = 0; private rest = 0;
  private match: { a: number[]; b: number[]; wait: number; began: number; said: number } | null = null; private hud = el('duel score');
  private song = -1; private at = 0; private sung = 0; private brown = -1; private stick = new Group(); private sparks: { m: Mesh; t: number; x: number; z: number; v: number }[] = []; private fire = el('fireside'); private drawn = ''; private words = ''; private dark = false; private tale: Tale;
  private snap: { ids: number[]; place: number; lead: number; count: number; from?: number; bar: HTMLElement } | null = null;
  constructor(private ui: HTMLElement, private l: Ties) { this.hud.hidden = this.fire.hidden = true; ui.append(this.hud, this.fire); this.tale = new Tale(ui, l); this.group.add(this.stick); }
  private get g() { return this.l.play()!; }
  private get ids() { return [this.l.me(), ...this.l.pals().map((p) => p.id)]; }
  private name(id: number) { return id === this.l.me() ? this.g.player.name : this.l.pals().find((p) => p.id === id)?.name ?? 'Your friend'; }
  private pair(...b: Node[]) { const p = el('pair'); p.append(...b); return p; }
  /** A picture or a match is not interrupted by the next question. */
  get busy() { return !!this.match || !!this.snap || this.tale.on; }
  get still() { return !!this.snap || this.tale.late; }
  get playing() { return !!this.match || this.tale.on; }
  get telling() { return this.tale.on; }
  get evening() { return this.dark || this.tale.on; }

  /** Everybody said yes. The one who asked has made the teams. */
  start(game: GameId, n: number, a: number[], b: number[], lead: number) {
    const g = this.g, w = g.walk; w.free(); w.bag.leave(); g.bubble.hide(); if (g.place !== 'walk') g.go('walk'); w.free(); this.l.show(); const me = this.l.me(), all = [...a, ...b].sort((p, q) => p - q);
    if (game === 'ball') {
      const right = b.includes(me), row = right ? b : a, i = row.indexOf(me); this.match = { a, b, wait: 3, began: performance.now(), said: 0 }; [w.x, w.z] = [PITCH.x + (right ? 3.4 : -3.4), PITCH.z + (row.length > 1 ? i * 2.6 - 1.3 : 0)]; w.ry = right ? -Math.PI / 2 : Math.PI / 2;
      this.ball = newBall(this.ball.n, this.ball.by); if (me === lead) { this.ball = newBall(this.ball.n + 50, me); this.tell(); } sfx.whistle();
    } else if (game === 'tale') this.tale.start(n, all); else if (game === 'fire') this.sit();
    else { const [x, z] = spot(n, all.indexOf(me), all.length); w.x = x; w.z = z; w.ry = 0; this.pose({ ids: all, place: n, lead, count: 0, bar: el('poses') }); }
    g.frameView(true); this.paint();
  }
  /** Says true when the message was for something that goes on right now. */
  hear(m: Extract<Msg, { k: 'game' }>, id: number): boolean {
    if (m.game === 'tale' && this.tale.on && (m.s === 'step' || m.s === 'no')) { this.tale.hear(id, m.s, m.n); return true; }
    if (m.game === 'fire' && m.s === 'step') { this.sing(m.n, id); return true; }
    if (m.game === 'photo' && this.snap && (m.s === 'step' || m.s === 'no')) { if (m.s === 'step') { if (id === this.snap.lead) { this.snap.count = 3.6; this.snap.from = performance.now(); } } else if (id === this.snap.lead) this.leavePhoto(); else this.snap.ids = this.snap.ids.filter((i) => i !== id); return true; }
    if (m.game === 'ball' && m.s === 'no' && this.match) { this.gone(id); return true; } return false;
  }
  /** The visit is over, or the child goes somewhere else. */
  stop() { this.tale.stop(); this.match = null; this.ball = newBall(); this.leavePhoto(); this.song = -1; this.brown = -1; this.hud.hidden = this.fire.hidden = true; this.drawn = ''; this.stick.clear(); this.dark = false; for (const s of this.sparks) s.m.removeFromParent(); this.sparks = []; this.group.removeFromParent(); const g = this.l.play(); if (g) { g.together = null; g.walk.lands.air(); } }

  // ---- football
  private tell() { this.told = 0; const { by: _by, ...b } = this.ball, r = (n: number) => Math.round(n * 1000) / 1000; this.l.send({ k: 'ball', ...b, x: r(b.x), z: r(b.z), vx: r(b.vx), vz: r(b.vz) }); }
  /** The ball as another iPad sees it. */
  heard(m: Extract<Msg, { k: 'ball' }>, id: number) { const { k: _k, ...b } = m, was = this.ball.goal, now: Ball = { ...b, by: id }; if (!newer(now, this.ball)) return; this.ball = now; if (now.goal && !was) this.goal(); }
  /** Somebody new does not know yet where the ball is. */
  hello() { if (this.ball.by === this.l.me()) this.tell(); }
  private goal() { this.rest = 1.8; sfx.whistle(); sfx.cheer(); const p = el('shout', 'Goal!'); this.g.layer.append(p); setTimeout(() => p.remove(), 1500); this.g.folk.me.p.jump(5); this.paint(); }
  /** Moves the one ball. Theo keeps the goal of a child who plays alone, and otherwise he is the referee. */
  football(dt: number, walking: boolean, theo: { x: number; z: number; up: () => void } | null) {
    const b = this.ball, me = this.l.me(), w = this.g.walk, m = this.match, own = () => b.by === me; if (heir(b, this.ids, me)) { b.by = me; b.n++; this.tell(); }
    if (m && m.wait > 0) { const was = Math.ceil(m.wait); m.wait -= dt; if (m.wait <= 0) sfx.whistle(); else if (Math.ceil(m.wait) !== was) sfx.count(4 - Math.ceil(m.wait)); this.paint(); }
    if (b.goal) { if ((this.rest -= dt) < -4 && !own() && Math.min(...this.ids.filter((i) => i !== b.by)) === me) b.by = me; /* that iPad sleeps */ if (this.rest <= 0 && own() && !(m && this.over())) { centre(b, me); this.tell(); } }
    else {
      if (!(m && m.wait > 0)) {
        const d = Math.hypot(b.x - w.x, b.z - w.z); if (d < 0.62 && d > 0.001 && !w.bag.riding && !w.fun.riding) { const p = walking ? 6 : 2; if (Math.hypot(b.vx, b.vz) > 7 || walking || d < 0.4) { kick(b, me, b.x - w.x || 0.01, b.z - w.z, p); sfx.bounce(); this.tell(); } }
        if (theo && own() && b.vx > 0) { const q = Math.hypot(b.x - theo.x, b.z - theo.z); if (q < 0.5) { kick(b, me, -1, (b.z - theo.z) * 1.4, 6); theo.up(); this.tell(); } }
      }
      if (roll(b, dt)) { if (own()) { scored(b, me, !!m); this.tell(); this.goal(); } else { b.vx = b.vz = 0; } }
      this.told += dt; if (own() && this.told > (b.vx || b.vz ? 0.4 : 3)) this.tell();
    }
    if (m && this.over() && this.rest <= 0.4) this.finish(); if (this.match) this.away(dt); return b;
  }
  private over() { return this.ball.a >= GOALS || this.ball.b >= GOALS; }
  /** Theo stands in the goal only when a team needs him. */
  get referee() { const m = this.match; return !!m && m.a.length === m.b.length; }
  /** Somebody who walks far away has stopped playing, and nobody has to press anything. */
  private away(dt: number) { const m = this.match!, w = this.g.walk; m.said = Math.hypot(w.x - PITCH.x, w.z - PITCH.z) > 24 || landAt(w.x, w.z) !== 'town' ? m.said + dt : 0; if (m.said > 3) this.quit(); }
  quit() { this.tale.quit(); if (!this.match) return; this.l.send({ k: 'game', game: 'ball', s: 'no', n: 0 }); this.match = null; this.paint(); }
  private gone(id: number) { const m = this.match; if (!m) return; m.a = m.a.filter((i) => i !== id); m.b = m.b.filter((i) => i !== id); if (m.a.length && m.b.length) return; this.match = null; this.paint(); this.l.show(el('', 'That was a nice match!', 'h1'), el('', 'One team has gone. The ball stays here for you.', 'p'), wide('Back to the town', () => this.l.show(), 'sun')); }
  private finish() {
    const m = this.match!, b = this.ball, secs = Math.min(900, Math.round((performance.now() - m.began) / 1000)); this.match = null; this.paint(); const side = (l: number[], alone: boolean) => names([...l.map((i) => this.name(i)), ...(alone ? ['Theo'] : [])]), rows = el('mates'), odd = m.b.length < m.a.length;
    for (const [l, n, c] of [[side(m.a, false), b.a, '#e2466e'], [side(m.b, odd), b.b, '#2f6fd6']] as const) { const r = el('mate'); r.style.borderColor = c; r.append(el('', l, 'b'), el('num', String(n))); rows.append(r); }
    const said = (words: string) => () => { void keepNote(this.g.player, teamNote(secs)); sfx.giggle(); q.replaceChildren(el('said', words)); }, q = el('asks'); q.append(el('', 'What helped your team?', 'p'), this.pair(wide('We passed the ball', said('A pass says: I trust you.')), wide('We cheered', said('Everybody runs faster when somebody cheers.')), wide('We did not give up', said('That is the hardest one, and the best one.'))));
    this.g.folk.me.a.pose = 'up'; this.g.later(1.6, () => { if (this.g.folk.me.a.pose === 'up') this.g.folk.me.a.pose = 'stand'; });
    this.l.show(el('', 'What a match!', 'h1'), rows, q, this.pair(wide('Back to the town', () => this.l.show()), wide('New teams!', () => this.l.ask('ball'), 'sun'), wide('A picture of all of us', () => this.l.ask('photo', 1), 'violet')));
  }
  private near() { const w = this.g.walk, b = this.ball; return !b.goal && !w.bag.riding && landAt(w.x, w.z) === 'town' && Math.hypot(b.x - w.x, b.z - w.z) < 1.5 && !(this.match && this.match.wait > 0); }
  /** The big button: a pass, a shot, or simply a strong kick. */
  action(): { name: string; f: () => void } | null {
    if (this.tale.on) { const a = this.tale.action(); if (a) return a; }
    if (this.snap) return null; if (this.g.walk.fun.on || !this.near()) return null; const w = this.g.walk, m = this.match, me = this.l.me(), side = !m ? 0 : m.a.includes(me) ? 1 : -1, team = m ? (side > 0 ? m.a : m.b) : [];
    const q = aim(this.ball, w.ry, side, this.l.pals().filter((p) => team.includes(p.id)), this.g.player.mode === 'easy');
    return { name: q.to !== null ? `Pass to ${this.name(q.to)}` : q.goal ? 'Shoot!' : 'Kick it far', f: () => { if (!this.near()) return; kick(this.ball, me, q.dx, q.dz, q.power); sfx.bounce(); this.g.folk.me.p.jump(2.6); this.tell(); } };
  }

  /** Two friends who stand close can shake hands. */
  hands(): { name: string; f: () => void } | null {
    const w = this.g.walk; if (w.sits || w.bag.riding || this.match) return null; const p = this.l.pals().find((q) => q.pose === 'stand' && Math.hypot(q.x - w.x, q.z - w.z) < 1.5); return p ? { name: `Shake hands with ${p.name}`, f: () => { this.l.shake(); this.turn(p); } } : null;
  }
  /** Looks at a friend and gives a hand. */
  turn(p: { x: number; z: number }) { const w = this.g.walk; w.ry = Math.atan2(p.x - w.x, p.z - w.z); this.g.folk.me.a.act('shake'); }

  // ---- the campfire
  /** The seat is the same on every iPad, because the colour of a friend is. */
  sit() { const g = this.g; g.walk.fun.on = { kind: 'sit', t: 0, n: colour(this.l.me()) }; sfx.tune(); }
  place(n: number) { return seat(n); }
  private get sitters() { const on = this.g.walk.fun.on; return [...(on?.kind === 'sit' ? [this.l.me()] : []), ...this.l.pals().filter((p) => p.pose === 'sit' && sits(p.x, p.z)).map((p) => p.id)]; }
  private sing(n: number, id: number) {
    const q = readSong(n); if (!q) return; const mine = id === this.l.me(), here = this.sitters.includes(this.l.me()); const more = q.song === this.song && q.at > this.at; this.song = q.song; this.at = q.at; const keys = TUNES[q.song].keys;
    if (q.at && (more || mine)) { if (!mine && here) note(keys[q.at - 1], VOICES[colour(id)]); this.glow(3); }
    if (q.at === keys.length) { this.sung++; this.words = `You played "${TUNES[q.song].name}" together!`; this.song = -1; this.glow(46); if (here) { sfx.cheer(); this.g.folk.me.p.boing(6); } } else this.words = '';
    this.drawn = '';
  }
  private push(song: number, at: number) { const n = songAt(song, at); this.l.send({ k: 'game', game: 'fire', s: 'step', n }); this.sing(n, this.l.me()); }
  private glow(n: number) { for (let i = 0; i < n && this.sparks.length < 60; i++) { const m = spark() as Mesh, a = Math.random() * 6.28, r = Math.random() * 0.4; m.castShadow = false; this.group.add(m); this.sparks.push({ m, t: -Math.random() * (n > 9 ? 1.6 : 0.3), x: FUN.fire[0] + Math.cos(a) * r, z: FUN.fire[1] + Math.sin(a) * r, v: 0.8 + Math.random() * 1.1 }); } }
  /** A friend made a marshmallow for somebody. */
  treat(m: Extract<Msg, { k: 'treat' }>, id: number) { if (m.who !== this.l.me()) { if (this.fire.hidden) return; this.words = `${this.name(id)} gives ${this.name(m.who)} a marshmallow.`; this.drawn = ''; return; } sfx.munch(); this.glow(6); this.g.folk.me.p.boing(5); this.words = `${this.name(id)} made this marshmallow for you! ${m.brown === 3 ? 'It is perfect.' : m.brown === 4 ? 'Very crunchy, and very kind.' : 'Warm and sweet.'}`; this.drawn = ''; }
  private side() {
    const on = this.g.walk.fun.on, here = on?.kind === 'sit' && this.g.place === 'walk' && !this.snap && !this.tale.on; if (this.dark !== here) { this.dark = here; this.g.walk.lands.air(); } this.fire.hidden = !here || !!document.querySelector('.page'); if (!here) { this.brown = -1; this.stick.clear(); this.drawn = ''; return; }
    const list = this.sitters, me = this.l.me(), who = this.song >= 0 ? turn(this.at, list) : -1, key = [list, this.song, this.at, who, this.brown, this.words].join('|'); if (key === this.drawn) return; this.drawn = key; const others = list.filter((i) => i !== me);
    const keys = el('sing'), q = TUNES[this.song], voice = VOICES[colour(me)], letter = (n: number) => NAMES_[WHITE.indexOf(n)], easy = this.g.player.mode === 'easy'; let line = this.words;
    if (q) {
      const mine = who === me, left = q.keys.slice(this.at, this.at - (this.at % 2) + 2); if (!line) line = mine ? (easy ? 'Your turn! Tap the golden one.' : `Your turn! Play ${left.map(letter).join(', then ')}.`) : `${this.name(who)} plays now. Listen!`;
      for (const n of pads(this.song)) { const b = wide(letter(n), () => { note(n, voice); if (turn(this.at, this.sitters) !== me || this.song < 0) return; if (n === TUNES[this.song].keys[this.at]) this.push(this.song, this.at + 1); else { this.words = easy ? '' : `That was ${letter(n)}. It sounds nice, too. Look at the letters again.`; this.drawn = ''; this.g.folk.me.p.boing(3); } }, `note ${mine && easy && n === q.keys[this.at] ? 'next' : ''}`); b.setAttribute('aria-label', `Note ${letter(n)}${n > 71 ? ' high' : ''}`); keys.append(b); }
    } else if (!line) line = others.length ? 'The fire is warm. What shall we do?' : 'A place by the fire is free for your friends.';
    const tools = el('pair'); if (this.brown >= 0) tools.append(...(this.brown < 4 ? [wide('Turn it', () => { this.brown++; sfx.count(this.brown + 1); this.words = ROAST[this.brown]; this.drawn = ''; })] : []), wide('Eat it', () => { sfx.munch(); this.brown = -1; this.words = 'Mmm! Sticky fingers.'; this.drawn = ''; }), ...(this.brown ? others.map((i) => wide(`For ${this.name(i)}`, () => { this.l.send({ k: 'treat', who: i, brown: this.brown }); this.brown = -1; sfx.dress(); this.words = `You gave it to ${this.name(i)}. That tastes even better.`; this.drawn = ''; }, 'sun')) : []));
    else if (!q) tools.append(wide(this.sung ? 'Another song' : 'Play a song together', () => this.push(this.sung % TUNES.length, 0), 'sun'), wide('Marshmallow', () => { this.brown = 0; this.words = ROAST[0]; this.drawn = ''; sfx.lift(); }));
    else tools.append(wide('Stop the song', () => { this.song = -1; this.words = ''; this.drawn = ''; }));
    const says = el('said', line); this.fire.replaceChildren(says, ...(q && this.brown < 0 ? [keys] : []), tools); this.stick.clear(); if (this.brown >= 0) this.stick.add(stick(this.brown));
  }

  // ---- the picture
  /** Where shall we stand? Only the one who asks chooses. */
  where() { this.l.show(el('', 'Where do we take the picture?', 'h1'), ...PLACES.map((p, i) => wide(p.name, () => this.l.ask('photo', i), 'sun')), wide('Back to the town', () => this.l.show())); }
  view(shot = false) {
    const late = this.tale.view(); if (late) return late;
    if (!this.snap && this.g.walk.fun.on?.kind === 'sit') { const tall = this.g.stage.h > this.g.stage.w; return { x: FUN.fire[0] + (this.g.stage.h < 500 && !tall ? 4 : 0), y: 0.7, z: FUN.fire[1] + (tall ? 0.4 : 1.7), w: tall ? 8 : 13, h: tall ? 12 : 9, pitch: 0.62 }; }
    const s = this.snap; if (!s) return null; const [x, z] = PLACES[s.place % PLACES.length].at, tall = this.g.stage.h > this.g.stage.w; const low = this.g.stage.h < 500; return { x: x + (low && !shot ? 1.7 : 0), y: shot || low ? 0.95 : tall ? 0.2 : -0.1, z, w: Math.max(3.9, s.ids.length * 1.05 + 1.5), h: shot ? 3.5 : 4.6, pitch: 0.13 };
  }
  private pose(s: NonNullable<Together['snap']>) {
    this.leavePhoto(); this.snap = s; const g = this.g, me = this.l.me(), row = el('pair'); g.layer.classList.add('scene', 'posing'); g.folk.me.a.pose = 'wave'; for (const [p, name] of POSE) row.append(wide(name, () => { g.folk.me.a.pose = p; g.folk.me.p.boing(4); sfx.lift(); }));
    const foot = this.pair(wide('Stop', () => { this.l.send({ k: 'game', game: 'photo', s: 'no', n: 0 }); this.leavePhoto(); }), ...(s.lead === me ? [wide('Take the picture!', () => { if (s.count > 0) return; this.l.send({ k: 'game', game: 'photo', s: 'step', n: 0 }); s.count = 3.6; s.from = performance.now(); }, 'sun')] : []));
    s.bar.append(el('said', s.lead === me ? 'Choose how you stand. You press when all are ready!' : `Choose how you stand. ${this.name(s.lead)} takes the picture.`), row, foot); this.ui.append(s.bar); sfx.dress();
  }
  private leavePhoto() { const s = this.snap; if (!s) return; this.snap = null; s.bar.remove(); this.hud.hidden = true; const g = this.l.play(); if (!g) return; g.layer.classList.remove('scene', 'posing'); g.folk.me.a.pose = 'stand'; if (g.place === 'walk') g.frameView(true); }
  private click() {
    const s = this.snap!, g = this.g, all = s.ids.filter((i) => this.ids.includes(i)).map((i) => this.name(i)), c = print(g, this.view(true), names(all), PLACES[s.place].words), lead = s.lead === this.l.me(), place = s.place, src = c.toDataURL('image/jpeg', 0.84), who = g.player; this.leavePhoto(); flash(this.ui);
    void openAlbum(who).then((l) => keepAlbum(who, [...l, { at: Date.now(), words: PLACES[place].words, names: all, src }])).catch(() => { /* the picture is still shown */ });
    this.l.show(el('', 'Smile! What a picture!', 'h1'), c, el('', 'It is in your phone now, under "My pictures".', 'p'), this.pair(wide('Lovely!', () => this.l.show(), 'sun'), ...(lead ? [wide('One more', () => this.l.ask('photo', place))] : [])));
  }

  private paint() {
    const m = this.match, s = this.snap; if (s && s.count > 0) { this.hud.hidden = false; this.hud.replaceChildren(el('go', String(Math.min(3, Math.ceil(s.count))))); return; }
    if (!m || this.g.place !== 'walk') { this.hud.hidden = true; return; } this.hud.hidden = false; if (m.wait > 0) { this.hud.replaceChildren(el('go', String(Math.ceil(m.wait)))); return; }
    const row = (l: number[], n: number, c: string) => { const e = el('', `${l.map((i) => this.name(i)).join(' + ')}${c === '#2f6fd6' && l.length < m.a.length ? ' + Theo' : ''}: ${n}`); e.style.background = c; if (l.includes(this.l.me())) e.classList.add('mine'); return e; }; this.hud.replaceChildren(row(m.a, this.ball.a, '#e2466e'), row(m.b, this.ball.b, '#2f6fd6'));
  }
  tick(dt: number) {
    const g = this.l.play(); if (!g) return; if (g.together !== this) g.together = this; if (this.group.parent !== g.world) g.world.add(this.group); const here = this.ids, m = this.match;
    if (m) for (const i of [...m.a, ...m.b]) if (!here.includes(i)) this.gone(i); if (this.match && g.place !== 'walk') this.away(dt);
    const s = this.snap; if (s) { if (!here.includes(s.lead) || g.place !== 'walk') { this.leavePhoto(); } else { const w = g.walk; g.folk.me.a.walking = false; g.folk.me.p.to(w.x, -0.1, w.z, 0); if (s.count > 0) { const was = Math.ceil(s.count); s.count = 3.6 - (performance.now() - s.from!) / 1000; if (Math.ceil(s.count) !== was && s.count > 0) sfx.count(4 - Math.ceil(s.count)); if (s.count <= 0) this.click(); } } }
    for (const q of [...this.sparks]) { q.t += dt; q.m.visible = q.t > 0; q.m.position.set(q.x + Math.sin(q.t * 3 + q.v * 9) * 0.25 * q.t, 0.6 + q.t * q.v * 1.5, q.z); q.m.scale.setScalar(Math.max(0.01, 1.3 - q.t * 0.42)); if (q.t > 3) { q.m.removeFromParent(); this.sparks.splice(this.sparks.indexOf(q), 1); } }
    this.tale.tick(dt); this.side(); if (this.brown >= 0) { const p = g.folk.me.p.g; this.stick.position.set(p.position.x + Math.sin(p.rotation.y) * 0.3, 0.55, p.position.z + Math.cos(p.rotation.y) * 0.3); this.stick.rotation.y = p.rotation.y; } this.paint();
  }
  /** Only the tests use this. */
  state() { return { ball: this.ball, match: this.match && { a: this.match.a, b: this.match.b, wait: this.match.wait }, song: this.song, at: this.at, sung: this.sung, next: this.song >= 0 ? { who: turn(this.at, this.sitters), key: TUNES[this.song].keys[this.at] } : null, sitters: this.sitters, me: this.l.me(), photo: !!this.snap, tale: this.tale.state(), brown: this.brown }; }
}
