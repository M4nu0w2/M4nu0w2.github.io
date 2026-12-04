---
id: WF-054
title: Implementare piani e abbonamenti parametrizzabili
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: open
assignee: null
assignment: null
assignment_mode: flexible
blocked_by: []
---

# Implementare piani e abbonamenti parametrizzabili

## Requirement comment - 2026-12-04

Decisioni del PO in [WF-032](WF-032-modello-di-ricavo.md): piani per pazienti
e nutrizionisti con periodicit? mensile e annuale, prezzi e parametri configurabili
e relazioni persistenti con gli utenti. Beta pubblica e gratuita, prezzi iniziali
0 ?, senza data di fine decisa. Prezzi futuri e limiti AI da definire in seguito.

Tagli iniziali dei professionisti per pazienti collegati attivi: Bronzo 0?50,
Argento 51?200, Oro 201?500, Platino oltre 500. Le soglie sono configurabili.
Il limite raggiunto impedisce nuove associazioni senza rimuovere quelle esistenti.

## Acceptance criteria

- Modello persistente e migrazione per piani, periodicit?, prezzi, parametri e
  abbonamenti associati agli utenti; configurazione distinta per tipo di utente.
- Supporto mensile e annuale per entrambi e tagli professionali configurabili;
  conteggio e verifica sul server dei pazienti collegati attivi.
- Beta pubblica gratuita senza scadenza prefissata, con prezzi iniziali a 0 ?;
  nessun addebito automatico. Non inventare limiti AI o prezzi successivi.
- Rispettare le regole WF-032 su premium, collegamento, scadenza e conservazione
  dei dati; coordinare gestione e storico amministrativo con WF-050.
- Verificare migrazione, configurazione, soglie, accesso gratuito e transizioni.

## Out of scope

- Attivazione commerciale, integrazione di pagamento e definizione dei prezzi
  futuri, dei limiti AI e degli aspetti fiscali.
