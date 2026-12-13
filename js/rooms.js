/* =========================================================================
   RABENHORST – Räume und ihre Interaktionen
   Karten-Zeichen: '#' Mauerkrone/Leere, 'W' Wandfläche, sonst Boden.
   Objekte: x = linke Kachel, y = Kachelreihe, auf der das Objekt steht.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, TS = RH.TS;
  const F = () => RH.S.f;
  const say = (t, o) => RH.say(t, o);
  const R = RH.ROOMS = {};

  /* --------------------------------------------------------- Hilfsmittel */
  function mkMap(w, h, wallH, fl) {
    const m = [];
    for (let y = 0; y < h; y++) {
      const row = [];
      for (let x = 0; x < w; x++) {
        if (y === 0 || y === h - 1 || x === 0 || x === w - 1) row.push('#');
        else if (y <= wallH) row.push('W');
        else row.push(fl);
      }
      m.push(row);
    }
    return m;
  }
  function carve(m, x, y, w, h, ch) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (m[j] && m[j][i] !== undefined) m[j][i] = ch; }
  const fin = m => m.map(r => r.join(''));

  // unsichtbarer Interaktionsbereich
  RH.artDef('hot', { layer: 'floor', foot: null, size: o => [(o.hw || 1) * TS, (o.hh || 1) * TS], key: o => 'hot' + (o.hw || 1) + (o.hh || 1), draw() { } });
  // Kupferstich »Melencolia I«
  RH.artDef('print', {
    w: 20, h: 26, layer: 'wall', foot: null, key: () => 'print',
    draw(c) {
      G.rect(c, 0, 0, 20, 26, P.k1); G.rect(c, 1, 1, 18, 24, P.w1);
      G.rect(c, 3, 3, 14, 20, P.p3);
      for (let y = 4; y < 22; y += 2) for (let x = 4 + (y % 4) / 2; x < 17; x += 2) if (U.hash(x, y, 3) < 0.45) G.px(c, x, y, P.p1);
      G.ellipse(c, 8, 16, 4, 4, P.p0); G.circle(c, 7, 10, 2, P.p1); G.rect(c, 12, 6, 3, 3, P.w2);
      G.frame(c, 12, 6, 3, 3, P.k3);
    }
  });

  // Verschlossene Tür mit Schlüssel
  function lockExit(e, flag, key, locked, unlock) {
    e.cond = () => !!F()[flag];
    e.deny = async () => {
      if (RH.has(key)) {
        RH.audio.sfx('unlock');
        RH.take(key); F()[flag] = true;
        await say(unlock);
        RH.world.go(e.to, e.tx, e.ty, e.tdir);
      } else { RH.audio.sfx('locked'); await say(locked); }
    };
    return e;
  }
  RH.enterTower = level => RH.run(async () => {
    RH.audio.sfx('door');
    await RH.fade(1, 0.3);
    const w = RH.world;
    if (RH.scenes.indexOf(w) >= 0) RH.pop(w);
    const t = RH.tower = new RH.Tower();
    RH.push(t);
    t.load(level === 1 ? 190 : 34, RH.TOWER_LEVEL_Y[level]);
    RH.saveGame();
    await RH.fade(0, 0.3);
  });
  const sconce = (x, y, oy) => ({ t: 'sconce', x, y, oy: oy || 0, lit: true });
  const TUBE_TXT = [
    'Ein messingnes Sprachrohr, in die Wand eingelassen. Aus der Tiefe kommt ein kalter Luftzug. Fast wie Atem.',
    'Das Sprachrohr. Du hältst das Ohr daran. Irgendwo, sehr weit weg, tropft Wasser. Und dann – ein Geräusch, als hätte jemand die Luft angehalten.',
    'Noch ein Sprachrohr. Das Messing ist blank gegriffen, nicht verstaubt. Jemand benutzt es. Oft.'
  ];
  const tube = (x, y, oy) => ({ t: 'speaktube', x, y, oy: oy || 0, act: async () => { const n = (F().tubeN = (F().tubeN || 0) + 1); F().sawTubes = true; if (n > 1 && F().metCorvus) { await say('Du beugst dich zum Rohr. »Hallo?«'); await RH.openHints(); return; } await say(TUBE_TXT[Math.min(n - 1, TUBE_TXT.length - 1)]); } });
  const drops = (x, y, seed) => ({ t: 'blooddrops', x, y, seed, act: async () => { F().sawBlood = true; await say('Blutstropfen. Frisch, noch feucht. Die Spur ist unregelmäßig, als hätte jemand etwas getragen – oder als wäre jemand verletzt.'); } });
  const firstVisit = (flag, fn) => async w => { if (!F()[flag]) { F()[flag] = true; if (fn) await fn(w); } };

  /* =============================================================== HALLE */
  {
    const m = mkMap(24, 18, 3, 'm');
    carve(m, 0, 9, 1, 2, 'm'); carve(m, 23, 9, 1, 2, 'm');      // Seitenöffnungen
    carve(m, 4, 2, 2, 2, 'm'); carve(m, 18, 2, 2, 2, 'm');      // Türen oben
    carve(m, 11, 2, 2, 2, 'm');                                 // Treppe
    carve(m, 11, 17, 2, 1, 'm');                                // Portal
    carve(m, 9, 5, 6, 11, 'c');
    R.halle = {
      name: 'Eingangshalle', map: fin(m), floors: { m: 'marble', c: 'carpet' }, wall: 'panel', music: 'hall',
      onEnter: async w => {
        if (RH.sealCount() >= 4 && !F().h_writing) {
          F().h_writing = true;
          await RH.wait(0.6);
          RH.audio.sfx('sting');
          await w.panTo(12.5 * TS, 13.6 * TS, 1.2);
          await say('Vor dem Portal, auf dem Marmor, steht etwas, das vorhin noch nicht da war. Große Buchstaben. Nass. Die Farbe riecht nach Eisen.');
          await say('»DU HAST ES GETRAGEN.«');
          await say('Keine Fußspuren führen hin. Keine führen weg.');
          await w.releaseCam(1);
        }
      },
      ambient: [60, 52, 80],
      corvus: { x: 136, y: 81, lift: 48 },
      exits: [
        lockExit({ x: 0, y: 9, w: 1, h: 2, dir: 'left', to: 'bibliothek', tx: 24, ty: 9, tdir: 1 }, 'libraryOpen', 'bibliotheksschluessel',
          'Die Tür zur Bibliothek ist verschlossen. Auf dem Messingschild steht »Bibliotheca«.', 'Der lange Bartschlüssel dreht sich schwer im Schloss. Die Bibliothek ist offen.'),
        lockExit({ x: 23, y: 9, w: 1, h: 2, dir: 'right', to: 'arbeitszimmer', tx: 1, ty: 7, tdir: 2 }, 'studyOpen', 'messingschluessel',
          'Verschlossen. Auf der Tür ein kleines Messingschild: »Prof. E. Morgenstern – Arbeitszimmer«.', 'Der Messingschlüssel passt! Die Tür zum Arbeitszimmer schwingt auf.'),
        lockExit({ x: 4, y: 2, w: 2, h: 1, dir: 'up', to: 'speisesaal', tx: 10.5, ty: 11, tdir: 3 }, 'diningOpen', 'speisesaalschluessel',
          'Die Flügeltür zum Speisesaal ist verschlossen.', 'Der Schlüssel mit dem Löffelgriff passt. Die Tür zum Speisesaal öffnet sich.'),
        lockExit({ x: 18, y: 2, w: 2, h: 1, dir: 'up', to: 'innenhof', tx: 14.5, ty: 19, tdir: 3 }, 'courtyardOpen', 'kreuzgangschluessel',
          'Eine schwere Tür mit eisernen Beschlägen. Dahinter pfeift der Wind. Verschlossen.', 'Der rostige Schlüssel knirscht – dann gibt das Schloss nach. Kalte Luft schlägt dir entgegen.'),
        { x: 11, y: 2, w: 2, h: 1, dir: 'up', to: 'galerie', tx: 13.5, ty: 7, tdir: 3, cond: () => !!F().stairsOpen,
          deny: async () => { RH.audio.sfx('locked'); await say('Ein eisernes Gitter versperrt die Treppe nach oben. Der Riegel sitzt auf der anderen Seite – von hier aus unerreichbar.'); } },
        { x: 11, y: 17, w: 2, h: 1, dir: 'down', cond: () => false,
          deny: async () => { RH.audio.sfx('locked'); await say(RH.S.f.metCorvus ? 'Das Portal ist von außen verriegelt. Du hast es versucht: mit der Schulter, mit dem Revolverknauf. Es ist zwecklos.' : 'Das Portal rührt sich nicht. Es ist hinter dir ins Schloss gefallen.'); } }
      ],
      objs: [
        { t: 'rug', x: 9, y: 5, rw: 96, rh: 176 },
        { t: 'door2', x: 4, y: 3, sync: o => { o.open = !!F().diningOpen; } },
        { t: 'door2', x: 18, y: 3, style: 'iron', sync: o => { o.open = !!F().courtyardOpen; } },
        { t: 'sidedoor', x: 0.2, y: 10, side: 'left', solid: false, sync: o => { o.open = !!F().libraryOpen; } },
        { t: 'sidedoor', x: 23.2, y: 10, side: 'right', solid: false, sync: o => { o.open = !!F().studyOpen; } },
        { id: 'treppe', t: 'stairs', x: 10, y: 3, sync: o => { o.gate = !F().stairsOpen; },
          act: async () => { await say(F().stairsOpen ? 'Die Treppe führt hinauf zur Galerie.' : 'Die große Treppe ins Obergeschoss. Ein Gitter versperrt sie, verriegelt von oben.'); } },
        { id: 'uhr', t: 'clock', x: 8, y: 4, prio: true,
          sync: o => { o.running = !!F().clockSolved; o.h = F().clockH !== undefined ? F().clockH : 7; o.m = F().clockM !== undefined ? F().clockM : 20; o.open = !!F().clockSolved; },
          act: async () => {
            if (F().clockSolved) {
              if (!RH.S.diary.includes('d1')) await RH.findDiary('d1', 'Im offenen Uhrgehäuse steckt noch ein gefaltetes Blatt.');
              else await say('Tick … tack … Die Uhr läuft wieder. Zum ersten Mal seit zwölf Jahren.');
              return;
            }
            if (!F().readLetter) { await say('Eine hohe Standuhr aus dunklem Nussholz. Die Zeiger stehen auf zwanzig nach sieben. Irgendjemand hat sie verstellt.'); return; }
            const ok = await RH.puzzle('clock');
            if (ok) {
              F().clockSolved = true;
              RH.audio.sfx('bell');
              await say('Die Uhr schlägt dreimal – tief und dröhnend. Irgendwo im Haus antwortet ein Geräusch. Schritte? Dann klappt die Tür des Uhrkastens auf.');
              RH.give('messingschluessel');
              await say('Im Uhrkasten liegt ein kleiner {Messingschlüssel}. Auf dem Bart ist ein »A« eingraviert.');
              await RH.findDiary('d1', 'Darunter liegt ein gefaltetes Blatt, mit Bleistift eng beschrieben.');
              await RH.corvus('Die Zeit läuft wieder. Ein »A« … wie Arbeitszimmer. Rechts in der Halle. Du kennst den Weg, oder? Du kennst ihn.');
            }
          } },
        { id: 'tisch', t: 'table_round', x: 11.1, y: 11, items: ['letter', 'news', 'candle'],
          act: async (o, w) => {
            if (!F().readLetter) {
              await RH.showDoc('brief');
              F().readLetter = true;
              if (!RH.S.docs.includes('akte')) RH.S.docs.push('akte');
              if (!F().metCorvus && RH.CS && RH.CS.meetCorvus) await RH.CS.meetCorvus(w);
              return;
            }
            const i = await RH.choose('Auf dem Tisch liegen der Brief, ein Zeitungsausschnitt von 1919 und deine eigene Ermittlungsakte.', ['Den Brief lesen', 'Den Zeitungsausschnitt lesen', 'Die Ermittlungsakte lesen', 'Nichts']);
            if (i === 0) await RH.showDoc('brief');
            if (i === 1) { await RH.showDoc('zeitung'); F().readNews = true; }
            if (i === 2) await RH.showDoc('akte');
          } },
        { id: 'garderobe', t: 'coatrack', x: 21, y: 5,
          act: async () => {
            if (!F().gotMatches) {
              F().gotMatches = true;
              await say('An der Garderobe hängt ein einzelner Schulmantel, dunkelblau, mit dem Wappen des Kollegs. Im Kragen ist ein Namensschild eingenäht.');
              await say('»{H. Voss, Prima}.«\n\nDein Mantel. Er hängt hier seit zwölf Jahren.');
              RH.give('streichhoelzer');
              await say('In der Tasche steckt eine Schachtel {Streichhölzer}. Sie riecht nach Petroleum. Du erinnerst dich nicht, sie eingesteckt zu haben.');
            } else await say('Dein alter Schulmantel. Du willst ihn nicht anfassen.');
          } },
        { id: 'leuchter', t: 'candelabra', x: 14, y: 6, sync: o => { o.lit = !!F().litCandelabra; },
          act: async () => {
            if (F().litCandelabra) { await RH.showDoc('inschrift'); return; }
            if (!RH.has('streichhoelzer')) { await say('Ein silberner Kerzenleuchter. Die Kerzen sind kalt. Du hast nichts, um sie anzuzünden.'); return; }
            RH.audio.sfx('ignite');
            F().litCandelabra = true;
            await say('Du entzündest die Kerzen. Warmes Licht fällt auf eine Messingtafel über dem Kamin.');
            await RH.showDoc('inschrift');
          } },
        { id: 'tafel', t: 'plaque', x: 15.1, y: 1, oy: 4, sync: o => { o.lit = !!F().litCandelabra; },
          act: async () => { if (F().litCandelabra) await RH.showDoc('inschrift'); else await say('Über dem Kamin hängt eine Tafel, doch es ist zu dunkel, um sie zu lesen. Daneben steht ein Kerzenleuchter.'); } },
        { id: 'kamin', t: 'fireplace', x: 15, y: 4, deco: true,
          act: async () => { await say('Ein großer Kamin aus grauem Marmor. In der kalten Asche liegen verkohlte Papierreste. Du erkennst noch ein Wort: »…ritatis«.'); } },
        { t: 'portrait', x: 6.2, y: 3, oy: -12, pal: { bg: P.r1, skin: P.sk1, hair: P.s5, coat: P.k2 }, attr: 'book',
          act: async () => { await say('»Gründer des Kollegs Rabenhorst, 1788«. Jemand hat ihm die Augen mit einem Messer aus der Leinwand geschnitten.'); } },
        { t: 'portrait', x: 20.6, y: 3, oy: -12, pal: { bg: P.b1, skin: P.sk0, hair: P.w2, coat: P.g1 }, attr: 'scroll',
          act: async () => { await say('Ein Ölgemälde: der Abiturjahrgang 1919 auf der Treppe. Ein Gesicht in der hinteren Reihe ist mit schwarzer Farbe übermalt. Es steht dort, wo du gestanden hättest.'); } },
        sconce(2.3, 2), sconce(9.3, 2), sconce(13.5, 2), sconce(21.8, 2),
        { t: 'armor', x: 2, y: 6, act: async () => { await say('Eine Ritterrüstung. Das Schwert fehlt in der Halterung. Der Staub zeigt: erst seit kurzem.'); } },
        { t: 'armor', x: 22, y: 7 },
        { t: 'pillar', x: 4, y: 14 }, { t: 'pillar', x: 19, y: 14 },
        { t: 'candlestand', x: 8.3, y: 16, lit: true }, { t: 'candlestand', x: 15.1, y: 16, lit: true },
        { t: 'plant', x: 1, y: 15, dead: true }, { t: 'plant', x: 22, y: 15, dead: true },
        { t: 'bust', x: 6, y: 15, v: 1, act: async () => { await say('Eine Marmorbüste des Aristoteles. Um ihren Hals ist ein Strick geknotet.'); } },
        drops(4.6, 4.3, 2), drops(7.5, 6, 1), drops(11.4, 7, 3), drops(15.6, 6.4, 4), drops(18.4, 4.3, 10),
        tube(14.3, 2, -2),
        { id: 'portal', t: 'hot', x: 11, y: 16, hw: 2, hh: 1, act: async () => { await RH.showDoc('portal'); } },
        { t: 'bloodtext', x: 9.6, y: 13.2, bw: 92, bh: 24, text: 'DU HAST|ES GETRAGEN', show: () => !!F().h_writing }
      ],
      lights: [{ x: 12, y: 16.6, r: 50, c: [120, 140, 220], i: 0.35 }, { x: 12.2, y: 11.2, r: 78, c: [255, 190, 120], i: 0.8, flick: 1 }]
    };
  }

  /* ======================================================= ARBEITSZIMMER */
  {
    const m = mkMap(16, 12, 3, 'p');
    carve(m, 0, 6, 1, 2, 'p');
    carve(m, 3, 8, 8, 3, 'c');
    R.arbeitszimmer = {
      name: 'Arbeitszimmer des Professors', map: fin(m), floors: { p: 'parquet', c: 'carpet' }, wall: 'burgundy', music: 'study',
      ambient: [42, 32, 48],
      corvus: { x: 232, y: 113, lift: 34 },
      exits: [{ x: 0, y: 6, w: 1, h: 2, dir: 'left', to: 'halle', tx: 22, ty: 10, tdir: 1 }],
      objs: [
        { t: 'rug', x: 3, y: 8, rw: 128, rh: 48, col: 'green' },
        { id: 'kamin', t: 'fireplace', x: 1, y: 4, sync: o => { o.lit = !!F().fireLit; },
          act: async () => {
            if (!F().fireLit) {
              if (!RH.has('streichhoelzer')) { await say('Ein Kamin, sorgfältig mit Holz und Papier bestückt – als hätte jemand ihn für dich vorbereitet. Du hast nichts, um ihn anzuzünden.'); return; }
              RH.audio.sfx('ignite');
              F().fireLit = true;
              await say('Du zündest das Papier an. Bald knistert ein warmes Feuer im Kamin.');
            }
            if (RH.has('leeres_blatt')) {
              await say('Du hältst das leere Blatt vorsichtig vor die Flammen …');
              RH.audio.sfx('magic');
              RH.take('leeres_blatt'); RH.give('zitronenbrief');
              await say('Langsam färben sich Linien braun – eine unsichtbare Schrift tritt hervor!');
              await RH.showDoc('zitronenbrief');
              return;
            }
            await say('Das Feuer knistert. Für einen Moment fühlt sich das Haus beinahe freundlich an.');
          } },
        { id: 'stich', t: 'print', x: 4.6, y: 3, oy: -12,
          act: async () => { F().sawDuerer = true; await RH.puzzle('duerer'); } },
        { t: 'window', x: 6.3, y: 3, oy: -8, moon: true },
        { id: 'portrait', t: 'portrait', x: 8.6, y: 3, oy: -12, pal: { bg: P.g1, skin: P.sk1, hair: P.s5, coat: P.k2 }, attr: 'compass',
          sync: o => { o.swung = !!F().safeFound; },
          act: async () => {
            if (!F().safeFound) {
              await say('»Prof. Dr. Elias Morgenstern«. Ein freundliches, müdes Gesicht. Unter den Augen hat jemand mit Kohle Tränen gezeichnet. Der Rahmen sitzt locker …');
              RH.audio.sfx('drawer');
              F().safeFound = true;
              await say('Du klappst das Bild zur Seite. Dahinter: ein kleiner Wandtresor mit einem {vierstelligen Zahlenschloss}.');
            }
            if (F().safeOpen) { await say('Der Tresor ist leer.'); return; }
            const ok = await RH.puzzle('lock', { key: 'lockSafe', answer: '1514', title: 'Wandtresor', skin: 'safe', note: 'Vier Ziffern', okText: 'Mit einem satten Klacken springt die Tresortür auf.' });
            if (ok) {
              F().safeOpen = true;
              await RH.giveSeal('arithmetica');
              RH.give('speisesaalschluessel');
              await say('Unter dem Siegel liegt ein schwerer Schlüssel mit einem Löffel als Griff – für den {Speisesaal}.');
            }
          } },
        { t: 'bookshelf', x: 11, y: 4, bw: 32, bh: 56, seed: 3 },
        { id: 'kaefig', t: 'birdcage', x: 14, y: 6,
          act: async () => {
            await RH.showDoc('kaefig');
            if (!F().knowsCorvus) {
              F().knowsCorvus = true;
              if (F().metCorvus) { RH.audio.sfx('whisper'); await RH.corvus('Er hieß Corvus. Er ist im Sommer verhungert. Niemand hat ihn mehr gefüttert, nachdem Vater – nachdem der Professor gestorben war.'); await say('»Vater«. Die Stimme hat »Vater« gesagt. Dann hat sie sich verbessert.'); }
            }
          } },
        { id: 'schreibtisch', t: 'desk', x: 5, y: 7, sync: o => { o.drawerOpen = !!F().drawerOpen; },
          act: async () => {
            if (F().drawerOpen) { await say('Die Schublade ist leer bis auf eingetrocknete Tintenflecken und eine zerbrochene Feder.'); return; }
            const ok = await RH.puzzle('lock', { key: 'lockDesk', answer: 'CORVUS', chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', title: 'Buchstabenschloss der Schreibtischlade', note: 'Sechs Buchstaben', okText: 'Die Buchstabenringe rasten ein. Die Lade gleitet auf.' });
            if (ok) {
              F().drawerOpen = true;
              RH.give('bibliotheksschluessel');
              await say('In der Lade liegt ein langer {Bibliotheksschlüssel}.');
              RH.give('leeres_blatt');
              await say('Darunter ein einzelnes Blatt Papier. Es ist {leer} – doch es riecht schwach nach Zitrone.');
            }
          } },
        { t: 'chair', x: 7.6, y: 6, face: 0 },
        { id: 'sessel', t: 'armchair', x: 11, y: 9, face: 1,
          act: async () => { F().readArmchairNote = true; await RH.showDoc('notiz_sessel'); } },
        { t: 'sidetable', x: 12.8, y: 9, item: 'lamp' },
        { id: 'globus', t: 'globe', x: 13.2, y: 10.6,
          act: async () => {
            if (!RH.S.diary.includes('d2')) await RH.findDiary('d2', 'Du drehst den Globus. Er lässt sich am Äquator aufklappen – darin steckt ein Blatt Papier!');
            else await say('Ein alter Globus. Drei Städte sind mit Nadeln markiert: Hamburg, Prag, Wien. An jeder Nadel ein schwarzer Faden.');
          } },
        sconce(10.8, 2), sconce(3.8, 2), tube(13.1, 2, -2)
      ]
    };
  }

  /* =========================================================== BIBLIOTHEK */
  {
    const m = mkMap(26, 16, 3, 'd');
    carve(m, 25, 8, 1, 2, 'd');
    carve(m, 6, 6, 14, 2, 'c');
    R.bibliothek = {
      name: 'Bibliothek', map: fin(m), floors: { d: 'darkwood', c: 'carpet' }, wall: 'navy', music: 'library',
      ambient: [42, 42, 70],
      corvus: { x: 72, y: 145, lift: 26 },
      apparitions: [{ id: 'bib', x: 22.6, y: 14.5, when: () => !!F().vitrineOpen, text: 'Zwischen den Regalen, am Ende des Lichtkegels: eine Gestalt, ein Buch an die Brust gedrückt. Die Lampe flackert. Das Buch liegt jetzt auf dem Boden. Die Gestalt ist fort.' }],
      onEnter: firstVisit('libraryVisited', async () => { await RH.corvus('Die Bibliothek. Hier hat sie das Buch zum ersten Mal gesucht. Sieh dir das Lesepult an.'); }),
      exits: [{ x: 25, y: 8, w: 1, h: 2, dir: 'right', to: 'halle', tx: 1, ty: 10, tdir: 2 }],
      objs: [
        { t: 'rug', x: 6, y: 6, rw: 224, rh: 32, col: 'blue' },
        { t: 'bookshelf', x: 1, y: 4, bh: 56, seed: 1 }, { t: 'bookshelf', x: 3, y: 4, bh: 56, seed: 2 },
        { t: 'bookshelf', x: 5, y: 4, bh: 56, seed: 4 }, { t: 'bookshelf', x: 7, y: 4, bh: 56, seed: 5 },
        { t: 'bookshelf', x: 9, y: 4, bh: 56, seed: 6 },
        { id: 'gregal', t: 'gshelf', x: 12, y: 4, sync: o => { o.pulled = F().gPulled || []; o.solved = !!F().vitrineOpen; },
          act: async () => {
            if (F().vitrineOpen) { await say('Das Regal der Grammatik. Die drei Bücher stehen etwas weiter hervor als die anderen.'); return; }
            const ok = await RH.puzzle('books');
            if (ok) { F().vitrineOpen = true; F().gPulled = [0, 2, 4]; RH.audio.sfx('unlock'); await say('Hinter dir klickt es. Der Glasdeckel der Vitrine hat sich gehoben!'); }
          } },
        { t: 'bookshelf', x: 14, y: 4, bh: 56, seed: 7 }, { t: 'bookshelf', x: 16, y: 4, bh: 56, seed: 8 },
        { t: 'ladder', x: 18.2, y: 4, act: async () => { await say('Eine Rollleiter. Die oberen Regale sind voller lateinischer Wälzer – nichts, was dir weiterhilft.'); } },
        { id: 'katalog', t: 'catalog', x: 20, y: 4, act: async () => { await RH.puzzle('catalog'); } },
        { t: 'bookshelf', x: 23, y: 4, bh: 56, seed: 9 },
        { id: 'vitrine', t: 'vitrine', x: 12.2, y: 8, sync: o => { o.open = !!F().vitrineOpen; o.empty = RH.has('siegel_grammatica'); },
          act: async () => {
            if (!F().vitrineOpen) { F().sawCipher = true; await RH.showDoc('vitrine'); return; }
            if (!RH.has('siegel_grammatica')) { await RH.giveSeal('grammatica'); return; }
            await say('Die Vitrine ist leer. Auf dem Samt ist noch der Abdruck des Siegels zu sehen.');
          } },
        { id: 'pult', t: 'lectern', x: 4, y: 8, candle: true, act: async () => { F().readLectern = true; await RH.showDoc('pult'); } },
        { id: 'lesetisch', t: 'readtable', x: 7, y: 12, lamps: [1, 1], sync: o => { o.lupe = !RH.has('lupe'); },
          act: async () => {
            if (!RH.has('lupe')) { RH.give('lupe'); await say('Auf dem Lesetisch liegt eine {Lupe} mit Hornfassung. Du steckst sie ein.'); }
            else await say('Ein langer Lesetisch mit grünen Lampen. In das Holz sind zwei Initialen geritzt: »C.W. + H.V.« Du erinnerst dich nicht daran.');
          } },
        { t: 'chair', x: 8, y: 11, face: 0 }, { t: 'chair', x: 10.5, y: 11, face: 0 },
        { t: 'bookshelf', x: 15, y: 12, bw: 64, bh: 40, seed: 11 },
        { id: 'regal3', t: 'bookshelf', x: 20, y: 12, bw: 48, bh: 40, seed: 12, sync: o => { o.page = !RH.S.diary.includes('d3'); },
          act: async () => {
            if (!RH.S.diary.includes('d3')) await RH.findDiary('d3', 'Zwischen zwei Bänden steckt ein Blatt, eng beschrieben in runder Handschrift.');
            else await say('Bücher über Kirchengeschichte. Staubig.');
          } },
        { t: 'globe', x: 1.3, y: 13 }, { t: 'plant', x: 23.5, y: 13, dead: true },
        sconce(11, 2), sconce(19.5, 2)
      ]
    };
  }

  /* ============================================================ SPEISESAAL */
  {
    const m = mkMap(22, 13, 3, 'p');
    carve(m, 10, 12, 2, 1, 'p');
    const PORTRAITS = [
      { n: 'Beatrix Holm', a: 'telescope', d: 'Die Astronomin, mit Fernrohr. Über ihre gemalten Augen sind zwei Münzen geklebt. Opfer Nr. 6.', pal: { bg: P.b1, skin: P.sk1, hair: P.w3, coat: P.b2 } },
      { n: 'Eberhard Lind', a: 'scroll', d: 'Der Rhetor, mit Schriftrolle. Um den gemalten Hals ist ein Strick gezeichnet. Opfer Nr. 2.', pal: { bg: P.r1, skin: P.sk0, hair: P.s4, coat: P.k2 } },
      { n: 'Augustin Falk', a: 'book', d: 'Der Grammatiker, mit Buch. Sein Mund ist mit schwarzen Kreuzstichen übermalt. Opfer Nr. 1.', pal: { bg: P.g1, skin: P.sk1, hair: P.s5, coat: P.w1 } },
      { n: 'Friederike Asch', a: 'compass', d: 'Die Geometerin, mit Zirkel. Um das Bild ist ein Kreidekreis gezogen. Opfer Nr. 5.', pal: { bg: P.w2, skin: P.sk1, hair: P.k2, coat: P.g2 } },
      { n: 'Cornelius Weyde', a: 'violin', d: 'Der Musiker, mit Geige. Eine echte Violinsaite ist quer über die Leinwand gespannt. Opfer Nr. 4.', pal: { bg: P.p0, skin: P.sk0, hair: P.w4, coat: P.r2 } },
      { n: 'Dorothea Krell', a: 'abacus', d: 'Die Mathematikerin, mit Rechenrahmen. Drei Kugeln sind rot angemalt. Opfer Nr. 3.', pal: { bg: P.s2, skin: P.sk1, hair: P.y1, coat: P.k3 } }
    ];
    const XS = [28, 62, 96, 130, 164, 198, 232, 266, 300];
    const objs = [{ t: 'rug', x: 5, y: 6, rw: 192, rh: 96 }];
    let pi = 0;
    XS.forEach((px, i) => {
      if (i === 1 || i === 4 || i === 7) objs.push({ t: 'window', x: px / TS, y: 3, oy: -8, moon: i === 4 });
      else {
        const p = PORTRAITS[pi++];
        objs.push({ t: 'portrait', x: px / TS, y: 3, oy: -12, pal: p.pal, attr: p.a, act: async () => { await say('»{' + p.n + '}« – ' + p.d); } });
      }
    });
    objs.push(
      { id: 'tafel', t: 'dtable', x: 6, y: 8, prio: true,
        sync: o => { o.cards = F().seats || null; o.compartment = !!F().seatsSolved; o.empty = RH.has('siegel_dialectica'); },
        act: async () => {
          if (F().seatsSolved) { await say('Die Tafel für ein Mahl, das vor zwölf Jahren endete, während der Ostflügel brannte. Kessler sitzt noch immer am Kopfende.'); return; }
          if (!F().readSeating) { F().readSeating = true; await say('Die Tafel ist für sechs Personen gedeckt, mit Kesslers Platz am Kopfende. Neben seinem Teller: ein Kästchen mit Tischkarten und eine Karte, an dich adressiert.'); await RH.showDoc('tischordnung'); }
          const ok = await RH.puzzle('seating');
          if (ok) {
            F().seatsSolved = true;
            await RH.giveSeal('dialectica');
            RH.give('kreuzgangschluessel');
            await say('Im Geheimfach liegt außerdem ein eiserner Schlüssel. Ein Anhänger: »Kreuzgang«.');
          }
        } },
      { id: 'kessler', t: 'corpse_chair', x: 16.1, y: 8, sync: o => { o.turned = !!F().kesslerTurned; },
        act: async () => {
          await RH.showDoc('kessler');
          if (!F().searchedKessler) { F().searchedKessler = true; await say('Du durchsuchst die Taschen des Toten. In der Weste: ein gefaltetes Telegramm.'); await RH.showDoc('drohung'); }
        } },
      { t: 'bloodpool', x: 15.6, y: 8.4, bw: 30, bh: 14, seed: 3 },
      { t: 'chair', x: 7.06, y: 7, face: 0 }, { t: 'chair', x: 10.56, y: 7, face: 0 }, { t: 'chair', x: 14.06, y: 7, face: 0 },
      { t: 'chair', x: 7.06, y: 10, face: 3 }, { t: 'chair', x: 10.56, y: 10, face: 3 }, { t: 'chair', x: 14.06, y: 10, face: 3 },
      { id: 'anrichte', t: 'sideboard', x: 17, y: 11, sync: o => { o.note = !RH.S.diary.includes('d4'); o.open = RH.S.diary.includes('d4'); },
        act: async () => {
          if (!RH.S.diary.includes('d4')) await RH.findDiary('d4', 'In der Anrichte, zwischen Silberbesteck, liegt ein Tagebuchblatt.');
          else await say('Eine Karaffe mit eingetrocknetem Rotwein. Das Silber ist schwarz angelaufen.');
        } },
      { t: 'candelabra', x: 1.4, y: 10, lit: true }, { t: 'candelabra', x: 19.6, y: 5, lit: true },
      { t: 'plant', x: 1.2, y: 5, dead: true }
    );
    R.speisesaal = {
      name: 'Speisesaal', map: fin(m), floors: { p: 'parquet' }, wall: 'burgundy', music: 'dining',
      ambient: [40, 30, 44],
      corvus: { x: 294, y: 177, lift: 18 },
      onEnter: async w => {
        if (F().diningVisited && F().courtyardOpen && !F().kesslerTurned) {
          F().kesslerTurned = true;
          await RH.wait(0.5);
          RH.audio.sfx('sting');
          await say('Kessler sieht zur Tür.');
          await say('Vorhin war sein Kopf auf die Brust gesunken. Jetzt ist er zur Seite gedreht, und seine Augen sind offen. Sie sehen dich an.');
          await say('Totenstarre. Das ist alles. Muskeln, die sich zusammenziehen. Das ist alles.', { who: 'Voss' });
          return;
        }
        if (F().diningVisited) return;
        F().diningVisited = true;
        await RH.wait(0.4);
        await w.panTo(16.5 * TS, 8 * TS, 1.4);
        RH.audio.sfx('slam'); RH.shake(2, 0.4);
        await say('Am Kopfende der Tafel sitzt ein alter Mann. Er sitzt sehr still. Unter seinem Stuhl hat sich eine dunkle Lache ausgebreitet.');
        await say('{Albrecht Kessler.} Der Großmeister. Der Mann, den die ganze Berliner Polizei seit gestern sucht.');
        await w.releaseCam(1);
        await RH.corvus('Zu spät, Kommissar. Wieder einmal zu spät.');
      },
      exits: [{ x: 10, y: 12, w: 2, h: 1, dir: 'down', to: 'halle', tx: 4.5, ty: 4, tdir: 0 }],
      objs
    };
  }

  /* ============================================================= INNENHOF */
  {
    const m = mkMap(30, 22, 4, 's');
    carve(m, 6, 4, 2, 1, 'c'); carve(m, 23, 4, 2, 1, 'c');
    carve(m, 14, 21, 2, 1, 'c');
    carve(m, 14, 13, 2, 8, 'c'); carve(m, 6, 5, 2, 5, 'c'); carve(m, 23, 5, 2, 7, 'c');
    carve(m, 6, 9, 19, 2, 'c');
    const grave = (x, y, v, txt, flowers) => ({ t: 'grave', x, y, v, flowers, act: async () => { await say(txt); if (v === 2) F().sawGrave = true; } });
    R.innenhof = {
      name: 'Innenhof', map: fin(m), floors: { s: 'dirt', c: 'cobble' }, wall: 'facade', outdoor: true, weather: 'rain', music: 'courtyard',
      ambient: [46, 52, 76],
      corvus: { x: 222, y: 191, lift: 28 },
      apparitions: [
        { id: 'hof', x: 7.2, y: 10.6, when: () => !!F().riddlesSolved, text: 'Zwischen den Gräbern, im Regen, steht jemand und sieht zu dir herüber. Reglos. Dann flackert die Lampe – und da ist nur noch der Regen.' },
        { id: 'boys', x: 3.6, y: 9.9, when: () => !!F().cryptVisited, draw: (c, x, y, t) => RH.drawBoys(c, x, y, t),
          text: 'Zwischen den Gräbern stehen drei Jungen in Schuluniform, barfuß im Matsch. Der kleinste hebt die Hand und zählt an den Fingern ab. Eins. Zwei. Drei. Dann flackert die Lampe.',
          voss: 'Albers. Roth. Lenz. …Nein. Nein, das waren Kinder aus dem Dorf. Das waren Kinder aus dem Dorf.' }
      ],
      onEnter: async w => {
        if (!F().courtyardVisited) { F().courtyardVisited = true; RH.audio.sfx('whisper'); await RH.corvus('Regen. Er wäscht alles weg. Fast alles. Die Kapelle im Westen, der Uhrturm im Osten. Und die Büste dort redet gern.'); return; }
        if (F().riddlesSolved && !F().h_scream) {
          F().h_scream = true;
          await RH.wait(1.2);
          RH.audio.sfx('scream');
          await RH.wait(1.6);
          await say('Ein Schrei. Weit weg, gedämpft, als käme er aus der Erde. Dann nur noch der Regen.');
          await say('Das kam von unten. Unter der Kapelle.', { who: 'Voss' });
        }
      },
      exits: [
        { x: 14, y: 21, w: 2, h: 1, dir: 'down', to: 'halle', tx: 18.5, ty: 4, tdir: 0 },
        lockExit({ x: 6, y: 4, w: 2, h: 1, dir: 'up', to: 'kapelle', tx: 8.5, ty: 13, tdir: 3 }, 'chapelOpen', 'kapellenschluessel',
          'Die Kapellentür ist verschlossen. Über dem Eingang ein steinernes Kreuz, schwarz vom Regen.', 'Der verzierte Schlüssel öffnet die Kapelle. Die Tür ächzt.'),
        { x: 23, y: 4, w: 2, h: 1, dir: 'up', cond: () => false,
          deny: async () => {
            if (!F().towerUnlocked) {
              await say('Die Turmtür ist mit einem schweren Vorhängeschloss gesichert: vier Zahlenringe.');
              const opts = ['Die Zahlenringe einstellen'];
              if (RH.has('revolver')) opts.push('Das Schloss aufschießen');
              opts.push('Nichts tun');
              const c = await RH.choose('Das Vorhängeschloss am Uhrturm.', opts);
              if (c === 1 && RH.has('revolver')) {
                if (!F().gunDrawn) { F().gunDrawn = true; await say('Du ziehst den Revolver.'); }
                await say('Du setzt die Mündung schräg an den Bügel und drehst das Gesicht weg.');
                RH.audio.sfx('shot'); RH.shake(5, 0.4);
                if (RH.world) RH.world.flash = 0.7;
                F().shotLock = true; F().bullets = (F().bullets === undefined ? 6 : F().bullets) - 1;
                await RH.wait(0.9);
                await say('Der Schuss peitscht über den Innenhof und bricht sich an den Mauern. Das Schloss hängt zerfetzt am Bügel. Irgendwo im Haus schlägt eine Tür.');
                await RH.corvus('Jetzt weiß das ganze Haus, dass du hier bist. Kesslers Junge. Erst schießen, dann denken.');
                F().towerUnlocked = true;
              } else if (c === 0) {
                const ok = await RH.puzzle('lock', { key: 'lockTower', answer: '1901', title: 'Vorhängeschloss am Uhrturm', skin: 'iron', note: 'Vier Ziffern', okText: 'Das Schloss fällt klirrend in den Matsch.' });
                if (!ok) return;
                F().towerUnlocked = true;
              } else return;
            }
            RH.enterTower(0);
          } }
      ],
      objs: [
        { t: 'window', x: 1.8, y: 3, oy: -6, stone: true }, { t: 'window', x: 10, y: 3, oy: -6, stone: true, moon: true },
        { t: 'window', x: 13.5, y: 3, oy: -6, stone: true }, { t: 'window', x: 17, y: 3, oy: -6, stone: true },
        { t: 'window', x: 20.2, y: 3, oy: -6, stone: true }, { t: 'window', x: 27, y: 3, oy: -6, stone: true },
        { t: 'door2', x: 6, y: 4, style: 'chapel', sync: o => { o.open = !!F().chapelOpen; } },
        { t: 'towerdoor', x: 23.05, y: 4, sync: o => { o.running = !!F().gearsSolved; o.locked = !F().towerUnlocked; o.open = false; } },
        { t: 'fountain', x: 12, y: 11, act: async () => { await say('Ein Brunnen mit einem steinernen Raben auf der Spitze. Das Wasser im Becken ist trüb und rötlich. Jemand hat sich hier die Hände gewaschen.'); } },
        drops(14.2, 13.4, 5), drops(9, 9.4, 6), drops(7, 6.4, 7),
        { id: 'redner', t: 'orator', x: 19, y: 13,
          sync: o => { o.awake = !F().riddlesSolved; o.open = !!F().riddlesSolved; o.empty = RH.has('siegel_rhetorica'); },
          act: async () => {
            if (F().riddlesSolved) { await say('Die Büste schweigt, den steinernen Mund weit geöffnet.'); return; }
            if (!F().readRedner) { F().readRedner = true; await RH.showDoc('redner'); }
            const ok = await RH.puzzle('riddle');
            if (ok) {
              F().riddlesSolved = true;
              RH.audio.sfx('stone');
              await say('Mit einem Knirschen öffnet sich der steinerne Mund. Darin liegt etwas.');
              await RH.giveSeal('rhetorica');
              RH.give('kapellenschluessel');
              await say('Und ein verzierter Schlüssel mit einem Kreuz am Griff – der {Kapellenschlüssel}.');
            }
          } },
        // Friedhof
        { t: 'fence', x: 1, y: 11, fw: 48 }, { t: 'fence', x: 5, y: 11, fw: 16 },
        grave(2, 8, 0, 'J. ALBERS · 1855 – 1871\n»Im Winterwald verloren.«'),
        grave(4, 8, 2, 'CLARA WENDT\n* 1901   † 1919\n»Die Wahrheit wird euch frei machen.«\n\nDie Erde vor dem Stein ist aufgewühlt, als hätte jemand gegraben – und wieder zugeschüttet. Kleine Fußabdrücke im Matsch führen zur Kapelle.', true),
        grave(2, 10, 0, 'M. ROTH · 1854 – 1871\nDer Rest der Inschrift ist abgeschlagen.'),
        grave(4, 10, 0, 'H. LENZ · 1856 – 1871\n»Ruhe sanft.«'),
        grave(5.6, 8, 1, 'IGNAZ BRENNER\n1849 – 1919\nHausmeister. Treu bis zuletzt.\n\nAuf dem Grab liegt eine frische Rose. Mitten im Dezember.'),
        { t: 'tree', x: 7, y: 8, seed: 2 }, { t: 'tree', x: 25.5, y: 16, seed: 5 }, { t: 'tree', x: 0.5, y: 15, seed: 8 },
        { id: 'schuppen', t: 'shed', x: 1, y: 19, act: async () => { await RH.showDoc('schuppen'); F().readShed = true; } },
        { id: 'bank', t: 'bench', x: 8.5, y: 17, snow: false, sync: o => { o.page = !RH.S.diary.includes('d5'); },
          act: async () => {
            if (!RH.S.diary.includes('d5')) await RH.findDiary('d5', 'Unter der Bank, in eine Wachstuchhülle gewickelt, damit der Regen es nicht aufweicht: ein Tagebuchblatt.');
            else await say('Eine nasse Bank. Von hier sieht man den Uhrturm.');
          } },
        { id: 'marke', t: 'badge', x: 15.6, y: 16.2, show: () => !RH.has('dienstmarke'),
          act: async () => {
            RH.give('dienstmarke');
            await say('Im Matsch zwischen den Pflastersteinen glänzt etwas: eine Kriminaldienstmarke. Nummer {1417}.');
            await say('Paul Brandt. Dein Assistent.', { who: 'Voss' });
            await say('Er sollte in Berlin sein. Du hast niemandem gesagt, wohin du fährst.', { who: 'Voss' });
            await RH.corvus('Noch ein Gast. Das Haus wird voll heute Nacht.');
          } },
        { t: 'lamppost', x: 11, y: 16 }, { t: 'lamppost', x: 18, y: 16 }, { t: 'lamppost', x: 21.5, y: 8 },
        { t: 'bush', x: 26, y: 7, seed: 1 }, { t: 'bush', x: 10, y: 6, seed: 2 }, { t: 'bush', x: 20, y: 19, seed: 3 }, { t: 'bush', x: 27, y: 12, seed: 4 }
      ]
    };
  }

  /* =============================================================== KAPELLE */
  const MIRRORS = [
    { id: 'M1', x: 2, y: 6 }, { id: 'M2', x: 7, y: 6 }, { id: 'M3', x: 7, y: 13 },
    { id: 'M4', x: 16, y: 13 }, { id: 'M5', x: 16, y: 6 }, { id: 'M6', x: 1, y: 13 }
  ];
  const MIRROR_START = { M1: '/', M2: '/', M3: '/', M4: '\\', M5: '/', M6: '/' };
  RH.MIRRORS = MIRRORS;
  const CRYSTAL = { x: 9, y: 6 };
  const mirrorDir = id => (F().mirrors && F().mirrors[id]) || MIRROR_START[id];
  function chapelBlocked(x, y) {
    if (x < 1 || x > 16 || y < 4 || y > 14) return true;
    if ((y === 8 || y === 10 || y === 12) && ((x >= 2 && x <= 6) || (x >= 11 && x <= 15))) return true;
    if (y <= 5 && x >= 6 && x <= 9) return true;
    return false;
  }
  RH.traceBeam = function () {
    let x = 2, y = 4, dx = 0, dy = 1;
    const pts = [{ x: 2.5, y: 3.6 }], hits = [];
    for (let n = 0; n < 80; n++) {
      if (chapelBlocked(x, y)) { pts.push({ x: x + 0.5 - dx * 0.5, y: y + 0.5 - dy * 0.5 }); return { pts, hits, hit: false }; }
      if (x === CRYSTAL.x && y === CRYSTAL.y) { pts.push({ x: x + 0.5, y: y + 0.5 }); return { pts, hits, hit: true }; }
      const mi = MIRRORS.find(mm => mm.x === x && mm.y === y);
      if (mi) {
        pts.push({ x: x + 0.5, y: y + 0.5 }); hits.push(mi.id);
        const d = mirrorDir(mi.id);
        // '/' : O→N, N→O, W→S, S→W   '\' : O→S, S→O, W→N, N→W
        if (d === '/') { const t = dx; dx = -dy; dy = -t; } else { const t = dx; dx = dy; dy = t; }
      }
      x += dx; y += dy;
    }
    return { pts, hits, hit: false };
  };
  {
    const m = mkMap(18, 16, 3, 'k');
    carve(m, 8, 15, 2, 1, 'k');
    let beam = null;
    const drawBeam = (c, X, Y, w) => {
      beam = RH.traceBeam();
      const pts = beam.pts.map(p => ({ x: p.x * TS - X, y: p.y * TS - 7 - Y }));
      pts[0].y += 7;
      c.globalCompositeOperation = 'lighter';
      for (const [lw, a] of [[5, 0.12], [3, 0.25], [1, 0.8]]) {
        c.strokeStyle = 'rgba(170,200,255,' + (a * (0.85 + 0.15 * Math.sin(w.t * 6))) + ')';
        c.lineWidth = lw; c.beginPath();
        pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y));
        c.stroke();
      }
      c.globalCompositeOperation = 'source-over';
      c.lineWidth = 1;
    };
    async function checkSolve(w) {
      const b = RH.traceBeam();
      if (!b.hit || F().mirrorsSolved) return;
      F().mirrorsSolved = true;
      RH.audio.sfx('magic');
      await RH.wait(0.6);
      await w.panTo(9 * TS, 6 * TS, 0.9);
      await say('Der Mondstrahl trifft den Kristall. Er beginnt von innen heraus zu leuchten – heller und heller –');
      RH.audio.sfx('rumble'); RH.shake(3, 1.2);
      await RH.wait(1.2);
      await say('Auf dem Altar öffnet sich eine kleine steinerne Lade.');
      await RH.giveSeal('geometria');
      await w.panTo(4 * TS, 5 * TS, 0.8);
      RH.audio.sfx('stone'); RH.shake(2, 0.8);
      await RH.wait(0.8);
      await say('Mit dumpfem Grollen gleitet eine Bodenplatte zur Seite. Darunter führen Stufen hinab in die Dunkelheit.');
      await w.releaseCam(0.8);
      await RH.corvus('Die Krypta. Dort unten liegen die, die niemand vermisst hat.');
    }
    const objs = [
      { t: 'stainedwin', x: 2, y: 3, oy: -6, v: 0, glow: true },
      { t: 'stainedwin', x: 5, y: 3, oy: -6, v: 1 },
      { t: 'stainedwin', x: 11.4, y: 3, oy: -6, v: 2 },
      { t: 'rosewindow', x: 6.875, y: 3, oy: -12, sync: o => { o.lit = !!F().mirrorsSolved; } },
      { id: 'altar', t: 'altar', x: 6, y: 5, sync: o => { o.seal = F().mirrorsSolved && !RH.has('siegel_geometria'); },
        act: async () => { await say('Ein schlichter Altar aus hellem Stein. In seine Platte ist ein Zirkel eingemeißelt – das Zeichen der Geometrie.'); } },
      { id: 'kristall', t: 'crystal', x: CRYSTAL.x, y: CRYSTAL.y, sync: o => { o.lit = !!F().mirrorsSolved; },
        act: async () => { await say(F().mirrorsSolved ? 'Der Kristall glüht in kaltem, blauem Licht.' : 'Ein großer Bergkristall auf einem Sockel. Er wartet auf Licht.'); } },
      { t: 'organ', x: 12.6, y: 5, act: async () => { RH.audio.sfx('note', 38); await say('Du drückst eine Taste. Ein tiefer, verstimmter Ton füllt die Kapelle und erstirbt.'); } },
      { id: 'pult', t: 'lectern', x: 11, y: 5, act: async () => { await RH.showDoc('kapelle'); } },
      { id: 'platte', t: 'slab', x: 3, y: 4, sync: o => { o.open = !!F().mirrorsSolved; o.glow = RH.traceBeam().hit; },
        act: async () => { if (!F().mirrorsSolved) await say('Eine große Grabplatte mit sieben eingelassenen Punkten im Kreis. Sie bewegt sich keinen Millimeter.'); } },
      { t: 'candlestand', x: 1, y: 4, lit: true }, { t: 'candlestand', x: 16, y: 4, lit: true },
      { t: 'candlestand', x: 10.2, y: 14, lit: true }, { t: 'candlestand', x: 6.8, y: 14, lit: true }
    ];
    [8, 10, 12].forEach(r => {
      objs.push({ t: 'pew', x: 2, y: r });
      if (r === 10) objs.push({ id: 'bank6', t: 'pew', x: 11, y: r, act: async () => { if (!RH.S.diary.includes('d6')) await RH.findDiary('d6', 'Im Gesangbuchfach der Bank liegt ein gefaltetes Blatt.'); else await say('Eine harte Kirchenbank.'); } });
      else objs.push({ t: 'pew', x: 11, y: r });
    });
    MIRRORS.forEach(mi => objs.push({
      id: mi.id, t: 'mirror', x: mi.x, y: mi.y,
      sync: o => { o.dir = mirrorDir(mi.id); o.hit = beam ? beam.hits.includes(mi.id) : false; },
      act: async (o, w) => {
        if (F().mirrorsSolved) { await say('Der Spiegel lenkt das Mondlicht. Die Arbeit ist getan.'); return; }
        F().mirrors = F().mirrors || {};
        F().mirrors[mi.id] = mirrorDir(mi.id) === '/' ? '\\' : '/';
        RH.audio.sfx('stone');
        if (!F().mirrorTip) { F().mirrorTip = true; await say('Der Spiegel dreht sich knirschend auf seinem Sockel um eine Vierteldrehung.'); }
        await RH.wait(0.15);
        await checkSolve(w);
      }
    }));
    R.kapelle = {
      name: 'Kapelle', map: fin(m), floors: { k: 'chapel' }, wall: 'stone', music: 'chapel',
      ambient: [34, 36, 66],
      corvus: { x: 200, y: 161, lift: 12 },
      onEnter: firstVisit('chapelVisited', async () => { await RH.corvus('Siehst du den Lichtstrahl? Der Mond bricht durch die Wolken. Folge ihm, bevor es wieder regnet.'); }),
      setup: w => {
        w.drawOverExtra = (c, X, Y) => drawBeam(c, X, Y, w);
        w.drawLightExtra = (lc, ox, oy) => {
          if (!beam) return;
          lc.save(); lc.globalCompositeOperation = 'lighter';
          lc.strokeStyle = 'rgba(120,150,230,0.35)'; lc.lineWidth = 9; lc.lineJoin = 'round';
          lc.beginPath();
          beam.pts.forEach((p, i) => { const x = (p.x * TS - w.cam.x + ox) / 2, y = (p.y * TS - 6 - w.cam.y + oy) / 2; i ? lc.lineTo(x, y) : lc.moveTo(x, y); });
          lc.stroke(); lc.restore();
          if (beam.hit || F().mirrorsSolved) {
            const x = (9.5 * TS - w.cam.x + ox) / 2, y = (6 * TS - w.cam.y + oy) / 2;
            const g = lc.createRadialGradient(x, y, 0, x, y, 50);
            g.addColorStop(0, 'rgba(160,190,255,0.9)'); g.addColorStop(1, 'rgba(160,190,255,0)');
            lc.globalCompositeOperation = 'lighter'; lc.fillStyle = g; lc.fillRect(x - 50, y - 50, 100, 100);
          }
        };
      },
      exits: [
        { x: 8, y: 15, w: 2, h: 1, dir: 'down', to: 'innenhof', tx: 6.5, ty: 6, tdir: 0 },
        { x: 3, y: 4, w: 2, h: 2, auto: true, to: 'krypta', tx: 1.5, ty: 6, tdir: 0, cond: () => !!F().mirrorsSolved, deny: async () => { } }
      ],
      objs
    };
  }

  /* =============================================================== KRYPTA */
  {
    const m = mkMap(16, 14, 3, 'r');
    carve(m, 7, 2, 2, 2, 'r');
    R.krypta = {
      name: 'Krypta', map: fin(m), floors: { r: 'crypt' }, wall: 'crypt', music: 'crypt', weather: 'fog', underground: true,
      ambient: [32, 30, 46], playerLight: 70, playerLightI: 0.5,
      corvus: { x: 177, y: 161, lift: 16 },
      onEnter: firstVisit('cryptVisited', async () => { await say('Der Geruch trifft dich zuerst. Süßlich. Schwer. Du kennst ihn aus zu vielen Kellern in Berlin.'); await RH.corvus('Kalt hier unten, nicht wahr? Das Tor dort – sieben Mulden. Sieben Siegel. Und der Sarg rechts ist offen.'); }),
      exits: [
        { x: 1, y: 4, w: 2, h: 1, dir: 'up', to: 'kapelle', tx: 3.5, ty: 6, tdir: 0 },
        { x: 7, y: 3, w: 2, h: 1, dir: 'up', to: 'sanktum', tx: 5.5, ty: 7, tdir: 3, cond: () => !!F().doorOpen, deny: async () => { await RH.world.obj('tor').act(); } }
      ],
      objs: [
        { t: 'stairsup', x: 1, y: 4 },
        { id: 'tor', t: 'greatdoor', x: 6, y: 3,
          sync: o => { o.open = !!F().doorOpen; o.slots = (F().doorSlots || []).map(Boolean); o.glow = RH.sealCount() === 7 && !F().doorOpen; },
          act: async () => {
            if (F().doorOpen) return;
            if (RH.sealCount() === 0) { await RH.showDoc('krypta'); return; }
            const ok = await RH.puzzle('sealdoor');
            if (ok) {
              F().doorOpen = true;
              RH.audio.sfx('rumble'); RH.shake(4, 2);
              await RH.wait(1.5);
              await say('Staub rieselt von der Decke. Langsam schwingen die steinernen Flügel nach innen. Warmes Kerzenlicht dringt heraus.');
              RH.advanceClock(30);
            }
          } },
        { t: 'skullniche', x: 2.5, y: 2 }, { t: 'skullniche', x: 4, y: 2 }, { t: 'skullniche', x: 11.5, y: 2 }, { t: 'skullniche', x: 13, y: 2 },
        { t: 'candlestand', x: 5, y: 4, lit: true }, { t: 'candlestand', x: 10.4, y: 4, lit: true },
        { t: 'sarcophagus', x: 2.5, y: 9, v: 0, act: async () => { await say('»Hier ruht der Gründer des Kollegs.« Die Inschrift ist fast unleserlich.'); } },
        { id: 'sarg', t: 'sarc_open', x: 10, y: 9,
          act: async () => {
            if (!F().sawMorgenstern) {
              F().sawMorgenstern = true;
              RH.audio.sfx('stone');
              await say('Der Deckel des Sarkophags ist zur Seite geschoben. Darin liegt ein Leichnam unter einem grauen Tuch.');
              await RH.showDoc('morgenstern');
              await RH.corvus('Er war ein schwacher Mann. Er hat zwölf Jahre geschwiegen. Und dann wollte er reden.');
            } else await say('Morgensterns Leichnam. Die Fliegen haben ihn längst gefunden.');
            if (!RH.S.diary.includes('d12')) await RH.findDiary('d12', 'Unter den gefalteten Händen des Toten steckt ein Blatt. Die Tinte ist frisch.');
          } },
        { t: 'skeleton', x: 14, y: 12, act: async () => { await say('Ein Skelett, an die Wand gekettet. An der Kette ein Blechschild: »H. Lenz, 1871«. Ein Fünfzehnjähriger. Sie haben ihn nie begraben.'); } },
        { t: 'bones', x: 12, y: 11.4, seed: 2, act: async () => { await say('Knochen. Kleine Knochen. Daneben die Reste einer Schuluniform.'); } },
        { t: 'bones', x: 3.5, y: 12, seed: 5 },
        { t: 'blooddrops', x: 7.5, y: 5, seed: 8 }, { t: 'blooddrops', x: 6.6, y: 7, seed: 9 },
        tube(13.5, 3, -6),
        { id: 'notizbuch', t: 'notebook', x: 9.6, y: 5.3, act: async () => { F().foundNotebook = true; await say('Vor dem Tor liegt ein kleines schwarzes Notizbuch. Brandts Notizbuch.'); await RH.showDoc('brandt_notiz'); } },
        { t: 'cobweb', x: 1, y: 4, oy: -14 }, { t: 'cobweb', x: 14, y: 4, oy: -14, flip: true }
      ]
    };
  }

  /* =============================================================== SANKTUM */
  {
    const m = mkMap(12, 10, 3, 'r');
    carve(m, 5, 9, 2, 1, 'r');
    carve(m, 5, 1, 2, 3, 'x');
    R.sanktum = {
      name: 'Sanktum', map: fin(m), floors: { r: 'crypt', x: 'crypt' }, wall: 'crypt', music: 'sanctum', underground: true,
      onEnter: firstVisit('sanctumVisited', async w => {
        await RH.wait(0.5);
        await say('Kerzen. Ein Pult mit einem großen, angesengten Buch. Und an der rechten Wand –');
        RH.audio.sfx('sting');
        await w.panTo(8.9 * TS, 6 * TS, 1.0);
        await say('Paul Brandt. Dein Assistent. An einen schweren Stuhl gekettet, einen Knebel im Mund. Der Boden unter ihm glänzt. Der Geruch ist unverkennbar: {Petroleum}.');
        await say('Brandt! Halten Sie durch, ich hole Sie da raus.', { who: 'Voss' });
        await w.releaseCam(0.8);
      }),
      ambient: [40, 30, 30], playerLight: 56,
      lights: [{ x: 9.2, y: 5.6, r: 46, c: [220, 160, 110], i: 0.5, flick: 1 }],
      corvus: { x: 40, y: 129, lift: 0 },
      paintBg: c => { const g = c.createLinearGradient(0, 16, 0, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); c.fillStyle = g; c.fillRect(80, 16, 32, 48); },
      exits: [
        { x: 5, y: 9, w: 2, h: 1, dir: 'down', to: 'krypta', tx: 7.5, ty: 5, tdir: 0 },
        { x: 5, y: 1, w: 2, h: 2, dir: 'up', cond: () => false,
          deny: async () => { if (F().leverPulled && RH.CS && RH.CS.ending) await RH.CS.ending(); } }
      ],
      objs: [
        { id: 'gitter', t: 'portcullis', x: 5, y: 3, sync: o => { o.up = !!F().leverPulled; }, dynFoot: () => F().leverPulled ? null : [0, 16, 32, 12],
          act: async () => { if (!F().leverPulled) await say('Ein Fallgitter versperrt einen schmalen Gang. Dahinter weht kalte, frische Luft – ein Weg nach draußen!'); } },
        { id: 'hebel', t: 'lever', x: 9.5, y: 3, oy: -4, sync: o => { o.down = !!F().leverPulled; },
          act: async () => { await say(F().leverPulled ? 'Der Hebel ist umgelegt.' : 'Ein eiserner Hebel. Er ist mit einer Kette gesichert, deren Schloss auf der anderen Seite des Gitters hängt.'); } },
        { id: 'bfire', t: 'floorfire', x: 7.4, y: 6.0, solid: false, show: () => (F().fireSpread || 0) > 0, sync: o => { o.spread = F().fireSpread || 0; } },
        { id: 'brandt', t: 'hostage', x: 8.4, y: 6.4, show: () => !F().brandtGone, sync: o => { o.mode = F().brandtMode || 'tied'; },
          act: async () => {
            const f = F();
            if (f.choiceMade) {
              if (f.brandtMode === 'charred') await say('Was von Brandt geblieben ist, kannst du nicht ansehen. Du siehst trotzdem hin. Das bist du ihm schuldig.');
              else if (f.ending === 'E') { await say('Brandt sitzt auf dem Stuhl, die Handgelenke wund. »Gehen Sie nicht mit ihr«, flüstert er. »Bitte.«'); await say('Du kannst ihn nicht überzeugen. Und du kannst ihn nicht dazu zwingen, dich gehen zu lassen.'); }
              return;
            }
            await say('Brandt reißt an den Ketten, als du ihn berührst. Die Schlösser sind schwer, der Schlüssel fehlt. Seine Kleidung ist mit Petroleum getränkt.');
            await say('Er schüttelt heftig den Kopf und starrt auf das Pult mit dem großen Buch. Dann auf das Gitter. Dann wieder auf dich.');
          } },
        { id: 'clara', t: 'figure', x: 5.5, y: 2.4, solid: false, show: () => !!F().claraSeen && !F().leverPulled },
        { id: 'buch', t: 'bigbook', x: 5.2, y: 6, sync: o => { o.taken = !!F().choiceMade; },
          act: async () => {
            if (!F().choiceMade) { if (RH.CS && RH.CS.confront) await RH.CS.confront(); return; }
            await say('Der Liber Veritatis.');
          } },
        { t: 'candlestand', x: 2, y: 5, lit: true }, { t: 'candlestand', x: 10.3, y: 4.2, lit: true },
        { t: 'skullniche', x: 1.5, y: 2 }, { t: 'skullniche', x: 3, y: 2 }, { t: 'skullniche', x: 8, y: 2 },
        { t: 'cobweb', x: 1, y: 4, oy: -14 }
      ]
    };
  }

  /* ================================================================ KELLER */
  RH.artDef('shard', { w: 16, h: 16, layer: 'floor', foot: null, anim: true,
    draw(c, o, t) { if (F().ropesCut) return; G.px(c, 6, 9, '#3a5a3a'); G.px(c, 7, 9, '#5a8a5a'); G.px(c, 9, 10, '#3a5a3a'); G.line(c, 4, 11, 8, 8, '#2a4a2a'); if (Math.sin(t * 3) > 0.6) G.px(c, 7, 8, '#e0f0e0'); } });
  RH.artDef('torchfloor', { w: 16, h: 10, layer: 'floor', foot: null, key: () => 'torchfloor',
    draw(c) { G.rect(c, 3, 4, 8, 3, '#6a6a76'); G.hl(c, 3, 4, 8, '#9a9aa6'); G.rect(c, 11, 3, 3, 5, '#8a8a96'); G.vl(c, 14, 3, 5, '#fff0c0'); },
    light: () => [{ x: 15, y: 5, r: 26, c: [255, 230, 180], i: 0.5 }] });
  {
    const m = mkMap(16, 12, 3, 's');
    R.keller = {
      name: 'Kohlenkeller', map: fin(m), floors: { s: 'stone' }, wall: 'brick', music: 'crypt', underground: true,
      ambient: [38, 34, 44], tiedFlag: 'ropesCut',
      beams: [{ x: 2.6, y: 1, len: 7, w: 1.1, skew: 0.8, i: 0.22 }],
      lights: [{ x: 3.2, y: 2.2, r: 40, c: [110, 130, 170], i: 0.35 }],
      exits: [],
      objs: [
        { id: 'scherbe', t: 'shard', x: 3.4, y: 8.2, show: () => !F().ropesCut,
          act: async () => {
            await say('Mit den Fingerspitzen erreichst du eine zerbrochene Weinflasche. Du drehst die Scherbe in der Hand und säbelst am Strick, bis er nachgibt.');
            RH.audio.sfx('paper');
            F().ropesCut = true;
            await say('Frei. Jede Bewegung brennt in deiner Seite.');
          } },
        { id: 'notiz', t: 'crate', x: 1.2, y: 8.4, act: async () => { await RH.showDoc('clara_notiz'); F().readClaraNote = true; } },
        { t: 'mattress', x: 1, y: 10.6, act: async () => { await say('Eine dünne Matratze, eine Decke, ein Kissen. Daneben ein Spiegel, mit einem Tuch verhängt. Hier hat jemand gewohnt. Lange.'); } },
        { id: 'wand', t: 'photowall', x: 5.3, y: 3, oy: -10, act: async () => { await RH.showDoc('kellerwand'); F().sawCellarWall = true; } },
        tube(3.8, 3, -6),
        { id: 'lampe', t: 'torchfloor', x: 9.2, y: 9.3, show: () => !RH.has('taschenlampe'),
          act: async () => { RH.give('taschenlampe'); F().torchOff = false; await say('Deine Taschenlampe. Das Glas ist gesprungen, aber sie brennt noch. Jemand hat sie dir hingelegt, damit du sie findest.'); } },
        { id: 'tuer', t: 'door2', x: 7, y: 3, style: 'iron',
          act: async () => {
            RH.audio.sfx('locked');
            await say('Eine Eisentür, von außen verriegelt. Über dir, durch die Decke: Schritte. Schwere, langsame Schritte. Nicht ihre.');
            await say('Auf der Innenseite der Tür steht etwas in Kreide.');
            await RH.showDoc('kreide_keller');
          } },
        { id: 'schrank', t: 'cabinet', x: 10, y: 5,
          act: async () => {
            if (RH.has('brechstange')) { await say('Der Werkzeugschrank ist leer bis auf rostige Nägel.'); return; }
            await say('Ein Werkzeugschrank. Auf dem Emailleschild: »{Kohle – Holz – Koks}«. Ein dreistelliges Zahlenschloss.');
            const ok = await RH.puzzle('lock', { key: 'lockKeller', answer: '739', title: 'Werkzeugschrank', skin: 'iron', note: 'Kohle – Holz – Koks', okText: 'Das Schloss springt auf.' });
            if (ok) { RH.give('brechstange'); await say('Darin: eine schwere {Brechstange}.'); }
          } },
        { id: 'rutsche', t: 'chute', x: 12.6, y: 3, sync: o => { o.open = !!F().escapedCellar; },
          act: async (o, w) => {
            if (!RH.has('brechstange')) { await say('Die Kohlenrutsche. Oben eine Luke, durch deren Ritzen Regenwasser tropft. Sie ist mit einem rostigen Riegel verkeilt. Mit bloßen Händen keine Chance.'); return; }
            await say('Du setzt die Brechstange an. Einmal. Zweimal. Der Riegel bricht mit einem Knall, und kaltes Regenwasser stürzt dir entgegen.');
            RH.audio.sfx('stone'); RH.shake(2, 0.5);
            F().escapedCellar = true;
            RH.take('brechstange');
            await say('Du kriechst die Rutsche hinauf, Kohlenstaub im Mund, die Hand auf die Wunde gepresst.');
            w.go('innenhof', 6.5, 18, 3);
            await RH.wait(1.2);
            await say('Draußen. Regen. Der Innenhof, neben dem Holzschuppen. Du lebst.');
            await RH.corvus('Da bist du ja wieder. Du blutest, Hagen.');
          } },
        { t: 'jarshelf', x: 13.6, y: 9, act: async () => { await say('Ein Weinregal. Die meisten Flaschen sind leer. Eine fehlt.'); } },
        { t: 'crate', x: 14, y: 10.6 }, { t: 'crate', x: 6, y: 10.6 },
        { t: 'blooddrops', x: 3, y: 7, seed: 11 }, { t: 'blooddrops', x: 5.5, y: 5.2, seed: 12 }, { t: 'blooddrops', x: 7.4, y: 4.2, seed: 13 }
      ]
    };
  }

  /* =============================================================== GALERIE */
  {
    const m = mkMap(26, 10, 3, 'p');
    carve(m, 3, 2, 2, 2, 'p'); carve(m, 8, 2, 2, 2, 'p'); carve(m, 19, 2, 2, 2, 'p');
    carve(m, 25, 5, 1, 2, 'p'); carve(m, 13, 9, 2, 1, 'p');
    R.galerie = {
      name: 'Galerie', map: fin(m), floors: { p: 'parquet' }, wall: 'panel', music: 'upstairs',
      ambient: [36, 34, 58],
      corvus: { x: 106, y: 81, lift: 30 },
      apparitions: [{ id: 'gal', x: 1.6, y: 6.6 }],
      onEnter: firstVisit('galerieVisited', async () => { await RH.corvus('Das Obergeschoss. Musik, Labor, Sterne. Weyde, Krell, Holm – sie alle haben hier unterrichtet. Und jetzt sind sie tot.'); }),
      exits: [
        { x: 3, y: 2, w: 2, h: 1, dir: 'up', to: 'musikzimmer', tx: 7.5, ty: 9, tdir: 3 },
        lockExit({ x: 8, y: 2, w: 2, h: 1, dir: 'up', to: 'labor', tx: 7.5, ty: 9, tdir: 3 }, 'laborOpen', 'laborschluessel',
          'Verschlossen. Auf dem Schild steht »Laboratorium«, darunter ein Zahnrad-Emblem.', 'Der Schlüssel mit dem Zahnrad passt. Ein scharfer Geruch nach Chemikalien schlägt dir entgegen.'),
        { x: 19, y: 2, w: 2, h: 1, dir: 'up', to: 'observatorium', tx: 6.5, ty: 9, tdir: 3, cond: () => !!F().observatoryOpen,
          deny: async () => { RH.audio.sfx('locked'); await say('Eine eiserne Tür ohne Schlüsselloch. Eine Kette läuft von ihrem Riegel durch die Wand – in Richtung Uhrturm.'); } },
        { x: 25, y: 5, w: 1, h: 2, dir: 'right', cond: () => false,
          deny: async () => { if (F().towerGalerie) RH.enterTower(1); else { RH.audio.sfx('locked'); await say('Die Tür zum Turm ist von der anderen Seite verriegelt.'); } } },
        { x: 13, y: 9, w: 2, h: 1, dir: 'down', to: 'halle', tx: 11.5, ty: 5, tdir: 0, cond: () => !!F().stairsOpen,
          deny: async () => {
            RH.audio.sfx('unlock'); F().stairsOpen = true;
            await say('Ein Gitter versperrt die Treppe nach unten. Der Riegel sitzt auf dieser Seite – du schiebst ihn zurück. Jetzt ist der Weg zur Halle frei.');
          } }
      ],
      objs: [
        { t: 'rug', x: 1, y: 5, rw: 384, rh: 32 },
        { t: 'door2', x: 3, y: 3, sign: 'MUSIK', open: true },
        { t: 'door2', x: 8, y: 3, sign: 'LABOR', sync: o => { o.open = !!F().laborOpen; } },
        { t: 'door2', x: 19, y: 3, style: 'iron', sync: o => { o.open = !!F().observatoryOpen; } },
        { t: 'sidedoor', x: 25.2, y: 6, side: 'right', solid: false, sync: o => { o.open = !!F().towerGalerie; } },
        { id: 'treppe', t: 'gate_down', x: 13, y: 8, solid: false, sync: o => { o.open = !!F().stairsOpen; } },
        { t: 'portrait', x: 5.8, y: 3, oy: -12, pal: { bg: P.b2, skin: P.sk1, hair: P.w5, coat: P.k3 }, attr: 'violin',
          act: async () => { await say('»Konzert im Kolleg, 1907«. Ein junger Morgenstern am Flügel. Neben ihm, an der Geige: Cornelius Weyde. Sein Gesicht ist zerkratzt.'); } },
        tube(7.6, 2, -2),
        { t: 'bust', x: 6.2, y: 4, v: 0 },
        { t: 'window', x: 11, y: 3, oy: -8, moon: true },
        { id: 'clara', t: 'portrait', x: 14.3, y: 3, oy: -10, pw: 28, ph: 34, lamp: true, pal: { bg: P.p0, skin: P.sk1, hair: P.w1, coat: P.b2 }, attr: 'telescope',
          act: async () => {
            await RH.showDoc('galerie');
            if (!RH.S.diary.includes('d8')) await RH.findDiary('d8', 'Hinter dem Rahmen klemmt ein Blatt.');
          } },
        { t: 'portrait', x: 17, y: 3, oy: -12, pal: { bg: P.g2, skin: P.sk0, hair: P.s3, coat: P.w1 }, attr: 'abacus' },
        { t: 'window', x: 22, y: 3, oy: -8 },
        { t: 'plant', x: 1, y: 4 }, { t: 'plant', x: 24, y: 4 },
        { id: 'hut', t: 'hat', x: 20.6, y: 7.3, act: async () => {
            F().foundHat = true;
            await say('Ein grauer Filzhut, an der Krempe zerdrückt. Im Futter die Initialen {P. B.}');
            await say('Daneben Schleifspuren im Staub. Zwei Fersen, die über den Boden gezogen wurden. Sie führen zur Treppe nach unten.');
            await say(RH.has('dienstmarke') ? 'Brandt. Er ist hier. Und jemand hat ihn.' : 'P. B. … Paul Brandt? Mein Assistent? Hier?', { who: 'Voss' });
          } },
        { t: 'sofa', x: 16.5, y: 8, col: 'green' }, { t: 'armchair', x: 10, y: 8, face: 3 },
        sconce(2.3, 2), sconce(12.8, 2), sconce(21.3, 2)
      ]
    };
  }

  /* =========================================================== MUSIKZIMMER */
  {
    const m = mkMap(16, 12, 3, 'p');
    carve(m, 7, 11, 2, 1, 'p');
    R.musikzimmer = {
      name: 'Musikzimmer', map: fin(m), floors: { p: 'parquet' }, wall: 'navy', music: 'music',
      onEnter: async () => {
        if (F().pianoSolved && !F().h_mbox) {
          F().h_mbox = true;
          RH.audio.music('silence');
          await RH.wait(1.0);
          for (const n of [81, 75, 72, 71, 76, 81, 75, 72]) { RH.audio.sfx('mbox', n); await RH.wait(0.7 + Math.random() * 0.25); }
          await say('Irgendwo im Raum spielt eine Spieluhr. Fünf Töne. A, Es, C, H, E. Immer langsamer, immer schiefer.');
          await say('Du findest sie nicht. Als du aufhörst zu suchen, hört auch sie auf.');
          RH.audio.music('music');
        }
      },
      ambient: [44, 38, 62],
      corvus: { x: 110, y: 127, lift: 34 },
      exits: [{ x: 7, y: 11, w: 2, h: 1, dir: 'down', to: 'galerie', tx: 3.5, ty: 4, tdir: 0 }],
      objs: [
        { t: 'rug', x: 3, y: 5, rw: 128, rh: 80, col: 'blue' },
        { id: 'fluegel', t: 'piano', x: 5, y: 7, sync: o => { o.open = !!F().pianoSolved; },
          act: async () => {
            if (F().pianoSolved) { await say('Der Flügel ist verstummt. Im Inneren, zwischen den Saiten, war das Versteck.'); return; }
            const ok = await RH.puzzle('piano');
            if (ok) {
              F().pianoSolved = true;
              await say('Im Flügel, zwischen den Saiten, klemmt etwas Metallisches.');
              await RH.giveSeal('musica');
              RH.give('laborschluessel');
              await say('Dazu ein Schlüssel mit einem Zahnrad am Griff – für das {Labor}.');
            }
          } },
        { id: 'bank', t: 'pianobench', x: 7, y: 9,
          act: async () => { if (!RH.S.diary.includes('d9')) await RH.findDiary('d9', 'Unter dem Deckel der Klavierbank, zwischen Noten: ein Tagebuchblatt.'); else await say('In der Klavierbank liegen Noten von Schumann und Bach.'); } },
        { id: 'pult', t: 'musicstand', x: 11, y: 6,
          act: async () => { F().readTonkunde = true; await RH.showDoc('tonkunde'); } },
        { t: 'bookshelf', x: 12, y: 4, bh: 56, seed: 14 },
        { t: 'harp', x: 1.5, y: 6, act: async () => { RH.audio.sfx('chime'); await say('Du streichst über die Saiten. Ein Glissando perlt durch den Raum.'); } },
        { t: 'gramophone', x: 13, y: 9, act: async () => { await say('Ein Grammophon. Auf dem Teller liegt eine Platte: »Schumann – Carnaval, op. 9«.'); } },
        { t: 'violin_wall', x: 4, y: 3, oy: -12 },
        { t: 'window', x: 8.5, y: 3, oy: -8, moon: true },
        { t: 'sofa', x: 1, y: 10, col: 'red' },
        sconce(2.6, 2), sconce(10.8, 2)
      ]
    };
  }

  /* ================================================================= LABOR */
  {
    const m = mkMap(16, 12, 3, 't');
    carve(m, 7, 11, 2, 1, 't');
    R.labor = {
      name: 'Laboratorium', map: fin(m), floors: { t: 'tiles' }, wall: 'lab', music: 'lab',
      ambient: [36, 40, 46],
      corvus: { x: 220, y: 161, lift: 30 },
      exits: [{ x: 7, y: 11, w: 2, h: 1, dir: 'down', to: 'galerie', tx: 8.5, ty: 4, tdir: 0 }],
      objs: [
        { id: 'werkbank', t: 'workbench', x: 1, y: 6, sync: o => { o.gear = !F().gotGear; o.burner = true; },
          act: async () => {
            if (!F().gotGear) { F().gotGear = true; RH.give('zahnrad'); await say('In einem Schraubstock steckt ein großes {Messingzahnrad}. Auf der Nabe steht »Turm«. Du löst es heraus.'); }
            else await say('Feilen, Zangen, ein Bunsenbrenner. Alles säuberlich geordnet.');
          } },
        { id: 'tafel', t: 'chalkboard', x: 6, y: 3, oy: -14, act: async () => { await RH.showDoc('labor_tafel'); } },
        { id: 'dunkel', t: 'darkroom', x: 10, y: 4, sync: o => { o.dev = !!F().plateDeveloped; },
          act: async () => {
            if (RH.has('fotoplatte')) {
              if (!F().readEntw) { F().readEntw = true; await RH.showDoc('entwickler'); }
              const ok = await RH.puzzle('jugs');
              if (ok) {
                RH.take('fotoplatte'); RH.give('fotografie'); F().plateDeveloped = true;
                await say('Aus dem Rot des Lichts tauchen Punkte auf – ein Stück Sternenhimmel, als Negativ.');
                await RH.puzzle('photo');
              }
              return;
            }
            if (F().plateDeveloped) { await say('Die Entwicklerschalen sind leer. Die Platte hast du bereits entwickelt.'); return; }
            await say('Eine Dunkelkammer-Nische mit Schalen und Flaschen unter einer roten Lampe. Im Moment gibt es nichts zu entwickeln.');
            await RH.showDoc('entwickler');
          } },
        { t: 'redlamp', x: 11.3, y: 2 },
        { t: 'sink', x: 5, y: 5 },
        { t: 'jarshelf', x: 13, y: 5 },
        { id: 'schrank', t: 'cabinet', x: 13, y: 9, v: 1, sync: o => { o.open = RH.S.diary.includes('d10'); },
          act: async () => { if (!RH.S.diary.includes('d10')) await RH.findDiary('d10', 'Hinter Flaschen mit Fixierbad liegt ein Blatt, fleckig von Chemikalien.'); else await say('Fixierbad, Entwickler, Natron. Und eine Tafel Schokolade von 1919.'); } },
        { t: 'skeleton', x: 1, y: 10, act: async () => { await say('Ein anatomisches Skelett. Jemand hat ihm eine Brille aufgesetzt.'); } },
        { t: 'stool', x: 3.5, y: 8 }, { t: 'stool', x: 9, y: 8 }
      ]
    };
  }

  /* ========================================================= OBSERVATORIUM */
  {
    const m = mkMap(14, 12, 3, 'w');
    carve(m, 6, 11, 2, 1, 'w');
    R.observatorium = {
      name: 'Observatorium', map: fin(m), floors: { w: 'wood' }, wall: 'dome', music: 'observatory',
      ambient: [34, 38, 72],
      corvus: { x: 40, y: 161, lift: 16 },
      onEnter: firstVisit('observatoryVisited', async () => { await RH.corvus('Hier oben war sie am glücklichsten. Nacht für Nacht.'); }),
      exits: [{ x: 6, y: 11, w: 2, h: 1, dir: 'down', to: 'galerie', tx: 19.5, ty: 4, tdir: 0 }],
      lights: [{ x: 7, y: 3, r: 70, c: [120, 150, 230], i: 0.4 }],
      objs: [
        { t: 'domeslit', x: 5, y: 3 },
        { id: 'teleskop', t: 'telescope', x: 4.5, y: 7, prio: true,
          sync: o => { o.noPlate = !!F().plateTaken; o.aimed = !!F().telescopeSolved; o.dial = F().telA || 0; },
          act: async () => {
            if (!F().plateTaken) {
              await RH.showDoc('observatorium');
              F().plateTaken = true;
              await say('An das Okular ist eine Plattenkamera montiert. Du ziehst vorsichtig die Kassette heraus.');
              RH.give('fotoplatte');
              await RH.corvus('Nicht ans Licht halten! Sie muss in die Dunkelkammer, ins Labor.');
              return;
            }
            if (F().telescopeSolved) { await say('Das Fernrohr zeigt auf die Leier. Wega funkelt im Okular.'); return; }
            const ok = await RH.puzzle('telescope');
            if (ok) { F().telescopeSolved = true; await RH.giveSeal('astronomia'); }
          } },
        { id: 'sockel', t: 'hot', x: 4, y: 7.5, hw: 1, hh: 1, show: () => !RH.S.diary.includes('d11'),
          act: async () => { await RH.findDiary('d11', 'Am Sockel des Teleskops klemmt ein Tagebuchblatt.'); } },
        { id: 'atlas', t: 'atlastable', x: 1, y: 9, act: async () => { await RH.puzzle('atlas'); } },
        { t: 'starchart', x: 10, y: 3, oy: -12, act: async () => { await say('Eine Sternkarte des Winterhimmels. Jemand hat mit Bleistift ein kleines Sternbild umkreist und daneben geschrieben: »C.s Leier«.'); } },
        { t: 'orrery', x: 11, y: 8, act: async () => { await say('Ein Planetarium aus Messing. Du drehst die Kurbel, und die Planeten ziehen ihre Bahnen.'); } },
        { t: 'chair', x: 9, y: 9, face: 1 },
        { t: 'crate', x: 12, y: 10 }
      ]
    };
  }

  /* ============================================================== VORPLATZ */
  {
    const m = mkMap(28, 16, 5, 's');
    carve(m, 13, 5, 2, 1, 'c'); carve(m, 13, 6, 2, 9, 'c'); carve(m, 13, 15, 2, 1, 'c');
    R.vorplatz = {
      name: 'Kolleg Rabenhorst', map: fin(m), floors: { s: 'dirt', c: 'cobble' }, wall: 'facade', outdoor: true, weather: 'rain', music: 'title',
      get ambient() { return RH.S && RH.S.f.ending ? [120, 116, 128] : [44, 50, 72]; },
      exits: [],
      objs: [
        { t: 'window', x: 2, y: 4, oy: -10, stone: true }, { t: 'window', x: 5.5, y: 4, oy: -10, stone: true },
        { t: 'window', x: 9, y: 4, oy: -10, stone: true, moon: true }, { t: 'window', x: 17, y: 4, oy: -10, stone: true },
        { t: 'window', x: 20.5, y: 4, oy: -10, stone: true }, { t: 'window', x: 24, y: 4, oy: -10, stone: true },
        { id: 'portal', t: 'door2', x: 13, y: 5, style: 'iron', sync: o => { o.open = !!(RH.world && RH.world.portalOpen); } },
        { t: 'lamppost', x: 11, y: 8 }, { t: 'lamppost', x: 16.4, y: 8 },
        { t: 'tree', x: 1, y: 11, seed: 3 }, { t: 'tree', x: 5, y: 14, seed: 4 }, { t: 'tree', x: 21, y: 13, seed: 6 }, { t: 'tree', x: 24.5, y: 10, seed: 7 },
        { t: 'fence', x: 1, y: 14, fw: 160 }, { t: 'fence', x: 16, y: 14, fw: 176 },
        { t: 'bush', x: 8, y: 9, seed: 5 }, { t: 'bush', x: 18, y: 9, seed: 6 }
      ]
    };
  }
})();
