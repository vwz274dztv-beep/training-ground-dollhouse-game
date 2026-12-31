// One football match: attack with passes, dribbling and shots, then stand in the goal yourself. The middle of the pitch is 0, 0. No drawing here.
import type { Mode } from './bakery.ts';

export const ROUNDS = 5, EXTRA = 2, HALF = 12.4, SIDE = 6.4, MOUTH = 1.4, LINE = HALF - 0.65;
export interface Body { x: number; z: number; down: number }
/** Where the child stands and looks. */
export interface Me { x: number; z: number; ry: number }
export type Event = 'goal' | 'assist' | 'mate' | 'saved' | 'lost' | 'wide' | 'caught' | 'theirs' | 'off' | 'beat' | 'got' | 'over' | 'turn';
export interface Match {
  mode: Mode; up: number; round: number; side: 'us' | 'them'; state: 'run' | 'pass' | 'shot' | 'rest' | 'end';
  x: number; z: number; vx: number; vz: number; /** Who has the ball: -1 is you, or a number of the team that attacks. */ has: number; to: number; fly: number; aim: number; kz: number; rest: number; held: number;
  mates: Body[]; backs: Body[]; us: number; them: number; mine: number; assists: number; saves: number; fed: boolean; shooter: number;
  /** A quick trick past somebody, or a dive in the goal, and the breath after it. */
  dash: number; cool: number; dive: number; plan: number; passes: number; r: () => number;
}
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v)), body = (x: number, z: number): Body => ({ x, z, down: 0 });
export function kickOff(mode: Mode, up: number, r: () => number = Math.random): Match {
  const m: Match = { mode, up, round: 0, side: 'us', state: 'run', x: 0, z: 0, vx: 0, vz: 0, has: -1, to: -1, fly: 0, aim: 0, kz: 0, rest: 0, held: 0, mates: [body(0, 0), body(0, 0)], backs: [body(0, 0), body(0, 0)], us: 0, them: 0, mine: 0, assists: 0, saves: 0, fed: false, shooter: -1, dash: 0, cool: 0, dive: 0, plan: 0, passes: 0, r };
  line(m); return m;
}
/** Where the child starts in this turn. */
export const start = (m: Match): Me => (m.side === 'us' ? { x: -8.4, z: 0, ry: Math.PI / 2 } : { x: -LINE, z: 0, ry: Math.PI / 2 });
function line(m: Match) {
  const r = m.r; Object.assign(m, { state: 'run', vx: 0, vz: 0, held: 0, dash: 0, cool: 0, dive: 0, fed: false, shooter: -1, kz: 0, fly: 0 });
  if (m.side === 'us') { m.has = -1; m.x = -7.9; m.z = 0; m.mates = [body(-6, -3.8), body(-6, 3.8)]; m.backs = [body(0.5 + r() * 2, (r() - 0.5) * 3), body(5.4 + r(), (r() - 0.5) * 4)]; }
  else { m.has = r() < 0.5 ? 0 : 1; m.backs = [body(1, -3 + r()), body(1, 3 - r())]; m.mates = [body(-3.5, -2.4), body(-4.5, 2.4)]; const b = m.backs[m.has]; m.x = b.x - 0.5; m.z = b.z; m.plan = 0.9 + r() * 0.8; m.passes = m.mode === 'easy' ? (r() < 0.4 ? 1 : 0) : 1 + Math.floor(r() * 2); }
}
const ease = (m: Match) => m.mode === 'easy', keep = (m: Match) => (ease(m) ? 1 : 1.6) + m.up * 0.05, chase = (m: Match) => (ease(m) ? 1.3 : 2.3) + m.up * 0.03;
/** One step of a body towards a place. */
function go(b: Body, x: number, z: number, v: number, dt: number) { if (b.down > 0) return; const d = Math.hypot(x - b.x, z - b.z), s = Math.min(d, v * dt); if (d > 0.01) { b.x += ((x - b.x) / d) * s; b.z += ((z - b.z) / d) * s; } b.z = clamp(b.z, -SIDE + 0.3, SIDE - 0.3); }
function fly(m: Match, x: number, z: number, v: number) { const d = Math.hypot(x - m.x, z - m.z) || 1; m.vx = ((x - m.x) / d) * v; m.vz = ((z - m.z) / d) * v; m.fly = d / v; }

