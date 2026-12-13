/* =========================================================================
   RABENHORST – Akte II: Räume, Objekte, Gespräche, Horror-Funken
   Speicherstadt · Vorgarten · Halle · Salon · Speisezimmer · Wintergarten ·
   Bibliothek · Küche · Flur oben · Kinderzimmer · Schlafzimmer · Turmzimmer ·
   Weinkeller · Hörkammer. Phase 1 = Abend (hell), 2 = nach Mitternacht.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const TS = RH.TS;
  const A2 = RH.A2, CS = RH.CS;
  const f = () => RH.S.f;
  const say = (t, o) => RH.say(t, o);
  const voss = A2.voss;
  const ph = () => RH.a2Phase();
  const night = () => ph() >= 2;
  const day = () => ph() === 1;
  const has = id => RH.has(id);

  // unsichtbarer Hotspot (für Wandflächen, Glasdach usw.)
  RH.artDef('spot', { w: 16, h: 16, layer: 'wall', foot: null, hires: true, key: () => 'spot', draw() {} });
  // Flutventil in der Hörkammer (Wand)
  RH.artDef('flutrad', {
    w: 22, h: 26, layer: 'wall', foot: null, hires: true, key: o => 'flutrad' + (o.open ? 1 : 0),
    draw(c, o) {
      G.rect(c, 16, 0, 12, 52, '#2a2a30'); G.vl(c, 16, 0, 52, '#4a4a52');
      G.circle(c, 22, 24, 16, '#3a3a40'); G.ring(c, 22, 24, 16, '#6a6a72'); G.ring(c, 22, 24, 13, '#5a2a2a');
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + (o.open ? 0.5 : 0); G.line(c, 22, 24, 22 + Math.cos(a) * 14, 24 + Math.sin(a) * 14, '#8a3a2a'); }
      G.circle(c, 22, 24, 3, '#a8a8b0');
      F.draw(c, 'ELBE', 22, 42, '#c8c0a8', { align: 'center' });
    }
  });

  /* ========================================================= Raumgerüst */
  const map = RH.caseMap;
  function room(id, o) {
    const base = { act2: true, zoom: 2, storm: false, playerLight: 30, playerLightI: 0.16, edge: '#1a1214', edgeHi: '#3a2a24' };
    Object.defineProperties(base, Object.getOwnPropertyDescriptors(o));
    const enter = o.onEnter;
    base.onEnter = async w => { f().a2_lastRoom = id; A2.docsFilter(); if (enter) await enter(w); if (night()) A2.nightSpark(w); };
    RH.ROOMS[id] = base;
    return base;
  }
  // Licht abhängig von der Phase: abends Kronleuchter, nachts Taschenlampe
  const lit = (dayAmb, nightAmb, mus) => ({
    get ambient() { return night() ? (nightAmb || [30, 28, 42]) : dayAmb; },
    get flashlight() { return night(); },
    get music() { return night() ? (ph() >= 3 ? 'kammer' : 'villa_night') : (mus || 'villa'); }
  });
  const merge = (a, b) => Object.defineProperties(a, Object.getOwnPropertyDescriptors(b));

  // Detail mit Zähler
  const detail = (id, text, extra) => async () => { A2.seen(id); await say(typeof text === 'function' ? text() : text); if (extra) await extra(); };
  const nightText = (d, n) => () => night() ? n : d;

  // Gespräche (Themenmenüs, Themen verschwinden nach Gebrauch)
  async function talk(id, s, greet, topics, opts) {
    opts = opts || {};
    const used = f().a2_topics || (f().a2_topics = {});
    if (f().gunDrawn) { f().gunDrawn = false; await say('Du steckst den Revolver weg, bevor jemand schreit. Niemand schreit. Unter den Masken lächelt man.'); }
    if (greet) await s(typeof greet === 'function' ? greet() : greet);
    for (let n = 0; n < 12; n++) {
      const av = topics.filter(t => !used[id + '.' + t.id] && (!t.when || t.when()));
      if (!av.length) break;
      const i = await RH.choose(opts.prompt || 'Worüber willst du reden?', av.map(t => t.label).concat([opts.bye || 'Nichts weiter.']), { who: 'Voss' });
      if (i < 0 || i >= av.length) break;
      used[id + '.' + av[i].id] = true;
      if (await av[i].run(s)) return;
    }
    if (opts.byeLine) await s(opts.byeLine);
  }
  const markTalk = async id => {
    const t = f().a2_talked || (f().a2_talked = {});
    t[id] = true;
    if (A2.talked() >= 4 && !f().a2_summoned) await CS.a2Summon();
  };

  /* =============================================================== Gäste */
  const gs = id => A2.sayAs(id, true);
  const GUEST_TALK = {
    eule: () => talk('eule', gs('eule'), '»Kommissar Voss. Oder wie nennt man Sie inzwischen?« Eine Eulenmaske, darunter ein grauer Bart. Die Stimme hat das breite Hamburger S. »Setzen Sie sich nicht zu mir. Man sieht uns zu.«', [
      { id: 'wer', label: 'Kennen wir uns?', run: async s => {
        await s({ C: '»Ich habe Ihnen zur Beförderung gratuliert. Mit festem Händedruck. Sie erinnern sich.«', D: '»Bruder Voss. Ich habe Ihnen den Ring überreicht. Sie tragen ihn nicht. Das ist unhöflich.«' }[A2.end1()] || '»Sie haben meine Visitenkarte. Sie lag im Turm von Rabenhorst neben einem Mann, den ich geschickt habe. Ich bin nicht nachtragend.«');
        await say('Er hebt die Hand an die Maske, um sie zurechtzurücken. Am Finger ein schwerer goldener Siegelring. Sieben kleine Kreise.');
        A2.note('eule', 'ring'); A2.note('eule', 'alt');
      } },
      { id: 'thorwald', label: 'Was ist das hier für eine Gesellschaft?', run: async s => {
        await s('»Der Orden schweigt, damit er herrschen kann. Thorwald schweigt, weil er glaubt, dass dann etwas antwortet. Das ist der Unterschied zwischen Politik und Religion.«');
        await s('»Ich bin hier, um aufzupassen, dass aus der Religion keine Politik wird. Oder umgekehrt.«');
        A2.note('eule', 'orden');
      } },
      { id: 'lassen', label: 'Dr. Lassen ist tot.', run: async s => {
        await s('Eine lange Pause. »Lassen hat mir zu viel erzählt. Das war sein Fehler. Dass er es mir erzählt hat, nicht dass er es wusste.«');
        await s('»Passen Sie auf, was Sie heute Nacht hören, Voss. Und noch mehr darauf, was Sie sagen.«');
      } }
    ], { byeLine: '»Gehen Sie. Der Fuchs beobachtet uns.«' }),
    fuchs: () => talk('fuchs', gs('fuchs'), '»Ha! Der Achte! Und so blass!« Eine Fuchsmaske, darunter ein roter Schnurrbart. Er pafft eine Zigarre so dick wie ein Daumen. »Trinken Sie was, Mann. Das macht das Zuhören leichter.«', [
      { id: 'beruf', label: 'Was führt Sie her?', run: async s => {
        await s('»Was führt mich überall hin? Schiffe! Meine Dampfer fahren nach Santos und Rio und kommen mit Kaffee zurück. Halb Hamburg trinkt meinen Kaffee und weiß es nicht.«');
        await voss('Kaffee aus Santos. Wie die Säcke im Block O.');
        A2.note('fuchs', 'schiffe');
      } },
      { id: 'kreis', label: 'Glauben Sie an das, was hier geschieht?', run: async s => {
        await s('Er lacht, zu laut, zu lang. »Glauben? Ich bin Kaufmann. Ich glaube an Frachtraten.« Er beugt sich vor, die Zigarre glüht. »Aber auf See, Voss, in der Hundewache, da hört man Dinge unter dem Kiel. Thorwald sagt, er kann sie mir übersetzen.«');
        A2.note('fuchs', 'zigarre');
      } },
      { id: 'lassen', label: 'Dr. Lassen ist tot. In Ihrem Speicher.', run: async s => {
        await s('Das Lachen hört auf. »In meinem …« Er nimmt die Zigarre aus dem Mund. »Lassen hat meine Bücher geführt. Treuhand. Er wollte aussteigen. Aus allem.«');
        await s('»Ich habe ihn nicht angerührt. Fragen Sie die Fledermaus, wer das Wachs mitbringt.«');
      } }
    ], { byeLine: '»Prost, Achter!«' }),
    hase: () => talk('hase', gs('hase'), 'Eine junge Frau mit Hasenmaske sitzt am Flügel, ohne zu spielen. Die langen Ohren zittern leicht. »Bitte reden Sie leise. Es ist so laut hier.« Im Salon ist es nicht laut.', [
      { id: 'beruf', label: 'Spielen Sie?', run: async s => {
        await s('»Seit ich vier bin. Dienstag spiele ich in der Musikhalle. Wenn ich bis Dienstag noch spiele.« Sie legt die Hände auf die Tasten, ohne sie zu drücken. »Ich höre jeden Ton, bevor er kommt. Absolutes Gehör, sagt man.«');
        A2.note('hase', 'klavier');
      } },
      { id: 'ton', label: 'Was hören Sie jetzt?', run: async s => {
        await s('»Den Ton. Unter dem tiefsten C. Das Klavier hat ihn nicht, aber er ist da. Der Professor hat ihn aufgenommen, sagt er. Er sagt, ich bin die Beste.« Sie flüstert. »Ich will nicht die Beste sein.«');
        A2.note('hase', 'gehoer');
      } },
      { id: 'weg', label: 'Dann gehen Sie. Jetzt.', run: async s => {
        await s('Sie sieht zur Tür, dann zum Hörrohr in der Wand. »Man geht nicht. Wer geht, wird angehört. Fragen Sie Dr. Lassen.«');
        await s('»Wenn es losgeht, Herr Voss: Sagen Sie meinen Namen. Laut. Versprechen Sie mir das. Wer seinen Namen hört, kommt zurück.«');
        f().a2_hennyHint = true;
      } }
    ], { byeLine: '»Leise, bitte.«' }),
    reh: () => talk('reh', gs('reh'), 'Eine Frau in Schwarz, die Rehmaske hochgeschoben auf die Stirn, als hätte sie vergessen, dass sie sie trägt. Sie sieht hinaus auf die Elbe. »Gefällt Ihnen mein Haus, Herr Voss? Mein Mann hat es gebaut, damit man das Wasser hört.«', [
      { id: 'haus', label: 'Sie sind Frau Thorwald?', run: async s => {
        await s('»Agathe. Hier hat niemand einen Namen, aber ich wohne hier, also habe ich einen.« Sie lächelt nicht. »Die Gastgeberin trägt das Reh. Das Reh lauscht immer, und es läuft nie schnell genug.«');
        A2.note('reh', 'haus');
      } },
      { id: 'sohn', label: 'Sie tragen Trauer.', run: async s => {
        await s('»Seit sieben Jahren. Johannes. Er wollte die Schiffe sehen, an einem Morgen im Juli. Die Elbe ist an dieser Stelle sehr ruhig und sehr tief.«');
        await s('»Mein Mann sagt, das Wasser vergisst nichts. Er sagt, heute Nacht hören wir ihn wieder.« Sie sieht dich an. »Glauben Sie das?«');
        A2.note('reh', 'trauer');
        const i = await RH.choose('Agathe Thorwald wartet auf eine Antwort.', ['Nein. Tote sprechen nicht.', 'Ich weiß nicht, was ich glaube.'], { who: 'Voss', cancel: false });
        f().a2_agathe = i === 0 ? 'nein' : 'zweifel';
        await s(i === 0 ? '»Dann sind Sie ein glücklicher Mensch, Herr Voss. Oder ein schwerhöriger.«' : '»Das ist die ehrlichste Antwort, die ich heute bekommen habe.« Sie zieht die Maske über das Gesicht.');
      } },
      { id: 'ilse', label: 'Das Mädchen am Fenster …', when: () => !f().a2_ilseTalk, run: async s => {
        await s('»Ilse. Sie sollte schlafen. Sie schläft nie, wenn die Nebelhörner gehen.« Eine Pause. »Lassen Sie sie in Ruhe, Herr Voss. Sie hört mehr als wir alle.«');
      } }
    ], { byeLine: '»Die Elbe ist heute so still.«' }),
    fledermaus: () => talk('fledermaus', gs('fledermaus'), 'Ein hagerer Mann mit Fledermausmaske und Nickelbrille darunter. Er betrachtet dein Ohr, nicht dein Gesicht. »Interessant. Der Achte. Darf ich?« Er greift nach deinem Kopf. Du trittst zurück.', [
      { id: 'beruf', label: 'Sind Sie Arzt?', run: async s => {
        await s('»Ich sehe jeden Tag in Ohren. Gehörgang, Trommelfell, die drei kleinsten Knochen des Menschen. Hammer, Amboss, Steigbügel. Eine Werkstatt, in der alles zittert.«');
        A2.note('fledermaus', 'ohren');
      } },
      { id: 'kemper', label: 'Der Diener hat Wachs in den Ohren.', run: async s => {
        await s('»Kemper hörte Geräusche, die ihn am Schlafen hinderten. Ich habe ihn davon befreit. Ein kleiner Eingriff. Er liest jetzt von den Lippen ab und ist sehr zufrieden.«');
        await voss('Sie haben ihn taub gemacht.');
        await s('»Ich habe ihn ruhig gemacht. Das Wachs ist nur Gewohnheit.«');
        A2.note('fledermaus', 'kemper');
      } },
      { id: 'wachs', label: 'Lassen hatte auch Wachs in den Ohren.', run: async s => {
        await s('Zum ersten Mal sieht er dir ins Gesicht. »Dann hat ihm jemand einen Gefallen getan. Wer nicht hört, muss nicht wählen.«');
      } }
    ], { byeLine: '»Schützen Sie Ihre Ohren, Herr Voss. Sie sind das Wertvollste an Ihnen.«' }),
    luchs: () => talk('luchs', gs('luchs'), 'Eine Frau mit rotem Haar und Luchsmaske, die Ohren mit schwarzen Pinseln. Sie mischt Karten, ohne hinzusehen. »Der Gehängte. Natürlich. Setzen Sie sich, Herr Voss, ich lege Ihnen nichts, das Sie nicht schon wissen.«', [
      { id: 'beruf', label: 'Sie legen Karten?', run: async s => {
        await s('»Ich lege Karten, ich rücke Tische, ich lasse ein Brettchen über Buchstaben gleiten. Die Toten sprechen gern, Herr Voss. Sie wiederholen sich nur so oft.«');
        A2.note('luchs', 'seance');
      } },
      { id: 'karte', label: 'Was zeigt die Karte?', run: async s => {
        await s('Sie dreht eine Karte um. Der Mond. Zwei Hunde heulen ihn an, aus dem Wasser kriecht ein Krebs. »Täuschung. Etwas kommt aus der Tiefe.« Sie dreht die nächste um. Sie ist leer. Ganz weiß. »Die habe ich nicht in mein Spiel getan.«');
        A2.note('luchs', 'karten');
      } },
      { id: 'thorwald', label: 'Was hat Thorwald vor?', run: async s => {
        await s('»Er will nicht mit den Toten sprechen. Das ist das Unheimliche. Er will nur zuhören. Mit dem, was antwortet, wenn sie es nicht tun.«');
      } }
    ], { byeLine: '»Die Karten mögen Sie nicht. Das spricht für Sie.«' })
  };
  const guestObj = (id, x, y, where) => ({ id: 'g_' + id, t: 'gast', mask: A2.GUESTS[id].mask, look: A2.GUESTS[id].look, seed: id.length * 5, x, y,
    show: () => day() && (f().a2_gather ? where === 'salon_g' : where !== 'salon_g'),
    act: async () => { if (!f().a2_masked) await say('Ohne Maske starren dich alle an. Man redet hier nur mit Masken.'); await GUEST_TALK[id](); await markTalk(id); } });

  /* ========================================================= Speicherstadt */
  room('a2_speicher', merge({
    name: 'Speicherstadt · Block O, Boden 3', camTrim: [4, 16], spawn: [3 * TS, 7 * TS], music: 'speicher', ambient: [56, 50, 58], get flashlight() { return true; },
    map: map(16, 9, 2, () => 'p', m => { m[8][2] = m[8][3] = 'p'; }),
    floors: { p: 'a2planken' }, wall: 'a2brick',
    exits: [{ x: 2, y: 8, w: 2, h: 1, dir: 'down', cond: () => false, deny: async () => {
      if (!f().a2_phonoDone) { await voss('Noch nicht. Der Tote hat mir noch nicht alles gesagt.'); return; }
      await CS.a2ToVilla();
    } }],
    objs: [
      { id: 's_treppe', t: 'spot', x: 2.5, y: 8, layer: 'floor', act: async () => { if (!f().a2_phonoDone) await voss('Die Treppe hinunter zum Taxi. Erst will ich wissen, was Lassen zu sagen hat.'); else await CS.a2ToVilla(); } },
      { id: 's_fenster', t: 'vwin', x: 4.6, y: 2, oy: -6, act: detail('s_fenster', 'Unter dem Fenster das Fleet, schwarz und glatt. Gegenüber die Backsteinfassade von Block P. Aus dem Nebel ruft ein Nebelhorn, zweimal, sehr tief. Dann antwortet ein zweites, weiter weg. Dann ein drittes, ganz nah, wo kein Wasser ist.', () => RH.audio.sfx('horn')) },
      { id: 's_winde', t: 'winde', x: 9.6, y: 2, oy: -2, act: detail('s_winde', 'Eine Seilwinde für die Säcke. Das Seil ist frisch gerissen, die Fasern hell. Am Haken klebt Wachs.') },
      { id: 's_luke', t: 'luke', x: 9.0, y: 4.6, act: detail('s_luke', 'Die Ladeluke steht offen. Drei Stockwerke tiefer das Wasser des Fleets, mit einer dünnen Haut aus Öl. Du siehst dein Gesicht darin. Es sieht einen Moment zu lange zurück.') },
      { t: 'sacks2', x: 0.9, y: 4.3, n: 3 }, { t: 'sacks2', x: 0.9, y: 6.9, n: 2 }, { t: 'sacks2', x: 13.2, y: 4.2, n: 3 }, { t: 'sacks2', x: 13.4, y: 7.0, n: 2 },
      { id: 's_kiste', t: 'kiste', x: 4.2, y: 7.3, label: 'O 3', act: detail('s_kiste', 'Eine Kiste mit Schablonenschrift: »Block O, Boden 3. Partie Santos 1931.« Darin Holzwolle und, ganz unten, ein Paket Wachskerzen. Gelbes Bienenwachs. Dasselbe Gelb wie in Lassens Ohren.') },
      { t: 'kiste', x: 5.7, y: 7.5, label: 'SANTOS' },
      { id: 's_tafel', t: 'dutyboard', x: 6.2, y: 2, oy: -8, act: async () => { A2.seen('s_tafel'); await RH.showDoc('a2_speicherzettel'); } },
      { id: 's_lassen', t: 'lassen', x: 6.6, y: 4.7, prio: true, sync: o => { o.searched = !!f().a2_sealTaken; }, act: async () => {
        if (!f().a2_sealTaken) {
          await RH.showDoc('a2_lassen');
          await say('Du nimmst ihm das Siegel ab. Das Band ist mit einem Seemannsknoten gebunden.');
          RH.give('siegel_acht'); f().a2_sealTaken = true;
          await RH.showDoc('a2_siegel');
          await say('In der Westentasche: ein Schlüssel mit Messingschild. Im Mantel: eine Karte mit schwarzem Rand.');
          RH.give('kontorschluessel');
          await RH.showDoc('a2_einladung');
          await say('Dann der Mund. Du ziehst den Wachszylinder heraus. Er ist warm. Wärmer als der Tote.');
          await A2.walze('w1');
          await voss('Eine Phonographenwalze. Das Kontor dort drüben ist verschlossen, aber Lassen hatte den Schlüssel.');
          RH.saveGame();
          return;
        }
        await say('Lassen sitzt, wie man ihn hingesetzt hat. Die Hände im Schoß, das Wachs in den Ohren. Wer hört nicht mehr: er, oder die, die ihn so sitzen ließen?');
      } },
      { id: 's_kontor', t: 'kontor', x: 10.6, y: 4.0, sync: o => { o.open = !!f().a2_kontorOpen; }, act: async () => {
        if (!has('kontorschluessel')) { RH.audio.sfx('locked'); await say('Das Kontor des Quartiersmanns. Abgeschlossen. Durch das Milchglas erkennst du einen Tisch und etwas Glänzendes darauf.'); return; }
        if (!f().a2_kontorOpen) { RH.audio.sfx('unlock'); f().a2_kontorOpen = true; RH.world.syncObjs(); await say('Der Schlüssel passt. Im Kontor: ein Pult, ein Stuhl, ein Kalender von 1931. Und auf dem Pult ein Phonograph mit großem Messingtrichter. Daneben eine leere Walzenschachtel.'); }
        if (f().a2_phonoDone) { await RH.showDoc('a2_w1', { noJournal: true }); return; }
        await say('Du legst die Walze ein. Die Kurbel ist aufgezogen, aber der Drehzahlregler steht auf einem merkwürdigen Wert.');
        const ok = await RH.puzzle('phono');
        if (ok) {
          await RH.showDoc('a2_w1', { noJournal: true });
          await voss('Ausculta. Die Elbchaussee. Mein Stuhl ist der achte.');
          await voss('Sie haben Lassen getötet, um mir eine Einladung zu schicken.');
          RH.toast('Neues Ziel: {Zur Villa Thorwald fahren}');
          RH.saveGame();
        }
      } },
      { t: 'lagerlampe', x: 4.0, y: 2.8, seed: 1 }, { t: 'lagerlampe', x: 11.6, y: 2.6, seed: 3, r: 70 }
    ]
  }, {}));

  /* ============================================================== Vorgarten */
  const clara = () => A2.end1() === 'E';
  room('a2_vorgarten', merge({
    name: 'Villa Thorwald · Vorfahrt', camTrim: [0, 16], spawn: [8.5 * TS, 8 * TS], weather: 'fog', music: 'villa_night',
    get ambient() { return [58, 62, 80]; }, get flashlight() { return false; },
    map: map(18, 10, 3, () => 'k'),
    floors: { k: 'a2kies' }, wall: 'a2facade', edge: '#3a3632', edgeHi: '#6a665a',
    exits: [{ x: 8, y: 9, w: 2, h: 1, dir: 'down', cond: () => false, deny: async () => voss(f().a2_inside ? 'Die Haustür ist hinter mir. Kein Wagen, kein Taxi, nur Nebel.' : 'Das Taxi ist weg. Der Fahrer wollte nicht warten, nicht hier.') }],
    objs: [
      { id: 'v_tuer', t: 'villadoor', x: 7.75, y: 3, oy: -2, lit: true, prio: true, sync: o => { o.lit = !night(); }, act: async () => CS.a2Door() },
      { id: 'v_kemper', t: 'npc3', look: A2.LOOK.kemper, seed: 4, x: 8.3, y: 4.5, show: () => !f().a2_inside, act: async () => CS.a2Door() },
      { id: 'v_fenster1', t: 'vwin', x: 1.6, y: 3, oy: -2, lit: true, act: detail('v_fenster1', 'Durch das Fenster: ein Salon voller Menschen in Abendkleidung. Alle tragen Tiermasken. Niemand spricht. Sie stehen da und hören.') },
      { t: 'vwin', x: 4.4, y: 3, oy: -2, lit: true }, { t: 'vwin', x: 11.6, y: 3, oy: -2, lit: true },
      { id: 'v_fenster4', t: 'vwin', x: 14.6, y: 3, oy: -2, lit: true, act: detail('v_fenster4', 'Im oberen Stockwerk, hinter einem kleinen runden Fenster unter dem Dach, steht ein Kind im Nachthemd und sieht auf die Elbe. Es bewegt die Lippen. Es zählt.') },
      { t: 'laterne', x: 6.0, y: 5.4 }, { t: 'laterne', x: 11.4, y: 5.4 },
      { id: 'v_brunnen', t: 'brunnen2', x: 2.4, y: 6.4, act: detail('v_brunnen', 'Ein Springbrunnen. Das Wasser plätschert, aber das Geräusch kommt eine Sekunde zu spät, als wäre es weiter weg als der Brunnen.') },
      { id: 'v_auto1', t: 'auto', x: 0.6, y: 7.9, col: '#1a1a22', act: detail('v_auto1', 'Ein Maybach, schwarz, mit Hamburger Kennzeichen. Auf dem Rücksitz liegt eine Wolldecke und ein Senatsprotokoll. Der Chauffeur ist nicht da. Der Motor ist noch warm.') },
      { id: 'v_auto2', t: 'auto', x: 12.6, y: 8.0, col: '#3a1a1a', get lights() { return clara(); }, get smoke() { return clara(); }, act: async () => {
        if (clara()) {
          A2.seen('v_clara');
          await RH.say('»Geh rein, Hagen. Ich warte. Ich kann sehr gut warten.« Clara sitzt am Steuer, die Kapuze tief im Gesicht. »Und hör nicht zu lange zu. Das habe ich ihm nämlich nie verziehen, dem Professor. Dass er so lange zugehört hat.«', { who: 'Clara', portrait: RH.tubePortrait() });
          await voss('Du kennst ihn?');
          await RH.say('»Er hat mir Briefe geschrieben. Lange bevor du mich gekannt hast.« Sie dreht das Fenster hoch.', { who: 'Clara', portrait: RH.tubePortrait() });
          return;
        }
        await detail('v_auto2', 'Ein roter Adler-Wagen. Auf dem Beifahrersitz liegt eine Hasenmaske aus Pappe, zerknickt. Jemand hat sie gegen eine bessere getauscht.')();
      } },
      { t: 'bush', x: 0.4, y: 5.0 }, { t: 'bush', x: 16.4, y: 5.0 }, { t: 'bush', x: 16.0, y: 7.6 }
    ]
  }, {}));

  /* ================================================================= Halle */
  room('a2_halle', merge({
    name: 'Villa Thorwald · Halle', camTrim: [4, 16], spawn: [9.5 * TS, 8 * TS],
    map: map(20, 10, 3, () => 'm', m => {
      for (const x of [9, 10]) for (let y = 1; y <= 3; y++) m[y][x] = 'm';
      m[3][2] = m[3][3] = 'm'; m[3][15] = m[3][16] = 'm'; m[9][9] = m[9][10] = 'm';
      m[5][19] = m[6][19] = 'm'; m[6][0] = m[7][0] = 'm';
    }),
    floors: { m: 'a2marmor' }, wall: 'a2villa',
    get apparitions() { return night() ? [{ id: 'a2_ilse_treppe', x: 9.8, y: 3.4, draw: drawIlse, text: 'Oben auf der Treppe steht Ilse im Nachthemd. Sie hält sich die Ohren zu. Dann nimmt sie die Hände herunter, und das Licht flackert.', voss: 'Ilse! … Niemand. Nur die Treppe, die zu viele Stufen hat.' }] : []; },
    exits: [
      { x: 9, y: 1, w: 2, h: 1, dir: 'up', cond: () => night() && f().a2_upstairs, to: 'a2_flur', tx: 10.5, ty: 6, tdir: 0, deny: () => CS.a2Stairs() },
      { x: 2, y: 3, w: 2, h: 1, dir: 'up', cond: () => (day() && f().a2_summoned) || (night() && f().a2_biblioOpen), to: 'a2_biblio', tx: 7.5, ty: 7, tdir: 3, deny: () => A2.biblioDoor() },
      { x: 15, y: 3, w: 2, h: 1, dir: 'up', to: 'a2_salon', tx: 1.5, ty: 6, tdir: 2 },
      { x: 19, y: 5, w: 1, h: 2, dir: 'right', to: 'a2_speise', tx: 1, ty: 5, tdir: 2 },
      { x: 0, y: 6, w: 1, h: 2, dir: 'left', to: 'a2_kueche', tx: 14, ty: 6, tdir: 1 },
      { x: 9, y: 9, w: 2, h: 1, dir: 'down', cond: () => false, deny: async () => { RH.audio.sfx('locked'); await voss(night() ? 'Die Haustür ist abgeschlossen. Von außen. Durch das Schlüsselloch: Nebel, die Laterne, kein einziger Wagen mehr.' : 'Ich gehe nicht, bevor ich weiß, wer Lassen den Mund gestopft hat.'); } }
    ],
    objs: [
      { t: 'rug', x: 7.6, y: 4.6, rw: 80, rh: 74, col: 'red' },
      { id: 'h_treppe', t: 'treppe', x: 7.5, y: 3.3, act: async () => { if (night() && f().a2_upstairs) await RH.world.go('a2_flur', 10.5, 6, 0); else await CS.a2Stairs(); } },
      { id: 'h_biblio', t: 'hdoor', x: 2, y: 3, oy: -2, label: 'BIBLIOTHEK', glass: '#3a2e28', pass: true, act: async () => { if ((day() && f().a2_summoned) || (night() && f().a2_biblioOpen)) await RH.world.go('a2_biblio', 7.5, 7, 3); else await A2.biblioDoor(); } },
      { id: 'h_salon', t: 'hdoor', x: 15, y: 3, oy: -2, label: 'SALON', glass: '#3a2e28', pass: true, act: async () => RH.world.go('a2_salon', 1.5, 6, 2) },
      { t: 'hsidedoor', x: 18.95, y: 6, side: 'right', solid: false }, { t: 'hsidedoor', x: 0.05, y: 7, side: 'left', solid: false },
      { id: 'h_uhr', t: 'standuhr', x: 5.6, y: 3.7, h: 11, m: 40, speed: 3, act: async () => {
        A2.seen('h_uhr');
        if (!night()) await say('Eine englische Standuhr, Mahagoni. Zwanzig vor zwölf. Das Pendel schwingt gemessen, und man hört es im ganzen Haus. Man soll es im ganzen Haus hören.');
        else await say('Die Standuhr läuft. Sie läuft zu schnell, die Zeiger kreisen wie bei einem Daumenkino. Du siehst auf deine Taschenuhr: 0:12. Du siehst wieder auf die Standuhr: Sie zeigt 0:12, und das Pendel steht.');
      } },
      { id: 'h_garderobe', t: 'garderobe2', x: 11.2, y: 3, oy: -14, act: async () => A2.coats() },
      { id: 'h_pult', t: 'pult', x: 13.4, y: 4.6, act: async () => {
        if (day()) { A2.seen('h_pult_d'); await say('Kempers Stehpult mit einem Heft. Als du dich darüberbeugst, legt Kemper die flache Hand auf die Seite. Er sagt nichts. Er sieht auf deinen Mund und wartet, bis du gehst.'); return; }
        await say('Das Garderobenbuch liegt noch aufgeschlagen. Kemper ist fort.'); await RH.showDoc('a2_garderobenbuch');
      } },
      { id: 'h_kemper', t: 'npc3', look: A2.LOOK.kemper, seed: 4, x: 14.5, y: 4.4, show: () => day() && f().a2_inside && !f().a2_gather, act: async () => {
        const s = A2.sayAs('kemper');
        await say('Kemper steht neben dem Pult, die Hände auf dem Rücken. In beiden Ohren: gelbes Wachs. Er sieht dir auf den Mund, während du sprichst.');
        if (!f().a2_summoned) await s('»Die Herrschaften sind im Salon, im Speisezimmer und im Wintergarten. Der Herr Professor wird Sie rufen lassen, wenn es Zeit ist.«');
        else await s('»Der Herr Professor erwartet Sie in der Bibliothek.«');
        if (A2.seen('h_kemper_ohr')) await voss('Er liest mir von den Lippen ab. Taub und trotzdem der aufmerksamste Mann im Haus.');
      } },
      { id: 'h_bild', t: 'bild', kind: 'johannes', ribbon: true, x: 3.9, y: 3, oy: -18, sync: o => { o.v = night() && f().a2_dollSolved ? 'ohren' : ''; }, act: async () => {
        A2.seen('h_bild');
        if (night() && f().a2_dollSolved) await say('Johannes Thorwald, im Matrosenanzug. Das Bild hat sich verändert. Die Ohren sind größer gemalt, viel größer, frisch übermalt, die Farbe noch feucht. Es riecht nach Terpentin.');
        else await say('Ein Junge im Matrosenanzug, vielleicht zwölf. Ein schwarzes Band über der Ecke. »Johannes Thorwald, 1913–1925.« Der Maler hat sich große Mühe mit den Ohren gegeben.');
      } },
      { id: 'h_rohr', t: 'hoerrohr', x: 7.0, y: 3, oy: -24, act: detail('h_rohr', nightText('Ein Hörrohr aus Messing, in die Wand eingelassen. Es endet irgendwo im Mauerwerk. Wer Thorwalds Haus gebaut hat, hat jeden Raum mit jedem verbunden.', 'Du legst das Ohr an das Hörrohr. Atmen. Viele Menschen, die gleichzeitig atmen, sehr langsam, sehr tief unter dir. Und darunter, noch tiefer, etwas, das nicht atmet.')) },
      { id: 'h_ilse', t: 'kind', x: 9.6, y: 2.3, show: () => !!f().a2_ilseStair, solid: false },
      { t: 'luster', x: 8.8, y: 3.9 },
      { t: 'sessel2', x: 1.0, y: 8.2, col: '#2e3a2a' }, { t: 'palme', x: 17.4, y: 8.4, seed: 2 }, { t: 'plant', x: 1.2, y: 4.6 }
    ]
  }, lit([118, 104, 108], [32, 32, 46])));
  function drawIlse(c, x, y, t) { c.save(); c.translate(x - 6, y - 22); c.scale(0.5, 0.5); RH.ART.kind.draw(c, { dress: '#e8e4dc' }, t); c.restore(); }
  A2.drawIlse = drawIlse;
  A2.biblioDoor = async () => {
    if (day()) { RH.audio.sfx('locked'); await voss('Abgeschlossen. Kemper sagt, der Professor arbeitet. Er werde mich rufen lassen.'); return; }
    f().a2_triedBiblio = true;
    await say('Die Bibliothekstür hat jetzt ein Zahlenschloss, ein Messingkasten mit vier Rädern, frisch angeschraubt. Die Schrauben glänzen. Dahinter tickt etwas.');
    const ok = await RH.puzzle('lock', { answer: '2312', key: 'a2_biblioLock', title: 'Schloss der Bibliothek', skin: 'brass', note: f().a2_radioDone ? 'Zwei. Drei. Eins. Zwei.' : '' });
    if (ok) { f().a2_biblioOpen = true; await RH.world.go('a2_biblio', 7.5, 7, 3); }
  };
  A2.coats = async () => {
    const c = f().a2_coats || (f().a2_coats = {});
    if (day() && !f().a2_coatsDay) { f().a2_coatsDay = true; await say('Sechs Mäntel an sieben Haken, jeder mit einer Garderobenmarke. Kemper sieht dir zu. Er sieht dir immer zu.'); }
    for (let n = 0; n < 8; n++) {
      const i = await RH.choose('Welchen Mantel durchsuchen?', ['Nr. 1', 'Nr. 2', 'Nr. 3', 'Nr. 4', 'Nr. 5', 'Nr. 6', 'Genug.'], { who: 'Voss' });
      if (i < 0 || i > 5) return;
      c[i + 1] = true; A2.seen('coat' + (i + 1));
      await say('Mantel Nr. ' + (i + 1) + ': ' + A2.COATS[i].t);
    }
  };

  /* ================================================================== Salon */
  room('a2_salon', merge({
    name: 'Villa Thorwald · Salon', camTrim: [4, 16], spawn: [1.5 * TS, 6 * TS + 8],
    map: map(18, 10, 3, (x, y) => (x >= 4 && x <= 13 && y >= 5 && y <= 8) ? 't' : 'p', m => { m[5][0] = m[6][0] = 'p'; m[3][14] = m[3][15] = 'p'; }),
    floors: { p: 'oparquet', t: 'a2teppich' }, wall: 'a2salon',
    exits: [
      { x: 0, y: 5, w: 1, h: 2, dir: 'left', to: 'a2_halle', tx: 15.5, ty: 4, tdir: 0 },
      { x: 14, y: 3, w: 2, h: 1, dir: 'up', to: 'a2_winter', tx: 7.5, ty: 7, tdir: 3 }
    ],
    onEnter: async () => { if (day() && f().a2_thorwaldMet && !f().a2_midnight) await CS.a2Midnight(); },
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 6, side: 'left', solid: false },
      { id: 'sa_winter', t: 'hdoor', x: 14, y: 3, oy: -2, label: 'WINTERGARTEN', glass: '#2a3a3a', pass: true, act: async () => RH.world.go('a2_winter', 7.5, 7, 3) },
      { id: 'sa_kamin', t: 'kamin2', x: 6.8, y: 3.9, sync: o => { o.cold = night(); }, act: detail('sa_kamin', nightText('Ein Kamin aus weißem Marmor. Das Feuer brennt ohne einen Laut. Kein Knistern, kein Zischen. Du hältst die Hand davor: Es ist warm. Es ist nur still.', 'Der Kamin ist kalt. Nicht ausgegangen: kalt, als hätte seit Wochen niemand Feuer gemacht. In der Asche liegen sieben Tiermasken aus Pappe, halb verbrannt.')) },
      { id: 'sa_thorwald', t: 'bild', kind: 'thorwald', x: 3.2, y: 3, oy: -18, act: detail('sa_thorwald', 'Prof. Dr. Anselm Thorwald, in Öl. Weißer Bart, Brille, die Hand an der Ohrmuschel, als lausche er auf etwas außerhalb des Bildes. Im Hintergrund, kaum zu sehen, das Glasdach des Wintergartens. Darüber ein Stern, wo keiner sein sollte.') },
      { id: 'sa_ohr', t: 'bild', kind: 'ohr', x: 10.4, y: 3, oy: -18, act: detail('sa_ohr', 'Ein Gemälde, das nur ein Ohr zeigt. Lebensgroß, sehr genau. Wenn du still stehst, meinst du, es hört dich atmen.') },
      { id: 'sa_rohr', t: 'hoerrohr', x: 12.4, y: 3, oy: -24, act: detail('sa_rohr', nightText('Noch ein Hörrohr. Neben dir hält die Hasenmaske die Hände über die langen Pappohren, als wolle sie sie schützen.', 'Aus dem Hörrohr: Klaviermusik. Ein einzelner Ton, sehr tief, immer wieder. Unter dem tiefsten C.')) },
      { id: 'sa_fenster', t: 'vwin', x: 1.2, y: 3, oy: -2, inside: true, star: true, act: detail('sa_fenster', nightText('Hinter dem Fenster: Nebel über der Elbe, die Lichter eines Dampfers. Er liegt still, mitten im Fluss.', 'Über der Elbe ist der Nebel aufgerissen. Die Leier steht tief im Osten, und daneben ein Stern, hell und weiß. In Rabenhorst hat Clara ihn auf eine Tafel gezeichnet. Auf keiner Sternkarte ist er.')) },
      { t: 'vwin', x: 16.0, y: 3, oy: -2, inside: true },
      { id: 'sa_fluegel', t: 'fluegel', x: 12.0, y: 5.8, act: detail('sa_fluegel', nightText('Ein Bechstein-Flügel. Auf dem Notenpult: ein Blatt mit einem einzigen Ton, ganz unten, weit unter dem letzten Notensystem eingezeichnet. Darunter: »für H. B.«', 'Der Deckel des Flügels ist zugeklappt. Darauf liegt eine Hasenmaske. Unter dem Deckel, von innen, schlägt eine Saite an. Einmal. Dann ist es wieder still.')) },
      { id: 'sa_sofa', t: 'sofa2', x: 5.4, y: 8.3, col: '#4a1e1e', act: async () => {
        if (night() && !(f().a2_walzen || []).includes('w4')) { await A2.walze('w4', 'Unter dem Sofa, halb unter den Fransen: ein Walzenkarton. »Sitzung VII«.'); return; }
        await detail('sa_sofa', 'Ein Chesterfield-Sofa. Die Polster sind eingedrückt, als hätten sieben Menschen sehr lange sehr still darauf gesessen.')();
      } },
      { t: 'sessel2', x: 4.0, y: 6.3, col: '#2e3a2a' }, { t: 'sessel2', x: 10.2, y: 6.3, col: '#2e3a2a' },
      { id: 'sa_grammo', t: 'grammo2', x: 1.0, y: 4.5, act: detail('sa_grammo', nightText('Ein Grammophon mit grünem Trichter. Auf dem Teller liegt keine Platte, aber die Nadel ist abgesenkt und kratzt über den leeren Filz.', 'Das Grammophon läuft. Ohne Platte. Aus dem Trichter kommt das Rauschen einer Aufnahme, und darunter, sehr leise, zählt jemand.')) },
      { t: 'luster', x: 8.4, y: 4.2 },
      guestObj('eule', 6.2, 5.6), guestObj('fuchs', 10.9, 4.8), guestObj('hase', 14.6, 6.5),
      // Versammlung um Mitternacht
      guestObj('eule', 3.6, 5.2, 'salon_g'), guestObj('fuchs', 5.4, 4.8, 'salon_g'), guestObj('hase', 7.0, 4.9, 'salon_g'),
      guestObj('reh', 11.0, 4.8, 'salon_g'), guestObj('fledermaus', 12.6, 5.0, 'salon_g'), guestObj('luchs', 14.0, 5.3, 'salon_g'),
      { id: 'sa_thorwaldg', t: 'npc3', look: A2.LOOK.thorwald, seed: 9, x: 8.9, y: 4.4, show: () => day() && !!f().a2_gather }
    ]
  }, lit([112, 96, 100], [30, 28, 42])));

  /* =========================================================== Speisezimmer */
  room('a2_speise', merge({
    name: 'Villa Thorwald · Speisezimmer', camTrim: [4, 16], spawn: [1.4 * TS, 6 * TS + 8],
    map: map(16, 9, 3, () => 'p', m => { m[5][0] = m[6][0] = 'p'; }),
    floors: { p: 'oparquet' }, wall: 'a2speise',
    exits: [{ x: 0, y: 5, w: 1, h: 2, dir: 'left', to: 'a2_halle', tx: 18, ty: 5, tdir: 1 }],
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 6, side: 'left', solid: false },
      { id: 'sp_buffet', t: 'buffet', x: 1.1, y: 3.9, act: async () => {
        if (night() && !(f().a2_walzen || []).includes('w5')) { await A2.walze('w5', 'In der Schublade des Buffets, zwischen Servietten: eine Walze. Mit Bleistift: »Kemper, 1929«.'); return; }
        await detail('sp_buffet', 'Ein Buffet mit Tafelsilber. Alles poliert, alles an seinem Platz, nur ein Messer fehlt. Seine Lücke im Samt ist noch warm.')();
      } },
      { id: 'sp_bild', t: 'bild', kind: 'elbe', x: 7.2, y: 3, oy: -18, act: detail('sp_bild', 'Die Elbe bei Nienstedten, in Öl. Ein Dampfer im Morgennebel, ein Steg, ein kleiner Junge darauf. Der Junge ist übermalt worden. Man sieht noch die Umrisse.') },
      { t: 'vwin', x: 11.6, y: 3, oy: -2, inside: true }, { t: 'vwin', x: 13.4, y: 3, oy: -2, inside: true },
      { id: 'sp_tafel', t: 'tafel', x: 4.4, y: 5.8, cards: true, sync: o => { o.cleared = night(); }, act: async () => {
        const i = await RH.choose('Auf der Tafel liegen Tischkarten und eine Menükarte.', ['Die Tischkarten ansehen.', 'Die Menükarte lesen.', 'Nichts weiter.'], { who: 'Voss' });
        if (i === 0) { A2.seen('sp_karten'); await RH.showDoc('a2_tischkarte'); if (night()) await say('Nachts sind alle Gedecke abgeräumt. Bis auf deines. Auf deinem Teller liegt ein Pfropfen gelbes Wachs.'); }
        else if (i === 1) { A2.seen('sp_menu'); await RH.showDoc('a2_menu'); }
      } },
      { t: 'stuhl2', x: 4.8, y: 4.6 }, { t: 'stuhl2', x: 6.4, y: 4.6 }, { t: 'stuhl2', x: 8.0, y: 4.6 }, { t: 'stuhl2', x: 9.6, y: 4.6 },
      { t: 'stuhl2', x: 4.8, y: 7.7, face: 'up' }, { t: 'stuhl2', x: 6.4, y: 7.7, face: 'up' }, { t: 'stuhl2', x: 8.0, y: 7.7, face: 'up' }, { t: 'stuhl2', x: 9.6, y: 7.7, face: 'up', col: '#d8d0c0' },
      { t: 'luster', x: 7.6, y: 4.2 }, { t: 'palme', x: 14.2, y: 7.6, seed: 5 },
      guestObj('fledermaus', 13.0, 5.0), guestObj('luchs', 2.4, 7.4)
    ]
  }, lit([108, 98, 108], [28, 30, 42])));

  /* =========================================================== Wintergarten */
  const ilseTalk = async () => {
    const s = A2.sayAs('ilse');
    f().a2_ilseTalk = true; A2.seen('ilse');
    RH.audio.sfx('horn');
    await say('Ein Mädchen im dunklen Kleid steht an der Glaswand und sieht auf die Elbe. Draußen geht ein Nebelhorn. Sie bewegt die Lippen.');
    await s('»Vier.«');
    await voss('Was zählst du?');
    await s('»Die Hörner. Und die anderen Sachen.« Sie dreht sich nicht um. »In dem anderen Haus haben drei Jungen bis drei gezählt. Dann haben sie aufgehört. Papa sagt, jemand muss weiterzählen.«');
    RH.audio.sfx('horn');
    await s('»Fünf.«');
    const i = await RH.choose('Ilse Thorwald, elf Jahre alt.', ['Wer hat dir von den drei Jungen erzählt?', 'Solltest du nicht schlafen?'], { who: 'Voss', cancel: false });
    if (i === 0) await s('»Johannes. Er klopft es mir. Er ist in der Wand, wissen Sie. In allen Wänden. Das Haus ist sein Ohr.«');
    else await s('»Heute nicht. Heute ist Lichtmess. Heute kommt Nummer acht.« Jetzt dreht sie sich um und sieht dich an, sehr ernst. »Sie.«');
    f().a2_ilseCount = 5;
  };
  room('a2_winter', merge({
    name: 'Villa Thorwald · Wintergarten', camTrim: [4, 16], spawn: [7.5 * TS, 7 * TS],
    map: map(16, 9, 3, () => 'g', m => { m[8][7] = m[8][8] = 'g'; }),
    floors: { g: 'a2terrazzo' }, wall: 'a2glass', weather: 'fog',
    exits: [{ x: 7, y: 8, w: 2, h: 1, dir: 'down', to: 'a2_salon', tx: 14.5, ty: 4, tdir: 0 }],
    objs: [
      { id: 'w_himmel', t: 'spot', x: 6.5, y: 3, oy: -24, act: async () => {
        A2.seen('w_himmel');
        if (!night()) { await say('Durch das Glasdach siehst du nur Nebel, von unten gelb angestrahlt. Darin, manchmal, ein Schatten, der zu langsam vorbeizieht, um eine Möwe zu sein.'); return; }
        await say('Das Glasdach ist klar. Kein Nebel mehr. Du suchst die Leier: Wega, das kleine Parallelogramm. Du zählst. Es sind sechs Sterne, wo fünf sein sollten.');
        await say('Der sechste ist nicht hell. Er ist nur da. Und je länger du hinsiehst, desto sicherer bist du, dass er dich auch sieht.');
        await voss('Der achte Stern. Claras Kreidezeichnung im Observatorium. Ich habe ihn für eine Spinnerei gehalten.');
      } },
      { t: 'palme', x: 0.7, y: 4.5, seed: 1 }, { t: 'palme', x: 12.6, y: 4.5, seed: 3 }, { t: 'palme', x: 3.8, y: 7.4, seed: 4 },
      { id: 'w_kanne', t: 'kanne', x: 10.2, y: 6.6, sync: o => { o.empty = !!f().a2_kanneDone; }, act: async () => {
        if (f().a2_kanneDone) { await say('Die Kannenpflanze. In einem der Kelche schwimmt ein Käfer, noch lebendig. Er schwimmt sehr langsam.'); return; }
        if (!night()) { await detail('w_kanne_d', 'Eine Kannenpflanze aus Borneo. Ihre Kelche sind halb voll mit klarem, klebrigem Saft. Darin Fliegen in allen Stadien der Auflösung.')(); return; }
        f().a2_sawKanne = true;
        if (!has('zange')) { await say('In der größten Kanne glänzt etwas Metallisches, ganz unten im Saft. Ein Schlüssel. Du greifst hinein, und der Kelch schließt sich weich um deine Finger. Du ziehst die Hand zurück. Sie brennt.'); await voss('Nicht mit bloßen Händen. Ich brauche etwas Langes.'); return; }
        await say('Mit der Küchenzange fischst du im Kelch. Der Saft zieht Fäden. Dann hast du ihn: einen kleinen Schlüssel.');
        RH.give('schreibtischschluessel'); f().a2_kanneDone = true; RH.world.syncObjs();
      } },
      { id: 'w_kaefig', t: 'kaefig2', x: 2.6, y: 5.3, act: async () => {
        if (night() && !(f().a2_walzen || []).includes('w6')) { await A2.walze('w6', 'Die Nachtigall liegt tot auf dem Käfigboden, zwei Wachskügelchen neben dem Kopf. Unter dem Sandpapier am Boden steckt eine Walze.'); return; }
        await detail('w_kaefig', nightText('Eine Nachtigall in einem Messingkäfig. Sie sitzt ganz still und singt nicht. Sie hört zu.', 'Der Käfig ist leer bis auf den toten Vogel.'))();
      } },
      { id: 'w_brunnen', t: 'brunnen2', x: 6.0, y: 5.6, act: detail('w_brunnen', nightText('Ein kleiner Brunnen mit Goldfischen. Sie stehen alle mit dem Kopf zur Elbe.', 'Der Brunnen läuft nicht mehr. Die Goldfische stehen immer noch alle in dieselbe Richtung. Jetzt zum Haus.')) },
      { t: 'sessel2', x: 13.0, y: 7.4, col: '#5a4a2a' }, { t: 'plant', x: 9.0, y: 7.4 },
      { id: 'w_agathe', t: 'gast', mask: 'reh', look: A2.GUESTS.reh.look, seed: 6, x: 8.4, y: 4.6, show: () => day() && !f().a2_gather,
        act: async () => { await GUEST_TALK.reh(); await markTalk('reh'); } },
      { id: 'w_ilse', t: 'kind', x: 14.3, y: 4.2, show: () => day() && !f().a2_gather, act: async () => { if (!f().a2_ilseTalk) await ilseTalk(); else { RH.audio.sfx('horn'); await A2.sayAs('ilse')('»Sechs.« Sie sieht nicht auf. »Sie müssen nicht bleiben. Aber Sie bleiben.«'); } } }
    ]
  }, lit([96, 104, 108], [30, 36, 50])));

  /* ============================================================ Bibliothek */
  room('a2_biblio', merge({
    name: 'Villa Thorwald · Bibliothek', camTrim: [4, 16], spawn: [7.5 * TS, 8 * TS],
    map: map(16, 10, 3, (x, y) => (x >= 4 && x <= 11 && y >= 6 && y <= 8) ? 't' : 'p', m => { m[9][7] = m[9][8] = 'p'; }),
    floors: { p: 'oparquet', t: 'a2teppich' }, wall: 'a2biblio',
    exits: [{ x: 7, y: 9, w: 2, h: 1, dir: 'down', to: 'a2_halle', tx: 2.5, ty: 4, tdir: 0 }],
    objs: [
      { t: 'archshelf', x: 0.6, y: 3.6, seed: 3 }, { id: 'b_regal', t: 'archshelf', x: 2.5, y: 3.6, seed: 7, act: detail('b_regal', 'Bücher über Phonetik, Akustik, vergleichende Sprachwissenschaft. Ein ganzes Fach nur über das Ohr. Ein ganzes Fach in Sprachen, deren Schrift du nicht erkennst. Ein Band trägt auf dem Rücken die Zeichen der Hörenden. Er ist innen leer, jede Seite.') },
      { id: 'b_tafel', t: 'glyphtafel', x: 9.4, y: 3, oy: -20, act: async () => { A2.seen('b_tafel'); await RH.puzzle('glyphview', { word: 'AUSCULTA', title: 'Tafel über dem Kamin der Bibliothek', note: 'Dieselben acht Zeichen wie auf dem Siegel. Darunter, in Messing: »Wer hört, wird gehört.«' }); } },
      { id: 'b_telefon', t: 'phone', x: 4.6, y: 3, oy: -18, act: async () => CS.a2Phone() },
      { id: 'b_schrank', t: 'walzenschrank', x: 12.3, y: 3.9, sync: o => { o.open = night(); }, act: async () => {
        if (!night()) { await detail('b_schrank', 'Ein Schrank mit Glastüren, voller Walzenkartons, beschriftet mit Jahreszahlen und Kürzeln. Abgeschlossen. Thorwald trägt den Schlüssel an der Uhrkette.')(); return; }
        const have = f().a2_walzen || [];
        if (!have.includes('w2')) { await A2.walze('w2', 'Die Glastür steht offen, der Schlüssel steckt. Ganz vorn ein Karton: »Rabenhorst, 1913. M.«'); return; }
        if (!have.includes('w3')) { await A2.walze('w3', 'Daneben, mit roter Tinte: »Probandin H. B., 1930«.'); return; }
        await say('Hunderte Walzen. Du ziehst eine heraus: »Rabenhorst, 1919, Speisesaal«. Eine zweite: »Rabenhorst, 1919, Schlafsaal Ost«. Eine dritte: »Rabenhorst, 1919, Krypta«. Eine Lücke im Fach: »Rabenhorst, 23.12.1919«. Die fehlt.');
      } },
      { id: 'b_tisch', t: 'tdesk', x: 5.6, y: 5.3, prio: true, sync: o => { o.open = !!f().a2_deskOpen; }, act: async () => {
        if (!night()) { A2.seen('b_tisch_d'); await say('Thorwalds Schreibtisch. Ein Forschungsheft liegt offen da, als hätte er dich lesen lassen wollen.'); await RH.showDoc('a2_thorwald_notiz'); return; }
        if (!f().a2_deskOpen) {
          if (!has('schreibtischschluessel')) { RH.audio.sfx('locked'); await say('Die mittlere Schublade ist verschlossen. Das Schlüsselloch ist klebrig, als hätte jemand den Schlüssel mit feuchten Fingern abgezogen.'); f().a2_deskTried = true; return; }
          RH.audio.sfx('drawer'); f().a2_deskOpen = true; RH.take('schreibtischschluessel'); RH.world.syncObjs();
          await say('Der Schlüssel dreht sich schwer. In der Schublade: zwei Briefe und ein einzelnes Blatt mit Zeichen.');
          await RH.showDoc('a2_morgenstern');
          await RH.showDoc('a2_clara');
          await voss('Claras Lektionen. Sie hat sie nicht erfunden. Sie hat sie abgeschrieben.');
        }
        if (!f().a2_glyphSolved) {
          await RH.showDoc('a2_glyphnotiz');
          const ok = await RH.puzzle('glyphe');
          if (ok) { await voss('STILLE. Das Wort für den Keller. Das alte Kennwort des Ordens, in der Schrift von etwas, das älter ist als der Orden.'); RH.toast('Neues Ziel: {Die Kellertür in der Küche}'); RH.saveGame(); }
          return;
        }
        await say('Die Schublade ist leer bis auf die Notiz. STILLE.');
      } },
      { id: 'b_thorwald', t: 'npc3', look: A2.LOOK.thorwald, seed: 9, x: 6.8, y: 4.2, show: () => day() && f().a2_summoned && !f().a2_thorwaldMet, act: async () => CS.a2Thorwald() },
      { t: 'sessel2', x: 6.6, y: 4.0, face: 'down', col: '#3a2418', show: () => !(day() && f().a2_summoned && !f().a2_thorwaldMet) },
      { id: 'b_globus', t: 'globe', x: 14.4, y: 5.2, act: detail('b_globus', 'Ein Globus. Acht Städte sind mit Nadeln markiert: Hamburg, Berlin, Prag, Wien, Danzig, Königsberg, Uckermark. Und eine achte Nadel mitten im Nordatlantik, wo nichts ist.') },
      { id: 'b_morse', t: 'morsetisch', x: 13.6, y: 7.6, act: detail('b_morse', 'Eine Telegrafentaste, an kein Netz angeschlossen. Das Kabel endet in der Wand, in einem der Hörrohre. Auf einem Zettel daneben: »J. antwortet nur auf Morse.«') },
      { t: 'sessel2', x: 2.0, y: 7.6, col: '#3a2418' }, { t: 'sidetable', x: 3.4, y: 7.8, item: 'lamp' },
      { t: 'hbulb', x: 7.4, y: 2.9, seed: 12, r: 90, i: 0.7, show: () => !night() }
    ]
  }, lit([104, 90, 84], [32, 30, 40])));

  /* ================================================================= Küche */
  const mewesNpc = { id: 'k_mewes', t: 'npc3', look: A2.LOOK.mewes, seed: 3, x: 1.6, y: 4.6, show: () => night() && !!f().a2_mewesOpen, act: async () => CS.a2Mewes() };
  room('a2_kueche', merge({
    name: 'Villa Thorwald · Küche', camTrim: [4, 16], spawn: [14 * TS, 6 * TS + 8],
    map: map(16, 9, 3, () => 'b', m => { m[5][15] = m[6][15] = 'b'; m[3][3] = m[3][4] = 'b'; m[3][13] = m[3][14] = 'b'; }),
    floors: { b: 'btiles' }, wall: 'a2kueche',
    exits: [
      { x: 15, y: 5, w: 1, h: 2, dir: 'right', to: 'a2_halle', tx: 1, ty: 6, tdir: 2 },
      { x: 3, y: 3, w: 2, h: 1, dir: 'up', cond: () => night() && has('dienstbotenschluessel'), to: 'a2_flur', tx: 20, ty: 4, tdir: 1, deny: async () => { RH.audio.sfx('locked'); await voss(night() ? 'Die Hintertreppe. Abgeschlossen. Den Schlüssel hat bestimmt das Personal.' : 'Die Dienstbotentreppe. Nicht für Gäste, sagt die Köchin mit einem Blick.'); } },
      { x: 13, y: 3, w: 2, h: 1, dir: 'up', cond: () => !!f().a2_cellarOpen, to: 'a2_keller', tx: 1.5, ty: 5, tdir: 0, deny: () => A2.cellarDoor() }
    ],
    onEnter: async () => {
      if (night() && !f().a2_bells) {
        f().a2_bells = true;
        await RH.wait(0.6);
        RH.audio.sfx('bell2');
        await say('An der Klingeltafel schlägt eine Glocke an. Die Fahne unter dem Schild zittert. Du gehst hin und liest das Schild.');
        await say('»9«. Es gibt in diesem Haus kein Zimmer neun.');
      }
    },
    objs: [
      { t: 'hsidedoor', x: 14.95, y: 6, side: 'right', solid: false },
      { id: 'k_kammer', t: 'kammertuer', x: 0.8, y: 3, oy: -2, sync: o => { o.open = !!f().a2_mewesOpen; }, act: async () => CS.a2Mewes() },
      { id: 'k_treppe', t: 'hdoor', x: 3, y: 3, oy: -2, label: 'TREPPE', glass: '#3a3a30', pass: true, act: async () => {
        if (night() && has('dienstbotenschluessel')) { if (!f().a2_upstairs) RH.audio.sfx('unlock'); await RH.world.go('a2_flur', 20, 4, 1); } else { RH.audio.sfx('locked'); await voss(night() ? 'Die Hintertreppe. Abgeschlossen.' : 'Die Dienstbotentreppe. Nicht für Gäste.'); }
      } },
      { id: 'k_herd', t: 'herd', x: 5.4, y: 3.9, act: detail('k_herd', nightText('Ein Kohleherd, so groß wie ein Schrank. Auf der Platte simmert eine Kraftbrühe. Die Köchin hat dir zugenickt, als du durch die Tür gesehen hast, und weiter umgerührt.', 'Der Herd ist kalt, die Brühe im Topf ist kalt, auf der Oberfläche eine Haut aus Fett. Darin, eingedrückt: der Abdruck eines kleinen Ohrs. Als hätte jemand das Ohr an die Suppe gelegt.')) },
      { id: 'k_tafel', t: 'klingeltafel', x: 8.6, y: 3, oy: -20, ring: 8, act: detail('k_tafel', 'Die Klingeltafel der Dienstboten. Halle, Salon, Speisezimmer, Bibliothek, Schlafzimmer, Kind, Turm, Bad. Und ein neuntes Schild, ohne Namen, nur eine 9. Der Draht dazu führt nach unten, in den Boden.') },
      { id: 'k_haken', t: 'kuechenhaken', x: 10.9, y: 3, oy: -20, sync: o => { o.zange = !has('zange') && !f().a2_kanneDone; }, act: async () => {
        if (!has('zange') && !f().a2_kanneDone) { RH.give('zange'); await say('Du nimmst die lange Küchenzange vom Haken.'); return; }
        await detail('k_haken', 'Kellen, Siebe, eine Pfanne. An einem Haken hängt ein Bund Lorbeer, an einem anderen ein Ohrenspiegel, wie ihn Ärzte tragen.')();
      } },
      { id: 'k_keller', t: 'hdoor', x: 13, y: 3, oy: -2, label: 'KELLER', glass: '#2a2a2a', pass: true, act: async () => { if (f().a2_cellarOpen) await RH.world.go('a2_keller', 1.5, 5, 0); else await A2.cellarDoor(); } },
      { id: 'k_tisch', t: 'kuechentisch', x: 6.4, y: 6.6, act: detail('k_tisch', nightText('Der Küchentisch. Teller für das Personal: drei. Kemper, die Köchin, und ein dritter mit einem Holzlöffel daneben. Für das Kind.', 'Auf dem Küchentisch liegt ein Brett mit Brot, angeschnitten. Daneben ein Zettel in Kinderschrift: »Frau Mewes, ich muss heute mit runter. Nicht weinen. Ilse.«')) },
      mewesNpc
    ]
  }, lit([112, 108, 104], [32, 34, 44])));
  A2.cellarDoor = async () => {
    if (!night()) { RH.audio.sfx('locked'); await voss('Die Kellertür. Nicht meine Sache, jedenfalls noch nicht.'); return; }
    await say('Die Kellertür hat ein Buchstabenschloss: sechs Messingräder. Durch den Spalt unter der Tür kommt kalte Luft und ein Ton, so tief, dass du ihn mehr in den Zähnen spürst als in den Ohren.');
    RH.audio.sfx('hum');
    const ok = await RH.puzzle('lock', { answer: 'STILLE', chars: RH.LETTERS, key: 'a2_cellarLock', title: 'Schloss der Kellertür', skin: 'iron', note: f().a2_glyphSolved ? 'Das Wort für den Keller.' : '' });
    if (ok) { f().a2_cellarOpen = true; RH.saveGame(); await RH.world.go('a2_keller', 1.5, 5, 0); }
  };

  /* ============================================================ Flur oben */
  room('a2_flur', merge({
    name: 'Villa Thorwald · Obergeschoss', camTrim: [4, 16], spawn: [20 * TS, 5 * TS + 8],
    map: map(22, 8, 3, () => 'p', m => { for (const x of [2, 3, 6, 7, 14, 15, 18, 19]) m[3][x] = 'p'; m[4][21] = m[5][21] = 'p'; m[7][10] = m[7][11] = 'p'; }),
    floors: { p: 'oparquet' }, wall: 'a2flur',
    get apparitions() { return [{ id: 'a2_ilse_flur', x: 1.5, y: 5.6, when: () => f().a2_dollSolved, draw: drawIlse, text: 'Am Ende des Flurs steht Ilse. Sie hält den Finger an die Lippen. Dann zeigt sie nach unten, auf den Boden, durch alle Stockwerke hindurch.', voss: 'Sie ist im Keller. Ich weiß, dass sie im Keller ist. Wer steht dann hier?' }]; },
    exits: [
      { x: 2, y: 3, w: 2, h: 1, dir: 'up', to: 'a2_kind', tx: 5.5, ty: 7, tdir: 3 },
      { x: 6, y: 3, w: 2, h: 1, dir: 'up', cond: () => f().a2_schlafOpen || has('schlafzimmerschluessel'), to: 'a2_schlaf', tx: 6.5, ty: 7, tdir: 3, deny: async () => { RH.audio.sfx('locked'); await voss('Abgeschlossen. Ein kleines Messingschloss, wie für ein Kinderzimmer. Aber es ist keines.'); } },
      { x: 14, y: 3, w: 2, h: 1, dir: 'up', cond: () => false, deny: () => A2.bad() },
      { x: 18, y: 3, w: 2, h: 1, dir: 'up', cond: () => has('turmschluessel') || f().a2_turmOpen, to: 'a2_turm', tx: 5.5, ty: 7, tdir: 3, deny: async () => { RH.audio.sfx('locked'); await voss('Eine schmale Tür mit einem Anker als Türklopfer. Dahinter eine Treppe nach oben. Abgeschlossen.'); } },
      { x: 21, y: 4, w: 1, h: 2, dir: 'right', to: 'a2_kueche', tx: 3.5, ty: 4, tdir: 0 },
      { x: 10, y: 7, w: 2, h: 1, dir: 'down', to: 'a2_halle', tx: 9.5, ty: 5, tdir: 0 }
    ],
    onEnter: async () => {
      if (!f().a2_upstairs) { f().a2_upstairs = true; await voss('Das Obergeschoss. Die Hintertreppe war kürzer als gedacht. Viel kürzer. Als wäre der erste Stock tiefer gerutscht.'); RH.saveGame(); }
      if (f().a2_ninth === 1 && !f().a2_ninthSeen) { f().a2_ninthSeen = true; await RH.wait(0.3); await voss('Eins, zwei, drei … Vorhin waren es acht Türen auf diesem Flur. Jetzt sind es neun.'); }
    },
    objs: [
      { t: 'rug', x: 1.2, y: 4.2, rw: 320, rh: 30, col: 'red' },
      { id: 'f_kind', t: 'hdoor', x: 2, y: 3, oy: -2, label: 'ILSE', glass: '#4a3a3a', pass: true, act: async () => RH.world.go('a2_kind', 5.5, 7, 3) },
      { id: 'f_schlaf', t: 'hdoor', x: 6, y: 3, oy: -2, label: 'A. TH.', glass: '#3a2a36', pass: true, act: async () => {
        if (!(f().a2_schlafOpen || has('schlafzimmerschluessel'))) { RH.audio.sfx('locked'); await voss('Abgeschlossen. Ein kleines Messingschloss.'); return; }
        if (!f().a2_schlafOpen) { f().a2_schlafOpen = true; RH.audio.sfx('unlock'); RH.take('schlafzimmerschluessel'); }
        await RH.world.go('a2_schlaf', 6.5, 7, 3);
      } },
      { id: 'f_neun', t: 'hdoor', x: 10, y: 3, oy: -2, glass: '#121014', show: () => f().a2_ninth === 1, act: async () => CS.a2Ninth() },
      { id: 'f_bad', t: 'hdoor', x: 14, y: 3, oy: -2, label: 'BAD', glass: '#3a4a4a', act: async () => A2.bad() },
      { id: 'f_turm', t: 'hdoor', x: 18, y: 3, oy: -2, label: 'TURM', glass: '#2a2a3a', pass: true, act: async () => {
        if (!(has('turmschluessel') || f().a2_turmOpen)) { RH.audio.sfx('locked'); await voss('Abgeschlossen. Eine Treppe führt dahinter nach oben, in den kleinen Turm unter dem Dach.'); return; }
        if (!f().a2_turmOpen) { f().a2_turmOpen = true; RH.audio.sfx('unlock'); RH.take('turmschluessel'); }
        await RH.world.go('a2_turm', 5.5, 7, 3);
      } },
      { id: 'f_bild', t: 'bild', kind: 'johannes', ribbon: true, x: 4.2, y: 3, oy: -18, act: detail('f_bild', 'Noch ein Bild von Johannes, diesmal mit Ilse auf dem Schoß, vielleicht drei Jahre alt. Beide halten sich die Hände über die Ohren und lachen. Ein Spiel, das Kinder spielen.') },
      { id: 'f_rohr', t: 'hoerrohr', x: 12.4, y: 3, oy: -24, act: detail('f_rohr', 'Ein Hörrohr. Du sagst leise »Hallo«. Eine halbe Minute später kommt es zurück, aus dem Rohr, in deiner Stimme. Dann noch einmal, aus einem Rohr irgendwo unten. Dann nicht mehr.') },
      { t: 'bild', kind: 'elbe', x: 16.3, y: 3, oy: -18 },
      { t: 'sconce', x: 9.0, y: 3, oy: -20 }, { t: 'sconce', x: 13.0, y: 3, oy: -20 },
      { t: 'hsidedoor', x: 20.95, y: 5, side: 'right', solid: false },
      { id: 'f_treppe', t: 'spot', x: 10.5, y: 7, layer: 'floor', act: async () => RH.world.go('a2_halle', 9.5, 5, 0) }
    ]
  }, lit([100, 96, 96], [28, 28, 40])));
  A2.bad = async () => {
    A2.seen('f_bad');
    if (f().a2_badSeen) { await say('Die Badezimmertür bleibt zu. Du hörst das Wasser laufen. Du willst es nicht noch einmal sehen.'); return; }
    f().a2_badSeen = true;
    RH.audio.sfx('creak');
    await say('Die Badezimmertür gibt nach. Kacheln, eine Wanne auf Löwenfüßen. Die Wanne ist voll bis zum Rand, schwarzes Wasser, und es riecht nach Fluss, nach Schlick und Diesel.');
    await say('Auf der Innenseite des Wannenrands, unter der Wasserlinie: der Abdruck einer Kinderhand. Von innen.');
    RH.audio.sfx('sting'); if (RH.settings.shake) RH.shake(2, 0.3);
    await say('Du schließt die Tür. Das Wasser läuft weiter, obwohl kein Hahn aufgedreht war.');
  };

  /* ========================================================== Kinderzimmer */
  room('a2_kind', merge({
    name: 'Villa Thorwald · Kinderzimmer', camTrim: [4, 16], spawn: [5.5 * TS, 7 * TS],
    map: map(12, 9, 3, () => 'b', m => { m[8][5] = m[8][6] = 'b'; }),
    floors: { b: 'oboards' }, wall: 'a2kind',
    exits: [{ x: 5, y: 8, w: 2, h: 1, dir: 'down', to: 'a2_flur', tx: 2.5, ty: 4, tdir: 0 }],
    onEnter: async () => { if (!f().a2_ninth) f().a2_ninth = 1; },
    objs: [
      { id: 'ki_puppen', t: 'puppenhaus', x: 1.0, y: 4.6, prio: true, sync: o => { o.open = !!f().a2_dollSolved; o.lit = f().a2_dollSolved && RH.world && RH.world.id === 'a2_kind' && f().a2_kindAgain ? 1 : -1; }, act: async () => {
        if (!f().a2_ilseGlyph) {
          f().a2_ilseGlyph = true;
          await say('Ein Puppenhaus, fast so groß wie ein Kind. Ein genauer Nachbau dieser Villa: Halle, Salon, Speisezimmer, Wintergarten unten, oben Turmzimmer, Kinderzimmer, Schlafzimmer, Bad. Am Sockel ein Namensschild aus Messing.');
          await RH.puzzle('glyphview', { word: 'ILSE', title: 'Namensschild am Puppenhaus', note: 'Ihr Name, zweimal. Einmal für Menschen, einmal für das, was zuhört. Wer hat einem Kind diese Schrift beigebracht?' });
          await RH.showDoc('a2_ilse_regeln');
        }
        if (f().a2_dollSolved) {
          await say(f().a2_kindAgain ? 'Im Puppenhaus brennt Licht. Im winzigen Kinderzimmer steht eine Puppe mit einer weißen Maske ohne Gesicht und sieht auf ein noch winzigeres Puppenhaus.' : 'Das neunte Zimmer unter dem Puppenhaus ist offen. Darin ein Kreis aus acht Stühlchen, auf sieben sitzen Puppen mit Tiermasken. Der achte ist leer. In der Mitte steht eine Puppe ohne Gesicht.');
          f().a2_kindAgain = true;
          return;
        }
        const ok = await RH.puzzle('puppen');
        if (ok) {
          f().a2_dollSolved = true; RH.world.syncObjs();
          await say('Im neunten Zimmer, unter der Halle: ein Kreis aus acht Stühlchen. Auf sieben sitzen Puppen mit Tiermasken. Der achte ist leer. In der Mitte eine Puppe ohne Gesicht, und vor ihr ein kleiner Messingschlüssel. Am Anhänger: »Mama«.');
          RH.give('schlafzimmerschluessel');
          await voss('Das Haus hat ein Zimmer, das in keinem Plan steht. Unter der Halle.');
          RH.saveGame();
        }
      } },
      { id: 'ki_bett', t: 'kinderbett', x: 8.4, y: 5.6, empty: true, act: async () => {
        if (!(f().a2_walzen || []).includes('w7')) { await A2.walze('w7', 'Das Bett ist zurückgeschlagen, das Kissen kalt. Unter dem Kopfkissen: eine Walze. »Ilse, Advent 1931«, in Kinderschrift.'); return; }
        await detail('ki_bett', 'Auf dem Kissen liegen zwei gelbe Wachskügelchen, wie Bonbons. Sie hat sie sich nicht selbst in die Ohren gesteckt. Sie hat sie herausgenommen und hiergelassen.')();
      } },
      { id: 'ki_zeichnung', t: 'ohrzeichnung', x: 4.0, y: 3, oy: -22, act: detail('ki_zeichnung', 'Kinderzeichnungen mit Buntstift: Ohren. Nur Ohren, große und kleine, rosa und rot. Auf der mittleren ein Ohr, aus dem acht schwarze Punkte kommen. Darunter: »so klingt Johannes«.') },
      { id: 'ki_pferd', t: 'rockinghorse', x: 5.6, y: 5.0, act: detail('ki_pferd', 'Ein Schaukelpferd mit echtem Rosshaar. Es schaukelt noch, ganz leicht. Seit wann?') },
      { id: 'ki_buch', t: 'sidetable', x: 7.1, y: 6.8, item: 'lamp', act: async () => { A2.seen('ki_buch'); await say('Auf dem Nachttisch, unter der Lampe: ein abgegriffenes Pfadfinderbuch. Es gehörte Johannes.'); await RH.showDoc('a2_pfadfinder'); } },
      { t: 'vwin', x: 6.2, y: 3, oy: -2, inside: true, star: true },
      { t: 'doll', x: 3.4, y: 7.4 }
    ]
  }, lit([110, 100, 100], [30, 30, 42])));

  /* ========================================================== Schlafzimmer */
  room('a2_schlaf', merge({
    name: 'Villa Thorwald · Schlafzimmer', camTrim: [4, 16], spawn: [6.5 * TS, 7 * TS],
    map: map(14, 9, 3, (x, y) => (y >= 4 && y <= 7 && x >= 3 && x <= 10) ? 't' : 'p', m => { m[8][6] = m[8][7] = 'p'; }),
    floors: { p: 'oparquet', t: 'a2teppich' }, wall: 'a2schlaf',
    exits: [{ x: 6, y: 8, w: 2, h: 1, dir: 'down', to: 'a2_flur', tx: 6.5, ty: 4, tdir: 0 }],
    onEnter: async () => {
      if (!f().a2_knockIntro) { f().a2_knockIntro = true; await RH.wait(0.5); RH.audio.sfx('knock'); await RH.wait(0.3); RH.audio.sfx('knock', 1); await say('Es klopft. In der Wand rechts, zum Turmzimmer hin. Kurz, lang, Pausen. Dann wieder von vorn.'); }
    },
    objs: [
      { id: 'sz_frisier', t: 'frisiertisch', x: 1.0, y: 4.4, ghost: true, act: detail('sz_frisier', 'Agathes Frisiertisch. Bürsten, ein Flakon, ein Foto von Johannes im Spiegelrahmen. Im Spiegel siehst du dich mit der Lampe. Du hebst die Hand. Dein Spiegelbild hebt sie auch, aber erst, als du sie schon wieder senkst.') },
      { id: 'sz_bett', t: 'himmelbett', x: 5.0, y: 4.9, act: detail('sz_bett', 'Das Himmelbett. Auf der Decke ausgebreitet: ein Matrosenanzug für einen Zwölfjährigen, frisch gebügelt. Daneben, auf dem Kissen des Professors, ein Hörrohr aus Messing, so klein wie eine Muschel.') },
      { id: 'sz_sek', t: 'sekretaer', x: 10.2, y: 4.4, sync: o => { o.open = !!f().a2_secOpen; }, act: async () => {
        if (f().a2_secOpen) { await RH.showDoc('a2_briefe'); return; }
        await say('Ein Sekretär aus Kirschholz. Die Schreibklappe ist mit einem Buchstabenschloss gesichert: vier kleine Messingräder.');
        const ok = await RH.puzzle('lock', { answer: 'ELBE', chars: RH.LETTERS, key: 'a2_secLock', title: 'Agathe Thorwalds Sekretär', skin: 'brass', note: f().a2_heardKnock ? '·   ·–··   –···   ·' : '' });
        if (!ok) return;
        f().a2_secOpen = true; RH.world.syncObjs();
        await say('Die Klappe fällt auf. Ein Bündel Briefe mit schwarzem Band. Ein Kinderhemd, gefaltet, darin eingewickelt ein Schlüssel mit einem Anker. Und eine Walze.');
        RH.give('turmschluessel');
        await RH.showDoc('a2_briefe');
        await A2.walze('w8');
        await voss('ELBE. Sie hat den Fluss zum Schloss gemacht, der ihr den Sohn genommen hat.');
        RH.saveGame();
      } },
      { id: 'sz_wand', t: 'spot', x: 12.4, y: 3, oy: -20, act: async () => {
        A2.seen('sz_wand');
        const ok = await RH.puzzle('klopfen');
        if (ok || f().a2_heardKnock) { RH.S.docs.includes('a2_klopfen') || RH.S.docs.push('a2_klopfen'); RH.toast('Notiz im {Journal}: das Klopfen'); }
      } },
      { id: 'sz_uhr', t: 'spieluhr', x: 9.0, y: 7.2, open: true, act: async () => { A2.seen('sz_uhr'); RH.audio.sfx('mbox', 69); await RH.wait(0.3); RH.audio.sfx('mbox', 64); await say('Eine Spieluhr. Eine winzige Figur dreht sich: ein Junge im Matrosenanzug, der sich die Ohren zuhält.'); } },
      { t: 'sessel2', x: 11.6, y: 7.2, col: '#4a2a3a' },
      { t: 'bild', kind: 'johannes', x: 7.8, y: 3, oy: -18 },
      { t: 'vwin', x: 3.2, y: 3, oy: -2, inside: true }
    ]
  }, lit([100, 88, 98], [30, 28, 40])));

  /* =========================================================== Turmzimmer */
  room('a2_turm', merge({
    name: 'Villa Thorwald · Turmzimmer', camTrim: [4, 16], spawn: [5.5 * TS, 7 * TS],
    map: map(12, 9, 3, () => 'b', m => { m[8][5] = m[8][6] = 'b'; }),
    floors: { b: 'oboards' }, wall: 'a2turm',
    exits: [{ x: 5, y: 8, w: 2, h: 1, dir: 'down', to: 'a2_flur', tx: 18.5, ty: 4, tdir: 0 }],
    onEnter: async () => { if (!f().a2_turmIntro) { f().a2_turmIntro = true; await say('Das Zimmer von Johannes. Seit sieben Jahren unverändert, bis auf den Staub. Es gibt keinen Staub.'); } },
    objs: [
      { id: 't_fenster', t: 'rundfenster', x: 4.6, y: 3, oy: -16, act: async () => {
        A2.seen('t_fenster');
        await say('Durch das runde Fenster siehst du die Elbe, schwarz und breit. Ein Fernrohr aus Messing steht davor auf einem Dreibein.');
        await say('Du siehst hindurch. Das Fernrohr zeigt nicht auf den Fluss. Es zeigt auf ein Fenster dieses Hauses, von außen. Das runde Fenster des Turmzimmers. Dahinter steht jemand und sieht durch ein Fernrohr zurück.');
        RH.audio.sfx('sting');
        await voss('Ich. Mit der Lampe in der Hand. Aber ich halte die Lampe in der linken.');
      } },
      { id: 't_radio', t: 'radio', x: 1.2, y: 4.4, sync: o => { o.on = !!f().a2_radioDone; }, act: async () => {
        if (f().a2_radioDone) { await say('Das Radio rauscht auf 1919 Metern. Die Stimme ist fort. Manchmal, zwischen dem Rauschen, ein Atemzug.'); return; }
        if (!RH.S.docs.includes('a2_radiozettel')) await RH.showDoc('a2_radiozettel');
        const ok = await RH.puzzle('radio');
        RH.world.syncObjs();
        if (ok) { await voss('Zwei, drei, eins, zwei. Der dreiundzwanzigste Dezember. Die Nacht in Rabenhorst, nach Mitternacht.'); await voss('Ein Zahlenschloss mit vier Rädern ist mir heute schon begegnet. An der Bibliothek.'); RH.saveGame(); }
      } },
      { id: 't_schiff', t: 'schiffsmodell', x: 8.2, y: 4.4, act: async () => {
        if (!(f().a2_walzen || []).includes('w9')) { await A2.walze('w9', 'Ein Dampfermodell, »Johannes« am Bug. Im Rumpf klappert etwas. Du hebst das Deck ab: eine Walze, in Seidenpapier. »Elbe, 3. Juli 1925, 4:10 Uhr«.'); return; }
        await detail('t_schiff', 'Das Dampfermodell. Liebevoll gebaut, jede Reling aus Draht. Am Heck steht in winziger Schrift: »Heimathafen: Elbe«.')();
      } },
      { id: 't_bett', t: 'cot', x: 8.6, y: 7.0, act: detail('t_bett', 'Johannes’ Bett, frisch bezogen. Die Decke ist zurückgeschlagen, das Laken eingedrückt, als hätte gerade jemand darauf gesessen, der nass war. Der Fleck ist kalt und riecht nach Fluss.') },
      { id: 't_kiste', t: 'kiste', x: 1.1, y: 7.2, label: 'J. TH.', act: detail('t_kiste', 'Eine Seekiste mit Johannes’ Initialen. Darin: Murmeln, ein Taschenmesser, eine Muschel. Du hältst die Muschel ans Ohr. Kein Meeresrauschen. Jemand zählt. Acht.') },
      { t: 'hbulb', x: 5.6, y: 3.2, seed: 13, r: 60, i: 0.4 }
    ]
  }, lit([96, 94, 100], [28, 30, 44])));

  /* =========================================================== Weinkeller */
  const kemperAlive = () => f().a2_kemper !== 'shot';
  let kBusy = false;
  room('a2_keller', merge({
    name: 'Villa Thorwald · Weinkeller', camTrim: [4, 16], spawn: [1.5 * TS, 5 * TS + 8], underground: true, music: 'kammer',
    get ambient() { return [24, 24, 34]; }, get flashlight() { return true; },
    map: map(18, 9, 3, () => 's', m => { m[3][1] = m[3][2] = 's'; m[3][7] = m[3][8] = 's'; }),
    floors: { s: 'bstone' }, wall: 'a2stone',
    exits: [
      { x: 1, y: 3, w: 2, h: 1, dir: 'up', to: 'a2_kueche', tx: 13.5, ty: 4, tdir: 0 },
      { x: 7, y: 3, w: 2, h: 1, dir: 'up', cond: () => f().a2_wineSolved && (f().a2_kemperPassed || !kemperAlive() || !RH.torchOn()), to: 'a2_kammer', tx: 8.5, ty: 9, tdir: 3, deny: async () => { if (!f().a2_wineSolved) await say('Nur das Regal und die kalte Wand dahinter.'); else await A2.kemperCatch(); } }
    ],
    sync(w) {
      // Kemper sieht Licht: Wer mit brennender Lampe zu nah kommt, wird entdeckt
      const fl = f();
      if (!fl.a2_wineSolved || fl.a2_kemperPassed || !kemperAlive() || RH.locked() || w.busyTransition || !RH.torchOn()) return;
      const pl = w.player, kx = 8 * TS, ky = 5 * TS;
      if (Math.abs(pl.x - kx) < 40 && Math.abs(pl.y - ky) < 30) A2.kemperCatch();
    },
    objs: [
      { id: 'ke_regal', t: 'weinregal', x: 6, y: 3, oy: -2, sync: o => { o.pulled = f().a2_wineSolved ? [1928, 1921, 1919, 1911] : []; o.open = !!f().a2_wineSolved; }, act: async () => {
        if (f().a2_wineSolved) { await say('Hinter dem Regal ein Gang, schwarz, nach unten. Von dort kommt der Ton.'); return; }
        await say('Ein Weinregal, die ganze Wand hoch. Unter acht Fächern kleine Schilder mit Jahrgängen. In diesen acht Fächern liegt jeweils nur eine Flasche, und keine ist verstaubt.');
        const ok = await RH.puzzle('wein');
        if (ok) { RH.world.syncObjs(); await CS.a2KemperAppears(); }
      } },
      { id: 'ke_kemper', t: 'npc3', look: Object.assign({ prop: 'flash' }, A2.LOOK.kemper), seed: 4, x: 7.5, y: 4.4, solid: false, show: () => f().a2_wineSolved && kemperAlive() && !f().a2_kemperPassed, act: async () => A2.kemperAct() },
      { id: 'ke_tot', t: 'bloodpool', x: 7.2, y: 4.2, layer: 'floor', show: () => f().a2_kemper === 'shot', act: detail('ke_tot', 'Kemper liegt vor dem Gang, das Gesicht im Staub. Das Wachs ist ihm aus einem Ohr gefallen. Er hat den Schuss nicht gehört.') },
      { t: 'fass', x: 0.8, y: 6.8 }, { t: 'fass', x: 12.6, y: 4.6 }, { id: 'ke_fass', t: 'fass', x: 14.2, y: 6.9, act: detail('ke_fass', 'Ein Weinfass. Du klopfst dagegen. Es klingt nicht hohl. Es klingt, als klopfe jemand von innen zurück, eine Sekunde später.') },
      { t: 'kiste', x: 3.6, y: 7.2, label: 'TH' }, { t: 'kiste', x: 15.4, y: 4.6 },
      { t: 'kerze2', x: 4.4, y: 4.0, seed: 1 },
      { id: 'ke_schild', t: 'spot', x: 15.0, y: 3, oy: -20, act: detail('ke_schild', 'In die Ziegel geritzt, auf Augenhöhe, sehr viele Striche. In Gruppen zu acht. Jemand hat hier lange gewartet und gezählt.') }
    ]
  }, {}));
  A2.kemperCatch = async () => {
    if (kBusy) return;
    kBusy = true;
    try {
      await RH.run(async () => {
        RH.audio.sfx('sting');
        await say('Kemper fährt herum. Er hat dich nicht gehört. Er hat dein Licht gesehen. Er kommt auf dich zu, die Laterne hoch, und stößt dich mit einer Kraft zurück, die du dem alten Mann nicht zugetraut hättest.');
        const w = RH.world; w.player.x = 2.5 * TS; w.player.y = 6 * TS; w.snapCam();
        if (RH.settings.shake) RH.shake(3, 0.3);
        await voss('Er ist taub, nicht blind. Mit der Lampe komme ich nicht an ihm vorbei.');
        f().a2_kemperTries = (f().a2_kemperTries || 0) + 1;
      });
    } finally { kBusy = false; }
  };
  A2.kemperAct = async () => {
    if (!RH.torchOn()) { await say('Du stehst im Dunkeln direkt neben Kemper. Er hält die Laterne gesenkt und starrt auf das Regal. Er weiß nicht, dass du da bist.'); return; }
    if (!f().gunDrawn) { await A2.kemperCatch(); return; }
    const i = await RH.choose('Kemper kommt auf dich zu. Der Revolver liegt in deiner Hand.', ['Schießen.', 'Nicht schießen.'], { who: 'Voss', cancel: false });
    if (i !== 0) { await A2.kemperCatch(); return; }
    RH.audio.sfx('shot'); if (RH.settings.shake) RH.shake(4, 0.4);
    f().a2_kemper = 'shot'; f().bullets = (f().bullets === undefined ? 6 : f().bullets) - 1; f().gunDrawn = false;
    RH.world.syncObjs();
    await say('Der Schuss ist im Gewölbe ohrenbetäubend. Kemper fällt, ohne einen Laut. Er hat ihn nicht gehört.');
    await voss('Für ihn war es still. Bis zuletzt.');
  };

  /* ============================================================ Hörkammer */
  const SEATS = [[4.6, 6.0], [5.8, 4.3], [10.8, 4.3], [12.6, 6.0], [12.2, 8.1], [5.2, 8.1]];
  room('a2_kammer', merge({
    name: 'Die Hörkammer', camTrim: [4, 16], spawn: [8.5 * TS, 9 * TS], underground: true, music: 'kammer',
    get ambient() { return [24, 24, 40]; }, get flashlight() { return true; },
    map: map(18, 11, 3, () => 'k', m => { m[10][8] = m[10][9] = 'k'; }),
    floors: { k: 'a2kammer' }, wall: 'a2stone',
    exits: [{ x: 8, y: 10, w: 2, h: 1, dir: 'down', cond: () => !f().a2_kammerIntro, to: 'a2_keller', tx: 7.5, ty: 4, tdir: 0, deny: async () => voss('Ich gehe nicht ohne das Kind.') }],
    onEnter: async () => { if (!f().a2_kemperPassed) f().a2_kemperPassed = true; if (!f().a2_kammerIntro) await CS.a2Kammer(); },
    objs: [
      { t: 'kreis8', x: 5.2, y: 5.0 },
      { id: 'km_trichter', t: 'trichter', x: 7.0, y: 5.2, act: async () => CS.a2Trichter() },
      { id: 'km_ilse', t: 'kind', x: 8.6, y: 6.3, wax: true, eyesShut: true, dress: '#e8e4dc', show: () => f().a2_end !== 'B', act: async () => {
        await say('Ilse sitzt auf einem Schemel unter der Öffnung des Trichters, im Nachthemd, die Augen zu. In ihren Ohren: Wachs. Ihre Lippen bewegen sich. Sie zählt nicht mehr. Sie spricht, sehr leise, in einer Sprache, die aus Bögen und Punkten besteht.');
      } },
      { id: 'km_thorwald', t: 'npc3', look: A2.LOOK.thorwald, seed: 9, x: 10.7, y: 6.3, show: () => !f().a2_end, act: async () => CS.a2Trichter() },
      ...A2.GUEST_ORDER.map((id, i) => ({ id: 'km_' + id, t: 'schlaefer', mask: A2.GUESTS[id].mask, look: A2.GUESTS[id].look, x: SEATS[i][0], y: SEATS[i][1],
        sync: o => { o.woken = !!(f().a2_woke && f().a2_woke[i]); o.empty = !!f().a2_namesDone && !!f().a2_end; },
        act: async () => {
          if (f().a2_namesDone) { await say(A2.GUESTS[id].name + ' sitzt zusammengesunken auf dem Stuhl, die Maske im Schoß, und weint.'); return; }
          await say('Eine Gestalt mit ' + A2.GUESTS[id].animal + 'enmaske, auf einem hochlehnigen Stuhl, die Hände auf den Knien. Sie atmet sehr langsam. Unter der Maske läuft ihr eine Träne über das Kinn.');
          if (f().a2_kammerIntro) await CS.a2Names();
        } })),
      { id: 'km_stuhl', t: 'schlaefer', x: 8.4, y: 8.9, empty: true, act: async () => { if (f().a2_namesDone) await CS.a2Choice(); else await say('Der achte Stuhl. Leer. Er steht so, dass man den Trichter genau vor sich hat. Auf der Sitzfläche liegt ein Pfropfen Wachs. Für dich.'); } },
      { id: 'km_rad', t: 'flutrad', x: 15.2, y: 3, oy: -12, sync: o => { o.open = f().a2_end === 'A'; }, act: async () => { if (f().a2_namesDone) await CS.a2Choice(); else await say('Ein großes Eisenrad an einem Rohr, rot gestrichen. Darunter: ELBE. Die Kammer liegt unter dem Wasserspiegel. Das Rad hält den Fluss draußen.'); } },
      { id: 'km_walze', t: 'spot', x: 8.0, y: 5.6, layer: 'floor', show: () => !(f().a2_walzen || []).includes('w10'), act: async () => {
        await A2.walze('w10', 'Am Fuß des Trichters, in einer Messingschale wie auf einem Altar: eine einzelne Walze. Das Etikett ist vergilbt. »Rabenhorst, 23.12.1919, 2:50 Uhr.«');
        await voss('Meine Stimme. Achtzehn Jahre alt. Ich höre mich, und ich erinnere mich an nichts. Nur an das Zählen.');
      } },
      { t: 'kerze2', x: 3.6, y: 4.0, seed: 2 }, { t: 'kerze2', x: 14.0, y: 4.0, seed: 3 }, { t: 'kerze2', x: 2.8, y: 8.4, seed: 4 }, { t: 'kerze2', x: 14.8, y: 8.4, seed: 5 }
    ]
  }, {}));

  /* ========================================================= Horror-Funken */
  // Nach Mitternacht zählt jemand weiter: vier … acht (einmal pro Raumwechsel, höchstens fünfmal)
  A2.nightSpark = function (w) {
    const fl = f();
    if (ph() !== 2 || w.id === 'a2_kammer') return;
    const n = fl.a2_count || 5;
    if (n >= 8 || Math.random() > 0.35) return;
    fl.a2_count = n + 1;
    setTimeout(() => {
      if (RH.world !== w || !RH.a2Active()) return;
      RH.audio.sfx('whisper');
      RH.toast('Irgendwo im Haus, sehr nah an der Wand: »…' + ['', '', '', '', '', 'sechs', 'sieben', 'acht'][n + 1] + '…«');
      if (n + 1 === 8) setTimeout(() => RH.audio.sfx('hum'), 900);
    }, 1800 + Math.random() * 2500);
  };
})();
