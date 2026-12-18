import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { createStore, settingsOf } from './lib/planStore.mjs';
import { dayAdherence, monthGrid, streakStats, flameFor, FLAME_LEVELS } from './lib/adherence.mjs';
import { romeDate, weekdayKeyOf, dateForDayKey } from './lib/dates.mjs';
import { itemKey, isCountedItem, dayProgress, dayOil, stepOil, formatOil, displayQty, waterGoalMl } from './lib/tracking.mjs';
import { dayTabKeyDown } from './lib/tabs.mjs';
import ChatPage from './components/ChatPage.jsx';
import { parseDietPdf, extractPdfText, planFromAssistant, getSampleDiet, getFoodChoices } from './lib/dietEngine.mjs';
import { shoppingList, exportText, groupByDepartment, buildChecklist } from './lib/shopping.mjs';

const NutritionistPage = React.lazy(() => import('./components/NutritionistPage.jsx'));
const AdminPage = React.lazy(() => import('./components/AdminPage.jsx'));

const dateLabel = value => new Date(value).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' });
const todayKey = () => weekdayKeyOf(romeDate());

function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => { const dialog = ref.current, opener = document.activeElement; dialog.showModal(); return () => { dialog.close(); if (opener?.isConnected) opener.focus(); }; }, []);
  return <dialog ref={ref} className="modal" aria-label={title} onCancel={event => { event.preventDefault(); onClose(); }}><div className="modal-heading"><h2>{title}</h2><button className="btn secondary small" onClick={onClose} aria-label="Chiudi">✕</button></div>{children}</dialog>;
}

function Login() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  async function check() {
    setStatus(null); setError('');
    try { const response = await fetch('/auth/status', { cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(10000) }); if (!response.ok) throw new Error(); setStatus(await response.json()); }
    catch { setError('Connessione non disponibile. Controlla la rete e riprova.'); }
  }
  useEffect(() => { check(); }, []);
  const messages = { expired: 'La sessione è terminata. Accedi di nuovo.', account_changed: 'Account cambiato. Accedi di nuovo.', cancelled: 'Accesso annullato.', invalid_login: 'Accesso non riuscito. Riprova con Google.', not_allowed: 'Questo account non è abilitato.', too_many_attempts: 'Troppi tentativi. Attendi un minuto.' };
  return <main className="login-page"><section className="login-card"><span className="brand">N<span>✦</span> Nutrà</span><p className="eyebrow">IL TUO SPAZIO PERSONALE</p><h1>Il tuo piano.<br />Ogni giorno.</h1><p className="muted">Accedi per ritrovare i tuoi piani alimentari, seguire i pasti e organizzare la settimana.</p><p id="login-status" role="status">{error || messages[new URLSearchParams(location.search).get('error')] || (status ? status.configured ? 'Continua con il tuo account Google.' : 'Accesso Google non ancora disponibile.' : 'Verifica accesso…')}</p>{status?.configured && <a id="google-login" className="btn primary" href="/auth/google">Accedi con Google</a>}{(error || status && !status.configured) && <button className="btn secondary" onClick={check}>Riprova</button>}</section></main>;
}

function Protected() {
  const onAdmin = useLocation().pathname.startsWith('/admin');
  const [session, setSession] = useState(null);
  const [locked, setLocked] = useState(true);
  const [logoutError, setLogoutError] = useState('');
  const identity = useRef(null);
  const loggingOut = useRef(false);
  useEffect(() => {
    let disposed = false, pending = false, expiry;
    const leave = (reason = 'expired') => { setLocked(true); location.replace(`/app/login?error=${reason}`); };
    async function verify() {
      if (pending || disposed || loggingOut.current) return;
      pending = true;
      try {
        const response = await fetch('/api/session', { cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(10000) });
        if (!response.ok) throw new Error();
        const value = await response.json();
        if (!value.sub || !value.csrf || value.expiresAt <= Date.now()) throw new Error();
        if (identity.current && identity.current.sub !== value.sub) { leave('account_changed'); return; }
        if (disposed || loggingOut.current) return;
        identity.current = value; setSession(value); setLocked(document.visibilityState === 'hidden');
        // Browsers fire timers above 2^31-1 ms immediately; the periodic check covers longer sessions.
        clearTimeout(expiry); expiry = setTimeout(leave, Math.min(2 ** 31 - 1, Math.max(0, value.expiresAt - Date.now())));
      } catch { if (!disposed) leave(); } finally { pending = false; }
    }
    const returnToPage = () => { setLocked(true); if (document.visibilityState !== 'hidden') verify(); };
    const hide = () => setLocked(true);
    verify(); const interval = setInterval(verify, 60000);
    window.addEventListener('focus', returnToPage); document.addEventListener('visibilitychange', returnToPage); window.addEventListener('pageshow', returnToPage); window.addEventListener('pagehide', hide);
    return () => { disposed = true; clearInterval(interval); clearTimeout(expiry); window.removeEventListener('focus', returnToPage); document.removeEventListener('visibilitychange', returnToPage); window.removeEventListener('pageshow', returnToPage); window.removeEventListener('pagehide', hide); };
  }, []);
  async function logout() {
    loggingOut.current = true;
    setLocked(true);
    try { const response = await fetch('/auth/logout', { method: 'POST', credentials: 'same-origin', headers: { 'X-CSRF-Token': identity.current.csrf }, signal: AbortSignal.timeout(10000) }); if (!response.ok && response.status !== 401) throw new Error(); location.replace('/app/login'); }
    catch { setLogoutError('Uscita non riuscita. Controlla la connessione e riprova.'); }
  }
  const gate = <main className="login-page"><section className="login-card"><p role="status">{logoutError || 'Verifica della sessione…'}</p>{logoutError && <button className="btn secondary" onClick={logout}>Riprova uscita</button>}</section></main>;
  if (!session) return gate;
  // The admin area is for explicitly authorised admins only; the server checks every call again.
  const body = onAdmin && session.backoffice
    ? <React.Suspense fallback={<main className="login-page"><p role="status">Caricamento…</p></main>}><AdminPage session={session} logout={logout} /></React.Suspense>
    : session.role === 'nutritionist'
    ? <React.Suspense fallback={<main className="login-page"><p role="status">Caricamento dashboard…</p></main>}><NutritionistPage session={session} logout={logout} /></React.Suspense>
    : session.role === 'patient' || session.admin
      ? <Workspace session={session} logout={logout} />
      : <WaitingPage session={session} logout={logout} />;
  return <>{locked && gate}<div hidden={locked} style={locked ? { visibility: 'hidden' } : undefined} inert={locked ? true : undefined}>{/* Keep state during focus verification, including the native file picker. */}{body}</div></>;
}

