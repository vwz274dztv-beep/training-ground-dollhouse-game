// The people. Real proportions, soft faces with bones under them, and clothes with folds. Arms, thighs and shins are separate pieces, so they can wave, walk and sit.
import { Color, Group, type Mesh, Vector3 } from 'three';
import type { Form } from '../world/style.ts';
import type { Paint } from '../world/style.ts';
import type { Look } from '../world/town.ts';
import type { Shirt } from '../world/strip.ts';
import type { Hat } from '../world/visit.ts';
import { Kit } from './kit.ts';
import { LONG, shape, type Arm, type Move, type Shape } from './moves.ts';
import { charm, clip, cloth, cuff, deep, hat as shopHat, kick, pack, SHAPED, sleeve, tops } from './wear.ts';

const INK = '#2d1b3d', GOLD = '#e8b33c';

export interface Dress extends Look {
  legs?: string; num?: boolean; hat?: Hat; shades?: boolean; belt?: string; apron?: string; beard?: string; coat?: string; glow?: boolean; /** Bones on a black suit. */ bones?: boolean;
  /** From the fine shops: a long gown, gold edges, a chain, a watch, other shoes, a bag on the arm. */
  gown?: string; trim?: boolean; chain?: boolean; watch?: boolean; shoes?: string; bag?: string; /** The colour of a hat that comes in many. */ hatc?: string; cape?: string; pearls?: boolean;
  /** A football shirt with its pattern and number, and long socks. */
  strip?: Shirt;
}
/** The seven strokes of a number on a shirt: from, to. */
const STROKE: [number, number, number, number][] = [[0, 1, 1, 1], [1, 1, 1, 0.5], [1, 0.5, 1, 0], [0, 0, 1, 0], [0, 0.5, 0, 0], [0, 1, 0, 0.5], [0, 0.5, 1, 0.5]], DIGIT = ['012345', '12', '01643', '01623', '5612', '05623', '056432', '012', '0123456', '012356'];
function digits(k: Kit, n: number, back: boolean, z: number, h: number) {
  const l = [...String(n)], w = h * 0.5, gap = h * 0.24, y = back ? 0.142 : -0.146, side = back ? -1 : 1, all = l.length * w + (l.length - 1) * gap;
  for (const [r, c, out] of [[h * 0.15, INK, 0], [h * 0.085, '#ffffff', 0.011]] as const) l.forEach((q, i) => { const x0 = -all / 2 + i * (w + gap); for (const p of DIGIT[Number(q)]) { const [a, b, e, f] = STROKE[Number(p)]; k.link([side * (x0 + a * w), y + (back ? out : -out), z + b * h], [side * (x0 + e * w), y + (back ? out : -out), z + f * h], r, c); } });
}
/** Women, men and children who are just themselves. Who says nothing gets the build that goes with the hair or the beard. */
export const build = (d: Dress): Form => d.form ?? (d.beard || ['short', 'fade', 'buzz', 'spiky', 'swept', 'curtains'].includes(d.style) ? 'm' : ['buns', 'bubble', 'halfup', 'fringe', 'side', 'puffs', 'long', 'bun', 'bob', 'hijab', 'waves', 'pony', 'braids'].includes(d.style) ? 'f' : 'n');
/** Shoulders, waist, hips, neck, jaw, brows. */
const BUILD: Record<Form, { sh: number; wa: number; hip: number; neck: number; jaw: number; chin: number; brow: number; nose: number }> = {
  f: { sh: -0.022, wa: -0.024, hip: 0.012, neck: 0.063, jaw: 0.37, chin: 0.4, brow: 0.78, nose: 0.86 }, m: { sh: 0.028, wa: 0.008, hip: -0.008, neck: 0.083, jaw: 0.2, chin: 1.7, brow: 1.45, nose: 1.16 }, n: { sh: 0, wa: -0.004, hip: 0, neck: 0.073, jaw: 0.3, chin: 1, brow: 1, nose: 1 } };
