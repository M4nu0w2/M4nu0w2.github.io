const OIL_GRAMS_PER_TEASPOON = 4;
const OIL_STEP_GRAMS = OIL_GRAMS_PER_TEASPOON / 2; // half a teaspoon
const OIL_MAX_GRAMS = 200;

const WEEK_ORDER = ['lun', 'mar', 'mer', 'gio', 'ven', 'sab', 'dom'];
const ROME_DATE = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' });

// "Oggi" is always the Italian calendar day, even for a user travelling abroad (WF-014).
function romeIsoDate(now = Date.now()) { return ROME_DATE.format(new Date(now)); }

// Mon=0..Sun=6, computed on the plain Y-M-D (no timezone left to reason about at this point).
function weekdayOf(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return WEEK_ORDER[(new Date(Date.UTC(y, m - 1, d, 12)).getUTCDay() + 6) % 7];
}

// Real calendar date of a weekday code within the week (Mon-Sun) that contains referenceIso,
// so tracking can be keyed by date while the menu stays keyed by weekday (WF-042).
function dateForWeekday(weekday, referenceIso = romeIsoDate()) {
  const index = WEEK_ORDER.indexOf(weekday);
  if (index < 0) return referenceIso;
  const [y, m, d] = referenceIso.split('-').map(Number);
  const reference = new Date(Date.UTC(y, m - 1, d, 12));
  reference.setUTCDate(reference.getUTCDate() + index - (reference.getUTCDay() + 6) % 7);
  return reference.toISOString().slice(0, 10);
}

const itemKey = (item, mealIndex, itemIndex) => item.id || `${mealIndex}_${itemIndex}`;
const isOil = item => /^olio\b/i.test(String(item?.name || '').trim());

// A composite dish's parent row (followed by isSubItem rows) is never itself ticked: only its
// sub-items count toward compliance, so it must not inflate the denominator or numerator (WF-036).
// Same rule, kept in sync by hand with complianceFor in server/app.cjs.
const isCountedItem = (item, index, items) => item.isSubItem || !items[index + 1]?.isSubItem;

function gramsOf(qty) {
  const match = String(qty || '').trim().match(/^(\d+(?:[,.]\d+)?)\s*g$/i);
  return match ? Number(match[1].replace(',', '.')) : null;
}

// One source of truth: a checked oil row counts its planned grams unless the user
// recorded an effective quantity. Sub-items of a checked recipe count too; prescribed
// alternatives never do, because the check does not say which one was eaten.
function dayOil(plan, weekday, trackedDate = weekday) {
  const checked = plan?.checked?.[trackedDate] || {}, recorded = plan?.oil?.[trackedDate] || {};
  const rows = {};
  let planned = 0, consumed = 0;
  (plan?.data?.days?.[weekday]?.meals || []).forEach((meal, mi) => {
    let parentKey = null;
    meal.items.forEach((item, ii) => {
      const key = itemKey(item, mi, ii);
      if (!item.isSubItem) parentKey = key;
      if (!isOil(item)) return;
      const expected = gramsOf(item.qty) ?? 0;
      const counted = !!(checked[key] || (item.isSubItem && parentKey !== null && checked[parentKey]));
      const grams = Number.isFinite(recorded[key]) ? recorded[key] : expected;
      rows[key] = { planned: expected, counted, grams };
      planned += expected;
      if (counted) consumed += grams;
    });
  });
  return { planned, consumed, rows };
}

// Compliance for one real calendar date (WF-015), same rule as the "Progressi del giorno"
// counter in Oggi: the menu comes from that date's weekday, the ticks from the date itself.
// null means there is no menu for that weekday at all (not the same as a genuine 0%).
function complianceForDate(plan, isoDate) {
  const weekday = weekdayOf(isoDate);
  const meals = plan?.data?.days?.[weekday]?.meals || [];
  let total = 0, done = 0;
  meals.forEach((meal, mi) => meal.items.forEach((item, ii) => {
    if (!isCountedItem(item, ii, meal.items)) return;
    total++;
    if (plan?.checked?.[isoDate]?.[itemKey(item, mi, ii)]) done++;
  }));
  return total ? { done, total } : null;
}

function stepOil(grams, direction) {
  const next = Math.round(grams / OIL_STEP_GRAMS) * OIL_STEP_GRAMS + direction * OIL_STEP_GRAMS;
  return Math.max(0, Math.min(OIL_MAX_GRAMS, next));
}

function formatOil(grams, units) {
  const value = Number(grams.toFixed(1)).toLocaleString('it-IT');
  if (units === 'grams' || grams % OIL_STEP_GRAMS) return `${value} g`;
  const halves = grams / OIL_STEP_GRAMS, whole = Math.floor(halves / 2), half = halves % 2 === 1;
  if (!whole) return half ? `½ cucchiaino (${value} g)` : `0 cucchiaini (0 g)`;
  return `${whole} ${whole === 1 ? 'cucchiaino' : 'cucchiaini'}${half ? ' e ½' : ''} (${value} g)`;
}

// PDF units are the default display; grams stay visible in the note.
function displayQty(food, units) {
  if (units === 'grams' || !food.isConverted || !food.rawQty) return { qty: food.qty, note: food.conversionNote || '' };
  const rule = String(food.conversionNote || '').replace(/\s*\([^)]*\)\s*$/, '');
  return { qty: food.rawQty, note: `= ${food.qty}${rule ? ` · ${rule}` : ''}` };
}

// The daily water goal comes from the plan when the nutritionist states one (an "Acqua" item,
// already normalised to ml or litres by the parser); a missing or unrecognised value is the
// caller's job to default (WF-012).
function waterGoalMl(day) {
  for (const meal of day?.meals || []) {
    for (const item of meal.items) {
      if (!/acqua/i.test(item.name || '')) continue;
      const match = String(item.qty || '').trim().match(/^(\d+(?:[,.]\d+)?)\s*(ml|litr[oi]|l)$/i);
      if (!match) continue;
      const value = Number(match[1].replace(',', '.'));
      return Math.round(match[2].toLowerCase() === 'ml' ? value : value * 1000);
    }
  }
  return null;
}

export { itemKey, isOil, isCountedItem, gramsOf, dayOil, stepOil, formatOil, displayQty, waterGoalMl, romeIsoDate, weekdayOf, dateForWeekday, complianceForDate, OIL_GRAMS_PER_TEASPOON, OIL_STEP_GRAMS };