function WaitingPage({ session, logout }) {
  return <main className="login-page"><section className="login-card"><span className="brand">N<span>✦</span> Nutrà</span><p className="eyebrow">ACCESSO NON ANCORA ATTIVO</p><h1>Ci siamo quasi.</h1><p className="muted">L'account {session.email} non è ancora stato attivato. Se il tuo nutrizionista ti ha inviato un link di invito, aprilo con questo account Google. Altrimenti chiedi al tuo nutrizionista di aggiungerti.</p>{session.backoffice && <Link className="btn primary" to="/admin">Amministrazione</Link>} <button className="btn secondary" onClick={logout}>Esci</button></section></main>;
}

function Workspace({ session, logout }) {
  const [store] = useState(() => createStore(localStorage, session.sub));
  const [archive, setArchive] = useState(null);
  const [error, setError] = useState('');
  const [importMode, setImportMode] = useState(null);
  const [calculator, setCalculator] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    try { setArchive(store.migrate()); } catch (e) { setError(e.message); }
    const refresh = event => { if (event.key === store.key) try { setArchive(store.read()); setError(''); } catch (e) { setError(e.message); setArchive(null); } };
    window.addEventListener('storage', refresh); return () => window.removeEventListener('storage', refresh);
  }, [store]);
  function mutate(operation) { try { setArchive(operation()); setError(''); return true; } catch (e) { setError(e.message); try { setArchive(store.read()); } catch { setArchive(null); } return false; } }
  // Patients of a nutritionist receive the plan from the server; localStorage stays as the local cache.
  const serverSynced = useRef(false);
  useEffect(() => {
    if (session.role !== 'patient' || !archive || serverSynced.current) return;
    serverSynced.current = true;
    (async () => {
      try {
        const response = await fetch('/api/plan', { cache: 'no-store', credentials: 'same-origin', signal: AbortSignal.timeout(15000) });
        if (!response.ok) return;
        const { plan, tracking } = await response.json();
        if (!plan || store.read().plans.some(p => p.serverId === plan.id)) return;
        if (!mutate(() => store.importPlan(plan.data, { mode: 'new', sourceName: plan.name, serverId: plan.id }))) return;
        const fields = { checked: {}, water: {}, oil: {} };
        for (const [date, byField] of Object.entries(tracking || {})) for (const [field, row] of Object.entries(byField)) if (fields[field] && row?.value !== undefined) fields[field][date] = row.value;
        const planId = store.read().activeId;
        for (const field of ['checked', 'water', 'oil']) if (Object.keys(fields[field]).length) mutate(() => store.saveTracking(planId, field, fields[field]));
      } catch { /* offline: the local copy keeps working */ }
    })();
  }, [session, archive, store]);
  const active = archive?.plans.find(plan => plan.id === archive.activeId);
  // Fire-and-forget: the server copy follows every local save for server-assigned plans.
  function syncTracking(plan, field, value, date, day) {
    if (session.role !== 'patient' || plan?.serverId === undefined || date === undefined) return;
    fetch('/api/tracking', { method: 'POST', credentials: 'same-origin', signal: AbortSignal.timeout(15000),
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrf },
      body: JSON.stringify({ planId: plan.serverId, date, day, field, value: value?.[date] ?? null }) }).catch(() => {});
  }
  const settings = settingsOf(archive);
  function beginImport(mode = 'new') { if (!archive) return; setImportMode({ mode, expectedRevision: archive.revision, targetId: active?.id }); }
  function activate(id) { if (mutate(() => store.setActive(id, archive.revision))) navigate(id ? '/' : '/plans'); }
  return <div className="app-shell"><a className="skip-link" href="#main-content">Vai al contenuto</a><aside className="sidebar"><Link to="/" className="brand">N<span>✦</span> Nutrà</Link><p className="eyebrow">IL TUO BENESSERE</p><nav aria-label="Navigazione principale"><NavLink to="/" end className="nav-link"><span className="nav-icon" aria-hidden="true">◉</span><span className="nav-label">Oggi</span></NavLink><NavLink to="/plans" className="nav-link"><span className="nav-icon" aria-hidden="true">▤</span><span className="nav-label">I miei piani</span><span className="nav-count">{archive?.plans.length || 0}</span></NavLink><NavLink to="/adherence" className="nav-link nav-desktop-only"><span className="nav-icon" aria-hidden="true">▦</span><span className="nav-label">Aderenza</span></NavLink>{session.backoffice && <NavLink to="/admin" className="nav-link nav-desktop-only"><span className="nav-icon" aria-hidden="true">⚙</span><span className="nav-label">Admin</span></NavLink>}<NavLink to="/chat" className="nav-link"><span className="nav-icon" aria-hidden="true">✧</span><span className="nav-label">Assistente</span></NavLink><NavLink to="/settings" className="nav-link"><span className="nav-icon" aria-hidden="true">⚙</span><span className="nav-label">Settaggi</span></NavLink><button className="nav-link" onClick={() => setCalculator(true)}><span className="nav-icon" aria-hidden="true">⇄</span><span className="nav-label">Calcolatore</span></button></nav><div className="sidebar-bottom"><p className="muted">Piani salvati in questo browser, separati per account.</p></div></aside><div className="workspace"><header className="topbar"><span className="muted">Una buona abitudine alla volta.</span><span className="account-chip" title={session.email}><span className="plan-avatar">{session.name?.slice(0, 1).toUpperCase() || 'N'}</span><span id="account-name">{session.name}</span></span><button className="btn secondary small" onClick={logout}>Esci</button></header><main id="main-content" className="page" tabIndex={-1}>{error && <div className="notice error" role="alert">{error}</div>}{!archive && !error && <p role="status">Caricamento piani…</p>}{archive && <Routes><Route path="/" element={<Dashboard plan={active} saveShopping={value => mutate(() => store.saveShopping(active.id, value))} hasPlans={!!archive.plans.length} beginImport={beginImport} saveTracking={(field, value, date, day) => { if (mutate(() => store.saveTracking(active.id, field, value))) syncTracking(active, field, value, date, day); }} settings={settings} />} /><Route path="/plans" element={<PlansPage archive={archive} beginImport={beginImport} activate={activate} />} /><Route path="/plans/:id" element={<PlanDetail archive={archive} activate={activate} settings={settings} />} /><Route path="/chat" element={<ChatPage session={session} />} /><Route path="/adherence" element={<AdherencePage plan={active} />} />
<Route path="/settings" element={<SettingsPage settings={settings} save={changes => mutate(() => store.saveSettings(changes))} clear={field => mutate(() => store.clearTracking(field))} />} /><Route path="*" element={<Navigate to="/" replace />} /></Routes>}</main></div>{importMode && <ImportDialog operation={importMode} active={active} onClose={() => setImportMode(null)} onSave={(data, sourceName) => { const ok = mutate(() => store.importPlan(data, { ...importMode, sourceName })); if (ok) { setImportMode(null); navigate('/'); } return ok; }} />}{calculator && <Calculator onClose={() => setCalculator(false)} />}</div>;
}

