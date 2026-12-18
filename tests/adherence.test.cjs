'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');

const load = () => Promise.all([import('../src/lib/adherence.mjs'), import('../src/lib/tracking.mjs')]);
// Two days of menu (Monday and Tuesday), 3 counted items on Monday (a composite parent is not counted).
const data = { days: {
  lun: { meals: [{ items: [{ name: 'Riso' }, { name: 'Pasta e lenticchie' }, { name: 'Pasta', isSubItem: true }, { name: 'Lenticchie', isSubItem: true }] }] },
  mar: { meals: [{ items: [{ name: 'Pesce' }, { name: 'Verdure' }] }] }
} };
const MON = '2026-11-09';
const plan = checked => ({ data, checked });
const allMonday = { '0_0': true, '0_2': true, '0_3': true };

test('day adherence: no ticks is "no data", never 0%; composite parents do not count (WF-015)', async () => {
  const [{ dayAdherence }] = await load();
  assert.equal(dayAdherence(plan({}), MON), null);
  assert.equal(dayAdherence(plan({ [MON]: {} }), MON), null);
  assert.equal(dayAdherence(plan({ [MON]: { '0_0': false } }), MON), null);
  assert.deepEqual(dayAdherence(plan({ [MON]: { '0_0': true } }), MON), { done: 1, total: 3, percent: 33, complete: false });
  assert.equal(dayAdherence(plan({ [MON]: { '0_1': true } }), MON).done, 0); // ticking the parent row alone counts nothing
  assert.equal(dayAdherence(plan({ [MON]: allMonday }), MON).complete, true);
  assert.equal(dayAdherence(plan({ '2026-11-14': { '0_0': true } }), '2026-11-14'), null); // Saturday has no menu
});

test('day adherence matches the Oggi counter for the same date', async () => {
  const [{ dayAdherence }, { dayProgress }] = await load();
  const p = plan({ [MON]: { '0_0': true, '0_3': true } });
  assert.deepEqual(dayProgress(p, 'lun', MON), { done: 2, total: 3 });
  assert.equal(dayAdherence(p, MON).done, 2);
  // The same weekday a week later has its own, empty bucket.
  assert.equal(dayAdherence(p, '2026-11-16'), null);
});

test('month grid starts on Monday and pads with nulls', async () => {
  const [{ monthGrid }] = await load();
  const weeks = monthGrid(2026, 10); // November 2026 starts on a Sunday
  assert.equal(weeks[0].filter(Boolean).length, 1);
  assert.equal(weeks[0][6], '2026-11-01');
  assert.equal(weeks.flat().filter(Boolean).length, 30);
  assert.ok(weeks.every(week => week.length === 7));
});

test('streak: 100% days in a row, gaps break it, open today does not (WF-016)', async () => {
  const [{ streakStats }] = await load();
  const full = date => [date, date.endsWith('09') || date.endsWith('16') ? allMonday : { '0_0': true, '0_1': true }];
  // Mon, Tue ok; Wed has no menu (no data) -> breaks.
  const p = plan(Object.fromEntries([full('2026-11-09'), ['2026-11-10', { '0_0': true, '0_1': true }]]));
  assert.deepEqual(streakStats(p, '2026-11-11'), { current: 2, best: 2 });
  // Today still open and empty: the streak survives, but is not extended.
  assert.deepEqual(streakStats(p, '2026-11-10'), { current: 2, best: 2 });
  // A partial day yesterday breaks the current streak, best is kept.
  const broken = plan({ ...p.checked, '2026-11-10': { '0_0': true } });
  assert.deepEqual(streakStats(broken, '2026-11-11'), { current: 0, best: 1 });
  // A skipped day in the middle (Tuesday never ticked) breaks it too.
  const gap = plan({ '2026-11-09': allMonday, '2026-11-16': allMonday });
  assert.deepEqual(streakStats(gap, '2026-11-16'), { current: 1, best: 1 });
  assert.deepEqual(streakStats(plan({}), '2026-11-16'), { current: 0, best: 0 });
  // Legacy weekday keys never feed the streak.
  assert.deepEqual(streakStats(plan({ lun: allMonday }), '2026-11-16'), { current: 0, best: 0 });
});

test('flame levels grow with the streak', async () => {
  const [{ flameFor, FLAME_LEVELS }] = await load();
  assert.deepEqual([0, 1, 2, 3, 7, 14, 30, 99, 100, 500].map(n => flameFor(n).level), [0, 1, 1, 2, 3, 4, 5, 5, 6, 6]);
  assert.equal(flameFor(0).name, null);
  assert.equal(flameFor(0).next.days, 1);
  assert.equal(flameFor(100).next, null);
  assert.ok(FLAME_LEVELS.every((step, i) => i === 0 || step.days > FLAME_LEVELS[i - 1].days));
});
