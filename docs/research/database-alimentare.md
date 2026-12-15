# WF-046: database alimentari per macro e micronutrienti

Data di verifica: **2026-12-15**. Ricerca documentale; nessun dato di pazienti, nessun dato
scaricato, nessuna richiesta inviata ai titolari. Dove una fonte non dice una cosa è scritto
"non verificato". Le **inferenze** sono marcate come tali. Il documento informa una decisione
futura, non la prende.

## Sintesi

1. **BDA (IEO)** è la fonte italiana più adatta per contenuto: valori per 100 g di parte edibile,
   alimenti italiani, derivata dalle tabelle CREA. Consultazione online gratuita, ma il file
   elettronico (Excel) richiede donazione e, per uso commerciale, **autorizzazione scritta** del
   gruppo BDA; il modulo distingue le aziende che inseriscono i dati in software commerciali di
   nutrizione. Importo commerciale: da negoziare. [S1][S2]
2. **CREA**: i dati sono la base della BDA, ma la pagina CREA con licenza, numero di alimenti e
   formato **non è stata raggiunta**: non verificato. [S3]
3. **USDA FoodData Central**: CC0 (dominio pubblico), API con limite predefinito di 1.000
   richieste/ora per IP. Ottima licenza, ma alimenti statunitensi: copertura dei cibi italiani
   da valutare. [S4]
4. **Open Food Facts**: licenza ODbL, uso commerciale ammesso con attribuzione e condivisione
   alla pari (share-alike) delle basi derivate. Prodotti confezionati con dati inseriti da utenti,
   con errori noti. Non è una tabella di composizione di alimenti generici. [S5][S6]
5. **Stime LLM** (approccio di WF-006): errori grandi nelle prove pubblicate, ordine del 36% in
   uno studio su foto; nessuno studio trovato che confronti Gemini in solo testo con una tabella
   italiana. [S7][S8]

## Confronto fonti

| Criterio | BDA (IEO) | CREA | USDA FoodData Central | Open Food Facts |
|---|---|---|---|---|
| Licenza | Diritto d'autore (D.Lgs. 6 maggio 1999); uso commerciale solo con autorizzazione scritta [S1][S2] | Non verificato | CC0, pubblico dominio; si chiede di citare la fonte [S4] | ODbL; DbCL per i dati, CC BY-SA per le foto [S5][S6] |
| Uso commerciale | Possibile con accordo e importo negoziato; clausola di risarcimento per violazioni [S1][S2] | Non verificato | Sì, senza permesso [S4] | Sì, con attribuzione e share-alike delle basi derivate [S5] |
| Copertura | 1.109 alimenti consultabili online (non chiaro a quale versione si riferisca); dati del 2022, 2015, 2008; verdure e legumi ancora del 1998 [S9] | Non verificato | Alimenti USA | Prodotti confezionati di tutto il mondo; non è una tabella di alimenti generici [S5] |
| Formato | Excel/testo dopo richiesta; consultazione web gratuita [S1][S2] | Non verificato | JSON via API e download; chiave dati.gov [S4] | Esportazioni e API [S5] |
| Aggiornamento | Versioni 1998, 2008, 2015, 2022; aggiornamento sui cereali in corso (presentazione 2024) [S9] | Non verificato | Non verificato | Continuo, collaborativo [S5] |
| Qualità | Tabella curata, valori per 100 g di parte edibile e per porzione [S9] | Non verificato | Dati di laboratorio e di etichetta | Controlli automatici segnalano incongruenze di energia; errori inseriti dagli utenti [S6] |
| Micronutrienti | Non verificato quanti | Non verificato | Sì, estesi | Solo quelli in etichetta |

## Confronto con le stime di Gemini (WF-006)

Approccio attuale: Gemini restituisce valori per 100 g, l'app calcola pesi e verifica le
tolleranze (calorie ±5%, macro ±5 g/15%); valori mostrati come **stimati** (WF-006).

- **Quando il database è più accurato (inferenza):** le tolleranze di WF-006 sono strette
  (±5% calorie). Uno studio su foto riporta errore medio ~36% sull'energia per i modelli
  migliori e peggio per Gemini [S8]; su sole descrizioni di pasti il miglior modello raggiunge
  ~67% di risposte accurate sul benchmark dei carboidrati [S7]. Nessuno dei due è il caso di
  WF-006 (testo, alimento singolo, per 100 g), quindi il confronto diretto manca: non verificato.
  Un valore tabellare, deterministico e citabile, è più difendibile verso un nutrizionista.
- **Quando conviene Gemini (inferenza):** zero costo di licenza, nessuna manutenzione del
  dataset, copre alimenti fuori tabella (ricette, prodotti di marca). Dipende da WF-010 e dalla
  quota gratuita (WF-004).
- **Costi del database:** BDA richiede accordo e donazione, importo non pubblico per l'uso
  commerciale; nel prodotto servono tabella, mappatura nome-alimento (i piani usano nomi liberi)
  e aggiornamento. La mappatura è il costo nascosto e non è stato misurato qui.
- **Rischio comune:** la BDA stessa dichiara di non rispondere di usi impropri dei dati [S2].

## Cose non verificate (da fare prima di una decisione)

1. Termini e importo reali per uso commerciale in software: scrivere al gruppo BDA
   (contatti sul sito [S2]). Non è stata inviata alcuna richiesta.
2. Licenza, formato e numero di alimenti delle tabelle CREA.
3. Numero di alimenti e nutrienti del file BDA 2022 e quanti micronutrienti contiene.
4. Compatibilità ODbL (share-alike) con l'uso nel prodotto, se si valutasse Open Food Facts.
5. Prova su campione: tasso di abbinamento fra alimenti di piani (senza dati personali) e voci
   BDA.

## Fonti

- [S1] BDA, richiesta dati e donazione: <https://bda.ieo.it/wp-content/uploads/2026/06/Donazione_progetto_BDA_IT_giu26.pdf>
- [S2] BDA, condizioni d'uso e contatti: <https://bda.ieo.it/?p=53>
- [S3] CREA, tabelle di composizione: pagina non raggiunta
- [S4] USDA FoodData Central, API guide: <https://fdc.nal.usda.gov/api-guide>
- [S5] Open Food Facts, licenza ODbL: <https://wiki.openfoodfacts.org/ODBL_License>
- [S6] Open Food Facts, errori di qualità: <https://wiki.openfoodfacts.org/List_of_data_quality_errors_(generated)>
- [S7] NutriBench: <https://arxiv.org/html/2407.12843v6>
- [S8] Valutazione di tre LLM su foto di cibo: <https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12513282/>
- [S9] BDA, progetto e versioni: <https://bda.ieo.it/?p=71>