type V3 = [number, number, number];
/** Where the head sits, how big it is drawn, and the joints. */
const HEAD = 1.45, SIZE = 0.6, HIP = 0.74, SHOULDER = 1.1, KNEE = 0.34, SINK = 0.26, NECK = 1.2;
const grain = (x: number, y: number, z: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
const bump = (d: Vector3, x: number, z: number, w: number, h = w) => (d.y < 0 ? Math.exp(-(((Math.abs(d.x) - x) / w) ** 2) - ((d.z - z) / h) ** 2) : 0);
const soft = (a: number, b: number, v: number) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const tint = (c: Color, to: string, k: number) => c.lerp(new Color(to), Math.max(0, Math.min(1, k)));
/** The surface of a head in one direction, in head units: about 0.8 high. */
const faceOf = (b: (typeof BUILD)[Form]) => (d: Vector3): V3 => {
  const low = Math.max(0, -d.z), jaw = 1 - b.jaw * low ** (b.jaw < 0.25 ? 2.3 : 1.7);
  let y = d.y * 0.385 * (1 - 0.1 * low);
  y -= b.nose * (0.05 * bump(d, 0, -0.04, 0.09, 0.17) + 0.058 * bump(d, 0, -0.17, 0.115, 0.07)) + 0.014 * bump(d, 0, -0.42, 0.26, 0.09) + 0.03 * b.chin * bump(d, 0, -0.78, 0.3, 0.14) + 0.014 * bump(d, 0.42, -0.16, 0.22, 0.18) + 0.014 * bump(d, 0.3, 0.3, 0.3, 0.08);
  y += 0.034 * bump(d, 0.36, 0.06, 0.17, 0.12) + 0.014 * bump(d, 0, -0.27, 0.16, 0.035);
  return [d.x * 0.335 * jaw, y, d.z * 0.42];
};

/** A painted face: large patches of colour first, then thin lines on the skin. */
function paint(c: Color, q: Vector3, p: Paint) {
  const front = soft(0.05, -0.45, q.y), eye = (w: number, h = w) => bump(q, 0.37, 0.05, w, h); const on = (to: string, k: number) => tint(c, to, k * front);
  if (p === 'skull') { on('#f7f5ee', 0.94); on('#1d1a24', 1.5 * eye(0.2, 0.2)); on('#1d1a24', 1.5 * bump(q, 0.045, -0.16, 0.06, 0.08)); } if (p === 'vampire') { on('#f1ecf4', 0.72); on('#5b2f6b', 0.75 * eye(0.2, 0.15)); }
  if (p === 'pumpkin') { on('#f28a1e', 0.93); on('#1d1a24', 1.4 * eye(0.19, 0.17)); on('#c8601a', 0.7 * Math.max(0, Math.sin(Math.abs(q.x) * 14 + 1.2) - 0.7) * 3); } if (p === 'tiger') { on('#ff9d2e', 0.9); on('#ffffff', 1.3 * bump(q, 0.14, -0.36, 0.2, 0.18)); on('#ffffff', eye(0.17, 0.17)); }
  if (p === 'cat') { on('#ffffff', 1.1 * bump(q, 0.12, -0.33, 0.18, 0.15)); } if (p === 'butterfly') { on('#c86bff', 1.3 * bump(q, 0.44, 0.22, 0.22, 0.16)); on('#4fb0f0', 1.3 * bump(q, 0.48, -0.12, 0.19, 0.14)); }
}
function lines(h: Kit, face: (d: Vector3) => V3, p: Paint) {
  const at = (x: number, z: number, out = 0.004): V3 => { const q = new Vector3(x, 0, z); q.y = -Math.sqrt(Math.max(0, 1 - x * x - z * z)); const v = face(q); return [v[0], v[1] - out, v[2]]; }, stroke = (l: [number, number][], c: string, w = 0.008) => { h.bend(l.map(([x, z]) => at(x, z)), (t) => w * (0.45 + 0.75 * Math.sin(Math.PI * t)), c, 5); };
  for (const i of [-1, 1]) {
    if (p === 'skull') for (let n = 0; n < 4; n++) stroke([[i * (0.03 + n * 0.075), -0.36], [i * (0.03 + n * 0.075), -0.43], [i * (0.03 + n * 0.075), -0.5]], '#1d1a24', 0.006); if (p === 'vampire') { h.link(at(i * 0.09, -0.46, 0.012), at(i * 0.088, -0.53, 0.012), 0.012, '#ffffff'); stroke([[i * 0.16, 0.55], [i * 0.08, 0.5], [0, 0.4]], '#1d1a24', 0.012); }
    if (p === 'pumpkin') { stroke([[0, -0.4], [i * 0.18, -0.36], [i * 0.36, -0.25]], '#1d1a24', 0.011); for (let n = 1; n < 4; n++) stroke([[i * n * 0.1, -0.31 + n * n * 0.012], [i * n * 0.1, -0.38 + n * n * 0.012], [i * n * 0.1, -0.45 + n * n * 0.012]], '#1d1a24', 0.007); }
    if (p === 'tiger') for (const [a, b, c, d] of [[0.72, 0.02, 0.5, -0.04], [0.72, -0.16, 0.5, -0.17], [0.64, -0.34, 0.44, -0.3], [0.16, 0.58, 0.07, 0.38]]) stroke([[i * a, b], [i * (a + c) / 2, (b + d) / 2 + 0.02], [i * c, d]], '#1d1a24', 0.013); if (p === 'cat' || p === 'tiger') for (const z of [-0.24, -0.31, -0.38]) stroke([[i * 0.2, z], [i * 0.38, z + 0.01 - (z + 0.31) * -0.4], [i * 0.58, z - (z + 0.31) * -0.9]], '#1d1a24', 0.006);
    if (p === 'butterfly') { stroke([[i * 0.08, 0.02], [i * 0.3, 0.4], [i * 0.62, 0.36]], '#3a2f8f'); stroke([[i * 0.62, 0.36], [i * 0.7, 0.1], [i * 0.52, 0]], '#3a2f8f'); stroke([[i * 0.52, 0], [i * 0.64, -0.2], [i * 0.4, -0.27]], '#3a2f8f'); for (const [x, z] of [[0.5, 0.25], [0.52, -0.13]]) h.ball(...at(i * x, z), 0.012, '#ffffff', [1, 0.5, 1]); }
  }
  if (p === 'cat' || p === 'tiger') h.ball(...at(0, -0.19), 0.03, p === 'cat' ? '#1d1a24' : '#5a2a2a', [1.15, 0.5, 0.75]); if (p === 'stars') for (const [x, z, r, c] of [[-0.55, 0.02, 0.05, '#ffd84d'], [-0.5, -0.2, 0.034, '#ff8fc0'], [0.52, -0.1, 0.046, '#6ecbff'], [0.3, 0.42, 0.04, '#ffd84d'], [-0.1, 0.5, 0.03, '#b79bff']] as [number, number, number, string][]) { const o = at(x, z); for (let n = 0; n < 5; n++) h.link(o, [o[0] + Math.sin(n * 1.2566) * r, o[1] + Math.abs(Math.sin(n * 1.2566) * r) * Math.abs(x) * 0.6, o[2] + Math.cos(n * 1.2566) * r], 0.009, c, { glow: 1.2 }); }
  if (p === 'rainbow') ['#ff5d5d', '#ffb52e', '#ffe27a', '#62c76b', '#4fb0f0', '#b79bff'].forEach((c, n) => stroke([[0.28 + n * 0.018, -0.24], [0.42, -0.02 - n * 0.032], [0.66 - n * 0.018, -0.2]], c, 0.012));
}
/** Head, hair and hat, drawn around the middle of the head. */
function head(d: Dress) {
  const form = build(d), B = BUILD[form], face = faceOf(B), fem = form === 'f', h = new Kit(), { skin, hair } = d, dark = new Color(skin).getHSL({ h: 0, s: 0, l: 0 }).l < 0.36, lips = d.lips ? new Color(d.lips) : new Color(skin).lerp(new Color(dark ? '#8f3b40' : '#d0585e'), fem ? 0.75 : form === 'm' ? 0.3 : 0.5), blush = dark ? '#a8472f' : '#e8806a', brow = d.style === 'hijab' ? INK : hair === '#e8e4ee' ? '#8f8799' : `#${new Color(hair).multiplyScalar(0.7).getHexString()}`;
  h.form(44, 34, skin, face, (c, q) => {
    tint(c, blush, 0.34 * bump(q, 0.46, -0.2, 0.2, 0.15) + 0.16 * bump(q, 0, -0.17, 0.14, 0.08)); c.multiplyScalar(1 - 0.22 * bump(q, 0.06, -0.255, 0.05, 0.025));
    c.multiplyScalar(1 - 0.12 * bump(q, 0.36, 0.06, 0.2, 0.1) - 0.16 * soft(0.72, 1, -q.z));
    if (d.cheeks) tint(c, d.cheeks, 0.62 * bump(q, 0.47, -0.17, 0.17, 0.12)); if (d.lids) tint(c, d.lids, 0.85 * bump(q, 0.37, 0.2, 0.17, 0.075)); if (d.paint) paint(c, q, d.paint); });
  if (d.paint) lines(h, face, d.paint);
  for (const i of [-1, 1]) {
    h.form(10, 8, skin, (q) => [i * 0.335 + q.x * 0.035 + i * Math.max(0, q.y) * 0.03, 0.03 + q.y * 0.062, -0.02 + q.z * 0.098 + q.y * 0.01], (c, q) => { if (q.x * i > 0.5) tint(c, blush, 0.45); });
    h.ball(i * 0.125, -0.297, 0.02, 0.062, '#fbf8f4', [1.06, 0.78, 0.82]).ball(i * 0.12, -0.333, 0.02, 0.034, d.eyes ? d.eyes : dark || hair === '#2d1b3d' ? '#4a2a18' : hair === '#f0b429' ? '#3f7fae' : '#6a4a26', [1, 0.5, 1.06]).ball(i * 0.12, -0.345, 0.02, 0.018, '#140c12', [1, 0.42, 1.06]).ball(i * 0.12 + 0.012, -0.353, 0.034, 0.008, '#ffffff', [1, 0.6, 1], { glow: 1.4 });
    // eyelids with lashes, and brows of many small hairs
    h.link([i * 0.07, -0.336, 0.052], [i * 0.12, -0.35, 0.069], fem ? 0.0095 : 0.007, INK).link([i * 0.12, -0.35, 0.069], [i * 0.176, -0.322, 0.05], fem ? 0.0105 : 0.0075, INK).link([i * 0.08, -0.334, -0.024], [i * 0.165, -0.32, -0.018], 0.005, brow);
    if (form !== 'm') for (const [x, y, z, X, Z] of [[0.176, -0.322, 0.052, 0.205, 0.07], [0.158, -0.334, 0.061, 0.18, 0.088], ...(fem ? [[0.135, -0.345, 0.067, 0.146, 0.097]] : [])]) h.link([i * x, y, z], [i * X, y - 0.012, Z], fem ? 0.0055 : 0.004, INK);
    const ear = d.ear ?? (d.studs ? 'stud' : 'none'); if (ear === 'stud' || ear === 'drop') h.ball(i * 0.362, 0, -0.105, 0.021, GOLD, [1, 1, 1], { glow: 1.15 }); if (ear === 'drop') h.link([i * 0.365, 0, -0.12], [i * 0.37, 0, -0.17], 0.006, GOLD).ball(i * 0.372, 0, -0.205, 0.032, '#bfe8ff', [0.8, 0.8, 1.3], { glow: 1.3 }); if (ear === 'hoop') h.ring(i * 0.37, 0, -0.165, 0.062, 0.0105, GOLD, { rot: [0, Math.PI / 2, 0], glow: 1.1 }); if (ear === 'star') for (let n = 0; n < 5; n++) h.link([i * 0.368, 0, -0.13], [i * 0.372, Math.sin(n * 1.2566) * 0.042, -0.13 + Math.cos(n * 1.2566) * 0.042], 0.012, GOLD);
    if (d.freckles) for (const [x, z] of [[0.1, -0.075], [0.14, -0.06], [0.17, -0.085], [0.125, -0.1], [0.19, -0.055], [0.06, -0.06]]) { const q = new Vector3(i * x / 0.33, 0, z / 0.42); q.y = -Math.sqrt(1 - q.x * q.x - q.z * q.z); const p = face(q); h.ball(p[0], p[1] - 0.001, p[2], 0.0062, `#${new Color(skin).multiplyScalar(0.55).getHexString()}`, [1, 0.4, 1]); }
    if (d.glasses && !d.shades) h.ring(i * 0.125, -0.372, 0.02, 0.083, 0.0095, d.glasses, { rot: [Math.PI / 2, 0, 0], s: [1.08, 1, 1] }).link([i * 0.213, -0.366, 0.03], [i * 0.35, -0.02, 0.045], 0.0085, d.glasses);
    for (let n = 0; n < 6; n++) { const t = n / 5, up = (v: number) => (form === 'm' ? 0.128 : 0.142) + Math.sin(Math.min(1, v) * 2.7) * (fem ? 0.03 : form === 'm' ? 0.013 : 0.022) - v * 0.012; h.link([i * (0.066 + t * 0.12), -0.36 + t * t * 0.055, up(t)], [i * (0.09 + t * 0.12), -0.356 + t * t * 0.06, up(t + 0.2)], (0.0115 - t * 0.0045) * B.brow, brow); }
    if (i > 0 && d.glasses && !d.shades) h.link([-0.04, -0.392, 0.035], [0.04, -0.392, 0.035], 0.0085, d.glasses);
  }
  // a friendly mouth: two lips and the line between them, corners up
  const lip = (t: number, dz: number): V3 => { const q = new Vector3(t * 0.25, 0, -0.43 + dz + 0.085 * t * t); q.y = -Math.sqrt(1 - q.x * q.x - q.z * q.z); const p = face(q); return [p[0], p[1] - 0.001, p[2]]; }, L5 = [-1, -0.66, -0.33, 0, 0.33, 0.66, 1], red = `#${lips.getHexString()}`;
  h.bend(L5.map((t) => lip(t, 0.028 - 0.022 * Math.abs(t))), (t) => 0.004 + 0.0125 * Math.sin(Math.PI * t) ** 0.7, red, 7).bend(L5.map((t) => lip(t, -0.042 + 0.036 * Math.abs(t))), (t) => 0.004 + 0.0165 * Math.sin(Math.PI * t) ** 0.7, red, 7, (c) => { c.multiplyScalar(1.12); }).bend(L5.map((t) => { const p = lip(t * 1.12, 0.002); p[1] -= 0.011 * (1 - t * t); return p; }), () => 0.0045, '#5a1f22', 5);
  // Hair grows out of the head: above the hairline it stands out, below it disappears under the skin.
  const line = (q: Vector3) => 0.62 - 1.2 * soft(-0.82, 0.42, q.y) + (Math.abs(q.x) > 0.8 ? -0.12 : 0) + 0.05 * Math.sin(q.x * 9), rough = d.style === 'curly' ? 0.045 : 0.05, wrap = d.style === 'hijab', cap = (q: Vector3, a: number) => { const flow = 0.012 * Math.sin(a * 21 + q.z * 6), top = Math.max(0, q.z); switch (d.style) { case 'curly': return 0.09 + rough * grain(Math.round(q.x * 9), Math.round(q.y * 9), Math.round(q.z * 9)); case 'buzz': return 0.013; case 'fade': return 0.012 + 0.1 * soft(0.3, 0.62, q.z) + flow * top; case 'afro': return 0.2 + 0.03 * Math.sin(q.x * 23) * Math.sin(q.y * 21) * Math.sin(q.z * 22); case 'pony': case 'bun': case 'braids': case 'buns': case 'bubble': case 'side': case 'puffs': return 0.03 + flow * 0.7 + 0.02 * top; case 'locs': return 0.05 + 0.016 * Math.sin(a * 24); case 'waves': return 0.06 + 0.016 * Math.sin(a * 9 + q.z * 11) + 0.05 * top; case 'turban': return 0.02; default: return rough + flow + 0.045 * top; } };
  h.form(d.style === 'curly' || d.style === 'afro' ? 52 : 46, 34, d.style === 'turban' ? INK : hair, (q) => {
    const [x, y, z] = face(q), up = wrap ? soft(-0.02, 0.05, Math.hypot(q.x * 0.98, (q.z + 0.03) * 0.82) - (q.y < 0 ? 0.66 : -1)) : soft(-0.03, 0.09, q.z - line(q)), a = Math.atan2(q.x, -q.y);
    const under = d.hat ? 1 - 0.95 * soft(0.12, 0.34, q.z) : 1, t = under * (wrap ? 0.045 : cap(q, a)) * up - 0.03 * (1 - up), l = Math.hypot(x, y, z) || 1;
    return [x * (1 + t / l), y * (1 + t / l), z * (1 + t / l)]; }, (c, q) => { const a = Math.atan2(q.x, -q.y); if (d.streak && !wrap && d.style !== 'turban' && q.y < 0.1 && Math.abs(Math.abs(a) - 0.75) < 0.17) c.set(d.streak); c.multiplyScalar(wrap ? 1 + 0.07 * Math.sin(q.z * 15 + q.x * 7) : 0.9 + 0.16 * Math.sin(a * 31 + Math.sin(q.z * 7) * 2) + 0.12 * q.z); });
  if (d.style === 'curly' && !d.hat) for (let i = 0; i < 34; i++) { const a = i * 2.4, v = 1 - (i / 34) * 1.05, r = Math.sqrt(Math.max(0, 1 - v * v)), x = Math.cos(a) * r, y = Math.sin(a) * r; if (y < -0.45 && v < 0.62) continue; h.ball(x * 0.385, y * 0.41 + 0.02, 0.02 + v * 0.46, 0.075 + 0.02 * grain(i, 1, 1), `#${new Color(hair).multiplyScalar(0.88 + 0.3 * grain(i, 2, 3)).getHexString()}`); }
  if (wrap) h.form(24, 14, hair, (q) => [q.x * 0.3 * (1 + 0.35 * Math.max(0, -q.z)), 0.03 + q.y * 0.3, -0.46 + q.z * 0.24], cloth(2));
  const lock = (x: number, y: number, z: number, w: number, deep: number, long: number, n = 22) => h.form(n, 16, hair, (q) => { const a = Math.atan2(q.y, q.x), t = 1 + 0.05 * Math.sin(a * 9 + q.z * 5); return [x + q.x * w * t * (0.85 + 0.2 * -q.z), y + q.y * deep * t, z + q.z * long + 0.03 * Math.sin(a * 7) * Math.max(0, -q.z)]; }, (c, q) => { if (d.streak && q.z < -0.35) c.lerp(new Color(d.streak), Math.min(1, (-0.35 - q.z) * 2.6)); c.multiplyScalar(0.88 + 0.17 * Math.sin(Math.atan2(q.y, q.x) * 17)); });
  if (d.style === 'long' || d.style === 'halfup' || d.style === 'fringe') { lock(0, 0.22, -0.28, 0.34, 0.17, 0.56, 30); for (const i of [-1, 1]) lock(i * 0.315, 0.06, -0.3, 0.085, 0.13, 0.42, 14); }
  if (d.style === 'bun' && !d.hat) { lock(0, 0.22, 0.43, 0.15, 0.15, 0.135); h.ring(0, 0.19, 0.34, 0.1, 0.022, '#ffffff'); }
  if (d.style === 'bob') { lock(0, 0.17, -0.12, 0.37, 0.24, 0.31, 30); for (const i of [-1, 1]) lock(i * 0.315, -0.03, -0.12, 0.085, 0.15, 0.28, 14); }
  const tail = (line: V3[], r: number, c = hair, n = 9) => h.bend(line, (t) => r * (0.55 + 0.75 * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.86)), c, n, (q, t, a) => { q.multiplyScalar(0.86 + 0.2 * Math.sin(a * 5 + t * 5)); });
  if (d.style === 'waves') { h.form(34, 26, hair, (q) => { const a = Math.atan2(q.y, q.x), wv = 0.035 * Math.sin(q.z * 9 + Math.cos(a) * 2); return [q.x * (0.4 + 0.05 * -q.z) + wv * 0.6, 0.2 + q.y * 0.19 + wv, -0.32 + q.z * 0.6]; }, (c, q) => { c.multiplyScalar(0.86 + 0.2 * Math.sin(Math.atan2(q.y, q.x) * 13 + Math.sin(q.z * 9) * 1.4)); }); for (const i of [-1, 1]) tail([[i * 0.31, -0.05, 0.12], [i * 0.365, -0.08, -0.12], [i * 0.33, -0.1, -0.36], [i * 0.375, -0.12, -0.58], [i * 0.33, -0.14, -0.78]], 0.075); }
  if (d.style === 'pony' && !d.hat) { h.ring(0, 0.385, 0.26, 0.07, 0.026, d.top === '#ffffff' ? '#ff7da0' : d.top, { rot: [1.1, 0, 0] }); tail([[0, 0.36, 0.25], [0, 0.5, 0.3], [0, 0.6, 0.12], [0.02, 0.6, -0.16], [-0.02, 0.56, -0.44], [0, 0.52, -0.66]], 0.125, hair, 14); } else if (d.style === 'pony') tail([[0, 0.33, -0.1], [0, 0.45, -0.3], [0, 0.44, -0.6]], 0.1, hair, 12);
  if (d.style === 'braids') for (const i of [-1, 1]) { for (let n = 0; n < 8; n++) h.ball(i * (0.33 + 0.02 * Math.sin(n * 0.8)) + (n % 2 ? 0.014 : -0.014), 0.02 - n * 0.02, -0.12 - n * 0.082, 0.07 - n * 0.0035, `#${new Color(hair).multiplyScalar(n % 2 ? 0.86 : 1.08).getHexString()}`, [1, 0.85, 0.85]); h.ring(i * 0.33, -0.14, -0.76, 0.034, 0.016, d.top === '#ffffff' ? '#ff7da0' : d.top).ball(i * 0.33, -0.14, -0.82, 0.045, hair, [0.9, 0.8, 1.5]); }
  const band = d.clipc ?? (d.top === '#ffffff' ? '#ff7da0' : d.top), ball = (x: number, y: number, z: number, r: number) => h.form(18, 14, hair, (q) => { const t = r * (1 + 0.07 * Math.sin(q.x * 15) * Math.sin(q.y * 14) * Math.sin(q.z * 13)); return [x + q.x * t, y + q.y * t, z + q.z * t]; }, (c, q) => { c.multiplyScalar(0.86 + 0.16 * Math.sin(Math.atan2(q.y, q.x) * 11 + q.z * 4)); });
  if ((d.style === 'buns' || d.style === 'puffs') && !d.hat) for (const i of [-1, 1]) { const big = d.style === 'puffs'; ball(i * (big ? 0.33 : 0.23), 0.08, big ? 0.3 : 0.42, big ? 0.2 : 0.13); h.ring(i * (big ? 0.24 : 0.19), 0.07, big ? 0.22 : 0.33, 0.085, 0.022, band, { rot: [0, i * 0.7, 0] }); }
  if (d.style === 'halfup' && !d.hat) { ball(0, 0.16, 0.44, 0.105); h.ring(0, 0.14, 0.36, 0.07, 0.02, band); }
  if (d.style === 'fringe') h.form(30, 14, hair, (q) => { const a = q.x * 1.05; return [Math.sin(a) * 0.35, -Math.cos(a) * 0.385 - 0.012 + q.y * 0.03, 0.235 + q.z * 0.1 + 0.012 * Math.sin(q.x * 30)]; }, (c, q) => { c.multiplyScalar(0.88 + 0.15 * Math.sin(q.x * 34)); });
  if (d.style === 'bubble') { let y = d.hat ? 0.36 : 0.44, z = d.hat ? -0.1 : 0.26; for (let n = 0; n < 5; n++) { const r = 0.105 - n * 0.011; ball(0, y, z, r); z -= r * 1.55; y += n < 1 ? 0.05 : -0.015; h.ring(0, y, z + r * 0.32, 0.045, 0.016, band, { rot: [0.15, 0, 0] }); } }
  if (d.style === 'side') { for (let n = 0; n < 9; n++) h.ball(0.29 + 0.05 * Math.sin(n * 0.5) + (n % 2 ? 0.016 : -0.016), 0.03 - n * 0.032, -0.14 - n * 0.078, 0.078 - n * 0.0042, `#${new Color(d.streak && n > 5 ? d.streak : hair).multiplyScalar(n % 2 ? 0.86 : 1.08).getHexString()}`, [1, 0.85, 0.85]); h.ring(0.29, -0.25, -0.83, 0.034, 0.016, band).ball(0.29, -0.26, -0.89, 0.042, hair, [0.9, 0.8, 1.5]); }
  if (d.style === 'swept' && !d.hat) for (let n = 0; n < 9; n++) { const u = n / 8; h.bend([[0.2 - u * 0.12, -0.12 + u * 0.36, 0.4], [-0.02 - u * 0.05, -0.33 + u * 0.4, 0.5 - u * 0.02], [-0.27, -0.3 + u * 0.42, 0.33], [-0.35, -0.18 + u * 0.36, 0.17]], (t) => 0.075 * (1 - t * 0.55), `#${new Color(d.streak && n === 1 ? d.streak : hair).multiplyScalar(0.9 + 0.2 * grain(n, 3, 1)).getHexString()}`, 8); }
  if (d.style === 'curtains') for (const i of [-1, 1]) for (let n = 0; n < 4; n++) h.bend([[i * 0.02, -0.1 - n * 0.07 + 0.05, 0.47 - n * 0.02], [i * 0.15, -0.3 - n * 0.02, 0.36 - n * 0.01], [i * 0.29, -0.26 + n * 0.05, 0.14], [i * 0.34, -0.16 + n * 0.05, -0.05 - n * 0.02]], (t) => 0.062 * (1 - t * 0.5), `#${new Color(d.streak && n === 0 ? d.streak : hair).multiplyScalar(0.92 + 0.16 * grain(n, i, 2)).getHexString()}`, 8);
  if (d.style === 'spiky' && !d.hat) for (let i = 0; i < 26; i++) { const a = i * 2.4, v = 1 - (i / 26) * 0.62, R = Math.sqrt(1 - v * v), x = Math.cos(a) * R, y = Math.sin(a) * R; if (y < -0.72) continue; h.tube(x * 0.34, y * 0.38, v * 0.42 - 0.02, 0.075, 0.17, `#${new Color(hair).multiplyScalar(0.9 + 0.25 * grain(i, 4, 4)).getHexString()}`, { r2: 0.008, n: 7, rot: [-y * 0.9 + 0.35, x * 0.9, 0] }); }
  if (d.style === 'locs') for (let i = 0; i < 26; i++) { const a = -0.42 + (i / 25) * (Math.PI + 0.84), x = Math.cos(a), y = Math.sin(a), l = 0.44 + 0.12 * grain(i, 2, 2); h.bend([[x * 0.33, y * 0.37, 0.2], [x * 0.41, y * 0.45, 0], [x * 0.4, y * 0.44, -l * 0.5], [x * 0.385, y * 0.42, -l]], (t) => 0.036 - t * 0.012, hair, 6, (c, t) => { c.multiplyScalar(0.82 + 0.2 * Math.sin(t * 34)); }); }
  if (d.style === 'turban') { for (let n = 0; n < 5; n++) h.ring(0, 0.03 + n * 0.012, 0.16 + n * 0.068, 0.375 - n * 0.045, 0.075, `#${new Color(hair).multiplyScalar(n % 2 ? 0.88 : 1.05).getHexString()}`, { rot: [n % 2 ? 0.16 : -0.13, n % 2 ? 0.14 : -0.14, 0], s: [1, 1.1, 1] }); h.ball(0, 0.05, 0.42, 0.24, hair, [1, 1.05, 0.55]); }
  const pretty = d.clipc ? d.clipc : d.top === '#ffffff' || d.top === hair ? '#ff7da0' : d.top; if (!d.hat && d.style !== 'hijab' && d.style !== 'turban') {
    const out = d.style === 'afro' ? 1.32 : d.style === 'curly' ? 1.15 : 1.05; if (d.clip) clip(h, d.clip, pretty, out); if (d.clip === 'bow') { for (const i of [-1, 1]) h.form(12, 10, pretty, (q) => [(0.2 + i * 0.075 + q.x * 0.075) * out, (-0.2 + q.y * 0.035) * out, 0.37 * out + q.z * 0.06 * (0.55 + 0.5 * i * q.x)]); h.ball(0.2 * out, -0.215 * out, 0.37 * out, 0.028, pretty); }
    if (d.clip === 'band') h.bend(Array.from({ length: 25 }, (_, n) => { const a = (n / 24) * Math.PI; return [Math.cos(a) * 0.37 * out, -0.1, Math.sin(a) * 0.465 * out - 0.01] as V3; }), () => 0.026, pretty, 8);
    if (d.clip === 'flower') { for (let n = 0; n < 6; n++) h.ball((0.26 + Math.cos(n * 1.047) * 0.05) * out, -0.2 * out, 0.31 * out + Math.sin(n * 1.047) * 0.05, 0.034, pretty, [1, 0.5, 1]); h.ball(0.26 * out, -0.225 * out, 0.31 * out, 0.026, '#ffc83d', [1, 0.7, 1]); } }
  if (d.beard) { h.form(34, 24, d.beard, (q) => { const [x, y, z] = face(q), on = soft(0.24, 0.34, -q.z + 0.12 * Math.abs(q.x)) * soft(0.45, 0.1, q.y) * (bump(q, 0, -0.41, 0.17, 0.05) > 0.5 ? 0 : 1), t = (0.045 + 0.012 * Math.sin(q.x * 40) + 0.09 * Math.max(0, -q.z - 0.5)) * on - 0.02 * (1 - on); return [x + q.x * t, y + q.y * t, z + q.z * t]; }, (c, q) => { c.multiplyScalar(0.92 + 0.14 * Math.sin(q.x * 37 + q.z * 9)); }); }
    if (d.shades) { for (const i of [-1, 1]) h.ball(i * 0.125, -0.35, 0.02, 0.095, INK, [1.05, 0.4, 0.85]).link([i * 0.21, -0.31, 0.04], [i * 0.35, 0, 0.04], 0.014, INK); h.link([-0.05, -0.38, 0.045], [0.05, -0.38, 0.045], 0.014, INK); }
    const u = new Kit();
    if (d.hat === 'hard') u.tube(0, 0, 0.2, 0.45, 0.05, '#ffc83d').ball(0, 0, 0.21, 0.41, '#ffc83d', [1, 1, 0.8]).box(0, 0, 0.3, 0.09, 0.74, 0.26, '#ffb000');
    if (d.hat === 'witch') u.form(34, 6, '#241a3a', (q) => [q.x * 0.66, 0.02 + q.y * 0.62, 0.22 + q.z * 0.02 + 0.05 * Math.sin(Math.atan2(q.y, q.x) * 3)]).bend([[0, 0.02, 0.2], [0, 0.03, 0.5], [0.04, 0.06, 0.78], [0.2, 0.1, 0.98]], (t) => 0.38 * (1 - t) + 0.03, '#241a3a', 18).ring(0, 0.02, 0.3, 0.36, 0.045, '#ff8a1f').box(0, -0.36, 0.25, 0.16, 0.05, 0.13, '#ffd84d', { bev: 0.02 });
    if (d.hat === 'ghost') { u.form(40, 24, '#f8f8ff', (q) => { const t = Math.max(0, -q.z), w = 0.5 + t * 0.1 + 0.02 * t * Math.sin(Math.atan2(q.y, q.x) * 8), s = Math.hypot(q.x, q.y) || 1, r = q.z < 0 ? Math.max(s, 0.75) : s; return [(q.x / s) * w * r, 0.02 + (q.y / s) * (w + 0.03) * r, 0.02 + q.z * (q.z > 0 ? 0.56 : 0.68)]; }, (c, q) => { c.multiplyScalar(0.95 + 0.05 * Math.sin(Math.atan2(q.y, q.x) * 8)); }); for (const i of [-1, 1]) u.ball(i * 0.16, -0.5, 0.06, 0.085, INK, [0.9, 0.4, 1.35]).ball(i * 0.16 + 0.02, -0.535, 0.1, 0.02, '#ffffff'); u.ball(0, -0.54, -0.17, 0.06, INK, [1.1, 0.4, 1.3]); }
    if (d.hat === 'pumpkin') { u.form(36, 12, '#f28a1e', (q) => { const a = Math.atan2(q.y, q.x), s = Math.hypot(q.x, q.y); return [Math.cos(a) * s * 0.47 * (1 + 0.06 * Math.abs(Math.cos(a * 5))), 0.03 + Math.sin(a) * s * 0.47 * (1 + 0.06 * Math.abs(Math.cos(a * 5))), 0.3 + q.z * 0.2]; }, (c, q) => { c.multiplyScalar(0.8 + 0.22 * Math.abs(Math.cos(Math.atan2(q.y, q.x) * 5))); }).tube(0, 0.03, 0.46, 0.06, 0.16, '#5f7f33', { r2: 0.04 }); for (const i of [-1, 1]) u.ball(i * 0.13, 0.0, 0.52, 0.09, '#6fa03a', [1.3, 0.8, 0.3]); }
    if (d.hat === 'top') u.tube(0, 0, 0.33, 0.4, 0.05, '#4b3a86').tube(0, 0, 0.36, 0.27, 0.36, '#4b3a86').tube(0, 0, 0.4, 0.28, 0.08, '#ffc83d');
    if (d.hat === 'santa') u.ring(0, 0.03, 0.24, 0.36, 0.08, '#ffffff').tube(0, 0.05, 0.24, 0.35, 0.36, '#e23b3b', { r2: 0.12 }).link([0, 0.08, 0.58], [0.26, 0.12, 0.52], 0.1, '#e23b3b').ball(0.34, 0.12, 0.44, 0.1, '#ffffff');
    if (d.hat === 'police') u.tube(0, 0.02, 0.22, 0.42, 0.18, '#2d3f8f').tube(0, 0.02, 0.38, 0.5, 0.17, '#3a55b8').box(0, -0.38, 0.24, 0.5, 0.26, 0.04, '#1d2350', { bev: 0.015, rot: [0.15, 0, 0] }).ball(0, -0.41, 0.32, 0.07, '#ffc83d', [1, 0.5, 1.1]);
    if (d.hat === 'cap') u.cut(0, 0, 0.12, 0.44, '#ff5d5d', [1.02, 1, 0.95], [0, 0, 0.06], [0, 0, -1]).box(0, -0.46, 0.17, 0.44, 0.34, 0.04, '#d64545', { bev: 0.015 });
    if (d.hat === 'helmet') { u.cut(0, 0.02, 0.1, 0.46, '#4fb0f0', [1.02, 1.05, 0.92], [0, 0, 0.02], [0, 0, -1]); for (const a of [-0.16, 0, 0.16]) u.link([a, -0.36, 0.36], [a, 0.36, 0.4], 0.035, '#ffffff'); for (const i of [-1, 1]) u.link([i * 0.4, -0.02, 0.1], [i * 0.24, -0.2, -0.33], 0.022, INK); }
    if (d.hat === 'space') { u.cut(0, 0.06, 0.02, 0.62, '#f4f6fb', [1, 0.95, 1], [0, -0.1, 0], [0, -1, 0]).ring(0, -0.09, 0.02, 0.585, 0.045, '#e8b33c', { rot: [Math.PI / 2, 0, 0], glow: 1.1 }).tube(0, 0.02, -0.6, 0.4, 0.14, '#c9d2e3'); for (const i of [-1, 1]) u.tube(i * 0.6, 0.06, -0.1, 0.13, 0.2, '#ff7a59').ball(i * 0.42, -0.2, 0.5, 0.07, '#fff3c4', [1, 1, 1], { glow: 1.8 }); }
    if (d.hat === 'beanie') { u.cut(0, 0.02, 0.12, 0.44, '#e23b3b', [1.03, 1, 1], [0, 0, 0.04], [0, 0, -1]).ring(0, 0.02, 0.18, 0.4, 0.075, '#ffffff').ball(0, 0.02, 0.6, 0.11, '#ffffff'); }
    if (d.hat === 'crown') { u.tube(0, 0, 0.33, 0.29, 0.13, '#ffc83d', { r2: 0.31 }); for (let i = 0; i < 6; i++) u.tube(Math.cos(i * 1.047) * 0.27, Math.sin(i * 1.047) * 0.27, 0.44, 0.07, 0.16, '#ffc83d', { r2: 0.01 }).ball(Math.cos(i * 1.047) * 0.27, Math.sin(i * 1.047) * 0.27, 0.61, 0.04, ['#e2466e', '#4fb0f0', '#62c76b'][i % 3]); }
    if (d.hat === 'tiara') { u.ring(0, 0.02, 0.27, 0.37, 0.022, '#e8eef8', { rot: [0.28, 0, 0], glow: 1.1 }); for (let i = -3; i < 4; i++) { const a = -Math.PI / 2 + i * 0.27, h = 0.44 + (3 - Math.abs(i)) * 0.045; u.link([Math.cos(a) * 0.37, 0.02 + Math.sin(a) * 0.36, 0.36], [Math.cos(a) * 0.36, 0.02 + Math.sin(a) * 0.35, h], 0.014, '#e8eef8').ball(Math.cos(a) * 0.36, 0.02 + Math.sin(a) * 0.35, h + 0.03, i ? 0.034 : 0.05, i % 2 ? '#bfe8ff' : '#ffe27a', [1, 1, 1], { glow: 1.6 }); } }
    if (d.hat === 'chef') { u.tube(0, 0, 0.3, 0.26, 0.2, '#ffffff'); for (let a = 0; a < 6; a++) u.ball(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.56, 0.17, '#ffffff'); }
    if (d.hat) shopHat(u, d.hat, d.hatc ?? '#ff7da0');
  if (d.hat === 'brim') u.form(34, 6, '#2d2350', (q) => [q.x * 0.62, 0.02 + q.y * 0.62, 0.2 + q.z * 0.02 + Math.abs(q.x) * 0.07 - Math.max(0, -q.y) * 0.04]).form(28, 14, '#2d2350', (q) => [q.x * 0.4, 0.03 + q.y * 0.41, 0.24 + Math.max(-0.1, q.z) * 0.33 - 0.07 * Math.exp(-((q.x / 0.2) ** 2)) * Math.max(0, q.z)]).ring(0, 0.03, 0.26, 0.39, 0.035, GOLD);
  if (d.hat) h.take(u.fit(0.9, 0, 0.01, 0.005));
  return h;
}

