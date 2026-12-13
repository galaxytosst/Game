# Rabenhorst – Projektnotizen für Claude

Pixel-Art-Kriminalthriller/Escape-Room (Prolog „Die siebte Lektion“) als reines HTML5-Canvas-Spiel in Vanilla-JS. Kein Build, keine Abhängigkeiten, keine externen Dateien: `index.html` im Browser öffnen genügt. **Alle Texte sind Deutsch.** Der Nutzer schreibt Deutsch und bevorzugt präzise, sachliche Antworten (Gesichertes von Annahmen trennen, nichts erfinden). Neue Level/Akte baut der Nutzer in einem anderen Thread.

- Repo: `galaxytosst/Game`, Branch `claude/happy-brahmagupta-5dos4u` (nur dort committen und pushen; keinen Pull Request ohne Aufforderung).
- Spielerlink (privater Artifact, Slug `3bfe0ea8-00d2-4591-a3d4-33040b883b0d`): wird nur aktualisiert, wenn neu veröffentlicht wird. Veröffentlichen mit `publish_files` aus einer **Kopie** von `index.html` + `js/*.js`; in `<head>` direkt nach `<title>` ein `<meta name="claude:search" content="…">` ergänzen (steht nicht im Repo, nur in der Kopie). Nicht im Viewer geprüft: Speichern (localStorage ist abgesichert, Spiel läuft auch ohne) und Ton (startet erst nach Klick).
- Weitere Doku: `README.md` (Spieler), `LOESUNG.md` (Komplettlösung, Spoiler), `docs/FORTSETZUNG.md` (Pläne für Akte II und die okkulte Richtung).

## Geschichte in Kürze (Spoiler)
Berlin, 21.12.1931. Kommissar **Hagen Voss** ist dem „Lehrmeister“ auf der Spur, der sechs Ratsmitglieder des Kollegs Rabenhorst ermordet hat, jeden als eine der sieben freien Künste inszeniert. Ein Brief lockt ihn ins verlassene Kolleg. Der Lehrmeister ist **Clara Wendt** (Tochter von Prof. Morgenstern), die den Brand von 1919 selbst gelegt hat (Marta Kühn und Hausmeister Brenner mussten sterben) und kalt und manipulativ ist. Die „Stimme“, die Hinweise gibt, ist Clara über die Sprachrohre in den Wänden; sie braucht Voss, um die sieben Siegel zu lösen und das Tor in der Krypta zu öffnen. Voss trug 1919 auf einen gefälschten Zettel hin das Petroleum. Sein Assistent Paul Brandt wird im Finale als Geisel in Petroleum gehalten. Es gibt einen Mann des Hamburger Ordens („S.“, Senator Seelhorst), der im Uhrturm angreift. **Fünf Enden** (Schlüssel `A`–`E` in `f.ending`): Feuer, Der Handel, Asche, Die Stille Feder, Verbündete (nur wenn der Angreifer nicht erschossen wurde). Stil: Se7en/Shutter Island, psychologischer Horror ohne gesicherte Erklärung für Spuk/Wahn, Einladung zu kosmischem Horror in Akte II (siehe `docs/FORTSETZUNG.md`).

