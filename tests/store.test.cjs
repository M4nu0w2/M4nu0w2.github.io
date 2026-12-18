'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { createAppStore, validPlanData, dayKeyFor, isoDateFor, MIGRATIONS } = require('../server/store.cjs');

const PLAN = { days: { lun: { dayName: 'Lunedì', meals: [{ name: 'Pranzo', items: [{ name: 'Riso', qty: '80 g' }, { name: 'Pollo', qty: '150 g' }] }] } } };

test('migrations run once, are recorded, and survive reopening the same file', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nutra-store-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'nested', 'app.sqlite');
  const first = createAppStore(file);
  const db = first.open();
  const versions = db.prepare('SELECT version FROM schema_migrations ORDER BY version').all().map(r => r.version);
  assert.deepEqual(versions, [1, 2]);
  for (const table of ['roles', 'role_grants', 'patients', 'plans', 'plan_tracking', 'plan_tracking_legacy']) {
    assert.ok(db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?").get(table), table);
  }
  first.assignRole('sub-1', 'nutritionist');
  first.close();
  const reopened = createAppStore(file);
  assert.equal(reopened.roleOf('sub-1'), 'nutritionist');
  assert.equal(reopened.open().prepare('SELECT COUNT(*) AS n FROM schema_migrations').get().n, 2);
  reopened.close();
});

test('migration v2 renames the weekday-keyed table to plan_tracking_legacy, data untouched (WF-042)', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'nutra-store-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'app.sqlite');
  const { DatabaseSync } = require('node:sqlite');
  // Apply only migration v1, as an old deploy would have, then insert a weekday-keyed row.
  const raw = new DatabaseSync(file);
  raw.exec('CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL)');
  raw.exec(MIGRATIONS[0][1]);
  raw.prepare('INSERT INTO schema_migrations (version, applied_at) VALUES (1, ?)').run(new Date().toISOString());
  raw.prepare('INSERT INTO patients (nutritionist_sub, email, name, invite_token, created_at) VALUES (?, ?, ?, ?, ?)')
    .run('nut-old', 'old@example.test', 'Old', 'x'.repeat(32), new Date().toISOString());
  raw.prepare('INSERT INTO plans (patient_id, name, data_json, created_at) VALUES (1, ?, ?, ?)')
    .run('piano.pdf', JSON.stringify(PLAN), new Date().toISOString());
  raw.prepare('INSERT INTO plan_tracking (patient_sub, plan_id, day, field, value_json, updated_at) VALUES (?, ?, ?, ?, ?, ?)')
    .run('google-old', 1, 'lun', 'checked', '{"0_0":true}', new Date().toISOString());
  raw.close();
  // Reopening runs migration v2: the old row must survive, untouched, under its own name.
  const store = createAppStore(file);
  const legacy = store.open().prepare('SELECT * FROM plan_tracking_legacy').all();
  assert.equal(legacy.length, 1);
  assert.equal(legacy[0].day, 'lun');
  assert.deepEqual(JSON.parse(legacy[0].value_json), { '0_0': true });
  assert.deepEqual(store.trackingFor('google-old', 1), {}); // not visible through the new, date-keyed API
  store.close();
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

test('tracking: upsert per (sub, plan, date, field), read grouped, invalid input rejected (WF-042)', () => {
  let clock = Date.UTC(2026, 10, 9, 12); // Monday 2026-11-09
  const store = createAppStore(':memory:', () => clock);
  const patient = store.addPatient('nut-1', { name: 'Anna', email: 'anna@example.test' });
  store.linkPatient(patient.id, 'google-anna');
  const planId = store.assignPlan(patient.id, { name: 'piano.pdf', data: PLAN });
  store.saveTracking('google-anna', planId, '2026-11-09', 'checked', { '0_0': true });
  store.saveTracking('google-anna', planId, '2026-11-09', 'water', 3);
  clock += 3600000;
  store.saveTracking('google-anna', planId, '2026-11-09', 'checked', { '0_0': true, '0_1': true });
  // Next Monday is a different date: it must not reuse this one's row (the WF-014/WF-042 bug fix).
  store.saveTracking('google-anna', planId, '2026-11-16', 'checked', { '0_0': true });
  const all = store.trackingFor('google-anna', planId);
  assert.deepEqual(all['2026-11-09'].checked.value, { '0_0': true, '0_1': true });
  assert.equal(all['2026-11-09'].water.value, 3);
  assert.ok(all['2026-11-09'].checked.updatedAt > all['2026-11-09'].water.updatedAt);
  assert.deepEqual(all['2026-11-16'].checked.value, { '0_0': true });
  const dateOnly = store.trackingFor('google-anna', planId, '2026-11-09');
  assert.deepEqual(Object.keys(dateOnly), ['2026-11-09']);
  assert.deepEqual(store.trackingFor('google-anna', planId, '2026-11-10'), {});
  assert.throws(() => store.saveTracking('google-anna', planId, '2026-11-09', 'steps', 1), /invalid_field/);
  assert.throws(() => store.saveTracking('google-anna', planId, 'lun', 'water', 1), /invalid_date/);
  assert.throws(() => store.saveTracking('google-anna', planId, '2026-11-09', 'checked', { blob: 'x'.repeat(70000) }), /payload_too_large/);
  assert.equal(dayKeyFor(clock), 'lun');
  assert.equal(isoDateFor(clock), '2026-11-09');
  store.close();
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

test('isoDateFor reads the Italian date, even for a user travelling abroad (WF-042)', () => {
  const sundayLateUtc = Date.UTC(2026, 10, 8, 23, 30); // 2026-11-08T23:30Z == 2026-11-09 00:30 Europe/Rome
  const script = `console.log(require(${JSON.stringify(path.join(__dirname, '..', 'server', 'store.cjs'))}).isoDateFor(${sundayLateUtc}))`;
  for (const TZ of ['UTC', 'Europe/Rome', 'America/New_York']) {
    const result = execFileSync(process.execPath, ['-e', script], { env: { ...process.env, TZ }, encoding: 'utf8' }).trim();
    assert.equal(result, '2026-11-09', `TZ=${TZ} should still see Italy's date`);
  }
});
