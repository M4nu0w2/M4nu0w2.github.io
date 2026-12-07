---
id: WF-018
title: Raggruppare la lista della spesa per reparto
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: null
assignment: manu
assignment_mode: flexible
blocked_by: []
---

# Raggruppare la lista della spesa per reparto

## Requirement comment

2026-10-10 — richiesta in sessione (Manu): reparti come frutta e verdura, carne
e pesce, latticini, dispensa, altro; raggruppamento anche nell'export testuale.
Collegato a [Usare la lista della spesa come checklist in app](WF-017-spesa-checklist.md):
coordinare le modifiche alla stessa vista.

## Open questions for PO

- Metodo di assegnazione. Raccomandazione da approvare: mappa statica di parole
  chiave nel codice, con reparto "altro" di ripiego; nessun servizio esterno.
- Elenco definitivo dei reparti e loro ordine.
- Voce con alternative di reparti diversi (es. pollo oppure tofu): reparto della
  prima alternativa oppure "altro"?

Non implementare prima che le risposte del PO siano annotate qui.

## Vincoli

- Classificazione solo locale e deterministica; nessuna chiamata di rete, Gemini
  incluso, senza ok del PO.
- Le alternative restano raggruppate nella stessa voce, mai divise fra reparti.
- `buildShoppingList` in [dietEngine.mjs](../../src/lib/dietEngine.mjs) ha test
  esistenti: devono restare verdi.

## PO answers - 2026-12-01

- Classificazione locale tramite mappa di parole chiave; alimenti non
  riconosciuti nel reparto Altro.
- Reparti in ordine: Frutta e verdura, Carne e pesce, Latticini e uova,
  Dispensa, Alternative, Altro.
- Le voci con alternative appartenenti a reparti diversi vanno in un reparto
  dedicato «Alternative»; alternative dello stesso reparto restano insieme
  nel loro reparto.

## Acceptance criteria

- Lista in app ed export testuale divisi per reparto, nello stesso ordine.
- Alimenti non riconosciuti in "altro", mai persi.
- Test sulla classificazione dei nomi presenti nel piano di esempio.
- `npm test` e `npm run test:browser` verdi.
- Ogni push su `dev` fa deploy automatico: l'ultimo commit di un push che
  contiene codice non deve avere `[skip ci]`.

## Implementation comment - 2026-12-06

- Mappa statica di parole chiave in
  [dietEngine.mjs](../../src/lib/dietEngine.mjs) (`foodDepartment`,
  `SHOPPING_DEPARTMENTS`): Carne e pesce, Latticini e uova, Dispensa, Frutta
  e verdura in quest'ordine di priorità (il primo reparto il cui elenco di
  parole chiave trova una corrispondenza vince), poi Alternative e Altro mai
  assegnati per parola chiave. Ordine di visualizzazione come da risposta
  del PO: Frutta e verdura, Carne e pesce, Latticini e uova, Dispensa,
  Alternative, Altro.
- `buildShoppingItems` (già introdotta in WF-017) calcola il reparto per
  ogni voce raggruppata: se tutte le alternative di una voce hanno lo stesso
  reparto lo usa, altrimenti **Alternative**. `buildShoppingList` resta
  invariata, come richiesto dal vincolo del ticket (nessun impatto sui suoi
  18 test).
- [App.jsx](../../src/App.jsx): sia la checklist in app sia il testo
  esportato (copia/condividi/`.txt`) sono raggruppati per reparto nello
  stesso ordine, con intestazione di reparto.
- Test: nuovo caso che classifica ogni alimento del piano di esempio (46
  voci) e uno dedicato per il reparto Alternative con alimenti di reparti
  diversi; nuova verifica e2e che i reparti mostrati in app e nel testo
  esportato coincidono e sono nell'ordine giusto.
- **Nota d'ambiente per le prossime sessioni**: il server dei test e2e serve
  `dist/` (compilato da Vite), letto da file ad ogni richiesta — non c'è
  nessuna ricostruzione automatica legata a `npm run test:browser`. Un primo
  giro di test era risultato verde per errore: il bundle era ancora quello
  di prima di queste modifiche (timing di un'altra build in corso, non un
  watcher affidabile). **Eseguire sempre `npm run build` subito prima di
  `npm run test:browser`** quando si cambia codice React/dietEngine, non
  fidarsi di un'esecuzione verde senza averlo appena ricostruito a mano.
- Verifiche (dopo rebuild esplicito): `npm test` 105/105, `npm run
  test:browser` 23/23.

## Progress note - 2026-11-14

Stesso fatto verificato annotato in
[Usare la lista della spesa come checklist in app](WF-017-spesa-checklist.md):
la lista della spesa esiste solo lato paziente, il nutrizionista non la
vede. Da tenere presente coordinando le modifiche ai due ticket.
