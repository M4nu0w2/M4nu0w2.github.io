---
id: WF-012
title: Rendere configurabile l'obiettivo dell'acqua
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: null
assignment: manu
assignment_mode: flexible
blocked_by: [WF-011]
---

# Rendere configurabile l'obiettivo dell'acqua

## Requirement comment

2026-10-10 — richiesta in sessione (Manu). Oggi il tracker in "Oggi" è fisso:
12 bicchieri da 200 ml, 2,4 L. Nei **settaggi account**: obiettivo giornaliero
in litri e misura del bicchiere; il tracker ricalcola il numero di bicchieri.
Dipende dalla pagina creata in
[Implementare pagina settaggi e tracking opzionali](WF-011-settaggi-implementazione.md).

## Open questions for PO

- **Conflitto con una decisione chiusa.** In
  [Definire pagina settaggi e tracking opzionali](WF-007-settaggi.md) il PO ha
  deciso: obiettivo dal piano se il PDF lo indica, altrimenti 2,4 L, nessun
  obiettivo personale. Questa richiesta lo supera? Se sì, quale valore prevale
  quando il PDF indica un obiettivo: quello personale o quello del piano?
- Limiti ammessi per obiettivo e misura del bicchiere (minimo, massimo, passo).

Non implementare prima che le risposte del PO siano annotate qui.

## Vincoli

- Lo storico acqua oggi salva il numero di bicchieri per giorno del piano
  (`water[day]`, massimo 12). Cambiare la misura del bicchiere non deve
  reinterpretare in silenzio lo storico: decidere in implementazione se salvare
  ml oppure bicchieri insieme alla misura usata, con migrazione compatibile.
- Dati per `sub` in `diet_plan_archive:<sub>`, revisione dell'archivio
  rispettata, nessuna nuova chiamata di rete.

## Acceptance criteria

- Obiettivo e misura modificabili dai settaggi; "Oggi" mostra bicchieri e litri
  coerenti, anche quando l'obiettivo non è multiplo della misura.
- Lo storico già salvato si legge senza errori e mantiene i litri registrati.
- Con il tracking acqua spento anche questi controlli sono nascosti.
- `npm test` e `npm run test:browser` verdi, con test sulla conversione e sulla
  compatibilità dello storico.
- Ogni push su `dev` fa deploy automatico: l'ultimo commit di un push che
  contiene codice non deve avere `[skip ci]`.

## Resolution comment - 2026-12-06

Risposte del PO alle domande sopra, raccolte in sessione: l'obiettivo-dal-piano
(WF-007) non era mai stato implementato, l'acqua era sempre fissa a 2,4 L/12
bicchieri indipendentemente dal PDF. Il PO ha scelto di superare la richiesta
originale (settaggio personale nei settaggi account): l'obiettivo deve venire
**dal piano** quando il nutrizionista lo indica nel PDF (voce "Acqua" già
presente nel formato attuale, nel blocco "Arco della giornata"), restando a
2,4 L di default quando il PDF non la indica. Default configurabile dal
nutrizionista via dashboard ed eventuali promemoria restano fuori scopo: non
esiste ancora un editor/dashboard dove il nutrizionista imposterebbe quel
default (dipende da WF-052/WF-050), e il PO stesso non ha deciso se e come
collegare le notifiche. Nessun obiettivo personale del paziente.

## Implementation comment - 2026-12-06

- Nuova funzione pura `waterGoalMl(day)` in
  [tracking.mjs](../../src/lib/tracking.mjs): cerca nel giorno un item il cui
  nome contiene "acqua" e legge la quantità già normalizzata dal parser
  (ml o litri); ritorna `null` se assente o non riconosciuta.
- [App.jsx](../../src/App.jsx): il widget acqua usa
  `waterGoalMl(plan.data.days[day]) ?? 2400` come obiettivo del giorno; la
  misura del bicchiere resta fissa a 200 ml (non è stata rese configurabile,
  fuori scopo). Il numero di bicchieri della griglia, il clamp e il testo dei
  litri derivano dall'obiettivo invece del valore fisso 12/2,4.
- Nessuna migrazione: `water[day]` continua a salvare solo il conteggio di
  bicchieri da 200 ml; cambia solo quanti bicchieri compongono l'obiettivo
  del giorno, non la loro misura. Storico esistente resta valido.
- Test: nuovo caso in `tests/settings.test.cjs` per `waterGoalMl` (bicchieri
  già convertiti, litri, ml, formati non riconosciuti, giorno assente); nuovo
  test e2e in `tests/plans.e2e.cjs` che cambia a mano l'obiettivo di un piano
  importato e verifica che la griglia, il badge e il blocco del pulsante "+"
  seguano il nuovo valore.
- Verifiche: `npm test` 101/101, `npm run test:browser` 23/23.
- Non fatto (deferred, serve un ticket a parte quando esisteranno
  editor/dashboard del nutrizionista): default configurabile per i pazienti
  senza indicazione nel PDF, notifiche promemoria acqua.

## PO verification - 2026-12-06

Testato a mano dal PO con un piano reale su un solo giorno (lunedì, 8
bicchieri nel PDF): lunedì mostra 1,6 L, gli altri giorni (senza voce Acqua
nel PDF) mostrano il fallback 2,4 L. Confermato comportamento voluto: il
calcolo è **per giorno**, non settimanale/unico — quando un piano avrà la
voce Acqua su ogni giorno, ciascuno userà il proprio valore.
