---
id: WF-017
title: Usare la lista della spesa come checklist in app
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: null
assignment: manu
assignment_mode: flexible
blocked_by: []
---

# Usare la lista della spesa come checklist in app

## Requirement comment

2026-10-10 — richiesta in sessione (Manu): oltre a copia, condivisione e `.txt`,
la lista si apre come checklist spuntabile mentre si fa la spesa, salvata per
piano. Ogni **voce della lista della spesa** mantiene insieme le sue
**alternative alimentari** con le rispettive quantità.

Coordinarsi con [Raggruppare la lista della spesa per reparto](WF-018-spesa-reparti.md),
che modifica la stessa vista.

## Open questions for PO

- Durata della checklist: una sola lista per piano, che si azzera generandone
  una nuova, oppure più liste conservate?
- Spuntare una voce con alternative vale per l'intera voce o per la singola
  alternativa acquistata?

Non implementare prima che le risposte del PO siano annotate qui.

## Vincoli

- Stato della checklist nel piano in `diet_plan_archive:<sub>`; oggi
  `saveTracking` accetta solo `checked` e `water`, quindi serve un campo
  esplicito, distinto dalle spunte dei pasti e compatibile con gli archivi
  esistenti.
- Revisione dell'archivio rispettata per modifiche da altre schede.
- Nessuna nuova chiamata di rete; la condivisione resta quella già presente,
  avviata dall'utente.

## PO answers - 2026-12-01

- Versione gratuita: una sola lista per piano; non si può crearne un'altra.
  Per riutilizzarla si azzerano le spunte.
- In una futura versione a pagamento: liste illimitate per piano.
- Una spunta riguarda l'intera voce, comprese le alternative.
- La lista rimane invariata se il piano cambia, finché l'utente sceglie di
  aggiornarla. L'utente può anche cambiare i giorni inclusi nella stessa lista.
- Aggiornando il piano o i giorni della lista si conservano le spunte delle
  voci rimaste uguali; le nuove voci partono senza spunta.

## Acceptance criteria

- Dalla finestra di esportazione si apre la checklist per i giorni scelti.
- Spunte della spesa salvate per piano, indipendenti dalle spunte dei pasti.
- Copia, condivisione e `.txt` continuano a funzionare come oggi.
- Usabile su mobile; sopravvive alla ricarica della pagina.
- `npm test` e `npm run test:browser` verdi.
- Ogni push su `dev` fa deploy automatico: l'ultimo commit di un push che
  contiene codice non deve avere `[skip ci]`.

## Implementation comment - 2026-12-06

- `buildShoppingList` in [dietEngine.mjs](../../src/lib/dietEngine.mjs) manteneva
  internamente una chiave di raggruppamento (nome+unità) per sommare le
  quantità, ma la scartava restituendo solo stringhe. Estratta in una funzione
  privata condivisa `groupShopping`; nuovo `buildShoppingItems(data, days)`
  restituisce `{key, text}[]` con quella stessa chiave esposta — stabile anche
  cambiando i giorni scelti (la quantità cambia, l'identità della voce no).
  `buildShoppingList` resta identica, zero impatto sui suoi test esistenti.
- Nuovo campo per piano `shopping: { days, checked }`, aggiunto alla whitelist
  di `saveTracking` in [planStore.mjs](../../src/lib/planStore.mjs). Nessuna
  chiamata di rete: il campo non è per-giorno, il sync verso il server si
  salta da solo (richiede un `day`, qui assente).
- [App.jsx](../../src/App.jsx): il modale "Esporta lista della spesa" ora
  mostra anche la checklist spuntabile (riuso della classe `.food-row`, stesso
  stile delle righe pasto), con un pulsante "Svuota spunte" per riusare la
  lista. Selezione giorni e spunte si salvano a ogni tocco e si ricaricano
  alla riapertura/ricarica pagina. Copia/condividi/scarica `.txt` invariati.
- Test: nuovo caso in `tests/shopping-list.test.cjs` (chiave stabile cambiando
  giorni), nuovo in `tests/plans.test.cjs` (default `shopping: null`,
  `saveTracking('shopping', …)`); `tests/shopping-export.e2e.cjs` riscritto
  per la persistenza (prima asseriva il contrario, cioè che il localStorage
  non cambiasse mai aprendo/usando l'export — ora cambia by design) e per i
  due gruppi di checkbox distinti (giorni vs voci).
- Verifiche: `npm test` 103/103, `npm run test:browser` 23/23.

## Progress note - 2026-11-14

Fatto verificato il 2026-11-14: con la dashboard nutrizionista
([src/components/NutritionistPage.jsx](../../src/components/NutritionistPage.jsx))
la lista della spesa (`buildShoppingList`,
[src/lib/dietEngine.mjs](../../src/lib/dietEngine.mjs)) esiste solo lato
paziente (componente `Shopping` in [src/App.jsx](../../src/App.jsx)); il
nutrizionista non ha alcuna vista sulla lista della spesa dei propri
pazienti. Non è una decisione, solo un fatto da tenere presente
nell'implementazione di questo ticket e di
[Raggruppare la lista della spesa per reparto](WF-018-spesa-reparti.md).
