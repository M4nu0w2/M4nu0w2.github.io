---
id: WF-032
title: Definire il modello di ricavo e i due piani a pagamento
parent: WF-MAP-001
labels: [wayfinder:grilling]
status: closed
assignee: null
assignment: claudio
assignment_mode: flexible
blocked_by: []
---

# Definire il modello di ricavo e i due piani a pagamento

## Assignment comment

2026-11-15 — il PO (Manu) ha chiesto di assegnare a Claudio tutte le
decisioni aperte (ticket `grilling`) del tracker, da sbrigare quando ha
tempo. Modalità `flexible`: chiunque può comunque lavorarci.

## Question

Che cosa compra il nutrizionista, che cosa compra il paziente individuale, a quale
prezzo e con quali limiti, e come si evita che le due offerte si facciano
concorrenza?

Richiesta del PO (2026-10-18): il prodotto deve essere pagato **sia dal
nutrizionista con un piano ad hoc, sia dal paziente individuale con un piano ad
hoc**. I dettagli sono da decidere.

## Contesto

- Oggi tutto è gratuito e senza piani; la landing raccoglie candidati tester.
- Dall'analisi dei concorrenti: i gestionali per professionisti (ad esempio
  Nutrium) vendono per professionista al mese, i tracker consumer per
  abbonamento annuale al paziente. I prezzi trovati sono di terze parti e non
  verificati: vanno controllati sui siti ufficiali prima di decidere.
- Il costo per noi cresce con l'uso dell'assistente Gemini, con i dati sul server
  e con il supporto.

## PO answers - 2026-12-02

- Il nutrizionista paga un piano dedicato. Il cliente collegato non paga per
  l'uso base, ma può pagare per le funzioni premium.
- Il backoffice deve consentire la registrazione manuale dei pagamenti; il
  perimetro di gestione utenze è raccolto in WF-050.

## Decisioni delegate - 2026-12-02

- Piano nutrizionista: prezzo fisso mensile con limite di pazienti. Prezzo e
  limite restano da definire sulla base di costi e feedback.
- Il piano è intestato al singolo professionista. Il paziente individuale ha
  un livello gratuito e può acquistare funzioni premium; fra queste, le liste
  della spesa illimitate già decise in WF-017.
- Se un paziente premium si collega a un nutrizionista conserva il proprio
  piano premium. Il collegamento non genera un secondo addebito al paziente.
- Se il piano del nutrizionista termina, il paziente conserva l'accesso al
  proprio account e ai propri dati; la gestione professionale viene sospesa.
- Durante la beta i tester usano il prodotto gratuitamente. La durata della
  beta, i prezzi e i limiti dell'assistente restano da definire con i dati reali.
- La registrazione manuale del pagamento conserva una traccia amministrativa;
  l'attivazione, la scadenza e l'eventuale rinnovo del piano sono gestiti
  esplicitamente dall'amministratore, senza assumere un pagamento automatico.
- Alla scadenza del premium il paziente torna al livello gratuito senza
  cancellare i dati; l'accesso alle funzioni premium è sospeso fino al rinnovo.
  Le liste aggiuntive restano conservate, accessibili nuovamente al rinnovo.
- Il limite del piano professionale riguarda i pazienti collegati attivi;
  raggiunto il limite non si possono aggiungere altri pazienti finché non si
  libera un posto o cambia il piano. I pazienti esistenti non vengono rimossi.

## Decisioni aperte per il PO

Non sono decisioni prese.

1. **Piano nutrizionista**: unità di prezzo (a studio, a professionista, a
   paziente attivo), soglie, cosa include (pazienti collegati, report, marchio
   dello studio, assistente), prova gratuita.
2. **Piano paziente individuale**: gratuito con limiti o solo a pagamento; cosa
   include (piani multipli, assistente, sincronizzazione, esportazioni).
3. **Paziente che arriva da un nutrizionista**: paga lui, paga lo studio o è
   incluso nel piano dello studio? E se il nutrizionista smette di pagare?
4. **Coerenza**: chi ha il piano individuale e poi si collega a un nutrizionista.
5. **Pagamenti**: fornitore, fatturazione elettronica, IVA, gestione di rimborsi
   e disdette. Serve un commercialista.
6. **Fase beta**: gratuito per i tester con una data di fine dichiarata?
7. **Limiti d'uso** dell'assistente per piano, coerenti con i costi di Gemini.

## Acceptance criteria del ticket

- Tabella dei due piani con prezzo ipotizzato, contenuto e limiti.
- Regole sul collegamento nutrizionista-paziente e sulla cessazione.
- Elenco delle verifiche di prezzo da fare sui concorrenti.

## Dependencies

- Dipende in parte da [Definire la conservazione sul server dei dati dei pazienti](WF-030-conservazione-dati-lato-server.md)
  (cosa il nutrizionista può vedere) e da
  [Scegliere il nome del prodotto](WF-031-nome-del-prodotto.md) per la pagina prezzi.
- I numeri veri arrivano da
  [Raccogliere campioni di PDF e feedback dai nutrizionisti tester](WF-033-feedback-nutrizionisti-tester.md).

## Out of scope

- Implementare i pagamenti.

## Resolution comment - 2026-12-04

Decisione del PO: abbonamenti mensili e annuali sia per i pazienti sia per i
nutrizionisti. I piani professionali hanno tagli parametrizzabili per pazienti
collegati attivi: Bronzo fino a 50, Argento da 51 a 200, Oro da 201 a 500,
Platino oltre 500. Prezzi, soglie e parametri dei piani per entrambi i tipi di
utente devono essere configurabili e collegati ai rispettivi utenti nel database.

La beta ? pubblica e gratuita fino a nuova decisione: prezzi iniziali 0 ?;
non ? stata fissata una data di fine. I prezzi successivi e gli eventuali limiti
dell'assistente sono rinviati, non determinati. Le regole precedenti sul
collegamento, sulla cessazione e sulla gestione manuale restano valide.

Implementazione e modello persistente: [WF-054](WF-054-piani-abbonamenti-parametrizzabili.md).
Le verifiche commerciali e fiscali e le condizioni dei pagamenti a pagamento
andranno definite prima dell'attivazione commerciale.
