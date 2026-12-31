// Buttons, bubbles and the side panel. Normal page elements, so they stay crisp and easy to tap.
import { musicOn, setMusic, setSound, sfx, soundOn, speak, wake } from './sound/sound.ts';

const svg = (inner: string) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const face = (fill: string, mouth: string) => svg(`<circle cx="24" cy="24" r="21" fill="${fill}" stroke="none"/><path d="M17 18v3M31 18v3${mouth}" stroke="#3b2a4a"/>`);
export const ICON = {
  hand: svg('<path d="M14 25V13a3 3 0 016 0v8-12a3 3 0 016 0v12-10a3 3 0 016 0v12-5a3 3 0 016 0v12c0 9-5 15-12 15-7 0-10-4-14-11l-4-7c-1-4 3-6 6-3z"/>'),
  phone: svg('<rect x="13" y="4" width="22" height="40" rx="5" fill="#7b61e0"/><path d="M18 10h12v24H18z" fill="#dff0fb"/><path d="M22 39h4"/>'),
  pc: svg('<path d="M6 9h36v24H6zM24 33v7M15 41h18"/><path d="M14 26l6-7 6 4 8-8"/>'),
  bag: svg('<path d="M10 18h28l-3 23H13z" fill="#ff9d2e"/><path d="M17 22v-7a7 7 0 0114 0v7"/>'), heart: svg('<path d="M24 41C8 29 6 23 6 17.500 6 12 10.500 8 15 8c4 0 7 2 9 5.500C26 10 29 8 33 8c4.500 0 9 4 9 9.500C42 23 40 29 24 41z" fill="#ff7da0" stroke="none"/>'),
  map: svg('<path d="M6 12l12-5 12 5 12-5v29l-12 5-12-5-12 5zM18 7v29M30 12v29"/>'),
  build: svg('<path d="M10 40l16-18M22 12l5-5 14 14-5 5zM22 12l14 14"/>'),
  on: svg('<path d="M6 18h8l11-9v30l-11-9H6zM32 18c3 3 3 9 0 12M37 12c7 7 7 17 0 24"/>'),
  off: svg('<path d="M6 18h8l11-9v30l-11-9H6zM33 19l9 10M42 19l-9 10"/>'),
  music: svg('<path d="M18 36V11l21-4v25"/><circle cx="12.500" cy="36" r="5.500"/><circle cx="33.500" cy="32" r="5.500"/>'),
  quiet: svg('<g opacity=".45"><path d="M18 36V11l21-4v25"/><circle cx="12.500" cy="36" r="5.500"/><circle cx="33.500" cy="32" r="5.500"/></g><path d="M7 7l34 34"/>'),
  hint: svg('<path d="M17 33c0-5-7-8-7-16a14 14 0 0128 0c0 8-7 11-7 16z" fill="#ffc83d"/><path d="M18 40h12"/>'),
  read: svg('<path d="M7 9h34v22H23l-9 9v-9H7zM16 17h16M16 24h10"/>'),
  close: svg('<path d="M14 14l20 20M34 14L14 34"/>'),
  next: svg('<path d="M12 24h24M27 14l10 10-10 10"/>'),
  turn: svg('<path d="M38 24a14 14 0 11-5-11M39 6v9h-9"/>'),
  paint: svg('<path d="M10 8h24v11H10zM34 13h6v9H24v6M20 28h8v13h-8z"/>'),
  store: svg('<path d="M7 20h34v21H7zM24 5v20M17 18l7 7 7-7"/>'),
  walk: svg('<circle cx="27" cy="8" r="4.500"/><path d="M25 17l-4 12 8 6 2 9M21 29l-4 8-7 3M25 17l-9 4-2 7M25 17l6 7 8 1"/>'),
  dream: svg('<path d="M9 40V9M9 10h27l-6 8 6 8H9"/><circle cx="9" cy="41" r="2"/>'),
  sun: svg('<circle cx="18" cy="17" r="7" fill="#ffc83d"/><path d="M18 4v2M5 17h2M9 8l1 1M27 8l-1 1M15 40h20a7 7 0 000-14 10 10 0 00-19 2 6 6 0 00-1 12z"/>'),
  moon: svg('<path d="M38 29A17 17 0 0119 10a16 16 0 1019 19z" fill="#ffe27a"/><path d="M35 8v6M32 11h6"/>'),
  friend: svg('<circle cx="16" cy="16" r="7"/><circle cx="34" cy="18" r="6"/><path d="M4 40c0-10 5-14 12-14s12 4 12 14M32 28c7 0 12 4 12 12"/>'),
  wave: svg('<path d="M15 26V13a3 3 0 016 0v9-13a3 3 0 016 0v13-10a3 3 0 016 0v14c0 9-4 15-11 15-6 0-9-4-14-13-2-4 3-6 5-3zM38 9c3 2 4 5 4 8"/>'),
  up: svg('<path d="M24 34V8M13 18L24 7l11 11M12 41h24"/>'),
  home: svg('<path d="M6 23L24 7l18 16M11 20v21h26V20M20 41V29h8v12"/>'),
  shirt: svg('<path d="M17 8l-11 6 4 9 5-2v20h18V21l5 2 4-9-11-6c-2 5-12 5-14 0z"/>'),
  coin: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#ffc83d" stroke="#d98e00" stroke-width="4"/><path d="M15 25l9-8 9 8M18 24v9h12v-9" fill="none" stroke="#a86b00" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/></svg>',
  star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z" fill="#fff" stroke="#b79bff" stroke-width="3" stroke-linejoin="round"/></svg>',
  who: svg('<circle cx="24" cy="15" r="8"/><path d="M8 41c1-12 8-15 16-15s15 3 16 15"/>'),
  easy: face('#ffc83d', 'M15 28c4 8 14 8 18 0'), okay: face('#8fe0ee', 'M17 31h14'), tricky: face('#ff9dbb', 'M16 32c3-4 5 3 8 0s5 3 8 0'),
};
export function el(cls: string, text = '', tag = 'div') { const e = document.createElement(tag); e.className = cls; e.textContent = text; return e; }
export function button(icon: string, label: string, act: () => void, cls = '') {
  const b = document.createElement('button');
  b.type = 'button'; b.className = `btn ${cls}`; b.innerHTML = icon; b.setAttribute('aria-label', label);
  b.addEventListener('click', () => { wake(); act(); });
  return b;
}
export const wide = (text: string, act: () => void, cls = '') => { const b = button('', text, act, `wide ${cls}`); b.textContent = text; return b; };
export function audio(changed: () => void) {
  const music = button('', '', () => { setMusic(!musicOn()); paint(); changed(); }), sound = button('', '', () => { setSound(!soundOn()); paint(); changed(); });
  const set = (b: HTMLElement, on: boolean, i: string[], n: string) => { b.innerHTML = i[on ? 0 : 1]; b.classList.toggle('sun', on); b.setAttribute('aria-label', `${n} is ${on ? 'on' : 'off'}`); };
  const paint = () => { set(music, musicOn(), [ICON.music, ICON.quiet], 'Music'); set(sound, soundOn(), [ICON.on, ICON.off], 'Sound'); };
  paint();
  return [music, sound];
}
/** A speech bubble that stays above somebody. */
export class Bubble {
  e = el('bubble');
  at: (() => { x: number; y: number }) | null = null;
  constructor(root: HTMLElement) { this.e.hidden = true; root.append(this.e); }
  show(at: () => { x: number; y: number }, words: string, o: { row?: Node[]; small?: string; tools?: Node[]; choices?: Node[]; who?: string } = {}) {
    this.at = at;
    this.e.hidden = false; this.e.classList.remove('vote'); this.e.classList.toggle('long', !!o.row?.length);
    const read = button(ICON.read, 'Read it to me', () => speak(`${words} ${o.small ?? ''}`), 'plain');
    const row = el('row'); row.append(...(o.row ?? []), read, ...(o.tools ?? []));
    this.e.replaceChildren(row);
    if (o.who) this.e.append(el('who', o.who));
    this.e.append(el('words', words));
    if (o.small) this.e.append(el('task', o.small));
    if (o.choices) { const c = el('choices'); c.append(...o.choices); this.e.append(c); }
    this.e.classList.remove('pop'); void this.e.offsetWidth; this.e.classList.add('pop');
  }
  hide() { this.e.hidden = true; this.at = null; }
  /** Nobody waits for an answer: it is closed, or only a thought. */
  get idle() { return this.e.hidden || !this.e.querySelector('.choices button'); }
  follow(w: number, h: number, top: number) {
    if (!this.at) return;
    const p = this.at(), b = this.e, bw = b.offsetWidth, bh = b.offsetHeight;
    const y = Math.max(top, Math.min(h - bh - 16, p.y - bh - 16)), v = document.querySelector('.visits')?.getBoundingClientRect();
    // The visit buttons on the left stay free, when there is room beside them.
    const min = v && v.width && y < v.bottom && y + bh > v.top && v.right + 10 + bw < w ? v.right + 10 : 10, x = Math.max(min, Math.min(w - bw - 10, p.x - bw / 2));
    b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    b.style.setProperty('--tail', `${Math.max(26, Math.min(bw - 26, p.x - x))}px`);
  }
}
/** Coins jump from the work into the purse. */
export function fly(root: HTMLElement, from: { x: number; y: number }, to: HTMLElement, n: number) {
  const r = to.getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const c = el('flying'); c.innerHTML = ICON.coin; root.append(c);
    const dx = (Math.random() - 0.5) * 120, dy = -60 - Math.random() * 70;
    c.animate([{ transform: `translate(${from.x}px,${from.y}px) scale(.4)` }, { transform: `translate(${from.x + dx}px,${from.y + dy}px) scale(1.2)`, offset: 0.4 }, { transform: `translate(${r.x + 4}px,${r.y + 4}px) scale(.8)` }], { duration: 850, delay: i * 90, easing: 'ease-in-out', fill: 'both' }).onfinish = () => { c.remove(); sfx.count(i + 1); };
  }
}
