/* =========================================================================
   RABENHORST – Nebenfall „Mehl und Kohle“ (Bäckerei Mahlke, Wrangelstraße)
   Annahme: Anni Mahlke wartet nach dem Prolog im Empfang der Detektei.
   Lösung (Spoiler): Geselle Otto Rummel schloss mit dem Schieberhaken den
   Ofenschieber, während Mahlke auf den Mehlsäcken schlief, und band die
   Lüftungsklappe zu. Motiv: Mahlke verweigerte Zeugnis und Heirat mit Anni.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, UI = RH.ui;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const CID = 'mahlke';
  const S = () => RH.caseState(CID);
  const post = () => !!(RH.S && RH.S.f.prologDone);
  const say = t => RH.say(t);
  const voss = t => RH.say(t, { who: 'Voss' });
  const clue = (id, q) => RH.clue(CID, id, q);
  const has = id => RH.hasClue(CID, id);
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);

  const LOOK = {
    anni: { skin: '#e8c0a0', hair: '#b8803a', hs: 'bob', coat: '#2a2630', skirt: '#2a2630', shirt: '#d8d4c8', black: true, lips: false, bg: '#1c1820', prop: 'handkerchief' },
    hedwig: { skin: '#dcb092', hair: '#4a3020', hs: 'bun', coat: '#121014', skirt: '#121014', shirt: '#2a2630', buttons: '#5a5a62', black: true, bg: '#18161c' },
    otto: { skin: '#e0b090', hair: '#c89a5a', hs: 'short', beard: 'stub', coat: '#d8d4cc', coat2: '#e8e4dc', legs: '#4a4a52', apron: '#e8e4dc', flour: true, hat: 'baker', lapel: false },
    prill: { skin: '#d8a888', hair: '#3a3036', hs: 'bald', beard: 'mu', coat: '#4a4a40', legs: '#3a3a32', shirt: '#e8e4dc', tie: '#2a3a5a', hat: 'homburg', hatC: '#3a3a32', long: true, prop: 'cig', old: true }
  };

  const sp = RH.defCase({
    id: CID, title: 'Mehl und Kohle',
    when: () => '19. Januar 1932',
    entry: ['mk_laden', 5.5, 6.2, 3],
    exitPrompt: 'Die Ladentür. Das Schild „Wegen Trauerfall geschlossen“ schaukelt im Wind.',
    unlock: () => { S().offered = true; },
    summary: s => 'Heinrich Mahlke, 54, Bäckermeister in der Wrangelstraße. In der Nacht vom 18. auf den 19. Januar tot in seiner Backstube gefunden, auf den Mehlsäcken liegend. Kohlenoxid aus dem Backofen: Der Schieber im Abzug war geschlossen.\n\nDas Revier sagt: Er hat sich zum Schlafen hingelegt und vergessen, den Schieber zu öffnen. Unfall.\n\nSeine Tochter Anni sagt: Er hat den Schieber nie zugemacht. Nie.\n\n{Zu klären:} Wer? Wie? Und warum?',
    people: {
      anni: { name: 'Anni Mahlke', role: 'Tochter des Toten, deine Klientin', look: LOOK.anni,
        bio: s => '19 Jahre alt, hilft im Laden. Mit dem Gesellen Otto Rummel verlobt, heimlich, denn ihr Vater war dagegen. Hat dich in der Detektei aufgesucht.',
        greet: '»Haben Sie etwas gefunden, Herr Voss?«',
        topics: [
          { id: 'night', label: 'Was haben Sie in der Nacht gehört?', run: async s => {
            await s('»Ich konnte nicht schlafen. Ich schlafe nie, wenn Vater und Otto unten arbeiten, das Haus zittert vom Teigkneten.«');
            await s('»Um zwanzig vor zwei ging die Hoftür. Ich weiß es genau, die Kirchturmuhr hatte gerade drei Viertel geschlagen. Dann Schritte unten in der Backstube. Leise. Dann wieder die Hoftür. Dann nichts mehr, lange.«');
            await s('»Mutter hat geschnarcht. Sie schnarcht immer, wenn sie ihre Tabletten nimmt.«');
            clue('a_anni');
          } },
          { id: 'schieber', label: 'Warum sind Sie sicher, dass er den Schieber nie schloss?', run: async s => {
            await s('»Weil sein Vater daran gestorben ist. 1903, in Köpenick, genauso. Vater hat den Haken für den Schieber nie aus der Hand gelegt. Er hat ihn jede Nacht an den Nagel neben dem Ofen gehängt, wie ein Kruzifix.«');
          } },
          { id: 'otto', label: 'Erzählen Sie von Otto Rummel.', run: async s => {
            await s('Sie wird rot. »Wir wollen heiraten. Im Sommer. Vater war dagegen, er hat gesagt, Otto sei ein Windhund. Aber Vater war gegen alles, was ich wollte.«');
            await s('»Otto hat ihn gefunden. Er hat geschrien. Ich habe ihn noch nie schreien hören.«');
          } }
        ],
        show: {
          brief: async s => { await s('Sie liest. Sie liest es noch einmal. »„Solange ich lebe.“« Ihre Stimme ist ganz flach. »Das hat er Otto geschrieben. Nein. Der Innung.«'); },
          ring: async s => { await s('»Ein Ring. Für mich.« Sie lächelt, und dann hört sie auf zu lächeln. »Am Sechzehnten. Einen Tag bevor Vater den Brief geschrieben hat.«'); },
          lieferschein: async s => { await s('»Prill liefert immer dienstags um vier. Nie um zwei. Das weiß jeder in der Backstube.« Sie versteht, was sie gesagt hat, und setzt sich.'); },
          haken: async s => { await s('»Vaters Haken. Im Kohlenverschlag?« Sie schüttelt den Kopf. »Den hat er nie dort hingelegt. Nie.«'); }
        },
        shrug: '»Ich verstehe nicht, was das bedeutet.«',
        bye: '»Ich bleibe oben. Ich kann nicht in die Backstube.«' },

      hedwig: { name: 'Hedwig Mahlke', role: 'Witwe, Annis Stiefmutter', look: LOOK.hedwig,
        bio: s => 'Seit 1926 mit Mahlke verheiratet, seine zweite Frau. Führt den Laden.' + (RH.hasClue(CID, 'versicherung') ? '\n\nBegünstigte einer Lebensversicherung über 3000 Mark.' : ''),
        meet: 'Eine Frau in Schwarz hinter der Ladentheke, die Hände flach auf dem Glas. »Sie sind der Detektiv, den das Mädchen geholt hat. Ohne mich zu fragen.«',
        greet: '»Was noch?«',
        topics: [
          { id: 'night', label: 'Wo waren Sie in der Nacht?', run: async s => {
            await s('»Im Bett. Ich nehme seit einem Jahr Veronal, zwei Tabletten um zehn, sonst schlafe ich nicht. Der Arzt hat es verschrieben. Ich habe nichts gehört, bis Otto um Viertel nach drei an die Tür gehämmert hat.«');
            clue('a_hedwig');
          } },
          { id: 'heinrich', label: 'Wie war Ihre Ehe?', run: async s => {
            await s('»Er war ein Bäcker. Er hat nachts gearbeitet und tags geschlafen. Ich war mit dem Laden verheiratet.« Sie streicht über die Theke. »Ich weine nicht vor Fremden, falls Sie darauf warten.«');
          } },
          { id: 'otto', label: 'Und der Geselle?', run: async s => {
            await s('»Otto ist ein guter Bäcker und ein schlechter Mensch. Heinrich hat ihn letzte Woche beim Griff in die Ladenkasse erwischt. Es gab Geschrei. Danach hat Heinrich einen Brief geschrieben. An wen, weiß ich nicht.«');
            clue('a_hedwig_kasse');
          } }
        ],
        show: {
          b_finger: async s => { await s('»Die Knetmaschine. 1924.« Sie sieht auf das Foto, nicht auf die Hand. »Danach hat er nur noch mit der Hand geknetet. Er sagte, eine Maschine nimmt einem mehr, als sie gibt.«'); },
          versicherung: async s => { await s('»Dreitausend Mark. Ja.« Sie sieht dich ruhig an. »Die hat Heinrich selbst abgeschlossen, 1928, nach seinem ersten Herzanfall. Damit der Laden weiterläuft. Glauben Sie, ich vergifte meinen Mann für einen Laden, der mir ohnehin gehört?«'); },
          veronal: async s => { await s('»Zwei Tabletten. Jeden Abend. Sie können die Flasche zählen.«'); },
          brief: async s => { await s('»Das war also der Brief.« Sie liest ihn zweimal. »Dann hat er es also wirklich getan. Der Junge wird nie wieder irgendwo Bäcker sein.«'); }
        },
        shrug: '»Fragen Sie das Mädchen. Sie hat Sie ja bezahlt.«',
        bye: '»Schließen Sie die Tür, wenn Sie gehen. Es zieht.«' },

      otto: { name: 'Otto Rummel', role: 'Geselle', look: LOOK.otto,
        bio: s => '24 Jahre alt, seit vier Jahren bei Mahlke. Hat den Meister gefunden. Heimlich mit Anni verlobt.' + (RH.hasClue(CID, 'brief') ? '\n\nMahlke wollte ihm das Zeugnis verweigern.' : ''),
        meet: 'Ein junger Mann in Bäckerweiß knetet an der Mulde Teig, als hinge sein Leben davon ab. »Einer muss ja backen. Die Leute wollen morgen Schrippen, auch wenn der Meister tot ist.«',
        greet: '»Herr Voss?«',
        topics: [
          { id: 'night', label: 'Erzählen Sie von der Nacht.', run: async s => {
            await s('»Um eins bin ich runter, wie immer. Der Meister hatte den Ofen schon an. Wir haben den Teig gemacht, bis zwei die Schrippen geformt, zweihundert Stück.«');
            await s('»Dann hat er sich auf die Säcke gelegt, wie jede Nacht, während die Schrippen gehen. Ich bin raus in den Hof, der Prill hat das Mehl gebracht, sechs Sack. Die habe ich abgeladen, bis kurz vor drei.«');
            await s('»Als ich wieder reinkam, war die Luft so dick, ich konnte kaum atmen. Er lag da. Ich habe alle Fenster aufgerissen. Zu spät.«');
            clue('a_otto');
          } },
          { id: 'schieber', label: 'Wer hat den Schieber geschlossen?', run: async s => {
            await s('»Er selbst. Wer sonst? Er war müde. Er hat sich vertan.«');
            await voss('Anni sagt, er hat den Haken nie aus der Hand gelegt.');
            await s('»Anni sagt viel.« Er knetet weiter. Fester.');
          } },
          { id: 'anni', label: 'Sie wollen Anni heiraten.', run: async s => {
            await s('»Im Sommer. Wenn ich die Meisterprüfung habe.« Er sieht auf. »Der Meister hätte eingewilligt. Irgendwann. Er hat mich gemocht, auf seine Art.«');
          } }
        ],
        show: {
          lieferschein: async s => {
            await s('Er liest den Lieferschein. Er liest ihn lange.');
            await voss('Vier Uhr zehn. Prill liefert um vier, nicht um zwei. Was haben Sie zwischen zwei und drei im Hof abgeladen, Herr Rummel?');
            await s('»Ich … war im Kohlenverschlag. Kohlen holen. Ich habe mich in der Zeit vertan.«');
            clue('a_otto_luege');
          },
          b_finger: async s => { await voss('Vier ganze Finger im Mehl am Haken, Otto. Ihr Meister hatte nur drei an dieser Hand.'); await s('Er sieht auf seine Hände. Dann steckt er sie in die Schürzentasche und lässt sie dort.'); },
          b_wange: async s => { await s('»Er hat immer fest geschlafen. Wie ein Stein.« Er sagt es zu schnell.'); },
          haken: async s => { await s('»Der Haken? Der lag im Verschlag?« Er wischt sich die Hände an der Schürze ab, obwohl sie sauber sind. »Dann hat der Meister ihn dort vergessen.«'); },
          brief: async s => { await s('Er wird weiß unter dem Mehlstaub. »Den hat er abgeschickt?« Eine Pause. »Nein. Den hat er nicht abgeschickt. Der war im Ofen. Woher haben Sie den?«'); await voss('Aus der Asche. Wer hat ihn verbrannt, Otto?'); await s('Er antwortet nicht.'); },
          broetchen: async s => { await s('»Die sind breit gelaufen, ja. Die hätten um Viertel vor drei in den Ofen gemusst. Ich war …« Er bricht ab. »Ich habe sie vergessen. Wegen dem Meister.«'); },
          ring: async s => { await s('»Das ist privat.« Er reißt dir die Schachtel nicht aus der Hand, aber er möchte es.'); },
          klappe: async s => { await s('»Die Klappe? Die klemmt manchmal. Da hat einer Bindfaden drangemacht, damit sie nicht klappert.«'); await voss('Der Bindfaden hält sie zu, nicht offen.'); }
        },
        shrug: '»Weiß ich nicht. Ich bin Bäcker.«',
        bye: '»Ich muss den Teig machen.«' },

      prill: { name: 'Gustav Prill', role: 'Mehlhändler', look: LOOK.prill,
        bio: s => 'Mehlgroßhandel Prill & Sohn, Köpenicker Straße. Mahlke schuldete ihm Geld auf einen Wechsel.',
        meet: 'Ein Mann im Ulster, Zigarette im Mundwinkel, steht im Laden, als gehöre er dazu. »Prill. Mehl. Ich bin hier, um der Witwe mein Beileid auszusprechen. Und wegen einer Kleinigkeit.«',
        greet: '»Sie schon wieder.«',
        topics: [
          { id: 'wechsel', label: 'Welche Kleinigkeit?', run: async s => {
            await s('»Ein Wechsel über achtzehnhundert Mark, fällig im März. Gesichert durch eine Grundschuld auf das Haus. Ich verliere keinen Pfennig, ob Mahlke lebt oder nicht.«');
            await s('»Im Gegenteil: Jetzt muss ich mit einer Witwe und einem Nachlassgericht verhandeln. Das dauert Monate. Ein toter Schuldner ist ein schlechter Schuldner.«');
            clue('wechsel');
          } },
          { id: 'lieferung', label: 'Wann haben Sie in der Nacht geliefert?', run: async s => {
            await s('»Ich? Ich liefere nicht selbst, ich habe einen Fuhrmann. Dienstags um vier, seit zehn Jahren. Der Lieferschein hängt in der Backstube, wenn das Mädchen ordentlich ist.«');
            await s('»Ich selbst war bis Mitternacht beim Stammtisch im „Goldenen Löwen“ und dann im Bett. Fragen Sie meine Frau. Lieber nicht, sie ist schlechter Laune.«');
          } }
        ],
        show: {
          lieferschein: async s => { await s('»Vier Uhr zehn, sechs Sack Type 405, gezeichnet Kowalski. Wie jeden Dienstag.« Er tippt auf das Papier. »Nicht um zwei. Um zwei schläft sogar mein Pferd.«'); },
          versicherung: async s => { await s('»Eine Lebensversicherung?« Er pfeift leise. »Na, dann bekomme ich mein Geld ja doch noch vor März.«'); }
        },
        shrug: '»Damit hab ich nichts zu tun. Ich handle mit Mehl.«',
        bye: '»Mein Beileid. Habe ich schon gesagt.«' }
    },
    clues: {
      b_co: { t: 'Totenflecken: hellrot (Kohlenoxid)', cat: 'spur', text: 'Totenflecken an Rücken und Gesäß, laut Bericht auffallend hellrot, kirschrot; auf dem Foto erscheinen sie nur hell. Typisch für eine Kohlenoxidvergiftung. Keine Abwehrverletzungen, keine Kampfspuren: Mahlke hat geschlafen, als das Gas kam.' },
      b_finger: { t: 'Mahlkes Hand: zwei Fingerkuppen fehlen', cat: 'spur', text: 'An der rechten Hand fehlen Zeige- und Mittelfinger die Endglieder, eine alte Verletzung aus der Knetmaschine. Mahlke griff mit Daumen, Ring- und kleinem Finger. Wer den Schieberhaken zuletzt hielt, hatte vier ganze Finger.' },
      b_wange: { t: 'Abdruck der Sacknaht auf der Wange', cat: 'spur', text: 'Auf der linken Wange der tiefe Abdruck einer Sacknaht, mit Mehl darin. So ein Abdruck entsteht, wenn man lange reglos liegt. Mahlke ist nach dem Hinlegen nicht mehr aufgestanden, auch nicht, um an den Schieber zu gehen.' },
      a_anni: { t: 'Anni: die Hoftür um 1:45', cat: 'aussage', text: 'Anni lag wach. Um 1:45 (die Kirchturmuhr schlug drei Viertel) ging die Hoftür, dann leise Schritte in der Backstube, dann wieder die Hoftür. Danach lange nichts. Ihre Mutter schnarchte, wie immer, wenn sie ihre Tabletten nimmt.' },
      a_hedwig: { t: 'Hedwig: Veronal um zehn', cat: 'aussage', text: 'Hedwig nimmt seit einem Jahr zwei Tabletten Veronal um 22 Uhr. Sie hat nichts gehört, bis Otto um Viertel nach drei an die Tür hämmerte.' },
      a_hedwig_kasse: { t: 'Hedwig: Otto und die Ladenkasse', cat: 'aussage', text: 'Mahlke hat Otto letzte Woche beim Griff in die Ladenkasse erwischt. Danach schrieb er einen Brief. An wen, weiß Hedwig nicht.' },
      a_otto: { t: 'Otto: „bis drei im Hof, Mehl abgeladen“', cat: 'aussage', text: 'Otto sagt: Um eins Teig gemacht, bis zwei 200 Schrippen geformt. Mahlke legte sich auf die Säcke. Otto war dann im Hof und lud bis kurz vor drei Prills Mehl ab, sechs Sack. Als er zurückkam, war Mahlke tot.' },
      a_otto_luege: { t: 'Otto ändert seine Aussage', cat: 'aussage', text: 'Mit dem Lieferschein konfrontiert, sagt Otto plötzlich, er sei „im Kohlenverschlag“ gewesen und habe sich in der Zeit vertan.' },
      schieber: { t: 'Ofenschieber: geschlossen', cat: 'spur', text: 'Der Schieber im Abzug des Backofens ist geschlossen. Der Hebel sitzt über zwei Meter hoch. Man erreicht ihn nur mit dem Schieberhaken, einem eisernen Stab mit Haken.' },
      nagel: { t: 'Der leere Nagel am Ofen', cat: 'spur', text: 'Neben dem Ofen ein blanker Nagel, darunter ein heller Fleck auf den Kacheln, wo jahrelang etwas hing. Der Schieberhaken ist nicht da.' },
      haken: { t: 'Schieberhaken im Kohlenverschlag', cat: 'spur', text: 'Der Schieberhaken liegt im Kohlenverschlag im Hof, halb unter Briketts geschoben. Am Griff weiße Abdrücke von vier ganzen Fingern: Mehl von Händen, die gerade Teig geknetet haben.' },
      klappe: { t: 'Lüftungsklappe: zugebunden', cat: 'spur', text: 'Die Lüftungsklappe über der Hoftür ist mit Bindfaden zugebunden, mit dem Faden, mit dem man Mehlsäcke verschnürt. So schließt sie dicht. Frische Knoten.' },
      broetchen: { t: 'Die Schrippen: breit gelaufen', cat: 'spur', text: 'Zweihundert geformte Schrippen auf den Blechen, flach und breit gelaufen, nie gebacken. Wer sie um zwei geformt hat, hätte sie gegen Viertel vor drei in den Ofen schieben müssen. Niemand hat es getan.' },
      backbuch: { t: 'Mahlkes Backbuch', cat: 'dok', text: 'Mahlkes Rezepte, fettfleckig. Bei den Schrippen:\n\n»Teig 1 Std. Ruhe. Formen (200 St. ca. 1 Std.). Gare 45 Min., dann sofort in den Ofen, sonst laufen sie breit. Ofen: Schieber AUF! Immer!«\n\nDas „Immer“ ist dreimal unterstrichen.' },
      lieferschein: { t: 'Prills Lieferschein: 4:10 Uhr', cat: 'dok', text: 'Mehlgroßhandel Prill & Sohn. Lieferung: 6 Sack Weizenmehl Type 405, Dienstag, 19. Januar, 4:10 Uhr. Gez. Kowalski, Fuhrmann.\n\nUm 4:10 Uhr. Nicht um zwei. Zwischen zwei und drei gab es im Hof kein Mehl abzuladen.' },
      brief: { t: 'Verbrannter Brief an die Innung', cat: 'dok', text: '»An die Bäcker-Innung zu Berlin, z. Hd. Obermeister Krause. Hiermit teile ich mit, dass ich meinem Gesellen Otto Rummel das Zeugnis verweigere. Er hat aus der Ladenkasse genommen und meine Tochter Anna belogen. Einer Heirat stimme ich nicht zu, solange ich lebe.\nHeinrich Mahlke, Bäckermeister, 17. Januar 1932«\n\nDer Brief wurde nie abgeschickt. Jemand hat ihn im Feuerloch des Ofens verbrannt.' },
      ring: { t: 'Ringschachtel in Ottos Kammer', cat: 'spur', text: 'In Ottos Kammer, unter dem Kopfkissen: eine Ringschachtel mit einem schmalen Goldring und eine Quittung von Juwelier Lessing, Oranienstraße: „Anzahlung 15 RM, 16. Januar.“ Daneben ein Foto von Anni.' },
      veronal: { t: 'Hedwigs Veronal', cat: 'spur', text: 'Auf dem Nachttisch ein Fläschchen Veronal, Rezept von Dr. Haase. Apothekenzettel: „2 Tabletten zur Nacht.“ Wer das nimmt, schläft durch, auch wenn unten jemand stirbt.' },
      versicherung: { t: 'Lebensversicherung, 3000 Mark', cat: 'dok', text: 'In der Geldkassette: Police der Victoria, abgeschlossen 1928 von Heinrich Mahlke, 3000 RM, Begünstigte: Hedwig Mahlke. Dazu das Haushaltsbuch und 112 Mark in Scheinen.\n\nEin Motiv. Aber eines, das seit vier Jahren in einer Kassette liegt.' },
      wechsel: { t: 'Prills Wechsel', cat: 'dok', text: 'Wechsel über 1800 RM, fällig 15. März 1932, gesichert durch eine Grundschuld auf das Haus Wrangelstraße. Prill verliert durch Mahlkes Tod nichts, er wartet nur länger auf sein Geld.' }
    },
    autopsy: {
      name: 'Heinrich Mahlke', tod: 'Tod zwischen 2 und 3 Uhr. Kohlenoxid. Laut Revier: Ofenschieber vergessen.',
      head: 'Heinrich Mahlke, 54, Bäckermeister. Gefunden gegen 3:15 Uhr in der Backstube, auf den Mehlsäcken. Leichenschau 4:30 Uhr, Dr. Seiler, Polizeiarzt. Tod zwischen 2 und 3 Uhr, Kohlenoxidvergiftung. Vermerk: „Ofenschieber vergessen.“',
      scene: (c, x, y, w, h, S) => {
        R(c, x, y, w, h, S[3]); for (let j = 0; j < h; j += 12) { G.hl(c, x, y + j, w, S[2]); for (let i = (j / 12) % 2 * 12; i < w; i += 24) G.vl(c, x + i, y + j, 12, S[2]); }
        R(c, x, y, 44, 30, S[2]); for (let j = 0; j < 30; j += 5) for (let i = (j / 5) % 2 * 5; i < 44; i += 10) R(c, x + i, y + j, 9, 4, S[1]); R(c, x + 10, y + 16, 22, 10, S[0]);
        for (let k = 0; k < 6; k++) { const sx = x + 14 + (k % 3) * 38, sy = y + 36 + Math.floor(k / 3) * 30; R(c, sx, sy, 36, 28, S[5]); G.frame(c, sx, sy, 36, 28, S[3]); G.hl(c, sx + 2, sy + 14, 32, S[4]); F.draw(c, 'MEHL', sx + 18, sy + 4, S[3], { align: 'center' }); }
        RH.drawCorpse(c, x + 24, y + 62, { coat: 6, legs: 3, hair: 2, apron: true, shirt: 7 });
        c.globalAlpha = 0.5; for (let i = 0; i < 40; i++) G.px(c, x + 20 + Math.floor(U.hash(i, 4, 2) * 120), y + 40 + Math.floor(U.hash(i, 6, 2) * 50), S[7]); c.globalAlpha = 1;
      },
      finds: [
        { x: 60, y: 80, label: 'Rücken', clue: 'b_co', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[5]); R(c, x, y, w, 12, S[1]);
          for (let i = 0; i < 14; i++) { const ex = x + 14 + (i * 41) % 150, ey = y + 34 + (i * 23) % 44; G.ellipse(c, ex, ey, 8 + (i % 4) * 3, 5 + (i % 3) * 2, S[6]); G.ellipse(c, ex + 2, ey + 1, 4 + (i % 3), 3, S[7]); }
          for (let i = 0; i < w; i += 3) G.px(c, x + i, y + 12 + (i % 2), S[3]);
          F.draw(c, 'hellrot', x + w - 8, y + 2, S[7], { align: 'right' });
        } },
        { x: 80, y: 42, label: 'Rechte Hand', clue: 'b_finger', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[2]);
          G.ellipse(c, x + 88, y + 58, 32, 22, S[6]);
          const fl = [26, 14, 14, 30, 24];
          for (let f = 0; f < 5; f++) { const fx = x + 52 + f * 15, top = y + 46 - fl[f]; if (f === 0) { R(c, x + 44, y + 44, 10, 22, S[6]); continue; } R(c, fx, top, 11, fl[f] + 6, S[6]); if (f === 1 || f === 2) { G.ellipse(c, fx + 5, top, 5, 2, S[4]); G.hl(c, fx + 1, top + 1, 9, S[3]); } else R(c, fx + 2, top, 7, 4, S[7]); }
          for (let i = 0; i < 50; i++) G.px(c, x + 50 + Math.floor(U.hash(i, 1, 4) * 80), y + 20 + Math.floor(U.hash(i, 2, 4) * 60), S[7]);
        } },
        { x: 30, y: 58, label: 'Linke Wange', clue: 'b_wange', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[5]); G.ellipse(c, x + 30, y + 10, 26, 14, S[1]); G.hl(c, x + 110, y + 20, 30, S[3]);
          for (let i = 0; i < 26; i++) { const lx = x + 20 + i * 5; G.line(c, lx, y + 50 + (i % 2) * 6, lx + 5, y + 50 + ((i + 1) % 2) * 6, S[2]); G.px(c, lx + 2, y + 53, S[7]); }
          G.hl(c, x + 18, y + 47, 136, S[4]); G.hl(c, x + 18, y + 60, 136, S[4]);
          for (let i = 0; i < 30; i++) G.px(c, x + 20 + Math.floor(U.hash(i, 3, 8) * 130), y + 49 + Math.floor(U.hash(i, 5, 8) * 10), S[7]);
        } }
      ]
    },
    questions: [
      { q: 'Wer hat Heinrich Mahlke getötet?', ans: 'otto', ev: ['lieferschein', 'haken', 'broetchen', 'a_otto_luege'],
        opts: [{ id: 'otto', label: 'Otto Rummel, der Geselle' }, { id: 'hedwig', label: 'Hedwig Mahlke, die Witwe' }, { id: 'prill', label: 'Gustav Prill, der Mehlhändler' }, { id: 'anni', label: 'Anni Mahlke, die Tochter' }, { id: 'unfall', label: 'Niemand. Es war ein Unfall.' }] },
      { q: 'Wie wurde er getötet?', ans: 'schieber', ev: ['haken', 'klappe', 'schieber', 'nagel', 'b_finger', 'b_wange'],
        opts: [{ id: 'schieber', label: 'Schieber mit dem Haken geschlossen, Klappe zugebunden' }, { id: 'gift', label: 'Gift im Kaffee' }, { id: 'schlag', label: 'Ein Schlag auf den Kopf' }, { id: 'selbst', label: 'Er hat den Schieber selbst geschlossen' }] },
      { q: 'Warum?', ans: 'brief', ev: ['brief', 'ring', 'a_hedwig_kasse'],
        opts: [{ id: 'brief', label: 'Mahlke verweigerte Zeugnis und Heirat' }, { id: 'versicherung', label: 'Die Lebensversicherung' }, { id: 'wechsel', label: 'Die Schulden beim Mehlhändler' }, { id: 'erbe', label: 'Das Erbe: Haus und Laden' }] }
    ],
    goals: s => [
      { title: 'Mit allen im Haus sprechen', when: s => !(s.met.hedwig && s.met.otto && s.met.prill), tiers: ['Im Laden die Witwe und der Mehlhändler, in der Backstube der Geselle, oben in der Wohnung Anni.'] },
      { title: 'Die Backstube untersuchen', when: s => !(RH.hasClue(CID, 'schieber') && RH.hasClue(CID, 'nagel') && RH.hasClue(CID, 'broetchen')), tiers: ['Der Ofen, der Schieber, die Bleche mit den Schrippen. Und Mahlkes Backbuch auf dem Regal.', 'Wo hängt der Schieberhaken sonst? Neben dem Ofen ist ein leerer Nagel.'] },
      { title: 'Den Haken finden', when: s => RH.hasClue(CID, 'nagel') && !RH.hasClue(CID, 'haken'), tiers: ['Der Haken ist nicht in der Backstube. Otto sagt, er war „im Hof“. Der Kohlenverschlag ist im Hof.'] },
      { title: 'Ottos Geschichte prüfen', when: s => RH.hasClue(CID, 'a_otto') && !RH.hasClue(CID, 'lieferschein'), tiers: ['Otto will zwischen zwei und drei Mehl abgeladen haben. Wann liefert Prill? Ein Lieferschein hängt am Brett in der Backstube.'] },
      { title: 'Die Asche im Ofen', when: s => !RH.hasClue(CID, 'brief'), tiers: ['Hedwig erwähnt einen Brief, den Mahlke geschrieben hat. Im Feuerloch des Ofens liegen verkohlte Papierreste.', 'Die Fetzen ordnen: Jeder Streifen endet mitten im Satz. Der Anfang ist die Anrede, das Ende die Unterschrift.'] },
      { title: 'Die Geldkassette öffnen', when: s => !RH.hasClue(CID, 'versicherung'), tiers: ['Die Kassette in der Wohnung hat ein Zahlenschloss mit vier Ziffern. Mahlke hat sich Zahlen gern an Daten gemerkt.', 'Auf der Rückseite des Hochzeitsfotos steht das Datum: 6. März 1926. Tag und Monat: 0603.'] },
      { title: 'Den Lösungsbogen ausfüllen', when: s => s.order.length >= 9, tiers: ['Am Ausgang des Ladens. Wer lügt über die Zeit zwischen zwei und drei? Wer hatte Mehl an den Händen, als er den Haken versteckte?'] }
    ],
    intro: async st => {
      await RH.CS.caption(['Bäckerei Mahlke', 'Wrangelstraße, 19. Januar, 20 Uhr'], 3.0);
      await say('Die Ladenglocke klingt zu hell für ein Trauerhaus. Hinter der Theke Brot von gestern. Aus der Backstube kommt das Geräusch von Teig, der auf Holz geschlagen wird. Jemand backt, als wäre nichts geschehen.');
      RH.world.player.dir = 3;
      await RH.caseTalk(CID, 'hedwig');
      RH.toast('Fallakte: {[J]} · Lösungsbogen: an der Ladentür');
    },
    resolve: async (out, st) => {
      const w = RH.world, o = RH.caseSay(CID, 'otto'), a = RH.caseSay(CID, 'anni'), hw = RH.caseSay(CID, 'hedwig');
      await RH.fade(1, 0.5); w.load('mk_backstube', 7 * TS, 6.5 * TS, 3); await RH.fade(0, 0.5);
      if (out.res === 'solved') {
        await voss('Prill liefert um vier, Otto. Sie waren zwischen zwei und drei nicht im Hof. Sie haben gewartet, bis er auf den Säcken eingeschlafen war, den Schieber mit seinem eigenen Haken zugezogen und die Klappe zugebunden. Mit Mehl an den Händen.');
        await voss('Und den Brief an die Innung haben Sie in sein eigenes Feuer geworfen. „Solange ich lebe.“');
        await o('Er knetet nicht mehr. Er steht da, die Hände im Teig, und sieht zur Treppe, wo Anni steht.');
        await o('»Er hat gesagt, solange er lebt.« Ganz leise. »Ich habe ihn nur beim Wort genommen.«');
        await a('Anni sagt nichts. Sie geht die Treppe hinauf, Stufe für Stufe, und schließt oben die Tür. Nicht laut. Das ist schlimmer.');
      } else if (out.res === 'weak') {
        await voss('Sie waren es, Otto.');
        await o('»Beweisen Sie es.« Er wischt sich die Hände ab. »Ein Haken im Verschlag. Ein Brief, den jeder verbrannt haben kann. Ich war im Hof.«');
        await say('Die Schupos nehmen ihn mit. Anni steht oben an der Treppe. Sie sieht ihm nach, dann dir. Sie weiß nicht mehr, wem sie glauben soll. Du auch nicht ganz.');
      } else if (out.res === 'accident') {
        await voss('Es war ein Unfall, Fräulein Mahlke. Er hat sich vertan.');
        await a('»Nein.« Sie sagt es ohne Kraft. »Er hat sich nie vertan.« Otto legt ihr den Arm um die Schulter. Sie lässt es zu.');
      } else if (out.accused === 'hedwig') {
        await voss('Frau Mahlke. Dreitausend Mark Lebensversicherung, ein Mann, der Ihnen den Laden nie gegönnt hat.');
        await hw('»Ich habe geschlafen.« Sie nimmt die Schürze ab, faltet sie, legt sie auf die Theke. »Aber das wissen Sie, nicht wahr? Sie brauchen nur jemanden.«');
        await say('Als sie hinausgeführt wird, steht Otto in der Backstubentür. Anni weint an seiner Schulter.');
      } else if (out.accused === 'prill') {
        await voss('Herr Prill. Achtzehnhundert Mark, ein Schuldner, der nicht zahlen konnte.');
        await say('Prill lacht, bis er merkt, dass du es ernst meinst. »Mein Anwalt wird sich freuen. Er hat lange keinen Detektiv mehr verklagt.«');
      } else {
        await voss('Fräulein Mahlke. Sie haben ihn gehasst. Er hat Ihnen die Heirat verboten.');
        await a('»Ich habe Sie geholt«, sagt Anni. »Ich habe Sie geholt, damit Sie herausfinden, wer es war.« Sie sieht dich an, als sähe sie dich zum ersten Mal.');
        await say('Otto steht stumm am Ofen, als sie Anni hinausführen. Er macht keinen Schritt.');
      }
    },
    news: (out, st) => {
      const pp = 'Berliner Morgenpost', d = '21. Januar 1932';
      if (out.res === 'solved') return { paper: pp, date: d, head: 'Bäckermeister ermordet – Geselle gesteht', text: 'Der Tod des Kreuzberger Bäckermeisters Heinrich M. war kein Unfall. Sein Geselle hatte den Ofenschieber geschlossen, während der Meister schlief. Motiv: Der Meister wollte ihm Zeugnis und Heirat mit der Tochter verweigern. Die Tochter hatte die Detektei Lindner beauftragt.' };
      if (out.res === 'weak') return { paper: pp, date: d, head: 'Bäckergeselle mangels Beweisen frei', text: 'Der unter Mordverdacht festgenommene Geselle der Bäckerei M. in der Wrangelstraße ist wieder entlassen worden. Die Indizien eines Privatermittlers reichten der Staatsanwaltschaft nicht aus.' };
      if (out.res === 'accident') return { paper: pp, date: d, head: 'Bäckermeister an Kohlengas gestorben', text: 'In seiner Backstube in der Wrangelstraße ist ein 54-jähriger Bäckermeister an Kohlenoxid gestorben. Er hatte vergessen, den Ofenschieber zu öffnen. Die Innung mahnt zur Vorsicht. (Zwölf Zeilen, Seite sieben.)' };
      if (out.accused === 'hedwig') return { paper: pp, date: d, head: 'Bäckerswitwe unter Mordverdacht', text: 'Die Witwe des in seiner Backstube tot aufgefundenen Bäckermeisters Heinrich M. ist verhaftet worden. Sie ist Begünstigte einer Lebensversicherung über 3000 Mark. Sie bestreitet die Tat.' };
      if (out.accused === 'prill') return { paper: pp, date: d, head: 'Mehlhändler in Haft – Gläubiger als Mörder?', text: 'Im Fall des toten Kreuzberger Bäckermeisters ist ein Mehlgroßhändler festgenommen worden, dem der Tote Geld schuldete. Sein Anwalt spricht von einer „Farce“.' };
      return { paper: pp, date: d, head: 'Bäckerstochter verhaftet', text: 'Die 19-jährige Tochter des tot aufgefundenen Bäckermeisters M. ist unter Mordverdacht festgenommen worden. Der Vater soll ihr die Heirat verboten haben. Ausgerechnet sie hatte einen Privatermittler beauftragt.' };
    },
    follow: st => {
      const pp = 'Berliner Tageblatt', d = '9. Februar 1932';
      if (st.res === 'solved') return { paper: pp, date: d, head: 'Bäckerei Mahlke wieder geöffnet', text: 'Seit Montag duftet es in der Wrangelstraße wieder nach Schrippen. Witwe und Tochter des ermordeten Bäckermeisters führen den Betrieb mit einem Gesellen aus Rixdorf weiter. Die Innung hat ihre Unterstützung zugesagt.' };
      if (st.res === 'weak') return { paper: pp, date: d, head: 'Neue Bäckerei in der Wrangelstraße', text: 'Schräg gegenüber der geschlossenen Bäckerei Mahlke hat ein junger Bäcker, O. R., einen eigenen Laden eröffnet. Woher das Geld kam, wollte er nicht sagen.' };
      if (st.res === 'accident') return { paper: pp, date: d, head: 'Hochzeit in der Wrangelstraße', text: 'Die Tochter des im Januar verstorbenen Bäckermeisters M. hat den Gesellen ihres Vaters geheiratet. Die Bäckerei heißt künftig „Rummel“. Die Witwe ist zu Verwandten nach Stettin gezogen.' };
      if (st.accused === 'hedwig') return { paper: pp, date: d, head: 'Anklage gegen Bäckerswitwe – Tochter heiratet', text: 'Gegen die Witwe M. ist Anklage wegen Mordes erhoben worden. Am selben Tag heiratete ihre Stieftochter den Gesellen des Verstorbenen. Die Bäckerei führt das junge Paar weiter, unter dem Namen „Rummel“.' };
      if (st.accused === 'prill') return { paper: pp, date: d, head: 'Mehlhändler frei – Klage gegen Detektei', text: 'Der zu Unrecht verhaftete Mehlgroßhändler G. P. ist nach drei Wochen freigelassen worden: Er war zur Tatzeit nachweislich auf einem Stammtisch. Er hat Klage gegen die Kreuzberger Detektei Lindner wegen übler Nachrede eingereicht.' };
      return { paper: pp, date: d, head: 'Bäckerstochter weiter in Haft', text: 'Anna M. bleibt in Untersuchungshaft. Ihr Verlobter, der Geselle ihres Vaters, besucht sie jeden Sonntag in Moabit. Er führt die Bäckerei inzwischen allein.' };
    },
    officeTopics: (who, st) => {
      if (who === 'greta' && st.done) return [{ id: 'mahlke_after', label: 'Die Bäckerei Mahlke …', run: async s => {
        if (!RH.caseFollowDue(CID) && st.res !== 'solved') {
          await s({
            weak: '»Der Geselle ist wieder frei. Anni hat angerufen. Sie wollte wissen, ob sie Angst haben muss.« Greta schweigt kurz. »Ich habe gesagt, sie soll nachts die Tür abschließen.«',
            accident: '»Anni Mahlke hat sich bedankt. Für Ihre Mühe, hat sie gesagt.« Sie legt die Zeitung weg. »Sie hat Sie damals bezahlt, Herr Voss. Mit dem Geld für ihr Brautkleid.«',
            wrong: st.accused === 'prill' ? '»Prill sitzt in Moabit. Sein Anwalt hat schon zweimal angerufen. Er klingt wie ein Mann, der sich auf etwas freut.«' : '»Der Geselle führt die Backstube jetzt allein. Er backt jede Nacht, sagt man. Er pfeift dabei.«'
          }[st.res]);
          return;
        }
        const t = {
          solved: '»Ich kaufe jetzt meine Schrippen in der Wrangelstraße. Das Mädchen steht hinter der Theke. Sie lächelt nicht. Aber sie gibt mir immer eine mehr.«',
          weak: '»Der Geselle hat einen eigenen Laden aufgemacht, schräg gegenüber. Die Leute kaufen da. Seine Schrippen sind besser. Das ist das Schlimmste daran.«',
          accident: '»Sie haben geheiratet. Die Tochter und der Geselle. Ich habe die Anzeige gelesen.« Sie legt die Zeitung weg. »Sie hat Sie damals bezahlt, Herr Voss. Mit dem Geld für ihr Brautkleid.«',
          wrong: st.accused === 'prill' ? '»Ein Anwalt hat geschrieben. Prill verklagt uns. Ich habe Wilhelms alten Anwalt angerufen. Er ist seit 1927 tot.«' : '»Die Bäckerei heißt jetzt Rummel. Der Geselle steht hinter der Theke. Er pfeift bei der Arbeit.« Sie sieht dich an. »Ich kaufe mein Brot jetzt woanders.«'
        }[st.res];
        await s(t);
      } }];
      return [];
    }
  });

  RH.caseMission('mahlke', CID, { title: 'Mehl und Kohle', place: 'Bäckerei Mahlke, Wrangelstraße', kind: 'side',
    when: () => { const s = RH.S.f.c_mahlke; return !!(s && (s.offered || s.started)); },
    teaser: () => 'Ein Bäckermeister, tot auf den Mehlsäcken. Kohlenoxid, der Ofenschieber war zu. Die Polizei sagt Unfall. Seine Tochter sagt: Er hat den Schieber nie zugemacht. Nie.' });

  /* ======================================================= Anni im Empfang */
  RH.ROOMS.buero.objs.push({ id: 'anni', t: 'npc3', look: LOOK.anni, seed: 5, x: 2.15, y: 6.35,
    show: () => post() && !!(RH.S.f.o2_intro) && !RH.caseState(CID).started,
    act: async () => {
      const s = S(), a = RH.caseSay(CID, 'anni');
      if (!s.offered) {
        await a('Eine junge Frau in Schwarz, den Mantel bis oben zugeknöpft. Sie hat sich nicht hingesetzt. »Herr Voss? Frau Lindner sagt, Sie nehmen auch Fälle, die die Polizei schon zugemacht hat.«');
        await a('»Anni Mahlke. Mein Vater ist Bäckermeister in der Wrangelstraße. War. Er ist vorgestern Nacht in der Backstube gestorben. Kohlengas, sagt die Polizei. Der Schieber war zu.«');
        await a('»Er hat den Schieber nie zugemacht. Nie. Sein eigener Vater ist so gestorben.« Sie zieht einen Umschlag aus der Tasche. »Das ist alles, was ich habe. Achtzehn Mark.«');
        s.offered = true; S().met.anni = true;
      } else await a('»Kommen Sie heute noch?«');
      const i = await RH.choose('Bäckerei Mahlke, Wrangelstraße. Zehn Minuten zu Fuß.', ['Kommen Sie, wir gehen gleich hin.', 'Ich komme später. Lassen Sie mir die Adresse da.'], { who: 'Voss', cancel: false });
      if (i === 0) { await a('»Danke.« Mehr sagt sie nicht. Aber sie knöpft den Mantel auf, zum ersten Mal.'); await RH.startCase(CID); }
      else { await a('»Ich warte hier. Ich habe sonst keinen Ort, an dem ich gerade sein will.«'); RH.toast('Neuer Fall an der Pinnwand: {Mehl und Kohle}'); }
    } });

  RH.artDef('nailmark', {
    w: 6, h: 22, layer: 'wall', foot: null, hires: true, key: () => 'nailmark',
    draw(c) { c.globalAlpha = 0.35; R(c, 4, 6, 4, 36, '#f0ece0'); c.globalAlpha = 1; R(c, 5, 2, 2, 4, '#5a5a62'); G.px(c, 5, 2, '#9a9aa2'); }
  });

  /* ================================================================== Räume */
  const room = o => RH.caseRoom(CID, o);
  const map = RH.caseMap;
  const toBack = () => RH.world.go('mk_backstube', 6.5, 6.6, 3);

  RH.ROOMS.mk_laden = room({
    name: 'Bäckerei Mahlke · Laden', camTrim: [6, 16], spawn: [5.5 * TS, 5.6 * TS],
    map: map(12, 8, 2, () => 't', m => { m[7][5] = m[7][6] = 't'; m[1][8] = m[2][8] = m[1][9] = m[2][9] = 't'; m[4][11] = m[5][11] = 't'; }),
    floors: { t: 'btiles' }, wall: 'bakeshop', ambient: [100, 88, 92],
    exits: [
      { x: 5, y: 7, w: 2, h: 1, dir: 'down', cond: () => false, deny: () => RH.caseExit(CID) },
      { x: 8, y: 1, w: 2, h: 1, dir: 'up', to: 'mk_backstube', tx: 6.5, ty: 6.6, tdir: 3 },
      { x: 11, y: 4, w: 1, h: 2, dir: 'right', to: 'mk_wohnung', tx: 1, ty: 5, tdir: 2 }
    ],
    objs: [
      { id: 'ausgang', t: 'doormat', x: 5.05, y: 6.15, act: () => RH.caseExit(CID) },
      { id: 'brotregal', t: 'breadshelf', x: 1.1, y: 2, oy: -2, empty: true,
        act: async () => say('Das Brotregal ist fast leer. Zwei Laibe von gestern, hart wie die Stimmung. Auf dem Preisschild: Schrippe 4 Pfennig, Landbrot 46.') },
      { id: 'fenster', t: 'hwin', x: 4.4, y: 2, oy: -2, seed: 6, night: true, noNeon: true,
        act: async () => say('Im Schaufenster ein Schild: „Wegen Trauerfall geschlossen“. Draußen bleiben Leute stehen, lesen es und gehen weiter, mit leeren Brotbeuteln.') },
      { id: 'theke', t: 'shopcounter', x: 1.0, y: 4.5,
        act: async () => say('Die Ladentheke mit der Messingwaage und der Registrierkasse. Die Kasse zeigt 0,00. Unter der Theke ein Schild, mit Kreide: „Anschreiben nur bei Frau M.“') },
      RH.caseNpc(CID, 'hedwig', 2.6, 3.7),
      RH.caseNpc(CID, 'prill', 8.6, 5.0),
      { t: 'chair', x: 9.6, y: 3.5 },
      { t: 'plant', x: 10.5, y: 3.4 },
      { id: 'kalender', t: 'calendar', x: 6.4, y: 2, oy: -8, act: async () => say('Ein Abreißkalender der Bäcker-Innung. 19. Januar. Auf dem Blatt vom 18. hat Mahlke notiert: „Prill Di. 4 h – zahlen?“') },
      { id: 'backstubentuer', t: 'hdoor', pass: true, x: 8, y: 2, label: 'BACKSTUBE', act: async () => toBack() },
      { t: 'hsidedoor', x: 10.95, y: 5, side: 'right', solid: false },
      { t: 'hbulb', x: 3.4, y: 2.7, seed: 13, r: 80 },
      { t: 'hbulb', x: 8.6, y: 2.7, seed: 14, r: 70, i: 0.65 }
    ]
  });

  RH.ROOMS.mk_backstube = room({
    name: 'Bäckerei Mahlke · Backstube', camTrim: [6, 16], spawn: [6.5 * TS, 6 * TS],
    map: map(14, 8, 2, () => 's', m => { m[7][6] = m[7][7] = 's'; m[4][13] = m[5][13] = 's'; }),
    floors: { s: 'bstone' }, wall: 'bakery', ambient: [104, 96, 96],
    exits: [
      { x: 6, y: 7, w: 2, h: 1, dir: 'down', to: 'mk_laden', tx: 8.5, ty: 3, tdir: 0 },
      { x: 13, y: 4, w: 1, h: 2, dir: 'right', to: 'mk_hof', tx: 1, ty: 5, tdir: 2 }
    ],
    objs: [
      { id: 'ofen', t: 'oven', x: 0.9, y: 3.9, damper: 'zu',
        act: async () => {
          await say('Der Backofen, zwei Etagen, Ziegel und Eisen. Die Glut ist fast aus. Oben im Abzug der Schieber: Der Hebel steht auf ZU. Er sitzt über zwei Meter hoch.');
          clue('schieber');
          if (!RH.hasClue(CID, 'brief')) {
            await say('Im Feuerloch, zwischen der Glut, liegen verkohlte Papierfetzen. Einige sind nur an den Rändern verbrannt.');
            const ok = await RH.puzzle('letter14');
            if (ok) { clue('brief'); await RH.showDoc({ title: 'Brief an die Bäcker-Innung', text: RH.caseText(CID, 'brief') }); }
          }
        } },
      { id: 'nagel', t: 'nailmark', x: 5.25, y: 2, oy: -4,
        act: async () => { await say('Neben dem Ofen ein blanker Nagel in den Kacheln. Darunter ein heller, länglicher Fleck, wo jahrelang etwas Langes, Eisernes hing. Jetzt hängt hier nichts.'); clue('nagel'); } },
      { id: 'klappe', t: 'vent', x: 11.4, y: 2, oy: -14, tied: true,
        act: async () => { await say('Über der Hoftür die Lüftungsklappe. Sie ist mit Bindfaden zugebunden, dem dünnen Faden, mit dem man Mehlsäcke verschnürt. Die Knoten sind frisch, noch kein Staub darauf.'); clue('klappe'); } },
      { id: 'brett', t: 'dutyboard', x: 8.0, y: 2, oy: -6,
        act: async () => { await say('Ein Brett mit Zetteln: der Dienstplan („Meister 0 h anheizen, Geselle 1 h“), Rechnungen und ein Lieferschein von gestern.'); clue('lieferschein'); await RH.showDoc({ title: 'Lieferschein Prill & Sohn', text: RH.caseText(CID, 'lieferschein') }); } },
      { id: 'bleche', t: 'rolltable', x: 5.4, y: 5.4, v: 'breit',
        act: async () => { await say('Zweihundert Schrippen auf den Blechen. Sie sind breit gelaufen und eingesunken, nie gebacken. Wer sie um zwei geformt hat, hat sie danach vergessen. Oder musste warten.'); clue('broetchen'); } },
      { id: 'mulde', t: 'trough', x: 9.2, y: 4.2, act: async () => say('Die Teigmulde. Frischer Teig, heute Abend angesetzt. Otto backt für morgen.') },
      RH.caseNpc(CID, 'otto', 9.9, 5.8),
      { id: 'saecke', t: 'floursacks', x: 1.3, y: 5.95, act: async () => say('Mehlsäcke, gestapelt wie ein Bett. Auf dem obersten eine Mulde, wo jemand gelegen hat. Hier hat Mahlke jede Nacht eine Dreiviertelstunde geschlafen, während die Schrippen gingen.') },
      { id: 'backbuch', t: 'sidetable', x: 12.0, y: 3.6, item: 'candle',
        act: async () => { await say('Auf dem Wandbord Mahlkes Backbuch, fettfleckig und mit Teig verklebt.'); clue('backbuch'); await RH.showDoc({ title: 'Mahlkes Backbuch', text: RH.caseText(CID, 'backbuch') }); } },
      { t: 'hsidedoor', x: 12.95, y: 5, side: 'right', solid: false },
      { t: 'hbulb', x: 4.2, y: 2.6, seed: 15, r: 80 },
      { t: 'hbulb', x: 10.4, y: 2.6, seed: 16, r: 76, i: 0.7 }
    ]
  });

  RH.ROOMS.mk_hof = room({
    name: 'Bäckerei Mahlke · Hof', camTrim: [6, 16], spawn: [1.5 * TS, 5 * TS + 8],
    map: map(12, 8, 2, () => 'k', m => { m[4][0] = m[5][0] = 'k'; }),
    floors: { k: 'cobble' }, wall: 'yard', ambient: [94, 96, 116], weather: 'rain',
    exits: [{ x: 0, y: 4, w: 1, h: 2, dir: 'left', to: 'mk_backstube', tx: 12, ty: 5, tdir: 1 }],
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 5, side: 'left', solid: false },
      { id: 'verschlag', t: 'coalheap', x: 2.4, y: 4.7, sync: o => { o.hook = !RH.hasClue(CID, 'haken'); },
        act: async () => {
          if (RH.hasClue(CID, 'haken')) { await say('Der Kohlenverschlag. Briketts, ein Eimer, eine Schaufel.'); return; }
          await say('Der Kohlenverschlag. Briketts, Eierkohlen, eine Schaufel. Und halb unter den Briketts ein langer eiserner Stab mit einem Haken am Ende.');
          await say('Der Schieberhaken. Am Griff, auf dem schwarzen Eisen, weiße Fingerabdrücke. Mehl.');
          clue('haken'); RH.world.syncObjs();
        } },
      { id: 'kammer', t: 'hdoor', x: 6.6, y: 2, label: 'KAMMER', glass: '#2e2a28',
        act: async () => {
          await say('Ottos Kammer, ein Verschlag mit Bett, Stuhl und Waschschüssel. Der Sonntagsanzug hängt an einem Nagel. Unter dem Kopfkissen eine kleine Schachtel.');
          clue('ring'); await RH.showDoc({ title: 'In Ottos Kammer', text: RH.caseText(CID, 'ring') });
        } },
      { id: 'pumpe', t: 'crate', x: 9.4, y: 4.0, act: async () => say('Leere Mehlsäcke, zu einem Bündel verschnürt. Der Bindfaden ist derselbe wie an der Lüftungsklappe. Ein Stück fehlt, sauber abgeschnitten.') },
      { t: 'crate', x: 10.4, y: 4.6 },
      { id: 'fahrrad', t: 'wheelbarrow', x: 7.8, y: 5.8, act: async () => say('Eine Schubkarre voller Asche aus dem Backofen. Kalt. Mahlke hat sie jeden Morgen hinausgefahren. Heute Morgen hat es niemand getan.') },
      { t: 'lamppost', x: 4.9, y: 5.7 }
    ]
  });

  RH.ROOMS.mk_wohnung = room({
    name: 'Bäckerei Mahlke · Wohnung', camTrim: [6, 16], spawn: [1.5 * TS, 5 * TS + 8],
    map: map(12, 8, 2, () => 'b', m => { m[4][0] = m[5][0] = 'b'; }),
    floors: { b: 'oboards' }, wall: 'flat', ambient: [106, 94, 100],
    exits: [{ x: 0, y: 4, w: 1, h: 2, dir: 'left', to: 'mk_laden', tx: 10, ty: 5, tdir: 1 }],
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 5, side: 'left', solid: false },
      { id: 'foto', t: 'photo', x: 2.4, y: 2, oy: -8,
        act: async () => { await say('Ein Hochzeitsfoto. Mahlke im Bratenrock, steif wie ein Brett, Hedwig in Grau, nicht lächelnd. Auf der Rückseite, in seiner Schrift: „6. März 1926“.'); S().x.foto = true; } },
      { id: 'fenster', t: 'hwin', x: 4.0, y: 2, oy: -2, seed: 9, night: true, noNeon: true, act: async () => say('Unten die Wrangelstraße, nass und gelb unter den Laternen. Gegenüber ein Kohlenhändler, der die Rollläden herunterlässt.') },
      { id: 'bett', t: 'hbed', x: 6.3, y: 4.9, v: 'made', act: async () => say('Das Ehebett. Auf Mahlkes Seite ist das Kissen glatt, als hätte seit Jahren niemand darauf geschlafen. Bäcker schlafen tagsüber, auf dem Sofa in der Küche.') },
      { id: 'nachttisch', t: 'sidetable', x: 5.3, y: 4.4, item: 'candle',
        act: async () => { await say('Auf dem Nachttisch ein Fläschchen Veronal und ein Apothekenzettel.'); clue('veronal'); } },
      { t: 'wardrobe', x: 9.2, y: 3.4 },
      { id: 'kassette', t: 'cashbox', x: 1.85, y: 5.75, oy: -14, solid: false, baseY: 107, sync: o => { o.open = RH.hasClue(CID, 'versicherung'); },
        act: async () => {
          if (RH.hasClue(CID, 'versicherung')) { await RH.showDoc({ title: 'Aus der Geldkassette', text: RH.caseText(CID, 'versicherung') }); return; }
          await say('Eine grüne Geldkassette auf dem Küchentisch, mit einem Zahlenschloss: vier Ziffern.');
          const ok = await RH.puzzle('lock', { answer: '0603', key: 'mk_lock', title: 'Geldkassette', skin: 'iron', note: S().x.foto ? 'Mahlke merkt sich Zahlen an Daten.' : '' });
          if (ok) { RH.world.syncObjs(); clue('versicherung'); await RH.showDoc({ title: 'Aus der Geldkassette', text: RH.caseText(CID, 'versicherung') }); }
        } },
      { t: 'table_round', x: 1.4, y: 5.75 },
      { t: 'chair', x: 3.2, y: 5.75, face: 'left' },
      RH.caseNpc(CID, 'anni', 7.6, 5.7),
      { id: 'herd', t: 'stove', x: 10.4, y: 5.6, cold: true, act: async () => say('Der Küchenherd, kalt. Auf der Platte ein Topf mit Suppe von gestern. Niemand hat gegessen.') },
      { t: 'hbulb', x: 4.6, y: 2.6, seed: 17, r: 80, shade: true },
      { t: 'hbulb', x: 8.0, y: 2.6, seed: 18, r: 66, i: 0.6 }
    ]
  });

  /* ================================================================= Rätsel */
  // Verbrannter Brief: vier Streifen in die richtige Reihenfolge tauschen
  const STRIPS = [
    'An die Bäcker-Innung zu Berlin, z. Hd. Obermeister Krause. Hiermit teile ich mit, dass ich meinem',
    'Gesellen Otto Rummel das Zeugnis verweigere. Er hat aus der Ladenkasse genommen und',
    'meine Tochter Anna belogen. Einer Heirat stimme ich nicht zu, solange ich',
    'lebe. Heinrich Mahlke, Bäckermeister, 17. Januar 1932'
  ];
  RH.PUZZLES.letter14 = class extends RH.Puzzle {
    init() { this.ord = [2, 0, 3, 1]; this.selS = -1; }
    tap(i) {
      if (this.selS < 0) { this.selS = i; RH.audio.sfx('paper'); return; }
      const a = this.selS; this.selS = -1;
      if (a === i) return;
      [this.ord[a], this.ord[i]] = [this.ord[i], this.ord[a]]; RH.audio.sfx('paper');
      if (this.ord.every((v, k) => v === k)) this.success('Der Brief ergibt einen Sinn. Einen schrecklichen.');
    }
    layout() { for (let i = 0; i < 4; i++) this.hs(30, 30 + i * 38, 340, 32, { click: () => this.tap(i) }); }
    draw(c) {
      this.title(c, 'Verkohlte Fetzen aus dem Ofen');
      for (let i = 0; i < 4; i++) {
        const y = 30 + i * 38, s = this.ord[i], hot = this.isHover(this.hot[i]) || this.focus === i;
        R(c, 30, y, 340, 32, '#d8ccaa');
        for (let x = 30; x < 370; x += 2) { const k = U.hash(x, s, 3); G.vl(c, x, y, 1 + Math.floor(k * 3), '#2a1a10'); G.vl(c, x, y + 31 - Math.floor(U.hash(x, s, 5) * 3), 3, '#2a1a10'); }
        G.rect(c, 30, y, 6, 32, '#5a3a20'); G.rect(c, 364, y, 6, 32, '#5a3a20');
        F.draw(c, F.wrap(STRIPS[s], 316).join('\n'), 42, y + 6, '#2a1a10', { lh: 10 });
        if (this.selS === i) G.frame(c, 28, y - 2, 344, 36, P.r3);
        else if (hot) G.frame(c, 28, y - 2, 344, 36, P.y2);
      }
      F.draw(c, 'Zwei Fetzen nacheinander anklicken, um sie zu tauschen.', W / 2, 186, P.p2, { align: 'center' });
    }
  };
})();
