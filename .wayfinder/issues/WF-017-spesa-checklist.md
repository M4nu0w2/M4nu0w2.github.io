---
id: WF-017
title: Usare la lista della spesa come checklist in app
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: manu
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

## Resolution comment

2026-12-15 — implementato localmente, non verificato su smartphone né in produzione.
Dalla finestra di esportazione, «Apri come checklist» salva la lista in
`plan.shopping` (campo distinto dalle spunte dei pasti; gli archivi senza il
campo restano validi; scrittura solo sul piano attivo con `saveShopping`).
Una lista per piano; una spunta vale per l'intera voce con le alternative; la
lista è un'istantanea che non cambia col piano finché si usa «Aggiorna lista dal
piano», anche con altri giorni: le spunte delle voci rimaste uguali restano, le
nuove partono senza spunta. «Azzera spunte» per riutilizzarla. Aprire o chiudere
l'esportazione non scrive nulla. Copia, condivisione e `.txt` invariati. Il piano
sostituito con PDF riparte senza lista. Test: `tests/shopping-departments.test.cjs`,
`tests/shopping-checklist.e2e.cjs`.
