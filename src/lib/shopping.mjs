// Shopping list by department and as a saved checklist (WF-017, WF-018). Classification is local
// and deterministic: a keyword map, with "Altro" as the fallback so nothing is ever lost.
import { buildShoppingEntries, normalizeText } from './dietEngine.mjs';

const DEPARTMENTS = [
  { id: 'frutta', label: 'Frutta e verdura' },
  { id: 'carne', label: 'Carne e pesce' },
  { id: 'latticini', label: 'Latticini e uova' },
  { id: 'dispensa', label: 'Dispensa' },
  { id: 'alternative', label: 'Alternative' },
  { id: 'altro', label: 'Altro' }
];

// Word-start matches on the normalised name. Order matters: the first department that matches wins,
// so the specific phrases come before the general words ("fiocchi di latte" before "fiocchi").
const KEYWORDS = [
  // Prepared starches whose name contains a vegetable ("gnocchi di patate") are pantry goods.
  ['dispensa', ['gnocchi', 'pizza']],
  ['latticini', ['fiocchi di latte', 'latte', 'yogurt', 'formaggi', 'ricotta', 'mozzarella', 'parmigiano', 'grana', 'pecorino', 'stracchino', 'feta', 'skyr', 'kefir', 'burro', 'panna', 'uov', 'frittata', 'omelette', 'albume', 'tuorlo', 'crescenza', 'primosale', 'philadelphia', 'scamorza', 'provola']],
  ['frutta', ['fagiolini', 'mel[ae]', 'per[ae]\\b', 'banan', 'aranc', 'mandarin', 'clementin', 'kiwi', 'fragol', 'frutta', 'frutti', 'ananas', 'uva', 'pesca', 'pesche', 'albicocc', 'melone', 'anguria', 'cocomero', 'limon', 'pompelmo', 'ciliegi', 'prugn', 'fich', 'cachi', 'insalat', 'lattuga', 'rucola', 'spinac', 'verdur', 'ortagg', 'pomodor', 'zucchin', 'melanzan', 'caro[ta]', 'cipoll', 'finocch', 'cavol', 'broccol', 'bietol', 'peperon', 'cetriol', 'sedano', 'radicchio', 'asparag', 'carciof', 'funghi', 'patat', 'zucca', 'porri', 'aglio', 'basilico', 'prezzemolo', 'rapa', 'ravanell', 'cicoria', 'indivia', 'lampon', 'mirtill', 'lamponi', 'avocado', 'verza', 'scarola', 'misticanza', 'valeriana']],
  ['carne', ['pollo', 'tacchin', 'manzo', 'vitello', 'maiale', 'agnello', 'coniglio', 'carne', 'bresaola', 'prosciutto', 'fesa', 'petto', 'hamburger', 'salsicc', 'speck', 'affettat', 'salmone', 'tonno', 'merluzz', 'pesce', 'spigola', 'orata', 'branzin', 'gamber', 'calamar', 'polpo', 'seppi', 'platess', 'sogliol', 'nasello', 'trota', 'baccal', 'vongol', 'cozz', 'sgombro', 'alici', 'acciug', 'sardin', 'frutti di mare', 'cernia', 'dentice', 'palombo', 'mazzancoll', 'scampi', 'lonza', 'tonnetto']],
  ['dispensa', ['pasta', 'riso', 'pane', 'pancarr', 'cereali', 'avena', 'fiocchi', 'biscott', 'biscotti', 'cracker', 'grissin', 'farina', 'olio', 'aceto', 'sale', 'legumi', 'lenticch', 'ceci', 'fagioli', 'piselli', 'fave', 'soia', 'tofu', 'noci', 'mandorl', 'nocciol', 'pistacch', 'anacard', 'semi', 'frutta secca', 'miele', 'marmellata', 'zucchero', 'caff', 'cacao', 'cioccolat', 'couscous', 'quinoa', 'orzo', 'farro', 'polenta', 'passata', 'pelati', 'pangrattato', 'gallette', 'fette', 'muesli', 'cornflakes', 'spezie', 'te verde', 'tisana', 'bevanda', 'crema di', 'pizza', 'gnocchi', 'tortellin', 'ravioli', 'seitan', 'hummus', 'confettura', 'cracker', 'wasa']]
];
const RULES = KEYWORDS.map(([id, words]) => [id, new RegExp(`(?:^|[^a-z])(?:${words.map(w => normalizeText(w)).join('|')})`)]);

function departmentOf(name) {
  const text = normalizeText(String(name || ''));
  for (const [id, rule] of RULES) if (rule.test(text)) return id;
  return 'altro';
}

// One entry = one voce, with all its alternatives kept together. Alternatives of different
// departments go to "Alternative"; the same department stays in its own (PO, 2026-12-01).
function entryDepartment(entry) {
  const found = entry.options.map(option => {
    const own = departmentOf(option.name);
    if (own !== 'altro' || !option.ingredients.length) return own;
    return option.ingredients.map(departmentOf).find(id => id !== 'altro') || 'altro';
  });
  return new Set(found).size > 1 ? 'alternative' : found[0] || 'altro';
}

const entryKey = text => normalizeText(text);

// Entries sorted by department order, original order inside a department.
function shoppingList(data, days) {
  const order = new Map(DEPARTMENTS.map((department, index) => [department.id, index]));
  return buildShoppingEntries(data, days)
    .map((entry, index) => ({ key: entryKey(entry.text), text: entry.text, dept: entryDepartment(entry), index }))
    .sort((a, b) => order.get(a.dept) - order.get(b.dept) || a.index - b.index)
    .map(({ key, text, dept }) => ({ key, text, dept }));
}

function groupByDepartment(items) {
  return DEPARTMENTS.map(department => ({ ...department, items: items.filter(item => item.dept === department.id) })).filter(group => group.items.length);
}

// Text export, grouped by department in the app's order. No items = empty string.
function exportText(items) {
  return groupByDepartment(items).map(group => `${group.label.toUpperCase()}\n${group.items.map(item => item.text).join('\n')}`).join('\n\n');
}

// The checklist is a saved snapshot: it stays as it is when the plan changes until the user updates
// it. Updating (or changing days) keeps the ticks of entries that stayed the same; new ones start
// unticked (PO, 2026-12-01). One list per plan on the free tier.
function buildChecklist(data, days, previous) {
  const items = shoppingList(data, days), checked = {};
  for (const item of items) if (previous?.checked?.[item.key]) checked[item.key] = true;
  return { days: [...new Set(days)], items, checked };
}

export { DEPARTMENTS, departmentOf, entryDepartment, shoppingList, groupByDepartment, exportText, buildChecklist };
