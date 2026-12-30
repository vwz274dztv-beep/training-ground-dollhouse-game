// Buttons, speech bubbles and the home and dress-up pages. Normal page elements, so they stay crisp and easy to tap.
import type { Scene } from '../locations/scene.ts';
import { deep } from '../art/ink.ts';
import { musicOn, setMusic, setSound, sfx, soundOn, speak, wake } from '../sound/sound.ts';
import { RULES } from '../learning/rules.ts';
import { GAMES } from '../world/places.ts';
import { HAIRS, SHIRTS, type Look, type PersonId, type Shirt } from '../world/world.ts';

export const svg = (inner: string) => `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;
const face = (fill: string, mouth: string) => svg(`<circle cx="24" cy="24" r="21" fill="${fill}" stroke="none"/><path d="M17 18v3M31 18v3${mouth}" stroke="#3b2a4a"/>`);
const BALL = '<circle cx="24" cy="24" r="19" fill="#fff" stroke="#3b2a4a"/><path d="M24 16l8 6-3 9H19l-3-9z" fill="#3b2a4a" stroke="#3b2a4a"/><path d="M24 6v7M41 20l-6 2M35 39l-4-6M13 39l4-6M7 20l6 2" stroke="#3b2a4a"/>';
export const ICON = {
  net: svg(BALL),
  crates: svg('<g stroke="none"><rect x="3" y="20" width="19" height="19" rx="4" fill="#f0503f"/><rect x="26" y="20" width="19" height="19" rx="4" fill="#3d8bf2"/></g><path d="M24 6v9M19.500 10.500h9" stroke="#3b2a4a"/>'),
  tray: svg('<circle cx="24" cy="28" r="16" fill="#ff9d3b" stroke="none"/><path d="M24 12q2-8 12-7-2 9-12 7z" fill="#4fb65a" stroke="none"/>'),
  plate: svg('<g stroke="none"><path d="M24 24V4a20 20 0 0117.300 30z" fill="#6fce5b"/><path d="M24 24l17.300 10a20 20 0 01-34.600 0z" fill="#f0503f"/><path d="M24 24L6.700 34A20 20 0 0124 4z" fill="#ffc83d"/></g>'),
  shake: svg('<path d="M12 14h24l-4 28H16z" fill="#ff9dbb" stroke="#c95f86"/><path d="M25 14l4-10" stroke="#12b3a8"/>'),
  share: svg('<path d="M7 34q-2-20 17-20t17 20q0 5-17 5T7 34z" fill="#e8a352" stroke="#b97526" stroke-width="3"/>'),
  berry: svg('<path d="M24 14c14-4 20 6 14 16-4 8-10 12-14 14-4-2-10-6-14-14-6-10 0-20 14-16z" fill="#f0405a" stroke="none"/><path d="M14 12l10 3 10-3M24 15V5" stroke="#4fb65a"/>'),
  blueberry: svg('<circle cx="24" cy="25" r="17" fill="#5a5fe0" stroke="none"/><path d="M19 17l5 4 5-4" stroke="#3a3fae"/>'),
  banana: svg('<path d="M9 8c2 22 14 30 32 28-10 10-38 8-37-26z" fill="#ffc83d" stroke="#c78a00" stroke-width="3"/>'),
  leaf: svg('<path d="M10 38C8 16 22 8 40 8c0 20-10 32-26 28M10 40l14-16" stroke="#fff"/>'),
  bolt: svg('<path d="M27 5L12 27h11l-3 17 16-23H25z" fill="#fff" stroke="none"/>'),
  arm: svg('<path d="M14 10l-3 26h26l2-14" stroke="#fff" stroke-width="9"/>'),
  tidy: svg('<path d="M9 22h30l-4 19H13zM24 5v11M18 11l6 6 6-6"/>'),
  undo: svg('<path d="M17 9L8 18l9 9M9 18h19a11 11 0 010 22H16"/>'),
  on: svg('<path d="M6 18h8l11-9v30l-11-9H6zM32 18c3 3 3 9 0 12M37 12c7 7 7 17 0 24"/>'),
  off: svg('<path d="M6 18h8l11-9v30l-11-9H6zM33 19l9 10M42 19l-9 10"/>'),
  music: svg('<path d="M18 36V11l21-4v25"/><circle cx="12.500" cy="36" r="5.500"/><circle cx="33.500" cy="32" r="5.500"/>'),
  quiet: svg('<g opacity=".45"><path d="M18 36V11l21-4v25"/><circle cx="12.500" cy="36" r="5.500"/><circle cx="33.500" cy="32" r="5.500"/></g><path d="M7 7l34 34"/>'),
  hint: svg('<path d="M17 33c0-5-7-8-7-16a14 14 0 0128 0c0 8-7 11-7 16z" fill="#ffc83d"/><path d="M18 40h12"/>'),
  home: svg('<path d="M7 23L24 8l17 15M12 20v20h24V20"/>'),
  read: svg('<path d="M7 9h34v22H23l-9 9v-9H7zM16 17h16M16 24h10"/>'),
  close: svg('<path d="M14 14l20 20M34 14L14 34"/>'),
  next: svg('<path d="M12 24h24M27 14l10 10-10 10"/>'),
  left: svg('<path d="M29 10L15 24l14 14"/>'),
  right: svg('<path d="M19 10l14 14-14 14"/>'),
  dice: svg('<rect x="7" y="7" width="34" height="34" rx="9"/><path d="M17 17h.1M31 17h.1M24 24h.1M17 31h.1M31 31h.1" stroke-width="6"/>'),
  coin: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#f2a94b" stroke="#b9743f" stroke-width="4"/><path d="M24 13l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#fff"/></svg>',
  wish: svg('<path d="M17 18a7.500 7.500 0 1111 7c-3 2-4 3-4 6M24 39h.1" stroke="#7b61e0" stroke-width="7"/>'),
  bag: svg('<path d="M9 17h30l-3 24H12zM17 17c0-13 14-13 14 0"/>'),
  book: svg('<path d="M24 12c-5-4-11-4-17-3v28c6-1 12-1 17 3 5-4 11-4 17-3V9c-6-1-12-1-17 3zM24 12v28"/>'),
  grown: svg('<circle cx="24" cy="24" r="7"/><path d="M24 5v7M24 36v7M5 24h7M36 24h7M11 11l5 5M32 32l5 5M37 11l-5 5M16 32l-5 5"/>'),
  plus: svg('<path d="M24 9v30M9 24h30"/>'),
  star: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 4l6 13 14 2-10 10 3 14-13-7-13 7 3-14L4 19l14-2z" fill="#ffc83d" stroke="#d98e00" stroke-width="3" stroke-linejoin="round"/></svg>',
  easy: face('#ffc83d', 'M15 28c4 8 14 8 18 0'),
  okay: face('#8fe0ee', 'M17 31h14'),
  tricky: face('#ff9dbb', 'M16 32c3-4 5 3 8 0s5 3 8 0'),
  friend: '<svg viewBox="0 0 24 30" aria-hidden="true"><circle cx="12" cy="9" r="8" fill="currentColor"/><path d="M1 30q0-12 11-12t11 12z" fill="currentColor"/></svg>',
};

export function button(icon: string, label: string, act: () => void, cls = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `btn ${cls}`;
  b.innerHTML = icon;
  b.setAttribute('aria-label', label);
  b.addEventListener('click', () => { wake(); act(); });
  return b;
}
export function el(cls: string, text = '') { const d = document.createElement('div'); d.className = cls; d.textContent = text; return d; }
export function pic(cls: string, icon: string) { const d = el(cls); d.innerHTML = icon; return d; }

/** One friend's speech bubble. */
class Bubble {
  box = el('bubble');
  private size = { w: 0, h: 0 };
  private shown = '';
  constructor(private who: PersonId, private game: Scene) {
    new ResizeObserver(() => { this.size = { w: this.box.offsetWidth, h: this.box.offsetHeight }; }).observe(this.box);
  }

  draw() {
    const { game: g, who, box: b } = this;
    const { round, skills } = g.s;
    const id = g.def.games.find((x) => GAMES[x].who === who);
    const remark = g.remarks.get(who);
    const mine = id === round.game && round.stage !== 'idle';
    const key = JSON.stringify([remark, id, round.stage === 'idle', mine && [round, skills[round.game].level].map((v) => (typeof v === 'object' ? { ...v, seconds: 0 } : v))]);
    if (key === this.shown) return;
    this.shown = key;
    b.className = 'bubble';
    if (remark) return b.replaceChildren(el('words', remark));
    if (!id) { b.classList.add('none'); return b.replaceChildren(); }
    if (!mine && round.stage !== 'idle') { b.classList.add('none'); return b.replaceChildren(); } // one wish at a time
    if (!mine) {
      b.classList.add('wish');
      return b.replaceChildren(button((ICON as Record<string, string>)[id] ?? ICON.wish, `${who} has a wish`, () => g.start(id), 'plain'));
    }
    const keep = !!g.def.world && !!round.task && round.task !== round.line; // the island puzzles need their numbers
    if (RULES[round.game]) b.classList.add('rich');
    if (round.line.length > 58) b.classList.add('long');
    const row = el('row');
    if (round.stage === 'reflect') {
      const faces: [string, string, string | null][] = [[ICON.easy, 'Easy', 'easy'], [ICON.okay, 'Just right', 'okay'], [ICON.tricky, 'Tricky', 'tricky']];
      row.append(...faces.map(([i, l, v]) => button(i, l, () => g.reflected(v), 'plain')), button(ICON.next, 'Skip', () => g.reflected(null), 'plain faint'));
      return b.replaceChildren(el('words', 'How was that?'), row);
    }
    if (RULES[round.game]) {
      const show = el('show');
      show.append(...round.show.flatMap((t) => this.token(t)));
      row.append(show);
    } else if (round.game === 'tray') { // the story in little people, not the answer
      const friends = el('friends');
      const n = Math.abs(round.b);
      for (let i = 0; i < round.a; i++) friends.append(pic(round.b < 0 && i >= round.a - n ? 'friend gone' : 'friend', ICON.friend));
      if (round.b > 0) { friends.append(el('plus', '+')); for (let i = 0; i < n; i++) friends.append(pic('friend new', ICON.friend)); }
      row.append(friends);
    } else if (round.game === 'plate') {
      const parts = el('parts');
      for (const [i, [c, icon]] of ([['green', ICON.leaf], ['yellow', ICON.bolt], ['red', ICON.arm]] as const).entries()) {
        const p = pic(`part ${c}${!round.want.length && !i ? ' biggest' : ''}`, icon);
        if (round.want.length) p.append(el('need', round.want[i]));
        parts.append(p);
      }
      row.append(parts);
    } else if (round.game === 'shake') {
      const recipe = el('friends');
      round.want.forEach((k, i) => {
        if (i && skills.shake.level === 3) recipe.append(el('then', '›'));
        recipe.append(pic('fruit', ICON[k as 'berry']));
      });
      row.append(recipe);
    } else if (round.game === 'share') {
      const friends = el('friends');
      for (let i = 0; i < round.b; i++) friends.append(pic('friend', ICON.friend));
      row.append(el('number', String(round.a)), pic('pic', ICON.share), friends);
    } else row.append(el('number', String(round.target)), pic('pic', ICON[round.game as 'net']));
    row.append(
      button(ICON.read, 'Read it to me', () => speak(RULES[round.game] ? `${round.say ?? ''}. ${round.line} ${keep ? round.task : ''}` : round.game === 'net' || round.game === 'crates' ? `${round.target} balls. ${round.line}` : round.line), 'plain'),
      button(ICON.hint, 'Give me a hint', () => g.help(), `plain ${round.tries && !round.hints ? 'glow' : ''}`),
      button(ICON.close, 'Not now', () => g.later(), 'plain faint'),
    );
    b.replaceChildren(row);
    if ((round.game === 'net' || round.game === 'crates') && skills[round.game].level === 0) {
      const dots = el('dots');
      for (let i = 0; i < round.target; i++) dots.append(el('dot'));
      b.append(dots);
    }
    b.append(el('words', round.line));
    if (keep) b.append(el('task', round.task));
  }

  /** One small piece of a wish: a picture, a number, a gap or a sentence. */
  private token(t: string): Node[] {
    if (t[0] === '@') {
      const [kind, v] = t.slice(1).split('|');
      const box = el(`shown ${kind}`);
      box.append(this.game.picture(kind, v));
      return [box];
    }
    if (t[0] === '#') return [el('number', t.slice(1))];
    if (t === '?') return [el('gap', '?')];
    if (t === '›') return [el('then', '›')];
    const s = el(t.includes('▢') ? 'sentence' : 'spell');
    t.split('▢').forEach((part, i) => { if (i) s.append(el('blank')); s.append(part); });
    return [s];
  }

  /** Stays over the head. A wish being played stays on screen even when the friend is not. */
  follow(w: number, h: number) {
    const [x, y] = this.game.mouth(this.who);
    const { round } = this.game.s;
    const keep = round.stage !== 'idle' && GAMES[round.game].who === this.who;
    const away = !keep && (x < -30 || x > w + 30);
    this.box.style.visibility = away ? 'hidden' : '';
    if (away) return;
    const { w: bw, h: bh } = this.size;
    // Outside the Training Ground a wish sits at the top, between the buttons, so it never covers a shelf.
    const pin = keep && this.game.place !== 'training';
    const low = pin ? (h > w ? 90 : 296) : 8, high = pin ? (h > w ? w - 90 : w - 268) : w - 8;
    const left = Math.max(low, Math.min(high - bw, x - bw / 2));
    const top = pin ? (h > w ? 98 : 10) : Math.max(8, Math.min(h - bh - 8, y - bh - 14));

    this.box.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
    this.box.style.setProperty('--tail', `${Math.max(28, Math.min(bw - 28, x - left)).toFixed(0)}px`);
  }
}

export class Hud {
  private layer = el('play');
  private bubbles: Bubble[];
  private tidyBtn: HTMLButtonElement;
  private stars = el('count');
  private coins = el('count');
  private audio: ReturnType<typeof audioButtons>;

  constructor(root: HTMLElement, private game: Scene, onAudio: () => void, onHome: () => void, onShop: (() => void) | null) {
    this.bubbles = (Object.keys(game.s.world.people) as PersonId[]).map((p) => new Bubble(p, game));
    this.tidyBtn = button(ICON.tidy, 'Tidy up', () => game.tidyUp());
    const pill = el('pill');
    pill.append(pic('starpic', ICON.star), this.stars, pic('starpic', ICON.coin), this.coins);
    const left = el('bar left'), right = el('bar right');
    left.append(button(ICON.home, 'Map', onHome, 'violet'), pill);
    this.audio = audioButtons(onAudio);
    if (onShop) right.append(button(ICON.bag, 'Decorate', onShop, 'sun'));
    right.append(this.tidyBtn, ...this.audio.all);
    this.layer.append(...this.bubbles.map((b) => b.box), left, right,
      button(ICON.left, 'Look left', () => game.slide(-1), 'arrow west'), button(ICON.right, 'Look right', () => game.slide(1), 'arrow east'));
    root.append(this.layer);
  }
  show(on: boolean) { this.layer.hidden = !on; this.audio.paint(); }
  remove() { this.layer.remove(); }
  star(count: number, coins: number, pop = true) {
    this.stars.textContent = String(count);
    this.coins.textContent = String(coins);
    if (pop) this.stars.parentElement!.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], 500);
  }
  tidied(canUndo: boolean) {
    this.tidyBtn.innerHTML = canUndo ? ICON.undo : ICON.tidy;
    this.tidyBtn.setAttribute('aria-label', canUndo ? 'Put it back' : 'Tidy up');
  }
  draw() { for (const b of this.bubbles) b.draw(); }
  follow(w: number, h: number) {
    for (const b of this.bubbles) b.follow(w, h);
    const { cam } = this.game.s;
    this.layer.classList.toggle('at-start', cam < 5);
    this.layer.classList.toggle('at-end', cam > this.game.def.w - this.game.view.w - 5);
  }
}

/** Music and sounds are two buttons, so a child can have one without the other. Both start off. */
export function audioButtons(changed: () => void) {
  const music = button('', '', () => { setMusic(!musicOn()); paint(); changed(); });
  const sound = button('', '', () => { setSound(!soundOn()); paint(); changed(); });
  const set = (b: HTMLButtonElement, on: boolean, icons: [string, string], name: string) => {
    b.innerHTML = icons[on ? 0 : 1];
    b.classList.toggle('sun', on);
    b.setAttribute('aria-label', `${name} is ${on ? 'on' : 'off'}`);
  };
  const paint = () => { set(music, musicOn(), [ICON.music, ICON.quiet], 'Music'); set(sound, soundOn(), [ICON.on, ICON.off], 'Sound'); };
  paint();
  return { all: [music, sound], paint };
}

// ---- dress-up page ------------------------------------------------------------------

const SKIN = [0xfbd9bd, 0xf6c9a4, 0xe8a878, 0xc98556, 0xa5653c, 0x7d4a2e, 0x5a3524];
const HAIR = [0x2b2030, 0x5a3825, 0xa8662e, 0xf2c14e, 0xff7a45, 0xff6fa3, 0x7b61e0, 0x3d8bf2, 0x2f9e7e];
const SHORTS = [0x3b2a4a, 0x3d8bf2, 0xf0503f, 0x7b61e0, 0x12b3a8, 0xffc83d, 0xff9dbb];
/** Stars needed for each shirt. Stars come from playing, not from being perfect. */
export const PRICE: Record<Shirt, number> = { training: 0, seven: 0, stripes: 0, star: 1, heart: 2, bolt: 4, flower: 6, rainbow: 8, apron: 10 };
const css = (c: number) => `#${c.toString(16).padStart(6, '0')}`;
type Tab = 'skin' | 'hair' | 'shirt' | 'shorts';

