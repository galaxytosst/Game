/* =========================================================================
   RABENHORST – Grafiken der Detektei in doppelter Auflösung
   Die Büroräume werden mit Zoom 2 gezeigt (def.zoom = 2). Objekttypen mit
   hires: true zeichnen in eigenen Koordinaten x2 (eine Weltkachel = 32 px).
   Wände und Böden: RH.WALL_HI / RH.FLOOR_HI (Kachel 32 px).
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, H = U.hash;
  const A = RH.artDef;
  const post = () => !!(RH.S && RH.S.f.prologDone);
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);
  const shade = (c, x, y, w, h, a) => { c.globalAlpha = a; R(c, x, y, w, h, '#000'); c.globalAlpha = 1; };
  const glow = (c, x, y, w, h, col, a) => { c.globalAlpha = a; R(c, x, y, w, h, col); c.globalAlpha = 1; };
  RH.officeDusk = post; // Rückkehr im Januar: Abenddämmerung

  /* ============================================================ Wände (x2) */
  const WALLS = {
    // Empfang und Gemeinschaftsraum: ockerfarbene Streifentapete
    ohall: { paper: ['#4a3b25', '#584630', '#3b2e1d', '#6a5636'], kind: 'stripe', wain: ['#3a2416', '#4a2e1c', '#2a1a10', '#5c3a22'] },
    // Voss: dunkelgrüne Damasttapete
    ovoss: { paper: ['#18241f', '#22302a', '#101814', '#2c3c33'], kind: 'damask', wain: ['#2e1c14', '#43291b', '#1e130e', '#5c3923'] },
    // Brandt: verblichene blaugraue Streifen, Wasserfleck
    obrandt: { paper: ['#2e3440', '#363d4a', '#252a34', '#444c5a'], kind: 'pin', wain: ['#33261c', '#433226', '#241a12', '#56402e'] }
  };
  function wallHi(sty) {
    return (pb, X0, Y0, h, tx) => {
      const pp = sty.paper, wn = sty.wain;
      const rail = Math.round(h * 0.6), base = h - 7;
      for (let x = 0; x < 32; x++) {
        const X = X0 + x;
        for (let y = 0; y < h; y++) {
          const Y = Y0 + y;
          let col;
          if (y < 6) col = y === 0 ? '#7a4d2e' : y < 2 ? '#5c3923' : y < 5 ? '#2e1c14' : '#0b0a0f';
          else if (y < rail) {
            const yy = y - 6;
            col = pp[0];
            if (sty.kind === 'stripe') {
              const sx = X % 16;
              if (sx < 2) col = pp[1]; else if (sx === 2 || sx === 15) col = pp[2];
              else if (sx === 8 && yy % 10 < 3 && (yy % 10 !== 1 || true)) col = (yy % 10 === 1) ? pp[3] : pp[1];
            } else if (sty.kind === 'damask') {
              const lx = X % 20, ly = yy % 26, dx = Math.abs(lx - 9.5), dy = Math.abs(ly - 12.5);
              const d = dx * 1.25 + dy * 0.75;
              if ((d < 8.5 && d > 6.6) || (d < 3.2 && d > 2) || (dx < 0.6 && dy < 9 && dy > 5)) col = pp[1];
              if (d < 1.2) col = pp[3];
              if (lx === 19 && H(X, yy >> 2, 2) < 0.4) col = pp[2];
            } else if (sty.kind === 'tile') {
              const lx = X % 10, ly = yy % 10;
              col = (lx === 0 || ly === 0) ? pp[2] : (H(X / 10 | 0, yy / 10 | 0, 4) < 0.15 ? pp[1] : pp[0]);
              if (lx === 1 || ly === 1) col = RH.mix(col, '#ffffff', 0.12);
              if (H(X / 10 | 0, yy / 10 | 0, 9) < 0.05 && lx > 2 && ly > 2 && H(X, yy, 2) < 0.3) col = pp[3];
            } else if (sty.kind === 'velvet') {
              const sx = X % 8;
              col = sx < 3 ? pp[0] : sx < 6 ? pp[1] : pp[2];
              if (H(X, yy >> 1, 6) < 0.1) col = pp[3];
            } else {
              const sx = X % 12;
              if (sx === 0) col = pp[2]; else if (sx === 6) col = pp[1];
              else if ((sx === 3 || sx === 9) && (yy % 8) === 4) col = pp[3];
            }
            // Altersflecken, Schmutz nach unten
            if (H(X >> 3, Y >> 3, 31 + tx) < 0.06) col = RH.mix(col, '#000000', 0.25);
            if (y > rail - 8 && H(X, Y, 7) < (y - rail + 8) / 20) col = RH.mix(col, '#000000', 0.3);
            if (sty.kind === 'pin') { const sx = X0 / 32; if (sx % 5 === 3) { const dx = x - 16, dy = y - 16; if (dx * dx * 0.5 + dy * dy < 120 && dx * dx * 0.5 + dy * dy > 90) col = RH.mix(col, '#6a5a3a', 0.35); } }
          } else if (y < rail + 4) col = y === rail ? '#9a663c' : y === rail + 1 ? '#7a4d2e' : y === rail + 2 ? '#43291b' : '#1e130e';
          else if (y >= base) col = y === base ? '#7a4d2e' : y === base + 1 ? '#5c3923' : y >= h - 2 ? '#0b0a0f' : '#2e1c14';
          else {
            // Täfelung mit Rahmenfüllung
            const lx = X % 32, ly = y - rail - 4, ph = base - rail - 4;
            col = wn[1];
            if (lx < 3 || lx > 28 || ly < 3 || ly > ph - 3) col = wn[1];
            else if (lx === 3 || ly === 3) col = wn[2];
            else if (lx === 28 || ly === ph - 3) col = wn[3];
            else col = H(X, Y >> 1, 3) < 0.18 ? wn[0] : (H(X >> 1, Y, 5) < 0.08 ? wn[3] : wn[1]);
            if (lx === 0) col = wn[2];
          }
          pb.set(X, Y, col);
        }
      }
    };
  }
  RH.makeWallHi = (k, sty) => {
    WALLS[k] = sty;
    RH.WALL_HI[k] = wallHi(sty);
    RH.WALL[k] = (pb, X0, Y0, h) => RH.WALL.panel(pb, X0, Y0, h, { paper: sty.paper.slice(0, 3) });
  };
  for (const k in WALLS) {
    RH.WALL_HI[k] = wallHi(WALLS[k]);
    RH.WALL[k] = (pb, X0, Y0, h) => RH.WALL.panel(pb, X0, Y0, h, { paper: WALLS[k].paper.slice(0, 3) });
  }

  /* ============================================================ Böden (x2) */
  RH.FLOOR.oparquet = RH.FLOOR.parquet;
  RH.FLOOR.otiles = RH.FLOOR.tiles || RH.FLOOR.parquet;
  RH.FLOOR.oboards = RH.FLOOR.wood;
  RH.FLOOR_HI.oparquet = function (pb, X0, Y0) {
    // Fischgrät: Stäbe 16x4, abwechselnd waagrecht und senkrecht
    const C = ['#43291b', '#5c3923', '#4e311f', '#6a4228', '#2e1c14'];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y;
      const bx = X >> 4, by = Y >> 4, horiz = ((bx + by) & 1) === 0;
      const lx = X & 15, ly = Y & 15;
      const strip = horiz ? ly >> 2 : lx >> 2, along = horiz ? lx : ly, across = horiz ? ly & 3 : lx & 3;
      const tone = H(bx * 4 + strip, by * 3 + (horiz ? 0 : 1), 5);
      let col = tone < 0.3 ? C[0] : tone < 0.6 ? C[2] : tone < 0.88 ? C[1] : C[3];
      if (across === 3) col = C[4];
      else if (across === 0 && H(X, Y, 9) < 0.5) col = RH.mix(col, '#7a4d2e', 0.35);
      else if (H(horiz ? X >> 2 : X, horiz ? Y : Y >> 2, 4) < 0.12) col = RH.mix(col, '#2e1c14', 0.45);
      if (along === 15) col = C[4];
      // Abnutzung und Glanz
      if (H(X >> 4, Y >> 4, 21) < 0.18 && H(X, Y, 22) < 0.3) col = RH.mix(col, '#9a663c', 0.18);
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.otiles = function (pb, X0, Y0) {
    // Eingang: schwarz-weiße Fliesen, abgetreten, mit Haarrissen
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, cx = X >> 4, cy = Y >> 4, lx = X & 15, ly = Y & 15;
      const dark = ((cx + cy) & 1) === 0;
      let col = dark ? '#1f1a22' : '#8a8274';
      if (!dark && H(X >> 1, Y >> 1, 3) < 0.25) col = '#7a7264';
      if (dark && H(X >> 1, Y >> 1, 4) < 0.2) col = '#2a2430';
      if (lx === 0 || ly === 0) col = '#121014';
      if (lx === 1 || ly === 1) col = dark ? '#2e2834' : '#a29a8a';
      const k = H(cx, cy, 8);
      if (k < 0.3 && Math.abs((lx + ly * (k < 0.15 ? 1 : -1) + 16) % 16 - 8) < 0.6 && H(X, Y, 9) < 0.7) col = dark ? '#3a3440' : '#5a5448';
      pb.set(X, Y, col);
    }
  };
  RH.FLOOR_HI.oboards = function (pb, X0, Y0) {
    // Dielen, 8 px breit, mit Nägeln und Maserung
    const C = ['#2e1c14', '#43291b', '#4e311f', '#5c3923', '#1e130e'];
    for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
      const X = X0 + x, Y = Y0 + y, row = Y >> 3, iy = Y & 7;
      const off = Math.floor(H(row, 0, 7) * 70), seg = Math.floor((X + off) / 70), sx = (X + off) % 70;
      const tone = H(seg, row, 3);
      let col = tone < 0.35 ? C[1] : tone < 0.8 ? C[2] : C[3];
      if (iy === 7) col = C[4];
      else if (sx === 0) col = C[4];
      else if ((sx === 3 || sx === 66) && (iy === 2 || iy === 5)) col = '#8a8a90';
      else if (H(X >> 3, Y, 11) < 0.12) col = RH.mix(col, C[0], 0.5);
      else if (iy === 0 && H(X, Y, 1) < 0.4) col = RH.mix(col, '#7a4d2e', 0.4);
      pb.set(X, Y, col);
    }
  };
  const STEP = { oparquet: 'wood', otiles: 'stone', oboards: 'wood' };
  RH.officeStep = STEP;

  /* =============================================================== Fenster */
  const neonOn = t => !(Math.sin(t * 0.9) > 0.93 || (Math.sin(t * 13.1) > 0.75 && Math.sin(t * 0.37) > 0.6));
  RH.neonOn = neonOn;
  A('hwin', {
    w: 28, h: 30, layer: 'wall', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      const dusk = o.night ? false : post(), s = o.seed || 1;
      // Rahmen
      R(c, 0, 0, 56, 60, '#1e130e'); R(c, 1, 1, 54, 2, '#7a4d2e'); R(c, 2, 3, 52, 50, '#43291b');
      const gx = 6, gy = 6, gw = 44, gh = 42;
      // Himmel
      for (let y = 0; y < gh; y++) {
        const k = y / gh;
        const col = dusk ? RH.mix(RH.mix('#2a2048', '#7a3a50', Math.min(1, k * 1.4)), '#d07a44', Math.max(0, k - 0.55) * 2.2) : RH.mix('#0c1020', '#1a2238', k);
        R(c, gx, gy + y, gw, 1, col);
      }
      if (dusk) { // erste Sterne, Abendrot-Streifen
        for (let i = 0; i < 4; i++) G.px(c, gx + 3 + Math.floor(H(i, s, 1) * 40), gy + 2 + Math.floor(H(i, s, 2) * 8), '#c8c0e0');
        glow(c, gx, gy + 26, gw, 2, '#f0a060', 0.35);
      }
      // Gegenüberliegende Häuser mit Dächern und Schornsteinen
      const roof = [26, 22, 24, 18, 20, 23, 21, 25];
      for (let i = 0; i < 8; i++) {
        const hx = gx + i * 6, hy = gy + roof[(i + s) % 8];
        R(c, hx, hy, 6, gh - (hy - gy), dusk ? '#241a24' : '#0a0c14');
        if (H(i, s, 4) < 0.4) R(c, hx + 2, hy - 4, 2, 4, dusk ? '#241a24' : '#0a0c14');
        // Fenster gegenüber
        for (let wy = hy + 3; wy < gy + gh - 3; wy += 6) {
          const on = H(i, wy, s) < (dusk ? 0.35 : 0.3);
          const fl = on && H(i, wy, 9) < 0.1 && Math.sin(t * 0.7 + i + wy) > 0.6;
          R(c, hx + 1, wy, 3, 3, on && !fl ? (H(i, wy, 7) < 0.5 ? '#d8a850' : '#c89040') : (dusk ? '#302430' : '#141826'));
        }
      }
      // Rauch über den Schornsteinen
      if (dusk) for (let i = 0; i < 3; i++) { const k = (t * 3 + i * 4) % 12; c.globalAlpha = 0.25 - k / 60; G.px(c, gx + 14 + Math.round(Math.sin(t * 0.5 + i) * 2), gy + 14 - Math.round(k), '#8a7a8a'); G.px(c, gx + 15 + Math.round(Math.sin(t * 0.5 + i) * 2), gy + 13 - Math.round(k), '#8a7a8a'); c.globalAlpha = 1; }
      // Leuchtschrift (nachts)
      if (!dusk && !o.noNeon) {
        const on = neonOn(t);
        R(c, gx + 29, gy + 1, 10, 41, '#160c10');
        const word = 'HOTEL';
        for (let i = 0; i < word.length; i++) F.draw(c, word[i], gx + 34, gy + 1 + i * 8, on ? '#ff5a5a' : '#4a1a1e', { align: 'center' });
        if (on) glow(c, gx + 25, gy, 18, 42, '#ff4040', 0.12);
      }
      // Sprossen
      R(c, gx + 21, gy, 2, gh, '#2e1c14'); R(c, gx, gy + 16, 21, 2, '#2e1c14'); G.hl(c, gx, gy + 18, 21, '#5c3923');
      // Regen / Kondens auf dem Glas
      if (!dusk) {
        for (let i = 0; i < 10; i++) {
          const rx = gx + Math.floor(H(i, 1, s) * gw), sp = 8 + H(i, 2, s) * 10;
          const ry = gy + ((t * sp + H(i, 3, s) * gh) % gh);
          G.vl(c, rx, ry, 3, '#8a9ac0'); G.px(c, rx, ry + 3, '#c0ccec');
        }
      } else {
        c.globalAlpha = 0.12; R(c, gx, gy + gh - 8, gw, 8, '#d8d0e0'); c.globalAlpha = 1;
      }
      // Spiegelung
      c.globalAlpha = 0.08; G.line(c, gx + 4, gy + 40, gx + 18, gy + 2, '#ffffff'); G.line(c, gx + 6, gy + 40, gx + 20, gy + 2, '#ffffff'); c.globalAlpha = 1;
      // Fensterbank
      R(c, 0, 50, 56, 4, '#7a4d2e'); G.hl(c, 0, 50, 56, '#9a663c'); R(c, 2, 54, 52, 2, '#2e1c14');
      // Vorhang links
      R(c, 0, 0, 7, 52, '#46161c'); for (let y = 2; y < 52; y += 1) { if (y % 7 < 2) G.px(c, 2 + (y % 3), y, '#682028'); } G.vl(c, 6, 0, 52, '#2a0e12'); G.vl(c, 1, 0, 50, '#682028');
      R(c, 0, 0, 56, 2, '#2e1c14');
      if (o.plant) { R(c, 40, 44, 8, 6, '#8a4a2a'); G.hl(c, 40, 44, 8, '#a85a32'); for (let i = 0; i < 5; i++) G.line(c, 44, 44, 40 + i * 2, 37 + (i % 2) * 2, '#3a5a2a'); }
    },
    light(o) {
      if (o.noNeon) return [{ x: 14, y: 22, r: 36, c: o.night ? [140, 150, 210] : [255, 160, 110], i: 0.18 }];
      if (post() && !o.night) return [{ x: 14, y: 22, r: 40, c: [255, 160, 110], i: 0.28 }];
      return neonOn(RH.world ? RH.world.t : 0) ? [{ x: 18, y: 16, r: 42, c: [255, 70, 70], i: 0.22 }] : [];
    }
  });

  /* ============================================================ Glühbirne */
  const bulbLevel = (t, s) => {
    const bad = Math.sin(t * 0.21 + s * 1.7) > 0.72;
    const k = Math.floor(t * 12);
    if (H(k, 9, s) < (bad ? 0.22 : 0.012)) return 0.25 + H(k, 3, s) * 0.3;
    return 0.92 + 0.08 * Math.sin(t * 9 + s);
  };
  A('hbulb', {
    w: 12, h: 46, layer: 'over', foot: null, anim: true, hires: true,
    draw(c, o, t) {
      const lv = bulbLevel(t, o.seed || 1), sw = Math.round(Math.sin(t * 0.8 + (o.seed || 1)) * 1.2);
      G.line(c, 12, 0, 12 + sw, 70, '#0b0a0f'); G.line(c, 13, 0, 13 + sw, 70, '#1f1a26');
      R(c, 9 + sw, 70, 8, 6, '#3a3036'); G.hl(c, 9 + sw, 70, 8, '#6a5a50'); R(c, 10 + sw, 76, 6, 2, '#5a4a40');
      // Schirm
      if (o.shade) { G.line(c, 4 + sw, 80, 9 + sw, 72, '#2a4a32'); G.line(c, 22 + sw, 80, 17 + sw, 72, '#2a4a32'); R(c, 4 + sw, 80, 19, 2, '#2a4a32'); for (let i = 5; i < 22; i++) G.vl(c, i + sw, 76 + Math.max(0, Math.abs(13 - i) < 4 ? -3 : 0), 4, '#36583f'); }
      const on = lv > 0.6;
      G.circle(c, 13 + sw, 83, 5, on ? '#ffe8b0' : '#7a6a48');
      G.circle(c, 13 + sw, 82, 3, on ? '#fff8e0' : '#8a7a58');
      G.px(c, 11 + sw, 80, on ? '#ffffff' : '#a89a70');
      if (on) { c.globalAlpha = 0.22 * lv; G.circle(c, 13 + sw, 83, 10, '#ffd890'); c.globalAlpha = 0.1 * lv; G.circle(c, 13 + sw, 83, 16, '#ffc070'); c.globalAlpha = 1; }
    },
    light(o) { const lv = bulbLevel(RH.world ? RH.world.t : 0, o.seed || 1); return [{ x: 6, y: 42, r: o.r || 86, c: [255, 186, 110], i: (o.i || 0.85) * lv }]; }
  });

  /* ================================================================ Türen */
  // Tür in der Rückwand (Milchglas, Messingschild); o.label, o.locked, o.ribbon
  A('hdoor', {
    w: 32, h: 34, layer: 'wall', foot: null, hires: true, key: o => 'hdoor' + (o.label || '') + (o.locked ? 1 : 0) + (o.ribbon ? 1 : 0) + (o.glass || ''),
    draw(c, o) {
      // Zarge
      R(c, 2, 6, 60, 62, '#1e130e'); R(c, 4, 6, 56, 62, '#5c3923'); G.vl(c, 4, 6, 62, '#7a4d2e'); G.vl(c, 59, 6, 62, '#2e1c14');
      R(c, 0, 4, 64, 4, '#7a4d2e'); G.hl(c, 0, 4, 64, '#9a663c'); G.hl(c, 0, 7, 64, '#2e1c14');
      // Türblatt
      R(c, 8, 9, 48, 59, '#43291b'); G.vl(c, 8, 9, 59, '#5c3923'); G.vl(c, 55, 9, 59, '#2e1c14');
      // Milchglas
      const gl = o.glass || '#5a6670';
      R(c, 12, 12, 40, 24, '#2e1c14'); R(c, 13, 13, 38, 22, gl);
      for (let y = 0; y < 22; y++) for (let x = 0; x < 38; x++) if (H(x, y, 5) < 0.18) G.px(c, 13 + x, 13 + y, RH.mix(gl, '#a0acb8', 0.3));
      c.globalAlpha = 0.25; G.line(c, 16, 33, 34, 14, '#d0d8e0'); G.line(c, 18, 33, 36, 14, '#d0d8e0'); c.globalAlpha = 1;
      if (o.label) for (let i = 0; i < o.label.length; i++) { const lx = 44 - i * 4; if (o.label[i] !== ' ') { G.vl(c, lx, 22, 4, '#2e343c'); G.px(c, lx + 1, 22, '#2e343c'); G.px(c, lx + 1, 25, '#2e343c'); } }
      // Füllungen unten
      for (const px of [12, 33]) { R(c, px, 40, 19, 24, '#2e1c14'); R(c, px + 1, 41, 17, 22, '#4e311f'); G.hl(c, px + 1, 41, 17, '#5c3923'); G.vl(c, px + 17, 41, 22, '#6a4228'); }
      // Klinke, Schloss
      R(c, 46, 37, 6, 2, '#d4ab48'); G.px(c, 46, 36, '#f0d27a'); R(c, 48, 40, 2, 3, '#7a5a1c');
      if (o.locked) R(c, 47, 44, 4, 1, '#0b0a0f');
      if (o.ribbon) { // Trauerflor
        for (let i = 0; i < 14; i++) { R(c, 38 + i, 10 + i, 4, 2, '#0b0a0f'); G.px(c, 39 + i, 10 + i, '#2a2433'); }
        G.circle(c, 40, 12, 3, '#15121b');
      }
      // Schild oben
      if (o.label) {
        const tw = F.measure(o.label) + 8, sx = Math.round(32 - tw / 2);
        R(c, sx, -4, tw, 10, '#7a5a1c'); R(c, sx + 1, -3, tw - 2, 8, '#d4ab48'); G.hl(c, sx + 1, -3, tw - 2, '#f0d27a');
        F.draw(c, o.label, 32, -4, '#2a1a08', { align: 'center' });
      }
      c.globalAlpha = 0.4; R(c, 8, 66, 48, 2, '#000'); c.globalAlpha = 1;
    }
  });
  // Tür in einer Seitenwand (perspektivisch); o.side 'left'|'right'
  A('hsidedoor', {
    w: 14, h: 46, foot: null, hires: true, layer: 'sorted', key: o => 'hsidedoor' + o.side + (o.label || ''),
    draw(c, o) {
      const L = o.side === 'left';
      c.save(); if (L) { c.translate(28, 0); c.scale(-1, 1); }
      // Zarge und Türblatt als schmales Trapez
      for (let y = 0; y < 82; y++) {
        const sk = Math.round(y * 0.1);
        R(c, 4 + 0, 8 + y - 0, 22, 1, '#1e130e');
        R(c, 6, 9 + y, 18, 1, y < 4 ? '#7a4d2e' : '#43291b');
        G.px(c, 6, 9 + y, '#5c3923'); G.px(c, 23, 9 + y, '#2e1c14');
        if (y > 6 && y < 34) R(c, 9, 9 + y, 12, 1, RH.mix('#5a6670', '#7a8690', H(0, y, 3) * 0.4));
        if (y === 6 || y === 34) R(c, 9, 9 + y, 12, 1, '#2e1c14');
        if (y > 40 && y < 78 && (y - 40) % 18 < 1) R(c, 9, 9 + y, 12, 1, '#2e1c14');
        void sk;
      }
      R(c, 8, 52, 3, 2, '#d4ab48');
      c.restore();
      if (o.label) {
        const tw = F.measure(o.label) + 6;
        const sx = L ? 2 : 26 - tw;
        R(c, sx, 0, tw, 8, '#7a5a1c'); R(c, sx + 1, 1, tw - 2, 6, '#d4ab48');
        F.draw(c, o.label, sx + tw / 2, 0, '#2a1a08', { align: 'center' });
      }
      c.globalAlpha = 0.35; R(c, 4, 90, 22, 2, '#000'); c.globalAlpha = 1;
    }
  });
  A('doormat', {
    w: 30, h: 14, layer: 'floor', foot: null, hires: true, key: () => 'doormat',
    draw(c) {
      R(c, 0, 0, 60, 28, '#2a1a10'); R(c, 2, 2, 56, 24, '#5a4026');
      for (let y = 2; y < 26; y++) for (let x = 2; x < 58; x++) if ((x + y) % 4 === 0) G.px(c, x, y, '#4a3420');
      R(c, 6, 6, 48, 16, '#6a4a2a'); G.frame(c, 6, 6, 48, 16, '#3a2414');
      F.draw(c, 'SALVE', 30, 10, '#2a1a10', { align: 'center' });
    }
  });

  /* ======================================================= Empfangstresen */
  A('counter', {
    w: 64, h: 30, foot: [0, 14, 64, 14], anim: true, hires: true,
    draw(c, o, t) {
      // Rückseite / Arbeitsfläche
      G.shadow(c, 64, 58, 62, 4, 0.4);
      R(c, 0, 14, 128, 14, '#2e1c14'); R(c, 2, 14, 124, 12, '#5c3923'); G.hl(c, 2, 14, 124, '#9a663c'); G.hl(c, 2, 25, 124, '#43291b');
      for (let x = 4; x < 124; x += 9) G.vl(c, x, 15, 10, '#4e311f');
      // Front mit Füllungen
      R(c, 0, 28, 128, 30, '#43291b'); G.hl(c, 0, 28, 128, '#7a4d2e'); G.hl(c, 0, 29, 128, '#2e1c14');
      for (let i = 0; i < 4; i++) { const px = 6 + i * 30; R(c, px, 33, 26, 18, '#2e1c14'); R(c, px + 1, 34, 24, 16, '#4e311f'); G.hl(c, px + 1, 34, 24, '#5c3923'); G.vl(c, px + 24, 34, 16, '#6a4228'); }
      R(c, 0, 54, 128, 4, '#7a5a1c'); G.hl(c, 0, 54, 128, '#d4ab48');
      // Schild EMPFANG
      R(c, 44, 37, 40, 9, '#0b0a0f'); F.draw(c, o.sign || 'EMPFANG', 64, 38, '#d4ab48', { align: 'center' });
      // Auf dem Tresen: Besucherbuch, Klingel, Lampe, Tee, Post
      R(c, 10, 10, 30, 12, '#e8e0cc'); G.vl(c, 25, 10, 12, '#a89a78'); for (let y = 12; y < 21; y += 2) { G.hl(c, 12, y, 11, '#8a8070'); G.hl(c, 27, y, 10 - (y % 4), '#8a8070'); }
      R(c, 9, 21, 32, 2, '#682028');
      G.ellipse(c, 52, 18, 5, 2, '#a8812e'); G.circle(c, 52, 15, 3, '#d4ab48'); G.px(c, 51, 14, '#f0d27a'); G.px(c, 52, 11, '#7a5a1c');
      // Tintenfass mit Feder
      R(c, 60, 15, 5, 5, '#15121b'); G.line(c, 63, 15, 68, 6, '#dfcda5');
      // Lampe (grüner Schirm)
      R(c, 92, 18, 10, 3, '#7a5a1c'); G.vl(c, 96, 6, 12, '#a8812e'); R(c, 88, 2, 18, 6, '#25402f'); G.hl(c, 88, 2, 18, '#4f7853'); G.hl(c, 89, 8, 16, '#f0d27a');
      // Teetasse mit Dampf
      G.ellipse(c, 112, 20, 5, 2, '#dfcda5'); R(c, 108, 14, 8, 6, '#f1e6c8'); G.hl(c, 108, 14, 8, '#c2ab83'); G.px(c, 117, 16, '#f1e6c8'); G.px(c, 117, 17, '#f1e6c8');
      for (let i = 0; i < 3; i++) { const k = (t * 5 + i * 4) % 12; c.globalAlpha = 0.4 - k / 30; G.px(c, 111 + Math.round(Math.sin(t * 2 + i) * 1.5), 12 - Math.round(k), '#e0e0e8'); c.globalAlpha = 1; }
      // Briefstapel
      R(c, 72, 16, 12, 6, '#c2ab83'); R(c, 73, 14, 12, 6, '#dfcda5'); G.hl(c, 75, 16, 7, '#8a8070');
    },
    light: () => [{ x: 48, y: 6, r: 42, c: [230, 210, 140], i: 0.45 }]
  });

  /* ============================================================== Möbel */
  // Kleiner runder Tisch mit zwei Stühlen; o.item 'cups'|'paper'|'cards'
  A('cafetable', {
    w: 34, h: 26, foot: [6, 14, 22, 10], hires: true, key: o => 'cafetable' + (o.item || ''),
    draw(c, o) {
      G.shadow(c, 34, 48, 22, 4, 0.4);
      const chair = (x, flip) => {
        // Wiener Kaffeehausstuhl
        R(c, x + 2, 20, 2, 30, '#1e130e'); R(c, x + 12, 20, 2, 30, '#1e130e');
        G.ring(c, x + 8, 22, 6, '#2e1c14'); G.ring(c, x + 8, 22, 5, '#43291b');
        R(c, x, 34, 16, 5, '#43291b'); G.hl(c, x, 34, 16, '#7a4d2e');
        R(c, x + 1, 39, 2, 12, '#2e1c14'); R(c, x + 13, 39, 2, 12, '#2e1c14');
        void flip;
      };
      chair(0); chair(52);
      // Tisch
      R(c, 32, 34, 4, 14, '#1e130e'); R(c, 26, 47, 16, 3, '#2e1c14');
      G.ellipse(c, 34, 30, 18, 7, '#2e1c14'); G.ellipse(c, 34, 29, 17, 6, '#5c3923'); G.ellipse(c, 34, 28, 15, 4, '#6a4228');
      G.hl(c, 22, 25, 20, '#9a663c');
      if (o.item === 'paper') {
        R(c, 24, 24, 18, 8, '#dfcda5'); G.hl(c, 25, 25, 16, '#2a2433'); G.hl(c, 25, 27, 10, '#8a8070'); G.hl(c, 25, 29, 14, '#8a8070'); R(c, 36, 27, 5, 4, '#6a6466');
        G.ellipse(c, 46, 29, 3, 1, '#f1e6c8'); R(c, 44, 25, 4, 4, '#f1e6c8');
      } else if (o.item === 'cards') {
        for (let i = 0; i < 5; i++) R(c, 22 + i * 4, 25 + (i % 2), 3, 5, i === 2 ? '#b4474a' : '#f1e6c8');
        R(c, 40, 24, 6, 4, '#7a5a1c');
      } else {
        G.ellipse(c, 28, 28, 3, 1, '#f1e6c8'); R(c, 26, 24, 4, 4, '#f1e6c8'); G.px(c, 30, 25, '#f1e6c8');
        G.ellipse(c, 40, 29, 3, 1, '#f1e6c8'); R(c, 38, 25, 4, 4, '#dfcda5');
        R(c, 33, 26, 3, 3, '#8a7a5a');
      }
    }
  });
  A('hbench', {
    w: 44, h: 22, foot: [0, 12, 44, 10], hires: true, key: () => 'hbench',
    draw(c) {
      G.shadow(c, 44, 42, 42, 3, 0.4);
      // Lehne
      R(c, 2, 2, 84, 4, '#43291b'); G.hl(c, 2, 2, 84, '#7a4d2e'); R(c, 2, 10, 84, 3, '#43291b'); G.hl(c, 2, 10, 84, '#6a4228');
      for (let x = 6; x < 84; x += 12) R(c, x, 6, 3, 4, '#2e1c14');
      R(c, 0, 2, 4, 26, '#2e1c14'); R(c, 84, 2, 4, 26, '#2e1c14');
      // Sitz
      R(c, 0, 22, 88, 8, '#5c3923'); G.hl(c, 0, 22, 88, '#9a663c'); G.hl(c, 0, 26, 88, '#43291b'); G.hl(c, 0, 29, 88, '#2e1c14');
      R(c, 4, 30, 4, 12, '#1e130e'); R(c, 80, 30, 4, 12, '#1e130e'); R(c, 42, 30, 4, 10, '#1e130e');
      // Hut und Zeitung auf der Bank
      R(c, 62, 18, 14, 4, '#dfcda5'); G.hl(c, 63, 19, 12, '#8a8070');
    }
  });
  A('cupshelf', {
    w: 32, h: 18, layer: 'wall', foot: null, hires: true, key: () => 'cupshelf',
    draw(c) {
      R(c, 0, 14, 64, 4, '#5c3923'); G.hl(c, 0, 14, 64, '#9a663c'); R(c, 0, 30, 64, 4, '#5c3923'); G.hl(c, 0, 30, 64, '#9a663c');
      for (const x of [4, 58]) { G.line(c, x, 18, x + 2, 24, '#2e1c14'); G.line(c, x, 34, x + 2, 40, '#2e1c14'); }
      // Tassen, Dosen, Kanne
      for (let i = 0; i < 5; i++) { R(c, 4 + i * 8, 8, 6, 6, '#e8e0cc'); G.hl(c, 4 + i * 8, 8, 6, '#c2ab83'); G.px(c, 10 + i * 8, 10, '#e8e0cc'); }
      R(c, 46, 4, 8, 10, '#682028'); G.hl(c, 46, 4, 8, '#8e2f36'); R(c, 47, 7, 6, 2, '#d4ab48');
      R(c, 56, 6, 6, 8, '#25402f'); G.hl(c, 56, 6, 6, '#4f7853');
      R(c, 6, 22, 10, 8, '#a8a4a0'); R(c, 16, 24, 2, 3, '#a8a4a0'); G.hl(c, 6, 22, 10, '#c8c4c0'); R(c, 9, 20, 4, 2, '#88847e');
      R(c, 24, 24, 7, 6, '#7a5a1c'); R(c, 33, 23, 7, 7, '#46161c'); F.draw(c, 'TEE', 36, 24, '#d4ab48', { align: 'center' });
      R(c, 44, 22, 14, 8, '#dfcda5'); G.hl(c, 45, 24, 12, '#8a8070');
    }
  });
  // Stadtplan von Berlin an Brandts Wand
  A('citymap', {
    w: 40, h: 28, layer: 'wall', foot: null, hires: true, key: () => 'citymap',
    draw(c) {
      R(c, 0, 0, 80, 56, '#a89a78'); R(c, 2, 2, 76, 52, '#d8cca8');
      for (let y = 2; y < 54; y++) for (let x = 2; x < 78; x++) {
        if (H(x >> 2, y >> 2, 3) < 0.25) G.px(c, x, y, '#c8bc98');
        if ((x + Math.round(Math.sin(y * 0.3) * 3)) % 9 === 0 && H(x, y, 1) < 0.7) G.px(c, x, y, '#b8ac88');
        if ((y + Math.round(Math.sin(x * 0.2) * 2)) % 8 === 0 && H(x, y, 2) < 0.7) G.px(c, x, y, '#b8ac88');
      }
      // Spree
      for (let x = 2; x < 78; x++) { const y = 30 + Math.round(Math.sin(x * 0.09) * 6 + Math.sin(x * 0.23) * 2); R(c, x, y, 1, 3, '#6a82b8'); }
      // Nadeln mit Fäden
      const pins = [[14, 14], [24, 40], [40, 20], [56, 12], [62, 38], [34, 46]];
      for (const [x, y] of pins) G.line(c, x, y, 40, 30, '#8e2f36');
      for (const [x, y] of pins) { G.circle(c, x, y, 2, '#b4474a'); G.px(c, x - 1, y - 1, '#f0a0a0'); }
      G.circle(c, 40, 30, 2, '#15121b');
      F.draw(c, 'BERLIN', 40, 3, '#43291b', { align: 'center' });
      c.globalAlpha = 0.2; R(c, 2, 2, 76, 6, '#000'); c.globalAlpha = 1;
    }
  });
  // Voss' Schreibtisch; o.state: letter|open|A..E
  A('vdesk', {
    w: 58, h: 34, foot: [2, 16, 54, 16], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 58, 64, 56, 4, 0.45);
      // Platte
      R(c, 0, 16, 116, 18, '#1e130e'); R(c, 2, 16, 112, 16, '#43291b'); G.hl(c, 2, 16, 112, '#7a4d2e'); G.hl(c, 2, 31, 112, '#2e1c14');
      R(c, 26, 18, 58, 12, '#25402f'); G.frame(c, 26, 18, 58, 12, '#1a2b22'); G.hl(c, 27, 19, 56, '#36583f');
      // Front mit Schubladen
      R(c, 2, 34, 112, 28, '#2e1c14');
      for (const [x, w] of [[6, 30], [80, 30]]) {
        for (let k = 0; k < 3; k++) { R(c, x, 36 + k * 8, w, 7, '#43291b'); G.hl(c, x, 36 + k * 8, w, '#5c3923'); R(c, x + w / 2 - 2, 39 + k * 8, 4, 1, '#d4ab48'); }
      }
      R(c, 40, 36, 36, 6, '#43291b'); G.hl(c, 40, 36, 36, '#5c3923'); R(c, 56, 38, 4, 1, '#d4ab48');
      R(c, 2, 60, 6, 4, '#1e130e'); R(c, 108, 60, 6, 4, '#1e130e');
      // Bankierslampe
      R(c, 8, 18, 14, 3, '#7a5a1c'); G.vl(c, 14, 8, 10, '#a8812e'); R(c, 4, 2, 22, 7, '#1a4a32'); G.hl(c, 4, 2, 22, '#4f9a6a'); G.hl(c, 5, 9, 20, '#fff0b0');
      // Schreibmaschine
      R(c, 88, 10, 22, 12, '#15121b'); R(c, 90, 6, 18, 5, '#2a2433'); G.hl(c, 88, 10, 22, '#3d3d4b');
      for (let i = 0; i < 4; i++) G.hl(c, 90, 13 + i * 2, 18, i % 2 ? '#555565' : '#2b2b36');
      R(c, 92, 2, 14, 5, '#f1e6c8');
      // Kaffeetasse, Aschenbecher mit Rauch
      G.ellipse(c, 76, 24, 4, 2, '#dfcda5'); R(c, 73, 18, 6, 6, '#f1e6c8'); R(c, 74, 19, 4, 1, '#3a2414');
      G.ellipse(c, 34, 26, 5, 2, '#3d3d4b'); G.hl(c, 32, 25, 4, '#c8c8d0');
      for (let i = 0; i < 3; i++) { const k = (t * 4 + i * 3) % 10; c.globalAlpha = 0.35 - k / 30; G.px(c, 35 + Math.round(Math.sin(t * 1.4 + i) * 2), 24 - Math.round(k), '#c8c8d0'); c.globalAlpha = 1; }
      // Aktenstapel
      R(c, 2, 20, 10, 10, '#c2ab83'); R(c, 3, 18, 10, 10, '#dfcda5'); G.hl(c, 4, 20, 8, '#8e2f36');
      // Zustand
      const st = o.state;
      if (st === 'letter') { R(c, 44, 20, 20, 12, '#e8e0cc'); G.line(c, 44, 20, 54, 26, '#a8a08c'); G.line(c, 63, 20, 54, 26, '#a8a08c'); G.circle(c, 54, 26, 2, '#8e2f36'); }
      else if (st === 'open') { R(c, 42, 19, 22, 13, '#f1e6c8'); for (let y = 21; y < 31; y += 2) G.hl(c, 44, y, 16 - (y % 3) * 2, '#5a5446'); }
      else if (st === 'A') { R(c, 44, 20, 18, 11, '#f1e6c8'); R(c, 46, 21, 6, 2, '#8e2f36'); G.hl(c, 46, 25, 12, '#5a5446'); G.hl(c, 46, 27, 10, '#5a5446'); }
      else if (st === 'B') { R(c, 86, 22, 18, 8, '#f1e6c8'); G.hl(c, 88, 24, 12, '#5a5446'); R(c, 98, 27, 4, 2, '#b4474a'); }
      else if (st === 'C') { for (let i = 0; i < 4; i++) R(c, 42 + i * 3, 20 + i, 14, 9, i % 2 ? '#f1e6c8' : '#e8d8c8'); G.circle(c, 56, 26, 2, '#d4ab48'); }
      else if (st === 'D') { R(c, 48, 21, 10, 8, '#2a0e12'); G.hl(c, 48, 21, 10, '#46161c'); G.ring(c, 53, 25, 2, '#f0d27a'); }
      else if (st === 'E') { G.line(c, 46, 27, 58, 22, '#2a2433'); G.line(c, 46, 28, 58, 23, '#555565'); G.px(c, 45, 27, '#d4ab48'); }
    },
    light: () => [{ x: 7, y: 6, r: 48, c: [240, 220, 150], i: 0.5 }]
  });
  // Archivregal mit Aktenordnern
  A('archshelf', {
    w: 30, h: 46, foot: [0, 36, 30, 10], hires: true, key: o => 'archshelf' + (o.seed || 0),
    draw(c, o) {
      const s = o.seed || 1;
      G.shadow(c, 30, 90, 30, 3, 0.4);
      R(c, 0, 0, 60, 92, '#1e130e'); R(c, 2, 2, 56, 88, '#43291b');
      for (let r = 0; r < 4; r++) {
        const y = 4 + r * 21;
        R(c, 4, y, 52, 18, '#1e130e');
        let x = 5;
        while (x < 52) {
          const bw = 4 + Math.floor(H(x, r, s) * 3);
          if (H(x, r + 7, s) < 0.1) { x += bw; continue; }
          const col = ['#3a4a5a', '#5a3a2a', '#4a4a3a', '#6a5a3a', '#2a3a2a', '#5a2a2a', '#3a3a4a'][Math.floor(H(x, r + 3, s) * 7)];
          const lean = H(x, r + 9, s) < 0.08;
          R(c, x, y + 1 + (lean ? 2 : 0), Math.min(bw, 56 - x), 17 - (lean ? 2 : 0), col);
          G.vl(c, x, y + 1, 17, RH.mix(col, '#ffffff', 0.15));
          R(c, x + 1, y + 6, Math.max(1, bw - 2), 4, '#d8d0b8'); G.ring(c, x + Math.floor(bw / 2), y + 13, 1, '#1e130e');
          x += bw + (H(x, r + 11, s) < 0.25 ? 1 : 0);
        }
        R(c, 2, y + 18, 56, 3, '#5c3923'); G.hl(c, 2, y + 18, 56, '#7a4d2e');
      }
      // lose Blätter oben
      R(c, 6, -2, 20, 4, '#dfcda5'); R(c, 30, -1, 16, 3, '#c2ab83');
    }
  });

  /* ============================================================ Figuren */
  const SK = '#dcb092', SKS = '#a87a60', SKD = '#8a5a44';
  // Sitzende Figuren in doppelter Auflösung (32x60). v: '' | 'bandage'
  function head(c, x, y, hair, opt) {
    R(c, x + 1, y + 2, 12, 14, SK); R(c, x, y + 5, 1, 6, SK); R(c, x + 13, y + 5, 1, 6, SK);
    G.vl(c, x + 12, y + 3, 12, SKS); G.hl(c, x + 2, y + 15, 10, SKS);
    G.px(c, x + 4, y + 9, '#121014'); G.px(c, x + 9, y + 9, '#121014'); G.px(c, x + 4, y + 8, '#ffffff'); G.hl(c, x + 3, y + 7, 3, hair[1]); G.hl(c, x + 8, y + 7, 3, hair[1]);
    G.hl(c, x + 6, y + 12, 2, SKD); G.px(c, x + 7, y + 10, SKS);
    if (opt && opt.glasses) { G.ring(c, x + 4, y + 9, 2, '#a8812e'); G.ring(c, x + 9, y + 9, 2, '#a8812e'); G.hl(c, x + 6, y + 9, 1, '#a8812e'); }
    if (opt && opt.lips) G.hl(c, x + 5, y + 13, 4, '#8e2f36');
  }
  function figGreta(c, t) {
    const br = Math.sin(t * 1.7) > 0.55 ? 1 : 0;
    // Sessel (grün) hinter ihr
    R(c, 0, 14, 32, 40, '#1a2b22'); G.hl(c, 0, 14, 32, '#36583f'); R(c, 0, 14, 4, 40, '#25402f'); R(c, 28, 14, 4, 40, '#25402f');
    for (let y = 18; y < 50; y += 6) G.px(c, 16, y, '#36583f');
    // Körper: graues Kleid, Strickjacke
    R(c, 6, 30 + br, 20, 26 - br, '#3d3d4b'); R(c, 6, 30 + br, 5, 24, '#4a4038'); R(c, 21, 30 + br, 5, 24, '#4a4038');
    R(c, 13, 30 + br, 6, 4, '#e8e4dc'); G.px(c, 16, 35 + br, '#d4ab48');
    // Arme, Tasse
    R(c, 4, 34 + br, 4, 14, '#4a4038'); R(c, 24, 34 + br, 4, 10, '#4a4038');
    R(c, 20, 42 + br, 6, 4, SK); R(c, 20, 39 + br, 7, 4, '#f1e6c8'); G.hl(c, 20, 39 + br, 7, '#c2ab83');
    for (let i = 0; i < 2; i++) { const k = (t * 3 + i * 2.5) % 6; c.globalAlpha = 0.4 - k / 16; G.px(c, 23 + i + Math.round(Math.sin(t * 2 + i)), 37 + br - Math.round(k), '#e0e0e8'); c.globalAlpha = 1; }
    // Kopf
    head(c, 9, 12 + br, ['#a8a4a0', '#88847e'], { glasses: true });
    R(c, 9, 11 + br, 14, 5, '#a8a4a0'); R(c, 8, 13 + br, 2, 6, '#a8a4a0'); R(c, 22, 13 + br, 2, 6, '#a8a4a0');
    G.circle(c, 16, 9 + br, 4, '#a8a4a0'); G.px(c, 15, 8 + br, '#c8c4c0'); G.hl(c, 12, 12 + br, 8, '#c8c4c0');
    G.px(c, 16, 27 + br, SKS);
    // Schultertuch
    R(c, 6, 29 + br, 20, 3, '#682028'); G.line(c, 7, 31 + br, 12, 38 + br, '#682028'); G.line(c, 25, 31 + br, 20, 38 + br, '#682028');
  }
  function figRuth(c, t) {
    const br = Math.sin(t * 1.5 + 2) > 0.55 ? 1 : 0;
    // Beine übereinandergeschlagen
    R(c, 8, 46, 14, 5, '#8a7a5a'); R(c, 18, 46, 4, 10, '#b89a80'); R(c, 10, 50, 4, 8, '#b89a80');
    R(c, 17, 56, 7, 3, '#121014'); R(c, 8, 58, 6, 2, '#121014');
    // Trenchcoat
    R(c, 6, 26 + br, 20, 22 - br, '#8a7a5a'); G.vl(c, 6, 26 + br, 22, '#a8966c'); G.vl(c, 16, 30 + br, 16, '#5c5040'); R(c, 6, 38, 20, 2, '#5c5040'); G.px(c, 16, 38, '#d4ab48');
    R(c, 11, 26 + br, 10, 4, '#6a5a40'); R(c, 13, 26 + br, 6, 3, '#e8e4dc');
    // Arme: rechte Hand mit Zigarette am Mund
    R(c, 3, 28 + br, 4, 16, '#8a7a5a'); R(c, 25, 24 + br, 4, 10, '#8a7a5a'); R(c, 24, 20 + br, 4, 5, SK);
    G.hl(c, 25, 19 + br, 5, '#e8e4dc'); G.px(c, 30, 19 + br, Math.sin(t * 3) > 0 ? '#ff6a2a' : '#c8401a');
    for (let i = 0; i < 4; i++) { const k = (t * 4 + i * 3) % 12; c.globalAlpha = 0.4 - k / 32; G.px(c, 30 + Math.round(Math.sin(t * 1.5 + i) * 2), 18 + br - Math.round(k), '#c8c8d0'); G.px(c, 31 + Math.round(Math.sin(t * 1.3 + i) * 2), 17 + br - Math.round(k), '#c8c8d0'); c.globalAlpha = 1; }
    // Kopf mit Bubikopf und Glockenhut
    head(c, 9, 8 + br, ['#1e1a18', '#121014'], { lips: true });
    R(c, 8, 12 + br, 2, 10, '#1e1a18'); R(c, 22, 12 + br, 2, 10, '#1e1a18');
    R(c, 8, 4 + br, 16, 8, '#5a1e24'); G.hl(c, 6, 11 + br, 20, '#46161c'); G.hl(c, 8, 9 + br, 16, '#2a0e12'); G.hl(c, 9, 5 + br, 12, '#682028');
  }
  function figBrandt(c, t, v) {
    const br = Math.sin(t * 1.7 + 1) > 0.55 ? 1 : 0;
    const typing = Math.sin(t * 0.4) > -0.3;
    // Stuhllehne
    R(c, 4, 26, 24, 4, '#2e1c14'); R(c, 4, 26, 3, 26, '#2e1c14'); R(c, 25, 26, 3, 26, '#2e1c14');
    // Hemd, Weste, Krawatte
    R(c, 7, 30 + br, 18, 22 - br, '#3a3a46'); G.vl(c, 7, 30 + br, 20, '#4a4a58');
    R(c, 13, 30 + br, 6, 8, '#d8d4c8'); G.vl(c, 16, 31 + br, 7, '#6a1e24'); G.px(c, 16, 38 + br, '#6a1e24');
    // Ärmel hochgekrempelt, Hände auf der Tastatur
    const hy = typing ? (Math.floor(t * 9) % 2) : 0;
    R(c, 3, 32 + br, 5, 12, '#d8d4c8'); R(c, 24, 32 + br, 5, 12, '#d8d4c8');
    R(c, 4, 44 + hy, 4, 4, SK); R(c, 24, 44 + (1 - hy) * (typing ? 1 : 0), 4, 4, SK);
    // Kopf: gescheiteltes braunes Haar
    head(c, 9, 12 + br, ['#5a3a20', '#3a2410'], {});
    R(c, 9, 10 + br, 14, 5, '#5a3a20'); R(c, 8, 12 + br, 2, 5, '#5a3a20'); G.hl(c, 12, 10 + br, 6, '#7a5a30'); G.px(c, 13, 11 + br, '#3a2410');
    if (v === 'bandage') { R(c, 9, 12 + br, 8, 15, '#e8e4dc'); G.hl(c, 9, 16 + br, 8, '#bfb8a8'); G.hl(c, 9, 21 + br, 8, '#bfb8a8'); R(c, 9, 10 + br, 14, 3, '#e8e4dc'); }
  }
  A('npc2', {
    w: 16, h: 30, foot: [3, 24, 10, 6], anim: true, hires: true,
    draw(c, o, t) {
      G.shadow(c, 16, 58, 12, 3, 0.4);
      if (o.who === 'greta') figGreta(c, t);
      else if (o.who === 'ruth') figRuth(c, t);
      else figBrandt(c, t, o.v);
    }
  });
})();
