# HANDOFF — NutriPro

## WF-015 implementato: calendario aderenza - 2026-12-08

Stato corrente; prevale sulla sezione sotto per il calendario.

- **WF-015 chiuso**: nuova voce "Calendario" (`/calendar`), vista mensile per
  il solo piano attivo (il PO ha scelto di non mostrare gli inattivi),
  percentuale per giorno. Giorno con menu ma senza spunte: 0% genuino
  (deciso dal PO); giorno della settimana senza menu nel piano: "—", non uno
  0% — distinzione esplicita. Dettagli nel ticket
  [WF-015](.wayfinder/issues/WF-015-calendario-aderenza.md).
- **Codice**: `complianceForDate` nuovo in
  [src/lib/tracking.mjs](src/lib/tracking.mjs), riusa `weekdayOf`/i dati per
  data reale introdotti da WF-042. UI e CSS in
  [src/App.jsx](src/App.jsx)/[src/styles.css](src/styles.css); bottom-nav
  mobile passata da 5 a 6 voci. Rotta aggiunta a `APP_ROUTES` in
  [server/app.cjs](server/app.cjs).
- **Test**: `npm test` 108/108; `npm run test:browser` 24/24 (dist
  ricostruita prima).
- **Git**: non ancora committato né pushato (si aggiunge a WF-012, WF-017,
  WF-018, WF-042, già in coda).

### Next Steps

1. Review del PO, poi commit/push (cinque ticket ora in coda: WF-012,
   WF-017, WF-018, WF-042, WF-015).
2. Prossimo ticket dalla frontiera scelta con Manu: WF-019, WF-022, WF-041,
   WF-051 (WF-016 streak/badge si sblocca ora che WF-015 è chiuso, ma non è
   nell'elenco scelto per questa sessione). WF-010 e la sua catena (WF-013,
   WF-021) restano volutamente non toccati su richiesta del PO.

## WF-042 implementato: tracking per data reale, locale e server - 2026-12-07

Stato corrente; prevale sulle sezioni sotto per il tracking (checked/acqua/olio).

- **WF-042 chiuso**: spunte/acqua/olio ora per **data italiana reale**
  (lun→dom), non più per codice giorno settimana — altrimenti il lunedì
  successivo riusava le spunte del lunedì precedente (il bug che WF-014
  aveva diagnosticato). La vista menu resta per giorno settimana (tab/
  DayPicker, invariati); solo il tracking cambia chiave. Dettagli nel ticket
  [WF-042](.wayfinder/issues/WF-042-tracking-data-reale-server.md).
- **Bug corretto nel farlo**: `App.jsx` calcolava "oggi" col fuso del
  dispositivo (`new Date().getDay()`), non quello italiano — violava la
  decisione WF-014 ("data italiana anche all'estero").
- **Locale**: nessuna migrazione dell'archivio — le vecchie voci restano
  sotto le chiavi giorno settimana di sempre, semplicemente non più lette
  (`planStore.mjs` è agnostico al formato della chiave, nessuna modifica
  lì). Nuovi helper `romeIsoDate`/`weekdayOf`/`dateForWeekday` in
  [src/lib/tracking.mjs](src/lib/tracking.mjs).
- **Server**: migrazione v2 in [server/store.cjs](server/store.cjs) —
  `plan_tracking` rinominata `plan_tracking_legacy` (congelata, dati
  intatti), nuova tabella con chiave `tracked_date` (ISO). `POST
  /api/tracking` riceve ora `date`, non più `day`. Dashboard nutrizionista
  ([PatientDetail.jsx](src/components/nutritionist/PatientDetail.jsx))
  aggiornata di conseguenza.
- **Test**: `npm test` 107/107; `npm run test:browser` 23/23 (dist
  ricostruita prima — vedi nota d'ambiente nella sezione WF-018 sotto,
  resta valida).
- **Git**: non ancora committato né pushato (si aggiunge a WF-012, WF-017,
  WF-018, già in coda per lo stesso motivo).

### Next Steps

1. Review del PO, poi commit/push (quattro ticket ora in coda: WF-012,
   WF-017, WF-018, WF-042).
2. Prossimo ticket dalla frontiera scelta con Manu: WF-015 (calendario
   aderenza — ora sbloccato per i dati da WF-042; restano da annotare le sue
   "Open questions for PO" prima di implementare), poi WF-019, WF-022,
   WF-041, WF-051. WF-010 e la sua catena (WF-013, WF-021) restano
   volutamente non toccati su richiesta del PO.

## WF-018 implementato: lista della spesa per reparto - 2026-12-06

Stato corrente; prevale sulla sezione sotto per WF-018. Leggere anche la
nota d'ambiente qui sotto prima di lanciare altri test browser.

- **WF-018 chiuso**: lista della spesa (in app ed export testuale) ora
  divisa per reparto — Frutta e verdura, Carne e pesce, Latticini e uova,
  Dispensa, Alternative (alternative di reparti diversi nello stesso
  gruppo), Altro — via mappa statica di parole chiave, locale, nessuna
  chiamata di rete. Dettagli nel ticket
  [WF-018](.wayfinder/issues/WF-018-spesa-reparti.md).
- **Nota d'ambiente importante**: il server dei test e2e legge `dist/` da
  file ad ogni richiesta; `npm run test:browser` **non ricostruisce** il
  bundle da solo. Durante questa sessione un giro di test è risultato verde
  per puro timing mentre il bundle era ancora quello precedente alle
  modifiche (non un bug nel codice, un falso positivo nel test). **Da ora:
  sempre `npm run build` subito prima di `npm run test:browser`** dopo aver
  toccato `src/`.
- **Codice**: `foodDepartment`/`SHOPPING_DEPARTMENTS` nuovi in
  [src/lib/dietEngine.mjs](src/lib/dietEngine.mjs) (riusa `groupShopping`
  già estratta per WF-017); raggruppamento per reparto in
  [src/App.jsx](src/App.jsx) (checklist e testo esportato).
- **Test**: `npm test` 105/105; `npm run test:browser` 23/23 (dopo rebuild
  esplicito — vedi nota sopra).
- **Git**: non ancora committato né pushato in questa sessione (include
  anche WF-012 e WF-017, mai pushati prima).

### Next Steps

