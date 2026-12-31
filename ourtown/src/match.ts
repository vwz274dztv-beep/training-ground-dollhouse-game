// The football match on the big pitch: draws both teams, the ball and the cup, and brings the buttons. The rules are in world/match.ts.
import type { Group, Mesh } from 'three';
import { Paper } from './paper.ts';
import { pitch } from './careers.ts';
import { Puppet, type Play } from './play.ts';
import { sfx } from './sound/sound.ts';
import { item } from './three/models.ts';
import { Person, type Dress } from './three/person.ts';
import { cup, podium } from './three/worlds.ts';
import { button, el, ICON } from './ui.ts';
import type { Walk } from './walk.ts';
import { can, dive, dribble, kickOff, pass, ROUNDS, shoot, start, tick, type Event, type Match, type Me } from './world/match.ts';
import { CLUB_IDS, CLUBS, GOLD, league, type ClubId } from './world/pro.ts';
import { against, shirt, type StripCut } from './world/strip.ts';
import { FIELD, STAD } from './world/streets.ts';

export interface Result { us: number; them: number; mine: number; assists: number; saves: number }
const BODY: Dress[] = [{ skin: '#e0a272', hair: '#2d1b3d', style: 'short', top: '#ffffff' }, { skin: '#8a5636', hair: '#2d1b3d', style: 'locs', top: '#ffffff' }, { skin: '#f0c39a', hair: '#c25b2d', style: 'pony', form: 'f', top: '#ffffff' }, { skin: '#643a24', hair: '#1d1512', style: 'fade', top: '#ffffff' }], NAMES = ['Runa', 'Tarek'];
const CUT: Record<ClubId, StripCut> = { tide: 'zigzag', fox: 'sash', polar: 'halves' };
const PIC = {
  shoot: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="31" cy="17" r="11" fill="#fff" stroke="currentColor" stroke-width="3.5"/><path d="M31 11l5 4-2 6h-6l-2-6z" fill="currentColor"/><path d="M5 43l13-13M5 31l8-8M17 43l8-8" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" fill="none"/></svg>',
  pass: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="35" r="5" fill="currentColor"/><path d="M16 29C21 17 29 14 40 16M32 8l9 8-9 8"/></svg>',
  dribble: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 38c10 0 5-14 14-14s4 13 13 13 6-16 6-25M31 18l7-8 6 9"/></svg>',
  save: '<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 25V12a3 3 0 016 0v9-13a3 3 0 016 0v13-11a3 3 0 016 0v12-7a3 3 0 016 0v14c0 9-5 14-12 14-6 0-9-3-13-11-2-4-4-6-3-8s4-1 4 0z" fill="#fff"/></svg>',
};

export class Football {
  on = false; cheer = 0; private m: Match | null = null; private me: Me = { x: 0, z: 0, ry: 0 }; private who: Puppet[] = []; private worn = ''; private guest: ClubId = 'fox';
  private ball = new Puppet(item('ball')); private stage = podium(); private prize: Mesh | null = null; private party = 0; private paper: Paper | null = null; private gold = false;
  private board = el('match-board'); private keys = el('kicks'); private out!: HTMLButtonElement; private shown = ''; private said = '';
  constructor(private g: Play, private w: Walk, private land: Group, private end: (r: Result) => void) { this.stage.position.set(FIELD.x, 0, FIELD.z); this.stage.visible = false; this.ball.size = this.ball.want = 1.25; land.add(this.ball.g, this.stage); this.teams(); this.line(); }