function DayPicker({ days, day, setDay }) { const keys = Object.keys(days); return <div className="day-tabs" role="tablist" aria-label="Giorno del piano" onKeyDown={event => dayTabKeyDown(event, keys, day, setDay)}>{Object.entries(days).map(([key, value]) => <button key={key} role="tab" data-day-tab={key} className={`day-tab ${day === key ? 'active' : ''}`} aria-selected={day === key} tabIndex={day === key ? 0 : -1} aria-label={value.dayName || key} onClick={() => setDay(key)}><span className="day-full">{value.dayName || key}</span><span className="day-short" aria-hidden="true">{(value.dayName || key).slice(0, 3)}</span></button>)}</div>; }
function Meals({ plan, day, date = day, readonly = false, toggle, units = 'pdf', oil }) {
  return <div className="meal-list">{(plan.data.days[day]?.meals || []).map((meal, mi) => <section className="meal-card" key={meal.id || mi}><div className="meal-heading"><h2>{meal.icon || '◷'} {meal.name || meal.mealName || 'Pasto'}</h2>{!readonly && <span className="badge">{meal.items.filter((item, ii) => isCountedItem(item, ii, meal.items) && plan.checked?.[date]?.[itemKey(item, mi, ii)]).length}/{meal.items.filter((item, ii) => isCountedItem(item, ii, meal.items)).length}</span>}</div>{meal.items.map((item, ii) => { const key = itemKey(item, mi, ii), checked = !!plan.checked?.[date]?.[key], shown = displayQty(item, units), oilRow = oil?.rows[key]; const content = <><div className="food-content"><div className="food-name">{item.isSubItem && '↳ '}{item.name}</div>{shown.note && <p className="muted">{shown.note}</p>}{getFoodChoices(item).length > 1 && <p className="alternatives">oppure {getFoodChoices(item).slice(1).map(choice => { const qty = displayQty(choice, units).qty; return `${choice.name}${qty ? ` · ${qty}` : ''}`; }).join(' oppure ')}</p>}</div><span className="food-qty">{shown.qty}</span></>; const row = readonly ? <div className="food-row" key={key}>{content}</div> : <label className={`food-row ${checked ? 'checked' : ''}`} key={key}><input className="food-check" type="checkbox" checked={checked} onChange={() => toggle(key)} aria-label={`${item.name} consumato`} />{content}</label>; if (!oilRow?.counted) return row; return <React.Fragment key={key}>{row}<div className="oil-control" role="group" aria-label={`Olio usato: ${item.name}`}><span className="muted">Olio usato</span><button className="btn secondary small" aria-label="Meno olio" disabled={!oilRow.grams} onClick={() => oil.set(key, stepOil(oilRow.grams, -1))}>−</button><output>{formatOil(oilRow.grams, units)}</output><button className="btn secondary small" aria-label="Più olio" onClick={() => oil.set(key, stepOil(oilRow.grams, 1))}>+</button></div></React.Fragment>; })}</section>)}{!plan.data.days[day]?.meals?.length && <p className="muted">Nessun pasto per questo giorno.</p>}</div>;
}
function Dashboard({ plan, hasPlans, beginImport, saveTracking, saveShopping, settings }) {
  const [day, setDay] = useState(todayKey);
  const [shopping, setShopping] = useState(false);
  useEffect(() => { if (plan && !plan.data.days[day]) setDay(Object.keys(plan.data.days)[0]); }, [plan, day]);
  if (!plan) return <section id="upload-overlay" className="empty-state"><p className="eyebrow">IL TUO PERCORSO INIZIA QUI</p><h1>{hasPlans ? 'Scegli il tuo piano attivo.' : 'Benvenuto nel tuo nuovo spazio.'}</h1><p className="muted">{hasPlans ? 'I tuoi piani precedenti sono conservati nello storico. Attivane uno o importa il più recente.' : 'Carica il PDF del tuo piano alimentare. Ritroverai qui pasti, alternative e progressi quotidiani.'}</p><div className="actions"><button className="btn primary" onClick={() => beginImport()}>Carica il tuo PDF</button>{hasPlans && <Link className="btn secondary" to="/plans">Vai ai miei piani</Link>}</div></section>;
  const date = dateForDayKey(day, romeDate());
  const { done: completed, total } = dayProgress(plan, day, date);
  const water = plan.water?.[date] || 0;
  const goalMl = waterGoalMl(plan.data.days[day]) ?? 2400, glassCount = Math.max(1, Math.round(goalMl / 200));
  function toggle(key) { saveTracking('checked', { ...plan.checked, [date]: { ...plan.checked?.[date], [key]: !plan.checked?.[date]?.[key] } }, date, day); }
  function setWater(value) { saveTracking('water', { ...plan.water, [date]: Math.max(0, Math.min(glassCount, value)) }, date, day); }
  const oil = settings.oil ? dayOil(plan, day, date) : null, grams = value => value.toLocaleString('it-IT', { maximumFractionDigits: 1 });
  function setOil(key, value) { saveTracking('oil', { ...plan.oil, [date]: { ...plan.oil?.[date], [key]: value } }, date, day); }
  return <><div className="page-heading"><div><p className="eyebrow">IL TUO PIANO ATTIVO</p><h1>Il menu di oggi</h1><p className="muted">{plan.name}</p></div><div className="actions"><Link className="btn secondary" to="/plans">Gestisci piani</Link><Link className="btn secondary" to="/adherence">Aderenza e serie</Link><button id="btn-export-shopping" className="btn primary" onClick={() => setShopping(true)}>Esporta lista della spesa</button></div></div><div className="stats-grid"><section className="stat-card"><span className="muted">Progressi del giorno</span><strong>{completed}<small> / {total} alimenti</small></strong><progress value={completed} max={total || 1} aria-label="Alimenti consumati" /></section>{settings.water && <section className="stat-card"><span className="muted">Idratazione</span><strong>{(water * .2).toLocaleString('it-IT')}<small> / {(goalMl / 1000).toLocaleString('it-IT')} litri</small></strong></section>}{oil && <section className="stat-card" id="oil-total"><span className="muted">Olio del giorno</span><strong>{grams(oil.consumed)}<small> / {grams(oil.planned)} g previsti</small></strong></section>}<section className="stat-card"><span className="muted">Il tuo piano</span><strong>{Object.keys(plan.data.days).length}<small> giorni di menu</small></strong></section></div><DayPicker days={plan.data.days} day={day} setDay={setDay} /><div className={`dashboard-grid ${settings.water ? '' : 'single'}`}><Meals plan={plan} day={day} date={date} toggle={toggle} units={settings.units} oil={oil && { rows: oil.rows, set: setOil }} />{settings.water && <aside className="water-card"><p className="eyebrow">PICCOLE BUONE ABITUDINI</p><h2>Un bicchiere alla volta</h2><p className="muted">Ogni bicchiere vale 200 ml.</p><strong id="water-badge">{water} / {glassCount} ({(water * .2).toLocaleString('it-IT')} L)</strong><div className="water-grid">{Array.from({ length: glassCount }, (_, i) => <button key={i} className={`glass ${water > i ? 'active' : ''}`} aria-label={`${i + 1} bicchieri`} aria-pressed={water > i} onClick={() => setWater(i + 1)}>♧</button>)}</div><div className="water-controls"><button id="btn-water-minus" className="btn secondary" aria-label="Togli un bicchiere" disabled={!water} onClick={() => setWater(water - 1)}>−</button><button id="btn-water-plus" className="btn primary" aria-label="Aggiungi un bicchiere" disabled={water >= glassCount} onClick={() => setWater(water + 1)}>+</button></div></aside>}</div>{shopping && <Shopping plan={plan} day={day} saveShopping={saveShopping} onClose={() => setShopping(false)} />}</>;
}

