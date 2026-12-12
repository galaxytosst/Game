/* =========================================================================
   RABENHORST – Geschichte: Dokumente, Tagebuch, Gegenstände, Siegel,
   Hinweise (Corvus), Uhrzeit, Zustands-Helfer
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
    if (n === 7) await RH.corvus('Kraa! Alle sieben Siegel! Das Tor in der Krypta erwartet dich.');
    else if (n === 1) await RH.corvus('Kraa! Das erste Siegel. Sechs fehlen noch. Im Journal [J] behältst du den Überblick.');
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
    streichhoelzer: { name: 'Streichhölzer', desc: 'Eine Schachtel Schwedenhölzer aus der Manteltasche. Noch etwa ein Dutzend darin.' },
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
    liber: { name: 'Liber Veritatis', desc: 'Das Buch der Wahrheit. Schwer, angesengt, voller Namen.' }
  };
  RH.ARTS.forEach(a => { RH.ITEMS['siegel_' + a] = { name: 'Siegel der ' + RH.ART_NAMES[a], desc: 'Buchstabe: ' + RH.SEAL_LETTER[a] }; });

  /* ----------------------------------------------------------- Katalog */
  RH.CATALOG = {
    A: 'Atlas Coelestis (Sternatlas), Folio. Standort: {Observatorium}. – Aristoteles, Organon. – Alberti, L. B.: De cifris (Abschrift).',
    B: 'Boethius: De institutione arithmetica – De institutione musica. Randnotiz: »Erst die Zahl, dann der Klang, dann das Maß, dann die Sterne.«',
    C: 'Chiffrierscheibe nach Alberti. Gebrauch: Die innere Scheibe um die {Schlüsselzahl} weiterdrehen. Den Geheimbuchstaben auf dem inneren Ring suchen, den Klartext außen ablesen.\nDer Schlüssel des Ordens ist stets {die Zahl der freien Künste}.',
    D: 'Dürer, Albrecht: »Melencolia I«, Kupferstich. Bemerkenswert das {magische Quadrat}: Jede Zeile, jede Spalte und jede Diagonale ergibt die Summe {34}. Dürer versteckte darin das Jahr des Stichs.',
    E: 'Euklid: Elemente, Bücher I–XIII. – Echo und Narziss, Ovid, Metamorphosen III.',
    K: 'Kessler, Albrecht (Magister): »Über den Gehorsam der Schüler« (1898). Die Karte ist eingerissen.',
    L: 'Lyra (Leier), Sternbild des Sommerhimmels. Siehe Atlas Coelestis, Tafel V. – »Die Leier des Orpheus«, Ausleihe: {C. Wendt}, nie zurückgegeben.',
    M: 'Morgenstern, Elias: »Über die Tonkunst der Alten« (1902); »Sterne über Rabenhorst« (1911). Ein Lesezeichen: ein getrocknetes Edelweiß.',
    O: 'Orden der Stillen Feder: Keine Einträge. Jemand hat mit Bleistift dazugeschrieben: »Natürlich nicht.«',
    R: 'Rhetorica ad Herennium. – Rabenkunde: »Corvus corax, der Kolkrabe, kann menschliche Laute nachahmen.«',
    T: 'Tonkunde, kleine. Standort: {Musikzimmer}. – Teleskopbau für Liebhaber (1907).',
    V: 'Liber Veritatis – {Signatur gelöscht}. Vermerk in roter Tinte: »Entfernt auf Anordnung des Magisters, Winter 1871.«',
    W: 'Wendt, Clara – Leserkarte. Ausgeliehen: Atlas Coelestis; Kleine Tonkunde; Ovid. Letzter Eintrag: 21. Dezember 1919.'
  };

  /* ---------------------------------------------------------- Dokumente */
  const D = RH.DOCS = {};
  D.brief = { title: 'Ein Brief, versiegelt mit schwarzem Wachs', text:
    'An dich, die beste Feder, die ich je unterrichten durfte –\n\n' +
    'wenn du diese Zeilen liest, bin ich nicht mehr. Verzeih mir, dass ich dich in dieser Winternacht nach Rabenhorst gerufen habe – mein Notar hatte Anweisung, das Telegramm erst nach meinem Tod abzuschicken. Das Kolleg steht seit dem Brand leer, doch die Wahrheit, die es verbirgt, darf nicht mit mir begraben werden.\n\n' +
    'Ich habe sieben Prüfungen hinterlassen, eine für jede der {sieben freien Künste}. Jede verwahrt ein Siegel. Nur wer alle sieben besitzt, öffnet das Tor in der Tiefe. Was dahinter liegt, musst du selbst beurteilen.\n\n' +
    'Das Portal wird sich hinter dir schließen – nicht aus Bosheit, sondern weil man vor der Wahrheit nicht davonlaufen soll. Beginne bei der Zeit: Die alte Uhr in der Halle steht seit jener Nacht still. {Bring sie wieder in Gang.}\n\n' +
    'Mein alter Rabe wird über dich wachen. Er weiß mehr, als er sagt.\n\n' +
    'In Dankbarkeit,\nProf. Elias Morgenstern' };
  D.zeitung = { title: 'Zeitungsausschnitt, 24. Dezember 1919', text:
    '{GROSSFEUER IM KOLLEG RABENHORST}\n\n' +
    'In der Nacht vom 22. auf den 23. Dezember brach im Ostflügel des ehrwürdigen Kollegs Rabenhorst ein Feuer aus. Zwei Menschen fanden den Tod: die Studentin {Clara Wendt} (18) und der Hausmeister {Ignaz Brenner}.\n\n' +
    'Nach Auskunft des Magisters Albrecht Kessler sei eine umgestürzte Kerze die Ursache gewesen. Augenzeugen berichten, die große Standuhr in der Eingangshalle sei in jener Nacht um {zehn vor drei} stehen geblieben – genau zu der Stunde, als die Glocke Alarm schlug.\n\n' +
    'Das Kolleg wird bis auf Weiteres geschlossen.' };
  D.inschrift = { title: 'Messingtafel über dem Kamin', text:
    '{SEPTEM ARTES LIBERALES}\nDie sieben freien Künste, in der Ordnung, in der sie gelehrt werden:\n\n' +
    'Das Trivium – die Künste des Wortes:\n   I. Grammatica   II. Dialectica   III. Rhetorica\n\n' +
    'Das Quadrivium – die Künste der Zahl:\n   IV. Arithmetica   V. Musica   VI. Geometria   VII. Astronomia\n\n' +
    '»Was der Reihe nach erlernt wird, öffnet der Reihe nach.«' };
  D.portal = { title: 'Eingeritzt in das Portal', text: 'Unter dem Türklopfer, kaum lesbar, mit einem Messer in das Holz geritzt:\n\n»{NIHIL OCCULTUM QUOD NON REVELABITUR}«\n\nNichts ist verborgen, das nicht offenbar werden wird.' };
  D.notiz_sessel = { title: 'Zettel auf dem Lesesessel', text:
    'Für mein vergessliches Ich:\n\nDie Schreibtischlade hat ein Buchstabenschloss bekommen. Das Wort ist der {Name meines treuesten Gefährten} – wer ihn kennt, kennt auch das Schloss.\n\nDie Bibliothek bleibt verschlossen, bis sich jemand Würdiges findet.\n\n– E. M.' };
  D.kaefig = { title: 'Messingschild am Vogelkäfig', text: '{CORVUS}\n\nTreuer Wächter dieses Hauses\nseit dem Winter 1911\n\n»Er spricht wenig und vergisst nichts.«' };
  D.leeres_blatt = { title: 'Ein leeres Blatt', text: 'Das Papier scheint unbeschrieben. Doch es ist leicht gewellt, als wäre es einmal feucht gewesen, und es riecht ganz schwach nach {Zitrone}.\n\nHält man es schräg gegen das Licht, ahnt man Linien – aber lesen kann man nichts. Vielleicht braucht es {Wärme}.' };
  D.zitronenbrief = { title: 'Das erwärmte Blatt', ink: P.w2, text:
    'In der Hitze des Feuers sind bräunliche Buchstaben erschienen – Geheimtinte aus Zitronensaft:\n\n' +
    '»Die {Melancholie} trägt ihr Jahr {unter sich} – in der {Mitte}, versteckt unter Tinte.\n\nWer es entziffert, öffnet, was hinter mir hängt.\n\nDie {Lupe} liegt bei den Büchern.«' };
  D.pult = { title: 'Notiz am Lesepult', text:
    'Für den Gebrauch durch Ordensmitglieder:\n\nDie Scheibe ruht dort, wo die Chiffren schlafen – im {Zettelkatalog}, unter dem {ersten Buchstaben} dessen, was sie ist.\n\nWer ihr Geheimnis lüftet, ziehe die Bände, die die Vitrine verlangt – {in genau dieser Reihenfolge}.' };
  D.vitrine = { title: 'Inschrift auf der Vitrine', text:
    'In den Messingrahmen der Vitrine sind drei Wörter graviert. Keines davon ist Deutsch oder Latein:\n\n          {UHJOA · TLLY · ISBA}\n\nDarunter, kleiner: »Ziehe der Reihe nach, was dir die Worte nennen.«' };
  D.katalog_c = { title: 'Karteikarte »C«', text: RH.CATALOG.C };
  D.tischordnung = { title: 'Notiz von Augustin Falk', text:
    'Erinnerung an das letzte Mahl des Rates, Winter 1871.\nWer die Ordnung wiederherstellt, erhält, was unter dem Tisch liegt.\n\n' +
    '· Ich, {Falk}, saß wie stets an der {Fensterseite}, ganz im {Westen}.\n' +
    '· Die {Astronomin} saß {nicht} an der Fensterseite – sie wollte die Sterne später vom Turm aus sehen.\n' +
    '· Der {Musiker} saß an der Fensterseite, ganz im {Osten}.\n' +
    '· Die {Mathematikerin} saß {zwischen zwei Herren}.\n' +
    '· Die {Geometerin} saß mir {genau gegenüber}.\n' +
    '· Der {Rhetor} saß dem {Musiker} gegenüber.' };
  D.schuppen = { title: 'Zettel im Holzschuppen', text:
    'Turmschlüssel wieder mal verlegt. Hab ein {Zahlenschloss} an die Turmtür gehängt.\n\nDie Zahl ist das {Geburtsjahr unseres Fräuleins Clara} – die hat mir so oft beim Uhrwerk geholfen, das vergess ich nie.\n\n– I. Brenner, Hausmeister' };
  D.redner = { title: 'Sockel der Rednerbüste', text: '{RHETORICA}\n\n»Ich spreche nur zu dem, der antwortet. Vier Fragen stelle ich; wer viermal richtig antwortet, dem öffne ich den Mund.«' };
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
    'Erhöhte Töne erhalten die Endung -is (Cis, Fis), erniedrigte die Endung -es: so wird aus E das {Es}, gesprochen wie der Buchstabe {S}.\n\n' +
    '{Von Wörtern in Tönen}\n\nSo lassen sich Wörter spielen: B-A-C-H ist eine berühmte Tonfolge. Schumann schrieb A-S-C-H, indem er für das S den Ton {Es} setzte.' };
  D.notenblatt = { title: 'Notenblatt auf dem Flügel', text:
    'Ein Blatt ohne Noten. Nur fünf leere Takte, und darüber in Morgensterns feiner Schrift:\n\n          »{Spiele, was vom Feuer blieb.}«\n\nIn der Ecke eine kleine Zeichnung: ein Häufchen grauer Staub und eine erloschene Kerze.' };
  D.entwickler = { title: 'Anleitung zur Plattenentwicklung', text:
    'Die belichtete Platte nur bei {Rotlicht} handhaben!\n\n' +
    'Für eine Platte genau {4 Maß} Entwickler in die Schale gießen – zu viel verschleiert das Bild, zu wenig lässt es blass.\n\n' +
    'Zur Verfügung stehen: die {Vorratsflasche (8 Maß, voll)}, ein Messbecher zu {5} und einer zu {3 Maß}. Eine weitere Teilung gibt es nicht. Durch geschicktes Umgießen findet sich jedes Maß.' };
  D.labor_tafel = { title: 'Kreidetafel im Labor', text: 'Kreide, verwischt:\n\n»8 – 5 – 3 … {4?}«\n\nDarunter in Claras runder Schrift: »Nicht schätzen, Herr Professor! Umgießen!«' };
  D.observatorium = { title: 'Kärtchen am Teleskop', text: 'An das Messinggehäuse geklemmt:\n\n»Richte mich dorthin, {wohin sie blickte} – Sternbild und hellster Stern. Die letzte Aufnahme liegt noch in der Kamera.«\n\n– E. M.' };
  D.galerie = { title: 'Messingschild unter dem Porträt', text: '{Clara Wendt}\n1901 – 1919\n\n»Sie hörte die Musik der Sphären.«' };
  D.krypta = { title: 'Inschrift über dem Tor', text: '{NIHIL OCCULTUM QUOD NON REVELABITUR}\n\nSieben Vertiefungen sind im Halbkreis in den Stein gearbeitet, nummeriert von I bis VII.' };
  D.letzter_brief = { title: 'Morgensterns letzter Brief', text:
    'Du hast es geschafft. Ich wusste es.\n\n' +
    'Vor dir liegt der {Liber Veritatis}. Seit 1871 verzeichnet er die »Prüfungen« des Ordens der Stillen Feder: Schüler, die man nachts in den Winterwald, auf das Turmdach, in die Krypta schickte. Drei kehrten im Winter 1871 nicht zurück. Der junge Assistent, der sie hinausschickte, hieß {Albrecht Kessler}.\n\n' +
    'Clara fand das Buch. Kessler wusste es. In der Nacht des 22. Dezember 1919 ließ er den Ostflügel brennen, um es zu vernichten. Clara rettete es hierher – und lief zurück, um Brenner zu holen. Keiner von beiden kam heraus.\n\n' +
    '{Clara war meine Tochter.} Ich habe es ihr zu spät gesagt.\n\n' +
    'Kessler ist heute Großmeister des Ordens und ein angesehener Mann. Mit diesem Buch kann man ihn zur Rechenschaft ziehen – und den Orden zerstören, dem auch du einmal angehören solltest. Oder man bewahrt das Schweigen, wie es der Orden seit jeher tut, und wird selbst sein Magister, um ihn von innen zu ändern.\n\n' +
    'Ich kann diese Wahl nicht mehr treffen. Du kannst es.\n\n– Elias Morgenstern' };
  D.liber = { title: 'Liber Veritatis – eine Seite', text:
    'Winter 1871. Prüfung der Standhaftigkeit.\n\nJ. Albers, 16 Jahre – in den Wald geschickt. {Nicht zurückgekehrt.}\nM. Roth, 17 Jahre – auf das Turmdach. {Gestürzt.}\nH. Lenz, 15 Jahre – in die Krypta eingeschlossen. {Erfroren.}\n\nAufsicht: A. Kessler, Assistent.\n\nDarunter, in einer anderen, zitternden Schrift: »Möge Gott uns vergeben, denn die Welt wird es nicht erfahren.«' };

  /* ---------------------------------------------------------- Tagebuch */
  RH.DIARY_ORDER = ['d1', 'd2', 'd3', 'd4', 'd5', 'd6', 'd7', 'd8', 'd9', 'd10', 'd11', 'd12'];
  const DI = (id, date, text) => { D[id] = { title: 'Claras Tagebuch – ' + date, text, diary: true, ink: P.b1 }; };
  DI('d1', '2. September 1919', 'Heute bin ich in Rabenhorst angekommen. Das Haus ist alt und kalt und wunderschön. Die anderen Mädchen tuscheln über mich, weil ich ein Stipendium habe und keinen Vater.\n\nProfessor Morgenstern hat mich in der Halle empfangen, neben der großen Uhr. Er hat mich angesehen, als würde er mich kennen. Er sagte: »Willkommen zu Hause.« Seltsam.');
  DI('d2', '19. September 1919', 'Es gibt einen geheimen Orden im Kolleg! Die »Stille Feder«. Die Besten werden eingeladen, heißt es, und müssen nachts Prüfungen bestehen.\n\nIch habe Professor Morgenstern gefragt. Er ist ganz blass geworden und hat den Globus so heftig gedreht, dass er fast vom Ständer fiel. »Halte dich fern davon, Clara. Versprich es mir.«');
  DI('d3', '8. Oktober 1919', 'In der Bibliothek, hinter der dritten Regalreihe, habe ich eine alte Ausleihliste gefunden. Ein Buch namens »{Liber Veritatis}« wurde 1871 »auf Anordnung des Magisters« entfernt.\n\nIm selben Winter sind drei Schüler gestorben. Ein Unfall, steht in der Chronik. Drei Unfälle in einem Winter?');
  DI('d4', '30. Oktober 1919', 'Die sechs Porträts im Speisesaal sind der Rat des Ordens von 1871. Sie aßen in jener Nacht zusammen, während draußen die Schüler ihre Prüfungen ablegten.\n\nAuf keinem der Bilder ist Kessler zu sehen. Aber in der Chronik steht, er habe in jener Nacht »die Aufsicht« gehabt. Er war damals kaum älter als ich.');
  DI('d5', '14. November 1919', 'Ich habe Mamas Briefe noch einmal gelesen. Sie schreibt von einem »E.«, der Musik und Sterne liebte und den sie nicht heiraten durfte.\n\nProfessor Morgenstern liebt die Musik und die Sterne. Er hat Mamas Augenfarbe sofort gewusst, ohne dass ich sie ihm genannt habe. Ich traue mich nicht, ihn zu fragen.');
  DI('d6', '27. November 1919', 'Kessler hat mich heute nach der Andacht in der Kapelle abgefangen. Er stand ganz nah, ich konnte den Tabak riechen.\n\n»Neugier, Fräulein Wendt, ist eine Tugend für Katzen. Und wir wissen, wie es den Katzen ergeht.«\n\nIch habe gezittert, bis ich in meinem Zimmer war.');
  DI('d7', '3. Dezember 1919', 'Herr Brenner nimmt mich manchmal mit in den Uhrturm. Er sagt, ich hätte »Uhrmacherhände«. Heute haben wir das große Rad ausgebaut, weil es klemmt; es liegt jetzt im Labor zur Reparatur.\n\nVon hier oben sieht man das ganze Kolleg. Brenner sagt, er habe 1871 schon hier gearbeitet. Er habe die Jungen gesehen, wie sie in den Wald gingen. Dann hat er lange nichts mehr gesagt.');
  DI('d8', '10. Dezember 1919', 'Er hat es mir gesagt. In der Galerie, vor meinem Porträt, das er heimlich hat malen lassen.\n\n{Er ist mein Vater.}\n\nIch habe geweint und gelacht und ihn umarmt. Er hat gesagt, er habe sich zwanzig Jahre lang geschämt. Ich habe gesagt, dafür haben wir jetzt keine Zeit mehr. Wir haben noch so viele Jahre.');
  DI('d9', '15. Dezember 1919', 'Ich komponiere ein Stück für Vater, zu Weihnachten. Es beginnt mit einem Motiv aus Buchstaben, wie bei Schumann.\n\nKessler kam heute ins Musikzimmer und blieb hinter mir stehen. »Schön«, sagte er. »Papier brennt übrigens auch sehr schön.« Dann ging er.');
  DI('d10', '18. Dezember 1919', 'Vater und ich fotografieren nachts die Sterne. Mein liebstes Sternbild ist die {Leier} – die Leier des Orpheus, der in die Unterwelt hinabstieg, um seine Liebste zurückzuholen.\n\nVater sagt, ich habe ein gutes Auge. Die Platten entwickeln wir unten im Labor bei Rotlicht. Er misst immer Pi mal Daumen, ich rechne nach.');
  DI('d11', '20. Dezember 1919', 'Letzte Aufnahme des Jahres. Ich habe das Fernrohr auf meine Leier gerichtet, auf {Wega}, den hellsten Stern, wie immer zuerst. Die Platte steckt noch in der Kamera; wir entwickeln sie nach Weihnachten.\n\nIch habe das Buch gefunden. Den Liber Veritatis. Es lag in Kesslers Schrank. Ich habe es mitgenommen. Morgen erzähle ich Vater alles.');
  DI('d12', '22. Dezember 1919, nachts', 'Ich schreibe hier unten in der Krypta, beim Kerzenlicht.\n\nRauch. Der ganze Ostflügel brennt. Ich habe das Buch hierher gebracht, hinter das alte Tor, wo es niemand sucht. Vater weiß, wo.\n\nHerr Brenner ist noch oben im Turm, er hat Alarm geläutet. Er kommt nicht allein heraus, sein Bein –\n\nIch gehe zurück und hole ihn. Es ist nicht weit.\n\nWenn jemand dies findet: Die Wahrheit muss ans Licht. Für die drei Jungen. Für Brenner. Für');

  /* ------------------------------------------------------------- Hinweise */
  const f = () => RH.S.f;
  RH.HINTS = [
    { id: 'brief', title: 'Was ist das hier überhaupt?', when: () => !f().readLetter,
      tiers: ['Kraa. Auf dem runden Tisch in der Halle liegt ein Brief. Lies ihn.', 'Geh zum kleinen runden Tisch mitten in der Halle und drücke [E].'] },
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
        () => RH.sealCount() < 7 ? 'Du hast erst ' + RH.sealCount() + ' von 7 Siegeln. Kraa. Im Journal siehst du, welche noch fehlen.' : 'Alle Siegel gehören in die sieben Vertiefungen. Aber in welcher Reihenfolge?',
        'Die Tafel über dem Kamin in der Halle nennt die Ordnung der Künste: erst das Trivium, dann das Quadrivium.',
        'Grammatica, Dialectica, Rhetorica, Arithmetica, Musica, Geometria, Astronomia – die Buchstaben ergeben {VERITAS}.'] },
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
    ['RABENHORST', 'Ein Escape-Room in der Nacht der Wintersonnenwende'],
    ['Geschichte & Rätsel', 'Sieben Prüfungen, zwölf Tagebuchseiten, zwei Enden'],
    ['Grafik', 'vollständig prozedural erzeugte Pixelkunst'],
    ['Musik & Klang', 'in Echtzeit synthetisiert mit der Web Audio API'],
    ['Zitate', 'Nihil occultum quod non revelabitur – frei nach Matthäus 10,26'],
    ['Gewidmet', 'allen, die nachts in Bibliotheken bleiben']
  ];
})();
