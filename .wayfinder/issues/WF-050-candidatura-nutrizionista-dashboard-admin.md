---
id: WF-050
title: Candidatura del nutrizionista e dashboard amministrativa per approvazione e gestione utenze
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: open
assignee: manu
assignment: null
assignment_mode: flexible
blocked_by: []
---

# Candidatura del nutrizionista e dashboard amministrativa per approvazione e gestione utenze

## Requirement comment

2026-11-16 — richiesta del PO (Manu/Claudio) durante la chiusura di
[WF-026](WF-026-persistenza-migrazioni-backup.md). Oggi il modulo della landing
manda solo una mail riepilogativa al progetto (`WAITLIST_NOTIFY_TO`) e salva la
riga in `waitlist.sqlite`. **In seguito** un nutrizionista potrà candidarsi, e
la candidatura sarà gestita da una **dashboard amministrativa** per approvarlo
e poi gestirne e monitorarne l'utenza. Non va fatto ora.

## Stato attuale (verificato)

- Modulo landing → `POST /api/waitlist`: nome, email, ruolo, numero pazienti,
  consenso. Tabella `waitlist` separata da `roles`; nessuno stato di
  approvazione.
- Ruoli (`roles`, `role_grants`) e `POST /api/admin/roles` esistono; «admin» è
  l'email in `ALLOWED_EMAILS` (lista vuota = tutti admin). Nessuna interfaccia:
  il primo nutrizionista si abilita a mano con una POST.
- Nessun elenco utenze né indicatori per l'amministratore.

## Scope update - 2026-12-02

Il PO richiede un backoffice avanzato per gestire tutti i tipi di utente,
con censimento, registrazione manuale dei pagamenti e possibilità di forzare
il reset della password. Definire le ulteriori funzioni tipiche di una gestione
utenze enterprise prima dell'implementazione, prevista in seguito con ponytail.
Le modalità concrete e i permessi restano da decidere.

## PO answers - 2026-12-02

- Accesso al backoffice riservato agli amministratori autorizzati dal progetto.
- L'admin può richiedere il reset della password al successivo accesso.
- L'admin vede account e stato dei pazienti, non i contenuti dei piani alimentari.
- Il PO autorizza a prendere le successive decisioni secondo le raccomandazioni
  dell'assistente per accelerare, segnalando le scelte che richiedono il PO.

## Decisioni delegate - 2026-12-02

- Il backoffice permette ricerca e filtri per ruolo e stato, vista dei dettagli
  amministrativi, sospensione e riattivazione degli account.
- Le operazioni amministrative e la registrazione manuale dei pagamenti hanno
  uno storico con autore e data. I pagamenti registrano importo, valuta, data,
  metodo e riferimento; la registrazione non effettua un addebito.
- Le candidature già presenti nella waitlist restano in un elenco separato;
  eventuale migrazione richiede una scelta esplicita successiva.
- Il reset password riguarda gli account con password; per accessi tramite
  provider esterno il recupero resta gestito dal provider.
- Candidature con stati in attesa, approvata e rifiutata; l'approvazione
  concede il ruolo nutrizionista. La sospensione riguarda l'account approvato.
- Il backoffice mostra conteggi di utenti e candidature, stato degli account,
  ultimo accesso e numero di pazienti per nutrizionista, senza dati dei piani.
- Il backoffice ha un'area dedicata e accessibile solo agli amministratori
  esplicitamente autorizzati; una lista di autorizzazione vuota non concede
  privilegi amministrativi. Ogni operazione verifica il ruolo sul server.
- L'approvazione abilita il nutrizionista e comunica l'esito via email; un
  errore di invio non annulla l'approvazione e deve consentire un nuovo invio.
- Gli amministratori possono cercare i pazienti e vedere la loro relazione con
  il professionista e lo stato dell'account, senza leggere piani o tracking.
- La cancellazione su richiesta e l'esportazione seguono WF-030 e WF-034;
  sospendere un account non cancella i suoi dati.
- Indicatori iniziali: conteggi per ruolo e stato, candidature per stato,
  accessi recenti e pazienti collegati. Gli indicatori professionali di
  WF-048 restano separati e dipendono dai dati disponibili.

## Acceptance criteria

- Area amministrativa e API accessibili solo ad amministratori autorizzati,
  con controlli server anche su accesso diretto e lista vuota.
- Candidature approvabili o rifiutabili, ruolo assegnato all'approvazione e
  comunicazione ritentabile; waitlist esistente separata.
- Censimento, ricerca, filtri, dettagli, sospensione e riattivazione per tutti
  i tipi di utente, nel rispetto delle limitazioni di accesso ai dati.
- Registrazione manuale dei pagamenti e storico delle operazioni con autore e
  data; nessun addebito automatico implicito.
- Reset password per credenziali locali, recupero presso il provider esterno
  per accessi federati; gestione cancellazione ed export coordinata con WF-034.
- Indicatori iniziali come sopra; verificare permessi, isolamento dei dati,
  ritentativi e compatibilità delle utenze esistenti con test appropriati.

## Coordinamento

- Modello di ricavo e piani a pagamento: [WF-032](WF-032-modello-di-ricavo.md).

## Progress note - 2026-12-15 (prima fetta: admin e ruoli, non committata)

Manu ha scelto di partire da una prima fetta; il ticket resta aperto.

Fatto:
- `ADMIN_EMAILS`: lista esplicita degli amministratori; vuota non concede nulla.
  Finché non è impostata vale la regola precedente (una `ALLOWED_EMAILS` non vuota
  fa da lista admin), per non chiudere fuori i deployment esistenti; gli admin
  entrano anche se non sono in `ALLOWED_EMAILS`. Il campo `admin` della sessione
  resta com'era (accesso all'app); il nuovo `backoffice` indica l'admin.
- Migrazione 3: tabella `accounts` (sub, email, nome, ultimo accesso) riempita a
  ogni login; senza dati di piani né tracking. Gli account esistenti compaiono al
  loro prossimo accesso.
- API admin: `GET /api/admin/users` (ricerca, filtro ruolo, conteggi, autorizzazioni
  in attesa) e `POST /api/admin/roles` ora anche con `role: 'none'` per togliere il
  ruolo (per `sub`) o annullare un'autorizzazione (per email). Controllo sul server
  a ogni chiamata, CSRF sulle modifiche, nessun auto-promovimento.
- Area `/app/admin` (solo `backoffice`): riepilogo, elenco account con ricerca e
  filtro, «Rendi nutrizionista», «Togli ruolo» con conferma, autorizzazione per email.
- Test: `tests/admin.test.cjs`, `tests/admin.e2e.cjs`; 122/122 unitari, 27/27 browser.

Ancora da fare in questo ticket: candidature con stati e approvazione con email,
sospensione/riattivazione, pagamenti manuali, storico operazioni con autore e data,
reset password, indicatori, cancellazione/export (WF-030, WF-034). In produzione:
impostare `ADMIN_EMAILS` su Hermes.
