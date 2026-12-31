// Original music, written as numbers and played by simple waves. One tune for each part of the world, and for the feasts.
// Each line is one bar. A number is a step of the scale (0 is home, 7 is home one octave up), a dot is a rest.

export type Mood = 'town' | 'island' | 'cosy' | 'neon' | 'breeze' | 'beat' | 'city' | 'snow' | 'meadow' | 'evening' | 'market' | 'space' | 'fiesta' | 'spooky' | 'bells' | 'birthday';
interface Song { bpm: number; root: number; scale: number[]; voice: 'pluck' | 'wood' | 'soft'; parts: Record<string, [number, string][]>; order: string; drum: boolean }
const MAJOR = [0, 2, 4, 5, 7, 9, 11], DORIAN = [0, 2, 3, 5, 7, 9, 10], MINOR = [0, 2, 3, 5, 7, 8, 10];

/** The first number of each bar is its chord. */
export const SONGS: Record<Mood, Song> = {
  town: { bpm: 112, root: 60, scale: MAJOR, voice: 'pluck', drum: true, order: 'ABAC', parts: {
    A: [[0, '4 . 2 . 4 5 4 .'], [5, '5 . 4 . 2 . . .'], [3, '3 . 5 . 7 . 5 .'], [4, '4 . 3 . 1 . . .'], [0, '0 . 2 . 4 . 2 4'], [5, '7 . . 5 4 . 2 .'], [4, '3 . 2 . 1 . 4 .'], [0, '0 . . . . . . .']],
    B: [[3, '7 . 7 5 . 3 . .'], [0, '4 . 4 2 . 0 . .'], [3, '5 . 3 . 5 7 8 .'], [4, '8 . . . 6 . . .'], [3, '7 . 7 5 . 3 . .'], [0, '4 . 4 2 . 4 . .'], [1, '3 . 1 . 3 . 5 .'], [4, '4 . . 4 . . 1 .']],
    C: [[5, '. . 5 . 7 . 9 .'], [3, '. . 7 . 5 . 3 .'], [0, '. . 4 . 7 . 4 .'], [4, '. . 6 . 4 . 1 .'], [5, '. . 5 . 7 . 9 .'], [3, '. . 10 . 9 . 7 .'], [4, '8 . 6 . 4 . 1 .'], [0, '0 . . . . . . .']],
  } },
  island: { bpm: 94, root: 57, scale: DORIAN, voice: 'wood', drum: true, order: 'ABCA', parts: {
    A: [[0, '0 . . 4 . 3 4 .'], [3, '5 . 3 . . 0 . .'], [0, '2 . . 4 . 7 . 4'], [6, '6 . 4 . 3 . . .'], [0, '0 . . 4 . 3 4 .'], [3, '7 . 5 . . 3 . .'], [6, '1 . 3 . 4 . 3 .'], [0, '0 . . . . . 0 .']],
    B: [[2, '. 9 . 8 . 6 4 .'], [6, '. 8 . 6 . 4 3 .'], [3, '. 7 . 5 . 3 . .'], [0, '4 . . . 2 . 4 .'], [2, '. 9 . 8 . 6 4 .'], [6, '. 8 . 10 . 8 6 .'], [3, '7 . 5 . 3 . 5 .'], [0, '4 . . . . . . .']],
    C: [[0, '0 . 0 . 2 . . .'], [0, '4 . 4 . 2 . . .'], [3, '3 . 3 . 5 . . .'], [3, '7 . . . 5 . 3 .'], [6, '6 . . 4 . . 3 .'], [6, '1 . . 3 . . 4 .'], [0, '2 . . . 0 . . .'], [0, '. . . . . . . .']],
  } },
  cosy: { bpm: 84, root: 65, scale: MAJOR, voice: 'soft', drum: false, order: 'AB', parts: {
    A: [[0, '4 . . 2 . 4'], [3, '5 . . . . 3'], [0, '4 . 2 0 . .'], [4, '1 . . . . .'], [5, '2 . . 4 . 5'], [3, '7 . . 5 . 3'], [4, '4 . 3 1 . .'], [0, '0 . . . . .']],
    B: [[3, '5 . . 7 . .'], [0, '4 . . 2 . .'], [1, '3 . 4 5 . .'], [4, '4 . . . . .'], [3, '7 . . 9 . 7'], [0, '4 . . 2 . 0'], [4, '1 . . 3 . 1'], [0, '0 . . . . .']],
  } },
  // The radio in the car.
  neon: { bpm: 104, root: 57, scale: MINOR, voice: 'pluck', drum: true, order: 'AABA', parts: {
    A: [[0, '0 4 7 4 0 4 7 9'], [5, '. 7 5 . 4 . 2 .'], [2, '2 6 9 6 2 6 9 8'], [6, '. 8 6 . 5 . 3 .']],
    B: [[3, '7 . . 9 . . 7 .'], [4, '8 . . 6 . . 4 .'], [5, '9 . . 7 . . 5 .'], [6, '8 . 9 . 8 . 6 .']],
  } },
  breeze: { bpm: 76, root: 62, scale: MAJOR, voice: 'soft', drum: false, order: 'AB', parts: {
    A: [[0, '. . 4 . 6 . 4 .'], [3, '. . 5 . 7 . . .'], [1, '. . 3 . 5 . 3 .'], [4, '. . 4 . 1 . . .']],
    B: [[5, '7 . . . 9 . 7 .'], [3, '5 . . . 3 . . .'], [1, '3 . 5 . 8 . . .'], [4, '6 . . 4 . . . .']],
  } },
  beat: { bpm: 122, root: 55, scale: DORIAN, voice: 'wood', drum: true, order: 'ABAC', parts: {
    A: [[0, '0 0 . 0 . 2 . 4'], [0, '. 4 . 2 0 . . .'], [3, '3 3 . 3 . 5 . 7'], [4, '. 7 . 6 4 . . .']],
    B: [[6, '6 . 6 . 4 . 6 .'], [3, '5 . 5 . 3 . 5 .'], [0, '4 . 4 . 2 . 0 .'], [0, '. . 0 2 4 . . .']],
    C: [[0, '7 . 4 7 . 4 7 .'], [6, '6 . 3 6 . 3 6 .'], [3, '7 . 5 3 . 5 7 .'], [4, '8 . 6 . 4 . . .']],
  } },
  // One tune for each part of the world.
  city: { bpm: 118, root: 62, scale: DORIAN, voice: 'pluck', drum: true, order: 'ABAC', parts: {
    A: [[0, '4 . 4 2 . 4 . 7'], [3, '. 5 . 5 3 . . .'], [0, '4 . 4 2 . 0 . 2'], [6, '. 3 . 1 -1 . . .']],
    B: [[2, '6 . 8 . 9 . 8 6'], [3, '7 . . 5 . . 3 .'], [4, '6 . 8 . 6 . 4 .'], [0, '2 . 4 . 0 . . .']],
    C: [[5, '9 . 7 5 . 7 9 .'], [6, '8 . 6 4 . 6 8 .'], [3, '7 7 . 5 . 5 3 .'], [4, '4 . . 6 . . 8 .']],
  } },
  snow: { bpm: 88, root: 67, scale: MAJOR, voice: 'soft', drum: false, order: 'ABAC', parts: {
    A: [[0, '4 . 2 4 . 2'], [5, '7 . . 5 . .'], [3, '5 . 3 5 . 3'], [4, '4 . . 1 . .']],
    B: [[1, '3 . 5 8 . .'], [4, '6 . 4 1 . .'], [0, '2 . 4 7 . .'], [5, '5 . 4 2 . .']],
    C: [[3, '7 . 5 3 . 5'], [4, '8 . 6 4 . 6'], [0, '9 . 7 4 . 2'], [0, '0 . . . . .']],
  } },
  meadow: { bpm: 100, root: 67, scale: MAJOR, voice: 'wood', drum: true, order: 'AABA', parts: {
    A: [[0, '0 2 4 . 2 . 0 .'], [3, '3 5 7 . 5 . . .'], [0, '4 . 2 4 . 2 0 .'], [4, '1 . 1 2 1 . -3 .']],
    B: [[5, '5 . 7 . 5 4 2 .'], [3, '3 . 5 . 3 2 0 .'], [1, '1 . 3 . 5 . 3 .'], [4, '4 . . 4 . 1 . .']],
  } },
  evening: { bpm: 78, root: 60, scale: MAJOR, voice: 'soft', drum: false, order: 'ABAC', parts: {
    A: [[0, '. 2 . 4 . 6 . 4'], [5, '. 2 . 4 . 7 . .'], [1, '. 3 . 5 . 7 . 5'], [4, '. 3 . 1 . 4 . .']],
    B: [[3, '7 . . 5 . . 3 .'], [2, '6 . . 4 . . 2 .'], [1, '5 . . 3 . . 1 .'], [0, '4 . . . . . . .']],
    C: [[5, '9 . . . 7 . . .'], [3, '. . 5 . 7 . . .'], [4, '8 . . 6 . . 4 .'], [0, '0 . . . . . . .']],
  } },
  market: { bpm: 108, root: 65, scale: MAJOR, voice: 'wood', drum: true, order: 'ABAB', parts: {
    A: [[0, '4 . 5 . 4 2 . 0'], [5, '. 2 . 4 5 . . .'], [1, '3 . 4 . 3 1 . -1'], [4, '. 1 . 3 4 . . .']],
    B: [[3, '5 . 5 7 . 5 3 .'], [0, '4 . 4 7 . 4 2 .'], [4, '1 . 3 . 4 . 6 .'], [0, '7 . . . 0 . . .']],
  } },
  space: { bpm: 70, root: 57, scale: MAJOR, voice: 'soft', drum: false, order: 'AB', parts: {
    A: [[0, '. . . 4 . . 8 .'], [2, '. . . 6 . . 9 .'], [5, '7 . . . . 4 . .'], [3, '. . 5 . . . 10 .']],
    B: [[1, '8 . . . 5 . . .'], [4, '. . 6 . . . 11 .'], [0, '9 . . . . . 4 .'], [0, '. . . . 2 . . .']],
  } },
  // For the feasts.
  fiesta: { bpm: 126, root: 62, scale: MAJOR, voice: 'pluck', drum: true, order: 'AABC', parts: {
    A: [[0, '4 . 4 5 . 4 2 .'], [0, '4 . 7 . 4 . 2 .'], [4, '3 . 3 4 . 3 1 .'], [4, '3 . 6 . 3 . 1 .']],
    B: [[3, '5 7 . 5 7 . 9 .'], [0, '4 7 . 4 7 . 9 .'], [4, '8 . 6 8 . 6 4 .'], [0, '7 . 4 . 7 . . .']],
    C: [[5, '9 . 9 7 . 5 7 .'], [3, '7 . 7 5 . 3 5 .'], [4, '4 . 6 . 8 . 6 .'], [0, '7 7 . 7 . . . .']],
  } },
  spooky: { bpm: 92, root: 57, scale: [0, 2, 3, 5, 7, 8, 11], voice: 'pluck', drum: true, order: 'ABAC', parts: {
    A: [[0, '0 . 2 . 4 . 2 .'], [3, '5 . . 4 3 . . .'], [0, '0 . 2 . 4 . 7 .'], [4, '6 . . 4 . . . .']],
    B: [[5, '. 5 . 5 . 4 . 2'], [3, '. 3 . 3 . 2 . 0'], [4, '1 . 1 . -1 . 1 .'], [0, '0 . . . . . . .']],
    C: [[0, '7 . 6 . 7 . 4 .'], [5, '5 . 4 . 5 . 2 .'], [4, '4 . 3 . 1 . -1 .'], [0, '0 . 0 . . . . .']],
  } },
  bells: { bpm: 104, root: 65, scale: MAJOR, voice: 'soft', drum: false, order: 'ABAC', parts: {
    A: [[0, '7 . 4 . 7 . 9 .'], [4, '8 . . 6 . . 4 .'], [5, '5 . 7 . 9 . 7 .'], [3, '5 . . . . . . .']],
    B: [[1, '3 . 5 . 8 . 5 .'], [4, '6 . 4 . 8 . 6 .'], [0, '7 . . 9 . . 11 .'], [4, '8 . . . . . . .']],
    C: [[3, '10 . 9 . 7 . 5 .'], [0, '9 . 7 . 4 . 2 .'], [4, '1 . 4 . 6 . 8 .'], [0, '7 . . . . . . .']],
  } },
  // The old birthday song, which belongs to everybody.
  birthday: { bpm: 126, root: 65, scale: MAJOR, voice: 'pluck', drum: false, order: 'A', parts: {
    A: [[0, '. . . . -3 -3'], [0, '-2 . -3 . 0 .'], [4, '-1 . . . -3 -3'], [4, '-2 . -3 . 1 .'], [0, '0 . . . -3 -3'], [0, '4 . 2 . 0 .'], [3, '-1 . -2 . 3 3'], [0, '2 . 0 . 1 .'], [0, '0 . . . . .']],
  } },
};
export const bars = (song: Song) => [...song.order].flatMap((p) => song.parts[p]);
export const pitch = (song: Song, step: number, octave = 0) => 440 * 2 ** ((song.root + song.scale[((step % 7) + 7) % 7] + 12 * (Math.floor(step / 7) + octave) - 69) / 12);

