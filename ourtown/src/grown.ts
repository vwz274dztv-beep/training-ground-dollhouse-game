// For grown-ups: what was practised, play time, a gentle reminder, backup and reset. All of it stays on this iPad.
import { AREAS, ASKS, grew, nexts, sides } from './world/self.ts';
import { openFamily, openGame, keepFamily, openTime, type Family, type Player } from './save/family.ts';
import { all, backup, clean, forget, restore, type Backup } from './save/store.ts';
import { button, el, ICON, wide } from './ui.ts';
import { FOLK_IDS } from './world/neighbours.ts';
import { DREAMS, FIELDS, rank, type Field } from './world/career.ts';
import { PEOPLE_IDS } from './world/choices.ts';
import { card } from './world/fate.ts';
import { CATCH } from './world/town.ts';
import { day, ENOUGH, report, sift, spell, TALKS, themes, TIPS, week, type State } from './world/report.ts';

/** A code the grown-up chose, or a sum that is a chore without a calculator. It keeps small fingers out; it is not a lock. */
export function gate(root: HTMLElement, family: Family): Promise<boolean> {
  return new Promise((done) => {
    const page = el('page'), form = document.createElement('form'), input = document.createElement('input'), title = el('', '', 'h1'), say = el('task'), row = el('pair');
    form.className = 'sheet gate'; Object.assign(input, { inputMode: 'numeric', autocomplete: 'off', maxLength: 6 }); input.setAttribute('aria-label', 'Your answer');
    let test = (_v: string) => {};
    const end = (ok: boolean) => { page.remove(); done(ok); }, step = (t: string, note: string, f: (v: string) => void, dots = false) => { title.textContent = t; say.textContent = note; input.value = ''; input.classList.toggle('dots', dots); test = f; };
    const choose = () => { forgot.hidden = true; step('Choose a 4-digit code', 'You will use it to open this page again.', async (v) => { if (!/^\d{4}$/.test(v)) { say.textContent = 'Please use exactly 4 digits.'; return; } family.code = v; await keepFamily(family); end(true); }); };
    const sum = () => { const a = 230 + Math.floor(Math.random() * 700), b = 13 + Math.floor(Math.random() * 80); forgot.hidden = true; step(`${a} × ${b}`, 'For grown-ups. A calculator is fine, and then you choose a code.', (v) => { if (Number(v) === a * b) choose(); else { sum(); say.textContent = 'Not quite. Here is another one.'; } }); };
    const forgot = wide('I forgot the code', () => sum());
    row.append(wide('Back', () => end(false)), forgot, wide('Open', () => test(input.value.trim()), 'sun'));
    form.append(title, say, input, row);
    form.addEventListener('submit', (e) => { e.preventDefault(); test(input.value.trim()); });
    if (family.code) step('Grown-up code', 'The 4 digits you chose.', (v) => { if (v === family.code) end(true); else { input.value = ''; say.textContent = 'That is not the code.'; } }, true); else sum();
    page.append(form); root.append(page);
  });
}

