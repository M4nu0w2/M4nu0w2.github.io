---
id: WF-050
title: Candidatura del nutrizionista e dashboard amministrativa per approvazione e gestione utenze
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: open
assignee: null
assignment: null
assignment_mode: flexible
blocked_by: []
---

# Candidatura del nutrizionista e dashboard amministrativa per approvazione e gestione utenze

## Requirement comment

2026-11-16 — richiesta del PO (Manu/Claudio) durante la chiusura di
[WF-026](WF-026-persistenza-migrazioni-backup.md). Oggi il modulo della landing
manda solo una mail riepilogativa al progetto (`WAITLIST_NOTIFY_TO`) e salva la
riga in `waitlist.sqlite`. **In seguito** un nutrizionista potrà candidarsi, e
la candidatura sarà gestita da una **dashboard amministrativa** per approvarlo
e poi gestirne e monitorarne l'utenza. Non va fatto ora.

## Stato attuale (verificato)

- Modulo landing → `POST /api/waitlist`: nome, email, ruolo, numero pazienti,
  consenso. Tabella `waitlist` separata da `roles`; nessuno stato di
  approvazione.
- Ruoli (`roles`, `role_grants`) e `POST /api/admin/roles` esistono; «admin» è
  l'email in `ALLOWED_EMAILS` (lista vuota = tutti admin). Nessuna interfaccia:
  il primo nutrizionista si abilita a mano con una POST.
- Nessun elenco utenze né indicatori per l'amministratore.

## Scope update - 2026-12-02

Il PO richiede un backoffice avanzato per gestire tutti i tipi di utente,
con censimento, registrazione manuale dei pagamenti e possibilità di forzare
il reset della password. Definire le ulteriori funzioni tipiche di una gestione
utenze enterprise prima dell'implementazione, prevista in seguito con ponytail.
Le modalità concrete e i permessi restano da decidere.

## PO answers - 2026-12-02

- Accesso al backoffice riservato agli amministratori autorizzati dal progetto.
- L'admin può richiedere il reset della password al successivo accesso.
- L'admin vede account e stato dei pazienti, non i contenuti dei piani alimentari.
- Il PO autorizza a prendere le successive decisioni secondo le raccomandazioni
  dell'assistente per accelerare, segnalando le scelte che richiedono il PO.

## Decisioni delegate - 2026-12-02

- Il backoffice permette ricerca e filtri per ruolo e stato, vista dei dettagli
  amministrativi, sospensione e riattivazione degli account.
- Le operazioni amministrative e la registrazione manuale dei pagamenti hanno
  uno storico con autore e data. I pagamenti registrano importo, valuta, data,
  metodo e riferimento; la registrazione non effettua un addebito.
- Le candidature già presenti nella waitlist restano in un elenco separato;
  eventuale migrazione richiede una scelta esplicita successiva.
- Il reset password riguarda gli account con password; per accessi tramite
  provider esterno il recupero resta gestito dal provider.
- Candidature con stati in attesa, approvata e rifiutata; l'approvazione
  concede il ruolo nutrizionista. La sospensione riguarda l'account approvato.
- Il backoffice mostra conteggi di utenti e candidature, stato degli account,
  ultimo accesso e numero di pazienti per nutrizionista, senza dati dei piani.

## Decisioni aperte per il PO

Non sono decisioni prese.

1. **Ciclo della candidatura**: stati (in attesa, approvata, rifiutata,
   sospesa) e se approvare crea da sola il ruolo `nutritionist` e manda un
   invito per email.
2. **Chi è amministratore**: chi, come si definisce (oggi `ALLOWED_EMAILS`),
   accesso separato dall'app del nutrizionista.
3. **Gestione utenza**: cosa vede l'admin (nutrizionisti, numero di pazienti,
   ultimo accesso, compliance aggregata) e cosa può fare (sospendere, riattivare,
   cancellare un account e i suoi dati, WF-030).
4. **Monitoraggio**: quali indicatori, in relazione a
   [WF-048](WF-048-agenda-indicatori-business.md).
5. **Dati dei pazienti**: se l'admin vede i pazienti di un nutrizionista oppure
   solo conteggi (WF-030: i dati sono visibili a paziente e suo nutrizionista).
6. **Migrazione delle iscrizioni**: le righe già in `waitlist` diventano
   candidature o restano un elenco a parte.

## Acceptance criteria

- Da definire dopo le risposte del PO.

## Coordinamento

- Modello di ricavo e piani a pagamento: [WF-032](WF-032-modello-di-ricavo.md).
