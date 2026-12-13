# Rabenhorst – Prolog: Die siebte Lektion

Ein düsterer Pixel-Art-Kriminalfall im Escape-Room-Format. Berlin, Dezember 1931: Ein Serienmörder, den die Presse den **Lehrmeister** nennt, hat in sechs Wochen sechs Menschen getötet und jeden Tatort als eine der sieben freien Künste inszeniert. Kriminalkommissar **Hagen Voss** arbeitet den Fall nachts in einem inoffiziellen Hinterzimmerbüro in Kreuzberg auf, der alten **Detektei Lindner**. Dort liegt eines Abends ein Umschlag unter der Tür. Voss folgt ihm in das seit einem Brand von 1919 verlassene **Kolleg Rabenhorst**, wo er selbst einmal zur Schule ging. Hinter ihm fällt das Portal ins Schloss. Im Speisesaal sitzt das nächste Opfer, noch warm.

Das Spiel ist der **Prolog** einer geplanten Reihe um Kommissar Voss.

> **Inhaltshinweis:** Das Spiel zeigt Leichen, beschreibt Gewaltverbrechen und enthält Horror-Elemente mit kurzen Schockbildern (abschaltbar unter Einstellungen → Schockeffekte).

- **Spieldauer:** etwa 1,5–2 Stunden beim ersten Durchgang (Schätzung, je nach Hinweisnutzung)
- **Sprache:** Deutsch
- **Technik:** reines HTML5-Canvas und JavaScript, ohne Bibliotheken, ohne Build-Schritt, ohne externe Dateien. Grafik, Musik und Geräusche werden zur Laufzeit erzeugt.

## Starten

1. Repository herunterladen oder klonen.
2. `index.html` per Doppelklick in einem aktuellen Browser öffnen (Chrome, Edge, Firefox, Safari).

Das ist alles. Ein lokaler Server ist nicht nötig. Wer will, kann trotzdem einen benutzen (`python3 -m http.server`, dann `http://localhost:8000`) oder das Repository über GitHub Pages veröffentlichen.

Der Spielstand wird automatisch im Browser gespeichert (`localStorage`): beim Raumwechsel, nach jedem Siegel und alle 15 Sekunden. Über *Fortsetzen* im Titelbild geht es weiter.

## Steuerung

| Taste | Aktion |
|---|---|
| W A S D / Pfeiltasten | Gehen (Umschalt: schneller) |
| E / Leertaste / Enter | Untersuchen, benutzen, Dialog weiter |
| Maus | Objekte anklicken, Rätsel bedienen (Mausrad dreht Räder) |
| I / Tab | Inventar (Gegenstände lassen sich dort benutzen) |
| J | Journal: Ziele, Dokumente, Tagebuch, Siegel |
| H | Die Stimme um einen Hinweis bitten (oder in ein Sprachrohr sprechen) |
| Maus bewegen | Taschenlampe ausrichten (die Figur dreht sich mit) |
| L | Taschenlampe an/aus (auch über das Inventar) |
| R | Revolver ziehen/wegstecken (auch über das Inventar) |
| Esc | Zurück / Pausemenü (Einstellungen, Speichern) |
| F | Vollbild |

Auf Touch-Geräten erscheinen ein virtuelles Steuerkreuz und Aktionstasten.

## Spielprinzip

- **Das Büro:** Das Spiel beginnt in der Detektei Lindner: Empfang und Gemeinschaftsraum, dahinter Voss' Zimmer und Brandts Zimmer. Die Büroräume werden näher herangezoomt und detaillierter gezeichnet als das Kolleg. An der **Pinnwand** hängt alles, was Voss über den Fall weiß. Mit drei Menschen kann man reden: Assistent **Paul Brandt**, Vermieterin **Greta Lindner** und die Reporterin **Ruth Adler**. Was Voss ihnen sagt, wird gespeichert und hat Folgen, schon im Prolog (Finale, Epilog) und später in Akte II. Nach dem Ende kehrt Voss ins Büro zurück (Januar 1932). Dort sieht es je nach Ende anders aus, und an der Pinnwand hängen die nächsten Fälle: die Fortsetzung der Geschichte (Akte II) und kleinere Nebenfälle.

- **Akte II: Das Haus in Hamburg (»Ausculta«):** Februar 1932. Ein toter Notar in der Speicherstadt trägt ein achtes Siegel, das zu keiner der sieben Künste gehört. Die Spur führt in die prachtvolle Villa des Phonetikers Professor Thorwald an der Elbchaussee, wo sich zur Lichtmessnacht ein maskierter Kreis trifft: die Hörenden. Erst ein Abend mit sechs Masken, die man befragen und erkennen muss, dann um Mitternacht ein leeres Haus voller Rätsel (Phonograph, Puppenhaus, Morseklopfen, ein Radio auf einer Welle, die es nicht gibt, eine fremde Schrift, ein Weinkeller mit einem tauben Wächter). Zehn Wachswalzen als Sammelobjekte, drei Enden. Hinweise gibt Voss' Notizbuch (Taste **H**). Gezeichnet in derselben doppelten Auflösung wie das Büro. Geschätzte Spieldauer: etwa 2 bis 2,5 Stunden (nicht gemessen).