const STATE: Record<State, string> = { early: 'Not enough data yet', well: 'Going well', steady: 'Getting there', help: 'Could use some help' };
const state = (l: { state: State; times: number }) => (l.state === 'early' ? `${STATE.early} (${l.times} of ${ENOUGH})` : STATE[l.state]);
const p = (t: string, cls = 'facts') => el(cls, t, 'p'), h2 = (t: string) => el('', t, 'h2'), h3 = (t: string) => el('', t, 'h3');
function table(heads: string[], rows: [State, string[]][]) {
  const t = document.createElement('table'), head = t.createTHead().insertRow(), body = t.createTBody(), wrap = el('scroll');
  for (const h of heads) head.append(el('', h, 'th'));
  for (const [s, cells] of rows) { const r = body.insertRow(); for (const c of cells) r.insertCell().textContent = c; r.lastElementChild!.className = s; }
  wrap.append(t); return wrap;
}
async function child(who: Player, played: unknown[]) {
  const { notes, felt } = sift(played, who.id), time = await openTime(who), { town: t } = await openGame(who), lines = report(notes, felt), by = themes(notes, felt), box = el('box');
  box.append(h2(who.name), p(`Plays with ${who.mode === 'easy' ? 'little' : 'big'} orders. Played today: ${spell(time.days[day()] ?? 0)}. Last 7 days: ${spell(week(time))}. In total: ${spell(time.total)}.`));
  box.append(p(`In the town: ${t.jobs} paid job${t.jobs === 1 ? '' : 's'} done, ${t.coins} coins in the purse, ${t.bank.saved} saved at the bank${t.bank.owe ? `, ${t.bank.owe} still to pay back` : ''}, ${t.met.length} of ${FOLK_IDS.length} neighbours met.`));
  const paths = Object.entries(t.paths).filter(([, v]) => v.n).map(([f, v]) => `${FIELDS[f as Field].name} (${FIELDS[f as Field].ranks[rank(v.n)]})`), life = Object.keys(t.life).length;
  box.append(p(`Growing up: ${t.age} years old in the game${t.dream ? `, dream: ${DREAMS[t.dream].name}` : ''}. ${paths.length ? `Practised: ${paths.join(', ')}. ` : ''}Fame ${t.fame}, trust ${t.trust}, ${life} of ${PEOPLE_IDS.length} real-life decisions made, ${t.fish.length} of ${Object.keys(CATCH).length} finds from the water.`));
  const good = sides(notes, felt), named = (st: State) => good.filter((s) => s.state === st).map((s) => AREAS[s.id].name.toLowerCase()).join(', ');
  if (good.some((s) => s.state !== 'early')) box.append(h3('Personal growth'), p(`Good at: ${named('well') || 'nothing certain yet'}. Growing: ${named('steady') || 'nothing certain yet'}. Worth more practice: ${named('help') || 'nothing stands out'}. ${good.filter(grew).length ? `Much easier than at the start: ${good.filter(grew).map((s) => AREAS[s.id].name.toLowerCase()).join(', ')}. ` : ''}The other areas need ${ENOUGH} finished tasks first.`), p(`Next, the computer at home suggests: ${nexts(t, good).map((n) => AREAS[n.id].name.toLowerCase()).join(', ') || 'nothing special'}.`));
  if (Object.keys(t.self).length) box.append(p(`What ${who.name} said about themself: ${Object.entries(t.self).map(([k, i]) => `${ASKS[k].ask} "${ASKS[k].options[i].say}"`).join(' ')}`));
  if (!lines.length) box.append(p('Not enough data yet. No task is finished so far, and building or free play is not counted here.'));
  else {
    box.append(h3('How it is going, by IB PYP theme'), table(['Theme', 'Tasks', 'So far'], by.map((l) => [l.state, [l.theme, String(l.times), state(l)]])));
    box.append(h3('Topics needing help'));
    const help = lines.filter((l) => l.state === 'help'), hard = by.filter((x) => x.state === 'help' && !help.some((l) => l.theme === x.theme));
    if (!help.length && !hard.length) box.append(p([...lines, ...by].some((l) => l.state !== 'early') ? 'Nothing stands out where there is enough data.' : `Not enough data yet. This needs ${ENOUGH} finished tasks in one topic or theme.`));
    for (const theme of new Set(help.map((l) => l.theme))) { box.append(p(theme, 'theme')); for (const l of help.filter((x) => x.theme === theme)) box.append(p(`${l.topic}: ${l.why}. Try together: ${TIPS[l.topic] ?? 'play this job side by side once.'}`)); }
    for (const x of hard) box.append(p(x.theme, 'theme'), p(`Hard work across this theme: ${x.why}. There is not enough data yet to name one topic.`));
    box.append(h3('What was practised'), table(['Topic', 'Concept and skill', 'Tasks', 'Step', 'So far'], lines.map((l) => [l.state, [l.topic, `${l.concept}. ${l.atl}.`, String(l.times), l.level === null ? '–' : `${l.level + 1} of 4`, state(l)]])));
  }
  if (t.fate.falls || t.fate.log.length) { const n = (k: string) => t.fate.log.filter((d) => card(d.id)?.picks[d.pick].kind === k).length; box.append(h3('Big decisions'), p(`${t.fate.log.length} so far: ${n('wise')} careful, ${n('kind')} kind, ${n('risky')} risky. ${t.fate.low ? 'At the moment your child is climbing back up after a debt in the game.' : t.fate.rises ? `Fell ${t.fate.falls}, and climbed back up ${t.fate.rises}.` : ''} Nothing built at home is ever lost.`)); }
  const talks = Object.keys(TALKS).filter((k) => t.told.includes(k));
  if (talks.length) box.append(h3('To talk about at dinner'), ...talks.slice(-2).map((k) => p(TALKS[k])));
  return box;
}