1. Review del PO, poi commit (niente `[skip ci]`, c'è codice) e push —
   parte il deploy. Tre ticket accumulati in questa sessione (WF-012,
   WF-017, WF-018): valutare se un commit per ticket o uno solo.
2. Prossimo ticket dalla frontiera: WF-052, WF-019, WF-022, WF-042, WF-050,
   WF-051, WF-054, WF-015. WF-010 resta volutamente non toccato su
   richiesta del PO.

## WF-017 implementato: lista della spesa come checklist - 2026-12-06

Stato corrente; prevale sulla sezione sotto per WF-017.

- **WF-017 chiuso**: il modale "Esporta lista della spesa" era solo
  copia/condividi/scarica `.txt`, effimero. Ora è anche una checklist
  spuntabile persistita per piano (`plan.shopping = { days, checked }`),
  secondo le risposte del PO già raccolte il 2026-12-01: una lista per piano
  (gratis), spunta sull'intera voce incluse alternative, giorni modificabili
  nella stessa lista, "Svuota spunte" per riusarla. Copia/condividi/scarica
  invariati. Dettagli nel ticket
  [WF-017](.wayfinder/issues/WF-017-spesa-checklist.md).
- **Prossimo naturale**: [WF-018](.wayfinder/issues/WF-018-spesa-reparti.md)
  (raggruppare per reparto), che il ticket stesso segnala come stessa vista
  da coordinare.
- **Codice**: `buildShoppingItems` nuovo in
  [src/lib/dietEngine.mjs](src/lib/dietEngine.mjs) (chiave stabile, stesso
  raggruppamento di `buildShoppingList`, invariata); whitelist di
  `saveTracking` estesa a `'shopping'` in
  [src/lib/planStore.mjs](src/lib/planStore.mjs); checklist in
  [src/App.jsx](src/App.jsx) (componente `Shopping`).
- **Test**: `npm test` 103/103; `npm run test:browser` 23/23 — riscritto
  `tests/shopping-export.e2e.cjs`, che prima asseriva (giustamente, per il
  comportamento di allora) che il localStorage non cambiasse mai usando
  l'export: ora cambia by design, persistendo la checklist.
- **Git**: non ancora committato né pushato in questa sessione.

### Next Steps

1. Review del PO, poi commit (niente `[skip ci]`, c'è codice) e push —
   parte il deploy.
2. Prossimo ticket: WF-018 (naturale seguito di WF-017), oppure dalla
   frontiera WF-052, WF-019, WF-022, WF-042, WF-050, WF-051, WF-054, WF-015.
   WF-010 resta volutamente non toccato su richiesta del PO.

## WF-012 implementato: obiettivo acqua dal piano - 2026-12-06

Stato corrente; prevale sulle sezioni sotto per WF-012 e per l'ambiente di
test browser locale.

- **WF-012 chiuso**: il widget acqua in "Oggi" leggeva sempre 12 bicchieri/
  2,4 L fissi, ignorando il PDF. Decisione del PO in sessione: l'obiettivo
  ora viene dal piano quando il nutrizionista lo indica (voce "Acqua" nel
  blocco "Arco della giornata", già presente nel formato PDF attuale),
  altrimenti resta il default 2,4 L. Bicchiere fisso a 200 ml, non reso
  configurabile. Nessun settaggio personale per il paziente: la richiesta
  originale del ticket (obiettivo/misura nei settaggi account) è stata
  superata dal PO a favore della fonte PDF. Dettagli, scelte di
  implementazione e cosa resta fuori scopo nel ticket
  [WF-012](.wayfinder/issues/WF-012-obiettivo-acqua.md).
- **Deferred, non parte di questo ticket**: default dell'obiettivo
  configurabile dal nutrizionista per i pazienti senza indicazione nel PDF
  (richiede un campo in una futura dashboard/editor, oggi non esiste —
  dipende da WF-050/WF-052); notifiche promemoria acqua (il PO non ha deciso
  se e come, non approvate da WF-007). Da riprendere con un ticket a parte
  quando l'editor del piano (WF-052) sarà più definito.
- **Codice**: `waterGoalMl(day)` nuovo in
  [src/lib/tracking.mjs](src/lib/tracking.mjs); uso in
  [src/App.jsx](src/App.jsx) (widget acqua). Nessuna migrazione dati: lo
  storico `water[day]` resta un conteggio di bicchieri da 200 ml.
- **Test**: `npm test` 101/101 (nuovo caso per `waterGoalMl`);
  `npm run test:browser` 23/23 (nuovo e2e in `tests/plans.e2e.cjs`).
- **Ambiente locale Windows**: l'installazione Playwright in
  `%TEMP%\pw` era corrotta (cartelle `playwright`/`playwright-core` senza
  `package.json`, probabile pulizia della cartella temporanea). Reinstallata
  `playwright@1.61.1` (stessa versione della CI) con
  `npm install --prefix "$env:TEMP\pw" playwright@1.61.1`; Chromium 1228 era
  già presente in `%LOCALAPPDATA%\ms-playwright`, non reinstallato. Da
  ripetere se `%TEMP%` viene pulito di nuovo.
- **Git**: non ancora committato né pushato in questa sessione.

### Next Steps

1. Review del PO, poi commit (codice + test + ticket/handoff, niente
   `[skip ci]` visto che c'è codice) e push su `dev` — parte il deploy.
2. Prossimo ticket da scegliere tra la frontiera sbloccata: WF-052, WF-017,
   WF-018, WF-019, WF-022, WF-042, WF-050, WF-051, WF-054, WF-010, WF-015.

## Ripresa e handoff - 2026-12-03

- Il PO ha chiesto di continuare a smaltire i ticket aperti. In questa ripresa
  sono stati letti tracker e ticket, senza modifiche al prodotto o decisioni nuove.
- `git fetch origin` completato; nessun commit in `HEAD..origin/dev` al controllo.
  HEAD locale: `321d436`. `.impeccable/` resta non tracciata e non va toccata.
- Preferenza attiva: `/caveman ultra`, risposte concise in italiano. Le decisioni
  precedentemente delegate all'assistente sono documentate nei rispettivi ticket.
- WF-032 resta aperto: prezzi, limiti e durata beta richiedono dati su costi e
  feedback; WF-031 è rinviato, WF-044 attende WF-034 e WF-048 attende WF-042.
- È stata proposta la scelta tra raccogliere costi e feedback e implementare un
  ticket sbloccato; il PO non ha ancora scelto. Riprendere da qui, verificando
  nuovamente lo stato del tracker e del repository. Nessun deploy eseguito.

## Sessione decisioni editor, template, ricavo e backoffice - 2026-12-02

Decisioni prese dall'assistente su **delega esplicita del PO alle
raccomandazioni** (non risposte letterali): i ticket lo dichiarano nella sezione
di risoluzione. Committate e pushate su `dev` il 2026-12-03, commit `1396e3a`,
`[skip ci]`: solo documentazione, nessun deploy.

- **WF-045 chiuso** (editor del piano): il nutrizionista modifica alimenti,
  quantità, alternative e pasti; le conversioni sono ricalcolate con le regole
  esistenti. Ogni modifica produce una nuova versione del piano e conserva lo
  storico precedente. Il paziente vede la versione pubblicata al successivo
  accesso; le spunte restano associate alla versione precedente, la nuova parte
  parte senza spunte. Implementazione in **WF-052**.
- **WF-047 chiuso** (template di dieta): un template è un piano generico senza
  paziente, distinguibile dai piani assegnati e senza dati identificativi di
  pazienti. L'assegnazione crea una copia indipendente, personalizzabile senza
  propagare modifiche dal template. Implementazione in **WF-053**, dopo WF-052.
- **WF-032 esteso** (resta `open`): piano intestato al singolo professionista;
  il paziente individuale ha un livello gratuito e può acquistare premium (fra
  cui le liste della spesa illimitate di WF-017) e conserva il premium anche
  collegandosi a un nutrizionista, senza secondo addebito. Se il piano del
  nutrizionista termina, il paziente tiene account e dati e la gestione
  professionale viene sospesa. Durante la beta i tester usano il prodotto
  gratuitamente. Il pagamento è registrato manualmente e attivazione, scadenza e
  rinnovo sono gestiti esplicitamente dall'amministratore, senza assumere
  addebiti automatici; alla scadenza il paziente torna al livello gratuito senza
  perdere dati e riottiene le liste al rinnovo. Il limite del piano
  professionale conta i pazienti collegati attivi. **Prezzi, limiti e durata
  della beta restano aperti.**
- **WF-050 esteso** (resta `open`, implementation): area amministrativa dedicata,
  accessibile solo agli amministratori autorizzati (lista vuota = nessun
  privilegio, controlli di ruolo sul server). Approvazione della candidatura con
  email il cui errore di invio non annulla l'approvazione e resta ritentabile.
  Gli admin cercano i pazienti e vedono la relazione col professionista e lo
  stato dell'account, **senza** leggere piani o tracking. Sospendere non
  cancella dati; cancellazione ed export seguono WF-030 e WF-034. Indicatori
  iniziali: conteggi per ruolo e stato, candidature per stato, accessi recenti,
  pazienti collegati.
- **WF-044** (messages nutrizionista-paziente, resta bloccata da WF-034):
  entrambe le persone possono iniziare una conversazione testuale in app,
  separata dalla chat Gemini, senza tempo di risposta garantito; notifiche in
  app per i non letti. Notifiche esterne, conservazione, cancellazione e ruoli
  dopo il parere legale.
- **WF-048** (agenda e indicatori, resta bloccata da WF-042): prima versione
  limitata a pazienti collegati, ultimo accesso e compliance del singolo
  nutrizionista sui propri pazienti; nessuna stima di fatturato, appuntamenti o
  tempo di creazione; agenda e fatturazione richiedono ticket propri.
- **WF-034** (task legale): punto 11 aggiunto alla checklist — messaggistica
  diretta (ruoli, base giuridica, conservazione e cancellazione anche alla
  cessazione del rapporto, contenuto delle notifiche esterne) per coprire WF-044.
- **Nuovi ticket:** WF-052 «Implementare editor del piano per il nutrizionista»
  (implementation, libero) e WF-053 «Implementare template di dieta
  riutilizzabili» (implementation, bloccato da WF-052). Entrambi in
  `.wayfinder/issues/` e tracciati nel repo.
- **`CONTEXT.md`**: nuova voce **«Modifica del piano»** — intervento diretto del
  nutrizionista sui pasti o sugli alimenti che produce una nuova versione
  conservando la precedente e il suo tracking; da non confondere con la
  sostituzione del piano tramite PDF. `WAYFINDER.md` aggiornato in «Decisions so
  far» con WF-045 e WF-047.

### Frontiera dopo questa sessione

Sbloccati e liberi: WF-052, WF-051, WF-042, WF-019, WF-017, WF-018, WF-015,
WF-012, WF-022, WF-050, WF-010, più le decisioni WF-031/WF-032 e i task
WF-033/WF-034/WF-041. Bloccati: WF-013 e WF-021 (da WF-010), WF-016 (da
WF-015), WF-043 (da WF-042 e WF-015), WF-044 (da WF-034), WF-048 (da WF-042),
WF-053 (da WF-052). WF-046 resta `research`, mai lanciato.

### Next Steps

1. Il PO sceglie: implementare WF-052 (che sblocca WF-053), WF-051 o WF-042,
   oppure proseguire con le decisioni (WF-031 nome, WF-032 prezzi e limiti,
   WF-050 candidatura e backoffice).
2. Le scelte delegate non sono un parere legale: WF-044 e la messaggistica
   restano subordinate a WF-034.
3. `git fetch` e controllo di `HEAD..origin/dev` prima di lavorare un ticket.

## Sessione decisioni spesa e nome - 2026-12-01

- WF-017: decisioni del PO registrate nel ticket, che resta aperto per
  implementazione. Gratis una lista per piano, riutilizzabile azzerando le
  spunte; future liste illimitate a pagamento. Una spunta copre la voce con le
  alternative. Aggiornamento del piano o dei giorni su richiesta, conservando
  le spunte delle voci rimaste uguali.
- WF-018: decisioni registrate nel ticket, aperto per implementazione.
  Classificazione locale; reparti Frutta e verdura, Carne e pesce, Latticini e
  uova, Dispensa, Alternative, Altro. Alternative di reparti diversi insieme
  nel reparto Alternative.
- WF-031: deciso un solo nome per nutrizionisti e pazienti, con piani distinti.
  Resta da scegliere il nome. Domanda pendente: partire da Nutrà, cercare un
  nome nuovo oppure rimandare e passare al modello di ricavo.
- Il PO preferisce procedere rapidamente con le decisioni. Preferenza attiva
  `/caveman ultra`, risposte concise in italiano.
- `.impeccable/` è non tracciata e non va toccata. Push di codice su `dev`
  può avviare il deploy; questo aggiornamento è solo documentazione.

## Sessione decisioni del PO, giorno - 2026-11-27

Stato più recente: prevale su tutte le sezioni sotto, compresa quella della
notte del 2026-11-27 subito dopo (che resta valida per WF-035 e WF-014, ma
**non** per WF-023, ora chiuso con decisioni diverse dalla proposta lì
descritta).

### Goal

Smaltire le decisioni di prodotto aperte nel tracker `.wayfinder/` con il PO
(grilling: domande a scelta multipla, solo risposte reali registrate), poi
passare all'implementazione dei ticket sbloccati.

### Current Progress

Tutto **committato e pushato** su `dev` (solo documentazione, `[skip ci]`,
nessun deploy). Ultimo commit `3d24cfc`. Working tree pulito salvo
`.impeccable/` (non tracciato, non nostro: non toccarlo né committarlo).

- **WF-014** (date reali del tracking): già chiuso nella sessione della notte.
  Questa sessione aveva raccolto risposte diverse; il PO ha poi confermato
  **la versione della notte**: spunte vecchie senza data conservate senza
  attribuzione, conservazione fino a richiesta di cancellazione, **nessun**
  limite alla modifica dei giorni passati. Perimetro locale + server,
  Europe/Rome, tracking legato al piano.
- **WF-042** rinominato «Tracking per data reale, locale e server», esteso
  alla migrazione del localStorage (`Scope update` nel ticket). Sbloccato.
- **WF-049** chiuso: il refactor era in `b13ac1c`, mancava solo `status`.
- **WF-023** (tipi di pasto) **chiuso**: quattro tipi Colazione, Spuntino,
  Pranzo, Cena; nessun «altro»; nomi sconosciuti scartati con avviso;
  «arco della giornata» = blocco di indicazioni, non un pasto; id salvati
  invariati (`meta_mattina`, `merenda`, `spuntino_serale`,
  `pasto_aggiuntivo_N` → tipo Spuntino); ordine del PDF; elenco unico anche
  per lo schema Gemini (WF-021). **Resolution update**: nome degli spuntini
  calcolato dalla posizione — prima del pranzo «Spuntino mattutino», tra
  pranzo e cena «pomeridiano», dopo cena «serale», numerati se più di uno
  nella stessa fascia; giorno senza pranzo riferito a colazione/cena; per gli
  spuntini il nome generato sostituisce quello del PDF (originale conservato
  nel dato), Colazione/Pranzo/Cena col nome del PDF.
- **WF-051** creato (implementation): implementare i quattro tipi e i nomi
  calcolati degli spuntini. Sbloccato.
- **WF-019** (app installabile): risposte del PO registrate (`PO answers`),
  ticket ancora `open` perché è implementation. Nome sotto l'icona «Nutrà»
  per ora (manifest già così; definitivo in WF-031). Icona: ritaglio
  provvisorio dell'emblema foglia/avocado senza testo, 192/512/maskable, PNG
  reali < 100 KB. Chiude anche **WF-041** (nota aggiunta lì).

Commit non documentati altrove, del 2026-11-17 (prima di questa sessione):
`2521e36` log di stage/tipo errore nel callback OAuth, `7638215` DB dell'app
accanto alla waitlist se `APP_DB_PATH` manca. Il motivo non è annotato.

### What Worked

- Leggere il ticket e il codice prima di chiedere; 3-4 domande per chiamata
  `AskUserQuestion` (max 4 opzioni), raccomandazione come prima opzione.
- Quando le risposte del PO si contraddicono (es. «Spuntino» unico ma «chiedere
  se mattina o pomeriggio»; «non fare altro» ambiguo), fermarsi e chiedere un
  chiarimento prima di registrare.
- `git fetch` e controllo di `HEAD..origin/dev` **prima** di chiudere un
  ticket: un'altra sessione (utente git `Thegoldendice`) lavora sullo stesso
  tracker.
- Icona: guardare l'immagine con lo strumento di lettura prima di decidere
  (ha rivelato che era un mockup).

### What Didn't Work (non ripetere)

- Chiudere WF-014 senza fare fetch: era già stato chiuso nella notte con
  risposte diverse; push rifiutato, lavoro rifatto. **Sempre fetch prima di
  lavorare un ticket.**
- `sed -i` su un file senza cambiare nulla riscrive i fine riga (LF/CRLF) e lo
  fa risultare modificato: evitare sed «a vuoto», controllare `git status`.
- La proposta di WF-023 della notte (sette valori + «altro») non è stata
  accettata: il PO preferisce modelli più semplici di quelli proposti.

### Next Steps

1. Il PO deve scegliere: **implementare WF-019** (ritaglio icone, manifest,
   meta iOS; verificare CSP/`manifest-src` nel repo Orchestrator; prova reale
   di installazione su Android e iOS sul dominio), oppure **WF-051** o
   **WF-042** (sbloccati), oppure proseguire con le decisioni.
2. Decisioni ancora aperte: WF-017 e WF-018 (spesa: checklist e reparti,
   domande nei ticket), WF-031 nome, WF-032 ricavo, WF-045 editor piano,
   WF-050 dashboard admin (6 decisioni). Task: WF-033, WF-034.
3. Ogni push con codice senza `[skip ci]` nell'ultimo commit fa deploy in
   produzione: commit locale e review del PO prima di pushare codice.
4. Preferenza attiva: `/caveman ultra`, risposte concise in italiano; codice,
   commit e documenti in forma normale.

## Handoff sessione decisioni, notte - 2026-11-27

- WF-035 chiuso: PDF e copia compressa restano nel browser; controllo della
  dimensione, compressione, estrazione, anteprima e conferma, poi salvataggio
  dei soli campi necessari associati all’account. Rizzo e Gemini non fanno parte
  di questo flusso. Soglie iniziali proposte 5 MB / 25 MB e fattibilità della
  compressione senza perdita di testo e dosi da verificare. GDPR rimane WF-034.
  L’implementazione del flusso resta da organizzare; la decisione non modifica
  automaticamente il ripiego Gemini di WF-021.
- WF-014 chiuso: spunte, acqua e olio indipendenti per ogni data italiana anche
  all’estero, in locale e server. Vecchie spunte senza data conservate senza
  attribuzione. Storico conservato fino a richiesta di cancellazione; verificare
  limite tecnico locale. WF-042 è sbloccato. Il ticket e WAYFINDER sono aggiornati.
- Prossima conversazione WF-023, tipi di pasto: proposta appena presentata al PO,
  **nessuna risposta ancora**. Valori proposti colazione, spuntino mattina,
  pranzo, spuntino pomeriggio, cena, serale, arco della giornata, più altro con
  nome originale; spuntino ambiguo in altro da classificare; ordine e nomi PDF,
  compatibilità spunte e lista condivisa. Chiedere risposta, non trattare la
  proposta come decisione.
- Preferenza attiva `/caveman ultra`: risposte concise in italiano.

## Sei ticket implementation della dashboard nutrizionista chiusi e pushati - 2026-11-16 (notte)

Stato corrente; prevale sulla sezione sotto per questi sei ticket (restano
validi chiusura WF-026, WF-050, mail SMTP). **Commit pushati dal PO.**

### Goal

Lavorare i ticket `implementation` emersi dall'analisi del 2026-11-14 sulla
dashboard nutrizionista che non avevano domande aperte per il PO né
bloccanti: sei su undici. Gli altri cinque restano apertI (vedi sotto).

### Current Progress — chiusi in questa sessione

- **[WF-049](.wayfinder/issues/WF-049-scomporre-nutritionist-page.md)**
  refactor: `NutritionistPage.jsx` (149 righe, 17 `useState`) scomposto in
  `src/components/nutritionist/` (`CopyInvite`, `AddPatientForm`,
  `PlanUpload`, `PatientDetail`, `PatientList`), con `useNutriApi`/
  `useLoader` al posto della funzione `api()` e del pattern load/error
  duplicato. Nessun cambio visivo o di comportamento.
- **[WF-037](.wayfinder/issues/WF-037-fuso-orario-giorno-server.md)** fix:
  `dayKeyFor` usava `new Date(now).getDay()`, dipendente dal fuso del
  processo — confermato il bug (`TZ=UTC` dava domenica per un istante già
  lunedì in Italia, e il Dockerfile non imposta `TZ`). Ora usa
  `Intl.DateTimeFormat` con `timeZone: 'Europe/Rome'`, indipendente dal
  fuso del container. Test di regressione con `TZ` UTC/Europe/Rome/
  America/New_York.
- **[WF-036](.wayfinder/issues/WF-036-compliance-piatti-composti.md)** fix:
  **decisione del PO raccolta in sessione** — un piatto composto (riga
  madre + sottovoci `isSubItem`) pesava 3 voci invece di 1 nel conteggio
  di compliance. Confermato: solo le sottovoci contano, mai la riga madre.
  Regola `isCountedItem` in `tracking.mjs` lato client; duplicata a mano
  (non importata) in `complianceFor` lato server, come già `itemKey`/`isOil`.
- **[WF-040](.wayfinder/issues/WF-040-accessibilita-dashboard-nutrizionista.md)**
  accessibilità: **decisione del PO raccolta in sessione** — estendere il
  pattern anche al `DayPicker` condiviso lato paziente, non solo alla
  dashboard nutrizionista. Tab giorno `role="tablist"`/`"tab"`/
  `aria-selected` con navigazione a freccia (`src/lib/tabs.mjs`, condiviso);
  focus del form "Nuovo paziente" gestito all'apertura/chiusura (il
  bottone resta montato ma `hidden`, per poterlo rifocalizzare); `<progress>`
  di compliance con `aria-valuetext`.
- **[WF-038](.wayfinder/issues/WF-038-dettaglio-nutrizionista-completo.md)**
  feature: il dettaglio paziente mostrava solo nome e quantità grezza.
  Ora riusa `displayQty` (unità PDF + nota di conversione) e
  `getFoodChoices` (alternative) come lato paziente, mostra gli avvisi di
  qualità dell'importazione una volta per piano, e il tracking dell'olio
  in sola lettura. Nessuna azione di modifica dalla vista.
- **[WF-039](.wayfinder/issues/WF-039-lista-pazienti-ricerca-filtri.md)**
  feature: lista pazienti con ricerca (nome/email, scorciatoia `/`), filtri
  (compliance bassa <50%, senza accesso da 7+ giorni, senza piano, invito
  in attesa — soglie scelte in implementazione, non decisioni del PO),
  ordinamento alfabetico, scorciatoia `n` per il nuovo paziente, refresh su
  `visibilitychange` e ogni 2 minuti. Nessuna nuova dipendenza.

**Verifiche**: `npm test` 100/100, `npm run test:browser` 22/22 verdi dopo
ogni singolo commit (non solo alla fine).

**Git** — 7 commit su `dev` (6 feature/fix uno per ticket + 1 doc
`WAYFINDER.md`), **pushati dal PO**.

### Ticket della stessa analisi ancora aperti (non toccati)

- **Domande per il PO non ancora risposte, quindi non implementati**:
  [WF-017](.wayfinder/issues/WF-017-spesa-checklist.md) (checklist lista
  spesa), [WF-018](.wayfinder/issues/WF-018-spesa-reparti.md) (reparti),
  [WF-019](.wayfinder/issues/WF-019-pwa-installabile.md) (nome/icona PWA),
  [WF-050](.wayfinder/issues/WF-050-candidatura-nutrizionista-dashboard-admin.md)
  (dashboard admin candidature, 6 decisioni aperte).
- **[WF-022](.wayfinder/issues/WF-022-landing-radice-app-sotto-app.md)**:
  già implementato e in produzione da prima; resta aperto solo per
  l'ordine di rilascio coordinato con l'altro repo (Orchestrator).
- **[WF-046](.wayfinder/issues/WF-046-database-alimentare-ricerca.md)**:
  `research`, non `implementation`, non lanciato.
- **WF-041** (`task`, ridurre il peso di `icon-512.png`): non fa parte di
  questa analisi delegata a Claudio né di questa sessione; `assignment`
  ancora `null`, da chiedere al PO se assegnarlo.

### Next Steps

1. Se il PO vuole sbloccare gli altri quattro, rispondere alle domande nei
   rispettivi ticket (non deciderle per lui).
2. WF-022: coordinare l'ordine di rilascio con l'Orchestrator prima di
   chiuderlo definitivamente (vedi la sezione dedicata più sotto).

## Aggiornamento di fine giornata - 2026-11-16 (sera)

Stato corrente; prevale sulla sezione sotto dove diverge (in particolare:
**chiusi anche WF-026**, nuovo ticket WF-050, mail SMTP implementata, i
commit ora sono pushati).

**Fatto dopo la sezione sotto**
- **WF-026 chiuso**: resta SQLite; migrazioni in transazione, se falliscono il
  server non parte; backup restic (WF-028); waitlist conservata 12 mesi,
  cancellazione su richiesta; le iscrizioni si leggono via **email**.
- **Mail SMTP per la waitlist (codice, commit `8646b28`)**: `server/mailer.cjs`
  (nodemailer 10.3.1 fissato), invio fire-and-forget dopo il salvataggio, una
  sola mail per iscrizione nuova (no duplicati/honeypot), errore solo nel log
  senza dati personali. Variabili in `.env.example`: `WAITLIST_NOTIFY_TO`
  (es. info@nutra.it), `SMTP_HOST`, `SMTP_PORT` (587 STARTTLS; 465 +
  `SMTP_SECURE=true`), `SMTP_USER`/`SMTP_PASS`, `MAIL_FROM`. Config parziale =
  il server non parte. `npm test`: 98/98. **L'invio SMTP reale non è provato**
  (solo trasporto simulato).
- **Nuovo WF-050** (implementation, da fare in seguito): candidatura del
  nutrizionista e dashboard amministrativa per approvare e gestire/monitorare
  l'utenza. Domande aperte per il PO elencate nel ticket.
- **WF-035 (Rizzo-PII) iniziato e interrotto**: nessuna risposta del PO
  registrata, ticket ancora `open`. Misurato Hermes: Atom x5-Z8300 1,44 GHz,
  4 core, 3,7 GB RAM (2,4 GB usati, 1,7 GB di swap in uso, load medio 5,8),
  436 GB liberi sull'SSD. Rizzo-PII (≈0,8 GB RAM, ≈3 core, 15-30 s per
  documento su macchina più veloce) probabilmente non regge su Hermes insieme
  agli altri prodotti. Domande preparate (non poste): dove gira
  (raccomandato: non su Hermes ora, solo locale per i campioni), quali flussi,
  cosa fare se il modello lascia passare un nome (consenso + anteprima).

**Da fare prima di usare la mail in produzione**
1. Mettere `WAITLIST_NOTIFY_TO`, `SMTP_*`, `MAIL_FROM` in
   `/home/hermes/.config/nutripro/auth.env` su Hermes (segreti, non in Git).
2. Provare una candidatura vera dopo il deploy.
3. Testo «conservazione 12 mesi» nella privacy
   (`landing_page_nutripro/privacy/`) e procedura di cancellazione su richiesta.

**Ticket ancora aperti assegnati a Claudio:** WF-014, 023, 031, 032, 035, 045
(liberi); WF-044 (←WF-034), 047 (←WF-045), 048 (←WF-042); task WF-033, WF-034.

## Sessione ticket Claudio: WF-028, 030, 003, 004 chiusi - 2026-11-16

Stato corrente; prevale sulla sezione 2026-11-15 per lo stato dei ticket.
Il PO (Manu/Claudio) ha lavorato i ticket assegnati a Claudio; risposte reali
del PO raccolte con grilling, registrate in `Resolution comment` di ciascun
ticket e nel link in `WAYFINDER.md` («Decisions so far»).

### Goal

Smaltire i 16 ticket aperti assegnati a Claudio (vedi sezione sotto), partendo
da WF-028 (urgente) e dai ticket che sbloccano gli altri.

### Current Progress

**Chiusi in questa sessione**
- **WF-028 backup** (task): su Hermes esisteva già un restic notturno
  (`JirachiBotOrchestrator/backup/backup.sh`, cron 02:00, repo cifrato in
  `/mnt/ssd/backups`, SSD esterno, nessuna cancellazione). Aggiunto blocco
  NutriPro: dal container `nutripro-frontend-1`, `VACUUM INTO` di ogni
  `/data/*.sqlite` (waitlist + `nutra.sqlite`), non fatale. **Pushato** su
  `main` di Orchestrator, commit `3189b07` (autorizzato dal PO). Prova di
  ripristino su DB di test (3 righe, integrity ok) e esecuzione reale dello
  script (snapshot `4f012672`). **Il volume reale era vuoto**: la cartella
  `nutripro` nello snapshot è vuota, ripristino da restic di un DB NutriPro
  vero ancora da provare quando ci saranno dati.
- **WF-030 conservazione dati sul server**: dati **non sanitari** (scelta del
  PO, rischio annotato); si conservano piano + storico + spunte/acqua/olio, non
  il PDF; visibili a paziente + suo nutrizionista; nutrizionista titolare,
  NutriPro responsabile (paziente individuale: NutriPro titolare); Hermes con
  backup restic, solo HTTPS (niente disco cifrato); cancellazione su richiesta
  + export JSON; nessuna migrazione dal locale (utenti legacy = test); offline
  con copia locale + sync.
- **WF-003 dati a Gemini**: solo pasti, alimenti e quantità del piano di
  riferimento (con interruttore per conversazione); mai identità; non inviati
  alternative, ricette, equivalenze, spunte, metadati PDF; conversazioni non
  conservate.
- **WF-004 credenziale**: chiave di progetto solo backend; limiti invariati
  (5/min, 30/giorno/account, 120/giorno globali, 4 concorrenti); **nessuna
  spesa ammessa, il tetto gratuito non va raggiunto**; Gemini spento in prod
  finché WF-010 non è verificato.

**Git** — su `dev`, **4 commit locali non pushati**, tutti `[skip ci]` e solo
documentazione: chiusura WF-028, WF-030, WF-003, WF-004 (ultimo `a0aa96f`).
Non pushare senza richiesta del PO. Il tracker `.wayfinder/` è escluso da
`.git/info/exclude` ma i file esistenti sono tracciati: i ticket già nel repo
si committano con `git add` normale.

### What Worked

- Leggere il ticket, fare 3-4 domande a scelta multipla con raccomandazione e
  registrare solo risposte vere del PO (regola del tracker: niente ipotesi).
- Chiarire in una frase le domande che il PO non capisce («perché
  cifratura?», «cosa si migra?») e riproporle: le risposte successive sono
  arrivate subito.
- `ssh hermes` funziona senza password; `docker` utilizzabile dall'utente
  hermes. Il volume Docker è root-only sull'host: accedere dal container.
- Testare il comando di backup in un container usa-e-getta con la stessa
  immagine (`nutripro-frontend`) prima di toccare produzione.

### What Didn't Work (non ripetere)

- `AskUserQuestion` accetta **max 4 opzioni** per domanda (la prima chiamata
  con 5 è stata rifiutata).
- Il repo Orchestrator su Hermes non ha identità git: il commit è andato con
  `git -c user.name=… -c user.email=…` presi dal git locale (nessuna modifica
  alla config).
- Il PO ha chiarito che **non avremo dati sanitari**; il testo originale dei
  ticket (art. 9 GDPR) parte dal presupposto opposto. Il PO l'ha tenuto così;
  la verifica spetta a WF-034.
- Il PO aveva letto la mia nota «non pushare» come un problema: i commit
  locali non sono mai stati pushati salvo l'Orchestrator, già autorizzato.

### Next Steps

1. **Chiedere al PO se pushare i 4 commit docs di `dev`** (`[skip ci]`, nessun
   deploy). Aggiornare questo HANDOFF dopo, con commit separato `[skip ci]`.
2. **WF-026** persistenza server, migrazioni, backup: ora sbloccato da WF-003 e
   WF-030 (WF-025 era research, già in mappa). Lo store ha già migrazioni
   versionate in `server/store.cjs`; la decisione riguarda soprattutto offsite
   (il PO ha detto che non serve per dati sanitari: «lo affronteremo nei ticket»).
3. **Altri liberi:** WF-031 nome prodotto, WF-032 modello di ricavo, WF-014 date
   tracking, WF-023 enum pasti, WF-035 Rizzo-PII (filtra nomi nel contenuto del
   piano prima di Gemini), WF-045 editor piano. A cascata: WF-044 (←WF-034),
   WF-047 (←WF-045), WF-048 (←WF-042).
4. **Task con persone:** WF-033 campioni PDF e feedback nutrizionisti; WF-034
   consulenza legale (il PO sceglie solo il professionista).
5. **Punti aperti emersi (WF-004):** confrontare i limiti Gemini con le quote
   gratuite ufficiali di `gemini-3.5-flash-lite` (non verificate); i termini
   Google chiedono Paid Services per utenti SEE, in conflitto con «nessuna
   spesa»; il contatore chiamate è in memoria e si azzera al riavvio. Da
   trattare in WF-010 prima di qualsiasi attivazione.
6. **Da fare quando ci sono dati:** provare un `restic restore` di un DB
   NutriPro reale (WF-028).
7. **Da implementare (conseguenze di WF-030):** riscrivere README e informativa
   (`landing_page_nutripro/privacy/`: titolare e «Conservazione e diritti»);
   endpoint di cancellazione ed export JSON; coda di sync offline del tracking
   (oggi POST fire-and-forget).

## Decisioni e compiti aperti assegnati a Claudio - 2026-11-15

Stato corrente; prevale su tutto il resto per l'assegnazione dei ticket.

Il PO (Manu) ha chiesto di raggruppare tutte le decisioni di prodotto
ancora aperte e di assegnarle a Claudio, da sbrigare quando ha tempo. Prima
i 13 ticket `wayfinder:grilling`, poi (conferma del PO) anche i 3 ticket
`wayfinder:task` più sotto. Sono i ticket ancora `open` nel tracker
[.wayfinder/issues/](.wayfinder/issues/): per definizione del tracker
([.wayfinder/TRACKER.md](.wayfinder/TRACKER.md)) sono le decisioni che
spettano al PO, non lavoro implementabile senza prima una risposta. Ogni
ticket ha ora `assignment: claudio`, `assignment_mode: flexible` (chiunque
può comunque lavorarci, Claudio è solo la preferenza) e una sezione
`## Assignment comment` con data e provenienza della richiesta.

Ordine consigliato — prima quelle senza bloccanti (la frontiera), poi quelle
a cascata:

**Nessun bloccante — si può partire subito**
| Ticket | Tema |
| :--- | :--- |
| [WF-030](.wayfinder/issues/WF-030-conservazione-dati-lato-server.md) | Conservazione dati pazienti sul server — la più grossa, sblocca WF-003, WF-026 |
| [WF-031](.wayfinder/issues/WF-031-nome-del-prodotto.md) | Nome definitivo del prodotto |
| [WF-032](.wayfinder/issues/WF-032-modello-di-ricavo.md) | Modello di ricavo, due piani a pagamento |
| [WF-014](.wayfinder/issues/WF-014-date-tracking.md) | Date reali del tracking (locale e server) |
| [WF-023](.wayfinder/issues/WF-023-tipi-di-pasto-enum.md) | Enum dei tipi di pasto |
| [WF-035](.wayfinder/issues/WF-035-anonimizzazione-rizzo-pii.md) | Dove/come usare Rizzo-PII |
| [WF-045](.wayfinder/issues/WF-045-editor-piano-app.md) | Editor del piano nell'app |

**A cascata — sbloccate solo dopo le risposte sopra**
| Ticket | Bloccato da | Tema |
| :--- | :--- | :--- |
| [WF-003](.wayfinder/issues/WF-003-dati.md) | WF-030 | Dati condivisi con l'assistente Gemini |
| [WF-004](.wayfinder/issues/WF-004-credenziali.md) | WF-003 | Credenziale Gemini e limiti d'uso |
| [WF-026](.wayfinder/issues/WF-026-persistenza-migrazioni-backup.md) | WF-003, WF-030 | Persistenza server, migrazioni, backup |
| [WF-044](.wayfinder/issues/WF-044-messaggi-nutrizionista-paziente.md) | WF-034 (task legale, non riassegnato) | Messaggi nutrizionista-paziente |
| [WF-047](.wayfinder/issues/WF-047-template-dieta-riutilizzabili.md) | WF-045 | Template di dieta riutilizzabili |
| [WF-048](.wayfinder/issues/WF-048-agenda-indicatori-business.md) | WF-042 (implementation) | Agenda e indicatori di business |

**Ticket `task` assegnati su conferma esplicita del PO** — non sono
decisioni ma azioni reali (accesso a un server, un professionista,
nutrizionisti veri); assegnare non le rende meno operative, significa solo
che è Claudio a occuparsene quando ha tempo:

| Ticket | Tema | Nota |
| :--- | :--- | :--- |
| [WF-028](.wayfinder/issues/WF-028-backup-volume-waitlist.md) | Backup volume Hermes | Segnato urgente; `HITL: richiede accesso a Hermes` |
| [WF-033](.wayfinder/issues/WF-033-feedback-nutrizionisti-tester.md) | Campioni PDF e feedback nutrizionisti | `HITL: richiede le persone` |
| [WF-034](.wayfinder/issues/WF-034-consulenza-legale-dati-sanitari.md) | Consulenza legale dati sanitari/GDPR | Il ticket riserva al PO solo la scelta del professionista (punto 1 della checklist); il resto è assegnato |

## Dashboard nutrizionista multi-tenant (MVP) - 2026-11-14

Stato corrente; prevale sulle sezioni successive per ruoli, API, schema dati e
test. Lavoro **solo in locale su `dev`, non committato e non pushato**: un push
senza `[skip ci]` fa partire CI + deploy in produzione.

### Goal

Implementata la spec «MISSIONE E CORE MVP»: dashboard per il nutrizionista
(gestione pazienti, assegnazione piani via PDF, monitoraggio compliance), ruoli
multi-tenant sopra l'OAuth esistente, dati dei nuovi flussi sul server. Il
paziente usa l'app esistente; il localStorage legacy resta invariato (la
migrazione completa è WF-030, dopo questa dashboard).

