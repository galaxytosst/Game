/* =========================================================================
   RABENHORST – Raumschmuck: Gemälde, Kinderzeichnungen, Katze, Teetisch,
   Kaplan, Nischenwand, Siegelzeichen, Trophäenregal, Spiegel u. v. m.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, AH = RH.artHelp;
  const def = RH.artDef;
  const H = (x, y, s) => U.hash(x, y, s || 3);

  /* ================================================================ Gemälde */
  def('painting', {
    layer: 'wall', foot: null,
    size: o => [o.pw || 22, o.ph || 18],
    key: o => 'paint' + (o.kind || 'landscape') + (o.pw || 22) + 'x' + (o.ph || 18),
    draw(c, o) {
      const w = o.pw || 22, h = o.ph || 18, k = o.kind || 'landscape';
      AH.goldFrame(c, 0, 0, w, h);
      const x0 = 3, y0 = 3, iw = w - 6, ih = h - 6;
      if (k === 'landscape') {
        for (let y = 0; y < ih; y++) G.hl(c, x0, y0 + y, iw, y < ih * 0.5 ? (y < ih * 0.25 ? '#2a3a5a' : '#4a5a7a') : '#2a3a2a');
        G.circle(c, x0 + iw - 5, y0 + 4, 2, '#d8d4b8');
        for (let x = 0; x < iw; x++) { const hh = Math.round(3 + 2.5 * Math.sin(x * 0.4) + 1.5 * Math.sin(x * 0.17)); G.vl(c, x0 + x, y0 + Math.round(ih * 0.5) - hh + 3, hh, '#1a2a1e'); }
        G.vl(c, x0 + 4, y0 + ih - 6, 5, '#120c08'); G.circle(c, x0 + 4, y0 + ih - 7, 2, '#162a18');
      } else if (k === 'stilllife') {
        G.rect(c, x0, y0, iw, ih, '#1a1410'); G.rect(c, x0, y0 + ih - 5, iw, 5, '#4a3020');
        G.circle(c, x0 + 5, y0 + ih - 8, 3, '#d8d0b8'); G.px(c, x0 + 4, y0 + ih - 9, '#000'); G.px(c, x0 + 6, y0 + ih - 9, '#000'); G.hl(c, x0 + 4, y0 + ih - 6, 3, '#a8a090');
        G.rect(c, x0 + iw - 6, y0 + ih - 11, 2, 6, '#d8c8a0'); G.px(c, x0 + iw - 6, y0 + ih - 12, '#ffb040');
        G.circle(c, x0 + 10, y0 + ih - 7, 2, '#7a8a2a');
      } else if (k === 'ship') {
        for (let y = 0; y < ih; y++) G.hl(c, x0, y0 + y, iw, y < ih * 0.55 ? '#3a4658' : '#1a2a3a');
        for (let x = 0; x < iw; x++) G.px(c, x0 + x, y0 + Math.round(ih * 0.55 + Math.sin(x * 0.9) * 1.2), '#8a98aa');
        G.rect(c, x0 + 6, y0 + Math.round(ih * 0.4), 8, 3, '#2a1a10');
        G.vl(c, x0 + 10, y0 + 3, 8, '#2a1a10'); G.rect(c, x0 + 7, y0 + 4, 3, 5, '#c8c0a8'); G.rect(c, x0 + 11, y0 + 5, 3, 4, '#b8b098');
      } else if (k === 'hound') {
        G.rect(c, x0, y0, iw, ih, '#1a1410');
        G.rect(c, x0 + 5, y0 + 6, 9, 7, '#4a3220'); G.rect(c, x0 + 11, y0 + 3, 5, 5, '#5a3e28'); G.px(c, x0 + 15, y0 + 5, '#e0c030'); G.px(c, x0 + 13, y0 + 5, '#e0c030');
        G.vl(c, x0 + 6, y0 + 13, 3, '#4a3220'); G.vl(c, x0 + 12, y0 + 13, 3, '#4a3220'); G.rect(c, x0 + 2, y0 + 7, 4, 2, '#4a3220');
      } else if (k === 'fire') {
        G.rect(c, x0, y0, iw, ih, '#1a0e0a');
        G.rect(c, x0 + 3, y0 + 6, iw - 6, ih - 9, '#14100e'); G.rect(c, x0 + 7, y0 + 2, 5, 5, '#14100e');
        for (let i = 0; i < 9; i++) { const fx = x0 + 3 + Math.floor(H(i, 1, 6) * (iw - 8)), fh = 4 + Math.floor(H(i, 2, 6) * 6); G.rect(c, fx, y0 + ih - 3 - fh, 2, fh, i % 2 ? '#e8802a' : '#c8401a'); G.px(c, fx, y0 + ih - 4 - fh, '#ffd060'); }
        G.rect(c, x0, y0 + ih - 3, iw, 3, '#7a2a14');
      } else if (k === 'eyes') {
        G.rect(c, x0, y0, iw, ih, '#0e0c14');
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, ex = x0 + iw / 2 + Math.cos(a) * 6, ey = y0 + ih / 2 + Math.sin(a) * 4; G.rect(c, Math.round(ex) - 1, Math.round(ey), 3, 1, '#d8d4c8'); G.px(c, Math.round(ex), Math.round(ey), '#8a1418'); }
        G.circle(c, x0 + iw / 2, y0 + ih / 2, 1, '#6a1418');
      } else if (k === 'abstract') {
        G.rect(c, x0, y0, iw, ih, '#2a2a32');
        G.line(c, x0, y0 + ih - 1, x0 + iw - 1, y0, '#c8c0a0'); G.line(c, x0, y0, x0 + iw - 1, y0 + ih - 1, '#6a6a7a');
        G.circle(c, x0 + iw / 2, y0 + ih / 2, 3, '#8a1c22');
      } else if (k === 'portrait') {
        G.rect(c, x0, y0, iw, ih, '#2a2018'); G.circle(c, x0 + iw / 2, y0 + 6, 4, '#c8a088'); G.rect(c, x0 + iw / 2 - 5, y0 + 10, 10, ih - 10, '#14141c');
        G.px(c, x0 + iw / 2 - 2, y0 + 5, '#000'); G.px(c, x0 + iw / 2 + 2, y0 + 5, '#000');
      }
      if (o.crooked) { /* Rahmen hängt schief */ G.px(c, 1, 1, P.k0); }
    }
  });

  /* Kinderzeichnungen (mit Reißzwecken an die Wand geheftet) */
  def('drawing', {
    layer: 'wall', foot: null, w: 14, h: 12,
    key: o => 'drawing' + (o.kind || 'house'),
    draw(c, o) {
      G.rect(c, 0, 0, 14, 12, '#d8cfb4'); G.frame(c, 0, 0, 14, 12, '#a89c80');
      G.px(c, 1, 1, P.r3); G.px(c, 12, 1, P.b3);
      const k = o.kind || 'house';
      if (k === 'house') {
        G.rect(c, 3, 6, 6, 4, '#c04030'); G.line(c, 2, 6, 6, 3, '#6a4020'); G.line(c, 6, 3, 10, 6, '#6a4020'); G.rect(c, 5, 8, 2, 2, '#4a3020');
        G.circle(c, 11, 3, 1, '#e8c030');
      } else if (k === 'family') {
        const fig = (x, h, col) => { G.circle(c, x, 3 + (6 - h), 1, '#c89070'); G.vl(c, x, 4 + (6 - h), h, col); G.hl(c, x - 1, 6 + (6 - h), 3, col); };
        fig(4, 5, '#5a5aa0'); fig(7, 6, '#a05a5a'); fig(10, 3, '#5aa05a');
        G.line(c, 2, 2, 12, 10, '#a01818');
      } else if (k === 'cat') {
        G.rect(c, 4, 6, 6, 3, '#c88a3a'); G.rect(c, 8, 4, 3, 3, '#c88a3a'); G.px(c, 8, 3, '#c88a3a'); G.px(c, 10, 3, '#c88a3a'); G.px(c, 9, 5, '#000'); G.px(c, 11, 8, '#c88a3a'); G.px(c, 12, 7, '#c88a3a');
      } else if (k === 'stars') {
        for (const [x, y] of [[3, 3], [7, 2], [10, 5], [5, 7], [9, 9]]) { G.px(c, x, y, '#e8d040'); G.px(c, x - 1, y, '#e8d040'); G.px(c, x + 1, y, '#e8d040'); G.px(c, x, y - 1, '#e8d040'); G.px(c, x, y + 1, '#e8d040'); }
        G.line(c, 3, 3, 7, 2, '#8a8aa0'); G.line(c, 7, 2, 10, 5, '#8a8aa0');
      } else if (k === 'raven') {
        G.rect(c, 4, 5, 6, 3, '#2a2a32'); G.rect(c, 9, 4, 3, 3, '#2a2a32'); G.px(c, 12, 5, '#e8c030'); G.px(c, 4, 8, '#2a2a32'); G.px(c, 6, 9, '#8a6a3a'); G.px(c, 8, 9, '#8a6a3a');
      }
    }
  });

  /* =============================================================== Katze */
  def('cat', {
    w: 16, h: 14, foot: [2, 6, 12, 8], anim: true,
    draw(c, o, t) {
      const br = Math.sin(t * 1.8) > 0.2 ? 1 : 0;
      // Kissen
      G.shadow(c, 8, 13, 9, 2, 0.35);
      G.rect(c, 0, 9, 16, 5, '#7a2a30'); G.hl(c, 1, 9, 14, '#a04048'); G.hl(c, 0, 13, 16, '#4a1a1e'); G.px(c, 0, 9, '#c8a050'); G.px(c, 15, 9, '#c8a050'); G.px(c, 0, 13, '#c8a050'); G.px(c, 15, 13, '#c8a050');
      // eingerollter Körper
      G.ellipse(c, 8, 8 - br * 0, 6, 4 + br, '#c8803c'); G.ellipse(c, 8, 7 - br, 5, 3 + br, '#e0a860');
      G.hl(c, 4, 6 - br, 3, '#9a5a2a'); G.hl(c, 9, 6 - br, 3, '#9a5a2a');
      // Kopf
      G.rect(c, 3, 5, 5, 4, '#e0a860'); G.px(c, 3, 4, '#c8803c'); G.px(c, 7, 4, '#c8803c');
      G.hl(c, 4, 7, 1, '#2a1a10'); G.hl(c, 6, 7, 1, '#2a1a10'); G.px(c, 5, 8, '#e8a0a0');
      // Schwanzspitze zuckt
      const tw = Math.sin(t * 2.6) > 0.7 ? 1 : 0;
      G.rect(c, 11, 9 + tw, 4, 2, '#c8803c'); G.px(c, 14, 9 + tw, '#f0e8d8');
      if (o.zzz && Math.sin(t * 1.2) > 0) G.px(c, 10, 2, '#a8b8d8');
    }
  });
  def('bowl', {
    w: 10, h: 6, layer: 'floor', foot: null, key: o => 'bowl' + (o.milk ? 1 : 0),
    draw(c, o) { G.ellipse(c, 5, 3, 4, 2, '#6a7a8a'); G.ellipse(c, 5, 3, 3, 1, o.milk ? '#e8e8f0' : '#2a2a30'); G.px(c, 2, 2, '#9aa6b4'); }
  });

  /* =========================================================== Teetisch */
  def('teatable', {
    w: 26, h: 24, foot: [4, 14, 18, 8], anim: true,
    draw(c, o, t) {
      G.shadow(c, 13, 22, 11, 2, 0.35);
      G.rect(c, 12, 12, 3, 10, P.w1); G.hl(c, 8, 21, 11, P.w1);
      G.ellipse(c, 13, 11, 12, 4, P.w1); G.ellipse(c, 13, 10, 11, 3, P.w3); G.hl(c, 5, 8, 10, P.w5);
      // Tischdecke
      G.rect(c, 3, 10, 20, 3, '#d8d0c0'); G.hl(c, 3, 12, 20, '#a89c8c');
      // Teekanne
      G.rect(c, 10, 5, 6, 4, '#e8e4dc'); G.hl(c, 11, 4, 4, '#e8e4dc'); G.px(c, 10, 4, '#a89c8c'); G.rect(c, 16, 6, 2, 1, '#e8e4dc'); G.px(c, 9, 6, '#e8e4dc'); G.px(c, 9, 7, '#e8e4dc');
      // zwei Tassen
      G.rect(c, 4, 7, 3, 2, '#e8e4dc'); G.rect(c, 19, 7, 3, 2, '#e8e4dc'); G.hl(c, 4, 7, 3, '#3a2010'); G.hl(c, 19, 7, 3, '#3a2010');
      // Dampf: der Tee ist noch warm
      for (let i = 0; i < 3; i++) { const yy = 6 - ((t * 5 + i * 3) % 9); const xx = 5 + Math.round(Math.sin(t * 2 + i) * 1); if (yy > -4) { c.globalAlpha = 0.5 - ((t * 5 + i * 3) % 9) / 20; G.px(c, xx, yy, '#d8d8e0'); c.globalAlpha = 1; } }
      for (let i = 0; i < 2; i++) { const yy = 6 - ((t * 4 + i * 4) % 9); if (yy > -4) { c.globalAlpha = 0.4; G.px(c, 20, yy, '#d8d8e0'); c.globalAlpha = 1; } }
    }
  });

  /* ======================================================= Servierwagen */
  def('trolley', {
    w: 26, h: 26, foot: [2, 14, 22, 12],
    key: o => 'trolley' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 13, 25, 12, 2, 0.35);
      G.vl(c, 3, 10, 14, P.s2); G.vl(c, 22, 10, 14, P.s2); G.circle(c, 3, 24, 1, P.k0); G.circle(c, 22, 24, 1, P.k0);
      G.rect(c, 2, 10, 22, 2, P.w3); G.hl(c, 2, 10, 22, P.w5); G.rect(c, 2, 19, 22, 2, P.w2);
      if (o.open) {
        G.ellipse(c, 13, 9, 6, 1, '#e8e4dc');
        G.circle(c, 11, 8, 2, '#d8b060'); G.px(c, 11, 8, '#a02030');
        G.ellipse(c, 21, 17, 5, 3, '#b8bcc8'); G.hl(c, 17, 16, 8, '#e8ecf4'); // zur Seite gelegte Haube
      } else {
        G.ellipse(c, 13, 9, 7, 5, '#b8bcc8'); G.rect(c, 6, 8, 14, 2, '#b8bcc8'); G.hl(c, 9, 6, 6, '#eef2fa'); G.px(c, 13, 3, '#8a8ea0'); G.hl(c, 12, 4, 3, '#8a8ea0');
      }
    }
  });

  /* ======================= Schwarzes Brett / Telefon / Kalender (Wand) */
  def('noticeboard', {
    w: 30, h: 24, layer: 'wall', foot: null, key: () => 'noticeboard',
    draw(c) {
      G.rect(c, 0, 0, 30, 24, P.w1); G.rect(c, 1, 1, 28, 22, '#6a4a30'); G.noise(c, 1, 1, 28, 22, ['#5a3e28', '#7a5a3a'], 0.2, 5);
      const paper = (x, y, w, h, col, tilt) => { G.rect(c, x, y, w, h, col); G.px(c, x + Math.floor(w / 2), y, P.r3); for (let i = 2; i < h - 1; i += 2) G.hl(c, x + 1, y + i, w - 2 - (i % 4 ? 1 : 0), '#7a7060'); };
      paper(3, 3, 8, 7, '#d8d0b8'); paper(13, 2, 7, 9, '#c8c4a8'); paper(22, 4, 6, 6, '#d8d0b8');
      paper(4, 13, 7, 8, '#d0c8b0'); paper(14, 14, 6, 7, '#c8c0a4');
      // frischer weißer Zettel, rot beschriftet
      G.rect(c, 22, 13, 6, 8, '#f0ece0'); G.px(c, 25, 13, P.r3); G.hl(c, 23, 15, 4, '#8a1418'); G.hl(c, 23, 17, 3, '#8a1418'); G.hl(c, 23, 19, 4, '#8a1418');
    }
  });
  def('phone', {
    w: 10, h: 18, layer: 'wall', foot: null, key: () => 'phone',
    draw(c) {
      G.rect(c, 1, 0, 8, 14, P.w0); G.rect(c, 2, 1, 6, 12, '#2a1c14');
      G.circle(c, 5, 6, 2, '#c8b890'); G.px(c, 5, 6, '#2a1c14');
      G.rect(c, 0, 4, 2, 7, '#1a1a20'); G.px(c, 0, 3, '#1a1a20');
      // durchtrenntes Kabel
      G.vl(c, 5, 13, 3, '#1a1a20'); G.px(c, 4, 16, '#c06020'); G.px(c, 6, 17, '#c06020');
    }
  });
  def('calendar', {
    w: 14, h: 18, layer: 'wall', foot: null, key: () => 'calendar',
    draw(c) {
      G.rect(c, 0, 0, 14, 18, '#e8e0cc'); G.frame(c, 0, 0, 14, 18, '#a89c80'); G.rect(c, 0, 0, 14, 4, '#8a1c22'); G.px(c, 7, 1, '#e8e0cc');
      for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) G.px(c, 2 + k * 2, 7 + r * 2, '#7a7060');
      G.ring(c, 8, 11, 2, '#c02020'); G.line(c, 2, 16, 12, 6, '#2a2a30');
    }
  });

  /* ========================================================== Trophäen */
  def('trophycase', {
    w: 28, h: 36, foot: [0, 24, 28, 12], key: () => 'trophycase',
    draw(c) {
      G.shadow(c, 14, 35, 14, 2, 0.4);
      G.rect(c, 0, 4, 28, 32, P.w1); G.rect(c, 2, 6, 24, 24, '#1a1814'); G.hl(c, 0, 4, 28, P.w4);
      G.rect(c, 2, 6, 24, 24, 'rgba(160,190,200,0.18)');
      G.rect(c, 2, 17, 24, 1, P.w2);
      const cup = (x, y, s) => { G.rect(c, x, y + 3, 4 * s, 2, '#d8b040'); G.rect(c, x + s, y + 1, 2 * s, 2, '#e8c860'); G.px(c, x - 1, y + 2, '#d8b040'); G.px(c, x + 4 * s, y + 2, '#d8b040'); G.rect(c, x + s, y + 5, 2 * s, 1, '#a88020'); };
      cup(5, 8, 2); cup(16, 10, 1); cup(5, 21, 1); cup(18, 21, 2);
      G.rect(c, 12, 20, 4, 6, '#b8b4a8'); // Foto
      G.px(c, 2, 6, '#fff'); G.px(c, 3, 7, '#fff');
      G.rect(c, 0, 30, 28, 6, P.w2); G.hl(c, 0, 30, 28, P.w4); G.px(c, 13, 33, P.y3);
    }
  });
  def('umbrellastand', {
    w: 12, h: 20, foot: [1, 10, 10, 10], key: () => 'umbrella',
    draw(c) {
      G.shadow(c, 6, 19, 6, 2, 0.35);
      G.rect(c, 1, 9, 10, 10, '#4a3a2a'); G.hl(c, 1, 9, 10, '#6a5a44'); G.hl(c, 1, 18, 10, '#2a1c10');
      G.line(c, 4, 9, 2, 1, '#1a1a22'); G.px(c, 2, 0, '#6a4a2a'); G.line(c, 6, 9, 6, 2, '#2a2230'); G.line(c, 8, 9, 10, 3, '#2a3a5a'); G.rect(c, 9, 2, 2, 2, '#3a5a8a');
      G.ellipse(c, 6, 20, 7, 1, 'rgba(60,80,110,0.5)');
    }
  });

  /* ================================================ Schach / Cello / Papiere */
  def('chesstable', {
    w: 26, h: 22, foot: [2, 10, 22, 12], key: o => 'chess' + (o.king ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 13, 21, 11, 2, 0.35);
      G.rect(c, 3, 11, 3, 10, P.w1); G.rect(c, 20, 11, 3, 10, P.w1);
      G.rect(c, 1, 7, 24, 5, P.w1); G.rect(c, 1, 6, 24, 3, P.w3);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 8; k++) G.rect(c, 3 + k * 2 + 1, 6 + r * 1, 2, 1, (r + k) % 2 ? '#d8d0b8' : '#3a2a20');
      for (const [x, y, col] of [[4, 5, '#2a2a30'], [9, 5, '#2a2a30'], [14, 6, '#d8d0b8'], [18, 5, '#d8d0b8'], [7, 6, '#d8d0b8'], [12, 5, '#2a2a30']]) { G.vl(c, x, y - 1, 2, col); G.px(c, x, y - 2, col); }
      if (o.king) { G.hl(c, 19, 8, 3, '#2a2a30'); G.px(c, 22, 7, '#2a2a30'); } else { G.vl(c, 20, 3, 3, '#2a2a30'); G.hl(c, 19, 2, 3, '#2a2a30'); }
    }
  });
  def('cello', {
    w: 14, h: 32, foot: [2, 24, 10, 8], key: () => 'cello',
    draw(c) {
      G.shadow(c, 7, 31, 6, 2, 0.35);
      G.ellipse(c, 7, 22, 6, 7, '#8a4a20'); G.ellipse(c, 7, 22, 5, 6, '#a86030'); G.ellipse(c, 7, 17, 4, 4, '#8a4a20');
      G.vl(c, 7, 2, 18, '#2a1a10'); G.rect(c, 6, 0, 3, 4, '#4a2a14'); G.px(c, 5, 1, '#c8c0a0'); G.px(c, 9, 2, '#c8c0a0');
      G.vl(c, 5, 8, 13, '#c8c0a0'); G.vl(c, 9, 8, 13, '#c8c0a0');
      G.rect(c, 5, 19, 5, 1, '#2a1a10'); G.vl(c, 7, 29, 3, '#6a6a76');
      G.line(c, 12, 4, 2, 28, '#a89060'); // Bogen lehnt dran
    }
  });
  def('papers', {
    layer: 'floor', foot: null, size: o => [o.bw || 22, o.bh || 12], key: o => 'papers' + (o.seed || 0),
    draw(c, o) {
      const w = o.bw || 22, h = o.bh || 12, s = o.seed || 1;
      for (let i = 0; i < 5; i++) {
        const x = Math.floor(H(i, 1, s) * (w - 8)), y = Math.floor(H(i, 2, s) * (h - 6));
        G.rect(c, x, y, 7, 5, i % 2 ? '#d8d0b8' : '#e8e0c8'); G.hl(c, x + 1, y + 1, 5, '#8a8070'); G.hl(c, x + 1, y + 3, 4, '#8a8070');
      }
    }
  });
  def('wastebasket', {
    w: 10, h: 12, foot: [1, 6, 8, 6], key: () => 'wastebasket',
    draw(c) {
      G.shadow(c, 5, 11, 5, 1.5, 0.35);
      G.rect(c, 1, 4, 8, 8, '#5a4a38'); G.hl(c, 1, 4, 8, '#7a6a52'); G.vl(c, 3, 5, 7, '#3a2c20'); G.vl(c, 6, 5, 7, '#3a2c20');
      for (const [x, y] of [[2, 2], [5, 1], [7, 2], [4, 3]]) { G.rect(c, x, y, 3, 3, '#e8e0c8'); G.px(c, x + 1, y + 1, '#8a8070'); }
    }
  });

  /* ================================================== Hof: Schaukel etc. */
  def('swing', {
    w: 30, h: 38, foot: [0, 30, 30, 8], anim: true,
    draw(c, o, t) {
      G.shadow(c, 15, 37, 14, 2, 0.35);
      G.line(c, 3, 36, 9, 2, '#3a2a1c'); G.line(c, 27, 36, 21, 2, '#3a2a1c'); G.hl(c, 8, 2, 14, '#4a3a2c'); G.hl(c, 8, 3, 14, '#2a1c10');
      const sw = Math.sin(t * 0.9) * 0.18;
      const ax = 15 + Math.round(Math.sin(sw) * 18), ay = 3 + Math.round(Math.cos(sw) * 24);
      G.line(c, 12, 3, ax - 3, ay, '#6a6a74'); G.line(c, 18, 3, ax + 3, ay, '#6a6a74');
      G.rect(c, ax - 4, ay, 9, 2, '#6a4a2c'); G.hl(c, ax - 4, ay, 9, '#8a6a44');
    }
  });
  def('wheelbarrow', {
    w: 26, h: 16, foot: [2, 8, 22, 8], key: () => 'wheelbarrow',
    draw(c) {
      G.shadow(c, 13, 15, 11, 2, 0.35);
      G.rect(c, 4, 4, 14, 7, '#4a4a56'); G.hl(c, 4, 4, 14, '#6a6a76'); G.rect(c, 5, 3, 12, 2, '#2a1c14'); G.noise(c, 5, 3, 12, 2, ['#3a281c', '#1a1008'], 0.5, 4);
      G.line(c, 17, 9, 25, 5, '#6a4a2c'); G.line(c, 17, 11, 25, 8, '#6a4a2c'); G.circle(c, 5, 13, 3, '#1a1a20'); G.circle(c, 5, 13, 1, '#6a6a74');
      G.px(c, 20, 6, '#6a1218'); G.px(c, 21, 7, '#6a1218');
    }
  });
  def('doll', {
    w: 12, h: 10, layer: 'floor', foot: null, key: () => 'doll',
    draw(c) {
      G.ellipse(c, 6, 8, 5, 1, 'rgba(0,0,0,0.3)');
      G.rect(c, 3, 5, 6, 3, '#6a8aa0'); G.rect(c, 4, 2, 4, 3, '#e0c8b0'); G.px(c, 5, 3, '#000'); G.px(c, 7, 3, '#e0c8b0'); G.hl(c, 4, 1, 4, '#4a2a14'); G.px(c, 2, 6, '#e0c8b0'); G.px(c, 9, 7, '#e0c8b0'); G.px(c, 4, 8, '#e0c8b0');
      G.px(c, 8, 4, '#6a1218');
    }
  });
  def('opengrave', {
    w: 24, h: 18, foot: [2, 8, 20, 8], key: () => 'opengrave',
    draw(c) {
      G.rect(c, 2, 5, 20, 10, '#0a0806'); G.frame(c, 2, 5, 20, 10, '#2a1e14'); G.rect(c, 3, 6, 18, 3, '#1a120c');
      G.noise(c, 0, 14, 24, 3, ['#3a281c', '#2a1c14'], 0.7, 2); G.noise(c, 0, 2, 5, 6, ['#3a281c', '#4a3626'], 0.8, 5); G.noise(c, 20, 2, 4, 6, ['#3a281c', '#4a3626'], 0.8, 6);
      G.vl(c, 22, -0 + 1, 10, '#6a4a2c'); G.rect(c, 20, 0, 5, 3, '#6a6a76'); // Spaten
      G.rect(c, 8, 9, 8, 4, '#4a3020'); G.hl(c, 8, 9, 8, '#6a4a30'); // Sargdeckel liegt am Grund
    }
  });
  def('snail', {
    w: 10, h: 8, layer: 'floor', foot: null, anim: true, key: undefined,
    draw(c, o, t) {
      G.ellipse(c, 5, 6, 4, 1, 'rgba(120,130,150,0.4)');
      G.ellipse(c, 6, 4, 3, 3, '#8a5a30'); G.ring(c, 6, 4, 1, '#c8905a'); G.px(c, 6, 4, '#6a3a1c');
      G.rect(c, 1, 5, 5, 2, '#b8b0a0');
      const w = Math.sin(t * 1.5) > 0.5 ? 1 : 0;
      G.vl(c, 1, 2 - w, 3, '#b8b0a0'); G.px(c, 1, 1 - w, '#000'); G.vl(c, 3, 3, 2, '#b8b0a0'); G.px(c, 3, 2, '#000');
    }
  });

  /* ============================================ Kapelle: Taufbecken, Kaplan */
  def('font', {
    w: 16, h: 22, foot: [2, 14, 12, 8], anim: true,
    draw(c, o, t) {
      G.shadow(c, 8, 21, 7, 2, 0.4);
      G.rect(c, 5, 10, 6, 11, P.s3); G.vl(c, 5, 10, 11, P.s5); G.rect(c, 3, 19, 10, 2, P.s2);
      G.ellipse(c, 8, 8, 7, 3, P.s4); G.ellipse(c, 8, 8, 6, 2, '#2a0c10'); G.ellipse(c, 8, 8, 4, 1, '#4a1218');
      if (Math.sin(t * 0.8) > 0.8) G.px(c, 7, 8, '#8a2a30');
    }
  });
  def('kneeler', {
    w: 18, h: 26, foot: [2, 16, 14, 10], key: () => 'kneeler',
    draw(c) {
      G.shadow(c, 9, 25, 8, 2, 0.4);
      // Betschemel
      G.rect(c, 1, 20, 16, 5, '#3a2a1c'); G.hl(c, 1, 20, 16, '#5a4430'); G.rect(c, 1, 12, 3, 9, '#3a2a1c');
      // Soutane
      G.rect(c, 5, 10, 8, 11, '#14141a'); G.vl(c, 5, 10, 11, '#24242c'); G.rect(c, 4, 18, 10, 4, '#14141a');
      // Schädel, vornübergebeugt auf die gefalteten Hände
      G.circle(c, 9, 7, 3, '#d8d0b8'); G.px(c, 8, 7, '#000'); G.px(c, 10, 7, '#000'); G.hl(c, 8, 9, 3, '#a8a088');
      G.rect(c, 6, 11, 6, 2, '#c8c0a8'); G.px(c, 7, 11, '#a8a088'); G.px(c, 9, 11, '#a8a088');
      // Rosenkranz
      for (let i = 0; i < 6; i++) G.px(c, 4 + i * 2, 13 + Math.round(Math.sin(i / 5 * Math.PI) * 4), '#8a2a30');
      G.px(c, 4, 17, '#d8b040'); G.px(c, 4, 18, '#d8b040');
    }
  });
  def('crucifix', {
    w: 12, h: 20, layer: 'wall', foot: null, key: o => 'crucifix' + (o.flip ? 1 : 0),
    draw(c, o) {
      const f = !!o.flip;
      G.vl(c, 5, 1, 17, '#4a3020'); G.vl(c, 6, 1, 17, '#6a4a2c'); G.rect(c, 1, f ? 12 : 4, 10, 2, '#6a4a2c');
      G.rect(c, 4, f ? 14 : 3, 4, 7, '#c8c0a8'); G.px(c, 5, f ? 17 : 5, '#6a1218'); G.circle(c, 6, f ? 20 : 2, 1, '#c8c0a8');
    }
  });
  def('offering', {
    w: 12, h: 18, foot: [2, 10, 8, 8], key: () => 'offering',
    draw(c) {
      G.shadow(c, 6, 17, 5, 1.5, 0.35);
      G.rect(c, 4, 8, 4, 9, P.s3); G.rect(c, 2, 2, 8, 7, '#3a3a44'); G.hl(c, 2, 2, 8, '#5a5a66'); G.hl(c, 4, 4, 4, '#0a0a0e');
      G.px(c, 6, 11, '#d8b040'); G.rect(c, 3, 15, 6, 2, P.s2);
    }
  });

  /* ============================================ Krypta: Nischen, Siegelzeichen */
  def('nichewall', {
    w: 56, h: 36, layer: 'wall', foot: null, key: o => 'nichewall' + (o.reserved || 0),
    draw(c, o) {
      G.rect(c, 0, 0, 56, 36, P.s2);
      for (let i = 0; i < 3; i++) {
        const x = 2 + i * 18;
        G.rect(c, x, 3, 16, 24, '#0a0a10'); G.frame(c, x, 3, 16, 24, P.s4);
        const reserved = (o.reserved || 0) === i + 1;
        G.rect(c, x + 1, 28, 14, 6, reserved ? '#e8e4d8' : P.s3); G.frame(c, x + 1, 28, 14, 6, P.s1);
        if (reserved) { G.hl(c, x + 3, 30, 10, '#3a3a44'); G.hl(c, x + 4, 32, 8, '#3a3a44'); G.px(c, x + 8, 5, '#c8c4b8'); }
        else {
          // Leichnam im Tuch
          G.rect(c, x + 2, 10, 12, 12, '#9a968a'); G.hl(c, x + 2, 10, 12, '#b8b4a6'); G.vl(c, x + 7, 11, 10, '#7a766a'); G.rect(c, x + 3, 8, 5, 4, '#b8a890'); G.px(c, x + 4, 9, '#000'); G.px(c, x + 6, 9, '#000');
          G.hl(c, x + 3, 33, 10, '#6a6a76');
        }
      }
    }
  });
  def('sigil', {
    layer: 'floor', foot: null, anim: true,
    size: o => [o.sz || 48, o.sz || 48],
    key: undefined,
    draw(c, o, t) {
      const s = o.sz || 48, cx = s / 2, cy = s / 2, R = s / 2 - 2;
      const col = o.chalk ? '#c8d0e8' : '#7a1c22', glow = 0.55 + 0.25 * Math.sin(t * 1.4);
      c.globalAlpha = o.chalk ? 0.85 : glow + 0.2;
      G.ring(c, cx, cy, R, col); G.ring(c, cx, cy, R - 3, col);
      // sieben Punkte, durch ein Siebeneck verbunden
      const pts = [];
      for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i / 7 * Math.PI * 2; pts.push([cx + Math.cos(a) * (R - 6), cy + Math.sin(a) * (R - 6)]); }
      for (let i = 0; i < 7; i++) { const a = pts[i], b = pts[(i + 3) % 7]; G.line(c, a[0], a[1], b[0], b[1], col); }
      for (const [x, y] of pts) G.circle(c, x, y, 1, o.chalk ? '#fff' : '#c03038');
      G.circle(c, cx, cy, 2, col); G.px(c, cx, cy, o.chalk ? '#fff' : '#ff6a6a');
      c.globalAlpha = 1;
    }
  });
  def('chalkstars', {
    layer: 'floor', foot: null, size: o => [o.bw || 56, o.bh || 40], key: () => 'chalkstars',
    draw(c) {
      const st = [[6, 30], [14, 22], [22, 26], [20, 12], [30, 8], [34, 20], [46, 16], [50, 30]];
      G.line(c, 6, 30, 14, 22, '#a8b8d8'); G.line(c, 14, 22, 22, 26, '#a8b8d8'); G.line(c, 22, 26, 20, 12, '#a8b8d8'); G.line(c, 20, 12, 14, 22, '#a8b8d8'); G.line(c, 22, 26, 34, 20, '#a8b8d8');
      for (const [x, y] of st) { G.px(c, x, y, '#e8f0ff'); G.px(c, x - 1, y, '#a8b8d8'); G.px(c, x + 1, y, '#a8b8d8'); G.px(c, x, y - 1, '#a8b8d8'); G.px(c, x, y + 1, '#a8b8d8'); }
      // der achte Stern, mit Kreide umkreist, durchgestrichen und neu gemalt
      G.ring(c, 46, 16, 5, '#c85050'); G.ring(c, 46, 16, 7, '#c85050'); G.line(c, 41, 11, 51, 21, '#c85050');
      G.px(c, 28, 34, '#a8b8d8'); G.hl(c, 8, 36, 12, '#a8b8d8');
    }
  });
  def('drip', {
    w: 12, h: 16, layer: 'floor', foot: null, anim: true,
    draw(c, o, t) {
      const ph = (t * 0.55 + (o.seed || 0) * 0.37) % 1;
      G.ellipse(c, 6, 13, 5, 2, 'rgba(50,70,100,0.55)');
      if (ph < 0.6) { const y = 1 + ph / 0.6 * 11; G.px(c, 6, Math.round(y), '#9ab0d0'); G.px(c, 6, Math.round(y) - 1, '#6a80a0'); }
      else { const r = (ph - 0.6) / 0.4; c.globalAlpha = 1 - r; G.ring(c, 6, 13, 1 + Math.round(r * 4), '#9ab0d0'); c.globalAlpha = 1; }
    }
  });

  /* ================================== Labor: Wachsfigur, Froschglas */
  def('waxfigure', {
    w: 44, h: 28, foot: [0, 10, 44, 18], key: o => 'wax' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 22, 27, 21, 2, 0.4);
      G.vl(c, 3, 18, 9, P.s3); G.vl(c, 40, 18, 9, P.s3);
      G.rect(c, 0, 12, 44, 7, P.s5); G.hl(c, 0, 12, 44, '#e0e4ee'); G.hl(c, 0, 18, 44, P.s3);
      // Figur aus Wachs unter einem Laken
      G.rect(c, 6, 7, 32, 6, '#d8d4c8'); G.hl(c, 6, 7, 32, '#ece8dc'); G.rect(c, 4, 8, 4, 5, '#d8d4c8');
      G.vl(c, 18, 8, 5, '#b8b4a6'); G.vl(c, 28, 8, 5, '#b8b4a6');
      if (o.open) {
        G.circle(c, 6, 9, 3, '#e8c8a8'); G.px(c, 5, 8, '#000'); G.px(c, 7, 8, '#000');
        // vernähter Mund
        G.hl(c, 4, 11, 5, '#3a1818'); for (const x of [4, 6, 8]) G.px(c, x, 10, '#1a0808');
      } else { G.rect(c, 3, 5, 7, 7, '#d8d4c8'); G.hl(c, 3, 5, 7, '#ece8dc'); }
      // Blutspritzer am Laken, Instrumente
      G.px(c, 20, 9, '#7a1c22'); G.px(c, 21, 10, '#7a1c22'); G.rect(c, 32, 5, 5, 1, P.s6); G.px(c, 36, 4, P.s6);
    }
  });
  def('frogjar', {
    w: 14, h: 18, foot: [2, 10, 10, 8], anim: true,
    draw(c, o, t) {
      G.shadow(c, 7, 17, 6, 1.5, 0.35);
      G.rect(c, 3, 13, 8, 4, P.w2); G.rect(c, 2, 4, 10, 10, 'rgba(160,200,200,0.3)'); G.frame(c, 2, 4, 10, 10, '#8aa6a6');
      G.rect(c, 3, 8, 8, 6, 'rgba(80,140,120,0.4)');
      G.rect(c, 5, 9, 5, 4, '#5a9a3a'); G.hl(c, 5, 9, 5, '#7aba4a'); const bl = Math.sin(t * 0.9) > 0.92;
      G.px(c, 5, 8, bl ? '#5a9a3a' : '#f0e060'); G.px(c, 9, 8, bl ? '#5a9a3a' : '#f0e060'); G.hl(c, 5, 12, 4, '#3a6a28');
      G.rect(c, 1, 2, 12, 2, '#6a5a3a'); G.rect(c, 4, 15, 6, 1, '#e8e0c8');
    }
  });

  /* ============================================ Observatorium: Pritsche etc. */
  def('cot', {
    w: 34, h: 18, foot: [0, 6, 34, 12], key: () => 'cot',
    draw(c) {
      G.shadow(c, 17, 17, 17, 2, 0.35);
      G.rect(c, 0, 6, 34, 4, P.w1); G.vl(c, 1, 9, 8, P.w1); G.vl(c, 32, 9, 8, P.w1);
      G.rect(c, 1, 3, 32, 6, '#6a5a7a'); G.hl(c, 1, 3, 32, '#8a7a9a');
      for (let x = 6; x < 32; x += 6) G.vl(c, x, 4, 5, '#5a4a6a');
      G.rect(c, 2, 1, 9, 4, '#e0dcd0'); G.hl(c, 2, 1, 9, '#f0ece0');
      // Teddybär
      G.circle(c, 14, 3, 2, '#b8884a'); G.px(c, 12, 1, '#b8884a'); G.px(c, 16, 1, '#b8884a'); G.px(c, 13, 3, '#000'); G.px(c, 15, 3, '#000'); G.rect(c, 13, 5, 3, 3, '#b8884a'); G.px(c, 14, 4, '#3a2010');
      G.rect(c, 24, 4, 7, 2, '#c8b890'); G.px(c, 27, 4, '#6a1218');
    }
  });
  def('paperstars', {
    w: 26, h: 30, layer: 'over', foot: null, anim: true,
    draw(c, o, t) {
      G.hl(c, 4, 0, 18, '#4a3a2c');
      for (let i = 0; i < 4; i++) {
        const x = 5 + i * 5, len = 8 + (i % 3) * 6, sw = Math.round(Math.sin(t * 1.1 + i * 1.7) * 1.5);
        G.vl(c, x + Math.round(sw / 2), 1, len, '#8a8a9a');
        const sx = x + sw, sy = 1 + len;
        const col = ['#e8d040', '#f0f0ff', '#e8a0c0', '#a0d0f0'][i];
        G.px(c, sx, sy, col); G.px(c, sx - 1, sy, col); G.px(c, sx + 1, sy, col); G.px(c, sx, sy - 1, col); G.px(c, sx, sy + 1, col); G.px(c, sx - 1, sy + 1, col); G.px(c, sx + 1, sy + 1, col);
      }
    }
  });
  def('sketchbook', {
    w: 14, h: 10, layer: 'floor', foot: null, anim: true, key: undefined,
    draw(c, o, t) {
      G.rect(c, 1, 2, 12, 7, '#d8cfb4'); G.vl(c, 7, 2, 7, '#a89c80'); G.frame(c, 1, 2, 12, 7, '#7a6a50');
      G.line(c, 2, 7, 5, 4, '#6a6a76'); G.circle(c, 10, 4, 1, '#e8c030'); G.px(c, 4, 6, '#c03030'); G.px(c, 5, 6, '#c03030');
      G.rect(c, 11, 8, 3, 1, '#c03030'); G.rect(c, 11, 9, 3, 1, '#3060c0');
      if (Math.sin(t * 3) > 0.9) G.px(c, 12, 3, '#fff');
    }
  });

  /* ============================================ Keller: Ofen, Regal, Spiegel */
  def('stove', {
    w: 20, h: 30, foot: [1, 14, 18, 16], anim: true,
    draw(c, o, t) {
      G.shadow(c, 10, 29, 9, 2, 0.4);
      G.rect(c, 2, 10, 16, 19, '#2a2a30'); G.rect(c, 3, 11, 14, 17, '#3a3a44'); G.hl(c, 2, 10, 16, '#5a5a66'); G.vl(c, 3, 11, 17, '#4a4a56');
      G.rect(c, 8, 1, 4, 10, '#2a2a30'); G.rect(c, 7, 0, 6, 2, '#3a3a44');
      G.rect(c, 5, 17, 10, 7, '#0a0806'); G.frame(c, 5, 17, 10, 7, '#6a6a76');
      const fl = Math.sin(t * 9) * 0.5 + Math.sin(t * 13) * 0.5;
      if (o.cold) { G.rect(c, 6, 22, 8, 2, '#2a2622'); G.px(c, 8, 22, '#4a4440'); G.px(c, 11, 23, '#3a3430'); G.rect(c, 3, 26, 14, 2, '#1a1a20'); G.px(c, 16, 14, '#d8b040'); return; }
      G.rect(c, 6, 21, 8, 3, '#c04a1a'); G.rect(c, 7, 19 - Math.round(fl), 6, 4, '#e88a2a'); G.rect(c, 9, 18 - Math.round(fl), 2, 3, '#ffd060');
      G.rect(c, 3, 26, 14, 2, '#1a1a20'); G.px(c, 16, 14, '#d8b040');
    },
    light: o => o.cold ? [] : [{ x: 10, y: 20, r: 54, c: [255, 150, 70], i: 0.7, flick: 1 }]
  });
  def('trophyshelf', {
    w: 30, h: 34, foot: [0, 22, 30, 12], key: o => 'trophyshelf',
    draw(c) {
      G.shadow(c, 15, 33, 15, 2, 0.4);
      G.rect(c, 0, 2, 30, 31, P.w0); G.rect(c, 1, 3, 28, 29, P.w2);
      G.rect(c, 2, 4, 26, 12, '#14100c'); G.rect(c, 2, 18, 26, 12, '#14100c');
      G.hl(c, 1, 16, 28, P.w4); G.hl(c, 1, 30, 28, P.w4);
      // sechs Gläser, jedes mit einem Andenken
      const jar = (x, y, item) => {
        G.rect(c, x, y, 7, 9, 'rgba(180,210,200,0.35)'); G.frame(c, x, y, 7, 9, '#7a9696'); G.rect(c, x, y - 1, 7, 2, '#5a4a30');
        G.rect(c, x + 1, y + 4, 5, 4, 'rgba(120,150,110,0.5)');
        if (item === 'glasses') { G.ring(c, x + 2, y + 5, 1, '#d8d0a0'); G.ring(c, x + 5, y + 5, 1, '#d8d0a0'); }
        if (item === 'pen') G.line(c, x + 1, y + 7, x + 5, y + 3, '#2a2a30');
        if (item === 'beads') for (let i = 0; i < 4; i++) G.px(c, x + 1 + i, y + 6, '#e8e0d0');
        if (item === 'string') G.line(c, x + 1, y + 7, x + 5, y + 4, '#d8d8e0');
        if (item === 'compass') { G.line(c, x + 3, y + 3, x + 1, y + 8, '#a0a0b0'); G.line(c, x + 3, y + 3, x + 5, y + 8, '#a0a0b0'); }
        if (item === 'coins') { G.px(c, x + 2, y + 6, '#d0d0d8'); G.px(c, x + 4, y + 6, '#d0d0d8'); }
        G.rect(c, x + 1, y + 10, 5, 2, '#e8e0c8');
      };
      jar(4, 6, 'glasses'); jar(12, 6, 'pen'); jar(20, 6, 'beads'); jar(4, 19, 'string'); jar(12, 19, 'compass'); jar(20, 19, 'coins');
    }
  });
  def('chevalmirror', {
    w: 20, h: 36, foot: [3, 28, 14, 8], anim: true,
    key: o => undefined,
    draw(c, o, t) {
      G.shadow(c, 10, 35, 8, 2, 0.4);
      G.rect(c, 2, 0, 16, 30, P.w1); G.rect(c, 3, 1, 14, 28, o.open ? '#101820' : '#2a2a30');
      G.line(c, 4, 34, 3, 29, P.w1); G.line(c, 16, 34, 17, 29, P.w1);
      if (!o.open) {
        // Tuch drüber
        G.rect(c, 3, 1, 14, 22, '#a89c88'); G.hl(c, 3, 1, 14, '#c8bca8'); for (let x = 5; x < 16; x += 3) G.vl(c, x, 2, 21, '#8a7e6c');
        G.rect(c, 3, 21, 14, 3, '#a89c88'); G.px(c, 5, 24, '#a89c88'); G.px(c, 11, 25, '#a89c88');
      } else {
        // dunkles Glas mit schwacher Gestalt dahinter
        G.rect(c, 4, 2, 12, 26, '#0c1418'); G.hl(c, 4, 2, 12, '#2a3a44');
        const a = 0.25 + 0.15 * Math.sin(t * 1.3);
        c.globalAlpha = a; G.rect(c, 6, 8, 8, 16, '#8a98a8'); G.circle(c, 10, 7, 3, '#c8d0d8'); c.globalAlpha = 1;
        G.px(c, 9, 7, '#000'); G.px(c, 11, 7, '#000');
      }
    }
  });

  /* ============================================================== Turm */
  RH.drawBrenner = function (c, x, y) {
    // sitzendes Skelett an der Wand, rechts neben der Leiter (Seitenansicht), y = Boden
    G.rect(c, x, y - 4, 14, 3, '#b8b0a0'); G.rect(c, x + 8, y - 12, 4, 9, '#2a2a34'); G.rect(c, x + 8, y - 14, 5, 5, '#d8d0b8');
    G.px(c, x + 10, y - 12, '#000'); G.hl(c, x + 9, y - 10, 3, '#a8a088');
    G.rect(c, x + 2, y - 8, 7, 5, '#3a3a44'); G.hl(c, x, y - 5, 6, '#d8d0b8'); G.rect(c, x - 4, y - 2, 5, 2, '#d8d0b8');
    // Taschenuhr in der Knochenhand
    G.circle(c, x + 3, y - 6, 2, '#d8b040'); G.px(c, x + 3, y - 6, '#e8e0d0');
    // Kratzspuren an der Wand
    for (let i = 0; i < 4; i++) G.vl(c, x + 14 + i * 2, y - 26, 12, '#1a0e10');
  };
})();
