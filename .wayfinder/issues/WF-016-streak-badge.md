---
id: WF-016
title: Implementare streak e badge di aderenza
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: manu
assignment: manu
assignment_mode: flexible
blocked_by: [WF-015]
---

# Implementare streak e badge di aderenza

## Requirement comment

2026-10-10 — richiesta in sessione (Manu): giorni consecutivi con piano
rispettato e pochi badge semplici, calcolati in locale. Usa i dati per data di
[Implementare il calendario aderenza](WF-015-calendario-aderenza.md).

## Open questions for PO

- Soglia di "giorno rispettato": percentuale minima di alimenti spuntati
  (es. 100% o 80%), e se contano acqua e olio quando il tracking è attivo.
- Un giorno senza dati interrompe la streak?
- La streak segue solo il **piano attivo** o prosegue cambiando piano?
- Elenco dei badge e relative condizioni (es. prima settimana, 7 o 30 giorni).

Non implementare prima che le risposte del PO siano annotate qui.

## Vincoli

- Calcolo solo locale dai dati in `diet_plan_archive:<sub>`; nessuna chiamata
  di rete, nessuna condivisione esterna dei risultati.
- Badge derivati dai dati, senza stato duplicato che possa divergere.

## Acceptance criteria

- Streak corrente e migliore visibili; badge ottenuti e mancanti.
- Risultati identici ricaricando la pagina o aprendo un'altra scheda.
- `npm test` e `npm run test:browser` verdi, con test sui casi limite della
  soglia e dei giorni mancanti.
- Ogni push su `dev` fa deploy automatico: l'ultimo commit di un push che
  contiene codice non deve avere `[skip ci]`.

## Progress note - 2026-11-14

Conferma la dipendenza da
[Implementare il calendario aderenza](WF-015-calendario-aderenza.md), a sua
volta bloccato da
[Definire come conservare le date reali del tracking](WF-014-date-tracking.md).
Rimando a
[Andamento compliance e idratazione nel dettaglio paziente](WF-043-andamento-compliance-dettaglio.md),
che nella vista nutrizionista riuserà le stesse regole di aderenza decise
qui, non una definizione propria. Nessuna decisione presa su questo ticket.

## PO answers - 2026-12-15

Risposte di Manu (PO) in sessione:
- Giorno rispettato: 100% degli alimenti; acqua e olio non contano.
- Un giorno senza dati interrompe la serie (oggi, finché non finisce, no).
- Solo piano attivo.
- Badge: uno solo, graduale: una fiamma gialla che cresce con la serie.
  Le soglie non sono state fissate dal PO: proposta del prodotto, modificabile
  in `FLAME_LEVELS` ([adherence.mjs](../../src/lib/adherence.mjs)): Scintilla 1,
  Fiammella 3, Fuoco 7, Falò 14, Rogo 30, Inferno 100 giorni.

## Resolution comment

2026-12-15 — implementato localmente, non verificato su smartphone né in produzione.
Serie corrente e migliore e livelli della fiamma nella pagina «Aderenza»,
tutto derivato da `plan.checked[data]`, senza stato duplicato; il livello
«ottenuto» segue la serie migliore. Test sui casi limite (giorno parziale,
buco, oggi aperto, chiavi legacy) in `tests/adherence.test.cjs`.
