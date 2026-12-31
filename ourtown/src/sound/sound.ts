// Every sound is made here from simple waves. Silent until the sound or music button is on.
import { playBar, SONGS, type Mood } from './music.ts';

let ctx: AudioContext | null = null;
let on = false;

export const soundOn = () => on;
export function setSound(v: boolean) { on = v; if (v) wake(); }

/** iPadOS only lets sound start from a touch, so this is called on touches. */
export function wake() {
  if ((!on && !playing) || document.hidden) return;
  ctx ??= new AudioContext();
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

// ---- music: a few bars are written ahead, so it never stumbles while the child plays
let playing = false, mood: Mood = 'town', bus: GainNode | null = null, bar = 0, next = 0, quiet = 0;
const LOUD = 0.8;
export const musicOn = () => playing;
export function setMusic(v: boolean) { playing = v; if (v) wake(); else fade(); }
export function setMood(m: Mood) { if (m === mood) return; mood = m; fade(); }
/** The old tune fades out, and the next one starts from its first bar. */
function fade() {
  if (ctx && bus) { const b = bus; b.gain.cancelScheduledValues(ctx.currentTime); b.gain.setTargetAtTime(0, ctx.currentTime, 0.15); setTimeout(() => b.disconnect(), 1200); }
  bus = null; bar = 0;
}
/** The birthday song, once. Returns how many seconds it lasts, also when all is silent. */
export function sing(): number { const long = 9 * 6 * (30 / SONGS.birthday.bpm); if ((!on && !playing) || !ctx || ctx.state !== 'running') return long; duck(long + 0.5); const out = ctx.createGain(); out.gain.value = 1.1; out.connect(ctx.destination); let t = ctx.currentTime + 0.1; for (let i = 0; i < 9; i++) t += playBar(ctx, out, SONGS.birthday, i, t); setTimeout(() => out.disconnect(), (long + 2) * 1000); return long; }
/** Softer while something is read aloud or the radio plays. */
export function duck(secs: number) { quiet = Math.max(quiet, performance.now() + secs * 1000); }
setInterval(() => {
  if (!playing || !ctx || ctx.state !== 'running') return;
  if (!bus) { bus = ctx.createGain(); bus.gain.value = LOUD; bus.connect(ctx.destination); next = ctx.currentTime + 0.25; }
  if (next < ctx.currentTime) next = ctx.currentTime + 0.1; // after a sleep
  while (next < ctx.currentTime + 1.2) next += playBar(ctx, bus, SONGS[mood], bar++, next);
  const speaking = 'speechSynthesis' in window && speechSynthesis.speaking;
  bus.gain.setTargetAtTime(speaking || performance.now() < quiet ? LOUD * 0.2 : LOUD, ctx.currentTime, 0.2);
}, 250);
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => { if (document.hidden) ctx?.suspend().catch(() => {}); else wake(); });
  for (const n of ['pointerup', 'touchend', 'click']) document.addEventListener(n, wake, true);
}

function tone(f0: number, f1: number, len: number, vol = 0.2, type: OscillatorType = 'sine', wait = 0) {
  if (!on || !ctx || ctx.state !== 'running') return;
  const t = ctx.currentTime + wait;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}

const SCALE = [392, 440, 494, 587, 659, 784, 880];
export const sfx = {
  lift: () => tone(320, 560, 0.09, 0.1),
  land: () => tone(210, 90, 0.14, 0.22),
  bounce: () => { tone(260, 110, 0.12, 0.2); tone(230, 100, 0.1, 0.1, 'sine', 0.2); },
  count: (n: number) => tone(SCALE[(n - 1) % 7], SCALE[(n - 1) % 7] * 1.01, 0.3, 0.2, 'triangle'),
  bell: () => { tone(1180, 1170, 1.1, 0.14); tone(1770, 1760, 0.7, 0.06); tone(2950, 2940, 0.35, 0.04); },
  whistle: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 1900 : 2080, i % 2 ? 2080 : 1900, 0.06, 0.07, 'triangle', i * 0.05); },
  drip: () => { for (let i = 0; i < 5; i++) tone(700 + i * 90, 1300 + i * 60, 0.08, 0.1, 'sine', i * 0.09); },
  munch: () => { for (let i = 0; i < 3; i++) tone(170, 90, 0.07, 0.16, 'square', i * 0.13); },
  burp: () => tone(130, 62, 0.42, 0.2, 'sawtooth'),
  baa: () => { for (let i = 0; i < 5; i++) tone(i % 2 ? 360 : 330, i % 2 ? 330 : 360, 0.09, 0.09, 'sawtooth', i * 0.07); },
  whee: () => tone(1100, 380, 0.8, 0.1, 'triangle'),
  giggle: () => { for (let i = 0; i < 4; i++) tone(620 - i * 40, 800 - i * 40, 0.08, 0.1, 'triangle', i * 0.1); },
  dress: () => { tone(300, 900, 0.22, 0.12, 'triangle'); tone(900, 1200, 0.18, 0.08, 'sine', 0.18); },
  quack: () => { tone(620, 380, 0.13, 0.12, 'sawtooth'); tone(600, 360, 0.15, 0.12, 'sawtooth', 0.17); },
  tune: () => { if (on) duck(5.3); for (let i = 0; i < 24; i++) { tone(SCALE[(i * 3 + (i >> 2)) % 7] / (i % 4 ? 1 : 2), SCALE[(i * 3 + (i >> 2)) % 7] / (i % 4 ? 1 : 2), 0.2, 0.09, 'triangle', i * 0.22); if (i % 2 === 0) tone(120, 50, 0.12, 0.16, 'sine', i * 0.22); } },
  blend: () => { tone(90, 210, 0.5, 0.12, 'sawtooth'); tone(210, 180, 0.7, 0.12, 'sawtooth', 0.45); tone(180, 60, 0.35, 0.12, 'sawtooth', 1.1); },
  cheer: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.5, 0.14, 'triangle', i * 0.09)),
};

