---
id: WF-019
title: Rendere NutriPro installabile come app
parent: WF-MAP-001
labels: [wayfinder:implementation]
status: open
assignee: manu
assignment: manu
assignment_mode: flexible
blocked_by: []
---

# Rendere NutriPro installabile come app

## Requirement comment

2026-10-10 — richiesta in sessione (Manu): manifest, icone, nome, colore tema,
avvio a schermo intero, funzionante su Safari iOS e Android. Fuori da questo
ticket: service worker offline e notifiche.

Stato verificato il 2026-10-10: esistono già `public/manifest.webmanifest`
(`display: standalone`, tema `#0f172a`, una sola icona 512 px) e i link in
`index.html` a manifest, `theme-color` e `apple-touch-icon`. Mancano almeno
icone 192 px e maskable, meta specifici per iOS e una verifica reale di
installazione.

## Dipendenza esterna

CSP, header e proxy vivono nel repo JirachiBotOrchestrator, non in questo repo.
Verificare lì `manifest-src`, il `Content-Type` del manifest e la cache delle
icone. Ogni modifica in quel repo va fatta e pubblicata separatamente, prima o
insieme al deploy di questo ticket.

## Open questions for PO

- Nome sotto l'icona: "NutriPro" o "NutriPro Basta"?
- Icona: riuso di `icon-512.png` (558 KB) ridimensionata o nuova grafica?

## Vincoli

- L'app installata resta dietro login Google: `start_url` non deve aggirare la
  protezione né memorizzare pagine autenticate.
- Nessun service worker in questo ticket.

## Acceptance criteria

- Installazione riuscita da Chrome Android e da "Aggiungi a Home" su Safari iOS,
  con avvio a schermo intero e icona corretta, verificata sul dominio reale.
- Login e logout funzionano dall'app installata.
- Nessun errore CSP in console dopo il deploy.
- `npm test` e `npm run test:browser` verdi.
- Ogni push su `dev` fa deploy automatico: l'ultimo commit di un push che
  contiene codice non deve avere `[skip ci]`.

## PO answers - 2026-11-27

Risposte reali del PO (Manu/Claudio) alle `Open questions for PO`.

- **Nome sotto l'icona: «Nutrà» per ora**, come la landing e il manifest
  attuale (`name`/`short_name` già «Nutrà»). Il nome definitivo resta a
  [WF-031](WF-031-nome-del-prodotto.md): quando cambia, si aggiorna in un
  punto solo.
- **Icona: ritaglio provvisorio dell'emblema** (cerchio foglia/avocado) da
  `icon-512.png`, senza testo, su sfondo pieno. Fatto verificato il
  2026-11-27: l'attuale `icon-512.png` è un mockup (telefono con altre app
  sullo sfondo e scritta «NutriPro» incorporata), non un'icona usabile così
  com'è. Grafica definitiva insieme al nome di WF-031.

Conseguenze per l'implementazione: icone 192 px, 512 px e maskable (area
sicura), PNG reali sotto 100 KB ciascuna; questo copre anche
[WF-041](WF-041-peso-icon-512.md).

## Progress note - 2026-12-15 (implementato, non verificato su dispositivo)

- Icone PNG reali sotto 100 KB ricavate dall'emblema (provvisorie, come deciso):
  `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` (emblema al 58%, area
  sicura) e `apple-touch-icon.png` 180 px. Manifest con `id`, `lang` e le tre
  icone con `purpose`; `start_url` resta `/app/` dietro login; nessun service worker.
- `index.html`: meta iOS (`apple-mobile-web-app-capable`, titolo, status bar).
  Il server serve le nuove icone (allowlist in `server/app.cjs`).
- Test: `tests/pwa.test.cjs` (manifest, content-type, PNG reali, dimensioni dichiarate).
- **Da fare per chiudere:** installazione reale da Chrome Android e «Aggiungi a Home»
  su Safari iOS sul dominio vero, login/logout dall'app installata, nessun errore
  CSP in console, e verifica `manifest-src` e cache icone nel repo JirachiBotOrchestrator.
