'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');

const load = () => Promise.all([import('../src/lib/shopping.mjs'), import('../src/lib/dietEngine.mjs')]);
const food = (name, qty, extras = {}) => ({ name, qty, rawName: name, rawQty: qty, ...extras });
const diet = (...items) => ({ days: { lun: { dayName: 'Lunedì', meals: [{ items }] } } });

test('departments: keyword map, "Altro" as fallback, nothing lost (WF-018)', async () => {
  const [{ departmentOf }] = await load();
  const cases = { 'Mela': 'frutta', 'Insalata mista': 'frutta', 'Fagiolini': 'frutta', 'Petto di pollo': 'carne', 'Salmone': 'carne', 'Yogurt greco': 'latticini',
    'Uova': 'latticini', 'Fiocchi di latte': 'latticini', "Fiocchi d'avena": 'dispensa', 'Latte scremato': 'latticini', 'Pasta': 'dispensa', 'Pane integrale': 'dispensa',
    'Cacao amaro': 'dispensa', 'Lenticchie': 'dispensa', "Olio extra vergine d'oliva": 'dispensa', 'Fette biscottate': 'dispensa', 'Acqua': 'altro', 'Zzz sconosciuto': 'altro', 'Gnocchi di patate': 'dispensa', 'Frittata al forno': 'latticini', 'Patate al vapore': 'frutta' };
  for (const [name, dept] of Object.entries(cases)) assert.equal(departmentOf(name), dept, name);
});

test('every food of the sample plan lands in a department and the export keeps all entries', async () => {
  const [{ shoppingList, exportText, DEPARTMENTS }, engine] = await load();
  const data = engine.getSampleDiet();
  const days = Object.keys(data.days);
  const items = shoppingList(data, days);
  assert.equal(items.length, engine.buildShoppingList(data, days).length);
  assert.ok(items.every(item => DEPARTMENTS.some(d => d.id === item.dept)));
  const text = exportText(items);
  for (const item of items) assert.ok(text.includes(item.text), item.text);
  // Departments come out in the PO's order.
  const order = DEPARTMENTS.map(d => d.label.toUpperCase()), found = order.filter(label => text.includes(label));
  assert.deepEqual(found.map(label => text.indexOf(label)), found.map(label => text.indexOf(label)).sort((a, b) => a - b));
});

test('alternatives: same department stays put, different departments go to "Alternative"', async () => {
  const [{ shoppingList }] = await load();
  const same = diet(food('Mela', '150 g', { alternatives: [food('Pera', '150 g')] }));
  const mixed = diet(food('Pollo', '100 g', { alternatives: [food('Tofu', '120 g')] }));
  const [a] = shoppingList(same, ['lun']), [b] = shoppingList(mixed, ['lun']);
  assert.match(a.text, /oppure/); assert.equal(a.dept, 'frutta');
  assert.match(b.text, /oppure/); assert.equal(b.dept, 'alternative');
});

test('export text is grouped by department and empty when there is nothing', async () => {
  const [{ shoppingList, exportText }] = await load();
  assert.equal(exportText([]), '');
  const items = shoppingList(diet(food('Riso', '80 g'), food('Mela', '150 g'), food('Pollo', '100 g')), ['lun']);
  assert.equal(exportText(items), 'FRUTTA E VERDURA\nMela — 150 g\n\nCARNE E PESCE\nPollo — 100 g\n\nDISPENSA\nRiso — 80 g');
});

test('checklist: snapshot stays, updating keeps ticks of unchanged entries, new ones start unticked (WF-017)', async () => {
  const [{ buildChecklist }] = await load();
  const data = diet(food('Riso', '80 g'), food('Mela', '150 g'));
  const first = buildChecklist(data, ['lun'], null);
  assert.deepEqual(first.checked, {});
  const ticked = { ...first, checked: { [first.items[0].key]: true } };
  // Same plan, same days: the tick survives.
  assert.deepEqual(Object.keys(buildChecklist(data, ['lun'], ticked).checked), [first.items[0].key]);
  // The plan changes: Riso quantity differs (a different entry, unticked), Mela is unchanged.
  const changed = diet(food('Riso', '100 g'), food('Mela', '150 g'), food('Pesce', '200 g'));
  const meal = first.items.find(item => item.text.startsWith('Mela'));
  const withMela = buildChecklist(changed, ['lun'], { ...first, checked: { [meal.key]: true, [first.items.find(i => i.text.startsWith('Riso')).key]: true } });
  assert.deepEqual(withMela.items.filter(i => withMela.checked[i.key]).map(i => i.text), ['Mela — 150 g']);
  assert.equal(withMela.items.length, 3);
  // Removing every day leaves an empty list, not an error.
  assert.deepEqual(buildChecklist(data, [], ticked).items, []);
});

test('store: the checklist is saved per plan, validated, and old archives have none (WF-017)', async () => {
  const { createStore } = await import('../src/lib/planStore.mjs');
  const map = new Map(), storage = { getItem: key => map.get(key) ?? null, setItem: (key, value) => map.set(key, value) };
  const store = createStore(storage, 'user-1', { id: (() => { let n = 0; return () => `p${++n}`; })() });
  const data = diet(food('Riso', '80 g'));
  let archive = store.importPlan(data, { mode: 'new', sourceName: 'a.pdf' });
  const first = archive.plans[0];
  assert.equal(first.shopping, undefined);
  const list = { days: ['lun'], items: [{ key: 'riso', text: 'Riso — 80 g', dept: 'dispensa' }], checked: { riso: true } };
  archive = store.saveShopping(first.id, list);
  assert.deepEqual(archive.plans[0].shopping, list);
  assert.deepEqual(archive.plans[0].checked, {}); // independent from the meal checks
  assert.throws(() => store.saveShopping(first.id, { days: 'lun' }), /non valida/);
  // A newer plan has its own, empty list; the first keeps its own.
  archive = store.importPlan(data, { mode: 'new', sourceName: 'b.pdf' });
  assert.equal(archive.plans[1].shopping, undefined);
  assert.deepEqual(archive.plans[0].shopping, list);
  assert.throws(() => store.saveShopping(first.id, list), /attivo è cambiato/); // only the active plan is writable
  archive = store.saveShopping(archive.activeId, list);
  archive = store.saveShopping(archive.activeId, null);
  assert.equal(archive.plans[1].shopping, undefined);
});
