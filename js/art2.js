/* =========================================================================
   RABENHORST – Objektgrafiken Teil 2 (Innenhof, Kapelle, Krypta, Galerie,
   Musikzimmer, Labor, Observatorium, Sanktum)
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, H = U.hash;
  const A = RH.ART, def = RH.artDef, AH = RH.artHelp;

  /* ============================================================= INNENHOF */
  def('fountain', {
    w: 64, h: 48, foot: [2, 22, 60, 24], anim: true,
    draw(c, o, t) {
      G.shadow(c, 32, 44, 31, 4, 0.3);
      // Becken (achteckig angedeutet)
      G.ellipse(c, 32, 33, 31, 13, P.s2);
      G.ellipse(c, 32, 32, 30, 12, P.s4);
      G.ellipse(c, 32, 31, 26, 9, P.s3);
      G.ellipse(c, 32, 31, 25, 8, P.b4);
      // Eis
      for (let y = 23; y < 40; y++) for (let x = 7; x < 58; x++) {
        const dx = (x - 32) / 25, dy = (y - 31) / 8;
        if (dx * dx + dy * dy < 1) { const n = H(x, y, 3); G.px(c, x, y, n < 0.3 ? P.b5 : n < 0.8 ? P.n1 : P.n2); }
      }
      G.line(c, 14, 30, 22, 34, P.n3); G.line(c, 40, 28, 50, 32, P.b4);
      // Schnee auf dem Rand
      for (let x = 2; x < 62; x++) { const yy = 32 - Math.round(12 * Math.sqrt(Math.max(0, 1 - ((x - 32) / 30) ** 2))); G.px(c, x, yy, P.n3); if (H(x, 1, 5) < 0.6) G.px(c, x, yy + 1, P.n2); }
      // Säule mit Rabenfigur
      G.rect(c, 28, 10, 8, 22, P.s3); G.vl(c, 28, 10, 22, P.s5); G.vl(c, 35, 10, 22, P.s1);
      G.rect(c, 25, 8, 14, 3, P.s4); G.hl(c, 25, 8, 14, P.n3);
      // Steinrabe
      G.rect(c, 29, 2, 7, 6, P.s2); G.rect(c, 33, 0, 4, 3, P.s2); G.px(c, 37, 1, P.s1); G.px(c, 34, 1, P.s0);
      G.rect(c, 26, 5, 4, 2, P.s2); G.hl(c, 30, 2, 5, P.n3); G.hl(c, 33, 0, 3, P.n3);
      // Eiszapfen
      for (let i = 0; i < 5; i++) G.vl(c, 27 + i * 2, 11, 2 + (i % 2) * 2, P.n2);
    }
  });

  def('orator', {
    w: 24, h: 44, foot: [3, 34, 18, 10], anim: true,
    draw(c, o, t) {
      G.shadow(c, 12, 43, 10, 2, 0.35);
      // Sockel
      G.rect(c, 3, 26, 18, 17, P.s2); G.rect(c, 4, 26, 16, 16, P.s3); G.vl(c, 4, 26, 16, P.s4);
      G.rect(c, 2, 24, 20, 3, P.s4); G.hl(c, 2, 24, 20, P.n3); G.rect(c, 2, 41, 20, 3, P.s1);
      G.rect(c, 7, 31, 10, 5, P.s1); G.hl(c, 8, 33, 8, P.y1);
      // Kopf (groß, Stein)
      G.rect(c, 4, 14, 16, 10, P.s3); // Schultern/Toga
      G.line(c, 5, 15, 14, 23, P.s2); G.hl(c, 4, 14, 16, P.s4);
      G.rect(c, 7, 2, 10, 13, P.s4); G.vl(c, 7, 2, 13, P.s5); G.vl(c, 16, 3, 12, P.s2);
      G.rect(c, 6, 1, 12, 3, P.s3); G.hl(c, 6, 0, 12, P.n3); G.hl(c, 7, 1, 10, P.n2);
      // Augen
      const glow = o.awake ? (0.6 + 0.4 * Math.sin(t * 3)) : 0;
      const ec = o.awake ? (glow > 0.7 ? P.y4 : P.y3) : P.s1;
      G.px(c, 9, 7, ec); G.px(c, 14, 7, ec); G.px(c, 10, 7, o.awake ? P.y2 : P.s2);
      G.vl(c, 12, 7, 3, P.s3);
      // Mund
      if (o.open) { G.rect(c, 9, 11, 6, 3, P.k0); if (!o.empty) G.px(c, 12, 12, P.y3); }
      else G.hl(c, 10, 12, 4, P.s1);
    },
    light: o => o.awake ? [{ x: 12, y: 8, r: 26, c: [255, 210, 120], i: 0.45 }] : []
  });

  def('grave', {
    w: 16, h: 22, foot: [2, 16, 12, 6],
    key: o => 'grave' + (o.v || 0),
    draw(c, o) {
      G.shadow(c, 8, 21, 7, 2, 0.3);
      const v = o.v || 0;
      const col = v === 2 ? P.s4 : P.s3;
      if (v === 1) {
        // Kreuz
        G.rect(c, 6, 2, 4, 18, col); G.rect(c, 2, 6, 12, 4, col); G.vl(c, 6, 2, 18, P.s5); G.hl(c, 2, 6, 12, P.s5);
        G.hl(c, 6, 1, 4, P.n3); G.hl(c, 2, 5, 12, P.n3);
      } else {
        for (let y = 0; y < 18; y++) { const ins = y < 5 ? Math.round(5 - Math.sqrt(25 - (5 - y) ** 2)) : 0; G.rect(c, 2 + ins, 2 + y, 12 - ins * 2, 1, col); }
        G.vl(c, 2, 7, 13, P.s5); G.vl(c, 13, 7, 13, P.s1);
        G.hl(c, 5, 6, 6, P.s1); G.hl(c, 5, 9, 6, P.s1); G.hl(c, 6, 11, 4, P.s1); G.hl(c, 5, 14, 6, P.s1);
        for (let x = 3; x < 13; x++) if (H(x, v, 2) < 0.8) G.px(c, x, 2 + (x < 5 || x > 10 ? 2 : 0), P.n3);
        G.hl(c, 4, 2, 8, P.n3); G.hl(c, 5, 1, 6, P.n2);
      }
      G.rect(c, 0, 19, 16, 3, P.n2); G.hl(c, 0, 19, 16, P.n3);
      if (o.flowers) { G.px(c, 4, 18, P.r3); G.px(c, 5, 17, P.r4); G.px(c, 6, 18, P.r3); G.px(c, 5, 19, P.g2); }
    }
  });

  def('fence', {
    layer: 'sorted', foot: null,
    size: o => [o.fw || 16, 16],
    footOf: o => [0, 12, o.fw || 16, 4],
    key: o => 'fence' + (o.fw || 16) + (o.vert ? 'v' : ''),
    draw(c, o) {
      const w = o.fw || 16;
      if (o.vert) {
        G.vl(c, 7, 0, 16, P.k2); G.vl(c, 8, 0, 16, P.s1);
        for (let y = 1; y < 16; y += 4) { G.rect(c, 5, y, 6, 1, P.k2); }
        G.px(c, 8, 0, P.n3);
        return;
      }
      G.hl(c, 0, 5, w, P.k2); G.hl(c, 0, 12, w, P.k2); G.hl(c, 0, 4, w, P.n2);
      for (let x = 1; x < w; x += 3) { G.vl(c, x, 2, 13, P.k2); G.px(c, x, 1, P.s2); G.px(c, x, 0, P.n3); }
    }
  });

  def('tree', {
    w: 48, h: 64, foot: [20, 56, 8, 6],
    key: o => 'tree' + (o.seed || 0),
    draw(c, o) {
      const s = o.seed || 1;
      G.shadow(c, 24, 61, 14, 3, 0.3);
      G.rect(c, 21, 36, 6, 26, P.k2); G.vl(c, 21, 36, 26, P.w1); G.vl(c, 26, 36, 26, P.k1);
      G.rect(c, 19, 58, 10, 3, P.k2);
      const branch = (x, y, a, len, d) => {
        if (d > 4 || len < 3) return;
        const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len;
        G.line(c, x, y, x2, y2, d < 2 ? P.k2 : P.w0);
        if (d < 2) G.line(c, x + 1, y, x2 + 1, y2, P.k2);
        if (Math.sin(a) < -0.3 && H(Math.round(x2), Math.round(y2), s) < 0.7) { G.px(c, x2, y2 - 1, P.n3); G.px(c, x2 - 1, y2 - 1, P.n2); }
        const n = 2;
        for (let i = 0; i < n; i++) branch(x2, y2, a + (i === 0 ? -0.5 : 0.45) + (H(d, i, s) - 0.5) * 0.4, len * 0.7, d + 1);
      };
      branch(24, 38, -Math.PI / 2, 14, 0);
      branch(23, 44, -Math.PI / 2 - 0.9, 10, 1);
      branch(25, 42, -Math.PI / 2 + 0.9, 11, 1);
    }
  });

  def('lamppost', {
    w: 10, h: 40, foot: [3, 36, 4, 4], anim: true,
    draw(c, o, t) {
      G.shadow(c, 5, 39, 4, 1.5, 0.3);
      G.vl(c, 4, 10, 29, P.k2); G.vl(c, 5, 10, 29, P.s1);
      G.rect(c, 2, 37, 6, 3, P.k2);
      G.rect(c, 1, 2, 8, 9, P.k2);
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + o.x);
      G.rect(c, 2, 3, 6, 7, fl > 0.92 ? P.f3 : P.f2);
      G.px(c, 4, 5, P.f3); G.px(c, 5, 6, P.wh);
      G.vl(c, 4, 3, 7, P.k2);
      G.rect(c, 0, 0, 10, 3, P.k2); G.hl(c, 0, 0, 10, P.n3); G.hl(c, 1, 1, 8, P.n2);
    },
    light: () => [{ x: 5, y: 6, r: 62, c: [255, 190, 110], i: 0.85, flick: 0.4 }]
  });

  def('shed', {
    w: 60, h: 48, foot: [2, 26, 56, 22],
    key: o => 'shed' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 30, 46, 30, 3, 0.35);
      // Wände
      G.rect(c, 4, 18, 52, 28, P.w1);
      for (let x = 5; x < 55; x += 4) { G.rect(c, x, 19, 3, 27, P.w2); G.vl(c, x, 19, 27, P.w3); }
      // Dach
      for (let y = 0; y < 18; y++) { const ins = Math.round((18 - y) * 0.2); G.rect(c, ins, y, 60 - ins * 2, 1, y < 7 ? (H(y, 1, 2) < 0.5 ? P.n3 : P.n2) : P.s1); }
      for (let x = 2; x < 58; x += 5) G.vl(c, x, 8, 10, P.s0);
      G.hl(c, 0, 17, 60, P.k1);
      for (let x = 2; x < 58; x++) if (H(x, 3, 3) < 0.5) G.px(c, x, 18, P.n2);
      // Tür
      G.rect(c, 22, 26, 16, 20, o.open ? P.k0 : P.w3);
      if (!o.open) { G.frame(c, 22, 26, 16, 20, P.w0); G.line(c, 23, 27, 37, 45, P.w2); G.rect(c, 34, 35, 2, 2, P.s4); }
      // Holzstapel
      for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { G.circle(c, 45 + k * 4 + (r & 1) * 2, 42 - r * 4, 2, P.w4); G.px(c, 45 + k * 4 + (r & 1) * 2, 42 - r * 4, P.w2); }
      G.hl(c, 43, 31, 14, P.n2);
    }
  });

  def('bench', {
    w: 34, h: 18, foot: [1, 10, 32, 8],
    key: o => 'bench' + (o.snow ? 1 : 0) + (o.page ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 17, 17, 16, 2, 0.3);
      G.vl(c, 3, 9, 8, P.k2); G.vl(c, 30, 9, 8, P.k2);
      G.rect(c, 1, 0, 32, 5, P.w2); G.hl(c, 1, 0, 32, P.w4); G.hl(c, 1, 2, 32, P.w1);
      G.rect(c, 1, 7, 32, 4, P.w3); G.hl(c, 1, 7, 32, P.w5);
      if (o.snow) { G.hl(c, 1, 6, 32, P.n3); G.hl(c, 2, 7, 30, P.n2); G.hl(c, 1, 0, 32, P.n3); }
      if (o.page) { G.rect(c, 13, 14, 6, 3, P.p3); G.px(c, 14, 15, P.p0); }
    }
  });

  def('bush', {
    w: 22, h: 16, foot: [1, 8, 20, 8],
    key: o => 'bush' + (o.seed || 0),
    draw(c, o) {
      G.shadow(c, 11, 15, 10, 2, 0.3);
      G.ellipse(c, 11, 9, 10, 6, P.g0);
      G.ellipse(c, 11, 8, 9, 5, P.g1);
      for (let i = 0; i < 30; i++) G.px(c, 3 + H(i, 1, o.seed || 1) * 16, 4 + H(i, 2, o.seed || 1) * 9, P.g2);
      G.ellipse(c, 11, 4, 8, 2, P.n2); G.hl(c, 5, 3, 12, P.n3);
    }
  });

  def('towerdoor', {
    w: 28, h: 64, layer: 'wall', foot: null, anim: true,
    draw(c, o, t) {
      // Turmuhr über der Tür
      G.circle(c, 14, 12, 11, P.s1);
      G.circle(c, 14, 12, 10, P.p3);
      G.circle(c, 14, 12, 9, P.p4);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.px(c, 14 + Math.round(Math.sin(a) * 8), 12 - Math.round(Math.cos(a) * 8), P.k1); }
      const hm = o.running ? (t / 60) : 0;
      const mm = o.running ? (50 + hm) % 60 : 50, hh = o.running ? 2 : 2;
      const am = mm / 60 * Math.PI * 2, ah = (hh + mm / 60) / 12 * Math.PI * 2;
      G.line(c, 14, 12, 14 + Math.round(Math.sin(am) * 7), 12 - Math.round(Math.cos(am) * 7), P.k0);
      G.line(c, 14, 12, 14 + Math.round(Math.sin(ah) * 4), 12 - Math.round(Math.cos(ah) * 4), P.k0);
      G.hl(c, 4, 1, 20, P.n3);
      // Tür
      const y0 = 26;
      for (let y = 0; y < 38; y++) { const ins = AH.archInset(y, 28, 8); G.rect(c, ins, y0 + y, 28 - ins * 2, 1, P.s3); }
      for (let y = 2; y < 38; y++) { const ins = AH.archInset(y - 2, 22, 7) + 3; G.rect(c, ins, y0 + y, 28 - ins * 2, 1, o.open ? P.k0 : P.w2); }
      if (!o.open) {
        for (let x = 6; x < 24; x += 4) G.vl(c, x, y0 + 4, 34, P.w1);
        G.hl(c, 3, y0 + 12, 22, P.s1); G.hl(c, 3, y0 + 28, 22, P.s1);
        if (o.locked) {
          // Zahlenschloss
          G.ring(c, 14, y0 + 17, 2, P.s4); G.rect(c, 11, y0 + 18, 7, 7, P.s3); G.frame(c, 11, y0 + 18, 7, 7, P.k1);
          for (let k = 0; k < 4; k++) G.vl(c, 12 + k * 1.5, y0 + 20, 3, P.s5);
        }
      }
    }
  });

  /* =============================================================== KAPELLE */
  def('pew', {
    w: 80, h: 18, foot: [0, 4, 80, 13],
    key: () => 'pew',
    draw(c) {
      G.shadow(c, 40, 17, 40, 2, 0.35);
      G.rect(c, 0, 0, 80, 7, P.w1); G.rect(c, 1, 1, 78, 5, P.w3); G.hl(c, 1, 1, 78, P.w5);
      G.rect(c, 0, 9, 80, 6, P.w2); G.hl(c, 0, 9, 80, P.w4);
      G.rect(c, 0, 0, 3, 17, P.w2); G.rect(c, 77, 0, 3, 17, P.w2); G.vl(c, 0, 0, 17, P.w4);
      for (let x = 12; x < 76; x += 16) G.rect(c, x, 2, 6, 2, P.r2);
    }
  });

  def('altar', {
    w: 64, h: 30, foot: [0, 10, 64, 20], anim: true,
    draw(c, o, t) {
      G.shadow(c, 32, 28, 32, 3, 0.4);
      G.rect(c, 0, 6, 64, 23, P.s2); G.rect(c, 1, 7, 62, 21, P.s4); G.hl(c, 1, 7, 62, P.s5);
      // Tuch
      G.rect(c, 4, 6, 56, 14, P.r2); G.hl(c, 4, 6, 56, P.r3);
      G.hl(c, 4, 19, 56, P.y2); G.hl(c, 4, 18, 56, P.y1);
      G.rect(c, 28, 8, 8, 10, P.y2); G.rect(c, 31, 9, 2, 8, P.p4); G.rect(c, 29, 11, 6, 2, P.p4);
      for (const x of [7, 14, 50, 57]) AH.candle(c, x, 7, 5, true, t + x);
      G.rect(c, 18, 2, 8, 5, P.r1); G.rect(c, 19, 3, 6, 3, P.p4);
      if (o.seal) { G.circle(c, 44, 4, 2, P.y3); G.px(c, 43, 3, P.y4); }
    },
    light: () => [{ x: 32, y: 2, r: 60, c: [255, 180, 110], i: 0.8, flick: 1 }]
  });

  def('crystal', {
    w: 16, h: 26, foot: [3, 20, 10, 6], anim: true,
    draw(c, o, t) {
      G.shadow(c, 8, 25, 6, 2);
      G.rect(c, 4, 12, 8, 13, P.s3); G.vl(c, 4, 12, 13, P.s5); G.vl(c, 11, 12, 13, P.s1);
      G.rect(c, 3, 11, 10, 2, P.s4); G.rect(c, 3, 23, 10, 2, P.s2);
      const lit = o.lit;
      const cc = lit ? [P.wh, P.b5, P.y4] : [P.b3, P.b2, P.b4];
      G.rect(c, 6, 3, 4, 8, cc[1]); G.vl(c, 6, 3, 8, cc[0]); G.px(c, 7, 1, cc[2]); G.px(c, 8, 2, cc[0]);
      G.px(c, 7, 2, cc[1]); G.px(c, 9, 4, cc[2]);
      if (lit) { const s = Math.sin(t * 6) > 0 ? 1 : 0; G.px(c, 3 - s, 5, P.wh); G.px(c, 12 + s, 4, P.wh); G.px(c, 8, 0 - s, P.wh); }
    },
    light: o => [{ x: 8, y: 5, r: o.lit ? 110 : 18, c: o.lit ? [230, 230, 255] : [120, 140, 255], i: o.lit ? 1.0 : 0.3 }]
  });

  def('mirror', {
    w: 16, h: 28, foot: [2, 18, 12, 10], anim: true,
    draw(c, o, t) {
      G.shadow(c, 8, 26, 7, 2.5, 0.35);
      // Sockel mit Drehscheibe
      G.rect(c, 3, 18, 10, 8, P.s3); G.vl(c, 3, 18, 8, P.s5); G.vl(c, 12, 18, 8, P.s1);
      G.ellipse(c, 8, 18, 6, 2, P.s4);
      // Orientierungsmarke auf der Scheibe
      if (o.dir === '/') G.line(c, 4, 19, 12, 17, P.y3); else G.line(c, 4, 17, 12, 19, P.y3);
      // Spiegel: schräge Scheibe in Messingrahmen
      const L = o.dir === '/';
      for (let y = 0; y < 15; y++) {
        const off = Math.round((L ? (14 - y) : y) * 0.25);
        const x0 = 3 + off, ww = 10 - Math.round(Math.abs(7 - y) * 0.15);
        G.rect(c, x0, 2 + y, ww, 1, P.y1);
        G.rect(c, x0 + 1, 2 + y, ww - 2, 1, (y + Math.floor(t * 4)) % 7 === 0 ? P.wh : (L ? P.b4 : P.b5));
      }
      G.vl(c, 8, 16, 3, P.y2);
      if (o.hit) { G.px(c, 7, 8, P.wh); G.px(c, 8, 9, P.wh); }
    }
  });

  def('organ', {
    w: 52, h: 56, foot: [0, 44, 52, 12],
    key: () => 'organ',
    draw(c) {
      G.shadow(c, 26, 55, 26, 2, 0.4);
      G.rect(c, 0, 10, 52, 46, P.w1); G.rect(c, 2, 12, 48, 30, P.w0);
      for (let i = 0; i < 11; i++) {
        const x = 4 + i * 4, ph = 10 + Math.round(Math.abs(5 - i) * -1.6 + 18);
        G.rect(c, x, 42 - ph, 3, ph, P.s5); G.vl(c, x, 42 - ph, ph, P.s6); G.vl(c, x + 2, 42 - ph, ph, P.s3);
        G.rect(c, x, 38, 3, 2, P.k1);
      }
      G.rect(c, 0, 42, 52, 14, P.w2); G.hl(c, 0, 42, 52, P.w4);
      G.rect(c, 6, 45, 40, 4, P.p4); for (let x = 7; x < 46; x += 3) G.vl(c, x, 45, 2, P.k1);
      G.rect(c, 0, 4, 52, 7, P.w2); G.hl(c, 0, 4, 52, P.y2);
      for (let x = 4; x < 50; x += 6) G.px(c, x, 2, P.y3);
    }
  });

  def('slab', {
    w: 32, h: 32, layer: 'floor', foot: null, anim: true,
    draw(c, o, t) {
      if (!o.open) {
        G.rect(c, 1, 1, 30, 30, P.s3); G.frame(c, 0, 0, 32, 32, P.k1);
        G.frame(c, 3, 3, 26, 26, P.s2);
        G.ring(c, 16, 16, 8, P.s2); G.ring(c, 16, 16, 5, P.s2);
        for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 - Math.PI / 2; G.px(c, 16 + Math.round(Math.cos(a) * 6.5), 16 + Math.round(Math.sin(a) * 6.5), o.glow ? P.y3 : P.s1); }
        return;
      }
      G.rect(c, 0, 0, 32, 32, P.k0);
      for (let i = 0; i < 6; i++) { const y = 3 + i * 5; const col = RH.mix(P.s3, P.k0, i / 6); G.rect(c, 3, y, 26, 3, col); G.hl(c, 3, y, 26, RH.mix(P.s4, P.k0, i / 6)); }
      G.frame(c, 0, 0, 32, 32, P.s2);
    }
  });

  def('candlestand', {
    w: 10, h: 26, foot: [2, 22, 6, 4], anim: true,
    draw(c, o, t) {
      G.shadow(c, 5, 25, 4, 1.5);
      G.vl(c, 4, 8, 16, P.k2); G.vl(c, 5, 8, 16, P.s1);
      G.hl(c, 2, 24, 6, P.k2); G.hl(c, 1, 8, 8, P.k2);
      AH.candle(c, 5, 8, 5, o.lit !== false, t + (o.x || 0));
    },
    light: o => o.lit !== false ? [{ x: 5, y: 1, r: 40, c: [255, 170, 100], i: 0.7, flick: 1 }] : []
  });

  /* ================================================================ KRYPTA */
  def('sarcophagus', {
    w: 34, h: 24, foot: [0, 4, 34, 20],
    key: o => 'sarc' + (o.v || 0) + (o.page ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 17, 23, 17, 2, 0.4);
      G.rect(c, 0, 6, 34, 17, P.s1); G.rect(c, 1, 7, 32, 15, P.s2);
      for (let x = 4; x < 32; x += 6) G.vl(c, x, 12, 9, P.s1);
      G.rect(c, 0, 2, 34, 6, P.s3); G.hl(c, 0, 2, 34, P.s4); G.hl(c, 0, 7, 34, P.s1);
      // Gisant (liegende Figur) angedeutet
      G.rect(c, 4, 3, 5, 3, P.s4); G.rect(c, 9, 3, 18, 3, P.s4); G.hl(c, 9, 3, 18, P.s5);
      G.px(c, 28, 4, P.s4); G.px(c, 29, 4, P.s4);
      if (o.page) G.rect(c, 26, 18, 5, 4, P.p3);
      G.noise(c, 0, 6, 34, 16, [P.g1, P.k2], 0.04, (o.v || 0) + 3);
    }
  });

  def('greatdoor', {
    w: 64, h: 52, layer: 'wall', foot: null, anim: true,
    draw(c, o, t) {
      const w = 64, h = 52;
      for (let y = 0; y < h; y++) { const ins = AH.archInset(y, w, 16); G.rect(c, ins, y, w - ins * 2, 1, P.s2); }
      for (let y = 3; y < h; y++) { const ins = AH.archInset(y - 3, w - 8, 14) + 4; G.rect(c, ins, y, w - ins * 2, 1, o.open ? P.k0 : P.s3); }
      if (o.open) {
        for (let y = h - 14; y < h; y++) { c.globalAlpha = (y - (h - 14)) / 28; G.rect(c, 6, y, w - 12, 1, P.y1); }
        c.globalAlpha = 1;
        return;
      }
      G.vl(c, 32, 6, h - 6, P.s1); G.vl(c, 33, 6, h - 6, P.s4);
      // Sieben Vertiefungen im Bogen
      const slots = o.slots || [];
      for (let i = 0; i < 7; i++) {
        const a = Math.PI + (i + 0.5) / 7 * Math.PI;
        const sx = 32 + Math.round(Math.cos(a) * 21), sy = 30 + Math.round(Math.sin(a) * 17);
        G.circle(c, sx, sy, 3, P.k1);
        if (slots[i]) { G.circle(c, sx, sy, 3, P.y2); G.px(c, sx - 1, sy - 1, P.y4); }
        if (o.glow) { G.ring(c, sx, sy, 4, (Math.sin(t * 4 + i) > 0) ? P.y4 : P.y3); }
      }
      G.hl(c, 16, 40, 32, P.s1); G.hl(c, 18, 44, 28, P.s1);
      G.rect(c, 26, 34, 12, 4, P.s2);
    },
    light: o => o.glow ? [{ x: 32, y: 26, r: 60, c: [255, 210, 120], i: 0.7 }] : []
  });

  def('stairsup', {
    w: 32, h: 34, layer: 'floor', foot: null,
    key: () => 'stairsup',
    draw(c) {
      for (let i = 0; i < 6; i++) {
        const y = 28 - i * 5;
        G.rect(c, 2, y, 28, 5, RH.mix(P.s3, P.s5, i / 6));
        G.hl(c, 2, y, 28, RH.mix(P.s4, P.s6, i / 6));
        G.hl(c, 2, y + 4, 28, P.s1);
      }
      G.vl(c, 1, 0, 34, P.k1); G.vl(c, 30, 0, 34, P.k1);
    }
  });

  def('skullniche', {
    w: 16, h: 16, layer: 'wall', foot: null,
    key: () => 'niche',
    draw(c) {
      for (let y = 0; y < 16; y++) { const ins = AH.archInset(y, 16, 6); G.rect(c, ins, y, 16 - ins * 2, 1, P.s0); }
      for (let y = 2; y < 15; y++) { const ins = AH.archInset(y - 2, 12, 5) + 2; G.rect(c, ins, y, 16 - ins * 2, 1, P.k0); }
      G.rect(c, 5, 8, 6, 5, P.p2); G.hl(c, 5, 8, 6, P.p3); G.px(c, 6, 10, P.k0); G.px(c, 9, 10, P.k0); G.hl(c, 6, 12, 4, P.p0);
    }
  });

  def('cobweb', {
    w: 16, h: 16, layer: 'over', foot: null,
    key: o => 'web' + (o.flip ? 1 : 0),
    draw(c, o) {
      c.globalAlpha = 0.5;
      const f = o.flip;
      for (let i = 0; i < 5; i++) { const a = i / 4 * Math.PI / 2; G.line(c, f ? 15 : 0, 0, (f ? 15 - Math.cos(a) * 14 : Math.cos(a) * 14), Math.sin(a) * 14, P.s5); }
      for (let r = 4; r < 15; r += 4) for (let i = 0; i < 12; i++) { const a = i / 11 * Math.PI / 2; G.px(c, f ? 15 - Math.cos(a) * r : Math.cos(a) * r, Math.sin(a) * r, P.s5); }
      c.globalAlpha = 1;
    }
  });

  def('bigbook', {
    w: 20, h: 30, foot: [3, 24, 14, 6], anim: true,
    draw(c, o, t) {
      G.shadow(c, 10, 29, 8, 2);
      G.rect(c, 5, 27, 10, 2, P.w1); G.rect(c, 8, 12, 4, 15, P.w2); G.vl(c, 8, 12, 15, P.w4);
      G.rect(c, 1, 7, 18, 7, P.w3); G.hl(c, 1, 7, 18, P.w5);
      if (!o.taken) {
        G.rect(c, 2, 3, 16, 7, P.r1); G.rect(c, 3, 3, 14, 6, P.p4); G.vl(c, 10, 3, 6, P.p1);
        for (let y = 4; y < 8; y++) { G.hl(c, 4, y, 5, P.p1); G.hl(c, 11, y, 5, P.p1); }
        const g = 0.5 + 0.5 * Math.sin(t * 2);
        if (g > 0.6) { G.px(c, 6, 1, P.y4); G.px(c, 14, 0, P.y4); }
      }
    },
    light: o => o.taken ? [] : [{ x: 10, y: 4, r: 40, c: [255, 220, 150], i: 0.6 }]
  });

  def('lever', {
    w: 12, h: 22, layer: 'wall', foot: null,
    key: o => 'lever' + (o.down ? 1 : 0),
    draw(c, o) {
      G.rect(c, 2, 8, 8, 12, P.s1); G.frame(c, 2, 8, 8, 12, P.k1); G.vl(c, 6, 10, 8, P.k0);
      if (o.down) { G.line(c, 6, 16, 6, 21, P.s4); G.circle(c, 6, 21, 2, P.r3); }
      else { G.line(c, 6, 14, 6, 2, P.s4); G.circle(c, 6, 2, 2, P.r3); }
    }
  });

  /* =============================================================== GALERIE */
  def('gate_down', {
    w: 32, h: 20, layer: 'sorted', foot: [0, 12, 32, 8],
    key: o => 'gated' + (o.open ? 1 : 0),
    draw(c, o) {
      // Treppenabgang (Blick nach unten)
      G.rect(c, 0, 0, 32, 20, P.k0);
      for (let i = 0; i < 4; i++) G.rect(c, 2, 2 + i * 5, 28, 3, RH.mix(P.w3, P.k0, i / 4));
      if (o.open) return;
      G.hl(c, 0, 0, 32, P.s3); G.hl(c, 0, 1, 32, P.s1);
      for (let x = 2; x < 32; x += 4) { G.rect(c, x, 0, 2, 20, P.s1); G.vl(c, x, 0, 20, P.s4); }
      G.rect(c, 13, 8, 6, 5, P.s3); G.rect(c, 15, 9, 6, 2, P.s5);
    }
  });

  def('vase', {
    w: 24, h: 26, foot: [2, 18, 20, 8],
    key: () => 'vase',
    draw(c) {
      G.shadow(c, 12, 25, 10, 2);
      G.vl(c, 3, 14, 11, P.w1); G.vl(c, 20, 14, 11, P.w1);
      G.rect(c, 1, 12, 22, 4, P.w3); G.hl(c, 1, 12, 22, P.w5);
      G.rect(c, 9, 3, 6, 9, P.b2); G.vl(c, 10, 4, 7, P.b4); G.rect(c, 10, 1, 4, 2, P.b2);
      for (let i = 0; i < 5; i++) G.line(c, 12, 2, 7 + i * 2.5, -3 + (i % 2) * 2 + 3, P.w2);
      G.px(c, 7, 0, P.r3); G.px(c, 16, 1, P.r3);
    }
  });

  /* ============================================================ MUSIKZIMMER */
  def('piano', {
    w: 60, h: 46, foot: [2, 14, 56, 30],
    key: o => 'piano' + (o.open ? 1 : 0),
    draw(c, o) {
      G.shadow(c, 30, 44, 30, 3, 0.45);
      // Beine
      G.rect(c, 6, 34, 3, 10, P.k1); G.rect(c, 50, 34, 3, 10, P.k1); G.rect(c, 40, 30, 3, 12, P.k1);
      // Korpus (Flügelform)
      for (let y = 4; y < 36; y++) {
        const r = y < 20 ? 0 : Math.round((y - 20) * 1.1);
        G.rect(c, 2, y, 56 - r, 1, P.k1);
        G.rect(c, 3, y, 54 - r, 1, y < 6 ? P.k3 : P.k2);
      }
      G.hl(c, 3, 4, 54, P.s3);
      // aufgestellter Deckel
      G.line(c, 10, 6, 40, -4 + 4, P.k3);
      for (let i = 0; i < 6; i++) G.line(c, 10 + i * 5, 6, 30 + i * 5, 0, P.k2);
      G.line(c, 30, 8, 30, 1, P.w2);
      // Saiten sichtbar
      for (let x = 8; x < 48; x += 3) G.vl(c, x, 10, 16, P.y1);
      G.rect(c, 6, 9, 44, 2, P.y2);
      // Tastatur vorne
      G.rect(c, 4, 34, 46, 7, P.k1);
      G.rect(c, 5, 35, 44, 5, P.wh);
      for (let x = 5; x < 49; x += 3) G.vl(c, x + 2, 35, 5, P.s5);
      for (let x = 6; x < 48; x += 3) if ((Math.floor((x - 6) / 3) % 7) % 7 !== 2 && (Math.floor((x - 6) / 3) % 7) !== 6) G.rect(c, x + 1, 35, 2, 3, P.k0);
      // Notenpult
      G.rect(c, 16, 26, 22, 6, P.k3); G.rect(c, 18, 27, 18, 4, P.p4); G.vl(c, 27, 27, 4, P.p1);
      for (let y = 28; y < 31; y++) { G.hl(c, 19, y, 7, P.p1); G.hl(c, 29, y, 6, P.p1); }
    }
  });

  def('pianobench', {
    w: 26, h: 14, foot: [1, 4, 24, 10],
    key: () => 'pbench',
    draw(c) {
      G.shadow(c, 13, 13, 12, 2);
      G.vl(c, 2, 6, 7, P.k1); G.vl(c, 23, 6, 7, P.k1);
      G.rect(c, 0, 2, 26, 6, P.k2); G.rect(c, 1, 2, 24, 4, P.r2); G.hl(c, 1, 2, 24, P.r3);
    }
  });

  def('gramophone', {
    w: 18, h: 30, foot: [2, 22, 14, 8],
    key: () => 'gramo',
    draw(c) {
      G.shadow(c, 9, 29, 8, 2);
      G.vl(c, 3, 22, 7, P.w1); G.vl(c, 14, 22, 7, P.w1);
      G.rect(c, 1, 20, 16, 3, P.w3); G.hl(c, 1, 20, 16, P.w5);
      G.rect(c, 3, 15, 12, 6, P.w4); G.hl(c, 3, 15, 12, P.w5); G.rect(c, 4, 14, 10, 2, P.k1);
      G.px(c, 14, 17, P.y3); G.hl(c, 15, 17, 2, P.y2);
      // Trichter
      G.line(c, 9, 14, 11, 9, P.y1);
      for (let r = 0; r < 7; r++) G.ellipse(c, 12 + r * 0.5, 7 - r * 0.6, 1 + r * 0.8, 1 + r * 0.5, r > 4 ? P.y3 : P.y2);
      G.ellipse(c, 15, 3, 3, 2, P.y0);
    }
  });

  def('harp', {
    w: 18, h: 36, foot: [3, 30, 12, 6],
    key: () => 'harp',
    draw(c) {
      G.shadow(c, 9, 35, 7, 2);
      G.rect(c, 4, 32, 10, 3, P.y1);
      G.line(c, 4, 32, 4, 4, P.y2); G.line(c, 5, 32, 5, 4, P.y3);
      G.line(c, 4, 4, 15, 10, P.y2); G.line(c, 4, 3, 15, 9, P.y3);
      G.line(c, 15, 10, 13, 32, P.y1);
      for (let i = 1; i < 9; i++) { const x = 5 + i; G.vl(c, x, 4 + Math.round(i * 0.6) + 1, 28 - Math.round(i * 0.8), P.p3); }
      G.px(c, 4, 2, P.y4);
    }
  });

  def('musicstand', {
    w: 14, h: 28, foot: [4, 24, 6, 4],
    key: () => 'mstand',
    draw(c) {
      G.shadow(c, 7, 27, 5, 1.5);
      G.vl(c, 7, 10, 16, P.k2); G.line(c, 7, 25, 3, 27, P.k2); G.line(c, 7, 25, 11, 27, P.k2);
      G.rect(c, 1, 1, 12, 10, P.k2); G.rect(c, 2, 2, 10, 8, P.p4);
      for (let y = 3; y < 9; y += 2) G.hl(c, 3, y, 8, P.k3);
      G.px(c, 4, 4, P.k0); G.px(c, 7, 3, P.k0); G.px(c, 9, 6, P.k0);
    }
  });

  def('sofa', {
    w: 44, h: 22, foot: [0, 8, 44, 14],
    key: o => 'sofa' + (o.col || ''),
    draw(c, o) {
      const C = o.col === 'red' ? [P.r0, P.r1, P.r2, P.r3] : [P.g0, P.g1, P.g2, P.g3];
      G.shadow(c, 22, 21, 22, 2, 0.4);
      G.rect(c, 2, 1, 40, 10, C[0]); G.rect(c, 3, 2, 38, 8, C[2]); G.hl(c, 3, 2, 38, C[3]);
      for (let x = 6; x < 40; x += 5) G.px(c, x, 6, C[0]);
      G.rect(c, 4, 10, 36, 8, C[1]); G.rect(c, 5, 10, 34, 6, C[2]); G.vl(c, 22, 10, 7, C[0]);
      G.rect(c, 0, 6, 5, 14, C[1]); G.rect(c, 39, 6, 5, 14, C[1]); G.hl(c, 0, 6, 5, C[3]); G.hl(c, 39, 6, 5, C[3]);
      G.rect(c, 2, 19, 2, 3, P.w0); G.rect(c, 40, 19, 2, 3, P.w0);
    }
  });

  def('violin_wall', {
    w: 12, h: 24, layer: 'wall', foot: null,
    key: () => 'violinw',
    draw(c) {
      G.rect(c, 3, 8, 6, 12, P.w4); G.rect(c, 2, 9, 8, 4, P.w4); G.rect(c, 2, 15, 8, 4, P.w4);
      G.vl(c, 4, 8, 11, P.w5); G.vl(c, 6, 1, 8, P.w1); G.rect(c, 5, 0, 3, 2, P.w2);
      G.px(c, 4, 12, P.k0); G.px(c, 7, 12, P.k0); G.vl(c, 6, 9, 10, P.p2);
      G.line(c, 10, 2, 1, 22, P.w3);
    }
  });

  /* ================================================================= LABOR */
  def('workbench', {
    w: 64, h: 30, foot: [0, 12, 64, 16], anim: true,
    draw(c, o, t) {
      G.shadow(c, 32, 28, 32, 2, 0.4);
      G.rect(c, 0, 14, 64, 14, P.w1); G.rect(c, 1, 15, 62, 12, P.w2);
      for (let x = 4; x < 60; x += 15) { G.rect(c, x, 17, 13, 8, P.w3); G.px(c, x + 6, 20, P.y3); }
      G.rect(c, 0, 10, 64, 5, P.s2); G.hl(c, 0, 10, 64, P.s4);
      // Glaswaren
      const bub = Math.floor(t * 6) % 4;
      G.rect(c, 6, 2, 6, 9, P.b5); G.rect(c, 7, 5, 4, 5, P.g4); G.px(c, 8, 6 - (bub % 3), P.n3); G.rect(c, 8, 0, 2, 2, P.b5);
      G.ellipse(c, 20, 7, 4, 3, P.b5); G.ellipse(c, 20, 8, 3, 2, P.r3); G.vl(c, 20, 0, 4, P.b5); G.line(c, 20, 0, 28, 3, P.b5);
      G.rect(c, 28, 3, 3, 7, P.b5); G.rect(c, 28, 6, 3, 4, P.b4);
      // Brenner
      G.rect(c, 36, 7, 4, 3, P.s4); G.vl(c, 37, 4, 3, P.s5);
      if (o.burner !== false) { G.px(c, 37, 3, P.b4); G.px(c, 37, 2, (bub & 1) ? P.b5 : P.b4); }
      G.rect(c, 44, 4, 4, 6, P.b5); G.rect(c, 45, 6, 2, 4, P.y3);
      G.rect(c, 52, 6, 8, 4, P.p4); G.hl(c, 53, 7, 6, P.p1);
      if (o.gear) { G.circle(c, 56, 3, 3, P.y2); G.ring(c, 56, 3, 3, P.y1); G.px(c, 56, 3, P.k1); }
    },
    light: o => o.burner !== false ? [{ x: 37, y: 3, r: 30, c: [120, 160, 255], i: 0.5 }] : []
  });

  def('jarshelf', {
    w: 32, h: 48, foot: [0, 36, 32, 12],
    key: () => 'jars',
    draw(c) {
      G.shadow(c, 16, 47, 16, 2, 0.4);
      G.rect(c, 0, 0, 32, 48, P.w0); G.rect(c, 1, 1, 30, 46, P.w2); G.rect(c, 3, 3, 26, 42, P.w0);
      for (let s = 0; s < 4; s++) {
        const y = 3 + s * 11;
        G.rect(c, 2, y + 9, 28, 2, P.w3);
        for (let k = 0; k < 4; k++) {
          const x = 4 + k * 6;
          const col = [P.g3, P.r2, P.y2, P.b3, P.p2, P.g4][(s * 4 + k) % 6];
          G.rect(c, x, y + 2, 5, 7, P.b5); G.rect(c, x + 1, y + 4, 3, 5, col); G.hl(c, x, y + 1, 5, P.w3);
          if ((s + k) % 3 === 0) { G.px(c, x + 2, y + 5, P.p4); G.px(c, x + 1, y + 6, P.p3); }
        }
      }
    }
  });

  def('chalkboard', {
    w: 50, h: 30, layer: 'wall', foot: null,
    key: () => 'chalk',
    draw(c) {
      G.rect(c, 0, 0, 50, 30, P.w2); G.rect(c, 2, 2, 46, 25, P.g0);
      G.noise(c, 2, 2, 46, 25, [P.g1], 0.15, 3);
      // Formeln und eine Skizze von drei Kolben
      const ch = P.p3;
      G.hl(c, 5, 5, 10, ch); G.hl(c, 17, 5, 6, ch); G.hl(c, 5, 8, 14, ch);
      for (const [x, h] of [[8, 9], [17, 7], [25, 5]]) { G.frame(c, x, 23 - h, 5, h, ch); G.vl(c, x + 2, 23 - h - 2, 2, ch); }
      RH.font.draw(c, '8', 9, 15, ch); RH.font.draw(c, '5', 18, 15, ch); RH.font.draw(c, '3', 26, 15, ch);
      G.hl(c, 33, 12, 12, ch); G.hl(c, 33, 15, 9, ch); G.hl(c, 33, 18, 11, ch);
      RH.font.draw(c, '4?', 35, 19, P.y3);
      G.rect(c, 0, 27, 50, 3, P.w3); G.rect(c, 6, 26, 4, 2, P.p4);
    }
  });

  def('darkroom', {
    w: 44, h: 26, foot: [0, 12, 44, 14], anim: true,
    draw(c, o, t) {
      G.shadow(c, 22, 25, 22, 2, 0.4);
      G.rect(c, 0, 10, 44, 15, P.w1); G.rect(c, 1, 11, 42, 13, P.w2);
      G.rect(c, 0, 6, 44, 5, P.w3); G.hl(c, 0, 6, 44, P.w5);
      // Schalen
      for (let k = 0; k < 3; k++) { G.rect(c, 3 + k * 13, 4, 11, 4, P.s1); G.rect(c, 4 + k * 13, 5, 9, 2, k === 1 && o.dev ? P.p2 : P.k2); }
      // Kolben 8/5/3
      G.rect(c, 4, -2 + 2, 4, 4, P.b5); G.rect(c, 10, 1, 3, 3, P.b5); G.rect(c, 15, 2, 2, 2, P.b5);
      G.rect(c, 32, 0, 8, 4, P.k2); G.px(c, 35, 1, P.r3);
    }
  });

  def('redlamp', {
    w: 10, h: 12, layer: 'wall', foot: null, anim: true,
    draw(c, o, t) {
      G.vl(c, 4, 0, 4, P.k2);
      G.rect(c, 1, 4, 8, 6, P.k2); G.rect(c, 2, 5, 6, 4, (Math.sin(t * 3) > 0.9) ? P.r4 : P.r3); G.px(c, 3, 6, P.r4);
    },
    light: () => [{ x: 5, y: 8, r: 70, c: [255, 60, 50], i: 0.8 }]
  });

  def('sink', {
    w: 18, h: 22, foot: [1, 12, 16, 10],
    key: () => 'sink',
    draw(c) {
      G.shadow(c, 9, 21, 8, 2);
      G.rect(c, 2, 12, 14, 9, P.w2); G.vl(c, 4, 13, 8, P.w1); G.vl(c, 13, 13, 8, P.w1);
      G.rect(c, 0, 6, 18, 7, P.s5); G.rect(c, 2, 7, 14, 4, P.s3); G.hl(c, 0, 6, 18, P.s6);
      G.vl(c, 9, 0, 6, P.s4); G.hl(c, 9, 0, 4, P.s4); G.px(c, 12, 1, P.s5);
    }
  });

  def('skeleton', {
    w: 14, h: 36, foot: [3, 31, 8, 5],
    key: () => 'skel',
    draw(c) {
      G.shadow(c, 7, 35, 5, 1.5);
      G.vl(c, 7, 26, 9, P.k2); G.hl(c, 4, 34, 7, P.k2);
      const b = P.p3, d = P.p1;
      G.rect(c, 5, 1, 5, 5, b); G.px(c, 6, 3, P.k0); G.px(c, 8, 3, P.k0); G.hl(c, 6, 5, 3, d);
      G.vl(c, 7, 6, 12, b);
      for (let y = 8; y < 15; y += 2) G.hl(c, 4, y, 7, b);
      G.line(c, 4, 8, 2, 17, b); G.line(c, 10, 8, 12, 17, b);
      G.rect(c, 5, 17, 5, 2, b);
      G.line(c, 5, 19, 5, 30, b); G.line(c, 9, 19, 9, 30, b);
      G.px(c, 5, 24, d); G.px(c, 9, 24, d);
    }
  });

  def('stool', {
    w: 12, h: 14, foot: [2, 8, 8, 6],
    key: () => 'stool',
    draw(c) {
      G.shadow(c, 6, 13, 5, 1.5);
      G.vl(c, 2, 4, 9, P.w1); G.vl(c, 9, 4, 9, P.w1); G.vl(c, 5, 5, 8, P.w2);
      G.ellipse(c, 6, 3, 5, 2, P.w3); G.hl(c, 2, 2, 8, P.w5);
    }
  });

  /* =========================================================== OBSERVATORIUM */
  def('telescope', {
    w: 64, h: 66, foot: [16, 44, 32, 20], anim: true,
    draw(c, o, t) {
      G.shadow(c, 32, 62, 22, 4, 0.45);
      // Säule & Fuß
      G.rect(c, 18, 56, 28, 8, P.w1); G.rect(c, 19, 56, 26, 6, P.w3); G.hl(c, 19, 56, 26, P.w5);
      G.rect(c, 27, 34, 10, 23, P.y1); G.vl(c, 28, 34, 23, P.y3); G.vl(c, 36, 34, 23, P.y0);
      // Einstellring (Wählscheibe)
      G.ellipse(c, 32, 48, 10, 3, P.y2); G.ellipse(c, 32, 47, 9, 2, P.y3);
      for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + (o.dial || 0) * Math.PI / 4; const x = 32 + Math.round(Math.cos(a) * 8); if (Math.sin(a) > -0.2) G.px(c, x, 48 + Math.round(Math.sin(a) * 2), P.k1); }
      // Rohr (schräg nach links oben)
      const ang = o.aimed ? -0.95 : -0.75;
      for (let i = 0; i < 46; i++) {
        const x = 32 + Math.cos(Math.PI + ang) * (i - 10) * -1;
        const y = 32 + Math.sin(ang) * (i - 10);
        const rad = 4 + Math.floor(i / 16);
        G.rect(c, x - rad, y - rad, rad * 2, rad * 2, i % 12 === 0 ? P.y1 : P.y2);
        G.rect(c, x - rad, y - rad, rad * 2, 1, P.y4);
      }
      G.circle(c, 32 + Math.cos(Math.PI + ang) * -36 * -1, 32 + Math.sin(ang) * 35, 6, P.y1);
      // Kamera am Okular
      if (!o.noPlate) { G.rect(c, 40, 34, 9, 7, P.k2); G.rect(c, 41, 35, 7, 5, P.w3); G.px(c, 44, 37, P.p4); }
      else { G.rect(c, 40, 34, 9, 7, P.k2); G.rect(c, 41, 35, 7, 5, P.k1); }
      G.circle(c, 32, 32, 4, P.y1); G.px(c, 31, 31, P.y4);
    }
  });

  def('orrery', {
    w: 20, h: 26, foot: [3, 20, 14, 6], anim: true,
    draw(c, o, t) {
      G.shadow(c, 10, 25, 7, 2);
      G.rect(c, 5, 22, 10, 3, P.w3); G.vl(c, 10, 12, 10, P.y1);
      G.ellipse(c, 10, 11, 9, 3, P.y0);
      G.circle(c, 10, 9, 2, P.f2);
      const pl = [[4, 0.9, P.b4], [6, 0.6, P.r3], [8.5, 0.4, P.y3]];
      for (const [r, sp, col] of pl) { const a = t * sp; G.ring(c, 10, 9, r, P.y1); G.px(c, 10 + Math.cos(a) * r, 9 + Math.sin(a) * r * 0.35, col); }
    }
  });

  def('atlastable', {
    w: 44, h: 24, foot: [0, 10, 44, 14],
    key: o => 'atlas' + (o.open ? 1 : 0),
    draw(c) {
      G.shadow(c, 22, 23, 22, 2, 0.4);
      G.vl(c, 3, 12, 10, P.w1); G.vl(c, 40, 12, 10, P.w1);
      G.rect(c, 0, 5, 44, 8, P.w3); G.hl(c, 0, 5, 44, P.w5); G.hl(c, 0, 12, 44, P.w0);
      // großer Sternatlas
      G.rect(c, 8, 2, 26, 9, P.b1); G.rect(c, 9, 3, 11, 7, P.b2); G.rect(c, 22, 3, 11, 7, P.b2); G.vl(c, 21, 2, 9, P.y1);
      for (let i = 0; i < 9; i++) G.px(c, 10 + H(i, 1, 4) * 22, 3 + H(i, 2, 4) * 6, P.p4);
      G.line(c, 11, 5, 15, 8, P.b4); G.line(c, 25, 4, 29, 7, P.b4);
      G.rect(c, 36, 6, 5, 4, P.p3);
    }
  });

  def('starchart', {
    w: 34, h: 26, layer: 'wall', foot: null,
    key: () => 'starchart',
    draw(c) {
      AH.goldFrame(c, 0, 0, 34, 26);
      G.rect(c, 3, 3, 28, 20, P.b1);
      for (let i = 0; i < 20; i++) G.px(c, 4 + H(i, 3, 9) * 26, 4 + H(i, 4, 9) * 18, H(i, 5, 9) < 0.3 ? P.y4 : P.n2);
      G.ring(c, 17, 13, 8, P.b3); G.line(c, 9, 13, 25, 13, P.b2);
    }
  });

  def('domeslit', {
    w: 48, h: 50, layer: 'wall', foot: null, anim: true,
    draw(c, o, t) {
      G.rect(c, 10, 0, 28, 50, P.y1);
      G.rect(c, 12, 0, 24, 48, P.b0);
      for (let i = 0; i < 26; i++) {
        const x = 13 + H(i, 1, 7) * 22, y = 1 + H(i, 2, 7) * 45;
        const tw = Math.sin(t * (1 + H(i, 3, 7) * 3) + i) > 0.6;
        G.px(c, x, y, tw ? P.wh : (H(i, 4, 7) < 0.3 ? P.y4 : P.n2));
      }
      G.circle(c, 30, 12, 3, P.n3); G.px(c, 29, 11, P.wh);
      G.vl(c, 12, 0, 48, P.y2); G.vl(c, 35, 0, 48, P.y0);
      for (let y = 6; y < 48; y += 10) { G.hl(c, 10, y, 4, P.y2); G.hl(c, 34, y, 4, P.y2); }
    },
    light: () => [{ x: 24, y: 40, r: 60, c: [120, 150, 230], i: 0.45 }]
  });

  def('crate', {
    w: 18, h: 18, foot: [0, 6, 18, 12],
    key: () => 'crate',
    draw(c) {
      G.shadow(c, 9, 17, 9, 2);
      G.rect(c, 0, 2, 18, 15, P.w2); G.frame(c, 0, 2, 18, 15, P.w0); G.hl(c, 1, 3, 16, P.w4);
      G.line(c, 1, 3, 16, 15, P.w1); G.hl(c, 1, 9, 16, P.w1);
    }
  });
})();
