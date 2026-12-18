---
id: WF-MAP-001
title: NutriPro — archivio personale e assistente del piano
labels: [wayfinder:map]
status: open
assignee: null
created: 2026-10-04
---

# NutriPro — archivio personale e assistente del piano

## Destination

Definire una specifica condivisa per login Google, archivio personale dei piani
alimentari e chatbot Gemini dentro l’app, per domande sul piano e sulla nutrizione
in generale, e sostituzioni rapide degli ingredienti con quantità adattate a calorie
e macronutrienti quasi equivalenti, più una pagina settaggi per funzioni e tracking
opzionali. La mappa raccoglie
decisioni prima dell’implementazione; potrà essere ampliata con le prossime idee del PO.
Ampliata il 2026-10-10 con calendario aderenza, streak e badge, lista della spesa
come checklist e per reparto, app installabile.

## Notes

- 2026-11-15 — richiesta del PO: assegnare a Claudio tutte le decisioni
  aperte (ticket `grilling`), da sbrigare quando ha tempo. Elenco,
  raggruppamento per bloccanti e provenienza in
  [HANDOFF.md](HANDOFF.md), non qui.

- 2026-11-14 — analisi della dashboard nutrizionista appena implementata:
  nuovi ticket WF-036…WF-049 nel tracker
  [.wayfinder/issues/](.wayfinder/issues/). Dettagli, fatti verificati e
  domande aperte per il PO nei singoli ticket, non qui.

- Richiesta del 2026-10-10 (Manu, in sessione): ticket di implementazione per
  settaggi, obiettivo acqua, sostituzioni rapide, calendario aderenza, streak e
  badge, lista della spesa (checklist e reparti) e app installabile, più un
  ticket di decisione sulle date reali del tracking. Tutti richiesti per `manu`
  in modalità `flexible`. Le domande aperte per il PO stanno in ciascun ticket;
  l'implementazione attende le risposte annotate lì.

- Richiesta del PO del 2026-10-06: implementare ora la login Google reale e
  rendere la home accessibile soltanto dopo login. Supera il limite di sola
  raccolta per questa funzionalità; archivio e chatbot restano da specificare.

- Richiesta del PO del 2026-10-04: iniziare a segnare evolutive, non implementarle.
- Obiettivi acquisiti: autenticazione Google e piani persistenti, uno per PDF,
  catalogati nel tempo con CRUD e menu dedicato; chatbot per domande sul piano e
  sulla nutrizione in generale con
  Gemini 3.7 Flash, per cui serve una credenziale API.
- Il PO ha precisato che il chatbot è disponibile dentro NutriPro; rimane da
  concordare come sceglie il piano di riferimento, nel ticket
  [Definire contesto delle risposte del chatbot](.wayfinder/issues/WF-002-assistente.md).
- Nuovo requisito del PO: bacchetta magica accanto a ogni elemento del pasto,
  con 2-3 sostituti e rispettive quantità, calorie e macro quasi identici.
  Serve per sostituzioni occasionali in extremis, mantenendo il risultato
  nutrizionale del piano come obiettivo; equivalenza e tolleranze definite in
  [Definire equivalenza nutrizionale delle sostituzioni rapide](.wayfinder/issues/WF-006-sostituzioni.md).
- Stato di partenza: app client-side, un solo piano in localStorage, nessun
  backend. La preview della lista della spesa è online; branch locale `dev`,
  commit locale `1252f93`, push bloccato per permessi di scrittura al 2026-10-04.
  Questa mappa non cambia codice o deploy.
- Requisito del 2026-10-05: pagina settaggi con attivazione facoltativa del
  tracking acqua e olio; ulteriori opzioni sono proposte da valutare.
- Modello richiesto presente nel catalogo ufficiale come `gemini-3.7-flash`,
  verificato il 2026-10-04: [documentazione Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.7-flash).
  Disponibilità nel progetto API, credenziale, quote e costi restano da verificare
  prima di configurare l’integrazione. Login Google e accesso API Gemini sono
  esigenze separate.