/** Reads words aloud with the iPad's own voice, only when a child asks. */
export function speak(text: string) {
  if (!('speechSynthesis' in window)) return;
  const all = speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
  const voice =
    all.find((v) => v.name.startsWith('Samantha')) ?? all.find((v) => v.localService && v.default) ??
    all.find((v) => v.localService) ?? all[0];
  const u = new SpeechSynthesisUtterance(text);
  if (voice) u.voice = voice;
  u.lang = voice?.lang ?? 'en-US';
  u.rate = 0.85;
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

// ---- instruments
export type Voice = 'piano' | 'guitar' | 'flute' | 'synth';
/** One note, by its number on the keyboard: 60 is the middle C. */
export function note(n: number, v: Voice = 'piano', wait = 0) {
  if (!on || !ctx || ctx.state !== 'running') return; const f = 440 * 2 ** ((n - 69) / 12), t = ctx.currentTime + wait, len = { piano: 1.5, guitar: 1.1, flute: 0.7, synth: 0.5 }[v], out = ctx.createGain(), low = ctx.createBiquadFilter(); low.type = 'lowpass'; low.frequency.setValueAtTime(v === 'guitar' ? 2600 : 5200, t); low.frequency.exponentialRampToValueAtTime(v === 'flute' ? 3000 : 700, t + len);
  out.gain.setValueAtTime(0.0001, t); out.gain.exponentialRampToValueAtTime(v === 'synth' ? 0.09 : 0.2, t + (v === 'flute' ? 0.06 : 0.006)); out.gain.exponentialRampToValueAtTime(0.0001, t + len); low.connect(out).connect(ctx.destination);
  for (const [m, g] of { piano: [[1, 1], [2, 0.4], [3, 0.18], [4.01, 0.08]], guitar: [[1, 1], [2, 0.6], [3, 0.35], [5, 0.12]], flute: [[1, 1], [2, 0.1]], synth: [[1, 1], [1.006, 1], [0.5, 0.6]] }[v]) { const o = ctx.createOscillator(), a = ctx.createGain(); o.type = v === 'synth' ? 'sawtooth' : v === 'guitar' ? 'triangle' : 'sine'; o.frequency.value = f * m; a.gain.value = g; o.connect(a).connect(low); o.start(t); o.stop(t + len + 0.05); }
}
let hiss: AudioBuffer | null = null;
function air(len: number, vol: number, from: number, kind: BiquadFilterType, wait = 0) {
  if (!on || !ctx || ctx.state !== 'running') return; if (!hiss) { hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = ctx.currentTime + wait, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = hiss; f.type = kind; f.frequency.value = from; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len); s.connect(f).connect(g).connect(ctx.destination); s.start(t); s.stop(t + len);
}
export const DRUMS = { boom: () => tone(150, 42, 0.32, 0.4), snare: () => { air(0.16, 0.2, 1800, 'highpass'); tone(210, 130, 0.1, 0.16, 'triangle'); }, hat: () => air(0.05, 0.12, 7000, 'highpass'), tom: () => tone(230, 90, 0.26, 0.28), clap: () => { air(0.03, 0.2, 1500, 'bandpass'); air(0.1, 0.2, 1500, 'bandpass', 0.03); }, crash: () => air(1.1, 0.16, 5000, 'highpass') } as const;
export type Drum = keyof typeof DRUMS;
export const horn = () => { tone(415, 410, 0.42, 0.12, 'sawtooth'); tone(523, 518, 0.42, 0.1, 'sawtooth'); };
export const siren = () => { for (let i = 0; i < 4; i++) tone(i % 2 ? 620 : 830, i % 2 ? 610 : 820, 0.34, 0.05, 'triangle', i * 0.36); };
/** The hum of a car. Higher when it is faster, and off with a negative number. */
let hum: { a: OscillatorNode; b: OscillatorNode; f: BiquadFilterNode; g: GainNode } | null = null;
export function engine(rev: number, push = 0) {
  if (rev < 0 || !on || !ctx || ctx.state !== 'running') { if (hum) { const h = hum; hum = null; h.g.gain.setTargetAtTime(0, h.g.context.currentTime, 0.08); h.a.stop(h.g.context.currentTime + 0.5); h.b.stop(h.g.context.currentTime + 0.5); } return; }
  if (!hum) { const a = ctx.createOscillator(), b = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; g.gain.value = 0; a.connect(f); b.connect(f); f.connect(g).connect(ctx.destination); a.start(); b.start(); hum = { a, b, f, g }; }
  const t = ctx.currentTime, hz = 42 + rev * 95; hum.a.frequency.setTargetAtTime(hz, t, 0.05); hum.b.frequency.setTargetAtTime(hz / 2, t, 0.05); hum.f.frequency.setTargetAtTime(220 + rev * 700 + push * 300, t, 0.08); hum.g.gain.setTargetAtTime(0.02 + push * 0.03 + rev * 0.012, t, 0.08);
}
export const screech = () => air(0.35, 0.07, 2400, 'bandpass');
export const pop = () => { air(0.5, 0.14, 900, 'lowpass'); tone(90, 40, 0.3, 0.2); };
