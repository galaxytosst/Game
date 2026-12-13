/* =========================================================================
   RABENHORST – Nebenfall „Der dritte Akt“ (Kristall-Lichtspiele, Kottbusser Damm)
   Annahme: Greta gibt nach dem Prolog den Brief von Vera Lenz weiter, sobald
   mindestens ein anderer Fall abgeschlossen ist.
   Lösung (Spoiler): Kinobesitzer Leopold Damm schmirgelte die Zuleitung des
   Lampenhauses B ab und löste die Erdung. Haberland starb gegen 21:38 beim
   Nachstellen der Kohlen. Damm, früher selbst Vorführer (Schein von 1912),
   machte die Überblendungen um 21:44 und 21:56, damit niemand nach oben kam.
   Motiv: geplanter Versicherungsbrand, den Haberland melden wollte.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, TS = RH.TS;
  const CID = 'kino';
  const S = () => RH.caseState(CID);
  const f = () => RH.S.f;
  const post = () => !!(RH.S && RH.S.f.prologDone);
  const say = t => RH.say(t);
  const voss = t => RH.say(t, { who: 'Voss' });
  const clue = (id, q) => RH.clue(CID, id, q);
  const has = id => RH.hasClue(CID, id);
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);

  /* --------------------------------------------------------- Kleinkram */
  // Kreideumriss am Boden (Ebene floor)
  RH.artDef('chalk', {
    w: 30, h: 14, layer: 'floor', foot: null, hires: true, key: () => 'chalk',
    draw(c) {
      const col = 'rgba(226,222,208,0.75)';
      const pts = [[6, 14], [10, 8], [18, 6], [26, 9], [34, 7], [46, 4], [52, 6], [50, 10], [40, 12], [44, 16], [56, 18], [54, 22], [40, 20], [30, 22], [20, 24], [12, 22], [4, 20]];
      for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; G.line(c, a[0], a[1], b[0], b[1], col); }
      G.ring(c, 6, 16, 4, col);
    }
  });
  // Schrägpult der Kabine mit dem Vorführbuch; o.thermos
  RH.artDef('logdesk', {
    w: 24, h: 26, foot: [1, 14, 22, 12], hires: true, key: o => 'logdesk' + (o.thermos ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 24, 50, 22, 3, 0.4);
      R(c, 4, 26, 4, 24, '#2a2a30'); R(c, 40, 26, 4, 24, '#2a2a30'); R(c, 2, 46, 44, 3, '#1a1a1e');
      // Pultplatte (schräg)
      for (let y = 0; y < 14; y++) G.hl(c, 0 + Math.floor(y / 4), 12 + y, 48 - Math.floor(y / 4) * 2, y < 2 ? '#7a4d2e' : '#5c3923');
      // Buch
      R(c, 8, 12, 30, 12, '#e8e0cc'); G.vl(c, 23, 12, 12, '#a89a78');
      for (let y = 14; y < 23; y += 2) { G.hl(c, 10, y, 11, '#8a8070'); G.hl(c, 25, y, 9 - (y % 4), '#8a8070'); }
      R(c, 7, 23, 32, 2, '#2a3a5a');
      if (o.thermos) { R(c, 38, 0, 7, 14, '#3a5a4a'); G.hl(c, 38, 0, 7, '#5a8a6a'); R(c, 39, -2, 5, 3, '#8a8a92'); G.vl(c, 39, 2, 10, '#6a9a7a'); }
    }
  });
  // Feuersicherer Filmschrank (Stahl); o.open
  RH.artDef('filmcab', {
    w: 20, h: 32, foot: [0, 20, 20, 12], hires: true, key: o => 'filmcab' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 20, 62, 18, 3, 0.45);
      R(c, 0, 2, 40, 60, '#3a4038'); G.hl(c, 0, 2, 40, '#5a6458'); G.vl(c, 39, 2, 60, '#1a1e18');
      if (o.open) {
        R(c, 3, 6, 34, 52, '#121412');
        for (let s = 0; s < 4; s++) { R(c, 3, 18 + s * 12, 34, 2, '#3a4038'); }
        for (let i = 0; i < 3; i++) { G.ellipse(c, 10 + i * 9, 15, 4, 2, '#5a5a62'); R(c, 6 + i * 9, 13, 8, 3, '#6a6a72'); R(c, 8 + i * 9, 14, 4, 1, '#c83a2a'); }
        R(c, -12, 6, 14, 52, '#4a5048');
      } else {
        R(c, 3, 6, 34, 52, '#4a5048'); G.vl(c, 20, 6, 52, '#2a2e28');
        R(c, 16, 28, 2, 8, '#a8a8a0'); R(c, 22, 28, 2, 8, '#a8a8a0');
        R(c, 6, 10, 28, 9, '#c83a2a'); F.draw(c, 'FILM', 20, 11, '#f0e4c0', { align: 'center' });
      }
    }
  });
  // Blechdose für Kartenabrisse auf einem Ständer
  RH.artDef('stubbox', {
    w: 10, h: 22, foot: [2, 18, 6, 4], hires: true, key: () => 'stubbox',
    draw(c) {
      G.shadow(c, 10, 42, 7, 2, 0.4);
      R(c, 9, 14, 2, 26, '#a8812e'); R(c, 4, 40, 12, 3, '#7a5a1c');
      R(c, 2, 4, 16, 12, '#5a1a20'); G.hl(c, 2, 4, 16, '#8a2a30'); R(c, 6, 4, 8, 2, '#1a0a0e');
      for (let i = 0; i < 3; i++) R(c, 7 + i * 2, 1 + i, 3, 4, i % 2 ? '#d8c890' : '#e8dca8');
    }
  });

  /* =============================================================== Personen */
  const LOOK = {
    vera: { skin: '#e8c4a4', hair: '#2a1a14', hs: 'bob', coat: '#3a2a4a', skirt: '#3a2a4a', shirt: '#d8d4c8', black: true, lips: true, bg: '#1c1820', prop: 'handkerchief' },
    fritz: { skin: '#e8c0a0', hair: '#8a5a2a', hs: 'side', coat: '#5a1a20', coat2: '#6a2228', legs: '#1a1a1e', buttons: '#d4ab48', hat: 'cap', hatC: '#5a1a20', prop: 'flash', lapel: false, shirt: '#e8e4dc' },
    damm: { skin: '#e0b090', hair: '#6a6a70', hs: 'side', beard: 'mu', glasses: true, coat: '#3a3a40', legs: '#2a2a30', shirt: '#e8e4dc', tie: '#6a1a20', buttons: '#a8812e', prop: 'cig', old: true, belt: false }
  };

  const sp = RH.defCase({
    id: CID, title: 'Der dritte Akt',
    when: () => '30. Januar 1932',
    entry: ['kn_foyer', 6.5, 5.8, 3],
    exitPrompt: 'Die Glastür zum Kottbusser Damm. Draußen hängt das Schild: „Heute keine Vorstellung.“',
    unlock: () => { S().offered = true; },
    summary: s => 'Max Haberland, 41, Filmvorführer der Kristall-Lichtspiele am Kottbusser Damm. Am Freitag, dem 29. Januar, um 22:10 Uhr tot in der Vorführkabine gefunden, vor Projektor B, die Hand verbrannt. Stromschlag aus dem Lampenhaus.\n\nDie Polizei sagt: ein altes, durchgescheuertes Kabel. Unfall.\n\nSeine Verlobte Vera Lenz sagt: Max hat in zwanzig Jahren keinen Fehler gemacht.\n\nDer Hauptfilm, „Das Haus am Kanal“, lief in sechs Akten, also sechs Filmrollen, von 21 Uhr bis zum Ende. Ohne Unterbrechung.\n\n{Zu klären:} Wer? Wie? Und warum?',
    people: {
      vera: { name: 'Vera Lenz', role: 'Kassiererin, Haberlands Verlobte, deine Klientin', look: LOOK.vera,
        bio: s => '29 Jahre alt, seit sechs Jahren an der Kasse der Kristall-Lichtspiele. Seit Weihnachten mit Max Haberland verlobt. Hat der Detektei geschrieben.',
        meet: 'Hinter der Glasscheibe der Kasse sitzt eine Frau in Schwarz und zählt Wechselgeld, das niemand braucht. »Herr Voss. Danke, dass Sie gekommen sind. Ich wusste nicht, wem ich sonst schreiben soll.«',
        greet: '»Herr Voss?«',
        topics: [
          { id: 'abend', label: 'Erzählen Sie von Freitagabend.', run: async s => {
            await s('»Ich habe um halb neun die Kasse aufgemacht, wie immer. Max kam um Viertel vor neun herunter. Wir haben uns gestritten, hier an der Scheibe. Fritz hat es gehört, jeder hat es gehört.«');
            await s('»Um neun fing die Vorstellung an. Ich saß hier, bis zur Abrechnung. Zwei Nachzügler hatte ich noch, das steht im Kassenbuch.«');
            await s('»Um sechs nach zehn kam Herr Damm herunter zur Abrechnung. Er war außer Atem. Und er hatte schwarze Finger. So wie Max, wenn er die Kohlen gewechselt hat.« Sie sieht auf ihre eigenen Hände. »Das fällt mir erst jetzt ein.«');
            clue('a_vera');
          } },
          { id: 'streit', label: 'Worüber haben Sie gestritten?', run: async s => {
            await s('»Er wollte die Hochzeit verschieben. Auf den Herbst. Er sagte, vielleicht hat er bald keine Stelle mehr.«');
            await s('»Er hatte etwas vor. Gegen Damm. Er hat gesagt: Wenn der Alte das Zeug nicht bis Freitag aus seinem Büro schafft, gehe ich zur Feuerpolizei. Er hatte schon einen Brief geschrieben.«');
            await s('»Welches Zeug, wollte er mir nicht sagen. Er sagte, es ist besser, wenn ich es nicht weiß.«');
            clue('a_vera_feuer');
          } },
          { id: 'max', label: 'Was war Max für ein Mensch?', run: async s => {
            await s('»Genau. Er hat jede Überblendung ins Buch geschrieben, mit der Minute. Er hat gesagt, ein Vorführer ist ein Uhrmacher mit Feuer in der Hand.«');
            await s('»Die Polizei sagt, er hat ein altes Kabel angefasst. Max hat jeden Montag die Kabel geprüft. Jeden Montag, Herr Voss.«');
          } }
        ],
        show: {
          b_uhr: async s => { await s('»Die ging auf die Sekunde. Er hat sie jeden Morgen nach der Normaluhr am Kottbusser Tor gestellt.« Sie sieht lange auf die Zeiger. »21:38. Da lief Akt vier. Max war ganz allein da oben.«'); },
          kassenbuch: async s => { await s('»Nummer 412 um 21:43, ein Herr mit Hut, Parkett. Nummer 413 um 21:56, eine Dame, die nach Regen roch. Fritz hat beide an der Saaltür abgerissen. Ich habe ihn dort stehen sehen, beide Male.«'); },
          meldung: async s => { await s('Sie liest den Entwurf. Ihre Lippen bewegen sich bei „neben dem Ofen“. »Das war das Zeug.« Sie gibt dir das Papier zurück, als wäre es heiß.'); },
          nitro: async s => { await s('»Nitrofilm? Im Büro? Neben dem Ofen?« Sie wird blass. »Der ganze Saal sitzt unter diesem Büro. Am Sonntag waren dreihundert Kinder in der Matinee.«'); },
          schein: async s => { await s('»Damm war Vorführer? Er hat immer gesagt, er versteht nichts von der Technik. Er hat Max ausgelacht, weil der sich die Hände schmutzig macht.«'); },
          zeiten: async s => { await s('»Um 21:44 und 21:56 hat jemand die Rollen gewechselt?« Sie rechnet nach, langsam. »Da war ich hier. Und Fritz war an der Tür.«'); },
          a_fritz_streit: async s => { await s('»Max hat Fritz aus der Kabine geworfen, ja. Wegen einer Zigarette, im Dezember. Und am nächsten Tag hat er ihm einen Mantel geschenkt, weil Fritz keinen hatte. So war Max.«'); }
        },
        shrug: '»Ich weiß nicht, was das bedeutet. Max hätte es gewusst.«',
        bye: '»Ich bleibe hier. Irgendjemand muss an der Kasse sitzen.«' },

      fritz: { name: 'Fritz Wenzel', role: 'Platzanweiser, früher Haberlands Lehrling', look: LOOK.fritz,
        bio: s => '19 Jahre alt. Bis Dezember Lehrling in der Vorführkabine, dann von Haberland hinausgeworfen und zum Platzanweiser gemacht. Kennt die Projektoren.' + (has('abrisse') ? '\n\nHat zu beiden Wechselzeiten Nachzügler an ihre Plätze gebracht.' : ''),
        meet: 'Im Mittelgang steht ein junger Mann in roter Livree und leuchtet mit einer Taschenlampe über die leeren Sitze, als suche er jemanden. »Sie sind der Detektiv? Fräulein Lenz hat gesagt, dass Sie kommen.«',
        greet: '»Herr Voss.«',
        topics: [
          { id: 'abend', label: 'Wo waren Sie während der Vorstellung?', run: async s => {
            await s('»Im Saal. An der Tür, mit der Lampe. Um halb zehn habe ich Max Kaffee hinaufgebracht, in der Thermoskanne, über die Kabinentreppe. Er hat gelacht und gesagt, ich soll die Kippe draußen lassen. Ich hatte gar keine.«');
            await s('»Dann zurück in den Saal. Zwei Nachzügler, die habe ich mit der Lampe zu ihren Plätzen gebracht. Das dauert im Dunkeln, jedes Mal zwei Minuten. Die Abrisse sind in meiner Dose, im Foyer.«');
            clue('a_fritz');
          } },
          { id: 'film', label: 'Ist Ihnen an der Vorstellung etwas aufgefallen?', run: async s => {
            await s('»Bei Akt fünf.« Er zögert. »Der Übergang war schlecht. Zwei Sekunden schwarz, und dann liefen die Startzahlen über die Leinwand, acht, sieben, sechs. Die Leute haben gelacht.«');
            await s('»Bei Akt sechs genauso. Max hat das nie passieren lassen. Nie. Ich habe gedacht, er ist betrunken. Max war nie betrunken.«');
            clue('a_fritz', true);
          } },
          { id: 'max', label: 'Haberland hat Sie aus der Kabine geworfen.', when: s => has('a_fritz_streit'), run: async s => {
            await s('»Wegen einer Zigarette. Ich hatte sie nicht mal an. Er hat gesagt, wer neben Nitrofilm raucht, der raucht einmal und nie wieder.« Er reibt sich die Augen. »Er hatte recht. Er hat mich trotzdem jeden Abend gefragt, ob ich gegessen habe.«');
          } }
        ],
        show: {
          b_strom: async s => { await s('»Der Knopf. Den fasst man alle paar Minuten an, sonst brennt die Lampe herunter.« Er schluckt. »Max hat mir eingebläut: Fass nie das Gehäuse an, wenn du die Erdung nicht geprüft hast. Er hat sie jeden Montag geprüft.«'); },
          startband: async s => { await s('»Acht Bilder versetzt. Das ist ein Anfängerfehler. Oder einer, der es zwanzig Jahre nicht gemacht hat.«'); },
          kabel: async s => { await s('Er sieht lange auf das Kabel. »Das ist nicht durchgescheuert. Max hat mir gezeigt, wie Scheuerstellen aussehen. Das hat jemand abgeschabt.«'); },
          schein: async s => { await s('»Damm? Mit Prüfung? Er hat mir gesagt, ich soll ihm nie mit Technik kommen, davon versteht er nichts.« Er lacht nicht. »Na, so was.«'); },
          zeiten: async s => { await s('»21:44 und 21:56. Da war ich unten im Saal, mit den Nachzüglern. Die Abrisse haben die Nummern, Sie können es nachsehen.«'); },
          kassenbuch: async s => { await s('»412 und 413. Ja. Den Herrn habe ich in die neunte Reihe gesetzt, die Dame in die elfte. Ich habe es auf die Abrisse geschrieben, das macht man so.«'); }
        },
        shrug: '»Davon weiß ich nichts.«',
        bye: '»Ich bleibe hier. Ohne Film ist es ruhig hier drin. Zu ruhig.«' },

      damm: { name: 'Leopold Damm', role: 'Besitzer der Kristall-Lichtspiele', look: LOOK.damm,
        bio: s => 'Etwa 55 Jahre alt. Hat das Kino 1919 gekauft und 1930 auf Tonfilm umgerüstet. Sagt, er verstehe nichts von Technik.' + (has('schein') ? '\n\nBesitzt einen Vorführerschein von 1912.' : '') + (has('raten') ? '\n\nIst mit den Raten für die Tonfilmanlage im Rückstand.' : ''),
        meet: 'Hinter dem Schreibtisch ein Herr mit Weste und Zigarre, der aufsteht, als hätte er dich erwartet. »Damm. Ich bin der Besitzer. Fräulein Lenz hat mir gesagt, dass sie einen Detektiv bezahlt. Von ihrem Lohn. Bitte, sehen Sie sich um. Ich habe nichts zu verbergen.«',
        greet: '»Noch Fragen, Herr Voss?«',
        topics: [
          { id: 'abend', label: 'Wo waren Sie während der Vorstellung?', run: async s => {
            await s('»Hier. Den ganzen Abend, über den Büchern. Ich bin Kaufmann, kein Techniker. Von den Maschinen verstehe ich so viel wie von Ihrer Pistole.«');
            await s('»Um Viertel vor zehn habe ich durch die Verbindungstür in die Kabine gesehen. Haberland stand an seiner Maschine, er hat genickt. Um sechs nach zehn bin ich hinunter zur Abrechnung, um zehn nach zehn wieder hoch. Da lag er.«');
            clue('a_damm');
          } },
          { id: 'fritz', label: 'Wer hatte etwas gegen Haberland?', run: async s => {
            await s('»Der Junge. Wenzel. Haberland hat ihn im Dezember aus der Kabine geworfen, weil er neben dem Film geraucht hat. Seitdem steht er mit der Lampe im Saal und kocht.«');
            await s('»Und er kennt die Maschinen. Ich sage nichts. Ich sage nur, was ich weiß.«');
            clue('a_fritz_streit');
          } },
          { id: 'kabel', label: 'Die Kabel in der Kabine …', run: async s => {
            await s('»Alt. Alles alt. Die Polizei hat es auch gesehen. Ich habe Haberland hundertmal gesagt, er soll neue bestellen. Er war sparsam, das muss man ihm lassen. Zu sparsam.«');
          } }
        ],
        show: {
          schein: async s => {
            await s('Er nimmt den Schein, sieht das Foto des jungen Mannes darauf an, gibt ihn zurück. »Das ist zwanzig Jahre her. Ich habe seit dem Krieg keine Maschine mehr angefasst. Man vergisst so etwas.«');
            clue('a_damm_schein');
          },
          schmirgel: async s => { await s('»Schmirgelpapier. Für die Kohlenhalter. Die oxidieren.«'); await voss('Und die Erdungsschraube von Projektor B in Ihrer Schublade?'); await s('Er raucht. Er antwortet nicht.'); },
          nitro: async s => { await s('»Die Akte kommen nächste Woche zurück an den Verleih. Der Schrank in der Kabine ist zu klein.« Er sieht nicht zum Ofen.'); },
          versicherung: async s => { await s('»Eine vernünftige Summe für ein Haus mit dreihundert Plätzen. Die Versicherung hat es geprüft.«'); await voss('Im Dezember waren es vierzigtausend.'); await s('»Im Dezember hatte ich noch nicht nachgerechnet.«'); },
          meldung: async s => { await s('Er liest. Die Zigarre geht aus, er merkt es nicht. »Den hat er nie abgeschickt.« Eine Pause. »Hat er?«'); },
          b_uhr: async s => { await s('»Uhren bleiben stehen, wann sie wollen.« Er sieht auf seine eigene, zieht sie auf, obwohl sie läuft. »Ich habe ihn um Viertel vor zehn gesehen. Das bleibt so.«'); },
          zeiten: async s => { await s('»Ich verstehe nichts von Rollen und Metern, das habe ich Ihnen gesagt.«'); },
          startband: async s => { await s('»Das war dann wohl Haberland. Müde. Er war nicht mehr der Jüngste.«'); },
          a_vera: async s => { await s('»Schwarze Finger? Tinte. Ich habe den ganzen Abend Bücher geführt.«'); },
          raten: async s => { await s('»Jedes Kino in Berlin zahlt Raten. Der Tonfilm hat uns alle ruiniert. Darum muss man ihn ja zeigen.«'); }
        },
        shrug: '»Damit kann ich Ihnen nicht helfen.«',
        bye: '»Lassen Sie die Tür offen. Ich habe es gern, wenn man sieht, dass ich nichts zu verbergen habe.«' }
    },
    clues: {
      b_strom: { t: 'Strommarke in der Handfläche', cat: 'spur', text: 'In der rechten Handfläche eine kleine, harte, grauweiße Brandstelle mit wallartigem Rand. Darin das Rautenmuster eines gerändelten Knopfes. Eine Strommarke: Hier trat der Strom ein, als er den Drehknopf am Lampenhaus anfasste.' },
      b_austritt: { t: 'Austrittsmarke am Fuß', cat: 'spur', text: 'Am rechten Fußballen eine zweite, kleinere Marke, die Nagelköpfe der Schuhsohle sind verschmort. Hier trat der Strom aus, ins Eisenblech des Bodens. Das ganze Gehäuse stand unter Strom; er hat keinen losen Draht angefasst.' },
      b_uhr: { t: 'Taschenuhr: stehen geblieben um 21:38', cat: 'spur', text: 'In der Westentasche Haberlands Taschenuhr. Das Glas ist beim Sturz auf das Eisenblech zersprungen, die Zeiger stehen auf 21:38. Vermerk Dr. Kampe: „Stehengebliebene Uhren mit Vorsicht bewerten.“ Damm will ihn um 21:45 lebend gesehen haben.' },
      a_vera: { t: 'Vera: Damm um 22:06, außer Atem', cat: 'aussage', text: 'Vera saß von 20:30 bis zur Abrechnung an der Kasse. Um 20:45 stritt sie mit Max (Fritz hat es gehört). Zwei Nachzügler, beide im Kassenbuch. Um 22:06 kam Damm zur Abrechnung herunter, außer Atem, mit schwarzen Fingern, „wie Max, wenn er die Kohlen gewechselt hat“.' },
      a_vera_feuer: { t: 'Vera: Max wollte zur Feuerpolizei', cat: 'aussage', text: 'Max wollte die Hochzeit verschieben, weil er bald ohne Stelle sein könnte. Er hatte gesagt: Wenn Damm „das Zeug“ nicht bis Freitag aus seinem Büro schafft, gehe er zur Feuerpolizei. Er hatte schon einen Brief geschrieben.' },
      a_fritz: { t: 'Fritz: Kaffee um 21:30, Startzahlen ab Akt 5', cat: 'aussage', text: 'Fritz brachte Max um 21:30 Kaffee in die Kabine; Max war wohlauf. Danach war Fritz im Saal und brachte zwei Nachzügler mit der Lampe zu ihren Plätzen, jeweils etwa zwei Minuten.\n\nBei Akt 5 und Akt 6 waren die Übergänge schlecht: zwei Sekunden schwarz, dann liefen die Startzahlen über die Leinwand. „Max hat das nie passieren lassen.“' },
      a_fritz_streit: { t: 'Damm: Fritz und der Rauswurf', cat: 'aussage', text: 'Laut Damm hat Haberland Fritz im Dezember aus der Kabine geworfen, weil er neben dem Nitrofilm geraucht hat. Fritz kennt die Maschinen.' },
      a_damm: { t: 'Damm: „Um Viertel vor zehn hat er genickt“', cat: 'aussage', text: 'Damm sagt: Er war den ganzen Abend im Büro über den Büchern und versteht nichts von den Maschinen. Um 21:45 habe er durch die Verbindungstür Haberland an seiner Maschine gesehen, er habe genickt. Um 22:06 Abrechnung unten, um 22:10 habe er Haberland gefunden.' },
      a_damm_schein: { t: 'Damm: „zwanzig Jahre her“', cat: 'aussage', text: 'Mit dem Vorführerschein konfrontiert, sagt Damm, er habe seit dem Krieg keine Maschine mehr angefasst. „Man vergisst so etwas.“' },
      lampenhaus: { t: 'Lampenhaus B: Brandmal am Drehknopf', cat: 'spur', text: 'Am Lampenhaus von Projektor B, am Drehknopf, mit dem man die Kohlenstifte nachstellt, ein dunkles Brandmal mit Hautresten. Davor der Kreideumriss. Haberland hat den Knopf angefasst, wie alle paar Minuten während eines Aktes.' },
      kabel: { t: 'Zuleitung: abgeschabt, Erdung fehlt', cat: 'spur', text: 'Die Zuleitung des Lampenhauses B ist dort, wo sie ins Gehäuse führt, blank. Nicht durchgescheuert: gleichmäßig abgeschabt, feine parallele Riefen wie von Schmirgelpapier. Die Erdungsschraube am Gehäuse fehlt; sie liegt auch nicht am Boden. So stand das ganze Gehäuse unter Strom.' },
      startband: { t: 'Akt 5 und 6: Startband versetzt', cat: 'spur', text: 'Auf Projektor A liegt noch Akt 5, auf der Aufwickelspule. Das Startband ist um acht Bilder versetzt eingelegt, bei Akt 6 im Umrolltisch ebenso. Bei Akt 1 bis 4 sitzt der Startpunkt auf das Bild genau. Wer Akt 5 und 6 eingelegt hat, hat es gekonnt, aber lange nicht gemacht.' },
      filmschrank: { t: 'Der Filmschrank: halb leer', cat: 'spur', text: 'Der feuersichere Filmschrank in der Kabine enthält nur die sechs Akte von Freitag. Laut der Liste innen an der Tür sollten hier zwölf weitere Akte lagern, zurück an den Verleih im Februar. Wo sind sie?' },
      tuer: { t: 'Die Verbindungstür Büro – Kabine', cat: 'spur', text: 'Zwischen Damms Büro und der Kabine eine Tür, „immer verschlossen“, sagt Damm. Der Schlüssel steckt auf der Büroseite. Die Angeln sind frisch geölt; die Tür geht lautlos. Vom Foyer aus sieht niemand, wer hier durchgeht.' },
      platz: { t: 'Damms Stammplatz', cat: 'spur', text: 'In der siebten Reihe, am dritten Platz, ein Messingschild: „Saal 1 · Reihe 7 · Platz 3 · Stammplatz L. Damm“.' },
      abrisse: { t: 'Fritz’ Abrisse: 412 und 413', cat: 'spur', text: 'In der Blechdose an der Saaltür die Kartenabrisse vom Freitag. Die letzten beiden: Nr. 412, mit Bleistift „R 9“, und Nr. 413, „R 11“. Fritz hat die Nachzügler selbst zu ihren Plätzen gebracht.' },
      schmirgel: { t: 'Schmirgelpapier und eine Schraube', cat: 'spur', text: 'In der linken Schublade von Damms Schreibtisch: ein Bogen Schmirgelpapier, an einer Stelle schwarz von Gummi, mit grünen Kupferkrümeln. Darunter eine Messingschraube mit Kabelschuh: die fehlende Erdungsschraube von Projektor B.' },
      nitro: { t: 'Zwölf Akte Nitrofilm neben dem Ofen', cat: 'spur', text: 'In Damms Büro, keinen Meter vom Kanonenofen entfernt, zwölf Dosen Nitrofilm mit roten Etiketten: „Feuergefährlich“. Ein Funke, und das Haus brennt in Minuten. Darunter liegt der Saal.' },
      vorfuehrbuch: { t: 'Das Vorführbuch', cat: 'dok', text: 'Haberlands Vorführbuch, Freitag, 29. Januar, „Das Haus am Kanal“, 6 Akte. Oben die Notiz: „bei 24 Bildern: 300 m = 11 Min.“\n\nAkt 1 (300 m), A, 21:00, MH\nAkt 2 (300 m), B, 21:11, MH\nAkt 3 (300 m), A, 21:22, MH\nAkt 4 (300 m), B, 21:33, MH\nAkt 5 (330 m), A, –\nAkt 6 (220 m), B, –\n\nDanach keine Einträge mehr.' },
      zeiten: { t: 'Die Wechselzeiten: 21:44 · 21:56 · 22:04', cat: 'dok', text: 'Nachgerechnet aus Vorführbuch und Rollenlängen: Akt 5 begann um 21:44, Akt 6 um 21:56, der Film endete um 22:04.\n\nDer Film lief ohne Unterbrechung durch. Also hat zu diesen Zeiten jemand an den Projektoren gestanden. Haberland hat die Wechsel nicht mehr eingetragen. Wer konnte das, und wer war frei?' },
      kassenbuch: { t: 'Das Kassenbuch: 21:43 und 21:56', cat: 'dok', text: 'Kassenbuch, Freitag, 29. Januar, 21 Uhr: 214 Karten bis 21:05 (Nr. 198 bis 411). Nachzügler: Nr. 412 um 21:43, Parkett. Nr. 413 um 21:56, Parkett. Abrechnung 22:06, gezeichnet V. Lenz und L. Damm.' },
      schein: { t: 'Damms Vorführerschein von 1912', cat: 'dok', text: 'Im Tresor: „Befähigungsnachweis für Filmvorführer, Polizeipräsidium Berlin, 1912. Leopold Damm, geb. 1877.“ Ein Foto eines jungen Mannes mit Schnurrbart und schwarzen Fingern.' },
      versicherung: { t: 'Feuerversicherung: 95 000 Mark', cat: 'dok', text: 'Ebenfalls im Tresor: der Nachtrag zur Feuerversicherung der Kristall-Lichtspiele, datiert 4. Januar 1932. Versicherungssumme erhöht von 40 000 auf 95 000 Reichsmark. Gebäude, Inventar, Tonfilmanlage.' },
      raten: { t: 'Mahnung: Raten für die Tonfilmanlage', cat: 'dok', text: 'Auf Damms Schreibtisch: Ratenvertrag über eine Tonfilmanlage, 14 000 RM, 600 RM im Monat. Dazu eine Mahnung vom 20. Januar: drei Raten im Rückstand, Pfändung angedroht.' },
      meldung: { t: 'Haberlands Brief an die Feuerpolizei', cat: 'dok', text: 'In der Manteltasche, Entwurf:\n\n»An die Feuerpolizei, Brandinspektion Kreuzberg. In den Kristall-Lichtspielen, Kottbusser Damm, lagert der Besitzer L. Damm seit Januar zwölf Akte Nitrofilm außerhalb des feuersicheren Filmschranks, in seinem Büro, neben dem Ofen, über dem Saal. Auf meine Aufforderung hat er sie nicht entfernt. Ich bitte um Besichtigung.\nM. Haberland, geprüfter Vorführer, 27. Januar 1932«\n\nNicht abgeschickt.' }
    },
    autopsy: {
      name: 'Max Haberland', tod: 'Tod vor 22:10 Uhr. Stromschlag. Laut Revier: Kabel schadhaft, Unfall.',
      head: 'Max Haberland, 41, Filmvorführer. Gefunden 22:10 Uhr in der Vorführkabine, vor Projektor B. Leichenschau 22:50 Uhr, Dr. Kampe, Polizeiarzt. Todesursache: Stromschlag. Vermerk des Reviers: „Kabel schadhaft, Unfall.“',
      scene: (c, x, y, w, h, S) => {
        R(c, x, y, w, h, S[3]);
        for (let j = 0; j < h; j += 26) for (let i = 0; i < w; i += 40) { G.frame(c, x + i, y + j, 40, 26, S[2]); for (const [a, b] of [[3, 3], [36, 3], [3, 22], [36, 22]]) G.px(c, x + i + a, y + j + b, S[5]); }
        R(c, x + 50, y, 56, 12, S[0]); R(c, x + 58, y + 12, 8, 6, S[1]); R(c, x + 90, y + 12, 8, 6, S[1]); R(c, x + 20, y, 30, 10, S[1]); G.hl(c, x + 20, y + 9, 30, S[4]);
        for (let i = 0; i < 70; i++) G.px(c, x + 20 - Math.floor(i / 3), y + 10 + i, S[0]);
        RH.drawCorpse(c, x + 36, y + 60, { coat: 2, legs: 1, hair: 1, armUp: true });
        R(c, x + 120, y + 84, 22, 14, S[1]); G.ellipse(c, x + 131, y + 84, 11, 3, S[2]);
        c.globalAlpha = 0.85; G.ellipse(c, x + 140, y + 30, 6, 6, S[6]); c.globalAlpha = 1; G.ring(c, x + 140, y + 30, 6, S[4]);
      },
      finds: [
        { x: 84, y: 20, label: 'Rechte Handfläche', clue: 'b_strom', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[2]); G.ellipse(c, x + 88, y + 50, 46, 30, S[6]);
          for (let f = 0; f < 4; f++) R(c, x + 50 + f * 20, y, 15, 28, S[6]);
          G.circle(c, x + 92, y + 50, 10, S[7]); G.circle(c, x + 92, y + 50, 7, S[3]); G.ring(c, x + 92, y + 50, 10, S[4]);
          for (let k = -6; k <= 6; k += 3) { G.line(c, x + 86 + k, y + 44, x + 92 + k, y + 56, S[1]); G.line(c, x + 98 + k, y + 44, x + 92 + k, y + 56, S[1]); }
          G.line(c, x + 50, y + 60, x + 130, y + 66, S[4]); G.line(c, x + 56, y + 40, x + 74, y + 72, S[4]);
        } },
        { x: 138, y: 54, label: 'Rechte Schuhsohle', clue: 'b_austritt', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[4]);
          G.ellipse(c, x + 64, y + 42, 50, 28, S[1]); R(c, x + 100, y + 26, 54, 32, S[1]); G.ellipse(c, x + 154, y + 42, 10, 16, S[1]);
          for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, nx = x + 64 + Math.round(Math.cos(a) * 40), ny = y + 42 + Math.round(Math.sin(a) * 20); if (i % 5 === 2) { G.circle(c, nx, ny, 3, S[7]); G.px(c, nx + 2, ny - 3, S[6]); } else G.circle(c, nx, ny, 2, S[5]); }
          for (let i = 0; i < 4; i++) G.circle(c, x + 112 + i * 10, y + 42, 2, S[5]);
          G.circle(c, x + 60, y + 38, 5, S[6]); G.ring(c, x + 60, y + 38, 7, S[3]);
        } },
        { x: 70, y: 58, label: 'Taschenuhr', clue: 'b_uhr', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[1]); for (let i = 0; i < 12; i++) G.vl(c, x + i * 16, y, h, S[2]);
          const cx = x + 88, cy = y + 44;
          G.circle(c, cx, cy, 32, S[5]); G.circle(c, cx, cy, 28, S[7]); G.ring(c, cx, cy, 28, S[4]); R(c, cx - 4, cy - 40, 8, 8, S[5]);
          for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.px(c, cx + Math.round(Math.sin(a) * 24), cy - Math.round(Math.cos(a) * 24), S[1]); }
          const am = 38 / 60 * Math.PI * 2, ah = (9 + 38 / 60) / 12 * Math.PI * 2;
          G.line(c, cx, cy, cx + Math.round(Math.sin(ah) * 14), cy - Math.round(Math.cos(ah) * 14), S[0]);
          G.line(c, cx, cy, cx + Math.round(Math.sin(am) * 22), cy - Math.round(Math.cos(am) * 22), S[0]);
          G.line(c, cx - 20, cy - 14, cx + 6, cy + 4, S[6]); G.line(c, cx + 6, cy + 4, cx + 22, cy - 8, S[6]); G.line(c, cx + 6, cy + 4, cx + 2, cy + 24, S[6]);
          G.line(c, cx + 30, cy - 4, x + 170, y + 10, S[4]);
        } }
      ]
    },
    questions: [
      { q: 'Wer hat Max Haberland getötet?', ans: 'damm', ev: ['zeiten', 'schein', 'startband', 'tuer', 'a_damm_schein', 'b_uhr'],
        opts: [{ id: 'damm', label: 'Leopold Damm, der Besitzer' }, { id: 'vera', label: 'Vera Lenz, die Kassiererin' }, { id: 'fritz', label: 'Fritz Wenzel, der Platzanweiser' }, { id: 'unfall', label: 'Niemand. Ein altes Kabel.' }] },
      { q: 'Wie wurde er getötet?', ans: 'strom', ev: ['kabel', 'schmirgel', 'lampenhaus', 'b_strom', 'b_austritt'],
        opts: [{ id: 'strom', label: 'Kabel abgeschabt, Erdung gelöst: Strom im Lampenhaus' }, { id: 'gift', label: 'Gift im Kaffee aus der Thermoskanne' }, { id: 'schlag', label: 'Ein Schlag mit einer Filmdose' }, { id: 'selbst', label: 'Er hat mit nassen Händen ans Gehäuse gefasst' }] },
      { q: 'Warum?', ans: 'feuer', ev: ['meldung', 'versicherung', 'nitro', 'a_vera_feuer'],
        opts: [{ id: 'feuer', label: 'Er wollte den geplanten Versicherungsbrand melden' }, { id: 'eifersucht', label: 'Eifersucht: die Verlobung' }, { id: 'rache', label: 'Rache für den Rauswurf aus der Kabine' }, { id: 'lohn', label: 'Streit um Lohn und Überstunden' }] }
    ],
    goals: s => [
      { title: 'Mit allen im Kino sprechen', when: s => !(s.met.vera && s.met.fritz && s.met.damm), tiers: ['Vera sitzt an der Kasse im Foyer, Fritz ist im Saal, Damm in seinem Büro oben. Die Treppe zum Büro geht vom Foyer ab, die Kabine hat ihre eigene Treppe.'] },
      { title: 'Die Vorführkabine untersuchen', when: s => !(has('lampenhaus') && has('kabel') && has('vorfuehrbuch')), tiers: ['Projektor B, an dem Haberland lag. Das Kabel am Boden. Das Vorführbuch auf dem Pult.', 'Sieh dir auch Projektor A an: Dort liegt noch Akt 5.'] },
      { title: 'Die Rollen nachrechnen', when: s => has('vorfuehrbuch') && !has('zeiten'), tiers: ['Im Vorführbuch stehen die Wechsel bis 21:33. Jeder Akt hat eine Länge in Metern, und oben steht, wie lange 300 Meter laufen.', '300 m sind 11 Minuten, also etwa eine Minute für 27 m. 330 m sind 12 Minuten, 220 m sind 8 Minuten.', 'Akt 5 um 21:44, Akt 6 um 21:56, Ende um 22:04.'] },
      { title: 'Wer war zu den Wechselzeiten wo?', when: s => has('zeiten') && !(has('kassenbuch') && has('abrisse')), tiers: ['Die Kasse führt ein Kassenbuch mit Uhrzeiten. Der Platzanweiser sammelt die Abrisse in einer Dose an der Saaltür.'] },
      { title: 'Den Tresor öffnen', when: s => !has('schein'), tiers: ['Der Tresor in Damms Büro hat ein Zahlenschloss mit drei Ziffern. Auf dem Schreibtisch liegt ein Zettel dazu.', 'Damm hat einen Stammplatz im Saal. Ein Messingschild in der siebten Reihe.', 'Saal 1, Reihe 7, Platz 3: 173.'] },
      { title: 'Den Lösungsbogen ausfüllen', when: s => s.order.length >= 10, tiers: ['An der Glastür im Foyer. Wann ist Haberland gestorben, und wer hat danach die Rollen gewechselt? Wer konnte das, und wer war gerade nirgends zu sehen?'] }
    ],
    intro: async st => {
      await RH.CS.caption(['Kristall-Lichtspiele', 'Kottbusser Damm, 30. Januar, 18 Uhr'], 3.0);
      await say('Über dem Eingang hängen noch die Buchstaben vom Freitag: DAS HAUS AM KANAL. Darunter, mit Reißzwecken, ein Pappschild: „Heute keine Vorstellung.“ Im Foyer riecht es nach Bohnerwachs und kaltem Zigarrenrauch.');
      RH.world.player.dir = 2;
      await RH.caseTalk(CID, 'vera');
      RH.toast('Fallakte: {[J]} · Lösungsbogen: an der Glastür');
    },
    resolve: async (out, st) => {
      const w = RH.world, d = RH.caseSay(CID, 'damm'), v = RH.caseSay(CID, 'vera'), fz = RH.caseSay(CID, 'fritz');
      await RH.fade(1, 0.5); w.load('kn_buero', 6 * TS, 6 * TS, 0); await RH.fade(0, 0.5);
      if (out.res === 'solved') {
        await voss('Haberland ist um 21:38 gestorben, Herr Damm. An Ihrem Lampenhaus, mit Ihrer Erdungsschraube in der Schublade. Und dann hat jemand den Film weiterlaufen lassen, damit keiner nach oben kommt. Zwei Überblendungen, acht Bilder daneben. Jemand, der es konnte, aber zwanzig Jahre nicht gemacht hat.');
        await voss('Fräulein Lenz saß an der Kasse. Fritz war mit der Lampe im Saal. Sie waren hier oben. Mit einer Tür, die lautlos aufgeht.');
        await d('Er legt die Zigarre in den Aschenbecher, sorgfältig, damit keine Asche auf die Bücher fällt.');
        await d('»Wissen Sie, was das Komische ist? Ich hatte Angst, dass ich es nicht mehr kann. Und dann standen meine Hände ganz von allein richtig. Zwanzig Jahre.« Er sieht auf seine Finger. »Nur die Startbänder. Max hätte gelacht.«');
        await v('Vera steht in der Tür. Sie hat alles gehört. Sie sagt nichts. Sie geht zum Ofen, nimmt die erste Dose Nitrofilm und trägt sie hinaus. Dann die zweite.');
      } else if (out.res === 'weak') {
        await voss('Sie waren es, Herr Damm.');
        await d('»Weil ich vor zwanzig Jahren eine Prüfung gemacht habe?« Er lächelt. »Ein Kabel, das jeder abschaben konnte. Eine Schraube, die jeder in meine Schublade legen konnte. Mein Anwalt wird sich amüsieren.«');
        await say('Die Schupos führen ihn hinaus. Er nimmt seinen Hut vom Haken, als ginge er zum Mittagessen. Vera sieht ihm von der Kasse aus nach.');
      } else if (out.res === 'accident') {
        await voss('Es war das Kabel, Fräulein Lenz. Es tut mir leid.');
        await v('»Er hat jeden Montag die Kabel geprüft.« Sie sagt es nicht zu dir. Sie sagt es zu niemandem.');
        await d('Damm legt ihr die Hand auf die Schulter. »Nehmen Sie sich ein paar Tage frei, Fräulein Lenz. Bezahlt, selbstverständlich.«');
      } else if (out.accused === 'vera') {
        await voss('Fräulein Lenz. Er wollte die Hochzeit verschieben. Sie haben sich gestritten, vor allen Leuten.');
        await v('Sie sieht dich an, lange. »Ich habe Sie bezahlt«, sagt sie. »Mit dem Geld für die Ringe.«');
        await d('Damm hält ihr die Tür auf, als die Schupos sie hinausführen. Er ist sehr höflich.');
      } else {
        await voss('Fritz Wenzel. Er hat Sie hinausgeworfen. Und Sie kennen die Maschinen.');
        await fz('»Ich war im Saal!« Seine Stimme bricht. »Ich habe die Leute zu ihren Plätzen gebracht! Fragen Sie Vera! Fragen Sie …« Er sieht zu Damm. Damm sieht aus dem Fenster.');
        await v('»Fritz hat Max geliebt«, sagt Vera leise. »Wie einen Vater.« Niemand hört auf sie.');
      }
    },
    news: (out, st) => {
      const pp = 'Vossische Zeitung', d = '1. Februar 1932';
      if (out.res === 'solved') return { paper: pp, date: d, head: 'Kinobesitzer verhaftet – Vorführer sollte einen Brand verhindern', text: 'Der Tod des Filmvorführers M. H. in den Kristall-Lichtspielen war kein Unfall. Der Besitzer des Kinos hat gestanden, das Lampenhaus unter Strom gesetzt zu haben. Der Vorführer hatte gedroht, gefährlich gelagerten Nitrofilm der Feuerpolizei zu melden. Die Versicherungssumme war kurz zuvor mehr als verdoppelt worden.' };
      if (out.res === 'weak') return { paper: pp, date: d, head: 'Kinobesitzer in Haft – Anwalt spricht von Rufmord', text: 'Im Fall des toten Vorführers vom Kottbusser Damm ist der Besitzer des Kinos festgenommen worden. Die Beweise stammen von einem Privatermittler. Der Anwalt des Beschuldigten nennt sie „eine Sammlung von Zufällen“.' };
      if (out.res === 'accident') return { paper: pp, date: d, head: 'Tod in der Vorführkabine – Kabel war veraltet', text: 'Der Filmvorführer M. H. ist in den Kristall-Lichtspielen an einem Stromschlag gestorben. Die Zuleitung des Lampenhauses war schadhaft. Die Gewerbeaufsicht mahnt die Kinobesitzer zur Prüfung ihrer Anlagen. (Zehn Zeilen, Lokales.)' };
      if (out.accused === 'vera') return { paper: pp, date: d, head: 'Kassiererin unter Mordverdacht', text: 'Die Verlobte des toten Filmvorführers vom Kottbusser Damm ist verhaftet worden. Zeugen hatten am Tatabend einen lauten Streit beobachtet. Ausgerechnet sie hatte einen Privatermittler beauftragt.' };
      return { paper: pp, date: d, head: 'Platzanweiser als Mörder verhaftet', text: 'Im Fall des toten Filmvorführers der Kristall-Lichtspiele ist der 19-jährige Platzanweiser F. W. festgenommen worden. Der Vorführer hatte ihn im Dezember entlassen. Als früherer Lehrling kannte er die Anlage.' };
    },
    follow: st => {
      const pp = 'Berliner Morgenpost', d = '20. Februar 1932';
      if (st.res === 'solved') return { paper: pp, date: d, head: 'Kristall-Lichtspiele wieder geöffnet', text: 'Unter Zwangsverwaltung hat das Kino am Kottbusser Damm wieder geöffnet. An der Kasse: Vera L., in der Kabine: F. W., „mit Prüfung, seit gestern“. Gezeigt wird „Das Haus am Kanal“. Vor dem Hauptfilm ein Foto des verstorbenen Vorführers, eine Minute lang, ohne Musik.' };
      if (st.res === 'weak') return { paper: pp, date: d, head: 'Kinobesitzer frei – Kino geschlossen', text: 'Der unter Mordverdacht verhaftete Besitzer der Kristall-Lichtspiele ist mangels Beweisen entlassen worden. Das Kino bleibt dennoch geschlossen: Die Feuerpolizei hat bei einer Besichtigung erhebliche Mängel festgestellt. Kassiererin und Platzanweiser sind ohne Stelle.' };
      if (st.res === 'accident') return { paper: pp, date: d, head: 'Großfeuer in Kreuzberger Kino', text: 'In der Nacht zum Sonntag sind die Kristall-Lichtspiele am Kottbusser Damm bis auf die Grundmauern niedergebrannt. Das Feuer brach im Büro über dem Saal aus. Der Platzanweiser F. W., der im Kino übernachtete, wurde mit schweren Verbrennungen in die Charité gebracht. Der Besitzer war versichert.' };
      if (st.accused === 'vera') return { paper: pp, date: d, head: 'Großfeuer in Kreuzberger Kino – Kassiererin weiter in Haft', text: 'Die Kristall-Lichtspiele sind in der Nacht zum Sonntag ausgebrannt. Das Feuer begann im Büro über dem Saal. Der Besitzer war versichert. Die frühere Kassiererin des Kinos sitzt weiter in Moabit, unter dem Verdacht, ihren Verlobten getötet zu haben.' };
      return { paper: pp, date: d, head: 'Mordanklage gegen Platzanweiser – Staatsanwalt fordert die Todesstrafe', text: 'Gegen den 19-jährigen F. W. ist Anklage wegen Mordes am Filmvorführer der Kristall-Lichtspiele erhoben worden. Der Staatsanwalt will die Todesstrafe beantragen. Der Angeklagte beteuert, zur Tatzeit im Saal gewesen zu sein. Die Kassiererin des Kinos hat ein Gnadengesuch vorbereitet, noch bevor ein Urteil gesprochen ist.' };
    },
    officeTopics: (who, st) => {
      if (who === 'greta') {
        const out = [];
        if (post() && !st.started && !st.done && (st.offered || (f().c_closed || 0) >= 1)) out.push({ id: 'kino_call' + (st.asked || 0), label: st.offered ? 'Der Brief aus dem Kino …' : 'Post für mich?', run: async s => {
          await s('»Ein Brief, mit der Hand geschrieben. Von einer Vera Lenz, Kassiererin in den Kristall-Lichtspielen am Kottbusser Damm. Ihr Verlobter war dort Filmvorführer. Er ist am Freitag in der Kabine gestorben, Stromschlag.«');
          await s('»Die Polizei sagt, ein altes Kabel. Sie schreibt: Max hat in zwanzig Jahren keinen Fehler gemacht.« Greta faltet den Brief zusammen. »Sie hat zwanzig Mark beigelegt. Ich habe sie nicht zurückgeschickt. Das wäre unhöflich gewesen.«');
          RH.caseState(CID).offered = true;
          const i = await RH.choose('Kristall-Lichtspiele, Kottbusser Damm. Eine Viertelstunde zu Fuß.', ['Ich gehe hin.', 'Später.'], { who: 'Voss', cancel: false });
          if (i === 0) { await RH.startCase(CID); return true; }
          st.asked = (st.asked || 0) + 1;
          RH.toast('Neuer Fall an der Pinnwand: {Der dritte Akt}');
        } });
        if (st.done) out.push({ id: 'kino_after', label: 'Die Kristall-Lichtspiele …', run: async s => {
          const later = RH.caseFollowDue(CID);
          const t = !later ? {
            solved: '»Fräulein Lenz hat angerufen. Sie wollte sich bedanken. Dann hat sie eine Weile nichts gesagt, und dann hat sie aufgelegt.«',
            weak: '»Damms Anwalt hat angerufen. Er wollte wissen, ob die Detektei versichert ist.« Sie zieht eine Augenbraue hoch. »Ich habe gesagt, wir sind gegen Feuer versichert.«',
            accident: '»Fräulein Lenz hat ihre zwanzig Mark nicht zurückverlangt.« Sie sieht dich nicht an. »Ich hätte es gern gehabt, wenn sie es getan hätte.«',
            wrong: st.accused === 'vera' ? '»Fräulein Lenz sitzt in Moabit. Ich habe ihr einen Kuchen geschickt.« Sie legt den Brief der Kassiererin in die Schublade, zu den erledigten Sachen. Sie schließt die Schublade nicht.' : '»Der Junge aus dem Kino. Neunzehn.« Sie sagt es ganz ruhig. »Wenn sie ihn wegen Mordes verurteilen, steht darauf die Todesstrafe, Herr Voss. Das wissen Sie besser als ich.«'
          }[st.res] : {
            solved: '»Ich war im Kino. Zum ersten Mal seit Wilhelm. Vor dem Film zeigen sie ein Foto von dem Vorführer, eine Minute lang, und es ist ganz still im Saal.« Sie räuspert sich. »Der Film war schlecht. Ich habe trotzdem geweint.«',
            weak: '»Das Kino ist zu. Die Feuerpolizei. Fräulein Lenz hat angerufen, ob wir eine Kassiererin brauchen.« Sie sieht auf ihren Tresen. »Ich habe gesagt, ich frage Sie.«',
            accident: '»Das Kino ist abgebrannt. Der Junge, der Platzanweiser, liegt in der Charité.« Sie sieht dich nicht an. »Fräulein Lenz hat gefragt, ob Sie die Zeitung gelesen haben. Ich habe gesagt, Sie lesen alles.«',
            wrong: st.accused === 'vera' ? '»Das Kino ist abgebrannt. Damm war versichert.« Sie legt die Zeitung auf den Tresen, mit der Schrift nach unten. »Fräulein Lenz sitzt in Moabit. Ich habe ihr einen Kuchen geschickt. Sie hat ihn zurückgeschickt.«' : '»Der Staatsanwalt will die Todesstrafe für den Jungen aus dem Kino.« Sie sagt es ganz ruhig. »Damm hat schon einen neuen Vorführer eingestellt. Er soll sehr tüchtig sein.«'
          }[st.res];
          await s(t);
        } });
        return out;
      }
      if (who === 'ruth' && st.done && (st.res === 'solved' || st.accused === 'fritz')) return [{ id: 'kino_ruth', label: 'Das Kino am Kottbusser Damm …', run: async s => {
        if (st.res === 'solved') await s('»Ein Kinobesitzer, der sein eigenes Haus anzünden wollte, mit dreihundert Leuten darunter. Die Vossische hat es auf Seite eins. Und Sie hatten es vorher.« Sie macht sich eine Notiz. »Ich fange an, Ihnen zuzuhören, Voss.«');
        else if (!RH.caseFollowDue(CID)) await s('»Ein Neunzehnjähriger, verhaftet wegen Mordes. Wissen Sie, was darauf steht, Voss?« Sie wartet keine Antwort ab. »Ich werde den Prozess beobachten. Ganz genau.«');
        else await s('»Ein Neunzehnjähriger, und der Staatsanwalt will die Todesstrafe.« Sie sieht dich an. »Ich war bei der Mutter. Sie sagt, ein Detektiv hat ihn verhaftet. Ich habe ihr nicht gesagt, dass ich Sie kenne.«');
      } }];
      return [];
    }
  });

  RH.caseMission('kino', CID, { title: 'Der dritte Akt', place: 'Kristall-Lichtspiele, Kottbusser Damm', kind: 'side',
    when: () => { const s = RH.S.f.c_kino; return post() && !!((s && (s.offered || s.started)) || (f().c_closed || 0) >= 1); },
    teaser: () => 'Ein Filmvorführer, tot vor seinem Projektor. Stromschlag, sagt die Polizei, ein altes Kabel. Seine Verlobte sagt: Er hat in zwanzig Jahren keinen Fehler gemacht. Der Film lief trotzdem bis zum Ende.' });

  /* ================================================================== Räume */
  const room = o => RH.caseRoom(CID, o);
  const map = RH.caseMap;

  RH.ROOMS.kn_foyer = room({
    name: 'Kristall-Lichtspiele · Foyer', camTrim: [6, 16], spawn: [6.5 * TS, 5.6 * TS],
    map: map(14, 8, 2, () => 'c', m => { m[7][6] = m[7][7] = 'c'; m[1][6] = m[2][6] = 'c'; m[1][8] = m[2][8] = 'c'; m[1][11] = m[2][11] = 'c'; }),
    floors: { c: 'kcarpet' }, wall: 'cinema', ambient: [100, 86, 92],
    exits: [
      { x: 6, y: 7, w: 2, h: 1, dir: 'down', cond: () => false, deny: () => RH.caseExit(CID) },
      { x: 6, y: 1, w: 1, h: 1, dir: 'up', to: 'kn_buero', tx: 3, ty: 3.4, tdir: 0 },
      { x: 8, y: 1, w: 1, h: 1, dir: 'up', to: 'kn_saal', tx: 1.2, ty: 5.2, tdir: 2 },
      { x: 11, y: 1, w: 1, h: 1, dir: 'up', to: 'kn_kabine', tx: 11.5, ty: 3.4, tdir: 0 }
    ],
    objs: [
      { id: 'ausgang', t: 'doormat', x: 6.05, y: 6.15, act: () => RH.caseExit(CID) },
      { id: 'kasse', t: 'counter', x: 0.9, y: 4.3, sign: 'KASSE', prio: false,
        act: async () => { await say('Die Kasse, ein Tresen mit Glasscheibe. Darauf das Kassenbuch, aufgeschlagen beim Freitag. Vera hat mit Bleistift Uhrzeiten an den Rand geschrieben, wie Max es ihr beigebracht hat.'); clue('kassenbuch'); await RH.showDoc({ title: 'Kassenbuch', text: RH.caseText(CID, 'kassenbuch') }); } },
      RH.caseNpc(CID, 'vera', 2.4, 3.4),
      { id: 'plakat1', t: 'poster', x: 1.1, y: 2, oy: -2, title: 'HAUS\nKANAL', c: '#2a3a5a',
        act: async () => say('„Das Haus am Kanal. Ein Großfilm in sechs Akten.“ Ein Haus im Nebel, eine Frau am Fenster. Auf dem Plakat steht nicht, wie es ausgeht.') },
      { id: 'plakat2', t: 'poster', x: 3.3, y: 2, oy: -2, title: 'LETZTE\nZUG', c: '#5a2a2a',
        act: async () => say('„Der letzte Zug. Ab Freitag, den 5. Februar.“ Darunter hat jemand mit Bleistift geschrieben: „Vorführung: Haberland“. Der Name ist schon durchgestrichen.') },
      { id: 'bueroture', t: 'hdoor', pass: true, x: 5.2, y: 2, label: 'BÜRO', act: async () => RH.world.go('kn_buero', 3, 3.4, 0) },
      { id: 'saaltuer', t: 'hdoor', pass: true, x: 7.9, y: 2, label: 'SAAL 1', glass: '#3a1418', act: async () => RH.world.go('kn_saal', 1.2, 5.2, 2) },
      { id: 'kabinentuer', t: 'hdoor', pass: true, x: 10.7, y: 2, label: 'KABINE', act: async () => RH.world.go('kn_kabine', 11.5, 3.4, 0) },
      { id: 'abrisse', t: 'stubbox', x: 9.95, y: 3.2,
        act: async () => { await say('Eine Blechdose an der Saaltür, voller Kartenabrisse. Die vom Freitag liegen obenauf, mit einer Klammer. Die letzten beiden haben Bleistiftnotizen.'); clue('abrisse'); } },
      { id: 'bank', t: 'hbench', x: 8.6, y: 5.3, act: async () => say('Eine Bank für Wartende, roter Samt, an den Kanten durchgewetzt. Unter der Bank eine leere Pralinenschachtel vom Freitag.') },
      { t: 'plant', x: 12.0, y: 5.0 },
      { t: 'hbulb', x: 3.6, y: 2.7, seed: 21, r: 80 },
      { t: 'hbulb', x: 9.8, y: 2.7, seed: 22, r: 78, i: 0.75 }
    ]
  });

  RH.ROOMS.kn_saal = room({
    name: 'Kristall-Lichtspiele · Saal 1', camTrim: [6, 16], spawn: [1.5 * TS, 5.6 * TS],
    map: map(16, 9, 3, () => 'c', m => { m[5][0] = m[6][0] = 'c'; }),
    floors: { c: 'kcarpet' }, wall: 'cinema', ambient: [112, 98, 108],
    exits: [{ x: 0, y: 5, w: 1, h: 2, dir: 'left', to: 'kn_foyer', tx: 8.5, ty: 3.6, tdir: 3 }],
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 6, side: 'left', solid: false },
      { id: 'leinwand', t: 'screen', x: 4.5, y: 3, oy: -2,
        act: async () => say('Die Leinwand, grau ohne Licht. Dahinter, sagt Fritz, stehen die Lautsprecher, seit 1930. Das Kinoklavier hat seitdem niemand mehr angerührt.') },
      { id: 'klavier', t: 'piano', x: 1.0, y: 4.1, act: async () => say('Das alte Kinoklavier. Der Deckel ist abgeschlossen, auf dem Notenpult liegt Staub, so dick, dass man darin schreiben könnte. Jemand hat es getan: „MAX“.') },
      { t: 'seats', x: 2.1, y: 4.7, n: 6 }, { t: 'seats', x: 9.4, y: 4.7, n: 6 },
      { id: 'reihe7', t: 'seats', x: 2.1, y: 5.7, n: 6,
        act: async () => { await say('Die siebte Reihe. Am dritten Platz ein Messingschild, frisch geputzt: „Saal 1 · Reihe 7 · Platz 3 · Stammplatz L. Damm“. Der beste Platz im Haus, genau in der Mitte des Projektionsstrahls.'); clue('platz'); } },
      { t: 'seats', x: 9.4, y: 5.7, n: 6 },
      RH.caseNpc(CID, 'fritz', 7.4, 5.9),
      { t: 'sconce', x: 12.6, y: 3, oy: -10 }, { t: 'sconce', x: 14.2, y: 3, oy: -10 },
      { t: 'hbulb', x: 4.0, y: 3.4, seed: 26, r: 96, i: 0.7 }, { t: 'hbulb', x: 11.6, y: 3.4, seed: 27, r: 96, i: 0.7 }
    ]
  });

  RH.ROOMS.kn_kabine = room({
    name: 'Kristall-Lichtspiele · Vorführkabine', camTrim: [6, 16], spawn: [11.5 * TS, 4 * TS],
    map: map(14, 8, 2, () => 's', m => { m[4][0] = m[5][0] = 's'; m[1][11] = m[2][11] = m[1][12] = m[2][12] = 's'; }),
    floors: { s: 'bstone' }, wall: 'booth', ambient: [92, 88, 96],
    exits: [
      { x: 0, y: 4, w: 1, h: 2, dir: 'left', to: 'kn_buero', tx: 10.2, ty: 5, tdir: 1 },
      { x: 11, y: 1, w: 2, h: 1, dir: 'up', to: 'kn_foyer', tx: 11.5, ty: 3.6, tdir: 3 }
    ],
    objs: [
      { id: 'verbindung', t: 'hsidedoor', x: 0.05, y: 5, side: 'left', solid: false,
        act: async () => { await say('Die Verbindungstür zu Damms Büro. Von hier aus ohne Klinke, nur ein Schlüsselloch.'); RH.world.go('kn_buero', 10.2, 5, 1); } },
      { id: 'fenster_a', t: 'portwin', x: 2.4, y: 2, oy: -10 }, { id: 'fenster_b', t: 'portwin', x: 6.0, y: 2, oy: -10 },
      { id: 'projektor_a', t: 'projector', x: 1.2, y: 4.6, label: 'A', reel: false, reel2: true,
        act: async () => { await say('Projektor A. Auf der unteren Spule liegt noch Akt 5, aufgewickelt, wie er am Freitag durchgelaufen ist. Am Anfang des Films das Startband mit den Zählzahlen.'); await say('Der Startpunkt ist um acht Bilder versetzt eingelegt. Deshalb liefen die Zahlen über die Leinwand. Im Umrolltisch liegt Akt 6: derselbe Fehler. Bei Akt 1 bis 4 im Regal sitzt alles auf das Bild genau.'); clue('startband'); } },
      { id: 'projektor_b', t: 'projector', x: 4.7, y: 4.6, label: 'B', reel: false, cable: true,
        act: async () => { await say('Projektor B. Hier hat Haberland gelegen. Am Lampenhaus der Drehknopf, mit dem man während des Laufs die Kohlenstifte nachstellt, alle paar Minuten. Auf dem Knopf ein dunkles Brandmal. Haut.'); clue('lampenhaus'); } },
      { id: 'umriss', t: 'chalk', x: 6.0, y: 5.45, act: async () => say('Der Kreideumriss der Polizei. Der rechte Arm ausgestreckt, zum Lampenhaus hin. Die Kreide ist schon verwischt; jemand ist hindurchgegangen.') },
      { id: 'kabel', t: 'cable', x: 2.6, y: 5.55, bad: true,
        act: async () => { await say('Die Zuleitung des Lampenhauses B. Dort, wo sie ins Gehäuse führt, ist sie blank. Du fährst mit dem Daumen darüber: feine, parallele Riefen, gleichmäßig. So scheuert kein Kabel durch. So schmirgelt man.'); await say('Und an der Erdungsklemme des Gehäuses fehlt die Schraube. Sie liegt nicht am Boden. Ohne Erdung steht das ganze Lampenhaus unter Strom.'); clue('kabel'); } },
      { id: 'mantel', t: 'coatrack', x: 7.1, y: 3.7,
        act: async () => { await say('Haberlands Mantel hängt noch am Haken. In der Innentasche ein gefalteter Bogen, mit Bleistift, mehrmals verbessert.'); clue('meldung'); await RH.showDoc({ title: 'Entwurf, in Haberlands Mantel', text: RH.caseText(CID, 'meldung') }); } },
      { id: 'regal', t: 'reelrack', x: 8.1, y: 2, oy: -8, act: async () => say('Das Regal mit den Filmdosen. Auf jeder Dose ein Etikett mit Akt und Länge in Metern: „Haus am Kanal, Akt 1, 300 m“, und so weiter. Akt 5: 330 m. Akt 6: 220 m.') },
      { id: 'umroller', t: 'rewind', x: 8.1, y: 4.6, act: async () => say('Der Umrolltisch mit der Kurbel. Darauf Akt 6, nicht zurückgespult. Wer ihn zuletzt eingelegt hat, hat sich nicht mehr die Mühe gemacht.') },
      { id: 'filmschrank', t: 'filmcab', x: 9.9, y: 4.0, sync: o => { o.open = has('filmschrank'); },
        act: async () => { await say('Der feuersichere Filmschrank. Stahl, doppelwandig, Vorschrift. Darin nur die sechs Akte von Freitag. Innen an der Tür eine Liste in Haberlands Schrift: zwölf weitere Akte, „zurück an den Verleih, Februar“. Die Fächer dafür sind leer.'); clue('filmschrank'); RH.world.syncObjs(); } },
      { id: 'pult', t: 'logdesk', x: 11.1, y: 5.9, thermos: true,
        act: async () => {
          if (!has('vorfuehrbuch')) { await say('Auf dem Pult das Vorführbuch und eine Thermoskanne, halb voll, kalter Kaffee. Haberland hat jede Überblendung eingetragen, mit der Minute.'); clue('vorfuehrbuch'); }
          await RH.showDoc({ title: 'Vorführbuch', text: RH.caseText(CID, 'vorfuehrbuch') });
          if (!has('zeiten')) {
            await say('Die Einträge enden um 21:33. Der Film lief bis zum Ende. Wann müssen die letzten Wechsel gewesen sein?');
            const ok = await RH.puzzle('reels');
            if (ok) { clue('zeiten'); await voss('Um 21:44 und 21:56 hat jemand hier gestanden und die Rollen gewechselt. Haberland hat es nicht mehr eingetragen.'); }
          }
        } },
      { id: 'kabinentreppe', t: 'hdoor', pass: true, x: 11.0, y: 2, label: 'TREPPE', act: async () => RH.world.go('kn_foyer', 11.5, 3.6, 3) },
      { t: 'hbulb', x: 4.2, y: 2.6, seed: 23, r: 76, i: 0.8 }, { t: 'hbulb', x: 9.4, y: 2.6, seed: 25, r: 66, i: 0.6 }
    ]
  });

  RH.ROOMS.kn_buero = room({
    name: 'Kristall-Lichtspiele · Büro', camTrim: [6, 16], spawn: [3 * TS, 4 * TS],
    map: map(12, 8, 2, () => 'p', m => { m[1][3] = m[2][3] = 'p'; m[4][11] = m[5][11] = 'p'; }),
    floors: { p: 'oparquet' }, wall: 'hotel', ambient: [98, 86, 92],
    exits: [
      { x: 3, y: 1, w: 1, h: 1, dir: 'up', to: 'kn_foyer', tx: 6.2, ty: 3.6, tdir: 3 },
      { x: 11, y: 4, w: 1, h: 2, dir: 'right', to: 'kn_kabine', tx: 1, ty: 5, tdir: 2 }
    ],
    objs: [
      { id: 'treppe', t: 'hdoor', pass: true, x: 2.2, y: 2, label: 'TREPPE', act: async () => RH.world.go('kn_foyer', 6.2, 3.6, 3) },
      { id: 'tuer', t: 'hsidedoor', x: 10.95, y: 5, side: 'right', solid: false,
        act: async () => { await say('Die Verbindungstür zur Kabine. „Immer verschlossen“, sagt Damm. Der Schlüssel steckt, hier auf der Büroseite. Die Angeln glänzen von frischem Öl. Die Tür geht ohne einen Laut auf.'); clue('tuer'); RH.world.go('kn_kabine', 1, 5, 2); } },
      { id: 'ofen', t: 'stove', x: 0.9, y: 4.1, act: async () => say('Ein Kanonenofen, gut geheizt. Das Büro ist der wärmste Raum im Haus. Damm friert leicht, sagt Vera.') },
      { id: 'nitro', t: 'nitro', x: 2.3, y: 4.4,
        act: async () => { await say('Neben dem Ofen, keinen Meter entfernt, Filmdosen, ordentlich gestapelt. Zwölf Stück. Rote Etiketten: „Nitrofilm. Feuergefährlich. Nur im Filmschrank lagern.“'); await say('Das Blech der obersten Dose ist warm. Unter diesem Fußboden sitzen an einem Sonntag dreihundert Menschen.'); clue('nitro'); } },
      RH.caseNpc(CID, 'damm', 5.4, 3.6),
      { id: 'schreibtisch', t: 'vdesk', x: 4.2, y: 4.9, prio: true,
        act: async () => {
          await say('Damms Schreibtisch. Obenauf ein Ratenvertrag und eine Mahnung, ordentlich gelocht. Unter der Schreibunterlage ein Zettel in Damms Schrift: „Kombination neu: wo ich sitze.“');
          clue('raten');
          if (!has('schmirgel')) { await say('Die linke Schublade klemmt. Darin, unter Quittungen, ein Bogen Schmirgelpapier, schwarz von Gummi, mit grünen Krümeln. Und eine kleine Messingschraube mit Kabelschuh.'); clue('schmirgel'); }
        } },
      { id: 'tresor', t: 'safe', x: 8.6, y: 4.0, sync: o => { o.open = has('schein'); },
        act: async () => {
          if (has('schein')) { await RH.showDoc({ title: 'Aus dem Tresor', text: RH.caseText(CID, 'schein') + '\n\n' + RH.caseText(CID, 'versicherung') }); return; }
          await say('Ein Stahltresor, hüfthoch, mit drei Zahlenrädern.');
          const ok = await RH.puzzle('lock', { answer: '173', key: 'kn_lock', title: 'Tresor', skin: 'iron', note: has('platz') ? 'Saal, Reihe, Platz.' : '„Wo ich sitze.“' });
          if (ok) { RH.world.syncObjs(); clue('schein'); clue('versicherung'); await RH.showDoc({ title: 'Aus dem Tresor', text: RH.caseText(CID, 'schein') + '\n\n' + RH.caseText(CID, 'versicherung') }); }
        } },
      { id: 'fenster', t: 'hwin', x: 6.4, y: 2, oy: -2, seed: 11, night: true,
        act: async () => say('Unten der Kottbusser Damm, die Hochbahn, ein Zeitungsverkäufer unter einem Schirm. Die Leuchtschrift über dem Eingang ist aus. Nur das K flackert noch.') },
      { id: 'plakat', t: 'poster', x: 4.3, y: 2, oy: -14, title: 'ERÖFFN.\n1912', c: '#4a3a1a', act: async () => say('Ein altes Plakat aus der Stummfilmzeit, gerahmt: „Kristall-Lichtspiele. Eröffnung. Vorführung: L. Damm.“ Unten ein kleines Foto: ein junger Mann neben einem Projektor.') },
      { t: 'filecab', x: 9.9, y: 3.6 },
      { t: 'hbulb', x: 5.2, y: 2.6, seed: 24, r: 80, shade: true }
    ]
  });

  /* ================================================================= Rätsel */
  // Rollen-Rechnung: Beginn von Akt 5, Akt 6 und Filmende eintragen
  const AKTE = [[1, 300, 'A', 0], [2, 300, 'B', 11], [3, 300, 'A', 22], [4, 300, 'B', 33], [5, 330, 'A', null], [6, 220, 'B', null]];
  const SOLL = [44, 56, 64];
  const hhmm = m => { const h = 21 + Math.floor(m / 60), mm = m % 60; return h + ':' + (mm < 10 ? '0' : '') + mm; };
  RH.PUZZLES.reels = class extends RH.Puzzle {
    init() { const s = RH.S.f.kn_reels; this.v = s ? s.slice() : [40, 50, 60]; }
    set(i, d) { this.v[i] = Math.max(34, Math.min(80, this.v[i] + d)); RH.S.f.kn_reels = this.v.slice(); RH.audio.sfx('click'); }
    check() {
      if (this.v.every((x, i) => x === SOLL[i])) { this.success('Die Rechnung geht auf. Jemand hat um 21:44 und um 21:56 die Rollen gewechselt.'); return; }
      const off = this.v.findIndex((x, i) => x !== SOLL[i]);
      this.fail(off === 0 ? 'Akt 4 begann um 21:33. Wie lange laufen 300 Meter?' : off === 1 ? 'Akt 5 ist länger als die anderen: 330 Meter.' : 'Akt 6 hat nur 220 Meter.');
    }
    layout() {
      for (let i = 0; i < 3; i++) {
        const y = 138 + i * 13;
        this.hs(286, y, 12, 11, { click: () => this.set(i, 1), up: () => this.set(i, 1), down: () => this.set(i, -1) });
        this.hs(300, y, 12, 11, { click: () => this.set(i, -1), up: () => this.set(i, 1), down: () => this.set(i, -1) });
      }
      this.hs(250, 184, 100, 16, { click: () => this.check() });
    }
    draw(c) {
      this.title(c, 'Vorführbuch · „Das Haus am Kanal“');
      R(c, 40, 24, 320, 156, '#e8e0cc'); G.frame(c, 40, 24, 320, 156, '#8a7a5a');
      F.draw(c, 'bei 24 Bildern: 300 m = 11 Min.', 200, 30, '#6a2a1a', { align: 'center' });
      const cols = [56, 100, 150, 226, 296];
      ['Akt', 'Länge', 'Projektor', 'Beginn', 'Zeichen'].forEach((h, k) => F.draw(c, h, cols[k], 42, '#2a1a08'));
      G.hl(c, 50, 51, 300, '#8a7a5a');
      AKTE.forEach((a, i) => {
        const y = 55 + i * 11;
        F.draw(c, String(a[0]), cols[0] + 6, y, '#2a1a08'); F.draw(c, a[1] + ' m', cols[1], y, '#2a1a08'); F.draw(c, a[2], cols[2] + 20, y, '#2a1a08');
        if (a[3] !== null) { F.draw(c, hhmm(a[3]), cols[3], y, '#2a3a5a'); F.draw(c, 'MH', cols[4] + 6, y, '#2a3a5a'); }
        else F.draw(c, '–', cols[4] + 10, y, '#8a7a5a');
      });
      G.hl(c, 50, 122, 300, '#8a7a5a');
      F.draw(c, 'Deine Rechnung:', 56, 126, '#6a2a1a');
      ['Beginn Akt 5', 'Beginn Akt 6', 'Ende des Films'].forEach((l, i) => {
        const y = 138 + i * 13;
        F.draw(c, l, 110, y + 2, '#2a1a08');
        R(c, 222, y, 46, 11, '#f4eedc'); G.frame(c, 222, y, 46, 11, '#8a7a5a');
        F.draw(c, hhmm(this.v[i]), 245, y + 2, '#6a2a1a', { align: 'center' });
        for (let k = 0; k < 2; k++) {
          const hx = 286 + k * 14, hot = this.hot[i * 2 + k], on = hot && (this.isHover(hot) || this.focus === i * 2 + k);
          R(c, hx, y, 12, 11, on ? '#d4ab48' : '#c8b890'); F.draw(c, k ? '▼' : '▲', hx + 6, y + 2, '#2a1a08', { align: 'center' });
        }
      });
      const bh = this.hot[6], on = bh && (this.isHover(bh) || this.focus === 6);
      R(c, 250, 184, 100, 16, on ? '#d4ab48' : '#8a7a5a'); F.draw(c, 'Rechnung prüfen', 300, 188, on ? '#2a1a08' : '#f0e4c0', { align: 'center' });
    }
  };
})();
