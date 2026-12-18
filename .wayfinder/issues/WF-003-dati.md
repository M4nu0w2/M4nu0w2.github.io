---
id: WF-003
title: Definire persistenza e dati condivisi con l’assistente
parent: WF-MAP-001
labels: [wayfinder:grilling]
status: closed
assignee: claude
assignment: claudio
assignment_mode: flexible
blocked_by: [WF-001, WF-002, WF-030]
---

# Definire persistenza e dati condivisi con l’assistente

## Assignment comment

2026-11-15 — il PO (Manu) ha chiesto di assegnare a Claudio tutte le
decisioni aperte (ticket `grilling`) del tracker, da sbrigare quando ha
tempo. Modalità `flexible`: chiunque può comunque lavorarci.

## Question

Una volta definiti archivio e canale, quali dati vanno sincronizzati per utente,
quali sono conservati soltanto localmente e quali vengono inviati a Gemini?

Oggi il piano resta nel browser; login e archivio remoto cambierebbero quel
perimetro. Il PO ha chiesto un assistente collegato a Gemini, ma non ha ancora
specificato conservazione del documento originale, selezione del contesto,
esclusione di dati identificativi e conservazione delle conversazioni.

Raccomandazione iniziale: utilizzare solo il contesto necessario del piano
selezionato; tenere separate identità dell’utente e contenuto nutrizionale
quando l’identità non serve alla risposta. La scelta definitiva richiede il PO.

Da questa decisione dipendono la valutazione dell’architettura, la gestione degli
accessi e la verifica delle condizioni applicabili al servizio Gemini scelto.
Nessun invio di PDF o contenuti del piano è autorizzato da questo ticket aperto.

## Update from WF-002 - 2026-10-06

Sbloccato: [Definire contesto delle risposte del chatbot](WF-002-assistente.md)
ha deciso che il **piano di riferimento** (attivo di default, cambiabile in chat)
viene inviato solo con l'interruttore per conversazione acceso, spento di default,
insieme a giorno della settimana e ora locale. Resta da decidere qui quali campi
del piano di riferimento si inviano: pasti, quantità, alternative, ricette,
equivalenze delle unità, tracking e spunte, metadati del PDF come nome e date.

## Update from WF-006 - 2026-10-06

[Definire equivalenza nutrizionale delle sostituzioni rapide](WF-006-sostituzioni.md)
ha deciso che le stime Gemini per alimento (ruolo nel pasto, calorie e macro per
100 g) sono salvate con il piano e riusate. Includerle nel perimetro dei dati
persistenti. Per la bacchetta si inviano a Gemini solo nomi degli alimenti e
grammature, senza dati identificativi.

## Update from WF-007 - 2026-10-06

[Definire pagina settaggi e tracking opzionali](WF-007-settaggi.md) ha deciso
settaggi globali per account (interruttori acqua e olio, unità preferite) e
quantità effettive dell'olio registrate per voce del pasto, con storico
conservato alla disattivazione. Includere settaggi account e quantità effettive
nel perimetro: salvataggio locale o sincronizzato fra dispositivi.

## Update from the PO's change of direction - 2026-10-18

Il PO ha cambiato direzione: **il sistema conserverà tutto sul server**, non più
solo sul telefono dell'utente. La raccomandazione iniziale di questo ticket
(contesto minimo, identità separata) e la premessa «il piano resta nel browser»
vanno riesaminate. La conservazione sul server è ora decisa nel ticket
[Definire la conservazione sul server dei dati dei pazienti](WF-030-conservazione-dati-lato-server.md),
che blocca questo. Resta qui la domanda su quali campi vanno a Gemini.

## Resolution comment

2026-11-16 — risposte reali del PO (Manu/Claudio) in sessione di grilling,
dopo la chiusura di WF-001, WF-002 e [WF-030](WF-030-conservazione-dati-lato-server.md).

- **Persistenza (da WF-030):** sul server piano + storico + spunte, acqua, olio;
  si aggiungono le stime nutrizionali per alimento (WF-006) e i settaggi per
  account (WF-007). PDF originale non conservato.
- **Campi inviati a Gemini** (solo con l'interruttore per conversazione acceso,
  WF-002): **pasti, alimenti e quantità del piano di riferimento**, più giorno
  della settimana e ora locale (WF-002). **Non inviati:** alternative, ricette,
  equivalenze unità, spunte/acqua/olio, metadati del PDF.
- **Identità:** mai a Gemini. Nessun nome, email o nome del nutrizionista nel
  payload; solo contenuto nutrizionale.
- **Conversazioni:** non conservate. Cronologia solo in memoria della pagina,
  come oggi (20 messaggi, budget 24.000 caratteri).
- **Bacchetta delle sostituzioni (WF-006):** invariato, solo nomi degli alimenti
  e grammature.

Nota: i nomi nel contenuto del piano (PDF con nome del paziente) non sono
filtrati da questa decisione; filtro a monte in
[WF-035](WF-035-anonimizzazione-rizzo-pii.md) (Rizzo-PII), chiuso il
2026-11-26 — ma solo per il ripiego Gemini (WF-021): il flusso normale di
import resta nel browser, nessun filtro necessario lì.
Sblocca [WF-004](WF-004-credenziali.md) e [WF-026](WF-026-persistenza-migrazioni-backup.md).