/** Where the arm bends, from the shoulder: to the side, down, back. */
const ELBOW = [0.045, 0.197, 0.01], rest = (): Shape => ({ arms: [{ x: 0, z: 0, e: 0, f: 0 }, { x: 0, z: 0, e: 0, f: 0 }], lean: 0, twist: 0, tilt: 0, crouch: 0, nod: 0, look: 0, roll: 0 }), PARTS = ['lean', 'twist', 'tilt', 'crouch', 'nod', 'look', 'roll'] as const, JOINT = ['x', 'z', 'e', 'f'] as const;
export class Person extends Group {
  readonly body = new Group();
  private arms: Mesh[] = []; private fores: Mesh[] = []; private neck = new Group();
  private legs: Mesh[] = [];
  private shins: Mesh[] = [];
  private lids: Mesh;
  pose: 'stand' | 'up' | 'sit' | 'hold' | 'wave' | 'lie' = 'stand';
  walking = false; /** In a saddle: one leg on each side. */ astride = false;
  private t = Math.random() * 9;
  private blink = 2;
  private sink = 0; private hips = [0, 0]; private knees = [0, 0];
  constructor(d: Dress) {
    super();
    const k = new Kit(), { skin, top } = d, B = BUILD[build(d)], frock = !d.gown && !d.coat && d.cut === 'dress', skirt = !d.gown && (frock || d.low === 'skirt' || d.low === 'pleats' || d.low === 'long'), low = skirt ? (d.legs === '#2d2350' ? '#5d5478' : '#2d2350') : d.legs ?? '#34508f', cut = d.coat || d.gown ? undefined : d.cut, shaped = !!cut && !d.strip && SHAPED.includes(cut), sl = shaped ? sleeve(cut, top) : null, over = d.coat ?? sl?.c ?? top;
    // neck, and a body that is wider than deep, with shoulders and a waist
    k.tube(0, 0.01, 1.08, B.neck, 0.2, skin, { r2: B.neck - 0.005 });
    const striped = (c: Color, q: Vector3, p: Vector3) => { cloth(1.4)(c, q, p); if (Math.sin(p.z * 88) > 0) c.lerp(new Color(top === '#ffffff' ? '#3b82f6' : '#ffffff'), 0.92); };
    const st = d.strip, two = new Color(st?.c2 ?? '#ffffff'), team = (c: Color, q: Vector3, p: Vector3) => { const x = p.x, z = p.z, on = st!.cut === 'sash' ? Math.abs(z - 0.95 - x * 1.25) < 0.055 : st!.cut === 'halves' ? x > 0 : st!.cut === 'zigzag' ? Math.abs(z - 0.83 - Math.abs(((x * 9 + 50) % 1) - 0.5) * 0.11) < 0.026 : st!.cut === 'dots' ? Math.hypot(((x + 1 + (Math.floor(z / 0.075) % 2) * 0.0375) % 0.075) - 0.0375, (z % 0.075) - 0.0375) < 0.017 : false; if (on) c.copy(two); cloth(1.4)(c, q, p); };
    const trunk = (c: string, more: number, z0: number, z1: number, open = 0, tone = cloth(1.4)) => k.form(tone === team ? 110 : 30, tone === team ? 92 : tone === striped ? 58 : 20, c, (q) => { const t = (q.z + 1) / 2, s = Math.hypot(q.x, q.y) || 1, w = 0.165 + (0.075 + B.sh) * soft(0.35, 0.85, t) - 0.012 * Math.sin(t * Math.PI) + B.wa * Math.sin(Math.max(0, Math.min(1, (t - 0.22) * 1.6)) * Math.PI) + B.hip * soft(0.4, 0, t) + more, e = Math.min(1, s * (t > 0.5 ? 1.25 : 2.6)); return [(q.x / s) * w * e, (q.y / s) * (0.125 + 0.012 * t + more) * e + (open && q.y < -0.9 ? 0.02 : 0), z0 + (z1 - z0) * (t > 0.5 ? 0.5 + (t - 0.5) * (1 - 0.18 * s * soft(0.8, 1, t)) : t)]; }, tone);
    k.form(24, 12, low, (q) => { const s = Math.hypot(q.x, q.y) || 1, e = Math.min(1, s * 1.7); return [(q.x / s) * 0.152 * e, (q.y / s) * 0.113 * e, 0.73 + q.z * 0.11]; }); if (shaped) tops(k, cut!, top, B); else trunk(top, 0, 0.7, 1.19, 0, st && st.cut !== 'plain' ? team : cut === 'stripes' ? striped : undefined); if (st && !shaped) { digits(k, st.num, false, 0.95, 0.1); digits(k, st.num, true, 0.87, 0.17); } if (!shaped) k.ring(0, 0.005, 1.15, 0.083, 0.017, deep(top));
    if (d.pack && !d.cape && d.hat !== 'space') pack(k, d.pack, d.packc ?? '#ff7da0'); if (d.charm && !d.chain && !d.pearls) charm(k, d.charm, d.charmc ?? '#ff7da0');
    if (d.low === 'bib' && !skirt && !d.gown && !d.coat) { const j = d.legs ?? '#34508f'; k.form(24, 14, j, (q) => [Math.sign(q.x) * Math.abs(q.x) ** 0.6 * 0.115, -0.152 + q.y * 0.012 + q.x * q.x * 0.016 - (shaped ? 0.022 : 0), 0.89 + Math.sign(q.z) * Math.abs(q.z) ** 0.6 * 0.115], cloth(1.2)).box(0, -0.176 - (shaped ? 0.022 : 0), 0.88, 0.1, 0.014, 0.075, deep(j, 0.88), { bev: 0.006 }).ring(0, 0, 0.79, 0.166, 0.018, j, { s: [1.03, 0.84, 1] }); for (const i of [-1, 1]) k.bend([[i * 0.092, -0.158, 0.99], [i * 0.1, -0.13, 1.12], [i * 0.1, 0.01, 1.2], [i * 0.07, 0.135, 1.08], [i * 0.05, 0.142, 0.8]], () => 0.017, j, 7).ball(i * 0.092, -0.172 - (shaped ? 0.022 : 0), 0.985, 0.014, GOLD); }
    if (skirt) { const c = frock ? top : d.legs ?? '#34508f'; k.form(40, 16, c, (q) => { const t = (1 - q.z) / 2, s = Math.hypot(q.x, q.y) || 1, a = Math.atan2(q.y, q.x), hang = d.low === 'long' && !frock ? 0.66 : 0.44, v = 0.162 + (hang > 0.5 ? 0.15 : 0.12) * t ** 1.1, f = 1 + (d.low === 'pleats' && !frock ? 0.075 * Math.min(1, t * 3) * Math.sign(Math.sin(a * 10)) * Math.abs(Math.sin(a * 10)) ** 0.35 : 0.07 * t * Math.sin(a * 12)), e = Math.min(1, s * 2.6); return [(q.x / s) * v * f * e, (q.y / s) * v * 0.86 * f * e, 0.86 - t * hang]; }, (q, v) => { q.multiplyScalar(0.92 + 0.13 * Math.sin(Math.atan2(v.y, v.x) * 12)); }); if (frock) k.ring(0, 0, 0.85, 0.158, 0.015, deep(top, 0.7), { s: [1.03, 0.82, 1] }); }
    if (cut === 'star') { const S5 = Array.from({ length: 5 }, (_, n) => [Math.sin(n * 2.513) * 0.062, Math.cos(n * 2.513) * 0.062]); S5.forEach(([x, z], n) => { const [X, Y] = S5[(n + 1) % 5]; k.link([x, -0.15, 0.96 + z], [X, -0.15, 0.96 + Y], 0.011, top === '#ffc83d' ? '#e2466e' : '#ffc83d'); }); k.ball(0, -0.148, 0.96, 0.026, top === '#ffc83d' ? '#e2466e' : '#ffc83d', [1, 0.35, 1]); }
    if (cut === 'hoodie') { k.form(24, 12, deep(top, 0.9), (q) => [q.x * 0.15, 0.055 + q.y * 0.115, 1.145 + q.z * 0.06 - q.y * 0.02], cloth(1.6)).form(16, 8, deep(top, 0.88), (q) => [q.x * 0.1, -0.142 + q.y * 0.02, 0.81 + Math.sign(q.z) * Math.abs(q.z) ** 0.6 * 0.055]); for (const i of [-1, 1]) k.link([i * 0.03, -0.125, 1.13], [i * 0.036, -0.156, 1.02], 0.006, '#ffffff'); }
    if (cut === 'shirt') { for (const i of [-1, 1]) k.form(10, 8, deep(top, 0.93), (q) => [i * 0.05 + q.x * 0.045, -0.095 + q.y * 0.016 - Math.max(0, -q.z) * 0.025, 1.14 + q.z * 0.034 - i * q.x * 0.016]); k.link([0, -0.142, 1.08], [0, -0.142, 0.74], 0.007, deep(top, 0.86)); for (let n = 0; n < 5; n++) k.ball(0, -0.153, 1.05 - n * 0.068, 0.0085, top === '#ffffff' ? '#8d93a8' : '#ffffff', [1, 0.6, 1]); }
    if (d.num && !st && !d.coat && (!cut || cut === 'seven')) k.link([-0.055, -0.147, 1.03], [0.06, -0.147, 1.03], 0.014, '#2d2350').link([0.06, -0.147, 1.03], [0, -0.147, 0.86], 0.014, '#2d2350');
    if (d.coat) {
      trunk(d.coat, 0.022, 0.58, 1.185); k.form(8, 12, d.top, (q) => [q.x * 0.062 * (0.4 + 0.6 * ((q.z + 1) / 2)), -0.158 + q.y * 0.012, 0.98 + q.z * 0.18]); const edge = d.trim ? GOLD : `#${new Color(d.coat).multiplyScalar(0.72).getHexString()}`;
      for (const i of [-1, 1]) k.link([i * 0.068, -0.155, 1.15], [i * 0.012, -0.176, 0.86], 0.017, edge); for (const z of [0.82, 0.74]) k.ball(0.03, -0.17, z, 0.012, d.trim ? GOLD : '#e8e4ee');
      if (d.trim) k.link([0, -0.17, 1.12], [0, -0.178, 0.92], 0.016, '#b3203c').link([-0.13, -0.155, 1.02], [-0.09, -0.163, 1.02], 0.012, '#ffffff');
    }
    if (d.gown) { k.form(40, 24, d.gown, (q) => { const t = (1 - q.z) / 2, s = Math.hypot(q.x, q.y) || 1, a = Math.atan2(q.y, q.x), w = 0.17 + 0.27 * t ** 1.5, f = 1 + 0.07 * t * Math.sin(a * 11), e = Math.min(1, s * 2.4); return [(q.x / s) * w * f * e, (q.y / s) * (w * 0.86) * f * e, 0.92 - t * 0.82]; }, (c, q) => { const a = Math.atan2(q.y, q.x); c.multiplyScalar(0.92 + 0.14 * Math.sin(a * 11)); }); for (let i = 0; i < 26; i++) { const a = i * 2.4, t = i / 26; k.ball(Math.cos(a) * (0.18 + t * 0.2), Math.sin(a) * (0.16 + t * 0.17), 0.88 - t * 0.6, 0.009, '#fff3c0', [1, 1, 1], { glow: 1.5 }); } k.ring(0, 0, 0.88, 0.163, 0.02, GOLD, { s: [1.03, 0.82, 1] }); }
    else if (!d.belt && !frock) k.ring(0, 0, 0.745, 0.157, 0.014, d.trim ? GOLD : '#4a3526', { s: [1.03, 0.8, 1] });
    if (d.hat === 'space') { k.box(0, 0.22, 0.74, 0.36, 0.2, 0.46, '#dfe5f0', { bev: 0.06 }).box(0, -0.165, 0.92, 0.18, 0.05, 0.13, '#c9d2e3', { bev: 0.015 }).ball(-0.04, -0.195, 1.01, 0.016, '#ff5d5d', [1, 1, 1], { glow: 1.6 }).ball(0.01, -0.195, 1.01, 0.016, '#62c76b', [1, 1, 1], { glow: 1.6 }).box(0.05, -0.195, 0.95, 0.05, 0.01, 0.04, '#3b82f6', { bev: 0, glow: 1.3 }); for (const i of [-1, 1]) k.link([i * 0.1, 0.16, 1.1], [i * 0.09, -0.15, 0.98], 0.022, '#ff7a59'); }
    if (d.bones) { k.link([0, -0.158, 1.1], [0, -0.158, 0.8], 0.013, '#f7f5ee').ring(0, -0.12, 0.76, 0.075, 0.016, '#f7f5ee', { rot: [Math.PI / 2, 0, 0], s: [1.3, 0.7, 1] }); for (let n = 0; n < 4; n++) for (const i of [-1, 1]) k.bend([[0, -0.16, 1.06 - n * 0.062], [i * 0.07, -0.158, 1.075 - n * 0.062], [i * (0.135 - n * 0.008), -0.115, 1.035 - n * 0.062]], () => 0.0115, '#f7f5ee', 6); }
    if (d.apron) k.form(16, 14, d.apron, (q) => [q.x * 0.17, -0.135 + q.y * 0.012 - 0.03 * (1 - q.x * q.x), 0.83 + Math.sign(q.z) * Math.abs(q.z) ** 0.6 * 0.25], cloth(1)).ring(0, 0, 0.86, 0.17, 0.011, d.apron, { s: [1.06, 0.84, 1] });
    if (d.pearls) for (let i = 0; i < 17; i++) { const a = -Math.PI * (0.08 + (i / 16) * 0.84); k.ball(Math.cos(a) * 0.104, -0.03 + Math.sin(a) * 0.128, 1.15 + Math.sin(a) * 0.075, 0.017, '#fff8ee', [1, 1, 1], { glow: 1.12 }); }
    // A cape hangs from the shoulders, with soft folds, and never touches the ground.
    if (d.cape) { k.form(40, 26, d.cape, (q) => { const t = (1 - q.z) / 2, v = Math.max(-1, Math.min(1, q.x * 1.25)), w = 0.2 + 0.17 * t, f = 0.016 * t * Math.sin(v * 13); return [v * w, 0.14 + 0.1 * t - v * v * 0.09 + f + (q.y > 0 ? 0.012 : 0), 1.17 - t * 0.92]; }, (c, q) => { c.multiplyScalar(0.86 + 0.16 * Math.sin(q.x * 16) + (q.z < -0.93 ? 0.2 : 0)); }); for (const i of [-1, 1]) k.ball(i * 0.13, -0.085, 1.135, 0.026, GOLD, [1, 0.6, 1], { glow: 1.2 }); k.link([-0.13, -0.1, 1.135], [0.13, -0.1, 1.135], 0.007, GOLD); }
    if (d.chain) for (let i = 0; i < 15; i++) { const a = -Math.PI * (0.1 + (i / 14) * 0.8); k.ball(Math.cos(a) * 0.1, -0.03 + Math.sin(a) * 0.125, 1.15 + Math.sin(a) * 0.1, 0.014, GOLD, [1, 1, 1], { glow: 1.15 }); }
    if (d.glow) for (let i = 0; i < 12; i++) k.ball(Math.cos(i * 2.4) * 0.215, Math.sin(i * 2.4) * 0.15, 0.78 + i * 0.026, 0.014, '#fff3a0', [1, 1, 1], { glow: 1.6 });
    if (d.belt) k.ring(0, 0, 0.8, 0.175, 0.027, d.belt, { s: [1.03, 0.82, 1] }).box(0.05, -0.165, 0.62, 0.05, 0.02, 0.17, d.belt, { bev: 0.008 }).box(-0.04, -0.165, 0.64, 0.05, 0.02, 0.15, d.belt, { bev: 0.008 });
    this.body.add(k.done()); const face = head(d).fit(SIZE, 0, 0, HEAD).done(); face.position.y = -NECK; this.neck.position.y = NECK; this.neck.add(face); this.body.add(this.neck);
    const L = new Kit(); for (const i of [-1, 1]) L.ball(i * 0.125, -0.302, 0.02, 0.067, skin, [1.08, 0.82, 0.86]).link([i * 0.08, -0.35, -0.005], [i * 0.17, -0.34, -0.005], 0.008, INK);
    this.lids = L.fit(SIZE, 0, 0, HEAD).done(); this.lids.visible = false; this.lids.castShadow = false; this.lids.position.y = -NECK; this.neck.add(this.lids);
    const shoe = d.shoes ?? (d.coat && d.trim ? '#1d1a24' : '#e85a3c'), nail = d.nails ?? `#${new Color(skin).lerp(new Color('#ffffff'), 0.35).getHexString()}`, bare = skirt || !!d.gown || !!d.coat ? 'trousers' : d.low ?? 'trousers', kk = d.kick && d.kick !== 'plain' && !st && d.hat !== 'space' ? d.kick : null, leg = bare === 'wide' ? [0.012, 0.03] : bare === 'cargo' ? [0.012, 0.012] : bare === 'joggers' ? [0.008, 0.008] : bare === 'leggings' ? [-0.012, -0.016] : [0, 0];
    for (const i of [-1, 1]) {
      const long = !!d.coat || d.style === 'hijab' || cut === 'hoodie' || cut === 'shirt' || !!sl?.long, fat = sl?.fat ?? 0, shorts = d.low === 'shorts' && !skirt && !d.gown && !d.coat, m = new Kit(), line = (a: V3, b: V3): V3[] => [0, 1, 2, 3, 4, 5].map((n) => a.map((v, j) => v + ((b[j] - v) * n) / 5) as V3), x = i * 0.075;
      m.ball(0, 0, -0.005, 0.07, over).bend(line([0, 0, 0], [i * 0.045, 0.01, -0.2]), (t) => 0.064 - t * 0.016 + (long ? fat + (sl?.puff ? 0.009 * Math.abs(Math.sin(t * 8)) : 0) : 0), long ? over : skin, 10); if (!long) m.bend(line([0, 0, 0.01], [i * 0.032, 0.006, -0.135]), (t) => 0.07 + t * 0.006 + fat, top, 12, (c, t) => { c.multiplyScalar(t > 0.85 ? 0.82 : 1); });
      const w = new Kit(); w.ball(i * 0.045, 0.01, -0.197, (long ? 0.05 + fat : 0.049), long ? over : skin);
      w.bend(line([i * 0.045, 0.01, -0.19], [x, -0.012, -0.38]), (t) => 0.05 - t * 0.017 + (long ? fat * (1 - t * 0.5) + (sl?.puff ? 0.008 * Math.abs(Math.sin(t * 8)) : 0) : 0), long ? over : skin, 10).form(12, 10, skin, (q) => [x + q.x * 0.024, -0.016 + q.y * 0.042, -0.425 + q.z * 0.05]);
      for (let n = 0; n < 4; n++) { const y = -0.048 + n * 0.022; w.link([x, y, -0.455], [x - i * 0.006, y - 0.003, -0.5 + Math.abs(n - 1.4) * 0.008], 0.0105, skin).ball(x + i * 0.007, y - 0.003, -0.503 + Math.abs(n - 1.4) * 0.008, 0.006, nail); } w.link([x - i * 0.01, -0.045, -0.405], [x - i * 0.022, -0.075, -0.45], 0.0125, skin);
      if (sl?.long) w.ring(x, -0.012, -0.375, 0.036 + fat * 0.6, 0.012, sl.cuff); if (sl?.line) m.link([i * 0.068, 0.005, -0.02], [i * 0.1, 0.01, -0.2], 0.008, sl.line), w.link([i * 0.1, 0.01, -0.2], [x + i * 0.042, -0.01, -0.36], 0.008, sl.line);
      if (d.cuff && i < 0) cuff(w, d.cuff, d.cuffc ?? '#ff7da0', x, sl?.long ? -0.41 : -0.385);
      if (d.watch && i > 0) w.ring(x, -0.012, -0.365, 0.04, 0.011, GOLD).ball(x + 0.038, -0.012, -0.365, 0.024, '#fffbe8', [0.4, 1, 1]); if (d.bag && i < 0) w.form(18, 12, d.bag, (q) => { const p = (v: number) => Math.sign(v) * Math.abs(v) ** 0.45; return [x + p(q.x) * 0.045, p(q.y) * 0.13, -0.68 + p(q.z) * 0.1]; }).ring(x, 0, -0.555, 0.075, 0.01, GOLD, { rot: [0, Math.PI / 2, 0] }).ball(x - 0.045, 0, -0.63, 0.018, GOLD);
      const a = m.done(); a.position.set(i * (0.225 + B.sh * 0.95), SHOULDER, 0); this.arms.push(a); this.body.add(a); const e = w.done(); e.geometry.translate(-i * ELBOW[0], ELBOW[1], ELBOW[2]); e.position.set(i * ELBOW[0], -ELBOW[1], -ELBOW[2]); this.fores.push(e); a.add(e);
      const wrinkle = (c: Color, t: number) => { c.multiplyScalar(1 - 0.09 * Math.max(0, Math.sin(t * 26)) * soft(0.6, 1, t)); };
      const l = new Kit().bend(line([0, 0, 0.03], [0, 0, -KNEE - 0.02]), (t) => 0.092 - t * 0.024 + leg[0], low, 12, wrinkle).ball(0, 0, -KNEE, shorts ? 0.062 : 0.069 + leg[0], shorts ? skin : low).done(), foot = new Kit(), fz = KNEE - HIP;
      foot.bend(line([0, 0, 0.01], [0, 0.012, fz + 0.085]), (t) => (shorts ? 0.06 - t * 0.016 : 0.069 - t * 0.008 + leg[0] + (leg[1] - leg[0]) * t - (bare === 'joggers' && t > 0.75 ? 0.014 : 0)) + 0.008 * Math.sin(t * 3.1), shorts ? skin : low, 12, st ? (c, t) => { if (t > 0.3) c.set(t < 0.45 ? st.c2 : d.top); } : shorts ? undefined : wrinkle).bend(line([0, 0.012, fz + 0.1], [0, 0.012, fz + 0.045]), () => 0.045, st ? d.top : '#ffffff', 10);
      if (bare === 'cargo') foot.box(i * 0.082, 0.012, -0.14, 0.022, 0.09, 0.1, deep(low, 0.86), { bev: 0.008 }).box(i * 0.09, 0.012, -0.065, 0.02, 0.095, 0.03, deep(low, 0.78), { bev: 0.006 }); if (bare === 'joggers') foot.ring(0, 0.012, fz + 0.1, 0.056, 0.014, deep(low, 0.82)); if (bare === 'leggings') foot.link([i * 0.052, 0.008, -0.01], [i * 0.046, 0.012, fz + 0.12], 0.007, '#ffffff'); if (bare === 'wide') foot.ring(0, 0.012, fz + 0.095, 0.092, 0.007, deep(low, 0.8));
      if (kk) kick(foot, kk, shoe, skin, bare === 'trousers' || bare === 'shorts' ? '#ffffff' : low, fz); else foot.form(18, 12, shoe, (q) => { const f = Math.max(0, -q.y); return [q.x * (0.062 + 0.012 * f), -0.045 + q.y * 0.125, fz + 0.048 + (q.z > 0 ? q.z * (0.075 - 0.035 * f) : q.z * 0.03)]; }, (c, q) => { if (q.y < -0.75) c.multiplyScalar(0.88); }).form(18, 6, '#f6f1e8', (q) => { const f = Math.max(0, -q.y); return [q.x * (0.068 + 0.012 * f), -0.045 + q.y * 0.133, fz + 0.016 + q.z * 0.017]; });
      if (!kk) for (let n = 0; n < 3; n++) foot.link([-0.026, -0.07 - n * 0.026, fz + 0.105 - n * 0.012], [0.026, -0.07 - n * 0.026, fz + 0.105 - n * 0.012], 0.006, d.shoes === GOLD ? '#ffffff' : '#f6f1e8');
      l.position.set(i * 0.092, HIP, 0); const sh = foot.done(); sh.position.y = -KNEE; l.add(sh); this.shins.push(sh); this.legs.push(l); this.body.add(l);
    }
    this.add(this.body);
  }
  /** How quick the steps are, so that the feet fit the ground. */
  rate = 1; private pace = 0;
  /** A hand that holds a lead: left, right. */
  lead = [false, false];
  /** Where the left or the right hand is. */
  hand(n: number) { return this.fores[n].localToWorld(new Vector3((n ? 1 : -1) * 0.025, -0.27, 0.05)); }
  /** Behind the wheel: how far beside the middle of the car, and where the wheel is turned. */
  drive: { x: number; z: number; turn: number } | null = null;
  /** A move with the whole body, once. What somebody does with the hands between two moves is `busy`. */
  busy: Move | null = null; doing: { m: Move; t: number; n: number } | null = null; private talks = 0; private turns = 0; private s = rest(); private stands = 0;
  act(m: Move | null) { if (m) this.doing = { m, t: 0, n: this.turns++ }; return this; }
  /** Talks for so many seconds, with both hands. */
  speak(sec = 3) { this.talks = Math.max(this.talks, sec); }
  tick(dt: number) {
    this.t += dt; this.pace += dt * 11 * this.rate;
    if ((this.blink -= dt) < 0) { this.blink = 2 + Math.random() * 4; }
    this.lids.visible = this.blink < 0.12 || this.pose === 'lie';
    const { t, pose, walking, s } = this, ease = 1 - Math.exp(-dt * 13), step = this.pace, run = Math.min(1.2, this.rate), swing = walking ? Math.sin(step) * (0.4 + 0.22 * run) : 0, want = rest(), still = !walking && pose === 'stand', calm = Math.sin(t * 0.55), [l, r] = want.arms;
    // what the pose says
    want.arms.forEach((a: Arm, n) => {
      const i = n ? 1 : -1; a.x = swing * i; a.z = 0.05 + Math.sin(t * 2) * 0.02; a.e = walking ? -0.3 - 0.35 * Math.max(0, -swing * i) - 0.3 * Math.max(0, run - 0.7) : -0.13;
      if (pose === 'up') { a.x = 0; a.z = 2.45 + Math.sin(t * 15 + n) * 0.2; a.e = -0.15; a.f = 0.2; } else if (pose === 'hold') { a.x = -0.95; a.e = -0.5; a.f = -0.08; } else if (pose === 'sit') { a.x = -0.5; a.e = -0.62; a.f = -0.12; } else if (pose === 'lie') { a.x = 0; a.e = -0.1; }
      if (this.lead[n] && pose === 'stand') { a.x = -0.3 + swing * i * 0.15; a.z = 0.24; a.e = -0.3; }
    });
    if (walking) { want.lean = 0.05 + 0.05 * Math.max(0, run - 0.6); want.twist = Math.sin(step) * 0.09; } else if (pose !== 'lie') { want.tilt = calm * 0.012; want.look = Math.sin(t * 0.43) * Math.sin(t * 0.19 + 1) * 0.3; want.nod = Math.sin(t * 0.31) * 0.03; }
    if (pose === 'wave') shape('wave', 0.8 + (t % 0.6283), want);
    // moves on top of it: one that was asked for, talking, or the work of somebody behind a counter
    this.stands = still ? this.stands + dt : 0; if (this.talks > 0) this.talks -= dt; if (!this.doing && this.talks > 0 && (still || pose === 'sit')) this.act('talk'); if (!this.doing && this.busy && this.stands > 1 && Math.sin(t * 0.6) > -0.35) this.act(this.busy);
    const d = this.doing; if (d) { d.t += dt; if (d.t >= LONG[d.m]) this.doing = null; else if (!this.drive && (pose === 'stand' || pose === 'sit')) { const lead = this.lead.map((on, n) => (on ? { ...want.arms[n] } : null)); shape(d.m, d.t, want, d.n); if (walking || pose === 'sit') { want.crouch = 0; want.lean = Math.min(want.lean, 0.1); } lead.forEach((a, n) => { if (a) want.arms[n] = a; }); } }
    // Both hands on the wheel. They go round with it, and the eyes look where the car goes.
    if (this.drive) { const w = this.drive.turn; for (const [a, i] of [[l, -1], [r, 1]] as const) { a.x = -0.62 + i * w * 0.3; a.e = -0.72 + i * w * 0.22; a.z = -0.12; a.f = -0.3 - i * w * 0.12; } want.look = w * 0.42; want.tilt = -w * 0.05; want.lean = 0.03; want.nod = 0.02; }
    for (const q of PARTS) s[q] += (want[q] - s[q]) * ease; for (const n of [0, 1]) for (const q of JOINT) s.arms[n][q] += (want.arms[n][q] - s.arms[n][q]) * ease;
    this.arms.forEach((a, n) => { const i = n ? 1 : -1, q = s.arms[n]; a.rotation.set(q.x, 0, i * q.z); this.fores[n].rotation.set(q.e, 0, i * q.f); });
    this.neck.rotation.set(s.nod, s.look, s.roll, 'YXZ');
    const c = s.crouch, thigh = -0.95 * c, knee = 1.65 * c;
    this.legs.forEach((l_, n) => {
      const i = n ? 1 : -1, x = pose === 'sit' ? (this.astride ? -0.95 : -1.45) : pose === 'up' ? Math.sin(t * 15 + n * 3) * 0.4 : -swing * i, bend = pose === 'sit' ? (this.astride ? 1.05 : 1.4) : pose === 'up' ? 0.3 : walking ? 0.12 + Math.max(0, Math.cos(step) * i) * 0.85 : 0;
      this.hips[n] += (x - this.hips[n]) * ease; this.knees[n] += (bend - this.knees[n]) * ease; l_.rotation.set(this.hips[n] + thigh - s.lean, -s.twist, this.astride && pose === 'sit' ? i * 0.42 : 0); this.shins[n].rotation.x = this.knees[n] + knee;
    });
    this.sink += ((pose === 'sit' ? SINK : 0) - this.sink) * ease;
    // The back bends at the hips, and the feet stay where they are.
    const down = HIP - KNEE * Math.cos(thigh) - (HIP - KNEE) * Math.cos(thigh + knee);
    this.body.rotation.set(s.lean, s.twist, s.tilt); this.body.position.set((this.drive?.x ?? 0) + Math.sin(s.tilt) * HIP, (walking ? Math.abs(Math.cos(step)) * 0.035 : 0) - this.sink - down + HIP * (1 - Math.cos(s.lean)), (this.drive?.z ?? 0) - Math.sin(s.lean) * HIP);
    this.body.scale.y = 1 + Math.sin(t * 2.2) * 0.004;
  }
}

/** Only the head, for the pictures in the make-over. */
export const bust = (d: Dress) => head(d).done();