### Cosa è stato aggiunto (verificato con i test)

**Backend**
- `server/store.cjs` (nuovo): store `node:sqlite` con migrazioni versionate
  (tabella `schema_migrations`, transazione per migrazione). Tabelle: `roles`
  (sub → nutritionist|patient), `role_grants` (ruolo promesso a un'email,
  consumato al primo login), `patients` (nutritionist_sub, email, invite_token,
  google_sub, last_seen_at…), `plans` (JSON del piano per paziente, l'ultimo
  caricato vince, lo storico resta), `plan_tracking` (upsert per
  patient_sub+plan_id+day+field, field ∈ checked|water|oil). Apertura pigra come
  la waitlist; percorso da `APP_DB_PATH` (Docker: `/data/nutra.sqlite`, stesso
  volume). Nei test lo store è `:memory:` iniettato dalla fixture.
- `server/app.cjs`: risoluzione del ruolo nel callback OAuth, in ordine: token
  d'invito (cookie `nutra_join`/`__Host-nutra_join`, 10 min) → paziente pendente
  con la stessa email → grant admin. Il nutrizionista dopo il login è rediretto
  a `/app/nutritionist/`. Con `ALLOWED_EMAILS` configurato, chi ha un ruolo nel
  DB passa comunque (check esteso anche in `readSession`); chi non ha ruolo né
  email ammessa resta `not_allowed` come prima. `/api/session` ora restituisce
  anche `role` e `admin` (admin = email in `ALLOWED_EMAILS`; lista vuota = tutti
  admin, comportamento che tiene verdi fixture e test).