- Nessuna credenziale acquisita, nessuna richiesta inviata a Gemini e nessun
  dato del piano trasferito per questa attività di pianificazione.
- Skill: `wayfinder`; `grilling` per decisioni del PO; `domain-modeling` per
  [glossario](CONTEXT.md); `research` quando serviranno indagini documentali.
- Requisito del PO del 2026-10-06: i ticket possono essere assegnati a Manu o
  Claudio, anche in modo vincolante su richiesta esplicita. I campi `assignment`
  e `assignment_mode` seguono le regole del tracker; `assignee` registra chi
  lavora effettivamente il ticket. Nessun ticket è stato assegnato d'ufficio.
- Tracker locale: [.wayfinder/TRACKER.md](.wayfinder/TRACKER.md). Non è stato
  configurato un tracker esterno; nessuna issue pubblica creata. Per configurarne
  uno si può usare `/setup-matt-pocock-skills`.
- Il PO ha autorizzato il push completo su `dev`, inclusi handoff, mappa, ticket
  e glossario, il 2026-10-04. Non inserire PDF personali o segreti nei ticket.

## Decisions so far

- [Obiettivo acqua](.wayfinder/issues/WF-012-obiettivo-acqua.md): l'obiettivo giornaliero viene dal piano quando il PDF lo indica, altrimenti 2,4 L; nessun obiettivo personale del paziente. Implementato.

- [Modello di ricavo](.wayfinder/issues/WF-032-modello-di-ricavo.md): piani mensili e annuali configurabili, tagli professionali e beta pubblica gratuita; implementazione in WF-054.

- [Template di dieta](.wayfinder/issues/WF-047-template-dieta-riutilizzabili.md): modelli generici, assegnati come copie indipendenti; implementazione in WF-053.

- [Editor del piano](.wayfinder/issues/WF-045-editor-piano-app.md): modifica diretta con nuova versione e storico conservato; implementazione in WF-052.

- [Implementare il calendario aderenza](.wayfinder/issues/WF-015-calendario-aderenza.md) e [streak e badge](.wayfinder/issues/WF-016-streak-badge.md): pagina «Aderenza» per il piano attivo, 100% degli alimenti per giorno rispettato, giorno senza dati = nessun dato e interrompe la serie, fiamma che cresce con la serie; implementato localmente (117/117 unitari, 25/25 browser), non verificato su dispositivo.

- [Checklist della spesa](.wayfinder/issues/WF-017-spesa-checklist.md) e [reparti](.wayfinder/issues/WF-018-spesa-reparti.md): lista per reparto in app ed export, salvata come checklist nel piano (una per piano, aggiornabile conservando le spunte); implementato localmente.

- [Ridurre il peso di icon-512.png](.wayfinder/issues/WF-041-peso-icon-512.md): PNG reale da 52 KB; [WF-019](.wayfinder/issues/WF-019-pwa-installabile.md) implementato, resta da verificare l'installazione su dispositivo.

- [Database alimentare per macro e micronutrienti](.wayfinder/issues/WF-046-database-alimentare-ricerca.md): ricerca chiusa, nessuna adozione; BDA (IEO) la più adatta ma uso commerciale solo con autorizzazione scritta, USDA CC0, Open Food Facts ODbL; da verificare importo BDA e CREA ([documento](docs/research/database-alimentare.md)).

- [Tracking per data reale](.wayfinder/issues/WF-014-date-tracking.md): spunte, acqua e olio separati per data italiana, in locale e sul server.

- [Tipi di pasto](.wayfinder/issues/WF-023-tipi-di-pasto-enum.md): quattro tipi (Colazione, Spuntino, Pranzo, Cena), nessun «altro»; nomi sconosciuti scartati con avviso; più spuntini restano separati, con nome calcolato dalla posizione (mattutino, pomeridiano, serale, numerati se più di uno); «arco della giornata» è un blocco di indicazioni, non un pasto; id salvati invariati; nome del PDF per Colazione, Pranzo, Cena; ordine del PDF; elenco unico anche per Gemini. Implementazione: WF-051.

