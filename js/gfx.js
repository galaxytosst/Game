/* =========================================================================
   RABENHORST – Farbpalette, Zeichenhilfen, Boden- und Wandtexturen
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH;
  const U = RH.U;

  // Dark-Academia-Palette: Walnuss, Ochsenblut, Waldgrün, Messing, Pergament, Nachtblau
  const P = RH.P = {
    void: '#07060a',
    k0: '#0b0a0f', k1: '#15121b', k2: '#1f1a26', k3: '#2a2433',
    w0: '#1e130e', w1: '#2e1c14', w2: '#43291b', w3: '#5c3923', w4: '#7a4d2e', w5: '#9a663c', w6: '#b98450',
    r0: '#2a0e12', r1: '#46161c', r2: '#682028', r3: '#8e2f36', r4: '#b4474a',
    g0: '#101a15', g1: '#1a2b22', g2: '#25402f', g3: '#36583f', g4: '#4f7853', g5: '#6f9a6a',
    s0: '#1d1d25', s1: '#2b2b36', s2: '#3d3d4b', s3: '#555565', s4: '#71717f', s5: '#9393a0', s6: '#babac2',
    p0: '#6e5c45', p1: '#9a8463', p2: '#c2ab83', p3: '#dfcda5', p4: '#f1e6c8',
    y0: '#4a3510', y1: '#7a5a1c', y2: '#a8812e', y3: '#d4ab48', y4: '#f0d27a',
    b0: '#0b1020', b1: '#141c36', b2: '#22305a', b3: '#3a4d85', b4: '#6a82b8', b5: '#a9bde0',
    f0: '#c2501e', f1: '#f08a2e', f2: '#ffc15a', f3: '#fff0b0',
    // ehemals Schnee, jetzt nasser Stein und Regenglanz
    n0: '#2c333c', n1: '#3e4752', n2: '#5a6572', n3: '#7e8a98',
    sk0: '#8a5a44', sk1: '#c48a68', sk2: '#e3b08c',
    wh: '#f4efe4'
  };

  /* --------------------------------------------------- Farbumrechnung */
  const intCache = {};
  function hexToInt(hex) {
    if (intCache[hex] !== undefined) return intCache[hex];
    const h = hex.replace('#', '');
    const r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    const v = ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
    intCache[hex] = v;
    return v;
  }
  RH.hexToRgb = hex => {
    const h = hex.replace('#', '');
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  };
  RH.mix = (a, b, t) => {
    const A = RH.hexToRgb(a), B = RH.hexToRgb(b);
    const c = A.map((v, i) => Math.round(v + (B[i] - v) * t));
    return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
  };

  /* ------------------------------------------------------ Pixelpuffer */
  class PixBuf {
    constructor(w, h) {
      this.w = w; this.h = h;
      this.img = new ImageData(w, h);
      this.d = new Uint32Array(this.img.data.buffer);
    }
    set(x, y, col) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      this.d[y * this.w + x] = hexToInt(col);
    }
  }
  RH.PixBuf = PixBuf;

  /* ---------------------------------------------------- Zeichenhilfen */
  const G = RH.G = {
    rect(c, x, y, w, h, col) { if (w <= 0 || h <= 0) return; c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); },
    px(c, x, y, col) { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 1, 1); },
    hl(c, x, y, w, col) { G.rect(c, x, y, w, 1, col); },
    vl(c, x, y, h, col) { G.rect(c, x, y, 1, h, col); },
    box(c, x, y, w, h, fill, line) {
      G.rect(c, x, y, w, h, line); G.rect(c, x + 1, y + 1, w - 2, h - 2, fill);
    },
    frame(c, x, y, w, h, col) {
      G.hl(c, x, y, w, col); G.hl(c, x, y + h - 1, w, col); G.vl(c, x, y, h, col); G.vl(c, x + w - 1, y, h, col);
    },
    bevel(c, x, y, w, h, base, light, dark) {
      G.rect(c, x, y, w, h, base);
      G.hl(c, x, y, w, light); G.vl(c, x, y, h, light);
      G.hl(c, x, y + h - 1, w, dark); G.vl(c, x + w - 1, y, h, dark);
    },
    dither(c, x, y, w, h, col, ph) {
      c.fillStyle = col;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (((i + j + (ph || 0)) & 1) === 0) c.fillRect(x + i, y + j, 1, 1);
    },
    circle(c, cx, cy, r, col) {
      c.fillStyle = col;
      for (let y = -r; y <= r; y++) {
        const hw = Math.floor(Math.sqrt(r * r - y * y + r * 0.8));
        c.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1);
      }
    },
    ring(c, cx, cy, r, col) {
      c.fillStyle = col;
      const n = Math.max(12, Math.floor(r * 7));
      let lx = null, ly = null;
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI * 2;
        const x = Math.round(cx + Math.cos(a) * r), y = Math.round(cy + Math.sin(a) * r);
        if (x !== lx || y !== ly) c.fillRect(x, y, 1, 1);
        lx = x; ly = y;
      }
    },
    ellipse(c, cx, cy, rx, ry, col) {
      c.fillStyle = col;
      for (let y = -ry; y <= ry; y++) {
        const hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry + 0.01))));
        c.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1);
      }
    },
    line(c, x0, y0, x1, y1, col) {
      c.fillStyle = col;
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy, guard = 0;
      while (guard++ < 2000) {
        c.fillRect(x0, y0, 1, 1);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    },
    noise(c, x, y, w, h, cols, dens, seed) {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const r = U.hash(x + i, y + j, seed || 1);
        if (r < dens) { c.fillStyle = cols[Math.floor(U.hash(i, j, (seed || 1) + 7) * cols.length)]; c.fillRect(x + i, y + j, 1, 1); }
      }
    },
    shadow(c, cx, cy, rx, ry, a) {
      c.globalAlpha = a === undefined ? 0.35 : a;
      G.ellipse(c, cx, cy, rx, ry, '#000');
      c.globalAlpha = 1;
    },
    // Text in Spritegrafik (z. B. Plaketten)
    tinyText(c, str, x, y, col) { RH.font.draw(c, str, x, y, col); }
  };

  /* ------------------------------------------------------ Spritecache */
  const cache = {};
  RH.spr = function (key, w, h, fn) {
    let c = cache[key];
    if (!c) { c = U.makeCanvas(w, h); fn(c.x, w, h); cache[key] = c; }
    return c;
  };
  RH.sprClear = key => { delete cache[key]; };

  // Scale2x: verdoppelt Pixelgrafik und glättet Diagonalen (für Räume mit Zoom)
  const s2x = {};
  RH.scale2x = function (src, w, h, keep) {
    w = w || src.width; h = h || src.height;
    const sx = (src.x || src.getContext('2d')).getImageData(0, 0, w, h);
    const S = new Uint32Array(sx.data.buffer);
    const key = w + 'x' + h;
    let out = keep ? null : s2x[key];
    if (!out) { out = U.makeCanvas(w * 2, h * 2); if (!keep) s2x[key] = out; }
    const img = out.x.createImageData(w * 2, h * 2), D = new Uint32Array(img.data.buffer), W2 = w * 2;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const P0 = S[y * w + x];
      const A = y > 0 ? S[(y - 1) * w + x] : P0, B = x < w - 1 ? S[y * w + x + 1] : P0;
      const C = x > 0 ? S[y * w + x - 1] : P0, Dd = y < h - 1 ? S[(y + 1) * w + x] : P0;
      const i = y * 2 * W2 + x * 2;
      if (A !== Dd && C !== B) {
        D[i] = C === A ? C : P0; D[i + 1] = A === B ? B : P0;
        D[i + W2] = C === Dd ? C : P0; D[i + W2 + 1] = Dd === B ? B : P0;
      } else { D[i] = D[i + 1] = D[i + W2] = D[i + W2 + 1] = P0; }
    }
    out.x.putImageData(img, 0, 0);
    return out;
  };

  // Zeichnet ein Muster aus Zeichenketten mit Palette (z. B. Figuren)
  RH.drawPattern = function (c, rows, pal, ox, oy, flip) {
    for (let y = 0; y < rows.length; y++) {
      const r = rows[y];
      const w = r.length;
      for (let x = 0; x < w; x++) {
        const ch = r[x];
        if (ch === '.' || ch === ' ') continue;
        const col = pal[ch];
        if (!col) continue;
        c.fillStyle = col;
        c.fillRect(ox + (flip ? (w - 1 - x) : x), oy + y, 1, 1);
      }
    }
  };

  /* ===================================================== Bodentexturen */
  const H = U.hash;
  const FLOOR = RH.FLOOR = {};
  RH.FLOOR_HI = {}; RH.WALL_HI = {}; // Texturen in doppelter Auflösung (Kachel 32 px), nur für Räume mit Zoom

  FLOOR.wood = function (pb, X0, Y0, opt) {
    const C = opt && opt.dark
      ? [P.w0, P.w1, P.w2, P.w3, P.w1]
      : [P.w1, P.w2, P.w3, P.w4, P.w2];
    for (let y = 0; y < 16; y++) {
      const Y = Y0 + y, row = Y >> 2, iy = Y & 3;
      const off = Math.floor(H(row, 0, 7) * 40);
      for (let x = 0; x < 16; x++) {
        const X = X0 + x;
        const seg = Math.floor((X + off) / 40), sx = (X + off) % 40;
        const tone = H(seg, row, 3);
        let col = tone < 0.35 ? C[1] : tone < 0.8 ? C[2] : C[3];
        if (iy === 3) col = C[0];
        else if (sx === 0) col = C[0];
        else if (iy === 0 && H(X, Y, 1) < 0.35) col = tone < 0.35 ? C[2] : C[3];
        else if (H(X >> 1, Y, 11) < 0.07) col = C[0];
        else if (H(X, Y, 12) < 0.05) col = C[4];
        pb.set(X, Y, col);
      }
    }
  };

  FLOOR.darkwood = (pb, X0, Y0) => FLOOR.wood(pb, X0, Y0, { dark: true });

  FLOOR.parquet = function (pb, X0, Y0) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const bx = X >> 3, by = Y >> 3;
      const horiz = ((bx + by) & 1) === 0;
      const lx = X & 7, ly = Y & 7;
      const strip = horiz ? ly >> 1 : lx >> 1;
      const along = horiz ? lx : ly;
      const tone = H(bx * 4 + strip, by, 5);
      let col = tone < 0.4 ? P.w3 : tone < 0.8 ? P.w2 : P.w4;
      if ((horiz ? ly : lx) % 2 === 1 && along % 8 === 7) col = P.w1;
      if ((horiz ? ly & 1 : lx & 1) === 1 && H(X, Y, 9) < 0.5) col = RH.mix(col, P.w1, 0.4);
      if (lx === 7 || ly === 7) col = P.w1;
      if (H(X, Y, 3) < 0.04) col = P.w1;
      pb.set(X, Y, col);
    }
  };

  FLOOR.marble = function (pb, X0, Y0, opt) {
    const tx = X0 >> 4, ty = Y0 >> 4;
    const dark = ((tx + ty) & 1) === 1;
    const base = dark ? [P.k2, P.k3, P.s0] : [P.p2, P.p3, P.p1];
    const vein = dark ? P.s2 : P.p1;
    const vs = H(tx, ty, 21) * 16, vk = H(tx, ty, 22) < 0.5 ? 1 : -1;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      let col = base[0];
      const n = H(X >> 1, Y >> 1, 4);
      if (n < 0.25) col = base[1];
      else if (n > 0.85) col = base[2];
      const v = (x * vk + y * 0.6 + vs) % 16;
      if (Math.abs(v - 8) < 0.6 && H(X, Y, 23) < 0.85) col = vein;
      if (x === 15 || y === 15) col = dark ? P.k1 : P.p0;
      if ((x === 0 || y === 0) && !dark) col = P.p3;
      pb.set(X, Y, col);
    }
  };

  FLOOR.stone = function (pb, X0, Y0, opt) {
    const dark = opt && opt.dark;
    const C = dark ? [P.k2, P.s0, P.s1, P.k1] : [P.s1, P.s2, P.s3, P.s0];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const row = Math.floor(Y / 12);
      const off = (row & 1) * 9;
      const col_i = Math.floor((X + off) / 18);
      const lx = (X + off) % 18, ly = Y % 12;
      const tone = H(col_i, row, 31);
      let col = tone < 0.4 ? C[1] : tone < 0.85 ? C[0] : C[2];
      if (H(X, Y, 32) < 0.12) col = C[3];
      if (H(X, Y, 33) < 0.05) col = C[2];
      if (lx === 0 || ly === 0) col = C[3];
      else if (lx === 1 || ly === 1) col = RH.mix(col, C[2], 0.3);
      pb.set(X, Y, col);
    }
  };
  FLOOR.crypt = (pb, X0, Y0) => FLOOR.stone(pb, X0, Y0, { dark: true });

  FLOOR.chapel = function (pb, X0, Y0) {
    const tx = X0 >> 4, ty = Y0 >> 4;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const d = ((tx + ty) & 1) === 0;
      let col = d ? P.s2 : P.s1;
      const n = H(X >> 1, Y >> 1, 41);
      if (n < 0.2) col = d ? P.s3 : P.s2;
      if (n > 0.9) col = P.s0;
      // eingelegte Raute
      const cx = Math.abs(x - 7.5), cy = Math.abs(y - 7.5);
      if (Math.abs(cx + cy - 6) < 0.6) col = d ? P.s1 : P.s3;
      if (x === 15 || y === 15) col = P.k2;
      pb.set(X, Y, col);
    }
  };

  FLOOR.carpet = function (pb, X0, Y0, opt) {
    const base = (opt && opt.green) ? [P.g1, P.g2, P.g0] : [P.r1, P.r2, P.r0];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      let col = base[0];
      const lx = X % 8, ly = Y % 8;
      const d = Math.abs(lx - 3.5) + Math.abs(ly - 3.5);
      if (d < 1.2) col = P.y1;
      else if (Math.abs(d - 3) < 0.5) col = base[1];
      if (H(X, Y, 51) < 0.08) col = base[2];
      pb.set(X, Y, col);
    }
  };

  FLOOR.snow = function (pb, X0, Y0) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const n = H(X >> 2, Y >> 2, 61) * 0.6 + H(X, Y, 62) * 0.4;
      let col = n < 0.3 ? P.n1 : n < 0.85 ? P.n2 : P.n3;
      if (H(X, Y, 63) < 0.01) col = '#ffffff';
      if (H(X >> 3, Y >> 3, 64) < 0.08 && H(X, Y, 65) < 0.5) col = P.n0;
      pb.set(X, Y, col);
    }
  };

  FLOOR.cobble = function (pb, X0, Y0) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const row = Math.floor(Y / 6);
      const off = (row & 1) * 4;
      const ci = Math.floor((X + off) / 7);
      const lx = (X + off) % 7, ly = Y % 6;
      const tone = H(ci, row, 71);
      let col = tone < 0.5 ? P.s3 : tone < 0.85 ? P.s2 : P.s4;
      const edge = lx === 0 || ly === 0;
      const corner = (lx === 1 || lx === 6) && (ly === 1 || ly === 5);
      if (edge) col = H(X, Y, 72) < 0.6 ? P.n1 : P.s1;
      else if (corner) col = RH.mix(col, P.n1, 0.5);
      else if (ly === 1) col = RH.mix(col, P.n2, 0.35);
      if (H(X >> 2, Y >> 2, 73) < 0.18 && !edge) col = H(X, Y, 74) < 0.5 ? P.n2 : P.n1;
      pb.set(X, Y, col);
    }
  };

  FLOOR.tiles = function (pb, X0, Y0) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const d = (((X >> 3) + (Y >> 3)) & 1) === 0;
      let col = d ? P.p2 : P.g2;
      if (H(X, Y, 81) < 0.1) col = d ? P.p1 : P.g1;
      if ((X & 7) === 7 || (Y & 7) === 7) col = P.s1;
      pb.set(X, Y, col);
    }
  };

  FLOOR.dirt = function (pb, X0, Y0) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const X = X0 + x, Y = Y0 + y;
      const n = H(X >> 1, Y >> 1, 91);
      pb.set(X, Y, n < 0.3 ? P.w1 : n < 0.9 ? P.w2 : P.w0);
    }
  };

  /* ====================================================== Wandtexturen */
  const WALL = RH.WALL = {};
  // Jede Funktion malt einen 16 px breiten Streifen der Höhe h (Pixel), y0 = obere Kante
  WALL.panel = function (pb, X0, Y0, h, opt) {
    const paper = (opt && opt.paper) || [P.g1, P.g2, P.g0];
    const top = Math.round(h * 0.56);
    for (let x = 0; x < 16; x++) {
      const X = X0 + x;
      for (let y = 0; y < h; y++) {
        const Y = Y0 + y;
        let col;
        if (y < 3) col = y === 0 ? P.w4 : y === 1 ? P.w3 : P.w1;
        else if (y < top) {
          // Damast-Tapete
          const lx = X % 12, ly = (y - 3) % 14;
          const dx = Math.abs(lx - 5.5), dy = Math.abs(ly - 6.5);
          col = paper[0];
          if ((dx * 1.3 + dy * 0.8 < 4.2 && dx * 1.3 + dy * 0.8 > 2.6) || (dx < 0.6 && dy < 1.2)) col = paper[1];
          if (lx === 11 && H(X, y, 2) < 0.5) col = paper[2];
          if (y === 3) col = P.k1;
        } else if (y < top + 3) col = y === top ? P.w5 : y === top + 1 ? P.w3 : P.w1;
        else if (y >= h - 4) col = y === h - 4 ? P.w3 : y >= h - 2 ? P.w0 : P.w1;
        else {
          // Täfelung
          const lx = X % 16, ly = y - (top + 3), ph = h - 4 - (top + 3);
          col = P.w2;
          if (lx === 2 || ly === 2) col = P.w1;
          else if (lx === 13 || ly === ph - 3) col = P.w4;
          else if (lx > 2 && lx < 13 && ly > 2 && ly < ph - 3) col = H(X, Y, 3) < 0.15 ? P.w3 : P.w2;
          if (lx === 0 || lx === 15) col = P.w1;
        }
        pb.set(X, Y, col);
      }
    }
  };
  WALL.burgundy = (pb, X0, Y0, h) => WALL.panel(pb, X0, Y0, h, { paper: [P.r1, P.r2, P.r0] });
  WALL.navy = (pb, X0, Y0, h) => WALL.panel(pb, X0, Y0, h, { paper: [P.b1, P.b2, P.b0] });

  WALL.stone = function (pb, X0, Y0, h, opt) {
    const dark = opt && opt.dark;
    const C = dark ? [P.s0, P.s1, P.k2, P.k1] : [P.s2, P.s3, P.s1, P.s0];
    for (let x = 0; x < 16; x++) for (let y = 0; y < h; y++) {
      const X = X0 + x, Y = Y0 + y;
      const row = Math.floor(y / 8);
      const off = (row & 1) * 8;
      const bi = Math.floor((X + off) / 16);
      const lx = (X + off) % 16, ly = y % 8;
      const t = H(bi, row, 101 + (dark ? 1 : 0));
      let col = t < 0.45 ? C[0] : t < 0.85 ? C[1] : C[2];
      if (H(X, Y, 102) < 0.1) col = C[2];
      if (ly === 7 || lx === 15) col = C[3];
      else if (ly === 0) col = RH.mix(col, '#ffffff', 0.08);
      if (y >= h - 3) col = y === h - 3 ? C[2] : C[3];
      pb.set(X, Y, col);
    }
  };
  WALL.crypt = (pb, X0, Y0, h) => WALL.stone(pb, X0, Y0, h, { dark: true });

  WALL.plaster = function (pb, X0, Y0, h, opt) {
    const tiles = opt && opt.tiles;
    const split = Math.round(h * 0.5);
    for (let x = 0; x < 16; x++) for (let y = 0; y < h; y++) {
      const X = X0 + x, Y = Y0 + y;
      let col;
      if (y < 3) col = y === 0 ? P.w3 : P.w1;
      else if (!tiles || y < split) {
        const n = H(X >> 1, Y >> 1, 111);
        col = n < 0.3 ? P.p1 : n < 0.9 ? P.p2 : P.p0;
        if (H(X, Y, 112) < 0.02) col = P.p0;
      } else {
        col = ((X & 7) === 7 || ((y - split) & 7) === 7) ? P.s3 : (H(X >> 3, y >> 3, 113) < 0.3 ? P.s5 : P.s6);
        if (y === split) col = P.g2;
      }
      if (y >= h - 3) col = y === h - 3 ? P.w3 : P.w1;
      pb.set(X, Y, col);
    }
  };
  WALL.lab = (pb, X0, Y0, h) => WALL.plaster(pb, X0, Y0, h, { tiles: true });

  WALL.facade = function (pb, X0, Y0, h) {
    // Außenmauer mit Schneesims
    for (let x = 0; x < 16; x++) for (let y = 0; y < h; y++) {
      const X = X0 + x, Y = Y0 + y;
      const row = Math.floor(y / 8);
      const off = (row & 1) * 8;
      const bi = Math.floor((X + off) / 16);
      const lx = (X + off) % 16, ly = y % 8;
      const t = H(bi, row, 121);
      let col = t < 0.5 ? P.s2 : t < 0.9 ? P.s1 : P.s3;
      if (ly === 7 || lx === 15) col = P.s0;
      if (H(X, Y, 122) < 0.06) col = P.s0;
      if (y < 3) col = y < 2 ? (H(X, y, 123) < 0.7 ? P.n3 : P.n2) : P.n0;
      if (y >= h - 2) col = P.s0;
      pb.set(X, Y, col);
    }
  };

  WALL.dome = function (pb, X0, Y0, h) {
    for (let x = 0; x < 16; x++) for (let y = 0; y < h; y++) {
      const X = X0 + x, Y = Y0 + y;
      let col = (X % 24 < 2) ? P.w2 : (H(X >> 1, Y >> 1, 131) < 0.2 ? P.b1 : P.b0);
      if (X % 24 === 0) col = P.w3;
      if (y < 3) col = P.y1;
      if (y === 3) col = P.k0;
      if (y >= h - 4) col = y === h - 4 ? P.y2 : P.w1;
      pb.set(X, Y, col);
    }
  };

  WALL.brick = function (pb, X0, Y0, h) {
    for (let x = 0; x < 16; x++) for (let y = 0; y < h; y++) {
      const X = X0 + x, Y = Y0 + y;
      const row = Math.floor(Y / 5);
      const off = (row & 1) * 5;
      const lx = (X + off) % 10, ly = Y % 5;
      const t = H(Math.floor((X + off) / 10), row, 141);
      let col = t < 0.4 ? P.r1 : t < 0.8 ? '#3a1a18' : P.r2;
      if (ly === 4 || lx === 9) col = P.k2;
      pb.set(X, Y, col);
    }
  };
})();
