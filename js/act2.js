/* =========================================================================
   RABENHORST – Akte II: Das Haus in Hamburg (»Ausculta«)
   Zustand (f.a2_*), Gegenstände, Dokumente, Wachswalzen, Gäste und Masken,
   Hinweise (Voss' Notizbuch), Journal-Reiter, Start aus dem Büro, Rückkehr.
   Räume: act2_rooms.js, Rätsel: act2_puzzles.js, Abläufe: act2_cs.js.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const f = () => RH.S.f;
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);
  const A2 = RH.A2 = {};

  RH.a2Active = () => !!(RH.world && RH.world.def && RH.world.def.act2 && RH.scenes.indexOf(RH.world) >= 0);
  RH.a2Phase = () => (RH.S && RH.S.f.a2_phase) || 0;
  const akte1 = () => (RH.S && RH.S.f.akte1) || {};
  A2.end1 = () => (RH.S && RH.S.f.ending) || akte1().ending || 'B';
  const voss = t => RH.say(t, { who: 'Voss' });
  A2.voss = voss;

  /* ======================================================== Gegenstände */
  const ITEMS = {
    siegel_acht: { name: 'Das achte Siegel', desc: 'Eine Messingscheibe wie die sieben aus Rabenhorst, aber schwerer. Statt eines Buchstabens: AUSCULTA, und darunter dasselbe Wort in Zeichen, die du nicht kennst.', doc: 'a2_siegel' },
    kontorschluessel: { name: 'Kontorschlüssel', desc: 'Ein Bartschlüssel an einem Messingschild: »Block O, Boden 3, Kontor«. Aus Lassens Westentasche.' },
    maske: { name: 'Weiße Maske', get desc() { return 'Eine glatte weiße Maske ohne Gesicht, nur zwei Augenschlitze. Der Achte bekommt kein Tier. ' + (f().a2_masked ? 'Du trägst sie.' : 'Du hast sie abgenommen.'); },
      use: () => A2.toggleMask(), get useLabel() { return f().a2_masked ? 'Abnehmen [E]' : 'Aufsetzen [E]'; } },
    dienstbotenschluessel: { name: 'Dienstbotenschlüssel', desc: 'Ein schlichter Eisenschlüssel mit Bindfaden. Frau Mewes sagt, er schließt die Hintertreppe.' },
    zange: { name: 'Küchenzange', desc: 'Eine lange Zange aus Frau Mewes’ Küche, für Kohlen oder Spargel.' },
    schlafzimmerschluessel: { name: 'Kleiner Messingschlüssel', desc: 'Aus dem verborgenen Zimmer des Puppenhauses. Der Anhänger ist ein winziges Schild: »Mama«.' },
    turmschluessel: { name: 'Turmschlüssel', desc: 'Ein Schlüssel mit einem Anker als Griff. Er lag in Agathe Thorwalds Sekretär, eingewickelt in ein Kinderhemd.' },
    schreibtischschluessel: { name: 'Schreibtischschlüssel', desc: 'Klebrig vom Saft der Kannenpflanze. Auf dem Bart eingeschlagen: »A. Th.«' }
  };
  Object.assign(RH.ITEMS, ITEMS);
  const key = (c, col, light, dark) => { G.circle(c, 5, 7, 3, col); G.circle(c, 5, 7, 1, P.k1); G.px(c, 3, 5, light); G.rect(c, 8, 6, 7, 2, col); G.hl(c, 8, 6, 7, light); G.rect(c, 12, 8, 2, 3, col); G.rect(c, 14, 8, 1, 3, dark); };
  Object.assign(RH.ICON, {
    siegel_acht(c) { G.circle(c, 8, 8, 7, P.y0); G.circle(c, 8, 8, 6, P.y2); G.circle(c, 8, 8, 5, P.y3); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; G.px(c, 8 + Math.round(Math.cos(a) * 3), 8 + Math.round(Math.sin(a) * 3), P.y0); } G.px(c, 8, 8, P.y0); },
    kontorschluessel(c) { key(c, '#8a8a90', '#c8c8d0', '#4a4a52'); },
    maske(c) { G.ellipse(c, 8, 8, 6, 7, '#e8e4dc'); G.rect(c, 4, 6, 3, 2, P.k0); G.rect(c, 9, 6, 3, 2, P.k0); G.hl(c, 6, 12, 4, '#c8c4bc'); },
    dienstbotenschluessel(c) { key(c, '#5a5a62', '#8a8a90', '#2a2a30'); G.px(c, 2, 4, '#c8b890'); G.px(c, 1, 3, '#c8b890'); },
    zange(c) { G.line(c, 3, 2, 12, 14, '#a8a8b0'); G.line(c, 6, 2, 13, 13, '#8a8a90'); G.px(c, 8, 8, '#5a5a62'); },
    schlafzimmerschluessel(c) { key(c, P.y2, P.y4, P.y0); },
    turmschluessel(c) { key(c, '#6a6a72', '#a8a8b0', '#2a2a30'); G.px(c, 5, 4, '#a8a8b0'); G.px(c, 4, 10, '#a8a8b0'); G.px(c, 6, 10, '#a8a8b0'); },
    schreibtischschluessel(c) { key(c, '#7a8a3a', '#a8b85a', '#3a4a1a'); }
  });
  A2.ITEMS = Object.keys(ITEMS);
  A2.toggleMask = function () {
    const fl = f();
    if (!RH.has('maske')) return;
    fl.a2_masked = !fl.a2_masked;
    RH.audio.sfx('paper');
    RH.toast(fl.a2_masked ? 'Maske {aufgesetzt}' : 'Maske {abgenommen}');
  };

  /* ============================================================ Gäste */
  A2.GUESTS = {
    eule: { name: 'Senator Konrad Seelhorst', short: 'Seelhorst', mask: 'eule', animal: 'Eule', look: { old: true, hair: '#a8a4a0', beard: 'full', hs: 'side', coat: '#24242c', shirt: '#e8e4dc', tie: '#121014', legs: '#1a1a20' } },
    fuchs: { name: 'Claus Dethlefsen', short: 'Dethlefsen', mask: 'fuchs', animal: 'Fuchs', look: { hair: '#7a4a24', beard: 'mu', coat: '#3a2e24', shirt: '#e8e4dc', tie: '#5a1e24', prop: 'cig', legs: '#2a2420' } },
    hase: { name: 'Henny Brix', short: 'Brix', mask: 'hase', animal: 'Hase', look: { hs: 'bob', hair: '#1e1a18', coat: '#16161c', skirt: '#16161c', lips: true, stock: '#3a3438', lapel: false } },
    reh: { name: 'Agathe Thorwald', short: 'Agathe Thorwald', mask: 'reh', animal: 'Reh', look: { hs: 'bun', hair: '#4a3a2a', coat: '#121014', skirt: '#121014', black: true, lapel: false, buttons: '#3a3a40' } },
    fledermaus: { name: 'Dr. Ferdinand Lohse', short: 'Lohse', mask: 'fledermaus', animal: 'Fledermaus', look: { hs: 'side', hair: '#2a2a2a', glasses: true, coat: '#1a1a1e', shirt: '#e8e4dc', tie: '#121014', legs: '#141418' } },
    luchs: { name: 'Vera Morell', short: 'Morell', mask: 'luchs', animal: 'Luchs', look: { hs: 'curly', hair: '#7a2a1a', coat: '#3a2a4a', skirt: '#3a2a4a', lips: true, lapel: false, buttons: '#d4ab48' } }
  };
  A2.GUEST_ORDER = ['eule', 'fuchs', 'hase', 'reh', 'fledermaus', 'luchs'];
  A2.LOOK = {
    thorwald: { old: true, hair: '#d8d4cc', beard: 'full', glasses: true, coat: '#2a1e2a', shirt: '#e8e4dc', tie: '#6a1e24', legs: '#1a1418' },
    kemper: { hs: 'bald', hair: '#5a5050', coat: '#121014', shirt: '#e8e4dc', tie: '#121014', legs: '#121014', buttons: '#a8a8b0' },
    mewes: { hs: 'bun', hair: '#8a7a6a', old: true, coat: '#4a5a6a', apron: '#e8e4dc', hat: 'kerchief', hatC: '#e8e4dc', skirt: '#3a4a5a' }
  };
  A2.portrait = (id, masked) => {
    const g = A2.GUESTS[id];
    if (g) return RH.maskPortrait(id + (masked ? 'm' : ''), g.look, masked ? g.mask : null);
    if (id === 'ilse') return RH.ilsePortrait();
    return RH.lookPortrait('a2_' + id, A2.LOOK[id]);
  };
  A2.sayAs = (id, masked) => t => {
    const g = A2.GUESTS[id];
    const who = g ? (masked ? 'Gast mit ' + g.animal + 'enmaske' : g.name) : ({ thorwald: 'Prof. Thorwald', kemper: 'Kemper', mewes: 'Frau Mewes', ilse: 'Ilse' }[id] || id);
    return RH.say(t, { who, portrait: A2.portrait(id, masked) });
  };
  // Notizen zu den Masken (Journal-Reiter »Gäste«)
  const NOTES = {
    eule: { ring: 'Siegelring mit sieben kleinen Kreisen', alt: 'alter Herr, grauer Bart, Hamburger Platt', orden: 'spricht vom Orden wie von seinem Eigentum' },
    fuchs: { schiffe: 'Reeder: Dampfer, die Kaffee aus Santos bringen', zigarre: 'raucht Zigarren, lacht zu laut' },
    hase: { klavier: 'Pianistin, spielt Dienstag in der Musikhalle', gehoer: 'absolutes Gehör, hört »den Ton«' },
    reh: { haus: 'die Gastgeberin: »mein Haus«, »mein Sohn«', trauer: 'trägt Trauer, seit sieben Jahren' },
    fledermaus: { ohren: 'Arzt: »Ich sehe jeden Tag in Ohren«', kemper: 'hat Kemper »von den Geräuschen befreit«' },
    luchs: { seance: 'Medium: Séancen, »das Brettchen spricht«', karten: 'legt Karten, auch ungefragt' }
  };
  A2.NOTES = NOTES;
  A2.note = (mask, id) => {
    const n = f().a2_notes || (f().a2_notes = {});
    const m = n[mask] || (n[mask] = {});
    if (m[id]) return false;
    m[id] = true; RH.toast('Notiz zur Maske: {' + A2.GUESTS[mask].animal + '}');
    return true;
  };
  A2.COATS = [
    { t: 'Ein schwerer Kamelhaarmantel, sehr teuer, sehr alt. In der Innentasche ein leeres Schmucketui. Die Vertiefung im Samt hat die Form eines Siegelrings.', n: 'leeres Etui für einen Siegelring' },
    { t: 'Ein Lodenmantel, der nach Teer und kalter Zigarre riecht. In der Tasche ein Fahrplan: »Reederei Dethlefsen & Söhne. Hamburg – Santos – Rio.«', n: 'Fahrplan einer Reederei, Zigarrengeruch' },
    { t: 'Ein schmaler schwarzer Damenmantel. In der Tasche ein gefalteter Programmzettel der Musikhalle: »Klavierabend. Dienstag, 9. Februar.«', n: 'Programmzettel: Klavierabend in der Musikhalle' },
    { t: 'Ein Mantel mit Pelzkragen. In der Tasche ein Ohrenspiegel mit Stirnreif und ein Rezeptblock ohne Namen.', n: 'Ohrenspiegel, Rezeptblock' },
    { t: 'Ein violetter Samtumhang. Im Futter eingenäht: ein herzförmiges Brettchen auf drei Füßen, eine Planchette, und ein Päckchen abgegriffener Karten.', n: 'Planchette und Spielkarten (Séance)' },
    { t: 'Dein eigener Mantel. Kemper hat ihm die Nummer sechs gegeben. Die Garderobe hat sieben Haken. Am siebten hängt nichts.', n: 'dein eigener Mantel' }
  ];

  /* =========================================================== Dokumente */
  const D = RH.DOCS;
  D.a2_telegramm = { title: 'Telegramm', get text() {
    const e = A2.end1();
    const from = { A: 'BRANDT', B: 'ADLER', C: 'S', D: 'S', E: 'C' }[e];
    return 'REICHSTELEGRAPH · HAMBURG\n\n{SPEICHERSTADT BLOCK O BODEN DREI STOP HEUTE 21 UHR STOP DER ACHTE IST GESTORBEN STOP DER ACHTE SIND SIE STOP ' + from + '}' +
      ({ A: '\n\nBrandt. Er ist also wirklich in Hamburg.', B: '\n\nRuth Adler. Sie hat ihre Kusine in Altona besucht.', C: '\n\nS. Der Orden schickt dir Telegramme, als wärst du einer der Ihren.', D: '\n\nS. Bruder Voss wird gerufen.', E: '\n\nC. Sie hat es dir in die Hand gedrückt, nicht geschickt. Sie wollte, dass du es liest, als käme es von jemand anderem.' }[e]);
  } };
  D.a2_einladung = { title: 'Karte in Lassens Mantel', text:
    'Schweres Büttenpapier, schwarzer Rand, geprägt, nicht gedruckt:\n\n{Villa Thorwald · Elbchaussee}\n{Lichtmess, 2. Februar, 22 Uhr}\n\nDarunter mit Tinte, in einer altmodischen, sehr gleichmäßigen Schrift:\n\n»Für den Achten. Das Wort an der Tür ist das Wort auf der Walze.«\n\nLassen war nicht der Achte. Sonst läge die Karte nicht mehr bei ihm.' };
  D.a2_siegel = { title: 'Das achte Siegel', text:
    'Eine Messingscheibe, handtellergroß, schwerer als die sieben aus Rabenhorst. Am Rand acht kleine Kreise statt sieben.\n\nIn der Mitte: {AUSCULTA}. »Höre!« Das erste Wort der Benediktsregel: {Ausculta, o fili, praecepta magistri.} Höre, mein Sohn, auf die Weisung des Meisters.\n\nDes Meisters. Des Lehrmeisters.\n\nUnter den lateinischen Buchstaben steht dasselbe Wort ein zweites Mal, in acht Zeichen aus Bögen und Punkten. Eine Schrift, die du nicht kennst. Du hast sie trotzdem schon einmal gesehen: im Liber Veritatis, auf den Seiten, die selbst Kessler nicht lesen konnte.', glyphs: 'AUSCULTA' };
  D.a2_menu = { title: 'Menükarte, Speisezimmer', text:
    '{Lichtmess 1932 · Villa Thorwald}\n\nKraftbrühe vom Ochsen\n   {Sekt, 1928}\n\nSteinbutt in Buttersoße\n   {Forster Riesling, 1921}\n\nRehrücken mit Preiselbeeren\n   {Bordeaux, 1919}\n\nApfel im Schlafrock\n   {Sauternes, 1911}\n\nAm unteren Rand, mit Bleistift: »Die Reihenfolge der Weine ist die Reihenfolge der Tür. K.«' };
  D.a2_tischkarte = { title: 'Die achte Tischkarte', text: 'Sieben Tischkarten tragen statt eines Namens nur ein Tier: Eule, Fuchs, Hase, Reh, Fledermaus, Luchs. Und am Kopfende, ohne Tier: »Der Gastgeber«.\n\nAuf der achten steht in derselben gleichmäßigen Schrift wie auf der Einladung:\n\n{H. Voss}\n\nSie haben mit dir gerechnet. Nicht mit Lassen. Mit dir.' };
  D.a2_garderobenbuch = { title: 'Kempers Garderobenbuch', text:
    'Ein schmales Heft mit Wachstuchdeckel, akkurat geführt.\n\n{Lichtmess 1932}\n\n Nr. 1 – Senator Dr. K. Seelhorst\n Nr. 2 – Herr C. Dethlefsen\n Nr. 3 – Fräulein H. Brix\n Nr. 4 – Dr. med. F. Lohse\n Nr. 5 – Frau V. Morell\n Nr. 6 – Herr H. Voss (»der Achte«)\n Nr. 7 – Herr Dr. V. Lassen – {gestrichen}\n\nDie gnädige Frau braucht keine Marke. Sie wohnt hier.\n\nDie Namen stehen bei den Nummern, nicht bei den Masken. Kemper hat die Masken selbst verteilt.' };
  D.a2_pfadfinder = { title: 'Pfadfinderbuch von Johannes Thorwald', text:
    'Ein abgegriffenes Bändchen: »Das Buch der Jungen«, 1922. Auf dem Vorsatz in Kinderschrift: Johannes Th., Sippe Möwe.\n\n{Das Morse-Alphabet} (· kurz, – lang)\n\nA ·–     B –···   C –·–·   D –··    E ·\nF ··–·   G ––·    H ····   I ··     J ·–––\nK –·–    L ·–··   M ––     N –·     O –––\nP ·––·   Q ––·–   R ·–·    S ···    T –\nU ··–    V ···–   W ·––    X –··–   Y –·––\nZ ––··\n\nEine kurze Pause trennt die Buchstaben, eine lange die Wörter.\n\nAm Rand, mit Buntstift, in einer jüngeren Schrift: »Johannes klopft mir gute Nacht. Immer noch.«' };
  D.a2_ilse_regeln = { title: 'Zettel am Puppenhaus', text:
    'Mit Buntstift, große Buchstaben, sorgfältig:\n\n{SO MUSS ES SEIN, SONST HÖRT ER UNS NICHT}\n\n1. Johannes wohnt ganz oben, wo man die Schiffe sieht.\n2. Mama ist da, wo alles aus Glas ist.\n3. Ich schlafe nie in meinem Zimmer. Ich schlafe über Mama.\n4. Kemper steht immer an der Haustür.\n5. Papa ist unter dem Zimmer, in dem Mama schläft.\n\nDas neunte Zimmer bleibt zu. Da wohnt der, der zuhört.' };
  D.a2_klopfen = { title: 'Notiz: das Klopfen', text: 'Was du durch die Wand des Schlafzimmers gehört hast, sorgfältig mitgeschrieben:\n\n{·    ·–··    –···    ·}\n\nVier Gruppen. Immer wieder dieselben vier, mit Pausen dazwischen. Aus der Richtung, in der das Turmzimmer liegt.' };
  D.a2_briefe = { title: 'Briefe an Johannes', text:
    'Ein Bündel Briefe, mit schwarzem Band verschnürt. Alle an »Johannes Thorwald, z. Zt. Elbe«. Keiner ist abgeschickt.\n\n»3. Juli 1926. Mein Junge, heute vor einem Jahr. Dein Vater sagt, er wird dich hören können. Er sagt, das Wasser vergisst nichts, und die Stille auch nicht.«\n\n»Lichtmess 1931. Ilse sagt, du klopfst ihr gute Nacht. Ich habe es auch gehört. Dein Vater sagt, das ist der Anfang.«\n\n»Januar 1932. Er will Ilse in den Kreis nehmen. Er sagt, Kinder hören besser. Er sagt, sie wird nur zuhören. Ich habe ja gesagt, Johannes. Ich habe ja gesagt, weil ich dich hören will.«' };
  D.a2_radiozettel = { title: 'Zettel am Radio', text: 'Mit Klebeband an das Gehäuse geheftet, in Thorwalds gleichmäßiger Schrift:\n\n{»Nicht auf 1919 stellen.«}\n\nDarunter, mit Bleistift, eine Kinderschrift: »warum nicht«' };
  D.a2_glyphnotiz = { title: 'Notiz in Thorwalds Schreibtisch', text: 'Ein Blatt mit einer einzigen Zeile in der Schrift der Hörenden, sechs Zeichen. Darunter, auf Deutsch: »Das Wort für den Keller. Wer es lesen kann, gehört zu uns.«', glyphs: 'STILLE' };
  D.a2_clara = { title: 'Brief aus Thorwalds Schreibtisch', get text() {
    return 'Ein Brief auf dünnem Papier, Poststempel Berlin, September 1931. Die Schrift kennst du. Rund, sorgfältig.\n\n»Sehr geehrter Herr Professor,\n\nich habe Ihre Briefe an meinen Vater gefunden. Die sieben Lektionen, die Reihenfolge, die Daten. Sie haben ihm 1913 geschrieben, man müsse den Rat von Rabenhorst eines Tages »zum Schweigen unterrichten«. Er hat nicht verstanden, was Sie meinten. Ich schon.\n\nIch werde es tun. Nicht für Sie. Aber ich werde Ihnen Bescheid geben, wenn die siebte Lektion erteilt ist.\n\nC. W.«\n\n' + ({ D: 'Sie hat ihm geschrieben, Wochen vor dem ersten Mord. Clara ist tot, sagt die Akte. Der Brief ist es nicht.', E: 'Sie hat dir nie gesagt, woher sie das Muster hatte. Sie sitzt draußen im Wagen und weiß nicht, dass du es jetzt weißt.' }[A2.end1()] || 'Claras Lektionen waren nicht ihre Idee. Sie hat nur Thorwalds Unterricht befolgt.');
  } };
  D.a2_morgenstern = { title: 'Brief von Elias Morgenstern', text:
    'Rabenhorst, 4. Dezember 1919.\n\n»Lieber Thorwald,\n\ndie Rohre sind eingebaut, wie Sie es wünschten, in jedem Raum, bis hinab in die Krypta. Ihre Apparatur am Ende der Leitung habe ich nicht angerührt. Ich verstehe nicht, wozu Sie Aufnahmen aus einem Internat brauchen.\n\nSie schreiben, ein Haus voller junger Menschen sei »nachts sehr laut, wenn man richtig hinhört«. Ich höre nur den Wind.\n\nIhr E. M.«\n\nAm Rand, in Thorwalds Schrift: »23.12.: Aufnahme gelungen. 2:50 Uhr. Der Junge spricht.«' };
  D.a2_thorwald_notiz = { title: 'Thorwalds Forschungsheft', text:
    '»Über das Zuhören.« Ein Heft mit Diagrammen von Ohrmuscheln, Schallwellen und Sternbildern.\n\n»Jeder Raum hat einen Grundton. Jedes Haus. Jede Stadt. Die Elbe hat einen. Unter allen Grundtönen liegt einer, der nicht von uns stammt. Man hört ihn nur, wenn alles andere schweigt.\n\nAcht Menschen genügen. Sieben schweigen, der achte hört. Der achte muss jemand sein, der schon einmal zugehört hat, ohne es zu wissen.\n\nDer Stern neben der Leier ist nicht immer da. Wenn er da ist, ist es leiser.«' };
  D.a2_lassen = { title: 'Leichenschau: Dr. Viktor Lassen', text:
    'Notar, etwa sechzig. Er sitzt auf den Kaffeesäcken, als hätte er sich ausruhen wollen. Tot seit höchstens drei Stunden.\n\nBeide Ohren sind mit gelbem Wachs verschlossen, sorgfältig, bis tief in den Gehörgang. Der Mund steht offen. Keine sichtbare Wunde. Die Hände sind sauber, die Fingernägel nicht. Er hat an etwas gekratzt.\n\nAuf der Brust, an einem Band: ein Siegel. Das achte.\n\nIm Mund steckt etwas. Ein brauner Zylinder aus Wachs, so groß wie eine Garnrolle.' };
  D.a2_speicherzettel = { title: 'Schiefertafel des Quartiersmanns', text: 'Mit Kreide:\n\nBoden 3 · Partie Santos 1931 · 412 Sack · Eigner: {Reederei Dethlefsen}\nKontor: Schlüssel bei Dr. L. (Notar, Treuhand)\n\nDarunter, nicht mit Kreide, sondern mit dem Fingernagel ins Holz des Rahmens gekratzt: »sie hören zu«' };

  /* ========================================================= Wachswalzen */
  A2.WALZEN = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'w10'];
  const WZ = (id, label, text) => { D['a2_' + id] = { title: 'Walze: ' + label, text: '{Abschrift dessen, was du hörst.}\n\n' + text, walze: true, ink: P.b1 }; };
  WZ('w1', 'aus Lassens Mund', 'Rauschen. Dann eine ruhige, alte Männerstimme, sehr deutlich, als spreche sie direkt in dein Ohr:\n\n»Lassen. Sie haben geredet. Mit dem Senator, mit der Polizei, mit Ihrer Frau. Wer redet, hört nicht. Darum werden Sie nicht mehr hören.\n\nUnd an den, der diese Walze findet: Kommen Sie zur Lichtmess an die Elbchaussee. Das Wort an der Tür heißt {Ausculta}. Ihr Stuhl ist der achte. Wir haben lange gewartet, Herr Voss.«\n\nDann zählt jemand leise bis acht. Eine Kinderstimme.');
  WZ('w2', 'Rabenhorst, 1913', 'Ein Gespräch, zwei Männer, Gläserklirren.\n\n»… und die Schüler wissen nichts davon?« – Das ist Morgenstern. Jünger, aber du erkennst ihn.\n»Sie sollen nicht wissen. Sie sollen nur da sein. Ein Haus voller junger Menschen ist ein Ohr, lieber Morgenstern. Man muss es nur richtig verdrahten.«\n»Und was hören Sie damit?«\n»Das, was zuhört, wenn alle schlafen.«\n\nEin langes Schweigen. Dann lacht Morgenstern, unsicher.');
  WZ('w3', 'Probandin H. B., 1930', 'Eine junge Frau, sehr nah am Trichter:\n\n»Da ist er wieder. Ein Ton unter dem tiefsten C. Ich kann ihn nicht spielen, das Klavier hat ihn nicht. Er ist immer da, Herr Professor, auch jetzt, auch wenn Sie reden. Er wird lauter, wenn ich an den Fluss denke.«\n\nThorwald: »Und wenn Sie an nichts denken?«\n\nLange nichts. Dann flüstert sie: »Dann hört er mich.«');
  WZ('w4', 'Sitzung VII, Dezember 1931', 'Sieben Menschen atmen. Sonst nichts, sieben Minuten lang. Du zählst die Atemzüge mit, ohne es zu wollen.\n\nDann Thorwalds Stimme, sehr leise: »Es fehlt einer. Mit sieben hört man nur das Haus. Mit acht hört man, was darunter ist.«\n\nJemand fragt: »Wer?«\n\n»Der Junge aus dem Feuer.«');
  WZ('w5', 'Kemper, 1929', 'Ein Mann spricht stockend, wie jemand, der es nicht gewohnt ist, angehört zu werden:\n\n»Ich höre es nachts, gnädiger Herr. Durch die Wände. Unter dem Keller. Es ist kein Geräusch, es ist, als ob etwas aufhört. Immer an derselben Stelle.«\n\nEine zweite Stimme, nüchtern, ein Arzt: »Das können wir abstellen, Kemper. Ein kleiner Eingriff. Sie werden dann sehr ruhig schlafen.«');
  WZ('w6', 'Die Nachtigall, Mai 1928', 'Vogelgesang, klar und schön, aufgenommen im Wintergarten. Nach einer Minute bricht er ab, mitten in der Strophe.\n\nDie Melodie geht trotzdem weiter. Dieselben Töne, dieselbe Strophe. Aber es ist kein Vogel mehr. Es klingt, als summe jemand mit geschlossenem Mund.\n\nUnd es kennt die Strophe besser als der Vogel.');
  WZ('w7', 'Ilse, Advent 1931', 'Ein Kind, sehr ernst, sehr langsam:\n\n»Eins. Zwei. Drei.\n\nDa haben die Jungen aufgehört, sagt Papa. Die Jungen auf dem Hof in dem anderen Haus. Sie haben bis drei gezählt und dann nicht mehr.\n\nIch zähle weiter. Vier. Fünf. Sechs. Sieben.\n\nAcht ist noch nicht da. Acht kommt zur Lichtmess.«');
  WZ('w8', 'Johannes, Weihnachten 1924', 'Ein Junge singt ein Weihnachtslied, falsch und laut und glücklich. Im Hintergrund lacht eine Frau, du erkennst Agathe Thorwald nicht wieder, so hell klingt sie.\n\n»Noch einmal, Johannes, für Papas Apparat!«\n\n»Nein! Ich will raus, an die Elbe, die Schiffe gucken!«\n\nEine Tür schlägt. Das Lachen bleibt noch ein bisschen.');
  WZ('w9', 'Elbe, 3. Juli 1925, 4:10 Uhr', 'Wasser. Nur Wasser, an einem Steg, im Morgengrauen. Möwen.\n\nNach drei Minuten Thorwalds Stimme, heiser: »Johannes?«\n\nDas Wasser.\n\n»Johannes, ich höre dich.«\n\nUnter dem Wasser, sehr tief, sehr langsam, etwas, das wie ein Wort klingt. Es ist nicht »Papa«. Es ist überhaupt kein Wort, das ein Mensch sagen könnte. Thorwald fängt an zu weinen. Er klingt glücklich.');
  WZ('w10', 'Rabenhorst, 23.12.1919, 2:50 Uhr', 'Feuer. Holz, das knackt. Weit weg schreit jemand, ein Mädchen.\n\nDann, ganz nah, eine Jungenstimme. Achtzehn Jahre alt, außer Atem. Deine.\n\n»Ich hab sie. Ich hab sie draußen. Sie atmet.\n\nWer ist da? Wer ist in den Rohren?\n\n… Nein. Ich höre dich. Ich höre dich ja. Hör auf zu zählen. Hör auf –«\n\nDie Walze ist hier zu Ende. Nicht abgebrochen. Zu Ende, als hätte jemand beschlossen, dass es reicht.');
  A2.walze = async function (id, text) {
    const fl = f(), have = fl.a2_walzen || (fl.a2_walzen = []);
    if (have.includes(id)) return false;
    if (text) await RH.say(text);
    have.push(id);
    RH.audio.sfx('pickup');
    RH.toast('Wachswalze gefunden ({' + have.length + '/10})');
    if (fl.a2_phonoDone) { RH.audio.sfx('phono'); await RH.showDoc('a2_' + id, { noJournal: true }); }
    else await voss('Eine Wachswalze. Ohne Phonographen ist sie stumm.');
    return true;
  };

  /* ======================================================= Detailzähler */
  A2.seen = id => { const s = f().a2_seen || (f().a2_seen = {}); if (s[id]) return false; s[id] = true; return true; };

  /* ============================================================ Hinweise */
  const fl = () => f();
  const talked = () => Object.keys(fl().a2_talked || {}).length;
  A2.talked = talked;
  const GOALS = [
    { id: 'a_leiche', title: 'Den Toten auf den Kaffeesäcken untersuchen', when: () => RH.world.id === 'a2_speicher' && !fl().a2_sealTaken,
      tiers: ['Der Tote sitzt mitten auf dem Speicherboden. Ich sollte ihn mir genau ansehen. Taschen, Hände, Mund.'] },
    { id: 'a_kontor', title: 'Die Walze im Kontor abspielen', when: () => RH.world.id === 'a2_speicher' && fl().a2_sealTaken && !fl().a2_phonoDone,
      tiers: ['Lassen hatte den Kontorschlüssel bei sich. Im Kontor steht ein Phonograph.', 'Wenn die Walze nur Gekrächze von sich gibt, stimmt die Drehzahl nicht. Auf der Walzenschachtel im Kontor steht die richtige.', 'Edison-Walzen laufen mit {160 Umdrehungen in der Minute}. Regler auf 160 stellen und abspielen.'] },
    { id: 'a_fahrt', title: 'Zur Villa Thorwald an der Elbchaussee fahren', when: () => RH.world.id === 'a2_speicher' && fl().a2_phonoDone,
      tiers: ['Das Taxi wartet unten. Die Treppe hinunter, links neben der Ladeluke.'] },
    { id: 'a_tuer', title: 'An der Haustür das Kennwort nennen', when: () => RH.a2Phase() === 1 && !fl().a2_inside,
      tiers: ['Der Diener an der Tür will ein Wort hören. Die Stimme auf der Walze hat es genannt.', 'Das Wort steht auch auf dem achten Siegel: {AUSCULTA}.'] },
    { id: 'a_gaeste', title: () => 'Mit den maskierten Gästen sprechen (' + talked() + '/6)', when: () => RH.a2Phase() === 1 && fl().a2_inside && talked() < 6,
      tiers: ['Salon, Speisezimmer, Wintergarten. Sechs Masken, sechs Tiere. Wer sie sind, sagen sie nicht. Aber sie reden. Im Journal [J] unter »Gäste« sammle ich, was mir auffällt.'] },
    { id: 'a_thorwald', title: 'Den Professor in der Bibliothek aufsuchen', when: () => fl().a2_summoned && !fl().a2_thorwaldMet,
      tiers: ['Kemper sagt, der Professor erwarte mich. Die Bibliothek liegt links in der Halle.'] },
    { id: 'a_mitternacht', title: 'Um Mitternacht in den Salon gehen', when: () => fl().a2_thorwaldMet && RH.a2Phase() === 1,
      tiers: ['Thorwald hat alle in den Salon gebeten. Rechts in der Halle.'] },
    { id: 'n_mewes', title: 'Jemanden finden, der noch im Haus ist', when: () => RH.a2Phase() === 2 && !fl().a2_mewesOpen,
      tiers: ['Alle sind fort. Alle? In der Küche klapperte vorhin noch Geschirr. Die Küche liegt hinten rechts in der Halle.', () => fl().a2_mewesSeen ? 'Die Köchin hat sich in der Speisekammer eingeschlossen. Sie sieht durchs Schlüsselloch. Sie sieht eine Maske.' : 'Die Speisekammertür in der Küche. Klopf an.', 'Nimm die {Maske ab} (im Inventar oder im Gespräch) und sprich noch einmal mit Frau Mewes.'] },
    { id: 'n_oben', title: 'Ins Obergeschoss gelangen', when: () => RH.a2Phase() === 2 && fl().a2_mewesOpen && !fl().a2_upstairs,
      tiers: ['Die große Treppe führt immer wieder nach unten. Frau Mewes hat mir den Schlüssel zur Hintertreppe gegeben. Die Tür ist in der Küche.'] },
    { id: 'n_puppe', title: 'Das Puppenhaus im Kinderzimmer', when: () => fl().a2_upstairs && !fl().a2_dollSolved,
      tiers: ['Ilses Puppenhaus ist ein Nachbau dieser Villa. Am Dach klebt ein Zettel mit Regeln. Die Puppen gehören in bestimmte Zimmer.', 'Oben, von links: Turmzimmer, Kinderzimmer, Schlafzimmer, Bad. Unten: Halle, Salon, Speisezimmer, Wintergarten. Johannes und Kemper sind leicht. Wo ist alles aus Glas?', 'Johannes ins {Turmzimmer}, Mama in den {Wintergarten}, Ilse ins {Bad} (darüber), Kemper in die {Halle}, Papa ins {Speisezimmer} (unter dem Schlafzimmer).'] },
    { id: 'n_klopf', title: 'Agathe Thorwalds Sekretär öffnen', when: () => fl().a2_dollSolved && !fl().a2_secOpen,
      tiers: [() => !fl().a2_schlafOpen ? 'Der kleine Schlüssel aus dem Puppenhaus trägt das Schild »Mama«. Das Schlafzimmer liegt im Flur oben.' : 'Der Sekretär hat ein Buchstabenschloss mit vier Rädern. Und in der Wand klopft es. Immer dieselben vier Gruppen.', 'Das Klopfen ist Morse. Johannes’ Pfadfinderbuch im Kinderzimmer hat die Tafel. Mitschrift im Journal: »Notiz: das Klopfen«.', '· = E, ·–·· = L, –··· = B, · = E. Das Wort ist {ELBE}.'] },
    { id: 'n_radio', title: 'Das Radio im Turmzimmer', when: () => RH.has('turmschluessel') && !fl().a2_radioDone,
      tiers: ['Der Turmschlüssel passt zur schmalen Tür am Ende des Flurs. Oben steht Johannes’ Radio.', 'Am Radio klebt ein Zettel: »Nicht auf 1919 stellen.« Und eine Kinderschrift fragt: warum nicht.', 'Stell die Skala auf {1919} und hör zu.'] },
    { id: 'n_kanne', title: 'Das Glänzen in der Kannenpflanze', when: () => fl().a2_sawKanne && !fl().a2_kanneDone,
      tiers: ['Im Kelch der Kannenpflanze im Wintergarten liegt etwas Metallisches, tief im klebrigen Saft. Mit bloßen Fingern komme ich nicht hin.', 'In der Küche hängt eine lange Zange am Haken.'] },
    { id: 'n_biblio', title: 'In die Bibliothek gelangen', when: () => RH.a2Phase() === 2 && !fl().a2_biblioOpen && fl().a2_triedBiblio,
      tiers: [() => fl().a2_radioDone ? 'Die Bibliothek hat jetzt ein Zahlenschloss. Vier Ziffern. Die Stimme im Radio hat vier Ziffern gezählt.' : 'Die Bibliothek ist mit einem Zahlenschloss gesichert. Vier Ziffern. Vielleicht finde ich sie oben im Haus.', 'Die Zahl lautet {2312}. Der dreiundzwanzigste Dezember.'] },
    { id: 'n_desk', title: 'Thorwalds Schreibtisch öffnen', when: () => fl().a2_biblioOpen && !fl().a2_deskOpen,
      tiers: [() => RH.has('schreibtischschluessel') ? 'Der klebrige Schlüssel mit »A. Th.« gehört zum Schreibtisch.' : 'Die Schublade ist verschlossen. Den Schlüssel hat jemand an einer Stelle versteckt, an die man nicht greifen will. Im Wintergarten.'] },
    { id: 'n_glyph', title: 'Die Notiz in der Schrift der Hörenden lesen', when: () => fl().a2_deskOpen && !fl().a2_glyphSolved,
      tiers: ['Sechs Zeichen. Zwei Vorlagen kenne ich: das achte Siegel, auf dem AUSCULTA in beiden Schriften steht, und das Namensschild am Puppenhaus: ILSE.', 'Aus dem Siegel: A, U, S, C, L, T. Aus dem Schild: I, L, S, E. Damit lässt sich jedes der sechs Zeichen lesen.', 'Das Wort ist {STILLE}.'] },
    { id: 'n_keller', title: 'Die Kellertür in der Küche', when: () => fl().a2_glyphSolved && !fl().a2_cellarOpen,
      tiers: ['Die Kellertür in der Küche hat ein Buchstabenschloss mit sechs Rädern. Thorwald nennt das Wort »für den Keller«.', '{STILLE}.'] },
    { id: 'n_wein', title: 'Das Weinregal im Keller', when: () => fl().a2_cellarOpen && !fl().a2_wineSolved,
      tiers: ['Unter dem Regal stehen Jahrgänge. Kemper hat auf die Menükarte geschrieben: »Die Reihenfolge der Weine ist die Reihenfolge der Tür.«', () => RH.S.docs.includes('a2_menu') ? 'Die Menükarte (Journal, Dokumente) nennt vier Weine, in der Reihenfolge des Essens.' : 'Die Menükarte liegt im Speisezimmer auf der Tafel.', 'Zieh die Flaschen {1928, 1921, 1919, 1911}, genau in dieser Reihenfolge.'] },
    { id: 'n_kemper', title: 'An Kemper vorbeikommen', when: () => fl().a2_wineSolved && !fl().a2_kemperPassed,
      tiers: ['Kemper steht vor dem Gang. Er hört nichts, seine Ohren sind verschlossen. Aber er sieht.', 'Er reagiert auf das Licht meiner Lampe. {Lampe aus [L]} und im Dunkeln an ihm vorbei. Oder ich löse es anders, mit dem Revolver.'] },
    { id: 'n_namen', title: 'Die Schlafenden beim Namen rufen', when: () => RH.world.id === 'a2_kammer' && fl().a2_kammerIntro && !fl().a2_namesDone,
      tiers: ['Thorwald sagt, wer seinen Namen hört, hört nicht mehr zu. Ich muss jede Maske dem richtigen Namen zuordnen. Im Journal unter »Gäste« steht, was ich weiß.', 'Gespräche verraten, was jemand ist; die Mäntel in der Garderobe, was jemand bei sich trug; Kempers Garderobenbuch, welcher Mantel wem gehört.', 'Eule: Seelhorst. Fuchs: Dethlefsen. Hase: Henny Brix. Reh: Agathe Thorwald. Fledermaus: Dr. Lohse. Luchs: Vera Morell.'] }
  ];
  A2.GOALS = GOALS;
  A2.goals = () => GOALS.filter(g => { try { return g.when(); } catch (e) { return false; } }).map(g => Object.assign({}, g, { title: typeof g.title === 'function' ? g.title() : g.title }));

  // Hinweise: Voss blättert in seinem Notizbuch
  const activeHints0 = RH.activeHints, openHints0 = RH.openHints, journalHeader0 = RH.journalHeader;
  RH.activeHints = () => RH.a2Active() ? A2.goals() : activeHints0();
  RH.journalHeader = () => RH.a2Active() ? (RH.a2Phase() === 0 ? 'Hamburg, Speicherstadt · 2. Februar 1932, 21 Uhr' : 'Villa Thorwald, Elbchaussee · Lichtmess 1932 · ' + A2.clock()) : (journalHeader0 ? journalHeader0() : null);
  RH.hintLabel = () => RH.a2Active() ? '[H] Ins Notizbuch sehen' : (RH.hubActive && RH.hubActive() ? '[H] Was steht an?' : '[H] Die Stimme fragen');
  RH.pauseHintLabel = () => RH.a2Active() ? 'Notizbuch (Hinweis)' : 'Die Stimme fragen (Hinweis)';
  A2.clock = () => RH.a2Phase() >= 2 ? (RH.a2Phase() === 3 ? 'nach Mitternacht' : 'Mitternacht vorbei') : 'vor Mitternacht';
  RH.openHints = async function () {
    if (!RH.a2Active()) return openHints0();
    const act = A2.goals();
    const nb = t => RH.say(t, { who: 'Voss (Notizbuch)' });
    if (!act.length) { await nb('Im Moment steht nichts im Notizbuch, was ich nicht schon weiß. Weiter.'); return; }
    const opts = act.slice(0, 5).map(h => h.title).concat(['Schon gut.']);
    const i = await RH.choose('Was steht im Notizbuch?', opts, { who: 'Voss' });
    if (i < 0 || i >= Math.min(5, act.length)) return;
    const h = act[i], S = RH.S;
    let tier = S.hintTier[h.id] || 0;
    if (tier > 0) tier = Math.min(tier - 1, h.tiers.length - 1);
    while (true) {
      const txt = h.tiers[Math.min(tier, h.tiers.length - 1)];
      if (tier >= (S.hintTier[h.id] || 0)) { S.hintTier[h.id] = tier + 1; S.hintsUsed++; }
      await nb(typeof txt === 'function' ? txt() : txt);
      if (tier >= h.tiers.length - 1) break;
      const more = await RH.choose(tier === h.tiers.length - 2 ? 'Die Lösung nachlesen?' : 'Genauer nachdenken?', ['Ja.', 'Nein, ich komme selbst darauf.'], { who: 'Voss' });
      if (more !== 0) break;
      tier++;
    }
  };

  /* ============================================================= Journal */
  RH.journalTabs = () => RH.a2Active() ? ['Ziele', 'Dokumente', 'Walzen', 'Gäste'] : null;
  RH.journalList2 = () => {
    if (!RH.a2Active()) return null;
    const have = f().a2_walzen || [];
    return A2.WALZEN.map((w, i) => ({ id: 'a2_' + w, label: have.includes(w) ? RH.DOCS['a2_' + w].title : '— Walze ' + (i + 1) + ' (nicht gefunden) —', locked: !have.includes(w) || !f().a2_phonoDone }));
  };
  RH.journalFound2 = () => RH.a2Active() ? 'Walzen: ' + (f().a2_walzen || []).length + ' / 10' : 'Gefunden: ' + RH.S.diary.length + ' / 12';
  RH.journalStat = () => RH.a2Active() ? '    Walzen: ' + (f().a2_walzen || []).length + '/10' : '    Tagebuchseiten: ' + RH.S.diary.length + '/12';
  // Tab 2 öffnet die Abschriften ohne Tagebuch-Prüfung; Tab 1 blendet Walzen aus
  const isWalze = d => RH.DOCS[d] && RH.DOCS[d].walze;
  RH.journalTab3 = function (c, x, y, w, h) {
    if (!RH.a2Active()) return false;
    F.draw(c, 'Die Gäste und ihre Masken', x + 12, y + 28, P.y3);
    const notes = f().a2_notes || {}, coats = f().a2_coats || {};
    A2.GUEST_ORDER.forEach((id, i) => {
      const g = A2.GUESTS[id], cx = x + 12 + (i % 2) * 176, cy = y + 42 + Math.floor(i / 2) * 44;
      c.drawImage(A2.portrait(id, true), cx, cy);
      F.draw(c, g.animal, cx + 32, cy, P.y4);
      const ns = Object.keys(notes[id] || {}).map(k => NOTES[id][k]);
      const lines = ns.length ? F.wrap(ns.join('; '), 136).slice(0, 3) : ['(noch nichts bemerkt)'];
      F.draw(c, lines.join('\n'), cx + 32, cy + 10, ns.length ? P.p3 : P.s3, { lh: 9 });
    });
    const cs = Object.keys(coats).map(Number).sort();
    F.draw(c, 'Garderobe: ' + (cs.length ? cs.map(n => n + ' ' + A2.COATS[n - 1].n.split(',')[0]).join(' · ') : 'noch nicht durchsucht'), x + 12, y + h - 30, P.s4);
    F.draw(c, F.wrap(RH.S.docs.includes('a2_garderobenbuch') ? 'Kempers Garderobenbuch: unter Dokumente.' : 'Wer welche Nummer hat, steht vermutlich bei Kemper.', w - 24)[0], x + 12, y + h - 18, P.s4);
    return true;
  };
  // Dokumentliste: Walzen nicht doppelt zeigen
  const docsFilter = () => { if (RH.S) RH.S.docs = RH.S.docs.filter(d => !isWalze(d)); };
  A2.docsFilter = docsFilter;
  RH.invRow = function (c, x, y) {
    if (!RH.a2Active()) return false;
    F.draw(c, 'Walzen', x + 14, y + 83, P.p2);
    const n = (f().a2_walzen || []).length;
    for (let i = 0; i < 10; i++) { const cx = x + 66 + i * 14; G.rect(c, cx, y + 82, 8, 10, i < n ? '#a8812e' : '#3a3a40'); G.hl(c, cx, y + 84, 8, i < n ? '#5a4214' : '#2a2a30'); }
    if (RH.has('siegel_acht')) { RH.drawSeal(c, x + 230, y + 87, 'x', 1, false); F.draw(c, 'VIII', x + 240, y + 83, P.y3); }
    return true;
  };

  /* ===================================================== Start und Ende */
  RH.startAct2 = () => RH.run(async () => {
    const fl = f(), w = RH.world;
    if (fl.a2_done) return;
    const first = !fl.a2_started;
    if (first) { fl.a2_started = true; fl.a2_phase = 0; fl.a2_walzen = []; fl.torchOff = false; fl.gunDrawn = false; }
    await RH.fade(1, 0.8);
    if (first) { await RH.CS.a2Intro(); return; }
    const sp = RH.ROOMS[fl.a2_lastRoom || 'a2_speicher'];
    w.load(fl.a2_lastRoom || 'a2_speicher', sp.spawn[0], sp.spawn[1], 3);
    await RH.fade(0, 0.8);
  });
  // Übergabe an Akte III
  RH.AKTE2_KEY = 'rabenhorst_akte2';
  RH.akte2Record = S => {
    const fl = S.f, pick = re => { const o = {}; for (const k in fl) if (re.test(k) && typeof fl[k] !== 'object') o[k] = fl[k]; return o; };
    return { v: 1, end: fl.a2_end || null, pass: fl.a2_pass || null, kemper: fl.a2_kemper || null, walzen: (fl.a2_walzen || []).length, details: Object.keys(fl.a2_seen || {}).length, ilse: { A: 'gerettet', B: 'verschwunden', C: 'beim_orden' }[fl.a2_end] || null, thorwald: { A: 'ertrunken', B: 'verschwunden', C: 'beim_orden' }[fl.a2_end] || null, seelhorst: { A: 'lebt', B: 'lebt', C: 'schuldet_voss' }[fl.a2_end] || null, flags: pick(/^a2_/) };
  };
  RH.writeAkte2 = () => { try { localStorage.setItem(RH.AKTE2_KEY, JSON.stringify(RH.akte2Record(RH.S))); } catch (e) { /* privater Modus */ } };
  // nach dem Ende: zurück ins Büro (Februar 1932)
  A2.backToOffice = async function () {
    const S = RH.S, fl = S.f;
    A2.ITEMS.forEach(id => RH.take(id));
    fl.gunDrawn = false; fl.torchOff = false; fl.a2_done = true; fl.a2_phase = 4;
    RH.writeAkte2();
    if (RH.writeAkte1) RH.writeAkte1();
    resetToWorld();
    const w = RH.world;
    w.load('buero_voss', 8.95 * TS, 5 * TS + 12, 3);
    S.playing = true;
    w.noHud = true;
    RH.fadeA = 1;
    await RH.run(async () => {
      await RH.fade(0, 1.6);
      await RH.CS.caption(['Berlin, Februar 1932', 'Detektei Lindner'], 3.4);
      await voss({ A: 'Ilse schläft bei Frau Lindner auf dem Sofa. Sie zählt im Schlaf. Bis acht. Dann fängt sie von vorn an.', B: 'Drei Tage. Ich weiß nicht, wo ich drei Tage lang war. Meine Schuhe waren voller Elbsand.', C: 'Seelhorst hat mir einen Brief geschickt. »In Dankbarkeit.« Ich habe ihn nicht geöffnet. Ich weiß, was drinsteht.' }[fl.a2_end] || 'Hamburg ist vorbei. Nichts ist vorbei.');
      await voss('Die Pinnwand. Hamburg kommt zu den geschlossenen Akten. Aber an der Wand hängt schon ein neuer Zettel. Prag.');
      w.noHud = false;
      RH.saveGame();
      RH.toast('Akte II abgeschlossen. Die {Pinnwand} wartet.');
    });
  };
  function resetToWorld() {
    RH.scenes.length = 0; RH.timers.length = 0; RH.lockCount = 0; RH.input.textMode = false;
    RH.world = new RH.World(); RH.push(RH.world);
  }

  /* =========================================================== Pinnwand */
  const m2 = RH.MISSIONS.find(m => m.id === 'akte2');
  if (m2) Object.assign(m2, {
    start: () => RH.startAct2(),
    running: () => !!(f().a2_started && !f().a2_done),
    done: () => !!f().a2_done,
    stamp: () => 'GESCHLOSSEN',
    result: () => ({ A: '{Ende I – Stille}\n\nDie Hörkammer steht unter Wasser. Thorwald blieb am Trichter. Ilse lebt und zählt.', B: '{Ende II – Ausculta}\n\nDu hast zugehört. Drei Tage fehlen dir. Ilse und ihr Vater sind verschwunden.', C: '{Ende III – Der Senator}\n\nSeelhorst hat aufgeräumt. Der Orden schuldet dir etwas. Das ist schlimmer, als ihm etwas zu schulden.' }[f().a2_end] || '') + '\n\nWachswalzen: ' + (f().a2_walzen || []).length + ' / 10.'
  });
  RH.MISSIONS.splice(1, 0, { id: 'akte3', kind: 'story', title: 'Akte III: Das Haus in Prag', place: 'Prag, Frühjahr 1932', when: () => !!f().a2_done,
    teaser: () => 'Eine Postkarte ohne Absender, Karlsbrücke bei Nacht. Auf der Rückseite acht kleine Kreise und ein Satz in einer Schrift aus Bögen und Punkten. Du kannst ihn lesen. Du weißt nicht, seit wann.' });

  // Büro-Gespräche nach Akte II
  const caseTopics0 = RH.caseTopics;
  RH.caseTopics = who => {
    const base = caseTopics0 ? caseTopics0(who) : [];
    const fl = RH.S && RH.S.f;
    if (!fl || !fl.a2_done) return base;
    const e = fl.a2_end;
    if (who === 'greta') return base.concat([{ id: 'a2_hamburg', label: 'Hamburg …', run: async s => {
      await s({ A: '»Das Mädchen hat heute Morgen gefragt, ob ich Klavier spiele. Ich habe gesagt, nur Grammophon. Sie hat gesagt, das sei gut, Grammophone hören nicht zu.«', B: '»Sie waren drei Tage fort und haben nicht angerufen. Wilhelm hat das einmal gemacht. Ein einziges Mal.« Sie sieht dich lange an. »Sie riechen nach Fluss, Herr Voss.«', C: '»Ein Herr mit grauem Bart hat Blumen geschickt. Für mich. Ich habe sie in den Ofen gesteckt. Ich mag keine Blumen von Männern, die nicht selbst kommen.«' }[e]);
    } }]);
    if (who === 'ruth' && fl.o2_ruth === 'verbuendet') return base.concat([{ id: 'a2_ruth', label: 'Die Villa an der Elbchaussee …', run: async s => {
      await s({ A: '»Die Hamburger Blätter schreiben von einem Wasserrohrbruch an der Elbchaussee. Ein Professor ertrunken, im eigenen Keller. Wasserrohrbruch, Voss. Ich habe in meinem Leben noch nie so gelacht.«', B: '»Die Villa Thorwald steht leer. Die Möbel sind noch drin, das Essen stand noch auf dem Tisch. Wie bei einem Schiff, das man treibend findet.«', C: '»Kein Wort in den Zeitungen. Nicht eines. Das ist die lauteste Stille, die ich je gelesen habe.«' }[e]);
    } }]);
    return base;
  };

  /* =============================================================== Debug */
  RH.dbg = RH.dbg || {};
  RH.dbg.akte2 = function (stage) {
    RH.scenes.length = 0; RH.timers.length = 0; RH.lockCount = 0; RH.fadeAnim = null; RH.fadeA = 0;
    let S = RH.newState(); S.inv = RH.STARTING_ITEMS.slice();
    Object.assign(S.f, { o_office: true, tutorialShown: true, ending: 'B', ambush: 'spared' });
    S = RH.makeHubState(S); S.f.o2_intro = true; S.playing = true;
    RH.S = S;
    const fl = S.f;
    Object.assign(fl, { a2_started: true, a2_phase: 0, a2_walzen: [] });
    let room = 'a2_speicher';
    if (stage >= 1) { Object.assign(fl, { a2_sealTaken: true, a2_phonoDone: true, a2_phase: 1 }); ['siegel_acht', 'kontorschluessel'].forEach(i => RH.give(i, true)); fl.a2_walzen.push('w1'); room = 'a2_vorgarten'; }
    if (stage >= 2) { Object.assign(fl, { a2_inside: true, a2_pass: 'ausculta', a2_masked: true, a2_thorwaldMet: true, a2_midnight: true, a2_phase: 2, a2_talked: { eule: 1, fuchs: 1, hase: 1, reh: 1, fledermaus: 1, luchs: 1 } }); RH.give('maske', true); room = 'a2_salon'; }
    if (stage >= 3) { Object.assign(fl, { a2_mewesOpen: true, a2_upstairs: true, a2_dollSolved: true, a2_schlafOpen: true, a2_secOpen: true, a2_radioDone: true, a2_biblioOpen: true, a2_kanneDone: true, a2_deskOpen: true, a2_glyphSolved: true, a2_cellarOpen: true, a2_wineSolved: true, a2_kemperPassed: true }); room = 'a2_keller'; }
    RH.world = new RH.World(); RH.push(RH.world);
    const sp = RH.ROOMS[room].spawn; RH.world.load(room, sp[0], sp[1], 3);
  };
})();
