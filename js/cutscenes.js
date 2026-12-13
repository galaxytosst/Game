/* =========================================================================
   RABENHORST – Zwischensequenzen: Prolog, die Stimme in den Rohren,
   die Entscheidung, Epilog und Abspann
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const CS = RH.CS = {};

  /* ---------------------------------------------- Texttafel (Kapitelkarte) */
  class Caption {
    constructor(lines, dur) { this.transparent = true; this.pauseTimers = false; this.lines = lines; this.t = 0; this.dur = dur; }
    update(dt) { this.t += dt; }
    render(c) {
      const a = Math.min(1, this.t / 0.8, Math.max(0, (this.dur - this.t) / 0.8));
      c.globalAlpha = a * 0.75; G.rect(c, 0, H / 2 - 26, W, 52, '#000'); c.globalAlpha = a;
      this.lines.forEach((l, i) => F.draw(c, l, W / 2, H / 2 - 16 + i * 14, i === 0 ? P.y3 : P.p3, { align: 'center', shadow: P.k0 }));
      c.globalAlpha = 1;
    }
  }
  CS.caption = async (lines, dur) => { const s = RH.push(new Caption(lines, dur || 3.5)); await RH.wait(dur || 3.5); RH.pop(s); };

  /* -------------------------------------------------------------- Prolog */
  const voss = (t) => RH.say(t, { who: 'Voss' });
  CS.intro = async function (opts) {
    const w = RH.world, fromOffice = !!(opts && opts.fromOffice), fl = RH.S.f;
    RH.fadeA = 1;
    w.load('vorplatz', 14 * TS, 15 * TS - 2, 3);
    w.noHud = true; w.portalOpen = false;
    w.camHold = true; w.cam.y = 0;
    await RH.run(async () => {
      await RH.fade(0, 2.2);
      if (!fromOffice) {
        await CS.caption(['Berlin, Dezember 1931', 'Sechs Tote in sechs Wochen'], 3.6);
        await CS.caption(['Die Zeitungen nennen ihn', 'den LEHRMEISTER'], 3.6);
      }
      await CS.caption(['21. Dezember, 22:30 Uhr', 'Kolleg Rabenhorst, Uckermark'], 3.6);
      await w.releaseCam(2.5);
      await w.walkTo(14 * TS, 7 * TS + 4, 34);
      w.player.dir = 3;
      await RH.wait(0.6);
      await voss('Rabenhorst. Zwölf Jahre war ich nicht mehr hier. Seit dem Brand.');
      await voss('Von jener Nacht weiß ich nichts mehr. Nur Schnee. Und den Geruch von Petroleum.');
      if (fromOffice) {
        await voss('»Kommen Sie allein.« Ein Toter lädt mich in das Haus ein, in dem ich zur Schule gegangen bin.');
        if (fl.o_brandt === 'truth' || fl.o_brandt === 'insurance' || fl.o_greta === 'told') await voss('Wenigstens weiß jemand, wo ich bin. Hoffentlich bleibt Brandt, wo er ist.');
        else await voss('Niemand weiß, dass ich hier bin. Das war vermutlich ein Fehler.');
      } else {
        await RH.say('Heute Morgen lag ein Brief auf deinem Schreibtisch im Präsidium. Kein Stempel, keine Marke. Nur: »Rabenhorst. 22:30 Uhr. Kommen Sie allein. – E. M.«');
        await voss('E. M. Elias Morgenstern. Mein alter Lehrer. Aber Morgenstern ist im Sommer gestorben. Ich habe die Todesanzeige gelesen.');
        await voss('Die Kollegen wissen nicht, dass ich hier bin. Das war vermutlich ein Fehler.');
      }
      RH.audio.sfx('door');
      w.portalOpen = true;
      await RH.wait(0.8);
      await RH.say('Die Tür schwingt auf, bevor du klopfen kannst. Dahinter: Dunkelheit und der Geruch von kaltem Rauch.');
      await w.walkTo(14 * TS, 6 * TS, 30);
      await RH.fade(1, 0.8);
      w.load('halle', 12 * TS, 16 * TS - 4, 3);
      w.noHud = false; w.portalOpen = false;
      RH.S.playing = true;
      await RH.wait(0.4);
      await RH.fade(0, 0.8);
      await w.walkTo(12 * TS, 14 * TS, 40);
      await RH.wait(0.4);
      RH.audio.sfx('slam'); RH.shake(4, 0.6);
      await RH.wait(0.9);
      w.player.dir = 0;
      await RH.say('BUMM! Hinter dir fällt das Portal ins Schloss. Ein Riegel schiebt sich von außen vor.');
      RH.audio.sfx('locked');
      await voss('Natürlich.');
      w.player.dir = 3;
      await RH.say('Du ziehst die Taschenlampe aus dem Mantel. Der Lichtkegel tastet sich durch die Halle. Auf dem runden Tisch in der Mitte liegt ein Brief – daneben brennt eine Kerze, frisch angezündet.');
      await voss('Er weiß, dass ich hier bin. Er hat mich erwartet.');
      RH.S.f.tutorialShown = true;
      if (!fromOffice) RH.S.time = 0;
      RH.saveGame();
      if (!fromOffice) RH.toast('Gehe mit {WASD} oder den {Pfeiltasten}');
      setTimeout(() => RH.toast('Die Lampe folgt der {Maus} · {[L]} an/aus'), fromOffice ? 200 : 1800);
      setTimeout(() => RH.toast('Untersuche Dinge mit {E} oder per Mausklick · {[R]} Revolver'), fromOffice ? 2000 : 3600);
    });
  };

  /* ---------------------------------------------------- Corvus erscheint */
  CS.meetCorvus = async function (w) {
    await RH.wait(0.4);
    RH.audio.sfx('creak');
    await RH.wait(0.8);
    RH.audio.sfx('whisper');
    await RH.say('Ein Knacken in der Wand neben der Standuhr. Dort ist ein messingnes Sprachrohr eingelassen. Aus seiner Öffnung kommt ein Rauschen. Wie Atem.');
    RH.S.f.metCorvus = true;
    await RH.corvus('Guten Abend, Hagen. Zwölf Jahre. Ich habe gewartet.');
    await voss('Wer ist da? Zeigen Sie sich!');
    await RH.corvus('Nein. Aber ich kenne die Antworten auf seine Rätsel. Wenn du nicht weiterweißt, sprich in eines der Rohre. Oder drück {[H]}. Ich höre dich überall in diesem Haus.');
    await voss('Wer sind Sie?');
    await RH.corvus('Beginn bei der Zeit, Hagen.');
    await RH.say('Das Rauschen verstummt. Du legst die Hand auf das Rohr. Das Messing ist warm.');
    RH.toast('Die Stimme aus den Rohren gibt Hinweise: {[H]}');
    RH.saveGame();
  };

  /* ------------------------------------------------- Überfall im Uhrturm */
  CS.ambushOutcome = async function (tw, outcome) {
    const A = tw.ambush, f = RH.S.f, p = tw.p;
    if (outcome === 'shot') {
      A.dead = true;
      await RH.wait(0.3);
      for (let i = 0; i < 40; i++) { A.fall = (i / 40) ** 2 * (RH.TOWER_LEVEL_Y[0] - A.y); A.x += A.dirSign * -0.6; await RH.wait(1 / 60); }
      A.gone = true;
      RH.audio.sfx('slam'); RH.shake(3, 0.4);
      await RH.wait(0.8);
      await RH.say('Der Mann kippt rückwärts über die Kante der Plattform. Ein dumpfer Aufprall, tief unten. Dann nur noch das Ticken des Uhrwerks.');
      await voss('…');
      RH.toast('Er liegt unten neben dem Pendel. Klettere hinab und sieh nach.');
      tw.ambush = null;
    } else if (outcome === 'spared') {
      await voss('Polizei! Messer weg! Sofort!');
      await RH.say('Er zögert keinen Herzschlag. Er stürzt auf dich zu, das Messer tief, auf Höhe der Rippen –');
      RH.audio.sfx('creak'); await RH.wait(0.2); RH.audio.sfx('slam'); RH.shake(3, 0.5);
      await RH.say('– und über euch kreischt eine Kette. Das Gegengewicht des Uhrwerks saust aus der Dunkelheit herab und trifft ihn an der Schulter.');
      await RH.say('Der Mann taumelt, schreit, umklammert seinen Arm. Dann wirft er sich durch das Turmfenster hinaus aufs Dach. Glas splittert. Regen weht herein.');
      A.gone = true;
      await RH.wait(0.6);
      await RH.say('Auf den Dielen, wo er stand, liegt etwas Weißes. Eine Karte, an einer Ecke blutig.');
      f.cardPos = { x: Math.round(A.x), y: A.y };
      RH.toast('Auf dem Boden liegt etwas. Untersuche es mit {E}.');
      await RH.say('Oben auf dem Balken, für einen Herzschlag im Licht deiner Lampe: eine Gestalt mit einer Laterne. Dann ist sie fort.');
      await voss('Jemand hat die Kette gelöst. Jemand hat mir gerade das Leben gerettet.');
      tw.ambush = null;
    } else {
      // zu langsam: Messerstich, Ohnmacht, Erwachen im Keller
      A.x = p.x - A.dirSign * 10;
      RH.audio.sfx('slam'); RH.shake(6, 0.5);
      tw.flash = 0.9;
      await RH.wait(0.4);
      await RH.say('Er ist schneller als du. Ein Stoß, ein brennender Schmerz unter den Rippen. Du spürst, wie es warm wird an deiner Seite.');
      await RH.say('Die Lampe fällt dir aus der Hand. Sie rollt über die Dielen, der Lichtkegel kreist über die Wände –');
      f.wounded = true; f.gunDrawn = false;
      await RH.fade(1, 2.2, '#2a0006');
      await RH.wait(0.6);
      await RH.say('…Schritte. Jemand zieht dich. Eine Stimme, ganz nah an deinem Ohr: »Nicht sterben, Hagen. Nicht heute.«');
      await RH.wait(0.4);
      RH.take('revolver'); f.revolverTaken = true;
      RH.take('taschenlampe');
      RH.advanceClock(40);
      tw.ambush = null;
      RH.pop(tw);
      const w = RH.world;
      if (RH.scenes.indexOf(w) < 0) RH.push(w);
      w.load('keller', 3 * TS, 9 * TS - 2, 0);
      RH.fadeColor = '#000';
      RH.saveGame();
      await RH.wait(0.8);
      await RH.fade(0, 2.5);
      await RH.say('Kälte. Steinboden unter deiner Wange. Der Geruch von Kohle und feuchtem Mauerwerk.');
      await RH.say('Deine Seite ist verbunden, mit Stoffstreifen, sorgfältig verknotet. Deine Hände sind an ein Rohr gefesselt.');
      await RH.say('»Nicht bewegen. Sie haben viel Blut verloren.«', { who: 'Stimme aus dem Rohr' });
      await RH.say('Die Stimme kommt aus einem Sprachrohr in der Wand. Es ist dieselbe Stimme, die dich die ganze Nacht geführt hat. Zum ersten Mal klingt sie wie eine Frau.');
      await voss('Wer sind Sie? Zeigen Sie sich!');
      await RH.say('Keine Antwort. Nur ein Luftzug aus dem Rohr. Dann Stille.');
      RH.saveGame();
    }
    if (outcome !== 'stabbed') RH.audio.music('tower');
    RH.saveGame();
  };

  /* -------------------------------------------------- Konfrontation & Wahl */
  const clara = t => RH.say(t, { who: 'Clara Wendt' });
  /* ---- Brandt-Animationen im Sanktum ---- */
  const BX = 146, BY = 128;   // Standpunkt vor Brandts Stuhl
  async function lanternThrow(w) {
    const from = { x: 90, y: 50 }, to = { x: 146, y: 114 }, L = { x: from.x, y: from.y };
    const trail = [];
    const spr = { y: 9999, draw: (c, X, Y, t) => {
      trail.forEach((q, n) => { c.globalAlpha = (n + 1) / trail.length * 0.6; G.rect(c, Math.round(q.x - X) - 1, Math.round(q.y - Y) - 1, 2, 2, n % 2 ? '#ffb040' : '#ff7a20'); }); c.globalAlpha = 1;
      const x = Math.round(L.x - X), y = Math.round(L.y - Y);
      G.rect(c, x - 3, y - 4, 6, 8, '#2a2a30'); G.rect(c, x - 2, y - 3, 4, 6, Math.floor(t * 20) % 2 ? '#ffc060' : '#ff9a30'); G.hl(c, x - 3, y - 5, 6, '#5a5a66'); G.px(c, x, y - 6, '#5a5a66');
    } };
    const glow = { x: L.x, y: L.y, r: 44, c: [255, 170, 80], i: 0.9, flick: 1 };
    w.extraSprites = (w.extraSprites || []).concat([spr]);
    w.extraLights = (w.extraLights || []).concat([glow]);
    RH.audio.sfx('flutter');
    for (let n = 1; n <= 40; n++) { const k = n / 40; L.x = U.lerp(from.x, to.x, k); L.y = U.lerp(from.y, to.y, k) - Math.sin(k * Math.PI) * 30; glow.x = L.x; glow.y = L.y; if (n % 2 === 0) { trail.push({ x: L.x, y: L.y }); if (trail.length > 7) trail.shift(); } await RH.wait(1 / 60); }
    w.extraSprites = w.extraSprites.filter(e => e !== spr);
    w.extraLights = w.extraLights.filter(e => e !== glow);
  }
  async function ignite() {
    const f = RH.S.f;
    RH.audio.sfx('glass'); RH.audio.sfx('ignite'); RH.shake(3, 0.8);
    await RH.fade(0.5, 0.1, '#ff7a2a');
    await RH.fade(0, 0.45, '#ff7a2a');
    RH.fadeColor = '#000';
    for (let n = 1; n <= 26; n++) {
      f.fireSpread = n / 26;
      if (n === 9) { f.brandtMode = 'burn'; RH.audio.sfx('scream'); RH.shake(2, 1.2); }
      if (n % 6 === 0) RH.audio.sfx('ignite');
      await RH.wait(0.06);
    }
  }
  async function runToBrandt(w) { await w.walkTo(BX, BY, 85); w.player.dir = 3; }
  async function beatOut(w) {
    const f = RH.S.f;
    RH.audio.sfx('slam'); RH.shake(2, 1.5);
    for (let n = 1; n <= 20; n++) { f.fireSpread = Math.max(0, 1 - n / 20); if (n === 8) f.brandtMode = 'slump'; if (n % 5 === 0) RH.audio.sfx('step', 'carpet'); await RH.wait(0.06); }
    f.fireSpread = 0;
  }
  async function unchain(w) {
    const f = RH.S.f;
    await runToBrandt(w);
    for (let n = 0; n < 3; n++) { RH.audio.sfx('locked'); await RH.wait(0.28); }
    RH.audio.sfx('unlock');
    f.brandtMode = 'slump';
    await RH.wait(0.5);
  }
  async function liftBrandt(burnt) {
    const f = RH.S.f;
    RH.audio.sfx('pickup'); RH.shake(1, 0.3);
    await RH.wait(0.35);
    f.brandtGone = true; f.carry = burnt ? 'burnt' : true; f.gunDrawn = false;
    RH.toast('Du trägst Brandt über der Schulter.');
    RH.audio.sfx('step', 'stone');
    await RH.wait(0.4);
  }
  async function heatDrivesBack(w) {
    await w.walkTo(120, 126, 85);
    RH.audio.sfx('rumble'); RH.shake(4, 0.9);
    await w.walkTo(96, 124, 130);
    w.player.dir = 3;
  }
  async function burnToDeath() {
    const f = RH.S.f;
    RH.audio.sfx('scream'); await RH.wait(0.9);
    RH.audio.sfx('scream'); RH.shake(2, 0.8); await RH.wait(0.9);
    f.brandtMode = 'charred';
    for (let n = 1; n <= 20; n++) { f.fireSpread = Math.max(0.35, 1 - n * 0.04); await RH.wait(0.05); }
    RH.audio.sfx('rumble');
  }
  CS.confront = async function () {
    const f = RH.S.f, w = RH.world;
    await RH.showDoc('liber');
    await RH.say('Du liest die letzte Seite ein zweites Mal. Und ein drittes Mal.');
    await voss('H. Voss, Primaner. Zwei Kanister Petroleum.');
    await voss('Kessler hat mir damals einen Zettel gegeben. Mit seiner Unterschrift. »Lampenöl für die Kapelle.« Ich habe nicht gefragt. Man fragte Kessler nicht.');
    RH.audio.sfx('portcullis'); RH.shake(1, 0.6);
    await RH.wait(0.8);
    f.claraSeen = true;
    w.player.dir = 3;
    await RH.wait(0.6);
    await RH.say('Hinter dem Fallgitter steht eine Gestalt in einem langen Mantel. In der Hand eine brennende Sturmlaterne.', { who: '' });
    await RH.say('»Einen Zettel. Ja. Mit seiner Unterschrift. Ich habe drei Abende lang geübt, bis sie gut genug war.«', { who: 'Die Gestalt' });
    if (f.gunDrawn) await RH.say('»Der Revolver. Wie hübsch. Zielen Sie ruhig. Aber sehen Sie sich vorher um, Hagen.«', { who: 'Die Gestalt' });
    await voss('Wer sind Sie?');
    await RH.say('Die Gestalt schlägt die Kapuze zurück. Die eine Hälfte des Gesichts ist glatt und jung. Die andere ist eine einzige, glänzende Narbe. Sie lächelt mit beiden.');
    await clara('»Sie haben mein Grab gesehen. Darin liegt Marta, das Küchenmädchen. Ich habe ihr an jenem Abend mein Nachthemd geliehen und die Tür abgeschlossen. Sie hat sehr lange geklopft.«');
    await voss('Clara Wendt.');
    await clara('»Kessler hat das Feuer nicht befohlen. Ich habe es gelegt. Mit Ihren Kanistern. Rabenhorst sollte eine Tote haben und einen Schuldigen. Ich habe beides bekommen.«');
    await clara('»Brenner wollte mich aufhalten. Ich habe ihn im Turm eingeschlossen. Er hat die Glocke geläutet, bis das Dach einstürzte. Die Leute im Dorf dachten, er schlage Alarm.«');
    await voss('Und Ihr Vater? Morgenstern?');
    await clara('»Wollte zur Polizei. Er hat zwei Tage gebraucht, um ohne sein Herzmittel zu sterben. Ich habe neben ihm gesessen und ihm vorgelesen.«');
    await clara('»Die Stimme heute Nacht – das war ich. Vaters Sprachrohre. Ich habe Sie geführt, Hagen. Von Siegel zu Siegel. Vater hat das Buch vor mir versteckt, hinter sieben Prüfungen, und mir fehlt die Geduld. Ihnen nicht. Sie sind ein so guter Hund.«');
    if (f.sawTubes) await voss('Die Rohre in den Wänden. Ich habe sie gesehen. Ich habe es nicht sehen wollen.');
    if (f.shadowAimed) await clara('»' + (f.shadowAimed === 1 ? 'Einmal' : f.shadowAimed === 2 ? 'Zweimal' : 'Dreimal') + ' haben Sie heute Nacht auf mich gezielt. Und nie abgedrückt. Das habe ich mir gemerkt.«');
    else if (f.shadowSeen) await clara('»Sie haben mich gesehen heute Nacht. Im Licht Ihrer Lampe. Und dachten, Sie träumen. Sie träumen nicht, Hagen. Sie haben nie geträumt.«');
    if (f.shotLock) await clara('»Sie haben Brenners Schloss zerschossen. Kesslers Junge. Erst schießen, dann denken. Ich wusste, dass Sie sich nicht geändert haben.«');
    if (f.ambush === 'shot') await clara('»Sie haben den Mann von S. erschossen. Gut. Einer weniger, um den ich mich kümmern muss. Und jetzt haben Sie auch Blut an den Händen. Das macht uns ähnlicher.«');
    else if (f.ambush === 'spared') await clara('»Die Kette im Turm? Die habe ich gelöst. Nicht Ihretwegen. Ein toter Kommissar öffnet keine Tore.«');
    else if (f.ambush === 'stabbed') await clara('»Ich habe Sie aus dem Turm geschleift. Nicht aus Dankbarkeit. Ich brauchte Ihre Hände noch für die Siegel.«');
    if (RH.S.diary.length >= 12) await clara('»Vater hat aufgeschrieben, wer mich 1919 aus dem Feuer getragen hat. Ich habe gelacht, als ich es las. Ich hätte Sie brennen lassen.«');
    if (f.revolverTaken) {
      await RH.say('Sie schiebt etwas durch die Gitterstäbe. Es schlittert über den Steinboden bis vor deine Füße. Dein Revolver.', { who: '' });
      await clara('»Hier. Ich will sehen, was Sie damit tun.«');
      RH.give('revolver', true); f.revolverTaken = false;
    }
    await RH.say('Sie hebt die Laterne. Ihr Licht fällt auf den Stuhl an der Wand, auf Brandt, auf die glänzende Lache unter ihm.', { who: '' });
    await clara('»Ihr Assistent ist Ihnen gefolgt. Treu, wie Sie damals. Er sitzt in Petroleum, Hagen. Ich halte die Laterne. Sie halten das Urteil.«');
    const OFFICE_LINE = {
      truth: '»Sie haben ihm gesagt, wohin Sie fahren, und ihm verboten mitzukommen. Als ob ein Verbot bei einem wie ihm je funktioniert hätte. Bei Ihnen hat es das auch nie.«',
      lie: '»Nach Hause, schlafen. Sie lügen schlecht, Hagen. Er hat den Umschlag gelesen, während Sie Ihren Mantel holten.«',
      insurance: '»Ein versiegelter Umschlag für Ihren Kriminalrat. Wie umsichtig. Er hat ihn nicht abgegeben. Er wollte Sie lieber selbst retten. Er hat ihn noch in der Innentasche. Er ist getränkt.«'
    };
    if (OFFICE_LINE[f.o_brandt]) await clara(OFFICE_LINE[f.o_brandt]);
    if (f.o_press === 'tip') await clara('»Und Ihre Reporterin. Ich habe ihr Ihre Adresse geschickt, und Sie haben ihr erzählt, was alle sechs verband. Übermorgen steht Rabenhorst auf Seite eins. Endlich bekommt dieses Haus das Publikum, das es verdient.«');
    await clara('»Sieben Künste, sieben Lektionen. Die sechs waren Übung. Kessler war das Vergnügen. Die siebte ist {Dialectica}, die Kunst des Urteils. Urteilen Sie, Kommissar. Und sehen Sie zu, was es kostet.«');
    const opts = [
      'Clara Wendt festnehmen.',
      'Ein Handel: Brandt gegen Ihre Freiheit. Das Buch behalte ich.',
      'Das Buch verbrennen.',
      'Den Revolver ziehen.'
    ];
    const keys = ['A', 'B', 'C', 'D'];
    if (f.ambush === 'spared' || f.ambush === 'stabbed') { opts.push('»Sie brauchen mich gegen S. Lassen Sie ihn frei, dann gehe ich mit Ihnen.«'); keys.push('E'); }
    const i = await RH.choose('Urteilen Sie, Kommissar.', opts, { cancel: false, who: 'Clara Wendt' });
    f.choiceMade = true;
    f.ending = keys[i];
    if (f.ending === 'A') {
      await voss('Clara Wendt, ich verhafte Sie wegen Mordes in zehn Fällen.');
      await clara('»Verhaften. Durch ein Gitter. Mit einem Kopf voller Pflicht.« Sie lächelt. »Fangen Sie.«');
      await lanternThrow(w);
      await RH.say('Die Laterne zerschellt in der Lache. Das Feuer läuft wie lebendig über den Boden, zum Stuhl hin. Brandt schreit in seinen Knebel.');
      await ignite();
      await runToBrandt(w);
      await RH.say('Du wirfst dich auf Brandt, schlägst mit dem Mantel auf die Flammen ein, schreist, ohne es zu merken.');
      await beatOut(w);
      await RH.say('Die Ketten geben nach, als das Holz verkohlt. Brandt sackt dir in die Arme. Sein Haar ist versengt, seine Hände sind rot und blank. Er atmet.');
      await liftBrandt(true);
      await RH.say('Als du aufsiehst, ist der Gang hinter dem Gitter leer. Nur ihr Lachen hallt noch nach, irgendwo weit oben.');
      RH.give('liber', true);
    } else if (f.ending === 'B') {
      await voss('Lassen Sie ihn gehen, und Sie gehen auch. Ich halte Sie nicht auf. Das Buch bleibt bei mir.');
      await clara('»Ein Handel. Wie vernünftig.« Sie stellt die Laterne behutsam auf den Boden und wirft einen Schlüssel durch die Stäbe.');
      await unchain(w);
      await RH.say('Du schließt Brandts Ketten auf. Er zittert so sehr, dass er nicht stehen kann. Als du ihn hochziehst, knicken seine Beine ein.');
      await liftBrandt(false);
      await clara('»Behalten Sie das Buch. Veröffentlichen Sie es. Aber lesen Sie die Seite mit Ihrem Namen vorher noch einmal genau, Hagen. Die Tinte. Sehen Sie sich die Tinte an.«');
      RH.give('liber', true);
    } else if (f.ending === 'C') {
      await RH.say('Du hältst das Buch über die Kerzen. Das alte Papier fängt sofort Feuer. Die Namen der Jungen von 1871 verbrennen. Dein Name verbrennt.');
      await clara('»Sie wählen sich selbst. Wie damals.« Ihre Stimme ist ganz ruhig. »Dann wähle ich auch.«');
      await RH.say('Sie wirft die Laterne durch die Stäbe.');
      await lanternThrow(w);
      await ignite();
      await RH.say('Das Feuer ist schneller als du. Du rennst los.');
      await heatDrivesBack(w);
      await RH.say('Die Hitze reißt dich zurück. Du kommst keinen Schritt näher. Du schreist seinen Namen.');
      await burnToDeath();
      await RH.say('Brandt schreit nicht lange.');
    } else if (f.ending === 'E') {
      await voss('Seelhorst. Hamburg. Sie wissen, wo er ist, ich weiß, wie man an ihn herankommt. Lassen Sie Brandt frei. Dann gehe ich mit Ihnen.');
      await RH.say('Lange sagt sie nichts. Sie mustert dich wie ein Pferd, das man kaufen will. Dann wirft sie einen Schlüssel durch die Stäbe.', { who: '' });
      await clara('»Ein Kommissar, der mir gehört. Das ist besser als jede Lektion.«');
      await unchain(w);
      await RH.say('Du schließt Brandts Ketten auf. Er packt deinen Ärmel. »Tun Sie das nicht«, flüstert er. »Herr Kommissar. Bitte.«');
      RH.give('liber', true);
    } else {
      await RH.say('Der Revolver liegt schwer in deiner Hand. Clara sieht ihn an, dann dich. Sie hebt die Laterne ein wenig höher.');
      await clara('»Natürlich«, sagt sie leise. »Die Stille Feder schreibt immer mit Blut.«');
      RH.audio.sfx('shot'); RH.shake(5, 0.5);
      f.bullets = (f.bullets === undefined ? 6 : f.bullets) - 1;
      await RH.wait(1.0);
      await RH.say('Sie fällt. Die Laterne fällt mit ihr, auf der anderen Seite des Gitters, weit genug weg von der Lache. Gerade weit genug.');
      await RH.say('Der Schuss hallt endlos durch die Gewölbe. Dann ist es still. Nur Brandts Atem, schnell und flach, hinter seinem Knebel.');
      await unchain(w);
      await RH.say('Du löst die Ketten, ziehst ihm den Knebel aus dem Mund. Er sagt nichts. Er sieht dich nur an, so, wie man jemanden ansieht, den man nicht mehr kennt.');
      await liftBrandt(false);
      RH.give('liber', true);
    }
    f.leverPulled = true;
    RH.audio.sfx('portcullis'); RH.shake(2, 1.2);
    await RH.wait(1.2);
    await RH.say('Rasselnd hebt sich das Fallgitter. Ein schmaler Gang führt nach oben, ins Freie.');
    RH.advanceClock(20);
    RH.saveGame();
  };
  CS.choice = CS.confront;

  /* ------------------------------------------------------------- Epilog */
  CS.ending = async function () {
    const S = RH.S, f = S.f, w = RH.world;
    RH.run(async () => {
      S.playing = false;
      f.finished = true;
      RH.audio.music('silence');
      await RH.fade(1, 1.2);
      S.clock = Math.max(S.clock, 31 * 60 + 40);
      await CS.caption(['Der Gang ist lang und eng.', 'Dann: kalte Luft. Regen. Ein graues Licht.'], 4);
      w.load('vorplatz', 26 * TS, 15 * TS - 2, 1);
      w.noHud = true; w.hideRaven = true; w.camHold = true;
      w.cam.x = w.pw - W; w.cam.y = w.ph - H;
      RH.audio.music('ending');
      await RH.fade(0, 2);
      await w.walkTo(19 * TS, 12 * TS, 30);
      w.player.dir = 3;
      await RH.wait(0.8);
      await w.panTo(14 * TS, 4 * TS, 3);
      const DAWN = {
        A: 'Brandt hängt an deiner Schulter, in deinen Mantel gewickelt. Er riecht nach verbranntem Haar. Er sagt kein Wort.',
        B: 'Brandt hängt über deiner Schulter, die Handgelenke wund. Er sieht dich nicht an. Unter deinem freien Arm: das Buch.',
        C: 'Du kommst allein aus dem Gang. Deine Hände sind schwarz von Ruß. Hinter dir steigt Rauch aus dem Boden.',
        D: 'Brandt hängt über deiner Schulter, bei Bewusstsein, aber stumm. Unter deinem Mantel trägst du das Buch. Es ist warm, als hätte es Fieber.',
        E: 'Brandt bleibt zurück, an den Stuhl gelehnt, und sieht euch nach. Neben dir geht Clara, die Kapuze tief im Gesicht. Sie summt.'
      };
      await RH.say('Hinter dir liegt Rabenhorst im ersten Grau der Morgendämmerung. ' + (DAWN[f.ending] || ''));
      await RH.wait(0.6);
      await RH.fade(1, 2);
      RH.pop(w);
      RH.push(new Epilogue());
      RH.fadeA = 0;
      try {
        const hub = RH.makeHubState ? RH.makeHubState(S) : null;
        if (hub) { localStorage.setItem(RH.SAVE_KEY, JSON.stringify(hub)); RH.writeAkte1(hub.f.akte1); }
        else localStorage.removeItem(RH.SAVE_KEY);
      } catch (e) { }
      RH.settings.completed = Math.max(RH.settings.completed || 0, 1);
      RH.settings['ending' + f.ending] = true;
      RH.saveSettings();
    });
  };

  const ENDING_TEXT = {
    A: {
      num: 'I', title: 'Feuer',
      text: [
        'Paul Brandt überlebt. Die Ärzte der Charité retten sein Augenlicht, nicht sein Gesicht. Die linke Hälfte wird für immer aussehen wie ihre.',
        'Clara Wendt wird nie gefasst. Im Fluchtgang findet man nur die Scherben der Laterne, sorgfältig zu einem Kreis gelegt.',
        'Der Liber Veritatis landet als Beweisstück im Präsidium. Drei Wochen später ist er aus der Asservatenkammer verschwunden.',
        'Im Frühjahr bekommt Brandt einen Brief. Darin ein kleiner Handspiegel. Auf der Rückseite: »Jetzt sind wir zwei.«',
        'Er zeigt ihn dir nicht. Du findest ihn erst, als Brandt schon nach Hamburg gefahren ist. Allein.'
      ]
    },
    B: {
      num: 'II', title: 'Der Handel',
      text: [
        'Du hältst dein Wort. Clara hält ihres. Brandt lebt.',
        'Drei Wochen später druckt das Berliner Tageblatt den Liber Veritatis. Die Jungen von 1871. Die Ratsmitglieder. Und auf der letzten Seite, in Kesslers Handschrift: {H. Voss, Brandstifter}.',
        'Du hättest dir die Tinte ansehen sollen. Sie war zwölf Wochen alt, nicht zwölf Jahre. Clara hat den Eintrag erst im Herbst geschrieben. Für dich.',
        'Brandt sagt vor dem Untersuchungsausschuss aus, du hättest die Mörderin entkommen lassen. Er sagt es leise, ohne dich anzusehen. Du wirst entlassen.',
        'Im April eine Postkarte aus Wien, Stephansdom: »{Lektion VIII.} Diesmal ohne Sie. Danke für das Tor.«'
      ]
    },
    C: {
      num: 'III', title: 'Asche',
      text: [
        'Kriminalassistent Paul Brandt, 24 Jahre, wird am Morgen des 22. Dezember in der Krypta von Rabenhorst gefunden. Im Bericht steht: Unfall.',
        'Du hast den Bericht geschrieben.',
        'Niemand fragt nach einem Buch. Niemand fragt nach Petroleum. Im Sommer wirst du zum Kriminalrat befördert. Ein alter Herr mit einem Ring gratuliert dir mit festem Händedruck.',
        'Die Morde in Berlin hören auf. In Hamburg fangen sie an.',
        'Jedes Jahr am 22. Dezember liegt ein Umschlag in deinem Briefkasten. Darin Asche. Und eine Dienstmarke mit der Nummer {1417}.'
      ]
    },
    D: {
      num: 'IV', title: 'Die Stille Feder',
      text: [
        '»Täter bei der Festnahme erschossen«, meldet die Vossische Zeitung. Kommissar Voss wird für seinen Mut ausgezeichnet. Den Liber Veritatis erwähnt der Bericht nicht.',
        'Brandt hat gesehen, was im Sanktum geschah. Er hat gesehen, dass sie nur eine Laterne in der Hand hielt. Eine Woche später wird er nach Königsberg versetzt. Befördert.',
        'Am selben Abend überreicht dir ein Mann mit grauem Bart eine Karte aus schwerem Büttenpapier: »Willkommen im Orden, Bruder Voss. Sie haben bewiesen, dass Sie schweigen können.«',
        'Unterschrieben mit einem einzigen Buchstaben: {S.}',
        'In derselben Nacht träumst du zum ersten Mal von jener Nacht im Dezember 1919. Du trägst zwei Kanister durch den Schnee. Und du lächelst.'
      ]
    },
    E: {
      num: 'V', title: 'Verbündete',
      text: [
        'Kommissar Hagen Voss gilt seit dem 22. Dezember 1931 als vermisst. Man findet seinen Wagen an der Landstraße bei Rabenhorst, den Schlüssel steckend.',
        'Im Februar 1932 zieht man Senator Konrad Seelhorst aus der Alster. Seine Lippen sind mit schwarzem Faden vernäht. Clara lächelt, als sie es in der Zeitung liest. Du nicht. Aber du hast ihr seine Adresse gegeben.',
        'Prag, Wien, Danzig. Alte Männer bekommen Post. Dann bekommen sie Besuch.',
        'Manchmal fragst du dich, wer hier wessen Schüler ist. Dann sieht sie dich an, und du weißt es.',
        'Und in Berlin, in einer kleinen Wohnung mit einer Wand voller Fotos von dir, fängt Paul Brandt an zu suchen.'
      ]
    }
  };

  class Epilogue {
    constructor() {
      this.transparent = false; this.t = 0; this.stage = 0; this.page = 0;
      const S = RH.S;
      this.e = ENDING_TEXT[S.f.ending || 'A'];
      this.lines = this.e.text.slice();
      if (S.diary.length >= 12) this.lines.push('{Du hast alle Seiten ihres Tagebuchs gelesen. Du warst es, der sie 1919 aus dem Feuer getragen hat. Ohne dich hätte es keinen Lehrmeister gegeben. Zehn Tote, Hagen. Zehn.}');
      if (S.f.ambush === 'shot') this.lines.push('Der Mann aus dem Turm wird nie identifiziert. Seinen Ring trägst du seither in der Manteltasche. Manchmal wiegt er schwerer als der Revolver.');
      if (S.f.ambush === 'spared' && S.f.ending !== 'E') this.lines.push('Die Visitenkarte liegt in deiner Brieftasche. Seelhorst. Du hast den Namen noch niemandem gesagt. Noch nicht.');
      if (S.f.ambush === 'stabbed') this.lines.push('Die Narbe unter deinen Rippen heilt schlecht. Bei Regen spürst du sie. In Berlin regnet es oft.');
      if (S.f.shotLock || S.f.ending === 'D') { const b = S.f.bullets === undefined ? 6 : S.f.bullets; this.lines.push('Im Präsidium fragt niemand nach der fehlenden Munition. Du zählst sie trotzdem manchmal nach, nachts, am Küchentisch. ' + (b === 5 ? 'Fünf.' : b === 4 ? 'Vier.' : b + '.') + ' Immer ' + (b === 5 ? 'fünf' : b === 4 ? 'vier' : b) + '.'); }
      if (S.f.o_brandt === 'insurance') this.lines.push(S.f.ending === 'C' ? 'Den versiegelten Umschlag findest du in Brandts Schreibtisch. Ungeöffnet. Darin ein einziges Wort: Rabenhorst. Er hätte ihn nur abgeben müssen.' : 'Den versiegelten Umschlag findest du Wochen später in Brandts Manteltasche. Ungeöffnet, steif vom Petroleum. Er hat ihn nie abgegeben.');
      this.lines.push('{ENDE DES PROLOGS}\nIn Kreuzberg wartet die Pinnwand. Und Frau Lindner mit dem Tee.');
      this.creditsY = H + 10;
      this.snow = []; for (let i = 0; i < 70; i++) this.snow.push({ x: Math.random() * W, y: Math.random() * H, v: 6 + Math.random() * 14 });
    }
    update(dt, top) {
      this.t += dt;
      for (const s of this.snow) { s.y += s.v * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } }
      if (!top) return;
      const adv = RH.hit('act') || RH.input.mouse.clicked || RH.hit('back');
      if (this.stage === 0 && this.t > 1 && adv) {
        RH.audio.sfx('paper');
        this.page++; this.t = 0.5;
        if (this.page >= this.lines.length) { this.stage = 1; this.t = 0; }
      } else if (this.stage === 1 && this.t > 1.5 && adv) { this.stage = 2; this.t = 0; }
      else if (this.stage === 2) {
        this.creditsY -= dt * 16 * (RH.held('act') ? 4 : 1);
        if ((this.creditsY < -RH.CREDITS.length * 34 - 40) || (this.t > 2 && RH.hit('back'))) { if (CS.afterCredits) CS.afterCredits(); else RH.toTitle(); }
      }
    }
    render(c) {
      const k = this.stage === 2 ? 1 : 0;
      G.rect(c, 0, 0, W, H, '#0a0912');
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#26243a'); g.addColorStop(1, '#5a4a58');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // Silhouette des Kollegs im Morgengrauen
      c.fillStyle = '#17141f';
      c.fillRect(0, 170, W, 55);
      c.fillRect(70, 120, 260, 60); c.fillRect(90, 100, 40, 30); c.fillRect(270, 96, 36, 34); c.fillRect(186, 60, 28, 70);
      for (let i = 0; i < 6; i++) { c.fillRect(100 + i * 40, 110, 6, 12); }
      c.beginPath(); c.moveTo(184, 60); c.lineTo(200, 36); c.lineTo(216, 60); c.fill();
      for (const s of this.snow) G.px(c, s.x, s.y, P.n3);
      c.globalAlpha = 0.6; G.rect(c, 0, 0, W, H, '#05040a'); c.globalAlpha = 1;
      if (this.stage === 0) {
        F.draw(c, this.e.title, W / 2, 24, P.y3, { align: 'center', shadow: P.k0, scale: 2 });
        const line = this.lines[Math.min(this.page, this.lines.length - 1)];
        const a = Math.min(1, this.t * 1.5);
        c.globalAlpha = a;
        F.draw(c, F.wrap(line, 300).join('\n'), W / 2, 90, P.p3, { align: 'center', lh: 12, hl: P.y3, shadow: P.k0 });
        c.globalAlpha = 1;
        F.draw(c, (this.page + 1) + ' / ' + this.lines.length + '   [E] weiter', W / 2, H - 16, P.s4, { align: 'center' });
      } else if (this.stage === 1) {
        const S = RH.S;
        RH.ui.panel(c, 90, 40, 220, 140);
        F.draw(c, 'Ende ' + this.e.num + ': ' + this.e.title, W / 2, 50, P.y3, { align: 'center' });
        const rows = [
          ['Spielzeit', U.fmtTime(S.time)],
          ['Uhrzeit im Kolleg', RH.clockText()],
          ['Hinweise der Stimme', String(S.hintsUsed)],
          ['Tagebuchseiten', S.diary.length + ' / 12'],
          ['Siegel', RH.sealCount() + ' / 7'],
          ['Entdeckte Details', RH.detailCount().n + ' / ' + RH.detailCount().total]
        ];
        rows.forEach(([a, b], i) => { F.draw(c, a, 104, 74 + i * 14, P.p2); F.draw(c, b, 296, 74 + i * 14, P.p4, { align: 'right' }); });
        const seen = ['A', 'B', 'C', 'D', 'E'].filter(k => RH.settings['ending' + k] || k === S.f.ending).length;
        F.draw(c, F.wrap('Enden entdeckt: ' + seen + ' / 5.' + (S.diary.length < 12 ? ' Nicht alle Tagebuchseiten wurden gefunden.' : ''), 196).join('\n'), W / 2, 160, P.s4, { align: 'center', lh: 10 });
        F.draw(c, '[E] Abspann', W / 2, H - 16, P.s4, { align: 'center' });
      } else {
        RH.CREDITS.forEach(([a, b], i) => {
          const y = Math.round(this.creditsY + i * 34);
          if (y < -30 || y > H + 10) return;
          F.draw(c, a, W / 2, y, i === 0 ? P.y3 : P.p2, { align: 'center', shadow: P.k0, scale: i === 0 ? 2 : 1 });
          F.draw(c, b, W / 2, y + (i === 0 ? 20 : 12), P.p4, { align: 'center', shadow: P.k0 });
        });
        F.draw(c, 'Danke fürs Spielen.', W / 2, Math.round(this.creditsY + RH.CREDITS.length * 34 + 20), P.y3, { align: 'center' });
      }
      void k;
    }
  }
  RH.Epilogue = Epilogue;
})();