- **Nebenfälle der Detektei:** Drei kleine, spielbare Mordfälle, unabhängig von der Hauptgeschichte. Es geht weniger um Schlösser als um die Frage, wer es war: Spuren sammeln, Personen befragen, ihnen Beweise vorhalten (Fallakte, Taste **J**), Alibis gegeneinander halten, die Akte des Polizeiarztes mit Fotos vom Fundort und Nahaufnahmen der Befunde auswerten (Wunden, Spuren am Toten), dazu ein, zwei kleine Rätsel je Fall. Am Ende füllt man einen **Lösungsbogen** aus (Wer? Wie? Warum? mit je einem Beleg). Die Anklage ist **endgültig**: Wer den Falschen beschuldigt, liest es in der Zeitung, später auch die Folgen, und die Leute im Büro reden darüber.
  - *Zimmer 14* (Hotel Fortuna gegenüber): Greta am Empfang gibt den Fall weiter; als einziger Fall schon vor dem Prolog spielbar.
  - *Mehl und Kohle* (Bäckerei in der Wrangelstraße): Nach dem Prolog wartet die Tochter des Toten im Empfang.
  - *Der dritte Akt* (Kino am Kottbusser Damm): Nach dem Prolog, sobald ein anderer Fall abgeschlossen ist, bringt Greta einen Brief.

- **Ansicht:** schräg von oben (3/4-Perspektive) wie in klassischen Top-down-Spielen.
- **Perspektivwechsel:**
  - Rätsel öffnen sich als **Nahansicht** von vorn (Standuhr, Tresor, Flügel, Uhrwerk …).
  - Der **Uhrturm** wird in der **Seitenansicht** mit Leitern erkundet.
  - Der Prolog und das Ende spielen in einer **Außenansicht** der Fassade, und Kamerafahrten begleiten wichtige Momente.
- **Rätsel:** 16 Stationen, darunter Uhrzeit, Buchstaben- und Zahlenschlösser, Geheimtinte, ein magisches Quadrat, Alberti-Chiffre, Logik-Sitzordnung, Wort-Rätsel, ein Lichtstrahl mit Spiegeln, Musik in Tonbuchstaben, ein Zahnradgetriebe, Umfüllen von Flüssigkeiten und Sternbilder.
- **Stimmung:** Regen und Gewitter, Taschenlampenkegel in dunklen Räumen, entsättigte Farben mit Filmkorn, spärliche, dissonante Musik mit Herzschlag in Keller und Krypta.
- **Hinweissystem:** Eine Stimme aus den alten Sprachrohren in den Wänden gibt zu jedem offenen Problem gestufte Hinweise: erst einen kleinen Wink, auf Wunsch einen deutlicheren, zuletzt die Lösung. Wem die Stimme gehört und warum sie dir hilft, klärt sich am Ende.
- **Sammelobjekte:** 12 Tagebuchseiten. Die ersten stammen aus dem Jahr 1919, die späteren nicht. Wer alle findet, versteht die letzte Wendung vollständig.
- **Horror-Ebene:** Flüstern aus den Sprachrohren, Schritte hinter dir, die stehen bleiben, wenn du stehen bleibst, Atmen in der Dunkelheit, eine Spieluhr ohne Spieluhr, Blutschrift, die vorher nicht da war, ein Toter, der plötzlich zur Tür sieht, drei barfüßige Jungen zwischen den Gräbern und kurze Schockbilder. Ob Spuk oder Wahn, bleibt offen. Die Schockbilder lassen sich in den Einstellungen abschalten.
- **Lebendige Räume:** Über 40 untersuchbare Details (zählt der Epilog mit): Gemälde und Kinderzeichnungen, Schach, Tee, der noch warm ist, ein Kaplan, der im Gebet verhungert ist, ein Skelett im Uhrturm mit Kratzspuren, Nischen in der Krypta, ein Siegelzeichen auf dem Boden, Trophäengläser, ein verhängter Spiegel – und kleine Lichtblicke wie die Katze Tintenfleck, Mäuse, Frösche, Motten um Kerzen und tropfendes Wasser.
- **Taschenlampe und Revolver:** Die Lampe folgt der Maus. Manchmal erfasst ihr Lichtkegel etwas, das nicht da sein sollte. Der Revolver kann gezogen werden und hat an einigen Stellen Folgen.
- **Überfall im Uhrturm:** Etwa zur Mitte des Spiels greift dich ein Mann des Ordens an. In Zeitlupe entscheidest du: schießen, nicht schießen – oder zu langsam sein. Jeder Ausgang schaltet andere Story-Teile frei; wer zu langsam ist, wacht verwundet in einem Kohlenkeller auf und muss fliehen.
- **Fünf Enden**, je nach deinem Urteil in der letzten Szene, mehrere davon sehr dunkel. Im Finale steht ein Menschenleben auf dem Spiel, und die Täterin kann gewinnen. Das fünfte Ende gibt es nur, wenn du den Angreifer im Turm nicht erschossen hast. Jedes Ende enthält Hinweise auf zukünftige Fälle.

