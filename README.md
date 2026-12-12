# Rabenhorst – Die Nacht der sieben Siegel

Ein Pixel-Art-Escape-Room im Dark-Academia-Stil. Wintersonnenwende 1924: Du folgst einem Telegramm deines verstorbenen Professors in das verlassene **Kolleg Rabenhorst**. Hinter dir fällt das Portal ins Schloss. Sieben Prüfungen, eine für jede der sieben freien Künste, führen zu einem Geheimnis, das ein Brand im Jahr 1919 vernichten sollte.

- **Spieldauer:** etwa 1,5–2 Stunden beim ersten Durchgang (je nach Hinweisnutzung)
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
| H | Corvus, den Raben, um einen Hinweis bitten |
| Esc | Zurück / Pausemenü (Einstellungen, Speichern) |
| F | Vollbild |

Auf Touch-Geräten erscheinen ein virtuelles Steuerkreuz und Aktionstasten.

## Spielprinzip

- **Ansicht:** schräg von oben (3/4-Perspektive) wie in klassischen Top-down-Spielen.
- **Perspektivwechsel:**
  - Rätsel öffnen sich als **Nahansicht** von vorn (Standuhr, Tresor, Flügel, Uhrwerk …).
  - Der **Uhrturm** wird in der **Seitenansicht** mit Leitern erkundet.
  - Der Prolog und das Ende spielen in einer **Außenansicht** der Fassade, und Kamerafahrten begleiten wichtige Momente.
- **Rätsel:** 16 Stationen, darunter Uhrzeit, Buchstaben- und Zahlenschlösser, Geheimtinte, ein magisches Quadrat, Alberti-Chiffre, Logik-Sitzordnung, Wort-Rätsel, ein Lichtstrahl mit Spiegeln, Musik in Tonbuchstaben, ein Zahnradgetriebe, Umfüllen von Flüssigkeiten und Sternbilder.
- **Hinweissystem:** Der Rabe Corvus gibt zu jedem offenen Problem gestufte Hinweise: erst einen kleinen Wink, auf Wunsch einen deutlicheren, zuletzt die Lösung. Die genutzten Hinweise werden am Ende gezählt.
- **Sammelobjekte:** 12 Tagebuchseiten von Clara Wendt erzählen die Vorgeschichte. Wer alle findet, bekommt im Epilog eine zusätzliche Zeile.
- **Zwei Enden**, je nach deiner Entscheidung im Sanktum.

Wer feststeckt und auch Corvus nicht fragen will, findet in [`LOESUNG.md`](LOESUNG.md) eine vollständige Lösung. **Achtung, Spoiler!**

## Aufbau des Codes

| Datei | Inhalt |
|---|---|
| `js/core.js` | Grundgerüst: Skalierung, Eingabe, Szenen-Stapel, Spielschleife, Überblendungen |
| `js/font.js` | eigene Bitmap-Schrift mit Umlauten |
| `js/gfx.js` | Farbpalette, Zeichenhilfen, Boden- und Wandtexturen |
| `js/art.js`, `js/art2.js` | alle Möbel und Objekte als prozedurale Pixelgrafik |
| `js/sprites.js` | Spielfigur, Rabe, Siegel, Gegenstandssymbole |
| `js/audio.js` | Musik- und Klangsynthese (Web Audio API) |
| `js/ui.js` | Dialoge, Auswahl, Dokumente, Inventar, Journal, Hinweise, Menüs, Touch |
| `js/world.js` | Raumdarstellung in der 3/4-Ansicht, Licht, Kollision, Kamera |
| `js/tower.js` | Uhrturm in Seitenansicht |
| `js/puzzles.js`, `js/puzzles2.js` | Nahansichten der Rätsel |
| `js/story.js` | Texte, Gegenstände, Tagebuch, Hinweise |
| `js/rooms.js` | Raumkarten und alle Interaktionen |
| `js/cutscenes.js` | Prolog, Begegnung mit Corvus, Entscheidung, Epilog |
| `js/main.js` | Titelbild, Speichern/Laden, Start |

Mit `index.html?debug` stehen in der Browser-Konsole Hilfsfunktionen unter `RH.dbg` bereit (z. B. `RH.dbg.start()`, `RH.dbg.goto('kapelle')`, `RH.dbg.seals()`).

## Ideen für Erweiterungen

- Weitere Räume (Schlafsäle, Dachboden, Weinkeller) mit einem optionalen achten Geheimnis
- Ein Zeitlimit-Modus („Bis zum Morgengrauen“) mit echter Uhr
- Mehrere Schwierigkeitsgrade, z. B. ohne Notennamen am Flügel oder mit gedrehtem Sternatlas
- Englische Übersetzung (alle Texte liegen gesammelt in `story.js` und `rooms.js`)
- Handgezeichnete Sprites oder eine aufgenommene Musik statt der prozeduralen Erzeugung
- Erfolge (alle Tagebuchseiten, ohne Hinweise, unter 60 Minuten)
