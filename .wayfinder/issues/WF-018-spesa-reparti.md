---
id: WF-018
title: Raggruppare la lista della spesa per reparto
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: closed
assignee: manu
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

## Progress note - 2026-11-14

Stesso fatto verificato annotato in
[Usare la lista della spesa come checklist in app](WF-017-spesa-checklist.md):
la lista della spesa esiste solo lato paziente, il nutrizionista non la
vede. Da tenere presente coordinando le modifiche ai due ticket.

## Resolution comment

2026-12-15 — implementato localmente, non verificato in produzione.
`src/lib/shopping.mjs`: mappa di parole chiave locale, reparti nell'ordine deciso
(Frutta e verdura, Carne e pesce, Latticini e uova, Dispensa, Alternative, Altro),
«Altro» come ripiego. Voce con alternative di reparti diversi va in «Alternative»,
dello stesso reparto resta lì. Lista in app, checklist ed export `.txt` raggruppati
nello stesso ordine (intestazioni in maiuscolo). `buildShoppingList` invariata
(test esistenti verdi). Limite noto: parole chiave a corrispondenza d'inizio parola,
non un dizionario completo; i nomi non riconosciuti finiscono in Altro.
