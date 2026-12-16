const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { startFixture } = require('./auth-fixture.cjs');

test('shopping list by department opens as a saved checklist that survives reload and updates keep ticks (WF-017, WF-018)', async t => {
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
  const archive = () => page.evaluate(() => JSON.parse(localStorage.getItem('diet_plan_archive:google-user-1')));

  await page.locator('#btn-export-shopping').click();
  const dialog = page.getByRole('dialog');
  const preview = await page.locator('#shopping-preview').inputValue();
  assert.match(preview, /^FRUTTA E VERDURA\n/);
  assert.ok(preview.indexOf('FRUTTA E VERDURA') < preview.indexOf('DISPENSA'));
  assert.ok(preview.includes('oppure'));
  assert.equal((await archive()).plans[0].shopping, undefined, 'opening the export writes nothing');

  await page.locator('#btn-open-checklist').click();
  await page.locator('#checklist-progress').waitFor();
  const boxes = dialog.locator('.checklist .food-check');
  const total = await boxes.count();
  assert.ok(total > 10);
  assert.match(await page.locator('#checklist-progress').innerText(), new RegExp(`^0 / ${total}`));
  assert.ok(await dialog.getByRole('region', { name: 'Frutta e verdura' }).count() === 1);
  await boxes.nth(0).check(); await boxes.nth(1).check();
  assert.match(await page.locator('#checklist-progress').innerText(), new RegExp(`^2 / ${total}`));
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));

  // The meal checks are untouched, and the ticks survive a reload.
  let saved = await archive();
  assert.deepEqual(saved.plans[0].checked, {});
  assert.equal(Object.values(saved.plans[0].shopping.checked).filter(Boolean).length, 2);
  await page.reload(); await page.getByRole('heading', { name: 'Il menu di oggi' }).waitFor();
  await page.locator('#btn-export-shopping').click();
  await page.locator('#btn-resume-checklist').click();
  assert.match(await page.locator('#checklist-progress').innerText(), new RegExp(`^2 / ${total}`));

  // Updating from the plan with fewer days keeps ticks of entries that remain.
  await page.locator('.checklist-days summary').click();
  const days = dialog.locator('.checklist-days input[type=checkbox]');
  for (let i = 1; i < await days.count(); i++) await days.nth(i).uncheck();
  await page.locator('#btn-checklist-update').click();
  const after = await archive();
  assert.ok(after.plans[0].shopping.items.length < total);
  const kept = Object.keys(after.plans[0].shopping.checked).filter(key => after.plans[0].shopping.items.some(item => item.key === key));
  assert.equal(kept.length, Object.keys(after.plans[0].shopping.checked).length);
  await page.locator('#btn-checklist-reset').click();
  assert.deepEqual((await archive()).plans[0].shopping.checked, {});
  assert.deepEqual(errors, []);
});
