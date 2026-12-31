// Tunes to play, one key after the other. All are very old songs that belong to everybody, or our own. No drawing here.
export interface Tune { name: string; from: string; keys: number[]; /** How long each note is, in beats. */ long: number[] }
const t = (name: string, from: string, s: string): Tune => { const p = s.split(' ').map((x) => x.split(':')); return { name, from, keys: p.map(([a]) => KEYS[a]), long: p.map(([, b]) => Number(b ?? 1)) }; };
const KEYS: Record<string, number> = { c: 60, d: 62, e: 64, f: 65, g: 67, a: 69, b: 71, C: 72, D: 74, E: 76 };
export const WHITE = Object.values(KEYS), BLACK = [61, 63, 0, 66, 68, 70, 0, 73, 75];
export const NAMES_ = ['C', 'D', 'E', 'F', 'G', 'A', 'B', 'C', 'D', 'E'];
export const TUNES: Tune[] = [
  t('Little star', 'A French tune, more than 250 years old', 'c c g g a a g:2 f f e e d d c:2'), t('Ode to Joy', 'Ludwig van Beethoven wrote it when he could no longer hear', 'e e f g g f e d c c d e e:1.5 d:0.5 d:2'),
  t('Brother John', 'A round: two can play it, one a little later', 'c d e c c d e c e f g:2 e f g:2'), t('Seven', 'Our own town song', 'c e g C b g a:2 f a C D C a g:2 e g c:2'),
];
/** The right key goes on. A wrong one sounds, and simply waits. */
export const press = (tune: Tune, at: number, key: number) => (tune.keys[at] === key ? at + 1 : at);