function PlansPage({ archive, beginImport, activate }) {
  const [query, setQuery] = useState(''), [filter, setFilter] = useState('all');
  const plans = [...archive.plans].reverse().filter(plan => plan.name.toLocaleLowerCase().includes(query.toLocaleLowerCase()) && (filter === 'all' || (filter === 'active' ? plan.id === archive.activeId : plan.id !== archive.activeId)));
  return <><div className="page-heading"><div><p className="eyebrow">IL TUO PERCORSO, NEL TEMPO</p><h1>I miei piani</h1><p className="muted">Un piano attivo. Tutti i precedenti sempre a disposizione.</p></div><button className="btn primary" onClick={() => beginImport()}>+ Nuovo piano</button></div><div className="stats-grid"><section className="stat-card"><span className="muted">Piani conservati</span><strong>{archive.plans.length}</strong></section><section className="stat-card"><span className="muted">Piano attivo</span><strong>{archive.activeId ? '1' : '0'}<small> alla volta</small></strong></section><section className="stat-card"><span className="muted">Nello storico</span><strong>{archive.plans.length - (archive.activeId ? 1 : 0)}</strong></section></div><div className="toolbar"><label className="search-input"><span className="sr-only">Cerca un piano</span><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Cerca un piano…" /></label><div className="filter-tabs" role="group" aria-label="Filtra piani">{[['all', 'Tutti'], ['active', 'Attivo'], ['archived', 'Precedenti']].map(([value, label]) => <button key={value} className={`btn ${filter === value ? 'primary' : 'secondary'}`} aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}</div></div><div className="plans-grid">{plans.map(plan => { const active = plan.id === archive.activeId; return <article className={`plan-card ${active ? 'active-plan' : ''}`} key={plan.id}><div className="plan-card-header"><span className="plan-avatar">▤</span><span className={`badge ${active ? 'active' : 'archived'}`}>{active ? 'Attivo' : 'Precedente'}</span></div><h2>{plan.name}</h2><p className="plan-meta">Importato il {dateLabel(plan.createdAt)}</p>{plan.updatedAt !== plan.createdAt && <p className="plan-meta">Sostituito il {dateLabel(plan.updatedAt)}</p>}<p className="muted">{Object.keys(plan.data.days).length} giorni · {Object.values(plan.data.days).reduce((count, day) => count + day.meals.length, 0)} pasti</p><div className="plan-actions"><Link className="btn secondary" to={`/plans/${plan.id}`}>Consulta piano</Link><button className={`btn ${active ? 'secondary' : 'primary'}`} onClick={() => activate(active ? null : plan.id)}>{active ? 'Disattiva' : 'Rendi attivo'}</button>{active && <button className="btn danger small" onClick={() => beginImport('replace')}>Sostituisci PDF</button>}</div></article>; })}</div>{!plans.length && <section className="empty-state"><h2>{archive.plans.length ? 'Nessun piano trovato.' : 'Il tuo archivio ti aspetta.'}</h2><p className="muted">{archive.plans.length ? 'Prova un altro nome o cambia filtro.' : 'Importa il primo PDF per iniziare.'}</p></section>}<p className="muted">Un nuovo piano archivia il precedente senza cancellarlo. Sostituisci PDF aggiorna solo il piano attivo e richiede due conferme.</p></>;
}
function PlanDetail({ archive, activate, settings }) {
  const { id } = useParams(), plan = archive.plans.find(item => item.id === id);
  const [day, setDay] = useState('lun');
  useEffect(() => { if (plan && !plan.data.days[day]) setDay(Object.keys(plan.data.days)[0]); }, [plan, day]);
  if (!plan) return <section className="empty-state"><h1>Piano non trovato.</h1><Link className="btn secondary" to="/plans">Torna ai piani</Link></section>;
  return <><Link className="muted" to="/plans">← Tutti i piani</Link><div className="page-heading"><div><p className="eyebrow">CONSULTAZIONE DEL PIANO</p><h1>{plan.name}</h1><p className="muted">Importato il {dateLabel(plan.createdAt)} · {archive.activeId === id ? 'Piano attivo' : 'Piano precedente'}</p></div>{archive.activeId !== id ? <button className="btn primary" onClick={() => activate(id)}>Rendi attivo</button> : <Link className="btn primary" to="/">Segui questo piano</Link>}</div><div className="notice">Stai consultando il piano. Le spunte e l’acqua si aggiornano dalla pagina Oggi, solo per il piano attivo.</div><DayPicker days={plan.data.days} day={day} setDay={setDay} /><Meals plan={plan} day={day} readonly units={settings.units} /></>;
}

