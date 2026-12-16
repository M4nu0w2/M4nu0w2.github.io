---
id: WF-015
title: Implementare il calendario aderenza
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: manu
assignment: manu
assignment_mode: flexible
blocked_by: [WF-014, WF-042]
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

## PO answers - 2026-12-15

Risposte di Manu (PO) in sessione:
- Solo piano attivo; niente piani inattivi nel calendario.
- Giorno senza alcuna spunta: «nessun dato», cella neutra, non 0%.

## Progress note - 2026-12-15

Verificato nel codice: il tracking locale è ancora per giorno della settimana
(`plan.checked[day]`, `plan.water[day]`, `plan.oil[day]` in
`src/lib/planStore.mjs` e `src/App.jsx`), non per data. Decisione WF-014 presa,
ma la sua implementazione locale è in
[Tracking per data reale, locale e server](WF-042-tracking-data-reale-server.md),
ancora aperto. Senza quei dati il calendario non può mostrare percentuali per
giorno di calendario. Implementazione non iniziata; serve decidere l'ordine con il PO.

## Resolution comment

2026-12-15 — implementato localmente, non verificato su smartphone né in produzione.
Pagina `/adherence` («Aderenza»): calendario mensile navigabile del piano attivo,
percentuale per giorno calcolata con lo stesso conteggio della pagina Oggi
(`dayProgress`, sottovoci incluse), «–» per i giorni senza spunte. Dati per data
reale da [Tracking per data reale, locale e server](WF-042-tracking-data-reale-server.md);
le vecchie spunte per giorno della settimana non compaiono. Su mobile la voce
sta fuori dalla barra in basso (già a cinque colonne) e si apre dal pulsante
«Aderenza e serie» in Oggi. Aggiunta la rotta `/adherence` alle rotte servite
dal server. Test: `tests/adherence.test.cjs`, `tests/adherence.e2e.cjs`;
`npm test` 117/117, `npm run test:browser` 25/25.
