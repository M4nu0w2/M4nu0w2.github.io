import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useNutriApi, useLoader } from './nutritionist/api.mjs';

const ROLE_LABELS = { nutritionist: 'Nutrizionista', patient: 'Paziente', none: 'Nessun ruolo' };
const seen = value => value ? new Date(value).toLocaleString('it-IT', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Mai';

// Admin area (WF-050, first slice): accounts and their role. It shows account and status only,
// never a patient's plan or tracking. Every call is checked again on the server.
export default function AdminPage({ session, logout }) {
  const api = useNutriApi(session.csrf);
  const [query, setQuery] = useState(''), [applied, setApplied] = useState(''), [role, setRole] = useState('');
  const [email, setEmail] = useState(''), [pending, setPending] = useState(null), [message, setMessage] = useState(''), [problem, setProblem] = useState('');
  useEffect(() => { const timer = setTimeout(() => setApplied(query.trim()), 250); return () => clearTimeout(timer); }, [query]);
  const [data, error, load] = useLoader(() => api(`/api/admin/users?query=${encodeURIComponent(applied)}&role=${role}`), [session.csrf, applied, role], 'Elenco non disponibile. Controlla la connessione e riprova.');

  async function change(body, done) {
    setProblem(''); setMessage('');
    try { await api('/api/admin/roles', body); setMessage(done); setPending(null); await load(); }
    catch { setProblem('Operazione non riuscita. Riprova.'); }
  }
  const counts = data?.counts;
  return <div className="app-shell nutri-shell"><a className="skip-link" href="#main-content">Vai al contenuto</a>
    <aside className="sidebar"><span className="brand">N<span>✦</span> Nutrà</span><p className="eyebrow">AMMINISTRAZIONE</p>
      <nav aria-label="Navigazione principale"><span className="nav-link active" aria-current="page"><span className="nav-icon" aria-hidden="true">⚙</span><span className="nav-label">Utenti</span></span><Link className="nav-link" to="/"><span className="nav-icon" aria-hidden="true">◉</span><span className="nav-label">Torna all'app</span></Link></nav>
      <div className="sidebar-bottom"><p className="muted">Qui vedi account e ruoli, mai i piani alimentari dei pazienti.</p></div>
    </aside>
    <div className="workspace"><header className="topbar"><span className="badge nutri-badge">Admin</span><span className="account-chip" title={session.email}><span className="plan-avatar">{session.name?.[0] || '?'}</span><span id="account-name">{session.name}</span></span><button className="btn secondary small" onClick={logout}>Esci</button></header>
      <main id="main-content" className="page" tabIndex={-1}>
        <div className="page-heading"><div><p className="eyebrow">AMMINISTRAZIONE</p><h1>Utenti e ruoli</h1><p className="muted">Assegna o togli il ruolo di nutrizionista. Chi non ha ancora un account può essere autorizzato per email: il ruolo parte al suo primo accesso.</p></div></div>
        {error && <div className="notice error" role="alert">{error} <button className="btn secondary small" onClick={load}>Riprova</button></div>}
        {problem && <div className="notice error" role="alert">{problem}</div>}
        {message && <div className="notice" role="status">{message}</div>}
        {counts && <div className="admin-stats" aria-label="Riepilogo account"><section className="stat-card"><span className="muted">Account</span><strong>{counts.total}</strong></section><section className="stat-card"><span className="muted">Nutrizionisti</span><strong>{counts.nutritionist}</strong></section><section className="stat-card"><span className="muted">Pazienti</span><strong>{counts.patient}</strong></section><section className="stat-card"><span className="muted">Senza ruolo</span><strong>{counts.none}</strong></section></div>}
        <section className="admin-card" aria-labelledby="admin-grant"><h2 id="admin-grant">Autorizza per email</h2>
          <form className="admin-grant" onSubmit={event => { event.preventDefault(); if (email.trim()) change({ email: email.trim(), role: 'nutritionist' }, `Nutrizionista autorizzato: ${email.trim()}. Il ruolo parte al suo prossimo accesso.`).then(() => setEmail('')); }}>
            <label className="form-field">Email Google<input type="email" required value={email} onChange={event => setEmail(event.target.value)} autoComplete="off" /></label>
            <button className="btn primary" type="submit">Autorizza come nutrizionista</button></form>
          {data?.grants?.length > 0 && <ul className="admin-list" aria-label="Autorizzazioni in attesa">{data.grants.map(grant => <li key={grant.email}><div className="admin-who"><div className="admin-name"><strong>{grant.email}</strong><span className="badge">{ROLE_LABELS[grant.role]}</span></div><span className="muted">In attesa del primo accesso</span></div><button className="btn secondary small" onClick={() => change({ email: grant.email, role: 'none' }, `Autorizzazione annullata: ${grant.email}.`)}>Annulla</button></li>)}</ul>}
        </section>
        <section className="admin-card" aria-labelledby="admin-users"><h2 id="admin-users">Account</h2>
          <div className="admin-filters"><label className="form-field">Cerca<input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Nome o email" /></label>
            <label className="form-field">Ruolo<select value={role} onChange={event => setRole(event.target.value)}><option value="">Tutti</option>{Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
          {!data && !error && <p role="status">Caricamento…</p>}
          {data && !data.users.length && <p className="muted">Nessun account trovato. Un account compare qui dopo il suo primo accesso.</p>}
          <ul className="admin-list" aria-label="Account">{data?.users.map(user => <li key={user.sub} data-email={user.email}><div className="admin-who"><div className="admin-name"><strong>{user.name}</strong><span className="badge">{ROLE_LABELS[user.role || 'none']}</span></div><span className="muted">{user.email} · ultimo accesso {seen(user.lastLoginAt)}{user.role === 'nutritionist' ? ` · ${user.patients} ${user.patients === 1 ? 'paziente' : 'pazienti'}` : ''}</span></div>
            {user.role === 'nutritionist'
              ? (pending === user.sub ? <span className="admin-actions"><button className="btn danger small" onClick={() => change({ sub: user.sub, role: 'none' }, `Ruolo tolto a ${user.email}.`)}>Conferma: togli il ruolo</button><button className="btn secondary small" onClick={() => setPending(null)}>Annulla</button></span>
                : <button className="btn secondary small" onClick={() => setPending(user.sub)}>Togli ruolo</button>)
              : user.role === 'patient' ? <span className="muted admin-note">Collegato a un nutrizionista</span>
              : <button className="btn primary small" onClick={() => change({ sub: user.sub, role: 'nutritionist' }, `${user.email} ora è nutrizionista.`)}>Rendi nutrizionista</button>}</li>)}</ul>
        </section>
      </main>
    </div>
  </div>;
}