const MONTHS = ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'];
const WEEKDAY_LABELS = ['Lun', 'Mar', 'Mer', 'Gio', 'Ven', 'Sab', 'Dom'];
function Flame({ level }) {
  // Yellow at the start, warmer and bigger as the level grows.
  const size = 28 + level * 8, hue = Math.max(18, 48 - level * 6);
  return <svg className="flame" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c1 4-3 5-3 9a3 3 0 0 0 6 0c0-1-.5-2-1-3 3 1 5 4 5 7a7 7 0 0 1-14 0c0-6 5-8 7-13z" fill={level ? `hsl(${hue} 95% 55%)` : 'none'} stroke={level ? 'none' : 'currentColor'} strokeWidth="1.5" /></svg>;
}
function AdherencePage({ plan }) {
  const today = romeDate();
  const [cursor, setCursor] = useState(() => ({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 }));
  if (!plan) return <section className="empty-state"><p className="eyebrow">ADERENZA</p><h1>Nessun piano attivo.</h1><p className="muted">Il calendario mostra i progressi del piano attivo.</p><Link className="btn secondary" to="/plans">Vai ai miei piani</Link></section>;
  const { current, best } = streakStats(plan, today), flame = flameFor(current), bestFlame = flameFor(best);
  const weeks = monthGrid(cursor.year, cursor.month);
  const move = delta => setCursor(({ year, month }) => { const next = new Date(Date.UTC(year, month + delta, 1)); return { year: next.getUTCFullYear(), month: next.getUTCMonth() }; });
  return <><div className="page-heading"><div><p className="eyebrow">IL TUO PIANO ATTIVO</p><h1>Aderenza</h1><p className="muted">{plan.name}</p></div></div>
    <section className="streak-card" aria-labelledby="streak-title"><Flame level={flame.level} /><div><h2 id="streak-title">{current === 1 ? '1 giorno di fila' : `${current} giorni di fila`}</h2><p className="muted">{flame.name ? `Livello ${flame.name}. ` : 'Spunta tutti gli alimenti di un giorno per accendere la fiamma. '}{flame.next ? `Prossimo livello: ${flame.next.name}, a ${flame.next.days} ${flame.next.days === 1 ? 'giorno' : 'giorni'}.` : 'Livello massimo raggiunto.'}</p><p className="muted">Serie migliore: {best} {best === 1 ? 'giorno' : 'giorni'}. Un giorno conta se spunti tutti gli alimenti; un giorno senza spunte interrompe la serie, tranne oggi finché non finisce.</p></div></section>
    <section className="badge-row" aria-label="Livelli della fiamma">{FLAME_LEVELS.map((step, index) => { const reached = bestFlame.level > index; return <div key={step.name} className={`badge-level ${reached ? 'reached' : ''}`}><Flame level={reached ? index + 1 : 0} /><strong>{step.name}</strong><span className="muted">{step.days} {step.days === 1 ? 'giorno' : 'giorni'}{reached ? ' · ottenuto' : ''}</span></div>; })}</section>
    <section className="calendar-card" aria-labelledby="calendar-title"><div className="calendar-head"><button className="btn secondary small" aria-label="Mese precedente" onClick={() => move(-1)}>←</button><h2 id="calendar-title">{MONTHS[cursor.month]} {cursor.year}</h2><button className="btn secondary small" aria-label="Mese successivo" onClick={() => move(1)}>→</button></div>
      <div className="calendar-grid" role="grid" aria-labelledby="calendar-title"><div className="calendar-row" role="row">{WEEKDAY_LABELS.map(label => <span key={label} className="calendar-weekday" role="columnheader">{label}</span>)}</div>
      {weeks.map((week, index) => <div className="calendar-row" role="row" key={index}>{week.map((date, cell) => { if (!date) return <span key={cell} className="calendar-cell empty" role="gridcell" aria-hidden="true" />; const result = dayAdherence(plan, date), number = Number(date.slice(8)); return <span key={date} role="gridcell" data-date={date} className={`calendar-cell ${result ? (result.complete ? 'complete' : 'partial') : 'nodata'} ${date === today ? 'today' : ''}`} style={result ? { '--p': result.percent } : undefined} aria-label={`${number} ${MONTHS[cursor.month]}: ${result ? `${result.percent}%` : 'nessun dato'}`}><span className="calendar-day">{number}</span><span className="calendar-pct">{result ? `${result.percent}%` : '–'}</span></span>; })}</div>)}</div>
      <p className="muted">«–» significa nessun dato: nessuna spunta registrata quel giorno.</p></section></>;
}

