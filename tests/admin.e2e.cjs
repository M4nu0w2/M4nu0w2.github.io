const { test } = require('node:test');
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { startFixture } = require('./auth-fixture.cjs');

test('admin area: list, search, give and remove the nutritionist role, authorise by email (WF-050)', async t => {
  const f = await startFixture({ ADMIN_EMAILS: 'manu@example.test', ALLOWED_EMAILS: 'someone@example.test' });
  const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); await f.close(); });
  f.store.recordLogin('google-anna', 'anna@example.test', 'Anna Rossi');
  f.store.recordLogin('google-bruno', 'bruno@example.test', 'Bruno Verdi');
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const login = await f.login();
  // The admin is outside ALLOWED_EMAILS and still gets in.
  assert.ok(login.cookie, 'admin can sign in');
  await context.addCookies([{ name: 'nutra_session', value: login.cookie.split('=')[1], url: f.config.origin }]);
  const page = await context.newPage(); const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.goto(f.config.origin + '/app/');
  await page.getByRole('link', { name: 'Amministrazione' }).click();
  await page.getByRole('heading', { name: 'Utenti e ruoli' }).waitFor();
  const rows = page.getByRole('list', { name: 'Account' }).locator('li');
  await rows.first().waitFor();
  assert.equal(await rows.count(), 3);
  // Search narrows the list.
  await page.getByLabel('Cerca').fill('rossi');
  await page.locator('li[data-email="anna@example.test"]').waitFor();
  await page.waitForFunction(() => document.querySelectorAll('ul[aria-label="Account"] li').length === 1);
  // Give the role, then remove it with a confirmation step.
  await page.getByRole('button', { name: 'Rendi nutrizionista' }).click();
  await page.getByText('anna@example.test ora è nutrizionista.').waitFor();
  assert.equal(f.store.roleOf('google-anna'), 'nutritionist');
  await page.getByRole('button', { name: 'Togli ruolo' }).click();
  assert.equal(f.store.roleOf('google-anna'), 'nutritionist', 'asks for confirmation first');
  await page.getByRole('button', { name: 'Conferma: togli il ruolo' }).click();
  await page.getByText('Ruolo tolto a anna@example.test.').waitFor();
  assert.equal(f.store.roleOf('google-anna'), null);
  // Authorise by email, then cancel.
  await page.getByLabel('Email Google').fill('nuova@example.test');
  await page.getByRole('button', { name: 'Autorizza come nutrizionista' }).click();
  await page.getByRole('list', { name: 'Autorizzazioni in attesa' }).getByText('nuova@example.test').waitFor();
  assert.deepEqual(f.store.listGrants().map(g => g.email), ['nuova@example.test']);
  await page.getByRole('button', { name: 'Annulla', exact: true }).click();
  await page.waitForFunction(() => !document.querySelector('ul[aria-label="Autorizzazioni in attesa"]'));
  assert.deepEqual(f.store.listGrants(), []);
  assert.deepEqual(errors, []);
});

test('a non-admin who opens /app/admin never sees the admin area', async t => {
  const f = await startFixture({ ADMIN_EMAILS: 'other@example.test' });
  const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); await f.close(); });
  const context = await browser.newContext(); const login = await f.login();
  await context.addCookies([{ name: 'nutra_session', value: login.cookie.split('=')[1], url: f.config.origin }]);
  const page = await context.newPage();
  await page.goto(f.config.origin + '/app/admin');
  await page.getByRole('heading', { name: /Il menu di oggi|Benvenuto|Scegli/ }).first().waitFor();
  assert.equal(await page.getByRole('heading', { name: 'Utenti e ruoli' }).count(), 0);
});

test('the nutritionist dashboard has an Admin entry in the left nav only for admins (WF-050)', async t => {
  const f = await startFixture({ ADMIN_EMAILS: 'manu@example.test' });
  const browser = await chromium.launch({ headless: true });
  t.after(async () => { await browser.close(); await f.close(); });
  f.store.assignRole('google-user-1', 'nutritionist');
  f.store.assignRole('google-doc', 'nutritionist');
  const open = async identity => {
    f.setIdentity(identity); const login = await f.login(); const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
    await context.addCookies([{ name: 'nutra_session', value: login.cookie.split('=')[1], url: f.config.origin }]);
    const page = await context.newPage(); await page.goto(f.config.origin + '/app/nutritionist/'); return page;
  };
  const admin = await open({});
  const nav = admin.getByRole('navigation', { name: 'Navigazione principale' });
  await nav.getByRole('link', { name: 'Admin' }).click();
  await admin.getByRole('heading', { name: 'Utenti e ruoli' }).waitFor();
  assert.ok(admin.url().endsWith('/app/admin'));
  await admin.getByRole('link', { name: "Torna all'app" }).click();
  await admin.getByRole('link', { name: 'Admin' }).waitFor();
  const doc = await open({ sub: 'google-doc', email: 'doc@example.test', name: 'Doc' });
  await doc.getByRole('heading', { level: 1 }).first().waitFor();
  assert.equal(await doc.getByRole('link', { name: 'Admin' }).count(), 0);
  await doc.goto(f.config.origin + '/app/admin');
  await doc.getByRole('heading', { level: 1 }).first().waitFor();
  assert.equal(await doc.getByRole('heading', { name: 'Utenti e ruoli' }).count(), 0);
});