/** Shows the page until the grown-up goes back. family is kept up to date in place. */
export async function grownPage(root: HTMLElement, family: Family): Promise<void> {
  const page = el('page grown'), inner = el('boxes');
  page.append(inner); root.append(page);
  let undo: Backup | null = null, news = '', file: File | null = null;
  const fresh = async (words: string) => { Object.assign(family, await openFamily()); news = words; await paint(); };
  /** Every big change can be taken back while this page is open. */
  const risky = async (job: () => Promise<void>, words: string) => {
    try { const old = await backup(); await job(); undo = old; await fresh(words); } catch (e) { console.warn(e); await fresh('That did not work. Nothing was changed.'); }
  };
  /** Asks again on the same button. */
  const twice = (name: string, sure: string, act: () => void) => {
    let armed = 0;
    const call = (t: string) => { b.textContent = t; b.setAttribute('aria-label', t); };
    const b = wide(name, () => { if (armed) { clearTimeout(armed); armed = 0; act(); return; } call(sure); b.classList.add('coral'); armed = window.setTimeout(() => { armed = 0; call(name); b.classList.remove('coral'); }, 6000); });
    return b;
  };
  let back!: () => void;
  const left = new Promise<void>((ok) => { back = () => { page.remove(); ok(); }; });

  async function paint() {
    const played = await all<unknown>('played'), at = page.scrollTop, top = el('top'), cards = [];
    top.append(button(ICON.close, 'Back to the game', back), el('', 'For grown-ups', 'h1'));
    for (const c of family.players) cards.push(await child(c, played));
    file = new File([JSON.stringify(await backup())], `our-town-backup-${day()}.json`, { type: 'application/json' }); // ready before the tap, as the iPad wants

    const note = el('box news'); note.setAttribute('role', 'status');
    if (news) { note.append(p(news)); if (undo) note.append(wide('Undo', () => { const u = undo!; undo = null; void restore(u).then(() => fresh('Everything is back as it was.')); }, 'sun')); }

    const files = el('box'), row = el('line'), say = p(family.backed ? `Last backup: ${new Date(family.backed).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}.` : 'No backup yet.');
    const pick = document.createElement('input'); Object.assign(pick, { type: 'file', accept: '.json,application/json', hidden: true });
    const kept = async (words: string) => { family.backed = Date.now(); await keepFamily(family); say.textContent = words; };
    const give = async () => {
      const f = file!;
      if (navigator.maxTouchPoints > 0 && navigator.canShare?.({ files: [f] })) {
        try { await navigator.share({ files: [f] }); await kept('Backup saved or sent where you chose.'); return; }
        catch (e) { if ((e as Error).name === 'AbortError') { say.textContent = 'Closed without saving a backup.'; return; } }
      }
      const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
      await kept(`Look for ${f.name} in your downloads.`);
    };
    pick.addEventListener('change', async () => {
      const f = pick.files?.[0]; pick.value = ''; row.querySelector('.coral')?.remove();
      if (!f) return;
      const b = f.size < 30e6 ? clean(await f.text().then((x) => JSON.parse(x) as unknown).catch(() => null)) : null;
      if (!b) { say.textContent = 'This is not a backup from Our Town. Nothing was changed.'; return; }
      const names = (b.kv.family as Family).players.map((x) => String(x.name).slice(0, 12)).join(', ') || 'no players';
      say.textContent = `This backup holds: ${names}. It replaces everything on this iPad now.`;
      row.append(wide('Yes, replace everything', () => void risky(() => restore(b), 'The backup is back in place.'), 'coral'));
    });
    row.append(wide('Save a backup', () => void give(), 'sun'), wide('Put a backup back', () => pick.click()), pick);
    files.append(h2('Backup'), p('One file with the play names, the towns and the play notes. Keep it somewhere private, for example in Files. You also need it to move to another iPad.'), say, row);

    const time = el('box'), tabs = el('line');
    const tick = () => tabs.replaceChildren(...[0, 15, 20, 30, 45, 60].map((m) => { const b = wide(m ? `${m} min` : 'Off', () => { family.remind = m; void keepFamily(family); tick(); }, family.remind === m ? 'chosen' : ''); b.setAttribute('aria-pressed', String(family.remind === m)); return b; }));
    tick(); time.append(h2('Play-time reminder'), p('A friendly note after this much play in one go. The game never locks.'), tabs);

    const visits = el('box'), two = el('line');
    const flip = () => two.replaceChildren(...([['Off', false, false, 'Visits off'], ['One friend', true, false, 'Visits on'], ['Up to three friends', true, true, 'Visits with up to three friends']] as const).map(([word, on, crowd, label]) => { const now = family.visits === on && (!on || family.crowd === crowd), b = wide(word, () => { family.visits = on; family.crowd = crowd; void keepFamily(family); flip(); }, now ? 'chosen' : ''); b.setAttribute('aria-pressed', String(now)); b.setAttribute('aria-label', label); return b; }));
    flip(); visits.append(h2('Visits between iPads'), p('Children can walk in the same town, two or up to four of them. One invites and gets a code of three pictures and three numbers, the others type it in, and the first one opens the door for each of them. Before a child goes in, the names of everybody inside are shown. There is no chat, no voice, no typing and no list of players. Choose the same here on every iPad.'), p('With up to three friends, your child may meet a friend of a friend, so please agree with the other parents who comes.'), p('During a visit the play name, the avatar and the look of the town pass through your own page on the internet, and nothing of it is kept there. So please use play names that are not real names. A guest cannot spend coins or change anything.'), two);

    const thieves = el('box'), pair = el('line');
    const turn = () => pair.replaceChildren(...[true, false].map((on) => { const b = wide(on ? 'On' : 'Off', () => { family.thieves = on; void keepFamily(family); turn(); }, family.thieves === on ? 'chosen' : ''); b.setAttribute('aria-pressed', String(family.thieves === on)); b.setAttribute('aria-label', `Thieves ${on ? 'on' : 'off'}`); return b; }));
    turn(); thieves.append(h2('Thieves in the streets'), p('Now and then somebody wants the bag of your child or of a neighbour. Shouting, calling the police, giving the coins and running away always end well, and lost coins come back. Whoever trained at the fight school can also block. There are no weapons, no hits and no injuries.'), p('Please say it at home, too: in real life you give the thing, shout, run to people and tell a grown-up. If your child finds the thieves scary, switch them off here.'), pair);

    const tale = el('box'), ways = el('line');
    const leaf = () => ways.replaceChildren(...[true, false].map((on) => { const b = wide(on ? 'One by one' : 'All open', () => { family.chapters = on; void keepFamily(family); leaf(); }, family.chapters === on ? 'chosen' : ''); b.setAttribute('aria-pressed', String(family.chapters === on)); b.setAttribute('aria-label', `Places ${on ? 'one by one' : 'all open'}`); return b; }));
    leaf(); tale.append(h2('Chapters'), p('A new town opens in six chapters, each after two small steps such as one job and one hello. Streets, playground, farm, beach and lake are always open, and there is no clock. Towns from before the chapters keep every door open. If your child wants everything at once, choose All open.'), ways);

    const reset = el('box');
    reset.append(h2('Start again'), p('Save a backup first if you may want it back later. You can also undo while this page is open.'));
    for (const c of family.players) {
      const r = el('line');
      r.append(twice(`New town for ${c.name}`, 'Clear the town and notes? Tap again', () => void risky(() => forget(c.id, family), `${c.name} starts with an empty town.`)), twice(`Remove ${c.name}`, 'Remove this player? Tap again', () => void risky(() => forget(c.id, { ...family, players: family.players.filter((x) => x !== c) }), `${c.name} was removed.`)));
      reset.append(r);
    }
    const small = p(`The tasks in this town cover all six IB PYP themes. “Where we are in place and time” is practised in the maps and flying lessons at school, in the college and in the airport tower. Free play, travel, fishing and real-life decisions are not judged. The report counts finished tasks only, looks at the latest five, and is a hint for you, not a test result. No accounts, no adverts, no tracking. Everything stays on this iPad, except what a visit shows while it lasts.`, 'facts pale');
    inner.replaceChildren(top, ...(news ? [note] : []), ...cards, files, time, tale, thieves, visits, ...(family.players.length ? [reset] : []), small);
    page.scrollTop = news ? 0 : at; news = '';
  }
  await paint();
  return left;
}
