// Adherence calendar, streak and flame levels (WF-015, WF-016). Everything is derived from
// plan.checked[date] of the active plan, with no stored state, so a reload or another tab
// always shows the same result.
import { addDays, isDateKey, parseDate, weekdayKeyOf } from './dates.mjs';
import { dayProgress } from './tracking.mjs';

// A day with no ticks at all is "no data" (null), never 0% (PO, 2026-12-15). So is a date whose
// weekday has no menu in the plan.
function dayAdherence(plan, date) {
  const weekday = weekdayKeyOf(date);
  if (!weekday || !plan?.data?.days?.[weekday]) return null;
  if (!Object.values(plan.checked?.[date] || {}).some(Boolean)) return null;
  const { done, total } = dayProgress(plan, weekday, date);
  if (!total) return null;
  return { done, total, percent: Math.round(done / total * 100), complete: done === total };
}

// Weeks of the month starting on Monday; cells outside the month are null.
function monthGrid(year, month) {
  const first = new Date(Date.UTC(year, month, 1)), count = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7, cells = [];
  for (let i = 0; i < lead; i++) cells.push(null);
  for (let day = 1; day <= count; day++) cells.push(`${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

// A day is respected only at 100% of the counted items (PO, 2026-12-15); water and oil do not
// count. A day without data breaks the streak, except today while it is still open. Only the
// active plan counts.
function streakStats(plan, today) {
  const dates = Object.keys(plan?.checked || {}).filter(isDateKey).sort();
  if (!dates.length) return { current: 0, best: 0 };
  let best = 0, run = 0, current = 0;
  for (let date = dates[0]; date <= today; date = addDays(date, 1)) {
    if (dayAdherence(plan, date)?.complete) { run++; best = Math.max(best, run); }
    else if (date === today) { /* today is still open: it neither adds nor breaks */ }
    else run = 0;
  }
  current = run;
  return { current, best };
}

// The flame grows with the streak. The thresholds are the product's proposal (the PO asked for a
// yellow badge that grows like a fire, without fixing the steps) and can be tuned here alone.
const FLAME_LEVELS = [
  { days: 1, name: 'Scintilla' }, { days: 3, name: 'Fiammella' }, { days: 7, name: 'Fuoco' },
  { days: 14, name: 'Falò' }, { days: 30, name: 'Rogo' }, { days: 100, name: 'Inferno' }
];
function flameFor(streak) {
  let level = 0;
  FLAME_LEVELS.forEach((step, index) => { if (streak >= step.days) level = index + 1; });
  return { level, name: level ? FLAME_LEVELS[level - 1].name : null, next: FLAME_LEVELS[level] || null };
}

export { dayAdherence, monthGrid, streakStats, flameFor, FLAME_LEVELS, parseDate };