- Route nuove: `GET /app/join?token=` (riscatta l'invito o parcheggia il token
  nel cookie e manda al login Google); `GET/POST /api/nutritionist/patients`,
  `GET /api/nutritionist/patients/:id` (= `/compliance`), `POST
  /api/nutritionist/patients/:id/plan`; `GET /api/plan` e `POST /api/tracking`
  per il paziente; `POST /api/admin/roles` (solo `ALLOWED_EMAILS`, assegna per
  `sub` o promette per `email`). Tutte le POST: CSRF + Origin + content-type;
  le API nutrizionista hanno role guard e ownership (un nutrizionista non vede
  i pazienti di un altro).
- GDPR: il PDF **non** arriva mai al server; il parsing avviene nel browser del
  nutrizionista e viene caricato solo il JSON (limite 512 KB). WF-034 resta aperto.

**Frontend**
- `src/components/NutritionistPage.jsx` (nuovo, lazy — chunk separato ~12 KB):
  lista pazienti con stato invito, ultimo accesso, piano e compliance % di oggi;
  riga espandibile (progressive disclosure) con pasti del giorno spuntati/non,
  bicchieri d'acqua e day picker; form nuovo paziente con link d'invito da
  copiare; upload PDF per paziente. Stessa palette, accento viola per il ruolo
  (`--role` in `styles.css`, bordo sinistro righe + badge).
- `src/App.jsx`: smistamento per ruolo dentro `Protected` (nutritionist →
  dashboard; patient o admin → app; nessuno → schermata «accesso non ancora
  attivo» con logout). Il paziente al primo accesso riceve il piano dal server
  (`GET /api/plan`) e lo importa nell'archivio locale col marker `serverId`;
  ogni spunta/acqua/olio salva in locale e fa anche `POST /api/tracking`
  fire-and-forget (zero breaking change per gli account legacy senza `serverId`).
- `src/lib/planStore.mjs`: `importPlan` accetta `serverId` e lo conserva sul piano.

**Config/infra**
- `.env.example`: documentato `APP_DB_PATH`. `Dockerfile`: default
  `APP_DB_PATH=/data/nutra.sqlite` (persiste sul volume già montato).

### Test

- `npm test`: **95/95** (nuovi `tests/store.test.cjs` e
  `tests/nutritionist.test.cjs`; fixture `tests/auth-fixture.cjs` ora espone
  `store` e lo inietta `:memory:`).
- `npm run test:browser`: **20/20**, incluso il nuovo
  `tests/nutritionist.e2e.cjs` con il flusso completo: nutrizionista aggiunge
  paziente → copia invito → carica PDF (parsato nel browser) → paziente riscatta
  l'invito, riceve il piano dal server, spunta un pasto e un bicchiere →
  il nutrizionista rivede compliance 100% e dettaglio; un reload del paziente
  con localStorage pulito riscarica il piano dal server.
- Browser test in locale su Windows: `PLAYWRIGHT_MODULE` deve puntare a
  `%TEMP%\pw\node_modules\playwright` (playwright 1.61.1 installato fuori repo,
  `playwright install chromium` fatto; shell headless v1228 in
  `%LOCALAPPDATA%\ms-playwright`).

### Bug preesistente trovato e corretto

Il commit `1d3ac89` (rinomina brand) aveva introdotto **mojibake** (UTF-8
doppio-encodato: `LunedÃ¬`, `â€”`, `Â·`) in sei file e2e: `settings`,
`shopping-export` e `pdf-import` **fallivano già su HEAD** prima di questa
sessione. Corretto con recode riga-per-riga (latin1/cp1252 → UTF-8) via script
Node. Attenzione su Windows: passare caratteri accentati come literal nei
comandi PowerShell li corrompe; per fix del genere usare sempre uno script su
file.

### Non fatto / rimandato (come da spec)

- F-06 template/editor AI e F-07 report/analytics: roadmap, bloccati da Gemini
  in produzione (WF-010).
- Invio email dell'invito (SMTP): il nutrizionista copia il link a mano.
- Migrazione dei pazienti legacy al server: WF-030.
- Schermata «accesso non ancora attivo» raggiungibile solo con `ALLOWED_EMAILS`
  vuoto: con la lista piena il non-abilitato resta bloccato al login con
  `not_allowed` (scelta per non cambiare il contratto dei test esistenti).

### Next Steps

1. Review del PO, poi commit (si può spezzare per step: store → auth → API →
   frontend → fix encoding) e push su `dev` (parte il deploy).
2. Su Hermes: nulla da configurare, `APP_DB_PATH` ha il default nel Dockerfile
   e il volume `/data` esiste già. Primo nutrizionista reale: login admin, poi
   `POST /api/admin/roles` con `{"email":"…","role":"nutritionist"}` (CSRF della
   propria sessione) o inserimento diretto nella tabella `roles`.
3. Valutare backup del nuovo DB insieme a WF-028 (stesso volume).

## Landing alla radice, app sotto /app, analisi di prodotto e nuova direzione dati - 2026-10-18

Stato corrente; prevale sulle sezioni successive per tutto ciò che riguarda
percorsi, deploy, README e direzione dei dati. L'utente scrive in italiano e ha
attivato in chat lo stile telegrafico («caveman ultra»); codice, commit e
documenti restano in forma normale.

### Goal

Portare NutriPro da «PWA per leggere un PDF» a un prodotto vendibile: landing
pubblica e leggera alla radice, web app autenticata sotto `/app`, backend
robusto, conservazione dei dati sul server, due piani a pagamento (nutrizionista
e paziente individuale).

### Current Progress (verificato)

