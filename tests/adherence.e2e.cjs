const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { startFixture } = require('./auth-fixture.cjs');

// Monday of the current Rome week, as the app computes it for the "Lunedì" tab (WF-042).
function mondayOfThisWeek() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Rome', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const [y, m, d] = today.split('-').map(Number), time = Date.UTC(y, m - 1, d);
  return new Date(time - ((new Date(time).getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
}

test('adherence calendar and flame follow the ticks of the real date (WF-015, WF-016)', async t => {
  const f = await startFixture(); const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); await f.close(); });
  const context = await browser.newContext({ viewport: { width: 390, height: 800 } }); const login = await f.login();
  await context.addCookies([{ name: 'nutra_session', value: login.cookie.split('=')[1], url: f.config.origin }]);
  const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(f.config.origin + '/app/');
  await page.getByRole('button', { name: 'Carica il tuo PDF' }).click();
  await page.getByRole('button', { name: 'Carica Piano di Prova' }).click();
  await page.getByRole('button', { name: 'Importa e attiva' }).click();
  await page.getByRole('heading', { name: 'Il menu di oggi' }).waitFor();
  const nav = page.getByRole('navigation', { name: 'Navigazione principale' });
  const monday = mondayOfThisWeek();

  // Nothing ticked yet: no data, no flame.
  await page.getByRole('link', { name: 'Aderenza e serie' }).click();
  await page.getByRole('heading', { name: 'Aderenza', level: 1 }).waitFor();
  assert.match(await page.locator('.streak-card h2').innerText(), /^0 giorni di fila/);
  assert.equal(await page.locator('.calendar-cell.partial, .calendar-cell.complete').count(), 0);

  // Tick every item of Monday's menu on Oggi.
  await nav.getByRole('link', { name: 'Oggi' }).click();
  await page.getByRole('tab', { name: 'Lunedì' }).click();
  const boxes = page.locator('.food-check');
  for (let i = 0; i < await boxes.count(); i++) await boxes.nth(i).check();
  const progress = await page.locator('.stat-card strong').first().innerText();
  const [done, total] = progress.replace(/[^\d/]/g, '').split('/').map(Number);
  assert.equal(done, total);

  await page.getByRole('link', { name: 'Aderenza e serie' }).click();
  let cell = page.locator(`[data-date="${monday}"]`);
  if (!await cell.count()) { await page.getByRole('button', { name: 'Mese precedente' }).click(); cell = page.locator(`[data-date="${monday}"]`); }
  await cell.waitFor();
  assert.match(await cell.innerText(), /100%/);
  assert.ok((await cell.getAttribute('class')).includes('complete'));
  // The calendar agrees with the archive, and a day without ticks stays "no data".
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('diet_plan_archive:google-user-1')).plans[0].checked);
  assert.deepEqual(Object.keys(stored), [monday]);
  assert.ok((await page.locator('.calendar-cell.nodata').first().getAttribute('aria-label')).endsWith('nessun dato'));
  // No horizontal scroll on mobile.
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  // Survives a reload.
  await page.reload(); await page.getByRole('heading', { name: 'Aderenza', level: 1 }).waitFor();
  assert.deepEqual(errors, []);
});