// ---- what the child can do
export const can = (m: Match) => ({ shoot: m.side === 'us' && m.state === 'run', pass: m.side === 'us' && m.state === 'run', dribble: m.side === 'us' && m.state === 'run' && m.has < 0 && m.cool <= 0, save: m.side === 'them' && m.cool <= 0 && m.state !== 'rest' && m.state !== 'end' });
export function shoot(m: Match, me: Me) {
  if (!can(m).shoot) return false; const s = Math.sin(me.ry), c = Math.cos(me.ry), dx = Math.max(0.6, HALF - m.x), open = Math.abs(m.kz) < 0.15 ? m.z >= 0 : m.kz < 0, away = (open ? 1.15 : -1.15) * (m.has < 0 || ease(m) ? 1 : 0.35 + m.r() * 0.65);
  // With the keeper in the middle the near corner is open: the way to the far one goes past the hands.
  // You look at a corner and hit it. Who looks somewhere else gets a little help.
  let z = m.has < 0 && s > 0.35 && Math.abs(c) > 0.12 ? m.z + (c / s) * dx : away; if (m.has < 0 && Math.abs(z - m.kz) < 0.5) z = m.kz + (z >= m.kz ? 1 : -1) * 0.95;
  m.aim = clamp(z, -1.25, 1.25); m.shooter = m.has; m.state = 'shot'; m.held = 0; fly(m, HALF + 0.3, m.aim, 13); return true;
}
/** To the friend you look at. When a friend has the ball, it comes back to you. */
export function pass(m: Match, me: Me) {
  if (!can(m).pass) return false;
  if (m.has >= 0) { m.fed = false; m.to = -1; fly(m, me.x + 0.9, me.z, 11); }
  else { const score = (b: Body) => { const d = Math.hypot(b.x - me.x, b.z - me.z) || 1; return ((b.x - me.x) * Math.sin(me.ry) + (b.z - me.z) * Math.cos(me.ry)) / d + (b.x - me.x) * 0.05; }; m.to = score(m.mates[0]) >= score(m.mates[1]) ? 0 : 1; const b = m.mates[m.to]; m.fed = true; fly(m, b.x + 1.3, b.z, 11); }
  m.state = 'pass'; m.held = 0; return true;
}
export function dribble(m: Match) { if (!can(m).dribble) return false; m.dash = 0.55; m.cool = 1.5; return true; }
/** Throws yourself towards the ball. Too early, and you lie there for a moment. */
export function dive(m: Match) { if (!can(m).save) return false; m.dive = 0.5; m.cool = 0.95; return true; }

function done(m: Match, ...e: Event[]) { m.state = 'rest'; m.rest = 1.6; return e; }
function next(m: Match): Event[] {
  if (m.side === 'us') m.side = 'them'; else { m.side = 'us'; m.round++; if (m.round >= ROUNDS && (m.us !== m.them || m.round >= ROUNDS + EXTRA)) { m.state = 'end'; return ['over']; } }
  line(m); return ['turn'];
}
function goal(m: Match): Event[] { m.us++; if (m.shooter < 0) { m.mine++; return done(m, 'goal'); } if (m.fed) { m.assists++; return done(m, 'assist'); } return done(m, 'mate'); }

