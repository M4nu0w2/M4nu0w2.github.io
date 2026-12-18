---
id: WF-015
title: Implementare il calendario aderenza
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: null
assignment: manu
assignment_mode: flexible
blocked_by: [WF-014]
---

# Implementare il calendario aderenza

## Requirement comment

2026-10-10 — richiesta in sessione (Manu): vista mensile con la percentuale di
alimenti spuntati per giorno, per il **piano attivo**. Valutare se mostrare
anche i **piani inattivi** in sola lettura.

Bloccato da [Definire come conservare le date reali del tracking](WF-014-date-tracking.md):
oggi le spunte non hanno data reale.

## Open questions for PO

- Mostrare anche i piani inattivi in sola lettura? Se sì, come distinguere i
  giorni registrati su piani diversi nello stesso mese.
- Giorni senza alcuna spunta: 0% oppure "nessun dato"?

Non implementare prima che le risposte del PO siano annotate qui.

## PO answers - 2026-12-07

- Solo il piano attivo nel calendario; i piani inattivi non compaiono (niente
  ambiguità su quale piano abbia prodotto una spunta in un dato giorno).
- Giorni senza alcuna spunta: 0%, come qualunque altro giorno — nessuno stato
  "nessun dato" separato, coerente col contatore "Progressi del giorno" in Oggi.

## Implementation comment - 2026-12-08

- Nuova voce di navigazione "Calendario" (`/calendar`), vista mensile per il
  solo piano attivo: griglia lun→dom con le settimane necessarie a coprire il
  mese, giorno corrente evidenziato, percentuale per giorno (0% genuino se il
  giorno ha un menu ma nessuna spunta, "—" se quel giorno della settimana non
  ha affatto un menu nel piano — non la stessa cosa di uno 0%, come da risposta
  del PO). Navigazione mese precedente/successivo.
- `complianceForDate(plan, isoDate)` nuovo in
  [tracking.mjs](../../src/lib/tracking.mjs): stessa regola del contatore
  "Progressi del giorno" in Oggi (`isCountedItem`, sottovoci di ricetta
  comprese) — menu letto per giorno della settimana di quella data
  (`weekdayOf`), spunte lette per la data reale (`plan.checked[isoDate]`),
  riusando la base di WF-042.
- Calcolo solo locale da `diet_plan_archive:<sub>`, nessuna chiamata di rete.
  Rotta protetta dal login (aggiunta a `APP_ROUTES` in
  [app.cjs](../../server/app.cjs)); CSS dedicato in
  [styles.css](../../src/styles.css) per restare leggibile su mobile senza
  scroll orizzontale (bottom-nav passata da 5 a 6 voci).
- Test: unit su `complianceForDate` (due lunedì diversi non si mescolano,
  giorno senza menu → `null`); e2e che la percentuale del giorno corrente nel
  calendario coincide con "Progressi del giorno" in Oggi, navigazione mese
  andata/ritorno, nessuno scroll orizzontale su mobile; rotta `/app/calendar`
  aggiunta al test di protezione generico.
- `npm test` 108/108, `npm run test:browser` 24/24.

## Vincoli

- Calcolo solo in locale da `diet_plan_archive:<sub>`; nessuna chiamata di rete.
- La percentuale usa le voci del menu del giorno del piano corrispondente,
  come il contatore "Progressi del giorno" in "Oggi" (sottovoci di ricetta
  comprese).

## Acceptance criteria

- Vista mensile navigabile, con percentuale per giorno coerente con i progressi
  della pagina "Oggi" per la stessa data.
- Leggibile su mobile senza scroll orizzontale; rotta protetta dal login.
- Storico non datato gestito come deciso nel ticket delle date.
- `npm test` e `npm run test:browser` verdi, con test sul calcolo per data.
- Ogni push su `dev` fa deploy automatico: l'ultimo commit di un push che
  contiene codice non deve avere `[skip ci]`.

## Progress note - 2026-11-14

Conferma la dipendenza da
[Definire come conservare le date reali del tracking](WF-014-date-tracking.md),
non ancora risolta. Con la dashboard nutrizionista esiste ora anche una
versione server-side dello stesso problema: vedi
[Tracking per data reale anche sul server](WF-042-tracking-data-reale-server.md)
e, per una vista di andamento nel dettaglio paziente che riuserebbe le
stesse regole di questo ticket,
[Andamento compliance e idratazione nel dettaglio paziente](WF-043-andamento-compliance-dettaglio.md).
Nessuna decisione presa qui: restano aperte le stesse domande per il PO già
annotate sopra.
