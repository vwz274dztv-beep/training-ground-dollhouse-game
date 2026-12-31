import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COUNTRY_IDS, place } from '../src/world/abroad.ts';
import { AISLE, BUSINESS, check, courses, CURTAIN, DECKS, ECONOMY, seatOf, trolley } from '../src/world/cabin.ts';
import { ticket } from '../src/world/airport.ts';
import { GATES, landAt, open, route, type Spot2 } from '../src/world/streets.ts';
import { newTown } from '../src/world/town.ts';

test('every ticket has a real seat in its own class, and you can walk there', () => {
  const t = newTown(); assert.equal(landAt(...GATES.cabin), 'cabin');
  for (const cabin of ['economy', 'business'] as const) for (let i = 0; i < 300; i++) { const [x] = seatOf(ticket('north', cabin, 0)); assert.ok(cabin === 'business' ? BUSINESS.includes(x) && x > CURTAIN : ECONOMY.includes(x) && x < CURTAIN); assert.ok(open(t, x, AISLE)); }
  for (const p of [...Object.values(DECKS), [ECONOMY[6], AISLE]] as Spot2[]) { const r = route(t, GATES.cabin, p), e = r.at(-1) ?? GATES.cabin; assert.ok(Math.hypot(e[0] - p[0], e[1] - p[1]) < 1, `${p}`); }
});
test('economy has two courses, business five, and the kitchen knows every country', () => {
  for (const c of COUNTRY_IDS) { const dish = place(c).food[0]; assert.equal(courses('economy', dish).length, 2); assert.equal(courses('business', dish).length, 5); for (const k of ['economy', 'business'] as const) assert.ok(courses(k, dish).some((q) => q.of.some(([n]) => n === dish))); }
});
test('the trolley always comes out even, and a wrong load gets a useful word', () => {
  for (const mode of ['easy', 'tricky'] as const) for (let i = 0; i < 300; i++) { const o = trolley(mode); assert.ok(o.items.every((x) => Number.isInteger(x.want) && x.want > 0 && x.want <= o.most)); assert.match(check(o), /A few more/); for (const x of o.items) x.have = x.want; assert.equal(check(o), ''); o.items[0].have++; assert.match(check(o), /A few less/); if (mode === 'tricky') assert.equal(o.items.reduce((n, x) => n + x.want, 0), o.most); }
});