export function dressPage(root: HTMLElement, o: { look: Look; stars: number; shirts: Record<Shirt, HTMLCanvasElement>; hairs: Record<string, HTMLCanvasElement>; change: (l: Look) => void; done: () => void }) {
  const page = el('page dress');
  const look = { ...o.look };
  const choices = el('choices');
  const tabs = el('tabs');
  const names: [Tab, string][] = [['skin', 'Skin'], ['hair', 'Hair'], ['shirt', 'Shirt'], ['shorts', 'Shorts']];
  let tab: Tab = 'hair';
  const set = (part: Partial<Look>) => { Object.assign(look, part); sfx.dress(); o.change({ ...look }); draw(); };
  const swatch = (c: number, on: boolean, act: () => void, label: string) => {
    const b = button('', label, act, `swatch ${on ? 'chosen' : ''}`);
    b.style.setProperty('--c', css(c));
    b.style.setProperty('--d', css(deep(c)));
    b.setAttribute('aria-pressed', String(on));
    return b;
  };
  const card = (img: HTMLCanvasElement, on: boolean, act: () => void, label: string) => {
    const b = button('', label, act, `card ${on ? 'chosen' : ''}`);
    b.setAttribute('aria-pressed', String(on));
    b.append(img);
    return b;
  };
  function draw() {
    tabs.replaceChildren(...names.map(([id, text]) => {
      const b = button('', text, () => { tab = id; draw(); }, `tab ${id === tab ? 'chosen' : ''}`);
      b.textContent = text;
      return b;
    }));
    const row = el('options');
    choices.replaceChildren(row);
    if (tab === 'skin') row.append(...SKIN.map((c, i) => swatch(c, c === look.skin, () => set({ skin: c }), `Skin ${i + 1}`)));
    if (tab === 'shorts') row.append(...SHORTS.map((c, i) => swatch(c, c === look.shorts, () => set({ shorts: c }), `Shorts ${i + 1}`)));
    if (tab === 'hair') {
      row.append(...HAIRS.map((h) => card(o.hairs[h], h === look.hair, () => set({ hair: h }), `Hair ${h}`)));
      const colours = el('options');
      colours.append(...HAIR.map((c, i) => swatch(c, c === look.hairColor, () => set({ hairColor: c }), `Hair colour ${i + 1}`)));
      choices.append(colours);
    }
    if (tab === 'shirt') row.append(...SHIRTS.map((s) => {
      const open = o.stars >= PRICE[s] || s === o.look.shirt;
      const b = card(o.shirts[s], s === look.shirt, () => { if (open) set({ shirt: s }); }, open ? `Shirt ${s}` : `Shirt ${s}, opens with ${PRICE[s]} stars`);
      if (!open) { b.classList.add('later'); const p = el('price'); p.append(pic('starpic', ICON.star), el('count', String(PRICE[s]))); b.append(p); }
      return b;
    }));
  }
  const any = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
  const foot = el('foot');
  const done = button('', 'Done', () => { page.remove(); o.done(); }, 'wide sun');
  done.textContent = 'Done';
  foot.append(
    button(ICON.dice, 'Surprise me', () => set({ skin: any(SKIN), hair: any(HAIRS), hairColor: any(HAIR), shorts: any(SHORTS), shirt: any(SHIRTS.filter((s) => o.stars >= PRICE[s])) })),
    done,
  );
  draw();
  page.append(tabs, choices, foot);
  root.append(page);
  return page;
}

/** For a new player: a nickname, kept on this iPad. */
export function askNickname(root: HTMLElement, back = false): Promise<string | null> {
  return new Promise((done) => {
    const form = document.createElement('form');
    form.className = 'hello';
    const input = document.createElement('input');
    Object.assign(input, { id: 'nick', maxLength: 12, autocomplete: 'off', spellcheck: false, enterKeyHint: 'go' });
    const label = document.createElement('label');
    label.htmlFor = 'nick';
    label.textContent = 'Pick a play name!';
    const go = document.createElement('button');
    go.className = 'btn wide sun';
    go.type = 'submit';
    go.textContent = 'Play';
    form.append(label, input, el('small', 'Make one up. Not your real name.'), go);
    if (back) form.append(button(ICON.close, 'Go back', () => { form.remove(); done(null); }, 'plain faint shut'));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      input.blur();
      form.remove();
      done(input.value.trim() || 'Captain');
    });
    root.append(form);
  });
}

export function note(root: HTMLElement, text: string, secs = 5) {
  const n = el('note', text);
  n.setAttribute('role', 'status');
  root.append(n);
  setTimeout(() => n.remove(), secs * 1000);
}