## Dateien und Ladereihenfolge (`index.html`, klassische Skripte, globaler Namespace `window.RH`)
| Datei | Inhalt |
|---|---|
| `core.js` | Auflösung 400×225 (Kachel 16 px), Skalierung, Eingabe (`RH.hit/held/consume`, Aktionen in `RH.BIND`), Szenen-Stapel (`RH.push/pop/top`), Fixzeitschritt-Schleife, `RH.wait`, `RH.run` (sperrt Steuerung), `RH.fade`, `RH.shake`, Einstellungen |
| `font.js` | eigene Bitmap-Schrift; **nicht unterstützte Zeichen erscheinen als `?`**. Unterstützt A–Z, Umlaute, ß, Ziffern, übliche Satzzeichen, » « „ “ … † ° · × α sowie ◄ ► ▲ ▼ ♪ ✓. Markup `{Text}` = hervorgehoben. `F.wrap`, `F.measure`, `F.draw(ctx,str,x,y,col,{align,lh,hl,shadow,scale})` |
| `gfx.js` | Palette `RH.P`, Zeichenhilfen `RH.G`, Boden-/Wandtexturen (`RH.FLOOR`, `RH.WALL`). Die Paletten `n0`–`n3` heißen noch „Schnee“, sind aber nasse Steintöne |
| `art.js`, `art2.js`, `art3.js`, `art4.js` | alle Objekttypen per `RH.artDef(name, spec)`; art3: Leichen, Blutspuren, Gestalt, Sprachrohr, Angreifer; art4: Gemälde, Katze, Zeichen, Kaplan, Nischen, Trophäenregal u. a. |
| `sprites.js` | Spielerfigur (Kommissar), Siegelsymbole, Gegenstandssymbole, Dialogporträts (`tubePortrait`; Rabensprites sind Altlast und ungenutzt) |
| `audio.js` | Web-Audio-Synthese: Musikstimmungen, Ambiente (Regen/Wind/Dröhnen), alle Effekte `RH.audio.sfx(name,opt)` |
| `ui.js` | Dialoge `RH.say`, Auswahl `RH.choose`, Dokumente `RH.showDoc`, Inventar, Journal, Hinweise `RH.openHints`, Pausemenü, Einstellungen, Touch |
| `world.js` | Raumszene `RH.World`: Laden, Kollision, Spieler, Interaktion, Kamera, Licht, Taschenlampe, Wetter, Erscheinungen, Nachbearbeitung (`RH.postFX`) |
| `tower.js` | Uhrturm als Seitenansicht mit Leitern, Überfall (`startAmbush`), Brenners Skelett |
| `puzzles.js`, `puzzles2.js` | Rätsel-Nahansichten: `RH.puzzle(name, opts)` gibt `Promise<bool>` zurück |
| `story.js` | Zustand (`RH.newState`), Gegenstände, Dokumente/Tagebuch (`RH.DOCS`), Hinweise (`RH.HINTS`), Siegelhelfer |
| `horror.js` | wiederkehrende Horror-Ereignisse (Flüstern, Schritte, Atmen, Schockbild) |
| `rooms.js` | Raumkarten `RH.ROOMS` mit allen Objekten und Interaktionen |
| `decor.js` | Raumschmuck, Zusatz-Dokumente, Detail-Zähler, Tierwelt (Mäuse, Frösche, Motten), Tropfgeräusche; **hängt Objekte an `RH.ROOMS` an** |
| `cutscenes.js` | Prolog, Stimme, Überfall-Ausgang, Konfrontation, Enden, Epilog, Abspann |
| `main.js` | Titelbild, Speichern/Laden, `RH.dbg`-Debughilfen |

