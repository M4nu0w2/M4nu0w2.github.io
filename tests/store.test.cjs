'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createAppStore, validPlanData, dayKeyFor, romeDate } = require('../server/store.cjs');

const PLAN = { days: { lun: { dayName: 'Lunedì', meals: [{ name: 'Pranzo', items: [{ name: 'Riso', qty: '80 g' }, { name: 'Pollo', qty: '150 g' }] }] } } };

test('migrations run once, are recorded, and survive reopening the same file', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nutra-store-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'nested', 'app.sqlite');
  const first = createAppStore(file);
  const db = first.open();
  const versions = db.prepare('SELECT version FROM schema_migrations ORDER BY version').all().map(r => r.version);
  assert.deepEqual(versions, [1, 2, 3]);
  for (const table of ['roles', 'role_grants', 'patients', 'plans', 'plan_tracking']) {
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?").get(table), table);
  }
  first.assignRole('sub-1', 'nutritionist');
  first.close();
  const reopened = createAppStore(file);
  assert.equal(reopened.roleOf('sub-1'), 'nutritionist');
  assert.equal(reopened.open().prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n, 3);
  reopened.close();
});

test('roles: assign, read, invalid role rejected, grants are one-shot per email', () => {
  const store = createAppStore(':memory:');
  assert.equal(store.roleOf('nobody'), null);
  assert.equal(store.roleOf(''), null);
  store.assignRole('sub-n', 'nutritionist');
  assert.equal(store.roleOf('sub-n'), 'nutritionist');
  store.assignRole('sub-n', 'patient');
  assert.equal(store.roleOf('sub-n'), 'patient');
  assert.throws(() => store.assignRole('sub-x', 'admin'), /Ruolo non valido/);
  store.grantRole('Doc@Example.Test', 'nutritionist');
  assert.equal(store.takeGrant('doc@example.test'), 'nutritionist');
  assert.equal(store.takeGrant('doc@example.test'), null);
  store.close();
});

test('patients: create with unique invite token, list, lookup, link assigns patient role', () => {
  const store = createAppStore(':memory:');
  const anna = store.addPatient('nut-1', { name: 'Anna', email: 'Anna@Example.Test' });
  assert.equal(anna.email, 'anna@example.test');
  assert.match(anna.inviteToken, /^[\w-]{40,}$/);
  assert.equal(anna.googleSub, null);
  const bruno = store.addPatient('nut-1', { name: 'Bruno', email: 'bruno@example.test' });
  assert.notEqual(anna.inviteToken, bruno.inviteToken);
  // Same email for the same nutritionist is refused; another nutritionist may add it.
  assert.throws(() => store.addPatient('nut-1', { name: 'Anna2', email: 'anna@example.test' }));
  store.addPatient('nut-2', { name: 'Anna', email: 'anna@example.test' });
  assert.equal(store.listPatients('nut-1').length, 2);
  assert.equal(store.patientOf('nut-1', anna.id).name, 'Anna');
  assert.equal(store.patientOf('nut-2', anna.id), null);
  assert.equal(store.patientByToken(anna.inviteToken).id, anna.id);
  assert.equal(store.patientByToken('short'), null);
  assert.equal(store.patientByToken('x'.repeat(50) + '!'), null);
  store.linkPatient(anna.id, 'google-anna');
  assert.equal(store.patientBySub('google-anna').id, anna.id);
  assert.equal(store.roleOf('google-anna'), 'patient');
  assert.ok(store.patientOf('nut-1', anna.id).lastSeenAt);
  // Linking is first-come only: a second sub cannot take over the row.
  store.linkPatient(anna.id, 'google-intruso');
  assert.equal(store.patientOf('nut-1', anna.id).googleSub, 'google-anna');
  store.close();
});

test('plans: shape validated, latest upload wins, history preserved', () => {
  const store = createAppStore(':memory:');
  const patient = store.addPatient('nut-1', { name: 'Anna', email: 'anna@example.test' });
  assert.throws(() => store.assignPlan(patient.id, { name: 'vuoto', data: { days: {} } }), /invalid_plan/);
  assert.ok(!validPlanData({ days: { lun: { meals: [] } } }));
  assert.ok(validPlanData(PLAN));
  const firstId = store.assignPlan(patient.id, { name: 'piano-v1.pdf', data: PLAN });
  const secondId = store.assignPlan(patient.id, { name: 'piano-v2.pdf', data: PLAN });
  assert.ok(secondId > firstId);
  const current = store.planForPatient(patient.id);
  assert.equal(current.id, secondId);
  assert.equal(current.name, 'piano-v2.pdf');
  assert.deepEqual(current.data, PLAN);
  assert.equal(store.planForPatient(99999), null);
  store.close();
});

