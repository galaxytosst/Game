/* =========================================================================
   RABENHORST – Geschichte: Dokumente, Tagebuch, Gegenstände, Siegel,
   Hinweise (die Stimme), Uhrzeit, Zustands-Helfer
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P;

  /* -------------------------------------------------------------- Siegel */
  // Reihenfolge des Quadriviums nach Boethius: Arithmetik, Musik, Geometrie, Astronomie
  RH.ARTS = ['grammatica', 'dialectica', 'rhetorica', 'arithmetica', 'musica', 'geometria', 'astronomia'];
  RH.ART_NAMES = { grammatica: 'Grammatica', dialectica: 'Dialectica', rhetorica: 'Rhetorica', arithmetica: 'Arithmetica', musica: 'Musica', geometria: 'Geometria', astronomia: 'Astronomia' };
  RH.SEAL_LETTER = { grammatica: 'V', dialectica: 'E', rhetorica: 'R', arithmetica: 'I', musica: 'T', geometria: 'A', astronomia: 'S' };
  RH.CIPHERTEXT = 'UHJOA TLLY ISBA';

  /* ----------------------------------------------------------- Zustand */
  RH.newState = () => ({
    room: 'halle', visited: [], f: {}, inv: [], docs: [], diary: [], hintTier: {}, hintsUsed: 0,
    time: 0, playing: false, clock: 22 * 60 + 30, px: 0, py: 0, dir: 3, started: Date.now()
  });
  RH.STARTING_ITEMS = ['taschenlampe', 'revolver'];
  RH.torchOn = () => !!(RH.S && RH.has('taschenlampe') && !RH.S.f.torchOff);
  RH.toggleTorch = function () {
    if (!RH.S || !RH.has('taschenlampe')) return;
    RH.S.f.torchOff = !RH.S.f.torchOff;
    RH.audio.sfx('click');
    RH.toast(RH.S.f.torchOff ? 'Taschenlampe {aus}' : 'Taschenlampe {an}');
  };
  RH.toggleGun = function () {
    if (!RH.S || !RH.has('revolver')) return;
    RH.S.f.gunDrawn = !RH.S.f.gunDrawn;
    RH.audio.sfx(RH.S.f.gunDrawn ? 'gear' : 'click');
    RH.toast(RH.S.f.gunDrawn ? 'Revolver {gezogen}' : 'Revolver {weggesteckt}');
  };
  RH.has = id => !!(RH.S && RH.S.inv.includes(id));
  RH.give = function (id, silent) {
    if (RH.has(id)) return;
    RH.S.inv.push(id);
    if (!silent) {
      RH.audio.sfx(id.startsWith('siegel_') ? 'seal' : 'pickup');
      const it = RH.ITEMS[id];
      RH.toast((id.startsWith('siegel_') ? 'Siegel erhalten: {' : 'Erhalten: {') + (it ? it.name : id) + '}', id);
    }
  };
  RH.take = function (id) { const i = RH.S.inv.indexOf(id); if (i >= 0) RH.S.inv.splice(i, 1); };
  RH.sealCount = () => RH.ARTS.filter(a => RH.has('siegel_' + a)).length;
  RH.giveSeal = async function (art) {
    RH.give('siegel_' + art);
    RH.advanceClock(50);
    RH.saveGame && RH.saveGame();
    await RH.wait(0.3);
    await RH.say('Du hältst das {Siegel der ' + RH.ART_NAMES[art] + '} in den Händen – eine schwere Messingscheibe mit dem Zeichen der Kunst und dem eingravierten Buchstaben »{' + RH.SEAL_LETTER[art] + '}«.');
    const n = RH.sealCount();
    if (n === 7) await RH.corvus('Alle sieben. Das Tor in der Tiefe wartet auf dich. Und nicht nur das Tor.');
    else if (n === 1) await RH.corvus('Das erste Siegel. Es klebt noch Blut daran. Sechs fehlen. Im Journal [J] behältst du den Überblick.');
    else if (n === 4) await RH.corvus('Vier. Du wirst schneller. So wie früher.');
  };
  RH.findDiary = async function (id, text) {
    if (RH.S.diary.includes(id)) return;
    if (text) await RH.say(text);
    RH.S.diary.push(id);
    RH.audio.sfx('paper');
    RH.toast('Tagebuchseite gefunden ({' + RH.S.diary.length + '/12})');
    await RH.showDoc(id, { noJournal: true });
  };
  RH.advanceClock = min => { RH.S.clock = Math.min(RH.S.clock + min, 31 * 60 + 40); };
  RH.clockText = () => {
    const m = Math.floor(RH.S.clock) % (24 * 60);
    return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0') + ' Uhr';
  };

  /* --------------------------------------------------------- Gegenstände */
  RH.ITEMS = {
    taschenlampe: { name: 'Taschenlampe', desc: 'Eine vernickelte Stablampe aus dem Präsidium. Die Batterie ist nicht mehr die frischeste. Zielen mit der Maus, [L] schaltet sie an und aus.', use: () => RH.toggleTorch(), get useLabel() { return RH.S && RH.S.f.torchOff ? 'Einschalten [E]' : 'Ausschalten [E]'; } },
    revolver: { name: 'Dienstrevolver', get desc() { const b = RH.S && RH.S.f.bullets !== undefined ? RH.S.f.bullets : 6; return b + ' Schuss in der Trommel. Du hast ihn in elf Dienstjahren zweimal abgefeuert' + (b < 6 ? ' – und heute Nacht ein drittes Mal' : '') + '. [R] zieht ihn oder steckt ihn weg.'; }, use: () => RH.toggleGun(), get useLabel() { return RH.S && RH.S.f.gunDrawn ? 'Wegstecken [E]' : 'Ziehen [E]'; } },
    streichhoelzer: { name: 'Streichhölzer', desc: 'Schwedenhölzer aus dem alten Schulmantel. Die Schachtel riecht nach Petroleum.' },
    messingschluessel: { name: 'Messingschlüssel', desc: 'Ein kleiner, blank polierter Schlüssel mit eingraviertem »A« – für das Arbeitszimmer.' },
    bibliotheksschluessel: { name: 'Bibliotheksschlüssel', desc: 'Ein langer Bartschlüssel. Am Ring ein Lederanhänger: »Bibliotheca«.' },
    speisesaalschluessel: { name: 'Speisesaalschlüssel', desc: 'Ein schwerer Schlüssel mit einem Löffel als Griff. Er gehört zum Speisesaal.' },
    kreuzgangschluessel: { name: 'Kreuzgangschlüssel', desc: 'Ein eiserner Schlüssel, kalt und rostig. Er öffnet die Tür zum Innenhof.' },
    kapellenschluessel: { name: 'Kapellenschlüssel', desc: 'Ein verzierter Schlüssel mit Kreuz am Griff.' },
    laborschluessel: { name: 'Laborschlüssel', desc: 'Ein Schlüssel mit einem kleinen Zahnrad als Emblem.' },
    lupe: { name: 'Lupe', desc: 'Eine Leselupe mit Hornfassung. Damit lassen sich winzige Details erkennen.' },
    chiffrierscheibe: { name: 'Chiffrierscheibe', desc: 'Zwei drehbare Messingringe mit Buchstaben – eine Alberti-Scheibe zum Ver- und Entschlüsseln.', use: () => RH.puzzle('cipher'), useLabel: 'Drehen [E]' },
    leeres_blatt: { name: 'Leeres Blatt', desc: 'Schweres Büttenpapier, scheinbar unbeschrieben. Es riecht schwach nach Zitrone.', doc: 'leeres_blatt' },
    zitronenbrief: { name: 'Erwärmtes Blatt', desc: 'Durch die Hitze ist eine bräunliche Schrift erschienen.', doc: 'zitronenbrief' },
    zahnrad: { name: 'Großes Zahnrad', desc: 'Ein schweres Messingzahnrad, frisch geölt. Auf der Nabe eingeritzt: »Turm«.' },
    fotoplatte: { name: 'Fotoplatte', desc: 'Eine belichtete Glasplatte aus der Kamera des Teleskops. Sie muss in der Dunkelkammer entwickelt werden.' },
    fotografie: { name: 'Entwickelte Platte', desc: 'Ein Negativ des Nachthimmels – Sterne erscheinen als dunkle Punkte.', use: () => RH.puzzle('photo'), useLabel: 'Ansehen [E]' },
    liber: { name: 'Liber Veritatis', desc: 'Das Buch der Wahrheit. Schwer, angesengt, voller Namen.' },
    ordensring: { name: 'Ordensring', desc: 'Ein Siegelring mit einer stilisierten Feder. Innen eingraviert: »S. – Hamburg«. Er gehörte dem Mann aus dem Turm.', doc: 'aufraeumer_liste' },
    visitenkarte: { name: 'Visitenkarte', desc: 'Schweres Büttenpapier, an einer Ecke blutig. Der Mann aus dem Turm hat sie verloren.', doc: 'visitenkarte' },
    dienstmarke: { name: 'Dienstmarke Nr. 1417', desc: 'Eine Kriminaldienstmarke aus dem Matsch des Innenhofs. Sie gehört Paul Brandt, deinem Assistenten. Er sollte in Berlin sein.' },
    brechstange: { name: 'Brechstange', desc: 'Ein schweres Brecheisen aus Brenners Werkzeugschrank, an der Spitze verrostet.' }
  };
  RH.ARTS.forEach(a => { RH.ITEMS['siegel_' + a] = { name: 'Siegel der ' + RH.ART_NAMES[a], desc: 'Buchstabe: ' + RH.SEAL_LETTER[a] }; });

  /* ----------------------------------------------------------- Katalog */
  RH.CATALOG = {
    A: 'Atlas Coelestis (Sternatlas), Folio. Standort: {Observatorium}. – Aristoteles, Organon. – Alberti, L. B.: De cifris (Abschrift).',
    B: 'Boethius: De institutione arithmetica – De institutione musica. Randnotiz: »Erst die Zahl, dann der Klang, dann das Maß, dann die Sterne.«',
    C: 'Chiffrierscheibe nach Alberti. Gebrauch: Die innere Scheibe um die {Schlüsselzahl} weiterdrehen. Den Geheimbuchstaben auf dem inneren Ring suchen, den Klartext außen ablesen.\nDer Schlüssel des Ordens ist stets {die Zahl der freien Künste}.',
    D: 'Dürer, Albrecht: »Melencolia I«, Kupferstich. Bemerkenswert das {magische Quadrat}: Jede Zeile, jede Spalte und jede Diagonale ergibt die Summe {34}. Dürer versteckte darin das Jahr des Stichs.',
    E: 'Euklid: Elemente, Bücher I–XIII. – Echo und Narziss, Ovid, Metamorphosen III.',
    K: 'Kessler, Albrecht (Magister): »Über den Gehorsam der Schüler« (1898). Quer über die Karte, mit rotem Stift: {»Lektion VII«}.',
    G: 'Gespenstergeschichten von Rabenhorst, gesammelt von Schülern, 1912. Kapitel 3: »Die drei vom Hof«. In Winternächten, so heißt es, stehen drei Jungen barfuß zwischen den Gräbern und zählen. Wer sie zählen hört, hat noch drei Tage. Jemand hat mit Bleistift an den Rand geschrieben: {»Unsinn. – A. K.«}',
    H: 'Hamburg, Kolleg St. Ansgar – Schwesterhaus? Verweis gestrichen. Prag, Wien: ebenso gestrichen.',
    L: 'Lyra (Leier), Sternbild des Sommerhimmels. Siehe Atlas Coelestis, Tafel V. – »Die Leier des Orpheus«, Ausleihe: {C. Wendt}, nie zurückgegeben.',
    M: 'Morgenstern, Elias: »Über die Tonkunst der Alten« (1902); »Sterne über Rabenhorst« (1911). Ein Lesezeichen: ein getrocknetes Edelweiß.',
    O: 'Orden der Stillen Feder: Keine Einträge. Jemand hat mit Bleistift dazugeschrieben: »Natürlich nicht.« – Daneben ein Kürzel: »S.«',
    S: 'Stille Feder – siehe O. Sprachrohre, Einbau 1919: Rechnung an Prof. Morgenstern. »Für alle Räume einschließlich der Krypta.«',
    R: 'Rhetorica ad Herennium.',
    T: 'Tonkunde, kleine. Standort: {Musikzimmer}. – Teleskopbau für Liebhaber (1907).',
    V: 'Liber Veritatis – {Signatur gelöscht}. Vermerk in roter Tinte: »Entfernt auf Anordnung des Magisters, Winter 1871.«',
    W: 'Wendt, Clara – Leserkarte. Ausgeliehen: Atlas Coelestis; Kleine Tonkunde; Ovid. Letzter Eintrag: 21. Dezember 1919. Darunter, mit frischer Tinte: {»zurückgegeben, 21. Dezember 1931«}.'
  };

  /* ---------------------------------------------------------- Dokumente */
  const D = RH.DOCS = {};
  D.brief = { title: 'Brief auf dem Tisch der Halle', text:
    'Kommissar Voss,\n\n' +
    'sechs Wochen jagen Sie mich nun. Sechs Lektionen habe ich erteilt, sechs Siegel genommen. Die Zeitungen nennen mich den {Lehrmeister}. Der Name gefällt mir.\n\n' +
    'Die siebte Lektion beginnt heute Nacht. Hier, in dem Haus, in dem alles begann. Sie sind nicht zufällig hier, und Sie wissen das.\n\n' +
    'Das Portal bleibt verschlossen, bis Sie verstanden haben. Die Siegel habe ich im Haus verborgen, so wie man hier alles verbirgt. Finden Sie alle {sieben}. Hinter dem Tor in der Tiefe wartet die Antwort.\n\n' +
    'Beginnen Sie bei der Zeit. Die Uhr in dieser Halle steht still seit der Nacht, in der Sie zuletzt hier waren. {Bringen Sie sie in Gang.}\n\n' +
    'Willkommen zurück.\n– E. M.' };
  D.akte = { title: 'Ermittlungsakte »Lehrmeister«', text:
    'Mordkommission Berlin, Kriminalkommissar H. Voss. Stand: 21.12.1931.\n\n' +
    '{1. Augustin Falk}, Philologe, 9.11. – Zuhause am Schreibtisch. Mund mit schwarzem Faden vernäht. Auf der Brust ein Zettel: »schweigen – schwieg – geschwiegen«. Siegel {Grammatica}.\n\n' +
    '{2. Eberhard Lind}, Landgerichtsrat, 15.11. – Erhängt im leeren Schwurgerichtssaal. In der Hand die Grabrede, die er 1919 in Rabenhorst hielt. Siegel {Rhetorica}.\n\n' +
    '{3. Dorothea Krell}, Bankierswitwe, 22.11. – Am Rechenrahmen sitzend. Drei Kugeln mit ihrem Blut rot gefärbt. Siegel {Arithmetica}.\n\n' +
    '{4. Cornelius Weyde}, Dirigent, 29.11. – Mit einer Violinsaite erdrosselt, im Orchestergraben der Staatsoper. Siegel {Musica}.\n\n' +
    '{5. Friederike Asch}, Architektin, 6.12. – In einem mit Kreide gezogenen Kreis, der Zirkel in ihrer Brust. Siegel {Geometria}.\n\n' +
    '{6. Beatrix Holm}, Astronomin, 13.12. – Unter der Kuppel der Sternwarte Treptow. Auf ihren Augen zwei Silbermünzen. Siegel {Astronomia}.\n\n' +
    'Gemeinsamkeit: Alle sechs saßen 1919 im Rat des {Kollegs Rabenhorst}. An jedem Tatort fehlte ein Messingsiegel aus dem Besitz des Opfers.\n\n' +
    'Offen: Wo ist das siebte Siegel (Dialectica)? Es gehört dem letzten lebenden Ratsmitglied – {Großmeister Albrecht Kessler}, 81. Kessler ist seit gestern unauffindbar.\n\n' +
    'Randnotiz in Ihrer eigenen Schrift: »Warum schickt er mir Briefe? Warum mir?«' };
  D.zeitung = { title: 'Zeitungsausschnitt, 24. Dezember 1919', text:
    '{GROSSFEUER IM KOLLEG RABENHORST}\n\n' +
    'In der Nacht vom 22. auf den 23. Dezember brach im Ostflügel des Internats Rabenhorst ein Feuer aus. Zwei Menschen fanden den Tod: die Schülerin {Clara Wendt} (18) und der Hausmeister {Ignaz Brenner}.\n\n' +
    'Ein Primaner wurde bewusstlos im Schnee vor dem Ostflügel gefunden und überlebte. An die Nacht kann er sich nicht erinnern.\n\n' +
    'Magister Albrecht Kessler sprach von einer umgestürzten Petroleumlampe. Die große Standuhr in der Eingangshalle blieb um {zehn vor drei} stehen, als das Feuer die Hauptleitung erreichte.\n\n' +
    'Das Kolleg wird geschlossen.' };
  D.inschrift = { title: 'Messingtafel über dem Kamin', text:
    '{SEPTEM ARTES LIBERALES}\nDie sieben freien Künste, in der Ordnung, in der sie gelehrt werden:\n\n' +
    'Das Trivium – die Künste des Wortes:\n   I. Grammatica   II. Dialectica   III. Rhetorica\n\n' +
    'Das Quadrivium – die Künste der Zahl:\n   IV. Arithmetica   V. Musica   VI. Geometria   VII. Astronomia\n\n' +
    'Darunter hat jemand mit einem Messer etwas in das Holz geritzt: »Und welche Kunst lehrt das Schweigen?«' };
  D.portal = { title: 'Eingeritzt in das Portal', text: 'Unter dem Türklopfer, tief in das Holz geschnitten:\n\n»{NIHIL OCCULTUM QUOD NON REVELABITUR}«\n\nNichts ist verborgen, das nicht offenbar werden wird.\n\nDie Schnitte sind frisch. Holzspäne liegen noch auf der Schwelle.' };
  D.notiz_sessel = { title: 'Zettel auf dem Lesesessel', text:
    'Ein Zettel in Morgensterns zittriger Altersschrift, datiert Juni 1931:\n\n»Die Schreibtischlade hat ein Buchstabenschloss bekommen. Das Wort ist der {Name meines treuesten Gefährten}.\n\nSie fragt jede Nacht, ob ich es ihnen erzählen werde. Ich weiß es nicht mehr. Ich bin müde.«\n\n– E. M.' };
  D.kaefig = { title: 'Messingschild am Vogelkäfig', text: '{CORVUS}\n\nTreuer Wächter dieses Hauses\nseit dem Winter 1911\n\nDer Käfig ist verschlossen. Auf seinem Boden liegt ein toter Rabe, vertrocknet, die Federn grau vor Staub. Die Futterschale ist leer. Daneben, säuberlich aufgereiht: sieben ausgerissene Schwanzfedern.' };
  D.leeres_blatt = { title: 'Ein leeres Blatt', text: 'Das Papier scheint unbeschrieben. Doch es ist leicht gewellt, als wäre es einmal feucht gewesen, und es riecht schwach nach {Zitrone}.\n\nEin alter Trick, den jeder Schuljunge kennt. Das Blatt braucht {Wärme}.' };
  D.zitronenbrief = { title: 'Das erwärmte Blatt', ink: P.w2, text:
    'In der Hitze erscheinen bräunliche Buchstaben – Geheimtinte aus Zitronensaft:\n\n' +
    '»Die {Melancholie} trägt ihr Jahr {unter sich} – in der {Mitte}, versteckt unter Tinte. Wer es entziffert, öffnet, was hinter dem Toten hängt.\n\nDie {Lupe} liegt bei den Büchern.\n\nPS: Sie haben früher schneller gedacht, Hagen.«' };
  D.pult = { title: 'Notiz am Lesepult', text:
    'Mit Schreibmaschine getippt, ohne Unterschrift:\n\n»Die Scheibe ruht dort, wo die Chiffren schlafen – im {Zettelkatalog}, unter dem {ersten Buchstaben} dessen, was sie ist.\n\nDann ziehen Sie die Bände, die die Vitrine verlangt – {in genau dieser Reihenfolge}. Falk hat sie mir damals beigebracht. Bevor ich ihm den Mund zunähte.«' };
  D.vitrine = { title: 'Inschrift auf der Vitrine', text:
    'In den Messingrahmen der Vitrine sind drei Wörter graviert. Die Gravur ist neu:\n\n          {UHJOA · TLLY · ISBA}\n\nDarunter, kleiner: »Ziehe der Reihe nach, was dir die Worte nennen.«' };
  D.katalog_c = { title: 'Karteikarte »C«', text: 'Chiffrierscheibe nach Alberti. Gebrauch: Die innere Scheibe um die {Schlüsselzahl} weiterdrehen. Den Geheimbuchstaben auf dem inneren Ring suchen, den Klartext außen ablesen.\nDer Schlüssel des Ordens ist stets {die Zahl der freien Künste}.' };
  D.kessler = { title: 'Leichenschau: Albrecht Kessler', text:
    'Kessler sitzt am Kopfende der Tafel, als hätte er den Vorsitz. Er ist seit höchstens {zwei Stunden} tot. Das Blut ist noch nicht ganz geronnen.\n\n' +
    'Ein tiefer Schnitt am Hals, sauber, von links nach rechts. Der Täter stand hinter ihm. Keine Abwehrverletzungen – er hat seinen Mörder gekannt oder nicht kommen hören.\n\n' +
    'Vor ihm liegen zwei Karten. Auf der einen steht {WAHR}, auf der anderen {FALSCH}. Beide sind unbeschrieben auf der Rückseite.\n\n' +
    'Sein Siegelring fehlt. Am Finger nur ein heller Streifen Haut.\n\n' +
    'Der Mörder ist noch im Haus.' };
  D.tischordnung = { title: 'Karte neben Kesslers Teller', text:
    '»Kommissar, rekonstruieren Sie die Tafel vom 22. Dezember 1919. Der Rat speiste hier, während der Ostflügel brannte. Niemand stand auf.\n\n' +
    '· {Falk} saß wie stets an der {Fensterseite}, ganz im {Westen}.\n' +
    '· Die {Astronomin} saß {nicht} an der Fensterseite.\n' +
    '· Der {Musiker} saß an der Fensterseite, ganz im {Osten}.\n' +
    '· Die {Mathematikerin} saß {zwischen zwei Herren}.\n' +
    '· Die {Geometerin} saß Falk {genau gegenüber}.\n' +
    '· Der {Rhetor} saß dem {Musiker} gegenüber.\n\n' +
    'Kessler saß am Kopfende. Er sitzt dort immer noch.«' };
  D.schuppen = { title: 'Zettel im Holzschuppen', text:
    'Vergilbt, mit Reißzwecke an die Tür geheftet:\n\nTurmschlüssel wieder verlegt. Hab ein {Zahlenschloss} an die Turmtür gehängt. Die Zahl ist das {Geburtsjahr unseres Fräuleins Clara} – die hat mir so oft beim Uhrwerk geholfen, das vergess ich nie.\n– I. Brenner, Hausmeister, 1919\n\nAuf dem Boden des Schuppens: ein leerer {Petroleumkanister}. Daneben frische Fußspuren im Matsch. Kleine Füße.' };
  D.redner = { title: 'Sockel der Rednerbüste', text: '{RHETORICA}\n\n»Ich spreche nur zu dem, der antwortet. Vier Fragen stelle ich; wer viermal richtig antwortet, dem öffne ich den Mund.«\n\nJemand hat Eberhard Linds Namen unter die Inschrift gekratzt und durchgestrichen.' };
  D.kapelle = { title: 'Tafel neben dem Altar', text:
    '»Das Licht der Wahrheit fällt durch das {westlichste Fenster}. Lenke es durch das Haus Gottes, bis es den {Kristall} erreicht.\n\nDie Spiegel gehorchen der Hand, die sie dreht.«\n\n(Jeder Spiegel lässt sich drehen. Ein Spiegel lenkt den Lichtstrahl um einen rechten Winkel ab.)' };
  D.turm_tafel = { title: 'Wartungsvorschrift für das Uhrwerk', text:
    'Gez. I. Brenner, 1912\n\n' +
    '1. Das {Antriebsrad} dreht sich, vom Gewicht gezogen, stets {im Uhrzeigersinn}.\n' +
    '2. Das {Zeigerwerk} muss sich {ebenfalls im Uhrzeigersinn} drehen – sonst läuft die Uhr rückwärts.\n' +
    '3. Zwei ineinandergreifende Räder drehen sich {gegenläufig}.\n' +
    '4. Räder, die sich überschneiden, lassen sich nicht aufstecken.\n' +
    '5. Greifen Räder so ineinander, dass eines in beide Richtungen zugleich gedreht würde, {verklemmt} das Werk.\n\n' +
    'Das große Ersatzrad liegt zur Wartung in der {Werkstatt im Labor}.' };
  D.tonkunde = { title: '»Kleine Tonkunde« – aufgeschlagen', text:
    '{Von den deutschen Tonnamen}\n\nDie weißen Tasten heißen C, D, E, F, G, A und {H}. Was der Engländer »B« nennt, heißt bei uns {H}; unser {B} ist der Ton einen Halbton darunter.\n\n' +
    'Erniedrigte Töne erhalten die Endung -es: so wird aus E das {Es}, gesprochen wie der Buchstabe {S}.\n\n' +
    '{Von Wörtern in Tönen}\n\nSo lassen sich Wörter spielen: B-A-C-H ist eine berühmte Tonfolge. Schumann schrieb A-S-C-H, indem er für das S den Ton {Es} setzte.\n\nAm Rand, mit Bleistift: »Weyde hat das nie verstanden.«' };
  D.notenblatt = { title: 'Notenblatt auf dem Flügel', text:
    'Ein Blatt ohne Noten. Fünf leere Takte, und darüber, in Blockbuchstaben:\n\n          »{Spiele, was vom Feuer blieb.}«\n\nDas Papier ist an den Rändern angesengt. An einer Ecke klebt ein Stück verkohlter Haut. Oder Leder. Du willst es nicht genauer wissen.' };
  D.entwickler = { title: 'Anleitung zur Plattenentwicklung', text:
    'Die belichtete Platte nur bei {Rotlicht} handhaben!\n\n' +
    'Für eine Platte genau {4 Maß} Entwickler in die Schale gießen – zu viel verschleiert das Bild, zu wenig lässt es blass.\n\n' +
    'Zur Verfügung stehen: die {Vorratsflasche (8 Maß, voll)}, ein Messbecher zu {5} und einer zu {3 Maß}. Durch geschicktes Umgießen findet sich jedes Maß.' };
  D.labor_tafel = { title: 'Kreidetafel im Labor', text: 'Alte Kreide, verwischt:\n\n»8 – 5 – 3 … {4?}«\n\nDarunter in runder Mädchenschrift: »Nicht schätzen, Herr Professor! Umgießen!«\n\nUnd darunter, mit frischer Kreide, in derselben Schrift: »Immer noch nicht schätzen.«' };
  D.observatorium = { title: 'Kärtchen am Teleskop', text: 'An das Messinggehäuse geklemmt:\n\n»Richte mich dorthin, {wohin sie blickte} – Sternbild und hellster Stern. Holm hat die Platte belichtet, in ihrer letzten Nacht hier oben. Sie steckt noch in der Kamera.«' };
  D.galerie = { title: 'Messingschild unter dem Porträt', text: '{Clara Wendt}\n1901 – 1919\n\n»Sie hörte die Musik der Sphären.«\n\nDie Leinwand ist an einer Stelle aufgeschlitzt – quer über das Gesicht. Der Schnitt ist alt.' };
  D.krypta = { title: 'Inschrift über dem Tor', text: '{NIHIL OCCULTUM QUOD NON REVELABITUR}\n\nSieben Vertiefungen sind im Halbkreis in den Stein gearbeitet, nummeriert von I bis VII. Unter dem Tor dringt Kerzenlicht hervor. Jemand ist dahinter.' };
  D.morgenstern = { title: 'Leichenschau: der offene Sarkophag', text:
    'Unter dem Leichentuch liegt ein alter Mann. Die Haut ist pergamentartig, eingefallen. Er ist seit {Monaten} tot – kühl und trocken gelagert.\n\n' +
    'Auf dem Sargdeckel, mit Kreide: {Prof. Elias Morgenstern, 1858 – 1931}.\n\n' +
    'Morgenstern ist tot. Schon seit dem Sommer. Er kann die Briefe nicht geschrieben haben.\n\n' +
    'Wer ist dann {E. M.}?\n\n' +
    'Neben dem Leichnam liegt ein Strauß Trockenblumen. Und ein Zettel: »Du hättest nicht zur Polizei gehen sollen, Vater. Du hättest einfach weiter schweigen sollen. Das konntest du doch immer so gut.«' };
  D.liber = { title: 'Liber Veritatis – die letzten Seiten', text:
    'Winter 1871. Prüfung der Standhaftigkeit.\nJ. Albers, 16 – in den Wald geschickt. {Nicht zurückgekehrt.}\nM. Roth, 17 – auf das Turmdach. {Gestürzt.}\nH. Lenz, 15 – in die Krypta eingeschlossen. {Erfroren.}\nAufsicht: A. Kessler.\n\n' +
    '…\n\n' +
    '22. Dezember 1919. Maßnahme gegen die Schülerin C. Wendt, die dieses Buch entwendet hat. Beschluss des Rates: einstimmig.\n' +
    'Ausführung: {H. Voss, Primaner}, trug auf Anweisung des Magisters zwei Kanister Petroleum in den Ostflügel.\n' +
    'Ergebnis: Ostflügel zerstört. C. Wendt, I. Brenner tot. Das Buch gilt als verbrannt.\n\n' +
    'Gez. A. Kessler, Magister.' };
  D.aufraeumer_liste = { title: 'Notizbuch des Mannes aus dem Turm', text:
    'Ein schmales schwarzes Notizbuch. Auf der ersten Seite ein Stempel: eine Feder in einem Kreis.\n\n' +
    '»Auftrag S., 19.12.1931. Rabenhorst bereinigen.\n\n' +
    '– Das Buch sicherstellen. Unversehrt.\n– Die Wendt: {beseitigen}.\n– A. Kessler: {beseitigen}, falls er redet. (Erledigt sich wohl von selbst.)\n– Kommissar {H. Voss}: {beseitigen}. Weiß zu viel, auch wenn er es nicht weiß.\n\n' +
    'Treffpunkt danach: Hamburg, Speicherstadt, Block O. Kennwort: Stille.«\n\n' +
    'Dein Name. In derselben ordentlichen Handschrift wie die anderen.' };
  D.visitenkarte = { title: 'Visitenkarte', text:
    'Schweres Büttenpapier, an einer Ecke mit Blut verschmiert. Geprägt, nicht gedruckt:\n\n          {Senator Dr. Konrad Seelhorst}\n          Hamburg · Harvestehuder Weg\n\n' +
    'Auf der Rückseite, mit Bleistift: »Rabenhorst. Das Buch. Keine Zeugen.«\n\n' +
    'S. – Seelhorst. Ein Hamburger Senator. Ein Mann, den man nicht verhaftet. Nicht ohne Beweise.' };
  D.clara_notiz = { title: 'Zettel neben dir', text:
    'In runder, sorgfältiger Schrift:\n\n»Sie bluten. Ich habe die Wunde verbunden. Bilden Sie sich nichts darauf ein – Sie werden noch gebraucht.\n\n' +
    'Ruhen Sie sich aus. Dann holen Sie mir die restlichen Siegel.\n\n' +
    'Den Revolver behalte ich vorerst. Er gefällt mir.\n\n– C.«' };
  D.brandt_notiz = { title: 'Notizbuch von Kriminalassistent P. Brandt', text:
    '21.12. – Voss verlässt um 19 Uhr das Präsidium, ohne Abmeldung. Er hat seit Tagen nicht geschlafen. Er spricht mit niemandem. Ich folge ihm.\n\n' +
    '22:40 – Rabenhorst. Sein Wagen am Tor. Das Portal ist zu. Ich gehe um die Mauer herum.\n\n' +
    '23:05 – Jemand im Hof. Eine Frau? Sie hält eine Laterne. Sie winkt mir.\n\n' +
    'Sie lächelt –\n\nDer Rest der Seite ist leer. Am Rand ein dunkler, verwischter Fingerabdruck.' };
  D.kellerwand = { title: 'Die Wand', text:
    'Die ganze Wand ist bedeckt. Zeitungsausschnitte über die Lehrmeister-Morde, sorgfältig ausgeschnitten. Fotos der sechs Opfer, jedes mit einem Kreuz. Ein Grundriss von Rabenhorst. Rote Fäden.\n\n' +
    'In der Mitte: {Fotos von dir}. Vor dem Präsidium am Alexanderplatz. In der Straßenbahn. Vor deiner Wohnung, nachts, durch das Fenster.\n\n' +
    'Darunter ein Zeitungsfoto eines Mannes mit grauem Bart bei einer Senatssitzung in Hamburg. Sein Gesicht ist mit einem Fragezeichen übermalt. Daneben nur: {»S.?«}\n\n' +
    'Zwölf Jahre. Sie hat zwölf Jahre hier unten gelebt.' };
  D.kreide_keller = { title: 'Kreide an der Kellertür', text: 'Brenners krakelige Schrift, verblasst:\n\n»Winter 1919 bestellt:\n{Kohle} 7 Zentner\n{Holz} 3 Ster\n{Koks} 9 Sack\n\nWerkzeugschrank – Zahlen wie auf dem Schild.«' };
  D.drohung = { title: 'Zettel in der Tasche des Toten', text:
    'In Kesslers Westentasche, mehrfach gefaltet, ein Telegramm vom 19. Dezember 1931:\n\n»RABENHORST IST NUR DAS ERSTE HAUS STOP DIE BRUDERSCHAFT IN HAMBURG PRAG UND WIEN WEISS BESCHEID STOP SCHWEIGEN SIE WEITER STOP – S.«\n\nWer ist {S.}?' };

  /* ---------------------------------------------------------- Tagebuch */
  RH.DIARY_ORDER = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12'];
  const DI = (id, date, text) => { D[id] = { title: 'Tagebuch C. W. – ' + date, text, diary: true, ink: P.b1 }; };
  DI('d1', '2. September 1919', 'Mein erster Tag in Rabenhorst. Das Haus ist kalt und riecht nach Bohnerwachs und alten Büchern.\n\nProfessor Morgenstern hat mich in der Halle empfangen, neben der großen Uhr. Er hat mich angesehen, als würde er mich kennen.\n\nIm Treppenhaus stand ein großer, stiller Junge aus der Prima und hat mir den Koffer getragen, ohne ein Wort. {H.} heißt er. Die anderen sagen, er sei Kesslers Liebling.');
  DI('d2', '19. September 1919', 'Es gibt einen Orden im Kolleg. Die »Stille Feder«. Die Besten werden eingeladen und müssen nachts Prüfungen bestehen.\n\nIch habe den Professor gefragt. Er ist ganz blass geworden. »Halte dich fern davon, Clara. Versprich es mir.«\n\nH. ist schon aufgenommen. Er hat es mir nicht gesagt, aber ich habe den Ring gesehen.');
  DI('d3', '8. Oktober 1919', 'In der Bibliothek habe ich eine alte Ausleihliste gefunden. Ein Buch namens »{Liber Veritatis}« wurde 1871 »auf Anordnung des Magisters« entfernt.\n\nIm selben Winter starben drei Schüler. Drei Unfälle in einem Winter. Ihre Gräber liegen im Innenhof. Niemand bringt ihnen Blumen.');
  DI('d4', '30. Oktober 1919', 'Der Rat tagt jeden Donnerstag im Speisesaal. Falk, Lind, Krell, Weyde, Asch, Holm. Und Kessler am Kopfende.\n\nIch habe an der Tür gelauscht. Sie sprachen über mich. Kessler sagte: »Das Mädchen stellt zu viele Fragen.« Holm lachte. Weyde sagte gar nichts. Das war das Schlimmste.');
  DI('d5', '14. November 1919', 'Ich habe Mamas Briefe noch einmal gelesen. Sie schreibt von einem »E.«, der Musik und Sterne liebte und den sie nicht heiraten durfte.\n\nProfessor Morgenstern liebt die Musik und die Sterne. Ich traue mich nicht, ihn zu fragen.');
  DI('d6', '27. November 1919', 'Kessler hat mich nach der Andacht in der Kapelle abgefangen. Er stand ganz nah, ich konnte den Tabak riechen.\n\n»Neugier, Fräulein Wendt, ist eine Tugend für Katzen. Und wir wissen, wie es den Katzen ergeht.«\n\nH. stand hinter ihm und sah zu Boden.');
  DI('d7', '20. Dezember 1919', 'Ich habe das Buch. Brenner hat mir den Schlüssel zu Kesslers Schrank besorgt. Er glaubt, ich bringe es zur Polizei. Wie rührend.\n\nIch habe einen besseren Plan. Ein Mädchen, das tot ist, kann niemand mehr bestrafen. Ich brauche nur ein Feuer. Und jemanden, der es trägt.\n\nH. tut alles, was auf einem Zettel mit Kesslers Unterschrift steht. Ich übe die Unterschrift seit drei Abenden. Sie wird gut.');
  DI('d8', '21. Dezember 1919', 'Vater hat es mir gesagt, vor meinem Porträt in der Galerie. {Er ist mein Vater.} Er hat geweint.\n\nIch habe ihn umarmt und dabei überlegt, ob er mir nützlich sein wird. Er wird.\n\nMarta schläft ab morgen in meinem Zimmer, weil ihre Kammer zu kalt ist. Ich habe es so eingerichtet. Sie hat sich so bedankt.');
  DI('d9', '4. August 1931', 'Zwölf Jahre habe ich nicht in dieses Buch geschrieben.\n\nVater ist tot. Er wollte im Juni zur Polizei gehen, mit allem, was er über mich weiß. Ich habe ihm sein Herzmittel nicht mehr gegeben. Es hat zwei Tage gedauert. Er hat die ganze Zeit meinen Namen gesagt.\n\nDas Buch hat er versteckt, hinter sieben Prüfungen. Er wusste, dass ich keine Geduld habe. Ich brauche jemanden, der sie hat.');
  DI('d10', '10. November 1931', 'Falk war der Erste. Er hat versucht zu sprechen, als der Faden schon durch die Lippen ging. Ich habe zugesehen, bis er es aufgab.\n\nIch hatte geglaubt, es würde sich wie Gerechtigkeit anfühlen.\n\nEs fühlt sich besser an.');
  DI('d11', '20. November 1931', 'Sie haben einen Kommissar auf den Fall gesetzt. {Hagen Voss.} Natürlich ihn.\n\nEr erinnert sich an nichts, sagen sie. Gut. Er wird die Siegel einsammeln, eines nach dem anderen, und mir das Tor öffnen. Er wird glauben, er ermittelt.\n\nIch werde ihm dabei helfen. Mit Vaters Rohren.');
  DI('d12', '21. Dezember 1931', 'Kessler ist gekommen, allein. Alte Männer sind eitel. Ich habe mir Zeit gelassen.\n\nHeute Nacht kommt H. Und sein Assistent, der Junge mit den guten Augen, ist ihm gefolgt. Ich habe ihn vom Turm aus gesehen. Gut. Ein Urteil ist nur etwas wert, wenn es etwas kostet.\n\nAus Vaters Notizbuch weiß ich jetzt auch, wer mich damals aus dem Feuer getragen hat. Ich habe lange gelacht.\n\nIch hätte ihn brennen lassen.');

  /* ------------------------------------------------------------- Hinweise */
  const f = () => RH.S.f;
  RH.HINTS = [
    { id: 'brief', title: 'Was ist das hier überhaupt?', when: () => !f().readLetter,
      tiers: ['Auf dem runden Tisch in der Halle liegt ein Brief. Lies ihn.', 'Geh zum kleinen runden Tisch mitten in der Halle und drücke [E].'] },
    { id: 'uhr', title: 'Die Standuhr in der Halle', when: () => f().readLetter && !f().clockSolved,
      tiers: [
        'Der Brief sagt: Beginne bei der Zeit. Auf welche Stunde soll die Uhr wohl zeigen? Die Uhr selbst verrät es dir.',
        '»Stell mich auf die Stunde des Feuers.« – Wann brannte es? Lies den Zeitungsausschnitt auf dem Tisch.',
        'Laut Zeitung blieb die Uhr um zehn vor drei stehen. Stell die Zeiger auf {2:50} und stoß das Pendel an.'] },
    { id: 'kerzen', title: 'Die dunkle Tafel über dem Kamin', when: () => f().readLetter && !f().litCandelabra,
      tiers: [
        'Über dem Kamin hängt eine Tafel, aber es ist zu dunkel. Du brauchst Licht.',
        'Vielleicht hat jemand Streichhölzer liegen lassen. Durchsuche die Garderobe in der Halle.',
        'Nimm die Streichhölzer aus dem Mantel an der Garderobe und zünde damit den Kerzenleuchter neben der Tafel an.'] },
    { id: 'schublade', title: 'Die verschlossene Schreibtischlade', when: () => f().clockSolved && !f().drawerOpen,
      tiers: [
        'Im Arbeitszimmer hat Morgenstern sich eine Notiz hinterlassen. Sie liegt auf dem Lesesessel.',
        'Das Wort ist der Name seines treuesten Gefährten. Wer wacht seit Jahren in diesem Haus? Sieh dir den Vogelkäfig genauer an.',
        'Auf dem Schild am Käfig steht {CORVUS}. Das ist das Wort für das Schloss der Schreibtischlade.'] },
    { id: 'blatt', title: 'Das leere Blatt', when: () => RH.has('leeres_blatt'),
      tiers: [
        'Ein leeres Blatt, das nach Zitrone riecht … Kinder schreiben so Geheimbotschaften.',
        'Zitronensaft wird durch Wärme sichtbar. Wo findest du Wärme?',
        'Zünde den Kamin im Arbeitszimmer mit den Streichhölzern an und halte das Blatt davor.'] },
    { id: 'duerer', title: 'Der Tresor hinter dem Porträt', when: () => RH.has('zitronenbrief') && !f().safeOpen,
      tiers: [
        '»Die Melancholie trägt ihr Jahr unter sich.« Im Arbeitszimmer hängt ein Kupferstich namens »Melencolia I«.',
        'Auf dem Stich ist ein Zahlenquadrat, aber winzig. Mit der Lupe aus der Bibliothek kannst du es lesen. Die Karteikarte »D« im Bibliothekskatalog verrät außerdem: Jede Reihe ergibt 34.',
        'Die zwei verdeckten Zahlen in der Mitte der untersten Reihe sind 15 und 14. Das Jahr ist {1514}. Gib es am Tresor hinter Morgensterns Porträt ein.'] },
    { id: 'scheibe', title: 'Die Inschrift auf der Vitrine', when: () => f().libraryOpen && !f().vitrineOpen,
      tiers: [
        'Die Notiz am Lesepult erklärt, wo die Scheibe liegt: im Zettelkatalog, unter dem ersten Buchstaben dessen, was sie ist.',
        'Eine Chiffrierscheibe beginnt mit C. In der Schublade C liegt sie samt Anleitung. Der Schlüssel ist die Zahl der freien Künste.',
        'Es gibt sieben freie Künste: Stell die Scheibe auf Verschiebung {7}. Die Inschrift bedeutet NACHT · MEER · BLUT.',
        'Zieh am Regal der Grammatik die Bücher NOX AETERNA (Nacht), MARE TENEBRARUM (Meer) und SANGUIS ET CINIS (Blut) – in dieser Reihenfolge.'] },
    { id: 'tisch', title: 'Die Tischordnung im Speisesaal', when: () => f().diningOpen && !f().seatsSolved,
      tiers: [
        'Sieh dir die sechs Porträts an. Was die Personen in der Hand halten, verrät ihren Beruf. Dann lies Falks Notiz auf dem Tisch.',
        'Falk sitzt im Nordwesten (N1), der Musiker Weyde im Nordosten (N3). Wer sitzt zwischen zwei Herren?',
        'Norden, von West nach Ost: {Falk, Krell, Weyde}. Süden, von West nach Ost: {Asch, Holm, Lind}.'] },
    { id: 'redner', title: 'Die Büste im Innenhof', when: () => f().courtyardOpen && !f().riddlesSolved,
      tiers: [
        'Die Büste stellt vier Rätsel. Lies sie in Ruhe, die Antworten sind einzelne Wörter.',
        'Städte ohne Häuser – denk an Papier. Was antwortet, ohne gefragt zu sein? Was gehört dir, wird aber von anderen benutzt?',
        'Die Antworten lauten: {KARTE}, {ECHO}, {NAME} und {SCHWEIGEN}.'] },
    { id: 'turmtuer', title: 'Das Zahlenschloss am Turm', when: () => f().courtyardOpen && !f().towerUnlocked,
      tiers: [
        'Der Hausmeister hat dazu sicher etwas aufgeschrieben. Sieh im Holzschuppen nach.',
        'Brenner wählte Claras Geburtsjahr. Auf dem kleinen Friedhof im Innenhof liegt ihr Grab.',
        'Clara Wendt wurde {1901} geboren.'] },
    { id: 'kapelle', title: 'Das Licht in der Kapelle', when: () => f().chapelOpen && !f().mirrorsSolved,
      tiers: [
        'Das Licht fällt durch das westlichste Fenster nach unten. Jeder Spiegel lenkt es um 90 Grad ab. Dreh sie, bis der Strahl den Kristall trifft.',
        'Der Strahl muss um die Bankreihen herum: erst nach Süden, am ersten Spiegel nach Osten, im Mittelgang nach Süden, ganz unten nach Osten, rechts außen nach Norden und oben nach Westen zum Kristall.',
        'Spiegel oben links, oben Mitte und unten Mitte: Spiegelfläche von links oben nach rechts unten (»\\«). Unten rechts: von links unten nach rechts oben (»/«). Oben rechts wieder »\\«. Den Spiegel ganz links unten brauchst du nicht.'] },
    { id: 'zahnrad', title: 'Das Uhrwerk im Turm', when: () => f().sawClockwork && !f().gearsSolved,
      tiers: [
        () => RH.has('zahnrad') ? 'Lies die Wartungsvorschrift im Turm. Antrieb und Zeigerwerk müssen sich beide im Uhrzeigersinn drehen.' : 'Für den untersten Zapfen fehlt ein großes Rad. Die Wartungstafel im Turm sagt, wo es ist.',
        'Das große Rad passt nur auf den Zapfen direkt neben dem Antrieb. Von dort führt eine Kette aus Zapfen nach oben zum Zeigerwerk.',
        'Großes Rad auf den Zapfen rechts neben dem Antrieb, ein kleines darüber, das mittlere schräg oben rechts. Den Zapfen ganz oben rechts frei lassen, sonst verklemmt sich das Werk.'] },
    { id: 'klavier', title: 'Der Flügel im Musikzimmer', when: () => f().galerieVisited && !f().pianoSolved,
      tiers: [
        '»Spiele, was vom Feuer blieb.« Was bleibt übrig, wenn etwas verbrannt ist?',
        'ASCHE. Die »Kleine Tonkunde« im Musikzimmer erklärt, wie man Buchstaben als Töne spielt. S klingt wie Es.',
        'Spiele die Töne {A – Es – C – H – E}. Es ist die schwarze Taste links neben E, H die weiße Taste links neben dem nächsten C.'] },
    { id: 'platte', title: 'Die Fotoplatte', when: () => (RH.has('fotoplatte') || f().plateDeveloped) && !RH.has('fotografie') && !f().telescopeSolved,
      tiers: [
        'Eine belichtete Platte muss entwickelt werden. Im Labor gibt es eine Dunkelkammer.',
        'Du brauchst genau 4 Maß. Fülle den 5er-Becher, gieße damit den 3er voll, und arbeite dich so voran.',
        'Lösung: 8→5, 5→3, 3→8, 5→3, 8→5, 5→3. Jetzt sind genau {4 Maß im 5er-Becher}. Gieße diesen in die Schale.'] },
    { id: 'teleskop', title: 'Das Einstellrad des Teleskops', when: () => f().observatoryVisited && !f().telescopeSolved,
      tiers: [
        () => RH.has('fotografie') ? 'Sieh dir die entwickelte Platte im Inventar an und vergleiche das Sternmuster mit den Tafeln im Sternatlas. Vorsicht: Die Platte ist gedreht.' : 'Das Teleskop will wissen, wohin Clara blickte. Ihre letzte Aufnahme steckt noch in der Kamera.',
        'Clara liebte die Leier des Orpheus. Ein kleines Parallelogramm unter einem sehr hellen Stern.',
        'Stelle {LYRA} und {WEGA} ein und richte das Fernrohr aus.'] },
    { id: 'tor', title: 'Das Tor in der Krypta', when: () => f().cryptVisited && !f().doorOpen,
      tiers: [
        () => RH.sealCount() < 7 ? 'Du hast erst ' + RH.sealCount() + ' von 7 Siegeln. Im Journal siehst du, welche noch fehlen.' : 'Alle Siegel gehören in die sieben Vertiefungen. Aber in welcher Reihenfolge?',
        'Die Tafel über dem Kamin in der Halle nennt die Ordnung der Künste: erst das Trivium, dann das Quadrivium.',
        'Grammatica, Dialectica, Rhetorica, Arithmetica, Musica, Geometria, Astronomia – die Buchstaben ergeben {VERITAS}.'] },
    { id: 'keller', title: 'Raus aus dem Keller', when: () => RH.S.room === 'keller' && !RH.S.f.escapedCellar,
      tiers: [
        () => !RH.S.f.ropesCut ? 'Du bist gefesselt. Neben dir glitzert etwas auf dem Boden. Glas?' : !RH.has('taschenlampe') ? 'Deine Lampe muss hier irgendwo liegen. Taste dich zur Treppe vor.' : !RH.has('brechstange') ? 'Brenners Werkzeugschrank hat ein Zahlenschloss. An der Kellertür steht mit Kreide, was er bestellt hat. Und auf dem Schrank steht die Reihenfolge.' : 'Die Kohlenrutsche führt nach draußen. Die Luke klemmt – dafür ist die Brechstange.',
        'Der Schrank trägt das Schild »Kohle – Holz – Koks«. Die Kreide an der Tür nennt die Mengen.',
        'Der Code ist {739}: Kohle 7, Holz 3, Koks 9. Mit der Brechstange öffnest du die Luke der Kohlenrutsche.'] },
    { id: 'leiche', title: 'Der Mann aus dem Turm', when: () => f().ambush === 'shot' && !f().bodySearched,
      tiers: [
        'Der Mann, den du erschossen hast, liegt noch im Turm. Vielleicht trug er etwas bei sich.',
        'Seine Leiche liegt ganz unten im Uhrturm, neben dem Pendel. Steig die Leitern hinab und untersuche ihn.'] },
    { id: 'karte', title: 'Die Karte im Turm', when: () => f().ambush === 'spared' && !f().cardTaken,
      tiers: [
        'Der Angreifer hat im Turm etwas verloren. Sieh dich dort noch einmal um.',
        'Auf den Dielen der Ebene, auf der du angegriffen wurdest, liegt eine blutige Karte. Untersuche sie.'] },
    { id: 'wohin', title: 'Wo geht es weiter?', when: () => {
      const F = f();
      return F.readLetter && F.clockSolved && !RH.HINTS.some(h => h.id !== 'wohin' && h.id !== 'kerzen' && h.id !== 'blatt' && h.id !== 'brief' && h.when());
    },
      tiers: [() => {
        const F = f();
        if (!F.studyOpen) return 'Der Messingschlüssel passt in die Tür zum Arbeitszimmer, rechts in der Halle.';
        if (!F.libraryOpen) return 'Mit dem Bibliotheksschlüssel öffnest du die Tür links in der Halle.';
        if (!F.diningOpen) return RH.has('speisesaalschluessel') ? 'Der Speisesaal liegt oben links in der Halle.' : 'Der Tresor im Arbeitszimmer wartet noch.';
        if (!F.courtyardOpen) return RH.has('kreuzgangschluessel') ? 'Die Tür oben rechts in der Halle führt zum Innenhof.' : 'Der Speisesaal hat sein Geheimnis noch nicht preisgegeben.';
        if (!F.chapelOpen) return RH.has('kapellenschluessel') ? 'Die Kapelle liegt im Nordwesten des Innenhofs.' : 'Die Büste im Innenhof hat noch Fragen.';
        if (!F.towerUnlocked) return 'Der Uhrturm im Nordosten des Innenhofs ist noch verschlossen.';
        if (!F.galerieVisited) return 'Steig im Uhrturm hinauf; auf halber Höhe führt eine Tür in die Galerie.';
        if (!F.laborOpen) return 'Der Flügel im Musikzimmer an der Galerie birgt noch etwas.';
        if (!RH.has('zahnrad') && !F.gearsSolved) return 'Im Labor liegt etwas, das im Turm gebraucht wird.';
        if (!F.gearsSolved) return 'Das Uhrwerk oben im Turm steht still.';
        if (!F.observatoryVisited) return 'Das Observatorium am Ende der Galerie ist jetzt offen.';
        if (!F.mirrorsSolved) return 'Die Kapelle birgt noch ein Siegel.';
        if (RH.sealCount() < 7) return 'Dir fehlt noch ein Siegel. Sieh im Journal nach, welches.';
        return 'Unter der Kapelle liegt die Krypta. Dort wartet das Tor.';
      }] }
  ];

  /* ------------------------------------------------------- Abspann */
  RH.CREDITS = [
    ['RABENHORST', 'Prolog: Die siebte Lektion'],
    ['Geschichte & Rätsel', 'Sieben Prüfungen, zwölf Tagebuchseiten, zwei Enden'],
    ['Grafik', 'vollständig prozedural erzeugte Pixelkunst'],
    ['Musik & Klang', 'in Echtzeit synthetisiert mit der Web Audio API'],
    ['Zitate', 'Nihil occultum quod non revelabitur – frei nach Matthäus 10,26'],
    ['Fortsetzung folgt', 'Kommissar Voss ermittelt weiter – Akte II: Das Haus in Hamburg']
  ];
})();
