/* =========================================================================
   RABENHORST – Akte II: Abläufe
   Anreise, Haustür, Unterredung mit Thorwald, Mitternacht, Treppe, Köchin,
   Telefon, neunte Tür, Kemper, Hörkammer, Entscheidung, drei Enden, Epilog.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const CS = RH.CS, A2 = RH.A2;
  const f = () => RH.S.f;
  const say = (t, o) => RH.say(t, o);
  const voss = A2.voss;
  const e1 = () => A2.end1();

  /* ================================================================ Anreise */
  CS.a2Intro = async function () {
    const w = RH.world;
    RH.fadeA = 1;
    w.load('a2_speicher', 2.5 * TS, 8 * TS + 10, 3);
    w.noHud = true;
    await RH.fade(0, 2);
    await CS.caption(['Hamburg, 2. Februar 1932', 'Lichtmess'], 3.4);
    await CS.caption(['Speicherstadt, Block O', 'Boden drei, 21 Uhr'], 3.4);
    RH.audio.sfx('horn');
    await w.walkTo(3 * TS, 6.6 * TS, 34);
    w.player.dir = 2;
    await voss({
      A: 'Brandt ist seit drei Wochen in Hamburg. Seit einer Woche schreibt er nicht mehr. Dann dieses Telegramm.',
      B: 'Ohne Dienstmarke bin ich in Hamburg ein Mann mit Hut. Ruth Adlers Kusine kennt einen Quartiersmann, und der Quartiersmann hat mir aufgeschlossen.',
      C: 'Kriminalrat Voss auf Dienstreise. Das Präsidium glaubt, ich besuche eine Tagung. Der Orden weiß, wo ich bin.',
      D: 'Bruder Voss. Der Orden ruft, und ich komme. Ich weiß nicht mehr, ob ich ermittle oder gehorche.',
      E: 'Clara wartet unten im Wagen. Sie sagt, das hier sei nicht ihr Werk. Ich glaube ihr. Das macht mir mehr Angst als alles andere.'
    }[e1()]);
    await RH.showDoc('a2_telegramm');
    await say('Kaffeesäcke bis unter die Decke, der Geruch von Röstung und Fleetwasser. Und mitten auf dem Boden, auf einem Stapel Säcke, sitzt ein Mann mit geschlossenen Augen, als lausche er.');
    await voss('Der Achte ist gestorben. Der Achte sind Sie.');
    w.noHud = false;
    RH.saveGame();
    RH.toast('Gehe mit {WASD}, untersuche mit {E}');
    setTimeout(() => RH.toast('{[J]} Journal · {[H]} Notizbuch (Hinweise) · {[L]} Lampe'), 1800);
  };

  CS.a2ToVilla = async function () {
    const w = RH.world, fl = f();
    await RH.run(async () => {
      RH.audio.sfx('door');
      await RH.fade(1, 1.2);
      fl.a2_phase = 1; fl.torchOff = false;
      await CS.caption(['Elbchaussee, Nienstedten', 'Lichtmess, 22 Uhr'], 3.4);
      w.load('a2_vorgarten', 8.5 * TS, 9 * TS + 6, 3);
      w.noHud = true;
      await RH.fade(0, 1.6);
      await w.walkTo(8.5 * TS, 7 * TS, 32);
      RH.audio.sfx('horn');
      await voss('Die Villa Thorwald. Weiß wie ein Dampfer, auf dem Hang über der Elbe, in jedem Fenster Licht.');
      await voss('Aus keinem Fenster kommt Musik. Kein Lachen, kein Gläserklirren. Hinter jedem Fenster stehen Menschen und sind still.');
      if (e1() === 'E') await say('Hinter dir hält ein roter Wagen am Rand der Auffahrt. Clara stellt den Motor nicht ab.');
      w.noHud = false;
      RH.saveGame();
    });
  };

  /* ============================================================== Haustür */
  CS.a2Door = async function () {
    const fl = f(), w = RH.world;
    if (fl.a2_inside) { await w.go('a2_halle', 9.5, 7, 3); return; }
    const k = A2.sayAs('kemper');
    if (!fl.a2_doorSeen) { fl.a2_doorSeen = true; await say('Die Tür öffnet sich, bevor du klopfst. Ein Diener im Frack, kahl, sehr aufrecht. In beiden Ohren steckt gelbes Wachs. Er sieht dir nicht in die Augen, sondern auf den Mund.'); }
    await k('»Das Wort, bitte.«');
    const i = await RH.choose('Kemper wartet und sieht auf deine Lippen.', ['Ausculta.', 'Stille.', 'Lichtmess.', 'Kriminalpolizei. Lassen Sie mich hinein.'], { who: 'Voss', cancel: false });
    if (i === 2) { await say('Kemper schüttelt einmal den Kopf. Die Tür bleibt halb offen. Er wartet.'); return; }
    if (i === 3) { await k('»Die Polizei ist bereits im Haus, Herr Voss. Sie trägt eine Eulenmaske.«'); await say('Er wartet. Die Tür bleibt halb offen.'); return; }
    fl.a2_pass = i === 0 ? 'ausculta' : 'stille';
    if (i === 0) await k('»Der Achte.« Er verbeugt sich. »Man erwartet Sie seit langem.«');
    else await k('»Das Wort des Senators.« Eine winzige Pause. »Auch recht. Treten Sie ein, Herr Voss.«');
    await RH.run(async () => {
      RH.audio.sfx('door');
      await RH.fade(1, 0.6);
      fl.a2_inside = true;
      w.load('a2_halle', 9.5 * TS, 8.4 * TS, 3);
      await RH.fade(0, 0.8);
      await say('Die Halle: Marmor, ein Kronleuchter, eine Treppe wie aus einem Ozeandampfer. Leise tickt eine Standuhr. Sonst hörst du nichts. Und das ist das Erste, was dir auffällt: wie leise es ist, in einem Haus voller Menschen.');
      await k('»Ihre Maske, Herr Voss.«');
      await say('Er reicht dir eine Maske aus weißem Pappmaché. Glatt, ohne Tier, ohne Nase, nur zwei Schlitze für die Augen.');
      await k('»Der Achte bekommt kein Gesicht.«');
      RH.give('maske'); fl.a2_masked = true;
      await voss('Sechs Gäste mit Masken, ein Gastgeber, ein Diener, der nichts hört. Und ein toter Notar in einem Kaffeespeicher.');
      await voss('Ich sollte mit jedem reden, bevor der Professor mich zu sich ruft. Und mir merken, wer welches Tier trägt.');
      RH.saveGame();
      RH.toast('Im Journal [J], Reiter {Gäste}, sammelst du, was du über die Masken erfährst.');
    });
  };

  /* ============================================================ Thorwald */
  CS.a2Summon = async function () {
    const fl = f();
    if (fl.a2_summoned) return;
    fl.a2_summoned = true;
    await say('Kemper steht plötzlich neben dir. Du hast ihn nicht kommen hören. Niemand hört Kemper kommen.');
    await A2.sayAs('kemper')('»Der Herr Professor bittet Sie in die Bibliothek.«');
    RH.toast('Neues Ziel: {Thorwald in der Bibliothek}');
  };
  CS.a2Thorwald = async function () {
    const fl = f(), s = A2.sayAs('thorwald');
    const used = fl.a2_topics || (fl.a2_topics = {});
    if (!used['th.greet']) {
      used['th.greet'] = true;
      await say('Hinter dem Schreibtisch, zwischen Regalen voller Wachswalzen, sitzt ein alter Mann mit weißem Bart, ohne Maske. Er hält die Hand an die Ohrmuschel, als du eintrittst, und lässt sie dann sinken.');
      await s('»Herr Voss. Setzen Sie sich, wenn Sie mögen. Ich habe zwölf Jahre auf dieses Gespräch gewartet. Sie dürfen also ruhig stehen bleiben.«');
    } else await s('»Ja?«');
    const T = [
      { id: 'lassen', label: 'Haben Sie Lassen getötet?', run: async () => {
        await s('»Ich habe noch nie jemanden getötet. Ich habe Menschen geholfen, aufzuhören zu sprechen.« Er sagt es freundlich, wie man einem Studenten eine Grammatikregel erklärt.');
        await s('»Lassen wollte zum Senator, dann zur Polizei, dann zu seiner Frau. Er war sehr laut geworden. Jemand aus dem Kreis hat ihn beruhigt. Das Siegel an seinem Hals war für Sie. Er hat es nur für Sie gewärmt.«');
      } },
      { id: 'siegel', label: 'Was bedeutet das achte Siegel?', run: async () => {
        await s('»Ausculta. Höre. Die sieben freien Künste lehren das Sprechen: Grammatik, Logik, Rede, Zahl, Klang, Maß, Sterne. Alles, womit der Mensch die Welt anredet.«');
        await s('»Die achte lehrt das Zuhören. Sie braucht keinen Lehrer. Nur Stille. Und genug Menschen, die gleichzeitig schweigen. Acht genügen.«');
      } },
      { id: 'clara', label: 'Clara Wendt.', run: async () => {
        await s('»Ein begabtes Mädchen. Sie hat die Briefe ihres Vaters gelesen und geglaubt, sie verstehe sie. Sie hat sieben Menschen zum Schweigen gebracht, sehr gründlich.« Er nickt anerkennend. »Für uns war das nur das Stimmen des Instruments.«');
        const v = { E: '»Grüßen Sie sie von mir. Sie sitzt vor meinem Haus in Ihrem Wagen, nicht wahr? Ich höre sie atmen. Sie atmet ungeduldig.«', D: '»Tot, sagt man. Ich höre sie trotzdem manchmal. Tote sind nicht stiller als Lebende, Herr Voss, nur geduldiger.«' }[e1()];
        if (v) await s(v);
      } },
      { id: '1919', label: 'Was wissen Sie über Rabenhorst, 1919?', run: async () => {
        await s('»Morgenstern hat Rohre in sein Kolleg gelegt. Für mich. Er wusste nicht, wozu. Am Ende der Leitung stand ein Phonograph.«');
        await s('»In der Nacht des Brandes, um zehn vor drei, hat er einen Jungen aufgenommen. Einen Jungen, der etwas gehört hat, das niemand hören sollte. Dann hat der Junge vergessen. Das Vergessen war gnädig.«');
        await s('»Ich biete Ihnen das Gegenteil, Herr Voss.«');
        const i = await RH.choose('Thorwald legt die Hand auf eine Walzenschachtel. Das Etikett ist dir zugewandt: »Rabenhorst, 23.12.1919«.', ['Geben Sie mir die Walze.', 'Ich will nichts von Ihnen.'], { who: 'Voss', cancel: false });
        fl.a2_tempted = i === 0;
        await s(i === 0 ? '»Um Mitternacht. Im Kreis. Man hört nicht allein, man hört gemeinsam.« Er steckt die Schachtel in die Westentasche.' : '»Doch. Sie wollen. Sie wollen es seit zwölf Jahren. Sie wissen nur nicht, dass Sie es wollen.«');
      } },
      { id: 'ilse', label: 'Ihre Tochter zählt.', run: async () => {
        await s('»Ilse hört besser als wir alle. Kinder haben noch keine Gewohnheiten. Sie lassen alles herein.«');
        await voss('Sie ist elf.');
        await s('»Johannes war zwölf.« Zum ersten Mal sieht er dich nicht an. »Die Elbe hat ihn nicht genommen. Sie hat ihn nur behalten. Ich möchte ihn nur noch einmal hören, Herr Voss. Ist das so viel?«');
      } }
    ];
    for (let n = 0; n < 8; n++) {
      const av = T.filter(t => !used['th.' + t.id]);
      if (!av.length) break;
      const i = await RH.choose('Thorwald wartet, die Hände gefaltet.', av.map(t => t.label).concat(['Genug geredet.']), { who: 'Voss' });
      if (i < 0 || i >= av.length) break;
      used['th.' + av[i].id] = true;
      await av[i].run();
    }
    await s('»Es ist gleich Mitternacht. Gehen Sie in den Salon, Herr Voss. Dort beginnen wir.«');
    await s('»Und lassen Sie die Maske auf. Es ist für die anderen leichter, wenn sie Ihr Gesicht nicht sehen.«');
    await say('Er steht auf und geht an dir vorbei, durch die Tür, ohne sich umzusehen. Seine Schritte machen auf dem Parkett kein Geräusch.');
    fl.a2_thorwaldMet = true;
    RH.world.syncObjs();
    RH.toast('Neues Ziel: {Um Mitternacht in den Salon}');
    RH.saveGame();
  };

  /* ============================================================ Mitternacht */
  CS.a2Midnight = async function () {
    const fl = f(), w = RH.world;
    if (fl.a2_midnight) return;
    await RH.run(async () => {
      w.noHud = true;
      fl.a2_gather = true; w.syncObjs();
      await RH.wait(0.4);
      await say('Der Salon ist voll. Die sechs Masken stehen im Halbkreis vor dem Kamin: Eule, Fuchs, Hase, Reh, Fledermaus, Luchs. Thorwald steht in der Mitte, unmaskiert. Kemper schließt hinter dir die Tür.');
      const s = A2.sayAs('thorwald');
      await s('»Meine Freunde. Ausculta.«');
      await say('»Ausculta«, antworten sechs Stimmen. Sehr leise.');
      await s('»Sieben Jahre haben wir zu siebt gesessen und das Haus gehört. Heute sind wir acht. Heute hören wir, was unter dem Haus ist.«');
      fl.a2_ilseStair = true;
      RH.audio.sfx('whisper');
      await say('Aus der Halle, von der Treppe, eine Kinderstimme. Ruhig, deutlich, durch die geschlossene Tür: »…fünf. Sechs. Sieben.«');
      RH.audio.music('silence');
      for (let i = 0; i < 3; i++) { RH.audio.sfx('bell'); await RH.wait(0.9); }
      await say('Die Standuhr schlägt Mitternacht.');
      await say('»Acht.«');
      RH.audio.sfx('hum');
      fl.a2_phase = 2; fl.a2_gather = false; fl.a2_ilseStair = false; fl.torchOff = true;
      RH.fadeColor = '#000'; await RH.fade(1, 0.15);
      w.syncObjs();
      await RH.wait(1.2);
      await say('Dunkel. Nicht wie nachts. Wie unter Wasser.');
      await say('Jemand nimmt deine Hand, ganz kurz, eine kleine, kalte Hand, und lässt sie wieder los.');
      RH.audio.sfx('breath');
      await RH.wait(1.2);
      fl.torchOff = false; RH.audio.sfx('click');
      await RH.fade(0, 0.6);
      RH.audio.music('villa_night');
      await say('Du schaltest die Taschenlampe ein. Der Salon ist leer.');
      await voss('Sechs Gäste. Ein Professor. Ein Diener. Niemand ist an mir vorbeigegangen.');
      await say('Wo sie standen, liegt nichts auf dem Teppich. Keine Maske, kein Abdruck. Im Kamin ist das Feuer aus, und die Asche ist kalt.');
      await voss('Bei diesem Nebel geht niemand ohne Mantel. Ihre Mäntel hängen noch in der Halle.');
      fl.a2_midnight = true;
      w.noHud = false;
      RH.saveGame();
      RH.toast('{[L]} Lampe an/aus · {[H]} Notizbuch, wenn du feststeckst');
    });
  };

  /* ================================================================ Treppe */
  CS.a2Stairs = async function () {
    const fl = f(), w = RH.world;
    if (RH.a2Phase() === 1) { await A2.sayAs('kemper')('»Oben wohnt die Familie, Herr Voss.«'); await say('Kemper steht am Fuß der Treppe. Du hast ihn nicht kommen sehen.'); return; }
    if (fl.a2_upstairs) { await w.go('a2_flur', 10.5, 6, 0); return; }
    if (!fl.a2_loop) {
      fl.a2_loop = true;
      await RH.fade(1, 0.6);
      await say('Du steigst die Treppe hinauf. Du zählst mit, aus Gewohnheit. Einundzwanzig, zweiundzwanzig, dreiundzwanzig.');
      await say('Vierundzwanzig. Fünfundzwanzig. Sechsundzwanzig.');
      await say('Oben ein Absatz, eine Tür. Dahinter: die Halle. Von unten. Die Standuhr, die Garderobe, die Treppe vor dir.');
      w.player.x = 9.5 * TS; w.player.y = 6.5 * TS; w.player.dir = 3; w.snapCam();
      await RH.fade(0, 0.8);
      RH.audio.sfx('sting');
      await voss('Ich bin hinaufgegangen. Ich bin unten angekommen.');
      return;
    }
    await voss('Die Treppe führt nach oben und kommt unten an. Es muss einen anderen Weg geben. Das Personal hat immer einen anderen Weg.');
  };

  /* ================================================================ Köchin */
  CS.a2Mewes = async function () {
    const fl = f(), w = RH.world, s = A2.sayAs('mewes');
    if (RH.a2Phase() === 1) { await say('Hinter der Speisekammertür klappert Geschirr. Eine Frauenstimme ruft: »Gleich, gleich, die Brühe ist gleich so weit!«'); return; }
    if (!fl.a2_mewesOpen) {
      if (!fl.a2_mewesSeen) { await say('Du klopfst an die Tür der Speisekammer. Drinnen fällt etwas um. Dann Stille. Dann ein Atmen, sehr nah am Schlüsselloch.'); }
      if (fl.a2_masked) {
        fl.a2_mewesSeen = true;
        await s('»Weg! Gehen Sie weg! Ich seh die Maske durchs Schlüsselloch! Ich mach nicht auf für die Masken. Nie mehr!«');
        const i = await RH.choose('Die Stimme hinter der Tür überschlägt sich.', ['Die Maske abnehmen.', 'Gehen.'], { who: 'Voss', cancel: false });
        if (i !== 0) return;
        A2.toggleMask();
      }
      await say('Ein Auge am Schlüsselloch. Lange.');
      await s('»… Sie haben ja ein Gesicht.«');
      await s('»Sie sind der, den sie den Achten nennen. Der Herr Professor hat gesagt, der Achte kommt mit einem Gesicht wie ein Polizist.«');
      const i = await RH.choose('Die Köchin wartet hinter der Tür.', ['Ich bin Polizist. Ich hole Sie hier raus.', 'Ich bin ein Gast, der nicht bleiben will.'], { who: 'Voss', cancel: false });
      await s(i === 0 ? '»Polizei. Die Polizei war schon zweimal hier zum Abendessen.« Ein Riegel wird zurückgeschoben. »Aber Sie sind der Erste, der klopft.«' : '»Das sagen sie alle beim ersten Mal.« Ein Riegel wird zurückgeschoben. »Sie sehen aber so aus, als ob Sie es meinen.«');
      fl.a2_mewesOpen = true; w.syncObjs();
      await say('Eine kleine, runde Frau mit Kopftuch, ein Nudelholz in der Hand, das sie nicht mehr loslassen will. Hinter ihr Gläser mit Gurken und ein Rosenkranz an einem Haken.');
      await s('»Mewes. Köchin. Zweiundzwanzig Jahre in diesem Haus.«');
      await s('»Die gehen immer nach unten, wenn die Uhr zwölf schlägt. In den Keller. Da darf ich nicht hin. Die Kellertür hat ein Schloss mit Buchstaben, das hat der Herr Professor selbst angebracht.«');
      await s('»Und das Kind haben sie mitgenommen. Diesmal das Kind.« Sie zeigt mit dem Nudelholz auf den Küchentisch. »Sie hat mir einen Zettel geschrieben.«');
      await s('»Hier. Die Hintertreppe, da in der Ecke. Die große Treppe nehm ich nachts nicht. Die hat nachts eine Stufe mehr.«');
      RH.give('dienstbotenschluessel');
      await s('»Ich bleib hier drin. Ich hab Brot und Gurken und den Rosenkranz. Wenn Sie das Kind finden, Herr Achter, dann bringen Sie’s mir.«');
      RH.toast('Neues Ziel: {Ins Obergeschoss (Hintertreppe in der Küche)}');
      RH.saveGame();
      return;
    }
    const used = fl.a2_topics || (fl.a2_topics = {});
    const T = [
      { id: 'kemper', label: 'Kemper …', run: async () => { await s('»Der war mal ein lustiger Mensch. Hat gepfiffen beim Silberputzen. Dann hat er angefangen, nachts was zu hören, unter dem Keller. Der Herr Doktor mit der Brille hat ihm geholfen.« Sie bekreuzigt sich. »Seitdem pfeift er nicht mehr.«'); } },
      { id: 'johannes', label: 'Johannes …', run: async () => { await s('»Der Junge war an einem Sonntag früh an der Elbe, ganz allein. Schiffe gucken. Man hat ihn nie gefunden.« Sie sieht zur Decke. »Seitdem klopft es nachts. Die gnädige Frau sagt, er sagt gute Nacht. Ich sag, das sind die Rohre.« Pause. »Die Rohre klopfen nicht in Morse, Herr Achter.«'); } },
      { id: 'haus', label: 'Was ist mit diesem Haus?', run: async () => { await s('»Der Herr Professor hat es 1913 gebaut. Mit den Rohren in den Wänden, überall, und einem Keller, tiefer als die Elbe. Die Arbeiter durften nicht reden. Einer hat hinterher Watte in den Ohren gehabt und hat nie wieder was gehört.«'); await s('»Ich zähl die Zimmer jeden Morgen beim Staubwischen. Es sind acht. Nachts, wenn ich aufwache, zähl ich neun.«'); A2.seen('mewes_haus'); } },
      { id: 'raus', label: 'Kommen Sie mit hinaus.', run: async () => { await s('»Die Haustür ist zu. Von außen. Das macht der Herr Professor jedes Jahr zur Lichtmess.« Sie schüttelt den Kopf. »Ich warte hier. Gehen Sie runter und holen Sie das Kind.«'); } }
    ];
    const av = T.filter(t => !used['mw.' + t.id]);
    if (!av.length) { await s('»Holen Sie das Kind, Herr Achter. Ich bete so lange.«'); return; }
    const i = await RH.choose('Frau Mewes hält das Nudelholz fest.', av.map(t => t.label).concat(['Nichts weiter.']), { who: 'Voss' });
    if (i < 0 || i >= av.length) return;
    used['mw.' + av[i].id] = true;
    await av[i].run();
  };

  /* ===================================================== Telefon, 9. Tür */
  CS.a2Phone = async function () {
    const fl = f();
    if (RH.a2Phase() === 1) { await say('Ein Fernsprecher an der Wand. Thorwald hat ihn mit Filz umwickelt, damit er leiser klingelt.'); return; }
    if (fl.a2_called) { await say('Du nimmst den Hörer ab. Kein Freizeichen. Im Hörer: Wasser, sehr weit weg. Und etwas, das darin atmet.'); return; }
    fl.a2_called = true; A2.seen('telefon');
    await say('Das Amt meldet sich nach dem dritten Versuch. Berlin, Kreuzberg. Es knackt lange.');
    const g = RH.npcSay ? RH.npcSay('greta') : t => RH.say(t, { who: 'Greta Lindner' });
    await g('»Detektei Lindner.« Frau Lindners Stimme, hellwach, als hätte sie neben dem Apparat gewartet.');
    await voss('Frau Lindner. Wenn ich mich bis morgen Mittag nicht melde …');
    await g('»… dann schicke ich niemanden, weil niemand kommt. Ich weiß.« Eine Pause. »Herr Voss? Bei Ihnen zählt jemand. Im Hintergrund.«');
    await voss('Hier ist niemand.');
    await g('»Doch. Er ist gleich bei acht.«');
    RH.audio.sfx('click');
    await say('Die Leitung ist tot.');
  };
  CS.a2Ninth = async function () {
    const fl = f();
    A2.seen('neun');
    await say('Eine Tür zwischen den anderen, wo vorhin nur Tapete war. Ohne Schild. Die Klinke ist warm.');
    RH.audio.sfx('creak');
    await say('Dahinter: der Flur. Derselbe Flur, dieselben Bilder, derselbe Läufer, nur aus der anderen Richtung. Am anderen Ende steht ein Mann mit einer Taschenlampe, mit dem Rücken zu dir.');
    await say('Er trägt deinen Mantel. Er hebt die Hand, als wolle er sich umdrehen.');
    RH.audio.sfx('sting'); if (RH.settings.shake) RH.shake(2, 0.3);
    await say('Du schlägst die Tür zu. Als du wieder hinsiehst, ist da nur Tapete.');
    fl.a2_ninth = 2;
    RH.world.syncObjs();
  };

  /* ================================================================= Kemper */
  CS.a2KemperAppears = async function () {
    RH.audio.sfx('stone');
    await say('Hinter dem Regal schabt Stein über Stein. Die Wand schwingt auf, Flaschen und alles. Dahinter ein Gang, schräg nach unten, aus dem kalte Luft kommt und ein Ton, den du in den Zähnen spürst.');
    RH.world.syncObjs();
    await say('Und ein Licht. Kemper. Er tritt aus dem Gang, eine Laterne in der Hand, und stellt sich davor. Er hat das Regal nicht gehört. Er sieht auf den Lichtkegel deiner Lampe.');
    await voss('Er hört mich nicht. Aber er sieht.');
    RH.toast('Tipp: {[L]} schaltet die Lampe aus.');
    RH.saveGame();
  };

  /* ============================================================ Hörkammer */
  CS.a2Kammer = async function () {
    const fl = f(), w = RH.world, s = A2.sayAs('thorwald');
    await RH.run(async () => {
      w.noHud = true;
      fl.a2_phase = 3;
      RH.audio.music('kammer');
      await say('Ein runder Raum tief unter dem Haus. Die Wände schwitzen. Irgendwo über dir fließt die Elbe; du hörst sie nicht, du spürst sie im Brustbein.');
      await say('In der Mitte ein Trichter aus Messing, so groß wie ein Dampferschornstein, die Öffnung nach oben, als wolle er den Himmel hören. Darunter, auf einem Schemel, ein kleines Mädchen im Nachthemd.');
      await say('Im Kreis Stühle mit hohen Lehnen. Auf sechs sitzen die Masken, still, die Hände auf den Knien. Einer ist leer. Er steht dem Trichter genau gegenüber.');
      if (fl.a2_kemper === 'shot') await s('»Ich habe den Schuss gehört. Ich höre alles hier unten.« Thorwald steht neben dem Trichter. »Armer Kemper. Er hat ihn nicht gehört.«');
      else await s('»Kemper hat Sie nicht gesehen? Natürlich nicht. Sie sind im Dunkeln gekommen. Sie lernen schnell, Herr Voss.«');
      await s('»Setzen Sie sich. Sieben schweigen, das Kind spricht für das, was zuhört, und der Achte hört. Dann ist der Kreis geschlossen, und Ilse darf schlafen gehen.«');
      await voss('Und wenn ich mich nicht setze?');
      await s('»Dann hört das Kind allein. Es ist erst elf. Ein Kind hält das nicht lange aus. Johannes hat es drei Minuten ausgehalten.«');
      RH.audio.sfx('hum');
      if (fl.a2_hennyHint) await voss('Henny Brix hat gesagt: Wer seinen Namen hört, kommt zurück. Sie schlafen nicht. Sie hören zu. Ich muss sie beim Namen rufen. Jeden beim richtigen.');
      else await voss('Sie schlafen nicht. Sie hören zu. Was holt einen Menschen aus dem Zuhören zurück? … Sein Name. Ich muss sie beim Namen rufen. Jeden beim richtigen.');
      fl.a2_kammerIntro = true;
      w.noHud = false;
      RH.saveGame();
      RH.toast('Sprich einen der Schlafenden an, um die Namen zu rufen. Journal {[J]}: Gäste.');
    });
  };
  CS.a2Trichter = async function () {
    const fl = f(), s = A2.sayAs('thorwald');
    if (fl.a2_namesDone) { await CS.a2Choice(); return; }
    await s(['»Rufen Sie, so viel Sie wollen. Hier unten hört nur einer.«', '»Hören Sie den Ton? Unter dem tiefsten C. Er wird tiefer, je länger Sie zögern.«', '»Setzen Sie sich, Herr Voss. Das Kind wird müde.«'][(fl.a2_thN = (fl.a2_thN || 0) + 1) % 3]);
  };
  CS.a2Names = async function () {
    const fl = f(), w = RH.world;
    const ok = await RH.puzzle('namen');
    w.syncObjs();
    if (!ok) return;
    await RH.run(async () => {
      w.noHud = true;
      await say('Die Masken fallen. Seelhorst reißt sich die Eule vom Gesicht und ringt nach Luft wie ein Ertrinkender. Henny Brix hält sich die Ohren zu und lacht und weint. Dethlefsen rennt in den Gang. Dr. Lohse sitzt einfach da und zittert. Vera Morell flucht auf Ungarisch.');
      await say('Agathe Thorwald sieht ihre Tochter an, als sähe sie sie zum ersten Mal.');
      await A2.sayAs('thorwald')('»Was haben Sie getan? Sie haben den Kreis geöffnet. Jetzt hört es nur noch das Kind.«');
      RH.audio.sfx('hum'); if (RH.settings.shake) RH.shake(3, 0.6);
      await A2.sayAs('ilse')('»Acht. Acht. Acht. Acht.«');
      await say('Aus dem Trichter fällt Licht, das nicht vom Mond kommt. Es ist kein Licht. Es ist ein Ton, den du siehst.');
      w.noHud = false;
    });
    await CS.a2Choice();
  };
  CS.a2Choice = async function () {
    const i = await RH.choose('Der Ton wird tiefer. Ilse zählt. Jetzt.', ['Das Flutventil öffnen und Ilse hinaustragen.', 'Mich auf den achten Stuhl setzen und zuhören.', 'Seelhorst überlassen, was jetzt geschieht.', 'Noch einen Augenblick.'], { who: 'Voss' });
    if (i < 0 || i > 2) return;
    await CS.a2Ending(['A', 'B', 'C'][i]);
  };

  /* ================================================================ Enden */
  CS.a2Ending = async function (code) {
    const fl = f(), w = RH.world, th = A2.sayAs('thorwald'), se = A2.sayAs('eule');
    await RH.run(async () => {
      w.noHud = true;
      fl.a2_end = code;
      if (code === 'A') {
        await say('Du stemmst dich gegen das rote Rad. Es ist eingerostet, und dann ist es das nicht mehr.');
        fl.a2_endA = true; w.syncObjs();
        RH.audio.sfx('rumble'); if (RH.settings.shake) RH.shake(4, 1.2);
        await say('Das Wasser kommt nicht aus dem Rohr. Es kommt aus dem Trichter. Schwarz, von oben nach unten, als hätte die Öffnung nie in den Himmel gezeigt, sondern in den Fluss.');
        await say('Du reißt Ilse vom Schemel. Agathe Thorwald hilft dir, ohne ein Wort. Die anderen sind schon im Gang.');
        await th('»Hören Sie das? Johannes!«');
        await say('Thorwald bleibt am Trichter stehen, die Hand an der Ohrmuschel, das Wasser bis zur Brust. Er lächelt.');
        await RH.fade(1, 1.6);
        await say('Oben in der Halle schlägt die Standuhr. Einmal. Dann ist es still. Ganz still.');
      } else if (code === 'B') {
        await say('Du setzt dich auf den achten Stuhl. Er ist warm.');
        await th('»Danke.«');
        await say('Thorwald nimmt Ilse an die Hand. Sie geht mit ihm, ohne die Augen zu öffnen.');
        RH.audio.sfx('hum'); RH.audio.music('silence');
        await say('Du hörst den Ton unter dem tiefsten C. Du hörst die Elbe über der Decke. Du hörst Rabenhorst, 1919: Holz, das brennt, ein Mädchen, das schreit, einen Jungen, der zählt.');
        await say('Und dann hörst du, was zuhört. Es hat keine Stimme und kein Gesicht. Es erkennt dich wieder.');
        await RH.fade(1, 3);
      } else {
        await se('»Genug!« Seelhorst steht, schwankend, die Eulenmaske in der Faust. »Voss. Gehen Sie nach Hause. Das hier ist eine Angelegenheit des Ordens.«');
        await say('Aus dem Gang kommen zwei Männer in Chauffeursmänteln. Sie nehmen Thorwald an den Armen. Er wehrt sich nicht. Er lauscht.');
        await say('Einer hebt Ilse vom Schemel und trägt sie hinaus wie ein Paket. Agathe Thorwald folgt ihm, ohne dich anzusehen.');
        await se('»Das Kind bekommt die beste Erziehung, die der Orden kennt. Und Sie, Voss, bekommen meine Dankbarkeit. Unterschätzen Sie das nicht.«');
        await RH.fade(1, 2);
      }
      fl.a2_finished = true; RH.S.playing = false;
      RH.settings['a2end' + code] = true; RH.saveSettings();
      RH.scenes.length = 0; RH.timers.length = 0;
      RH.push(new Epilogue2());
      RH.fadeA = 0;
    });
  };

  const END2 = {
    A: { num: 'I', title: 'Stille', text: [
      'Die Hamburger Nachrichten melden einen Wasserrohrbruch in einer Villa an der Elbchaussee. Professor Anselm Thorwald, 63, ertrank im eigenen Keller. Die Feuerwehr pumpt drei Tage lang. Das Wasser riecht nach Fluss.',
      'Die Gäste der Lichtmessnacht erinnern sich an nichts. Henny Brix spielt am Dienstag in der Musikhalle. Ein Kritiker schreibt, ihr Anschlag sei »von einer neuen, beinahe unheimlichen Ruhe«.',
      'Agathe Thorwald fährt mit Ilse zu ihrer Schwester nach Lübeck. Am Bahnsteig gibt sie dir die Hand und sagt: »Sie hat aufgehört zu zählen.«',
      'Ilse sieht dich an und hält dir acht Finger hin.'
    ] },
    B: { num: 'II', title: 'Ausculta', text: [
      'Am 5. Februar findet ein Fischer am Elbstrand bei Blankenese einen Mann im Abendanzug. Er sitzt im Sand, die Hände auf den Knien, und sieht auf das Wasser. Er weiß seinen Namen. Sonst weiß er nicht viel.',
      'Die Villa Thorwald steht leer. Das Essen stand noch auf der Tafel, die Mäntel hingen in der Garderobe. Der Professor und seine Tochter bleiben verschwunden. Agathe Thorwald sagt, sie höre ihre Kinder. Man bringt sie nach Ochsenzoll.',
      'An die drei Tage erinnerst du dich nicht. An Rabenhorst dafür umso besser. Jede Nacht ein bisschen mehr: der Schnee, die Kanister, die Rohre in den Wänden.',
      'Und jemand, der zählt. Er ist nie bei drei stehen geblieben. Er hat nur gewartet, bis du zuhörst.'
    ] },
    C: { num: 'III', title: 'Der Senator', text: [
      'Kein Wort in den Zeitungen. Die Villa Thorwald wird im März verkauft. Käuferin ist eine Stiftung zur Förderung der Gehörlosen. Vorsitzender: Senator Dr. Konrad Seelhorst.',
      'Professor Thorwald kommt in ein Sanatorium in Holstein. Man lässt ihn dort arbeiten. Er hat ein Zimmer mit Blick auf einen See und einen Phonographen.',
      'Ilse Thorwald besucht ein Internat des Ordens am Ratzeburger See. Sie schreibt dir, ungelenk und sehr ordentlich: »Hier ist es leise. Sie sagen, ich darf weiterzählen.«',
      'Seelhorst schickt dir einen Ring. Diesmal mit acht Kreisen. Du trägst ihn nicht. Du wirfst ihn auch nicht weg.'
    ] }
  };
  class Epilogue2 {
    constructor() {
      const fl = f();
      this.t = 0; this.stage = 0; this.page = 0; this.transparent = false;
      this.e = END2[fl.a2_end || 'A'];
      this.lines = this.e.text.slice();
      const wz = (fl.a2_walzen || []).length;
      if (fl.a2_kemper === 'shot') this.lines.push('Kemper wird in Nienstedten begraben. Auf dem Stein steht nur sein Name. Niemand hat ihn je etwas gefragt.');
      else this.lines.push('Kemper findet man am Morgen im Weinkeller, die Laterne noch in der Hand. Er hat die ganze Nacht Wache gestanden. Er hat nichts gehört.');
      if (fl.a2_pass === 'stille') this.lines.push('Kemper hat dich mit dem Wort des Senators ins Haus gelassen. Seelhorst weiß das. Er vergisst so etwas nicht.');
      if ((fl.a2_walzen || []).includes('w10') && fl.a2_end !== 'B') this.lines.push('Die Walze aus Rabenhorst liegt in deiner Schreibtischschublade. Du hast keinen Phonographen. Du kaufst dir auch keinen.');
      if (e1() === 'E') this.lines.push('Clara wartet im Wagen, bis du kommst. Sie fragt nicht, was unten war. Sie fragt nur: »Hat er dir die Walze gegeben?« Du lügst. Sie merkt es.');
      if (e1() === 'A') this.lines.push('Am Morgen steht Brandt vor der Villa, mit seinem Verband und seiner Wut. Er war die ganze Nacht da draußen im Nebel. Er hat dich nicht hineingehen sehen.');
      if (wz >= 10) this.lines.push('{Alle zehn Walzen. Die letzte ist deine. Was du 1919 gehört hast, hat dir zugehört. Und es hat Geduld.}');
      this.lines.push('{ENDE DER AKTE II}\nIn Kreuzberg wartet die Pinnwand. Und eine Postkarte aus Prag.');
    }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const adv = RH.hit('act') || RH.input.mouse.clicked || RH.hit('back');
      if (this.stage === 0 && this.t > 1 && adv) { RH.audio.sfx('paper'); this.page++; this.t = 0.5; if (this.page >= this.lines.length) { this.stage = 1; this.t = 0; } }
      else if (this.stage === 1 && this.t > 1.2 && adv) { this.stage = 2; A2.backToOffice(); }
    }
    render(c) {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1420'); g.addColorStop(1, '#2a3440');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#0a0e14'; c.fillRect(0, 160, W, 65);
      for (let i = 0; i < 30; i++) { c.globalAlpha = 0.25; G.hl(c, (i * 37 + this.t * 6) % W, 168 + (i * 13) % 50, 10, '#6a7a8a'); }
      c.globalAlpha = 1;
      G.px(c, 300, 40, '#e8f0ff'); G.px(c, 280, 46, '#c8d0e8'); G.px(c, 296, 52, '#c8d0e8'); G.px(c, 306, 50, '#c8d0e8'); G.px(c, 292, 60, '#c8d0e8'); G.px(c, 312, 44, '#ffffff');
      if (this.stage === 0) {
        F.draw(c, this.e.title, W / 2, 24, P.y3, { align: 'center', shadow: P.k0, scale: 2 });
        const line = this.lines[Math.min(this.page, this.lines.length - 1)];
        c.globalAlpha = Math.min(1, this.t * 1.5);
        F.draw(c, F.wrap(line, 300).join('\n'), W / 2, 84, P.p3, { align: 'center', lh: 12, hl: P.y3, shadow: P.k0 });
        c.globalAlpha = 1;
        F.draw(c, (this.page + 1) + ' / ' + this.lines.length + '   [E] weiter', W / 2, H - 16, P.s4, { align: 'center' });
      } else {
        const S = RH.S, fl = S.f;
        RH.ui.panel(c, 90, 40, 220, 132);
        F.draw(c, 'Akte II · Ende ' + this.e.num + ': ' + this.e.title, W / 2, 50, P.y3, { align: 'center' });
        const rows = [['Spielzeit gesamt', U.fmtTime(S.time)], ['Notizbuch-Hinweise', String(S.hintsUsed)], ['Wachswalzen', (fl.a2_walzen || []).length + ' / 10'], ['Entdeckte Details', String(Object.keys(fl.a2_seen || {}).length)]];
        rows.forEach(([a, b], i) => { F.draw(c, a, 104, 74 + i * 14, P.p2); F.draw(c, b, 296, 74 + i * 14, P.p4, { align: 'right' }); });
        const seen = ['A', 'B', 'C'].filter(k => RH.settings['a2end' + k]).length;
        F.draw(c, 'Enden der Akte II entdeckt: ' + seen + ' / 3', W / 2, 140, P.s4, { align: 'center' });
        F.draw(c, '[E] zurück nach Berlin', W / 2, H - 16, P.s4, { align: 'center' });
      }
      RH.postFX(c, this.t, 0);
    }
  }
  RH.Epilogue2 = Epilogue2;
})();