test('tracking: upsert per (sub, plan, date, day, field), read grouped by date, invalid input rejected', () => {
  let clock = Date.UTC(2026, 10, 9, 12); // a Monday
  const store = createAppStore(':memory:', () => clock);
  const patient = store.addPatient('nut-1', { name: 'Anna', email: 'anna@example.test' });
  store.linkPatient(patient.id, 'google-anna');
  const planId = store.assignPlan(patient.id, { name: 'piano.pdf', data: PLAN });
  store.saveTracking('google-anna', planId, 'lun', 'checked', { '0_0': true }, '2026-11-09');
  store.saveTracking('google-anna', planId, 'lun', 'water', 3, '2026-11-09');
  clock += 3600000;
  store.saveTracking('google-anna', planId, 'lun', 'checked', { '0_0': true, '0_1': true }, '2026-11-09');
  store.saveTracking('google-anna', planId, 'lun', 'water', 9, '2026-11-16'); // next Monday: its own bucket
  const all = store.trackingFor('google-anna', planId);
  assert.deepEqual(all['2026-11-09'].checked.value, { '0_0': true, '0_1': true });
  assert.equal(all['2026-11-09'].water.value, 3);
  assert.equal(all['2026-11-16'].water.value, 9);
  assert.equal(all['2026-11-09'].water.day, 'lun');
  assert.ok(all['2026-11-09'].checked.updatedAt > all['2026-11-09'].water.updatedAt);
  const one = store.trackingFor('google-anna', planId, '2026-11-09');
  assert.deepEqual(Object.keys(one), ['2026-11-09']);
  assert.deepEqual(store.trackingFor('google-anna', planId, '2026-11-10'), {});
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'steps', 1, '2026-11-09'), /invalid_field/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'giorno non valido!', 'water', 1, '2026-11-09'), /invalid_day/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'water', 1), /invalid_date/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'water', 1, '2026-02-30'), /invalid_date/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'water', 1, '2019-12-31'), /date_out_of_range/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'water', 1, '2026-11-17'), /date_out_of_range/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'checked', { blob: 'x'.repeat(70000) }, '2026-11-09'), /payload_too_large/);
  assert.equal(dayKeyFor(clock), 'lun');
  assert.equal(romeDate(Date.UTC(2026, 10, 9, 23, 30)), '2026-11-10'); // 00:30 in Rome is already the next day
  assert.equal(romeDate(Date.UTC(2026, 6, 1, 22, 30)), '2026-07-02'); // summer time, UTC+2
  store.close();
});

test('migration 2 keeps weekday-only tracking without attributing it to a date (WF-042)', () => {
  const os = require('node:os'), path = require('node:path'), fs = require('node:fs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nutra-mig-'));
  const file = path.join(dir, 'app.sqlite');
  const { DatabaseSync } = require('node:sqlite');
  // Build a version-1 database by hand, as production has it, with legacy weekday rows.
  const legacy = new DatabaseSync(file);
  const sql = require('node:fs').readFileSync(require.resolve('../server/store.cjs'), 'utf8');
  const v1 = sql.match(/\[1, `([\s\S]*?)`\],/)[1];
  legacy.exec(v1);
  legacy.exec('CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
  legacy.exec("INSERT INTO schema_migrations VALUES (1, '2026-11-01T00:00:00.000Z')");
  legacy.exec("INSERT INTO patients (nutritionist_sub, email, name, invite_token, created_at) VALUES ('n', 'a@example.test', 'Anna', 'tok', 'x')");
  legacy.exec("INSERT INTO plans (patient_id, name, data_json, created_at) VALUES (1, 'p', '{}', 'x')");
  legacy.exec("INSERT INTO plan_tracking VALUES ('google-anna', 1, 'lun', 'water', '4', '2026-11-02T10:00:00.000Z')");
  legacy.close();
  const store = createAppStore(file, () => Date.UTC(2026, 10, 9, 12));
  assert.deepEqual(store.trackingFor('google-anna', 1), {}); // not attributed to any date
  const db = store.open();
  assert.deepEqual({ ...db.prepare('SELECT date, day, field, value_json FROM plan_tracking').get() }, { date: '', day: 'lun', field: 'water', value_json: '4' });
  store.saveTracking('google-anna', 1, 'lun', 'water', 6, '2026-11-09');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM plan_tracking').get().n, 2); // old row conserved beside the new one
  assert.equal(store.trackingFor('google-anna', 1)['2026-11-09'].water.value, 6);
  store.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('server and client agree on the Italian date (WF-042)', async () => {
  const dates = await import('../src/lib/dates.mjs');
  for (const moment of [Date.UTC(2026, 0, 1, 0, 0), Date.UTC(2026, 2, 29, 0, 30), Date.UTC(2026, 9, 25, 22, 30), Date.UTC(2026, 11, 31, 23, 30)])
    assert.equal(romeDate(moment), dates.romeDate(moment));
  assert.equal(dates.dateForDayKey('mar', '2026-11-09'), '2026-11-10'); // Monday looking at Tuesday
  assert.equal(dates.dateForDayKey('dom', '2026-11-09'), '2026-11-15');
  assert.equal(dates.dateForDayKey('lun', '2026-11-15'), '2026-11-09'); // Sunday looking at Monday of the same week
  assert.equal(dates.dateForDayKey('giorno_1', '2026-11-09'), '2026-11-09');
  assert.equal(dates.isDateKey('2026-02-30'), false);
  assert.equal(dates.isDateKey('lun'), false);
});


test('dayKeyFor reads the Italian day, not the container clock\'s (WF-037)', () => {
  // 23:30 UTC on a Sunday is 00:30 CET Monday in Italy: the deploy container runs in UTC
  // (no TZ in the Dockerfile), so this is exactly the midnight window the ticket flags.
  const sundayLateUtc = Date.UTC(2026, 10, 8, 23, 30); // 2026-11-08T23:30Z == 2026-11-09 00:30 Europe/Rome
  const script = `console.log(require(${JSON.stringify(path.join(__dirname, '..', 'server', 'store.cjs'))}).dayKeyFor(${sundayLateUtc}))`;
  for (const TZ of ['UTC', 'Europe/Rome', 'America/New_York']) {
    const result = execFileSync(process.execPath, ['-e', script], { env: { ...process.env, TZ }, encoding: 'utf8' }).trim();
    assert.equal(result, 'lun', `TZ=${TZ} should still see Monday in Italy`);
  }
});