Wer feststeckt und auch die Stimme nicht fragen will, findet in [`LOESUNG.md`](LOESUNG.md) eine vollständige Lösung. **Achtung, Spoiler!**

## Aufbau des Codes

| Datei | Inhalt |
|---|---|
| `js/core.js` | Grundgerüst: Skalierung, Eingabe, Szenen-Stapel, Spielschleife, Überblendungen |
| `js/font.js` | eigene Bitmap-Schrift mit Umlauten |
| `js/gfx.js` | Farbpalette, Zeichenhilfen, Boden- und Wandtexturen |
| `js/art.js` bis `js/art4.js` | alle Möbel und Objekte als prozedurale Pixelgrafik (art3: Leichen, Blutspuren, Gestalt; art4: Gemälde, Katze, Zeichen, Kaplan u. a.) |
| `js/decor.js` | Raumschmuck, zusätzliche Dokumente, Tierwelt (Mäuse, Frösche, Motten) |
| `js/sprites.js` | Spielfigur, Siegel, Gegenstandssymbole, Porträts |
| `js/audio.js` | Musik- und Klangsynthese (Web Audio API) |
| `js/ui.js` | Dialoge, Auswahl, Dokumente, Inventar, Journal, Hinweise, Menüs, Touch |
| `js/world.js` | Raumdarstellung in der 3/4-Ansicht, Licht und Taschenlampe, Regen und Blitze, Farbfilter, Kollision, Kamera |
| `js/tower.js` | Uhrturm in Seitenansicht |
| `js/puzzles.js`, `js/puzzles2.js` | Nahansichten der Rätsel |
| `js/story.js` | Texte, Gegenstände, Tagebuch, Hinweise |
| `js/horror.js` | Horror-Ereignisse: Flüstern, Schritte, Atmen, Schockbilder |
| `js/rooms.js` | Raumkarten und alle Interaktionen |
| `js/cutscenes.js` | Prolog, die Stimme, Überfall, Konfrontation, fünf Enden, Abspann |
| `js/office_art.js` | Büro-Grafiken in doppelter Auflösung (Tapeten, Böden, Fenster, Glühbirnen, Türen, Möbel, sitzende Figuren) |
| `js/office.js` | Büro: Räume, Figuren und Gespräche, Pinnwand, Fallauswahl, Übergabe an Akte II |
| `js/act2_*.js` | Akte II: Grafik, Zustand und Hinweise, Rätsel, Räume, Abläufe und Enden |
| `js/cases.js` | Nebenfälle: Fallakte, Befragung mit Vorhalten, Lösungsbogen, Zeitungsmeldungen, Anbindung ans Büro |
| `js/case_art.js` | Grafiken der Nebenfall-Schauplätze (Hotel, Bäckerei, Kino) in doppelter Auflösung |
| `js/case_z14.js`, `js/case_mahlke.js`, `js/case_kino.js` | die drei Nebenfälle: Personen, Spuren, Räume, Rätsel, Folgen |
| `js/main.js` | Titelbild, Speichern/Laden, Start |

In der Browser-Konsole steht `RH.dbg` zur Verfügung (z. B. `RH.dbg.start()`, `RH.dbg.goto('kapelle')`, `RH.dbg.seals()`).

## Tests

Automatische Browser-Tests mit Playwright liegen in `tests/` (Räume, Komplettdurchlauf, Erreichbarkeit, Enden, Büro, Nebenfälle). Aufruf z. B. `node tests/playthrough.js`. Näheres in `CLAUDE.md`.

## Ideen für Erweiterungen

- **Akte II** ist spielbar (Hamburg). **Akte III** (Prag) hängt als Platzhalter an der Pinnwand.
- Ein Zeitlimit-Modus („Bis zum Morgengrauen“) mit echter Uhr
- Mehrere Schwierigkeitsgrade, z. B. ohne Notennamen am Flügel oder mit gedrehtem Sternatlas
- Englische Übersetzung (alle Texte liegen gesammelt in `story.js`, `rooms.js` und `cutscenes.js`)
- Handgezeichnete Sprites oder aufgenommene Musik statt der prozeduralen Erzeugung
- Erfolge (alle Enden, alle Tagebuchseiten, ohne Hinweise, unter 60 Minuten)
