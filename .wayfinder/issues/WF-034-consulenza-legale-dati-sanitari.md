---
id: WF-034
title: Ottenere una consulenza legale su dati sanitari e ruoli GDPR
parent: WF-MAP-001
labels: [wayfinder:task]
status: open
assignee: null
assignment: claudio
assignment_mode: flexible
blocked_by: []
---

# Ottenere una consulenza legale su dati sanitari e ruoli GDPR

## Assignment comment

2026-11-15 — il PO (Manu) ha chiesto di assegnare a Claudio tutte le
decisioni e i compiti aperti del tracker, da sbrigare quando ha tempo.
Modalità `flexible`: chiunque può comunque lavorarci. Nota: la checklist di
questo ticket indica "Scegliere il professionista" come incarico del PO
(punto 1) — l'assegnazione copre preparare la richiesta e raccogliere la
risposta (punti 2-3), non sostituisce quella scelta.

## Question

Quali obblighi legali scattano conservando i piani alimentari dei pazienti sul
server, e quali documenti vanno prodotti prima di aprire il servizio al pubblico?

Un agente non può rispondere a questo: serve un professionista abilitato (avvocato
o consulente privacy con esperienza in sanità e servizi digitali). Il ticket
prepara la richiesta e raccoglie la risposta.

## Perché ora

La direzione del PO è conservare tutto sul server
([Definire la conservazione sul server dei dati dei pazienti](WF-030-conservazione-dati-lato-server.md)).
La landing è già pubblica e raccoglie nome ed email di professionisti, con
«Titolare del trattamento», tempi di conservazione e diritti ancora segnaposto.

## Domande da portare al consulente

1. Ruoli: chi è titolare e chi responsabile, nei due casi (nutrizionista che
   adotta il servizio; paziente individuale). Contratto tra le parti.
2. Base giuridica per i dati di salute nei due casi; quando serve il consenso.
3. Valutazione d'impatto: obbligatoria? Chi la firma?
4. Fornitori: accordo con Google per l'assistente, trasferimenti fuori dall'UE,
   fornitore del server.
5. Hosting su un PC di casa: ammissibile? Requisiti minimi (cifratura, accessi,
   registro, backup, risposta a incidenti).
6. Servizio e qualifica: informazioni nutrizionali e un assistente automatico
   restano fuori dalla qualifica di dispositivo medico? Cosa scrivere.
7. Pagina privacy della waitlist: titolare, tempi di conservazione, diritti.
8. Accessibilità e informazioni obbligatorie per un servizio digitale ai
   consumatori (a cui possono applicarsi norme europee: da verificare).
9. Condizioni d'uso, rimborsi e disdette per i due piani.
10. Formazione e procedura in caso di violazione dei dati.
11. Messaggistica diretta nutrizionista-paziente: ruoli, base giuridica,
    conservazione e cancellazione, anche alla cessazione del rapporto, e
    contenuto consentito nelle eventuali notifiche esterne (WF-044).

## Checklist (HITL)

1. Scegliere il professionista (incarico del PO).
2. Inviare un riassunto del prodotto, dei dati trattati e delle domande sopra.
3. Annotare le risposte e i documenti richiesti nel ticket.

## Acceptance criteria

- Parere scritto sulle domande 1-7.
- Elenco dei documenti da produrre, con responsabile e scadenza.

## Out of scope

- Scrivere noi i documenti legali al posto del professionista.

## Progress note - 2026-11-14

Fatto verificato il 2026-11-14: la dashboard nutrizionista multi-tenant è
stata implementata e distribuita in produzione (vedi
[HANDOFF.md](../../HANDOFF.md)), con ruoli, pazienti e piani ora persistiti
sul server (`server/store.cjs`). Questo rende più urgente, non meno, il
parere richiesto qui: in particolare le domande 1 (ruoli tra NutriPro e
nutrizionista), 2 (base giuridica) e 5 (hosting su Hermes) sono ora
condizioni reali del prodotto in uso, non più ipotetiche.

Segnalo anche che
[Messaggi tra nutrizionista e paziente](WF-044-messaggi-nutrizionista-paziente.md)
è bloccato da questo ticket: se si procede con il parere legale, vale la
pena includere nella domanda 1 anche l'eventuale canale di messaggistica
diretta, per non dover tornare dal consulente due volte.