- [Archivio e gestione dei piani](.wayfinder/issues/WF-001-archivio.md): nuovo
  piano conserva il precedente inattivo; sostituzione con doppia conferma;
  un solo piano attivo, con tracking distinto per piano.

- [Definire canale e ambito del chatbot](.wayfinder/issues/WF-005-canale-ambito.md):
  chatbot nell’app, con domande sul proprio piano e sulla nutrizione generale.

- [Definire contesto delle risposte del chatbot](.wayfinder/issues/WF-002-assistente.md):
  piano attivo di default, cambiabile in chat; invio solo con interruttore per
  conversazione, spento di default; fonte citata; prescrizioni mai modificate.

- [Definire equivalenza nutrizionale delle sostituzioni rapide](.wayfinder/issues/WF-006-sostituzioni.md):
  solo alimenti del piano con stesso ruolo nel pasto; stime Gemini per 100 g,
  calorie ±5%, macro ±5 g/15%; sola consultazione.

- [Definire pagina settaggi e tracking opzionali](.wayfinder/issues/WF-007-settaggi.md):
  settaggi globali per account; acqua attiva, olio spento, unità preferite; olio
  come quantità effettiva sulla voce del pasto; disattivare nasconde, storico conservato.

- [Definire l'architettura di un backend leggero e robusto](.wayfinder/issues/WF-024-architettura-backend.md): nessun framework (77 MB di RAM su 128; Fastify aggiungerebbe 41 pacchetti), moduli profondi solo con un seam vero; decisioni delegate al PO il 2026-10-31.
- [Definire osservabilità e stato condiviso del backend](.wayfinder/issues/WF-027-osservabilita-stato.md): log JSON su stdout senza dati personali (implementato), stato in memoria con vincolo di una sola istanza; allarmi non ancora implementati.

- [Verificare lo stato di node:sqlite e le alternative leggere](.wayfinder/issues/WF-025-ricerca-sqlite-alternative.md): `node:sqlite` è release candidate su Node 26 (sperimentale su 22); per la waitlist basta, per dati sanitari e più istanze si valuta PostgreSQL; repository allineato a Node 26.

- [Implementare pagina settaggi e tracking opzionali](.wayfinder/issues/WF-011-settaggi-implementazione.md): implementato localmente (51/51 test); acqua on, olio off, unità PDF, `/settings` protetta; da committare e verificare su prod.

- [Mantenere l'accesso fra aperture dell'app e deploy](.wayfinder/issues/WF-020-sessione-persistente.md): sessione 90 giorni con cookie firmato HMAC-SHA256; implementato localmente (53/53 test); manca `SESSION_SECRET` in `auth.env` su Hermes, poi commit e verifica su prod.

- [Eseguire il backup del volume della waitlist su Hermes](.wayfinder/issues/WF-028-backup-volume-waitlist.md): volume NutriPro incluso nel restic notturno (02:00, SSD esterno, cifrato) con copia SQLite consistente; ripristino provato su DB di test, volume reale ancora vuoto; offsite rimandato a WF-026/WF-030.

- [Definire la conservazione sul server dei dati dei pazienti](.wayfinder/issues/WF-030-conservazione-dati-lato-server.md): dati non sanitari (rischio annotato, verifica con WF-034); si conservano piano + storico + spunte/acqua/olio, non il PDF; visibili a paziente e suo nutrizionista; nutrizionista titolare, NutriPro responsabile; Hermes con backup restic, solo HTTPS; cancellazione su richiesta + export JSON; nessuna migrazione dal locale; offline con sync.

- [Definire persistenza e dati condivisi con l'assistente](.wayfinder/issues/WF-003-dati.md): a Gemini solo pasti, alimenti e quantità del piano di riferimento (con interruttore per conversazione), mai identità, né alternative/ricette/spunte/metadati PDF; conversazioni non conservate.
- [Importare il piano minimizzando i dati alla fonte](.wayfinder/issues/WF-035-anonimizzazione-rizzo-pii.md): controllo dimensione, compressione e lettura nel browser; anteprima e salvataggio dei soli campi necessari.

- [Definire gestione della credenziale Gemini e limiti d'uso](.wayfinder/issues/WF-004-credenziali.md): chiave di progetto solo backend; limiti attuali (5/min, 30/giorno/account, 120/giorno globali); nessuna spesa ammessa, il tetto gratuito non va raggiunto; Gemini spento in produzione finché WF-010 non è verificato; da controllare quote gratuite e compatibilità coi termini SEE.

- [Definire persistenza server, migrazioni e backup](.wayfinder/issues/WF-026-persistenza-migrazioni-backup.md): resta SQLite; migrazioni in transazione, se falliscono il server non parte; backup restic giornaliero (WF-028); waitlist conservata 12 mesi con cancellazione su richiesta; le iscrizioni arrivano per email SMTP (implementato). Candidatura e approvazione del nutrizionista da dashboard admin: WF-050, da fare in seguito.

- Sei ticket `implementation` emersi dall'analisi del 2026-11-14 sulla
  dashboard nutrizionista, implementati il 2026-11-16 (100/100 `npm test`,
  22/22 `npm run test:browser`, non ancora pushati):
  [Scomporre NutritionistPage](.wayfinder/issues/WF-049-scomporre-nutritionist-page.md)
  (refactor, nessun cambio di comportamento),
  [Fuso orario del giorno server](.wayfinder/issues/WF-037-fuso-orario-giorno-server.md)
  (Europe/Rome indipendente dal fuso del container),
  [Compliance dei piatti composti](.wayfinder/issues/WF-036-compliance-piatti-composti.md)
  (solo le sottovoci contano, decisione del PO in sessione),
  [Accessibilità della dashboard](.wayfinder/issues/WF-040-accessibilita-dashboard-nutrizionista.md)
  (tab giorno `tablist`/`tab`, estesi anche al `DayPicker` lato paziente su
  conferma del PO; focus del form; `aria-valuetext` della compliance),
  [Dettaglio nutrizionista completo](.wayfinder/issues/WF-038-dettaglio-nutrizionista-completo.md)
  (alternative, conversioni, avvisi di import, olio in sola lettura) e
  [Ricerca e filtri della lista pazienti](.wayfinder/issues/WF-039-lista-pazienti-ricerca-filtri.md)
  (ricerca, filtri, scorciatoie, refresh su `visibilitychange`).

Le altre raccomandazioni nei ticket non sono decisioni approvate.

## Not yet specified

- Esperienza del menu archivio, ricerca dei piani e gestione di errori e duplicati.
- Passaggio dai dati attuali in localStorage all’archivio personale e comportamento
  della consultazione offline quando l’utente non è collegato.
- Architettura concreta, servizio di persistenza, deploy e operatività futura
  dell’app autenticata: dipendono dal perimetro dei dati concordato.
- Conversazioni nel tempo e collegamento ai pasti e alle alternative.
- Gestione delle preferenze personali e dei vincoli alimentari nelle
  sostituzioni rapide.
- Promemoria facoltativi per acqua e pasti e riepilogo di calorie e macro nei
  settaggi, non ancora approvati.
- Eventuali altre evolutive che il PO aggiungerà alla raccolta iniziale.
- Integrazione con wearable e app di fitness.
- Suggerimento di varianti di ricetta con AI in base a intolleranze.
- Export PDF del riepilogo a fine ciclo.
- Scheda anamnesi strutturata con intolleranze e allergie.

## Out of scope

- Implementare, attivare login o Gemini, creare credenziali, committare o distribuire
  nuove funzionalità in questa sessione di raccolta.

Eccezione autorizzata il 2026-10-06: preparare login Google e protezione della
home, compresa l'infrastruttura necessaria; l'attivazione richiede configurazione
OAuth e verifica reale. La richiesta non chiude le decisioni aperte sull'archivio.

## React e storico - 2026-10-06

Il PO richiede il refactor completo del frontend in React e una pagina moderna
per i piani precedenti. Implementati `/plans` con ricerca/filtri e `/plans/:id`
in sola lettura; consultare non modifica il piano attivo. WF-009 completato.
Login, parser PDF, conversioni e archivio per account conservati.
Codice locale su dev; pubblicazione non eseguita.
