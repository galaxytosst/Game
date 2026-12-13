/* =========================================================================
   RABENHORST – Nebenfall „Zimmer 14“ (Hotel Fortuna, gegenüber der Detektei)
   Annahme über Greta am Empfang; auch vor dem Prolog möglich.
   Lösung (Spoiler): Nachtportier Albert Kranz, über die Tapetentür aus
   Zimmer 15 (Schlüssel 15 hing am Brett, Wolter war in der Weinstube),
   Motiv: Schulden bei Fehling (240 RM).
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, UI = RH.ui;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const CID = 'z14';
  const S = () => RH.caseState(CID);
  const f = () => RH.S.f;
  const post = () => !!(RH.S && RH.S.f.prologDone);
  const say = t => RH.say(t);
  const voss = t => RH.say(t, { who: 'Voss' });
  const clue = (id, q) => RH.clue(CID, id, q);
  const has = id => RH.hasClue(CID, id);
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);
  // Datum: vor dem Prolog Dezember 1931, sonst Januar 1932
  const D = s => (s || S()).pre
    ? { night: '20. auf den 21. Dezember', day: '21. Dezember 1931', due: '31.12.', paper: '23. Dezember 1931', paper2: '9. Januar 1932' }
    : { night: '11. auf den 12. Januar', day: '12. Januar 1932', due: '31.1.', paper: '14. Januar 1932', paper2: '2. Februar 1932' };

  /* --------------------------------------------------------- Kleinkram */
  RH.artDef('pokerstand', {
    w: 8, h: 24, foot: [1, 18, 6, 6], hires: true, key: o => 'poker' + (o.clean ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 8, 46, 6, 2, 0.4);
      G.ellipse(c, 8, 44, 6, 2, '#2a2a30'); G.vl(c, 8, 8, 36, '#3a3a42');
      G.line(c, 4, 6, 5, 40, '#4a4a52'); G.line(c, 12, 4, 11, 40, o.clean ? '#9a9aa2' : '#4a4a52'); G.line(c, 12, 4, 14, 2, o.clean ? '#9a9aa2' : '#4a4a52');
      G.circle(c, 8, 6, 2, '#a8812e');
    }
  });

  /* =============================================================== Personen */
  const LOOK = {
    ostrowski: { skin: '#e0b898', hair: '#6a6a70', hs: 'bun', old: true, coat: '#2a2a36', skirt: '#2a2a36', shirt: '#d8d4c8', buttons: '#a8812e', glasses: true, bg: '#1c1820' },
    kranz: { hair: '#4a4038', hs: 'side', beard: 'mu', coat: '#2a3a5a', coat2: '#2a3a5a', legs: '#1a2236', buttons: '#d4ab48', hat: 'portier', hatC: '#2a3a5a', shirt: '#e8e4dc', prop: 'pipe', old: true, lapel: false },
    lene: { hair: '#8a5a2a', hs: 'bun', coat: '#2a2630', skirt: '#2a2630', apron: '#e8e4dc', shirt: '#e8e4dc', hat: 'kerchief', hatC: '#e8e4dc', prop: 'rag' },
    wolter: { hair: '#c8c4c0', hs: 'bald', beard: 'full', glasses: true, coat: '#3a2e26', legs: '#2a2420', shirt: '#e8e4dc', tie: '#4a1e24', old: true }
  };

  const sp = RH.defCase({
    id: CID, title: 'Zimmer 14',
    when: s => D(s).day,
    entry: ['z14_loge', 5.5, 6.4, 3],
    exitPrompt: 'Die Tür zur Straße. Gegenüber brennt Licht in der Detektei.',
    summary: s => 'Konrad Fehling, 52, Handelsvertreter für Schreibmaschinen, seit 1917 Dauergast im Hotel Fortuna. In der Nacht vom ' + D(s).night + ' tot in Zimmer 14 gefunden, am Kamin, mit einer Kopfwunde. Die Tür war von innen verriegelt.\n\nDas Revier sagt: betrunken gestolpert, gegen den Kaminsims gefallen. Unfall.\n\nFrau Ostrowski, die Wirtin, glaubt das nicht.\n\n{Zu klären:} Wer war es? Wie kam er in ein verriegeltes Zimmer? Und warum?',
    people: {
      ostrowski: { name: 'Mathilde Ostrowski', role: 'Wirtin des Hotel Fortuna', look: LOOK.ostrowski,
        bio: 'Führt das Hotel seit dem Tod ihres Mannes 1924. Kennt jeden Gast beim Namen und jede Diele beim Knarren. Hat dich gerufen.',
        meet: s => s.pre ? '»Herr Kommissar. Gut, dass Sie kommen. Ich sehe Ihr Licht jede Nacht von meinem Fenster aus. Ich habe mir gedacht: Wer so lange wach ist, der sieht auch genauer hin.«' : '»Herr Voss. Ich sehe Ihr Licht jede Nacht von meinem Fenster aus. Wer so lange wach ist, sieht genauer hin. Hoffe ich.«',
        greet: '»Haben Sie schon etwas?«',
        topics: [
          { id: 'what', label: 'Was ist passiert?', run: async (s, st) => {
            await s('»Herr Fehling. Zimmer 14, seit vierzehn Jahren. Heute früh um sieben wollte Lene ihm den Kaffee bringen. Die Tür war verriegelt, er hat nicht geantwortet.«');
            await s('»Kranz hat die Tür aufgebrochen. Da lag er. Am Kamin. Das Revier war um neun da, ein junger Wachtmeister hat in das Zimmer gesehen, eine Weinbrandflasche gefunden und „Unfall“ gesagt.«');
            await s('»Herr Fehling hat nie mehr als ein Glas getrunken. Nie. Und er ist in vierzehn Jahren nicht ein einziges Mal gestolpert.«');
            clue('a_ostrowski');
          } },
          { id: 'guests', label: 'Wer war heute Nacht im Haus?', run: async s => {
            await s('»Im ersten Stock nur zwei Gäste. Herr Fehling in der 14 und Dr. Wolter in der 15, ein Zahnarzt aus Breslau. Die beiden haben jeden Abend Schach gespielt.«');
            await s('»Lene, unser Zimmermädchen, hat um zehn Feierabend gemacht. Kranz hatte Nachtdienst, wie immer. Ich selbst schlafe im Erdgeschoss hinter der Küche. Ich habe nichts gehört.«');
          } },
          { id: 'doors', label: 'Gibt es noch einen Weg in Zimmer 14?', run: async s => {
            await s('»Durchs Fenster? Erster Stock, darunter das Glasdach der Wäscherei. Da wäre jeder durchgebrochen.«');
            await s('Sie zögert. »Früher, vor dem Umbau 1925, waren 14 und 15 ein Appartement. Die Verbindungstür ist zutapeziert. Das weiß kaum noch einer.«');
            await voss('Wer weiß es?');
            await s('»Ich. Mein verstorbener Mann. Und das Personal, das damals schon hier war.« Sie denkt nach. »Lene ist erst seit zwei Jahren bei uns.«');
            clue('a_umbau');
          } },
          { id: 'money', label: 'Hatte Fehling Feinde?', run: async s => {
            await s('»Feinde? Er war ein Handelsvertreter. Er hat Schreibmaschinen verkauft und Witze erzählt, die niemand verstanden hat.«');
            await s('»Er hat dem Personal manchmal Geld geliehen. Zu Zinsen, das muss man sagen. Ich habe es nicht gern gesehen. Aber wer bin ich, dass ich meinen Leuten verbiete, über den Monat zu kommen?«');
          } }
        ],
        show: {
          b_kopf: async s => { await s('Sie sieht das Foto nur kurz an und dreht es um. »Er war ein ordentlicher Mensch. Er hätte sich nie den Kopf am Kamin angeschlagen. Er hat nie getrunken, das sage ich doch die ganze Zeit.«'); },
          b_weinbrand: async s => { await s('»Übergossen?« Sie presst die Hand auf den Mund. »Dann hat es jemand gewollt, dass es so aussieht. Jemand, der wusste, dass das Revier es glaubt.«'); },
          block: async s => { await s('Sie liest die Zeile zweimal. »A. K. Zweihundertvierzig Mark.« Sie setzt sich. »Albert. Das ist mehr, als er in drei Monaten verdient.«'); },
          schuldbuch: async s => { await s('»Lene, zwanzig Mark, erlassen. Das sieht ihm ähnlich, zu Weihnachten den Großzügigen zu spielen.« Ihr Finger bleibt auf der anderen Zeile liegen. »Und Kranz. Dreimal gemahnt.«'); },
          tapetentuer: async s => { await s('»Die Tür ist also noch da.« Sie ist blass. »Ich hätte sie zumauern lassen sollen. Mein Mann wollte das Geld sparen.«'); },
          schach: async s => { await s('»Herr Fehling hätte nie eine Figur falsch hingestellt. Er hat sie abgestaubt, jeden Morgen. Wer das aufgestellt hat, hat von Schach keine Ahnung.«'); }
        },
        shrug: '»Damit kann ich nichts anfangen, Herr Kommissar. Ich führe ein Hotel, keine Mordkommission.«',
        bye: '»Ich bin unten in der Loge, wenn Sie mich brauchen. Ich schlafe heute ohnehin nicht.«' },

      kranz: { name: 'Albert Kranz', role: 'Nachtportier', look: LOOK.kranz,
        bio: s => 'Seit 1919 im Haus, Nachtdienst von acht bis acht. Pfeife, Livree, Schnurrbart. Höflich auf eine Art, die nichts verrät.' + (RH.hasClue(CID, 'block') ? '\n\nSchuldet Fehling 240 Mark.' : ''),
        meet: '»Guten Abend, der Herr. Herr Kranz, Nachtportier. Frau Ostrowski sagte, dass Sie kommen.« Er nimmt die Pfeife aus dem Mund. »Eine schlimme Sache.«',
        greet: '»Der Herr wünscht?«',
        topics: [
          { id: 'night', label: 'Erzählen Sie von der Nacht.', run: async (s, st) => {
            await s('»Ruhig. Um zehn ist Lene gegangen, um elf vor zehn hat Dr. Wolter seinen Schlüssel abgegeben und ist hinüber in die Weinstube. Um halb zwölf mein Rundgang, wie jede Nacht. Um zwanzig vor eins kam der Doktor zurück.«');
            await s('»Ich habe die ganze Nacht in der Loge gesessen. Außer beim Rundgang. Steht alles im Nachtbuch.«');
            clue('a_kranz');
          } },
          { id: 'round', label: 'Wohin führt Ihr Rundgang?', when: st => RH.hasClue(CID, 'a_kranz'), run: async s => {
            await s('»Erdgeschoss. Küche, Hintertür, Wäscherei. Zehn Minuten.«');
            await voss('Und der erste Stock?');
            await s('»Nicht nötig. Die Gäste im ersten Stock schließen selbst ab.« Er zieht an der Pfeife, die längst aus ist.');
          } },
          { id: 'door', label: 'Sie haben heute früh die Tür aufgebrochen.', run: async s => {
            await s('»Lene kam herunter und sagte, Herr Fehling macht nicht auf. Ich bin hoch, die Tür war von innen verriegelt. Der Riegel, nicht nur das Schloss. Ich habe mich dagegengeworfen.« Er reibt sich die Schulter. »Dann lag er da.«');
            clue('riegel');
          } },
          { id: 'fehling', label: 'Wie war Fehling so?', run: async s => {
            await s('»Ein guter Gast. Pünktlich mit der Rechnung. Hat gern erzählt.« Eine Pause, eine Spur zu lang. »Ein guter Gast.«');
          } }
        ],
        show: {
          b_fasern: async s => { await s('»Fasern. Wolle gibt es überall.« Er zieht den Ärmel seiner Livree über das Handgelenk. Am Aufschlag ist das blaue Tuch aufgeraut, als hätte jemand daran gezerrt.'); },
          b_kopf: async s => { await s('»Der Kamin hat scharfe Kanten. Das habe ich Frau Ostrowski oft gesagt.« Er stopft seine Pfeife. Es dauert lange.'); },
          block: async s => {
            await s('Er sieht das Blatt an und dann dich. »A. K. Das kann jeder sein.«');
            await voss('A. K., 240 Mark, fällig zum Monatsende. Wie viele A. K. arbeiten in diesem Hotel?');
            await s('»… Ich habe ihm Geld geschuldet. Na und? Halb Kreuzberg schuldet irgendwem Geld. Deshalb schlägt man niemanden tot.«');
            clue('a_kranz_geld');
          },
          schuldbuch: async s => { await s('»Dreimal gemahnt. Ja. Er wollte zu Frau Ostrowski gehen. Dann wäre ich die Stelle los gewesen.« Er merkt, was er gesagt hat. »Aber ich hätte bezahlt. Irgendwie.«'); clue('a_kranz_geld', true); },
          asche: async s => { await s('»Pfeifenasche? In der 15?« Er lacht, zu laut. »Dr. Wolter wird Besuch gehabt haben.«'); await voss('Der Doktor raucht nicht. Er kann den Geruch nicht ausstehen, sagt er.'); await s('Kranz schweigt. Seine Hand tastet nach der Pfeife in der Westentasche und lässt sie dann liegen.'); },
          tapetentuer: async s => { await s('»Eine Tür? Davon weiß ich nichts.«'); await voss('Sie sind seit 1919 im Haus. Der Umbau war 1925.'); await s('»… Ich habe es vergessen. Man vergisst Dinge, der Herr.«'); },
          nachtbuch: async s => { await s('»Steht alles drin. Ordentlich, wie es sich gehört.«'); await voss('Schlüssel 15 hing von 22:50 bis 0:40 am Brett. Und Sie waren um 23:30 auf Rundgang. Allein.'); await s('»Das ist jede Nacht so.«'); },
          schach: async s => { await s('»Schach? Ich spiele Skat, der Herr. Schach ist was für Doktoren.«'); }
        },
        shrug: '»Ich weiß nicht, was der Herr damit meint.«',
        bye: '»Gute Nacht, der Herr.«' },

      lene: { name: 'Lene Brückner', role: 'Zimmermädchen', look: LOOK.lene,
        bio: s => 'Seit zwei Jahren im Fortuna. Wohnt bei ihrer Mutter in Neukölln. Hat Fehling heute früh gefunden.' + (RH.hasClue(CID, 'schuldbuch') ? '\n\nSchuldete Fehling 20 Mark. Er hat sie ihr erlassen.' : ''),
        meet: 'Das Mädchen am Wäschewagen fährt zusammen. »Entschuldigung. Ich bin Lene. Ich soll das Zimmer, ich meine, ich darf das Zimmer noch nicht machen, hat die Polizei gesagt.« Ihre Augen sind rot.',
        greet: '»Ja, Herr Kommissar?«',
        topics: [
          { id: 'found', label: 'Sie haben ihn gefunden?', run: async s => {
            await s('»Um sieben, mit dem Kaffee. Er hat nicht aufgemacht. Ich habe Herrn Kranz geholt. Herr Kranz hat die Tür aufgebrochen, und dann …«');
            await s('»Er lag am Kamin. Und das Schachbrett stand ganz ordentlich da. Das ist mir komisch vorgekommen. Wenn Herr Fehling am Brett saß, war da immer ein Durcheinander, Zettel und Krümel und alles.«');
            clue('a_lene');
          } },
          { id: 'when', label: 'Wann sind Sie gestern gegangen?', run: async s => {
            await s('»Um fünf nach zehn. Ich stemple immer, Frau Ostrowski will das so. Dann mit der Straßenbahn nach Neukölln. Meine Mutter hat auf mich gewartet.«');
            await s('»Die Stempelkarte hängt unten neben der Uhr. Sie können nachsehen.«');
          } },
          { id: 'fehling', label: 'Mochten Sie Herrn Fehling?', run: async s => {
            await s('Sie wird rot. »Er hat mir mal Geld geliehen, als Mutter krank war. Zwanzig Mark. Letzte Woche hat er gesagt, ich soll es vergessen. Weihnachten, hat er gesagt.«');
            await s('»Er konnte nett sein. Zu mir. Zu anderen nicht immer.«');
          } }
        ],
        show: {
          schuldbuch: async s => { await s('»Da steht es. „Erlassen.“« Sie weint jetzt doch. »Er hat es wirklich aufgeschrieben.«'); },
          block: async s => { await s('»A. K.?« Sie sieht zur Treppe. »Herr Kranz hat ihn letzte Woche angeschrien. Im Flur. Ich habe so getan, als hätte ich nichts gehört.«'); clue('a_lene_streit'); },
          stempelkarte: async s => { await s('»Sehen Sie? Zweiundzwanzig Uhr fünf. Ich war nicht mehr hier.«'); },
          schach: async s => { await s('»Ich kann kein Schach. Ich staube die Figuren nur ab.«'); }
        },
        shrug: '»Ich weiß nicht … Ich bin doch nur das Zimmermädchen.«',
        bye: '»Darf ich jetzt nach Hause?«' },

      wolter: { name: 'Dr. Ignaz Wolter', role: 'Zahnarzt aus Breslau, Gast in Zimmer 15', look: LOOK.wolter,
        bio: s => 'Kommt jeden Winter für zwei Wochen nach Berlin, zu einem Fachkongress, der seit Jahren nicht mehr stattfindet. Spielte jeden Abend mit Fehling Schach. Raucht nicht.' + (RH.hasClue(CID, 'rechnung') ? '\n\nWar von 22:58 bis 0:34 in der Weinstube Merkle.' : ''),
        meet: 'Ein alter Herr mit weißem Bart sitzt auf der Bettkante, im Schoß ein Schachbuch. »Sie sind der Detektiv. Setzen Sie sich nicht, das Zimmer ist zu klein für zwei.«',
        greet: '»Ja?«',
        topics: [
          { id: 'chess', label: 'Sie haben mit Fehling Schach gespielt.', run: async s => {
            await s('»Jeden Abend einen Zug. Eine Hauspartie, seit dem vierzehnten Dezember. Er hat Weiß, ich Schwarz. Er notiert, ich vergesse.«');
            await s('»Gestern Abend haben wir gestritten. Er hat behauptet, ich hätte einen Zug zurückgenommen. Unsinn. Ich bin danach in die Weinstube gegangen, um mich zu beruhigen.«');
            clue('a_wolter');
          } },
          { id: 'bar', label: 'Wann waren Sie in der Weinstube?', run: async s => {
            await s('»Kurz vor elf bis kurz nach halb eins. Die Rechnung steckt noch in meinem Mantel. Ich hebe Rechnungen auf. Mein Steuerberater ist ein Sadist.«');
          } },
          { id: 'smoke', label: 'Rauchen Sie?', run: async s => {
            await s('»Um Gottes willen. Ich bin Zahnarzt. Wissen Sie, wie Raucherzähne aussehen? Ich kann den Geruch nicht ausstehen.«');
            await s('Er rümpft die Nase. »Als ich heute Nacht zurückkam, roch es hier übrigens nach Pfeife. Ich habe das Fenster aufgerissen. Ich dachte, es zieht vom Flur herein.«');
            clue('a_wolter_rauch');
          } },
          { id: 'book', label: 'Was lesen Sie da?', run: async s => {
            await s('»Tarrasch, „Das Schachspiel“. Für Anfänger. Fehling war ein Anfänger, der sich für einen Meister hielt.« Er reicht dir das Buch. Eine Seite hat ein Eselsohr.');
            clue('schachbuch');
          } }
        ],
        show: {
          b_fasern: async s => { await s('»Dunkelblaue Wolle.« Er tippt auf seinen braunen Ärmel. »Ich trage seit dreißig Jahren Braun. Blau trägt in diesem Haus nur einer, und der hat Messingknöpfe.«'); },
          schach: async s => { await s('Er sieht lange auf deine Skizze. »Ein Bauer auf der Grundreihe. Die Dame auf d1.« Er lacht leise. »Das hat ein Mensch aufgestellt, der nie im Leben gespielt hat. Fehling hätte sich im Grab umgedreht. Er wird sich noch umdrehen.«'); },
          tapetentuer: async s => { await s('»Eine Tür hinter meinem Schrank?« Er steht auf, sieht nach, setzt sich wieder. »Ich habe zwei Wochen neben einer Tür geschlafen. Wie im Märchen. In einem schlechten Märchen.«'); },
          asche: async s => { await s('»Sehen Sie. Ich sagte doch, es roch nach Pfeife. Ich bilde mir nichts ein.«'); },
          rechnung: async s => { await s('»Weinstube Merkle. Drei Viertel Mosel und ein Käsebrot. Ich bin ein bescheidener Mensch.«'); }
        },
        shrug: '»Und? Fehling hätte jetzt einen Witz gemacht. Ich nicht.«',
        bye: '»Schließen Sie die Tür hinter sich. Ich traue diesem Haus nicht mehr.«' }
    },
    clues: {
      b_kopf: { t: 'Kopfwunde: hakenförmig, über der Hutkrempe', cat: 'spur', text: 'Platzwunde am Scheitel, 4 cm, hakenförmig, am Ende ein tiefer Einstich. Sie liegt über der Hutkrempe. Hutkrempenregel: Sturzwunden liegen meist darunter, Schlagwunden darüber. Die Kante des Kaminsimses ist gerade. Der Schürhaken nicht.' },
      b_haende: { t: 'Hände: keine Schürfungen', cat: 'spur', text: 'Handflächen und Handballen ohne Schürfung, ohne Prellung. Wer stolpert, fängt sich mit den Händen ab. Fehling hat das nicht getan. Er war schon bewusstlos, als er auf den Teppich fiel.' },
      b_fasern: { t: 'Unter den Nägeln: dunkelblaue Wollfasern', cat: 'spur', text: 'Unter den Nägeln der rechten Hand dunkle Wollfasern, grob gewebt wie Uniformtuch, laut Bericht dunkelblau. Fehling trug einen grauen Anzug. Er hat im letzten Moment nach jemandem gegriffen.' },
      b_weinbrand: { t: 'Weinbrand nur außen', cat: 'spur', text: 'Weinbrand an Kinn, Kragen und Hemdbrust, in Streifen nach unten gelaufen. Aus dem Mund kein Alkoholgeruch, notiert der Polizeiarzt. Fehling hat nicht getrunken. Jemand hat ihm den Weinbrand übergegossen, als er schon lag.' },
      a_ostrowski: { t: 'Frau Ostrowski: Fehling trank nie', cat: 'aussage', text: 'Fehling trank nie mehr als ein Glas. In vierzehn Jahren ist er nicht ein einziges Mal gestolpert. Das Revier hat eine Weinbrandflasche gefunden und daraus einen Unfall gemacht.' },
      a_umbau: { t: 'Frau Ostrowski: der Umbau 1925', cat: 'aussage', text: 'Bis 1925 waren Zimmer 14 und 15 ein Appartement. Die Verbindungstür wurde nur zutapeziert. Davon weiß kaum jemand: die Wirtin und das Personal, das schon vor 1925 im Haus war. Kranz ist seit 1919 da, Lene erst seit zwei Jahren.' },
      riegel: { t: 'Tür 14: von innen verriegelt', cat: 'spur', text: 'Der Riegel war innen vorgeschoben, nicht nur das Schloss zu. Kranz hat die Tür am Morgen aufgebrochen, der Rahmen ist gesplittert. Durch diese Tür ist in der Nacht niemand hinausgegangen.' },
      tatort: { t: 'Kaminsims: Blut an der Kante', cat: 'spur', text: 'Blut an der Kante des Kaminsimses, ein dunkler Fleck auf dem Teppich darunter. So sieht ein Sturz aus. Oder jemand, der einen Sturz aussehen lassen will.' },
      haken: { t: 'Schürhaken: als einziger geputzt', cat: 'spur', text: 'Im Kaminbesteck ist der Schürhaken blank geputzt, Schaufel und Zange sind verrußt. Im Ziermuster am Griff klebt ein brauner Rest, den der Lappen nicht erreicht hat.\n\nKein Sturz. Ein Schlag. Und danach hat jemand sauber gemacht.' },
      notation: { t: 'Fehlings Partieblatt', cat: 'dok', text: 'Hauspartie Fehling (Weiß) gegen Dr. Wolter (Schwarz), begonnen am 14. Dezember. Ein Zug pro Abend.\n\n… 21. Sf3 Lg4\n22. Le2 Sc6\n23. Dd3\n\nDen 23. Zug hat Fehling gestern Abend notiert, nach dem Streit mit Wolter. Dd3: Die Dame zieht von d1 nach d3.' },
      schachbuch: { t: 'Wolters Schachbuch', cat: 'dok', text: 'Tarrasch, „Das Schachspiel“. Eine Seite mit Eselsohr:\n\n„Die Bauern ziehen nur vorwärts. Ein Bauer kann daher nie auf der eigenen Grundreihe stehen; erreicht er die gegnerische, wird er umgewandelt.“\n\nAm Rand, in Wolters Schrift: »Für F.!«' },
      schach: { t: 'Schachbrett: falsch aufgestellt', cat: 'spur', text: 'Zwei Fehler auf dem Brett:\n\nDie weiße Dame steht auf d1, obwohl Fehling gestern Abend „23. Dd3“ notiert hat. Der Zug fehlt.\n\nEin weißer Bauer steht auf f1, der eigenen Grundreihe. Das ist im Schach unmöglich.\n\nDas Brett ist in der Nacht umgefallen, und jemand hat die Figuren wieder aufgestellt, um es ordentlich aussehen zu lassen. Jemand, der kein Schach kann. Wolter kann es.' },
      block: { t: 'Durchgeriebener Schreibblock', cat: 'spur', text: s => 'Das oberste Blatt ist abgerissen. Auf dem nächsten haben sich die Buchstaben durchgedrückt:\n\n»A. K. – 240 RM\nfällig ' + D(s).due + '\nLETZTE FRIST – sonst zu Frau O.«\n\nJemand hat das Blatt mitgenommen. Aber nicht gewusst, dass ein Bleistift Spuren hinterlässt.' },
      kalender: { t: 'Fehlings Taschenkalender', cat: 'dok', text: 'In der Innentasche seines Mantels. Termine bei Bürobedarfshändlern, Geburtstage, Schachzüge. Auf der letzten Seite:\n\n»Koffer: 3 – 1 – 4, rückwärts!«' },
      schuldbuch: { t: 'Schuldbuch aus dem Musterkoffer', cat: 'dok', text: s => 'Ein schwarzes Heft unter den Schreibmaschinenprospekten. Fehlings Darlehen an das Personal des Hauses:\n\n»Brückner, L.: 20 RM – erlassen, Weihnachten.\nKranz, A.: 240 RM, 8 % monatl. – gemahnt 1.12., 8.12., 15.12. – Frist ' + D(s).due + ', dann Frau O.«\n\nWer Frau Ostrowski davon erzählt bekommt, verliert die Stelle. Wer die Stelle verliert, verliert das Zimmer unterm Dach.' },
      kratzer: { t: 'Kratzspuren vor Wolters Schrank', cat: 'spur', text: 'Frische, helle Kratzer in den Dielen vor dem Kleiderschrank in Zimmer 15, im Bogen. Jemand hat den schweren Schrank verschoben. Und wieder zurück.' },
      tapetentuer: { t: 'Die Tapetentür zwischen 14 und 15', cat: 'spur', text: 'Hinter Wolters Schrank: eine zutapezierte Verbindungstür nach Zimmer 14. Die Tapete ist an den Kanten sauber aufgeschnitten, frisch. Der Riegel auf der Seite von 15 ist geölt.\n\nSo kam man in ein von innen verriegeltes Zimmer und wieder hinaus. Aber nur, wenn Zimmer 15 leer war. Und man den Schlüssel zu 15 hatte.' },
      asche: { t: 'Pfeifenasche in Zimmer 15', cat: 'spur', text: 'Vor dem Schrank in Zimmer 15 ein Häufchen kalter Pfeifenasche, grob, mit halb verkohlten Krümeln. Dr. Wolter raucht nicht und kann den Geruch nicht ausstehen.' },
      pfeife: { t: 'Kranz’ Pfeifentabak', cat: 'spur', text: 'In der Portierloge eine Dose „Schwarzer Krauser“, grober Krüllschnitt. Dieselben halb verkohlten Krümel wie in der Asche vor Wolters Schrank.' },
      nachtbuch: { t: 'Das Nachtbuch der Loge', cat: 'dok', text: s => 'Nacht vom ' + D(s).night + ', in Kranz’ Schrift:\n\n22:05  L. Brückner Feierabend (Stempeluhr)\n22:50  Schlüssel 15 abgegeben, Dr. W. in die Weinstube\n23:30  Rundgang, A. K.\n0:40   Schlüssel 15 an Dr. W.\n7:10   Zi. 14 verriegelt, aufgebrochen. Hr. F. tot.\n\nZwischen 22:50 und 0:40 hing der Schlüssel zu Zimmer 15 am Brett hinter Kranz’ Rücken.' },
      stempelkarte: { t: 'Lenes Stempelkarte', cat: 'dok', text: 'Stempelkarte L. Brückner, gestern: Kommen 14:02, Gehen 22:05. Die Stechuhr hängt neben der Hintertür. Danach Straßenbahn nach Neukölln; ihre Mutter hat auf sie gewartet.' },
      rechnung: { t: 'Wolters Rechnung aus der Weinstube', cat: 'dok', text: 'Weinstube Merkle, Oranienstraße. Tisch 4: 3 Viertel Mosel, 1 Käsebrot. Eingang 22:58 (Garderobenmarke), bezahlt 0:34. Wolter war während der ganzen Zeit dort.' },
      a_kranz: { t: 'Kranz: „die ganze Nacht in der Loge“', cat: 'aussage', text: 'Kranz will die Loge nur zum Rundgang um 23:30 verlassen haben. Der Rundgang führe durchs Erdgeschoss, nicht in den ersten Stock.' },
      a_kranz_geld: { t: 'Kranz gibt die Schulden zu', cat: 'aussage', text: 'Kranz gibt zu, Fehling Geld geschuldet zu haben. Fehling wollte zu Frau Ostrowski gehen. Dann wäre Kranz die Stelle los gewesen.' },
      a_lene: { t: 'Lene: das ordentliche Schachbrett', cat: 'aussage', text: 'Lene fand das Schachbrett „ganz ordentlich“. Sonst lagen immer Zettel und Krümel daneben, wenn Fehling spielte.' },
      a_lene_streit: { t: 'Lene: Kranz hat Fehling angeschrien', cat: 'aussage', text: 'Letzte Woche hat Kranz Fehling im Flur angeschrien. Lene hat so getan, als hätte sie nichts gehört.' },
      a_wolter: { t: 'Wolter: Streit um einen Zug', cat: 'aussage', text: 'Wolter und Fehling haben gestern Abend um einen Zug gestritten. Danach ging Wolter in die Weinstube, „um sich zu beruhigen“.' },
      a_wolter_rauch: { t: 'Wolter: Pfeifengeruch in Zimmer 15', cat: 'aussage', text: 'Als Wolter um 0:40 zurückkam, roch sein Zimmer nach Pfeife. Er raucht nicht und hat das Fenster aufgerissen.' }
    },
    autopsy: {
      name: 'Konrad Fehling', tod: 'Tod zwischen 23 und 1 Uhr. Laut Revier: Sturz gegen den Kamin, betrunken.',
      head: 'Konrad Fehling, 52, Handelsvertreter. Leichenschau am Fundort, Hotel Fortuna, Zimmer 14, 7:40 Uhr, Dr. Brehm, Polizeiarzt. Tod zwischen 23 und 1 Uhr. Vermerk des Reviers: „Sturz gegen den Kamin, betrunken.“',
      scene: (c, x, y, w, h, S) => {
        R(c, x, y, w, h, S[3]);
        for (let j = 0; j < h; j += 8) for (let i = (j / 8) % 2 * 8; i < w; i += 16) { G.px(c, x + i + 4, y + j + 4, S[2]); G.px(c, x + i + 3, y + j + 4, S[2]); G.px(c, x + i + 5, y + j + 4, S[2]); G.px(c, x + i + 4, y + j + 3, S[2]); G.px(c, x + i + 4, y + j + 5, S[2]); }
        R(c, x, y, 70, 26, S[1]); R(c, x, y + 22, 74, 5, S[5]); G.hl(c, x, y + 22, 74, S[7]); R(c, x + 18, y + 4, 32, 18, S[0]);
        c.globalAlpha = 0.8; G.ellipse(c, x + 30, y + 62, 11, 7, S[0]); G.ellipse(c, x + 38, y + 50, 5, 3, S[1]); c.globalAlpha = 1;
        RH.drawCorpse(c, x + 30, y + 58, { coat: 5, legs: 4, hair: 1, shirt: 7 });
        for (let k = 0; k < 3; k++) G.line(c, x + 120 + k, y + 82, x + 136 + k, y + 72, S[k === 1 ? 7 : 5]);
        R(c, x + 134, y + 70, 4, 3, S[1]);
        R(c, x + 122, y + 24, 30, 4, S[1]); G.vl(c, x + 126, y + 28, 22, S[1]); G.vl(c, x + 148, y + 28, 22, S[1]);
      },
      finds: [
        { x: 36, y: 52, label: 'Scheitel', clue: 'b_kopf', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[5]);
          for (let i = 0; i < 70; i++) { const a = (i * 37) % w, b = (i * 53) % h; if (Math.abs(a - 88) < 26 && Math.abs(b - 38) < 14) continue; G.line(c, x + a, y + b, x + a + 9, y + b + 3, S[1]); }
          for (let k = 0; k < 3; k++) { G.line(c, x + 62, y + 30 + k, x + 98, y + 32 + k, S[0]); G.line(c, x + 98, y + 32 + k, x + 108 - k, y + 46, S[0]); }
          G.circle(c, x + 106, y + 48, 3, S[0]); G.ring(c, x + 106, y + 48, 4, S[2]);
          for (let i = 0; i < w; i += 8) G.hl(c, x + i, y + 64, 5, S[7]);
          F.draw(c, 'Hutkrempe', x + w - 6, y + 66, S[7], { align: 'right' });
          R(c, x + 8, y + 72, 50, 6, S[7]); for (let i = 0; i <= 5; i++) G.vl(c, x + 8 + i * 10, y + 72, 3, S[0]); F.draw(c, 'cm', x + 62, y + 71, S[7]);
        } },
        { x: 82, y: 74, label: 'Handflächen', clue: 'b_haende', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[1]);
          for (const hx of [40, 120]) { G.ellipse(c, x + hx, y + 50, 22, 18, S[6]); for (let f = 0; f < 4; f++) R(c, x + hx - 18 + f * 10, y + 10 + Math.abs(f - 1.5) * 3, 7, 26, S[6]); R(c, x + hx + (hx < 80 ? 18 : -30), y + 40, 12, 7, S[6]); G.line(c, x + hx - 12, y + 46, x + hx + 10, y + 52, S[4]); G.line(c, x + hx - 8, y + 56, x + hx + 12, y + 54, S[4]); }
        } },
        { x: 82, y: 36, label: 'Fingernägel', clue: 'b_fasern', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[2]);
          for (let f = 0; f < 4; f++) { const fy = y + 14 + f * 16; R(c, x, fy, 120, 12, S[6]); G.ellipse(c, x + 120, fy + 6, 6, 6, S[6]); R(c, x + 110, fy + 2, 14, 8, S[7]); G.hl(c, x + 110, fy + 9, 14, S[3]);
            for (let k = 0; k < 4; k++) G.line(c, x + 112 + k * 3, fy + 9, x + 114 + k * 3, fy + 11, S[0]); }
          G.line(c, x + 150, y + 4, x + 128, y + 24, S[7]); G.line(c, x + 156, y + 8, x + 130, y + 26, S[7]); for (let k = 0; k < 6; k++) G.px(c, x + 126 - k, y + 26 + (k % 2), S[0]);
        } },
        { x: 54, y: 62, label: 'Kinn und Hemd', clue: 'b_weinbrand', draw: (c, x, y, w, h, S) => {
          R(c, x, y, w, h, S[7]); G.ellipse(c, x + 88, y + 4, 40, 22, S[5]); G.hl(c, x + 70, y + 14, 36, S[3]);
          R(c, x + 50, y + 22, 76, 10, S[6]); G.line(c, x + 50, y + 22, x + 88, y + 40, S[4]); G.line(c, x + 126, y + 22, x + 88, y + 40, S[4]);
          c.globalAlpha = 0.6; for (let i = 0; i < 9; i++) R(c, x + 74 + i * 3 + (i % 3), y + 20 + (i % 2) * 4, 3, 30 + (i * 7) % 26, S[3]); G.ellipse(c, x + 88, y + 26, 16, 6, S[3]); c.globalAlpha = 1;
          for (let k = 0; k < 4; k++) G.circle(c, x + 88, y + 46 + k * 10, 2, S[4]);
        } }
      ]
    },
    questions: [
      { q: 'Wer hat Konrad Fehling getötet?', ans: 'kranz', ev: ['asche', 'pfeife', 'a_wolter_rauch', 'nachtbuch', 'b_fasern'],
        opts: [{ id: 'kranz', label: 'Albert Kranz, der Nachtportier' }, { id: 'lene', label: 'Lene Brückner, das Zimmermädchen' }, { id: 'wolter', label: 'Dr. Wolter, der Schachpartner' }, { id: 'unfall', label: 'Niemand. Es war ein Unfall.' }] },
      { q: 'Wie kam der Täter in das verriegelte Zimmer?', ans: 'tuer', ev: ['tapetentuer', 'kratzer', 'a_umbau'],
        opts: [{ id: 'tuer', label: 'Über die Tapetentür aus Zimmer 15' }, { id: 'schluessel', label: 'Durch die Tür, mit dem Generalschlüssel' }, { id: 'fenster', label: 'Durch das Fenster' }, { id: 'gast', label: 'Fehling hat ihn selbst eingelassen' }] },
      { q: 'Warum?', ans: 'schulden', ev: ['block', 'schuldbuch', 'a_kranz_geld'],
        opts: [{ id: 'schulden', label: 'Schulden bei Fehling, die Stelle stand auf dem Spiel' }, { id: 'schach', label: 'Ein Streit über eine Schachpartie' }, { id: 'raub', label: 'Raub: Geld aus dem Musterkoffer' }, { id: 'liebe', label: 'Eifersucht' }] }
    ],
    goals: s => [
      { title: 'Mit Frau Ostrowski sprechen', when: s => !s.met.ostrowski, tiers: ['Frau Ostrowski wartet in der Portierloge. Sie hat mich gerufen, sie soll mir erzählen, was passiert ist.'] },
      { title: 'Zimmer 14 untersuchen', when: s => !(RH.hasClue(CID, 'tatort') && RH.hasClue(CID, 'haken') && RH.hasClue(CID, 'block')), tiers: ['Erster Stock, die Treppe hinauf. Der Kamin, das Kaminbesteck, der Schreibtisch mit dem Block. Ein Zimmer, in dem jemand gestorben ist, erzählt immer etwas.', 'Der Block auf dem Tischchen: Das oberste Blatt fehlt. Mit Bleistift über das nächste Blatt reiben.', 'Das Kaminbesteck. Warum ist ein Teil davon sauberer als der Rest?'] },
      { title: 'Das Schachbrett verstehen', when: s => !RH.hasClue(CID, 'schach'), tiers: ['Lene sagt, das Brett war „ganz ordentlich“. Fehlings Partieblatt liegt daneben. Brett und Partieblatt vergleichen.', 'Der letzte notierte Zug ist 23. Dd3. Wo steht die Dame? Und Wolters Schachbuch sagt etwas über Bauern.', 'Zwei Figuren stehen falsch: die weiße Dame auf d1 (sie müsste nach Dd3 auf d3 stehen) und der weiße Bauer auf f1 (ein Bauer kann nie auf der eigenen Grundreihe stehen).'] },
      { title: 'Wie kam jemand ins verriegelte Zimmer?', when: s => !RH.hasClue(CID, 'tapetentuer'), tiers: ['Fenster scheidet aus. Die Tür war verriegelt. Frau Ostrowski weiß etwas über den Umbau von 1925.', 'Zimmer 14 und 15 waren einmal ein Appartement. In Zimmer 15 vor dem Schrank: Kratzspuren.', 'Den Kleiderschrank in Zimmer 15 verschieben, nachdem ich die Kratzspuren gesehen habe.'] },
      { title: 'Fehlings Musterkoffer öffnen', when: s => !RH.hasClue(CID, 'schuldbuch'), tiers: ['Der Koffer hat ein Zahlenschloss. Fehling hat sich die Zahl bestimmt irgendwo notiert. Vielleicht in seinem Mantel im Schrank.', 'Im Taschenkalender steht: 3 – 1 – 4, rückwärts. Also 4 – 1 – 3.'] },
      { title: 'Alibis prüfen', when: s => !(RH.hasClue(CID, 'nachtbuch') && RH.hasClue(CID, 'rechnung') && RH.hasClue(CID, 'stempelkarte')), tiers: ['Das Nachtbuch liegt auf dem Tresen der Loge. Lenes Stempelkarte hängt neben der Stechuhr. Wolter hat eine Rechnung im Mantel.'] },
      { title: 'Den Lösungsbogen ausfüllen', when: s => s.order.length >= 8, tiers: ['Wenn ich weiß, wer, wie und warum: zum Ausgang der Portierloge. Jede Antwort braucht einen Beleg aus der Fallakte. Die Anklage ist endgültig.', 'Wer war allein mit dem Schlüssel zu Zimmer 15, während Wolter in der Weinstube saß? Wessen Asche liegt vor dem Schrank? Wer kann kein Schach?'] }
    ],
    intro: async st => {
      const w = RH.world;
      await RH.CS.caption(['Hotel Fortuna', st.pre ? 'Gegenüber, 21. Dezember, 21 Uhr' : 'Gegenüber, 12. Januar, 19 Uhr'], 3.0);
      await say('Zwölf Schritte über die nasse Straße. Unter der Leuchtschrift eine Drehtür, die klemmt. Es riecht nach Bohnerwachs und kaltem Pfeifenrauch.');
      w.player.dir = 3;
      await RH.caseTalk(CID, 'ostrowski');
      RH.toast('Fallakte: {[J]} · Gespräche: Spuren {vorhalten}');
      setTimeout(() => RH.toast('Lösungsbogen: am Ausgang der Portierloge'), 1800);
    },
    resolve: async (out, st) => {
      const w = RH.world, k = RH.caseSay(CID, 'kranz'), o = RH.caseSay(CID, 'ostrowski');
      if (w.id !== 'z14_loge') { await RH.fade(1, 0.5); w.load('z14_loge', 5.5 * TS, 5.6 * TS, 3); await RH.fade(0, 0.5); }
      if (out.res === 'solved') {
        await voss('Schlüssel 15 hing am Brett, Herr Kranz, während Dr. Wolter in der Weinstube saß. Sie wussten von der Tür hinter dem Schrank, Sie sind seit 1919 im Haus. Ihre Asche liegt vor dem Schrank, Ihre Initialen auf Fehlings Block.');
        await voss('Und Sie haben das Schachbrett wieder aufgestellt. Ordentlich. Mit einem Bauern auf der Grundreihe.');
        await k('Lange Stille. Dann legt er die Pfeife auf den Tresen, sehr vorsichtig, als könne sie zerbrechen.');
        await k('»Er wollte zu ihr gehen. Morgen früh. Neunzehn Jahre in diesem Haus, und er wollte zu ihr gehen wegen zweihundertvierzig Mark.« Er sieht Frau Ostrowski nicht an. »Ich wollte nur reden. Er hat gelacht. Da war der Schürhaken.«');
        await o('Frau Ostrowski sagt nichts. Sie nimmt seinen Schlüsselbund vom Haken und legt ihn neben die Pfeife.');
        await say('Eine halbe Stunde später führen zwei Schupos ihn hinaus. An der Drehtür bleibt er stehen und wünscht dir eine gute Nacht. Aus Gewohnheit.');
      } else if (out.res === 'weak') {
        await voss('Sie waren es, Kranz.');
        await k('»Beweisen Sie es, der Herr.« Er stopft in aller Ruhe seine Pfeife. »Eine Tür, die jeder hätte finden können. Ein Block mit zwei Buchstaben. Ich habe Schulden. Halb Berlin hat Schulden.«');
        await say('Die Schupos nehmen ihn mit. Er geht, als ginge er zum Rundgang. Du weißt, dass es stimmt. Du weißt auch, dass du es nicht beweisen kannst.');
      } else if (out.res === 'accident') {
        await voss('Es war ein Unfall, Frau Ostrowski. Er ist gestürzt.');
        await o('Sie sieht dich lange an. »Dann habe ich Sie umsonst gerufen.« Sie dreht sich weg. »Gute Nacht, Herr Voss.«');
        await k('Hinter dem Tresen zündet Kranz seine Pfeife an. Zum ersten Mal an diesem Abend lächelt er.');
      } else if (out.accused === 'lene') {
        const l = RH.caseSay(CID, 'lene');
        await voss('Lene Brückner. Sie schuldeten ihm Geld, Sie hatten einen Schlüssel für die Etage, Sie haben ihn gefunden.');
        await l('»Was? Nein. Nein! Er hat es mir doch erlassen! Ich war in der Straßenbahn, fragen Sie meine Mutter!«');
        await say('Die Schupos nehmen sie mit. Sie weint nicht mehr, als sie an der Loge vorbeigeht. Kranz hält ihr die Tür auf.');
      } else {
        const ww = RH.caseSay(CID, 'wolter');
        await voss('Dr. Wolter. Der Streit um den Zug. Die Tür hinter Ihrem Schrank. Es war Ihr Zimmer.');
        await ww('»Mein Zimmer, ja. Ich saß in der Weinstube, Sie Esel.« Er sagt es ohne Zorn, nur sehr müde. »Ich bin achtundsechzig. Wissen Sie, was Untersuchungshaft in meinem Alter bedeutet?«');
        await say('Sie bringen ihn nach Moabit. Er nimmt das Schachbuch mit. Kranz trägt ihm den Koffer bis zum Wagen.');
      }
    },
    news: (out, st) => {
      const d = D(st);
      if (out.res === 'solved') return { paper: 'Berliner Morgenpost', date: d.paper, head: 'Mord im Hotel Fortuna aufgeklärt – Nachtportier gesteht', text: 'Der Tod des Handelsvertreters Konrad F. in einem Kreuzberger Hotel war kein Unfall. Ein Privatermittler der Detektei Lindner wies nach, dass der Täter über eine zutapezierte Verbindungstür in das von innen verriegelte Zimmer gelangt war. Der Nachtportier A. K. legte ein Geständnis ab.\n\nDas zuständige Revier hatte den Fall bereits als Unfall abgeschlossen.' };
      if (out.res === 'weak') return { paper: 'Berliner Morgenpost', date: d.paper, head: 'Hotelportier nach zwei Tagen wieder frei', text: 'Der unter Mordverdacht festgenommene Nachtportier eines Kreuzberger Hotels ist wieder auf freiem Fuß. Die Staatsanwaltschaft sieht keinen hinreichenden Tatverdacht. Die Beweise eines privaten Ermittlers hätten „vor keinem Gericht Bestand“, heißt es.' };
      if (out.res === 'accident') return { paper: 'Berliner Morgenpost', date: d.paper, head: 'Tödlicher Sturz in Kreuzberger Hotel', text: 'Ein 52-jähriger Handelsvertreter ist in seinem Hotelzimmer in Kreuzberg gestürzt und an einer Kopfverletzung gestorben. Ein Fremdverschulden schließt die Polizei aus. (Acht Zeilen, Seite neun.)' };
      if (out.accused === 'lene') return { paper: 'Berliner Morgenpost', date: d.paper, head: 'Zimmermädchen unter Mordverdacht verhaftet', text: 'Im Fall des toten Handelsvertreters im Hotel Fortuna ist ein 19-jähriges Zimmermädchen festgenommen worden. Sie soll dem Opfer Geld geschuldet haben. Die junge Frau bestreitet die Tat. Ihre Mutter, eine Witwe aus Neukölln, brach vor dem Untersuchungsgefängnis zusammen.' };
      return { paper: 'Berliner Morgenpost', date: d.paper, head: 'Breslauer Zahnarzt unter Mordverdacht', text: 'Ein 68 Jahre alter Zahnarzt aus Breslau ist im Fall des toten Handelsvertreters im Hotel Fortuna festgenommen worden. Die Männer sollen in der Tatnacht über eine Schachpartie in Streit geraten sein. Der Beschuldigte schweigt.' };
    },
    follow: st => {
      const d = D(st);
      if (st.res === 'solved') return { paper: 'Berliner Tageblatt', date: d.paper2, head: 'Anklage gegen Hotelportier erhoben', text: 'Gegen den geständigen Nachtportier A. K. ist Anklage wegen Mordes erhoben worden. Das Hotel Fortuna in der Kreuzberger Oranienstraße hat die Verbindungstür zwischen den Zimmern 14 und 15 inzwischen zumauern lassen.' };
      if (st.res === 'weak') return { paper: 'Berliner Tageblatt', date: d.paper2, head: 'Kreuzberger Hotel: Kasse geplündert, Portier verschwunden', text: 'Aus der Kasse des Hotel Fortuna sind über 600 Mark verschwunden. Der kürzlich aus der Haft entlassene ehemalige Nachtportier ist seitdem nicht mehr gesehen worden. Er soll sich nach Hamburg abgesetzt haben.' };
      if (st.res === 'accident') return { paper: 'Berliner Tageblatt', date: d.paper2, head: 'Kasse eines Kreuzberger Hotels geplündert', text: 'Unbekannte haben in der Nacht die Hotelkasse des Hotel Fortuna geleert. Der Nachtportier gibt an, beim Rundgang gewesen zu sein. Die Wirtin hat das Haus zum Verkauf angeboten.' };
      if (st.accused === 'lene') return { paper: 'Berliner Tageblatt', date: d.paper2, head: 'Zimmermädchen weiter in Haft – Anklage wegen Totschlags', text: 'Die 19-jährige Lene B. bleibt in Untersuchungshaft. Die Anklage lautet auf Totschlag. Ihr Verteidiger spricht von „einem Fall, den man sich bequem gemacht hat“. Das Hotel Fortuna hat ihr fristlos gekündigt.' };
      return { paper: 'Berliner Tageblatt', date: d.paper2, head: 'Untersuchungsgefangener in Moabit tot aufgefunden', text: 'Der 68-jährige Zahnarzt Dr. I. W. aus Breslau, der im Fall Hotel Fortuna unter Mordverdacht stand, ist in seiner Zelle tot aufgefunden worden. Er hat sich nach Angaben der Anstaltsleitung selbst getötet. In seiner Zelle fand man ein Schachbuch, mit Anmerkungen auf jeder Seite.' };
    },
    after: async (out, st) => {
      if (!post()) { await RH.say(out.res === 'solved' ? '»Gut gemacht«, sagt Frau Lindner, ohne von ihrer Patience aufzusehen. »Und jetzt gehen Sie, wohin Sie gehen müssen. Ihr Brief liegt noch auf dem Schreibtisch.«' : '»Es ist spät«, sagt Frau Lindner nur. »Ihr Brief liegt noch auf dem Schreibtisch.«', { who: 'Greta Lindner' }); }
    },
    officeTopics: (who, st) => {
      if (who === 'greta') {
        const out = [];
        if (!st.started && !st.done) out.push({ id: 'z14_call' + (st.asked || 0), label: post() ? 'Frau Ostrowski von gegenüber …?' : 'Hat jemand nach mir gefragt?', run: async s => {
          await s('»Frau Ostrowski, vom Hotel Fortuna gegenüber. Bei ihr ist ' + (post() ? 'letzte Nacht' : 'heute Nacht') + ' ein Gast gestorben, in Zimmer 14. Das Revier war da, hat „Unfall“ gesagt und ist wieder gegangen. Frau Ostrowski glaubt das nicht.«');
          if (!post()) await s('»Ich weiß, Sie haben heute Abend noch etwas vor. Es ist nur über die Straße. Und sie hat mir neunzehn Jahre lang jeden Weihnachtsabend Stollen herübergebracht.«');
          const i = await RH.choose('Zimmer 14 im Hotel Fortuna. Gleich gegenüber.', ['Ich gehe hinüber.', 'Später.'], { who: 'Voss', cancel: false });
          if (i === 0) { await RH.startCase(CID); return true; }
          st.asked = (st.asked || 0) + 1;
          await s('»Sie wartet. Sie hat ja sonst nichts mehr zu tun.«');
        } });
        if (st.done && post()) out.push({ id: 'z14_after', label: 'Das Hotel Fortuna …', run: async s => {
          const later = RH.caseFollowDue(CID);
          if (!later && (st.res === 'weak' || (st.res === 'wrong' && st.accused !== 'lene'))) {
            await s(st.res === 'weak' ? '»Kranz ist wieder auf freiem Fuß. Er steht schon wieder hinter seinem Tresen.« Sie sieht über die Straße. »Frau Ostrowski schließt ihre Tür jetzt zweimal ab.«' : '»Der Zahnarzt aus Breslau sitzt in Moabit. Achtundsechzig Jahre alt.« Sie stellt die Teetasse sehr leise ab. »Kranz hat heute Morgen gepfiffen, als er die Treppe gefegt hat. Ich habe es bis hier gehört.«');
            return;
          }
          const t = {
            solved: '»Frau Ostrowski schickt jeden Sonntag Kuchen herüber. Sie hat die Tür zumauern lassen. Und sie hat einen neuen Nachtportier, einen Kriegsversehrten, der nicht raucht.«',
            weak: '»Kranz ist fort. Mit der Kasse, sagt man. Frau Ostrowski grüßt mich noch, aber sie sieht dabei auf den Boden.«',
            accident: '»Das Fortuna steht zum Verkauf. Frau Ostrowski sagt, sie könne nicht mehr in einem Haus schlafen, in dem ein Mörder die Schlüssel hat. Ich habe nicht gefragt, woher sie das weiß. Sie hat Sie gerufen, Herr Voss.«',
            wrong: st.accused === 'lene' ? '»Die Mutter von dem Mädchen war hier. Sie hat nichts gesagt. Sie hat nur im Flur gestanden, eine Viertelstunde lang, und dann ist sie gegangen.«' : '»Der Zahnarzt aus Breslau. Sie haben es gelesen?« Sie legt die Zeitung umgedreht auf den Tresen. »Kranz trägt jetzt jeden Abend die Schlüssel herum, als gehörte ihm das Haus.«'
          }[st.res];
          await s(t);
        } });
        return out;
      }
      if (who === 'ruth' && st.done && (st.res === 'wrong' || st.res === 'solved')) return [{ id: 'z14_ruth', label: 'Die Sache im Hotel Fortuna …', run: async s => {
        if (st.res === 'solved') await s('»Die Morgenpost hat Sie „Privatermittler der Detektei Lindner“ genannt. Ohne Namen. Klug. Man liest es trotzdem. Bei uns in der Redaktion fragt man, wer dieser Privatermittler ist.«');
        else await s('»Die Morgenpost hat ' + (st.accused === 'lene' ? 'ein Zimmermädchen' : 'einen alten Zahnarzt') + ' zum Mörder gemacht. Mit Ihrer Hilfe, sagt man. Ich schreibe nicht darüber, Voss. Noch nicht.«');
      } }];
      return [];
    }
  });

  /* ================================================================ Pinnwand */
  RH.caseMission('zimmer14', CID);

  /* ================================================================== Räume */
  const room = o => RH.caseRoom(CID, o);
  const map = RH.caseMap;
  const goFlur = () => RH.world.go('z14_flur', 1.5, 4, 2);

  // Portierloge im Erdgeschoss
  RH.ROOMS.z14_loge = room({
    name: 'Hotel Fortuna · Portierloge', camTrim: [6, 16], spawn: [5.5 * TS, 5.5 * TS],
    map: map(12, 8, 2, x => x < 7 ? 't' : 'c', m => { m[7][5] = m[7][6] = 't'; m[1][8] = m[2][8] = m[1][9] = m[2][9] = 'c'; }),
    floors: { t: 'otiles', c: 'hcarpet' }, wall: 'hotelflur', ambient: [96, 84, 96],
    exits: [
      { x: 5, y: 7, w: 2, h: 1, dir: 'down', cond: () => false, deny: () => RH.caseExit(CID) },
      { x: 8, y: 1, w: 2, h: 1, dir: 'up', to: 'z14_flur', tx: 1.5, ty: 4, tdir: 2 }
    ],
    objs: [
      { t: 'rug', x: 7.3, y: 3.6, rw: 56, rh: 40, col: 'red' },
      { id: 'ausgang', t: 'doormat', x: 5.05, y: 6.15, act: () => RH.caseExit(CID) },
      { id: 'schluesselbrett', t: 'keyboard', x: 1.2, y: 2, oy: -4, missing: [14, 15],
        act: async () => { await say('Das Schlüsselbrett hinter dem Tresen. Acht Haken, acht Zimmer im ersten Stock. Es fehlen die 14, die hat die Polizei, und die 15: Dr. Wolter ist oben.'); await voss('Wer in der Loge sitzt, hat jeden Schlüssel im Rücken.'); } },
      { id: 'fenster', t: 'hwin', x: 4.1, y: 2, oy: -2, seed: 3, night: true, noNeon: true,
        act: async () => say('Durch das Fenster siehst du hinüber zur Detektei. Zweiter Stock, Hinterhaus: Bei Frau Lindner brennt noch Licht. Über dir summt die Leuchtschrift, rot, und färbt die Pfützen.') },
      { id: 'tresen', t: 'counter', x: 0.9, y: 4.45, sign: 'PORTIER', prio: false,
        act: async () => { if (clue('nachtbuch')) { await say('Auf dem Tresen das Nachtbuch, ein dickes Heft mit Wachstuchdeckel. Kranz’ Schrift: klein, ordentlich, nach rechts geneigt.'); } await RH.showDoc({ title: 'Nachtbuch, Hotel Fortuna', text: RH.caseText(CID, 'nachtbuch') }); } },
      RH.caseNpc(CID, 'kranz', 2.55, 3.75),
      { id: 'tabak', t: 'sidetable', x: 5.6, y: 3.9, item: 'lamp',
        act: async () => { await say('Ein Tischchen neben dem Tresen. Kranz’ Pfeifenständer, ein Aschenbecher, eine Blechdose „Schwarzer Krauser“. Grober Krüllschnitt, halb verkohlte Krümel im Ascher.'); clue('pfeife'); } },
      RH.caseNpc(CID, 'ostrowski', 8.6, 4.9),
      { id: 'stechuhr', t: 'clock', x: 10.6, y: 3.6,
        act: async () => { await say('Eine Stechuhr neben der Tür zur Küche. Darunter ein Kasten mit Stempelkarten. Ganz vorn die von L. Brückner.'); clue('stempelkarte'); await RH.showDoc({ title: 'Stempelkarte L. Brückner', text: RH.caseText(CID, 'stempelkarte') }); } },
      { t: 'plant', x: 7.4, y: 3.1 },
      { t: 'armchair', x: 9.3, y: 6.1, col: 'red', face: 'up' },
      { t: 'umbrellastand', x: 10.5, y: 6.2 },
      { t: 'chair', x: 1.2, y: 6.1, face: 'right' },
      { id: 'hotelschild', t: 'plaque2', x: 6.05, y: 2, oy: -16, text: 'FORTUNA\nGEGR. 1896',
        act: async () => say('Ein Messingschild: „Hotel Fortuna, gegr. 1896. Zimmer mit fließend Wasser. Fernsprecher im Haus.“ Das Wasser fließt, sagt Frau Ostrowski, wenn man es freundlich bittet.') },
      { id: 'treppe', t: 'hdoor', pass: true, x: 8, y: 2, label: 'TREPPE', act: async () => goFlur() },
      { t: 'hbulb', x: 3.3, y: 2.7, seed: 7, r: 80 },
      { t: 'hbulb', x: 8.8, y: 2.7, seed: 8, r: 70, i: 0.6 }
    ]
  });

  // Flur im ersten Stock
  RH.ROOMS.z14_flur = room({
    name: 'Hotel Fortuna · Erster Stock', camTrim: [6, 16], spawn: [1.5 * TS, 4 * TS + 8],
    map: map(16, 7, 2, () => 'b', m => { m[4][0] = m[5][0] = 'b'; for (const x of [4, 5, 9, 10]) m[1][x] = m[2][x] = 'b'; }),
    floors: { b: 'oboards' }, wall: 'hotelflur', ambient: [92, 82, 96],
    exits: [
      { x: 0, y: 4, w: 1, h: 2, dir: 'left', to: 'z14_loge', tx: 8.5, ty: 3, tdir: 0 },
      { x: 4, y: 1, w: 2, h: 1, dir: 'up', to: 'z14_zimmer14', tx: 5.5, ty: 6.6, tdir: 3 },
      { x: 9, y: 1, w: 2, h: 1, dir: 'up', to: 'z14_zimmer15', tx: 5.5, ty: 6.6, tdir: 3 }
    ],
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 5, side: 'left', solid: false },
      { t: 'rug', x: 1.2, y: 3.3, rw: 228, rh: 26, col: 'red' },
      { id: 'tuer12', t: 'hdoor', x: 1.4, y: 2, label: '12', locked: true, glass: '#3a2e28', act: async () => { RH.audio.sfx('locked'); await say('Zimmer 12. Abgeschlossen. Laut Frau Ostrowski seit Oktober leer.'); } },
      { id: 'tuer14', t: 'hdoor', pass: true, x: 4, y: 2, label: '14', glass: '#3a2e28',
        act: async () => { if (clue('riegel', true)) { await say('Der Türrahmen von Zimmer 14 ist an der Schlossseite gesplittert. Innen hängt der Riegel noch am Rahmen, verbogen. Von innen vorgeschoben.'); RH.toast('Fallakte: {' + sp.clues.riegel.t + '}'); } RH.world.go('z14_zimmer14', 5.5, 6.6, 3); } },
      { id: 'tuer15', t: 'hdoor', pass: true, x: 9, y: 2, label: '15', glass: '#3a2e28', act: async () => RH.world.go('z14_zimmer15', 5.5, 6.6, 3) },
      { id: 'tuer16', t: 'hdoor', x: 12.6, y: 2, label: '16', locked: true, glass: '#3a2e28', act: async () => { RH.audio.sfx('locked'); await say('Zimmer 16. Dahinter schnarcht niemand. Es ist leer, wie der halbe Stock.'); } },
      { t: 'sconce', x: 7.2, y: 2, oy: -6 }, { t: 'sconce', x: 11.6, y: 2, oy: -6 },
      { t: 'painting', x: 6.6, y: 2, oy: -6, kind: 'landscape', pw: 22, ph: 14 },
      RH.caseNpc(CID, 'lene', 12.2, 4.1),
      { id: 'wagen', t: 'trolley', x: 13.2, y: 4.3, act: async () => say('Lenes Wäschewagen. Laken, Handtücher, ein Eimer, eine Bürste. Ganz unten ein Groschenroman mit Eselsohren: „Die Gräfin von Mitternacht“.') },
      { t: 'plant', x: 14.7, y: 3.9 },
      { t: 'chair', x: 7.4, y: 4.0 },
      { t: 'hbulb', x: 3.0, y: 2.6, seed: 9, r: 70 },
      { t: 'hbulb', x: 11.0, y: 2.6, seed: 10, r: 66, i: 0.55 }
    ]
  });

  // Zimmer 14 (Tatort)
  RH.ROOMS.z14_zimmer14 = room({
    name: 'Hotel Fortuna · Zimmer 14', camTrim: [4, 16], spawn: [5.5 * TS, 7 * TS],
    map: map(12, 9, 3, () => 'c', m => { m[8][5] = m[8][6] = 'c'; }),
    floors: { c: 'hcarpet' }, wall: 'hotel', ambient: [94, 82, 96],
    exits: [{ x: 5, y: 8, w: 2, h: 1, dir: 'down', to: 'z14_flur', tx: 4.5, ty: 3, tdir: 0 }],
    objs: [
      { id: 'kamin', t: 'fireplace', x: 1.0, y: 4.25, cold: true,
        act: async () => { await say('Der Kamin. Kalte Asche. An der vorderen Kante des Simses ein dunkler, eingetrockneter Fleck, darunter einer auf dem Teppich. Hier lag er.'); clue('tatort'); } },
      { t: 'bloodmark', x: 2.4, y: 4.55 },
      { id: 'besteck', t: 'pokerstand', x: 4.05, y: 4.2, clean: true,
        act: async () => { await say('Das Kaminbesteck: Schaufel, Zange, Schürhaken. Schaufel und Zange sind schwarz von Ruß. Der Schürhaken ist blank geputzt.'); await say('Du hältst ihn ins Licht. Im Ziermuster am Griff sitzt ein brauner Rest, den der Lappen nicht erreicht hat.'); clue('haken'); } },
      { id: 'schrank14', t: 'wardrobe', x: 4.6, y: 4.35, v: 'mirror',
        act: async () => { await say('Fehlings Schrank. Drei Anzüge, alle grau, alle mit glänzenden Ellbogen. In der Innentasche des Mantels ein Taschenkalender.'); clue('kalender'); await RH.showDoc({ title: 'Fehlings Taschenkalender', text: RH.caseText(CID, 'kalender') }); } },
      { t: 'washstand', x: 6.65, y: 4.3 },
      { id: 'fenster14', t: 'hwin', x: 7.2, y: 3, oy: -14, seed: 5, night: true, noNeon: true,
        act: async () => say('Erster Stock. Unter dem Fenster das Glasdach der Wäscherei, voller Taubendreck, unversehrt. Gegenüber, im zweiten Stock: die Fenster der Detektei Lindner. In einem brennt Licht.') },
      { id: 'tapete14', t: 'tapdoor', x: 9.1, y: 3, sync: o => { o.found = RH.hasClue(CID, 'tapetentuer'); },
        act: async () => RH.hasClue(CID, 'tapetentuer') ? say('Jetzt, wo du es weißt, siehst du es: ein feiner Schnitt in der Tapete, senkrecht, zwei Meter lang, und oben ein zweiter, waagrecht. Auf dieser Seite ist die Tür nur mit Tapete verklebt. Wer von drüben kam, musste nur drücken.') : say('Die Tapete. Weinrot, Damast, an manchen Stellen fleckig. An einer Stelle wölbt sie sich ein wenig, als atme die Wand.') },
      { t: 'armchair', x: 1.0, y: 5.9, col: 'red', face: 'right' },
      { id: 'brett', t: 'chesstable', x: 2.4, y: 5.8,
        act: async () => {
          if (!RH.hasClue(CID, 'notation')) { await say('Ein Schachtisch, die Figuren in Stellung. Daneben ein Blatt mit Zügen in Fehlings Schrift.'); clue('notation'); }
          if (RH.hasClue(CID, 'schach')) { await say('Die Dame auf d1, der Bauer auf f1. Wer das aufgestellt hat, kann kein Schach.'); return; }
          const ok = await RH.puzzle('chess14');
          if (ok) { clue('schach'); await voss('Das Brett ist umgefallen, und jemand hat es wieder aufgebaut. Jemand, der nicht weiß, wie Bauern ziehen.'); }
        } },
      { id: 'block', t: 'sidetable', x: 4.3, y: 6.3, item: 'lamp',
        act: async () => {
          if (RH.hasClue(CID, 'block')) { await RH.showDoc({ title: 'Schreibblock', text: RH.caseText(CID, 'block') }); return; }
          await say('Ein Tischchen mit Lampe, Füllfederhalter, einem Bleistift und einem Schreibblock. Das oberste Blatt ist abgerissen, an der Leimkante hängen noch Fetzen.');
          const ok = await RH.puzzle('rubbing');
          if (ok) { clue('block'); await RH.showDoc({ title: 'Schreibblock', text: RH.caseText(CID, 'block') }); }
        } },
      { id: 'bett14', t: 'hbed', x: 7.6, y: 6.45, v: 'stripped',
        act: async () => say('Das Bett ist unberührt, die Decke hat die Polizei mitgenommen. Fehling ist nicht mehr zum Schlafen gekommen.') },
      { id: 'koffer', t: 'suitcase', x: 9.6, y: 7.0, sync: o => { o.open = RH.hasClue(CID, 'schuldbuch'); },
        act: async () => {
          if (RH.hasClue(CID, 'schuldbuch')) { await RH.showDoc({ title: 'Fehlings Schuldbuch', text: RH.caseText(CID, 'schuldbuch') }); return; }
          await say('Fehlings Musterkoffer. Messingbeschläge, Initialen „K. F.“, ein Zahlenschloss mit drei Rädchen.');
          const ok = await RH.puzzle('lock', { answer: '413', key: 'z14_lock', title: 'Musterkoffer', skin: 'brass', note: RH.hasClue(CID, 'kalender') ? '»3 – 1 – 4, rückwärts!«' : '' });
          if (ok) { RH.world.syncObjs(); await say('Prospekte, Farbbänder, ein Ersatztypenhebel. Darunter ein schwarzes Heft.'); clue('schuldbuch'); await RH.showDoc({ title: 'Fehlings Schuldbuch', text: RH.caseText(CID, 'schuldbuch') }); }
        } },
      { id: 'flasche', t: 'wastebasket', x: 6.8, y: 7.2,
        act: async () => say('Im Papierkorb eine leere Flasche Weinbrand, „Asbach Uralt“. Die Polizei hat sie hier gelassen, nachdem sie sie als Beweis für einen Unfall gezählt hat. Am Hals kein Fingerabdruck. Nicht einmal Fehlings.') },
      { t: 'hbulb', x: 5.4, y: 3.5, seed: 11, r: 84, shade: true }
    ]
  });

  // Zimmer 15 (Dr. Wolter)
  const moved = () => !!RH.caseState(CID).x.moved;
  RH.ROOMS.z14_zimmer15 = room({
    name: 'Hotel Fortuna · Zimmer 15', camTrim: [4, 16], spawn: [5.5 * TS, 7 * TS],
    map: map(12, 9, 3, () => 'c', m => { m[8][5] = m[8][6] = 'c'; }),
    floors: { c: 'hcarpet' }, wall: 'hotel', ambient: [94, 82, 96],
    exits: [{ x: 5, y: 8, w: 2, h: 1, dir: 'down', to: 'z14_flur', tx: 9.5, ty: 3, tdir: 0 }],
    objs: [
      { id: 'tapete15', t: 'tapdoor', x: 1.0, y: 3, sync: o => { o.open = moved(); },
        act: async () => moved() ? say('Die Verbindungstür steht einen Spalt offen. Dahinter, im Dunkeln, Fehlings Zimmer. Es riecht nach kalter Asche.') : null },
      { id: 'schrank15', t: 'wardrobe', x: 0.95, y: 4.35, show: () => !moved(),
        act: async () => {
          if (!RH.hasClue(CID, 'kratzer')) { await say('Ein schwerer Kleiderschrank aus Eiche, die Türen klemmen. Wolters Anzüge riechen nach Mottenpulver.'); return; }
          await say('Du stemmst die Schulter gegen den Schrank. Er rutscht schwer über die Dielen, genau im Bogen der Kratzspuren.');
          RH.audio.sfx('stone'); RH.shake && RH.shake(2, 0.3);
          RH.caseState(CID).x.moved = true; RH.world.syncObjs();
          await say('Dahinter, unter der Tapete: eine Tür. Die Tapete ist an den Kanten sauber aufgeschnitten. Der Riegel ist geölt und gleitet ohne einen Laut zurück.');
          clue('tapetentuer');
          await voss('Zimmer 14 war verriegelt. Aber nicht von dieser Seite.');
        } },
      { t: 'wardrobe', x: 3.05, y: 4.35, show: moved },
      { id: 'kratzer', t: 'scratch', x: 1.0, y: 4.55,
        act: async () => { await say('Helle, frische Kratzer in den Dielen vor dem Schrank, im Bogen, als hätte jemand ihn aufgeschwenkt wie eine Tür.'); clue('kratzer'); } },
      { id: 'asche', t: 'ash', x: 3.1, y: 5.05,
        act: async () => { await say('Auf dem Teppich vor dem Schrank ein kleines Häufchen Pfeifenasche. Grob, mit halb verkohlten Krümeln. Ausgeklopft, als jemand nervös wartete.'); clue('asche'); } },
      { id: 'fenster15', t: 'hwin', x: 5.0, y: 3, oy: -14, seed: 8, night: true, noNeon: true,
        act: async () => say('Das Fenster steht noch einen Spalt offen. Wolter hat heute Nacht gelüftet, sagt er. Gegen den Pfeifengeruch.') },
      RH.caseNpc(CID, 'wolter', 6.6, 5.2),
      { id: 'bett15', t: 'hbed', x: 7.6, y: 6.45, v: 'messy', act: async () => say('Wolters Bett, zerwühlt. Auf dem Nachttisch ein Glas mit seinem Gebiss. Zahnärzte, denkst du, sind auch nur Menschen.') },
      { id: 'mantel', t: 'coatrack', x: 10.3, y: 4.4,
        act: async () => { await say('Wolters Mantel. In der Tasche eine Garderobenmarke und eine Rechnung der Weinstube Merkle.'); clue('rechnung'); await RH.showDoc({ title: 'Rechnung, Weinstube Merkle', text: RH.caseText(CID, 'rechnung') }); } },
      { t: 'armchair', x: 3.2, y: 6.6, col: 'red', face: 'up' },
      { id: 'buecher', t: 'sidetable', x: 1.1, y: 6.9, item: 'candle',
        act: async () => { await say('Ein Stapel Schachbücher. Tarrasch, Lasker, Nimzowitsch. In jedem Anmerkungen am Rand, in zittriger Schrift.'); if (!RH.hasClue(CID, 'schachbuch')) await say('Das Buch, das er gerade liest, hat er bei sich.'); } },
      { t: 'hbulb', x: 5.4, y: 3.5, seed: 12, r: 80, shade: true }
    ]
  });

  /* ================================================================= Rätsel */
  // Schachbrett: zwei Figuren stehen falsch (Dame d1 statt d3, Bauer auf f1)
  const BOARD = ['t...kl.t', 'bbd..bbb', '..s.bs..', '...b....', '...B..l.', '..S.BS..', 'BB..LBBB', 'T.LDKB.T'];
  const NAME = { k: 'König', d: 'Dame', t: 'Turm', l: 'Läufer', s: 'Springer', b: 'Bauer' };
  RH.PUZZLES.chess14 = class extends RH.Puzzle {
    init() { this.marked = {}; }
    sq(col, row) { return 'abcdefgh'[col] + (8 - row); }
    layout() {
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const ch = BOARD[r][c];
        if (ch === '.') continue;
        this.hs(30 + c * 18, 26 + r * 18, 18, 18, { click: () => this.pick(c, r) });
      }
    }
    pick(c, r) {
      const id = this.sq(c, r), ch = BOARD[r][c], white = ch === ch.toUpperCase();
      if (this.marked[id]) return;
      const nm = (white ? 'weiße ' : 'schwarze ') + NAME[ch.toLowerCase()] + ' auf ' + id;
      if (id === 'd1' || id === 'f1') {
        this.marked[id] = true; RH.audio.sfx('click');
        this.say(id === 'd1' ? 'Die weiße Dame auf d1. Fehling hat „23. Dd3“ notiert. Der letzte Zug fehlt.' : 'Ein weißer Bauer auf f1, der eigenen Grundreihe. Das ist unmöglich.', 3);
        if (this.marked.d1 && this.marked.f1) this.success('Zwei Fehler. Jemand hat das Brett neu aufgestellt, ohne Schach zu können.');
      } else this.fail('Die ' + nm + ' könnte so stehen. Daran ist nichts falsch.');
    }
    draw(c) {
      this.title(c, 'Fehlings Schachbrett');
      R(c, 24, 20, 156, 156, '#3a2416'); R(c, 28, 24, 148, 148, '#1e130e');
      for (let r = 0; r < 8; r++) for (let col = 0; col < 8; col++) {
        const x = 30 + col * 18, y = 26 + r * 18, light = (col + r) % 2 === 0;
        R(c, x, y, 18, 18, light ? '#d8c49a' : '#7a5a3a');
        const ch = BOARD[r][col], id = this.sq(col, r);
        if (this.marked[id]) G.frame(c, x + 1, y + 1, 16, 16, P.r3);
        if (ch === '.') continue;
        const white = ch === ch.toUpperCase();
        G.circle(c, x + 9, y + 10, 7, white ? '#f0ece4' : '#1a1418'); G.ring(c, x + 9, y + 10, 7, white ? '#8a8070' : '#5a5058');
        F.draw(c, ch.toUpperCase(), x + 9, y + 6, white ? '#2a1a08' : '#e8e0cc', { align: 'center' });
      }
      for (let i = 0; i < 8; i++) { F.draw(c, 'abcdefgh'[i], 39 + i * 18, 172, P.p2, { align: 'center' }); F.draw(c, String(8 - i), 22, 31 + i * 18, P.p2, { align: 'right' }); }
      UI.panel(c, 196, 22, 192, 154, 'parch');
      F.draw(c, 'Partieblatt (Fehling)', 292, 28, P.r1, { align: 'center' });
      const nb = '… 21. Sf3   Lg4\n22. Le2   Sc6\n23. Dd3   –';
      F.draw(c, nb, 206, 44, P.w1, { lh: 11 });
      F.draw(c, 'K König  D Dame  T Turm\nL Läufer  S Springer  B Bauer', 206, 82, P.w2, { lh: 10 });
      const hint = RH.hasClue(CID, 'schachbuch') ? 'Tarrasch: „Ein Bauer kann nie auf der eigenen Grundreihe stehen.“' : 'Weiß spielt von unten (Reihe 1).';
      F.draw(c, F.wrap(hint, 172).join('\n'), 206, 108, P.r2, { lh: 10 });
      F.draw(c, F.wrap('Klicke die Figuren an, die so nicht stehen können. (' + Object.keys(this.marked).length + '/2)', 172).join('\n'), 206, 144, P.w1, { lh: 10 });
    }
  };

  // Durchreiben: das nächste Blatt mit Bleistift schraffieren
  RH.PUZZLES.rubbing = class extends RH.Puzzle {
    init() { this.strips = new Array(8).fill(0); }
    rub(i) { if (this.strips[i] >= 3) return; this.strips[i]++; RH.audio.sfx('paper'); if (this.strips.every(v => v >= 3)) this.success('Die Buchstaben treten weiß aus dem Grau hervor.'); }
    layout() { for (let i = 0; i < 8; i++) this.hs(110 + i * 23, 40, 22, 120, { click: () => this.rub(i), up: () => this.rub(i), down: () => this.rub(i) }); }
    draw(c) {
      this.title(c, 'Schreibblock');
      R(c, 100, 28, 200, 144, '#c8bea2'); R(c, 104, 32, 192, 136, '#ece6d6'); R(c, 104, 32, 192, 6, '#8a6a4a');
      for (let i = 0; i < 6; i++) R(c, 110 + i * 32, 30, 10, 6, '#ece6d6');
      const txt = ['A. K. – 240 RM', 'fällig ' + D().due, 'LETZTE FRIST', '– sonst zu Frau O.'];
      // Text als Prägung
      const tc = U.makeCanvas ? null : null; void tc;
      for (let i = 0; i < 8; i++) {
        const x = 110 + i * 23, lv = this.strips[i];
        if (lv > 0) { c.globalAlpha = 0.25 * lv; R(c, x, 42, 23, 120, '#3a3a40'); c.globalAlpha = 1; }
        if (!lv && (this.focus === i || this.isHover(this.hot[i]))) G.frame(c, x, 42, 23, 120, P.y2);
      }
      // Buchstaben erscheinen hell nur auf schraffierten Streifen
      c.save();
      c.beginPath(); for (let i = 0; i < 8; i++) if (this.strips[i] >= 2) c.rect(110 + i * 23, 42, 23, 120); c.clip();
      txt.forEach((l, k) => F.draw(c, l, 200, 62 + k * 22, '#f8f4ec', { align: 'center', scale: k === 0 ? 2 : 1 }));
      c.restore();
      F.draw(c, 'Mit dem Bleistift schraffieren: Streifen anklicken (oder [E]).', W / 2, 180, P.p2, { align: 'center' });
    }
  };
})();
