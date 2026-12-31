// Making music with your fingers: piano, guitar, drums. At home, on the big stage, and together with a friend on another iPad.
import type { Play } from './play.ts';
import { DRUMS, note, sfx, soundOn, type Drum, type Voice } from './sound/sound.ts';
import { el, wide } from './ui.ts';
import { BLACK, NAMES_, press, TUNES, WHITE } from './world/tunes.ts';

export type Tool = 'piano' | 'guitar' | 'drums' | 'synth';
/** What a friend plays: heard here at once. */
export function hear(tool: Tool, n: number) { const b = document.querySelector<HTMLElement>(`.jam [data-n="${tool}${n}"]`); if (b) { b.classList.add('friend'); setTimeout(() => b.classList.remove('friend'), 220); } if (tool === 'drums') { const d = Object.values(DRUMS)[n]; d?.(); } else note(n, tool as Voice); }
const DRUM_NAMES: Record<Drum, string> = { boom: 'Boom', snare: 'Snare', hat: 'Tick', tom: 'Tom', clap: 'Clap', crash: 'Crash' };
export class Jam {
  /** Sends each note to the friends in a visit. */ share: ((tool: Tool, n: number) => void) | null = null; private beat = 0; private n = 0;
  constructor(private g: Play) {}
  open(tool: Tool, done?: (played: number) => void, stage = false) {
    document.querySelector('.page.jam')?.remove(); clearInterval(this.beat); this.beat = 0; const page = el(`page jam ${stage ? 'gig' : ''}`), sheet = el('sheet wide'), keys = el(tool === 'drums' ? 'pads' : tool === 'guitar' ? 'strings' : 'piano'), said = el('said', soundOn() ? 'Play whatever you like, or choose a tune.' : 'The sound is off. Turn it on with the button here.'); let song = -1, at = 0, played = 0;
    const show = () => { for (const b of keys.querySelectorAll<HTMLElement>('[data-n]')) b.classList.toggle('next', song >= 0 && b.dataset.n === `${tool}${TUNES[song].keys[at]}`); };
    const hit = (n: number, b: HTMLElement) => {
      played++; b.classList.add('down'); setTimeout(() => b.classList.remove('down'), 160); if (tool === 'drums') Object.values(DRUMS)[n](); else note(n, tool as Voice); this.share?.(tool, n);
      if (song < 0) return; const q = TUNES[song], was = at; at = press(q, at, n); if (at === was) { said.textContent = 'That one sounds nice, too. The golden key comes next.'; return; } said.textContent = `${q.name}: ${at} of ${q.keys.length}`; if (at === q.keys.length) { said.textContent = `You played "${q.name}"! ${q.from}.`; sfx.cheer(); song = -1; const t = this.g.t, key = `tune-${TUNES.indexOf(q)}`; if (!t.told.includes(key)) { t.told.push(key); t.stars++; t.fame++; this.g.money(true); } t.paths.music.n++; this.g.keep(true); } show();
    };
    const key = (n: number, label: string, cls: string) => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.dataset.n = `${tool}${n}`; b.setAttribute('aria-label', label); b.append(el('', label, 'span')); b.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(n, b); }); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); hit(n, b); } }); return b; };
    if (tool === 'drums') (Object.keys(DRUMS) as Drum[]).forEach((d, i) => keys.append(key(i, DRUM_NAMES[d], `pad p${i}`))); else if (tool === 'guitar') WHITE.forEach((n, i) => keys.append(key(n, NAMES_[i], 'string')));
    else { WHITE.forEach((n, i) => { const w = key(n, NAMES_[i], 'white'); keys.append(w); }); BLACK.forEach((n, i) => { if (n) { const b = key(n, 'Black key', 'black'); b.style.left = `${(i + 1) * 10}%`; keys.append(b); } }); }
    const row = el('pair'); if (tool !== 'drums') TUNES.forEach((q, i) => row.append(wide(q.name, () => { song = i; at = 0; said.textContent = `${q.name}. Follow the golden key.`; show(); })));
    const tools = el('pair'); for (const [k, name] of [['piano', 'Piano'], ['guitar', 'Guitar'], ['synth', 'Keyboard'], ['drums', 'Drums']] as [Tool, string][]) tools.append(wide(name, () => { clearInterval(this.beat); page.remove(); this.open(k, (n) => done?.(n + played), stage); }, k === tool ? 'chosen' : ''));
    const beat = wide('Beat', () => { if (this.beat) { clearInterval(this.beat); this.beat = 0; beat.classList.remove('chosen'); return; } beat.classList.add('chosen'); this.n = 0; this.beat = window.setInterval(() => { if (!page.isConnected) { clearInterval(this.beat); this.beat = 0; return; } const i = this.n++ % 8; if (i % 4 === 0) DRUMS.boom(); if (i % 4 === 2) DRUMS.snare(); DRUMS.hat(); }, 260); });
    const end = el('pair'); end.append(beat, wide(stage ? 'Bow and leave' : 'Close', () => { clearInterval(this.beat); this.beat = 0; page.remove(); done?.(played); }, 'sun')); if (!soundOn()) end.prepend(wide('Turn the sound on', () => { document.querySelector<HTMLElement>('[aria-label="Sound is off"]')?.click(); said.textContent = 'Play whatever you like, or choose a tune.'; }));
    sheet.append(tools, said, keys, row, end); page.append(sheet); this.g.layer.append(page);
  }
}