  /** Friends wear your shirt with their own number. The guests change if they would look like you. */
  private teams() {
    const s = shirt(this.g.t.strip), key = JSON.stringify([s, this.guest]); if (key === this.worn) return; this.worn = key; const [a, b] = against(s.top, CLUBS[this.guest].colour), n = this.g.t.strip.num;
    const them = (i: number, num: number): Dress => ({ ...BODY[i], top: a, legs: b, low: 'shorts', strip: { cut: CUT[this.guest], c2: b, num } }), us = (i: number, num: number): Dress => ({ ...BODY[i], top: s.top, legs: s.legs, low: 'shorts', strip: { ...s.strip, num: num === n ? num + 1 : num } });
    const all: Dress[] = [{ ...them(0, 1), skin: '#c98a5b', top: '#e2ff5d', legs: '#2d2350', strip: { cut: 'plain', c2: '#2d2350', num: 1 }, hat: 'cap' }, them(0, 4), them(1, 9), us(2, 11), us(3, 5)];
    for (const p of this.who) { p.g.removeFromParent(); p.g.traverse((o) => { (o as Mesh).geometry?.dispose(); }); }
    this.who = all.map((d) => { const p = new Puppet(new Person(d)); this.land.add(p.g); return p; });
  }
  /** Between matches they stand around and train a little. */
  private line() { const at: [number, number, number][] = [[11.7, 0, -1], [4, -2, -1], [6.6, 2, -1], [-6, -4, 1], [-5, 4, 1]]; this.who.forEach((p, i) => { p.to(FIELD.x + at[i][0], -0.1, FIELD.z + at[i][1], (at[i][2] * Math.PI) / 2, true); (p.g as Person).pose = 'stand'; (p.g as Person).walking = false; }); this.ball.to(FIELD.x, -0.1, FIELD.z, 0, true); }

  // ---- from the first whistle to the last
  begin() {
    const t = this.g.t, l = CLUB_IDS.filter((c) => c !== t.pro.club); this.guest = l[t.pro.games % l.length]; this.teams(); this.stop(); this.on = pitch.on = true; this.g.dress(); this.m = kickOff(this.g.player.mode, league(t)); this.place(); this.shown = this.said = '';
    this.out = button(ICON.close, 'Stop the match', () => { this.stop(); [this.w.x, this.w.z] = STAD.gate as unknown as [number, number]; this.w.arrive(); this.w.think('Enough for today. The pitch waits for me.'); }, 'leave'); this.g.layer.classList.add('match'); this.g.layer.append(this.board, this.keys, this.out); this.paint(); sfx.whistle(); sfx.cheer(); this.shout('Kick-off!');
  }
  stop() {
    const was = this.on; this.on = pitch.on = false; this.m = null; this.party = 0; this.cheer = 0; this.stage.visible = false; this.prize?.removeFromParent(); this.prize = null; this.paper?.end(); this.paper = null;
    this.board.remove(); this.keys.remove(); this.out?.remove(); this.g.layer.classList.remove('match'); if (was) { const { a, p } = this.g.folk.me; a.pose = 'stand'; a.rotation.z = 0; p.want = 1; this.g.dress(); this.g.folk.me.a.rotation.z = 0; this.line(); }
  }
  private place() { const s = this.me = start(this.m!); this.w.x = FIELD.x + s.x; this.w.z = FIELD.z + s.z; this.w.ry = s.ry; this.w.arrive(); const { a, p } = this.g.folk.me; a.pose = 'stand'; a.rotation.z = 0; p.to(this.w.x, -0.1, this.w.z, s.ry, true); }
  private shout(s: string) { document.querySelector('.shout')?.remove(); const e = el('shout', s); this.g.layer.append(e); setTimeout(() => e.remove(), 1300); }