## Wichtige Konventionen
- **Raumdefinition** (`RH.ROOMS[id]`): `map` (Zeichenketten; `#`/Leerzeichen = Mauerkrone, `W` = Wandfläche, übrige Zeichen = Boden), `floors{Zeichen→Bodentyp}`, `wall`, `ambient[r,g,b]`, `music`, `weather` (`rain|snow|fog`), `underground`, `critter` (`mouse|frog`), `apparitions`, `exits[]`, `objs[]`, `lights[]`, `setup(w)`, `onEnter(w)`.
- **Objekte:** `x` = linke Kachel, `y` = Kachelreihe, an deren Unterkante das Objekt endet (Ebene `floor`: oben links). Optionen `ox/oy`, `solid:false`, `show()`, `sync(o)`, `act(o,w)` (async). Wandobjekte (`layer:'wall'`) für Reihen 1–3 mit `y:3, oy:-8…-12`. Ausgänge: `{x,y,w,h,dir,to,tx,ty,tdir,cond,deny}`.
- **Objekttypen:** `RH.artDef(name,{w,h,foot,layer,anim,key,draw(c,o,t),light(o)})`. Nicht animierte Typen werden anhand von `key(o)` gecacht, deshalb alle Varianten in den Schlüssel aufnehmen.
- **Zustand** `RH.S`: `{room, f{…Flags}, inv[], docs[], diary[], time, clock, …}`. Speicherschlüssel `rabenhorst_save_v1` (localStorage), Einstellungen `rabenhorst_settings`. Alte Spielstände müssen weiter laden: neue Flags immer mit Standardwert abfragen (`F().x || …`).
- **Wichtige Flags:** Fortschritt `clockSolved, studyOpen, libraryOpen, diningOpen, courtyardOpen, chapelOpen, towerUnlocked, gearsSolved, observatoryOpen, mirrorsSolved, doorOpen`; Rätsel `safeOpen, drawerOpen, vitrineOpen, seatsSolved, riddlesSolved, pianoSolved, plateDeveloped, telescopeSolved`; Story `ambush (shot|spared|stabbed), choiceMade, ending, brandtGone, wounded, shotLock, shadowSeen, shadowAimed, bullets, revolverTaken`; Kleinkram `seen{}` (Detail-Zähler), `catPets`, `mirrorOpen`, `h_*` (Horror-Ereignisse, je einmalig). Die Namen `metCorvus/knowsCorvus/RH.corvus` sind Altlast: sie bedeuten jetzt „die Stimme ist bekannt“ bzw. sprechen als „Die Stimme“.
- **Dialoge:** `RH.say(text,{who})`, `RH.corvus(text)` (Stimme), `RH.choose(frage, optionen, {who})`. Dokument `RH.showDoc(id)` braucht einen Eintrag in `RH.DOCS`.
- **Töne:** `tone(freq, t, DAUER, LAUTSTÄRKE, typ, freqEnde)` (Dauer vor Lautstärke!), `noiseBurst(t,dur,vol,filter,f0,f1,q,bus,send)`; `send` `false` oder weglassen, kein `true`.
- **Kapelle:** Der Lichtstrahl läuft über Spalte 2, Zeile 6, Spalte 7, Zeile 13, Spalte 16 – dort keine Objekte platzieren (`RH.traceBeam` in `rooms.js`).
- **Rätsellösungen** (Details in `LOESUNG.md`): Uhr 2:50, Schublade CORVUS, Tresor 1514, Chiffre Verschiebung 7 (NACHT·MEER·BLUT), Bücher schwarz→blau→rot, Tischordnung Falk/Krell/Weyde über Asch/Holm/Lind, Büste KARTE/ECHO/NAME/SCHWEIGEN, Turmschloss 1901, Flügel A-Es-C-H-E, Uhrwerk (genau eine Lösung), Umfüllen auf 4 Maß, Teleskop LYRA/WEGA, Tor VERITAS, Werkzeugschrank im Keller 739.
- Debug: `RH.dbg` ist im Browser immer verfügbar: `start()`, `goto(raum,tx,ty)`, `give(...ids)`, `seals()`, `flag(k,v)`, `state()`.

## Tests (Playwright, vorinstalliert; `require('playwright')` funktioniert von überall)
Alle Skripte liegen in `tests/`. Optional `OUT=/pfad` für Screenshots, sonst ein Temp-Ordner.
- `node tests/smoke_rooms.js`: Titel und alle Räume rendern. Erwartet `ERRDIV:` leer.
- `node tests/playthrough.js`: logischer Komplettdurchlauf bis zum Ende (ca. 1,5 Min). Erwartet `seals: 7`, `ending: E`, `ERRS:` leer.
- `node tests/reachability.js`: alle Objekte erreichbar, alle Aktionen fehlerfrei. `unreachable` und `fails` müssen leer sein; `sanktum exit 1` ist beabsichtigt, der Keller wird mangels Ausgang übersprungen.
- `node tests/endings.js`: Konfrontation und alle fünf Epiloge.
Neue Objekte zuerst mit der Helligkeits-Methode prüfen: `w.def.ambient=[190,190,200]`, Spieler unsichtbar, Kamera fest, Screenshot. Bilder immer verkleinern und als Raster ansehen.

## Ideen und Offenes
- Nicht umgesetzt, aber vorgeschlagen: Nerven-Anzeige für Voss, Räume die sich beim zweiten Besuch verändern, Verfolgungsszene in der Krypta, Zeitlimit-Modus, englische Übersetzung, Erfolge.
- Vorschlag D (Turmszene als Clara-Inszenierung umdeuten) wurde bewusst nicht gewählt: Der Angreifer gehört zu „S.“.
- Okkulte/kosmische Saat ist gelegt (Siegelzeichen, achter Stern, Nischenwand, offenes Grab); weitere Planung in `docs/FORTSETZUNG.md`.
- Ungeprüft: Spielgefühl im echten Spiel (Reaktionszeit beim Überfall etwa 4–5 s, Helligkeit der Räume), Touch-Steuerung, Ton, Spieldauer (Schätzung 1,5–2 Std.).
