/* =========================================================================
   RABENHORST – Akte II: Rätsel-Nahansichten
   phono (Drehzahl), glyphview, puppen (Puppenhaus), klopfen (Morse hören),
   radio (Wellenlänge), glyphe (Schrift der Hörenden), wein (Flaschen ziehen),
   namen (die Schlafenden rufen). Zahlen- und Buchstabenschlösser: PZ.lock.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, UI = RH.ui;
  const W = RH.W, H = RH.H;
  const PZ = RH.PUZZLES, Puzzle = RH.Puzzle;
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);
  const f = () => RH.S.f;
  const GOLD = ['#5a4214', '#7a5a1c', '#a8812e', '#d4ab48', '#f0d27a'];
  RH.LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  /* ======================================================== Phonograph */
  PZ.phono = class extends Puzzle {
    init() { this.rpm = f().a2_rpm || 100; this.play = 0; this.garble = ''; }
    set(d) { this.rpm = U.clamp(this.rpm + d, 60, 240); f().a2_rpm = this.rpm; RH.audio.sfx('click'); this.play = 0; }
    layout() {
      this.hs(250, 120, 14, 12, { click: () => this.set(-10), up: () => this.set(10), down: () => this.set(-10) });
      this.hs(330, 120, 14, 12, { click: () => this.set(10), up: () => this.set(10), down: () => this.set(-10) });
      this.hs(246, 150, 102, 18, { click: () => this.start() });
    }
    async start() {
      if (this.busy) return;
      this.busy = true; this.play = 0.01;
      const d = Math.abs(this.rpm - 160);
      RH.audio.sfx('phono');
      const src = 'Lassen. Sie haben geredet. Wer redet, hört nicht.';
      for (let i = 0; i < 26; i++) {
        this.play = i / 26;
        if (d) this.garble = src.split('').map((ch, k) => (U.hash(k, i, d) < Math.min(0.9, d / 60) ? '~·-'[k % 3] : ch)).join('').slice(0, 10 + i);
        else this.garble = src.slice(0, 10 + i * 2);
        if (i % 6 === 0) RH.audio.sfx(d ? 'radio' : 'whisper');
        await RH.wait(0.07);
      }
      this.busy = false;
      if (!d) { f().a2_phonoDone = true; await this.success('Die Stimme ist klar. Die Walze spricht.'); }
      else this.fail(this.rpm < 160 ? 'Zu langsam: ein tiefes, zähes Brummen.' : 'Zu schnell: ein Quieken wie von Mäusen.');
    }
    draw(c) {
      this.title(c, 'Der Phonograph im Kontor');
      // Gerät
      R(c, 30, 130, 170, 60, '#43291b'); G.hl(c, 30, 130, 170, '#7a4d2e'); R(c, 40, 140, 150, 40, '#2e1c14');
      R(c, 60, 108, 110, 24, '#5a4a30'); for (let i = 0; i < 18; i++) G.vl(c, 64 + i * 6, 110, 20, i % 2 ? '#3a2a14' : '#4a3a1c');
      const sp = this.busy ? this.t * this.rpm / 20 : 0;
      for (let i = 0; i < 18; i++) { const x = 64 + ((i * 6 + sp) % 108); G.vl(c, x, 110, 20, '#7a5a2a'); }
      G.line(c, 150, 108, 175, 60, GOLD[2]);
      for (let i = 0; i < 26; i++) G.ring(c, 175 + i * 0.6, 58 - i * 1.1, 3 + i * 1.4, i % 3 ? GOLD[3] : GOLD[2]);
      // Schachtel mit Etikett
      R(c, 210, 40, 70, 50, '#8a7a5a'); R(c, 214, 44, 62, 42, '#d8cca8'); F.draw(c, 'EDISON', 245, 48, '#5a1e24', { align: 'center' });
      F.draw(c, 'Gold Moulded', 245, 60, '#2a1a10', { align: 'center' }); F.draw(c, '160 U/min', 245, 72, '#2a1a10', { align: 'center' });
      // Regler
      UI.panel(c, 240, 98, 112, 42);
      F.draw(c, 'Drehzahl', 296, 102, P.p2, { align: 'center' });
      F.draw(c, this.rpm + ' U/min', 297, 121, P.y4, { align: 'center' });
      this.arrowBtn(c, 250, 120, '◄', this.isHover(this.hot[0]));
      this.arrowBtn(c, 330, 120, '►', this.isHover(this.hot[1]));
      UI.button(c, 246, 150, 102, 18, 'Abspielen', this.isHover(this.hot[2]));
      if (this.play > 0) { UI.panel(c, 20, 20, 180, 30); F.draw(c, F.wrap(this.garble, 170).slice(0, 2).join('\n'), 26, 25, P.p4, { lh: 10 }); }
    }
  };

  /* ===================================== Zeichen der Hörenden ansehen */
  PZ.glyphview = class extends Puzzle {
    layout() {}
    draw(c) {
      const o = this.opts, word = o.word;
      this.title(c, o.title || 'Die Schrift der Hörenden');
      UI.panel(c, 40, 30, W - 80, 150, 'parch');
      if (o.seal) { G.circle(c, W / 2, 104, 66, GOLD[1]); G.circle(c, W / 2, 104, 62, GOLD[2]); G.circle(c, W / 2, 104, 58, GOLD[3]); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; G.ring(c, W / 2 + Math.cos(a) * 52, 104 + Math.sin(a) * 52, 3, GOLD[0]); } }
      const n = word.length, sw = 26, x0 = W / 2 - n * sw / 2;
      F.draw(c, word.split('').join('  '), W / 2, o.seal ? 78 : 64, o.seal ? '#3a2a08' : P.w1, { align: 'center', scale: 1 });
      word.split('').forEach((ch, i) => RH.drawGlyph(c, ch, x0 + i * sw + 6, o.seal ? 96 : 84, 3, o.seal ? '#3a2a08' : '#2a1a10'));
      if (o.note) F.draw(c, F.wrap(o.note, W - 110).join('\n'), W / 2, 150, P.w2, { align: 'center', lh: 10 });
    }
  };

  /* ========================================================== Puppenhaus */
  const ROOMS8 = ['Turm', 'Kind', 'Schlaf', 'Bad', 'Halle', 'Salon', 'Speise', 'Winter'];
  const DOLLS = [['johannes', 'Johannes', '#2a3a5a'], ['mama', 'Mama', '#121014'], ['ilse', 'Ilse', '#e8e4dc'], ['kemper', 'Kemper', '#2a2a30'], ['papa', 'Papa', '#3a2a3a']];
  const DOLL_OK = { johannes: 0, mama: 7, ilse: 3, kemper: 4, papa: 6 };
  PZ.puppen = class extends Puzzle {
    init() { this.pos = Object.assign({}, f().a2_dolls || {}); this.sel = null; }
    layout() {
      DOLLS.forEach(([id], i) => this.hs(16 + i * 26, 152, 24, 30, { click: () => { this.sel = id; RH.audio.sfx('tick'); } }));
      for (let k = 0; k < 8; k++) { const x = 156 + (k % 4) * 56, y = 50 + Math.floor(k / 4) * 62; this.hs(x, y, 52, 56, { click: () => this.place(k) }); }
      this.hs(W - 106, 186, 90, 16, { click: () => this.check() });
    }
    place(k) {
      if (!this.sel) { const d = Object.keys(this.pos).find(id => this.pos[id] === k); if (d) { delete this.pos[d]; this.sel = d; RH.audio.sfx('click'); } return; }
      for (const id in this.pos) if (this.pos[id] === k) delete this.pos[id];
      this.pos[this.sel] = k; this.sel = null; RH.audio.sfx('click');
      f().a2_dolls = Object.assign({}, this.pos);
    }
    async check() {
      if (this.busy) return;
      const ok = DOLLS.every(([id]) => this.pos[id] === DOLL_OK[id]);
      if (Object.keys(this.pos).length < 5) { this.fail('Es fehlen noch Puppen.'); return; }
      if (!ok) { this.fail('Nichts geschieht. Irgendwo im Haus knarrt eine Diele.'); return; }
      RH.audio.sfx('unlock'); this.open = true;
      await this.success('Unter der Halle gleitet eine Bodenplatte zur Seite. Ein neuntes Zimmer.');
    }
    draw(c) {
      this.title(c, 'Ilses Puppenhaus');
      // Haus
      c.fillStyle = '#4a2a20'; c.beginPath(); c.moveTo(146, 46); c.lineTo(268, 14); c.lineTo(390, 46); c.closePath(); c.fill();
      R(c, 150, 46, 236, 132, '#c8bca8'); G.frame(c, 150, 46, 236, 132, '#6a5a4a');
      for (let k = 0; k < 8; k++) {
        const x = 156 + (k % 4) * 56, y = 50 + Math.floor(k / 4) * 62, hot = this.isHover(this.hot[5 + k]);
        R(c, x, y, 52, 56, hot ? '#5a4232' : '#3a2a24'); G.frame(c, x, y, 52, 56, '#6a5a4a');
        F.draw(c, ROOMS8[k], x + 26, y + 46, '#c8b898', { align: 'center' });
        const d = DOLLS.find(([id]) => this.pos[id] === k);
        if (d) this.doll(c, x + 18, y + 10, d);
      }
      if (this.open) { R(c, 156, 172, 224, 14, '#0b0a0f'); for (let i = 0; i < 8; i++) G.px(c, 180 + i * 22, 179, '#8a7a6a'); F.draw(c, 'IX', 268, 174, '#c8c8e8', { align: 'center' }); }
      // Puppen zur Auswahl
      UI.panel(c, 10, 148, 134, 44);
      DOLLS.forEach((d, i) => { if (this.pos[d[0]] === undefined || this.sel === d[0]) this.doll(c, 18 + i * 26, 151, d, this.sel === d[0]); });
      F.draw(c, this.sel ? 'Wohin mit ' + DOLLS.find(d => d[0] === this.sel)[1] + '?' : 'Puppe wählen, dann Zimmer', 16, 194, P.p3);
      // Regeln
      UI.panel(c, 8, 22, 136, 120, 'parch');
      F.draw(c, F.wrap('1 Johannes ganz oben, wo man Schiffe sieht. 2 Mama, wo alles aus Glas ist. 3 Ilse nie im eigenen Zimmer, sondern über Mama. 4 Kemper an der Haustür. 5 Papa unter Mamas Schlafzimmer.', 124).join('\n'), 14, 29, P.w1, { lh: 10 });
      UI.button(c, W - 106, 186, 90, 16, 'So muss es sein', this.isHover(this.hot[13]));
    }
    doll(c, x, y, d, sel) {
      const [id, name, col] = d;
      if (sel) G.frame(c, x - 3, y - 2, 22, 34, P.y3);
      R(c, x + 4, y + 10, 10, 14, col); G.circle(c, x + 9, y + 6, 4, '#e8d0b8');
      if (id === 'ilse' || id === 'mama') R(c, x + 4, y + 1, 10, 4, id === 'ilse' ? '#d8b860' : '#4a3a2a');
      if (id === 'papa') R(c, x + 6, y + 8, 6, 3, '#d8d4cc');
      F.draw(c, name.slice(0, 4), x + 9, y + 26, P.p4, { align: 'center' });
    }
  };

  /* ======================================================= Klopfen hören */
  const MORSE = { E: '.', L: '.-..', B: '-...' };
  PZ.klopfen = class extends Puzzle {
    init() { this.marks = []; }
    layout() { this.hs(W / 2 - 50, 176, 100, 18, { click: () => this.listen() }); }
    async listen() {
      if (this.busy) return;
      this.busy = true; this.marks = [];
      for (let rep = 0; rep < 1; rep++) for (const ch of 'ELBE') {
        const grp = [];
        this.marks.push(grp);
        for (const s of MORSE[ch]) { grp.push(s); RH.audio.sfx('knock', s === '-' ? 1 : 0); await RH.wait(s === '-' ? 0.55 : 0.28); }
        await RH.wait(0.6);
      }
      this.busy = false;
      if (!f().a2_heardKnock) { f().a2_heardKnock = true; await this.success('Vier Gruppen. Du schreibst sie in dein Notizbuch.'); }
    }
    draw(c) {
      this.title(c, 'Die Wand zum Turmzimmer');
      R(c, 40, 24, W - 80, 140, '#3a2a36'); for (let x = 40; x < W - 40; x += 20) for (let y = 24; y < 164; y += 26) G.ring(c, x + 10, y + 13, 5, '#4a3644');
      G.ellipse(c, W / 2, 96, 16, 22, '#c8a888'); G.ellipse(c, W / 2 + 2, 96, 10, 16, '#a8886a'); G.circle(c, W / 2 + 3, 98, 3, '#3a2420');
      this.marks.forEach((g, i) => {
        const x = 70 + i * 70;
        g.forEach((s, k) => { if (s === '.') G.circle(c, x + k * 12, 150, 3, P.y4); else R(c, x + k * 12 - 4, 148, 10, 4, P.y4); });
      });
      UI.button(c, W / 2 - 50, 176, 100, 18, this.busy ? '…' : 'Lauschen', this.isHover(this.hot[0]));
      F.draw(c, 'Kurz und lang. Pausen zwischen den Gruppen.', W / 2, 200, P.s4, { align: 'center' });
    }
  };

  /* ================================================================ Radio */
  PZ.radio = class extends Puzzle {
    init() { this.wl = f().a2_wl || 1200; this.voice = 0; this.txt = ''; }
    set(d) { if (this.busy) return; this.wl = U.clamp(this.wl + d, 200, 2000); f().a2_wl = this.wl; RH.audio.sfx('radio'); this.txt = ''; if (this.wl === 1919) this.tune(); }
    layout() {
      [-100, -10, -1, 1, 10, 100].forEach((d, i) => this.hs(84 + i * 40, 150, 34, 16, { click: () => this.set(d), up: () => this.set(Math.abs(d)), down: () => this.set(-Math.abs(d)) }));
    }
    async tune() {
      this.busy = true;
      RH.audio.music('silence');
      await RH.wait(0.6);
      const words = ['…sechs…', '…sieben…', '…acht.', 'Zwei.', 'Drei.', 'Eins.', 'Zwei.', 'Zwei. Drei. Eins. Zwei.'];
      for (const w of words) { this.txt = w; RH.audio.sfx('whisper'); await RH.wait(0.9); }
      f().a2_radioDone = true;
      this.busy = false;
      await this.success('Die Stimme verstummt. Sie klang wie ein Kind. Sie klang wie mehrere.');
    }
    draw(c) {
      this.title(c, 'Johannes’ Radio');
      R(c, 60, 30, 280, 110, '#43291b'); G.hl(c, 60, 30, 280, '#7a4d2e'); R(c, 70, 40, 110, 90, '#4a3a2a');
      for (let i = 0; i < 10; i++) G.hl(c, 72, 44 + i * 8, 106, '#2a1a10');
      R(c, 192, 44, 138, 30, '#e8d8a0'); G.frame(c, 192, 44, 138, 30, '#5a4214');
      for (let v = 200; v <= 2000; v += 100) { const x = 196 + (v - 200) / 1800 * 130; G.vl(c, x, 46, v % 500 ? 4 : 8, '#2a1a10'); }
      F.draw(c, '200  Wellenlänge (m)  2000', 261, 64, '#2a1a10', { align: 'center' });
      const nx = 196 + (this.wl - 200) / 1800 * 130; G.vl(c, nx, 44, 30, '#c82020');
      G.circle(c, 260, 106, 18, '#1a1410'); G.circle(c, 260, 106, 14, '#2a2420'); const a = this.wl / 300; G.line(c, 260, 106, 260 + Math.cos(a) * 12, 106 + Math.sin(a) * 12, '#e8e4dc');
      F.draw(c, this.wl + ' m', 312, 100, P.y4, { align: 'center' });
      R(c, 120, 6, 160, 16, '#e8e0cc'); F.draw(c, '»Nicht auf 1919 stellen.«', 200, 9, '#2a1a10', { align: 'center' });
      // Rauschen
      const noise = this.wl === 1919 ? 0.05 : 0.6;
      for (let i = 0; i < 40 * noise; i++) G.px(c, 72 + Math.random() * 106, 42 + Math.random() * 86, '#8a7a5a');
      if (this.txt) { UI.panel(c, 90, 176, 220, 20); F.draw(c, this.txt, W / 2, 181, P.p4, { align: 'center' }); }
      ['–100', '–10', '–1', '+1', '+10', '+100'].forEach((l, i) => UI.button(c, 84 + i * 40, 150, 34, 16, l, this.isHover(this.hot[i])));
    }
  };

  /* ==================================== Schrift der Hörenden entziffern */
  PZ.glyphe = class extends Puzzle {
    init() { this.val = (f().a2_glyphVal || [0, 0, 0, 0, 0, 0]).slice(); }
    rot(i, d) { this.val[i] = (this.val[i] + d + 26) % 26; f().a2_glyphVal = this.val.slice(); RH.audio.sfx('click'); }
    layout() {
      for (let i = 0; i < 6; i++) {
        const x = 104 + i * 34;
        this.hs(x, 84, 26, 12, { click: () => this.rot(i, -1), up: () => this.rot(i, -1), down: () => this.rot(i, 1) });
        this.hs(x, 126, 26, 12, { click: () => this.rot(i, 1), up: () => this.rot(i, -1), down: () => this.rot(i, 1) });
      }
      this.hs(W / 2 - 50, 146, 100, 16, { click: () => this.check() });
    }
    async check() {
      const s = this.val.map(v => RH.LETTERS[v]).join('');
      if (s === 'STILLE') { f().a2_glyphSolved = true; await this.success('STILLE. Das Wort für den Keller.'); }
      else this.fail('Das ergibt keinen Sinn. Noch nicht.');
    }
    draw(c) {
      this.title(c, 'Die Notiz in der Schrift der Hörenden');
      UI.panel(c, 92, 24, 216, 120, 'parch');
      'STILLE'.split('').forEach((ch, i) => RH.drawGlyph(c, ch, 106 + i * 34, 34, 4, '#2a1a10'));
      for (let i = 0; i < 6; i++) {
        const x = 104 + i * 34;
        R(c, x, 98, 26, 26, P.k0); R(c, x + 1, 99, 24, 24, P.p3);
        F.draw(c, RH.LETTERS[this.val[i]], x + 13, 106, P.k0, { align: 'center', scale: 1 });
        this.arrowBtn(c, x + 6, 84, '▲', this.isHover(this.hot[i * 2]));
        this.arrowBtn(c, x + 6, 126, '▼', this.isHover(this.hot[i * 2 + 1]));
      }
      UI.button(c, W / 2 - 50, 146, 100, 16, 'Lesen', this.isHover(this.hot[12]));
      // Vorlagen
      const refs = [];
      if (RH.has('siegel_acht')) refs.push('AUSCULTA');
      if (f().a2_ilseGlyph) refs.push('ILSE');
      UI.panel(c, 96, 166, W - 104, 44);
      if (!refs.length) F.draw(c, F.wrap('Keine Vorlage. Ohne Übersetzung bleibt die Schrift stumm.', W - 120).join('\n'), 104, 176, P.s4, { lh: 10 });
      let x = 104;
      refs.forEach(word => {
        F.draw(c, word, x, 169, P.y3);
        word.split('').forEach((ch, i) => { RH.drawGlyph(c, ch, x + i * 14, 182, 2, P.p3); F.draw(c, ch, x + i * 14 + 3, 194, P.s4); });
        x += word.length * 14 + 18;
      });
      if (refs.length === 1) F.draw(c, '(eine Vorlage fehlt noch)', W - 14, 196, P.s3, { align: 'right' });
    }
  };

  /* ======================================================= Weinflaschen */
  const WINE_OK = [1928, 1921, 1919, 1911];
  PZ.wein = class extends Puzzle {
    init() { this.seq = []; }
    layout() { RH.A2_WINES.forEach((y, i) => this.hs(40 + i * 42, 60, 34, 100, { click: () => this.pull(y) })); }
    async pull(y) {
      if (this.busy || this.seq.includes(y)) return;
      this.seq.push(y); RH.audio.sfx('glass');
      const k = this.seq.length - 1;
      if (this.seq[k] !== WINE_OK[k]) {
        this.busy = true; await RH.wait(0.4); RH.audio.sfx('wrong');
        this.say('Ein Klicken im Regal, dann rutschen alle Flaschen zurück.'); this.seq = []; this.busy = false; return;
      }
      if (this.seq.length === 4) { RH.audio.sfx('stone'); f().a2_wineSolved = true; await this.success('Hinter dem Regal dreht sich etwas. Kalte Luft.'); }
    }
    draw(c) {
      this.title(c, 'Das Weinregal');
      R(c, 30, 40, W - 60, 140, '#1e130e'); R(c, 34, 44, W - 68, 132, '#0b0806');
      RH.A2_WINES.forEach((y, i) => {
        const x = 40 + i * 42, out = this.seq.includes(y), hot = this.isHover(this.hot[i]);
        const by = out ? 60 : 80;
        R(c, x + 10, by, 14, 70, U.hash(i, 1, 3) < 0.5 ? '#1e3a1a' : '#3a1414'); R(c, x + 14, by - 18, 6, 18, U.hash(i, 1, 3) < 0.5 ? '#1e3a1a' : '#3a1414'); R(c, x + 13, by - 22, 8, 5, '#c8a040');
        R(c, x + 11, by + 24, 12, 18, '#d8cca8'); F.draw(c, String(y), x + 17, by + 28, '#2a1a10', { align: 'center' });
        if (hot) G.frame(c, x + 6, by - 24, 22, 98, P.y3);
      });
      R(c, 34, 160, W - 68, 6, '#43291b');
      F.draw(c, 'Gezogen: ' + (this.seq.join(' · ') || '–'), W / 2, 186, P.p3, { align: 'center' });
    }
  };

  /* =================================================== Die Schlafenden */
  PZ.namen = class extends Puzzle {
    init() { this.pick = (f().a2_namePick || [-1, -1, -1, -1, -1, -1]).slice(); this.woke = f().a2_woke || {}; }
    rot(i, d) { if (this.woke[i]) return; this.pick[i] = this.pick[i] < 0 ? (d > 0 ? 0 : 5) : (this.pick[i] + d + 6) % 6; f().a2_namePick = this.pick.slice(); RH.audio.sfx('tick'); }
    layout() {
      for (let i = 0; i < 6; i++) { const x = 14 + i * 64; this.hs(x, 132, 58, 14, { click: () => this.rot(i, 1), up: () => this.rot(i, -1), down: () => this.rot(i, 1) }); }
      this.hs(W / 2 - 60, 170, 120, 18, { click: () => this.call() });
    }
    async call() {
      if (this.busy) return;
      const G2 = RH.A2.GUESTS, order = RH.A2.GUEST_ORDER;
      if (this.pick.some((p, i) => p < 0 && !this.woke[i])) { this.fail('Für jede Maske einen Namen wählen.'); return; }
      this.busy = true;
      let n = 0;
      for (let i = 0; i < 6; i++) {
        if (this.woke[i]) continue;
        RH.audio.sfx('whisper'); await RH.wait(0.35);
        if (order[this.pick[i]] === order[i]) { this.woke[i] = true; n++; }
      }
      f().a2_woke = this.woke;
      this.busy = false;
      const all = Object.keys(this.woke).length === 6;
      if (all) { f().a2_namesDone = true; RH.audio.sfx('sting'); await this.success('Sechs Masken fallen zu Boden. Sechs Menschen schreien gleichzeitig auf.'); }
      else if (n) { RH.audio.sfx('select'); this.say(n + (n === 1 ? ' Kopf hebt sich' : ' Köpfe heben sich') + '. Die anderen schlafen weiter.'); }
      else { RH.audio.sfx('hum'); this.fail('Niemand rührt sich. Der Ton im Trichter wird tiefer.'); }
      void G2;
    }
    draw(c) {
      this.title(c, 'Die Schlafenden beim Namen rufen');
      const G2 = RH.A2.GUESTS, order = RH.A2.GUEST_ORDER;
      for (let i = 0; i < 6; i++) {
        const id = order[i], g = G2[id], x = 14 + i * 64;
        UI.panel(c, x, 30, 58, 96);
        c.drawImage(RH.A2.portrait(id, !this.woke[i]), x + 15, 40);
        F.draw(c, g.animal, x + 29, 74, P.y4, { align: 'center' });
        if (this.woke[i]) F.draw(c, F.wrap('wach', 54).join('\n'), x + 29, 92, '#6aa86a', { align: 'center' });
        const p = this.pick[i], lab = p < 0 ? '?' : G2[order[p]].short;
        UI.button(c, x, 132, 58, 14, F.measure(lab) > 54 ? lab.split(' ').pop() : lab, this.isHover(this.hot[i]));
      }
      UI.button(c, W / 2 - 60, 170, 120, 18, 'Beim Namen rufen', this.isHover(this.hot[6]));
      F.draw(c, 'Klick auf den Namen wechselt ihn.', W / 2, 194, P.s4, { align: 'center' });
    }
  };
})();
