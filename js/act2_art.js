/* =========================================================================
   RABENHORST – Akte II: Grafiken in doppelter Auflösung
   Speicherstadt (Block O), Villa Thorwald an der Elbchaussee, Hörkammer.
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
  const DARK = ['#120e10', '#1e1a1e', '#2a2428', '#3a3236'];
  const GOLD = ['#5a4214', '#7a5a1c', '#a8812e', '#d4ab48', '#f0d27a'];
  const night = () => !!(RH.S && RH.S.f.a2_phase >= 2);
  RH.a2Night = night;

  /* ================================================================ Wände */
  const WN = ['#2e1c14', '#43291b', '#1e130e', '#5c3923'];
  RH.makeWallHi('a2villa', { paper: ['#16241c', '#2a3a24', '#0e1812', '#7a6a32'], kind: 'damask', wain: WN });
  RH.makeWallHi('a2salon', { paper: ['#3e1216', '#4e1a1e', '#2e0c10', '#6a2a2a'], kind: 'velvet', wain: ['#1e130e', '#2e1c14', '#120c0a', '#43291b'] });
  RH.makeWallHi('a2speise', { paper: ['#26303a', '#323e4a', '#1c242c', '#5a6a72'], kind: 'stripe', wain: WN });
  RH.makeWallHi('a2biblio', { paper: ['#2e2216', '#3a2c1c', '#22180e', '#4a3a26'], kind: 'pin', wain: WN });
  RH.makeWallHi('a2kind', { paper: ['#5a4a4a', '#6a5656', '#4a3c3c', '#7a6a5a'], kind: 'stripe', wain: ['#5a5650', '#6a6660', '#3a3834', '#7a7670'] });
  RH.makeWallHi('a2schlaf', { paper: ['#3a2a36', '#4a3644', '#2a1e28', '#6a5462'], kind: 'damask', wain: WN });
  RH.makeWallHi('a2flur', { paper: ['#2e3024', '#3a3c2e', '#22241a', '#4a4c3a'], kind: 'stripe', wain: WN });
  RH.makeWallHi('a2turm', { paper: ['#4a4640', '#56524a', '#3a3632', '#66625a'], kind: 'pin', wain: ['#33261c', '#433226', '#241a12', '#56402e'] });
  RH.makeWallHi('a2kueche', { paper: ['#a8acb0', '#b8bcc0', '#7a8088', '#3a5a7a'], kind: 'tile', wain: ['#2a3a4a', '#3a4a5a', '#1a2a3a', '#4a6070'] });

  // Ziegel (Speicher), Bruchstein (Keller, Hörkammer)
  const brickHi = (cols, mort, big) => (pb, X0, Y0, h) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y;
      let col;
      if (y < 6) col = y === 0 ? '#4a3a30' : y < 3 ? '#2e241e' : '#0b0a0f';
      else {
        const bh = big ? 12 : 8, bw = big ? 22 : 16;
        const row = Math.floor((Y - Y0 - 6) / bh), off = (row & 1) * (bw >> 1), lx = (X + off) % bw, ly = (Y - Y0 - 6) % bh;
        const id = H(Math.floor((X + off) / bw), row + (Y0 >> 4) * 7, 3);
        col = cols[Math.floor(id * cols.length)];
        if (lx === 0 || ly === 0) col = mort;
        else if (ly === 1) col = mix(col, '#ffffff', 0.08);
        else if (H(X, Y, 5) < 0.12) col = mix(col, '#000000', 0.25);
        if (H(X >> 3, Y >> 3, 9) < 0.08) col = mix(col, '#1a2a1a', 0.3); // Feuchtigkeit
        if (y > h - 10) col = mix(col, '#000000', (y - h + 10) / 14);
      }
      pb.set(X, Y, col);
    }
  };
  RH.WALL_HI.a2brick = brickHi(['#5a2a1e', '#6a3222', '#4e241a', '#743a28'], '#2a1c16');
  RH.WALL_HI.a2stone = brickHi(['#3a3632', '#44403a', '#2e2a28', '#4e4a42'], '#1a1816', true);
  RH.WALL.a2brick = (pb, X0, Y0, h) => RH.WALL.stone(pb, X0, Y0, h);
  RH.WALL.a2stone = (pb, X0, Y0, h) => RH.WALL.stone(pb, X0, Y0, h, { dark: true });

  // Glaswand des Wintergartens: Eisensprossen, dahinter Nacht und Nebel
  RH.WALL_HI.a2glass = function (pb, X0, Y0, h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y;
      let col;
      if (y < 4) col = y === 0 ? '#3a4a4a' : '#1a2222';
      else if (y > h - 16) { col = (y - (h - 16)) % 6 === 0 ? '#3a3a3a' : '#c8c4b8'; if (y > h - 3) col = '#0b0a0f'; if (H(X, Y, 2) < 0.1) col = mix(col, '#8a8a80', 0.4); }
      else {
        const k = (y - 4) / (h - 20);
        col = mix('#0a1018', '#2a3440', k);
        if (H(X >> 2, Y >> 2, 11) < 0.25) col = mix(col, '#5a6670', 0.18 * (1 - k * 0.3)); // Nebel
        if (H(X, Y, 13) < 0.004) col = '#c8d0e8';
        const lx = X % 32, ly = (y - 4) % 22;
        if (lx === 0 || lx === 1) col = '#1a2420';
        else if (lx === 2) col = '#3a4a44';
        if (ly === 0) col = '#1a2420'; else if (ly === 1) col = '#3a4a44';
        if ((lx > 3 && lx < 6) && ly > 3 && ly < 14 && H(X >> 5, y >> 4, 4) < 0.5) col = mix(col, '#a8b8c8', 0.2); // Glanz
      }
      pb.set(X, Y, col);
    }
  };
  RH.WALL.a2glass = (pb, X0, Y0, h) => RH.WALL.panel(pb, X0, Y0, h, { paper: ['#1a2430', '#22303c', '#121a22'] });

  // Fassade der Villa: heller Putz mit Quaderung
  RH.WALL_HI.a2facade = function (pb, X0, Y0, h) {
    for (let y = 0; y < h; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y;
      let col = '#8a8478';
      if (y < 6) col = y < 3 ? '#3a3632' : '#5a5650';
      else if (y > h - 12) col = (y - (h - 12)) < 2 ? '#6a6458' : '#4a463e';
      else {
        const ly = (y - 6) % 12, lx = (X + ((Math.floor((y - 6) / 12) & 1) * 16)) % 32;
        if (ly === 0 || lx === 0) col = '#5a564c';
        else if (ly === 1) col = '#a09a8c';
        if (H(X >> 1, Y >> 1, 4) < 0.15) col = mix(col, '#4a463e', 0.3);
        if (H(X >> 3, Y >> 4, 7) < 0.1) col = mix(col, '#2a3a2a', 0.25);
      }
      pb.set(X, Y, col);
    }
  };
  RH.WALL.a2facade = (pb, X0, Y0, h) => RH.WALL.facade ? RH.WALL.facade(pb, X0, Y0, h) : RH.WALL.stone(pb, X0, Y0, h);

  /* ================================================================ Böden */
  const lowFloor = k => RH.FLOOR[k] || RH.FLOOR.parquet;
  RH.FLOOR.a2marmor = lowFloor('marble'); RH.FLOOR.a2teppich = lowFloor('carpet'); RH.FLOOR.a2terrazzo = lowFloor('tiles');
  RH.FLOOR.a2kies = lowFloor('dirt'); RH.FLOOR.a2kammer = lowFloor('crypt'); RH.FLOOR.a2planken = lowFloor('wood');
  RH.FLOOR_HI.a2marmor = function (pb, X0, Y0) {
    // weißer Carrara und grüner Marmor im Schachbrett, mit Adern
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, cx = X >> 4, cy = Y >> 4, lx = X & 15, ly = Y & 15;
      const dark = ((cx + cy) & 1) === 1;
      let col = dark ? '#1e3a2e' : '#b8b4aa';
      const v = Math.sin((X * 0.35 + Y * 0.6) + H(cx, cy, 3) * 9) + Math.sin(X * 0.13 - Y * 0.21 + H(cx, cy, 4) * 7) * 0.7;
      if (Math.abs(v) < 0.09) col = dark ? '#3a5a4a' : '#8a8478';
      else if (H(X, Y, 5) < 0.1) col = dark ? '#173026' : '#a8a498';
      if (lx === 0 || ly === 0) col = '#121014';
      if ((lx === 1 || ly === 1) && !dark) col = '#d0ccc2';
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.a2teppich = function (pb, X0, Y0) {
    // Orientteppich: dunkelrot mit blauen Rauten und Goldfaden
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, lx = X & 31, ly = Y & 31;
      const d = Math.abs(lx - 15.5) + Math.abs(ly - 15.5);
      let col = '#4a1418';
      if (d < 4) col = '#a8812e'; else if (d < 8) col = '#1e2a4a'; else if (d > 13 && d < 15) col = '#7a5a2a'; else if (d > 20 && d < 22) col = '#1e2a4a';
      if ((lx + ly) % 6 === 0 && d > 8 && d < 13) col = '#6a2024';
      if (H(X, Y, 3) < 0.15) col = mix(col, '#000000', 0.3);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.a2terrazzo = function (pb, X0, Y0) {
    // Wintergarten: Terrakotta und weiße Kreuzfliesen, etwas Erde
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, lx = X & 15, ly = Y & 15;
      let col = H(X >> 4, Y >> 4, 2) < 0.5 ? '#7a4630' : '#6e3e2a';
      if ((lx < 3 || lx > 12) && (ly < 3 || ly > 12)) col = '#a8a090';
      if (lx === 0 || ly === 0) col = '#2a1a14';
      if (H(X, Y, 7) < 0.05) col = '#3a2a1a';
      if (H(X >> 3, Y >> 3, 9) < 0.06) col = mix(col, '#2e3a22', 0.5);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.a2kies = function (pb, X0, Y0) {
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, r = H(X, Y, 3);
      let col = r < 0.3 ? '#3a3834' : r < 0.6 ? '#4a4640' : r < 0.85 ? '#56524a' : '#6a665c';
      if (H(X >> 1, Y >> 1, 5) < 0.08) col = '#2a2824';
      if (H(X >> 4, Y >> 4, 8) < 0.2) col = mix(col, '#2a3424', 0.3);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.a2kammer = function (pb, X0, Y0) {
    // schwarzer Schiefer, feucht glänzend
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, lx = X % 24, ly = Y % 18;
      let col = H(Math.floor(X / 24), Math.floor(Y / 18), 2) < 0.5 ? '#1a1a20' : '#22222a';
      if (lx === 0 || ly === 0) col = '#0a0a0e';
      if (H(X, Y, 3) < 0.05) col = '#3a3a48';
      if (H(X >> 2, Y >> 2, 6) < 0.05) col = mix(col, '#4a5a6a', 0.3);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.a2planken = function (pb, X0, Y0) {
    // grobe Speicherbohlen, fleckig von Kaffee und Öl
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, col0 = X % 12;
      let col = H(Math.floor(X / 12), Math.floor(Y / 90), 3) < 0.5 ? '#3a2a1e' : '#44321f';
      if (col0 === 0) col = '#1a120c';
      else if (H(X, Y >> 1, 4) < 0.15) col = mix(col, '#1a120c', 0.4);
      if (H(X >> 3, Y >> 3, 7) < 0.07) col = mix(col, '#120c08', 0.5);
      pb.set(X, Y, col);
    }
  };
  if (RH.STEP_SND) Object.assign(RH.STEP_SND, { a2marmor: 'stone', a2teppich: 'carpet', a2terrazzo: 'stone', a2kies: 'snow', a2kammer: 'stone', a2planken: 'wood' });

  /* =========================================================== Speicher */
  // Kaffeesäcke, gestapelt; o.n Höhe 1..3
  A('sacks2', {
    w: 30, h: 24, foot: [0, 12, 30, 12], hires: true, key: o => 'sacks2' + (o.n || 2),
    draw(c, o) {
      G.shadow(c, 30, 46, 30, 3, 0.45);
      const n = o.n || 2;
      for (let r = 0; r < n; r++) for (let i = 0; i < 3 - (r > 1 ? 1 : 0); i++) {
        const x = 2 + i * 18 + (r & 1) * 9, y = 34 - r * 12;
        G.ellipse(c, x + 9, y + 6, 10, 6, '#7a6a48'); G.ellipse(c, x + 9, y + 5, 9, 5, '#9a8a62');
        G.hl(c, x + 3, y + 4, 12, '#6a5a3a'); for (let k = 0; k < 4; k++) G.px(c, x + 4 + k * 3, y + 7, '#5a4a2e');
        G.hl(c, x + 5, y + 2, 8, '#4a3a22'); G.px(c, x + 9, y + 3, '#4a3a22');
      }
    }
  });
  // Holzkiste mit Schablonenschrift; o.label
  A('kiste', {
    w: 22, h: 22, foot: [0, 8, 22, 14], hires: true, key: o => 'kiste' + (o.label || ''),
    draw(c, o) {
      G.shadow(c, 22, 42, 22, 3, 0.4);
      R(c, 2, 4, 40, 38, '#5c3923'); R(c, 2, 4, 40, 3, '#7a4d2e'); G.hl(c, 2, 4, 40, '#9a663c');
      for (let i = 0; i < 4; i++) G.hl(c, 3, 13 + i * 8, 38, '#43291b');
      G.line(c, 3, 8, 40, 40, '#43291b'); G.line(c, 3, 9, 40, 41, '#7a4d2e');
      R(c, 2, 4, 3, 38, '#43291b'); R(c, 39, 4, 3, 38, '#43291b');
      if (o.label) F.draw(c, o.label, 22, 20, '#1e130e', { align: 'center' });
    }
  });
  // Ladeluke im Boden mit Blick auf das Fleet; Ebene floor
  A('luke', {
    w: 32, h: 22, layer: 'floor', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      R(c, 0, 0, 64, 44, '#1a120c'); R(c, 4, 4, 56, 36, '#0a0e14');
      for (let y = 0; y < 34; y++) { const k = y / 34; R(c, 5, 5 + y, 54, 1, mix('#0a1218', '#1a2630', k)); }
      for (let i = 0; i < 9; i++) { const x = 8 + ((i * 13 + t * 6) % 48), y = 10 + (i * 7) % 26; glow(c, x, y, 5, 1, '#8aa0b0', 0.3 + 0.2 * Math.sin(t * 2 + i)); }
      R(c, 0, 0, 64, 4, '#43291b'); R(c, 0, 40, 64, 4, '#43291b'); R(c, 0, 0, 4, 44, '#43291b'); R(c, 60, 0, 4, 44, '#43291b');
      G.hl(c, 0, 0, 64, '#7a4d2e');
    }
  });
  // Seilwinde an der Wand (Ebene wall)
  A('winde', {
    w: 26, h: 34, layer: 'wall', foot: null, hires: true, key: () => 'winde',
    draw(c) {
      R(c, 22, 0, 8, 68, '#2a2a30'); G.vl(c, 22, 0, 68, '#4a4a52');
      G.circle(c, 26, 22, 14, '#3a3a40'); G.circle(c, 26, 22, 11, '#4a3a2a'); for (let i = 0; i < 6; i++) G.hl(c, 16, 15 + i * 3, 20, '#6a5a3a');
      G.circle(c, 26, 22, 3, '#1a1a1e'); G.line(c, 26, 22, 44, 36, '#5a5a62'); R(c, 42, 34, 6, 4, '#7a4d2e');
      G.vl(c, 12, 22, 46, '#8a7a5a'); G.vl(c, 13, 22, 46, '#5a4a3a'); R(c, 8, 64, 10, 4, '#3a3a40'); G.line(c, 10, 68, 13, 72, '#5a5a62');
    }
  });
  // Lagerlampe (Ebene over): Glühbirne im Drahtkorb, Licht
  A('lagerlampe', {
    w: 10, h: 40, layer: 'over', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      const sw = Math.round(Math.sin(t * 0.9 + (o.seed || 0)) * 1.5);
      G.line(c, 10, 0, 10 + sw, 64, '#0b0a0f');
      R(c, 6 + sw, 64, 9, 4, '#3a3a40');
      G.circle(c, 10 + sw, 72, 5, o.off ? '#5a4a30' : '#ffe0a0'); G.ring(c, 10 + sw, 72, 6, '#2a2a30'); G.vl(c, 10 + sw, 66, 12, '#2a2a30');
      if (!o.off) { c.globalAlpha = 0.2; G.circle(c, 10 + sw, 72, 13, '#ffc870'); c.globalAlpha = 1; }
    },
    light: o => o.off ? [] : [{ x: 5, y: 36, r: o.r || 80, c: [255, 196, 120], i: 0.8, flick: 0.6 }]
  });
  // Kontor: verglaster Bretterverschlag mit Tür; o.open
  A('kontor', {
    w: 48, h: 44, foot: [0, 30, 48, 14], hires: true, key: o => 'kontor' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 48, 86, 48, 4, 0.45);
      R(c, 0, 0, 96, 88, '#2e1c14');
      for (let x = 2; x < 94; x += 8) { R(c, x, 2, 7, 84, '#4e311f'); G.vl(c, x, 2, 84, '#5c3923'); }
      // Fenster mit Milchglas
      R(c, 8, 8, 44, 30, '#1e130e'); R(c, 10, 10, 40, 26, '#4a5660'); G.vl(c, 30, 10, 26, '#1e130e'); G.hl(c, 10, 22, 40, '#1e130e');
      c.globalAlpha = 0.3; G.line(c, 12, 34, 26, 12, '#c8d0d8'); c.globalAlpha = 1;
      F.draw(c, 'KONTOR', 30, 42, '#d8c8a0', { align: 'center' });
      // Tür
      R(c, 60, 10, 30, 76, o.open ? '#0b0a0f' : '#43291b'); G.frame(c, 60, 10, 30, 76, '#1e130e');
      if (!o.open) { R(c, 64, 14, 22, 26, '#3a4650'); R(c, 84, 50, 3, 6, '#d4ab48'); R(c, 82, 56, 6, 6, '#5a5a62'); G.ring(c, 85, 55, 2, '#8a8a90'); }
      else { glow(c, 62, 12, 26, 72, '#ffd890', 0.1); }
      G.hl(c, 0, 0, 96, '#7a4d2e');
    }
  });
  // Phonograph auf Tischchen; o.walze (Walze eingelegt)
  A('phono', {
    w: 22, h: 30, foot: [2, 22, 18, 8], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 22, 58, 18, 3, 0.4);
      // Tisch
      R(c, 4, 36, 36, 4, WOOD[3]); G.hl(c, 4, 36, 36, WOOD[5]); R(c, 7, 40, 3, 18, WOOD[1]); R(c, 34, 40, 3, 18, WOOD[1]);
      // Kasten
      R(c, 8, 26, 28, 10, WOOD[2]); G.hl(c, 8, 26, 28, WOOD[4]); R(c, 12, 29, 20, 4, WOOD[1]); R(c, 36, 29, 4, 2, GOLD[2]);
      // Walze
      R(c, 12, 22, 16, 5, o.walze ? '#3a2a14' : '#5a5a62'); if (o.walze) for (let i = 0; i < 5; i++) G.vl(c, 13 + i * 3, 22, 5, '#5a4220');
      // Trichter
      G.line(c, 26, 22, 30, 10, GOLD[2]); G.line(c, 27, 22, 31, 10, GOLD[1]);
      for (let i = 0; i < 12; i++) { const r = 2 + i * 0.9; G.ring(c, 32 + i * 0.6, 8 - i * 0.6, r, i % 3 ? GOLD[3] : GOLD[2]); }
      G.circle(c, 39, 2, 3, '#1a1008');
      if (o.playing) for (let i = 0; i < 3; i++) { const k = (t * 1.5 + i / 3) % 1; c.globalAlpha = 0.5 * (1 - k); G.ring(c, 40, 1, 6 + k * 10, '#d8c8a0'); c.globalAlpha = 1; }
    }
  });

  // Der Tote auf den Säcken: Dr. Viktor Lassen
  A('lassen', {
    w: 26, h: 30, foot: [0, 20, 26, 10], hires: true, key: o => 'lassen' + (o.searched ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 26, 58, 26, 3, 0.5);
      // Säcke als Sitz
      G.ellipse(c, 14, 48, 12, 7, '#7a6a48'); G.ellipse(c, 38, 48, 12, 7, '#7a6a48'); G.ellipse(c, 26, 42, 13, 6, '#9a8a62');
      // Körper: grauer Mantel, zusammengesunken
      R(c, 16, 22, 20, 22, '#3a3a42'); G.vl(c, 16, 22, 22, '#4a4a54'); R(c, 23, 22, 6, 10, '#d8d4c8'); G.vl(c, 26, 23, 8, '#3a1a1e');
      R(c, 10, 26, 6, 16, '#3a3a42'); R(c, 36, 26, 6, 16, '#3a3a42'); R(c, 9, 41, 6, 4, '#b8a898'); R(c, 37, 41, 6, 4, '#b8a898');
      R(c, 16, 44, 7, 10, '#2a2a30'); R(c, 29, 44, 7, 10, '#2a2a30'); R(c, 15, 53, 9, 4, '#121014'); R(c, 28, 53, 9, 4, '#121014');
      // Kopf, zur Seite geneigt, Gesicht wächsern
      R(c, 18, 6, 15, 16, '#c8bca8'); G.vl(c, 32, 7, 14, '#a89a88'); R(c, 18, 4, 15, 4, '#8a8478'); G.hl(c, 20, 4, 9, '#a8a498');
      G.hl(c, 20, 12, 3, '#3a3030'); G.hl(c, 27, 12, 3, '#3a3030'); // geschlossene Augen
      R(c, 23, 16, 5, 4, '#2a1416'); G.hl(c, 23, 16, 5, '#5a2a2a'); // offener Mund
      // Wachs in den Ohren
      R(c, 16, 11, 3, 4, '#e8d890'); G.px(c, 16, 11, '#fff0b0'); R(c, 32, 11, 3, 4, '#e8d890'); G.px(c, 34, 14, '#c8b870');
      G.px(c, 17, 15, '#d8c880'); G.px(c, 33, 16, '#d8c880');
      // Siegel auf der Brust
      if (!o.searched) { G.circle(c, 26, 34, 5, GOLD[2]); G.circle(c, 26, 34, 4, GOLD[3]); G.px(c, 25, 33, GOLD[4]); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; G.px(c, 26 + Math.round(Math.cos(a) * 3), 34 + Math.round(Math.sin(a) * 3), GOLD[0]); } }
      // Fleck
      c.globalAlpha = 0.6; G.ellipse(c, 30, 56, 10, 2, '#2a0a0c'); c.globalAlpha = 1;
    }
  });

  /* ============================================================ Außen */
  // Automobil (Limousine), o.col, o.lights
  A('auto', {
    w: 74, h: 34, foot: [2, 16, 70, 16], anim: true, hires: true,
    draw(c, o, t) {
      const col = o.col || '#1a1a22', hi = mix(col, '#ffffff', 0.2), lo = mix(col, '#000000', 0.4);
      G.shadow(c, 74, 64, 72, 4, 0.5);
      R(c, 12, 30, 124, 22, col); G.hl(c, 12, 30, 124, hi);
      R(c, 40, 12, 62, 20, col); G.hl(c, 40, 12, 62, hi); R(c, 44, 15, 24, 14, '#2a3440'); R(c, 72, 15, 26, 14, '#2a3440');
      c.globalAlpha = 0.25; G.line(c, 46, 27, 58, 16, '#c8d0d8'); G.line(c, 74, 27, 86, 16, '#c8d0d8'); c.globalAlpha = 1;
      R(c, 120, 26, 18, 8, lo); R(c, 4, 34, 12, 14, lo); R(c, 2, 36, 4, 10, '#8a8a90'); for (let i = 0; i < 4; i++) G.hl(c, 6, 37 + i * 3, 8, '#6a6a70');
      R(c, 0, 48, 140, 4, '#4a4a52'); G.hl(c, 0, 48, 140, '#8a8a90');
      for (const wx of [30, 110]) { G.circle(c, wx, 54, 10, '#0b0a0f'); G.circle(c, wx, 54, 5, '#5a5a62'); G.px(c, wx, 54, '#a8a8b0'); }
      G.hl(c, 16, 40, 100, lo); R(c, 68, 38, 6, 2, '#a8a8b0');
      if (o.lights) { G.circle(c, 6, 32, 3, '#fff0c0'); glow(c, -20, 26, 30, 12, '#fff0c0', 0.12); }
      if (o.smoke) for (let i = 0; i < 4; i++) { const k = (t * 0.8 + i / 4) % 1; c.globalAlpha = 0.25 * (1 - k); G.circle(c, 140 + k * 10, 46 - k * 8, 2 + k * 4, '#8a8a90'); c.globalAlpha = 1; }
    },
    light: o => o.lights ? [{ x: -6, y: 16, r: 70, c: [255, 236, 190], i: 0.55 }] : []
  });
  // schmiedeeisernes Gitter (Ebene sorted, lang); o.len Kacheln
  A('gitter', {
    size: o => [(o.len || 3) * 16, 26], foot: null, hires: true, key: o => 'gitter' + (o.len || 3) + (o.gate ? 1 : 0),
    footOf: o => [0, 22, (o.len || 3) * 16, 4],
    draw(c, o) {
      const w = (o.len || 3) * 32;
      R(c, 0, 44, w, 8, '#4a463e'); G.hl(c, 0, 44, w, '#6a665a');
      G.hl(c, 0, 8, w, '#1a1a1e'); G.hl(c, 0, 30, w, '#1a1a1e');
      for (let x = 2; x < w; x += 6) {
        if (o.gate && x > w / 2 - 20 && x < w / 2 + 20) continue;
        G.vl(c, x, 4, 40, '#1a1a1e'); G.vl(c, x + 1, 4, 40, '#3a3a40');
        R(c, x - 1, 1, 4, 3, '#1a1a1e'); G.px(c, x, 0, '#3a3a40');
      }
    }
  });
  // große Haustür der Villa (Wand); o.open, o.lit
  A('villadoor', {
    w: 40, h: 46, layer: 'wall', foot: null, hires: true, key: o => 'villadoor' + (o.open ? 1 : 0) + (o.lit ? 1 : 0) + (o.st || ''),
    draw(c, o) {
      const st = o.st || 'wood';
      R(c, 0, 0, 80, 92, '#5a564c'); R(c, 2, 2, 76, 6, '#a09a8c'); G.hl(c, 2, 8, 76, '#3a3632');
      // Oberlicht
      R(c, 10, 10, 60, 14, '#2a2420'); for (let i = 0; i < 7; i++) G.line(c, 40, 24, 12 + i * 9.5, 11, '#5a4a30');
      if (o.lit) glow(c, 11, 11, 58, 12, '#ffcc80', 0.45);
      // Türflügel
      if (o.open) { R(c, 12, 26, 56, 66, '#0b0a0f'); glow(c, 12, 26, 56, 66, '#ffcc80', o.lit ? 0.25 : 0); }
      else {
        const base = st === 'dark' ? '#1e130e' : '#43291b';
        for (const dx of [12, 40]) {
          R(c, dx, 26, 28, 66, base); G.vl(c, dx, 26, 66, '#5c3923'); G.vl(c, dx + 27, 26, 66, '#1e130e');
          R(c, dx + 4, 30, 20, 26, '#2e1c14'); R(c, dx + 5, 31, 18, 24, '#4e311f'); R(c, dx + 4, 60, 20, 26, '#2e1c14'); R(c, dx + 5, 61, 18, 24, '#4e311f');
        }
        R(c, 36, 56, 3, 6, GOLD[3]); R(c, 41, 56, 3, 6, GOLD[3]); G.circle(c, 40, 46, 4, GOLD[2]); G.ring(c, 40, 46, 4, GOLD[0]);
      }
      R(c, 4, 88, 72, 4, '#3a3632');
    }
  });
  // hohes Villenfenster (Wand), o.lit (Licht innen) oder Innenansicht mit Nebel; o.inside
  A('vwin', {
    w: 26, h: 40, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      const lit = o.lit && !night();
      R(c, 0, 0, 52, 80, o.inside ? '#2e1c14' : '#4a463e'); R(c, 2, 2, 48, 4, o.inside ? '#7a4d2e' : '#a09a8c');
      R(c, 6, 8, 40, 64, '#0a0c12');
      for (let y = 0; y < 64; y++) R(c, 6, 8 + y, 40, 1, lit ? mix('#c8904a', '#7a4a28', y / 64) : mix('#0a1018', '#2a3440', y / 64));
      if (!lit) { // Nebel und ferne Lichter der Elbe
        for (let i = 0; i < 6; i++) { const x = 6 + ((i * 11 + t * 2) % 40), y = 30 + (i * 9) % 30; glow(c, x, y, 12, 4, '#8a9aa8', 0.08); }
        if (o.inside) { G.px(c, 14, 58, '#ffd890'); G.px(c, 36, 60, '#c8402c'); if (Math.sin(t * 1.3) > 0.2) G.px(c, 30, 61, '#80c8ff'); }
        if (o.star && night()) { G.px(c, 33, 18, '#e8f0ff'); glow(c, 31, 16, 5, 5, '#c8d8ff', 0.3 + 0.2 * Math.sin(t * 3)); }
      } else { glow(c, 6, 8, 40, 64, '#ffd890', 0.12); R(c, 12, 30, 6, 30, '#5a3a20'); }
      R(c, 25, 8, 2, 64, o.inside ? '#2e1c14' : '#2a2824'); R(c, 6, 30, 40, 2, o.inside ? '#2e1c14' : '#2a2824'); R(c, 6, 52, 40, 2, o.inside ? '#2e1c14' : '#2a2824');
      if (o.inside) { // Vorhänge
        R(c, 0, 4, 8, 74, '#4a1418'); R(c, 44, 4, 8, 74, '#4a1418'); for (let y = 6; y < 76; y += 4) { G.px(c, 3, y, '#6a2024'); G.px(c, 47, y + 2, '#6a2024'); }
        R(c, 0, 2, 52, 4, GOLD[1]);
      }
      R(c, 4, 72, 44, 4, o.inside ? '#5c3923' : '#6a665a');
    },
    light: o => (o.lit && !night()) ? [{ x: 13, y: 30, r: 46, c: [255, 196, 120], i: 0.5 }] : []
  });
  // Laterne auf Pfosten (Garten), Licht
  A('laterne', {
    w: 10, h: 40, foot: [3, 34, 4, 6], anim: true, hires: true,
    draw(c, o, t) {
      R(c, 8, 20, 4, 58, '#1a1a1e'); G.vl(c, 8, 20, 58, '#3a3a40'); R(c, 5, 74, 10, 4, '#1a1a1e');
      R(c, 3, 4, 14, 18, '#1a1a1e'); R(c, 5, 6, 10, 14, '#ffe0a0'); G.vl(c, 10, 6, 14, '#1a1a1e'); R(c, 1, 2, 18, 3, '#2a2a30'); G.px(c, 10, 0, '#2a2a30');
      glow(c, -6, -4, 32, 32, '#ffcc70', 0.1 + 0.03 * Math.sin(t * 7));
    },
    light: () => [{ x: 5, y: 6, r: 70, c: [255, 200, 130], i: 0.7, flick: 0.5 }]
  });

  /* ============================================================== Halle */
  // Prunktreppe mit Läufer und Geländer (groß, nach oben)
  A('treppe', {
    w: 64, h: 60, foot: [0, 40, 64, 4], hires: true, key: () => 'treppe',
    footOf: () => null,
    draw(c) {
      // Stufen von unten nach oben (perspektivisch schmaler)
      for (let i = 0; i < 12; i++) {
        const y = 110 - i * 9, inset = i * 2, x0 = 14 + inset, w = 100 - inset * 2;
        R(c, x0, y, w, 9, '#b8b4aa'); G.hl(c, x0, y, w, '#d8d4ca'); G.hl(c, x0, y + 8, w, '#5a564c');
        R(c, x0 + w / 2 - 18, y, 36, 9, '#5a1418'); G.hl(c, x0 + w / 2 - 18, y, 36, '#7a2024'); R(c, x0 + w / 2 - 18, y + 7, 36, 2, GOLD[2]);
      }
      // Geländer links und rechts
      for (const L of [true, false]) {
        const xs = L ? 6 : 114;
        for (let i = 0; i < 12; i++) { const y = 104 - i * 9, x = L ? xs + i * 2 : xs - i * 2; G.vl(c, x + 4, y - 10, 12, '#2e1c14'); G.vl(c, x + 5, y - 10, 12, '#5c3923'); }
        G.line(c, xs + 4, 94, L ? xs + 26 : xs - 18, -6, '#43291b'); G.line(c, xs + 5, 94, L ? xs + 27 : xs - 17, -6, '#9a663c'); G.line(c, xs + 6, 95, L ? xs + 28 : xs - 16, -5, '#2e1c14');
        R(c, xs, 92, 10, 26, '#43291b'); G.vl(c, xs, 92, 26, '#7a4d2e'); G.circle(c, xs + 5, 90, 5, '#5c3923'); G.px(c, xs + 3, 88, '#9a663c');
      }
    }
  });
  // Kronleuchter (Ebene over); nachts aus
  A('luster', {
    w: 30, h: 44, layer: 'over', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      const on = !night() && !o.off;
      G.vl(c, 30, 0, 44, '#1a1a1e');
      R(c, 26, 42, 8, 6, GOLD[1]);
      G.ellipse(c, 30, 56, 26, 6, GOLD[1]); G.ellipse(c, 30, 55, 24, 4, GOLD[2]);
      for (let i = 0; i < 9; i++) {
        const x = 8 + i * 5.5, y = 52 + Math.abs(i - 4) * 1;
        R(c, x, y - 6, 2, 6, on ? '#f0e8d0' : '#a8a090');
        if (on) { G.px(c, x, y - 8, Math.sin(t * 9 + i) > 0 ? '#ffe8a0' : '#ffc860'); }
        c.globalAlpha = 0.8; G.vl(c, x + 1, y + 2, 4 + (i % 3) * 2, '#c8d8e8'); G.px(c, x + 1, y + 7 + (i % 3) * 2, '#ffffff'); c.globalAlpha = 1;
      }
      for (let i = 0; i < 5; i++) { c.globalAlpha = 0.7; G.vl(c, 14 + i * 8, 60, 6 + i % 2 * 4, '#a8c0d8'); c.globalAlpha = 1; }
      if (on) { c.globalAlpha = 0.12; G.ellipse(c, 30, 50, 34, 14, '#ffd890'); c.globalAlpha = 1; }
    },
    light: o => (!night() && !o.off) ? [{ x: 15, y: 30, r: o.r || 110, c: [255, 210, 150], i: o.i || 0.85, flick: 0.2 }] : []
  });
  // Standuhr (hires); o.h, o.m Zeigerstellung; nachts laufen die Uhren falsch
  A('standuhr', {
    w: 16, h: 46, foot: [2, 38, 12, 8], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 16, 90, 14, 3, 0.4);
      R(c, 2, 2, 28, 88, WOOD[1]); R(c, 4, 4, 24, 84, WOOD[3]); G.vl(c, 4, 4, 84, WOOD[5]);
      R(c, 0, 0, 32, 6, WOOD[2]); G.hl(c, 0, 0, 32, WOOD[4]); R(c, 10, -4, 12, 5, WOOD[3]);
      G.circle(c, 16, 18, 10, GOLD[1]); G.circle(c, 16, 18, 9, '#e8e0cc');
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.px(c, 16 + Math.round(Math.sin(a) * 7), 18 - Math.round(Math.cos(a) * 7), '#2a2020'); }
      let hh, mm;
      if (night() && !o.fixed) { const s = t * (o.speed || 1); mm = (s * 6) % 60; hh = (o.h || 0) + s / 10; }
      else { mm = o.m || 0; hh = (o.h || 0) + mm / 60; }
      const am = mm / 60 * Math.PI * 2, ah = hh / 12 * Math.PI * 2;
      G.line(c, 16, 18, 16 + Math.round(Math.sin(am) * 7), 18 - Math.round(Math.cos(am) * 7), '#1a1416');
      G.line(c, 16, 18, 16 + Math.round(Math.sin(ah) * 4), 18 - Math.round(Math.cos(ah) * 4), '#1a1416');
      // Pendelfenster
      R(c, 9, 34, 14, 40, '#1a1210'); const sw = Math.round(Math.sin(t * 2.2) * 4);
      G.line(c, 16, 36, 16 + sw, 64, GOLD[2]); G.circle(c, 16 + sw, 66, 4, GOLD[3]); G.px(c, 15 + sw, 65, GOLD[4]);
      R(c, 2, 82, 28, 8, WOOD[2]);
    }
  });
  // Garderobe: Wandleiste mit sechs Mänteln und Marken; o.n Anzahl Mäntel
  A('garderobe2', {
    w: 56, h: 30, layer: 'wall', foot: null, hires: true, key: o => 'garderobe2' + (o.n === undefined ? 6 : o.n),
    draw(c, o) {
      R(c, 0, 4, 112, 6, WOOD[3]); G.hl(c, 0, 4, 112, WOOD[5]); G.hl(c, 0, 9, 112, WOOD[1]);
      const cols = ['#2a2a30', '#3a2e24', '#4a3a3a', '#1e2228', '#3a3428', '#121014'];
      for (let i = 0; i < 6; i++) {
        const x = 6 + i * 18;
        R(c, x + 6, 6, 3, 6, GOLD[2]);
        if (i < (o.n === undefined ? 6 : o.n)) {
          const col = cols[i], hi = mix(col, '#ffffff', 0.15);
          R(c, x + 1, 12, 14, 42, col); G.vl(c, x + 1, 12, 42, hi); R(c, x + 3, 10, 10, 4, mix(col, '#000', 0.3));
          G.line(c, x + 8, 14, x + 8, 50, mix(col, '#000', 0.4));
          if (i === 3) R(c, x + 2, 12, 12, 3, '#6a5a4a'); // Pelzkragen
          // Garderobenmarke
          R(c, x + 4, 28, 8, 8, '#d8d0b8'); F.draw(c, String(i + 1), x + 8, 27, '#2a1a10', { align: 'center' });
        }
      }
    }
  });
  // Stehpult mit Buch (Kemper); o.book
  A('pult', {
    w: 18, h: 26, foot: [2, 18, 14, 8], hires: true, key: () => 'pult',
    draw(c) {
      G.shadow(c, 18, 50, 14, 3, 0.4);
      R(c, 14, 20, 8, 28, WOOD[2]); G.vl(c, 14, 20, 28, WOOD[4]); R(c, 8, 46, 20, 4, WOOD[1]);
      // schräge Platte mit Buch
      for (let y = 0; y < 14; y++) R(c, 2 + Math.floor(y * 0.2), 6 + y, 32 - Math.floor(y * 0.4), 1, y === 0 ? WOOD[5] : WOOD[3]);
      R(c, 6, 4, 24, 12, '#5a1e24'); R(c, 7, 5, 10, 10, '#e8e0cc'); R(c, 19, 5, 10, 10, '#e8e0cc'); G.vl(c, 18, 4, 12, '#3a1014');
      for (let i = 0; i < 4; i++) { G.hl(c, 8, 7 + i * 2, 8, '#6a6458'); G.hl(c, 20, 7 + i * 2, 7, '#6a6458'); }
      G.line(c, 30, 2, 34, -6, '#1a1a1e');
    }
  });
  // Hörrohr in der Wand: Messingtrichter (Ebene wall)
  A('hoerrohr', {
    w: 14, h: 16, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      R(c, 12, 0, 4, 10, GOLD[1]); G.vl(c, 12, 0, 10, GOLD[3]);
      for (let i = 0; i < 8; i++) G.ring(c, 14, 16 + i * 0.6, 3 + i, i % 2 ? GOLD[3] : GOLD[2]);
      G.circle(c, 14, 20, 6, '#120a06'); G.circle(c, 14, 20, 3, '#000000');
      G.px(c, 9, 12, GOLD[4]);
      if (night()) { c.globalAlpha = 0.25 + 0.15 * Math.sin(t * 2); G.ring(c, 14, 20, 13, '#8a8aa0'); c.globalAlpha = 1; }
    }
  });

  /* ============================================================= Salon */
  // Marmorkamin (hires), o.cold
  A('kamin2', {
    w: 40, h: 34, foot: [0, 24, 40, 10], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 40, 66, 40, 4, 0.4);
      R(c, 0, 0, 80, 8, '#c8c4b8'); G.hl(c, 0, 0, 80, '#e8e4d8'); G.hl(c, 0, 7, 80, '#6a665c');
      R(c, 4, 8, 12, 56, '#b8b4a8'); R(c, 64, 8, 12, 56, '#b8b4a8'); G.vl(c, 4, 8, 56, '#d8d4c8'); G.vl(c, 75, 8, 56, '#6a665c');
      R(c, 16, 8, 48, 6, '#a8a498');
      R(c, 16, 14, 48, 50, '#0b0a0f'); R(c, 18, 16, 44, 48, '#1a1416');
      for (let y = 16; y < 62; y += 5) G.hl(c, 18, y, 44, '#241c1c');
      if (!o.cold && !night()) {
        for (let i = 0; i < 14; i++) {
          const k = (t * 2 + i * 0.37) % 1, x = 24 + (i * 7) % 32;
          G.rect(c, x, 58 - k * 22, 3, 4, k < 0.4 ? '#ffe08a' : k < 0.7 ? '#ff9a3a' : '#c84a1a');
        }
        R(c, 22, 58, 36, 4, '#3a1a0a'); G.hl(c, 22, 58, 36, '#ff7a2a');
      } else { R(c, 22, 58, 36, 4, '#3a3432'); for (let i = 0; i < 8; i++) G.px(c, 24 + i * 4, 57, '#5a5450'); }
      R(c, 0, 62, 80, 4, '#8a8478');
    },
    light: o => (!o.cold && !night()) ? [{ x: 20, y: 26, r: 90, c: [255, 150, 70], i: 0.75, flick: 1 }] : []
  });
  // Sofa (Chesterfield), o.col
  A('sofa2', {
    w: 44, h: 24, foot: [0, 10, 44, 14], hires: true, key: o => 'sofa2' + (o.col || ''),
    draw(c, o) {
      const col = o.col || '#4a1e1e', hi = mix(col, '#ffffff', 0.18), lo = mix(col, '#000000', 0.35);
      G.shadow(c, 44, 46, 44, 3, 0.45);
      R(c, 4, 2, 80, 22, col); G.hl(c, 4, 2, 80, hi);
      for (let y = 6; y < 22; y += 5) for (let x = 8; x < 82; x += 7) G.px(c, x + (y % 2) * 3, y, lo);
      R(c, 0, 8, 12, 34, col); R(c, 76, 8, 12, 34, col); G.hl(c, 0, 8, 12, hi); G.hl(c, 76, 8, 12, hi); G.vl(c, 0, 8, 34, hi);
      R(c, 12, 22, 64, 14, mix(col, '#ffffff', 0.06)); G.hl(c, 12, 22, 64, hi); G.vl(c, 44, 22, 14, lo);
      R(c, 4, 36, 80, 6, lo); R(c, 6, 42, 4, 4, WOOD[1]); R(c, 78, 42, 4, 4, WOOD[1]);
    }
  });
  // Ohrensessel, o.col, o.face ('down' Standard, 'up' Rückansicht)
  A('sessel2', {
    w: 20, h: 26, foot: [1, 14, 18, 12], hires: true, key: o => 'sessel2' + (o.col || '') + (o.face || ''),
    draw(c, o) {
      const col = o.col || '#2e3a2a', hi = mix(col, '#ffffff', 0.18), lo = mix(col, '#000000', 0.35);
      G.shadow(c, 20, 50, 18, 3, 0.4);
      if (o.face === 'up') { R(c, 4, 0, 32, 42, col); G.hl(c, 4, 0, 32, hi); G.vl(c, 4, 0, 42, hi); G.vl(c, 35, 0, 42, lo); R(c, 0, 8, 6, 24, col); R(c, 34, 8, 6, 24, col); R(c, 6, 42, 3, 6, WOOD[1]); R(c, 31, 42, 3, 6, WOOD[1]); return; }
      R(c, 6, 0, 28, 26, col); G.hl(c, 6, 0, 28, hi); R(c, 2, 4, 8, 14, col); R(c, 30, 4, 8, 14, col); // Ohren
      R(c, 0, 18, 8, 22, col); R(c, 32, 18, 8, 22, col); G.hl(c, 0, 18, 8, hi); G.hl(c, 32, 18, 8, hi);
      R(c, 8, 26, 24, 12, mix(col, '#ffffff', 0.06)); G.hl(c, 8, 26, 24, hi);
      for (let x = 10; x < 32; x += 6) G.px(c, x, 10, lo);
      R(c, 2, 40, 36, 4, lo); R(c, 4, 44, 3, 5, WOOD[1]); R(c, 33, 44, 3, 5, WOOD[1]);
    }
  });
  // Konzertflügel (von oben schräg), o.open
  A('fluegel', {
    w: 50, h: 36, foot: [0, 12, 50, 20], hires: true, key: () => 'fluegel',
    draw(c) {
      G.shadow(c, 50, 70, 48, 4, 0.45);
      c.fillStyle = '#0e0c10'; c.beginPath(); c.moveTo(4, 18); c.lineTo(70, 18); c.bezierCurveTo(100, 18, 98, 56, 74, 58); c.lineTo(4, 58); c.closePath(); c.fill();
      c.fillStyle = '#1e1a22'; c.beginPath(); c.moveTo(6, 20); c.lineTo(68, 20); c.bezierCurveTo(94, 20, 92, 54, 72, 56); c.lineTo(6, 56); c.closePath(); c.fill();
      // aufgeklappter Deckel
      c.fillStyle = '#16141a'; c.beginPath(); c.moveTo(8, 20); c.lineTo(64, 2); c.lineTo(84, 4); c.lineTo(70, 20); c.closePath(); c.fill();
      G.line(c, 40, 20, 52, 6, '#3a3640');
      // Saiten sichtbar
      for (let i = 0; i < 10; i++) G.line(c, 12 + i * 5, 22, 20 + i * 6, 52, i % 2 ? '#a8812e' : '#8a8a90');
      // Tastatur
      R(c, 4, 56, 68, 8, '#e8e4dc'); for (let i = 0; i < 23; i++) G.vl(c, 6 + i * 3, 56, 8, '#8a8478'); for (let i = 0; i < 22; i++) if ([1, 2, 4, 5, 6].includes(i % 7)) R(c, 7 + i * 3, 56, 2, 5, '#121014');
      R(c, 2, 64, 72, 3, '#0e0c10'); R(c, 6, 66, 4, 6, '#0e0c10'); R(c, 66, 66, 4, 6, '#0e0c10');
      // Notenblatt
      R(c, 28, 44, 16, 11, '#e8e0cc'); for (let i = 0; i < 4; i++) G.hl(c, 29, 46 + i * 2, 14, '#6a6458');
    }
  });
  // Gemälde (hires): o.kind thorwald|johannes|elbe|ohr, o.ribbon
  A('bild', {
    w: 22, h: 26, layer: 'wall', foot: null, hires: true, key: o => 'bild' + o.kind + (o.ribbon ? 1 : 0) + (o.v || ''),
    draw(c, o) {
      R(c, 0, 0, 44, 52, GOLD[1]); R(c, 2, 2, 40, 48, GOLD[3]); G.hl(c, 2, 2, 40, GOLD[4]); R(c, 5, 5, 34, 42, '#1a1416');
      const k = o.kind;
      if (k === 'thorwald' || k === 'johannes') {
        R(c, 5, 5, 34, 42, k === 'thorwald' ? '#2a2018' : '#1a2430');
        const old = k === 'thorwald';
        R(c, 9, 32, 26, 15, old ? '#1a1a22' : '#2a3a4a'); R(c, 19, 30, 6, 6, '#e8e4dc');
        R(c, 15, 12, 14, 18, '#c8a888'); G.vl(c, 28, 13, 16, '#a8886a');
        R(c, 14, 10, 16, 4, old ? '#d8d4cc' : '#c8a050'); if (old) { R(c, 15, 24, 14, 7, '#d8d4cc'); G.hl(c, 18, 26, 8, '#8a6a5a'); }
        const ear = o.v === 'ohren';
        G.px(c, 18, 18, '#121014'); G.px(c, 25, 18, '#121014');
        if (ear) { R(c, 11, 14, 5, 10, '#c8a888'); R(c, 28, 14, 5, 10, '#c8a888'); G.ring(c, 13, 19, 2, '#8a5a48'); G.ring(c, 30, 19, 2, '#8a5a48'); }
        if (!old) { G.hl(c, 19, 25, 6, '#8a5a48'); R(c, 7, 40, 8, 4, '#e8e4dc'); } // Matrosenkragen
      } else if (k === 'elbe') {
        for (let y = 0; y < 42; y++) R(c, 5, 5 + y, 34, 1, y < 20 ? mix('#5a6a78', '#a8b0b0', y / 20) : mix('#3a4a52', '#1a2a32', (y - 20) / 22));
        R(c, 14, 18, 16, 4, '#2a2a30'); R(c, 18, 12, 2, 7, '#2a2a30'); R(c, 24, 14, 2, 5, '#2a2a30'); R(c, 20, 9, 3, 3, '#6a6a70');
        for (let i = 0; i < 6; i++) G.hl(c, 7 + i * 5, 30 + (i % 3) * 4, 4, '#8a9aa8');
      } else if (k === 'ohr') {
        R(c, 5, 5, 34, 42, '#2a2420');
        G.ellipse(c, 22, 26, 11, 16, '#a8886a'); G.ellipse(c, 23, 26, 7, 12, '#7a5a48'); G.ellipse(c, 24, 28, 4, 7, '#3a2420'); G.circle(c, 25, 30, 2, '#0b0a0f');
      }
      if (o.ribbon) { for (let i = 0; i < 10; i++) R(c, 30 + i, 2 + i, 4, 2, '#0b0a0f'); }
    }
  });
  // Grammophon mit Trichter (hires)
  A('grammo2', {
    w: 20, h: 30, foot: [2, 22, 16, 8], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 20, 58, 16, 3, 0.4);
      R(c, 6, 30, 28, 26, WOOD[2]); G.hl(c, 6, 30, 28, WOOD[4]); R(c, 9, 34, 22, 18, WOOD[1]);
      R(c, 4, 26, 32, 6, WOOD[3]); G.ellipse(c, 20, 26, 12, 3, '#121014'); G.px(c, 20, 26, '#8a1e24');
      G.line(c, 30, 26, 30, 14, GOLD[2]);
      for (let i = 0; i < 12; i++) G.ring(c, 26 - i * 0.6, 10 - i * 0.6, 2 + i * 0.9, i % 3 ? '#3a5a3a' : '#2a4a2a');
      G.circle(c, 19, 3, 3, '#0e1a0e');
    }
  });

  /* ======================================================= Speisezimmer */
  // lange Tafel mit acht Gedecken und Kandelabern; o.cleared, o.cards (Tischkarten)
  A('tafel', {
    w: 112, h: 34, foot: [0, 10, 112, 22], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 112, 66, 110, 4, 0.5);
      R(c, 0, 14, 224, 46, '#e8e2d6'); G.hl(c, 0, 14, 224, '#f8f4ec'); R(c, 0, 56, 224, 8, '#c8c0b0');
      for (let i = 0; i < 9; i++) G.vl(c, 6 + i * 26, 56, 8, '#b0a898');
      R(c, 4, 64, 4, 4, WOOD[1]); R(c, 216, 64, 4, 4, WOOD[1]);
      // Gedecke: vier oben, vier unten
      for (let i = 0; i < 8; i++) {
        const top = i < 4, x = 22 + (i % 4) * 52, y = top ? 20 : 44;
        if (!o.cleared || i === 7) { G.ellipse(c, x, y, 8, 3, '#ffffff'); G.ellipse(c, x, y, 5, 2, '#d8d4cc'); G.vl(c, x - 11, y - 3, 7, '#a8a8b0'); G.vl(c, x + 11, y - 3, 7, '#a8a8b0'); R(c, x + 13, y - 6, 3, 5, '#c8d8e8'); }
        if (o.cards) { R(c, x - 5, top ? y - 10 : y + 4, 10, 5, i === 7 ? '#f0e0c0' : '#e8e4dc'); G.hl(c, x - 4, top ? y - 8 : y + 6, 8, i === 7 ? '#8a1e24' : '#6a6458'); }
      }
      // Kandelaber
      for (const cx of [74, 150]) {
        R(c, cx - 2, 26, 4, 14, GOLD[2]); G.ellipse(c, cx, 40, 6, 2, GOLD[1]); G.hl(c, cx - 10, 26, 20, GOLD[2]);
        for (const dx of [-10, 0, 10]) { R(c, cx + dx - 1, 18, 3, 8, '#f0e8d0'); if (!night()) G.px(c, cx + dx, 16 - (Math.sin(t * 8 + dx) > 0 ? 1 : 0), '#ffd870'); }
      }
      // Blumen in der Mitte, nachts verwelkt
      G.ellipse(c, 112, 34, 12, 5, night() ? '#3a2a20' : '#2a4a2a');
      for (let i = 0; i < 6; i++) G.circle(c, 104 + i * 3, 31 + (i % 2) * 3, 2, night() ? '#4a3a30' : '#c8b8d8');
    },
    light: () => night() ? [] : [{ x: 37, y: 9, r: 60, c: [255, 200, 130], i: 0.5, flick: 1 }, { x: 75, y: 9, r: 60, c: [255, 200, 130], i: 0.5, flick: 1 }]
  });
  // Stuhl an der Tafel (hires); o.face up|down
  A('stuhl2', {
    w: 12, h: 22, foot: [1, 16, 10, 6], hires: true, key: o => 'stuhl2' + (o.face || 'down') + (o.col || ''),
    draw(c, o) {
      const col = o.col || '#4a1e24';
      G.shadow(c, 12, 42, 10, 2, 0.35);
      if (o.face === 'up') { R(c, 3, 22, 18, 10, col); R(c, 3, 2, 18, 22, WOOD[2]); R(c, 5, 4, 14, 18, col); G.hl(c, 5, 4, 14, mix(col, '#fff', 0.2)); }
      else { R(c, 3, 0, 18, 6, WOOD[3]); G.vl(c, 5, 6, 14, WOOD[2]); G.vl(c, 18, 6, 14, WOOD[2]); R(c, 2, 20, 20, 10, col); G.hl(c, 2, 20, 20, mix(col, '#fff', 0.2)); }
      R(c, 3, 32, 3, 10, WOOD[1]); R(c, 18, 32, 3, 10, WOOD[1]);
    }
  });
  // Anrichte / Buffet mit Silber (hires)
  A('buffet', {
    w: 44, h: 32, foot: [0, 20, 44, 12], hires: true, key: () => 'buffet',
    draw(c) {
      G.shadow(c, 44, 62, 42, 3, 0.4);
      R(c, 0, 0, 88, 20, WOOD[2]); R(c, 4, 2, 80, 16, '#5a6670'); c.globalAlpha = 0.3; G.line(c, 8, 16, 30, 3, '#ffffff'); c.globalAlpha = 1;
      R(c, 0, 18, 88, 6, WOOD[4]); G.hl(c, 0, 18, 88, WOOD[5]);
      R(c, 2, 24, 84, 34, WOOD[2]); G.vl(c, 2, 24, 34, WOOD[4]);
      for (let i = 0; i < 3; i++) { R(c, 6 + i * 27, 28, 24, 26, WOOD[1]); R(c, 7 + i * 27, 29, 22, 24, WOOD[3]); R(c, 16 + i * 27, 40, 4, 2, GOLD[3]); }
      // Silber
      G.ellipse(c, 20, 14, 8, 3, '#a8a8b0'); R(c, 16, 6, 8, 8, '#c8c8d0'); G.vl(c, 17, 6, 8, '#f0f0f8');
      R(c, 50, 8, 4, 10, '#c8c8d0'); R(c, 58, 6, 4, 12, '#c8c8d0'); R(c, 66, 9, 4, 9, '#c8c8d0');
      R(c, 4, 58, 4, 4, WOOD[0]); R(c, 80, 58, 4, 4, WOOD[0]);
    }
  });

  /* ======================================================== Wintergarten */
  A('palme', {
    w: 28, h: 46, foot: [8, 38, 12, 8], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 28, 90, 14, 3, 0.4);
      R(c, 18, 70, 20, 18, '#8a4a2a'); G.hl(c, 18, 70, 20, '#aa6a42'); R(c, 16, 68, 24, 4, '#9a5a32'); R(c, 20, 72, 16, 2, '#2a1a10');
      R(c, 26, 30, 4, 40, '#5a4a2a'); for (let y = 32; y < 70; y += 4) G.hl(c, 25, y, 6, '#3a2a1a');
      const sw = Math.sin(t * 0.6 + (o.seed || 0)) * 1.5;
      const leaf = (ang, len) => {
        for (let i = 0; i < len; i++) {
          const k = i / len, x = 28 + Math.cos(ang) * i, y = 30 + Math.sin(ang) * i + k * k * 14 + sw * k;
          G.px(c, x, y, i % 2 ? '#2a4a2a' : '#3a5a32');
          if (i % 2 === 0 && i > 2) { G.line(c, x, y, x + Math.cos(ang + 1.2) * 5, y + 4, '#2a4a22'); G.line(c, x, y, x + Math.cos(ang - 1.2) * 5, y + 4, '#3a5a2a'); }
        }
      };
      [-2.6, -2.0, -1.4, -0.9, -0.4, -1.7, -1.1].forEach((a, i) => leaf(a, 18 + (i % 3) * 4));
    }
  });
  // Kannenpflanze (Nepenthes) im Topf; o.empty
  A('kanne', {
    w: 18, h: 26, foot: [3, 20, 12, 6], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 18, 50, 12, 3, 0.4);
      R(c, 8, 36, 20, 14, '#6a6a70'); G.hl(c, 8, 36, 20, '#8a8a90'); R(c, 6, 34, 24, 4, '#7a7a80');
      for (let i = 0; i < 5; i++) G.line(c, 18, 34, 6 + i * 6, 18 + (i % 2) * 6, '#2e4a22');
      // Kannen
      const pit = (x, y, s) => { G.ellipse(c, x, y + 4 * s, 3 * s, 5 * s, '#7a2a2a'); G.ellipse(c, x, y + 4 * s, 2 * s, 4 * s, '#a84a3a'); G.ellipse(c, x, y, 3 * s, 1 * s, '#3a1010'); R(c, x - 3 * s, y - 2 * s, 6 * s, 2, '#5a8a3a'); };
      pit(8, 18, 1.3); pit(30, 22, 1); pit(20, 10, 1.6);
      if (!o.empty) { const k = 0.5 + 0.5 * Math.sin(t * 3); G.px(c, 20, 11, k > 0.5 ? '#f0d27a' : '#a8812e'); }
    }
  });
  // Vogelkäfig auf Ständer (hires); o.dead
  A('kaefig2', {
    w: 16, h: 42, foot: [4, 36, 8, 6], hires: true, key: o => 'kaefig2' + (night() ? 1 : 0),
    draw(c) {
      G.shadow(c, 16, 82, 10, 3, 0.35);
      R(c, 15, 40, 3, 40, GOLD[1]); R(c, 8, 78, 16, 4, GOLD[1]);
      G.ellipse(c, 16, 14, 12, 4, GOLD[2]); for (let i = 0; i < 9; i++) G.line(c, 16, 2, 5 + i * 2.8, 36, GOLD[2]); R(c, 4, 34, 24, 4, GOLD[2]); G.circle(c, 16, 2, 2, GOLD[3]);
      if (!night()) { G.ellipse(c, 16, 24, 4, 3, '#8a6a4a'); G.px(c, 19, 23, '#121014'); R(c, 12, 25, 4, 2, '#6a4a3a'); }
      else { G.ellipse(c, 16, 32, 4, 2, '#6a5a4a'); G.px(c, 14, 32, '#e8d890'); G.px(c, 18, 31, '#e8d890'); }
    }
  });
  A('brunnen2', {
    w: 30, h: 24, foot: [0, 10, 30, 14], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 30, 46, 30, 3, 0.4);
      G.ellipse(c, 30, 34, 28, 10, '#8a8478'); G.ellipse(c, 30, 33, 25, 8, '#1a2a30'); G.ellipse(c, 30, 33, 22, 6, '#2a3a40');
      R(c, 27, 10, 6, 22, '#a09a8c'); G.ellipse(c, 30, 12, 10, 3, '#a09a8c'); G.ellipse(c, 30, 11, 8, 2, '#3a4a50');
      if (!night()) for (let i = 0; i < 6; i++) { const k = (t * 1.6 + i / 6) % 1; G.px(c, 22 + i * 3, 12 + k * 18, '#a8c0d0'); }
      for (let i = 0; i < 3; i++) { const k = (t * 0.5 + i / 3) % 1; c.globalAlpha = 0.4 * (1 - k); G.ring(c, 30, 33, 3 + k * 16, '#6a8a9a'); c.globalAlpha = 1; }
    }
  });

  /* ========================================================== Bibliothek */
  // Thorwalds Schreibtisch; o.open (Schublade)
  A('tdesk', {
    w: 46, h: 30, foot: [0, 14, 46, 16], hires: true, key: o => 'tdesk' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 46, 58, 44, 4, 0.45);
      R(c, 0, 14, 92, 6, WOOD[3]); G.hl(c, 0, 14, 92, WOOD[5]); R(c, 2, 16, 88, 3, '#2a4a32');
      R(c, 2, 20, 88, 36, WOOD[2]); G.vl(c, 2, 20, 36, WOOD[4]);
      for (const x of [6, 62]) { for (let k = 0; k < 3; k++) { R(c, x, 23 + k * 11, 24, 9, WOOD[1]); R(c, x + 1, 24 + k * 11, 22, 7, WOOD[3]); R(c, x + 10, 27 + k * 11, 4, 1, GOLD[3]); } }
      R(c, 32, 24, 28, 8, o.open ? '#0b0a0f' : WOOD[1]); if (o.open) { R(c, 32, 30, 28, 4, WOOD[3]); R(c, 38, 28, 14, 3, '#e8e0cc'); } else { R(c, 44, 27, 4, 2, GOLD[3]); G.px(c, 46, 30, '#0b0a0f'); }
      // Auf dem Tisch: Lampe, Papiere, Lupe, Briefe
      R(c, 70, 8, 3, 8, GOLD[2]); G.ellipse(c, 71, 7, 8, 3, '#2a5a3a'); G.hl(c, 64, 9, 16, '#ffe8a0');
      R(c, 10, 4, 18, 12, '#e8e0cc'); for (let i = 0; i < 4; i++) G.hl(c, 12, 6 + i * 2, 13, '#6a6458');
      R(c, 32, 6, 14, 9, '#d8d0b8'); for (let i = 0; i < 3; i++) { G.px(c, 34 + i * 4, 9, '#2a1a10'); G.px(c, 35 + i * 4, 11, '#2a1a10'); }
      G.ring(c, 54, 10, 3, GOLD[2]); G.line(c, 56, 12, 60, 15, WOOD[1]);
      R(c, 4, 56, 4, 4, WOOD[0]); R(c, 84, 56, 4, 4, WOOD[0]);
    },
    light: () => [{ x: 35, y: 6, r: 50, c: [255, 220, 150], i: night() ? 0.45 : 0.6 }]
  });
  // Walzenschrank: Regal mit Kartons voller Wachswalzen; o.n verbleibende Lücken
  A('walzenschrank', {
    w: 34, h: 44, foot: [0, 34, 34, 10], hires: true, key: o => 'walzenschrank' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 34, 86, 32, 3, 0.4);
      R(c, 0, 0, 68, 88, WOOD[1]); R(c, 2, 2, 64, 84, WOOD[2]); G.hl(c, 0, 0, 68, WOOD[4]);
      for (let s = 0; s < 5; s++) {
        const y = 6 + s * 16;
        R(c, 4, y + 13, 60, 3, WOOD[3]);
        for (let i = 0; i < 9; i++) {
          const x = 6 + i * 6.5, kind = H(i, s, 3);
          R(c, x, y + 2, 5, 11, kind < 0.33 ? '#c8b890' : kind < 0.66 ? '#a89868' : '#3a2a20');
          G.hl(c, x, y + 4, 5, '#5a4a30'); G.px(c, x + 2, y + 8, '#2a1a10');
        }
      }
      if (!o.open) { c.globalAlpha = 0.35; R(c, 2, 2, 64, 84, '#8a9aa8'); c.globalAlpha = 1; G.vl(c, 34, 2, 84, WOOD[0]); R(c, 30, 44, 3, 6, GOLD[3]); R(c, 35, 44, 3, 6, GOLD[3]); }
    }
  });
  // Tafel mit Zeichen der Hörenden (Wand)
  // eigenes Aussehen der Zeichen, damit sie nicht wie Lateinbuchstaben wirken
  RH.GLYPH = {
    A: ['.###.', '#...#', '#.#.#', '#...#', '.....'], U: ['#...#', '.#.#.', '..#..', '.....', '#####'], S: ['##...', '..#..', '...##', '..#..', '##...'],
    C: ['.###.', '#....', '#.##.', '#....', '.###.'], L: ['#....', '##...', '#.#..', '#..#.', '#...#'], T: ['..#..', '.###.', '#.#.#', '..#..', '..#..'],
    I: ['.#.#.', '.....', '..#..', '.....', '.#.#.'], E: ['#...#', '##.##', '#.#.#', '#...#', '#...#']
  };
  RH.drawGlyph = (c, ch, x, y, s, col) => { const g = RH.GLYPH[ch]; if (!g) return; for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) if (g[j][i] === '#') R(c, x + i * s, y + j * s, s, s, col); };
  A('glyphtafel', {
    w: 30, h: 18, layer: 'wall', foot: null, hires: true, key: () => 'glyphtafel',
    draw(c) {
      R(c, 0, 0, 60, 36, '#1a1416'); R(c, 2, 2, 56, 32, '#2a2a2e'); G.frame(c, 0, 0, 60, 36, GOLD[1]);
      'AUSCULTA'.split('').forEach((ch, i) => RH.drawGlyph(c, ch, 4 + (i % 4) * 14, 5 + Math.floor(i / 4) * 14, 2, '#c8c0a8'));
    }
  });
  // Telegrafentaste / Morsetisch (klein)
  A('morsetisch', {
    w: 20, h: 22, foot: [1, 14, 18, 8], hires: true, key: () => 'morsetisch',
    draw(c) {
      G.shadow(c, 20, 42, 18, 3, 0.4);
      R(c, 2, 14, 36, 6, WOOD[3]); G.hl(c, 2, 14, 36, WOOD[5]); R(c, 4, 20, 3, 22, WOOD[1]); R(c, 33, 20, 3, 22, WOOD[1]);
      R(c, 8, 8, 14, 6, '#2a2a30'); G.line(c, 10, 8, 22, 4, GOLD[3]); G.circle(c, 22, 4, 2, '#121014');
      R(c, 26, 6, 8, 8, '#3a3a40'); G.circle(c, 30, 8, 2, GOLD[2]); G.line(c, 30, 0, 30, 6, '#1a1a1e');
    }
  });

  /* ============================================================== Küche */
  A('herd', {
    w: 44, h: 30, foot: [0, 16, 44, 14], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 44, 58, 42, 3, 0.4);
      R(c, 0, 14, 88, 44, '#1e1e22'); G.hl(c, 0, 14, 88, '#4a4a52'); R(c, 2, 16, 84, 6, '#3a3a40');
      for (const x of [14, 40, 66]) { G.ellipse(c, x, 19, 8, 2, '#121014'); G.ring(c, x, 19, 6, '#5a5a62'); }
      R(c, 6, 28, 30, 22, '#121014'); R(c, 8, 30, 26, 18, '#2a2a30'); R(c, 18, 38, 6, 2, GOLD[2]);
      R(c, 44, 28, 38, 22, '#121014'); R(c, 46, 30, 34, 18, '#2a2a30');
      if (!night()) { const k = 0.5 + 0.5 * Math.sin(t * 6); glow(c, 46, 42, 34, 6, '#ff7a2a', 0.3 + 0.2 * k); }
      // Topf
      R(c, 32, 4, 18, 12, '#8a8a90'); G.hl(c, 32, 4, 18, '#c8c8d0'); R(c, 28, 6, 4, 2, '#5a5a62');
      if (!night()) for (let i = 0; i < 3; i++) { const k = (t * 0.7 + i / 3) % 1; c.globalAlpha = 0.3 * (1 - k); G.circle(c, 41 + Math.sin(t + i) * 3, 2 - k * 10, 2 + k * 3, '#e8e8f0'); c.globalAlpha = 1; }
      // Rohr nach oben
      R(c, 76, -40, 6, 56, '#2a2a30'); G.vl(c, 76, -40, 56, '#4a4a52');
    },
    light: () => night() ? [] : [{ x: 32, y: 22, r: 60, c: [255, 140, 60], i: 0.45, flick: 1 }]
  });
  // Klingeltafel der Dienstboten (Wand); o.ring: Index der Fahne, die zittert
  A('klingeltafel', {
    w: 36, h: 22, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      R(c, 0, 0, 72, 44, WOOD[1]); R(c, 2, 2, 68, 40, WOOD[3]); G.hl(c, 2, 2, 68, WOOD[5]);
      const L = ['HALLE', 'SALON', 'SPEISE', 'BIBL', 'SCHLAF', 'KIND', 'TURM', 'BAD', '9'];
      for (let i = 0; i < 9; i++) {
        const x = 6 + (i % 5) * 13, y = 5 + Math.floor(i / 5) * 19;
        R(c, x, y, 11, 11, '#121014'); G.circle(c, x + 5, y + 5, 3, '#e8e4dc');
        const ring = o.ring === i && night();
        const sw = ring ? Math.round(Math.sin(t * 40) * 2) : 0;
        R(c, x + 4 + sw, y + 3, 3, 5, ring ? '#c82020' : '#3a3a40');
        F.draw(c, L[i].slice(0, 2), x + 5, y + 11, '#e8d8a8', { align: 'center' });
      }
    }
  });
  A('kuechentisch', {
    w: 40, h: 22, foot: [0, 8, 40, 14], hires: true, key: () => 'kuechentisch',
    draw(c) {
      G.shadow(c, 40, 42, 38, 3, 0.4);
      R(c, 0, 8, 80, 24, '#a89068'); G.hl(c, 0, 8, 80, '#c8b088'); for (let i = 0; i < 6; i++) G.hl(c, 2, 12 + i * 3, 76, '#987e58');
      R(c, 0, 32, 80, 4, '#6a5232'); R(c, 4, 36, 4, 8, '#5a4428'); R(c, 72, 36, 4, 8, '#5a4428');
      R(c, 10, 4, 14, 8, '#e8e4dc'); G.ellipse(c, 17, 4, 7, 2, '#c8c4bc'); R(c, 40, 6, 20, 6, '#8a5a3a'); for (let i = 0; i < 4; i++) G.px(c, 44 + i * 4, 8, '#c8a070');
      G.circle(c, 66, 8, 4, '#c8a040'); G.circle(c, 72, 10, 3, '#a8c040');
    }
  });
  // Wandhaken mit Küchengerät; o.zange (Zange noch da)
  A('kuechenhaken', {
    w: 30, h: 18, layer: 'wall', foot: null, hires: true, key: o => 'kh' + (o.zange ? 1 : 0),
    draw(c, o) {
      R(c, 0, 2, 60, 4, WOOD[3]); G.hl(c, 0, 2, 60, WOOD[5]);
      for (let i = 0; i < 5; i++) { const x = 6 + i * 12; G.px(c, x, 6, '#8a8a90'); G.px(c, x, 7, '#8a8a90'); }
      G.circle(c, 6, 18, 6, '#5a3a2a'); G.vl(c, 6, 8, 6, '#2a2a30');
      R(c, 16, 8, 4, 18, '#8a8a90'); G.ellipse(c, 18, 28, 4, 3, '#a8a8b0');
      R(c, 28, 8, 3, 22, '#5c3923'); R(c, 26, 28, 7, 6, '#8a8a90');
      if (o.zange) { G.line(c, 42, 8, 38, 30, '#a8a8b0'); G.line(c, 42, 8, 46, 30, '#a8a8b0'); G.px(c, 42, 14, '#5a5a62'); }
      G.circle(c, 54, 18, 6, '#8a5a3a'); G.ring(c, 54, 18, 6, '#5a3a2a');
    }
  });
  // Tür der Speisekammer mit Riegel
  A('kammertuer', {
    w: 24, h: 34, layer: 'wall', foot: null, hires: true, key: o => 'kt' + (o.open ? 1 : 0),
    draw(c, o) {
      R(c, 0, 4, 48, 64, WOOD[0]); R(c, 4, 8, 40, 60, o.open ? '#0b0a0f' : '#6a6a5a');
      if (!o.open) { for (let i = 0; i < 6; i++) G.vl(c, 6 + i * 7, 8, 60, '#5a5a4a'); R(c, 6, 20, 36, 3, '#4a4a3a'); R(c, 6, 50, 36, 3, '#4a4a3a'); R(c, 38, 36, 4, 6, '#2a2a30'); G.px(c, 30, 30, '#ffd890'); }
      else glow(c, 4, 8, 40, 60, '#ffd890', 0.12);
      F.draw(c, 'SPEISEKAMMER', 24, -4, '#e8d8a8', { align: 'center' });
    }
  });

  /* ======================================================= Kinderzimmer */
  // Puppenhaus: Nachbau der Villa, o.open (verborgenes Zimmer offen), o.lit (Index eines erleuchteten Zimmers)
  A('puppenhaus', {
    w: 34, h: 36, foot: [1, 26, 32, 10], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 34, 70, 32, 3, 0.45);
      // Dach
      c.fillStyle = '#4a2a20'; c.beginPath(); c.moveTo(2, 18); c.lineTo(34, 0); c.lineTo(66, 18); c.closePath(); c.fill();
      G.line(c, 2, 18, 34, 0, '#6a3a2a'); R(c, 30, 6, 8, 6, '#2a1a14'); G.px(c, 34, 8, '#ffd890');
      R(c, 2, 18, 64, 48, '#c8bca8'); G.hl(c, 2, 18, 64, '#e8dcc8');
      // Zimmer: 4 oben, 4 unten
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) {
        const x = 4 + i * 15.5, y = 20 + r * 22, idx = r * 4 + i;
        const lit = o.lit === idx && night();
        const wall = ['#6a5a6a', '#8a6a6a', '#6a4a5a', '#5a6a6a', '#4a5a4a', '#7a3a3a', '#4a5a6a', '#4a6a4a'][idx];
        R(c, x, y, 14, 20, lit ? '#d8a860' : wall); R(c, x, y + 15, 14, 5, '#5a3a24'); G.hl(c, x, y + 15, 14, '#7a5a3a');
        if (lit) glow(c, x, y, 14, 20, '#ffe0a0', 0.3 + 0.1 * Math.sin(t * 5));
        // winzige Möbel
        if (idx === 3) R(c, x + 2, y + 11, 9, 5, '#e8e4dc'); else if (idx === 6) R(c, x + 1, y + 12, 12, 3, '#e8e4dc'); else if (idx === 4) R(c, x + 5, y + 8, 4, 8, '#e8e4dc'); else R(c, x + 3, y + 11, 6, 5, '#3a2418');
        R(c, x + 4, y + 3, 6, 5, '#2a2430'); G.px(c, x + 6, y + 5, '#8a9ab0');
      }
      R(c, 0, 64, 68, 4, '#6a5a4a');
      if (o.open) { R(c, 8, 68, 52, 6, '#0b0a0f'); for (let i = 0; i < 8; i++) G.px(c, 12 + i * 6, 71, '#8a7a6a'); G.px(c, 34, 70, '#ffffff'); }
      // Namensschild
      R(c, 22, 60, 24, 6, GOLD[2]); 'ILSE'.split('').forEach((ch, i) => RH.drawGlyph(c, ch, 24 + i * 6, 61, 1, '#2a1a08'));
    }
  });
  A('kinderbett', {
    w: 24, h: 30, foot: [0, 10, 24, 20], hires: true, key: o => 'kb' + (o.empty ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 24, 58, 22, 3, 0.4);
      R(c, 2, 0, 44, 6, '#e8e4dc'); for (let i = 0; i < 6; i++) G.vl(c, 6 + i * 7, 6, 10, '#c8c4bc');
      R(c, 4, 14, 40, 40, '#f0ece4'); R(c, 8, 16, 32, 8, '#ffffff');
      if (!o.empty) { R(c, 4, 24, 40, 28, '#c8a8b8'); G.hl(c, 4, 24, 40, '#e8c8d8'); }
      else { R(c, 4, 26, 40, 26, '#c8a8b8'); G.line(c, 4, 28, 30, 24, '#a888a0'); R(c, 16, 18, 10, 7, '#f8f4ec'); G.ring(c, 21, 21, 3, '#c8c0b0'); }
      R(c, 2, 52, 44, 6, '#e8e4dc'); G.hl(c, 2, 52, 44, '#ffffff');
      // Puppe ohne Gesicht
      R(c, 34, 18, 6, 8, '#6a2a3a'); G.circle(c, 37, 16, 3, '#e8dcc8');
    }
  });
  // Kinderzeichnungen an der Wand: Ohren
  A('ohrzeichnung', {
    w: 30, h: 14, layer: 'wall', foot: null, hires: true, key: () => 'ohrzeichnung',
    draw(c) {
      for (let i = 0; i < 3; i++) {
        const x = 2 + i * 20, y = 2 + (i % 2) * 3;
        R(c, x, y, 16, 20, '#e8e4d8'); G.px(c, x + 8, y, '#8a2020');
        G.ellipse(c, x + 8, y + 10, 4, 7, '#c86a50'); G.ellipse(c, x + 8, y + 10, 2, 4, '#e8e4d8'); G.px(c, x + 8, y + 11, '#3a2a2a');
        if (i === 1) { for (let k = 0; k < 8; k++) G.px(c, x + 2 + k * 1.6, y + 18, '#2a2a2a'); }
      }
    }
  });

  /* ===================================================== Schlafzimmer */
  A('frisiertisch', {
    w: 26, h: 34, foot: [0, 24, 26, 10], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 26, 66, 24, 3, 0.4);
      R(c, 10, 0, 32, 36, WOOD[2]); G.ellipse(c, 26, 18, 13, 16, GOLD[2]); G.ellipse(c, 26, 18, 11, 14, '#4a5662');
      c.globalAlpha = 0.25; G.line(c, 18, 28, 30, 6, '#ffffff'); c.globalAlpha = 1;
      if (o.ghost && night() && Math.sin(t * 0.7) > 0.85) { G.circle(c, 26, 16, 4, '#c8c0b8'); R(c, 23, 20, 6, 8, '#3a3438'); }
      R(c, 0, 36, 52, 6, WOOD[4]); G.hl(c, 0, 36, 52, WOOD[5]);
      R(c, 2, 42, 48, 18, WOOD[2]); R(c, 6, 46, 18, 10, WOOD[1]); R(c, 28, 46, 18, 10, WOOD[1]); R(c, 14, 50, 2, 2, GOLD[3]); R(c, 36, 50, 2, 2, GOLD[3]);
      R(c, 4, 60, 3, 6, WOOD[1]); R(c, 45, 60, 3, 6, WOOD[1]);
      R(c, 6, 32, 6, 4, '#c8b8d8'); R(c, 40, 31, 4, 5, '#a8c8d8'); G.circle(c, 30, 34, 2, '#e8e4dc');
    }
  });
  // Sekretär mit Buchstabenschloss; o.open
  A('sekretaer', {
    w: 24, h: 40, foot: [0, 30, 24, 10], hires: true, key: o => 'sek' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 24, 78, 22, 3, 0.4);
      R(c, 2, 0, 44, 30, WOOD[2]); G.hl(c, 2, 0, 44, WOOD[4]);
      for (let i = 0; i < 3; i++) { R(c, 6 + i * 13, 4, 11, 10, WOOD[1]); R(c, 7 + i * 13, 5, 9, 8, WOOD[3]); }
      if (o.open) { R(c, 0, 30, 48, 8, WOOD[4]); R(c, 6, 31, 20, 6, '#e8e0cc'); R(c, 30, 31, 10, 5, '#d8c8b8'); for (let i = 0; i < 3; i++) R(c, 6 + i * 13, 16, 11, 12, '#0b0a0f'); }
      else { c.fillStyle = WOOD[3]; c.beginPath(); c.moveTo(0, 38); c.lineTo(4, 16); c.lineTo(44, 16); c.lineTo(48, 38); c.closePath(); c.fill(); G.line(c, 4, 16, 44, 16, WOOD[5]); R(c, 18, 26, 12, 6, GOLD[2]); for (let i = 0; i < 4; i++) R(c, 19 + i * 3, 27, 2, 4, '#121014'); }
      R(c, 2, 38, 44, 36, WOOD[2]); for (let k = 0; k < 3; k++) { R(c, 6, 42 + k * 11, 36, 9, WOOD[1]); R(c, 22, 46 + k * 11, 4, 2, GOLD[3]); }
      R(c, 4, 74, 4, 4, WOOD[0]); R(c, 40, 74, 4, 4, WOOD[0]);
    }
  });
  A('himmelbett', {
    w: 44, h: 44, foot: [0, 16, 44, 28], hires: true, key: () => 'himmelbett',
    draw(c) {
      G.shadow(c, 44, 86, 42, 4, 0.45);
      R(c, 0, 0, 88, 8, '#3a1e2e'); for (let i = 0; i < 11; i++) R(c, i * 8, 8, 6, 4 + (i % 2) * 2, '#4a2a3a');
      for (const x of [0, 82]) { R(c, x, 0, 6, 84, WOOD[2]); G.vl(c, x, 0, 84, WOOD[4]); }
      R(c, 6, 12, 76, 14, WOOD[3]); G.hl(c, 6, 12, 76, WOOD[5]);
      R(c, 6, 26, 76, 54, '#d8d0c8'); R(c, 12, 28, 28, 10, '#f0ece4'); R(c, 48, 28, 28, 10, '#f0ece4');
      R(c, 6, 42, 76, 38, '#4a2a3a'); G.hl(c, 6, 42, 76, '#6a3a4e'); for (let i = 0; i < 6; i++) G.hl(c, 8, 48 + i * 5, 72, '#3a2030');
      R(c, 0, 78, 88, 6, WOOD[2]);
      // Kleid des Sohnes, ausgebreitet
      R(c, 52, 50, 18, 20, '#e8e4dc'); R(c, 50, 50, 22, 6, '#2a3a5a');
    }
  });
  A('spieluhr', {
    w: 10, h: 10, foot: null, anim: true, hires: true,
    draw(c, o, t) {
      R(c, 2, 10, 16, 8, '#5a2a3a'); G.hl(c, 2, 10, 16, '#7a3a4e'); R(c, 2, 4, 16, 6, '#4a1e2e');
      if (o.open) { R(c, 4, 2, 12, 3, '#d8c8a0'); G.circle(c, 10, 2, 2, '#e8e4dc'); R(c, 9 + Math.round(Math.sin(t * 3)), -4, 2, 6, '#e8d8c8'); }
    }
  });

  /* ======================================================= Turmzimmer */
  A('radio', {
    w: 22, h: 26, foot: [1, 18, 20, 8], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 22, 50, 20, 3, 0.4);
      R(c, 4, 22, 36, 4, WOOD[3]); R(c, 6, 26, 3, 22, WOOD[1]); R(c, 35, 26, 3, 22, WOOD[1]);
      R(c, 6, 4, 32, 18, WOOD[2]); G.hl(c, 6, 4, 32, WOOD[4]);
      R(c, 9, 7, 14, 12, '#4a3a2a'); for (let i = 0; i < 5; i++) G.hl(c, 10, 8 + i * 2, 12, '#2a1a10');
      G.circle(c, 30, 10, 4, '#1a1410'); G.px(c, 30, 7, '#e8e4dc'); R(c, 26, 16, 10, 3, '#e8d8a0');
      G.px(c, 33, 4, o.on ? '#ff6a2a' : '#3a1a10');
      R(c, 20, -6, 2, 10, '#5a5a62'); G.line(c, 21, -6, 30, -14, '#5a5a62');
      if (o.on) for (let i = 0; i < 3; i++) { const k = (t + i / 3) % 1; c.globalAlpha = 0.4 * (1 - k); G.ring(c, 16, 12, 8 + k * 12, '#c8c8a0'); c.globalAlpha = 1; }
    }
  });
  A('schiffsmodell', {
    w: 26, h: 22, foot: [1, 14, 24, 8], hires: true, key: () => 'schiffsmodell',
    draw(c) {
      G.shadow(c, 26, 42, 24, 3, 0.4);
      R(c, 2, 28, 48, 4, WOOD[3]); R(c, 4, 32, 3, 10, WOOD[1]); R(c, 45, 32, 3, 10, WOOD[1]);
      c.fillStyle = '#2a2a30'; c.beginPath(); c.moveTo(6, 20); c.lineTo(46, 20); c.lineTo(40, 28); c.lineTo(10, 28); c.closePath(); c.fill();
      G.hl(c, 6, 20, 40, '#8a2020'); R(c, 16, 12, 20, 8, '#e8e4dc'); R(c, 22, 4, 5, 8, '#c8a040'); R(c, 22, 4, 5, 2, '#2a2a30');
      for (let i = 0; i < 5; i++) G.px(c, 18 + i * 4, 15, '#2a3a4a');
      F.draw(c, 'JOHANNES', 26, 30, '#e8d8a8', { align: 'center' });
    }
  });
  A('rundfenster', {
    w: 22, h: 22, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      G.circle(c, 22, 22, 21, WOOD[1]); G.circle(c, 22, 22, 18, '#0a1018');
      for (let i = 0; i < 4; i++) glow(c, 6 + ((i * 9 + t * 1.5) % 30), 24 + i * 3, 10, 2, '#8a9aa8', 0.12);
      G.px(c, 14, 12, '#c8d0e8'); G.px(c, 26, 9, '#c8d0e8'); G.px(c, 20, 16, '#e8f0ff'); G.px(c, 30, 14, '#c8d0e8'); G.px(c, 22, 12, '#c8d0e8');
      if (night()) { G.px(c, 28, 18, '#ffffff'); glow(c, 26, 16, 5, 5, '#d8e0ff', 0.35 + 0.25 * Math.sin(t * 2.3)); }
      G.vl(c, 22, 4, 36, WOOD[1]); G.hl(c, 4, 22, 36, WOOD[1]);
    }
  });

  /* ============================================================= Keller */
  // Weinregal (Wand), o.pulled: Liste gezogener Jahrgänge
  RH.A2_WINES = [1904, 1911, 1915, 1919, 1921, 1925, 1928, 1931];
  A('weinregal', {
    w: 64, h: 32, layer: 'wall', foot: null, hires: true, key: o => 'wr' + (o.pulled || []).join('-') + (o.open ? 'o' : ''),
    draw(c, o) {
      R(c, 0, 0, 128, 64, WOOD[1]); R(c, 2, 2, 124, 60, '#120c0a');
      for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) {
        const x = 6 + i * 10, y = 6 + r * 14;
        G.circle(c, x + 4, y + 5, 4, '#0b0a0f'); G.circle(c, x + 4, y + 5, 3, H(i, r, 2) < 0.5 ? '#2a3a1a' : '#3a1a1a'); G.px(c, x + 3, y + 4, '#6a7a5a');
      }
      for (let i = 0; i < 8; i++) {
        const x = 8 + i * 15, pulled = (o.pulled || []).includes(RH.A2_WINES[i]);
        R(c, x, 56, 13, 6, '#d8c8a0'); F.draw(c, String(RH.A2_WINES[i]).slice(2), x + 7, 55, '#2a1a10', { align: 'center' });
        if (pulled) R(c, x + 3, 48, 7, 6, '#7a2020');
      }
      for (let i = 0; i < 4; i++) G.hl(c, 2, 4 + i * 14, 124, WOOD[2]);
      if (o.open) { R(c, 40, 2, 48, 60, '#050406'); glow(c, 40, 2, 48, 60, '#3a4a6a', 0.2); }
    }
  });
  A('fass', {
    w: 22, h: 20, foot: [0, 8, 22, 12], hires: true, key: () => 'fass',
    draw(c) {
      G.shadow(c, 22, 38, 22, 3, 0.4);
      G.ellipse(c, 22, 20, 20, 16, '#4e311f'); for (const y of [8, 20, 32]) G.hl(c, 4, y, 36, '#2a2a30');
      G.ellipse(c, 6, 20, 5, 14, '#5c3923'); G.ellipse(c, 6, 20, 3, 10, '#43291b'); G.px(c, 6, 26, '#2a1a10');
      R(c, 4, 34, 36, 4, WOOD[1]);
    }
  });

  /* ============================================================ Hörkammer */
  // der große Lauschtrichter, o.broken
  A('trichter', {
    w: 64, h: 60, foot: [16, 46, 32, 12], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 64, 116, 40, 5, 0.6);
      // Sockel
      R(c, 40, 92, 48, 24, '#2a2420'); G.hl(c, 40, 92, 48, '#4a4038');
      // Trichter (perspektivisch, Öffnung nach oben)
      for (let i = 0; i < 40; i++) {
        const k = i / 40, r = 6 + k * k * 54, y = 92 - i * 2;
        G.ellipse(c, 64, y, r, r * 0.22, i % 4 === 0 ? GOLD[1] : mix(GOLD[2], GOLD[3], Math.sin(i * 0.5) * 0.5 + 0.5));
      }
      G.ellipse(c, 64, 12, 58, 12, '#0b0806'); G.ellipse(c, 64, 13, 50, 9, '#000000');
      if (o.broken) { G.line(c, 30, 14, 60, 60, '#0b0a0f'); G.line(c, 31, 14, 61, 60, '#5a4214'); return; }
      // Schwingung
      const hum = night() ? 0.3 + 0.2 * Math.sin(t * 5) : 0;
      for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1; c.globalAlpha = hum * (1 - k); G.ring(c, 64, 12 - k * 20, 30 + k * 40, '#a8a8c8'); c.globalAlpha = 1; }
      // Sterne im Trichter
      for (let i = 0; i < 6; i++) G.px(c, 40 + H(i, 1, 5) * 48, 8 + H(i, 2, 5) * 8, Math.sin(t * 2 + i) > 0 ? '#c8d0ff' : '#3a3a5a');
    },
    light: () => [{ x: 32, y: 8, r: 90, c: [140, 150, 220], i: 0.35, flick: 1 }]
  });
  // Siegelzeichen auf dem Boden (achtzackiger Kreis), Ebene floor
  A('kreis8', {
    w: 120, h: 64, layer: 'floor', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      const cx = 120, cy = 64;
      c.globalAlpha = 0.6;
      G.ellipse(c, cx, cy, 116, 60, '#3a3a52'); G.ellipse(c, cx, cy, 112, 57, '#1a1a22');
      G.ellipse(c, cx, cy, 80, 41, '#4a4a6a'); G.ellipse(c, cx, cy, 77, 39, '#1a1a22');
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * Math.PI * 2 + 0.2, a2 = (i + 3) / 8 * Math.PI * 2 + 0.2;
        G.line(c, cx + Math.cos(a) * 112, cy + Math.sin(a) * 57, cx + Math.cos(a2) * 112, cy + Math.sin(a2) * 57, '#5a5a7a');
      }
      c.globalAlpha = 0.4 + 0.2 * Math.sin(t * 1.3);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2; G.circle(c, cx + Math.cos(a) * 96, cy + Math.sin(a) * 49, 3, '#8a8ac8'); }
      c.globalAlpha = 1;
    }
  });
  A('kerze2', {
    w: 6, h: 14, foot: null, anim: true, hires: true,
    draw(c, o, t) {
      R(c, 3, 10, 6, 18, '#e8e0cc'); G.vl(c, 3, 10, 18, '#ffffff');
      G.px(c, 6, 8, '#ffe08a'); G.px(c, 6, 7 - (Math.sin(t * 10 + (o.seed || 0)) > 0 ? 1 : 0), '#fff4c0'); G.px(c, 5, 9, '#ff9a3a');
      c.globalAlpha = 0.6; for (let i = 0; i < 3; i++) G.px(c, 4 + i * 2, 26 + i, '#d8d0bc'); c.globalAlpha = 1;
    },
    light: o => [{ x: 3, y: 4, r: o.r || 40, c: [255, 190, 120], i: 0.55, flick: 1 }]
  });

  /* ============================================================ Figuren */
  // Masken: Eule, Fuchs, Hase, Reh, Fledermaus, Luchs, weiß (Voss)
  const MASK = {
    eule: { base: '#6a5034', hi: '#8a6a44', ear: 'tuft', ring: '#d8b860' },
    fuchs: { base: '#b85a20', hi: '#d87a30', ear: 'tri', snout: '#f0e0c8' },
    hase: { base: '#d8d4cc', hi: '#f0ece4', ear: 'long', inner: '#d8a0a0' },
    reh: { base: '#7a5a3a', hi: '#9a7a52', ear: 'wide', spots: true },
    fledermaus: { base: '#1e1a22', hi: '#3a3440', ear: 'bat' },
    luchs: { base: '#8a7a60', hi: '#a8987a', ear: 'lynx' },
    weiss: { base: '#e8e4dc', hi: '#ffffff', ear: null }
  };
  // Maske über den Kopf der stehenden Figur zeichnen (Kopf bei x 10, y 7+br, Breite 12)
  RH.drawMask = function (c, kind, x, y, s) {
    const M = MASK[kind]; if (!M) return;
    s = s || 1;
    const r = (a, b, w, h, col) => R(c, x + a * s, y + b * s, w * s, h * s, col);
    const ear = M.ear;
    if (ear === 'long') { r(1, -9, 3, 11, M.base); r(8, -10, 3, 12, M.base); r(2, -8, 1, 8, M.inner); r(9, -9, 1, 9, M.inner); }
    else if (ear === 'tri' || ear === 'lynx') { r(0, -3, 3, 4, M.base); r(9, -3, 3, 4, M.base); r(1, -4, 1, 1, M.base); r(10, -4, 1, 1, M.base); if (ear === 'lynx') { r(1, -6, 1, 2, '#121014'); r(10, -6, 1, 2, '#121014'); } }
    else if (ear === 'wide') { r(-3, 1, 4, 3, M.base); r(11, 1, 4, 3, M.base); r(-2, 2, 2, 1, M.hi); r(12, 2, 2, 1, M.hi); }
    else if (ear === 'bat') { r(-2, -4, 4, 6, M.base); r(10, -4, 4, 6, M.base); r(-2, -6, 2, 2, M.base); r(12, -6, 2, 2, M.base); }
    else if (ear === 'tuft') { r(0, -2, 2, 3, M.base); r(10, -2, 2, 3, M.base); r(-1, -3, 1, 1, M.base); r(12, -3, 1, 1, M.base); }
    r(-1, 3, 14, 8, M.base); r(-1, 3, 14, 1, M.hi);
    r(2, 6, 3, 2, '#0b0a0f'); r(7, 6, 3, 2, '#0b0a0f');
    if (M.ring) { G.ring(c, x + 3.5 * s, y + 7 * s, 2 * s, M.ring); G.ring(c, x + 8.5 * s, y + 7 * s, 2 * s, M.ring); r(5, 8, 2, 3, '#a87a30'); }
    if (M.snout) { r(4, 9, 4, 3, M.snout); r(5, 11, 2, 1, '#121014'); }
    if (M.spots) { r(1, 4, 1, 1, '#c8a878'); r(10, 4, 1, 1, '#c8a878'); }
    if (kind === 'weiss') { r(-1, 3, 14, 11, M.base); r(2, 6, 3, 2, '#0b0a0f'); r(7, 6, 3, 2, '#0b0a0f'); }
  };
  // Gast mit Maske (stehend, hires); o.look, o.mask, o.asleep
  A('gast', {
    w: 16, h: 30, foot: [3, 24, 10, 6], anim: true, hires: true,
    draw(c, o, t) {
      const tt = o.asleep ? 0.3 : t;
      RH.drawFigure(c, o.look || {}, tt, o.seed || 1);
      const br = Math.sin(tt * 1.6 + (o.seed || 1)) > 0.6 ? 1 : 0;
      RH.drawMask(c, o.mask, 10, 7 + br, 1);
      if (o.asleep) { c.globalAlpha = 0.25; R(c, 4, 0, 24, 60, '#2a2a44'); c.globalAlpha = 1; }
    }
  });
  RH.maskPortrait = (key, look, mask) => RH.spr('portrait_a2_' + key, 28, 28, c => {
    c.drawImage(RH.lookPortrait('a2b_' + key, look), 0, 0);
    if (mask) RH.drawMask(c, mask, 8, 4, 1);
    G.frame(c, 0, 0, 28, 28, P.y1);
  });
  // Ilse, elf Jahre, im Nachthemd (hires); o.dress
  A('kind', {
    w: 12, h: 22, foot: [2, 18, 8, 4], anim: true, hires: true,
    draw(c, o, t) {
      const br = Math.sin(t * 1.4) > 0.7 ? 1 : 0, dress = o.dress || (night() ? '#e8e4dc' : '#2a2a3a');
      G.shadow(c, 12, 42, 7, 2, 0.4);
      R(c, 6, 18 + br, 12, 20 - br, dress); G.vl(c, 6, 18 + br, 20, mix(dress, '#fff', 0.2)); G.vl(c, 17, 18 + br, 20, mix(dress, '#000', 0.25));
      if (!night()) { R(c, 9, 18 + br, 6, 3, '#e8e4dc'); }
      R(c, 4, 20 + br, 3, 10, dress); R(c, 17, 20 + br, 3, 10, dress); R(c, 4, 30 + br, 3, 2, '#e8d0b8'); R(c, 17, 30 + br, 3, 2, '#e8d0b8');
      R(c, 8, 38, 3, 4, night() ? '#e8d0b8' : '#2a2a30'); R(c, 13, 38, 3, 4, night() ? '#e8d0b8' : '#2a2a30');
      R(c, 7, 6 + br, 10, 11, '#e8d0b8'); G.vl(c, 16, 7 + br, 9, '#c8a890');
      R(c, 6, 4 + br, 12, 4, '#d8b860'); R(c, 5, 6 + br, 2, 12, '#d8b860'); R(c, 17, 6 + br, 2, 12, '#d8b860'); G.px(c, 5, 18 + br, '#8a2030'); G.px(c, 18, 18 + br, '#8a2030');
      if (o.eyesShut) { G.hl(c, 9, 11 + br, 2, '#8a6a5a'); G.hl(c, 13, 11 + br, 2, '#8a6a5a'); } else { G.px(c, 9, 11 + br, '#121014'); G.px(c, 14, 11 + br, '#121014'); }
      G.hl(c, 11, 14 + br, 2, '#a86a5a');
      if (o.wax) { R(c, 5, 10 + br, 2, 3, '#e8d890'); R(c, 17, 10 + br, 2, 3, '#e8d890'); }
    }
  });
  RH.ilsePortrait = () => RH.spr('portrait_ilse', 28, 28, c => {
    R(c, 0, 0, 28, 28, '#121018'); G.circle(c, 14, 12, 12, '#1a1a24');
    R(c, 6, 22, 16, 6, night() ? '#e8e4dc' : '#2a2a3a');
    R(c, 9, 7, 10, 13, '#e8d0b8'); R(c, 8, 4, 12, 5, '#d8b860'); R(c, 6, 6, 3, 16, '#d8b860'); R(c, 19, 6, 3, 16, '#d8b860');
    R(c, 10, 12, 2, 2, '#121014'); R(c, 16, 12, 2, 2, '#121014'); G.px(c, 10, 12, '#6a7a9a'); G.px(c, 16, 12, '#6a7a9a'); G.hl(c, 13, 17, 2, '#a86a5a');
    G.frame(c, 0, 0, 28, 28, P.y1);
  });
  // Schlafender im Kreis, sitzend auf einem Stuhl mit hoher Lehne (Hörkammer)
  A('schlaefer', {
    w: 16, h: 32, foot: [2, 26, 12, 6], anim: true, hires: true,
    draw(c, o, t) {
      R(c, 4, 0, 24, 40, '#1a1418'); G.hl(c, 4, 0, 24, '#3a2a30'); R(c, 6, 2, 20, 36, '#2a1e24');
      R(c, 2, 36, 28, 8, '#2a1e24'); R(c, 4, 44, 3, 18, '#1a1418'); R(c, 25, 44, 3, 18, '#1a1418');
      if (o.empty) return;
      if (o.woken) { c.save(); c.translate(0, 0); }
      const L = o.look || {}, coat = L.coat || '#2a2a30', skin = L.skin || '#dcb092';
      R(c, 8, 22, 16, 18, coat); G.vl(c, 8, 22, 18, mix(coat, '#fff', 0.15));
      R(c, 9, 38, 6, 16, L.legs || '#1a1a20'); R(c, 17, 38, 6, 16, L.legs || '#1a1a20'); R(c, 8, 52, 7, 3, '#0b0a0f'); R(c, 17, 52, 7, 3, '#0b0a0f');
      R(c, 5, 26, 4, 12, coat); R(c, 23, 26, 4, 12, coat); R(c, 5, 37, 4, 3, skin); R(c, 23, 37, 4, 3, skin);
      const nod = o.woken ? 0 : 2;
      R(c, 10, 8 + nod, 12, 13, skin);
      R(c, 10, 6 + nod, 12, 3, L.hair || '#3a2a1a');
      if (o.mask && !o.woken) RH.drawMask(c, o.mask, 10, 6 + nod, 1);
      if (o.woken) { G.px(c, 13, 14, '#121014'); G.px(c, 18, 14, '#121014'); G.hl(c, 14, 18, 4, '#8a4a40'); }
      if (o.woken) c.restore();
      void t;
    }
  });
})();
