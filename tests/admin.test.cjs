'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { startFixture } = require('./auth-fixture.cjs');

async function authed(f, identity) {
  if (identity) f.setIdentity(identity);
  const { cookie } = await f.login();
  const session = await (await f.request('/api/session', { headers: { Cookie: cookie } })).json();
  const post = (route, body) => f.request(route, { method: 'POST', body: JSON.stringify(body),
    headers: { Cookie: cookie, Origin: f.config.origin, 'X-CSRF-Token': session.csrf, 'Content-Type': 'application/json' } });
  const get = route => f.request(route, { headers: { Cookie: cookie } });
  return { cookie, session, post, get };
}
const ADMIN = { sub: 'google-admin', email: 'admin@example.test', name: 'Admin' };
const ANNA = { sub: 'google-anna', email: 'anna@example.test', name: 'Anna Rossi' };
const BRUNO = { sub: 'google-bruno', email: 'bruno@example.test', name: 'Bruno Verdi' };

test('the admin area is closed to everyone but the explicit admin list; an empty list grants nothing (WF-050)', async t => {
  // No ADMIN_EMAILS and no ALLOWED_EMAILS: nobody is admin, not even the first account to sign in.
  const closed = await startFixture(); t.after(() => closed.close());
  const nobody = await authed(closed, ADMIN);
  assert.equal(nobody.session.backoffice, false);
  assert.equal((await nobody.get('/api/admin/users')).status, 403);
  assert.equal((await nobody.post('/api/admin/roles', { email: 'x@example.test', role: 'nutritionist' })).status, 403);
  assert.equal((await closed.request('/api/admin/users')).status, 401);

  const f = await startFixture({ ADMIN_EMAILS: 'admin@example.test' }); t.after(() => f.close());
  const anna = await authed(f, ANNA);
  assert.equal(anna.session.backoffice, false);
  assert.equal((await anna.get('/api/admin/users')).status, 403);
  assert.equal((await anna.post('/api/admin/roles', { sub: ANNA.sub, role: 'nutritionist' })).status, 403); // no self-promotion
  assert.equal(f.store.roleOf(ANNA.sub), null);
  const admin = await authed(f, ADMIN);
  assert.equal(admin.session.backoffice, true);
  assert.equal((await admin.get('/api/admin/users')).status, 200);
  // A mutation without the CSRF token is refused even for the admin.
  const noCsrf = await f.request('/api/admin/roles', { method: 'POST', body: '{}', headers: { Cookie: admin.cookie, Origin: f.config.origin, 'Content-Type': 'application/json' } });
  assert.equal(noCsrf.status, 403);
});

test('while ADMIN_EMAILS is unset the old ALLOWED_EMAILS rule keeps existing deployments working', async t => {
  // Legacy rule: every email in a non-empty ALLOWED_EMAILS was an admin. Kept until ADMIN_EMAILS is set.
  const f = await startFixture({ ALLOWED_EMAILS: 'admin@example.test' }); t.after(() => f.close());
  assert.equal((await authed(f, ADMIN)).session.backoffice, true);
  // ADMIN_EMAILS set: it replaces the fallback.
  const g = await startFixture({ ALLOWED_EMAILS: 'admin@example.test,boss@example.test', ADMIN_EMAILS: 'boss@example.test' }); t.after(() => g.close());
  assert.equal((await authed(g, ADMIN)).session.backoffice, false);
  assert.equal((await authed(g, { sub: 'boss', email: 'boss@example.test', name: 'B' })).session.backoffice, true);
});