  // ---- the board and the buttons
  /** A finger may already be on the other side of the glass to run, so the buttons listen to the touch itself. */
  private key(pic: string, name: string, f: () => boolean, cls: string) {
    const b = button(pic, name, () => {}, `kick ${cls}`), hit = () => { if (f()) { this.paint(); } }; b.append(el('', name, 'span')); b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); hit(); }); b.addEventListener('click', (e) => { if (!e.detail) hit(); }); return b;
  }
  private paint() {
    const m = this.m; if (!m) return; const c = can(m), friend = m.has >= 0 ? NAMES[m.has] : '', what = m.side === 'us' ? (friend ? `${friend} has the ball` : m.round >= ROUNDS ? 'Extra time: attack!' : `Attack ${m.round + 1} of ${ROUNDS}`) : 'You are the keeper';
    const text = `${m.us}:${m.them}|${what}`; if (text !== this.said) { this.said = text; const score = el('score'); score.append(el('', 'We', 'span'), el('', `${m.us} : ${m.them}`, 'b'), el('', CLUBS[this.guest].name, 'span')); this.board.replaceChildren(score, el('small', what)); }
    const set = this.party ? 'none' : m.side === 'us' ? (friend ? 'friend' : 'ball') : 'goal'; if (set !== this.shown) {
      this.shown = set; const me = () => this.me, { a, p } = this.g.folk.me, strike = () => { if (!shoot(m, me())) return false; this.ball.jump(2.6); if (m.shooter < 0) p.boing(6); else this.who[3 + m.shooter].boing(6); sfx.bounce(); return true; }, give = () => { if (!pass(m, me())) return false; this.ball.jump(1.6); if (m.to >= 0) p.boing(4); sfx.land(); return true; };
      this.keys.replaceChildren(...(set === 'ball' ? [this.key(PIC.pass, 'Pass', give, 'blue'), this.key(PIC.dribble, 'Dribble', () => { if (!dribble(m)) return false; p.jump(2.4); sfx.whee(); return true; }, 'green'), this.key(PIC.shoot, 'Shoot!', strike, 'sun')]
        : set === 'friend' ? [this.key(PIC.pass, 'Back to me', give, 'blue'), this.key(PIC.shoot, `Shoot, ${friend}!`, strike, 'sun')] : set === 'goal' ? [this.key(PIC.save, 'Save!', () => { if (!dive(m)) return false; a.pose = 'up'; p.jump(2.6); sfx.lift(); return true; }, 'sun')] : []));
    }
    for (const b of this.keys.querySelectorAll('button')) { const n = b.className; b.classList.toggle('rest', !(n.includes('blue') ? c.pass : n.includes('green') ? c.dribble : m.side === 'us' ? c.shoot : c.save)); }
  }

  // ---- what the feet and the camera need to know
  get speed() { return this.party || !this.m || this.m.state === 'rest' || this.m.state === 'end' ? 0 : this.m.dash > 0 ? 1.85 : this.m.side === 'them' ? 0.72 : 1; }
  view() {
    if (this.party) return { x: FIELD.x, y: 1.35, z: FIELD.z, w: 8, h: 5.4, pitch: 0.5 }; // high enough to look over the gate
    const m = this.m!, x = m.side === 'them' ? -5.4 : Math.max(-5.6, Math.min(5.8, (m.has < 0 ? this.me.x : m.x) + 2)); return { x: FIELD.x + x, y: 0.6, z: FIELD.z - 0.2, w: 18, h: 11, pitch: 0.66 };
  }
  private hear(e: Event) {
    const { a, p } = this.g.folk.me, m = this.m!, glad = (s: string) => { this.shout(s); this.cheer = 2.6; sfx.whistle(); sfx.cheer(); a.pose = 'up'; p.jump(6); };
    if (e === 'goal') glad('Goal!'); else if (e === 'assist') glad(`${NAMES[m.shooter]} scores!`); else if (e === 'mate') glad('Goal for us!');
    else if (e === 'saved') { this.who[0].jump(3.4); (this.who[0].g as Person).pose = 'up'; sfx.drip(); this.shout('Saved!'); } else if (e === 'lost') { sfx.drip(); this.shout('They have the ball'); } else if (e === 'beat') { sfx.giggle(); this.shout('Past them!'); } else if (e === 'got') sfx.land();
    else if (e === 'off') sfx.bounce(); else if (e === 'caught') { glad('What a save!'); a.pose = 'hold'; } else if (e === 'wide') { sfx.giggle(); this.shout('Wide!'); } else if (e === 'theirs') { sfx.drip(); this.shout('They score'); }
    else if (e === 'turn') { (this.who[0].g as Person).pose = 'stand'; this.place(); sfx.whistle(); if (m.side === 'them') this.shout('Into the goal!'); this.snap = true; } else if (e === 'over') this.close();
  }
  private snap = false;
  private close() {
    const m = this.m!, r: Result = { us: m.us, them: m.them, mine: m.mine, assists: m.assists, saves: m.saves }; sfx.whistle(); if (m.us <= m.them) { this.stop(); this.end(r); return; }
    // Up onto the podium. This is the moment to remember.
    this.party = 5.2; this.gold = !this.g.visiting && (this.g.t.pro.wins + 1) % GOLD === 0; this.stage.visible = true; this.prize = cup(this.gold); this.land.add(this.prize); this.cheer = 6; this.shout(this.gold ? 'The golden cup!' : 'The cup is yours!'); sfx.cheer(); sfx.tune(); this.paint(); this.ball.g.visible = false;
    this.paper = new Paper(this.land, FIELD.x, FIELD.z);
  }
  private feast(dt: number) {
    const { a, p } = this.g.folk.me, { x, z } = FIELD; this.w.x = x; this.w.z = z; this.w.ry = 0; a.pose = 'up'; a.walking = false; a.rotation.z = 0; p.to(x, 0.48, z, 0); const h = Math.sin(this.party * 5) * 0.05; this.prize!.position.set(x, p.g.position.y + 1.98 + h, z + 0.05); this.prize!.rotation.y += dt * 1.4;
    [[-1.15, 0.24, 0.1], [1.15, 0.24, 0.1]].forEach(([dx, y, dz], i) => { const b = this.who[3 + i]; (b.g as Person).pose = 'up'; (b.g as Person).walking = false; b.to(x + dx, y, z + dz, 0); }); [[6, -3], [7, -2], [8, -3]].forEach(([dx, dz], i) => { const b = this.who[i]; (b.g as Person).walking = false; (b.g as Person).pose = 'stand'; b.to(x + dx, -0.1, z + dz, -0.6); });
    this.paper!.tick(dt);
    if ((this.party -= dt) <= 0) { const m = this.m!, r = { us: m.us, them: m.them, mine: m.mine, assists: m.assists, saves: m.saves }; this.ball.g.visible = true; this.stop(); this.end(r); }
  }
  tick(dt: number, here: boolean) {
    this.cheer = Math.max(0, this.cheer - dt); const m = this.m, { x, z } = FIELD, { a, p } = this.g.folk.me;
    if (m && here && this.party) this.feast(dt);
    else if (m && here && !document.querySelector('.page')) {
      this.me.x = this.w.x - x; this.me.z = this.w.z - z; this.me.ry = this.w.ry; if (m.side === 'them') this.me.ry = this.w.ry = Math.PI / 2;
      for (const e of tick(m, this.me, Math.min(dt, 0.05))) { this.hear(e); if (!this.on || this.party) break; }
      if (this.on && !this.party) {
        this.w.x = x + this.me.x; this.w.z = z + this.me.z; const lean = m.side === 'them' && m.dive > 0 ? Math.sign((m.state === 'shot' ? m.aim : m.z) - this.me.z || 1) * 1.15 : 0; a.rotation.z += (lean - a.rotation.z) * Math.min(1, dt * 14); if (m.side === 'them' && m.dive <= 0 && m.state !== 'rest' && a.pose === 'up') a.pose = 'stand'; if (m.side === 'them' && !a.walking && m.state !== 'rest' && m.dive <= 0) a.pose = 'hold';
        const them = [m.backs[0], m.backs[1]], show = (i: number, X: number, Z: number, ry: number, down = 0) => { const q = this.who[i], b = q.g as Person, go = Math.hypot(q.x - x - X, q.z - z - Z) > 0.006; b.walking = go && down <= 0 && m.state !== 'rest'; b.pose = down > 0 ? 'sit' : i > 2 && this.cheer ? 'up' : i === 0 && m.state === 'rest' ? b.pose : 'stand'; q.to(x + X, -0.1, z + Z, ry, this.snap); };
        show(0, m.side === 'us' ? 11.75 : 11, m.side === 'us' ? m.kz : 0, -Math.PI / 2); them.forEach((b, i) => show(1 + i, b.x, b.z, m.side === 'us' ? Math.atan2(m.x - b.x, m.z - b.z) : -Math.PI / 2, b.down)); m.mates.forEach((b, i) => show(3 + i, b.x, b.z, m.side === 'us' ? Math.PI / 2 : Math.atan2(m.x - b.x, m.z - b.z)));
        this.ball.to(x + m.x, -0.1, z + m.z, 0, this.snap || m.state !== 'run'); this.ball.g.rotation.z -= dt * (m.state === 'shot' || m.state === 'pass' || a.walking ? 9 : 0); this.snap = false; this.paint();
      }
    }
    for (const q of this.who) { q.tick(dt); (q.g as Person).tick(dt); } this.ball.tick(dt); void p;
  }
  /** Only the tests use these: straight to the last round, because a slow computer needs long for a whole match. */
  late() { this.m!.round = ROUNDS - 1; }
  where() { const m = this.m!; return { x: m.x, z: m.z, kz: m.kz, aim: m.aim, state: this.party ? 'cup' : m.state, side: m.side, round: m.round, has: m.has, us: m.us, them: m.them, mine: m.mine, assists: m.assists, saves: m.saves, shirt: this.g.folk.me.a.children.length > 0 && pitch.on, back: Math.min(...m.backs.map((b) => (b.down > 0 ? 9 : Math.hypot(b.x - m.x, b.z - m.z)))) }; }
}
