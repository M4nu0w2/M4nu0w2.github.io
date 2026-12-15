// Real-date tracking (WF-014/WF-042): ticks, water and oil are keyed by the Italian calendar
// date (YYYY-MM-DD, Europe/Rome), even when the user is abroad. server/store.cjs keeps its own
// copy of romeDate because the server image does not ship src/; tests keep the two in step.
const DAY_KEYS = ['dom', 'lun', 'mar', 'mer', 'gio', 'ven', 'sab'];
const WEEK_ORDER = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const ROME_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' });
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

const romeDate = (now = Date.now()) => ROME_DATE.format(new Date(now));

function parseDate(value) {
  const match = DATE_RE.exec(String(value));
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  const time = Date.UTC(year, month - 1, day);
  const check = new Date(time);
  return check.getUTCFullYear() === year && check.getUTCMonth() === month - 1 && check.getUTCDate() === day ? time : null;
}
const isDateKey = value => parseDate(value) !== null;
const weekdayKeyOf = value => { const time = parseDate(value); return time === null ? null : DAY_KEYS[new Date(time).getUTCDay()]; };
const addDays = (value, days) => new Date(parseDate(value) + days * 86400000).toISOString().slice(0, 10);

// A plan day tab stands for that weekday of the current Monday-Sunday week (decided with the PO in
// WF-042): this lets people correct yesterday or tick ahead. Menu days that are not weekdays
// resolve to today.
function dateForDayKey(dayKey, today) {
  const target = WEEK_ORDER.indexOf(dayKey), current = WEEK_ORDER.indexOf(weekdayKeyOf(today));
  return target < 0 || current < 0 ? today : addDays(today, target - current);
}

export { DAY_KEYS, romeDate, parseDate, isDateKey, weekdayKeyOf, addDays, dateForDayKey };