let hiss: AudioBuffer | null = null;
/** Writes one bar into the sound machine, starting at time t. Returns how long it lasts. */
export function playBar(ctx: BaseAudioContext, out: AudioNode, song: Song, n: number, t: number): number {
  const all = bars(song), [chord, line] = all[n % all.length];
  const steps = line.split(' '), eighth = 30 / song.bpm;
  const note = (f: number, at: number, len: number, vol: number, type: OscillatorType, attack = 0.008) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, at + len);
    o.connect(g).connect(out);
    o.start(at); o.stop(at + len + 0.03);
  };
  steps.forEach((s, i) => {
    if (s === '.') return;
    const f = pitch(song, Number(s)), at = t + i * eighth;
    if (song.voice === 'pluck') { note(f, at, 0.42, 0.15, 'triangle'); note(f * 2, at, 0.16, 0.035, 'sine'); }
    if (song.voice === 'wood') { note(f, at, 0.5, 0.19, 'sine', 0.004); note(f * 4, at, 0.09, 0.05, 'sine', 0.003); }
    if (song.voice === 'soft') { note(f, at, 1.3, 0.15, 'sine', 0.03); note(f * 2, at, 0.6, 0.02, 'sine', 0.02); }
  });
  const half = steps.length === 6 ? 3 : 4;
  note(pitch(song, chord, -2), t, eighth * half * 0.95, 0.17, 'triangle', 0.015); // bass
  note(pitch(song, chord + (n % 2 ? 4 : 2), -2), t + half * eighth, eighth * half * 0.8, 0.12, 'triangle', 0.015);
  for (const i of song.voice === 'soft' ? [1, 2, 4, 5] : [2, 6]) for (const k of [0, 2, 4]) note(pitch(song, chord + k, -1), t + i * eighth, song.voice === 'soft' ? 0.7 : 0.24, 0.035, 'triangle', 0.012);
  if (song.drum) {
    if (!hiss) { hiss = new AudioBuffer({ length: 4000, sampleRate: 44100 }); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    for (let i = 0; i < 8; i++) {
      const b = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), at = t + i * eighth;
      b.buffer = hiss; f.type = 'highpass'; f.frequency.value = 6000;
      g.gain.setValueAtTime(i % 4 === 2 ? 0.05 : 0.018, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.06);
      b.connect(f).connect(g).connect(out); b.start(at); b.stop(at + 0.08);
    }
  }
  return steps.length * eighth;
}
