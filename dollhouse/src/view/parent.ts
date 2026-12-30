// For grown-ups: what was practised, play time, a gentle reminder, backup and reset. All of it stays on this iPad.
import { report, themes, ENOUGH, TIPS, type Line } from '../learning/report.ts';
import type { Played } from '../learning/games.ts';
import type { Family, Player, Time } from '../save/family.ts';
import { today } from '../save/family.ts';
import { button, el, ICON } from './hud.ts';
import { TILES } from './pages.ts';

const text = (cls: string, t: string, act: () => void) => { const b = button('', t, act, cls); b.textContent = t; return b; };

/** A code the grown-up chose, or a sum that is a chore without a calculator. It keeps small fingers out; it is not a lock. */
export function gate(root: HTMLElement, family: Family, saveCode: (c: string) => void): Promise<boolean> {
  return new Promise((done) => {
    const form = document.createElement('form');
    form.className = 'hello gate';
    const input = document.createElement('input');
    Object.assign(input, { id: 'code', inputMode: 'numeric', autocomplete: 'off', maxLength: 6 });
    const label = document.createElement('label');
    label.htmlFor = 'code';
    const say = el('small'), go = document.createElement('button'), forgot = text('plain link', 'Forgot the code', () => sum());
    go.type = 'submit'; go.className = 'btn wide sun'; go.textContent = 'Open';
    let test: (v: string) => void;
    const end = (ok: boolean) => { form.remove(); done(ok); };
    const step = (title: string, note: string, f: (v: string) => void, secret = false) => { label.textContent = title; say.textContent = note; input.value = ''; input.type = secret ? 'password' : 'text'; test = f; };
    const choose = () => { forgot.hidden = true; step('Choose a 4-digit code', 'You will use it to open this page again.', (v) => { if (!/^\d{4}$/.test(v)) { say.textContent = 'Please use exactly 4 digits.'; return; } saveCode(v); end(true); }); };
    const sum = () => {
      const a = 230 + Math.floor(Math.random() * 700), b = 13 + Math.floor(Math.random() * 80);
      forgot.hidden = true;
      step(`For grown-ups: ${a} × ${b}`, family.code ? 'Then you can choose a new code.' : 'Asked once. A calculator is fine.', (v) => { if (Number(v) === a * b) choose(); else { sum(); say.textContent = 'Not quite. Here is another one.'; } });
    };
    form.append(button(ICON.close, 'Close', () => end(false), 'plain faint shut'), label, input, say, go, forgot);
    form.addEventListener('submit', (e) => { e.preventDefault(); test(input.value.trim()); });
    if (family.code) step('Grown-up code', 'The 4 digits you chose.', (v) => { if (v === family.code) end(true); else { input.value = ''; say.textContent = 'That is not the code.'; } }, true);
    else sum();
    root.append(form);
  });
}

const mins = (s: number) => (s < 60 ? 'under a minute' : s < 3600 ? `${Math.round(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`);
const STATE: Record<Line['state'], string> = { early: 'Not enough data yet', well: 'Going well', steady: 'Getting there', help: 'Could use some help' };

const games = (n: number) => `${n} finished game${n === 1 ? '' : 's'}`;
/** Until there is enough, it says so, and says how much more is needed. */
const state = (l: { state: Line['state']; times: number }) => (l.state === 'early' ? `${STATE.early} (${l.times} of ${ENOUGH})` : STATE[l.state]);
function table(heads: string[], rows: [string, string[]][]) {
  const t = document.createElement('table'), head = t.createTHead().insertRow(), body = t.createTBody();
  for (const h of heads) { const th = document.createElement('th'); th.textContent = h; head.append(th); }
  for (const [cls, cells] of rows) { const r = body.insertRow(); r.className = cls; for (const c of cells) r.insertCell().textContent = c; }
  const wrap = el('scroll'); wrap.append(t);
  return wrap;
}