test('accounts are listed with search and role filter, without plans or tracking; roles can be given and removed', async t => {
  const f = await startFixture({ ADMIN_EMAILS: 'admin@example.test' }); t.after(() => f.close());
  await authed(f, ANNA); await authed(f, BRUNO);
  const admin = await authed(f, ADMIN);
  let list = await (await admin.get('/api/admin/users')).json();
  assert.deepEqual(list.users.map(u => u.email).sort(), ['admin@example.test', 'anna@example.test', 'bruno@example.test']);
  assert.deepEqual(list.counts, { total: 3, nutritionist: 0, patient: 0, none: 3 });
  assert.ok(list.users.every(u => !('plan' in u) && !('tracking' in u)));
  // Search by name or email, case-insensitive; wildcards are literal.
  assert.deepEqual((await (await admin.get('/api/admin/users?query=ROSSI')).json()).users.map(u => u.email), ['anna@example.test']);
  assert.deepEqual((await (await admin.get('/api/admin/users?query=%25')).json()).users, []);
  assert.equal((await admin.get('/api/admin/users?role=boss')).status, 422);

  // Grant the nutritionist role to an existing account.
  assert.equal((await admin.post('/api/admin/roles', { sub: ANNA.sub, role: 'nutritionist' })).status, 200);
  list = await (await admin.get('/api/admin/users?role=nutritionist')).json();
  assert.deepEqual(list.users.map(u => u.email), ['anna@example.test']);
  assert.equal(list.counts.nutritionist, 1);
  // The dashboard of that account is now open.
  const anna = await authed(f, ANNA);
  assert.equal(anna.session.role, 'nutritionist');
  // Patients of a nutritionist are counted, not shown.
  await anna.post('/api/nutritionist/patients', { name: 'Paz', email: 'paz@example.test' });
  list = await (await admin.get('/api/admin/users?query=anna')).json();
  assert.equal(list.users[0].patients, 1);
  // Remove the role; the account stays, the patients stay too.
  assert.equal((await admin.post('/api/admin/roles', { sub: ANNA.sub, role: 'none' })).status, 200);
  assert.equal(f.store.roleOf(ANNA.sub), null);
  assert.equal(f.store.listPatients(ANNA.sub).length, 1);
  assert.equal((await admin.post('/api/admin/roles', { role: 'none' })).status, 422);
});

test('a grant by email shows as pending, can be cancelled, and is used at the next sign-in', async t => {
  const f = await startFixture({ ADMIN_EMAILS: 'admin@example.test' }); t.after(() => f.close());
  const admin = await authed(f, ADMIN);
  assert.equal((await admin.post('/api/admin/roles', { email: 'Nuova@Example.test', role: 'nutritionist' })).status, 200);
  assert.deepEqual((await (await admin.get('/api/admin/users')).json()).grants.map(g => [g.email, g.role]), [['nuova@example.test', 'nutritionist']]);
  assert.equal((await admin.post('/api/admin/roles', { email: 'nuova@example.test', role: 'none' })).status, 200);
  assert.deepEqual((await (await admin.get('/api/admin/users')).json()).grants, []);
  await admin.post('/api/admin/roles', { email: 'nuova@example.test', role: 'nutritionist' });
  const nuova = await authed(f, { sub: 'google-nuova', email: 'nuova@example.test', name: 'Nuova' });
  assert.equal(nuova.session.role, 'nutritionist');
  assert.deepEqual((await (await admin.get('/api/admin/users')).json()).grants, []); // consumed
});

test('migration 3 adds the account directory and leaves existing data alone', () => {
  const { createAppStore } = require('../server/store.cjs');
  const store = createAppStore(':memory:', () => Date.UTC(2026, 11, 16, 12));
  store.assignRole('old-sub', 'nutritionist');
  assert.deepEqual(store.listAccounts(), []); // accounts that existed before appear at their next sign-in
  store.recordLogin('old-sub', 'Old@Example.test', 'Old');
  assert.deepEqual(store.listAccounts().map(a => [a.email, a.role]), [['old@example.test', 'nutritionist']]);
  store.recordLogin('old-sub', 'old@example.test', 'Old Renamed');
  assert.equal(store.listAccounts()[0].name, 'Old Renamed');
  assert.equal(store.listAccounts().length, 1);
  assert.deepEqual(store.open().prepare('SELECT version FROM schema_migrations ORDER BY version').all().map(r => r.version), [1, 2, 3]);
  store.close();
});
