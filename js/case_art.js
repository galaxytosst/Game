/* =========================================================================
   RABENHORST – Grafiken der Nebenfälle in doppelter Auflösung
   Hotel Fortuna (Zimmer 14), Bäckerei Mahlke, Kristall-Lichtspiele.
   Alle Typen hires: true (Koordinaten x2, Größe w/h in Weltpixeln).
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, H = U.hash;
  const A = RH.artDef;
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);
  const mix = (a, b, k) => RH.mix(a, b, k);
  const glow = (c, x, y, w, h, col, a) => { c.globalAlpha = a; R(c, x, y, w, h, col); c.globalAlpha = 1; };
  const WOOD = ['#1e130e', '#2e1c14', '#43291b', '#5c3923', '#7a4d2e', '#9a663c'];

  /* ================================================================ Wände */
  const WN = ['#2e1c14', '#43291b', '#1e130e', '#5c3923'];
  RH.makeWallHi('hotel', { paper: ['#3a1e22', '#4a2a2c', '#2a1418', '#5a3436'], kind: 'damask', wain: WN });
  RH.makeWallHi('hotelflur', { paper: ['#2e3424', '#3a4030', '#22281a', '#4a5238'], kind: 'stripe', wain: WN });
  RH.makeWallHi('bakery', { paper: ['#b8b4a4', '#c4c0b0', '#8a867a', '#6a5a40'], kind: 'tile', wain: ['#2a4a3a', '#36583f', '#1a2b22', '#4f7853'] });
  RH.makeWallHi('bakeshop', { paper: ['#5a5040', '#665c4a', '#4a4032', '#7a7060'], kind: 'stripe', wain: WN });
  RH.makeWallHi('flat', { paper: ['#3a3a30', '#44443a', '#2e2e26', '#56564a'], kind: 'pin', wain: WN });
  RH.makeWallHi('cinema', { paper: ['#4a1418', '#5a1a20', '#3a0e12', '#6a2a2e'], kind: 'velvet', wain: ['#1e130e', '#2e1c14', '#121014', '#43291b'] });
  RH.makeWallHi('booth', { paper: ['#3a3e38', '#444a42', '#2e322c', '#50564c'], kind: 'pin', wain: ['#2a2c28', '#3a3c36', '#1a1c18', '#4a4c44'] });
  RH.makeWallHi('yard', { paper: ['#4a4038', '#544a40', '#3a322c', '#5e5448'], kind: 'tile', wain: ['#3a3430', '#4a443e', '#2a2420', '#5a544c'] });

  /* ================================================================ Böden */
  RH.FLOOR.hcarpet = RH.FLOOR.carpet || RH.FLOOR.parquet;
  RH.FLOOR.btiles = RH.FLOOR.tiles || RH.FLOOR.stone;
  RH.FLOOR.bstone = RH.FLOOR.stone;
  RH.FLOOR.kcarpet = RH.FLOOR.carpet || RH.FLOOR.parquet;
  RH.FLOOR_HI.hcarpet = function (pb, X0, Y0) {
    // abgetretener Hotelteppich: Weinrot mit goldenen Rauten
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, lx = X & 15, ly = Y & 15;
      const d = Math.abs(lx - 7.5) + Math.abs(ly - 7.5);
      let col = '#4a1e22';
      if (d > 6.5 && d < 7.6) col = '#7a5a2a';
      else if (d < 2) col = '#5a2a2c';
      if (H(X, Y, 3) < 0.2) col = mix(col, '#2a0e12', 0.4);
      if (H(X >> 3, Y >> 3, 8) < 0.15 && H(X, Y, 9) < 0.5) col = mix(col, '#6a4a3a', 0.35);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.btiles = function (pb, X0, Y0) {
    // Terrakottafliesen mit Mehlstaub
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, lx = X % 12, ly = Y % 12, cx = X / 12 | 0, cy = Y / 12 | 0;
      let col = H(cx, cy, 2) < 0.5 ? '#7a3e28' : '#6a3422';
      if (lx === 0 || ly === 0) col = '#3a2018';
      else if (lx === 1 || ly === 1) col = mix(col, '#c08060', 0.2);
      if (H(X, Y, 5) < 0.06 + 0.12 * H(X >> 4, Y >> 4, 6)) col = mix(col, '#e8e0d0', 0.5);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.bstone = function (pb, X0, Y0) {
    // Steinplatten der Backstube, weiß bestäubt
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, row = Y >> 4, off = (row & 1) * 10, lx = (X + off) % 20, ly = Y & 15;
      let col = H((X + off) / 20 | 0, row, 3) < 0.5 ? '#5a5650' : '#66625a';
      if (lx === 0 || ly === 0) col = '#2e2c28';
      if (H(X, Y, 7) < 0.1) col = mix(col, '#3a3832', 0.5);
      if (H(X, Y, 9) < 0.12 + 0.2 * H(X >> 3, Y >> 3, 4)) col = mix(col, '#d8d4cc', 0.45);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.kcarpet = function (pb, X0, Y0) {
    // Kinoteppich: dunkelrot mit Streifenmuster
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, k = (X + Y * 2) % 24;
      let col = '#3a1014';
      if (k < 2) col = '#5a2024'; else if (k === 12) col = '#6a4a24';
      if (H(X, Y, 4) < 0.15) col = mix(col, '#1a0608', 0.4);
      pb.set(X, Y, col);
    }
  };
  if (RH.STEP_SND) Object.assign(RH.STEP_SND, { hcarpet: 'carpet', btiles: 'stone', bstone: 'stone', kcarpet: 'carpet' });

  /* ================================================================ Hotel */
  // Eisenbett mit Daunendecke; o.v 'made'|'messy'|'stripped'
  A('hbed', {
    w: 40, h: 34, foot: [0, 12, 40, 22], hires: true, key: o => 'hbed' + (o.v || 'made'),
    draw(c, o) {
      G.shadow(c, 40, 66, 38, 4, 0.4);
      // Kopfteil
      R(c, 2, 0, 76, 4, '#2a2a30'); for (let i = 0; i < 9; i++) G.vl(c, 6 + i * 8, 4, 18, '#3a3a42'); R(c, 2, 2, 4, 64, '#2a2a30'); R(c, 74, 2, 4, 64, '#2a2a30');
      G.circle(c, 4, 1, 3, '#a8812e'); G.circle(c, 76, 1, 3, '#a8812e');
      // Matratze, Laken
      R(c, 6, 20, 68, 42, '#d8d0c0'); G.hl(c, 6, 20, 68, '#ece6da');
      if (o.v !== 'stripped') {
        // Kissen
        R(c, 12, 22, 24, 10, '#f0ece4'); R(c, 44, 22, 24, 10, '#f0ece4'); G.hl(c, 12, 31, 24, '#c8c0b0'); G.hl(c, 44, 31, 24, '#c8c0b0');
        // Decke
        const dk = '#6a3a3e';
        if (o.v === 'messy') { R(c, 6, 36, 68, 26, dk); G.line(c, 6, 40, 40, 34, mix(dk, '#000', 0.3)); R(c, 48, 34, 26, 8, '#d8d0c0'); }
        else { R(c, 6, 34, 68, 28, dk); G.hl(c, 6, 34, 68, mix(dk, '#ffffff', 0.25)); R(c, 6, 34, 68, 4, '#e8e2d6'); }
        for (let i = 0; i < 5; i++) G.hl(c, 8, 42 + i * 4, 64, mix(dk, '#000000', 0.18));
      }
      // Fußteil
      R(c, 2, 58, 76, 8, '#2a2a30'); G.hl(c, 2, 58, 76, '#4a4a52'); G.circle(c, 4, 59, 3, '#a8812e'); G.circle(c, 76, 59, 3, '#a8812e');
    }
  });
  // Kleiderschrank; o.v 'plain'|'mirror'
  A('wardrobe', {
    w: 30, h: 46, foot: [0, 36, 30, 10], hires: true, key: o => 'wardrobe' + (o.v || ''),
    draw(c, o) {
      G.shadow(c, 30, 90, 30, 3, 0.45);
      R(c, 0, 0, 60, 6, WOOD[3]); G.hl(c, 0, 0, 60, WOOD[5]); R(c, 2, 6, 56, 80, WOOD[2]); G.vl(c, 2, 6, 80, WOOD[3]); G.vl(c, 57, 6, 80, WOOD[0]);
      for (const dx of [5, 31]) {
        R(c, dx, 9, 24, 70, WOOD[1]); R(c, dx + 1, 10, 22, 68, WOOD[2]);
        if (o.v === 'mirror' && dx === 31) { R(c, dx + 3, 13, 18, 40, '#5a6a78'); c.globalAlpha = 0.3; G.line(c, dx + 5, 50, dx + 18, 16, '#ffffff'); c.globalAlpha = 1; }
        else { R(c, dx + 3, 13, 18, 28, WOOD[1]); R(c, dx + 4, 14, 16, 26, WOOD[3]); R(c, dx + 3, 46, 18, 28, WOOD[1]); R(c, dx + 4, 47, 16, 26, WOOD[3]); }
      }
      G.vl(c, 30, 9, 70, WOOD[0]); R(c, 27, 40, 2, 5, '#d4ab48'); R(c, 32, 40, 2, 5, '#d4ab48');
      R(c, 0, 82, 60, 6, WOOD[1]); G.hl(c, 0, 82, 60, WOOD[3]); R(c, 3, 88, 5, 3, WOOD[0]); R(c, 52, 88, 5, 3, WOOD[0]);
    }
  });
  // Waschtisch mit Marmorplatte, Schüssel, Krug, Spiegel
  A('washstand', {
    w: 20, h: 30, foot: [0, 20, 20, 10], hires: true, key: () => 'washstand',
    draw(c) {
      G.shadow(c, 20, 58, 18, 3, 0.4);
      R(c, 6, 0, 28, 20, WOOD[2]); R(c, 8, 2, 24, 16, '#6a7a88'); c.globalAlpha = 0.25; G.line(c, 10, 16, 22, 4, '#ffffff'); c.globalAlpha = 1;
      R(c, 2, 26, 36, 32, WOOD[2]); G.vl(c, 2, 26, 32, WOOD[3]); R(c, 6, 34, 28, 10, WOOD[1]); R(c, 18, 38, 4, 2, '#d4ab48');
      R(c, 0, 22, 40, 6, '#d8d4cc'); G.hl(c, 0, 22, 40, '#f0ece4'); G.px(c, 8, 24, '#a8a49c'); G.px(c, 30, 25, '#a8a49c');
      G.ellipse(c, 16, 21, 9, 3, '#e8e4dc'); G.ellipse(c, 16, 21, 6, 2, '#a8b8c4');
      R(c, 28, 12, 7, 10, '#e8e4dc'); G.px(c, 35, 14, '#e8e4dc'); G.hl(c, 28, 12, 7, '#ffffff');
      R(c, 6, 20, 2, 1, '#c8a870');
    }
  });
  // Schlüsselbrett (Wand); o.missing: Zimmernummern, deren Schlüssel fehlen
  A('keyboard', {
    w: 32, h: 22, layer: 'wall', foot: null, hires: true, key: o => 'keyboard' + (o.missing || []).join('-'),
    draw(c, o) {
      R(c, 0, 0, 64, 44, WOOD[1]); R(c, 2, 2, 60, 40, WOOD[3]); G.hl(c, 2, 2, 60, WOOD[5]);
      const miss = o.missing || [];
      for (let i = 0; i < 8; i++) {
        const nr = 10 + i, x = 6 + (i % 4) * 14, y = 6 + Math.floor(i / 4) * 18;
        F.draw(c, String(nr), x + 4, y, '#e8d8a8', { align: 'center' });
        G.px(c, x + 4, y + 9, '#d4ab48');
        if (miss.indexOf(nr) < 0) { G.vl(c, x + 4, y + 10, 5, '#a8812e'); G.circle(c, x + 4, y + 16, 2, '#d4ab48'); R(c, x + 2, y + 15, 5, 4, '#7a2a2a'); }
      }
    }
  });
  // Musterkoffer; o.open
  A('suitcase', {
    w: 24, h: 16, foot: [0, 6, 24, 10], hires: true, key: o => 'suitcase' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 24, 30, 22, 3, 0.4);
      if (o.open) {
        R(c, 2, 0, 44, 12, '#4a2e1c'); R(c, 4, 2, 40, 9, '#7a1e24');
        R(c, 2, 12, 44, 18, '#5c3923'); R(c, 4, 13, 40, 14, '#d8d0b8'); for (let i = 0; i < 4; i++) G.hl(c, 6, 15 + i * 3, 36, '#8a8070');
        R(c, 10, 14, 14, 10, '#2a2630'); G.hl(c, 10, 14, 14, '#4a4650');
      } else {
        R(c, 2, 6, 44, 24, '#5c3923'); G.hl(c, 2, 6, 44, '#7a4d2e'); G.hl(c, 2, 17, 44, '#2e1c14');
        R(c, 18, 2, 12, 5, '#2e1c14'); R(c, 20, 3, 8, 2, '#5c3923');
        R(c, 6, 15, 6, 5, '#a8812e'); R(c, 36, 15, 6, 5, '#a8812e'); R(c, 20, 14, 8, 6, '#d4ab48'); for (let i = 0; i < 3; i++) G.px(c, 21 + i * 3, 17, '#2a1a08');
        F.draw(c, 'K.F.', 24, 21, '#c8a870', { align: 'center' });
      }
    }
  });
  // Kratzspuren auf dem Boden (Ebene floor)
  A('scratch', {
    w: 30, h: 10, layer: 'floor', foot: null, hires: true, key: () => 'scratch',
    draw(c) { c.globalAlpha = 0.55; for (let i = 0; i < 5; i++) { G.line(c, 4 + i * 2, 4 + i * 3, 52 + i * 2, 2 + i * 3, '#c8a070'); } c.globalAlpha = 1; }
  });
  // Pfeifenasche (Ebene floor)
  A('ash', {
    w: 8, h: 6, layer: 'floor', foot: null, hires: true, key: () => 'ash',
    draw(c) { for (let i = 0; i < 9; i++) G.px(c, 3 + Math.floor(H(i, 1, 4) * 10), 2 + Math.floor(H(i, 2, 4) * 8), i % 3 ? '#6a6a6a' : '#2a2a2a'); }
  });
  // Tapetentür: zunächst unsichtbar, nach dem Fund ein feiner Spalt; o.found, o.open
  A('tapdoor', {
    w: 26, h: 34, layer: 'wall', foot: null, hires: true, key: o => 'tapdoor' + (o.found ? 1 : 0) + (o.open ? 1 : 0),
    draw(c, o) {
      if (o.open) { R(c, 4, 6, 44, 60, '#0b0a0f'); R(c, 6, 8, 40, 58, '#1a1418'); R(c, 46, 6, 6, 60, '#3a1e22'); return; }
      if (!o.found) return;
      c.globalAlpha = 0.85; G.vl(c, 4, 6, 60, '#120a0c'); G.vl(c, 47, 6, 60, '#120a0c'); G.hl(c, 4, 6, 44, '#120a0c'); c.globalAlpha = 1;
      G.px(c, 42, 36, '#7a5a2a'); G.px(c, 43, 36, '#7a5a2a');
    }
  });
  // Kaminsims mit Blutspur (Ergänzung zum vorhandenen Kamin, Ebene over)
  A('bloodmark', {
    w: 12, h: 8, layer: 'floor', foot: null, hires: true, key: () => 'bloodmark',
    draw(c) { R(c, 4, 4, 10, 5, '#4a0e10'); R(c, 6, 3, 6, 2, '#3a0a0c'); G.px(c, 16, 6, '#4a0e10'); G.px(c, 18, 9, '#4a0e10'); }
  });

  /* ============================================================= Bäckerei */
  // Großer Backofen (Ziegel, eiserne Türen, Schieber oben); o.cold, o.damper ('zu'|'auf')
  A('oven', {
    w: 64, h: 50, foot: [0, 32, 64, 18], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 64, 98, 62, 4, 0.4);
      // Ziegelmauerwerk
      for (let y = 0; y < 96; y++) for (let x = 0; x < 128; x++) {
        const row = y >> 2, off = (row & 1) * 4, bx = (x + off) % 8;
        let col = H((x + off) >> 3, row, 3) < 0.5 ? '#7a3a28' : '#6a3020';
        if (bx === 0 || (y & 3) === 0) col = '#3a2018';
        if (H(x >> 2, y >> 2, 5) < 0.08) col = mix(col, '#1a0e0a', 0.5);
        if (y > 4 && H(x, y, 11) < 0.04) col = '#d8d0c0';
        G.px(c, x, y, col);
      }
      // Gesims und Abzug
      R(c, 0, 0, 128, 6, '#4a2a1e'); G.hl(c, 0, 0, 128, '#8a5a3a');
      // Schieber: Hebel oben rechts
      const zu = o.damper === 'zu';
      R(c, 98, 8, 22, 6, '#2a2a2e'); G.hl(c, 98, 8, 22, '#4a4a52'); R(c, zu ? 98 : 112, 6, 6, 10, '#121014'); G.line(c, zu ? 101 : 115, 6, zu ? 92 : 124, 0, '#3a3a40');
      // zwei Ofentüren
      for (const dx of [14, 68]) {
        R(c, dx, 30, 46, 30, '#1a1a1e'); R(c, dx + 2, 32, 42, 26, '#2a2a30'); G.hl(c, dx + 2, 32, 42, '#4a4a52');
        R(c, dx + 16, 42, 14, 3, '#5a5a62'); G.px(c, dx + 4, 34, '#5a5a62'); G.px(c, dx + 40, 34, '#5a5a62');
      }
      // Feuerloch unten mit Glut
      R(c, 40, 72, 48, 18, '#121014'); R(c, 42, 74, 44, 14, '#1a0e0a');
      if (!o.cold) {
        const fl = 0.6 + 0.3 * Math.sin(t * 7) + 0.1 * Math.sin(t * 13);
        for (let i = 0; i < 10; i++) { const fx = 44 + i * 4, fh = 4 + Math.round((Math.sin(t * 5 + i * 1.7) + 1) * 3); R(c, fx, 88 - fh, 3, fh, i % 2 ? '#ff8a2a' : '#ffb040'); }
        glow(c, 42, 74, 44, 14, '#ff6a1a', 0.25 * fl);
      } else { for (let i = 0; i < 12; i++) G.px(c, 44 + i * 3, 86 - (i % 3), '#5a2a1a'); }
      R(c, 36, 70, 56, 3, '#3a3a40');
      // Schild
      R(c, 48, 16, 32, 9, '#d8d0b8'); F.draw(c, 'MAHLKE', 64, 16, '#3a2018', { align: 'center' });
    },
    light: o => o.cold ? [] : [{ x: 64, y: 44, r: 50, c: [255, 140, 60], i: 0.45 + 0.08 * Math.sin((RH.world ? RH.world.t : 0) * 7) }]
  });
  // Teigmulde aus Holz
  A('trough', {
    w: 44, h: 24, foot: [0, 10, 44, 14], hires: true, key: () => 'trough',
    draw(c) {
      G.shadow(c, 44, 46, 42, 3, 0.4);
      R(c, 4, 34, 6, 12, WOOD[1]); R(c, 78, 34, 6, 12, WOOD[1]);
      R(c, 0, 10, 88, 26, WOOD[2]); G.hl(c, 0, 10, 88, WOOD[4]); G.vl(c, 0, 10, 26, WOOD[3]);
      R(c, 4, 12, 80, 12, '#e8dcc0'); G.hl(c, 4, 12, 80, '#f4ecd8'); for (let i = 0; i < 6; i++) G.ellipse(c, 14 + i * 12, 18, 4, 2, '#f8f0e0');
      R(c, 70, 4, 4, 10, WOOD[4]); R(c, 66, 2, 12, 3, WOOD[3]);
    }
  });
  // Tisch mit Backblechen voller Brötchen; o.v 'gut'|'breit' (übergar, zerlaufen)
  A('rolltable', {
    w: 52, h: 28, foot: [0, 12, 52, 16], hires: true, key: o => 'rolltable' + (o.v || ''),
    draw(c, o) {
      G.shadow(c, 52, 54, 50, 3, 0.4);
      R(c, 4, 30, 5, 22, WOOD[1]); R(c, 95, 30, 5, 22, WOOD[1]);
      R(c, 0, 14, 104, 18, WOOD[3]); G.hl(c, 0, 14, 104, WOOD[5]); for (let x = 2; x < 104; x += 13) G.vl(c, x, 15, 16, WOOD[2]);
      const broad = o.v === 'breit';
      for (let b = 0; b < 3; b++) {
        const bx = 4 + b * 33; R(c, bx, 4, 30, 22, '#3a3a40'); R(c, bx + 1, 5, 28, 20, '#4a4a52');
        for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) {
          const x = bx + 5 + k * 7, y = 9 + r * 6;
          if (broad) { G.ellipse(c, x, y + 1, 4, 2, '#e8d8b0'); G.hl(c, x - 2, y + 1, 4, '#c8b48a'); }
          else { G.ellipse(c, x, y, 3, 2, '#f0e4c8'); G.vl(c, x, y - 1, 2, '#c8b48a'); }
        }
      }
    }
  });
  A('floursacks', {
    w: 30, h: 26, foot: [0, 12, 30, 14], hires: true, key: () => 'floursacks',
    draw(c) {
      G.shadow(c, 30, 50, 28, 3, 0.4);
      const sack = (x, y, w, h) => { R(c, x, y + 4, w, h - 4, '#d8ccb0'); G.ellipse(c, x + w / 2, y + 4, w / 2, 4, '#e8dcc0'); G.vl(c, x, y + 4, h - 4, '#b8ac90'); G.vl(c, x + w - 1, y + 4, h - 4, '#a89c80'); F.draw(c, 'MEHL', x + w / 2, y + h / 2, '#6a5a3a', { align: 'center' }); };
      sack(2, 18, 26, 32); sack(30, 20, 28, 30); sack(16, 0, 26, 26);
      for (let i = 0; i < 12; i++) G.px(c, 4 + Math.floor(H(i, 1, 2) * 52), 46 + Math.floor(H(i, 2, 2) * 4), '#f0ece4');
    }
  });
  // Kohlenhaufen; o.hook: Schieberhaken liegt darin
  A('coalheap', {
    w: 36, h: 22, foot: [2, 10, 32, 12], hires: true, key: o => 'coal2' + (o.hook ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 36, 42, 34, 3, 0.4);
      // Bretterverschlag dahinter
      for (let i = 0; i < 9; i++) { R(c, 2 + i * 8, 0, 7, 34, i % 2 ? WOOD[1] : WOOD[2]); R(c, 2 + i * 8, 0, 1, 34, WOOD[0]); R(c, 4 + i * 8, 3, 1, 1, '#8a8478'); }
      R(c, 0, 0, 72, 2, WOOD[3]); R(c, 0, 12, 72, 2, WOOD[0]);
      for (let i = 0; i < 110; i++) { const a = H(i, 1, 3), b = H(i, 2, 3); const x = 6 + a * 60, y = 40 - b * (24 - Math.abs(x - 36) * 0.6); const v = H(i, 3, 3); R(c, Math.round(x), Math.round(Math.max(10, y)), 4, 3, v < 0.25 ? '#6a6a76' : v < 0.6 ? '#3a3a42' : '#24242a'); }
      if (o.hook) { G.line(c, 10, 30, 60, 16, '#4a4a52'); G.line(c, 10, 31, 60, 17, '#2a2a30'); G.line(c, 60, 16, 64, 20, '#4a4a52'); }
      R(c, 50, 24, 4, 14, WOOD[3]); R(c, 46, 36, 12, 6, '#3a3a40');
    }
  });
  // Ladentheke mit Glasvitrine, Waage und Registrierkasse
  A('shopcounter', {
    w: 64, h: 32, foot: [0, 14, 64, 18], hires: true, key: () => 'shopcounter',
    draw(c) {
      G.shadow(c, 64, 62, 62, 4, 0.4);
      R(c, 0, 18, 128, 42, WOOD[2]); G.hl(c, 0, 18, 128, WOOD[5]);
      R(c, 4, 24, 70, 30, '#2a3440'); R(c, 5, 25, 68, 28, '#3a4a58'); c.globalAlpha = 0.25; G.line(c, 10, 50, 30, 26, '#ffffff'); c.globalAlpha = 1;
      for (let i = 0; i < 5; i++) { G.ellipse(c, 14 + i * 13, 44, 5, 3, '#c89a5a'); G.hl(c, 11 + i * 13, 43, 6, '#e8c890'); }
      for (let i = 0; i < 4; i++) G.ellipse(c, 18 + i * 14, 34, 5, 2, '#a86a3a');
      for (let i = 0; i < 3; i++) { const px = 80 + i * 15; R(c, px, 26, 12, 26, WOOD[1]); R(c, px + 1, 27, 10, 24, WOOD[3]); }
      R(c, 0, 58, 128, 4, WOOD[1]);
      // Waage
      R(c, 14, 6, 26, 4, '#a8812e'); G.vl(c, 26, 0, 8, '#a8812e'); G.ellipse(c, 16, 6, 7, 2, '#d4ab48'); G.ellipse(c, 38, 6, 7, 2, '#d4ab48'); G.circle(c, 26, 2, 3, '#d4ab48');
      // Registrierkasse
      R(c, 86, 0, 30, 18, '#5a4a3a'); R(c, 88, 2, 26, 6, '#2a2630'); F.draw(c, '0,00', 101, 1, '#e8d8a8', { align: 'center' }); for (let i = 0; i < 8; i++) G.px(c, 90 + (i % 4) * 6, 11 + Math.floor(i / 4) * 3, '#e8e0cc'); R(c, 84, 16, 34, 3, '#3a2a1e');
      R(c, 56, 10, 14, 8, '#e8e0cc'); G.hl(c, 56, 10, 14, '#ffffff');
    }
  });
  // Brotregal (Wand)
  A('breadshelf', {
    w: 48, h: 34, layer: 'wall', foot: null, hires: true, key: o => 'breadshelf' + (o.empty ? 1 : 0),
    draw(c, o) {
      R(c, 0, 0, 96, 68, WOOD[1]); R(c, 2, 2, 92, 64, WOOD[0]);
      for (let s = 0; s < 3; s++) {
        const y = 20 + s * 22; R(c, 2, y, 92, 3, WOOD[3]); G.hl(c, 2, y, 92, WOOD[4]);
        const n = o.empty ? (s === 2 ? 2 : 0) : 5;
        for (let i = 0; i < n; i++) { const x = 8 + i * 17 + (s % 2) * 4; G.ellipse(c, x + 6, y - 5, 7, 5, s === 1 ? '#6a3a1e' : '#a8683a'); G.hl(c, x + 2, y - 8, 7, s === 1 ? '#8a5a2e' : '#d8985a'); G.px(c, x + 4, y - 6, '#5a2e14'); }
      }
      R(c, 30, 4, 36, 10, '#d8d0b8'); F.draw(c, 'BROT', 48, 5, '#3a2018', { align: 'center' });
    }
  });
  // Gerahmtes Foto (Wand); o.v 'wedding'
  A('photo', {
    w: 12, h: 14, layer: 'wall', foot: null, hires: true, key: o => 'photo' + (o.v || ''),
    draw(c) {
      R(c, 0, 0, 24, 28, '#a8812e'); R(c, 2, 2, 20, 24, '#d8d0b8'); R(c, 4, 4, 16, 18, '#6a645a');
      G.circle(c, 9, 10, 3, '#b8ae98'); R(c, 6, 13, 6, 9, '#2a2630'); G.circle(c, 15, 11, 3, '#b8ae98'); R(c, 12, 14, 7, 8, '#e8e4dc');
    }
  });
  // Geldkassette; o.open
  A('cashbox', {
    w: 14, h: 10, foot: [0, 4, 14, 6], hires: true, key: o => 'cashbox' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 14, 18, 13, 2, 0.4);
      R(c, 1, 6, 26, 12, '#3a4a3a'); G.hl(c, 1, 6, 26, '#5a6a5a'); R(c, 10, 10, 8, 4, '#a8812e'); for (let i = 0; i < 4; i++) G.px(c, 11 + i * 2, 12, '#2a1a08');
      if (o.open) { R(c, 1, 0, 26, 6, '#2a3a2a'); R(c, 4, 7, 20, 4, '#d8d0b8'); }
    }
  });
  // Lüftungsklappe (Wand); o.tied: mit Bindfaden festgebunden
  A('vent', {
    w: 16, h: 12, layer: 'wall', foot: null, hires: true, key: o => 'vent' + (o.tied ? 1 : 0),
    draw(c, o) {
      R(c, 0, 0, 32, 24, '#2a2a2e'); R(c, 2, 2, 28, 20, '#4a4a52');
      for (let i = 0; i < 5; i++) G.hl(c, 4, 5 + i * 4, 24, '#1a1a1e');
      if (o.tied) { G.line(c, 16, 22, 22, 34, '#c8b88a'); G.line(c, 15, 12, 17, 22, '#c8b88a'); R(c, 14, 11, 4, 3, '#c8b88a'); }
    }
  });
  // Zettelbrett der Backstube (Wand): Dienstplan
  A('dutyboard', {
    w: 18, h: 16, layer: 'wall', foot: null, hires: true, key: () => 'dutyboard',
    draw(c) { R(c, 0, 0, 36, 32, '#2a2a2e'); R(c, 2, 2, 32, 28, '#3a3a40'); for (let i = 0; i < 5; i++) G.hl(c, 5, 6 + i * 5, 24 - (i % 2) * 6, '#d8d4cc'); R(c, 26, 3, 7, 7, '#e8e0cc'); }
  });

  /* ================================================================= Kino */
  // Projektor mit Lampenhaus; o.label 'A'|'B', o.on (Lampe brennt), o.reel (Rolle eingelegt)
  A('projector', {
    w: 30, h: 42, foot: [4, 30, 22, 12], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 30, 82, 26, 4, 0.45);
      // Ständer
      R(c, 24, 52, 12, 26, '#2a2a30'); R(c, 14, 76, 32, 5, '#1a1a1e'); G.hl(c, 14, 76, 32, '#3a3a42');
      // Lampenhaus (hinten, links)
      R(c, 2, 26, 22, 26, '#3a3a42'); G.hl(c, 2, 26, 22, '#5a5a62'); for (let i = 0; i < 4; i++) G.hl(c, 4, 30 + i * 5, 18, '#2a2a30');
      R(c, 8, 18, 10, 8, '#2a2a30'); for (let i = 0; i < 3; i++) G.hl(c, 9, 19 + i * 2, 8, '#4a4a52');
      // Werk
      R(c, 24, 28, 30, 26, '#2e3a34'); G.hl(c, 24, 28, 30, '#4a5a52'); G.vl(c, 53, 28, 26, '#1a221e');
      R(c, 54, 36, 6, 8, '#1a1a1e'); G.circle(c, 59, 40, 3, '#3a4a58');
      // Spulen oben und unten
      const sp = (cx, cy, full) => { G.circle(c, cx, cy, 11, '#4a4a52'); G.circle(c, cx, cy, full ? 9 : 4, full ? '#1a1418' : '#2a2a30'); G.circle(c, cx, cy, 2, '#8a8a92'); const a = (o.on ? t * 4 : 0); G.px(c, cx + Math.round(Math.cos(a) * 6), cy + Math.round(Math.sin(a) * 6), '#8a8a92'); };
      sp(38, 12, o.reel !== false); sp(40, 66, !!o.reel2);
      G.line(c, 38, 22, 34, 28, '#1a1418'); G.line(c, 34, 54, 40, 56, '#1a1418');
      if (o.label) { R(c, 26, 44, 10, 8, '#d8d0b8'); F.draw(c, o.label, 31, 44, '#2a1a08', { align: 'center' }); }
      if (o.on) { const fl = 0.7 + 0.3 * Math.sin(t * 30); glow(c, 6, 32, 14, 8, '#fff0c0', 0.25 * fl); G.px(c, 13, 36, '#ffffff'); }
      // Kabel
      if (o.cable) { G.line(c, 4, 50, 0, 78, '#121014'); G.line(c, 5, 50, 1, 78, '#2a2a30'); }
    },
    light: o => o.on ? [{ x: 8, y: 18, r: 26, c: [255, 240, 200], i: 0.5 }] : []
  });
  // Regal mit Filmdosen (Wand); o.n Anzahl
  A('reelrack', {
    w: 40, h: 30, layer: 'wall', foot: null, hires: true, key: () => 'reelrack',
    draw(c) {
      R(c, 0, 0, 80, 60, '#2a2a2e'); R(c, 2, 2, 76, 56, '#1a1a1e');
      for (let s = 0; s < 3; s++) {
        const y = 18 + s * 19; R(c, 2, y, 76, 2, '#4a4a52');
        for (let i = 0; i < 6; i++) { if (s === 2 && i > 3) continue; const x = 5 + i * 12; R(c, x, y - 14, 10, 14, '#5a5a62'); G.hl(c, x, y - 14, 10, '#8a8a92'); R(c, x + 2, y - 10, 6, 5, s === 0 ? '#d8d0b8' : '#c84a3a'); F.draw(c, String(i + 1 + s * 6).slice(-1), x + 5, y - 11, '#2a1a08', { align: 'center' }); }
      }
    }
  });
  // Umrolltisch mit Kurbel
  A('rewind', {
    w: 34, h: 22, foot: [0, 10, 34, 12], hires: true, key: () => 'rewind',
    draw(c) {
      G.shadow(c, 34, 42, 32, 3, 0.4);
      R(c, 4, 22, 4, 18, WOOD[1]); R(c, 60, 22, 4, 18, WOOD[1]); R(c, 0, 14, 68, 10, WOOD[3]); G.hl(c, 0, 14, 68, WOOD[5]);
      G.circle(c, 14, 10, 9, '#4a4a52'); G.circle(c, 14, 10, 7, '#1a1418'); G.circle(c, 54, 10, 9, '#4a4a52'); G.circle(c, 54, 10, 3, '#2a2a30');
      G.line(c, 14, 3, 54, 4, '#1a1418'); R(c, 62, 6, 2, 8, '#8a8a92'); R(c, 62, 4, 6, 2, '#8a8a92');
    }
  });
  // Stuhlreihe im Saal
  A('seats', {
    w: 64, h: 22, foot: [0, 10, 64, 12], hires: true, key: o => 'seats' + (o.n || 6),
    draw(c, o) {
      const n = o.n || 6;
      G.shadow(c, 64, 42, 62, 3, 0.4);
      for (let i = 0; i < n; i++) {
        const x = 2 + i * (124 / n);
        R(c, x, 4, 18, 18, '#5a1a20'); G.hl(c, x, 4, 18, '#7a2a30'); G.vl(c, x, 4, 18, '#6a2228'); R(c, x + 1, 22, 16, 8, '#4a1418'); G.hl(c, x + 1, 22, 16, '#6a2228');
        R(c, x + 2, 30, 2, 10, '#1a1a1e'); R(c, x + 14, 30, 2, 10, '#1a1a1e'); R(c, x + 6, 1, 6, 3, '#a8812e');
      }
    }
  });
  // Leinwand mit Vorhang (Wand); o.film: flackernde Projektion
  A('screen', {
    w: 112, h: 44, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      R(c, 0, 0, 224, 88, '#2a0a0e'); R(c, 0, 0, 224, 6, '#a8812e'); G.hl(c, 0, 6, 224, '#5a3a14');
      R(c, 30, 10, 164, 70, '#121014');
      if (o.film) { const k = 0.5 + 0.4 * Math.sin(t * 23) * Math.sin(t * 3.1); R(c, 32, 12, 160, 66, mix('#8a8a90', '#d8d8e0', k)); }
      else R(c, 32, 12, 160, 66, '#3a3a40');
      for (const side of [0, 1]) for (let i = 0; i < 30; i++) { const x = side ? 224 - 30 + i : i; G.vl(c, x, 0, 86, (i + side) % 6 < 3 ? '#5a1a20' : '#4a1418'); }
      for (let i = 0; i < 224; i += 4) G.px(c, i, 86, '#d4ab48');
    },
    light: o => o.film ? [{ x: 56, y: 22, r: 70, c: [200, 200, 220], i: 0.3 }] : []
  });
  // Filmplakat (Wand); o.title, o.c Farbe
  A('poster', {
    w: 22, h: 30, layer: 'wall', foot: null, hires: true, key: o => 'poster' + (o.title || '') + (o.c || ''),
    draw(c, o) {
      const col = o.c || '#3a4a6a';
      R(c, 0, 0, 44, 60, '#a8812e'); R(c, 2, 2, 40, 56, col);
      for (let y = 0; y < 30; y++) G.hl(c, 2, 2 + y, 40, mix(col, '#000000', y / 60));
      G.circle(c, 22, 22, 9, mix(col, '#ffffff', 0.35)); R(c, 14, 30, 16, 14, mix(col, '#000000', 0.4));
      const lines = (o.title || 'FILM').split('\n');
      lines.forEach((l, i) => F.draw(c, l, 22, 44 + i * 7, '#f0e4c0', { align: 'center' }));
    }
  });
  // Tresor; o.open
  A('safe', {
    w: 22, h: 26, foot: [0, 14, 22, 12], hires: true, key: o => 'safe' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 22, 50, 20, 3, 0.45);
      R(c, 0, 2, 44, 46, '#2a2e2a'); G.hl(c, 0, 2, 44, '#4a524a'); G.vl(c, 43, 2, 46, '#121412');
      if (o.open) { R(c, 4, 6, 36, 38, '#121412'); R(c, 6, 20, 32, 2, '#3a3e3a'); R(c, 8, 12, 14, 8, '#d8d0b8'); R(c, 24, 26, 12, 6, '#a8a090'); R(c, -14, 6, 16, 38, '#3a3e3a'); }
      else { R(c, 4, 6, 36, 38, '#3a3e3a'); G.circle(c, 22, 22, 8, '#5a5e5a'); G.circle(c, 22, 22, 6, '#8a8e8a'); G.circle(c, 22, 22, 2, '#2a2e2a'); for (let i = 0; i < 12; i++) G.px(c, 22 + Math.round(Math.cos(i / 6 * Math.PI) * 7), 22 + Math.round(Math.sin(i / 6 * Math.PI) * 7), '#2a2e2a'); R(c, 30, 32, 6, 3, '#a8812e'); }
      R(c, 2, 48, 6, 2, '#121412'); R(c, 36, 48, 6, 2, '#121412');
    }
  });
  // Gestapelte Nitrofilmdosen mit roten Etiketten
  A('nitro', {
    w: 26, h: 20, foot: [0, 8, 26, 12], hires: true, key: () => 'nitro',
    draw(c) {
      G.shadow(c, 26, 38, 24, 3, 0.4);
      for (let s = 0; s < 4; s++) for (let i = 0; i < 2; i++) { const x = 6 + i * 22 + (s % 2) * 4, y = 28 - s * 7; G.ellipse(c, x + 8, y + 4, 10, 3, '#4a4a52'); R(c, x - 2, y, 20, 5, '#5a5a62'); G.hl(c, x - 2, y, 20, '#8a8a92'); R(c, x + 4, y + 1, 8, 3, '#c83a2a'); }
    }
  });
  // Kabel am Boden (Ebene floor); o.bad: abgeschabte Stelle
  A('cable', {
    w: 34, h: 10, layer: 'floor', foot: null, hires: true, key: o => 'cable' + (o.bad ? 1 : 0),
    draw(c, o) {
      for (let x = 0; x < 68; x++) { const y = 8 + Math.round(Math.sin(x / 9) * 3); G.px(c, x, y, '#121014'); G.px(c, x, y + 1, '#2a2a30'); }
      if (o.bad) { R(c, 36, 6, 5, 4, '#c8783a'); G.px(c, 37, 6, '#f0a050'); }
    }
  });
  // Projektionsfenster in der Kabinenwand (Wand)
  A('portwin', {
    w: 14, h: 10, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) { R(c, 0, 0, 28, 20, '#1a1a1e'); R(c, 3, 3, 22, 14, '#0b0a0f'); if (o.film) glow(c, 3, 3, 22, 14, '#d8d8e0', 0.2 + 0.1 * Math.sin(t * 20)); G.hl(c, 3, 10, 22, '#2a2a30'); }
  });
  // Messingschild (Wand); o.text
  A('plaque2', {
    w: 30, h: 12, layer: 'wall', foot: null, hires: true, key: o => 'plaque2' + (o.text || ''),
    draw(c, o) { R(c, 0, 0, 60, 24, '#7a5a1c'); R(c, 1, 1, 58, 22, '#d4ab48'); G.hl(c, 1, 1, 58, '#f0d27a'); (o.text || '').split('\n').forEach((l, i) => F.draw(c, l, 30, 3 + i * 9, '#2a1a08', { align: 'center' })); }
  });
})();