const trackingLabels = { water: 'acqua', oil: 'olio' };
function SettingsPage({ settings, save, clear }) {
  const [clearing, setClearing] = useState(null), [status, setStatus] = useState('');
  function confirmClear() { if (clear(clearing.field)) setStatus(`Storico ${trackingLabels[clearing.field]} cancellato su tutti i piani.`); setClearing(null); }
  const option = (type, name, value, checked, onChange, title, description) => <label className="setting-row" key={value}><span className="setting-text"><strong>{title}</strong><span className="muted">{description}</span></span><input type={type} name={name} value={value} role={type === 'checkbox' ? 'switch' : undefined} checked={checked} onChange={event => { onChange(event); setStatus(''); }} /></label>;
  return <><div className="page-heading"><div><p className="eyebrow">IL TUO ACCOUNT</p><h1>Settaggi</h1><p className="muted">Valgono per tutti i tuoi piani. Cambiare piano attivo non li modifica.</p></div></div>
    <section className="settings-card" aria-labelledby="settings-tracking"><h2 id="settings-tracking">Tracking</h2>{option('checkbox', 'water', 'water', settings.water, event => save({ water: event.target.checked }), 'Tracking acqua', 'Bicchieri bevuti nella pagina Oggi.')}{option('checkbox', 'oil', 'oil', settings.oil, event => save({ oil: event.target.checked }), 'Tracking olio', 'Quantità di olio usata sulle voci olio spuntate.')}<p className="muted">Spegnere un tracking lo nasconde: lo storico resta e ricompare quando lo riaccendi.</p></section>
    <section className="settings-card" aria-labelledby="settings-units"><h2 id="settings-units">Unità</h2><fieldset className="setting-options"><legend className="sr-only">Unità preferite</legend>{option('radio', 'units', 'pdf', settings.units === 'pdf', () => save({ units: 'pdf' }), 'Unità del PDF', 'Cucchiai, bicchieri e porzioni come nel piano, con i grammi in nota.')}{option('radio', 'units', 'grams', settings.units === 'grams', () => save({ units: 'grams' }), 'Grammi', 'Grammi dove la conversione è supportata.')}</fieldset><p className="muted">Vale per il menu e per l’olio. La lista della spesa non cambia.</p></section>
    <section className="settings-card" aria-labelledby="settings-history"><h2 id="settings-history">Storico</h2><p className="muted">Cancella lo storico di un tracking su tutti i piani. Le spunte dei pasti non vengono toccate.</p><div className="actions">{Object.entries(trackingLabels).map(([field, label]) => <button key={field} className="btn danger small" onClick={() => { setStatus(''); setClearing({ field, confirmed: false }); }}>Cancella storico {label}</button>)}</div>{status && <p role="status">{status}</p>}</section>
    {clearing && <Modal title={`Cancella storico ${trackingLabels[clearing.field]}`} onClose={() => setClearing(null)}><div className="notice warning"><strong>Operazione distruttiva</strong><p>Lo storico {trackingLabels[clearing.field]} di tutti i tuoi piani sarà cancellato e non potrà essere recuperato.</p></div>{!clearing.confirmed ? <button className="btn danger" onClick={() => setClearing({ ...clearing, confirmed: true })}>Confermo: voglio cancellare lo storico</button> : <><p>Ultima conferma richiesta.</p><button className="btn danger" onClick={confirmClear}>Cancella definitivamente</button></>}</Modal>}</>;
}