/** The next moment. It may move the child, too: in the goal you stay on your line, and a dive carries you. */
export function tick(m: Match, me: Me, dt: number): Event[] {
  m.dash = Math.max(0, m.dash - dt); m.cool = Math.max(0, m.cool - dt); m.dive = Math.max(0, m.dive - dt); for (const b of [...m.mates, ...m.backs]) b.down = Math.max(0, b.down - dt);
  if (m.state === 'end') return []; me.z = clamp(me.z, -SIDE + 0.3, SIDE - 0.3); me.x = clamp(me.x, -HALF + 0.4, HALF - 0.3);
  if (m.state === 'rest') { m.x += m.vx * dt; m.z += m.vz * dt; const f = Math.exp(-2.5 * dt); m.vx *= f; m.vz *= f; if (Math.abs(m.x) > HALF) { m.x = clamp(m.x, -HALF - 0.8, HALF + 0.8); m.vx = 0; } return (m.rest -= dt) <= 0 ? next(m) : []; }
  return m.side === 'us' ? attack(m, me, dt) : defend(m, me, dt);
}
function attack(m: Match, me: Me, dt: number): Event[] {
  const e: Event[] = [], holder: { x: number; z: number } = m.has < 0 ? me : m.mates[m.has];
  m.mates.forEach((b, i) => { const s = i ? 1 : -1; if (m.state === 'pass' && m.to === i) go(b, m.x + m.vx * m.fly, m.z + m.vz * m.fly, 5.4, dt); else if (m.has === i && m.state === 'run') go(b, 9.4, s * 1.6, 3, dt); else go(b, clamp(holder.x + 2.4, -6, 8.4), s * 3.6, 4.2, dt); });
  // One of them goes for the ball, the other one closes the way to the goal.
  const near = Math.hypot(m.backs[0].x - m.x, m.backs[0].z - m.z) <= Math.hypot(m.backs[1].x - m.x, m.backs[1].z - m.z) ? 0 : 1;
  m.backs.forEach((b, i) => { const d = Math.hypot(b.x - m.x, b.z - m.z); if (i === near) { if (d < (ease(m) ? 5 : 8) + Math.max(0, m.held - 5)) go(b, m.x, m.z, chase(m), dt); } else go(b, clamp(m.x + 4, 3, 9.6), m.z * 0.5, chase(m) * 0.8, dt); });
  // Even a good keeper needs a moment to see where a shot goes. From far away there is time enough.
  const shot = m.state === 'shot', kv = shot ? ((m.held += dt) < (ease(m) ? 0.34 : 0.22) ? 0 : keep(m) * 1.4) : keep(m); m.kz += clamp(clamp(shot ? m.aim : m.z, -1.15, 1.15) - m.kz, -kv * dt, kv * dt);
  if (m.state === 'run') {
    m.held += dt; if (m.has < 0) { m.x = me.x + Math.sin(me.ry) * 0.5; m.z = me.z + Math.cos(me.ry) * 0.5; } else { const b = m.mates[m.has]; m.x = b.x + 0.5; m.z = b.z; }
    for (const b of m.backs) { if (b.down > 0) continue; const d = Math.hypot(b.x - m.x, b.z - m.z); if (m.dash > 0 && d < 1.7) { b.down = 1.5; e.push('beat'); } else if (d < 0.5 && m.dash <= 0 && (m.has < 0 || m.held > 0.7)) { m.vx = -5; m.vz = 0; return done(m, ...e, 'lost'); } }
    if (Math.hypot(LINE - m.x, m.kz - m.z) < 0.5 && m.dash <= 0) { m.vx = -4; m.vz = 0; return done(m, ...e, 'saved'); }
    if (m.x > HALF - 0.1 && Math.abs(m.z) < MOUTH + 0.1) { m.shooter = m.has; return [...e, ...goal(m)]; }
    if (m.has >= 0 && (m.mates[m.has].x > 8.6 || m.held > 4)) shoot(m, me);
  } else if (m.state === 'pass') {
    m.x += m.vx * dt; m.z += m.vz * dt; m.fly -= dt; const to = m.to < 0 ? me : m.mates[m.to];
    for (const b of m.backs) if (b.down <= 0 && m.held + dt > 0 && Math.hypot(b.x - m.x, b.z - m.z) < (ease(m) ? 0.25 : 0.42)) { m.vx = -3; m.vz = 0; return done(m, 'lost'); }
    if (Math.hypot(to.x - m.x, to.z - m.z) < 0.6 || m.fly < -0.25) { m.has = m.to; m.state = 'run'; m.held = 0; e.push('got'); }
  } else {
    m.x += m.vx * dt; m.z += m.vz * dt;
    if (m.x > LINE - 0.15 && m.x < LINE + 0.5 && Math.abs(m.z - m.kz) < (ease(m) ? 0.42 : 0.5)) { m.vx = -5; m.vz = (m.z - m.kz) * 7; return done(m, 'saved'); }
    if (m.x > HALF + 0.2) { m.vx = m.vz = 0; return goal(m); }
  }
  return e;
}
function defend(m: Match, me: Me, dt: number): Event[] {
  me.x = -LINE; if (m.dive > 0) me.z += clamp((m.state === 'shot' ? m.aim : m.z) - me.z, -(ease(m) ? 4 : 3.4) * dt, (ease(m) ? 4 : 3.4) * dt); me.z = clamp(me.z, -1.7, 1.7);
  m.backs.forEach((b, i) => { if (m.state === 'pass' && m.to === i) go(b, m.x + m.vx * m.fly, m.z + m.vz * m.fly, 5, dt); else go(b, -4.6 + (m.has === i ? 0 : 0.8), (i ? 1 : -1) * (m.has === i ? 1.5 : 2.8), m.state === 'shot' ? 0 : 3.1, dt); });
  m.mates.forEach((b, i) => go(b, clamp(m.x + 1.6 + i, -6, 4), (i ? 1 : -1) * 4.2, 2.4, dt));
  if (m.state === 'run') {
    const b = m.backs[m.has]; m.x = b.x - 0.5; m.z = b.z; m.held += dt; if (m.held < m.plan) return [];
    if (m.passes > 0) { m.passes--; m.to = 1 - m.has; const o = m.backs[m.to]; m.state = 'pass'; m.held = 0; m.plan = 0.55 + m.r() * 0.5; fly(m, o.x - 0.9, o.z, 9); return []; }
    if (b.x > -3.6) return []; const wide = m.r() < (ease(m) ? 0.2 : 0.12), s = m.r() < 0.5 ? -1 : 1; m.aim = wide ? s * 2.2 : s * (0.25 + m.r() * 0.95); m.state = 'shot'; fly(m, -HALF - 0.3, m.aim, (ease(m) ? 6.8 : 9.4) + m.up * 0.14); return ['off'];
  }
  m.x += m.vx * dt; m.z += m.vz * dt;
  if (m.state === 'pass') { m.fly -= dt; const o = m.backs[m.to]; if (Math.hypot(o.x - m.x, o.z - m.z) < 0.6 || m.fly < -0.25) { m.has = m.to; m.state = 'run'; m.held = 0; } return []; }
  if (m.x < -LINE + 0.3 && m.x > -LINE - 0.35 && Math.abs(m.z - me.z) < (m.dive > 0 ? (ease(m) ? 0.8 : 0.7) : ease(m) ? 0.5 : 0.38)) { m.vx = m.vz = 0; m.saves++; return done(m, 'caught'); }
  if (m.x < -HALF - 0.2) { m.vx = m.vz = 0; if (Math.abs(m.z) > MOUTH + 0.2) return done(m, 'wide'); m.them++; return done(m, 'theirs'); }
  return [];
}
