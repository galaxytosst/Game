/* =========================================================================
   RABENHORST – Objektgrafiken Teil 1 (Innenräume: Halle, Arbeitszimmer,
   Bibliothek, Speisesaal). Alles prozedurale Pixel-Art.
   Jede Definition: { w, h, foot:[x,y,w,h], layer, anim, key(o), draw(c,o,t), light(o) }
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, H = U.hash;
  const A = RH.ART = RH.ART || {};
  const def = (n, s) => { A[n] = s; };
  RH.artDef = def;

  /* ------------------------------------------------------------ Helfer */
  const BOOKC = [P.r2, P.r3, P.g2, P.g3, P.b2, P.b3, P.w4, P.p1, P.y1, P.k3, P.r1, P.w5, P.g1, P.s3];
  const AH = RH.artHelp = {};

  AH.flame = function (c, x, y, t, big) {
    const f = Math.sin(t * 13 + x * 3.1) * 0.5 + Math.sin(t * 7.7 + y * 1.3) * 0.5;
    const h = (big ? 5 : 3) + (f > 0.25 ? 1 : 0) - (f < -0.6 ? 1 : 0);
    const sway = f > 0.6 ? 1 : 0;
    G.rect(c, x - (big ? 1 : 0), y - h + 2, big ? 3 : 1, h - 2, P.f1);
    G.rect(c, x + sway * 0, y - h, 1, h, P.f2);
    G.px(c, x, y - 1, P.f3);
    if (big) { G.px(c, x, y - 2, P.f3); G.px(c, x - 1 + sway, y - h + 1, P.f2); }
  };
  AH.candle = function (c, x, y, h, lit, t) {
    // x,y = unteres Ende; h = Kerzenhöhe
    G.rect(c, x - 1, y - h, 3, h, P.p3);
    G.vl(c, x + 1, y - h, h, P.p1);
    G.px(c, x - 1, y - h, P.p4);
    G.px(c, x, y - h - 1, P.k1);
    if (lit) AH.flame(c, x, y - h - 1, t);
  };
  AH.books = function (c, x, y, w, h, seed, opt) {
    // füllt ein Regalbrett von (x,y) bis (x+w, y+h) mit Buchrücken
    let cx = x;
    let i = 0;
    while (cx < x + w - 1) {
      const r = H(seed, i, 1);
      if (r < 0.06 && cx < x + w - 6) { cx += 3 + Math.floor(H(seed, i, 2) * 3); i++; continue; } // Lücke
      const bw = 2 + (H(seed, i, 3) < 0.35 ? 1 : 0);
      if (cx + bw > x + w) break;
      const bh = h - Math.floor(H(seed, i, 4) * 3);
      const col = BOOKC[Math.floor(H(seed, i, 5) * BOOKC.length)];
      const lean = H(seed, i, 6) < 0.05 && cx + bw + 2 < x + w;
      if (lean) {
        for (let k = 0; k < bh - 1; k++) G.rect(c, cx + Math.floor(k / 3), y + h - 1 - k, bw, 1, col);
        cx += bw + 2;
      } else {
        G.rect(c, cx, y + h - bh, bw, bh, col);
        G.vl(c, cx, y + h - bh, bh, RH.mix(col, '#ffffff', 0.18));
        if (bh > 5) G.hl(c, cx, y + h - bh + 2, bw, opt && opt.noBand ? col : P.y2);
        cx += bw;
      }
      i++;
    }
  };
  AH.goldFrame = function (c, x, y, w, h) {
    G.rect(c, x, y, w, h, P.y1);
    G.frame(c, x, y, w, h, P.y0);
    G.hl(c, x + 1, y + 1, w - 2, P.y3);
    G.vl(c, x + 1, y + 1, h - 2, P.y3);
    G.hl(c, x + 1, y + h - 2, w - 2, P.y0);
    G.vl(c, x + w - 2, y + 1, h - 2, P.y0);
    G.px(c, x + 1, y + 1, P.y4);
  };
  AH.archInset = function (y, w, ah) {
    if (y >= ah) return 0;
    const r = (ah - y) / ah;
    return Math.round(w / 2 - (w / 2) * Math.sqrt(Math.max(0, 1 - r * r)));
  };
  AH.paper = function (c, x, y, w, h, col) {
    G.rect(c, x, y, w, h, col || P.p4);
    G.hl(c, x, y + h - 1, w, P.p1);
    for (let i = 2; i < h - 1; i += 2) G.hl(c, x + 1, y + i, w - 2 - (i % 4 ? 1 : 0), P.p1);
  };
  AH.figure = function (c, x, y, w, h, pal) {
    // Büste in einem Gemälde: pal = {bg, skin, hair, coat, extra}
    G.rect(c, x, y, w, h, pal.bg || P.k2);
    G.dither(c, x, y, w, Math.floor(h / 2), RH.mix(pal.bg || P.k2, '#000000', 0.3), 0);
    const cx = x + Math.floor(w / 2);
    const hw = Math.max(2, Math.floor(w * 0.22));
    const hy = y + Math.floor(h * 0.22);
    // Schultern
    G.rect(c, cx - Math.floor(w * 0.42), y + Math.floor(h * 0.62), Math.floor(w * 0.84) + 1, h - Math.floor(h * 0.62), pal.coat);
    G.rect(c, cx - 1, y + Math.floor(h * 0.62), 3, 3, pal.collar || P.p3);
    // Kopf
    G.rect(c, cx - hw, hy, hw * 2 + 1, Math.floor(h * 0.34), pal.skin);
    G.rect(c, cx - hw, hy, hw * 2 + 1, 2, pal.hair);
    G.vl(c, cx - hw, hy, Math.floor(h * 0.2), pal.hair);
    if (pal.longHair) { G.vl(c, cx + hw, hy, Math.floor(h * 0.3), pal.hair); G.vl(c, cx - hw - 1, hy + 1, Math.floor(h * 0.36), pal.hair); }
    G.px(c, cx - 1, hy + Math.floor(h * 0.14), P.k0);
    G.px(c, cx + 1, hy + Math.floor(h * 0.14), P.k0);
    if (pal.beard) G.rect(c, cx - hw + 1, hy + Math.floor(h * 0.24), hw * 2 - 1, 2, pal.hair);
  };

  /* ================================================================ TÜREN */
  // Doppeltür in der oberen Wand. o.style: 'wood'|'chapel'|'iron'; o.open
  def('door2', {
    w: 32, h: 40, layer: 'wall', foot: null,
    key: o => 'door2' + (o.style || 'wood') + (o.open ? 1 : 0) + (o.frost ? 1 : 0) + (o.sign || ''),
    draw(c, o) {
      const w = 32, h = 40, ah = o.style === 'chapel' ? 14 : 9;
      // Steinrahmen
      for (let y = 0; y < h; y++) {
        const ins = AH.archInset(y, w, ah);
        G.rect(c, ins, y, w - ins * 2, 1, P.s3);
      }
      for (let y = 3; y < h; y++) {
        const ins = AH.archInset(y - 3, w - 6, ah - 2) + 3;
        G.rect(c, ins, y, w - ins * 2, 1, o.open ? P.k0 : (o.style === 'iron' ? P.s1 : P.w2));
      }
      G.vl(c, 0, ah, h - ah, P.s4); G.vl(c, w - 1, ah, h - ah, P.s1);
      if (o.open) {
        // Dunkler Durchgang mit Lichtschimmer
        for (let y = h - 10; y < h; y++) { c.globalAlpha = (y - (h - 10)) / 18; G.rect(c, 4, y, w - 8, 1, P.w2); }
        c.globalAlpha = 1;
        return;
      }
      // Türflügel: Bretter
      for (let x = 4; x < w - 4; x++) {
        if ((x - 4) % 4 === 3) for (let y = 4; y < h; y++) { if (AH.archInset(y - 3, w - 6, ah - 2) + 3 <= x && x < w - (AH.archInset(y - 3, w - 6, ah - 2) + 3)) G.px(c, x, y, o.style === 'iron' ? P.s0 : P.w1); }
      }
      G.vl(c, 15, 4, h - 4, P.w0); G.vl(c, 16, 4, h - 4, P.w3);
      const band = o.style === 'iron' ? P.s3 : P.s1;
      [ah + 3, h - 9].forEach(by => { G.hl(c, 4, by, w - 8, band); G.hl(c, 4, by + 1, w - 8, P.k1); });
      // Ringgriffe
      G.ring(c, 12, 24, 2, P.y2); G.ring(c, 19, 24, 2, P.y2);
      G.px(c, 12, 22, P.y4); G.px(c, 19, 22, P.y4);
      G.rect(c, 17, 27, 1, 2, P.k0);
      if (o.frost) {
        G.noise(c, 4, 4, w - 8, h - 4, [P.n2, P.n3, P.n1], 0.08, 5);
        G.hl(c, 4, h - 2, w - 8, P.n2);
      }
      if (o.sign) {
        G.rect(c, 10, ah + 6, 12, 7, P.y1); G.frame(c, 10, ah + 6, 12, 7, P.y0);
        RH.font.draw(c, o.sign, 16, ah + 4, P.k0, { align: 'center' });
      }
    }
  });

  // Einzeltür 20x34
  def('door1', {
    w: 20, h: 36, layer: 'wall', foot: null,
    key: o => 'door1' + (o.open ? 1 : 0) + (o.gear ? 1 : 0) + (o.style || ''),
    draw(c, o) {
      const w = 20, h = 36;
      for (let y = 0; y < h; y++) { const ins = AH.archInset(y, w, 7); G.rect(c, ins, y, w - ins * 2, 1, o.style === 'stone' ? P.s3 : P.w1); }
      for (let y = 2; y < h; y++) { const ins = AH.archInset(y - 2, w - 4, 6) + 2; G.rect(c, ins, y, w - ins * 2, 1, o.open ? P.k0 : P.w3); }
      if (o.open) return;
      for (let x = 3; x < w - 3; x += 4) G.vl(c, x + 2, 6, h - 6, P.w2);
      G.hl(c, 2, 12, w - 4, P.s1); G.hl(c, 2, h - 8, w - 4, P.s1);
      G.rect(c, w - 6, 20, 2, 2, P.y3);
      if (o.gear) {
        // Zahnrad-Emblem (Mechanismus)
        G.circle(c, 10, 21, 5, P.y1); G.ring(c, 10, 21, 5, P.y3); G.circle(c, 10, 21, 2, P.k1);
        for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; G.px(c, 10 + Math.round(Math.cos(a) * 6), 21 + Math.round(Math.sin(a) * 6), P.y2); }
        G.vl(c, 10, 0, 14, P.s2); // Kette nach oben
        for (let y = 0; y < 14; y += 2) G.px(c, 10, y, P.s4);
      }
    }
  });

  // Seitentür (in einer Öffnung der Seitenwand). o.side 'left'|'right'
  def('sidedoor', {
    w: 10, h: 40, layer: 'sorted', foot: [0, 26, 10, 14],
    key: o => 'sidedoor' + o.side + (o.open ? 1 : 0),
    draw(c, o) {
      if (o.open) return;
      const L = o.side === 'left';
      // Türblatt perspektivisch als schmale Fläche
      G.rect(c, 1, 2, 8, 38, P.w0);
      G.rect(c, 2, 3, 6, 36, P.w3);
      for (let y = 6; y < 38; y += 6) G.hl(c, 2, y, 6, P.w2);
      G.vl(c, L ? 7 : 2, 3, 36, P.w4);
      G.rect(c, L ? 6 : 3, 20, 1, 3, P.y3);
      G.hl(c, 1, 12, 8, P.s1); G.hl(c, 1, 31, 8, P.s1);
    }
  });

  /* ============================================================== FENSTER */
  def('window', {
    w: 24, h: 34, layer: 'wall', anim: true, foot: null,
    draw(c, o, t) {
      const w = o.w2 || 24, h = 34, ah = 10;
      for (let y = 0; y < h; y++) { const ins = AH.archInset(y, w, ah); G.rect(c, ins, y, w - ins * 2, 1, o.stone ? P.s3 : P.w1); }
      for (let y = 2; y < h - 3; y++) {
        const ins = AH.archInset(y - 2, w - 4, ah - 2) + 2;
        for (let x = ins; x < w - ins; x++) {
          const g = (y / h);
          G.px(c, x, y, g < 0.4 ? P.b1 : g < 0.75 ? P.b2 : P.b3);
        }
      }
      // Mond hinter dem Glas
      if (o.moon) { G.circle(c, w - 8, 9, 3, P.n2); G.px(c, w - 9, 8, P.n3); }
      // Regen an der Scheibe
      for (let i = 0; i < 9; i++) {
        const sx = 3 + ((i * 7 + i * i) % (w - 6));
        const sy = 3 + ((t * (40 + (i % 3) * 14) + i * 13) % (h - 10));
        const ins = AH.archInset(sy - 2, w - 4, ah - 2) + 2;
        if (ins <= sx && sx < w - ins) { G.px(c, sx, sy, P.b4); G.px(c, sx, sy + 1, P.b3); }
      }
      // Sprossen
      G.vl(c, Math.floor(w / 2), 3, h - 6, P.k1);
      G.hl(c, 2, 14, w - 4, P.k1); G.hl(c, 2, 23, w - 4, P.k1);
      // Fensterbank mit Schnee außen
      G.rect(c, 0, h - 4, w, 4, o.stone ? P.s4 : P.w3);
      G.hl(c, 0, h - 4, w, o.stone ? P.s5 : P.w5);
      G.hl(c, 2, h - 5, w - 4, P.b3);
    },
    light: o => [{ x: (o.w2 || 24) / 2, y: 20, r: 26, c: [110, 130, 170], i: 0.3 }]
  });

  def('stainedwin', {
    w: 16, h: 40, layer: 'wall', foot: null,
    key: o => 'stained' + (o.v || 0) + (o.glow ? 1 : 0),
    draw(c, o) {
      const w = 16, h = 40;
      for (let y = 0; y < h; y++) { const ins = AH.archInset(y, w, 10); G.rect(c, ins, y, w - ins * 2, 1, P.s3); }
      const cols = o.v === 1 ? [P.b3, P.r3, P.y3, P.g3] : o.v === 2 ? [P.r3, P.y3, P.b4, P.g4] : [P.b2, P.b3, P.b4, P.r2];
      for (let y = 2; y < h - 3; y++) {
        const ins = AH.archInset(y - 2, w - 4, 8) + 2;
        for (let x = ins; x < w - ins; x++) {
          let col = cols[Math.floor(H(x >> 1, y >> 2, (o.v || 0) + 3) * cols.length)];
          if (!o.glow) col = RH.mix(col, P.k1, 0.45);
          if ((x + y) % 5 === 0 || y % 6 === 0) col = P.k1;
          G.px(c, x, y, col);
        }
      }
      G.rect(c, 0, h - 3, w, 3, P.s4);
    },
    light: o => [{ x: 8, y: 30, r: 22, c: o.v === 1 ? [200, 80, 90] : [90, 120, 220], i: o.glow ? 0.45 : 0.2 }]
  });

  def('rosewindow', {
    w: 36, h: 36, layer: 'wall', anim: true, foot: null,
    draw(c, o, t) {
      const cx = 18, cy = 18;
      G.circle(c, cx, cy, 17, P.s3);
      G.circle(c, cx, cy, 15, P.k1);
      const lit = o.lit;
      for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
        const d = Math.hypot(x, y);
        if (d > 14.3) continue;
        const a = Math.atan2(y, x);
        const seg = Math.floor(((a + Math.PI) / (Math.PI * 2)) * 8);
        let col;
        if (d < 3.5) col = lit ? P.y4 : P.y1;
        else if (d < 9) col = [P.r3, P.b3, P.y3, P.g3][seg % 4];
        else col = [P.b2, P.r2, P.b3, P.r3][seg % 4];
        if (Math.abs(d - 9) < 0.6 || Math.abs(d - 3.5) < 0.6) col = P.k1;
        if (Math.abs(((a + Math.PI) / (Math.PI * 2)) * 8 - Math.round(((a + Math.PI) / (Math.PI * 2)) * 8)) < 0.08 * (15 / Math.max(d, 1))) col = P.k1;
        if (!lit) col = RH.mix(col, P.k1, 0.55);
        else col = RH.mix(col, '#ffffff', 0.1 + 0.05 * Math.sin(t * 2));
        G.px(c, cx + x, cy + y, col);
      }
    },
    light: o => [{ x: 18, y: 30, r: o.lit ? 70 : 30, c: o.lit ? [240, 200, 255] : [110, 130, 220], i: o.lit ? 0.7 : 0.25 }]
  });

  /* ============================================================ STANDUHR */
  def('clock', {
    w: 16, h: 48, foot: [1, 40, 14, 8], anim: true,
    draw(c, o, t) {
      // Sockel
      G.rect(c, 0, 40, 16, 8, P.w1); G.rect(c, 1, 40, 14, 7, P.w2); G.hl(c, 1, 40, 14, P.w4);
      G.shadow(c, 8, 47, 8, 2, 0.3);
      // Korpus
      G.rect(c, 2, 16, 12, 25, P.w1); G.rect(c, 3, 16, 10, 24, P.w2);
      G.vl(c, 3, 16, 24, P.w4);
      // Glastür mit Pendel
      G.rect(c, 4, 19, 8, 19, o.open ? P.k0 : P.b0);
      if (!o.open) {
        const sw = o.running ? Math.sin(t * Math.PI) * 2 : 0;
        G.line(c, 8, 19, 8 + sw, 32, P.y2);
        G.circle(c, Math.round(8 + sw * 1.1), 33, 2, P.y3);
        G.px(c, Math.round(7 + sw * 1.1), 32, P.y4);
        G.vl(c, 5, 20, 6, P.b3); G.px(c, 6, 20, P.b3);
      } else {
        // geöffnete Tür seitlich
        G.rect(c, 12, 18, 2, 21, P.w3);
        G.vl(c, 13, 18, 21, P.w1);
        if (!o.empty) { G.rect(c, 6, 34, 4, 2, P.y3); G.px(c, 9, 33, P.y3); }
      }
      // Haube
      G.rect(c, 0, 2, 16, 15, P.w1); G.rect(c, 1, 3, 14, 13, P.w2);
      G.hl(c, 1, 3, 14, P.w4);
      // Giebel und Spitzen
      G.rect(c, 2, 0, 12, 3, P.w2); G.hl(c, 2, 0, 12, P.w4);
      G.px(c, 1, 0, P.y3); G.px(c, 14, 0, P.y3); G.px(c, 8, 0, P.y4);
      // Zifferblatt
      G.circle(c, 8, 9, 5, P.y1);
      G.circle(c, 8, 9, 4, P.p4);
      for (let i = 0; i < 12; i++) { if (i % 3 === 0) { const a = i / 12 * Math.PI * 2; G.px(c, 8 + Math.round(Math.sin(a) * 3.6), 9 - Math.round(Math.cos(a) * 3.6), P.k2); } }
      const hh = o.h || 0, mm = o.m || 0;
      const am = mm / 60 * Math.PI * 2, ah = ((hh % 12) + mm / 60) / 12 * Math.PI * 2;
      G.line(c, 8, 9, 8 + Math.round(Math.sin(am) * 3.4), 9 - Math.round(Math.cos(am) * 3.4), P.k0);
      G.line(c, 8, 9, 8 + Math.round(Math.sin(ah) * 2.2), 9 - Math.round(Math.cos(ah) * 2.2), P.r1);
      G.px(c, 8, 9, P.y2);
    }
  });

  /* =========================================================== MÖBEL HALLE */
  def('table_round', {
    w: 28, h: 24, foot: [4, 14, 20, 8],
    key: o => 'tround' + (o.items || []).join(),
    draw(c, o) {
      G.shadow(c, 14, 21, 11, 3, 0.35);
      G.rect(c, 12, 10, 4, 11, P.w1); G.vl(c, 12, 10, 11, P.w3);
      G.rect(c, 8, 19, 12, 3, P.w1); G.hl(c, 8, 19, 12, P.w3);
      G.ellipse(c, 14, 8, 13, 6, P.w1);
      G.ellipse(c, 14, 7, 12, 5, P.w3);
      G.ellipse(c, 14, 6, 11, 4, P.w4);
      G.hl(c, 6, 3, 10, P.w5);
      const it = o.items || [];
      if (it.includes('letter')) { G.rect(c, 6, 4, 7, 5, P.p4); G.hl(c, 6, 8, 7, P.p1); G.px(c, 9, 6, P.r3); G.px(c, 10, 6, P.r2); }
      if (it.includes('news')) { G.rect(c, 15, 3, 8, 6, P.p2); for (let i = 4; i < 9; i += 2) G.hl(c, 16, i, 6, P.p0); G.hl(c, 16, 4, 4, P.k2); }
      if (it.includes('candle')) AH.candle(c, 21, 6, 4, false, 0);
    }
  });

  def('coatrack', {
    w: 16, h: 36, foot: [4, 30, 8, 6],
    key: o => 'coat' + (o.searched ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 8, 34, 6, 2);
      G.rect(c, 7, 4, 2, 31, P.w1); G.vl(c, 7, 4, 31, P.w3);
      G.hl(c, 4, 34, 8, P.w1); G.hl(c, 5, 33, 6, P.w2);
      G.px(c, 5, 5, P.w3); G.px(c, 10, 5, P.w3); G.hl(c, 5, 4, 6, P.w2);
      // Hut
      G.rect(c, 4, 1, 8, 3, P.k2); G.hl(c, 3, 3, 10, P.k1); G.hl(c, 5, 1, 6, P.k3);
      // Mantel
      G.rect(c, 3, 6, 10, 22, P.g1); G.rect(c, 4, 6, 8, 21, P.g2);
      G.vl(c, 8, 8, 19, P.g0); G.vl(c, 4, 7, 20, P.g3);
      G.rect(c, 5, 6, 6, 2, P.g3);
      G.px(c, 7, 12, P.y2); G.px(c, 7, 17, P.y2); G.px(c, 7, 22, P.y2);
      G.rect(c, 9, 18, 3, 3, P.g0); // Tasche
      G.hl(c, 3, 27, 10, P.g0);
    }
  });

  def('candelabra', {
    w: 14, h: 32, foot: [3, 27, 8, 5], anim: true,
    draw(c, o, t) {
      G.shadow(c, 7, 31, 5, 2);
      G.rect(c, 6, 10, 2, 20, P.y1); G.vl(c, 6, 10, 20, P.y3);
      G.rect(c, 3, 29, 8, 2, P.y1); G.hl(c, 4, 28, 6, P.y2);
      G.hl(c, 1, 10, 12, P.y2); G.hl(c, 1, 11, 12, P.y0);
      G.vl(c, 1, 7, 4, P.y2); G.vl(c, 12, 7, 4, P.y2);
      G.rect(c, 0, 7, 3, 1, P.y3); G.rect(c, 11, 7, 3, 1, P.y3); G.rect(c, 5, 5, 4, 1, P.y3);
      AH.candle(c, 1, 7, 4, o.lit, t);
      AH.candle(c, 12, 7, 4, o.lit, t + 1.3);
      AH.candle(c, 7, 5, 5, o.lit, t + 2.1);
    },
    light: o => o.lit ? [{ x: 7, y: 2, r: 70, c: [255, 180, 110], i: 0.95, flick: 1 }] : []
  });

  def('plaque', {
    w: 44, h: 22, layer: 'wall', foot: null,
    key: o => 'plaque' + (o.lit ? 1 : 0),
    draw(c, o) {
      G.rect(c, 0, 0, 44, 22, P.s1); G.rect(c, 1, 1, 42, 20, P.s3);
      G.hl(c, 1, 1, 42, P.s4); G.hl(c, 1, 20, 42, P.s2);
      G.frame(c, 3, 3, 38, 16, P.s2);
      const lc = o.lit ? P.y2 : P.s2;
      for (let i = 0; i < 7; i++) { G.rect(c, 6 + i * 5, 7, 3, 3, lc); }
      for (let r = 0; r < 2; r++) for (let x = 6; x < 38; x += 2) if (H(x, r, 4) < 0.7) G.px(c, x, 13 + r * 3, lc);
    }
  });

  def('bust', {
    w: 14, h: 32, foot: [2, 25, 10, 7],
    key: o => 'bust' + (o.v || 0),
    draw(c, o) {
      G.shadow(c, 7, 31, 6, 2);
      // Säule
      G.rect(c, 2, 15, 10, 16, P.s3); G.rect(c, 3, 15, 8, 16, P.s4);
      G.vl(c, 3, 15, 16, P.s5); G.vl(c, 10, 15, 16, P.s2);
      G.rect(c, 1, 14, 12, 2, P.s5); G.rect(c, 1, 30, 12, 2, P.s2);
      // Büste
      G.rect(c, 2, 10, 10, 4, P.s5); G.hl(c, 2, 10, 10, P.s6);
      G.rect(c, 4, 2, 6, 8, P.s5); G.vl(c, 4, 2, 8, P.s6); G.vl(c, 9, 3, 7, P.s4);
      G.rect(c, 4, 1, 6, 2, P.s4);
      G.px(c, 5, 5, P.s3); G.px(c, 8, 5, P.s3); G.hl(c, 6, 8, 2, P.s3);
      if (o.v === 1) { G.rect(c, 3, 1, 8, 2, P.s4); G.px(c, 3, 3, P.s4); G.px(c, 10, 3, P.s4); }
    }
  });

  def('pillar', {
    w: 16, h: 60, foot: [1, 50, 14, 10],
    key: () => 'pillar',
    draw(c) {
      G.shadow(c, 8, 58, 9, 3, 0.4);
      G.rect(c, 0, 52, 16, 8, P.s2); G.rect(c, 1, 52, 14, 6, P.s4); G.hl(c, 1, 52, 14, P.s5);
      G.rect(c, 2, 8, 12, 44, P.s3);
      for (let x = 3; x < 13; x += 3) G.vl(c, x, 8, 44, P.s4);
      G.vl(c, 2, 8, 44, P.s5); G.vl(c, 13, 8, 44, P.s1);
      G.rect(c, 0, 0, 16, 8, P.s4); G.hl(c, 0, 0, 16, P.s5); G.hl(c, 0, 7, 16, P.s2);
      G.rect(c, 1, 3, 14, 2, P.s3);
    }
  });

  def('portrait', {
    layer: 'wall', foot: null,
    get w() { return 24; }, h: 30,
    key: o => 'portrait' + (o.pw || 24) + 'x' + (o.ph || 30) + (o.pal ? JSON.stringify(o.pal) : '') + (o.attr || '') + (o.swung ? 1 : 0),
    size: o => [o.pw || 24, o.ph || 30],
    draw(c, o) {
      const w = o.pw || 24, h = o.ph || 30;
      if (o.swung) {
        // Bild zur Seite geklappt, dahinter der Tresor
        G.rect(c, 2, 4, w - 4, h - 8, P.s1);
        G.rect(c, 4, 6, w - 8, h - 12, P.s3); G.frame(c, 4, 6, w - 8, h - 12, P.s0);
        G.circle(c, Math.floor(w / 2), Math.floor(h / 2), 4, P.s4); G.ring(c, Math.floor(w / 2), Math.floor(h / 2), 4, P.k1);
        G.px(c, Math.floor(w / 2), Math.floor(h / 2) - 3, P.y3);
        G.rect(c, w - 6, 8, 2, 4, P.s5);
        G.rect(c, 0, 0, 3, h, P.y1); G.vl(c, 1, 0, h, P.y3);
        return;
      }
      AH.goldFrame(c, 0, 0, w, h);
      AH.figure(c, 3, 3, w - 6, h - 6, o.pal || { bg: P.g1, skin: P.sk1, hair: P.s4, coat: P.k2 });
      const a = o.attr, ix = w - 9, iy = h - 10;
      if (a === 'book') { G.rect(c, ix, iy, 5, 4, P.r3); G.hl(c, ix, iy, 5, P.p3); }
      if (a === 'telescope') { G.line(c, ix - 1, iy + 4, ix + 5, iy - 1, P.y3); G.line(c, ix - 1, iy + 5, ix + 5, iy, P.y1); }
      if (a === 'violin') { G.rect(c, ix, iy, 4, 5, P.w5); G.vl(c, ix + 2, iy - 4, 4, P.w1); G.px(c, ix + 1, iy + 2, P.k0); }
      if (a === 'abacus') { G.frame(c, ix - 1, iy, 7, 5, P.w3); for (let r = 1; r < 4; r++) for (let k = 0; k < 3; k++) G.px(c, ix + k * 2, iy + r, P.r3); }
      if (a === 'scroll') { G.rect(c, ix, iy, 6, 3, P.p3); G.vl(c, ix, iy - 1, 5, P.p1); G.vl(c, ix + 5, iy - 1, 5, P.p1); }
      if (a === 'compass') { G.line(c, ix + 2, iy - 2, ix, iy + 4, P.s5); G.line(c, ix + 2, iy - 2, ix + 4, iy + 4, P.s5); G.px(c, ix + 2, iy - 2, P.y3); }
    },
    light: o => o.lamp ? [{ x: (o.pw || 24) / 2, y: 0, r: 22, c: [255, 190, 120], i: 0.4 }] : []
  });

  def('stairs', {
    w: 64, h: 64, layer: 'wall', foot: null,
    key: o => 'stairs' + (o.gate ? 1 : 0),
    draw(c, o) {
      // Stufen nach oben (Norden) in die Dunkelheit
      const steps = 10;
      for (let i = 0; i < steps; i++) {
        const y = 64 - (i + 1) * 6;
        const shade = i / steps;
        const tread = RH.mix(P.w3, P.k0, shade * 0.9), riser = RH.mix(P.w1, P.k0, shade * 0.9);
        G.rect(c, 6, y, 52, 4, tread);
        G.rect(c, 6, y + 4, 52, 2, riser);
        G.rect(c, 22, y, 20, 4, RH.mix(P.r2, P.k0, shade * 0.9));
        G.rect(c, 22, y + 4, 20, 2, RH.mix(P.r1, P.k0, shade * 0.9));
        G.hl(c, 22, y, 20, RH.mix(P.y1, P.k0, shade * 0.9));
      }
      G.rect(c, 6, 0, 52, 6, P.k0);
      // Geländer
      for (const x of [0, 58]) {
        G.rect(c, x, 4, 6, 60, P.w1); G.rect(c, x + 1, 4, 4, 60, P.w3); G.vl(c, x + 1, 4, 60, P.w4);
        G.rect(c, x - 1, 44, 8, 20, P.w2); G.rect(c, x, 44, 6, 3, P.w4);
        G.circle(c, x + 3, 42, 3, P.w4); G.px(c, x + 2, 41, P.w5);
      }
      if (o.gate) {
        // Eisengitter
        G.hl(c, 6, 40, 52, P.s1); G.hl(c, 6, 41, 52, P.s3);
        G.hl(c, 6, 62, 52, P.s1);
        for (let x = 8; x < 58; x += 4) { G.rect(c, x, 36, 2, 27, P.s1); G.vl(c, x, 36, 27, P.s3); G.px(c, x, 35, P.s4); }
        G.rect(c, 29, 48, 6, 6, P.s2); G.frame(c, 29, 48, 6, 6, P.k1); G.px(c, 32, 51, P.k0);
      }
    }
  });

  def('portcullis', {
    w: 32, h: 28, layer: 'sorted', foot: [0, 16, 32, 12],
    key: o => 'portc' + (o.up ? 1 : 0),
    draw(c, o) {
      G.rect(c, 0, 0, 32, 28, P.k0);
      for (let y = 0; y < 28; y++) { c.globalAlpha = 0.5 * (1 - y / 28); G.hl(c, 0, y, 32, P.b1); }
      c.globalAlpha = 1;
      if (o.up) { G.rect(c, 0, 0, 32, 4, P.s1); for (let x = 1; x < 32; x += 5) G.rect(c, x, 0, 2, 5, P.s3); return; }
      for (let x = 1; x < 32; x += 5) { G.rect(c, x, 0, 2, 28, P.s1); G.vl(c, x, 0, 28, P.s4); }
      for (let y = 3; y < 28; y += 7) { G.hl(c, 0, y, 32, P.s2); G.hl(c, 0, y + 1, 32, P.k1); }
      for (let x = 1; x < 32; x += 5) G.px(c, x, 27, P.s5);
    }
  });

  def('armor', {
    w: 16, h: 36, foot: [2, 30, 12, 6],
    key: () => 'armor',
    draw(c) {
      G.shadow(c, 8, 34, 7, 2);
      G.rect(c, 2, 31, 12, 4, P.w2); G.hl(c, 2, 31, 12, P.w4);
      // Beine
      G.rect(c, 5, 22, 2, 9, P.s4); G.rect(c, 9, 22, 2, 9, P.s4); G.vl(c, 5, 22, 9, P.s6);
      // Torso
      G.rect(c, 4, 11, 8, 11, P.s4); G.vl(c, 5, 12, 9, P.s6); G.vl(c, 11, 11, 11, P.s2);
      G.hl(c, 4, 17, 8, P.s3);
      // Arme
      G.rect(c, 2, 12, 2, 9, P.s3); G.rect(c, 12, 12, 2, 9, P.s3);
      // Helm
      G.rect(c, 5, 4, 6, 7, P.s4); G.vl(c, 6, 4, 6, P.s6); G.hl(c, 5, 7, 6, P.k1); G.rect(c, 7, 2, 2, 2, P.r3);
      // Hellebarde
      G.vl(c, 14, 0, 32, P.w3); G.rect(c, 13, 0, 3, 4, P.s5); G.px(c, 12, 2, P.s5);
    }
  });

  def('plant', {
    w: 14, h: 24, foot: [3, 19, 8, 5],
    key: o => 'plant' + (o.dead ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 7, 23, 5, 2);
      G.rect(c, 3, 15, 8, 8, P.g1); G.rect(c, 2, 14, 10, 2, P.g2); G.vl(c, 4, 16, 6, P.g3);
      const L = o.dead ? [P.w2, P.w3, P.w1] : [P.g2, P.g3, P.g4];
      for (let i = 0; i < 14; i++) {
        const a = -Math.PI / 2 + (H(i, 1, 9) - 0.5) * 2.4, len = 6 + H(i, 2, 9) * 7;
        G.line(c, 7, 14, 7 + Math.cos(a) * len * 0.7, 14 + Math.sin(a) * len, L[i % 3]);
      }
    }
  });

  def('sconce', {
    w: 8, h: 14, layer: 'wall', anim: true, foot: null,
    draw(c, o, t) {
      G.rect(c, 2, 9, 4, 3, P.y1); G.hl(c, 2, 9, 4, P.y3); G.px(c, 3, 12, P.y1);
      G.vl(c, 3, 12, 2, P.y0);
      AH.candle(c, 4, 9, 4, o.lit !== false, t);
    },
    light: o => o.lit !== false ? [{ x: 4, y: 4, r: 48, c: [255, 175, 100], i: 0.75, flick: 1 }] : []
  });

  def('rug', {
    layer: 'floor', foot: null,
    size: o => [o.rw, o.rh],
    key: o => 'rug' + o.rw + 'x' + o.rh + (o.col || ''),
    draw(c, o) {
      const w = o.rw, h = o.rh;
      const base = o.col === 'green' ? [P.g1, P.g2, P.g3] : o.col === 'blue' ? [P.b1, P.b2, P.b3] : [P.r1, P.r2, P.r3];
      G.rect(c, 0, 0, w, h, P.y0);
      G.rect(c, 1, 1, w - 2, h - 2, P.y1);
      G.rect(c, 3, 3, w - 6, h - 6, base[0]);
      G.rect(c, 5, 5, w - 10, h - 10, base[1]);
      for (let y = 5; y < h - 5; y++) for (let x = 5; x < w - 5; x++) {
        const lx = (x - 5) % 10, ly = (y - 5) % 10;
        const d = Math.abs(lx - 4.5) + Math.abs(ly - 4.5);
        if (Math.abs(d - 3.5) < 0.5) G.px(c, x, y, base[2]);
        if (d < 1) G.px(c, x, y, P.y2);
      }
      G.frame(c, 3, 3, w - 6, h - 6, P.y2);
      for (let x = 1; x < w - 1; x += 2) { G.px(c, x, 0, P.p2); G.px(c, x, h - 1, P.p2); }
    }
  });

  /* ======================================================= ARBEITSZIMMER */
  def('desk', {
    w: 60, h: 32, foot: [1, 14, 58, 18], anim: true,
    draw(c, o, t) {
      G.shadow(c, 30, 30, 30, 3, 0.4);
      // Vorderfront
      G.rect(c, 0, 12, 60, 19, P.w1);
      G.rect(c, 1, 13, 58, 17, P.w2);
      // Schubladen links und rechts
      for (const dx of [3, 43]) {
        for (let k = 0; k < 3; k++) {
          G.rect(c, dx, 14 + k * 5, 14, 4, P.w3); G.hl(c, dx, 14 + k * 5, 14, P.w4); G.hl(c, dx, 17 + k * 5, 14, P.w1);
          G.rect(c, dx + 6, 15 + k * 5, 2, 1, P.y3);
        }
      }
      G.rect(c, 19, 14, 22, 6, P.w3); G.rect(c, 28, 16, 4, 1, P.y3);
      if (o.drawerOpen) { G.rect(c, 19, 19, 22, 4, P.w1); G.rect(c, 20, 19, 20, 3, P.w0); }
      G.rect(c, 19, 22, 22, 8, P.w1);
      // Platte
      G.rect(c, 0, 4, 60, 9, P.w3); G.hl(c, 0, 4, 60, P.w5); G.hl(c, 0, 12, 60, P.w1);
      G.rect(c, 2, 5, 56, 6, P.g1); G.frame(c, 2, 5, 56, 6, P.y1); // Lederauflage
      // Schreibmaschine
      G.rect(c, 6, 1, 14, 8, P.k1); G.rect(c, 7, 2, 12, 5, P.k3);
      G.rect(c, 8, -2 + 2, 10, 2, P.p4); G.hl(c, 8, 0, 10, P.p3);
      for (let k = 0; k < 5; k++) G.px(c, 8 + k * 2, 5, P.s4);
      G.rect(c, 5, 3, 2, 2, P.s4);
      // Papiere, Tintenfass, Feder
      G.rect(c, 26, 6, 9, 5, P.p4); G.hl(c, 27, 8, 6, P.p1); G.hl(c, 27, 9, 5, P.p1);
      G.rect(c, 37, 7, 3, 3, P.k1); G.px(c, 38, 7, P.b3);
      G.line(c, 39, 7, 43, 2, P.p4); G.px(c, 43, 1, P.p3);
      // Bankerlampe (grün)
      G.rect(c, 50, 9, 6, 2, P.y1); G.vl(c, 52, 4, 5, P.y2);
      G.rect(c, 47, 1, 12, 4, P.g2); G.hl(c, 47, 1, 12, P.g4); G.hl(c, 47, 4, 12, P.g1);
      G.hl(c, 48, 5, 10, P.f3);
    },
    light: () => [{ x: 53, y: 8, r: 46, c: [255, 210, 140], i: 0.8 }]
  });

  def('chair', {
    w: 14, h: 20, foot: [2, 14, 10, 6],
    key: o => 'chair' + (o.face || 'down'),
    draw(c, o) {
      G.shadow(c, 7, 19, 6, 2);
      const up = o.face === 'up';
      G.vl(c, 2, 12, 7, P.w1); G.vl(c, 11, 12, 7, P.w1);
      G.rect(c, 1, 10, 12, 4, P.w3); G.rect(c, 2, 10, 10, 3, P.r2); G.hl(c, 2, 10, 10, P.r3);
      if (up) {
        G.rect(c, 1, 2, 12, 10, P.w2); G.rect(c, 3, 4, 8, 6, P.r2); G.hl(c, 1, 2, 12, P.w4);
      } else {
        G.rect(c, 1, 1, 12, 3, P.w3); G.hl(c, 1, 1, 12, P.w4); G.vl(c, 1, 1, 10, P.w2); G.vl(c, 12, 1, 10, P.w2);
        G.vl(c, 5, 4, 6, P.w2); G.vl(c, 8, 4, 6, P.w2);
      }
    }
  });

  def('armchair', {
    w: 24, h: 24, foot: [1, 12, 22, 12],
    key: o => 'arm' + (o.face || 'down') + (o.col || ''),
    draw(c, o) {
      const C = o.col === 'green' ? [P.g0, P.g1, P.g2, P.g3] : [P.r0, P.r1, P.r2, P.r3];
      G.shadow(c, 12, 23, 11, 2, 0.4);
      if (o.face === 'up') {
        // Rückenlehne sichtbar
        G.rect(c, 1, 4, 22, 18, C[0]); G.rect(c, 2, 5, 20, 16, C[2]);
        for (let y = 7; y < 20; y += 4) for (let x = 5; x < 20; x += 4) G.px(c, x + ((y / 4) & 1) * 2, y, C[0]);
        G.hl(c, 2, 5, 20, C[3]);
        G.rect(c, 0, 10, 3, 12, C[1]); G.rect(c, 21, 10, 3, 12, C[1]);
      } else {
        G.rect(c, 1, 2, 22, 10, C[0]); G.rect(c, 2, 3, 20, 8, C[2]); G.hl(c, 2, 3, 20, C[3]);
        for (let x = 5; x < 20; x += 4) G.px(c, x, 7, C[0]);
        G.rect(c, 3, 11, 18, 8, C[1]); G.rect(c, 4, 11, 16, 6, C[2]); G.hl(c, 4, 11, 16, C[3]);
        G.rect(c, 0, 8, 4, 13, C[1]); G.rect(c, 20, 8, 4, 13, C[1]); G.hl(c, 0, 8, 4, C[3]); G.hl(c, 20, 8, 4, C[3]);
        G.rect(c, 2, 20, 2, 3, P.w0); G.rect(c, 20, 20, 2, 3, P.w0);
      }
    }
  });

  def('fireplace', {
    w: 48, h: 44, foot: [0, 32, 48, 12], anim: true,
    draw(c, o, t) {
      // Umrahmung aus Stein
      G.rect(c, 0, 8, 48, 36, P.s2); G.rect(c, 1, 9, 46, 34, P.s3);
      G.vl(c, 1, 9, 34, P.s4); G.vl(c, 46, 9, 34, P.s1);
      // Sims
      G.rect(c, -0, 4, 48, 6, P.w2); G.hl(c, 0, 4, 48, P.w4); G.hl(c, 0, 9, 48, P.w0);
      // Dinge auf dem Sims
      AH.candle(c, 5, 4, 4, !!o.lit, t);
      AH.candle(c, 42, 4, 4, !!o.lit, t + 0.7);
      if (o.deco === 'skull') { G.rect(c, 20, 0, 6, 4, P.p3); G.px(c, 21, 1, P.k0); G.px(c, 24, 1, P.k0); G.hl(c, 21, 3, 4, P.p1); }
      else { G.rect(c, 19, 0, 10, 4, P.w3); G.circle(c, 24, 2, 1, P.p4); }
      // Feuerraum
      G.rect(c, 8, 16, 32, 26, P.k0);
      for (let y = 0; y < 6; y++) { const ins = AH.archInset(y, 32, 6); G.rect(c, 8 + ins, 16 + y, 32 - ins * 2, 1, P.k0); }
      G.rect(c, 8, 12, 32, 4, P.s3);
      for (let y = 12; y < 18; y++) { const ins = AH.archInset(y - 12, 32, 6); G.rect(c, 8, y, ins, 1, P.s3); G.rect(c, 40 - ins, y, ins, 1, P.s3); }
      G.dither(c, 9, 18, 30, 10, P.k2, 0);
      // Holzscheite
      G.rect(c, 12, 37, 24, 3, P.w2); G.rect(c, 14, 35, 20, 3, P.w3); G.hl(c, 14, 35, 20, P.w4);
      G.px(c, 13, 38, P.w5); G.px(c, 34, 36, P.w5);
      // Rost
      G.hl(c, 10, 40, 28, P.s0); for (let x = 11; x < 38; x += 3) G.vl(c, x, 39, 3, P.s1);
      if (o.lit) {
        for (let i = 0; i < 9; i++) {
          const fx = 14 + i * 2.4;
          const fh = 6 + Math.abs(Math.sin(t * (5 + i % 3) + i * 1.7)) * 9;
          G.rect(c, fx, 37 - fh, 2, fh, P.f0);
          G.rect(c, fx, 37 - fh * 0.75, 2, fh * 0.75, P.f1);
          G.rect(c, fx + 0.5, 37 - fh * 0.45, 1, fh * 0.45, P.f2);
        }
        G.hl(c, 14, 36, 20, P.f3);
        for (let i = 0; i < 3; i++) { const sy = 33 - ((t * 20 + i * 9) % 18); G.px(c, 18 + i * 6 + Math.sin(t * 3 + i) * 2, sy, P.f2); }
      }
      // Kaminbesteck
      G.vl(c, 44, 24, 18, P.s1); G.px(c, 44, 23, P.y2);
    },
    light: o => o.lit ? [{ x: 24, y: 34, r: 95, c: [255, 140, 70], i: 1.0, flick: 2 }] : []
  });

  def('birdcage', {
    w: 16, h: 34, foot: [4, 29, 8, 5],
    key: () => 'birdcage',
    draw(c) {
      G.shadow(c, 8, 33, 6, 2);
      G.vl(c, 7, 14, 18, P.y1); G.vl(c, 8, 14, 18, P.y2);
      G.hl(c, 4, 32, 8, P.y1); G.hl(c, 5, 31, 6, P.y2);
      // Käfig
      G.hl(c, 2, 14, 12, P.y2); G.hl(c, 2, 13, 12, P.y1);
      for (let x = 2; x < 14; x += 2) {
        const top = 5 + Math.round(Math.abs(x - 7.5) * 0.7);
        G.vl(c, x, top, 13 - top, P.y2);
      }
      G.hl(c, 4, 4, 8, P.y3); G.px(c, 7, 2, P.y3); G.px(c, 8, 2, P.y3); G.vl(c, 7, 1, 2, P.y2);
      G.hl(c, 3, 9, 10, P.y1);
      G.hl(c, 4, 11, 6, P.w3); // Stange
      G.rect(c, 5, 15, 6, 2, P.y3); // Schild
    }
  });

  def('globe', {
    w: 16, h: 24, foot: [3, 19, 10, 5],
    key: () => 'globe',
    draw(c) {
      G.shadow(c, 8, 23, 6, 2);
      G.rect(c, 4, 21, 8, 2, P.w2); G.vl(c, 7, 14, 7, P.w3); G.vl(c, 8, 14, 7, P.w1);
      G.circle(c, 8, 8, 6, P.b2);
      G.rect(c, 4, 5, 4, 3, P.g3); G.rect(c, 8, 9, 3, 3, P.g3); G.px(c, 5, 10, P.g3); G.rect(c, 9, 4, 2, 2, P.p2);
      G.px(c, 5, 4, P.b4); G.px(c, 4, 5, P.b4);
      G.ring(c, 8, 8, 7, P.y2);
      G.vl(c, 8, 0, 2, P.y3);
    }
  });

  def('sidetable', {
    w: 14, h: 18, foot: [2, 13, 10, 5], anim: true,
    draw(c, o, t) {
      G.shadow(c, 7, 17, 5, 2);
      G.vl(c, 3, 8, 9, P.w1); G.vl(c, 10, 8, 9, P.w1);
      G.rect(c, 1, 6, 12, 3, P.w3); G.hl(c, 1, 6, 12, P.w5);
      if (o.item === 'lamp') {
        G.rect(c, 5, 4, 4, 2, P.y1); G.vl(c, 6, 0, 4, P.y2);
        G.rect(c, 3, -2 + 2, 8, 3, P.r2); G.hl(c, 3, 0, 8, P.r3);
      } else if (o.item === 'musicbox') {
        G.rect(c, 3, 2, 8, 4, P.w4); G.hl(c, 3, 2, 8, P.w5); G.rect(c, 3, 4, 8, 1, P.y2);
        if (o.open) { G.rect(c, 3, -1 + 1, 8, 2, P.w3); G.px(c, 7, 3, P.y4); }
        G.px(c, 7, 3, o.open ? P.y4 : P.y3);
      } else if (o.item === 'decanter') {
        G.rect(c, 5, 1, 4, 5, P.r2); G.px(c, 6, 0, P.b5); G.px(c, 6, 2, P.r4);
      } else if (o.item === 'candle') {
        AH.candle(c, 7, 6, 4, true, t);
      }
    },
    light: o => o.item === 'lamp' ? [{ x: 7, y: 3, r: 34, c: [255, 170, 110], i: 0.6 }] :
      o.item === 'candle' ? [{ x: 7, y: 0, r: 30, c: [255, 170, 100], i: 0.55, flick: 1 }] : []
  });

  def('cabinet', {
    w: 24, h: 30, foot: [0, 22, 24, 8],
    key: o => 'cab' + (o.open ? 1 : 0) + (o.v || ''),
    draw(c, o) {
      G.shadow(c, 12, 29, 12, 2);
      G.rect(c, 0, 2, 24, 27, P.w1); G.rect(c, 1, 3, 22, 25, P.w2);
      G.hl(c, 0, 2, 24, P.w4); G.rect(c, 0, 0, 24, 3, P.w3); G.hl(c, 0, 0, 24, P.w5);
      if (o.v === 'glass') {
        G.rect(c, 3, 5, 18, 14, P.b0); G.vl(c, 12, 5, 14, P.w1);
        G.hl(c, 3, 12, 18, P.w1);
        for (let i = 0; i < 4; i++) { G.rect(c, 4 + i * 4, 8, 2, 4, [P.g4, P.r3, P.b4, P.y3][i]); G.rect(c, 4 + i * 4, 15, 2, 4, [P.p3, P.g3, P.r2, P.b3][i]); }
        G.px(c, 4, 6, P.b5);
      } else {
        G.rect(c, 3, 5, 8, 14, P.w3); G.rect(c, 13, 5, 8, 14, P.w3);
        G.frame(c, 4, 6, 6, 12, P.w1); G.frame(c, 14, 6, 6, 12, P.w1);
        G.px(c, 10, 12, P.y3); G.px(c, 13, 12, P.y3);
      }
      G.rect(c, 3, 21, 18, 5, P.w3); G.px(c, 12, 23, P.y3);
      if (o.open) { G.rect(c, 3, 21, 18, 5, P.k0); G.rect(c, 3, 25, 18, 3, P.w3); }
    }
  });

  /* ============================================================ BIBLIOTHEK */
  def('bookshelf', {
    foot: null, layer: 'sorted',
    size: o => [o.bw || 32, o.bh || 56],
    key: o => 'shelf' + (o.bw || 32) + 'x' + (o.bh || 56) + (o.seed || 0) + (o.page ? 1 : 0) + (o.ladder ? 1 : 0),
    footOf: o => [0, (o.bh || 56) - 12, o.bw || 32, 12],
    draw(c, o) {
      const w = o.bw || 32, h = o.bh || 56, seed = o.seed || 1;
      G.shadow(c, w / 2, h - 1, w / 2, 2, 0.4);
      G.rect(c, 0, 0, w, h, P.w0);
      G.rect(c, 1, 1, w - 2, h - 2, P.w2);
      G.rect(c, 3, 4, w - 6, h - 8, P.w0);
      G.hl(c, 0, 0, w, P.w4); G.rect(c, 0, 1, w, 3, P.w3); G.hl(c, 0, 3, w, P.w1);
      const shelves = Math.max(3, Math.floor((h - 8) / 11));
      const sh = (h - 8) / shelves;
      for (let i = 0; i < shelves; i++) {
        const y = Math.round(4 + i * sh);
        AH.books(c, 3, y + 1, w - 6, Math.round(sh) - 2, seed * 31 + i);
        G.rect(c, 2, Math.round(4 + (i + 1) * sh) - 1, w - 4, 2, P.w3);
        G.hl(c, 2, Math.round(4 + (i + 1) * sh) - 1, w - 4, P.w4);
      }
      if (o.page) { G.rect(c, Math.floor(w / 2) - 1, 14, 3, 5, P.p4); G.px(c, Math.floor(w / 2), 13, P.p3); }
      if (o.ladder) {
        G.vl(c, w - 9, -6 + 6, h, P.w4); G.vl(c, w - 4, 0, h, P.w4);
        for (let y = 4; y < h; y += 5) G.hl(c, w - 9, y, 6, P.w5);
      }
      G.vl(c, 1, 1, h - 2, P.w3); G.vl(c, w - 2, 1, h - 2, P.w1);
    }
  });

  // Regal der Grammatik mit sechs farbigen Büchern; o.pulled = [Indizes]
  RH.GBOOKS = [
    { col: P.k2, hi: P.s3, name: 'NOX AETERNA', sub: 'Von der ewigen Nacht' },
    { col: P.g2, hi: P.g4, name: 'SILVA OBSCURA', sub: 'Vom dunklen Wald' },
    { col: P.b2, hi: P.b4, name: 'MARE TENEBRARUM', sub: 'Vom Meer der Finsternis' },
    { col: P.y2, hi: P.y4, name: 'AURUM SOLIS', sub: 'Vom Gold der Sonne' },
    { col: P.r2, hi: P.r4, name: 'SANGUIS ET CINIS', sub: 'Von Blut und Asche' },
    { col: P.p3, hi: P.wh, name: 'LUX PRIMA', sub: 'Vom ersten Licht' }
  ];
  def('gshelf', {
    w: 32, h: 56, layer: 'sorted', foot: [0, 44, 32, 12],
    key: o => 'gshelf' + (o.pulled || []).join('') + (o.solved ? 1 : 0),
    draw(c, o) {
      A.bookshelf.draw(c, { bw: 32, bh: 56, seed: 77 });
      // mittleres Brett leeren und Spezialbücher setzen
      const y0 = 4 + Math.round((56 - 8) / 4) * 1;
      G.rect(c, 3, y0, 26, 10, P.w0);
      const pulled = o.pulled || [];
      RH.GBOOKS.forEach((b, i) => {
        const x = 4 + i * 4;
        const out = pulled.includes(i) || o.solved;
        G.rect(c, x, y0 + 1 + (out ? 1 : 0), 3, 9, b.col);
        G.vl(c, x, y0 + 1 + (out ? 1 : 0), 9, b.hi);
        G.hl(c, x, y0 + 3 + (out ? 1 : 0), 3, P.y3);
        if (out) G.hl(c, x, y0 + 10, 3, P.k0);
      });
      // Messingplakette
      G.rect(c, 9, 1, 14, 4, P.y2); G.hl(c, 9, 1, 14, P.y4); G.frame(c, 9, 1, 14, 4, P.y0);
      G.hl(c, 11, 3, 10, P.y0);
    }
  });

  def('vitrine', {
    w: 26, h: 28, foot: [1, 17, 24, 11], anim: true,
    draw(c, o, t) {
      G.shadow(c, 13, 27, 12, 2, 0.4);
      // Sockel
      G.rect(c, 1, 15, 24, 12, P.w1); G.rect(c, 2, 16, 22, 10, P.w2); G.hl(c, 2, 16, 22, P.w4);
      G.rect(c, 10, 19, 6, 4, P.y1); G.frame(c, 10, 19, 6, 4, P.y0); // Schild
      // Glas
      G.rect(c, 2, 2, 22, 14, P.b0);
      c.globalAlpha = 0.5; G.rect(c, 3, 3, 20, 12, P.b2); c.globalAlpha = 1;
      // Samtkissen
      G.rect(c, 6, 11, 14, 4, P.r1); G.hl(c, 6, 11, 14, P.r3);
      if (!o.empty) {
        const gl = Math.sin(t * 2) > 0.7;
        G.circle(c, 13, 9, 3, P.y2); G.ring(c, 13, 9, 3, P.y1); G.px(c, 12, 8, gl ? P.wh : P.y4);
      }
      // Rahmen
      G.frame(c, 1, 1, 24, 16, P.y1);
      G.hl(c, 1, 1, 24, P.y3);
      if (!o.open) { G.line(c, 4, 3, 8, 3, P.b5); G.line(c, 4, 4, 5, 4, P.b5); }
      else { G.rect(c, 1, -3 + 3, 24, 2, P.y2); G.hl(c, 2, 0, 22, P.b5); }
      // Schloss
      G.rect(c, 12, 15, 2, 2, o.open ? P.y4 : P.y3);
    }
  });

  def('lectern', {
    w: 16, h: 28, foot: [3, 22, 10, 6], anim: true,
    draw(c, o, t) {
      G.shadow(c, 8, 27, 6, 2);
      G.rect(c, 4, 25, 8, 2, P.w1); G.rect(c, 6, 12, 4, 13, P.w2); G.vl(c, 6, 12, 13, P.w4);
      // geneigte Platte
      G.rect(c, 1, 6, 14, 7, P.w3); G.hl(c, 1, 6, 14, P.w5); G.hl(c, 1, 12, 14, P.w1);
      // offenes Buch
      G.rect(c, 2, 4, 12, 6, P.p4); G.vl(c, 8, 4, 6, P.p1);
      for (let y = 5; y < 9; y++) { G.hl(c, 3, y, 4, P.p1); G.hl(c, 9, y, 4, P.p1); }
      if (o.candle) AH.candle(c, 14, 6, 3, true, t);
    },
    light: o => o.candle ? [{ x: 14, y: 2, r: 34, c: [255, 175, 100], i: 0.6, flick: 1 }] : []
  });

  def('catalog', {
    w: 34, h: 32, foot: [0, 22, 34, 10],
    key: () => 'catalog',
    draw(c) {
      G.shadow(c, 17, 31, 17, 2, 0.4);
      G.rect(c, 0, 2, 34, 28, P.w1); G.rect(c, 1, 3, 32, 26, P.w3);
      G.rect(c, 0, 0, 34, 3, P.w4); G.hl(c, 0, 0, 34, P.w5);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) {
        const x = 2 + k * 5, y = 4 + r * 5;
        G.rect(c, x, y, 4, 4, P.w2); G.hl(c, x, y, 4, P.w4);
        G.px(c, x + 1, y + 1, P.p3); G.px(c, x + 2, y + 1, P.p3);
        G.px(c, x + 1, y + 3, P.y2); G.px(c, x + 2, y + 3, P.y2);
      }
      G.rect(c, 2, 29, 3, 2, P.w0); G.rect(c, 29, 29, 3, 2, P.w0);
    }
  });

  def('readtable', {
    w: 56, h: 26, foot: [1, 10, 54, 14], anim: true,
    draw(c, o, t) {
      G.shadow(c, 28, 24, 28, 3, 0.4);
      G.vl(c, 3, 12, 12, P.w1); G.vl(c, 52, 12, 12, P.w1); G.vl(c, 4, 12, 11, P.w2); G.vl(c, 51, 12, 11, P.w2);
      G.rect(c, 0, 4, 56, 9, P.w2); G.rect(c, 0, 4, 56, 7, P.w3); G.hl(c, 0, 4, 56, P.w5); G.hl(c, 0, 12, 56, P.w0);
      // grüne Lampen
      for (const lx of (o.lamps || [12, 44])) {
        G.rect(c, lx - 2, 7, 5, 2, P.y1); G.vl(c, lx, 2, 5, P.y2);
        G.rect(c, lx - 5, -1 + 1, 11, 3, P.g2); G.hl(c, lx - 5, 0, 11, P.g4); G.hl(c, lx - 4, 3, 9, P.f3);
      }
      // Bücherstapel
      G.rect(c, 22, 5, 7, 2, P.r2); G.rect(c, 23, 3, 6, 2, P.b2); G.rect(c, 22, 1, 7, 2, P.g2);
      G.rect(c, 31, 6, 8, 4, P.p4); G.vl(c, 35, 6, 4, P.p1);
      if (o.lupe) { G.ring(c, 18, 8, 2, P.y3); G.px(c, 18, 8, P.b5); G.line(c, 20, 10, 23, 11, P.w1); }
      if (o.extra === 'candle') AH.candle(c, 46, 9, 3, true, t);
    },
    light: o => (o.lamps || [12, 44]).map(lx => ({ x: lx, y: 5, r: 40, c: [255, 210, 140], i: 0.7 }))
  });

  def('ladder', {
    w: 12, h: 52, layer: 'sorted', foot: [0, 48, 12, 4],
    key: () => 'ladder',
    draw(c) {
      G.vl(c, 1, 0, 52, P.w4); G.vl(c, 10, 0, 52, P.w4); G.vl(c, 2, 0, 52, P.w2); G.vl(c, 11, 0, 52, P.w2);
      for (let y = 3; y < 50; y += 6) { G.hl(c, 1, y, 10, P.w5); G.hl(c, 1, y + 1, 10, P.w1); }
    }
  });

  /* ============================================================ SPEISESAAL */
  def('dtable', {
    w: 160, h: 40, foot: [2, 10, 156, 26], anim: true,
    draw(c, o, t) {
      G.shadow(c, 80, 37, 80, 4, 0.45);
      for (const x of [6, 76, 150]) { G.rect(c, x, 26, 4, 12, P.w1); G.vl(c, x, 26, 12, P.w3); }
      G.rect(c, 0, 4, 160, 26, P.w1);
      G.rect(c, 1, 5, 158, 23, P.w3);
      G.hl(c, 1, 5, 158, P.w5);
      G.hl(c, 0, 29, 160, P.w0);
      for (let x = 4; x < 156; x += 12) G.hl(c, x, 18 + (x % 24 ? 1 : 0), 6, P.w2);
      // Läufer
      G.rect(c, 4, 13, 152, 8, P.r1); G.rect(c, 4, 14, 152, 6, P.r2);
      G.hl(c, 4, 14, 152, P.y1); G.hl(c, 4, 19, 152, P.y1);
      // Gedecke
      const seats = [24, 80, 136];
      for (const sx of seats) {
        for (const sy of [9, 24]) {
          G.ellipse(c, sx, sy, 4, 2, P.s6); G.ellipse(c, sx, sy, 2, 1, P.wh);
          G.vl(c, sx - 7, sy - 2, 4, P.s5); G.vl(c, sx + 7, sy - 2, 4, P.s5);
          G.rect(c, sx + 9, sy - 3, 2, 3, P.r3); G.px(c, sx + 9, sy - 3, P.b5);
        }
      }
      // Tischkarten (wenn platziert)
      if (o.cards) {
        o.cards.forEach((v, i) => {
          if (v < 0) return;
          const sx = seats[i % 3], sy = i < 3 ? 13 : 20;
          G.rect(c, sx - 3, sy - 1, 7, 3, P.p4); G.hl(c, sx - 2, sy, 5, P.k3);
        });
      }
      // Kandelaber
      for (const cx of [52, 108]) {
        G.rect(c, cx - 1, 6, 3, 10, P.s5); G.vl(c, cx - 1, 6, 10, P.s6); G.rect(c, cx - 3, 15, 7, 2, P.s4);
        G.hl(c, cx - 5, 7, 11, P.s5);
        AH.candle(c, cx - 5, 7, 4, true, t); AH.candle(c, cx + 5, 7, 4, true, t + 1); AH.candle(c, cx, 5, 5, true, t + 2);
      }
      // Kästchen mit Tischkarten
      G.rect(c, 74, 15, 12, 6, P.w4); G.hl(c, 74, 15, 12, P.w6); G.rect(c, 74, 18, 12, 1, P.y2);
      if (o.compartment) { G.rect(c, 70, 22, 20, 6, P.k0); G.rect(c, 71, 23, 18, 4, P.r1); if (!o.empty) { G.circle(c, 77, 25, 2, P.y3); G.rect(c, 81, 24, 5, 2, P.s4); } }
    },
    light: () => [{ x: 52, y: 2, r: 70, c: [255, 180, 110], i: 0.85, flick: 1 }, { x: 108, y: 2, r: 70, c: [255, 180, 110], i: 0.85, flick: 1 }]
  });

  def('sideboard', {
    w: 44, h: 26, foot: [0, 14, 44, 12], anim: true,
    draw(c, o, t) {
      G.shadow(c, 22, 25, 22, 2, 0.4);
      G.rect(c, 0, 8, 44, 17, P.w1); G.rect(c, 1, 9, 42, 15, P.w2);
      G.rect(c, 0, 6, 44, 3, P.w4); G.hl(c, 0, 6, 44, P.w6);
      for (let k = 0; k < 3; k++) { const x = 3 + k * 13; G.rect(c, x, 11, 12, 11, P.w3); G.frame(c, x + 1, 12, 10, 9, P.w1); G.px(c, x + 6, 16, P.y3); }
      if (o.open) { G.rect(c, 3, 11, 12, 11, P.k0); }
      // Kerzenschale & Karaffe
      G.rect(c, 6, 4, 10, 2, P.s5); G.hl(c, 6, 4, 10, P.s6); AH.candle(c, 11, 4, 3, true, t);
      G.rect(c, 30, 0, 4, 6, P.r2); G.px(c, 31, 1, P.r4); G.rect(c, 31, -1 + 1, 2, 1, P.b5);
      G.rect(c, 36, 3, 3, 3, P.b5);
      if (o.note) { G.rect(c, 18, 3, 8, 4, P.p4); G.hl(c, 19, 4, 6, P.p1); G.hl(c, 19, 5, 5, P.p1); }
    },
    light: () => [{ x: 11, y: 0, r: 34, c: [255, 175, 100], i: 0.55, flick: 1 }]
  });
})();
