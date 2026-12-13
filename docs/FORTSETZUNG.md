# Planung: Fortsetzungen nach dem Prolog

> Arbeitsnotiz. **Akte II ist umgesetzt** (siehe `docs/AKTE2.md`); der Rest ist Planung. Sie hält die gewünschte Richtung fest, damit spätere Änderungen am Prolog dazu passen.

## 1. Ziel: Alle Enden führen zum selben Ausgangspunkt

Der Prolog hat fünf Enden. Akte II soll trotzdem **einen** gemeinsamen Einstieg haben. Die Unterschiede werden als Zustand mitgenommen, nicht als getrennte Handlungsstränge.

### Gemeinsamer Ankerpunkt (Vorschlag)

**Hamburg, Februar 1932.** Ein neuer Mord nach dem Muster des Lehrmeisters, diesmal mit einem achten Siegel, das zu keiner der sieben freien Künste gehört. Voss wird in jedem Fall hineingezogen, nur aus anderer Position:

| Ende im Prolog | Voss zu Beginn von Akte II | Clara | Brandt |
|---|---|---|---|
| I – Feuer | Kommissar, beurlaubt, ermittelt privat weiter | flüchtig | entstellt, sucht sie auf eigene Faust in Hamburg |
| II – Der Handel | entlassen, gilt als Brandstifter, Privatermittler | flüchtig, schickt Postkarten | Belastungszeuge gegen Voss |
| III – Asche | Kriminalrat, vom Orden geduldet | flüchtig | tot |
| IV – Die Stille Feder | Kriminalrat und neues Ordensmitglied | tot (?) | nach Königsberg versetzt |
| V – Verbündete | vermisst, lebt im Untergrund | an seiner Seite | sucht beide |

**Der Trick:** In jedem Ende hat Voss einen anderen Grund, in Hamburg zu sein, aber denselben Fall. Szenen in Akte II prüfen nur wenige Variablen (`clara`, `brandt`, `vossStatus`, `buch`) und tauschen Dialoge oder Zugänge aus. Der Ablauf der Rätsel bleibt gleich.

### Offene Fäden, die alle Enden gemeinsam haben
- **»S.«** – Senator Konrad Seelhorst bzw. der Hamburger Zweig des Ordens. Er existiert in jedem Ende.
- **Die Schwesterhäuser** Hamburg, Prag und Wien (Globus-Nadeln, Katalogkarte »H«, Telegramm in Kesslers Tasche).
- **Das Siegel mit dem Buchstaben S**, das es in VERITAS nicht gibt.
- **Der Liber Veritatis**: Wo er nach dem Prolog ist, hängt vom Ende ab. Akte II kann ihn als verlorenes Original plus Abschriften behandeln, dann funktioniert jede Variante.

### Kanon-Entscheidung bei Konflikten
Ist eine Variante nur schwer weiterzuführen, etwa Claras Tod in Ende IV, wird sie in Akte II **relativiert**, nicht ignoriert: Ihr Leichnam ist aus dem Leichenschauhaus verschwunden, oder jemand anderes trägt ihren Namen weiter.

### Technik
Der Prolog speichert gefundene Enden in `localStorage` (`rabenhorst_settings`, Schlüssel `endingA` bis `endingE`).

**Umgesetzt:** Übergabe-Datensatz `rabenhorst_akte1` (geschrieben bei `CS.ending`, aktualisiert nach jedem Büro-Gespräch). Inhalt: `v`, `ending`, `ambush`, `voss` (beurlaubt|entlassen|kriminalrat|kriminalrat_orden|vermisst), `clara` (fluechtig|tot|verbuendet), `brandt` (entstellt|belastungszeuge|tot|versetzt|sucht), `bullets`, `shotLock`, `diary`, `details`, `time`, `office{o_*}` (Entscheidungen vor dem Prolog), `hub{o2_*}` (Entscheidungen danach). Derselbe Datensatz steht im Büro-Spielstand unter `S.f.akte1`. Ohne Datensatz gilt weiterhin der Vorschlag: Ende II.

## 1b. Das Büro als Drehscheibe (umgesetzt)

