/* =========================================================================
   RABENHORST – Leben in den Räumen: zusätzliche Fundstücke, Leichen, Zeichen,
   Kunst und kleine Details (Katze, Mäuse, Motten, Tropfen) samt Dokumenten.
   Wird nach rooms.js geladen und ergänzt die Raumdefinitionen.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, TS = RH.TS;
  const F = () => RH.S.f;
  const say = (t, o) => RH.say(t, o);
  const voss = t => RH.say(t, { who: 'Voss' });
  const D = RH.DOCS;

  /* ============================================================ Dokumente */
  D.entwurf_polizei = { title: 'Briefentwurf, zerknüllt', text:
    'Handschrift Morgensterns, Juni 1931. Mehrfach durchgestrichen und neu angesetzt:\n\n' +
    '»Sehr geehrter Herr Polizeipräsident,\n\nich habe zu lange geschwiegen. Was in der Nacht vom 22. Dezember 1919 in Rabenhorst geschah, war kein Unfall und {nicht nur das Werk des Magisters}. Ich werde am {1. Juli} aussagen, vollständig, auch gegen {die, die ich liebe}.\n\n' +
    'Ich bitte Sie, einen Beamten zu schicken, dem man vertrauen kann. Man erzählt mir, ein junger Kommissar Voss –«\n\n' +
    'Hier bricht der Entwurf ab. Der Rest des Blattes ist leer. Unten, in kleiner, zittriger Schrift: »Ich kann es nicht abschicken.«' };
  D.schwarzes_brett = { title: 'Das Schwarze Brett', text:
    'Vergilbte Anschläge, Dezember 1919:\n\n' +
    '· {Ruderclub:} Weihnachtsregatta abgesagt. Mannschaftsaufstellung entfällt.\n' +
    '· {Strafarbeit} für Primaner H. Voss: fünf Seiten Cicero, wegen unentschuldigten Fehlens am Abend des 21.12.\n' +
    '· {Küche sucht Hilfe.} Auskunft bei Fräulein Marta Kühn.\n' +
    '· Fundsache: ein Siegelring ohne Gravur, abzuholen beim Magister.\n\n' +
    'Und ein einzelner Zettel, weiß und neu, in roter Tinte:\n\n»{Willkommen zurück, Hagen.} Dein Zimmer ist bereit. Zweiter Stock, linke Tür.«' };
  D.pokal = { title: 'Ruderclub Rabenhorst – Regatta 1919', text:
    'In der Vitrine steht ein Pokal: »Achter-Regatta, 1. Platz, 1919«. Daneben ein Foto in schwarzem Rahmen.\n\n' +
    'Acht Jungen mit Ruderblättern auf der Treppe. In der Mitte {H. Voss}, Schlagmann, ein ernster, großer Junge. Hinter ihm eine Hand auf seiner Schulter. Der Ärmel trägt die Manschette eines Magisters.\n\n' +
    'Auf der Rückseite des Fotos, in Kesslers Schrift: »{Der Junge, der alles tut, was man ihm sagt.}«' };
  D.beichtbuch = { title: 'Beichtbuch des Kaplans Anselm Brosch', text:
    '»21. Dezember 1919. Das Mädchen Wendt kam um Mitternacht. Sie kniete nicht. Sie fragte mich, ob Gott ein Opfer annehme, das {nicht freiwillig} kommt, wenn es einem größeren Zweck dient. Ich fragte, wer das Opfer sei. Sie lächelte und sagte: Eine, die niemand vermisst. Ich habe nicht verstanden. Ich habe sie gesegnet.\n\n' +
    '23. Dezember. Der Ostflügel ist abgebrannt. Man hat zwei Tote geborgen. Ich weiß, was ich weiß. Das Beichtgeheimnis bindet mich. Ich verfluche es.\n\n' +
    'Januar 1920. Ich esse nicht mehr. Ich knie hier, bis jemand fragt. {Niemand fragt.}«' };
  D.nischen = { title: 'Die Nischenwand der Krypta', text:
    'In den Stein sind Nischen gehauen, jede mit einem Leichnam in grauem Tuch und einem Namensschild:\n\n' +
    '· {A. THALHEIM, Magister, 1871 – 1899}\n· {W. BREDOW, Magister, 1899 – 1911}\n\n' +
    'Darüber, in kleineren Lettern: »{Dem Himmel gegeben}.« Das Wort »gegeben« ist nachträglich eingemeißelt, tiefer als der Rest.\n\n' +
    'Die dritte Nische ist leer. Das Schild darunter ist neu und hell:\n\n          {HAGEN VOSS · 1900 – ______}\n\nDas Sterbedatum fehlt noch.' };
  D.versuchsprotokoll = { title: 'Versuchsprotokoll Nr. 41', text:
    'Handschrift Morgensterns. Datum: 14. November 1919.\n\n' +
    '»Silbersalzplatten, belichtet sechs Stunden gegen Wega. Befund: Auf {jeder} Platte erscheint ein achter Stern, 0,4 Grad nördlich der Leier. Er steht in keinem Atlas. Auch auf den unbelichteten Kontrollplatten erscheint er. Er ist seit Oktober heller geworden.\n\n' +
    'C. nennt ihn den {Zähler}. Sie sagt, er zähle die Jahre bis zu etwas. Ich habe die Abstände nachgerechnet: 1871, 1888, 1897, 1906, 1919. Ich habe aufgehört zu rechnen.\n\n' +
    'Ich schlafe nicht mehr.«' };
  D.skizzenbuch = { title: 'Claras Skizzenbuch', text:
    'Bleistift und Buntstift, sorgfältig und liebevoll:\n\n' +
    '· »{Vater im Schlafrock.} (Er sieht aus wie ein Kürbis mit Brille.)«\n' +
    '· »{Marta backt Plätzchen.} Verbrannt! Corvus hat eins gestohlen und zwei Tage lang nichts anderes gefressen.«\n' +
    '· »{Brenner schläft unter dem Pendel.} Die Uhr hat ihn berührt. Er behauptet, er habe nachgedacht.«\n' +
    '· »{H. mit Ruderblättern.} Er sieht aus wie ein Storch. Ich habe es ihm nicht gesagt.«\n\n' +
    'Die letzte beschriebene Seite, mit Bleistift, sehr fest aufgedrückt:\n\n»Ich zeichne nichts mehr. Es gibt nur noch ein Motiv.«\n\nDarunter ein einzelner, kreisrunder Wirbel aus Linien. In der Mitte ein Stern.' };
  D.trophaeen = { title: 'Die Gläser im Regal', text:
    'Sechs Einmachgläser, jedes mit einem Etikett in runder Schrift und einem Gegenstand darin:\n\n' +
    '· »F.« – eine {Brille} mit gesprungenem Glas\n· »L.« – eine {Füllfeder}\n· »K.« – eine {Perlenkette}\n· »W.« – eine {Violinsaite}, zu einer Schlinge gedreht\n· »A.« – ein {Zirkel}\n· »H.« – zwei {Silbermünzen}\n\n' +
    'Auf dem Brett daneben liegt ein siebtes Etikett ohne Glas: »{K.}« – Kessler. Und ein achtes. Das Papier ist noch leer. Nur ein Buchstabenpaar steht darauf: »{H. V.}«' };
  D.brenner_ritzung = { title: 'Kratzspuren am Balken', text:
    'In den Balken neben dem Skelett sind tiefe Spuren eingegraben, mit Fingernägeln, mit einem Taschenmesser, mit allem, was er hatte:\n\n' +
    '»{SIE HAT DIE TÜR ABGESCHLOSSEN.\nICH LÄUTE.}«\n\nDie Taschenuhr in seiner Knochenhand steht auf {2:50}. Er hat die Glocke geläutet, bis die Kette riss. Dann hat er gekratzt.' };
  D.kesslerring = { title: 'Unter der Silberhaube', text:
    'Auf einer Porzellanschale liegt, wie ein Nachtisch angerichtet, ein Siegelring mit der eingravierten Feder. Das Gold ist noch blutverschmiert. Innen: »{A. K. – Magister}«.\n\nAn die Schale gelehnt eine Karte, in runder Schrift:\n\n»{Der Nachtisch, Hagen.}«' };

  /* ======================================================= Katze & Spiegel */
  async function petCat() {
    const n = F().catPets = (F().catPets || 0) + 1;
    RH.audio.sfx(n === 2 ? 'meow' : 'purr');
    if (n === 1) { await say('Eine rotgetigerte Katze, auf einem Samtkissen eingerollt. Du streichst ihr über den Rücken. Sie schnurrt, ohne die Augen zu öffnen.'); await say('Am Halsband hängt ein Messingschild: »{Tintenfleck – gehört Marta K.}«'); await voss('Marta Kühn. Das Küchenmädchen von 1919. Die Katze kann nicht zwölf Jahre alt sein.'); await say('Doch. Sie kann. Und die Schale daneben ist frisch gefüllt.'); }
    else if (n === 2) { await say('Tintenfleck öffnet ein Auge, steht auf und legt dir eine tote Maus vor die Füße. Dann rollt sie sich wieder ein, sichtlich stolz.'); await say('Ein Geschenk. Du bist wahrscheinlich der erste Gast seit Langem.'); }
    else if (n === 3) { await say('Die Katze schnurrt nicht mehr. Sie sitzt aufrecht, die Ohren angelegt, und starrt zur Tür. Ihr Schwanz ist dick wie eine Flaschenbürste.'); RH.audio.sfx('creak'); }
    else await say('Tintenfleck blinzelt dich langsam an. Das heißt bei Katzen: Ich vertraue dir.');
  }
  async function mirrorAct() {
    const f = F();
    if (!f.mirrorOpen) {
      f.mirrorOpen = true;
      await say('Ein Standspiegel unter einem Tuch. Du ziehst es herunter.');
      RH.audio.sfx('sting');
      await say('Im dunklen Glas stehst du, bleich und müde. Und hinter dir, eine Handbreit entfernt, ein Gesicht unter einer Kapuze.');
      if (RH.horror && RH.settings.shock !== false) RH.horror.face = 0.08;
      await RH.wait(0.6);
      await say('Du fährst herum. Nichts. Nur die kalte Wand und der Geruch von Kohle.');
      await voss('Der Spiegel ist blind. Das Glas ist verzogen. Das ist es. Das ist alles.');
    } else await say(Math.random() < 0.5 ? 'Dein Spiegelbild blinzelt einen Herzschlag zu spät.' : 'Das Glas ist dunkel. Dein Spiegelbild sieht dich an, als wüsste es etwas.');
  }

  /* ======================================================= Platzierungen */
  let TOTAL = 0;
  function mark(id) {
    const s = F().seen || (F().seen = {});
    if (s[id]) return;
    s[id] = 1;
    const n = Object.keys(s).length;
    RH.toast('Detail entdeckt: {' + n + '} / ' + TOTAL);
  }
  RH.detailCount = () => ({ n: Object.keys((RH.S && RH.S.f.seen) || {}).length, total: TOTAL });
  // fügt Objekte hinzu; Objekte mit act zählen als »Detail«
  function add(room, list) {
    const R = RH.ROOMS[room];
    for (const o of list) {
      if (o.act) {
        const id = room + ':' + o.t + ':' + o.x + ':' + o.y, orig = o.act;
        TOTAL++;
        o.act = async (...a) => { mark(id); await orig(...a); };
      }
      R.objs.push(o);
    }
  }
  const docAct = (id, pre) => async () => { if (pre) await say(pre); await RH.showDoc(id); };
  const txt = (...t) => async () => { for (const s of t) await say(s); };
  const sconce = (x, y, oy) => ({ t: 'sconce', x, y, oy: oy || 0, lit: true });

  /* ----- Halle ----- */
  add('halle', [
    { t: 'noticeboard', x: 1.2, y: 3, oy: -8, act: docAct('schwarzes_brett') },
    { t: 'phone', x: 22.2, y: 3, oy: -8, act: txt('Ein Wandtelefon, Marke Mix & Genest. Kein Freizeichen, nur ein Knacken.', 'Das Kabel ist sauber durchtrennt. Die Schnittkanten glänzen noch. Das war heute.') },
    { t: 'trophycase', x: 6, y: 4, act: docAct('pokal') },
    { t: 'umbrellastand', x: 21.4, y: 4, act: txt('Ein Schirmständer: zwei schwarze Schirme, ein Gehstock mit Silberknauf, eingraviert »E. M.«', 'Und ein kleiner roter Kinderschirm, ganz hinten. Er ist trocken. Draußen regnet es seit Stunden.') },
    { t: 'bench', x: 1.3, y: 12, snow: false, act: txt('Eine Schulbank. Im Holz sind Namen eingeritzt, Generationen von Schülern. Drei Namen sind mit roter Farbe übermalt: Albers, Roth, Lenz.') },
    { t: 'bench', x: 20.6, y: 12, snow: false },
    { t: 'vase', x: 2.0, y: 14, act: txt('Eine Vase mit frischen Winterastern. Frisch. Das Wasser ist klar und jemand hat die Stiele schräg angeschnitten.', 'In einem Haus, das seit zwölf Jahren leer steht.') },
    { t: 'vase', x: 20.5, y: 14 },
    { t: 'cobweb', x: 1, y: 1 }, { t: 'cobweb', x: 22, y: 1, flip: true }
  ]);
  RH.ROOMS.halle.critter = 'mouse';

  /* ----- Arbeitszimmer ----- */
  add('arbeitszimmer', [
    { t: 'chesstable', x: 1.6, y: 10, king: true, act: txt('Eine Schachpartie, mitten im Spiel. Weiß hat Matt in zwei Zügen. Der schwarze König liegt umgekippt.', 'Neben dem Brett ein Zettel, mit Bleistift: »Schwarz gibt auf. – E.«') },
    { t: 'wastebasket', x: 4.2, y: 8, act: docAct('entwurf_polizei', 'Im Papierkorb liegen zerknüllte Briefbögen. Du glättest den obersten.') },
    { t: 'calendar', x: 13.4, y: 3, oy: -12, act: txt('Ein Wandkalender, Juni 1931. Bis zum 26. ist jeder Tag sorgfältig durchgestrichen. Der 1. Juli ist rot eingekreist.', 'Ab dem 27. ist nichts mehr durchgestrichen. Und die Tage danach hat jemand mit einem Messer aus dem Blatt geschnitten.') },
    { t: 'plant', x: 14.6, y: 9, dead: true },
    { t: 'papers', x: 8.5, y: 9, bw: 22, bh: 12, seed: 4 },
    { t: 'cobweb', x: 1, y: 1 }, { t: 'cobweb', x: 14, y: 1, flip: true }
  ]);

  /* ----- Bibliothek ----- */
  add('bibliothek', [
    { t: 'cat', x: 2.2, y: 10, act: petCat },
    { t: 'bowl', x: 3.9, y: 10.6, milk: true },
    { t: 'candlestand', x: 5.3, y: 11, lit: true },
    { t: 'papers', x: 21, y: 9, bw: 22, bh: 12, seed: 7, act: txt('Verstreute Karteikarten. Alle tragen denselben Eintrag: »Liber Veritatis – Signatur gelöscht.« Jemand hat sie gesucht. Und gesucht. Und gesucht.') }
  ]);
  RH.ROOMS.bibliothek.critter = 'mouse';

  /* ----- Speisesaal ----- */
  add('speisesaal', [
    { t: 'trolley', x: 3, y: 10, act: async () => { await say('Ein Servierwagen mit einer Silberhaube. Es riecht nicht nach Essen.'); await say('Du hebst die Haube an.'); RH.audio.sfx('sting'); await RH.showDoc('kesslerring'); F().cloche = true; } },
    { t: 'plant', x: 20.2, y: 11, dead: true },
    { t: 'cobweb', x: 1, y: 1 }, { t: 'cobweb', x: 19, y: 1, flip: true }
  ]);
  RH.ROOMS.speisesaal.critter = 'mouse';

  /* ----- Innenhof ----- */
  add('innenhof', [
    { t: 'swing', x: 21.5, y: 15, act: txt('Eine Kinderschaukel. Sie schwingt im Regen, langsam, regelmäßig, als wäre vor einem Augenblick jemand abgesprungen.') },
    { t: 'doll', x: 23.6, y: 16, act: txt('Eine Stoffpuppe mit nur einem Knopfauge. Auf dem Schürzchen steht in Kinderschrift: »Clara«.', 'Sie ist trocken. Mitten im Regen, mitten im Matsch. Jemand hat sie eben erst hingelegt.') },
    { t: 'wheelbarrow', x: 24.8, y: 18, act: txt('Eine Schubkarre mit frischer, schwerer Erde. Das Grab dort drüben ist nicht das einzige, das jemand ausgehoben hat.') },
    { t: 'opengrave', x: 7.4, y: 13, act: txt('Ein frisch ausgehobenes Grab. Die Erde ist nass und dunkel, der Spaten steckt noch im Haufen.', 'Auf dem Sargdeckel am Grund steht mit Kreide ein Datum: {22. Dezember 1931.} Heute.') },
    { t: 'snail', x: 12.0, y: 17.2, act: txt('Eine Weinbergschnecke auf einem nassen Pflasterstein. Sie hat es nicht eilig. Du beneidest sie ein wenig.') },
    { t: 'crate', x: 25, y: 19 }
  ]);
  RH.ROOMS.innenhof.critter = 'frog';

  /* ----- Kapelle (Strahlengang beachten: Spalte 2/7/16, Reihen 6 und 13 frei lassen) ----- */
  add('kapelle', [
    { t: 'kneeler', x: 8.4, y: 7, act: async () => {
        await say('Vor dem Altar kniet jemand. Seit langer Zeit. Eine schwarze Soutane, ein Schädel auf gefalteten Knochenhänden, ein Rosenkranz zwischen den Fingern.');
        await say('Er ist verhungert. Im Gebet. Und niemand hat ihn gefunden.');
        await RH.showDoc('beichtbuch');
        if (F().metCorvus) await RH.corvus('Kaplan Brosch. Er hat sie gesegnet, Hagen. Er hat gewusst, was sie vorhatte, und nichts gesagt. Wie du.');
      } },
    { t: 'font', x: 12.2, y: 14, act: txt('Ein steinernes Taufbecken. Das Wasser darin ist rot, nicht von Wein. Auf dem Rand liegt ein einzelner Kinderhandschuh.') },
    { t: 'offering', x: 14.4, y: 14, act: txt('Ein Opferstock. Darin klappert nichts. Ein Zettel klemmt im Schlitz: »Für die Seelen von Albers, Roth und Lenz.«', 'Darunter drei frische Kerzenstumpen. Jemand kommt hierher und gedenkt ihrer.') },
    { t: 'crucifix', x: 1.0, y: 3, oy: -10, flip: true, act: txt('Ein Kruzifix, nicht verkehrt aufgehängt, sondern verkehrt herum gedreht. Der Nagel in der Wand ist neu.') },
    { t: 'drip', x: 11.6, y: 9.1, seed: 1 }, { t: 'drip', x: 4.2, y: 11, seed: 2 }
  ]);

  /* ----- Krypta ----- */
  {
    const R = RH.ROOMS.krypta;
    R.objs = R.objs.filter(o => !(o.t === 'skullniche' && o.y === 2 && (o.x === 11.5 || o.x === 13)));
    add('krypta', [
      { t: 'nichewall', x: 11.0, y: 3, oy: -4, reserved: 3, act: docAct('nischen') },
      { t: 'sigil', x: 5, y: 6, sz: 48 },
      { id: 'zeichen', t: 'hot', x: 5.5, y: 7, hw: 2, hh: 2, act: async () => {
          await say('Sieben Kreise, sieben Linien, ein Zeichen. Du kennst es: Es sind die sieben Mulden des Tores, durch ein Siebeneck verbunden.');
          await say('Das Wachs der Kerzen ist frisch. In der Mitte des Steins sind kleine Kratzer, als hätte jemand lange darauf gekniet. Im Stein steht kein Datum. Nur eine Zahl: {7}.');
          F().sawSigil = true;
        } },
      { t: 'candlestand', x: 4.7, y: 7.2, lit: true }, { t: 'candlestand', x: 8.3, y: 7.2, lit: true }, { t: 'candlestand', x: 6.5, y: 9.6, lit: true },
      { t: 'drip', x: 3.0, y: 11.2, seed: 3 }, { t: 'drip', x: 12.4, y: 11, seed: 4 }
    ]);
    R.critter = 'mouse';
  }

  /* ----- Sanktum ----- */
  add('sanktum', [
    { t: 'bookshelf', x: 1.1, y: 4, bw: 30, bh: 36, seed: 21, act: txt('Regale mit Ordensschriften. Alle Rücken sind blank. In einem Buch, zufällig aufgeschlagen: Spalten von Namen, nach Jahren geordnet. 1871. 1888. 1897. 1906. 1919. Die Abstände wachsen nicht. Sie schrumpfen.') },
    { t: 'bookshelf', x: 7.4, y: 4, bw: 30, bh: 36, seed: 22 },
    { t: 'sigil', x: 4, y: 5, sz: 48 },
    { t: 'candlestand', x: 1.6, y: 7.2, lit: true },
    { t: 'bones', x: 2.5, y: 8.3, seed: 6 }
  ]);

  /* ----- Galerie ----- */
  add('galerie', [
    { t: 'painting', x: 1.2, y: 3, oy: -10, kind: 'fire', pw: 22, ph: 20, act: txt('»Rabenhorst, Winter 1919«. Das Kolleg in Flammen, gemalt mit kräftigen, fast liebevollen Strichen. Die Ölfarbe ist noch nicht ganz trocken.', 'Im Feuer, zwischen den Fenstern des Ostflügels, ist mit feinem Pinsel eine winzige Gestalt gemalt. Sie lächelt.') },
    { t: 'bench', x: 3, y: 8, snow: false },
    { t: 'rockinghorse', x: 6.4, y: 8, act: txt('Ein Schaukelpferd, Überbleibsel eines Kinderzimmers im Dachgeschoss. Es schaukelt sacht, wenn man nicht hinsieht.') },
    { t: 'coatrack', x: 22.5, y: 4, act: txt('Ein Kleiderständer. An ihm hängt ein einzelner, kleiner Mantel für ein Mädchen von vielleicht zehn Jahren. Die Taschen sind voller Kastanien.') },
    { t: 'sidetable', x: 22.5, y: 8, item: 'lamp' }
  ]);
  RH.ROOMS.galerie.critter = 'mouse';

  /* ----- Musikzimmer ----- */
  add('musikzimmer', [
    { t: 'cello', x: 2.6, y: 5, act: txt('Ein Cello. Die A-Saite fehlt, sie ist sauber abgeschnitten.', 'Weyde. Eine Violinsaite hat ihn erdrosselt. Die Saite stammt wohl von hier.') },
    { t: 'papers', x: 3.2, y: 8.3, bw: 22, bh: 12, seed: 2, act: txt('Notenblätter, mit Bleistift bekritzelt. Am Rand: »Zu schnell, Clara!« Darunter in anderer Schrift, kindlich und trotzig: »Nein. Zu langsam.«') },
    { t: 'papers', x: 8.2, y: 8.2, bw: 22, bh: 12, seed: 5 },
    { t: 'painting', x: 1.1, y: 3, oy: -10, kind: 'ship', pw: 22, ph: 18, act: txt('Ein Schiff im Sturm. Auf der Rückseite der Leinwand hat jemand ein Gedicht notiert: »Wer das Meer kennt, fürchtet den Hafen.«') }
  ]);
  RH.ROOMS.musikzimmer.critter = 'mouse';

  /* ----- Labor ----- */
  add('labor', [
    { t: 'waxfigure', x: 6, y: 7, open: true, act: txt('Auf dem Seziertisch liegt eine anatomische Wachsfigur unter einem Laken. Ein Lehrmodell.', 'Du hebst das Tuch am Kopfende. Der Mund der Figur ist mit schwarzem Faden vernäht, Dutzende Male, immer wieder, in verschiedenen Stichen. Übungsstiche.', 'Jemand hat hier geübt, bevor es ernst wurde.') },
    { t: 'frogjar', x: 11.4, y: 8.4, act: txt('Ein Glas mit einem lebenden Frosch, Etikett: »Herr Doktor«. Er sieht dich vorwurfsvoll an. Offenbar wird er gefüttert. Von wem?') },
    { t: 'papers', x: 11.6, y: 6.2, bw: 22, bh: 12, seed: 9, act: docAct('versuchsprotokoll') }
  ]);
  RH.ROOMS.labor.critter = 'mouse';

  /* ----- Observatorium ----- */
  add('observatorium', [
    { t: 'cot', x: 8.2, y: 5, act: txt('Eine Feldbettpritsche mit geflicktem Plaid. Auf dem Kissen sitzt ein Teddybär mit einem Knopfauge. Jemand hat in diesem Raum geschlafen, nicht nur gearbeitet.') },
    { t: 'paperstars', x: 8.6, y: 4 },
    { t: 'chalkstars', x: 7.0, y: 6.4, bw: 56, bh: 40, act: txt('Eine Kreidezeichnung auf dem Boden: Die Leier, mit Linien verbunden. Und ein achter Stern, rot umkreist, durchgestrichen und dann neu gemalt.', 'Daneben mit Kreide: »Er zählt.«') },
    { t: 'teatable', x: 2.0, y: 5, act: txt('Ein Teetisch, gedeckt für zwei. Der Tee in der Kanne ist noch warm. An einer Tasse haftet ein Rest roter Lippenfarbe.', 'Jemand hat vor wenigen Minuten hier gesessen.') },
    { t: 'sketchbook', x: 4.6, y: 8.1, act: docAct('skizzenbuch') },
    { t: 'drawing', x: 1.2, y: 3, oy: -8, kind: 'stars' },
    { t: 'drawing', x: 2.4, y: 3, oy: -8, kind: 'raven', act: txt('Eine Kinderzeichnung: ein schwarzer Rabe mit einem Plätzchen im Schnabel. Darunter: »Corvus, der Dieb.«') },
    { t: 'drawing', x: 3.6, y: 3, oy: -8, kind: 'cat' }
  ]);

  /* ----- Keller ----- */
  add('keller', [
    { t: 'stove', x: 1.6, y: 5, act: txt('Ein gusseiserner Kanonenofen. Die Glut ist frisch, die Kohle darin noch nicht heruntergebrannt. Jemand hat vor Kurzem nachgelegt.') },
    { t: 'trophyshelf', x: 13.0, y: 5, act: docAct('trophaeen', 'Auf dem Regal stehen Einmachgläser, sorgfältig beschriftet.') },
    { t: 'chevalmirror', x: 7.4, y: 9, sync: o => { o.open = !!F().mirrorOpen; }, act: mirrorAct },
    { t: 'drawing', x: 1.2, y: 3, oy: -8, kind: 'house' },
    { t: 'drawing', x: 2.3, y: 3, oy: -8, kind: 'family', act: txt('Eine Kinderzeichnung: ein Haus, drei Figuren. Die kleinste ist mit rotem Stift durchgestrichen. Darunter, in der gleichen Handschrift wie auf Claras Zettel: »Familie.«') },
    { t: 'bowl', x: 4.4, y: 10.4, milk: false },
    { t: 'drip', x: 9.0, y: 7.0, seed: 5 },
    { t: 'plant', x: 12.2, y: 7, dead: false, act: txt('Ein Topf mit Geranien, direkt unter der Kohlenrutsche, wo der Regen sie gießt. Sie blühen. Rot. Mitten im Winter.') }
  ]);
  RH.ROOMS.keller.critter = 'mouse';

  /* ----- Uhrturm: Brenner ----- */
  RH.TOWER_EXTRA = {
    brenner: async () => {
      await say('Ein Skelett sitzt an der Turmwand, die Beine ausgestreckt, in einem zerfetzten Arbeitsanzug. Eine Taschenuhr liegt in seiner Hand.');
      await RH.showDoc('brenner_ritzung');
      await voss('Ignaz Brenner. Der Hausmeister. Man hat nie nach ihm gesucht. Man hat ihn für verbrannt gehalten.');
      mark('turm:brenner');
    }
  };
  TOTAL++;

  /* ========================================================================
     Kleine Tierwelt: Mäuse, Frösche, Motten, Tropfgeräusche
     ======================================================================== */
  const MOUSE = { b: '#6a5a50', d: '#4a3c34', e: '#e8b0b0' };
  function drawCritter(c, k, x, y, dir, t, hop) {
    x = Math.round(x); y = Math.round(y);
    if (k.kind === 'frog') {
      const j = k.hopT > 0 ? -Math.round(Math.sin(k.hopT / 0.6 * Math.PI) * 3) : 0;
      G.rect(c, x - 2, y - 3 + j, 5, 3, '#3a6a2a'); G.rect(c, x - 3, y - 2 + j, 1, 2, '#2a5a1e'); G.rect(c, x + 3, y - 2 + j, 1, 2, '#2a5a1e');
      G.px(c, x - 1, y - 4 + j, '#e8e060'); G.px(c, x + 1, y - 4 + j, '#e8e060'); G.px(c, x, y - 2 + j, '#8aca5a');
      return;
    }
    const s = dir < 0 ? -1 : 1;
    G.rect(c, x - 3, y - 3, 6, 3, MOUSE.b); G.px(c, x + s * 3, y - 2, MOUSE.d); G.px(c, x + s * 3, y - 3, MOUSE.e);
    G.px(c, x + s * 2, y - 4, MOUSE.e); G.px(c, x + s * 2, y - 2, '#000'); G.px(c, x - s * 4, y - 1, MOUSE.d); G.px(c, x - s * 5, y, MOUSE.d); G.px(c, x - s * 6, y, MOUSE.d);
    if (Math.floor(t * 12) % 2) G.px(c, x - 1, y, MOUSE.d); else G.px(c, x + 1, y, MOUSE.d);
  }
  RH.critters = {
    update(w, dt, canAct) {
      const def = w.def;
      if (!w.crit) w.crit = { list: [], t: 4 + Math.random() * 6, drip: 3 + Math.random() * 5 };
      const C = w.crit, pl = w.player;
      // Tropfgeräusche in Kellerräumen und der Kapelle
      if (def.underground || w.id === 'kapelle') { C.drip -= dt; if (C.drip <= 0) { C.drip = 3 + Math.random() * 7; if (canAct) RH.audio.sfx('drip'); } }
      if (!def.critter) return;
      C.t -= dt;
      if (C.t <= 0 && C.list.length < 1) {
        C.t = 10 + Math.random() * 18;
        for (let n = 0; n < 24; n++) {
          const x = (1.5 + Math.random() * (w.mw - 3)) * TS, y = (4.5 + Math.random() * (w.mh - 6)) * TS;
          if (w.boxBlocked(x, y) || U.dist(x, y, pl.x, pl.y) < 70) continue;
          C.list.push({ kind: def.critter, x, y, tx: x, ty: y, wait: 0.5 + Math.random(), life: 12 + Math.random() * 10, dir: 1, hopT: 0, flee: 0 });
          break;
        }
      }
      for (const k of C.list) {
        k.life -= dt;
        const d = U.dist(k.x, k.y, pl.x, pl.y);
        if (d < 34 && k.flee <= 0) {
          k.flee = 2.2;
          const a = Math.atan2(k.y - pl.y, k.x - pl.x);
          k.tx = k.x + Math.cos(a) * 80; k.ty = k.y + Math.sin(a) * 40;
          if (k.kind === 'mouse' && Math.random() < 0.7) RH.audio.sfx('squeak');
        }
        if (k.flee > 0) k.flee -= dt;
        if (k.wait > 0) { k.wait -= dt; if (k.wait <= 0) { const a = Math.random() * Math.PI * 2, L = 20 + Math.random() * 50; k.tx = k.x + Math.cos(a) * L; k.ty = k.y + Math.sin(a) * L * 0.5; } continue; }
        const dx = k.tx - k.x, dy = k.ty - k.y, dd = Math.hypot(dx, dy);
        if (dd < 2) { k.wait = 0.6 + Math.random() * 2; k.hopT = 0; continue; }
        const sp = (k.kind === 'frog' ? (k.hopT = (k.hopT + dt) % 0.6, 40) : 48) * (k.flee > 0 ? 2.4 : 1) * dt;
        const nx = k.x + dx / dd * Math.min(sp, dd), ny = k.y + dy / dd * Math.min(sp, dd);
        if (w.boxBlocked(nx, ny)) { k.tx = k.x; k.ty = k.y; k.wait = 0.3; continue; }
        k.x = nx; k.y = ny; if (Math.abs(dx) > 0.5) k.dir = dx;
      }
      C.list = C.list.filter(k => k.life > 0 || U.dist(k.x, k.y, pl.x, pl.y) < 100);
    },
    collect(w, list) {
      if (!w.crit) return;
      for (const k of w.crit.list) list.push({ y: k.y, draw: (c, X, Y, t) => drawCritter(c, k, k.x - X, k.y - Y, k.dir, t) });
    },
    // Motten um brennende Kerzen (nach der Beleuchtung gezeichnet, damit sie leuchten)
    moths(c, w, X, Y) {
      let n = 0;
      c.globalAlpha = 0.9;
      for (const o of w.objs) {
        if (n >= 5) break;
        if (o.hidden || !(o.t === 'candelabra' || o.t === 'candlestand' || o.t === 'sconce')) continue;
        if (o.t === 'candelabra' && !o.lit) continue;
        const cx = o.left + o.w / 2 - X, cy = o.top + (o.t === 'sconce' ? 3 : 6) - Y;
        if (cx < -10 || cx > RH.W + 10 || cy < -10 || cy > RH.H + 10) continue;
        const ph = (o.left * 0.37 + o.top * 0.11), t = w.t * 2.1 + ph;
        const mx = cx + Math.cos(t) * 7 + Math.sin(t * 2.3) * 2, my = cy + Math.sin(t * 1.3) * 5 - 2;
        const flap = Math.floor(w.t * 14 + ph) % 2;
        G.px(c, mx, my, '#e8dcc0'); G.px(c, mx - 1, my - flap, '#c8bca0'); G.px(c, mx + 1, my - flap, '#c8bca0');
        n++;
      }
      c.globalAlpha = 1;
    }
  };

  // Schaukelpferd (animiert)
  RH.artDef('rockinghorse', {
    w: 22, h: 24, foot: [3, 16, 16, 8], anim: true,
    draw(c, o, t) {
      G.shadow(c, 11, 23, 9, 2, 0.35);
      const rk = Math.sin(t * 1.4) * 2;
      G.line(c, 2, 21, 20, 21 + Math.round(rk * 0.0), '#5a3a20');
      c.save(); c.translate(11, 20); c.rotate(rk * 0.04);
      G.rect(c, -6, -9, 12, 6, '#8a5a30'); G.hl(c, -6, -9, 12, '#aa7a48');
      G.rect(c, 3, -13, 4, 6, '#8a5a30'); G.rect(c, 5, -15, 3, 3, '#8a5a30'); G.px(c, 7, -14, '#000'); G.px(c, 6, -17, '#6a4020'); G.rect(c, 3, -15, 2, 6, '#2a1a10');
      G.vl(c, -5, -3, 4, '#6a4020'); G.vl(c, 4, -3, 4, '#6a4020'); G.px(c, -7, -8, '#2a1a10'); G.px(c, -8, -7, '#2a1a10');
      c.restore();
    }
  });
})();