function ImportDialog({ operation, active, onClose, onSave }) {
  const replacement = operation.mode === 'replace';
  const [firstConfirm, setFirstConfirm] = useState(!replacement), [finalConfirm, setFinalConfirm] = useState(false);
  const [parsed, setParsed] = useState(null), [source, setSource] = useState(''), [loading, setLoading] = useState(false), [progress, setProgress] = useState(''), [error, setError] = useState('');
  const [file, setFile] = useState(null), [errorCode, setErrorCode] = useState(''), [assistant, setAssistant] = useState(false), [consent, setConsent] = useState(false);
  // The assistant is offered only when the server says it can anonymise first and read after.
  useEffect(() => { fetch('/api/plan/status', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(v => setAssistant(Boolean(v?.available))).catch(() => {}); }, []);
  async function readWithAssistant() {
    setLoading(true); setError(''); setErrorCode(''); setProgress("Preparo il testo…");
    try {
      const { pages } = await extractPdfText(await file.arrayBuffer());
      const session = await (await fetch('/api/session', { cache: 'no-store', credentials: 'same-origin' })).json();
      setProgress("Tolgo i dati personali e leggo il piano… può richiedere un minuto");
      const response = await fetch('/api/plan/import', { method: 'POST', credentials: 'same-origin', signal: AbortSignal.timeout(240000),
        headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': session.csrf }, body: JSON.stringify({ pages, consent: true }) });
      const body = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(body.message || 'Lettura non riuscita. Riprova più tardi.');
      setParsed(planFromAssistant(body.plan)); setConsent(false);
    } catch (e) { setError(e.message || 'Lettura non riuscita. Riprova più tardi.'); } finally { setLoading(false); }
  }
  async function load(file) {
    if (!file) return;
    setParsed(null); setFinalConfirm(false); setError(''); setErrorCode(''); setConsent(false); setFile(file);
    if (!/\.pdf$/i.test(file.name) || file.type && file.type !== 'application/pdf') { setError('Scegli un file PDF.'); return; }
    if (file.size > 30 * 1024 * 1024) { setError('Il PDF supera 30 MB. Scegli un file più piccolo.'); return; }
    setLoading(true); setSource(file.name);
    try { const data = await parseDietPdf(await file.arrayBuffer(), message => setProgress(String(message))); if (!Object.values(data?.days || {}).some(day => day.meals?.some(meal => meal.items?.length))) throw new Error('Nessun piano alimentare leggibile nel PDF.'); setParsed(data); }
    catch (e) { setError(e.message || 'PDF non leggibile.'); setErrorCode(e.code || ''); } finally { setLoading(false); }
  }
  return <Modal title={replacement ? 'Sostituisci il piano attuale' : 'Importa un nuovo piano'} onClose={loading ? () => {} : onClose}>{replacement && <div className="notice warning"><strong>Operazione distruttiva</strong><p>Il contenuto di “{active?.name}”, le spunte e il conteggio acqua saranno sostituiti. Gli altri piani restano conservati.</p></div>}{!firstConfirm ? <><p>Conferma di voler sostituire questo piano prima di selezionare il nuovo PDF.</p><button className="btn danger" onClick={() => setFirstConfirm(true)}>Confermo: voglio sostituire il piano attuale</button></> : <><p className="muted">{replacement ? 'Scegli il PDF corretto. Potrai verificarlo prima della conferma finale.' : 'Il nuovo piano diventerà attivo. Il precedente resterà disponibile nello storico.'}</p><label className="drop-zone">▤ <strong>Scegli il PDF del piano</strong><input aria-label="PDF del piano" type="file" accept="application/pdf,.pdf" disabled={loading} onChange={event => load(event.target.files[0])} /></label>{!replacement && <button id="btn-load-sample" className="btn secondary" disabled={loading} onClick={() => { setParsed(getSampleDiet()); setSource('Piano di prova'); }}>Carica Piano di Prova</button>}{loading && <p role="status">Lettura PDF… {progress}</p>}{parsed && <div className={`notice${parsed.metadata?.quality?.warnings?.length ? ' warning' : ''}`}><strong>{source}</strong><p>{parsed.metadata?.quality?.recognizedDays ?? Object.keys(parsed.days).length} giorni · {Object.values(parsed.days).reduce((sum, day) => sum + day.meals.length, 0)} pasti riconosciuti</p>{(parsed.metadata?.quality?.warnings || []).map(text => <p key={text}>{text}</p>)}</div>}{assistant && file && !loading && (errorCode === 'PLAN_NOT_RECOGNIZED' || (parsed?.metadata?.quality?.warnings?.length > 0 && !parsed.metadata.assistant)) && <div className="notice"><strong>Leggi con l'assistente</strong><p>Il testo del PDF viene inviato al nostro servizio, che toglie i dati personali (nome, indirizzo, telefono, email, codice fiscale…), e solo dopo a Google (Gemini) per leggere il piano. Il controllo non è infallibile: non usarlo se il PDF contiene dati che non vuoi condividere.</p><label className="confirm-check"><input type="checkbox" checked={consent} onChange={event => setConsent(event.target.checked)} />Ho capito e acconsento.</label><button className="btn secondary" disabled={!consent} onClick={readWithAssistant}>Leggi con l'assistente</button></div>}{replacement && parsed && <label className="confirm-check"><input type="checkbox" checked={finalConfirm} onChange={event => setFinalConfirm(event.target.checked)} />Confermo definitivamente: sostituisci il piano attuale e azzera il suo tracking.</label>}{error && <p className="notice error" role="alert">{error}</p>}<div className="actions"><button className="btn secondary" disabled={loading} onClick={onClose}>Annulla</button><button className={`btn ${replacement ? 'danger' : 'primary'}`} disabled={!parsed || loading || replacement && !finalConfirm} onClick={() => { if (!onSave(parsed, source)) setError('Importazione non completata. Chiudi e riapri la finestra per verificare lo stato del piano.'); }}>{replacement ? 'Sostituisci definitivamente' : 'Importa e attiva'}</button></div></>}</Modal>;
}

function Shopping({ plan, day, onClose, saveShopping }) {
  const [selection, setSelection] = useState(Object.keys(plan.data.days)), [status, setStatus] = useState(''), [view, setView] = useState('export');
  const [draftDays, setDraftDays] = useState(plan.shopping?.days || Object.keys(plan.data.days));
  const preview = useRef(null);
  const items = shoppingList(plan.data, selection), text = exportText(items), saved = plan.shopping || null;
  async function copy() { try { await navigator.clipboard.writeText(text); setStatus('Lista copiata.'); } catch { preview.current?.focus(); preview.current?.select(); setStatus('Copia non disponibile. Testo selezionato: copialo manualmente.'); } }
  async function share() { try { await navigator.share({ title: 'Lista della spesa Nutrà', text }); setStatus('Lista condivisa.'); } catch (e) { setStatus(e.name === 'AbortError' ? 'Condivisione annullata.' : 'Condivisione non disponibile. Usa Copia lista o Scarica.'); } }
  function download() { const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); const link = document.createElement('a'); link.href = url; link.download = 'lista-spesa-nutra.txt'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); setStatus('Lista scaricata.'); }
  const dayBoxes = (days, setDays) => <fieldset className="shopping-days"><legend>Giorni della spesa</legend>{Object.entries(plan.data.days).map(([key, value]) => <label key={key}><input type="checkbox" checked={days.includes(key)} onChange={event => setDays(event.target.checked ? [...days, key] : days.filter(item => item !== key))} />{value.dayName || key}</label>)}</fieldset>;
  // One list per plan: opening it for other days replaces the saved one but keeps the ticks of entries that stayed the same.
  function openChecklist(days) { if (saveShopping(buildChecklist(plan.data, days, saved))) { setDraftDays(days); setView('checklist'); setStatus(''); } else setStatus('Salvataggio non riuscito.'); }
  function toggleItem(key) { saveShopping({ ...saved, checked: { ...saved.checked, [key]: !saved.checked[key] } }); }
  if (view === 'checklist' && saved) {
    const groups = groupByDepartment(saved.items), done = saved.items.filter(item => saved.checked[item.key]).length;
    return <Modal title="Checklist della spesa" onClose={onClose}><p className="muted">Spunta mentre fai la spesa. Una spunta vale per l'intera voce, alternative comprese. La lista resta com'è anche se il piano cambia, finché non la aggiorni.</p>
      <p id="checklist-progress" role="status" aria-live="polite"><strong>{done} / {saved.items.length}</strong> voci</p>
      {!saved.items.length && <p className="muted">Nessuna voce per i giorni scelti.</p>}
      <div className="checklist">{groups.map(group => <section key={group.id} aria-label={group.label}><h3>{group.label}</h3>{group.items.map(item => <label key={item.key} className={`food-row ${saved.checked[item.key] ? 'checked' : ''}`}><input className="food-check" type="checkbox" checked={!!saved.checked[item.key]} onChange={() => toggleItem(item.key)} /><div className="food-content"><div className="food-name">{item.text}</div></div></label>)}</section>)}</div>
      <details className="checklist-days"><summary>Giorni inclusi e aggiornamento</summary>{dayBoxes(draftDays, setDraftDays)}<div className="actions"><button id="btn-checklist-update" className="btn secondary" onClick={() => { openChecklist(draftDays); setStatus('Lista aggiornata: le spunte delle voci rimaste uguali sono conservate.'); }}>Aggiorna lista dal piano</button></div></details>
      <div className="actions"><button id="btn-checklist-reset" className="btn secondary" disabled={!done} onClick={() => { if (saveShopping({ ...saved, checked: {} })) setStatus('Spunte azzerate.'); }}>Azzera spunte</button><button className="btn secondary" onClick={() => setView('export')}>Esporta la lista</button></div>
      <p id="shopping-status" role="status" aria-live="polite">{status}</p></Modal>;
  }
  return <Modal title="Esporta lista della spesa" onClose={onClose}><p className="muted">Scegli i giorni. Le alternative restano insieme alle rispettive quantità, divise per reparto.</p>{dayBoxes(selection, setSelection)}<label className="form-field">Anteprima: {items.length} voci<textarea ref={preview} id="shopping-preview" readOnly value={text} rows={10} /></label><div className="actions"><button id="btn-copy-shopping" className="btn primary" disabled={!items.length} onClick={copy}>Copia lista</button>{typeof navigator.share === 'function' && <button className="btn secondary" disabled={!items.length} onClick={share}>Condividi</button>}<button id="btn-download-shopping" className="btn secondary" disabled={!items.length} onClick={download}>Scarica .txt</button><button id="btn-open-checklist" className="btn secondary" disabled={!items.length} onClick={() => openChecklist(selection)}>{saved ? 'Usa questi giorni come checklist' : 'Apri come checklist'}</button>{saved && <button id="btn-resume-checklist" className="btn secondary" onClick={() => setView('checklist')}>Riprendi checklist salvata</button>}</div><p id="shopping-status" role="status" aria-live="polite">{status}</p></Modal>;
}
function Calculator({ onClose }) {
  const [category, setCategory] = useState('pasta'), [raw, setRaw] = useState('80'), [spoon, setSpoon] = useState('oil'), [count, setCount] = useState('1');
  const ratios = { pasta: 2.2, cereal: 2.5, legumes: 2.5, meat: .8, potatoes: 1 };
  const portions = { oil: 4, cereal: 20, couscous: 10, legumes: 20, milk: 200, flakes: 40 };
  return <Modal title="Calcolatore porzioni" onClose={onClose}><p className="muted">Stime indicative: la cottura e la misura domestica possono variare.</p><div className="calculator-grid"><section><h3>Da crudo a cotto</h3><label className="form-field">Alimento<select value={category} onChange={event => setCategory(event.target.value)}>{[['pasta', 'Pasta'], ['cereal', 'Riso e cereali'], ['legumes', 'Legumi secchi'], ['meat', 'Carne'], ['potatoes', 'Patate']].map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label><label className="form-field">Peso crudo (g)<input type="number" min="0" value={raw} onChange={event => setRaw(event.target.value)} /></label><output>{Math.round(Math.max(0, Number(raw) || 0) * ratios[category])} g cotti</output></section><section><h3>Misure domestiche</h3><label className="form-field">Misura<select value={spoon} onChange={event => setSpoon(event.target.value)}>{[['oil', 'Cucchiaino olio'], ['cereal', 'Cucchiaio cereali'], ['couscous', 'Cucchiaio couscous'], ['legumes', 'Cucchiaio legumi secchi'], ['milk', 'Bicchiere latte'], ['flakes', 'Bicchiere fiocchi']].map(([key, label]) => <option value={key} key={key}>{label}</option>)}</select></label><label className="form-field">Quantità<input type="number" min="0" step="0.5" value={count} onChange={event => setCount(event.target.value)} /></label><output>{Math.round(Math.max(0, Number(count) || 0) * portions[spoon])} {spoon === 'milk' ? 'ml' : 'g'}{spoon === 'legumes' && ` secchi ≈ ${Math.round(Math.max(0, Number(count) || 0) * 50)} g cotti`}</output></section></div></Modal>;
}

export default function App() { return <Routes><Route path="/login" element={<Login />} /><Route path="*" element={<Protected />} /></Routes>; }