- Ausgangs- und Rückkehrort: **Detektei Lindner**, Kreuzberg, Hinterhaus, zweiter Stock. Räume: `buero` (Empfang + Gemeinschaftsraum, Eingang vom Treppenhaus), `buero_voss`, `buero_brandt`; Wilhelm Lindners Zimmer ist verschlossen (Tür mit Trauerflor im Empfang) und kann für den Fall „Die Akte Lindner“ geöffnet werden. Voss nutzt das Büro inoffiziell (im Präsidium verschwinden Akten; Ende I bestätigt das mit dem verschwundenen Liber). Das passt zu allen fünf Enden: In Ende II wird es seine echte Detektei, in Ende V sein Versteck.
- Fälle hängen an der Pinnwand (`RH.MISSIONS` in `js/office.js`). Ein Fall wird spielbar, sobald er eine `start()`-Funktion hat. Vorhanden als Platzhalter: **Akte II: Das Haus in Hamburg** (Hauptgeschichte) sowie die kleinen Fälle **Die Akte Lindner**, **Zimmer 14**, **Der Pfandschein** und **Der Freitagszug**.
- Neue Figuren (Vorschläge, frei änderbar): **Greta Lindner**, 62, Witwe des Detektivs **Wilhelm Lindner**, der 1920 für die (erfundene) Nordstern-Versicherung den Brand von Rabenhorst untersuchte und kurz darauf tot im Landwehrkanal lag. Seine Kisten nennen vier Zeugen des Brandes; der vierte Name wurde später geschwärzt. **Ruth Adler**, Reporterin beim Berliner Tageblatt; Clara hat ihr die Büroadresse zugespielt. **Kriminalrat Dornbusch**: nur erwähnt, Voss' Vorgesetzter.
- Neue Saat: der Mann mit dem Siegelring (sieben Kreise), der im Präsidium nach der Akte fragt und freitags nach Hamburg fährt; das Hotel Fortuna gegenüber dem Büro; der Pfandschein auf Voss' Namen; die Standuhr, die am Telefon schlägt.

## 2. Richtung: okkult und kosmischer Horror

Der Prolog bleibt bodenständig und mehrdeutig: Spuk oder Wahn. Ab Akte II soll sich herausstellen, dass hinter dem Orden etwas Älteres steckt.

### Mögliche Saat, die man im Prolog später leise ergänzen kann
- Die **sieben Mulden des Tors** bilden zusammen ein Zeichen, das auch auf Seelhorsts Visitenkarte als Prägung auftaucht.
- Im **Liber Veritatis** gibt es Seiten in einer unbekannten Schrift, die selbst Kessler nicht lesen konnte.
- Die **Jahreszahlen der Todesfälle** (1871, 1888, 1897, 1906, 1919, 1931) folgen einem Abstandsmuster, das sich astronomisch erklären lässt. Das Observatorium wird dadurch nachträglich bedeutsam.
- Die **drei Jungen** im Innenhof zählen bis drei. Später zählt jemand weiter.
- Claras Lektionen waren nicht ihre eigene Idee. Sie hat in Vaters Unterlagen ein Muster gefunden und ist ihm gefolgt, ohne zu wissen, wozu es dient.

### Bereits im Prolog gesät (durch Raumschmuck)
- Das **Siegelzeichen** (sieben Kreise, Siebeneck) liegt in Krypta und Sanktum auf dem Boden.
- Der **achte Stern** neben der Leier: Versuchsprotokoll Nr. 41, Kreidezeichnung im Observatorium, Claras Skizzenbuch.
- Die **Nischenwand**: „Dem Himmel gegeben“, Jahre mit schrumpfenden Abständen, leere Nische für H. Voss.
- Das **offene Grab** mit dem Datum 22.12.1931.

### Ton
- Nie alles zeigen, eher Lücken, Maßstab und falsche Geometrie: Räume, die innen größer sind als außen, Sterne, die nicht stimmen.
- Der kosmische Horror kommt **schrittweise** dazu und bleibt an die Ermittlungsarbeit gebunden: Akten, Zeugen, Tatorte.
- Voss' Erinnerungslücke aus dem Jahr 1919 wird zu einem zentralen Rätsel der Reihe.

## 3. Nach Akte II (Planung)
- Übergabe `rabenhorst_akte2`: `end` (A Stille | B Ausculta | C Der Senator), `ilse`, `thorwald`, `seelhorst`, `kemper`, `walzen`, `pass`.
- Pinnwand zeigt bereits **Akte III: Das Haus in Prag** (in Vorbereitung): Postkarte mit acht Kreisen und einem Satz in der Schrift der Hörenden, die Voss lesen kann.
- Offene Fäden: die Walze »Rabenhorst, 23.12.1919, 2:50 Uhr« (Voss' Erinnerungslücke), der achte Stern neben der Leier, das neunte Zimmer, Ilse (gerettet, verschwunden oder beim Orden).
