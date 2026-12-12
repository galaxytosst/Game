/* =========================================================================
   RABENHORST – Zwischensequenzen: Prolog, Begegnung mit Corvus,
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
  CS.intro = async function () {
    const w = RH.world;
    RH.fadeA = 1;
    w.load('vorplatz', 14 * TS, 15 * TS - 2, 3);
    w.noHud = true; w.portalOpen = false;
    w.camHold = true; w.cam.y = 0;
    await RH.run(async () => {
      await RH.fade(0, 2.2);
      await CS.caption(['21. Dezember 1924', 'Die längste Nacht des Jahres'], 3.6);
      await CS.caption(['Kolleg Rabenhorst', 'seit dem Brand von 1919 verlassen'], 3.6);
      await w.releaseCam(2.5);
      await w.walkTo(14 * TS, 7 * TS + 4, 34);
      w.player.dir = 3;
      await RH.wait(0.6);
      await RH.say('Das Portal des alten Kollegs. Fünf Jahre lang hat hier niemand mehr gewohnt.');
      await RH.say('Und doch kam vor drei Tagen ein Telegramm: »Komm nach Rabenhorst. Zur Wintersonnenwende. – E. M.«');
      await RH.say('Professor Morgenstern. Mein alter Lehrer. Aber … man sagt, er sei im Herbst gestorben.');
      RH.audio.sfx('door');
      w.portalOpen = true;
      await RH.wait(0.8);
      await RH.say('Die Tür schwingt von allein auf, als hätte das Haus auf dich gewartet.');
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
      await RH.say('BUMM! Hinter dir fällt das Portal ins Schloss.');
      await RH.wait(0.3);
      RH.audio.sfx('locked');
      await RH.say('Du rüttelst am Griff. Verschlossen. Von innen gibt es kein Schlüsselloch.');
      w.player.dir = 3;
      await RH.say('Auf dem kleinen Tisch in der Mitte der Halle liegt ein Brief. Daneben brennt eine Kerze – frisch angezündet.');
      RH.S.f.tutorialShown = true;
      RH.S.time = 0;
      RH.saveGame();
      RH.toast('Gehe mit {WASD} oder den {Pfeiltasten}');
      setTimeout(() => RH.toast('Untersuche Dinge mit {E} oder per Mausklick'), 1800);
    });
  };

  /* ---------------------------------------------------- Corvus erscheint */
  CS.meetCorvus = async function (w) {
    RH.audio.sfx('flutter');
    const perch = { x: 136, y: 81 - 48 };
    const bird = { x: -20 + w.cam.x, y: w.cam.y + 30, f: 0 };
    const spr = { y: 9999, draw: (c, X, Y, t) => { const fr = Math.floor(t * 10) % 2 ? 'fly1' : 'fly2'; c.drawImage(RH.ravenFrame(fr, bird.x > perch.x), Math.round(bird.x - 7 - X), Math.round(bird.y - 11 - Y)); } };
    w.extraSprites = [spr];
    const sx = bird.x, sy = bird.y;
    // Flug in einem Bogen über die Halle
    for (let i = 0; i <= 70; i++) {
      const k = i / 70;
      bird.x = U.lerp(sx, perch.x + 60, k) ; bird.y = U.lerp(sy, perch.y + 40, k) - Math.sin(k * Math.PI) * 30;
      await RH.wait(1 / 60);
    }
    for (let i = 0; i <= 30; i++) {
      const k = U.easeOut(i / 30);
      bird.x = U.lerp(perch.x + 60, perch.x, k); bird.y = U.lerp(perch.y + 40, perch.y, k);
      await RH.wait(1 / 60);
    }
    w.extraSprites = null;
    RH.S.f.metCorvus = true;
    RH.audio.sfx('caw');
    await RH.wait(0.5);
    w.player.dir = U.dist(w.player.x, 0, perch.x, 0) < 12 ? 3 : (w.player.x > perch.x ? 1 : 2);
    await RH.corvus('Kraa! Endlich. Fünf Winter habe ich gewartet.');
    await RH.say('Ein Rabe … der spricht?');
    await RH.corvus('Er hat mir viele Worte beigebracht. Der Professor. Und mir aufgetragen, über dich zu wachen.');
    await RH.corvus('Sieben Prüfungen. Sieben Siegel. Ich kenne die Antworten, aber ich verrate sie nicht gleich. Kraa.');
    await RH.corvus('Wenn du nicht weiterweißt: Sprich mich an oder drücke {[H]}. Ich gebe dir erst einen kleinen Wink – und nur wenn du willst, mehr.');
    await RH.corvus('Und jetzt: Er schrieb, du sollst bei der Zeit beginnen. Kraa.');
    RH.toast('Corvus hilft dir mit Hinweisen: {[H]}');
    RH.saveGame();
  };

  /* ------------------------------------------------------- Die Entscheidung */
  CS.choice = async function () {
    const f = RH.S.f;
    await RH.say('Du stehst lange vor dem Pult. Das Kerzenlicht flackert über die Namen.');
    if (RH.world.ravenPos()) await RH.corvus('Ich kann dir hierbei nicht helfen. Kraa. Niemand kann das.');
    const i = await RH.choose('Was tust du mit dem Liber Veritatis?', [
      'Das Buch mitnehmen. Die Wahrheit muss ans Licht.',
      'Das Buch hierlassen. Das Schweigen bewahren.'
    ], { cancel: false });
    f.choiceMade = true;
    if (i === 1) {
      f.ending = 'B';
      await RH.say('Du schließt den schweren Deckel. Was hier unten liegt, soll hier unten bleiben – vorerst.');
      await RH.say('Du nimmst eine Feder vom Pult und schreibst deinen Namen unter die Liste der Magister. Die Tinte ist noch frisch.');
    } else {
      f.ending = 'A';
      RH.give('liber');
      await RH.say('Du schließt den schweren Deckel und nimmst das Buch an dich. Es ist schwerer, als es aussieht.');
    }
    RH.advanceClock(20);
    RH.saveGame();
    await RH.say('Neben dem Pult ist ein {eiserner Hebel} in die Wand eingelassen.');
  };

  /* ------------------------------------------------------------- Epilog */
  CS.ending = async function () {
    const S = RH.S, f = S.f, w = RH.world;
    RH.run(async () => {
      S.playing = false;
      f.finished = true;
      RH.audio.music('silence');
      await RH.fade(1, 1.2);
      S.clock = Math.max(S.clock, 31 * 60 + 40);
      await CS.caption(['Der Gang ist lang und eng.', 'Dann: kalte Luft. Schnee. Ein graues Licht.'], 4);
      w.load('vorplatz', 26 * TS, 15 * TS - 2, 1);
      w.noHud = true; w.hideRaven = true; w.camHold = true;
      w.cam.x = w.pw - W; w.cam.y = w.ph - H;
      RH.audio.music('ending');
      await RH.fade(0, 2);
      await w.walkTo(19 * TS, 12 * TS, 30);
      w.player.dir = 3;
      await RH.wait(0.8);
      await w.panTo(14 * TS, 4 * TS, 3);
      await RH.say('Hinter dir liegt Rabenhorst im ersten Grau der Morgendämmerung. Der Schnee hat aufgehört.');
      // Corvus fliegt ein letztes Mal
      RH.audio.sfx('caw');
      const bird = { x: 14 * TS, y: 3 * TS };
      w.extraSprites = [{ y: 9999, draw: (c, X, Y, t) => c.drawImage(RH.ravenFrame(Math.floor(t * 10) % 2 ? 'fly1' : 'fly2', false), Math.round(bird.x - 7 - X), Math.round(bird.y - 11 - Y)) }];
      for (let i = 0; i < 160; i++) { bird.x += 1.6; bird.y -= 0.5 + Math.sin(i / 8) * 0.3; await RH.wait(1 / 60); }
      w.extraSprites = null;
      await RH.wait(0.6);
      await RH.fade(1, 2);
      RH.pop(w);
      RH.push(new Epilogue());
      RH.fadeA = 0;
      try { localStorage.removeItem(RH.SAVE_KEY); } catch (e) { }
      RH.settings.completed = Math.max(RH.settings.completed || 0, 1);
      RH.settings['ending' + f.ending] = true;
      RH.saveSettings();
    });
  };

  const ENDING_TEXT = {
    A: {
      title: 'Die Wahrheit ans Licht',
      text: [
        'Drei Wochen später druckt das Berliner Tageblatt Auszüge aus einem Buch, das es nicht geben dürfte.',
        'Die Namen J. Albers, M. Roth und H. Lenz stehen nach dreiundfünfzig Jahren wieder in der Zeitung – diesmal mit der Wahrheit dahinter.',
        'Großmeister Albrecht Kessler wird im Februar 1925 verhaftet. Der Orden der Stillen Feder löst sich noch im selben Winter auf.',
        'Im Frühling liegen auf dem kleinen Friedhof von Rabenhorst frische Blumen: auf drei Kindergräbern, auf dem eines Hausmeisters und auf dem einer jungen Astronomin.',
        'Manchmal, sagen die Leute im Dorf, sitzt ein Rabe auf ihrem Grabstein. Er spricht mit niemandem.'
      ]
    },
    B: {
      title: 'Das Schweigen bewahren',
      text: [
        'Im Frühjahr 1925 trägst du den Ring des Magisters der Stillen Feder.',
        'Kessler stirbt im Jahr darauf, geehrt und unbehelligt. An seinem Grab hältst du die Rede. Du sagst kein falsches Wort, aber auch kein wahres.',
        'Das Kolleg wird wieder eröffnet. Die nächtlichen Prüfungen schaffst du in deiner ersten Sitzung ab. Niemand wagt zu widersprechen.',
        'Der Liber Veritatis bleibt unten im Dunkeln. In jeder Wintersonnenwende steigst du hinab und liest die Namen laut vor.',
        'Damit wenigstens einer sie nicht vergisst. Ein Rabe hört dir dabei zu.'
      ]
    }
  };

  class Epilogue {
    constructor() {
      this.transparent = false; this.t = 0; this.stage = 0; this.page = 0;
      const S = RH.S;
      this.e = ENDING_TEXT[S.f.ending || 'A'];
      this.lines = this.e.text.slice();
      if (S.diary.length >= 12) this.lines.push('{Auf der Rückseite von Claras letzter Tagebuchseite, kaum sichtbar, steht ein einzelnes Wort in ihrer runden Schrift: »Vater.«}');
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
        if ((this.creditsY < -RH.CREDITS.length * 34 - 40) || (this.t > 2 && RH.hit('back'))) { RH.toTitle(); }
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
        F.draw(c, 'Ende ' + (S.f.ending === 'B' ? 'II' : 'I') + ': ' + this.e.title, W / 2, 50, P.y3, { align: 'center' });
        const rows = [
          ['Spielzeit', U.fmtTime(S.time)],
          ['Uhrzeit im Kolleg', RH.clockText()],
          ['Hinweise von Corvus', String(S.hintsUsed)],
          ['Tagebuchseiten', S.diary.length + ' / 12'],
          ['Siegel', RH.sealCount() + ' / 7']
        ];
        rows.forEach(([a, b], i) => { F.draw(c, a, 104, 74 + i * 14, P.p2); F.draw(c, b, 296, 74 + i * 14, P.p4, { align: 'right' }); });
        const other = S.f.ending === 'B' ? 'I' : 'II';
        F.draw(c, F.wrap('Es gibt ein weiteres Ende (' + other + ').' + (S.diary.length < 12 ? ' Und nicht alle Tagebuchseiten wurden gefunden.' : ''), 196).join('\n'), W / 2, 146, P.s4, { align: 'center', lh: 10 });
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
