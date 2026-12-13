/* =========================================================================
   RABENHORST – Zusatzobjekte für den Kriminalfall: Leichen, Blutspuren,
   offener Sarkophag, Gestalt, Sprachrohr, Knochen
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U;
  const def = RH.artDef;
  const BL = ['#3a0c10', '#521218', '#6e1a20'];

  // Blutlache (Bodenebene)
  def('bloodpool', {
    layer: 'floor', foot: null, size: o => [o.bw || 24, o.bh || 12],
    key: o => 'bpool' + (o.bw || 24) + 'x' + (o.bh || 12) + (o.seed || 0),
    draw(c, o) {
      const w = o.bw || 24, h = o.bh || 12, seed = o.seed || 1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const dx = (x - w / 2) / (w / 2), dy = (y - h / 2) / (h / 2);
        const d = dx * dx + dy * dy + (U.hash(x >> 1, y >> 1, seed) - 0.5) * 0.5;
        if (d < 0.75) G.px(c, x, y, d < 0.3 ? BL[0] : BL[1]);
      }
      G.px(c, Math.round(w * 0.35), Math.round(h * 0.35), '#8a3038');
      G.px(c, Math.round(w * 0.38), Math.round(h * 0.35), '#8a3038');
    }
  });
  // einzelne Tropfen (Spur)
  def('blooddrops', {
    w: 16, h: 16, layer: 'floor', foot: null, key: o => 'bdrop' + (o.seed || 0),
    draw(c, o) {
      const seed = o.seed || 1;
      for (let i = 0; i < 4; i++) {
        const x = 2 + Math.floor(U.hash(i, 1, seed) * 12), y = 2 + Math.floor(U.hash(i, 2, seed) * 12);
        G.rect(c, x, y, 2, 1, BL[1]); G.px(c, x, y + 1, BL[0]);
        if (U.hash(i, 3, seed) < 0.4) G.px(c, x + 2, y, BL[0]);
      }
    }
  });

  // Kessler, zusammengesunken auf seinem Stuhl am Kopfende (Blick nach Westen)
  def('corpse_chair', {
    w: 26, h: 32, foot: [4, 22, 18, 10],
    key: o => 'corpse_chair' + (o.turned ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 13, 30, 11, 3, 0.45);
      // Blutlache unter dem Stuhl
      G.ellipse(c, 10, 29, 9, 3, BL[0]); G.ellipse(c, 8, 29, 5, 2, BL[1]);
      // Stuhl (hohe Lehne rechts)
      G.rect(c, 19, 4, 4, 26, P.w1); G.vl(c, 19, 4, 26, P.w3);
      G.rect(c, 8, 19, 14, 3, P.w2); G.hl(c, 8, 19, 14, P.w4);
      G.vl(c, 9, 22, 8, P.w0); G.vl(c, 20, 22, 8, P.w0);
      // Beine (dunkle Hose) nach links
      G.rect(c, 4, 18, 10, 3, P.k2); G.rect(c, 3, 21, 3, 8, P.k2); G.rect(c, 1, 28, 5, 2, P.k0);
      // Oberkörper nach vorn gesunken
      G.rect(c, 10, 9, 9, 11, P.k3); G.vl(c, 10, 9, 11, P.s1);
      G.rect(c, 8, 7, 7, 6, P.k3);
      // weißes Hemd, dunkler Fleck
      G.rect(c, 9, 12, 3, 5, P.p3); G.rect(c, 9, 13, 3, 3, BL[2]); G.px(c, 10, 14, BL[0]);
      // Kopf nach vorn auf die Brust gesunken, weißes Haar – oder zur Tür gedreht, mit offenen Augen
      if (o.turned) {
        G.rect(c, 5, 4, 7, 7, '#c8a890'); G.rect(c, 5, 3, 7, 2, '#d8d8d8');
        G.px(c, 6, 6, '#f0f0f0'); G.px(c, 9, 6, '#f0f0f0'); G.px(c, 7, 6, P.k0); G.px(c, 10, 6, P.k0);
        G.hl(c, 6, 9, 5, BL[1]); G.vl(c, 8, 10, 3, BL[2]);
      } else {
        G.rect(c, 4, 6, 6, 6, '#c8a890'); G.rect(c, 4, 5, 6, 2, '#d8d8d8'); G.px(c, 9, 7, '#d8d8d8');
        G.px(c, 5, 9, P.k1); G.hl(c, 4, 11, 4, BL[1]);
      }
      // herabhängender Arm
      G.rect(c, 11, 18, 3, 7, P.k3); G.rect(c, 11, 25, 3, 2, '#c8a890');
      // Tropfen
      G.px(c, 12, 27, BL[1]); G.px(c, 7, 24, BL[1]);
    }
  });

  // Offener Sarkophag mit verhülltem Leichnam
  def('sarc_open', {
    w: 40, h: 28, foot: [0, 8, 34, 20],
    key: () => 'sarc_open',
    draw(c) {
      G.shadow(c, 18, 26, 18, 3, 0.5);
      // Trog
      G.rect(c, 0, 8, 34, 18, P.s2); G.rect(c, 1, 9, 32, 16, P.s3); G.hl(c, 1, 9, 32, P.s4);
      G.rect(c, 3, 11, 28, 10, P.k0);
      // Leichentuch
      G.rect(c, 5, 12, 24, 8, '#8a8678'); G.hl(c, 5, 12, 24, '#a8a494');
      for (let x = 8; x < 28; x += 5) G.vl(c, x, 13, 6, '#6e6a5e');
      // Gesicht, eingefallen
      G.rect(c, 26, 12, 5, 6, '#a89c84'); G.px(c, 27, 14, P.k1); G.px(c, 29, 14, P.k1); G.hl(c, 27, 16, 3, '#6e6250');
      // gekreuzte Hände
      G.rect(c, 15, 13, 4, 3, '#b0a48c'); G.px(c, 16, 14, '#8a7e68');
      // Fliegen
      G.px(c, 20, 10, P.k1); G.px(c, 23, 9, P.k1);
      // Deckel schräg danebengeschoben
      G.rect(c, 26, 18, 14, 9, P.s3); G.hl(c, 26, 18, 14, P.s5); G.vl(c, 39, 18, 9, P.s1);
      G.line(c, 28, 21, 37, 21, P.s2);
    }
  });

  // Verhüllte Gestalt (Clara)
  def('figure', {
    w: 16, h: 32, foot: null, layer: 'sorted', anim: true,
    draw(c, o, t) {
      const sway = Math.round(Math.sin(t * 1.3) * 0.6);
      G.shadow(c, 8, 31, 6, 2, 0.5);
      // Mantel
      for (let y = 10; y < 31; y++) { const w = 5 + Math.floor((y - 10) / 5); G.rect(c, 8 - w + sway * (y < 20 ? 1 : 0), y, w * 2, 1, y % 7 === 0 ? '#1a1820' : '#22202a'); }
      // Kapuze
      G.rect(c, 3 + sway, 1, 10, 11, '#1a1820'); G.rect(c, 4 + sway, 0, 8, 2, '#1a1820');
      // Gesicht: halb vernarbt
      G.rect(c, 5 + sway, 4, 6, 7, '#d8c4b0'); G.rect(c, 8 + sway, 4, 3, 7, '#9a6a5a');
      G.px(c, 6 + sway, 6, P.k0); G.px(c, 9 + sway, 6, '#3a1418');
      G.hl(c, 6 + sway, 9, 3, '#6a4a44');
      // Hände mit Sturmlaterne
      G.rect(c, 3, 20, 2, 3, '#d8c4b0');
      G.vl(c, 2, 22, 2, '#3a3a40'); G.rect(c, 0, 24, 5, 6, '#3a3a40'); G.rect(c, 1, 25, 3, 4, Math.sin(t * 13) > 0 ? '#ffc060' : '#ff9a30'); G.hl(c, 0, 30, 5, '#2a2a30');
      // Messinglicht der Siegel? schwacher Glanz
      G.px(c, 12, 22, P.y3);
    },
    light: () => [{ x: 8, y: 10, r: 56, c: [230, 170, 110], i: 0.85, flick: 1 }]
  });

  // Sprachrohr in der Wand
  def('speaktube', {
    w: 10, h: 16, layer: 'wall', foot: null, key: () => 'speaktube',
    draw(c) {
      G.vl(c, 4, 0, 10, P.y0); G.vl(c, 5, 0, 10, P.y2);
      G.rect(c, 1, 9, 8, 6, P.y1); G.rect(c, 2, 10, 6, 4, P.k0); G.hl(c, 1, 9, 8, P.y3);
      G.px(c, 4, 15, P.y0);
    }
  });

  // Knochenhaufen
  def('bones', {
    w: 18, h: 10, foot: null, layer: 'floor', key: o => 'bones' + (o.seed || 0),
    draw(c, o) {
      const s = o.seed || 1;
      for (let i = 0; i < 6; i++) {
        const x = 1 + Math.floor(U.hash(i, 1, s) * 12), y = 2 + Math.floor(U.hash(i, 2, s) * 6);
        G.hl(c, x, y, 4 + Math.floor(U.hash(i, 3, s) * 3), '#cfc6aa'); G.px(c, x, y - 1, '#e0d8c0');
      }
      G.circle(c, 13, 4, 2, '#d8d0b8'); G.px(c, 12, 4, P.k0); G.px(c, 14, 4, P.k0);
    }
  });

  // Matratze (Claras Versteck)
  def('mattress', {
    w: 36, h: 16, foot: [0, 6, 36, 10], key: () => 'mattress',
    draw(c) {
      G.shadow(c, 18, 15, 18, 2, 0.4);
      G.rect(c, 0, 5, 36, 10, '#5a5446'); G.hl(c, 0, 5, 36, '#7a7462'); G.rect(c, 1, 13, 34, 2, '#3a3428');
      for (let x = 4; x < 34; x += 6) G.px(c, x, 9, '#3a3428');
      G.rect(c, 2, 6, 9, 6, '#8a8676'); G.hl(c, 2, 6, 9, '#a8a492');
      G.rect(c, 14, 7, 20, 7, '#4a3a4a'); G.hl(c, 14, 7, 20, '#6a5a6a');
      G.rect(c, 26, 3, 6, 4, '#d8d0b8'); G.hl(c, 27, 4, 4, '#4a4a4a');
    }
  });
  // Kohlenrutsche mit Luke (Wand)
  def('chute', {
    w: 28, h: 34, layer: 'wall', foot: null, key: o => 'chute' + (o.open ? 1 : 0),
    draw(c, o) {
      G.rect(c, 2, 0, 24, 8, o.open ? '#5a6472' : '#2a2420'); G.frame(c, 2, 0, 24, 8, '#4a3a2a');
      if (!o.open) { G.hl(c, 4, 4, 20, '#6a4a2a'); G.rect(c, 12, 2, 4, 4, '#7a3a20'); }
      for (let y = 8; y < 34; y++) { const w = 18 + Math.round((y - 8) * 0.3); G.rect(c, 14 - w / 2, y, w, 1, y % 4 ? '#3a3028' : '#2a221c'); }
      for (let i = 0; i < 14; i++) G.px(c, 6 + (i * 7) % 18, 24 + (i * 5) % 10, '#121014');
      G.vl(c, 4, 8, 26, '#5a4a3a'); G.vl(c, 23, 8, 26, '#5a4a3a');
    }
  });
  // Angreifer: dunkle Silhouette auf Basis der Spielerfigur, mit Messer
  const atk = {};
  RH.attackerFrame = function (dir, frame) {
    const k = dir + '_' + frame;
    if (atk[k]) return atk[k];
    const c = U.makeCanvas(16, 25), x = c.x;
    x.drawImage(RH.playerFrame(dir, frame), 0, 0);
    x.globalCompositeOperation = 'source-atop';
    x.fillStyle = 'rgba(14,12,18,0.82)'; x.fillRect(0, 0, 16, 25);
    x.globalCompositeOperation = 'source-over';
    if (dir !== 3) { G.px(x, dir === 1 ? 5 : dir === 2 ? 10 : 6, 7, '#8a2a2a'); if (dir === 0) G.px(x, 9, 7, '#8a2a2a'); }
    const kx = dir === 1 ? 1 : 14;
    G.vl(x, kx, 13, 5, '#c8ccd8'); G.px(x, kx, 18, '#3a3a40');
    atk[k] = c;
    return c;
  };
  // liegende Leiche (Seitenansicht im Turm)
  RH.drawFallen = function (c, x, y) {
    G.ellipse(c, x + 2, y - 1, 13, 2, '#3a0c10');
    G.rect(c, x - 10, y - 4, 18, 4, '#1a1820'); G.rect(c, x + 8, y - 5, 5, 4, '#9a7a6a'); G.px(c, x + 12, y - 3, '#3a0c10');
    G.rect(c, x - 14, y - 3, 5, 2, '#121014'); G.rect(c, x + 2, y - 7, 6, 2, '#121014');
    G.px(c, x - 4, y - 1, '#c8ccd8'); G.px(c, x - 3, y - 1, '#c8ccd8');
  };

  // Kleine Fundstücke am Boden
  def('badge', { w: 16, h: 12, layer: 'floor', foot: null, anim: true,
    draw(c, o, t) { G.rect(c, 5, 4, 6, 5, '#8a8a6a'); G.frame(c, 5, 4, 6, 5, '#5a5a44'); G.px(c, 8, 6, '#c8c090'); if (Math.sin(t * 2.5) > 0.7) G.px(c, 6, 5, '#fff'); } });
  def('hat', { w: 16, h: 10, layer: 'floor', foot: null, key: () => 'hat',
    draw(c) { G.ellipse(c, 8, 7, 7, 2, '#3a3a40'); G.rect(c, 4, 3, 8, 4, '#4a4a52'); G.hl(c, 4, 5, 8, '#2a2a30'); G.hl(c, 5, 3, 6, '#5a5a62'); } });
  def('notebook', { w: 12, h: 10, layer: 'floor', foot: null, key: () => 'nb',
    draw(c) { G.rect(c, 2, 2, 8, 6, '#2a2a30'); G.vl(c, 2, 2, 6, '#5a1a1a'); G.hl(c, 3, 3, 6, '#3a3a44'); G.px(c, 8, 6, '#6a1a1a'); } });
  // Geisel Brandt: gefesselt, brennend, zusammengesackt (befreit) oder verkohlt
  def('hostage', {
    w: 24, h: 30, foot: [3, 20, 18, 10], anim: true,
    draw(c, o, t) {
      const mode = o.mode || 'tied';
      const jerk = (mode === 'tied' && Math.sin(t * 7) > 0.85) || (mode === 'burn' && Math.sin(t * 21) > 0) ? 1 : 0;
      c.globalAlpha = 0.55; G.ellipse(c, 12, 27, 12, 3, mode === 'charred' ? '#14100c' : '#3a3a2a'); G.ellipse(c, 10, 27, 7, 2, mode === 'charred' ? '#2a1c14' : '#5a5a3a'); c.globalAlpha = 1;
      // Stuhl
      G.rect(c, 5, 6, 3, 22, P.w1); G.rect(c, 16, 6, 3, 22, P.w1); G.rect(c, 5, 18, 14, 3, P.w2);
      if (mode === 'charred') {
        // verkohlter Körper, vornübergesunken
        G.rect(c, 7, 12, 11, 9, '#14100e'); G.hl(c, 7, 12, 11, '#2a2220'); G.rect(c, 8, 20, 3, 7, '#0e0a08'); G.rect(c, 13, 20, 3, 7, '#0e0a08');
        G.rect(c, 8, 8, 7, 6, '#1a1210'); G.px(c, 10, 11, '#4a3a30'); G.px(c, 13, 10, '#4a3a30'); G.rect(c, 4, 14, 3, 8, '#14100e'); G.rect(c, 17, 14, 3, 8, '#14100e');
        for (let k = 0; k < 3; k++) { const yy = 6 - ((t * 5 + k * 3) % 12); c.globalAlpha = 0.45 - ((t * 5 + k * 3) % 12) / 30; G.px(c, 11 + k * 2 + Math.round(Math.sin(t * 2 + k)), Math.round(yy), '#8a8a94'); }
        c.globalAlpha = 1; G.px(c, 12, 13, '#c04a1a'); if (Math.sin(t * 4) > 0.3) G.px(c, 9, 16, '#e88a2a');
        return;
      }
      if (mode === 'slump') {
        // befreit, kraftlos nach vorn gesunken, Ketten liegen am Boden
        G.rect(c, 7, 12, 10, 9, '#4a4a56'); G.hl(c, 7, 12, 10, '#6a6a78'); G.rect(c, 8, 20, 3, 7, '#2a2a30'); G.rect(c, 13, 20, 3, 7, '#2a2a30');
        G.rect(c, 8, 8, 8, 6, '#d8b090'); G.rect(c, 8, 8, 8, 3, '#5a3a20');
        G.rect(c, 4, 13, 3, 9, '#4a4a56'); G.rect(c, 17, 13, 3, 9, '#4a4a56'); G.rect(c, 4, 22, 3, 2, '#d8b090'); G.rect(c, 17, 22, 3, 2, '#d8b090');
        for (let k = 0; k < 5; k++) G.px(c, 6 + k * 3, 25 + (k % 2), '#8a8a96');
        if (Math.sin(t * 1.6) > 0.5) G.rect(c, 8, 12, 8, 1, '#5a5a66');
        return;
      }
      // Körper
      G.rect(c, 7 + jerk, 9, 10, 10, '#4a4a56'); G.rect(c, 8 + jerk, 19, 3, 8, '#2a2a30'); G.rect(c, 13 + jerk, 19, 3, 8, '#2a2a30');
      // Kopf mit Knebel
      G.rect(c, 8 + jerk, 2, 8, 7, '#d8b090'); G.rect(c, 8 + jerk, 1, 8, 2, '#5a3a20');
      G.hl(c, 8 + jerk, 6, 8, '#e8e4d8'); G.px(c, 10 + jerk, 4, P.k0); G.px(c, 13 + jerk, 4, P.k0);
      // Ketten
      for (let x = 6; x < 18; x += 2) { G.px(c, x, 12, '#8a8a96'); G.px(c, x + 1, 16, '#8a8a96'); }
      G.vl(c, 6, 12, 5, '#8a8a96');
      if (mode === 'burn') {
        // Flammen schlagen vom Boden bis über den Kopf, Augen weit aufgerissen
        G.px(c, 10 + jerk, 4, '#fff'); G.px(c, 13 + jerk, 4, '#fff');
        for (let k = 0; k < 14; k++) {
          const fx = 3 + k * 1.5, base = 27 - Math.round(U.hash(k, 1, 7) * 6);
          const fh = 6 + Math.round(Math.abs(Math.sin(t * 9 + k * 1.9)) * 11) + (k > 3 && k < 10 ? 5 : 0);
          G.rect(c, fx, base - fh, 3, fh, '#c8401a');
          G.rect(c, fx + 0.5, base - fh + 2, 2, fh - 3, '#e8802a');
          G.px(c, fx + 1, base - fh + 1, '#ffe080');
        }
        for (let k = 0; k < 4; k++) { const yy = 1 - ((t * 14 + k * 5) % 22); G.px(c, 6 + k * 4 + Math.round(Math.sin(t * 5 + k) * 2), Math.round(yy), '#ffc060'); }
      }
    },
    light: o => o.mode === 'burn' ? [{ x: 12, y: 14, r: 78, c: [255, 150, 70], i: 1.0, flick: 1 }] : o.mode === 'charred' ? [{ x: 12, y: 22, r: 30, c: [255, 120, 50], i: 0.3, flick: 1 }] : []
  });

  // Flammen auf der Petroleumlache; o.spread (0 bis 1) = Ausbreitung
  def('floorfire', {
    layer: 'floor', foot: null, anim: true, size: () => [56, 32],
    draw(c, o, t) {
      const s = o.spread || 0;
      if (s <= 0) return;
      c.globalAlpha = 0.6; G.ellipse(c, 28, 22, Math.round(26 * s), Math.round(8 * s), '#140a06'); c.globalAlpha = 1;
      for (let i = 0; i < 34; i++) {
        const gx = 3 + Math.floor(U.hash(i, 1, 5) * 50), gy = 12 + Math.floor(U.hash(i, 2, 5) * 16);
        if (Math.hypot((gx - 28) / 27, (gy - 22) / 9) > s) continue;
        const fh = 3 + Math.floor(Math.abs(Math.sin(t * 8 + i * 2.3)) * (5 + U.hash(i, 3, 5) * 7));
        G.rect(c, gx, gy - fh, 3, fh, '#c8401a'); G.rect(c, gx + 0.5, gy - fh + 1, 2, Math.max(1, fh - 2), '#e8802a'); G.px(c, gx + 1, gy - fh, '#ffd878');
      }
    },
    light: o => (o.spread || 0) > 0 ? [{ x: 28, y: 18, r: 40 + 50 * o.spread, c: [255, 140, 60], i: 0.35 + 0.7 * o.spread, flick: 1 }] : []
  });

  // Voss trägt Brandt über der Schulter (Feuerwehrgriff); RH.S.f.carry = true | 'burnt'
  const carryCache = {};
  RH.carryFrame = function (dir, frame) {
    const burnt = RH.S && RH.S.f.carry === 'burnt';
    const key = dir + '_' + frame + (burnt ? 'b' : '');
    if (carryCache[key]) return carryCache[key];
    const cv = U.makeCanvas(28, 33), x = cv.x;
    x.drawImage(RH.playerFrame(dir, frame), 6, 3);
    const face = (dir === 0 || dir === 1) ? -1 : 1;      // Seite, auf der die Beine hängen
    const swing = frame % 2 ? 1 : 0, cx = 14;
    const coat = burnt ? '#3a3640' : '#4a4a56', coatHi = burnt ? '#58525c' : '#6a6a78';
    // Rumpf quer über den Schultern (Schulterhöhe von Voss)
    G.rect(x, 3, 13, 22, 5, coat); G.hl(x, 3, 13, 22, coatHi); G.hl(x, 3, 17, 22, '#2a2a34');
    // Beine hängen vorn herunter
    const lx = cx + face * 11;
    G.rect(x, lx - 2, 16 + swing, 3, 9, '#2a2a30'); G.rect(x, lx + 1, 16, 3, 9, '#2a2a30');
    G.rect(x, lx - 3, 24 + swing, 4, 2, '#14141a'); G.rect(x, lx + 1, 24, 4, 2, '#14141a');
    // Kopf (Haare unten, weil kopfüber) und Arme hängen hinten herab
    const hx = cx - face * 11;
    G.rect(x, hx - 2, 16, 5, 5 - swing, '#d8b090'); G.rect(x, hx - 2, 20 - swing, 5, 3, burnt ? '#2a1a10' : '#5a3a20');
    G.rect(x, hx - face * 4 - 1, 15, 2, 8, coat); G.rect(x, hx - face * 4 - 1, 23, 2, 2, '#d8b090');
    G.rect(x, hx + face * 3, 15, 2, 7 + swing, coat); G.rect(x, hx + face * 3, 22 + swing, 2, 2, '#d8b090');
    if (burnt) { for (const [a, b] of [[8, 14], [13, 15], [18, 14], [lx, 19], [hx, 18]]) { x.fillStyle = '#0e0a08'; x.fillRect(a, b, 2, 1); } }
    carryCache[key] = cv;
    return cv;
  };

  // Blutschrift am Boden
  def('bloodtext', {
    layer: 'floor', foot: null, size: o => [o.bw || 80, o.bh || 24], key: o => 'btext' + o.text,
    draw(c, o) {
      const lines = String(o.text).split('|');
      lines.forEach((l, i) => {
        RH.font.draw(c, l, (o.bw || 80) / 2 + 1, 2 + i * 11 + 1, '#2a0608', { align: 'center' });
        RH.font.draw(c, l, (o.bw || 80) / 2, 2 + i * 11, '#9a1c24', { align: 'center' });
      });
      for (let k = 0; k < 7; k++) { const x = 6 + Math.floor(U.hash(k, 1, 4) * ((o.bw || 80) - 12)); G.vl(c, x, 9 + Math.floor(U.hash(k, 2, 4) * 10), 2 + Math.floor(U.hash(k, 3, 4) * 3), '#5a0e14'); }
    }
  });

  // Tatortfoto / Pinnwand (Wand)
  def('photowall', {
    w: 30, h: 22, layer: 'wall', foot: null, key: () => 'photowall',
    draw(c) {
      G.rect(c, 0, 0, 30, 22, P.w1); G.rect(c, 1, 1, 28, 20, '#5a4a38');
      const ph = [[3, 3], [12, 2], [21, 4], [5, 12], [16, 12]];
      ph.forEach(([x, y], i) => { G.rect(c, x, y, 7, 6, P.p4); G.rect(c, x + 1, y + 1, 5, 4, i % 2 ? '#3a3a3a' : '#4a4444'); G.px(c, x + 3, y, P.r3); });
      G.line(c, 6, 5, 15, 4, P.r2); G.line(c, 15, 4, 24, 6, P.r2); G.line(c, 8, 14, 19, 14, P.r2); G.line(c, 24, 6, 19, 14, P.r2);
    }
  });
})();
