/* =========================================================================
   RABENHORST – Das Büro (Detektei Lindner, Kreuzberg)
   Ausgangspunkt vor dem Prolog und Rückkehrort danach: Pinnwand zum Fall,
   später Fallauswahl (RH.MISSIONS), drei Figuren mit Dialogoptionen, deren
   Folgen als Flags gespeichert werden (o_* vor dem Prolog, o2_* danach).
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const f = () => RH.S.f;
  const post = () => !!(RH.S && RH.S.f.prologDone);
  const ending = () => (RH.S && RH.S.f.ending) || 'B';
  const say = (t, o) => RH.say(t, o);
  const voss = t => RH.say(t, { who: 'Voss' });

  /* ================================================================ Wände */
  RH.WALL.office = (pb, X0, Y0, h) => RH.WALL.panel(pb, X0, Y0, h, { paper: ['#18201e', '#222c28', '#101614'] });

  /* =============================================================== Grafik */
  const A = RH.artDef;

  // Bürotür mit Milchglas; die Aufschrift ist von innen spiegelverkehrt
  A('officedoor', {
    w: 32, h: 40, layer: 'wall', foot: null, key: () => 'officedoor',
    draw(c) {
      G.rect(c, 0, 0, 32, 40, P.w1); G.vl(c, 0, 0, 40, P.w3); G.vl(c, 31, 0, 40, P.w0); G.hl(c, 0, 0, 32, P.w4);
      G.rect(c, 3, 3, 26, 37, P.w2); G.vl(c, 16, 22, 18, P.w1);
      // Milchglas
      G.rect(c, 5, 5, 22, 15, '#4a5560'); G.noise(c, 5, 5, 22, 15, ['#56626e', '#404a54'], 0.3, 7);
      G.frame(c, 4, 4, 24, 17, P.w0);
      // gespiegelte Goldschrift als Andeutung (zwei Zeilen)
      const blobs = [[7, 8, 3], [11, 8, 2], [14, 8, 3], [18, 8, 2], [21, 8, 3], [9, 13, 2], [12, 13, 3], [16, 13, 2], [19, 13, 3]];
      blobs.forEach(([x, y, w]) => { G.hl(c, x, y, w, P.y2); G.hl(c, x, y + 2, w, P.y1); G.px(c, x, y + 1, P.y2); });
      // Füllungen unten
      G.frame(c, 6, 24, 9, 13, P.w1); G.frame(c, 17, 24, 9, 13, P.w1);
      G.rect(c, 26, 25, 2, 3, P.y3); G.px(c, 26, 25, P.y4);
      G.hl(c, 3, 39, 26, P.k1);
    }
  });

  // Pinnwand (Wand), vor dem Prolog Fallwand, danach Fallauswahl
  A('pinboard', {
    w: 76, h: 38, layer: 'wall', foot: null, key: () => 'pinboard' + (post() ? 2 : 1),
    draw(c) {
      G.rect(c, 0, 0, 76, 38, P.w1); G.hl(c, 0, 0, 76, P.w4); G.hl(c, 0, 37, 76, P.w0);
      G.rect(c, 2, 2, 72, 34, '#6a4a30'); G.noise(c, 2, 2, 72, 34, ['#5a3e28', '#7a5a3a'], 0.25, 11);
      const card = (x, y, w, h, col, inner) => { G.rect(c, x, y, w, h, col); if (inner) G.rect(c, x + 1, y + 1, w - 2, h - 3, inner); G.px(c, x + Math.floor(w / 2), y, P.r3); };
      if (!post()) {
        card(4, 4, 14, 11, '#c8bc98'); for (let i = 0; i < 4; i++) G.hl(c, 5, 6 + i * 2, 12, '#8a8060');
        [[7, 15, 3], [12, 9, 2], [9, 7, 1]].forEach(([x, y]) => G.px(c, x, y, P.r3));
        card(4, 19, 13, 14, '#d8d0b8'); G.rect(c, 5, 21, 11, 2, P.k2); for (let i = 0; i < 4; i++) G.hl(c, 5, 25 + i * 2, 11, '#7a7464');
        const ph = [[22, 4], [31, 4], [40, 4], [22, 20], [31, 20], [40, 20]];
        ph.forEach(([x, y]) => { card(x, y, 7, 9, P.p4, '#4a4648'); G.px(c, x + 3, y + 3, '#8a7a6a'); G.hl(c, x + 2, y + 5, 3, '#2a2628'); });
        card(51, 4, 8, 10, '#d8d0b8'); G.px(c, 54, 8, P.r3); G.px(c, 55, 8, P.r3); G.px(c, 54, 10, P.r3);
        card(62, 4, 10, 8, P.k2); G.px(c, 66, 7, P.r4); G.px(c, 67, 6, P.r4); G.px(c, 67, 9, P.r4);
        card(52, 19, 20, 13, P.p4, '#3a3a40'); G.rect(c, 54, 25, 16, 4, '#26242a'); G.rect(c, 60, 21, 3, 5, '#26242a');
        const lines = [[25, 8, 62, 25], [34, 8, 62, 25], [43, 8, 62, 25], [25, 24, 62, 25], [34, 24, 62, 25], [43, 24, 62, 25], [55, 9, 62, 25], [67, 8, 55, 9]];
        lines.forEach(l => G.line(c, l[0], l[1], l[2], l[3], P.r2));
      } else {
        G.rect(c, 22, 3, 32, 5, '#d8d0b8'); G.hl(c, 25, 5, 26, P.k2);
        card(4, 10, 26, 15, '#d8d0b8'); G.rect(c, 5, 11, 24, 3, P.r2); for (let i = 0; i < 4; i++) G.hl(c, 6, 16 + i * 2, 20, '#7a7464');
        card(4, 27, 26, 9, '#b8ae94'); G.rect(c, 9, 29, 16, 4, P.r2); G.rect(c, 10, 30, 14, 2, '#b8ae94');
        [[34, 10], [54, 10], [34, 24], [54, 24]].forEach(([x, y], i) => { card(x, y, 18, 11, i === 3 ? '#a8a08a' : '#d8d0b8'); for (let k = 0; k < 3; k++) G.hl(c, x + 2, y + 3 + k * 2, 14, '#7a7464'); });
        G.line(c, 17, 25, 17, 27, P.r2);
      }
    }
  });

  // Fenster zum Hof: Häuser gegenüber, Leuchtschrift, Regen
  const neonOn = t => !(Math.sin(t * 0.9) > 0.93 || (Math.sin(t * 13.1) > 0.75 && Math.sin(t * 0.37) > 0.6));
  A('officewin', {
    w: 36, h: 40, layer: 'wall', anim: true, foot: null,
    draw(c, o, t) {
      G.rect(c, 0, 0, 36, 40, P.w1); G.hl(c, 0, 0, 36, P.w4);
      G.rect(c, 3, 3, 30, 31, '#0a0c16');
      for (let y = 3; y < 34; y++) G.hl(c, 3, y, 30, y < 14 ? '#0c1020' : y < 24 ? '#10162a' : '#141a30');
      // Häuser gegenüber
      G.rect(c, 3, 16, 12, 18, '#07080e'); G.rect(c, 16, 12, 17, 22, '#090a12');
      for (let i = 0; i < 9; i++) {
        const x = 5 + (i % 3) * 4 + (i > 5 ? 13 : 0), y = 19 + Math.floor(i / 3) * 5 - (i > 5 ? 4 : 0);
        if (U.hash(i, 7, o.seed || 1) < 0.35) G.rect(c, x, y, 2, 2, '#c8a060');
      }
      // Leuchtschrift (senkrecht, nur halb im Bild)
      const on = neonOn(t + (o.seed || 0));
      G.rect(c, 26, 6, 5, 22, '#140a0e');
      for (let k = 0; k < 5; k++) { G.hl(c, 27, 8 + k * 4, 3, on ? '#ff5a6a' : '#3a1418'); G.px(c, 28, 9 + k * 4, on ? '#ff8a90' : '#2a1014'); }
      if (on) { c.globalAlpha = 0.25; G.rect(c, 24, 5, 9, 24, '#ff4050'); c.globalAlpha = 1; }
      // Regen an der Scheibe
      for (let i = 0; i < 10; i++) {
        const sx = 4 + ((i * 7 + i * i * 3) % 28);
        const sy = 4 + ((t * (24 + (i % 4) * 9) + i * 11) % 28);
        G.px(c, sx, sy, '#6a7aa0'); G.px(c, sx, sy + 1, '#3a4a70');
      }
      // Sprossen und Bank
      G.vl(c, 18, 3, 31, P.w1); G.hl(c, 3, 18, 30, P.w1);
      G.rect(c, 0, 34, 36, 6, P.w3); G.hl(c, 0, 34, 36, P.w5); G.hl(c, 0, 39, 36, P.w0);
    },
    light: o => {
      const t = RH.world ? RH.world.t : 0;
      return [{ x: 18, y: 26, r: 40, c: [90, 110, 170], i: 0.22 }, { x: 28, y: 20, r: 58, c: [230, 60, 75], i: neonOn(t + (o.seed || 0)) ? 0.42 : 0.06 }];
    }
  });

  // Aktenschrank aus Eichenholz
  A('filecab', {
    w: 18, h: 34, foot: [0, 24, 18, 10], key: o => 'filecab' + (o.v || 0),
    draw(c, o) {
      G.shadow(c, 9, 33, 9, 2, 0.4);
      G.rect(c, 0, 1, 18, 32, P.w1); G.rect(c, 1, 2, 16, 30, P.w3); G.hl(c, 0, 1, 18, P.w5);
      for (let k = 0; k < 4; k++) {
        const y = 4 + k * 7;
        G.rect(c, 2, y, 14, 6, P.w2); G.hl(c, 2, y, 14, P.w4);
        G.rect(c, 6, y + 1, 6, 2, '#d8d0b8'); G.hl(c, 7, y + 2, 4, '#6a6458');
        G.rect(c, 7, y + 4, 4, 1, P.y2);
      }
      if (o.v === 1) { G.rect(c, 1, -1 + 1, 6, 1, '#d8d0b8'); G.rect(c, 9, 0, 7, 1, '#c8bc98'); }
    }
  });

  // Brandts kleiner Schreibtisch; Zustand nach dem Prolog wechselt
  A('smalldesk', {
    w: 40, h: 28, foot: [1, 14, 38, 14], key: o => 'smalldesk' + (o.state || 'files'),
    draw(c, o) {
      const st = o.state || 'files';
      G.shadow(c, 20, 27, 20, 2, 0.4);
      G.rect(c, 0, 12, 40, 15, P.w1); G.rect(c, 1, 13, 38, 13, P.w2);
      G.rect(c, 3, 15, 12, 4, P.w3); G.rect(c, 8, 16, 2, 1, P.y3);
      G.rect(c, 0, 6, 40, 7, P.w3); G.hl(c, 0, 6, 40, P.w5); G.hl(c, 0, 12, 40, P.w1);
      if (st !== 'hat') {
        // kleine Lampe
        G.rect(c, 33, 9, 5, 2, P.y1); G.vl(c, 35, 4, 5, P.y2); G.rect(c, 31, 1, 9, 4, P.g2); G.hl(c, 31, 1, 9, P.g4); G.hl(c, 32, 5, 7, P.f3);
      }
      if (st === 'files') {
        G.rect(c, 4, 4, 10, 4, '#c8bc98'); G.hl(c, 4, 4, 10, '#e8e0c8'); G.rect(c, 5, 2, 9, 3, '#a8a07c'); G.hl(c, 5, 2, 9, '#d8d0b8');
        G.rect(c, 17, 7, 9, 5, P.p4); G.hl(c, 18, 9, 6, P.p1);
        G.rect(c, 27, 3, 3, 6, '#3a5a6a'); G.hl(c, 27, 3, 3, '#6a8a9a');
      } else if (st === 'hat') {
        G.ellipse(c, 16, 9, 7, 2, '#3a3a40'); G.rect(c, 12, 5, 8, 4, '#4a4a52'); G.hl(c, 12, 7, 8, '#121014'); G.hl(c, 13, 5, 6, '#5a5a62');
        G.line(c, 25, 7, 33, 9, '#121014'); G.line(c, 25, 8, 33, 10, '#121014');
      } else if (st === 'telegram') {
        G.rect(c, 12, 6, 14, 6, '#e8dca0'); G.hl(c, 13, 8, 11, '#6a6040'); G.hl(c, 13, 10, 8, '#6a6040'); G.rect(c, 12, 6, 14, 1, '#b8a050');
      } else {
        G.rect(c, 13, 6, 11, 6, P.p4); G.hl(c, 14, 8, 8, P.p0); G.hl(c, 14, 10, 6, P.p0);
        if (st === 'note') { G.rect(c, 26, 7, 5, 4, '#8a8a6a'); G.frame(c, 26, 7, 5, 4, '#5a5a44'); }
      }
    },
    light: o => (o.state || 'files') === 'hat' ? [] : [{ x: 35, y: 7, r: 40, c: [255, 210, 140], i: 0.65 }]
  });

  /* ------------------------------------------------------------ Figuren */
  const SK = '#dcb092', SKS = '#a87a60';
  function person(c, who, v, t, seed) {
    const br = Math.sin(t * 1.7 + seed) > 0.55 ? 1 : 0; // Atmen
    G.shadow(c, 8, 27, 6, 2, 0.45);
    if (who === 'brandt') {
      G.rect(c, 5, 20, 3, 6, '#2a2a32'); G.rect(c, 9, 20, 3, 6, '#2a2a32');
      G.rect(c, 4, 26, 4, 2, '#121014'); G.rect(c, 9, 26, 4, 2, '#121014');
      G.rect(c, 4, 11 + br, 8, 10 - br, '#3a3a46'); G.rect(c, 7, 11 + br, 2, 6, '#d8d4c8'); G.vl(c, 8, 12 + br, 5, '#6a1e24');
      G.rect(c, 2, 12 + br, 2, 7, '#d8d4c8'); G.rect(c, 12, 12 + br, 2, 7, '#d8d4c8');
      G.rect(c, 2, 19 + br, 2, 2, SK); G.rect(c, 12, 19 + br, 2, 2, SK);
      G.rect(c, 5, 3, 6, 8, SK); G.px(c, 4, 6, SK); G.px(c, 11, 6, SK); G.hl(c, 5, 10, 6, SKS);
      G.rect(c, 5, 2, 6, 2, '#5a3a20'); G.rect(c, 4, 3, 1, 3, '#5a3a20'); G.px(c, 11, 3, '#5a3a20'); G.px(c, 8, 2, '#7a5a30');
      G.px(c, 6, 6, '#121014'); G.px(c, 9, 6, '#121014'); G.hl(c, 7, 9, 2, SKS);
      if (v === 'bandage') { G.rect(c, 4, 3, 4, 8, '#e8e4dc'); G.hl(c, 4, 5, 4, '#bfb8a8'); G.hl(c, 4, 8, 4, '#bfb8a8'); G.px(c, 8, 4, '#e8e4dc'); }
    } else if (who === 'greta') {
      G.rect(c, 6, 24, 2, 2, '#3a3030'); G.rect(c, 9, 24, 2, 2, '#3a3030');
      G.rect(c, 5, 26, 3, 2, '#121014'); G.rect(c, 9, 26, 3, 2, '#121014');
      G.rect(c, 4, 11 + br, 8, 8 - br, '#4a4038'); G.rect(c, 3, 18, 10, 7, '#2e2430'); G.hl(c, 3, 24, 10, '#221a24');
      G.rect(c, 6, 11 + br, 4, 2, '#d8d4c8');
      G.rect(c, 2, 12 + br, 2, 7, '#4a4038'); G.rect(c, 12, 12 + br, 2, 6, '#4a4038');
      G.rect(c, 2, 19 + br, 2, 1, SK); G.rect(c, 11, 17 + br, 3, 2, SK);
      G.rect(c, 11, 16 + br, 4, 2, '#e8e4dc'); G.px(c, 15, 16 + br, '#e8e4dc');
      for (let i = 0; i < 2; i++) { const k = (t * 3 + i * 2.5) % 5; c.globalAlpha = 0.5 - k / 10; G.px(c, 12 + i + Math.round(Math.sin(t * 2 + i)), 15 + br - Math.round(k), '#d8d8e0'); c.globalAlpha = 1; }
      G.rect(c, 5, 4, 6, 7, SK); G.hl(c, 5, 10, 6, SKS); G.px(c, 5, 8, SKS); G.px(c, 10, 8, SKS);
      G.rect(c, 5, 3, 6, 2, '#a8a4a0'); G.rect(c, 4, 4, 1, 3, '#a8a4a0'); G.rect(c, 11, 4, 1, 3, '#a8a4a0'); G.circle(c, 8, 1, 2, '#a8a4a0'); G.px(c, 8, 1, '#88847e');
      G.px(c, 6, 6, '#121014'); G.px(c, 9, 6, '#121014'); G.hl(c, 6, 5, 1, '#88847e');
    } else if (who === 'ruth') {
      G.rect(c, 6, 24, 1, 2, '#b89a80'); G.rect(c, 9, 24, 1, 2, '#b89a80');
      G.rect(c, 5, 26, 3, 2, '#121014'); G.rect(c, 8, 26, 3, 2, '#121014');
      G.rect(c, 4, 11 + br, 8, 14 - br, '#8a7a5a'); G.vl(c, 4, 11, 14, '#a8966c'); G.vl(c, 8, 13, 11, '#5c5040'); G.hl(c, 4, 18, 8, '#5c5040'); G.px(c, 8, 18, P.y2);
      G.rect(c, 3, 23, 10, 2, '#7a6a4c');
      G.rect(c, 2, 12 + br, 2, 8, '#8a7a5a'); G.rect(c, 12, 12 + br, 2, 3, '#8a7a5a'); G.rect(c, 12, 10 + br, 2, 3, '#8a7a5a');
      G.px(c, 2, 20 + br, SK); G.rect(c, 12, 9 + br, 2, 2, SK);
      G.hl(c, 13, 8 + br, 2, '#e8e4dc'); G.px(c, 15, 8 + br, Math.sin(t * 3) > 0 ? '#ff6a2a' : '#c8401a');
      for (let i = 0; i < 3; i++) { const k = (t * 4 + i * 3) % 9; c.globalAlpha = 0.45 - k / 22; G.px(c, 15 + Math.round(Math.sin(t * 1.5 + i)), 7 + br - Math.round(k), '#c8c8d0'); c.globalAlpha = 1; }
      G.rect(c, 5, 4, 6, 7, SK); G.hl(c, 5, 10, 6, SKS);
      G.rect(c, 4, 4, 1, 6, '#1e1a18'); G.rect(c, 11, 4, 1, 6, '#1e1a18');
      G.rect(c, 4, 1, 8, 4, '#5a1e24'); G.hl(c, 3, 4, 10, '#46161c'); G.hl(c, 4, 3, 8, '#2a0e12');
      G.px(c, 6, 6, '#121014'); G.px(c, 9, 6, '#121014'); G.px(c, 8, 9, '#8e2f36'); G.px(c, 7, 9, '#8e2f36');
    }
  }
  A('npc', {
    w: 16, h: 28, foot: [4, 22, 8, 6], anim: true,
    draw(c, o, t) { person(c, o.who, o.v, t, o.x); }
  });

  // Dialogporträts (28x28)
  const PORTRAIT = {
    brandt(c, v) {
      G.rect(c, 0, 0, 28, 28, '#121018'); G.circle(c, 14, 12, 12, '#1a1822');
      G.rect(c, 3, 22, 22, 6, '#3a3a46'); G.rect(c, 11, 22, 6, 6, '#d8d4c8'); G.vl(c, 14, 23, 5, '#6a1e24');
      G.rect(c, 11, 18, 6, 5, SKS);
      G.rect(c, 8, 6, 12, 14, SK); G.vl(c, 8, 8, 10, SKS); G.hl(c, 9, 19, 10, SKS);
      G.rect(c, 8, 4, 12, 4, '#5a3a20'); G.rect(c, 7, 5, 2, 6, '#5a3a20'); G.hl(c, 13, 4, 6, '#7a5a30');
      G.rect(c, 10, 11, 2, 2, '#121014'); G.rect(c, 16, 11, 2, 2, '#121014'); G.hl(c, 10, 10, 2, '#5a3a20'); G.hl(c, 16, 10, 2, '#5a3a20');
      G.hl(c, 12, 16, 4, '#8a5a48');
      if (v === 'bandage') { G.rect(c, 7, 5, 7, 15, '#e8e4dc'); for (let y = 7; y < 20; y += 3) G.hl(c, 7, y, 7, '#bfb8a8'); }
      G.frame(c, 0, 0, 28, 28, P.y1);
    },
    greta(c) {
      G.rect(c, 0, 0, 28, 28, '#121018'); G.circle(c, 14, 12, 12, '#1c1820');
      G.rect(c, 3, 22, 22, 6, '#4a4038'); G.rect(c, 10, 21, 8, 3, '#d8d4c8');
      G.rect(c, 11, 18, 6, 4, SKS);
      G.rect(c, 8, 7, 12, 13, SK); G.hl(c, 9, 19, 10, SKS); G.px(c, 9, 15, SKS); G.px(c, 18, 15, SKS); G.hl(c, 10, 9, 2, SKS); G.hl(c, 16, 9, 2, SKS);
      G.rect(c, 8, 5, 12, 3, '#a8a4a0'); G.rect(c, 7, 6, 2, 7, '#a8a4a0'); G.rect(c, 19, 6, 2, 7, '#a8a4a0'); G.circle(c, 14, 3, 3, '#a8a4a0'); G.hl(c, 12, 2, 4, '#c8c4c0');
      G.rect(c, 10, 11, 2, 2, '#121014'); G.rect(c, 16, 11, 2, 2, '#121014');
      G.ring(c, 11, 12, 2, '#8a8478'); G.ring(c, 17, 12, 2, '#8a8478'); G.hl(c, 13, 12, 2, '#8a8478');
      G.hl(c, 12, 16, 4, '#8a5a48');
      G.frame(c, 0, 0, 28, 28, P.y1);
    },
    ruth(c) {
      G.rect(c, 0, 0, 28, 28, '#121018'); G.circle(c, 14, 12, 12, '#1a1620');
      G.rect(c, 3, 22, 22, 6, '#8a7a5a'); G.vl(c, 14, 22, 6, '#5c5040'); G.line(c, 6, 22, 12, 27, '#a8966c');
      G.rect(c, 11, 18, 6, 4, SKS);
      G.rect(c, 8, 7, 12, 13, SK); G.hl(c, 9, 19, 10, SKS);
      G.rect(c, 6, 8, 3, 11, '#1e1a18'); G.rect(c, 19, 8, 3, 11, '#1e1a18');
      G.rect(c, 6, 2, 16, 7, '#5a1e24'); G.hl(c, 4, 8, 20, '#46161c'); G.hl(c, 6, 6, 16, '#2a0e12'); G.px(c, 18, 4, P.y3);
      G.rect(c, 10, 11, 2, 2, '#121014'); G.rect(c, 16, 11, 2, 2, '#121014');
      G.hl(c, 12, 16, 4, '#8e2f36');
      G.hl(c, 18, 17, 6, '#e8e4dc'); G.px(c, 24, 17, '#ff6a2a');
      G.frame(c, 0, 0, 28, 28, P.y1);
    }
  };
  const portrait = (who, v) => RH.spr('portrait_' + who + (v || ''), 28, 28, c => PORTRAIT[who](c, v));

  /* ============================================================ Dokumente */
  const D = RH.DOCS;
  D.o_brief = { title: 'Umschlag unter der Tür', text:
    'Kein Absender. Keine Marke. Schreibmaschine; das kleine »e« springt ein wenig aus der Zeile.\n\n' +
    '{Rabenhorst. 22:30 Uhr. Kommen Sie allein.}\n\n– E. M.\n\n' +
    'Auf der Rückseite, mit Bleistift, sehr klein:\n»Sie haben die Lektionen gezählt, Kommissar. Es sind sieben.«' };
  D.o_ausschuss = { title: 'Zettel auf Brandts Schreibtisch', text:
    'Brandts Handschrift, sauber wie immer:\n\n»Ich habe vor dem Ausschuss die Wahrheit gesagt. Es tut mir nicht leid, dass ich sie gesagt habe. Es tut mir leid, dass sie wahr ist.\n\nDen Schlüssel lege ich Frau Lindner in den Briefkasten.\n\n– P. B.«' };
  D.o_telegramm = { title: 'Telegramm aus Königsberg', text:
    'REICHSTELEGRAPH · KOENIGSBERG PR\n\n' +
    '{DIENST ANGETRETEN STOP ZIMMER MIT BLICK AUF DEN PREGEL STOP ICH HABE GESEHEN WAS ICH GESEHEN HABE STOP ICH SCHWEIGE NICHT FUER IMMER STOP BRANDT}' };
  D.o_brandt_e = { title: 'Zettel unter Brandts Lampe', text:
    'Mit Bleistift, so fest aufgedrückt, dass das Papier gerissen ist:\n\n»Ich weiß, dass Sie leben.\nIch weiß, mit wem Sie gegangen sind.\nIch werde Sie beide finden.\n\n– P. B.«\n\nDaneben liegt seine Dienstmarke. Nummer 1417.' };

  // Brandts Notizbuch im Prolog: passt sich an das an, was im Büro geschah
  const BN = D.brandt_notiz, BN_OLD = BN.text;
  const BN_TAIL = '22:40 – Rabenhorst. Sein Wagen am Tor. Das Portal ist zu. Ich gehe um die Mauer herum.\n\n' +
    '23:05 – Jemand im Hof. Eine Frau? Sie hält eine Laterne. Sie winkt mir.\n\nSie lächelt –\n\nDer Rest der Seite ist leer. Am Rand ein dunkler, verwischter Fingerabdruck.';
  const BN_HEAD = {
    truth: '21.12., 20:40 – Er hat mir gesagt, wohin er fährt. Und dass ich bleiben soll. Ich bleibe nicht.',
    lie: '21.12., 20:40 – Er sagt, er gehe nach Hause. Er lügt schlecht. Auf dem Umschlag stand: Rabenhorst, 22:30. Ich folge ihm.',
    insurance: '21.12., 20:40 – Ein versiegelter Umschlag für Dornbusch, »morgen früh«. Morgen früh ist zu spät. Ich folge ihm.',
    none: '21.12., 20:40 – Voss verlässt die Detektei ohne ein Wort. Er hat seit Tagen nicht geschlafen. Ich folge ihm.'
  };
  Object.defineProperty(BN, 'text', {
    get() { const fl = RH.S && RH.S.f; if (!fl || !fl.o_office) return BN_OLD; return BN_HEAD[fl.o_brandt || 'none'] + '\n\n' + BN_TAIL; }
  });

  /* ======================================================== Gespräche */
  const NPC = {
    brandt: { name: 'Paul Brandt' },
    greta: { name: 'Greta Lindner' },
    ruth: { name: 'Ruth Adler' }
  };
  const npcSay = (id, v) => t => RH.say(t, { who: NPC[id].name, portrait: portrait(id, v) });

  // Themenmenü: Themen verschwinden nach dem Gespräch, bis keines mehr übrig ist
  async function talk(id, greet, topics, opts) {
    opts = opts || {};
    const fl = f(), used = fl.o_topics || (fl.o_topics = {});
    const s = npcSay(id, opts.v);
    if (fl.gunDrawn) {
      fl.gunDrawn = false;
      await s({ brandt: '»Herr Kommissar … der Revolver?« Du steckst ihn weg. Deine Hand ist nicht ganz ruhig.', greta: '»Stecken Sie das weg. Ich bin zweiundsechzig und habe schon Schlimmeres gesehen als Sie.«', ruth: '»Wollen Sie mich erschießen oder interviewen? Beides auf einmal gibt eine schlechte Geschichte.«' }[id]);
    }
    if (greet) await s(typeof greet === 'function' ? greet() : greet);
    for (let n = 0; n < 12; n++) {
      const av = topics.filter(t => !used[id + '.' + t.id] && (!t.when || t.when()));
      if (!av.length) break;
      const i = await RH.choose(opts.prompt || 'Worüber willst du reden?', av.map(t => t.label).concat([opts.bye || 'Nichts weiter.']), { who: NPC[id].name });
      if (i < 0 || i >= av.length) break;
      used[id + '.' + av[i].id] = true;
      const stop = await av[i].run(s);
      RH.writeAkte1 && post() && RH.writeAkte1();
      if (stop) return;
    }
    if (opts.byeLine) await s(opts.byeLine);
  }

  /* ----------------------------------------- vor dem Prolog: Paul Brandt */
  const brandtPre = () => talk('brandt',
    () => f().o_topics && f().o_topics['brandt.seen'] ? '»Herr Kommissar?«' : (f().o_topics = Object.assign(f().o_topics || {}, { 'brandt.seen': true }), '»Herr Kommissar. Ich dachte, Sie wären längst im Präsidium. Oder im Bett. Im Bett wäre besser.«'),
    [
      { id: 'news', label: 'Was gibt es Neues?', run: async s => {
        await s('»Die Münzen auf den Augen von Fräulein Holm. Silberne halbe Mark, beide Prägejahr 1919.«');
        await voss('Das Jahr des Brandes.');
        await s('»Und noch etwas. Im Präsidium hat heute ein Herr nach unserer Akte gefragt. Angeblich vom Innenministerium. Keinen Namen. Nur einen Siegelring mit sieben kleinen Kreisen.«');
        await voss('Genau deshalb arbeiten wir hier, Brandt, und nicht dort.');
      } },
      { id: 'self', label: 'Wie geht es Ihnen, Brandt?', run: async s => {
        await s('»Gut. Müde. Meine Mutter fragt, ob ich Weihnachten nach Hause komme. Ich habe gesagt: wenn der Lehrmeister Urlaub macht.«');
        const i = await RH.choose('Brandt, 24 Jahre alt, seit einem Jahr dein Assistent.', [
          'Fahren Sie über Weihnachten heim. Das ist ein Befehl.',
          'Wir sind kurz davor. Ich brauche Sie hier.',
          'Ihre Mutter wird es überleben.'
        ], { who: 'Voss', cancel: false });
        if (i === 0) { f().o_bond = (f().o_bond || 0) + 1; f().o_brandtHome = true; await s('»Ein Befehl.« Er lacht kurz. »Und wer passt dann auf Sie auf, Herr Kommissar?«'); }
        else if (i === 1) { await s('Er richtet sich ein wenig auf. »Jawohl.« Es klingt stolz. Es klingt, als hättest du ihm etwas geschenkt.'); }
        else { f().o_bond = (f().o_bond || 0) - 1; await s('Er sieht auf seine Akten. »Natürlich. Entschuldigen Sie.«'); }
      } },
      { id: 'letter', label: 'Wegen des Umschlags …', when: () => f().o_letter, run: async s => {
        await s('»Der Umschlag ohne Marke? Der lag heute Mittag unter der Tür. Ich habe ihn nicht geöffnet. Was steht drin?«');
        const i = await RH.choose('Was sagst du Brandt?', [
          'Rabenhorst. Heute Nacht. Ich fahre allein.',
          'Nichts Wichtiges. Ich gehe nach Hause.',
          'Wenn ich morgen früh nicht zurück bin: das hier an Dornbusch.'
        ], { who: 'Voss', cancel: false });
        f().o_brandt = ['truth', 'lie', 'insurance'][i];
        if (i === 0) {
          await s('»Dann komme ich mit.«');
          await voss('Nein. Sie bleiben hier und halten die Stellung.');
          await s('Eine lange Pause. »… Jawohl, Herr Kommissar.« Er sieht dich dabei nicht an.');
        } else if (i === 1) {
          await s('»Natürlich.« Sein Blick bleibt einen Moment zu lange auf dem Umschlag liegen. »Gute Nacht, Herr Kommissar.«');
        } else {
          await say('Du schreibst ein einziges Wort auf einen Zettel, steckst ihn in einen Umschlag und versiegelst ihn mit Kerzenwachs.');
          await s('Brandt wiegt den Umschlag in der Hand. »Was steht drin?«');
          await voss('Wo Sie mich suchen müssen. Kriminalrat Dornbusch, morgen früh um acht. Nicht vorher öffnen.');
          await s('»… Jawohl.« Er steckt ihn in die Innentasche. Dorthin, wo andere Leute ein Foto ihrer Verlobten tragen.');
        }
      } }
    ], { byeLine: '»Ich bin noch eine Weile hier. Wie immer.«' });

  /* ------------------------------------------- vor dem Prolog: Greta Lindner */
  const gretaPre = () => talk('greta',
    () => f().o_topics && f().o_topics['greta.seen'] ? '»Noch Tee, Herr Kommissar?«' : (f().o_topics = Object.assign(f().o_topics || {}, { 'greta.seen': true }), '»Sie sind ja immer noch hier. Mein Wilhelm hat auch nie Feierabend gemacht. Es hat ihm nicht gutgetan.«'),
    [
      { id: 'rent', label: 'Die Miete …', run: async s => {
        await s('»Ist bezahlt, bis März. Ihr Assistent hat sie gebracht. In bar, in einem Briefumschlag. Als wäre es Schweigegeld.«');
        await voss('Ist es auch, Frau Lindner.');
        await s('»Ich schweige seit elf Jahren. Ich bin gut darin.«');
      } },
      { id: 'husband', label: 'Ihr Mann, Wilhelm …', run: async s => {
        await s('»Wilhelm Lindner. Detektei Lindner, Ermittlungen aller Art. Das Schild hängt noch an der Tür. Ich bringe es nicht übers Herz.«');
        await s('»Im Herbst 1920 hat ihn eine Versicherung beauftragt. Ein Brand auf dem Land, ein Internat. Ein paar Wochen später hat man ihn aus dem Landwehrkanal gezogen. Unfall, hieß es. Wilhelm konnte schwimmen.«');
        await voss('Ein Internat. Ein Brand. 1920 war die Untersuchung.');
        await s('»Er hat mir nie etwas erzählt. Seine Akten stehen in drei Kisten im Keller. Ich habe sie nie aufgemacht.«');
        const i = await RH.choose('Drei Kisten im Keller.', ['Darf ich sie mir ansehen? Nach diesem Fall.', 'Lassen Sie die Kisten, wo sie sind.'], { who: 'Voss', cancel: false });
        if (i === 0) { f().o_lindner = 'asked'; await s('»Wenn Sie zurückkommen, hole ich sie herauf.« Sie sieht dich lange an. »Kommen Sie zurück.«'); }
        else { f().o_lindner = 'left'; await s('»Das hat Wilhelm auch immer gesagt. Über alles, was ihm Angst gemacht hat.«'); }
      } },
      { id: 'where', label: 'Ich muss heute Nacht noch weg.', when: () => f().o_letter, run: async s => {
        await s('»Um diese Zeit? Wohin, wenn ich fragen darf? Falls jemand fragt.«');
        const i = await RH.choose('Was sagst du Frau Lindner?', ['In die Uckermark. Nach Rabenhorst.', 'Es wird niemand fragen.'], { who: 'Voss', cancel: false });
        if (i === 0) { f().o_greta = 'told'; await s('Sie schreibt es mit Bleistift auf den Rand ihrer Zeitung, faltet sie zusammen und steckt sie in die Schürzentasche. »Für den Fall der Fälle.«'); }
        else { f().o_greta = 'silent'; await s('»Das sagen alle Männer, die nicht wiederkommen.« Sie trinkt ihren Tee aus. »Ziehen Sie wenigstens den dicken Mantel an.«'); }
      } }
    ], { byeLine: '»Ich bleibe noch ein bisschen. Mit Gesellschaft regnet es leiser.«' });

  /* ---------------------------------------------- vor dem Prolog: Ruth Adler */
  const ruthPre = () => talk('ruth',
    () => f().o_topics && f().o_topics['ruth.seen'] ? '»Nun, Kommissar?«' : (f().o_topics = Object.assign(f().o_topics || {}, { 'ruth.seen': true }), '»Ruth Adler, Berliner Tageblatt. Nein, stehen Sie nicht auf. Ich habe die Tür auch so gefunden.«'),
    [
      { id: 'how', label: 'Wie haben Sie dieses Büro gefunden?', run: async s => {
        await s('»Ein Zettel in meinem Briefkasten. Schreibmaschine, keine Unterschrift. Nur diese Adresse und ein Satz: „Fragen Sie ihn nach Rabenhorst.“«');
        await voss('Niemand kennt diese Adresse. Niemand außer Brandt und Frau Lindner.');
        await s('»Offenbar doch.« Sie bläst den Rauch zur Decke. »Bei uns in der Redaktion springt das kleine e auf der Schreibmaschine auch immer aus der Zeile. Ist mir nur so aufgefallen.«');
        f().o_ruthHow = true;
      } },
      { id: 'deal', label: 'Was wollen Sie von mir?', run: async s => {
        await s('»Die Geschichte. Sechs Tote, und das Präsidium sagt seit Wochen nichts. Geben Sie mir etwas, Kommissar. Irgendetwas, das wahr ist.«');
        const i = await RH.choose('Ruth Adler wartet, den Bleistift über dem Block.', [
          'Inoffiziell: Alle sechs saßen 1919 im Rat desselben Kollegs.',
          'Ein Tausch: Finden Sie heraus, wer im Ministerium fragt.',
          'Raus. Und vergessen Sie diese Adresse.'
        ], { who: 'Voss', cancel: false });
        f().o_press = ['tip', 'deal', 'out'][i];
        if (i === 0) {
          await s('Sie schreibt schnell, ohne hinzusehen. »Rabenhorst.« Sie lächelt nicht. »Danke. Das steht übermorgen auf Seite eins.«');
        } else if (i === 1) {
          await voss('Im Präsidium hat heute ein Herr nach meiner Akte gefragt. Angeblich Innenministerium, Siegelring mit sieben Kreisen. Finden Sie heraus, wer er ist. Dann reden wir.');
          await s('»Ein Kommissar, der der Presse Aufträge erteilt.« Sie drückt die Zigarette aus. »Das gefällt mir. Sie hören von mir.«');
        } else {
          await s('»Ich vergesse nie eine Adresse, Kommissar. Das ist mein Beruf.« Sie knöpft den Mantel zu. »Ihrer übrigens auch.«');
        }
        await say('Sie geht. Ihre Schritte im Treppenhaus, dann fällt unten die Haustür ins Schloss.');
        RH.audio.sfx('door');
        f().o_ruthLeft = true;
        return true;
      } }
    ], { prompt: 'Die Reporterin wartet.', byeLine: '»Ich habe Zeit. Sie offenbar nicht.«' });

  /* ------------------------------------------------- nach dem Prolog */
  const GRETA_POST = {
    A: '»Der Junge war gestern hier. Mit dem Verband. Er hat sich an seinen Schreibtisch gesetzt und eine Stunde lang nichts getan. Dann ist er gegangen.«',
    B: '»Herr Voss. Ohne Kommissar. Gewöhnt man sich daran?« Sie zeigt zur Tür. »Wenigstens stimmt das Schild jetzt.«',
    C: '»Ich habe einen Kranz bestellt. Für den Jungen. Sie haben nicht gefragt, also habe ich es getan. Weiße Lilien. Er hätte sie gehasst.«',
    D: '»Zwei Herren waren hier. Sehr höflich. Mit Ringen. Sie wollten wissen, ob Sie Besuch empfangen. Ich habe gesagt, ich sei schwerhörig.«',
    E: '»Die Zeitungen sagen, Sie seien vermisst. Ich lasse die Rollläden unten.«'
  };
  const gretaPost = () => talk('greta',
    () => {
      let g = GRETA_POST[ending()];
      if (ending() === 'E' && f().o_greta === 'told') g += ' »Der Polizei habe ich gesagt, ich wüsste nicht, wohin Sie an dem Abend gefahren sind. Zum ersten Mal im Leben habe ich gelogen. Es war ganz leicht.«';
      return g;
    },
    [
      { id: 'files', label: 'Die Kisten Ihres Mannes …', run: async s => {
        if (f().o_lindner === 'asked') await s('»Ich habe sie heraufgeholt. Wie versprochen.« Drei Kisten stehen neben dem Aktenschrank, feucht, nach Keller riechend.');
        else {
          await s('»Ich dachte, die sollten bleiben, wo sie sind?«');
          await voss('Ich habe es mir anders überlegt.');
          await s('Sie seufzt, holt den Kellerschlüssel und kommt nach einer Viertelstunde mit staubigen Händen zurück. Drei Kisten.');
        }
        await say('Obenauf liegt ein Aktendeckel, in Wilhelm Lindners steiler Schrift: »Nordstern-Versicherung ./. Kolleg Rabenhorst. Brandsache 1919. Zeugen: 4. Lebend: ?«');
        f().o2_files = true;
        RH.toast('Neuer Fall an der Pinnwand: {Die Akte Lindner}');
      } },
      { id: 'next', label: 'Was soll ich jetzt tun, Frau Lindner?', run: async s => {
        await s('»Das fragen Sie mich? Ich bin eine alte Frau mit einem Grammophon.« Sie wartet. »Was wollen Sie denn tun?«');
        const i = await RH.choose('Was willst du tun?', ['Weitermachen. Es ist nicht vorbei.', 'Ich weiß es nicht mehr.'], { who: 'Voss', cancel: false });
        f().o2_resolve = i === 0 ? 'weiter' : 'zweifel';
        if (i === 0) await s('»Dann hören Sie auf, mich zu fragen, und hängen Sie Ihre Zettel um.« Sie nickt zur Pinnwand.');
        else await s('»Das ist die erste ehrliche Antwort, die ich von Ihnen höre.« Sie legt dir die Hand auf den Arm. Nur kurz. »Wilhelm wusste es auch nie. Er hat trotzdem jeden Morgen die Tür aufgeschlossen.«');
      } }
    ], { byeLine: '»Ich bin unten, falls Sie mich brauchen. Oder falls jemand klopft.«' });

  const brandtPostA = () => talk('brandt',
    '»Herr Kommissar.« Die linke Gesichtshälfte liegt unter Mull. Er sieht dich mit dem rechten Auge an. Er hat nie aufgehört, dich so zu nennen.',
    [
      { id: 'how2', label: 'Wie geht es Ihnen?', run: async s => {
        const b = f().o_bond || 0;
        if (f().o_brandtHome) await s('»Sie wollten mich über Weihnachten nach Hause schicken. Ich hätte gehen sollen.« Kein Vorwurf. Schlimmer: Verständnis.');
        else if (b < 0) await s('»Meine Mutter hat es überlebt, Herr Kommissar. Wie Sie gesagt haben.« Er berührt den Verband. »Ich auch. Fast.«');
        else await s('»Die Ärzte sagen, das Auge bleibt. Der Rest nicht.« Er zuckt mit der Schulter. »Ich habe nie gut ausgesehen. Jetzt habe ich eine Ausrede.«');
      } },
      { id: 'hamburg', label: 'Clara Wendt …', run: async s => {
        await s('»Sie ist in Hamburg. Ich weiß es. Ich fahre hin, mit Ihnen oder ohne Sie.«');
        const i = await RH.choose('Brandt meint es ernst.', ['Warten Sie. Wir fahren zusammen, wenn es so weit ist.', 'Sie fahren nirgendwohin, Brandt.'], { who: 'Voss', cancel: false });
        f().o2_brandt = i === 0 ? 'versprochen' : 'verboten';
        if (i === 0) await s('»Zusammen.« Er wiederholt das Wort, als müsse er es auswendig lernen. »Gut. Aber nicht zu lange, Herr Kommissar.«');
        else await s('»Sie haben mir einmal verboten mitzukommen.« Er steht auf. »Sehen Sie, wie gut das funktioniert hat.«');
      } }
    ], { v: 'bandage', byeLine: '»Ich sortiere noch die Akten. Das kann ich mit einem Auge.«' });

  const RUTH_POST = {
    tip: '»Meine Geschichte über Rabenhorst stand auf Seite eins. Am nächsten Tag rief jemand beim Verleger an. Seitdem schreibe ich über Hundeausstellungen.«',
    deal: '»Ich habe meinen Teil erledigt, Voss. Ihr Herr aus dem Ministerium heißt nicht so, wie er sich nennt. Aber er fährt jeden Freitag nach Hamburg. Erste Klasse, Abteil drei.«'
  };
  const ruthPost = () => talk('ruth',
    () => RUTH_POST[f().o_press] + (ending() === 'B' ? ' »Und dann druckt mein eigenes Blatt Ihr Buch. Ihren Namen. Ich habe es aus der Zeitung erfahren, Voss. Aus meiner eigenen Zeitung.«' : ''),
    [
      { id: 'ally', label: 'Arbeiten Sie weiter mit mir?', run: async s => {
        const i = await RH.choose('Ruth Adler zündet sich die nächste Zigarette an.', ['Ja. Die Spur führt nach Hamburg.', 'Es ist zu gefährlich. Hören Sie auf.'], { who: 'Voss', cancel: false });
        f().o2_ruth = i === 0 ? 'verbuendet' : 'gewarnt';
        if (i === 0) { await s('»Hamburg. Ich habe eine Kusine in Altona und einen Presseausweis, der dort nichts gilt. Das wird ein Spaß.«'); if (f().o_press === 'deal') { f().o2_train = true; RH.toast('Neuer Fall an der Pinnwand: {Der Freitagszug}'); } }
        else await s('»Zu gefährlich.« Sie lacht. »Das hat mein Chefredakteur auch gesagt. Ich schreibe jetzt über Hunde, Voss. Sehen Sie, wie gefährlich das ist?«');
      } }
    ], { byeLine: '»Ich finde allein hinaus. Wie immer.«' });

  /* ======================================================== Missionen */
  // Fälle an der Pinnwand nach dem Prolog. start() ergänzen, sobald ein Fall spielbar ist.
  const STORY_TEASER = {
    A: 'Clara Wendt ist flüchtig. Brandt will nach Hamburg, mit dir oder ohne dich.',
    B: 'Ohne Dienstmarke öffnet dir in Hamburg niemand die Tür. Du wirst andere Türen finden müssen.',
    C: 'Der Orden hat dich befördert. In Hamburg erwartet man dich als Freund.',
    D: 'Bruder Voss. Die Einladung nach Hamburg ist mit einem einzigen Buchstaben unterschrieben: S.',
    E: 'Clara hat Seelhorsts Adresse. Du hast sie ihr gegeben.'
  };
  RH.MISSIONS = [
    { id: 'akte2', kind: 'story', title: 'Akte II: Das Haus in Hamburg', place: 'Hamburg, Februar 1932',
      teaser: () => 'Ein Toter in der Speicherstadt, nach dem Muster des Lehrmeisters. Neben ihm ein achtes Siegel, das zu keiner der sieben Künste gehört.\n\n' + STORY_TEASER[ending()] },
    { id: 'lindner', kind: 'side', title: 'Die Akte Lindner', place: 'Kreuzberg, im eigenen Haus', when: () => f().o2_files,
      teaser: () => 'Drei feuchte Kisten, ein ertrunkener Detektiv und eine Versicherungssache von 1920. Wilhelm Lindner hat vier Zeugen des Brandes gesucht. Wie viele hat er gefunden?' },
    { id: 'zimmer14', kind: 'side', title: 'Zimmer 14', place: 'Hotel Fortuna, gegenüber',
      teaser: () => 'Ein Handelsvertreter, tot in einem von innen verriegelten Zimmer. Auf dem Tisch ein Schachbrett, auf dem genau ein Zug fehlt. Die Leuchtschrift vor deinem Fenster gehört zu diesem Hotel.' },
    { id: 'pfandschein', kind: 'side', title: 'Der Pfandschein', place: 'Leihhaus am Halleschen Tor',
      teaser: () => 'Jemand hat einen Siegelring mit sieben Kreisen versetzt. Der Pfandschein ist auf deinen Namen ausgestellt. Du warst nie in diesem Leihhaus.' },
    { id: 'freitagszug', kind: 'side', title: 'Der Freitagszug', place: 'Lehrter Bahnhof', when: () => f().o2_train,
      teaser: () => 'Freitag, 18:12 Uhr. Ruth Adlers Spur: ein Herr mit Siegelring, jeden Freitag erster Klasse nach Hamburg, Abteil drei. Vier Stunden Fahrt, um herauszufinden, wer er ist.' }
  ];
  RH.missionsAvailable = () => RH.MISSIONS.filter(m => !m.when || m.when());

  const ENDING_NAME = { A: 'I – Feuer', B: 'II – Der Handel', C: 'III – Asche', D: 'IV – Die Stille Feder', E: 'V – Verbündete' };

  /* ============================================== Übergabe an Akte II */
  RH.AKTE1_KEY = 'rabenhorst_akte1';
  RH.akte1Record = function (S) {
    const fl = S.f, e = fl.ending || 'B';
    const pick = re => { const o = {}; for (const k in fl) if (re.test(k)) o[k] = fl[k]; return o; };
    return {
      v: 1, ending: e, ambush: fl.ambush || null,
      voss: { A: 'beurlaubt', B: 'entlassen', C: 'kriminalrat', D: 'kriminalrat_orden', E: 'vermisst' }[e],
      clara: { A: 'fluechtig', B: 'fluechtig', C: 'fluechtig', D: 'tot', E: 'verbuendet' }[e],
      brandt: { A: 'entstellt', B: 'belastungszeuge', C: 'tot', D: 'versetzt', E: 'sucht' }[e],
      bullets: fl.bullets === undefined ? 6 : fl.bullets, shotLock: !!fl.shotLock,
      diary: (S.diary || []).length, details: Object.keys(fl.seen || {}).length, time: Math.round(S.time || 0),
      office: pick(/^o_(?!topics)/), hub: pick(/^o2_/)
    };
  };
  RH.writeAkte1 = function (rec) {
    try {
      if (!rec && RH.S && RH.S.f.akte1) rec = Object.assign({}, RH.S.f.akte1, { hub: RH.akte1Record(RH.S).hub });
      if (rec) localStorage.setItem(RH.AKTE1_KEY, JSON.stringify(rec));
    } catch (e) { /* privater Modus */ }
  };
  // Aus dem Endstand des Prologs wird ein neuer Spielstand im Büro
  RH.makeHubState = function (S) {
    const fl = S.f, N = RH.newState();
    N.room = 'buero_voss'; N.px = 8.95 * TS; N.py = 5 * TS + 12; N.dir = 3; N.playing = true;
    N.time = S.time; N.clock = 0; N.hintsUsed = S.hintsUsed;
    N.inv = RH.STARTING_ITEMS.slice(); N.docs = S.docs.slice(); N.diary = S.diary.slice(); N.visited = ['buero', 'buero_voss'];
    N.f = { prologDone: true, tutorialShown: true, metCorvus: true, o_office: !!fl.o_office };
    for (const k in fl) if (/^o_/.test(k)) N.f[k] = fl[k];
    ['ending', 'ambush', 'bullets', 'shotLock', 'shadowAimed', 'shadowSeen', 'seen'].forEach(k => { if (fl[k] !== undefined) N.f[k] = fl[k]; });
    N.f.akte1 = RH.akte1Record(S);
    return N;
  };

  /* ===================================================== Pinnwand-Ansicht */
  const VICTIMS = [
    ['Augustin Falk', 'Philologe', '9. November', 'I · Grammatica', 'Zuhause am Schreibtisch. Der Mund mit schwarzem Faden vernäht. Auf der Brust ein Zettel: »schweigen – schwieg – geschwiegen«.'],
    ['Eberhard Lind', 'Landgerichtsrat', '15. November', 'III · Rhetorica', 'Erhängt im leeren Schwurgerichtssaal in Moabit. In der Hand die Grabrede, die er 1919 in Rabenhorst gehalten hat.'],
    ['Dorothea Krell', 'Bankierswitwe', '22. November', 'IV · Arithmetica', 'Am Rechenrahmen sitzend. Drei Kugeln mit ihrem eigenen Blut rot gefärbt.'],
    ['Cornelius Weyde', 'Dirigent', '29. November', 'V · Musica', 'Mit einer Violinsaite erdrosselt, im Orchestergraben der Staatsoper Unter den Linden.'],
    ['Friederike Asch', 'Architektin', '6. Dezember', 'VI · Geometria', 'In einem mit Kreide gezogenen Kreis. Der Zirkel steckt in ihrer Brust.'],
    ['Beatrix Holm', 'Astronomin', '13. Dezember', 'VII · Astronomia', 'Unter der Kuppel der Sternwarte Treptow. Auf ihren Augen zwei Silbermünzen.']
  ];

  function preItems() {
    const it = [];
    it.push({ id: 'map', kind: 'map', x: 22, y: 22, w: 78, h: 56, label: 'Stadtplan',
      title: 'Stadtplan von Berlin', text: 'Sechs Nadeln, sechs Tatorte: Charlottenburg, Moabit, Grunewald, Unter den Linden, Wedding, Treptow.\n\nKein Muster in der Geografie, keine Linie, kein Kreis. Du hast nächtelang danach gesucht.\n\nDas Muster liegt woanders. Nicht auf der Karte. In der Zeit.' });
    it.push({ id: 'clip', kind: 'clip', x: 22, y: 90, w: 78, h: 54, label: 'Zeitung',
      title: 'Berliner Morgenpost, 14. Dezember 1931', text: '{DER LEHRMEISTER SCHLÄGT ZUM SECHSTEN MAL ZU}\n\nAuch Astronomin Holm tot · Polizei ratlos · »Ein Mörder mit Bildung«, sagt ein Professor der Universität\n\nAm Rand, mit Brandts Bleistift: »Woher weiß die Presse von den Siegeln? Das stand in keinem Bericht.«' });
    VICTIMS.forEach((v, i) => {
      it.push({ id: 'v' + i, kind: 'photo', x: 112 + (i % 3) * 48, y: 22 + Math.floor(i / 3) * 70, w: 42, h: 56, label: v[0], sub: v[3], seed: i + 3,
        title: v[3] + ' – ' + v[0], text: '{' + v[0] + '}, ' + v[1] + '\n† ' + v[2] + ' 1931\n\n' + v[4] + '\n\nAm Tatort fehlte ein Messingsiegel aus dem Besitz des Opfers.\n\n1919: Mitglied im Rat des Kollegs Rabenhorst.' });
    });
    it.push({ id: 'kessler', kind: 'card', x: 256, y: 22, w: 60, h: 56, label: 'Dialectica', red: true,
      title: 'II · Dialectica – noch frei', text: 'Die siebte Kunst fehlt: {Dialectica}, die Kunst des Urteils.\n\nDas letzte lebende Ratsmitglied ist {Albrecht Kessler}, 81, früher Großmeister des Kollegs. Seit gestern Abend ist er unauffindbar. Seine Haushälterin sagt, er habe einen Brief bekommen und dann sehr lange am Fenster gestanden.\n\nDarunter, in deiner eigenen Schrift: »Wir sind zu spät.«' });
    it.push({ id: 'lehrer', kind: 'dark', x: 322, y: 22, w: 62, h: 44, label: 'Lehrmeister',
      title: 'Der Lehrmeister', text: 'Ein leeres Blatt, in der Mitte ein Fragezeichen. Darunter die wenigen Dinge, die du weißt:\n\n· gebildet, geduldig, ortskundig\n· kennt das Kolleg Rabenhorst von innen\n· schreibt dir Briefe. Nur dir. Warum dir?\n· tötet nicht aus Wut. Er {unterrichtet}.' });
    it.push({ id: 'rabenhorst', kind: 'photo2', x: 266, y: 92, w: 114, h: 64, label: 'Kolleg Rabenhorst',
      title: 'Fotografie: Kolleg Rabenhorst, Uckermark', text: 'Aufgenommen 1914, zum fünfzigjährigen Bestehen. Die Schüler stehen in Reihen vor dem Portal. Einer von ihnen bist du, zweite Reihe, dritter von links, vierzehn Jahre alt.\n\nIm Dezember 1919 brannte der Ostflügel. Zwei Tote: die Schülerin Clara Wendt und der Hausmeister Ignaz Brenner. Ein Primaner wurde bewusstlos im Schnee gefunden.\n\nDer Primaner warst du. An die Nacht hast du keine Erinnerung. Nur an den Geruch von Petroleum.' });
    it.push({ id: 'siegel', kind: 'note', x: 112, y: 162, w: 90, h: 34, label: 'Die Siegel',
      title: 'Notiz: Die Siegel', text: 'Messingscheiben, handtellergroß, je eine pro Kunst. Das Kolleg verlieh sie 1919 an die sieben Ratsmitglieder.\n\nTrivium: Grammatica, Dialectica, Rhetorica.\nQuadrivium: Arithmetica, Musica, Geometria, Astronomia.\n\nSechs Siegel sind verschwunden. Wer sammelt sie? Und wofür braucht man alle sieben?' });
    it.push({ id: 'brandt', kind: 'note', x: 210, y: 162, w: 82, h: 34, label: 'Brandts Zettel', yellow: true,
      title: 'Zettel in Brandts Schrift', text: '»Herr Kommissar,\n\nich habe alle Graveure in Berlin abtelefoniert. Keiner hat je solche Siegel angefertigt. Einer meinte, so arbeite man nur noch in Hamburg oder in Prag, in alten Logenwerkstätten.\n\nIch bleibe dran.\nP. B.«' });
    it.push({ id: 'warum', kind: 'note', x: 300, y: 164, w: 80, h: 32, label: 'Warum ich?',
      title: 'Deine eigene Notiz', text: 'Warum schreibt er mir? Warum nicht der Mordkommission, nicht der Presse, nicht dem Polizeipräsidenten?\n\nWeil ich in Rabenhorst war.\n\nWeil ich mich nicht erinnere.' });
    it.strings = [['v0', 'rabenhorst'], ['v1', 'rabenhorst'], ['v2', 'rabenhorst'], ['v3', 'rabenhorst'], ['v4', 'rabenhorst'], ['v5', 'rabenhorst'], ['kessler', 'rabenhorst'], ['lehrer', 'kessler'], ['map', 'clip'], ['siegel', 'kessler']];
    return it;
  }

  function postItems() {
    const it = [], fl = f();
    const av = RH.missionsAvailable();
    const story = av.filter(m => m.kind === 'story'), side = av.filter(m => m.kind === 'side');
    story.forEach((m, i) => it.push({ id: 'm_' + m.id, kind: 'mission', m, x: 22, y: 34 + i * 60, w: 150, h: 72, label: m.title, sub: m.place, red: true }));
    side.forEach((m, i) => it.push({ id: 'm_' + m.id, kind: 'mission', m, x: 186 + (i % 2) * 98, y: 34 + Math.floor(i / 2) * 56, w: 92, h: 50, label: m.title, sub: m.place }));
    const e = ending(), rec = fl.akte1 || {};
    it.push({ id: 'akte1', kind: 'closed', x: 22, y: 122, w: 150, h: 70, label: 'Akte I: Die siebte Lektion', sub: 'Ende ' + ENDING_NAME[e],
      title: 'Akte I: Die siebte Lektion – abgeschlossen', text: () => {
        const amb = { shot: 'erschossen', spared: 'verschont, geflohen', stabbed: 'hat dich niedergestochen' }[rec.ambush || fl.ambush] || 'unbekannt';
        let t = '{Ende ' + ENDING_NAME[e] + '}\n\nDer Mann im Uhrturm: ' + amb + '.\nTagebuchseiten: ' + (rec.diary !== undefined ? rec.diary : RH.S.diary.length) + ' / 12.\nUntersuchte Details: ' + (rec.details || 0) + '.\n\n';
        t += { truth: 'Brandt wusste, wohin du fährst. Er ist dir trotzdem gefolgt.', lie: 'Du hast Brandt belogen. Er ist dir trotzdem gefolgt.', insurance: 'Brandt hatte deinen versiegelten Umschlag. Er hat ihn nie abgegeben.' }[fl.o_brandt] || 'Du bist gegangen, ohne Brandt etwas zu sagen. Er ist dir gefolgt.';
        if (fl.o_press === 'tip') t += '\nRuth Adler hat über Rabenhorst geschrieben. Clara hat es gelesen.';
        return t;
      } });
    if (fl.o2_files) it.push({ id: 'kisten', kind: 'note', x: 186, y: 152, w: 90, h: 40, label: 'Lindners Kisten', yellow: true,
      title: 'Aktendeckel aus Lindners Kisten', text: '»Nordstern-Versicherung ./. Kolleg Rabenhorst. Brandsache 1919.\nZeugen: 4. Lebend: ?\n\n1. Hausmeister Brenner – tot\n2. Küchenmädchen M. Kühn – tot?\n3. Primaner H. V. – Gedächtnisverlust\n4. ––––––––«\n\nDer vierte Name ist mit Tinte geschwärzt. Nicht von Wilhelm Lindner: Die Tinte ist neuer.' });
    it.strings = it.some(i => i.id === 'kisten') ? [['kisten', 'm_lindner']] : [];
    it.header = 'OFFENE FÄLLE';
    return it;
  }

  class Pinboard {
    constructor(res) {
      this.transparent = false; this.pauseTimers = true; this.res = res; this.t = 0; this.sel = 0;
      this.items = post() ? postItems() : preItems();
      this.busy = false;
    }
    close() { RH.audio.sfx('back'); RH.pop(this); this.res(); }
    async open(it) {
      if (this.busy) return;
      this.busy = true;
      RH.audio.sfx('paper');
      const fl = f(); (fl.o_pins || (fl.o_pins = {}))[it.id] = true;
      if (it.kind === 'mission') {
        const m = it.m;
        await RH.showDoc({ title: m.title, text: '{' + m.place + '}\n\n' + m.teaser() + '\n\n' + (m.start ? 'Bereit.' : '{Dieser Fall wird in einer späteren Version spielbar.}') });
        if (m.start) {
          const i = await RH.choose('Diesen Fall übernehmen?', ['Fall übernehmen.', 'Noch nicht.'], { who: 'Voss' });
          if (i === 0) { this.close(); await m.start(); }
        }
      } else {
        await RH.showDoc({ title: it.title, text: typeof it.text === 'function' ? it.text() : it.text });
      }
      this.busy = false;
    }
    neighbour(dx, dy) {
      const a = this.items[this.sel], ax = a.x + a.w / 2, ay = a.y + a.h / 2;
      let best = -1, bd = 1e9;
      this.items.forEach((b, i) => {
        if (i === this.sel) return;
        const vx = b.x + b.w / 2 - ax, vy = b.y + b.h / 2 - ay;
        const along = vx * dx + vy * dy; if (along <= 4) return;
        const d = along + Math.abs(vx * dy - vy * dx) * 2;
        if (d < bd) { bd = d; best = i; }
      });
      if (best >= 0) { this.sel = best; RH.audio.sfx('tick'); }
    }
    update(dt, top) {
      this.t += dt;
      if (!top || this.busy) return;
      const m = RH.input.mouse;
      if (RH.hit('back') || m.rclicked) { this.close(); return; }
      if (RH.hit('left')) this.neighbour(-1, 0);
      if (RH.hit('right')) this.neighbour(1, 0);
      if (RH.hit('up')) this.neighbour(0, -1);
      if (RH.hit('down')) this.neighbour(0, 1);
      this.items.forEach((it, i) => {
        if (RH.ui.mouseIn(it.x, it.y, it.w, it.h)) {
          if (m.moved && this.sel !== i) { this.sel = i; }
          if (m.clicked) { this.sel = i; this.open(it); }
        }
      });
      if (RH.hit('act')) this.open(this.items[this.sel]);
    }
    drawItem(c, it, hot) {
      const lift = hot ? -1 : 0, x = it.x, y = it.y + lift, w = it.w, h = it.h;
      c.globalAlpha = 0.45; G.rect(c, x + 2, y + 3, w, h, '#1a0e08'); c.globalAlpha = 1;
      const seen = f().o_pins && f().o_pins[it.id];
      if (it.kind === 'photo') {
        G.rect(c, x, y, w, h, '#e8e2d2'); G.rect(c, x + 3, y + 3, w - 6, h - 20, '#3e3a3c');
        const cx = x + w / 2, s = it.seed;
        G.circle(c, cx, y + 16, 6, '#6a6266'); G.rect(c, cx - 9, y + 23, 18, h - 40, '#56504f');
        G.px(c, cx - 2, y + 15, '#2a2628'); G.px(c, cx + 2, y + 15, '#2a2628');
        if (s % 2) G.hl(c, cx - 3, y + 11, 6, '#2a2628');
        F.draw(c, it.label.split(' ').pop(), cx, y + h - 16, P.k1, { align: 'center' });
        F.draw(c, it.sub.split(' · ')[0], cx, y + h - 8, P.r2, { align: 'center' });
      } else if (it.kind === 'photo2') {
        G.rect(c, x, y, w, h, '#e8e2d2'); G.rect(c, x + 4, y + 4, w - 8, h - 16, '#4a4648');
        const bx = x + 4, by = y + 4, bw = w - 8, bh = h - 16;
        G.rect(c, bx, by, bw, bh * 0.55, '#6a6a70');
        G.rect(c, bx + 10, by + 14, bw - 20, bh - 14, '#2a282c'); G.rect(c, bx + bw / 2 - 5, by + 4, 10, bh - 4, '#222024');
        G.rect(c, bx + bw / 2 - 7, by + 2, 14, 3, '#222024');
        for (let k = 0; k < 6; k++) G.rect(c, bx + 16 + k * 13, by + 24, 4, 5, '#4a464c');
        for (let k = 0; k < 18; k++) G.px(c, bx + 8 + k * 5, by + bh - 4, '#141216');
        F.draw(c, 'Rabenhorst 1914', x + w / 2, y + h - 11, P.k1, { align: 'center' });
      } else if (it.kind === 'map') {
        G.rect(c, x, y, w, h, '#d8ccaa'); G.frame(c, x, y, w, h, '#a89a74');
        for (let k = 0; k < 9; k++) G.line(c, x + 2, y + 6 + k * 6, x + w - 3, y + 4 + k * 6 + (k % 3), '#c0b490');
        for (let k = 0; k < 7; k++) G.line(c, x + 6 + k * 11, y + 2, x + 4 + k * 11, y + h - 3, '#c0b490');
        G.line(c, x + 4, y + 30, x + 30, y + 26, '#7a9ab0'); G.line(c, x + 30, y + 26, x + 50, y + 34, '#7a9ab0'); G.line(c, x + 50, y + 34, x + w - 4, y + 30, '#7a9ab0');
        [[12, 14], [28, 22], [10, 40], [40, 28], [36, 10], [66, 44]].forEach(([px, py]) => { G.circle(c, x + px, y + py, 2, P.r3); G.px(c, x + px - 1, y + py - 1, P.r4); });
        F.draw(c, 'BERLIN', x + w - 4, y + h - 10, P.w2, { align: 'right' });
      } else if (it.kind === 'clip') {
        G.rect(c, x, y, w, h, '#d8d2c0'); G.rect(c, x + 3, y + 3, w - 6, 9, '#2a2628');
        F.draw(c, 'LEHRMEISTER', x + w / 2, y + 4, '#d8d2c0', { align: 'center' });
        for (let k = 0; k < 6; k++) G.hl(c, x + 4, y + 16 + k * 5, w - 8 - (k % 2) * 10, '#8a847a');
        G.rect(c, x + w - 24, y + 16, 20, 16, '#6a6466');
      } else if (it.kind === 'card' || it.kind === 'dark') {
        const dark = it.kind === 'dark';
        G.rect(c, x, y, w, h, dark ? '#1e1c22' : '#e2d8bc'); if (it.red) G.frame(c, x + 2, y + 2, w - 4, h - 4, P.r3);
        F.draw(c, dark ? '?' : 'II', x + w / 2, y + (dark ? 8 : 10), dark ? P.r4 : P.r2, { align: 'center', scale: 2 });
        F.draw(c, it.label, x + w / 2, y + h - 12, dark ? P.p3 : P.k1, { align: 'center' });
      } else if (it.kind === 'note') {
        G.rect(c, x, y, w, h, it.yellow ? '#e0d090' : '#e6e0cc'); G.hl(c, x, y + h - 1, w, '#a8a07c');
        F.draw(c, it.label, x + 5, y + 4, P.w1);
        for (let k = 0; k < Math.floor((h - 14) / 5); k++) G.hl(c, x + 5, y + 15 + k * 5, w - 12 - (k * 7) % 20, '#8a8470');
      } else if (it.kind === 'mission' || it.kind === 'closed') {
        const closed = it.kind === 'closed';
        G.rect(c, x, y, w, h, closed ? '#c8bea2' : '#e6e0cc');
        if (it.red) G.rect(c, x, y, w, 4, P.r2);
        const lines = F.wrap(it.label, w - 10);
        F.draw(c, lines.join('\n'), x + 5, y + 7, P.k1, { lh: 9 });
        F.draw(c, F.wrap(it.sub, w - 10).join('\n'), x + 5, y + 9 + lines.length * 9, P.w2, { lh: 9 });
        if (closed) {
          const sw = F.measure('GESCHLOSSEN') + 8;
          c.save(); c.translate(x + w - sw - 6, y + h - 16); c.rotate(-0.14);
          G.frame(c, 0, 0, sw, 12, P.r3); F.draw(c, 'GESCHLOSSEN', sw / 2, 3, P.r3, { align: 'center' }); c.restore();
        } else if (!it.m.start) {
          F.draw(c, 'in Vorbereitung', x + w - 5, y + h - 11, P.s3, { align: 'right' });
        }
      }
      if (!seen && !(it.kind === 'closed')) G.circle(c, x + w - 4, y + 4, 2, P.y3);
      G.circle(c, x + w / 2, y + 1, 2, P.r3); G.px(c, x + w / 2 - 1, y, P.r4);
      if (hot) G.frame(c, x - 2, y - 2, w + 4, h + 4, P.y3);
    }
    render(c) {
      const t = this.t;
      G.rect(c, 0, 0, W, H, '#0c0e10');
      c.drawImage(RH.spr('corkboard', W - 16, H - 14, cc => {
        G.rect(cc, 0, 0, W - 16, H - 14, P.w1); G.rect(cc, 4, 4, W - 24, H - 22, '#6a4a30');
        G.noise(cc, 4, 4, W - 24, H - 22, ['#5a3e28', '#7a5a3a', '#4e3622'], 0.3, 17);
      }), 8, 6);
      const byId = {}; this.items.forEach(i => { byId[i.id] = i; });
      if (this.items.header) { G.rect(c, W / 2 - 50, 12, 100, 14, '#e6e0cc'); F.draw(c, this.items.header, W / 2, 15, P.k1, { align: 'center' }); }
      // rote Fäden
      for (const [a, b] of (this.items.strings || [])) {
        const A_ = byId[a], B_ = byId[b]; if (!A_ || !B_) continue;
        const x0 = A_.x + A_.w / 2, y0 = A_.y + 1, x1 = B_.x + B_.w / 2, y1 = B_.y + 1;
        let px = x0, py = y0;
        for (let k = 1; k <= 12; k++) { const u = k / 12; const x = U.lerp(x0, x1, u), y = U.lerp(y0, y1, u) + Math.sin(u * Math.PI) * 8; G.line(c, px, py, x, y, P.r2); px = x; py = y; }
      }
      this.items.forEach((it, i) => { if (i !== this.sel) this.drawItem(c, it, false); });
      const s = this.items[this.sel]; if (s) this.drawItem(c, s, true);
      // warmes Lampenlicht, Rand dunkel
      const g = c.createRadialGradient(W * 0.45, H * 0.4, 20, W / 2, H / 2, W * 0.7);
      g.addColorStop(0, 'rgba(255,200,120,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0.55)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      RH.postFX(c, t, 0);
      c.drawImage(RH.vignette(), 0, 0);
      if (s) {
        RH.ui.panel(c, 8, H - 22, W - 16, 18);
        const full = s.label + (s.sub && s.kind !== 'photo' ? ' · ' + s.sub : '');
        F.draw(c, F.measure(full) < W - 150 ? full : s.label, 16, H - 17, P.y3);
        F.draw(c, '[E] lesen  [Esc] zurück', W - 16, H - 17, P.s4, { align: 'right' });
      }
    }
  }
  RH.openPinboard = () => new Promise(res => RH.push(new Pinboard(res)));

  /* ================================================== Ziele und Hinweise */
  RH.hubActive = () => !!(RH.world && RH.world.def && RH.world.def.hub && RH.scenes.indexOf(RH.world) >= 0);
  const HUB_GOALS = [
    { id: 'h_brief', title: 'Den Umschlag auf meinem Schreibtisch lesen', when: () => !post() && !f().o_letter,
      tiers: ['Auf meinem Schreibtisch liegt ein Umschlag ohne Marke. Mein Zimmer: durch den Gemeinschaftsraum, die Tür geradeaus.'] },
    { id: 'h_wand', title: 'Die Pinnwand durchgehen', when: () => !post() && !f().o_board,
      tiers: ['Die Pinnwand in meinem Zimmer: sechs Tote, ein Haus, eine Frage. Vielleicht sehe ich heute etwas, das ich gestern übersehen habe.'] },
    { id: 'h_leute', title: 'Mit Brandt, Frau Lindner oder der Reporterin reden', when: () => !post() && !(f().o_brandt && f().o_greta && f().o_press),
      tiers: ['Frau Lindner sitzt am Empfang, die Reporterin raucht im Gemeinschaftsraum, Brandt tippt in seinem Zimmer, rechts durch die Seitentür. Was ich ihnen sage, werden sie nicht vergessen.'] },
    { id: 'h_los', title: 'Nach Rabenhorst aufbrechen (Ausgang beim Empfang)', when: () => !post() && f().o_letter,
      tiers: ['22:30 Uhr in Rabenhorst. Bis in die Uckermark sind es zwei Stunden. Am Empfang vorbei ins Treppenhaus, dann der Wagen.'] },
    { id: 'h_fall', title: 'An der Pinnwand einen Fall wählen', when: () => post(),
      tiers: ['Die Pinnwand in meinem Zimmer. Hamburg, die kleinen Fälle, und die abgeschlossene Akte Rabenhorst. Was als Nächstes kommt, entscheide ich dort.'] },
    { id: 'h_reden', title: 'Mit den anderen sprechen', when: () => post() && !(f().o_topics || {})['greta.next'],
      tiers: ['Frau Lindner wartet am Empfang mit dem Tee. Sie wartet immer.'] }
  ];
  RH.hubGoals = () => HUB_GOALS.filter(h => { try { return h.when(); } catch (e) { return false; } });
  RH.hubHint = async function () {
    const g = RH.hubGoals();
    if (!g.length) { await voss('Nichts Dringendes.'); return; }
    const i = await RH.choose('Was steht an?', g.map(h => h.title).concat(['Schon gut.']), { who: 'Voss' });
    if (i < 0 || i >= g.length) return;
    await voss(g[i].tiers[0]);
  };
  RH.journalHeader = () => RH.hubActive() ? (post() ? 'Berlin, Januar 1932 · Detektei Lindner' : 'Berlin, 21. Dezember 1931 · ' + RH.clockText()) : null;

  /* ================================================================ Räume */
  // Drei Räume mit Zoom 2: Empfang + Gemeinschaftsraum, Zimmer Voss, Zimmer Brandt.
  // Nachts (vor dem Prolog) Regen und Leuchtschrift, bei der Rückkehr im Januar Abenddämmerung.
  const absent = () => post() && ending() !== 'A';
  const dusk = () => post();
  const mapOf = (w, h, wallRows, fill, extra) => {
    const m = [];
    for (let y = 0; y < h; y++) {
      const row = [];
      for (let x = 0; x < w; x++) row.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? '#' : y <= wallRows ? 'W' : fill(x, y));
      m.push(row);
    }
    if (extra) extra(m);
    return m.map(r => r.join(''));
  };
  const winBeam = (x, len, ph) => ({
    x: () => x + (dusk() ? 0.1 : 0), y: 2.85, w: 1.3, len, glow: 0.5,
    skew: () => dusk() ? 1.9 : 0.7,
    c: () => dusk() ? [255, 168, 112] : [128, 148, 210],
    i: t => dusk() ? 0.36 + 0.05 * Math.sin(t * 0.2 + ph) : 0.24 + 0.07 * Math.sin(t * 0.27 + ph) + 0.04 * Math.sin(t * 0.71 + ph * 2)
  });
  // Scheinwerfer eines vorbeifahrenden Wagens (nur nachts), etwa alle 23 s
  const carBeam = (x, len, ph) => ({
    x: t => x + (((t + ph) % 23) / 2.4) * 1.6 - 0.8, y: 2.85, w: 1.0, len, glow: 0.6,
    skew: t => (((t + ph) % 23) / 2.4) * 3 - 1.5, c: [255, 236, 196],
    i: t => { if (dusk()) return 0; const u = ((t + ph) % 23) / 2.4; return u < 1 ? 0.4 * Math.sin(u * Math.PI) : 0; }
  });
  const hubAmbient = { get ambient() { return dusk() ? [100, 84, 96] : [70, 63, 80]; } };
  const hubBase = (o) => Object.assign(Object.defineProperties({}, Object.getOwnPropertyDescriptors(hubAmbient)),
    { hub: true, zoom: 2, flashlight: false, storm: false, music: 'office', playerLight: 30, playerLightI: 0.12 }, o);

  const brandtDesk = async () => {
    const e = ending();
    if (!absent()) { await say('Brandts Schreibtisch. Ordentlicher als deiner. Vernehmungsprotokolle, eine Thermoskanne, ein gerahmtes Foto seiner Mutter mit Weihnachtsstern.'); return; }
    if (e === 'B') { await say('Der Schreibtisch ist leer geräumt. Nur ein Zettel liegt noch da, beschwert mit der Thermoskanne.'); await RH.showDoc('o_ausschuss'); }
    else if (e === 'C') {
      await say('Sein Hut liegt auf dem Schreibtisch. Daneben ein schwarzes Band, das Frau Lindner hingelegt hat. Auf der Schreibunterlage noch seine Handschrift: »Graveure Hamburg?? Morgen anrufen.«');
      if (f().o_brandt === 'insurance') await say('In der Schublade liegt dein versiegelter Umschlag. Ungeöffnet. Darin steht ein einziges Wort: Rabenhorst. Er hätte ihn nur abgeben müssen.');
    } else if (e === 'D') { await say('Ein Telegramm, mit einer Reißzwecke an der Tischplatte befestigt.'); await RH.showDoc('o_telegramm'); }
    else { await say('Unter Brandts Lampe liegt ein Zettel. Die Lampe brennt. Jemand war heute Nacht hier.'); await RH.showDoc('o_brandt_e'); }
  };
  const brandtNpc = (x, y) => ({ id: 'brandt', t: 'npc2', who: 'brandt', x, y, show: () => !absent(), sync: o => { o.v = post() ? 'bandage' : ''; },
    act: async () => (post() ? brandtPostA() : brandtPre()) });

  /* ---------------------------------------- Empfang und Gemeinschaftsraum */
  RH.ROOMS.buero = hubBase({
    name: 'Detektei Lindner', camTrim: [6, 16], spawn: [15 * TS, 6 * TS + 4],
    map: mapOf(22, 9, 2, x => x < 11 ? 't' : 'p', m => {
      for (let y = 1; y <= 7; y++) m[y][11] = (y === 5 || y === 6) ? 'p' : '#';
      m[8][3] = m[8][4] = 't';                         // Eingang vom Treppenhaus
      for (const x of [17, 18]) m[1][x] = m[2][x] = 'p'; // Tür zu Voss
      m[4][21] = m[5][21] = 'p';                       // Seitentür zu Brandt
    }),
    floors: { t: 'otiles', p: 'oparquet' }, wall: 'ohall',
    beams: [winBeam(7.05, 3.6, 1), winBeam(12.75, 3.4, 3), carBeam(13.0, 3.6, 6)],
    exits: [
      { x: 3, y: 8, w: 2, h: 1, dir: 'down', cond: () => false, deny: () => RH.CS.leaveOffice() },
      { x: 17, y: 1, w: 2, h: 1, dir: 'up', to: 'buero_voss', tx: 6.5, ty: 8, tdir: 3 },
      { x: 21, y: 4, w: 1, h: 2, dir: 'right', to: 'buero_brandt', tx: 1, ty: 4, tdir: 2 }
    ],
    objs: [
      // Empfang
      { t: 'rug', x: 2.6, y: 5.2, rw: 52, rh: 40, col: 'red' },
      { id: 'ausgang', t: 'doormat', x: 3.05, y: 7.1, act: () => RH.CS.leaveOffice() },
      { id: 'lindnertuer', t: 'hdoor', x: 1.4, y: 2, label: 'W. LINDNER', locked: true, ribbon: true,
        act: async () => {
          RH.audio.sfx('locked');
          if (post() && f().o2_files) await say('Wilhelm Lindners Zimmer. Noch immer abgeschlossen. Aber unter der Tür liegt kein Staub mehr. Frau Lindner war drin, um die Kisten zu holen, und hat etwas mitgenommen, das nicht in den Kisten war.');
          else await say('»W. LINDNER«. Über der Klinke hängt ein Trauerflor, elf Jahre alt und ausgeblichen. Frau Lindner hat den einzigen Schlüssel. Du hast nie gefragt, was hinter der Tür ist.');
        } },
      { id: 'kalender', t: 'calendar', x: 3.6, y: 2, oy: -8,
        act: async () => say(post() ? 'Januar 1932. Jemand hat alle Dezemberblätter abgerissen und weggeworfen. Frau Lindner, vermutlich. Sie ist gründlich.' : 'Ein Abreißkalender. 21. Dezember 1931. Wintersonnenwende, die längste Nacht des Jahres. Darunter hat Brandt »Mutter anrufen!« notiert.') },
      { id: 'portraet', t: 'painting', x: 4.75, y: 2, oy: -6, kind: 'portrait', pw: 16, ph: 20,
        act: async () => say('Ein Foto in schwarzem Rahmen: Wilhelm Lindner, Detektiv, mit Melone und zu großem Schnurrbart. Er lächelt, als wüsste er etwas über dich.') },
      { id: 'fenster0', t: 'hwin', x: 6.7, y: 2, oy: -2, seed: 2,
        act: async () => say(dusk() ? 'Abenddämmerung. Die Dächer gegenüber werden schwarz, der Himmel dahinter violett. In der Wohnung unter dem Dach zündet jemand eine Kerze an.' : 'Regen. Gegenüber flackert die Leuchtschrift des Hotel Fortuna. Im Treppenhaus drüben brennt Licht, und auf jedem Absatz steht dieselbe Frau und schaut herüber. Nein. Es sind vier verschiedene Frauen.') },
      { id: 'garderobe', t: 'coatrack', x: 1.05, y: 3.5,
        act: async () => say(absent() ? 'An der Garderobe hängt nur noch dein Mantel. Der Haken daneben ist leer.' : 'Brandts Mantel, noch nass vom Regen. Er ist erst vor einer Stunde gekommen, obwohl du ihn um sechs nach Hause geschickt hast.') },
      { t: 'umbrellastand', x: 2.1, y: 3.4 },
      { t: 'chair', x: 1.1, y: 6.1, face: 'right' },
      { t: 'sidetable', x: 1.2, y: 6.9, item: 'lamp' },
      { t: 'chair', x: 1.1, y: 7.6, face: 'right' },
      { id: 'greta', t: 'npc2', who: 'greta', x: 7.0, y: 3.85,
        act: async () => (post() ? gretaPost() : gretaPre()) },
      { id: 'tresen', t: 'counter', x: 5.4, y: 4.6, prio: false,
        act: async () => say(post() ? 'Das Besucherbuch. Seit Januar stehen drei neue Namen darin. Bei zweien hat Frau Lindner »Ehebruch« notiert, beim dritten nur ein Fragezeichen.' : 'Das Besucherbuch der Detektei. Die letzte Eintragung von Wilhelm Lindner stammt vom 3. März 1920. Darunter, in Frau Lindners steiler Schrift: »21.12.31, 19:40 – Fräulein Adler, Presse. Hat gewartet.«') },
      { id: 'grammophon', t: 'gramophone', x: 9.75, y: 3.5,
        act: async () => say('Frau Lindners Grammophon. Auf dem Teller liegt ein Tango von 1927. Wilhelm hat dazu getanzt, sagt sie. Schlecht, aber gern.') },
      { id: 'sessel', t: 'armchair', x: 8.9, y: 7.1, col: 'green',
        act: async () => say('Ein Sessel für Wartende. Er steht so, dass man die Tür im Blick hat. Alte Detektivgewohnheit, sagt Frau Lindner. Seine, nicht ihre.') },
      { id: 'palme', t: 'plant', x: 10.0, y: 4.0, dead: true,
        act: async () => say('Eine Zimmerpalme. Seit Wilhelm Lindners Tod hat sie niemand gegossen. Sie weigert sich trotzdem zu sterben.') },
      { t: 'hbulb', x: 3.6, y: 2.9, seed: 1, r: 80 },
      { t: 'hbulb', x: 8.2, y: 2.6, seed: 4, r: 70, i: 0.6 },
      // Gemeinschaftsraum
      { id: 'fenster2', t: 'hwin', x: 12.4, y: 2, oy: -2, seed: 4, plant: true,
        act: async () => say(dusk() ? 'Von hier siehst du in die Fenster gegenüber. Eine Frau deckt den Tisch für zwei und räumt dann ein Gedeck wieder ab. Ein Zimmer ist dunkel, und trotzdem bewegt sich dort etwas.' : 'Von hier aus siehst du in die Fenster gegenüber. Ein Mann im Unterhemd rasiert sich. Eine Frau zählt Geld. Ein Zimmer ist dunkel, und trotzdem bewegt sich dort etwas.') },
      { id: 'teeregal', t: 'cupshelf', x: 14.6, y: 2, oy: -10,
        act: async () => say('Tassen, eine Teedose, Kandis. Auf einer Tasse steht »Wilhelm«. Niemand trinkt daraus, und niemand stellt sie weg.') },
      { id: 'vosstuer', t: 'hdoor', x: 17, y: 2, label: 'H. VOSS', act: async () => { RH.world.go('buero_voss', 6.5, 8, 3); } },
      { t: 'hbench', x: 12.25, y: 3.75 },
      { id: 'ruth', t: 'npc2', who: 'ruth', x: 13.55, y: 3.45, solid: false, baseY: 4.9 * TS,
        show: () => post() ? ((f().o_press === 'tip' || f().o_press === 'deal') && ending() !== 'E') : !f().o_ruthLeft,
        act: async () => (post() ? ruthPost() : ruthPre()) },
      { id: 'zeitung', t: 'cafetable', x: 13.0, y: 6.0, item: 'paper',
        act: async () => say(post() ? 'Eine Zeitung vom Januar. Auf Seite drei, ganz klein: »Kolleg Rabenhorst endgültig geschlossen. Gelände soll verkauft werden. Käufer unbekannt.«' : 'Die Morgenpost von heute: »Lehrmeister: Polizei tappt im Dunkeln.« Jemand hat das Kreuzworträtsel angefangen und bei »Kunst des Urteils, zehn Buchstaben« aufgehört.') },
      { id: 'patience', t: 'cafetable', x: 16.4, y: 6.9, item: 'cards',
        act: async () => say('Eine angefangene Patience. Frau Lindner legt sie jeden Abend, und jeden Abend geht sie nicht auf. Sie sagt, das sei der Sinn der Sache.') },
      { id: 'ofen', t: 'stove', x: 19.55, y: 3.7,
        act: async () => say('Der Kanonenofen. Frau Lindner heizt ihn jeden Abend, obwohl du nie darum gebeten hast. Es riecht nach Briketts und nassem Wollstoff.') },
      { t: 'crate', x: 19.9, y: 7.0 },
      { t: 'plant', x: 18.9, y: 7.4 },
      { t: 'hsidedoor', x: 20.95, y: 5, side: 'right', solid: false },
      { t: 'hbulb', x: 15.4, y: 2.9, seed: 2, r: 86 },
      { t: 'hbulb', x: 19.3, y: 2.7, seed: 3, r: 60, i: 0.5 }
    ]
  });

  /* ------------------------------------------------------- Zimmer Voss */
  RH.ROOMS.buero_voss = hubBase({
    name: 'Detektei Lindner · Zimmer Voss', camTrim: [4, 16], spawn: [6.5 * TS, 7 * TS + 4],
    map: mapOf(13, 10, 3, () => 'p', m => { m[9][6] = m[9][7] = 'p'; }),
    floors: { p: 'oparquet' }, wall: 'ovoss',
    beams: [Object.assign(winBeam(8.45, 4.6, 2), { y: 3.0 }), Object.assign(carBeam(8.6, 4.4, 11), { y: 3.0 })],
    exits: [{ x: 6, y: 9, w: 2, h: 1, dir: 'down', to: 'buero', tx: 17.5, ty: 3, tdir: 0 }],
    objs: [
      { t: 'rug', x: 2.0, y: 5.3, rw: 104, rh: 56, col: 'green' },
      { t: 'papers', x: 7.3, y: 5.2, bw: 20, bh: 10, seed: 3 },
      { id: 'pinnwand', t: 'pinboard', x: 1.25, y: 3, oy: -6, prio: true,
        act: async () => { f().o_board = true; await RH.openPinboard(); if (!post() && !f().o_boardLine) { f().o_boardLine = true; await voss('Sechs Tote, ein Haus und eine leere Stelle in der Mitte. Ich starre seit drei Wochen darauf.'); } } },
      { id: 'telefon', t: 'phone', x: 6.45, y: 3, oy: -16,
        act: async () => {
          if (!post() && f().o_letter && !f().o_call) {
            f().o_call = true;
            RH.audio.sfx('ring'); await RH.wait(0.9); RH.audio.sfx('ring'); await RH.wait(0.6);
            await say('Das Telefon klingelt, kaum dass du davorstehst. Du nimmst ab.');
            await say('Am anderen Ende atmet jemand. Ruhig, geduldig. Im Hintergrund schlägt eine Standuhr, tief und dröhnend. Dann ein leises Klicken.');
            await voss('Eine Standuhr. Um diese Zeit schlägt keine Uhr.');
            return;
          }
          await say(post() ? 'Das Telefon. Seit Neujahr hat es zweimal geklingelt. Beide Male hat niemand etwas gesagt.' : 'Das Telefon. Brandt hat es vor drei Wochen anschließen lassen. Außer euch kennt niemand die Nummer.');
        } },
      { id: 'fenster1', t: 'hwin', x: 8.15, y: 3, oy: -14, seed: 1,
        act: async () => post()
          ? say('Dämmerung über dem Hof. Gleich geht gegenüber die Leuchtschrift des Hotel Fortuna an. Unten steht kein Wagen mehr. Jedenfalls keiner, den du sehen kannst.')
          : say('Regen, in Bächen die Scheibe hinab. Gegenüber flackert die Leuchtschrift des Hotel Fortuna. Unten im Hof steht ein Wagen mit laufendem Motor. Die Scheiben sind beschlagen. Niemand steigt aus.') },
      { id: 'akten1', t: 'filecab', x: 9.75, y: 4.3, v: 1,
        act: async () => say('Aktenschrank der Detektei Lindner. Die oberen Schubladen: deine Abschriften aus dem Präsidium, jede Seite zweimal. Die unteren: Wilhelm Lindners alte Fälle. »Ehebruch«, »Versicherung«, »Vermisst«.') },
      { id: 'akten2', t: 'filecab', x: 10.85, y: 4.3,
        act: async () => say(f().o2_files ? 'Neben dem Schrank stehen Lindners drei Kisten. Feucht, verzogen, mit Bindfaden verschnürt.' : 'Die unterste Schublade klemmt. Darin, unter alten Rechnungen, eine leere Flasche Korn. Nicht deine. Wilhelm Lindners, elf Jahre alt.') },
      { t: 'chair', x: 3.95, y: 4.75, face: 'down', solid: false },
      { id: 'schreibtisch', t: 'vdesk', x: 2.1, y: 5.9, prio: true,
        sync: o => { o.state = post() ? ending() : (f().o_letter ? 'open' : 'letter'); },
        act: async () => {
          if (!post() && !f().o_letter) {
            await say('Auf der Schreibunterlage liegt ein Umschlag. Kein Stempel, keine Marke. Brandt hat ihn heute Mittag unter der Tür gefunden.');
            await RH.showDoc('o_brief');
            f().o_letter = true;
            await voss('E. M. Elias Morgenstern. Mein alter Lehrer in Rabenhorst.');
            await voss('Morgenstern ist im Sommer gestorben. Ich habe die Todesanzeige gelesen.');
            await voss('Und diese Adresse kennen nur drei Menschen. Einer davon bin ich.');
            RH.toast('Neues Ziel: {Nach Rabenhorst aufbrechen} (Ausgang beim Empfang)');
            RH.saveGame();
            return;
          }
          if (!post()) { await say('Der Brief, die Akte, eine kalte Tasse Kaffee. Die Schreibmaschine wartet auf einen Bericht, den du nicht schreiben willst.'); await RH.showDoc('o_brief'); return; }
          await say({
            A: 'Auf dem Schreibtisch ein Brief der Charité: Rechnung für die Behandlung von P. Brandt. Du hast sie bezahlt, ohne es ihm zu sagen.',
            B: 'Dein Entlassungsschreiben liegt unter der Schreibmaschine. »Wegen grober Pflichtverletzung.« Du hast es nicht gerahmt. Noch nicht.',
            C: 'Die Glückwunschkarten zur Beförderung stapeln sich ungeöffnet. Auf einer erkennst du ein Wappen mit sieben Kreisen.',
            D: 'In der obersten Schublade liegt der Ring. Schwer, golden, sieben kleine Kreise. Du hast ihn noch nicht angesteckt.',
            E: 'Auf dem Schreibtisch liegt eine Haarnadel, die nicht Frau Lindner gehört. Clara war hier. Natürlich war sie hier.'
          }[ending()]);
        } },
      { t: 'chair', x: 4.4, y: 7.7, face: 'up' },
      { id: 'papierkorb', t: 'wastebasket', x: 6.3, y: 6.4,
        act: async () => say(post() ? 'Der Papierkorb ist leer. Frau Lindner leert ihn jeden Abend, und jeden Abend liest sie vorher, was darin ist.' : 'Zerknüllte Entwürfe. Alle beginnen mit »Sehr geehrter Herr Kriminalrat, hiermit beantrage ich …«, und keiner kommt weiter.') },
      { id: 'feldbett', t: 'cot', x: 8.85, y: 8.05,
        act: async () => say(post() ? 'Das Feldbett. Seit Rabenhorst schläfst du schlecht, egal wo. Hier hört man wenigstens die Stadt.' : 'Ein Feldbett aus Heeresbeständen. Seit drei Wochen schläfst du hier öfter als zu Hause. Die Decke riecht nach Rauch, und du weißt nicht mehr, ob nach deinem.') },
      { id: 'karaffe', t: 'sidetable', x: 11.0, y: 6.7, item: 'decanter',
        act: async () => say('Eine Karaffe Weinbrand, zu einem Drittel voll. Vor drei Wochen war sie voll. Du rechnest lieber nicht nach.') },
      { t: 'coatrack', x: 1.05, y: 7.2 },
      { t: 'hbulb', x: 5.2, y: 3.55, seed: 5, r: 84, shade: true }
    ]
  });

  /* ------------------------------------------------------ Zimmer Brandt */
  RH.ROOMS.buero_brandt = hubBase({
    name: 'Detektei Lindner · Zimmer Brandt', camTrim: [6, 16], spawn: [2 * TS, 5 * TS + 4],
    map: mapOf(13, 9, 2, () => 'b', m => { m[4][0] = m[5][0] = 'b'; }),
    floors: { b: 'oboards' }, wall: 'obrandt',
    beams: [winBeam(2.25, 3.6, 5)],
    exits: [{ x: 0, y: 4, w: 1, h: 2, dir: 'left', to: 'buero', tx: 20, ty: 5, tdir: 1 }],
    objs: [
      { t: 'hsidedoor', x: 0.05, y: 5, side: 'left', solid: false },
      { id: 'fenster3', t: 'hwin', x: 2.0, y: 2, oy: -2, seed: 6, plant: true,
        act: async () => say(dusk() ? 'Die Dämmerung färbt den Hof violett. Im Hinterhaus übt jemand Geige, immer dieselben vier Takte, immer an derselben Stelle falsch.' : 'Brandts Fenster geht auf den Hof. Zwischen den Mülltonnen streunt eine Katze. Im Hinterhaus brennt ein einziges Licht.') },
      { id: 'stadtplan', t: 'citymap', x: 4.6, y: 2, oy: -3,
        act: async () => say(absent() ? 'Brandts Stadtplan hängt noch. Niemand hat die Nadeln herausgezogen. Die schwarze in der Mitte steckt schief, als hätte jemand daran gerüttelt.' : 'Brandts Stadtplan. Sechs rote Nadeln, sechs Tatorte, mit Faden zur Mitte verbunden. In der Mitte eine schwarze Nadel: das Präsidium am Alexanderplatz. Daneben, klein: »Wer liest unsere Berichte?«') },
      { t: 'calendar', x: 7.6, y: 2, oy: -8 },
      { id: 'archiv', t: 'archshelf', x: 9.2, y: 3.6, seed: 2,
        act: async () => say('Brandts Archiv: Abschriften aller sechs Mordakten, alphabetisch, mit Querverweisen und Register. Er hat sie nachts im Präsidium abgetippt, Seite für Seite, auf eigene Gefahr.') },
      { t: 'archshelf', x: 11.0, y: 3.6, seed: 5 },
      brandtNpc(4.8, 3.65),
      { id: 'brandtdesk', t: 'smalldesk', x: 4.0, y: 4.9, sync: o => { o.state = !absent() ? 'files' : { B: 'letter', C: 'hat', D: 'telegram', E: 'note' }[ending()]; }, act: brandtDesk },
      { t: 'chair', x: 4.9, y: 6.8, face: 'up' },
      { t: 'papers', x: 7.0, y: 5.5, bw: 22, bh: 12, seed: 9 },
      { t: 'crate', x: 10.2, y: 6.7 },
      { t: 'crate', x: 11.0, y: 7.5 },
      { t: 'wastebasket', x: 7.6, y: 4.3 },
      { t: 'umbrellastand', x: 1.2, y: 7.4 },
      { t: 'hbulb', x: 6.2, y: 2.9, seed: 6, r: 80 }
    ]
  });

  /* ========================================================= Abläufe */
  const CS = RH.CS;
  CS.officeIntro = async function () {
    const w = RH.world, S = RH.S;
    S.f.o_office = true; S.clock = 20 * 60 + 15;
    RH.fadeA = 1;
    w.load('buero', 4 * TS, 8 * TS + 12, 3);
    w.noHud = true;
    await RH.run(async () => {
      await RH.fade(0, 2);
      await CS.caption(['Berlin, Dezember 1931', 'Sechs Tote in sechs Wochen'], 3.4);
      await CS.caption(['Die Zeitungen nennen ihn', 'den LEHRMEISTER'], 3.4);
      await CS.caption(['21. Dezember, 20:15 Uhr', 'Kreuzberg, Hinterhaus, zweiter Stock'], 3.4);
      RH.audio.sfx('door');
      await w.walkTo(4 * TS, 6.6 * TS, 40);
      w.player.dir = 3;
      await say('Auf der Milchglasscheibe der Eingangstür steht noch immer »Detektei Lindner – Ermittlungen aller Art«. Der Detektiv ist seit elf Jahren tot. Seit drei Wochen ist es dein Büro.');
      await voss('Im Präsidium verschwinden Akten. Hier verschwindet nur der Schlaf.');
      w.player.dir = 2;
      await RH.say('»Guten Abend, Herr Kommissar.« Frau Lindner sieht über den Rand ihrer Brille. »Sie haben Besuch. Und Post.«', { who: 'Greta Lindner', portrait: portrait('greta') });
      await voss('Von diesem Büro wissen nur Brandt und Frau Lindner, der das Haus gehört.');
      await w.walkTo(9.6 * TS, 6.4 * TS, 40);
      await w.walkTo(12.6 * TS, 6.2 * TS, 40);
      w.player.dir = 3;
      await RH.say('»Und ich, Herr Kommissar.«', { who: 'Eine Frau auf der Bank' });
      await say('Auf der Bank unter dem Fenster sitzt eine Frau im nassen Trenchcoat und raucht. Sie hat nicht geklopft. Sie sieht aus, als hätte sie noch nie im Leben geklopft.');
      await voss('Wer hat Sie hereingelassen?');
      w.player.dir = 1;
      await RH.say('»Ich«, ruft Frau Lindner vom Empfang herüber. »Sie hat Kekse mitgebracht.«', { who: 'Greta Lindner', portrait: portrait('greta') });
      w.player.dir = 2;
      await say('Durch die Seitentür hörst du Brandts Schreibmaschine. Die Post hat er dir auf den Schreibtisch gelegt, in deinem Zimmer geradeaus: ein Umschlag, kein Stempel, keine Marke.');
      w.noHud = false;
      S.playing = true; S.f.tutorialShown = true; S.time = 0;
      RH.saveGame();
      RH.toast('Gehe mit {WASD} oder den {Pfeiltasten}');
      setTimeout(() => RH.toast('Untersuche Dinge und sprich mit Leuten: {E} oder Mausklick'), 1800);
      setTimeout(() => RH.toast('{[J]} Journal · {[H]} Was steht an?'), 3600);
    });
  };

  CS.leaveOffice = async function () {
    if (post()) {
      const i = await RH.choose('Draußen wartet Berlin. Aber ohne Fall gehst du nirgendwohin.', ['Hierbleiben.', 'Zum Titelbild (Spiel wird gespeichert).'], { who: 'Voss' });
      if (i === 1) RH.toTitle();
      return;
    }
    if (!f().o_letter) { RH.audio.sfx('locked'); await voss('Noch nicht. Auf dem Schreibtisch liegt etwas, das ich mir zuerst ansehen sollte.'); return; }
    const i = await RH.choose('Nach Rabenhorst aufbrechen? Ins Büro kommst du erst nach dem Ende des Falls zurück.', ['Aufbrechen.', 'Noch nicht.'], { who: 'Voss', cancel: false });
    if (i !== 0) return;
    const fl = f();
    await say('Du nimmst Hut und Mantel. Die Taschenlampe. Den Revolver.');
    if (fl.o_brandt === 'lie') await say('Brandt sieht dir nach. Er sieht nicht aus wie jemand, der gleich nach Hause geht.');
    else if (fl.o_brandt === 'truth') await say('»Fahren Sie vorsichtig, Herr Kommissar«, sagt Brandt. Er hat seinen Mantel schon in der Hand.');
    else if (!fl.o_brandt) await say('Brandt blickt nicht auf, als du gehst. Aber er hört auf zu tippen.');
    RH.audio.sfx('door');
    await RH.fade(1, 1);
    RH.S.clock = 22 * 60 + 30;
    setTimeout(() => CS.intro({ fromOffice: true }), 30);
  };

  // Rückkehr nach dem Abspann
  CS.afterCredits = function () {
    const d = RH.readSave();
    if (!d || !d.f || !d.f.prologDone) { RH.toTitle(); return; }
    RH.continueGame(d, { quiet: true });
    CS.officeReturn();
  };
  const RETURN = {
    A: ['Brandt ist aus der Charité entlassen', 'Der Fall ist abgeschlossen, sagt das Präsidium. Clara Wendt ist flüchtig, sagt das Präsidium. Brandt sagt gar nichts mehr.'],
    B: ['Entlassen aus dem Polizeidienst', 'Detektei Lindner, Ermittlungen aller Art. Wenigstens stimmt das Schild an der Tür jetzt.'],
    C: ['Kriminalrat Hagen Voss', 'Ein Kriminalrat braucht kein Hinterzimmer in Kreuzberg. Ich komme trotzdem jede Nacht her.'],
    D: ['Kriminalrat Voss. Bruder Voss.', 'Sie haben mir einen Ring gegeben und einen Orden und ein Büro mit Blick auf die Spree. Ich sitze lieber hier.'],
    E: ['Vermisst seit dem 22. Dezember', 'Sie schläft in einer Pension in Moabit. Ich habe zwei Stunden, bevor sie merkt, dass ich fort bin.']
  };
  CS.officeReturn = async function () {
    const w = RH.world, fl = f();
    if (fl.o2_intro) return;
    const r = RETURN[ending()];
    w.noHud = true;
    await RH.run(async () => {
      RH.fadeA = 1;
      await RH.fade(0, 1.6);
      await CS.caption(['Berlin, Januar 1932', r[0]], 3.6);
      w.player.dir = 3;
      await RH.wait(0.4);
      await voss(r[1]);
      await voss('Die Pinnwand muss neu geordnet werden. Rabenhorst ist eine geschlossene Akte. Der Rest nicht.');
      fl.o2_intro = true;
      w.noHud = false;
      RH.saveGame(); RH.writeAkte1();
      RH.toast('Wähle an der {Pinnwand} den nächsten Fall.');
    });
  };
})();
