// Shooting an action film outdoors. A fall ends on a big cushion, and then there is simply another take.
import { Group } from 'three';
import type { Play } from './play.ts';
import { pop, sfx } from './sound/sound.ts';
import { drawn } from './three/models.ts';
import { Person } from './three/person.ts';
import { filmSet } from './three/set.ts';
import { el, wide } from './ui.ts';
import type { Walk } from './walk.ts';
import { awake, deed, newTake, play, premiere, SET, TITLES, type Take } from './world/shoot.ts';

const BOSS = [SET[0] - 1.4, SET[1] + 5.6] as const, SAFE = ['Helmet', 'Harness', 'Big cushions'], SILLY = ['Slippers', 'An ice cream', 'A blindfold'];
export class Shoot {
  group = new Group(); private s = filmSet(); private boss = new Person({ skin: '#8a5636', hair: '#1d1512', style: 'bun', form: 'f', top: '#e4603f', legs: '#2d2350', hat: 'cap' }); private take: Take | null = null; private clock = 0; private news = el('fanfare set'); private quiet = 0; private bits: { g: Group; vx: number; vy: number; vz: number }[] = [];
  constructor(private g: Play, private w: Walk) { this.s.g.position.set(SET[0], 0, SET[1]); this.boss.position.set(BOSS[0], -0.1, BOSS[1]); this.group.add(this.s.g, this.boss); this.news.hidden = true; g.layer.append(this.news); }
  get on() { return !!this.take; }
  private tell(words: string) { this.news.textContent = words; this.news.hidden = false; this.quiet = 2.6; }
  private say(words: string, r: [string, () => void][] = [], small = '') { this.w.talk2(this.boss, words, r, 'Kato, stunts', small); }
  action(): { name: string; f: () => void } | null {
    const s = this.take, mode = this.g.player.mode; if (!s) return Math.hypot(BOSS[0] - this.w.x, BOSS[1] - this.w.z) < 2.6 ? { name: 'Talk to Kato', f: () => this.hello() } : null;
    const name = { run: 'Jump!', rope: 'Grab the rope', fly: 'Let go!', hall: 'Go!', door: 'Kick the door', out: 'Run!', end: 'Cut!' }[s.phase];
    return { name, f: () => { const { p } = this.g.folk.me, r = deed(s, this.clock, mode); if (r === 'jump') sfx.lift(); else if (r === 'grab') { sfx.whee(); this.tell('Hold tight! Let go above the cushion.'); } else if (r === 'let') { sfx.bounce(); this.tell('Scene three: the hall of light. Go when the beams sleep!'); } else if (r === 'buzz') { sfx.giggle(); p.boing(6); this.tell(`Bzzz! Take ${s.takes}. Watch: they sleep and wake up again.`); } else if (r === 'go') sfx.count(s.beam + 2); else if (r === 'kick') this.boom(); } };
  }
  private hello() { const p = this.g.t.paths.film; this.say(p.shows ? 'There you are, star! The set is ready. Another action film?' : 'I am Kato, for the stunts. Everything here is planned, soft and tried before. Do you want to play a secret agent?', [['Yes, action!', () => this.ready()], ['How do stunts work?', () => this.say('That roof is only three metres high, and the camera makes it look like thirty. The boom is flour and air. And under every jump lies a cushion. So never try a film trick at home: there the cushion is missing!')]]); }
  /** What does a stunt need? You pack it yourself. */
  private ready(small = 'Choose three.') {
    this.g.bubble.hide(); const got = new Set<string>(), page = el('page world'), sheet = el('sheet'), row = el('pair'), said = el('said', small), all = [SAFE[0], SILLY[0], SAFE[1], SILLY[1], SAFE[2], SILLY[2]]; for (const n of all) { const b = wide(n, () => { if (SILLY.includes(n)) { sfx.giggle(); b.disabled = true; said.textContent = { Slippers: 'On a roof? I would slip!', 'An ice cream': 'After the scene, promised.', 'A blindfold': 'An agent who sees nothing? Better not.' }[n]!; return; } got.add(n); b.classList.add('chosen'); sfx.count(got.size); said.textContent = { Helmet: 'It looks after your head.', Harness: 'A thin rope holds you. Nobody sees it in the film.', 'Big cushions': 'They catch you as softly as a bed.' }[n]!; if (got.size === 3) this.g.later(0.9, () => { page.remove(); this.start(); }); }); row.append(b); }
    sheet.append(el('', 'What do you need for a stunt?', 'h1'), row, said, wide('Later', () => page.remove(), 'sun')); page.append(sheet); this.g.layer.append(page);
  }
  private start() { this.g.bubble.hide(); this.w.free(); this.w.bag.leave(); for (const b of this.bits) b.g.position.set(0, -20, 0); this.s.door.visible = true; this.take = newTake(); sfx.count(1); this.g.later(0.5, () => sfx.count(2)); this.tell('Camera... sound... action! Jump at the yellow line.'); this.w.ry = Math.PI / 2; }
  private boom() { this.s.door.visible = false; pop(); pop(); this.tell('Boom! Only flour and air, but what a picture!'); if (!this.bits.length) for (let i = 0; i < 26; i++) { const b = new Group(); b.add(smoke(i)); this.group.add(b); this.bits.push({ g: b, vx: 0, vy: 0, vz: 0 }); } this.bits.forEach((b, i) => { b.g.position.set(SET[0] + 54.4, 1.2 + (i % 4) * 0.5, SET[1] + (i % 5) * 0.4 - 0.8); b.g.scale.setScalar(1); b.vx = (i % 7) - 4.4; b.vy = 2 + (i * 1.7) % 5; b.vz = ((i * 2.3) % 5) - 2.2; }); }
  view() { const s = this.take!; return { x: SET[0] + s.x + 2.4, y: 2.9, z: SET[1], w: 19, h: 11.6, pitch: 0.15 }; }
  carry(dt: number) {
    const s = this.take; if (!s) return false; const { w } = this, { a, p } = this.g.folk.me, r = play(s, dt); if (r === 'soft') { sfx.bounce(); this.tell(`Cut! What a soft landing. Take ${s.takes}: jump at the yellow line.`); } if (r === 'done') { this.end(s.takes); return true; }
    const runs = s.wait <= 0 && (s.phase === 'run' || s.phase === 'out' || (s.phase === 'hall' && s.x < (s.beam < 3 ? 99 : 60) && Math.abs(this.was - s.x) > 0.001)); this.was = s.x; w.x = SET[0] + s.x; w.z = SET[1]; w.ry = Math.PI / 2; a.walking = runs && !s.air; a.pose = s.phase === 'fly' ? 'up' : s.phase === 'rope' ? 'hold' : 'stand'; p.rx = 0; p.to(w.x, s.y - 0.1, w.z, s.phase === 'rope' ? 0.4 : Math.PI / 2, true); this.s.rail.position.x = s.x + 1; return true;
  }
  private was = 0;
  private end(takes: number) {
    const { g, w } = this; this.off(); [w.x, w.z] = [BOSS[0] + 1.6, BOSS[1] + 0.6]; sfx.cheer(); const page = el('page world'), sheet = el('sheet'), row = el('pair'); for (const n of TITLES) row.append(wide(n, () => { page.remove(); this.poster(n, takes); })); sheet.append(el('', 'Cut! That was it!', 'h1'), el('', `${takes === 1 ? 'Everything in one take! Kato takes off the cap.' : `${takes} takes. Real films often need more than twenty.`} What is our film called?`, 'p'), row); page.append(sheet); g.layer.append(page);
  }
  private poster(title: string, takes: number) {
    const { g } = this, pay = premiere(g.t), page = el('page world'), sheet = el('sheet'), art = el('poster_'), o = new Group(), a = new Person({ ...g.careers.dressed(), shades: true }); a.pose = 'up'; for (let i = 0; i < 30; i++) a.tick(0.05); o.add(a); art.append(g.stage.thumb(o, '#26306a', 380), el('', title, 'b'), el('', `with ${g.player.name}`, 'i')); g.money(true); g.keep(true);
    sheet.append(art, el('', `The cinema is full! ${takes > 3 ? 'And in the end they show all the funny takes.' : ''} 8 new fans, and ${pay} coins from the tickets.`, 'p'), wide('What an evening!', () => page.remove(), 'sun')); page.append(sheet); g.layer.append(page); sfx.cheer();
  }
  private off() { this.take = null; this.news.hidden = true; const { a, p } = this.g.folk.me; a.pose = 'stand'; a.walking = false; p.rx = 0; }
  tick(dt: number, here: boolean) {
    this.clock += dt; if (this.quiet > 0 && (this.quiet -= dt) <= 0) this.news.hidden = true; const { w } = this; this.group.visible = Math.abs(w.x - SET[0] - 28) < 75; if (!this.group.visible) return; const d = Math.hypot(BOSS[0] - w.x, BOSS[1] - w.z); this.boss.rotation.y = here && d < 4 && !this.take ? Math.atan2(w.x - BOSS[0], w.z - BOSS[1]) : 0.9; this.boss.tick(dt); this.s.beams.forEach((b, i) => { b.visible = awake(i, this.clock, this.g.player.mode); });
    for (const b of this.bits) { if (b.g.position.y < -10) continue; b.vy -= 5 * dt; b.g.position.x += b.vx * dt; b.g.position.y += b.vy * dt; b.g.position.z += b.vz * dt; b.g.scale.multiplyScalar(1 + dt * 0.5); if (b.g.position.y < -1.5) b.g.position.y = -20; }
  }
  leave() { if (this.take) this.off(); this.news.hidden = true; }
  where() { const s = this.take; return s ? { phase: s.phase, sx: s.x, sy: s.y, takes: s.takes, asleep: s.beam < 3 && !awake(s.beam, this.clock + 0.25, this.g.player.mode) && !awake(s.beam, this.clock, this.g.player.mode) } : { phase: '' }; }
}
const smoke = (i: number) => drawn(`flour${i % 3}`, (k) => { for (let n = 0; n < 4; n++) k.ball(Math.cos(n * 2.1) * 0.2, Math.sin(n * 2.1) * 0.2, (n % 2) * 0.16, 0.24 - n * 0.02, ['#fff4e0', '#ffe2b0', '#ffc9a0'][i % 3]); });