**In produzione** (`https://nutriprobasta.jirachibot.eu`, dominio **temporaneo**
per demo interne; versione `7c41bea`, `/healthz` ok, login Google configurato):
- `/` e `/privacy/`: landing «Nutrà», servita dal backend Node (build di
  `landing_page_nutripro/` nell'immagine, cartella `landing/`), con CSP propria.
- `/app/*`: web app React (Vite `base: '/app/'`, router `basename="/app"`). Senza
  sessione → `/app/login`. Vecchie URL (`/login`, `/plans`, `/chat`, `/settings`,
  `/index.html`) → redirect 303 a `/app/...`. `/auth/*`, `/api/*`, `/healthz` sono
  rimasti alla radice: il redirect OAuth su Google **non è cambiato**.
- `POST /api/waitlist` nel backend (`server/waitlist.cjs`), SQLite (`node:sqlite`)
  su volume Docker `nutripro-data` montato in `/data`. Sostituisce Pages
  Functions + D1 (file Cloudflare rimossi). Validazione, Origin, honeypot,
  rate limit 5/min per IP, 8 KB.
- `CONTACT_EMAIL` e `SITE_URL` sono parametri di build della landing (vuoto =
  nessun contatto mostrato). Una PWA già installata che apre `/` viene mandata a
  `/app/` (`landing_page_nutripro/public/intro-boot.js`).
- Repo Orchestrator (`../JirachiBotOrchestrator`, **pushato**, commit `6692071`):
  `services/nutripro/Dockerfile` (stadio `landing`, `/data`), `docker-compose.yml`
  (volume), proxy nginx **senza** CSP propria (le CSP si intersecano e
  bloccherebbero i font Google della landing; `csp-nutripro.conf` rimosso),
  `smoke-auth.sh` riscritto, README del servizio. **Ordine di rilascio usato e da
  rispettare in futuro per cambi di proxy: prima Orchestrator, poi push NutriPro.**
- Deploy riuscito (CI verde, richiesta deploy riuscita, smoke passato). Il run
  fallito del 2026-10-13 (sezione sotto) questa volta non si è ripetuto; causa
  mai diagnosticata.
- Test: `npm test` 58/58, `npm run test:browser` 16/16 (nuovo
  `tests/landing.test.cjs`). README riscritto e allineato.
- Gemini resta **disattivato** in produzione; WF-010 aperto.

**Solo in locale, non pushato** (`dev` è «ahead 5», tutti commit di sola
documentazione con `[skip ci]`): ticket Wayfinder WF-021 … WF-034 e note di
aggiornamento in WF-003 e WF-026. Pushare un commit senza `[skip ci]` fa partire
CI + deploy in produzione.

### Decisioni del PO in questa sessione

- Landing sul dominio base, app su `/app`. Il dominio attuale è temporaneo; la
  struttura (marketing/SEO separato dall'app autenticata) deve valere anche con il
  dominio definitivo.
- **Pagano entrambi**: il nutrizionista con un piano dedicato e il paziente
  individuale con un piano dedicato. Dettagli da decidere.
- **Il nome del gestionale di origine dei PDF va tolto ovunque come riferimento** (WF-029, fatto il 2026-10-19).
- **Cambio di direzione sui dati: «conserveremo tutto» sul server**, non più solo
  sul telefono. Supera le premesse di WF-001/WF-003 e la promessa del README «il
  piano non lascia il browser» (README da riscrivere dopo WF-030).
- Il nome del prodotto non è deciso (Nutrà sulla landing, NutriPro nell'app,
  «NutriPro Basta» nel manifest).
- Esistono nutrizionisti disposti a testare; nessun campione di PDF ancora.

### Ticket aperti creati in questa sessione (tracker locale `.wayfinder/issues/`)

| Ticket | Tipo | Stato |
| :--- | :--- | :--- |
| WF-021 Comprendere i pasti di qualsiasi PDF con Gemini | implementation | bloccato da WF-010, WF-023 |
| WF-022 Landing alla radice, app sotto /app | implementation | implementato e in produzione; **resta aperto** (vedi Next Steps) |
| WF-023 Enum dei tipi di pasto (20 scenari) | grilling | libero |
| WF-024 Architettura backend leggero e robusto | grilling | libero |
| WF-025 Stato di `node:sqlite` e alternative | research | libero, **non lanciato** |
| WF-026 Persistenza server, migrazioni, backup | grilling | bloccato da WF-003, WF-025, WF-030 |
| WF-027 Osservabilità e stato condiviso | grilling | bloccato da WF-024 |
| WF-028 Backup del volume della waitlist su Hermes | task | libero, **urgente** |
| WF-029 Rimuovere il riferimento al gestionale d'origine | implementation | chiuso |
| WF-030 Conservazione sul server dei dati dei pazienti | grilling | libero, **sposta tutto il resto** |
| WF-031 Nome del prodotto | grilling | libero |
| WF-032 Modello di ricavo e due piani | grilling | libero |
| WF-033 Campioni di PDF e feedback dai nutrizionisti | task | libero |
| WF-034 Consulenza legale su dati sanitari e GDPR | task | libero (serve una persona abilitata) |

Il tracker `.wayfinder/` è escluso da `.git/info/exclude`: per committare un
ticket nuovo serve `git add -f`. La mappa `WAYFINDER.md` non è stata aggiornata
con i link dei ticket nuovi (regola del tracker: si aggiunge alla chiusura).
Una sessione di grilling su WF-003 è stata iniziata e **abbandonata** su richiesta:
l'assegnatario è tornato `null`, nessuna risposta dell'utente registrata.

### Analisi di prodotto (solo in conversazione, non nel repo)

Fatta una ricerca web sui concorrenti. Fonti per lo più di terzi (Capterra,
Software Advice, schede degli store): **prezzi e funzioni non verificati**.
Verificato dal sito ufficiale: Nutrium ha app cliente, strumenti AI di
monitoraggio, 7 lingue italiano compreso. Un altro gestionale italiano vende un cloud da
browser per il professionista; un'app per il paziente non è stata trovata
(ipotesi da verificare con un nutrizionista). Nutriplan ha un'app cliente
italiana. Dimensione del mercato italiano non trovata.
Priorità proposte: ora → titolare privacy, backup, cancellazione dati,
disclaimer, nome unico, SEO di base, analisi senza cookie, schermata di revisione
dell'import; poi → import di qualunque template (enum dei pasti + Gemini di
ripiego), offline vero, promemoria, «ho mangiato altro», report di aderenza per il
nutrizionista, invito a QR, demo interattiva sulla landing; più avanti → dashboard
per il professionista, sincronizzazione, sostituzioni, peso/misure. Sconsigliato:
un tracker di calorie con database alimentare.

### What Worked

- Un solo processo Node che serve landing e app con CSP diverse per percorso; asset
  senza collisioni (`/assets` landing, `/app/assets` app); `/auth` e `/api` alla
  radice per non toccare l'OAuth.
- `node:sqlite` per la waitlist, aperto in modo pigro: senza volume l'app parte e
  solo la waitlist risponde 500 (testato).
- Provare l'immagine vera: build con il Dockerfile dell'Orchestrator, container
  con volume, riavvio, candidatura che sopravvive, smoke eseguito in un container
  Linux (`python:3.12-alpine` + `--network container:<nome>`).
- Controllare il dominio vero dopo il deploy (landing 200, `/app/` → login,
  `GET /api/waitlist` 405, CSP della landing, `/healthz`).

### What Didn't Work (non ripetere)

- **Test con SQLite su Windows**: la cartella temporanea non si cancella finché il
  server tiene aperto il file. In `tests/landing.test.cjs` la chiusura del server
  avviene prima della rimozione (`start()` registra un solo hook).
- **`smoke-auth.sh` in Git Bash per Windows** fallisce per conversione dei percorsi
  (`/app` diventa un percorso Windows) e per differenze con `pipefail`. Va
  eseguito su Linux (container) come sul runner.
- **Inline `<script>` e `style=` nella landing** violano la CSP. Script spostato in
  `public/intro-boot.js`; per gli attributi `style` la landing ammette
  `style-src-attr 'unsafe-inline'` (script restano `'self'`).
- Una CSP aggiunta anche da nginx **si somma** a quella del backend: rimossa dal proxy.
- Script Python lunghi dentro heredoc del tool Bash si interrompono: scriverli su
  file con lo strumento di scrittura. Lo strumento di modifica richiede una lettura
  del file nella stessa conversazione.
- `/wayfinder` e `/handoff` non compaiono sempre nell'elenco delle skill; sono in
  `~/.claude/skills`. `/CAVEMAN` in maiuscolo non è stato riconosciuto.
- Playwright non è nel repo: installato in `%TEMP%\pw` e usato con
  `PLAYWRIGHT_MODULE=%TEMP%\pw\node_modules\playwright` (come la CI, versione 1.61.1).
  Docker Desktop va avviato a mano (`Docker Desktop.exe`).

### Next Steps

1. **Decidere se pushare i 5 commit di ticket.** Sono `[skip ci]`: nessun deploy.
2. **Provare a mano**: login Google su `/app/` (mai verificato dopo lo spostamento) e
   invio del form waitlist dalla landing sul dominio vero.
3. **WF-028 backup** del volume `nutripro-data` (oggi nessun backup; contiene nomi
   ed email di professionisti).
4. **Completare «Titolare del trattamento»** e «Conservazione e diritti» in
   `landing_page_nutripro/privacy/index.html` (segnaposto): finché non lo è, la
   landing pubblica non è a norma. Collegato a WF-034.
5. **Lavorare WF-030** (conservazione sul server): è il ticket che sblocca
   WF-003, WF-026, il modello di ricavo e il resto. Punto di attenzione: l'hosting
   è un mini-PC di casa senza backup; per dati sanitari di clienti paganti va
   discusso. Poi riscrivere README e informativa.
6. **WF-029 (fatto)**: il filtro delle intestazioni usava il nome del
   gestionale; ora scarta righe con indirizzi web, `https?:` e `©`. Non è stato
   provato sul PDF reale di riferimento (privato): eseguire
   `tests/reference-pdf.e2e.cjs` con `REFERENCE_PDF` prima del prossimo rilascio.
7. **WF-033/WF-034**: servono persone (campioni di PDF anonimizzati dai
   nutrizionisti tester; consulente legale). Nessun PDF reale nel repository.
8. Per chiudere WF-022: volume nei backup, `CONTACT_EMAIL`/`SITE_URL` definitivi,
   PWA già installate da reinstallare da `/app/`. Rollback a SHA precedenti alla
   landing non si costruisce più con il Dockerfile dell'Orchestrator.
9. Aperti da prima: WF-010 (Gemini mai provato con provider reale; attivazione
   pubblica richiede tier a pagamento SEE), WF-011/012/013/014/015/016/017/018/019/020.

## Gemini 3.5 Flash-Lite: release e verifica Hermes - 2026-10-13

Stato corrente; prevale sulle note storiche di codice solo locale e modello3.7.
Codice committato e pushato su origin/dev:
`63db1be18f0586972458e702f7d61fa874946220`.
[Workflow 38254989897](https://github.com/M4nu0w2/M4nu0w2.github.io/actions/runs/38254989897)
FAILURE: job test SUCCESS, richiesta deploy FAILURE allo step
`Richiedi deploy Hermes`. Causa non diagnosticata.

SSH attuale: `/app/server/gemini.cjs` nel container contiene solo
`gemini-3.5-flash-lite`; flag e override modello assenti, Gemini DISABLED.
Non attribuire il modello distribuito al workflow fallito: origine rollout
non stabilita. Nessun deploy manuale SSH e nessuna chiamata reale provider.
Verifiche locali della migrazione PASS come sotto; non provano quote o
funzionamento chat reale. WF-010 resta OPEN; nessun fallback/retry automatico.

origin/dev include la migrazione e tre commit successivi del collega:
`f5373c86c6d1ce9a58ed9e2b77156e16031e5e63`,
`33a9db93ed545ca38ab31c602480315ce1583e99`,
`d7d31ff43f4fa30414f1dbe1b8e6773f081b9ef4` (merge).
Clone aggiornato in fast-forward pulito al merge, lavoro altrui preservato.
Prossimi passi: diagnosticare richiesta deploy fallita e verificare chat
reale; attivazione produzione resta distinta. Handoff solo documentale
pubblicato con `[skip ci]`, nessun nuovo test o deploy.


## Cambio modello Gemini Flash-Lite - 2026-10-12

Stato corrente; questa sezione prevale sul modello nelle note storiche.

- Richiesta PO: usare `gemini-3.5-flash-lite`. Preparato localmente su `dev`,
  base `b854017` dopo fetch e fast-forward del clone pulito.
- Aggiornati modello unico ammesso, default server, `.env.example`, README e
  messaggi di sovraccarico UI/backend. Nessun fallback o retry automatico.
- Restano obbligatori flag, key e access mode; default disattivato. Un env
  esplicito con `gemini-3.7-flash` ora produce `unsupported_model`: all'attivazione
  futura occorre impostare `GEMINI_MODEL=gemini-3.5-flash-lite`.
- Aggiornato solo GEMINI_MODEL nel `.env` locale ignorato da 3.7 a 3.5 Flash-Lite; key, flag e access mode invariati. Produzione non modificata. Nel precedente inventario SSH
  Gemini risultava disattivato su Hermes (flag e key assenti).
- Build PASS; 13 test backend/API e 5 chat browser PASS con provider simulato,
  incluso rifiuto del vecchio modello senza richieste e endpoint nuovo esatto.
- Nessuna chiamata Google, key, commit, push o deploy. Disponibilita, quote,
  costi e qualita del modello reale non provati da questi test. WF-010 OPEN.



## Punto di ripresa - 2026-10-06

Stato corrente; questa sezione prevale sulle note storiche successive.

- Codice Gemini committato e pushato su `dev`: `5297ce2`.
  Handoff della release: `014b659`. Working tree pulito alla verifica.
- WF-010 resta OPEN per richiesta esplicita del PO: la chat reale non funziona.
  Ultima prova Node: Google risponde HTTP503 UNAVAILABLE per domanda elevata.
  Una precedente prova REST minima era riuscita; non considerare il problema
  risolto e non attribuire tutte le future anomalie allo stesso errore senza
  riprodurle. Prossima sessione: ripartire dalla diagnosi della chat WF-010.
- Modello scelto dal PO: `gemini-3.7-flash`. Nessun cambio modello o retry
  automatico introdotto. UI distingue sovraccarico, quota, timeout e blocchi;
  domanda conservata per riprovare manualmente.
- Chat generale: nessun piano/PDF o identita account nel payload Gemini;
  cronologia solo memoria della pagina. Contesto del piano e successive
  evoluzioni restano da concordare e dividere in ticket dopo la base.
- Chiave nel solo `.env` locale ignorato, mai in Git/log. Config locale:
  GEMINI_ENABLED=true, GEMINI_ACCESS_MODE=paid-services, modello3.7Flash.
  Server8080 avviato durante la sessione; verificarne il processo al ritorno.
- Nessuna chiave Gemini trasferita a Hermes. Stato del deploy automatico dopo
  push NON verificato; nessun deploy manuale. Non dichiarare chat funzionante
  in produzione e non attivarla senza completare configurazione/verifica.
- Verifiche:56 test baseline;13backend/API e5chatbrowser dopo fix, tutti PASS.
  I test simulati non provano disponibilita o qualita della chat Gemini reale.
- PO chiede stop per ora; non proseguire implementazione o monitoraggio deploy.
  Le ultime richieste sono commit/push e questo handoff, entrambi completati.


## Release Gemini Flash e stop PO - 2026-10-06

PO richiede commit/push e stop per ora. Codice pubblicato su origin/dev:
`5297ce2312bc6d05b7771fd0377a2a03a087012c`, messaggio
`feat: integrazione Gemini Flash e gestione errori`. Push riuscito.
WF-010 resta esplicitamente OPEN: chat reale ancora non funzionante, Google
503 UNAVAILABLE. Base implementata e messaggi errori corretti non chiudono ticket.
Verifiche raccolte: 56 baseline PASS; ultimi 13 backend/API + 5 chat browser
PASS dopo fix errori. Segreti, PDF, node_modules e dist esclusi dal commit.
Key solo nel .env locale ignorato, nessun trasferimento a Hermes. Produzione
Gemini disattivata in assenza della configurazione privata. Nessun deploy
manuale, SSH, monitoraggio pipeline o ulteriori test: stop richiesto dal PO.
Handoff pubblicato separatamente con skip ci; stato deploy non verificato.







## Diagnosi chat Gemini503 e messaggi corretti - 2026-10-06

PO segnala errore nella chatlocale. Verifica reale con solo prompt artificiale
minimo tramite moduloNode: HTTP503UNAVAILABLE dal provider, overloadtrue, ~3.3s.
Chiave/trasporto raggiungono Google; non e errore di login/CSRF o del testoPO.
Capacita Google3.7Flash temporaneamente insufficiente; nessun fallback o
retryautomatico aggiunto, modello mantenuto come richiesto.

Corretto anche difettoUI: diversierrori tutti mostrati come genericaunavailable.
Ora codeprovider_unavailable distingue sovraccarico; quota/timeout/blocco/input
hanno messaggi curati, nienteerrorraw. Draftconservata, retry solo manuale.
Backend503codealigned; frontendprovider_quotaaligned. Build+13testbackend/API
+5browserchatPASS, incluso503 endtoend mock noautoRetry/manualretry.
Serverlocale8080 riavviato con nuovabuild; loginnecessaria di nuovo.
Google503 reale non risolto da Codex; risposta reale chatApp ancora pendente.
Codechangeslocalnonpushati, prodinvariata. HANDOFFsolodocs skipci.


## Gemini key verificata e chat locale attivata - 2026-10-06

PO "ok fatto" conferma completamento dei passaggi progetto/APIkey/billing.
GEMINI_API_KEY presente in .env ignorato, mai stampata. models.list ufficiale
conferma3.7Flash disponibile e una chiamata REST minima restituisce OK.
Configurati nel solo .env locale GEMINI_ENABLED=true, GEMINI_MODEL=gemini-3.7-flash,
GEMINI_ACCESS_MODE=paid-services; serverlocale8080 riavviato. StatusAPIautenticato
HTTP200 enabled/configuredtrue reasonnull. Loginutente locale da rifare.

Le successive chiamate moduloNode/APIapp ottengono503UNAVAILABLE. Messaggio
Google: modelhighdemandtemporaneo. Chiave non invalidata, non cambiare modello
ne aggiungere retryautomatici. Mappatura503unavailable corretta;12testmirati
passati. Una risposta reale attraverso chatApp non ancora confermata: PO puo
provare /chat quandoproviderdisponibile. WF-010 open finche verificata.

Key soltanto locale, NON trasferita suHermes; codiceGemini ancora noncommittato/
pushato/deployato. Produzione invariata2e360a9. Handoffpubblicatosolodocs skipci.
Nessun piano/PDF/identita mandato aGemini, solo prompt artificiale RispondiOK.


## Modello Gemini confermato: Flash - 2026-10-06

PO richiede "Usa flash": modello locale cambiato a `gemini-3.7-flash`,
non Flash-Lite. 12 test backend/API mirati passati. Codice non pushato.
Chiarito: il requisito Paid Services riguarda la fatturazione API del progetto
Google, non un abbonamento per gli utenti NutriPro. Nessun paywall introdotto.
Chiave API, autorizzazione costi/budget e attivazione restano pendenti;
GEMINI_ENABLED resta false, zero chiamate reali o addebiti avviati.


## WF-010 Gemini - base locale preparata, decisioni pendenti - 2026-10-06

PO revoca rinvio e chiede continuare qui con altro ticket: preso WF-010.
Implementazione locale (NON committata/pushata/deployata): /chat React per
sole domande generali, status e POST autenticati + Origin/CSRF, keyserver,
modulo server/gemini.cjs REST generateContent. Default disattivato.
Modello verificato ufficialmente gemini-3.5-flash-lite (pricing Google attuale).
Termini Google ai.google.dev/gemini-api/terms richiedono Paid Services per
API clients disponibili a utenti SEE. Non attivare in pubblico free-tier.

Opzioni config .env.example: GEMINI_API_KEY, GEMINI_ENABLED=false, GEMINI_MODEL,
GEMINI_ACCESS_MODE. local-dev accettato sololocalhost; paid-services richiede
una decisione/configurazione esplicita. Non abilitato billing; nessuna keyGemini
fornita, nessuna chiamata API reale. Non copiare le credenziali OAuth come key.

Frontend src/components/ChatPage.jsx +src/chat.css; cronologia solo memoria,
20 messaggi ebudget24000char con coppievecchie rimosse; niente piani/PDF/account
nel payloadGoogle. Renderingtesto, textarea2000char, timeout30s/manualretry.
Backend5/min30/day/account120/dayglobal4concurrent, timer20s noretries,
128KBbodyJSON10sread; counterprocessmemory resetrestart. Errorisanificati.
API GET/api/chat/status -> {enabled,configured,model,reason}; POST/api/chat
{message,history:[{role:user|model,text}]} -> {text,model}.

Build e56test PASS:44unit/integration +12browser, inclusi8backendGemini,
4routing/chatAPI e4Reactchat; regressioni auth/parser/archive/spesa passate.
Provider simulato, qualita/availability reale non verificate. Reviewsecurity
nessunleak/bypass; bug longreplyhistory corretto. BodyproviderJSON non ha hard
bytecap, endpointGooglefisso emaxOutputTokens1024; futuro hardeningse necessario.
Serverlocale8080 riavviato con questa build, Gemini disattivato. Prodresta2e360a9.

PENDENTI domande PO inviate async: pianoattivooptin vs generalonly; keyprogetto
vsBYOK; disattivato vs alternativafree vspaidbudget. Non sono decisioni approvate.
Preparata solo parte indipendente: generalchatdisattivata. WF-010 open, assignee
codex; non chiudere finche attivazione/verifica reale decise e completate.
Non spacchettare ora evoluzioni non concordate. Changes tracker/docs locali
restano nonpushati; questoHANDOFF pubblicato solo docs [skip ci].


## Prossima sessione: Gemini gratuito e veloce - 2026-10-06

ULTIMA INDICAZIONE PO: "worka" conferma che NutriPro e login Google pubblica
funzionano. WF-008 chiuso nel tracker locale. Prossimo lavoro, nella PROSSIMA
sessione: integrazione Gemini con "versione gratuita turbo", poi divisione
in ulteriori ticket delle evoluzioni. Non implementare Gemini oggi.

Ticket locale creato: `.wayfinder/issues/WF-010-integrazione-gemini.md`, open,
assignee/assignment null, flexible. Prima verificare modello veloce con API
free tier effettivo, quote e condizioni ufficiali; "turbo" non e un ID modello.
Requisito aggiornato prevale sulla precedente indicazione non verificata di
Gemini 3.7 Flash. Non attivare billing o fallback a pagamento automaticamente.
Decisioni contesto piano/dati inviati/credenziale ancora in WF-002/003/004:
risolvere solo quanto necessario alla base, poi spacchettare i ticket successivi
con il PO. Credenziale sul backend, fuori da frontend/Git. WF-005 mantiene
chat nell'app per domande sul piano e nutrizionali generali.

Modifiche tracker WF-008/002/004/010 locali non ancora committate/pushate:
questa sezione HANDOFF conserva la richiesta anche per un nuovo clone.
Nessun codice Gemini, credenziale Gemini o chiamata API aggiunti.


## Stato attuale per la prossima sessione ? 2026-10-06

Questa sezione prevale sulle note storiche successive.

- NutriPro online su https://nutriprobasta.jirachibot.eu/: frontend React 19,
  Vite e React Router, backend Node per login Google. Home e piani protetti.
- SHA codice in produzione: `2e360a99d98faa504a3a6d8b5bd6e097ca7bcf3a`
  (`rework in React`), branch `dev`. Infrastruttura Orchestrator su `main`.
- CI prodotto riuscita: https://github.com/M4nu0w2/M4nu0w2.github.io/actions/runs/37465041973
  Primo deploy fallito per auth.env assente; corretto via SSH autorizzato.
  Deploy finale riuscito: https://github.com/Thegoldendice/JirachiBotOrchestrator/actions/runs/37465867055
- Credenziali sul server in `/home/hermes/.config/nutripro/auth.env`, permessi
  600, proprietario hermes; file fuori dai repository. Non stampare o copiare
  nei log. `.env` locale escluso da Git. Nessun PDF privato committato.
- PO ha aggiunto callback Google pubblico. Verifica HTTP raggiunge la pagina
  Google di accesso: `redirect_uri_mismatch` risolto. **Da confermare dal PO:
  login completa con account reale sul dominio pubblico e uso dei piani.**
  Login reale locale era gi? stata confermata funzionante.
- `/plans`: pagina moderna con ricerca, filtri, schede e stato; `/plans/:id`:
  consultazione in sola lettura, senza cambiare activeId o tracking. WF-009 chiuso.
- Nuovo PDF conserva i precedenti; sostituzione del solo piano attivo con due
  conferme, azzera il suo tracking. Al massimo un piano attivo, anche nessuno.
- Archivio locale `diet_plan_archive:<Google sub>`, dati separati per account e
  tracking per piano. Nessuna sincronizzazione dispositivi o archivio remoto;
  PDF sorgente non conservato. Migrazione delle vecchie chiavi per account
  con backup; chiavi senza account non importate automaticamente.
- Parser/calcoli: `src/lib/dietEngine.mjs`; store: `src/lib/planStore.mjs`;
  UI: `src/App.jsx`, `src/styles.css`. PDF.js e worker inclusi, niente CDN.
- Verifiche: build, 32 unit/integration + 8 browser, smoke HTTP locale e in
  produzione; container healthy, SHA corretto, sessione assente 401,
  pagine private 303 login, documentazione privata 404. Audit zero vulnerabilit?.
- Sviluppo locale: Node >=22.14, `npm ci --ignore-scripts`, `npm start`.
  Browser test: `PLAYWRIGHT_MODULE` punta all'installazione Playwright esistente
  oppure installarlo; `npm test`, `npm run test:browser`. Server locale 8080
  avviato durante questa sessione, durata del processo da verificare al ritorno.
- WF-008 login: mantenere aperto finch? login reale pubblica non ? confermata;
  gli altri ticket Wayfinder e relative assegnazioni restano come nel tracker.
- Regole: italiano Caveman Ultra; commit/push codice solo con richiesta PO;
  HANDOFF sempre commit/push separato `[skip ci]`. Deploy host serializzati con
  lock condiviso e gap 150s, niente interventi di sistema/domotica da questo repo.


## Callback Google pubblico verificato - 2026-10-06

PO conferma aggiunta URI autorizzato. Verifica HTTP dal dominio: OAuth raggiunge
la pagina Google sign-in, redirect_uri_mismatch risolto; auth/statusconfiguredtrue,
deployedSHA2e360a9. Il controllo non completa una login utente reale: il PO puo
ora accedere dal sito e verificarla. Nessun ulteriore deploy necessario.

## Produzione React - 2026-10-06

PO autorizza SSH e configurazione OAuth in produzione. Credenziali locali
trasferite via stdin SSH, mai stampate o committate, nel file esterno
`/home/hermes/.config/nutripro/auth.env` con mode600 ownerhermes.
Deploy rieseguito tramite workflow per SHA2e360a99d98faa504a3a6d8b5bd6e097ca7bcf3a:
https://github.com/Thegoldendice/JirachiBotOrchestrator/actions/runs/37465867055
SUCCESS. Containerhealthy, Reactlogin200, home/plans303login, api/session401,
fileprivati404; healthloginConfiguredtrue, deploy-version SHAcorretto.
Controllo pubblico con User-Agentbrowser; Pythondefault riceve403 dal filtro.
Google effettivamente risponde redirect_uri_mismatch: il PO deve aggiungere al
client OAuth il redirect autorizzato esatto
`https://nutriprobasta.jirachibot.eu/auth/google/callback` nella Google Cloud
Console, mantenendo anche localhost. Nessuna sessione browserconsole accessibile
a Codex. Login Google reale sul dominio ancora da verificare dopo quella modifica.
Non serve altro deploy per aggiungere il redirect nella console.

## Release React - 2026-10-06

PO autorizza commit e push con messaggio `rework in React`.
NutriPro: codice `2e360a99d98faa504a3a6d8b5bd6e097ca7bcf3a`, push riuscito su
`origin/dev`. Orchestrator: supporto runtime/build/proxy
`e8732d1132dfe5edcb4642ee0929d62c1afc8dd1`, push riuscito su `origin/main`
prima del prodotto; gate preserva il proxy legacy finche il backend e pronto.
Verifiche raccolte: 32 test unit/integration, 8 browser, smoke HTTP PASS;
nessuna modifica ai sorgenti dopo i controlli. Segreti/PDF privati/dist esclusi.
CI prodotto avviata, stato iniziale `in_progress`:
https://github.com/M4nu0w2/M4nu0w2.github.io/actions/runs/37465041973
Deploy automatico previsto solo dopo CI verde; esito produzione non ancora
verificato. Nessun deploy manuale. Stato Actions infrastruttura non disponibile
via API da questo ambiente; nessun fallimento osservato.
Questo aggiornamento HANDOFF e pubblicato separatamente con `[skip ci]`.

## Frontend React e pagina piani - 2026-10-06

Richiesta PO: refactor completo in React e pagina moderna per i precedenti.
Implementato localmente su dev, nessun commit/push del codice o deploy:

- React 19, React Router, Vite; login, home, `/plans`, `/plans/:id`.
- Piani: schede responsive, ricerca, filtri, dettaglio readonly, attivazione e
  disattivazione esplicite. WF-009 completato; consultare non muta activeId.
- Parser e calcoli estratti in `src/lib/dietEngine.mjs`, archivio stesso schema
  e chiavi in `src/lib/planStore.mjs`. Migrazione/backups preservati.
- PDF.js e worker inclusi nella build, zero CDN. Server serve solo dist con
  CSP self; tutte le pagine dei piani protette da sessione. Login React.
- Rimossi login.html e assets legacy. Docker multistadio, Node >=22.14.
- Acqua conservata a 200ml/bicchiere, 12=2.4L; shopping tutti giorni iniziali,
  fallback selezione testo e focus ripristinato chiudendo dialogo.
- Build e 32 test unitari/integration + 8 browser passati (40 totali), incluso
  PDF sintetico reale tramite worker, conflitti schede, doppia conferma,
  account separati, mobile/login/logout, esportazione e CSP.
- npm audit: zero vulnerabilita. Docker daemon spento: container non costruito;
  test PDF privato facoltativo non eseguito in questa evolutiva.
- Server locale su http://localhost:8080, richiede nuova login dopo riavvio;
  piani del browser conservati. Script dev: build watch + backend da riavviare
  al cambio dei nomi degli asset.
- Orchestrator aggiornato localmente per build React, preflight asset moderni,
  smoke route protette/hashed assets e CSP senza CDN. Produzione invariata.

Smoke HTTP finale React con OAuth fittizio e SHA controllato: PASS. Home,
piani e dettaglio protetti (303 login), sessione assente 401, asset React200,
file privati404, health configurato e SHA corretto. Nessun deploy.


## Gestione dei piani — 2026-10-06

Il PO conferma login Google reale locale funzionante e richiede di implementare
primo PDF, nuovo piano che archivia senza cancellare il precedente, sostituzione
del piano attivo con doppia conferma, stati attivo/inattivo (uno attivo al massimo)
e ticket separato per consultare lo storico.

Preparato su `dev`, codice non committato o pubblicato:

- `assets/plans.js`: archivio atomico in localStorage per account, identificativi
  stabili, date, activeId, contenuto e tracking distinti per piano. Migrazione una
  volta del precedente piano autenticato, mantenendo le chiavi legacy come backup.
- Menu Gestisci piani: nuovo piano, sostituzione, rendi attivo e disattiva.
  Il PDF viene validato prima della conferma finale; annullamento, quota, PDF
  invalido e revisione cambiata in altra scheda non sovrascrivono il piano.
- Due conferme: prima dell'import e dopo la lettura, con checkbox esplicita.
  La sostituzione mantiene l'identità del piano e azzera il suo tracking dopo avviso.
- WF-001 risolto per questo flusso; WF-009 aperto per consultazione dello storico
  senza riattivazione. Sincronizzazione, PDF sorgenti e modifica dei pasti non
  sono inclusi: conservazione nel browser, senza trasferimento al server.
- 32 test Node e 7 browser passati. Test caricamento simulano il parser PDF;
  parser reale invariato. Screenshot mobili verificati, nessun overflow.
- Aggiunta route pubblica esplicita del modulo; whitelist Docker/preflight
  Orchestrator includono il nuovo asset. Nessun cambiamento di produzione.

Server locale riavviato su `http://localhost:8080` con codice aggiornato:
il riavvio termina la sessione e richiede una nuova login Google.
WF-008 resta aperto per verifica finale in produzione; il PO ha validato locale.

## Login Google e home protetta — 2026-10-06

Il PO richiede una login reale e home accessibile soltanto dopo autenticazione;
preparare tutto il necessario e poi chiedere la configurazione mancante.
Ticket operativo [WF-008](.wayfinder/issues/WF-008-login-google.md), aperto e
in carico a Codex. WF-001 rimane aperto per archivio remoto e CRUD.

Preparato localmente su `dev`, senza commit/push del codice o deploy:

- Node 22 con `google-auth-library` 11.1.0; OAuth authorization code, PKCE,
  state/nonce, verifica firma e identità. Solo scope openid/email/profile.
- `/` e `/index.html` protetti sul server; pagina login pubblica, logout con
  CSRF e revoca, cookie HttpOnly e Secure su HTTPS, sessioni opache in memoria
  per 12 ore. Riavvio = nuove login. Verifica sessione al ritorno nelle schede.
- Storage browser distinto per `sub` Google. Le vecchie chiavi non vengono
  eliminate o importate: al primo accesso autenticato ricaricare il PDF.
- Nessun token nel frontend; nessun trasferimento dei piani o archivio remoto.
  Rimosso il vecchio tentativo di service worker cache-first: la home richiede rete.
- Limiti login, callback concorrenti e timeout Google; file pubblici in whitelist.
- Docker/Compose di riferimento e CI aggiornati. README e glossario aggiornati.
- 28 test Node + 4 browser passati; flusso Google simulato, verificatore reale
  provato con firme RSA. Audit npm: zero vulnerabilità. Parser invariato.
  Test con PDF privato non eseguito perché documento/asset non disponibili;
  build Docker non eseguita perché il daemon locale non è attivo.

Infrastruttura preparata nel clone locale
`C:/Users/thego/Desktop/NUTRIPRO/JirachiBotOrchestrator`, `main`:
Node 8080, memoria 128 MB, segreti in
`/home/hermes/.config/nutripro/auth.env`, proxy aggiornato, callback senza log,
preflight credenziali e smoke autenticazione sotto lock. Primo rollout coordinato:
il deploy Orchestrator rinvia il nuovo proxy finché il vecchio container è statico;
il deploy NutriPro ricrea il solo proxy dopo health Node. Breve riconnessione delle
rotte condivise durante la ricreazione; nessun altro prodotto riavviato.
Validazioni infra e guard/smoke locali passati; Docker/nginx runtime non verificati.

Mancano Client ID e Client Secret di un client OAuth Web, consenso Google e
redirect esatto `https://nutriprobasta.jirachibot.eu/auth/google/callback`.
Confermare policy: tutti gli account Google (default) oppure ALLOWED_EMAILS.
La produzione resta quella precedente. Prima di chiudere il requisito, pubblicare
le modifiche coordinate, configurare segreti su Hermes, provare Google reale e
disabilitare o convertire in redirect la vecchia app pubblica su GitHub Pages.

> Contesto operativo per chi riprende il progetto. Il PO ha autorizzato
> esplicitamente commit e push su `dev`, incluso questo handoff, il 2026-10-04.
> Questa autorizzazione supera il precedente divieto di pubblicare il file.

## Regole di lavoro (valgono sempre)

- **Italiano**, modalità **Caveman Ultra** (skill `/caveman ultra`): sostanza
  tecnica intatta, zero fronzoli. Codice, commit e documenti restano in prosa
  normale.
- **Nessun commit/push senza richiesta esplicita del PO.** Qui in più il repo
  appartiene a un'altra persona (`M4nu0w2`): non sappiamo se il nostro account
  GitHub abbia i permessi di scrittura. Verificalo con `gh repo view
  M4nu0w2/M4nu0w2.github.io --json viewerPermission` prima di promettere un push.
- **Non fare deploy manuali via SSH.** Si pubblica solo col workflow (vedi sotto):
  passa dalla coda host-wide che protegge il mini-PC.
- L'infrastruttura (proxy, CSP, workflow, Dockerfile) **non vive in questa
  cartella**: sta nel repo `C:\Users\thego\Desktop\JIRACHI\JirachiBotOrchestrator`.
  Lì c'è un `HANDOFF.md` con le "Regole assolute" in cima: leggile se tocchi
  qualunque cosa di deploy.

## Autodeploy da `dev` — ATTIVO dal 2026-10-05 sera (secret configurato e provato)

> **⚠ AGGIORNAMENTO (22:56) — prevale su quanto scritto sotto. L'AUTODEPLOY È
> ARMATO.** Il secret `ORCHESTRATOR_DISPATCH_TOKEN` è configurato nell'Environment
> `nutripro-deploy` e **la catena è stata provata**: il dispatch arriva
> all'Orchestrator con lo SHA giusto. **Ogni push su `dev` che passa i test
> pubblica davvero su `nutriprobasta.jirachibot.eu`**, anche una modifica a
> `HANDOFF.md` o `WAYFINDER.md`. Il primo push reale **sostituisce la preview** con
> `dev`, **senza il fix dell'olio di Manu** (`7904f4a` su `main`/`NP-01`, in
> conflitto su `index.html`). **Prima di pushare su `dev` (o di far pushare altri)
> decidere cosa deve andare online.** Per lavorare senza pubblicare usa un branch
> diverso da `dev` (es. `NP-01`): i push su altri branch non fanno partire nulla.
> I frammenti sotto che dicono "manca solo il secret" o "il job di deploy è rosso"
> sono superati.

**Stato (16:40)**: il workflow è **già su `dev`** (commit `3a266f8`) e ha già girato
una volta: **test verdi su GitHub**, job di deploy **rosso come previsto** perché
il secret `ORCHESTRATOR_DISPATCH_TOKEN` non è ancora configurato (messaggio chiaro,
**nessun deploy partito**, Hermes intatto: la preview è ancora servita). Lato
Orchestrator è tutto pushato e provato con tre dry-run. **Manca solo il secret.**
Finché manca, ogni push su `dev` darà il job di deploy rosso (innocuo). **Quando
ci sarà, ogni push su `dev` distribuirà**, anche i commit di sola documentazione.

**Obiettivo**: un push di qualsiasi collaboratore su `dev` fa girare i test qui e,
**solo se passano**, distribuisce su `https://nutriprobasta.jirachibot.eu` lo
**SHA esatto** che li ha superati. Finché il secret non c'è, vale ancora il deploy a
comando descritto in "Come si pubblica una modifica".

**ATTENZIONE — `dev` e `main` sono divergenti e confliggono su `index.html`.**
Manu ha pushato `7904f4a` *"fix oil valorization"* su `main` e su `NP-01` (non è in
`dev`); `dev` ha la lista della spesa (non è in `main`). Una simulazione di merge dà
*CONFLICT (content) in index.html*. **Il primo autodeploy servirà `dev`, cioè la
stessa app della preview ma SENZA il fix dell'olio di Manu.** Prima di attivare il
secret conviene riunire le due linee (con Manu): non è automatizzabile.

**Cartella condivisa tra sessioni**: due chat sullo stesso working tree si
committano a vicenda i file non tracciati (il commit `3a266f8` ha incluso questo
workflow, lasciato non tracciato da un'altra sessione). Per lavorare in parallelo usa
un worktree per sessione: `git worktree add ../NutriPro-<nome> -b <branch>`.

**Cosa c'è in questo repo**: `.github/workflows/nutripro-ci-deploy.yml`
(incluso nel commit richiesto dal PO il 2026-10-05). Due job: `test` (ubuntu-latest) e `deploy`, che
**non distribuisce direttamente**: chiede al workflow `deploy-nutripro.yml` del
repo `Thegoldendice/JirachiBotOrchestrator` di distribuire quello SHA su Hermes,
con un token limitato salvato come secret. Il deploy vero, il lock, il guard
sull'ordine dei commit e il rollback vivono nell'Orchestrator: **leggi la sezione
"2026-10-05, autodeploy NutriPro da dev" del suo `HANDOFF.md`** per funzionamento
completo, verifiche, rollback e rischi. Qui solo ciò che serve a chi sviluppa.

**Cosa testa la CI e cosa NO — importante per chi tocca il parser**:

| Test | In CI | Come lanciarlo |
|---|---|---|
| `tests/shopping-list.test.cjs` (20 test, motore e parser) | sì | `node --test tests/shopping-list.test.cjs` |
| `tests/shopping-export.e2e.cjs` (browser, CSP di produzione) | sì | `node --test tests/shopping-export.e2e.cjs` con `PLAYWRIGHT_MODULE` |
| `tests/reference-pdf.e2e.cjs` (PDF di riferimento **privato**) | **NO** | solo in locale, con `REFERENCE_PDF` e `PDFJS_ASSET_DIR` |

**La CI copre 21 test su 22. Il test sul PDF reale NON fa da cancello al deploy**:
richiede un documento che non sta nel repo e lancia un errore all'avvio se manca.
**Prima di pushare modifiche al parser PDF, lancialo in locale.**

**Cosa deve configurare il proprietario del repo (`M4nu0w2`, serve essere admin)**
— il PO ha solo permesso `push`:
1. Ricevere in modo sicuro (mai in chiaro in chat/issue/email) dal PO un
   fine-grained PAT limitato al repo `JirachiBotOrchestrator` con il solo permesso
   *Actions: Read and write* (creazione e scadenza descritte nell'HANDOFF
   dell'Orchestrator).
2. Settings → Environments → **New environment** `nutripro-deploy` → *Deployment
   branches*: **Selected branches → `dev`** → secret **`ORCHESTRATOR_DISPATCH_TOKEN`**
   con il valore del token.
3. Actions abilitate sul repo. Facoltativo: proteggere `dev` (PR/review).

**Senza il secret** i test passano e il job `deploy` **fallisce con un messaggio
che lo dice**, senza distribuire nulla: non rompe niente. Il token scade (consigliati
90 giorni): a scadenza il deploy si ferma con un errore esplicito e va rigenerato.

**Cosa viene servito (whitelist)**: solo asset web (`html css js webmanifest png
jpg jpeg gif svg ico webp woff2`). **`HANDOFF.md`, `WAYFINDER.md`, `CONTEXT.md`,
`.wayfinder/`, `tests/`, `.github/`, `package*.json`, ogni `.md/.cjs/.pdf/.txt` e
ogni dotfile NON vengono mai serviti**, anche se stanno nel repo. Un file nuovo di
tipo non in elenco (es. un `.json` di dati) **non** arriva online: se serve,
va aggiunta l'estensione al Dockerfile nell'Orchestrator (`services/nutripro/Dockerfile`).

**Dove vedere cosa gira**: `https://nutriprobasta.jirachibot.eu/deploy-version.txt`
contiene lo SHA in produzione (è lo stesso del commit su `dev`).

**Rollback** (dettagli e SHA completi nell'HANDOFF dell'Orchestrator):
`gh workflow run deploy-nutripro.yml --repo Thegoldendice/JirachiBotOrchestrator -f sha=<SHA completo> -f allow_older=true`.
Per fermare tutto subito il PO revoca il token (effetto immediato).

**La preview su Hermes** (sezione "Preview Hermes pre-commit") **verrà sostituita
dal primo autodeploy**. Nessuna regressione: l'`index.html` della preview è
identico a quello del commit `1252f93` a meno dei fine riga (CRLF nella copia di
lavoro su Windows, LF nel repo; normalizzati hanno lo stesso SHA256 `6c789d28…`).
Dopo il primo deploy lo script di rollback della preview rifiuta di girare: è atteso.

**Ordine di attivazione**: (1) ~~il PO committa e pusha i file dell'Orchestrator~~
**fatto** (`7da3ff1`); (2) ~~prova a secco sul runner vero~~ **fatta**, tre dry-run
con esito atteso; (3) **PAT consegnato a `M4nu0w2` e secret configurato — è l'UNICO
passo aperto**; (4) ~~push di questo workflow su `dev`~~ **fatto** (`3a266f8`, in
anticipo ma senza danni: senza secret non distribuisce nulla).

## Goal

Il PO vuole **lavorare sull'app NutriPro** (evolutive sue, non ancora
specificate) e vederla online su **https://nutriprobasta.jirachibot.eu**.
Servizio **temporaneo** ospitato sul network Jirachi, ma l'app è di un altro
progetto: è un prototipo/uso personale di `M4nu0w2`, non un prodotto Jirachi.

## Cos'è l'app

**Una Single Page Application in un solo `index.html`** (2443 righe, ~82 KB) più
`icon-512.png` (558 KB), 100% client-side:

1. L'utente carica il PDF del piano alimentare generato dal gestionale del professionista.
2. `pdf.js` (3.11.174, da cdnjs) lo legge **nel browser** e `parseDietPdf()`
   estrae pasti e dosi.
3. `convertQuantityEngine()` converte dosi in cucchiai/bicchieri/legumi secchi
   in grammi (o peso del cotto sgocciolato).
4. Il piano resta in `localStorage`; la schermata Home mostra giorni, pasti con
   spunte, barra di avanzamento, tracker dell'acqua e due calcolatrici
   (crudo/cotto, cucchiai).

Nessun backend, nessun dato lato server. Sono **dati sanitari dell'utente**, ma
restano nel suo browser: non introdurre mai una chiamata di rete che li invii
altrove senza chiederlo al PO.

### Mappa di `index.html` (righe indicative, controllale prima di fidarti)

| Righe | Contenuto |
|---|---|
| 1-28 | `<head>`: meta, manifest PWA come **data: URL**, icone, Google Fonts (Outfit), `<script src>` di pdf.js |
| 29-1050 | **`<style>`** unico, tutto il CSS |
| 1059-1300 | HTML: header, selettore giorni, `main` (pasti, acqua), overlay di upload (`#upload-overlay`, `#pdf-dropzone`), modale di caricamento, drawer con le calcolatrici (`#panel-crudocotto`, `#panel-cucchiai`) |
| 1303-2441 | **`<script>`** unico: logica |

Funzioni principali: `normalizeText`, `parseSpoonCount`, `convertQuantityEngine`
(conversioni, ~120 righe), `getSampleDiet` (piano di esempio incorporato),
`parseDietPdf` (~250 righe, il pezzo più delicato), `initAppState`,
`saveDietData`/`saveCheckedState`/`saveWaterState`, `renderDayTabs`,
`renderActiveDay`, `toggleItemCheck`, `renderWaterTracker`, `handlePdfFile`,
`setupCalculatorLogic`.

Chiavi `localStorage`: `diet_plan_data`, `diet_checked_items`,
`diet_water_tracker`. **Cambiare il formato di `diet_plan_data` rompe i piani già
salvati degli utenti**: se serve, scrivi una migrazione e non cambiare il
formato in silenzio.

## Lista della spesa — modifiche locali del 2026-10-04

È stata aggiunta in `index.html` la funzione **Esporta lista della spesa**:
giorni selezionabili (settimana intera come default), anteprima, copia, condivisione
testuale quando supportata dal dispositivo e download `.txt`.

`buildShoppingList()` somma alimenti con nome uguale e unità compatibili, esclude
titoli di ricette con sottoingredienti e mantiene le alternative su una sola riga
con le rispettive quantità. Non inventa sostituzioni o ingredienti mancanti.
`parseFoodChoices()` e il parser PDF conservano alternative esplicite inline o
introdotte da «oppure», «o», «in alternativa» e «Alt:».

Validato anche il PDF reale fornito dal PO: le alternative sono nelle appendici,
collegate ai pasti dai codici della colonna `Alt.`. Il parser ora conserva
`alternativeCode`, legge le tabelle **Alternative alimentari** e mantiene le
ricette come gruppi completi di ingredienti (`recipeIngredients`). Le equivalenze
della tabella **Unità di misura** sono conservate in `metadata.unitMeasures` e
prevalgono sui coefficienti generici. Rimane la conversione preesistente dei
legumi in peso cotto sgocciolato con fattore 2,5.

Corretti problemi emersi col PDF reale: l’olio «extra vergine» era scambiato per
un’intestazione di pasto; `½ bicchiere` era convertito come un bicchiere intero;
i pasti aggiuntivi finivano nella lista come alimenti; i grammi di legumi secchi
venivano trattati come un numero di cucchiai. Ora gli alimenti e le quantità sono
conservati, le intestazioni devono corrispondere all’intera riga e le frazioni
Unicode vengono riconosciute.

Il formato salvato è esteso con `items[].alternatives` (array di alimenti) e
`items[].isRecipe`; i piani precedenti restano leggibili. La proprietà legacy
`alt` viene letta e non viene più eliminata all’avvio. Le alternative cancellate
da importazioni precedenti non possono essere recuperate senza ricaricare il PDF.

L’export produce testo con una voce per riga. **Non crea automaticamente checkbox
native**: in Note occorre applicare Checklist alle righe; in Keep occorre attivare
le caselle nella nota. Integrazione con le app native non verificata su telefono.
Il test del PDF reale verifica il collegamento di tutti gli alimenti con codice
`Alt.`, il caso vitello 300 g / coscia di pollo 240 g, le ricette complete e
quantità settimanali quali olio 156 g, fiocchi d’avena 60 g e pane 550 g.

22 test passati: `tests/shopping-list.test.cjs`, `tests/shopping-export.e2e.cjs`
e `tests/reference-pdf.e2e.cjs`; comandi nel README. Browser test con CSP; l’ultimo
usa il worker reale di pdf.js e il PDF privato esterno al repo, senza inviarlo
alle CDN. Il PDF e le estrazioni di lavoro non sono nel repository. Nessun commit, push o
deploy effettuato per questa funzione: la verifica online precedente non la include.

## Preview Hermes pre-commit — 2026-10-04

Su richiesta esplicita del PO è stato creato il branch locale `dev` e pubblicato
il working tree non committato su https://nutriprobasta.jirachibot.eu.
Nessun commit o push. L'eccezione al deploy via workflow è limitata a questa
preview: il workflow esistente legge solo `origin/main` e non può distribuire
modifiche locali senza commit.

È stato sostituito atomicamente solo `index.html` nel container esistente,
senza build/restart, sotto lo stesso `flock` host-wide e con marker dashboard
NutriPro. Clone upstream Hermes e immagine Docker sono rimasti intatti.
Il PDF privato, i test e i documenti non sono stati caricati. La preview persiste
al semplice restart; viene persa alla ricreazione del container o al normale
redeploy del workflow, che ripubblica la baseline di `main`.

- SHA256 index locale/remoto/pubblico: `29f9ffeca9c92c32b3f274721e39ce4229eba8a01ffa821495f731cd6fda197e`.
- Staging e backup: `/home/hermes/.jirachi-deploy/previews/NutriPro-29f9ffeca9c9-1791145966`.
- Backup originale: `before-index.html`; script di rollback: `rollback.sh`.
- Ripristino, solo su richiesta PO:
  `ssh hermes bash /home/hermes/.jirachi-deploy/previews/NutriPro-29f9ffeca9c9-1791145966/rollback.sh`.
  Lo script prende lock e marker e rifiuta il ripristino se container/hash sono cambiati.
- Smoke remoto: container healthy, proxy e URL pubblico, hash identico, CSP,
  icona e nessuna esposizione Git/README. Chromium pubblico: esempio, apertura
  export, alternative, nessun overflow mobile, zero errori JavaScript/CSP.
- Per testare le alternative con piani precedentemente salvati, ricaricare il PDF.

## Raccolta evolutive Wayfinder — 2026-10-04

Il PO ha chiesto di iniziare a segnare nuove evolutive, senza implementarle:
login Google e archivio personale persistente dei piani (un’entità per PDF,
catalogazione temporale, CRUD e menu); chatbot Gemini 3.7 Flash dentro l’app per
domande sul proprio piano e sulla nutrizione in generale.

Mappa canonica locale: [NutriPro — archivio personale e assistente del piano](WAYFINDER.md).
Ticket e dipendenze in `.wayfinder/issues/`, convenzioni in `.wayfinder/TRACKER.md`,
termini condivisi in `CONTEXT.md`. Tutti esclusi localmente dal Git upstream,
come questo HANDOFF. Nessuna issue esterna, codice, credenziale o deploy aggiunto.
Il PO ha chiarito canale in-app e ambito anche nutrizionale generale: ticket
risolto nella mappa. Restano aperti archivio, contesto delle risposte, persistenza,
dati condivisi e gestione della credenziale API.
Gemini 3.7 Flash risulta nel catalogo ufficiale, ma accesso API, costi, quote e
modalità di gestione dei dati vanno valutati prima dell’attivazione.

## Current Progress

- **Clonato** in questa cartella (`main`, albero pulito, ultimo commit
  `bc7d147` del 2026-10-04, 5 commit totali). Remote `origin` =
  `https://github.com/M4nu0w2/M4nu0w2.github.io.git` (repo **pubblico**).
- **Online e verificato da fuori** il 2026-10-04: `https://nutriprobasta.jirachibot.eu`
  risponde 200 con l'app (titolo, pdf.js, icona), CSP e HSTS presenti, `.git` e
  README non esposti.
- **Come gira in produzione**: su `hermes` (mini-PC con Docker) il container
  `nutripro-frontend-1` (nginx:alpine, 32 MB di RAM, 0.25 CPU) serve una copia
  del repo; il reverse proxy dell'Orchestrator lo espone sul sottodominio; il
  tunnel Cloudflare è configurato (DNS + ingress fatti dal PO a mano).
- **Il clone su hermes** è `/home/hermes/NutriPro`, aggiornato solo con
  `git merge --ff-only`, mai toccato a mano.
- Questa cartella è tra le directory autorizzate dell'Orchestrator
  (`.claude/settings.json`) e in `JirachiBot.code-workspace`: già committato e
  pushato (`3e23a20`).

## Come si pubblica una modifica

1. Modifichi qui e **provi in locale** (vedi sotto).
2. Il PO decide se/quando committare e pushare su `M4nu0w2/M4nu0w2.github.io`
   (serve il permesso di scrittura).
3. **Finché l'autodeploy non è attivo (sezione "Autodeploy da dev"), il deploy NON
   parte da solo al push.** Va lanciato a comando:
   ```
   gh workflow run deploy-nutripro.yml --repo Thegoldendice/JirachiBotOrchestrator
   ```
   Il workflow clona/aggiorna `/home/hermes/NutriPro`, ricostruisce l'immagine
   (una `COPY` di pochi file), aspetta il container `healthy`, poi verifica
   attraverso il proxy: 200 sulla home, `pdf.js` presente nel body, icona 200,
   `.git` e README **non** esposti, CSP presente. Se un check fallisce il run è
   rosso e il log dice quale.
4. Dopo un deploy verde, controlla comunque `https://nutriprobasta.jirachibot.eu`
   da fuori.

Lo stesso workflow si lancia anche dal bottone "Run workflow" nella tab Actions
del repo `Thegoldendice/JirachiBotOrchestrator`.

### Provare in locale

È un file statico: basta un server qualsiasi (`npx serve .`, oppure aprire
`index.html`). **Attenzione**: aprire il file da `file://` salta la CSP di
produzione, quindi *non* dimostra che funzioni online. Per provare con la CSP
vera vedi sotto.

## La CSP: il vincolo che ti morde

Il proxy applica una Content-Security-Policy dedicata
(`nginx/snippets/csp-nutripro.conf` nel repo Orchestrator). **Qualunque risorsa o
origine nuova che l'app carica da fuori va aggiunta lì**, altrimenti in
produzione si rompe in silenzio mentre in locale funziona. Oggi ammette:

- script: `'self'`, `'unsafe-inline'` (l'app ha ~700 righe di JS inline), `https://cdnjs.cloudflare.com`
- stili: `'self'`, `'unsafe-inline'`, `https://fonts.googleapis.com`
- font: `https://fonts.gstatic.com`
- worker: `blob:` e cdnjs (pdf.js avvolge il suo worker cross-origin in un `blob:`)
- connessioni: `'self'` e cdnjs
- immagini: `'self'`, `data:`, `blob:`; manifest: `data:`

Quindi: **un nuovo CDN, un nuovo font, una `fetch()` verso un'API, un iframe, un
`new Worker()` di altro tipo = tocca anche la CSP** (nell'Orchestrator, non qui).

### Come l'ho provata (ripetibile)

Playwright è installato nel repo ShinyList
(`C:\Users\thego\Desktop\JIRACHI\JirachiShinyList\jirachi-shinylist\node_modules\playwright`,
Chromium già scaricato). Ricetta: un piccolo server Node che serve questa cartella
aggiungendo l'header `Content-Security-Policy` copiato da `csp-nutripro.conf`;
`chromium.launch()`; ascolta `console` (messaggi con "content security policy"),
`pageerror` e `requestfailed`; apri la pagina con `waitUntil: "networkidle"`.
Per provare il **worker di pdf.js** — il pezzo che una CSP sbagliata rompe in
silenzio — passa a `pdfjsLib.getDocument({data})` un PDF minimo scritto a mano
(una pagina con "CIAO NUTRI") e controlla che il testo venga estratto.
**Fai sempre la controprova**: con una CSP stretta (`script-src 'self'`) l'app deve
rompersi; se non si rompe, il test non discrimina.
Il font Outfit risulta `unloaded` finché non serve: forza
`document.fonts.load("600 16px Outfit")` e conta i `loaded` (i sottoinsiemi
`unicode-range` cirillico ecc. restano `unloaded` per design).

## What Worked

- **Leggere prima l'app, poi scrivere la CSP**: l'app è un file unico con script,
  stile e handler inline e dipendenze da cdnjs e Google Fonts. Riusare la CSP
  stretta di PixelPets (l'altro servizio temporaneo) l'avrebbe fatta morire.
- **Provare la CSP in un browser reale con controprova** (vedi sopra).
- **Controllare il contenuto e non il codice HTTP** per `.git`/README: il
  fallback SPA risponde 200 con l'index a *qualsiasi* path, quindi un controllo
  sullo status passerebbe anche con `.git` esposto. Il workflow cerca `[core]` e
  il testo del README nel body.
- **Nessun auto-deploy dal repo upstream**: servirebbe un token con permessi
  sull'Orchestrator dentro un repo non nostro. Meglio un comando.

## What Didn't Work / Limiti noti (non risolti, non nostri)

- **Il service worker dell'app non funziona.** Viene registrato da un URL `blob:`
  (`navigator.serviceWorker.register(URL.createObjectURL(blob))`, righe ~2430-2440),
  che i browser rifiutano; il `.catch(() => {})` nasconde l'errore. Risultato:
  **nessuna cache offline reale**, nonostante il README prometta una PWA. Se il
  PO la vuole davvero offline, serve un `sw.js` come file separato servito dalla
  stessa origin (e `worker-src 'self'` nella CSP) — **è un'evolutiva da proporre
  al PO, non un fix da fare in silenzio**.
- **Privacy non coerente col README.** Il README dichiara "100% offline, nessun
  dato online", ma ogni visitatore contatta **Google** (font) e **cdnjs**
  (pdf.js): il suo IP arriva a terzi. Non è un leak del contenuto del PDF, ma
  per un'app di dati sanitari conta. Rimedio possibile: self-hosting di pdf.js e
  del font Outfit nella stessa origin (e CSP più stretta). Da proporre al PO,
  non da fare senza che lo chieda.
- **Il manifest PWA è un `data:` URL** dentro il `<link>`: funziona su Chrome ma è
  fragile (alcuni browser lo ignorano) e impedisce un'installazione "vera".
- **`script-src 'unsafe-inline'` è necessario** per come è fatta l'app: un hash
  non è praticabile perché cambia a ogni modifica di `index.html` e l'app si
  romperebbe in silenzio. Se si spezza il JS in file `.js` separati si può
  stringere la CSP (decisione del PO).
- Un primo tentativo di CSP (quella stretta di PixelPets) è stato scartato
  **prima** di andare in produzione perché l'app non partiva (niente pdf.js,
  niente script inline, niente font).
- Il Dockerfile copiava tutto il clone nell'immagine, togliendo solo `.git` e i
  `.md` **in radice**: con `.wayfinder/` e `tests/` ora nel repo, i file
  `.wayfinder/*.md` sarebbero stati **serviti pubblicamente**. **Sostituito il
  2026-10-05 da una whitelist** (vedi "Autodeploy da dev"), provata sull'host
  reale con un contesto ostile; **non ancora in produzione** (modifica
  dell'Orchestrator non committata). Finché non è applicata, il container in
  produzione serve ancora la copia di prima.

## Next Steps

1. **Chiedi al PO cosa vuole cambiare nell'app.** Le evolutive non sono ancora
   state specificate: non iniziare a modificare `index.html` di tua iniziativa.
2. **Verifica i permessi di scrittura** sul repo prima di promettere un push
   (comando sopra). Se non ci sono, le strade sono un fork + PR oppure chiedere
   l'accesso a `M4nu0w2`.
3. **Attivare l'autodeploy** (sezione "Autodeploy da dev"): serve l'ok del PO a
   committare/pushare, il token consegnato a `M4nu0w2` e il secret configurato.
   Il **primo deploy applicherà anche la whitelist del Dockerfile** (il container
   in produzione serve ancora la preview e l'immagine vecchia). Dopo, verifica
   con `ssh hermes docker exec nutripro-frontend-1 find /usr/share/nginx/html
   -type f` che non ci sia nessun `.md`, `tests/` o `.wayfinder/`.
   (Il Dockerfile precedente con `rm -f *.md`, commit `3e23a20`, è superato.)
4. Se la modifica introduce una nuova origine esterna: aggiorna prima
   `csp-nutripro.conf` (Orchestrator), provala nel browser con controprova, poi
   deploya.
5. Quando NutriPro non serve più: rimozione descritta nella sezione "NutriPro"
   dell'`HANDOFF.md` dell'Orchestrator (container, server block, CSP, workflow,
   clone su hermes, DNS e ingress).

## Riferimenti rapidi

| Cosa | Dove |
|---|---|
| App online | https://nutriprobasta.jirachibot.eu |
| Repo upstream | https://github.com/M4nu0w2/M4nu0w2.github.io (pubblico) |
| Infrastruttura | `C:\Users\thego\Desktop\JIRACHI\JirachiBotOrchestrator` → `services/nutripro/`, `nginx/snippets/csp-nutripro.conf`, `nginx/nginx.conf` (server block), `.github/workflows/deploy-nutripro.yml` |
| Contesto di rete e regole | `...\JirachiBotOrchestrator\HANDOFF.md` (sezione "Regole assolute" in cima) |
| Stato dei deploy in corso | https://dashboard.jirachibot.eu (compare "NutriPro" mentre deploya) |


### Raccolta evolutive: sostituzioni rapide è 2026-10-04

Aggiunto alla mappa locale WAYFINDER.md il requisito della bacchetta magica
accanto a ogni elemento del pasto: 2-3 alternative con peso adattato, calorie e
macro quasi identici, per sostituzioni occasionali in extremis. Ticket aperto:
[Definire equivalenza nutrizionale delle sostituzioni rapide](.wayfinder/issues/WF-006-sostituzioni.md).
Tolleranze, fonte nutrizionale, crudo/cotto e applicazione al piano/lista della
spesa ancora da concordare. Nessuna implementazione o modifica del deploy.


## Pubblicazione branch dev - 2026-10-04

Il PO ha richiesto il push completo su dev, handoff incluso. Il commit comprende
codice, test, README, mappa Wayfinder, glossario e ticket. I 22 test sono passati.
Alla verifica preliminare GitHub indica viewerPermission READ: il push potrebbe
essere negato. La preview Hermes resta quella gia distribuita; questo push non
autorizza un nuovo deploy. PDF personali e credenziali restano fuori dal repository.

### Raccolta evolutive: settaggi — 2026-10-05

Creato il ticket locale
[Definire pagina settaggi e tracking opzionali](.wayfinder/issues/WF-007-settaggi.md).
Richiesti interruttori per tracking acqua e olio. Proposti, senza approvazione,
promemoria, unità preferite, visibilità del riepilogo nutrizionale e preferenze
per le sostituzioni. Nessuna implementazione. Commit precedente `1252f93`
presente su `dev`; push negato con 403, il PO sta chiedendo accesso in scrittura.


### Commit e push richiesti dal PO - 2026-10-05

Verificato accesso WRITE. Inclusi workflow CI/deploy, ticket settaggi e aggiornamenti
della mappa e di questo handoff. I 21 test previsti in CI passano anche in locale.
Il workflow parte al push su dev; il deploy richiede ORCHESTRATOR_DISPATCH_TOKEN
nell'environment nutripro-deploy. La configurazione del secret non viene
verificata da questo commit.