function childCard(p: Player, everyone: Played[], time: Time) {
  const card = el('panel');
  const played = everyone.filter((x) => (x.who ?? 'p1') === p.id);
  const lines = report(played), byTheme = themes(played);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; });
  card.append(el('h2', p.nickname));
  card.append(el('facts', `Played today: ${mins(time.days[today()] ?? 0)}. Last 7 days: ${mins(week.reduce((n, d) => n + (time.days[d] ?? 0), 0))}. In total: ${mins(time.total)}, with ${games(lines.reduce((n, l) => n + l.times, 0))}.`));
  if (!lines.length) {
    card.append(el('facts', `Not enough data yet. No finished games so far, and free play is not counted here. After the first game you see what was practised, and after ${ENOUGH} games in a theme you see how it is going.`));
    return card;
  }
  card.append(el('h3', 'How it is going, by IB PYP theme'));
  card.append(table(['Theme', 'Finished games', 'So far'], byTheme.map((t) => [t.state, [t.theme, String(t.times), state(t)]])));

  card.append(el('h3', 'Topics needing help'));
  const help = lines.filter((l) => l.state === 'help'), hard = byTheme.filter((t) => t.state === 'help' && !help.some((l) => l.theme === t.theme));
  if (!help.length && !hard.length) card.append(el('facts', [...lines, ...byTheme].some((l) => l.state !== 'early') ? 'Nothing stands out so far where there is enough data.' : `Not enough data yet. This needs ${ENOUGH} finished games in one theme.`));
  for (const theme of new Set(help.map((l) => l.theme))) {
    card.append(el('theme', theme));
    for (const l of help.filter((x) => x.theme === theme)) card.append(el('facts', `${l.topic}: ${l.why}. Try together: ${TIPS[l.game]}`));
  }
  for (const t of hard) card.append(el('theme', t.theme), el('facts', `Hard work across this theme (${t.why}), but not enough data yet to name one topic.`));

  card.append(el('h3', 'What was practised'));
  card.append(table(['Topic', 'Theme, concept, skill', 'Times', 'Step', 'So far'], lines.sort((a, b) => b.last - a.last).map((l) => [l.state, [
    `${l.topic} (${TILES[l.game]})`, `${l.theme}. ${l.concept}. ${l.atl}.`, String(l.times), `${l.level + 1} of 4`, state(l)]])));
  return card;
}

interface Needs {
  family: Family; played: Played[]; times: Record<string, Time>;
  remind: (m: number) => void; exportFile: () => Promise<string>; importFile: (f: File) => Promise<string>; reset: (id: string) => Promise<void>; back: () => void;
}
export function parentPage(root: HTMLElement, o: Needs) {
  const page = el('page sheet grown');
  const top = el('hometop'), me = el('tools');
  me.append(button(ICON.left, 'Back to the game', () => { page.remove(); o.back(); }), el('nick', 'For grown-ups'));
  top.append(me);
  const list = el('panels');
  for (const p of o.family.players) list.append(childCard(p, o.played, o.times[p.id]));

  const time = el('panel');
  const row = el('options left');
  const paint = () => row.replaceChildren(...[0, 15, 20, 30, 45, 60].map((m) => text(`tab ${o.family.remind === m ? 'chosen' : ''}`, m ? `${m} min` : 'Off', () => { o.remind(m); paint(); })));
  paint();
  time.append(el('h2', 'Play-time reminder'), el('facts', 'A friendly note after this much play in one go. The game never locks.'), row);

  const files = el('panel');
  const say = el('facts', 'The backup holds nicknames, rooms, rewards and play notes. Keep it somewhere private.');
  const pick = document.createElement('input');
  Object.assign(pick, { type: 'file', accept: '.json,application/json', hidden: true, id: 'backup-file' });
  let waiting: File | null = null;
  const sure = text('wide coral', 'Yes, replace everything', () => { if (waiting) o.importFile(waiting).then((t) => { say.textContent = t; sure.hidden = true; }); });
  sure.hidden = true;
  pick.addEventListener('change', () => { waiting = pick.files?.[0] ?? null; if (waiting) { say.textContent = `Put back "${waiting.name}"? It replaces everything saved on this iPad now.`; sure.hidden = false; } pick.value = ''; });
  const fileRow = el('options left');
  fileRow.append(text('wide sun', 'Save a backup', () => { o.exportFile().then((t) => { say.textContent = t; }); }), text('wide', 'Put a backup back', () => pick.click()), sure, pick);
  files.append(el('h2', 'Backup'), say, fileRow);

  const reset = el('panel');
  const resetRow = el('options left');
  for (const p of o.family.players) {
    let armed = false;
    const b = text('wide', `Reset ${p.nickname}`, () => {
      if (armed) { o.reset(p.id); return; }
      armed = true;
      b.textContent = `Really delete all of ${p.nickname}'s play? Tap again`;
      b.classList.add('coral');
      setTimeout(() => { armed = false; b.textContent = `Reset ${p.nickname}`; b.classList.remove('coral'); }, 6000);
    });
    resetRow.append(b);
  }
  reset.append(el('h2', 'Start again'), el('facts', 'Removes one player with their rooms, rewards and play notes. Save a backup first if you may want them back.'), resetRow);
  list.append(time, files, reset, el('facts pale', 'No accounts, no adverts and no tracking. Everything stays on this iPad.'));
  page.append(top, list);
  root.append(page);
  return page;
}

export function stretch(root: HTMLElement, minutes: number) {
  const box = el('hello');
  box.append(el('words', `You played for ${minutes} minutes!`), el('small', 'Good time to stretch, drink some water and look out of a window.'), text('wide sun', 'Okay', () => box.remove()));
  root.append(box);
}
