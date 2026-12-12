/* =========================================================================
   RABENHORST – Rätsel-Nahansichten Teil 1
   Basisklasse (Maus + Tastatur), Standuhr, Zahlen-/Buchstabenschlösser,
   Zettelkatalog, Chiffrierscheibe, Bücherregal, Dürer-Stich, Tischordnung,
   Rätselbüste
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, UI = RH.ui;
  const W = RH.W, H = RH.H;
  const PZ = RH.PUZZLES = {};
  RH.puzzle = (name, opts) => { const C = PZ[name]; if (!C) { console.warn('Rätsel fehlt', name); return Promise.resolve(false); } return new C(opts || {}).open(); };

  /* ================================================================ Basis */
  class Puzzle {
    constructor(opts) {
      this.opts = opts || {};
      this.transparent = true; this.pauseTimers = false;
      this.t = 0; this.hot = []; this.focus = -1; this.busy = false;
      this.msg = null; this.msgT = 0; this.shakeT = 0;
    }
    open() { return new Promise(res => { this.res = res; RH.push(this); if (this.init) this.init(); }); }
    close(v) { RH.input.textMode = false; RH.pop(this); this.res(v); }
    hs(x, y, w, h, o) { this.hot.push(Object.assign({ x, y, w, h }, o)); }
    say(m, d) { this.msg = m; this.msgT = d || 2.6; }
    async success(text) {
      this.busy = true;
      RH.audio.sfx('solve');
      if (text) this.say(text, 3);
      await RH.wait(1.3);
      this.close(true);
    }
    fail(text) { RH.audio.sfx('wrong'); this.shakeT = 0.35; if (text) this.say(text); }
    update(dt, top) {
      this.t += dt; if (this.msgT > 0) this.msgT -= dt; if (this.shakeT > 0) this.shakeT -= dt;
      this.hot = [];
      this.layout();
      if (!this.noBack) this.hs(14, H - 22, 74, 15, { back: true, click: () => { RH.audio.sfx('back'); this.close(false); } });
      if (!top || this.busy) return;
      if (this.custom && this.custom(dt)) return;
      if (RH.input.textMode) return;
      if (RH.hit('back') || RH.input.mouse.rclicked) { if (!this.noBack) { RH.audio.sfx('back'); this.close(false); } return; }
      if (RH.hit('journal')) { RH.openJournal(1); return; }
      if (RH.hit('inv') && !this.noInv) { RH.openInventory(); return; }
      const m = RH.input.mouse;
      let hov = -1;
      this.hot.forEach((h, i) => { if (UI.mouseIn(h.x, h.y, h.w, h.h)) hov = i; });
      if (hov >= 0 && m.moved) this.focus = hov;
      if (m.clicked && hov >= 0) { const h = this.hot[hov]; if (h.click) h.click(); return; }
      if (m.wheel && hov >= 0) { const h = this.hot[hov]; if (m.wheel < 0 && h.up) h.up(); if (m.wheel > 0 && h.down) h.down(); }
      // Tastatur
      if (this.focus >= this.hot.length) this.focus = -1;
      const f = this.hot[this.focus];
      const nav = d => {
        if (this.focus < 0) { this.focus = 0; return; }
        const a = this.hot[this.focus], ax = a.x + a.w / 2, ay = a.y + a.h / 2;
        let best = -1, bd = 1e9;
        this.hot.forEach((h, i) => {
          if (i === this.focus) return;
          const dx = h.x + h.w / 2 - ax, dy = h.y + h.h / 2 - ay;
          const ok = d === 'l' ? dx < -2 : d === 'r' ? dx > 2 : d === 'u' ? dy < -2 : dy > 2;
          if (!ok) return;
          const along = (d === 'l' || d === 'r') ? Math.abs(dx) : Math.abs(dy);
          const across = (d === 'l' || d === 'r') ? Math.abs(dy) : Math.abs(dx);
          const sc = along + across * 2.5;
          if (sc < bd) { bd = sc; best = i; }
        });
        if (best < 0) { const n = this.hot.length; best = (this.focus + ((d === 'l' || d === 'u') ? n - 1 : 1)) % n; }
        this.focus = best; RH.audio.sfx('tick');
      };
      if (RH.hit('up')) { if (f && f.up) f.up(); else nav('u'); }
      if (RH.hit('down')) { if (f && f.down) f.down(); else nav('d'); }
      if (RH.hit('left')) { if (f && f.left) f.left(); else nav('l'); }
      if (RH.hit('right')) { if (f && f.right) f.right(); else nav('r'); }
      if (RH.hit('act')) { if (f && f.click) f.click(); else if (this.focus < 0) this.focus = 0; }
    }
    render(c) {
      UI.dim(c, 0.82);
      const sx = this.shakeT > 0 ? Math.round(Math.sin(this.t * 60) * 3) : 0;
      c.save(); c.translate(sx, 0);
      this.draw(c);
      c.restore();
      if (!this.noBack) UI.button(c, 14, H - 22, 74, 15, 'Zurück [Esc]', this.focus >= 0 && this.hot[this.focus] && this.hot[this.focus].back);
      // Fokus
      const f = this.hot[this.focus];
      if (f && !f.back && RH.input.lastDevice === 'kb') {
        const on = Math.floor(this.t * 4) % 2 === 0;
        G.frame(c, f.x - 2, f.y - 2, f.w + 4, f.h + 4, on ? P.y4 : P.y2);
      }
      if (this.msgT > 0 && this.msg) {
        const lines = F.wrap(this.msg, 300);
        const w = Math.max(...lines.map(l => F.measure(l))) + 20, hh = lines.length * 11 + 10;
        c.globalAlpha = Math.min(1, this.msgT * 3);
        UI.panel(c, W / 2 - w / 2, H - 30 - hh, w, hh);
        F.draw(c, lines.join('\n'), W / 2, H - 25 - hh, P.p4, { align: 'center', lh: 11, hl: P.y3 });
        c.globalAlpha = 1;
      }
    }
    title(c, txt) { F.draw(c, txt, W / 2, 6, P.y3, { align: 'center', shadow: P.k0 }); }
    arrowBtn(c, x, y, dir, hover) {
      G.rect(c, x, y, 14, 12, hover ? P.y1 : P.k2); G.frame(c, x, y, 14, 12, P.y0);
      F.draw(c, dir, x + 7, y + 1, hover ? P.wh : P.y3, { align: 'center' });
    }
    isHover(h) { return h && UI.mouseIn(h.x, h.y, h.w, h.h); }
  }
  RH.Puzzle = Puzzle;

  /* ============================================================ Standuhr */
  PZ.clock = class extends Puzzle {
    init() { this.h = RH.S.f.clockH !== undefined ? RH.S.f.clockH : 7; this.m = RH.S.f.clockM !== undefined ? RH.S.f.clockM : 20; this.swing = 0; }
    set(dh, dm) {
      if (dh) this.h = (this.h + dh + 12) % 12;
      if (dm) { this.m += dm; if (this.m >= 60) { this.m -= 60; this.h = (this.h + 1) % 12; } if (this.m < 0) { this.m += 60; this.h = (this.h + 11) % 12; } }
      RH.S.f.clockH = this.h; RH.S.f.clockM = this.m;
      RH.audio.sfx('click');
    }
    layout() {
      this.hs(250, 58, 14, 12, { click: () => this.set(-1, 0), up: () => this.set(1, 0), down: () => this.set(-1, 0) });
      this.hs(330, 58, 14, 12, { click: () => this.set(1, 0), up: () => this.set(1, 0), down: () => this.set(-1, 0) });
      this.hs(250, 98, 14, 12, { click: () => this.set(0, -5), up: () => this.set(0, 5), down: () => this.set(0, -5) });
      this.hs(330, 98, 14, 12, { click: () => this.set(0, 5), up: () => this.set(0, 5), down: () => this.set(0, -5) });
      this.hs(246, 140, 102, 18, { click: () => this.push() });
    }
    async push() {
      this.busy = true;
      RH.audio.sfx('tick');
      for (let i = 0; i < 20; i++) { this.swing = Math.sin(i / 3) * (1 - i / 20); await RH.wait(0.05); }
      this.swing = 0;
      if (this.h === 2 && this.m === 50) {
        RH.audio.sfx('chime');
        this.busy = false;
        await this.success('Die Uhr schlägt. Tief im Gehäuse klickt etwas.');
      } else { this.busy = false; this.fail('Das Pendel schwingt ein paarmal und erstarrt wieder.'); }
    }
    draw(c) {
      this.title(c, 'Die Standuhr');
      const cx = 130, cy = 112, r = 76;
      G.rect(c, cx - 92, cy - 96, 184, 196, P.w1); G.rect(c, cx - 88, cy - 92, 176, 188, P.w2);
      G.frame(c, cx - 84, cy - 88, 168, 180, P.w3);
      G.circle(c, cx, cy, r + 4, P.y1); G.circle(c, cx, cy, r + 2, P.y3); G.circle(c, cx, cy, r, P.p4);
      G.ring(c, cx, cy, r - 14, P.p2);
      const ROM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
      for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2; const rr = i % 5 ? r - 4 : r - 6; G.px(c, cx + Math.sin(a) * rr, cy - Math.cos(a) * rr, P.k3); }
      ROM.forEach((s, i) => { const a = i / 12 * Math.PI * 2; F.draw(c, s, cx + Math.sin(a) * (r - 22), cy - Math.cos(a) * (r - 22) - 4, P.k1, { align: 'center' }); });
      F.draw(c, 'TEMPUS FUGIT', cx, cy + 26, P.p0, { align: 'center' });
      const am = this.m / 60 * Math.PI * 2, ah = (this.h + this.m / 60) / 12 * Math.PI * 2;
      const hand = (a, len, w, col) => { for (let k = -w; k <= w; k++) G.line(c, cx + Math.cos(a) * k, cy + Math.sin(a) * k, cx + Math.sin(a) * len, cy - Math.cos(a) * len, col); };
      hand(ah, 36, 1, P.k1); hand(am, 58, 0, P.k1);
      G.circle(c, cx, cy, 4, P.y2); G.px(c, cx - 1, cy - 1, P.y4);
      // Pendel angedeutet
      const pw = Math.round(this.swing * 18);
      G.rect(c, cx - 30, cy + 82, 60, 14, P.k0); G.line(c, cx, cy + 82, cx + pw, cy + 92, P.y2); G.circle(c, cx + pw, cy + 93, 3, P.y3);
      // Bedienfeld
      UI.panel(c, 236, 30, 124, 140);
      F.draw(c, 'Stundenzeiger', 298, 44, P.p3, { align: 'center' });
      F.draw(c, 'Minutenzeiger', 298, 84, P.p3, { align: 'center' });
      const hv = i => this.isHover(this.hot[i]) || this.focus === i;
      this.arrowBtn(c, 250, 58, '◄', hv(0)); this.arrowBtn(c, 330, 58, '►', hv(1));
      this.arrowBtn(c, 250, 98, '◄', hv(2)); this.arrowBtn(c, 330, 98, '►', hv(3));
      F.draw(c, String(this.h === 0 ? 12 : this.h), 298, 59, P.y4, { align: 'center' });
      F.draw(c, String(this.m).padStart(2, '0'), 298, 99, P.y4, { align: 'center' });
      UI.button(c, 246, 140, 102, 18, 'Pendel anstoßen', hv(4));
      F.draw(c, '»Stell mich auf die\nStunde des Feuers.«', 298, 116, P.p1, { align: 'center' });
    }
  };

  /* ===================================================== Kombinationsschloss */
  PZ.lock = class extends Puzzle {
    init() {
      const o = this.opts;
      this.chars = o.chars || '0123456789';
      this.n = o.answer.length;
      const saved = RH.S.f[o.key];
      this.val = saved ? saved.slice() : new Array(this.n).fill(0);
    }
    rot(i, d) { this.val[i] = (this.val[i] + d + this.chars.length) % this.chars.length; RH.S.f[this.opts.key] = this.val.slice(); RH.audio.sfx('click'); }
    layout() {
      const ww = 26, gap = 6, tot = this.n * ww + (this.n - 1) * gap, x0 = Math.round(W / 2 - tot / 2);
      this.x0 = x0; this.ww = ww; this.gap = gap;
      for (let i = 0; i < this.n; i++) {
        const x = x0 + i * (ww + gap);
        this.hs(x, 70, ww, 14, { click: () => this.rot(i, -1), up: () => this.rot(i, -1), down: () => this.rot(i, 1) });
        this.hs(x, 126, ww, 14, { click: () => this.rot(i, 1), up: () => this.rot(i, -1), down: () => this.rot(i, 1) });
      }
      this.hs(W / 2 - 45, 160, 90, 18, { click: () => this.tryOpen() });
    }
    tryOpen() {
      const s = this.val.map(v => this.chars[v]).join('');
      if (s === this.opts.answer) { RH.audio.sfx('unlock'); this.success(this.opts.okText || 'Klick! Das Schloss springt auf.'); }
      else this.fail(this.opts.failText || 'Das Schloss rührt sich nicht.');
    }
    draw(c) {
      const o = this.opts;
      this.title(c, o.title || 'Schloss');
      const skin = o.skin || 'brass';
      const base = skin === 'iron' ? [P.s1, P.s2, P.s3] : skin === 'safe' ? [P.k2, P.s1, P.s2] : [P.y0, P.y1, P.y2];
      const tot = this.n * this.ww + (this.n - 1) * this.gap;
      const bx = this.x0 - 24, bw = tot + 48;
      if (skin === 'iron') { G.rect(c, W / 2 - 40, 30, 80, 40, P.k0); G.rect(c, W / 2 - 34, 36, 68, 34, P.k0); for (let k = 0; k < 6; k++) { G.ring(c, W / 2, 62, 38 - k, P.s3); } G.rect(c, W / 2 - 46, 58, 92, 30, P.k0); }
      G.rect(c, bx, 56, bw, 98, base[0]); G.rect(c, bx + 2, 58, bw - 4, 94, base[1]);
      G.hl(c, bx + 2, 58, bw - 4, base[2]);
      if (skin === 'safe') { G.circle(c, bx + 12, 66, 3, P.s3); G.circle(c, bx + bw - 12, 66, 3, P.s3); G.circle(c, bx + 12, 144, 3, P.s3); G.circle(c, bx + bw - 12, 144, 3, P.s3); }
      for (let i = 0; i < this.n; i++) {
        const x = this.x0 + i * (this.ww + this.gap);
        G.rect(c, x, 86, this.ww, 38, P.k0);
        for (let k = -1; k <= 1; k++) {
          const ch = this.chars[(this.val[i] + k + this.chars.length) % this.chars.length];
          const y = 101 + k * 12;
          G.rect(c, x + 1, y - 4, this.ww - 2, 12, k === 0 ? (skin === 'brass' ? P.p3 : P.s5) : (skin === 'brass' ? P.p1 : P.s3));
          F.draw(c, ch, x + this.ww / 2, y - 2, k === 0 ? P.k0 : P.k3, { align: 'center' });
        }
        G.hl(c, x, 93, this.ww, P.k1); G.hl(c, x, 117, this.ww, P.k1);
        const h1 = this.hot[i * 2], h2 = this.hot[i * 2 + 1];
        this.arrowBtn(c, x + 6, 70, '▲', this.isHover(h1) || this.focus === i * 2);
        this.arrowBtn(c, x + 6, 126, '▼', this.isHover(h2) || this.focus === i * 2 + 1);
      }
      UI.button(c, W / 2 - 45, 160, 90, 18, o.button || 'Öffnen', this.isHover(this.hot[this.n * 2]) || this.focus === this.n * 2);
      if (o.note) F.draw(c, o.note, W / 2, 186, P.p2, { align: 'center' });
    }
  };

  /* ============================================================ Zettelkatalog */
  PZ.catalog = class extends Puzzle {
    init() { this.open = -1; }
    layout() {
      for (let i = 0; i < 26; i++) {
        const col = i % 6, row = Math.floor(i / 6);
        this.hs(34 + col * 30, 34 + row * 30, 26, 24, { click: () => this.pull(i) });
      }
    }
    pull(i) {
      this.open = i; RH.audio.sfx('drawer');
      const L = String.fromCharCode(65 + i);
      if (L === 'C' && !RH.has('chiffrierscheibe')) {
        RH.give('chiffrierscheibe');
        if (!RH.S.docs.includes('katalog_c')) RH.S.docs.push('katalog_c');
        this.say('Zwischen den Karten liegt eine runde Messingscheibe!');
      }
    }
    draw(c) {
      this.title(c, 'Der Zettelkatalog');
      G.rect(c, 24, 24, 192, 178, P.w1); G.rect(c, 26, 26, 188, 174, P.w3);
      for (let i = 0; i < 30; i++) {
        const col = i % 6, row = Math.floor(i / 6);
        const x = 34 + col * 30, y = 34 + row * 30;
        G.rect(c, x, y, 26, 24, P.w2); G.hl(c, x, y, 26, P.w5); G.hl(c, x, y + 23, 26, P.w0);
        if (i < 26) {
          const hover = this.isHover(this.hot[i]) || this.focus === i;
          G.rect(c, x + 7, y + 4, 12, 9, hover ? P.y3 : P.y2); G.frame(c, x + 7, y + 4, 12, 9, P.y0);
          F.draw(c, String.fromCharCode(65 + i), x + 13, y + 4, P.k0, { align: 'center' });
          G.rect(c, x + 9, y + 16, 8, 3, P.y1);
          if (this.open === i) { G.rect(c, x, y, 26, 24, P.k0); G.rect(c, x + 2, y + 8, 22, 16, P.p3); }
        }
      }
      UI.panel(c, 226, 30, 158, 168, 'parch');
      if (this.open < 0) { F.draw(c, F.wrap('Hunderte vergilbte Karteikarten, nach Buchstaben geordnet. Welche Schublade willst du aufziehen?', 136).join('\n'), 236, 42, P.w1, { lh: 11 }); return; }
      const L = String.fromCharCode(65 + this.open);
      const txt = RH.CATALOG[L] || 'Die Karten in dieser Schublade sind vergilbt und nichtssagend: Titel, Signaturen, Ausleihdaten aus längst vergangenen Jahrzehnten.';
      F.draw(c, 'Schublade ' + L, 305, 38, P.r1, { align: 'center' });
      F.draw(c, F.wrap(txt, 138).slice(0, 13).join('\n'), 234, 54, P.w1, { lh: 11, hl: P.r2 });
    }
  };

  /* =========================================================== Chiffrierscheibe */
  PZ.cipher = class extends Puzzle {
    init() { this.shift = RH.S.f.cipherShift || 0; this.selC = -1; }
    rot(d) { this.shift = (this.shift + d + 26) % 26; RH.S.f.cipherShift = this.shift; RH.audio.sfx('click'); }
    layout() {
      this.hs(244, 176, 14, 12, { click: () => this.rot(-1), left: () => this.rot(-1), right: () => this.rot(1) });
      this.hs(366, 176, 14, 12, { click: () => this.rot(1), left: () => this.rot(-1), right: () => this.rot(1) });
      if (RH.S.f.sawCipher) {
        const ct = RH.CIPHERTEXT.replace(/ /g, '');
        for (let i = 0; i < ct.length; i++) this.hs(242 + (i % 7) * 18, 108 + Math.floor(i / 7) * 18, 14, 14, { click: () => { this.selC = ct.charCodeAt(i) - 65; RH.audio.sfx('tick'); } });
      }
    }
    draw(c) {
      this.title(c, 'Chiffrierscheibe nach Alberti');
      const cx = 118, cy = 112, R1 = 76, R2 = 55;
      G.circle(c, cx, cy, R1 + 8, P.y0); G.circle(c, cx, cy, R1 + 6, P.p1); G.circle(c, cx, cy, R1 - 8, P.p2);
      G.circle(c, cx, cy, R2 + 8, P.y0); G.circle(c, cx, cy, R2 + 6, P.p3); G.circle(c, cx, cy, R2 - 9, P.p2);
      G.circle(c, cx, cy, 6, P.y2); G.px(c, cx - 1, cy - 1, P.y4);
      const plainSel = this.selC >= 0 ? (this.selC - this.shift + 26) % 26 : -1;
      for (let i = 0; i < 26; i++) {
        const a = -Math.PI / 2 + i / 26 * Math.PI * 2;
        const ox = cx + Math.cos(a) * R1, oy = cy + Math.sin(a) * R1;
        const ix = cx + Math.cos(a) * R2, iy = cy + Math.sin(a) * R2;
        const inner = (i + this.shift) % 26;
        const hiO = i === plainSel, hiI = inner === this.selC;
        if (hiO || hiI) G.line(c, cx + Math.cos(a) * (R2 + 6), cy + Math.sin(a) * (R2 + 6), cx + Math.cos(a) * (R1 - 6), cy + Math.sin(a) * (R1 - 6), P.r3);
        if (hiO) G.circle(c, ox, oy, 6, P.y3);
        if (hiI) G.circle(c, ix, iy, 6, P.r3);
        F.draw(c, String.fromCharCode(65 + i), ox, oy - 4, P.k0, { align: 'center' });
        F.draw(c, String.fromCharCode(65 + inner), ix, iy - 4, hiI ? P.wh : P.r1, { align: 'center' });
        G.line(c, cx + Math.cos(a + Math.PI / 26) * (R1 - 7), cy + Math.sin(a + Math.PI / 26) * (R1 - 7), cx + Math.cos(a + Math.PI / 26) * (R1 + 5), cy + Math.sin(a + Math.PI / 26) * (R1 + 5), P.p0);
      }
      // Markierung
      
      const h0 = this.isHover(this.hot[0]) || this.focus === 0, h1 = this.isHover(this.hot[1]) || this.focus === 1;
      UI.panel(c, 232, 24, 152, 172, 'parch');
      G.rect(c, 240, 172, 136, 20, P.k1);
      this.arrowBtn(c, 244, 176, '◄', h0); this.arrowBtn(c, 366, 176, '►', h1);
      F.draw(c, 'Verschiebung: ' + this.shift, 312, 178, P.y4, { align: 'center' });
      F.draw(c, F.wrap('Außen: Klartext. Innen: Geheimschrift. Drehe die innere Scheibe um so viele Felder, wie der Schlüssel befiehlt.', 136).join('\n'), 240, 30, P.w1, { lh: 10 });
      if (RH.S.f.sawCipher) {
        F.draw(c, 'Inschrift der Vitrine:', 240, 94, P.r1);
        const ct = RH.CIPHERTEXT.replace(/ /g, '');
        for (let i = 0; i < ct.length; i++) {
          const x = 242 + (i % 7) * 18, y = 108 + Math.floor(i / 7) * 18;
          const sel = this.selC === ct.charCodeAt(i) - 65;
          G.rect(c, x, y, 14, 14, sel ? P.r2 : P.p2); G.frame(c, x, y, 14, 14, P.p0);
          F.draw(c, ct[i], x + 7, y + 2, sel ? P.wh : P.k0, { align: 'center' });
        }
        F.draw(c, F.wrap('Klick zeigt den Buchstaben auf der Scheibe.', 136).join('\n'), 240, 148, P.p0, { lh: 10 });
      } else F.draw(c, F.wrap('Du hast noch keine verschlüsselte Botschaft gefunden.', 134).join('\n'), 240, 90, P.p0, { lh: 10 });
    }
  };

  /* ========================================================= Bücherregal */
  PZ.books = class extends Puzzle {
    init() { this.pulled = (RH.S.f.gPulled || []).slice(); this.hover = -1; }
    layout() {
      const xs = this.bookX();
      RH.GBOOKS.forEach((b, i) => this.hs(xs[i], 62, 22, 86, { click: () => this.pull(i) }));
    }
    bookX() { return [70, 112, 160, 206, 252, 300]; }
    async pull(i) {
      if (this.pulled.includes(i)) { this.say('Dieses Buch ist bereits herausgezogen.'); return; }
      this.pulled.push(i); RH.S.f.gPulled = this.pulled.slice();
      RH.audio.sfx('book');
      if (this.pulled.length === 3) {
        this.busy = true;
        await RH.wait(0.7);
        if (this.pulled.join() === '0,2,4') {
          RH.audio.sfx('unlock');
          this.busy = false;
          this.success('Ein Klacken im Regal – hinter dir springt die Vitrine auf!');
        } else {
          RH.audio.sfx('wrong');
          this.say('Klack. Die Bücher gleiten zurück an ihren Platz.');
          this.pulled = []; RH.S.f.gPulled = [];
          this.busy = false;
        }
      }
    }
    draw(c) {
      this.title(c, 'Regal der Grammatik');
      G.rect(c, 40, 26, 320, 160, P.w0); G.rect(c, 44, 30, 312, 152, P.w2);
      G.rect(c, 48, 52, 304, 100, P.k1);
      G.rect(c, 44, 150, 312, 8, P.w3); G.hl(c, 44, 150, 312, P.w5);
      G.rect(c, 150, 34, 100, 14, P.y2); G.frame(c, 150, 34, 100, 14, P.y0);
      F.draw(c, 'GRAMMATICA', 200, 36, P.k0, { align: 'center' });
      // Füllbücher
      let x = 50;
      const xs = this.bookX();
      let k = 0;
      while (x < 350) {
        const special = xs.findIndex(v => Math.abs(v - x) < 6);
        if (special >= 0) { x = xs[special] + 24; continue; }
        if (xs.some(v => x + 8 > v && x < v + 22)) { x++; continue; }
        const bw = 6 + Math.floor(U.hash(k, 1, 4) * 5), bh = 70 + Math.floor(U.hash(k, 2, 4) * 16);
        const col = [P.w3, P.w2, P.r1, P.g1, P.b1, P.k3, P.w4][Math.floor(U.hash(k, 3, 4) * 7)];
        G.rect(c, x, 150 - bh, bw, bh, col); G.vl(c, x, 150 - bh, bh, RH.mix(col, '#fff', 0.15)); G.hl(c, x, 150 - bh + 8, bw, P.y1);
        x += bw + 1; k++;
      }
      RH.GBOOKS.forEach((b, i) => {
        const out = this.pulled.includes(i);
        const bx = xs[i], by = 64 + (out ? 6 : 0);
        const hov = this.isHover(this.hot[i]) || this.focus === i;
        G.rect(c, bx - 1, by - 1, 24, 88, P.k0);
        G.rect(c, bx, by, 22, 86, b.col); G.vl(c, bx + 1, by, 86, b.hi);
        G.hl(c, bx, by + 8, 22, P.y3); G.hl(c, bx, by + 76, 22, P.y3);
        for (let j = 0; j < Math.min(9, b.name.length); j++) { /* senkrechter Titel */ }
        const short = b.name.split(' ')[0];
        for (let j = 0; j < short.length; j++) F.draw(c, short[j], bx + 11, by + 14 + j * 9, b.col === P.p3 ? P.k1 : P.y4, { align: 'center' });
        if (out) G.rect(c, bx, by + 86, 22, 3, P.k0);
        if (hov) G.frame(c, bx - 2, by - 2, 26, 90, P.y4);
      });
      const fi = this.hot.findIndex((h, i) => i < 6 && (this.isHover(h) || this.focus === i));
      if (fi >= 0) {
        const b = RH.GBOOKS[fi];
        UI.panel(c, 100, 162, 200, 26);
        F.draw(c, b.name, 200, 165, P.y3, { align: 'center' });
        F.draw(c, '»' + b.sub + '«', 200, 176, P.p3, { align: 'center' });
      }
      F.draw(c, 'Gezogen: ' + this.pulled.length + ' / 3', 350, 190, P.p2, { align: 'right' });
    }
  };

  /* ============================================================ Dürer-Stich */
  RH.MAGIC = [[16, 3, 2, 13], [5, 10, 11, 8], [9, 6, 7, 12], [4, 15, 14, 1]];
  PZ.duerer = class extends Puzzle {
    layout() { }
    draw(c) {
      this.title(c, 'Kupferstich »Melencolia I«');
      const x = 30, y = 22, w = 200, h = 176;
      RH.ui.panel(c, x - 6, y - 4, w + 12, h + 8);
      G.rect(c, x, y, w, h, P.p3);
      // Schraffur
      for (let yy = 0; yy < h; yy += 2) for (let xx = (yy / 2) % 3; xx < w; xx += 3) if (U.hash(xx, yy, 5) < 0.35 + yy / h * 0.25) G.px(c, x + xx, y + yy, P.p1);
      const ink = P.w1;
      // Engel (sitzend, Kopf aufgestützt)
      G.ellipse(c, x + 70, y + 120, 34, 30, P.p0);
      G.ellipse(c, x + 64, y + 72, 12, 13, P.p2); G.ellipse(c, x + 62, y + 70, 9, 10, P.p1);
      G.line(c, x + 56, y + 80, x + 74, y + 100, ink);
      for (let i = 0; i < 6; i++) G.line(c, x + 80, y + 70 + i * 6, x + 120, y + 40 + i * 9, P.p0);
      G.line(c, x + 80, y + 70, x + 124, y + 38, ink);
      G.ring(c, x + 62, y + 60, 9, ink);
      // Polyeder
      c.fillStyle = P.p2; c.beginPath(); c.moveTo(x + 120, y + 112); c.lineTo(x + 142, y + 96); c.lineTo(x + 164, y + 110); c.lineTo(x + 160, y + 140); c.lineTo(x + 130, y + 146); c.closePath(); c.fill();
      G.line(c, x + 120, y + 112, x + 164, y + 110, ink); G.line(c, x + 142, y + 96, x + 140, y + 128, ink);
      // Leiter
      G.line(c, x + 176, y + 20, x + 168, y + 110, ink); G.line(c, x + 188, y + 20, x + 180, y + 110, ink);
      for (let k = 0; k < 8; k++) G.hl(c, x + 175 - k, y + 28 + k * 11, 12, ink);
      // Sanduhr und Glocke
      G.rect(c, x + 120, y + 30, 12, 2, ink); G.line(c, x + 121, y + 32, x + 131, y + 44, ink); G.line(c, x + 131, y + 32, x + 121, y + 44, ink); G.rect(c, x + 120, y + 44, 12, 2, ink);
      G.circle(c, x + 146, y + 26, 5, P.p1); G.ring(c, x + 146, y + 26, 5, ink);
      // Komet und Regenbogen
      G.ring(c, x + 30, y + 30, 20, P.p1); G.circle(c, x + 16, y + 20, 2, P.wh); G.line(c, x + 16, y + 20, x + 4, y + 26, P.wh);
      // Schriftband
      G.rect(c, x + 6, y + 8, 46, 9, P.p2); F.draw(c, 'MELENCOLIA I', x + 29, y + 8, ink, { align: 'center' });
      // Magisches Quadrat (klein)
      const qx = x + 150, qy = y + 52;
      G.rect(c, qx, qy, 26, 26, P.p2); G.frame(c, qx, qy, 26, 26, ink);
      for (let k = 1; k < 4; k++) { G.vl(c, qx + k * 6.5, qy, 26, ink); G.hl(c, qx, qy + k * 6.5, 26, ink); }
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) G.px(c, qx + 3 + k * 6.5, qy + 3 + r * 6.5, ink);
      G.circle(c, qx + 10, qy + 22, 3, P.k1); G.circle(c, qx + 16, qy + 23, 3, P.k1);
      // Rechte Seite: Lupe
      RH.ui.panel(c, 244, 22, 140, 176, 'parch');
      if (!RH.has('lupe')) {
        F.draw(c, F.wrap('Ein Kupferstich nach Albrecht Dürer. In der Ecke hängt ein kleines Zahlenquadrat an der Wand, doch die Ziffern sind winzig. Ohne Vergrößerung ist nichts zu erkennen.', 122).join('\n'), 252, 30, P.w1, { lh: 11 });
        G.ring(c, 314, 160, 18, P.p0); G.line(c, 300, 146, 328, 174, P.p0);
        return;
      }
      F.draw(c, 'Durch die Lupe:', 314, 28, P.r1, { align: 'center' });
      const gx = 266, gy = 46, cs = 24;
      G.circle(c, 314, 94, 58, P.y1); G.circle(c, 314, 94, 56, P.p4);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) {
        const X = gx + k * cs, Y = gy + r * cs;
        G.frame(c, X, Y, cs + 1, cs + 1, P.w1);
        const blot = r === 3 && (k === 1 || k === 2);
        if (blot) { G.circle(c, X + 12, Y + 12, 9, P.k1); G.circle(c, X + 15 + (k - 1) * 2, Y + 9, 5, P.k1); G.px(c, X + 4, Y + 20, P.k1); }
        else F.draw(c, String(RH.MAGIC[r][k]), X + 12, Y + 8, P.k0, { align: 'center' });
      }
      F.draw(c, F.wrap('Zwei Zahlen der untersten Reihe sind unter Tinte verschwunden.', 126).join('\n'), 252, 160, P.w1, { lh: 10 });
    }
  };

  /* ============================================================ Tischordnung */
  RH.SEAT_NAMES = ['A. Falk', 'B. Holm', 'C. Weyde', 'D. Krell', 'E. Lind', 'F. Asch'];
  RH.SEAT_SOLUTION = [0, 3, 2, 5, 1, 4]; // N1,N2,N3,S1,S2,S3
  PZ.seating = class extends Puzzle {
    init() { this.seats = (RH.S.f.seats || [-1, -1, -1, -1, -1, -1]).slice(); this.sel = -1; }
    seatPos(i) { const col = i % 3, top = i < 3; return { x: 110 + col * 70, y: top ? 52 : 132 }; }
    layout() {
      for (let i = 0; i < 6; i++) { const p = this.seatPos(i); this.hs(p.x - 22, p.y, 44, 22, { click: () => this.clickSeat(i) }); }
      for (let i = 0; i < 6; i++) this.hs(28 + i * 58, 172, 52, 16, { click: () => this.clickCard(i) });
      this.hs(326, 40, 64, 16, { click: () => RH.showDoc('tischordnung') });
      this.hs(326, 64, 64, 16, { click: () => this.check() });
    }
    clickCard(n) {
      if (this.seats.includes(n)) { this.seats[this.seats.indexOf(n)] = -1; }
      this.sel = this.sel === n ? -1 : n; RH.audio.sfx('paper');
      this.store();
    }
    clickSeat(i) {
      if (this.sel >= 0) {
        const prev = this.seats[i];
        this.seats[i] = this.sel; this.sel = prev >= 0 ? prev : -1;
        RH.audio.sfx('paper');
      } else if (this.seats[i] >= 0) { this.sel = this.seats[i]; this.seats[i] = -1; RH.audio.sfx('paper'); }
      this.store();
    }
    store() { RH.S.f.seats = this.seats.slice(); }
    check() {
      if (this.seats.some(s => s < 0)) { this.say('Noch sind nicht alle Plätze besetzt.'); return; }
      RH.audio.sfx('chime');
      if (this.seats.join() === RH.SEAT_SOLUTION.join()) this.success('Die Kerzen flackern auf. Unter dem Tisch öffnet sich ein verborgenes Fach!');
      else this.fail('Der Klang verhallt. Etwas an der Ordnung stimmt nicht.');
    }
    draw(c) {
      this.title(c, 'Die Tischordnung des letzten Mahls');
      // Fenster oben = Norden
      G.rect(c, 40, 20, 270, 10, P.s2);
      for (const wx of [80, 160, 240]) { G.rect(c, wx, 20, 30, 8, P.b2); G.vl(c, wx + 15, 20, 8, P.k1); G.hl(c, wx, 27, 30, P.n2); }
      F.draw(c, 'Fensterseite', 176, 31, P.b5, { align: 'center' });
      // Kompass
      G.ring(c, 36, 104, 12, P.y2); F.draw(c, 'N', 36, 87, P.y4, { align: 'center' }); F.draw(c, 'W', 18, 100, P.p3, { align: 'center' }); F.draw(c, 'O', 54, 100, P.p3, { align: 'center' }); F.draw(c, 'S', 36, 114, P.p3, { align: 'center' });
      G.line(c, 36, 104, 36, 94, P.r3); G.line(c, 36, 104, 36, 114, P.s4);
      // Tisch
      G.rect(c, 70, 82, 220, 44, P.w1); G.rect(c, 72, 84, 216, 40, P.w3); G.hl(c, 72, 84, 216, P.w5);
      G.rect(c, 72, 100, 216, 8, P.r2);
      F.draw(c, 'Westen', 58, 136, P.s4, { align: 'center' }); F.draw(c, 'Osten', 304, 136, P.s4, { align: 'center' });
      for (let i = 0; i < 6; i++) {
        const p = this.seatPos(i), hov = this.isHover(this.hot[i]) || this.focus === i;
        G.rect(c, p.x - 22, p.y, 44, 22, hov ? P.w4 : P.w2); G.frame(c, p.x - 22, p.y, 44, 22, P.w0);
        G.rect(c, p.x - 18, p.y + 3, 36, 16, P.r1);
        const n = this.seats[i];
        if (n >= 0) { G.rect(c, p.x - 20, p.y + 5, 40, 12, P.p4); F.draw(c, RH.SEAT_NAMES[n], p.x, p.y + 6, P.k1, { align: 'center' }); }
        else F.draw(c, ['N1', 'N2', 'N3', 'S1', 'S2', 'S3'][i], p.x, p.y + 6, P.r3, { align: 'center' });
        G.ellipse(c, p.x, i < 3 ? 90 : 118, 5, 2, P.s6);
      }
      // Karten
      F.draw(c, 'Tischkarten:', 28, 160, P.p2);
      for (let i = 0; i < 6; i++) {
        const x = 28 + i * 58, placed = this.seats.includes(i), hov = this.isHover(this.hot[6 + i]) || this.focus === 6 + i;
        G.rect(c, x, 172, 52, 16, this.sel === i ? P.y3 : placed ? P.s2 : P.p4);
        G.frame(c, x, 172, 52, 16, hov ? P.y4 : P.p0);
        F.draw(c, RH.SEAT_NAMES[i], x + 26, 175, placed && this.sel !== i ? P.s4 : P.k1, { align: 'center' });
      }
      UI.button(c, 326, 40, 64, 16, 'Notiz lesen', this.isHover(this.hot[12]) || this.focus === 12);
      UI.button(c, 326, 64, 64, 16, 'Glocke', this.isHover(this.hot[13]) || this.focus === 13);
      F.draw(c, F.wrap('Wähle eine Karte, dann einen Platz. Die Glocke prüft die Ordnung.', 64).join('\n'), 326, 88, P.s4, { lh: 10 });
    }
  };

  /* ============================================================ Rätselbüste */
  RH.RIDDLES = [
    { q: 'Ich habe Städte, doch keine Häuser. Ich habe Wälder, doch keine Bäume. Ich habe Meere, doch kein Wasser. Was bin ich?', a: ['KARTE', 'LANDKARTE', 'WELTKARTE', 'ATLAS', 'GLOBUS', 'STADTPLAN'], len: 5 },
    { q: 'Ich antworte, ohne gefragt zu sein. Ich spreche jede Sprache und habe doch nie ein eigenes Wort gesagt. Was bin ich?', a: ['ECHO', 'WIDERHALL', 'NACHHALL'], len: 4 },
    { q: 'Es gehört dir allein, und doch gebrauchen es andere weit öfter als du selbst. Was ist es?', a: ['NAME', 'NAMEN', 'DEINNAME', 'VORNAME', 'MEINNAME'], len: 4 },
    { q: 'Ich bin des Redners größte Furcht und des Weisen größte Kunst. Wer meinen Namen ausspricht, der bricht mich. Was bin ich?', a: ['SCHWEIGEN', 'STILLE', 'RUHE', 'DASSCHWEIGEN', 'DIESTILLE'], len: 9 }
  ];
  const KB = ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNMß'];
  PZ.riddle = class extends Puzzle {
    init() { this.idx = RH.S.f.riddleIdx || 0; this.input = ''; RH.input.textMode = true; this.flash = 0; }
    close(v) { RH.input.textMode = false; super.close(v); }
    layout() {
      KB.forEach((row, r) => { for (let i = 0; i < row.length; i++) { const ch = row[i]; this.hs(150 + i * 21 + r * 8, 146 + r * 16, 19, 14, { click: () => this.type(ch) }); } });
      this.hs(318, 178, 34, 14, { click: () => this.type('⌫') });
      this.hs(356, 178, 30, 14, { click: () => this.submit() });
    }
    type(ch) {
      if (this.busy) return;
      if (ch === '⌫') this.input = this.input.slice(0, -1);
      else if (this.input.length < 16) this.input += ch;
      RH.audio.sfx('tick');
    }
    custom() {
      if (RH.hit('back')) { RH.audio.sfx('back'); this.close(false); return true; }
      for (const k of RH.input.typed) {
        if (k.key === 'Backspace') this.type('⌫');
        else if (k.key === 'Enter') this.submit();
        else if (k.key && k.key.length === 1 && /[a-zA-ZäöüÄÖÜß ]/.test(k.key)) this.type(k.key.toUpperCase() === 'SS' ? 'ß' : (k.key === 'ß' ? 'ß' : k.key.toUpperCase()));
      }
      const m = RH.input.mouse;
      if (m.clicked) { const h = this.hot.find(h => UI.mouseIn(h.x, h.y, h.w, h.h)); if (h && h.click) h.click(); }
      return true;
    }
    async submit() {
      if (this.busy || !this.input.trim()) return;
      const R = RH.RIDDLES[this.idx];
      const ans = U.norm(this.input);
      if (R.a.includes(ans)) {
        this.busy = true;
        RH.audio.sfx('select');
        this.say('»Richtig.«', 1.4);
        this.flash = 1;
        await RH.wait(1.4);
        this.idx++; RH.S.f.riddleIdx = this.idx; this.input = '';
        this.busy = false;
        if (this.idx >= RH.RIDDLES.length) { this.busy = false; await this.success('»Wer das rechte Wort findet, dem öffnet sich der Mund.«'); }
      } else { this.fail('»Falsch. Denke nach, Suchende Seele.«'); this.input = ''; }
    }
    draw(c) {
      this.title(c, 'Die Büste des Redners');
      // Steinkopf
      const x = 28, y = 24;
      G.rect(c, x, y, 112, 170, P.k2);
      G.rect(c, x + 24, y + 26, 64, 84, P.s4); G.vl(c, x + 24, y + 26, 84, P.s5); G.rect(c, x + 80, y + 30, 8, 80, P.s3);
      G.rect(c, x + 20, y + 20, 72, 14, P.s3); G.hl(c, x + 20, y + 18, 72, P.n3); G.hl(c, x + 22, y + 19, 68, P.n2);
      const glow = 0.6 + 0.4 * Math.sin(this.t * 3);
      G.rect(c, x + 36, y + 52, 12, 5, P.k1); G.rect(c, x + 64, y + 52, 12, 5, P.k1);
      G.rect(c, x + 39, y + 53, 6, 3, glow > 0.8 ? P.y4 : P.y3); G.rect(c, x + 67, y + 53, 6, 3, glow > 0.8 ? P.y4 : P.y3);
      G.rect(c, x + 53, y + 58, 6, 20, P.s3); G.hl(c, x + 50, y + 78, 12, P.s2);
      G.rect(c, x + 42, y + 88, 28, 6, P.k0);
      G.rect(c, x + 10, y + 110, 92, 50, P.s3); G.line(c, x + 12, y + 112, x + 70, y + 158, P.s2); G.hl(c, x + 10, y + 110, 92, P.s4);
      G.rect(c, x + 6, y + 158, 100, 10, P.s2); F.draw(c, 'RHETORICA', x + 56, y + 159, P.y2, { align: 'center' });
      // Rätsel
      UI.panel(c, 146, 24, 240, 92, 'parch');
      if (this.idx >= RH.RIDDLES.length) { F.draw(c, 'Die Büste schweigt.', 266, 60, P.w1, { align: 'center' }); return; }
      const R = RH.RIDDLES[this.idx];
      F.draw(c, 'Frage ' + (this.idx + 1) + ' von ' + RH.RIDDLES.length, 266, 29, P.r1, { align: 'center' });
      F.draw(c, F.wrap('»' + R.q + '«', 222).join('\n'), 155, 42, P.w1, { lh: 11 });
      // Eingabe
      G.rect(c, 150, 120, 236, 20, P.k0); G.rect(c, 151, 121, 234, 18, P.k2);
      const shown = this.input + (Math.floor(this.t * 2) % 2 ? '_' : ' ');
      F.draw(c, shown, 156, 126, P.y4);
      F.draw(c, '(' + R.len + ' Buchstaben)', 382, 126, P.s4, { align: 'right' });
      KB.forEach((row, r) => { for (let i = 0; i < row.length; i++) { const hx = 150 + i * 21 + r * 8, hy = 146 + r * 16; const h = this.isHover(this.hot.find(q => q.x === hx && q.y === hy)); G.rect(c, hx, hy, 19, 14, h ? P.y1 : P.k3); G.frame(c, hx, hy, 19, 14, P.k0); F.draw(c, row[i], hx + 10, hy + 2, P.p3, { align: 'center' }); } });
      UI.button(c, 318, 178, 34, 14, '<-', false);
      UI.button(c, 356, 178, 30, 14, 'OK', false);
      F.draw(c, 'Tippe die Antwort, [Enter] bestätigt', 150, 200, P.s4);
    }
  };
})();
