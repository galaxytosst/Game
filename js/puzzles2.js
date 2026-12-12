/* =========================================================================
   RABENHORST – Rätsel-Nahansichten Teil 2
   Klavier, Turmuhrwerk (Zahnräder), Dunkelkammer (Umfüllen), Fotoplatte,
   Sternatlas, Teleskop-Einstellrad, Tor der Sieben Siegel
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, UI = RH.ui;
  const W = RH.W, H = RH.H;
  const PZ = RH.PUZZLES, Puzzle = RH.Puzzle;

  /* ================================================================ Klavier */
  const NOTE_DE = ['C', 'Cis', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'Gis', 'A', 'B', 'H'];
  RH.NOTE_DE = NOTE_DE;
  RH.PIANO_SOLUTION = [9, 3, 0, 11, 4]; // A – Es – C – H – E
  PZ.piano = class extends Puzzle {
    init() { this.played = []; this.pressT = {}; this.labels = !!RH.S.f.readTonkunde; }
    keys() {
      // zwei Oktaven ab C4 (MIDI 60)
      const whites = [], blacks = [];
      const WHITE_PC = [0, 2, 4, 5, 7, 9, 11];
      let wi = 0;
      for (let m = 60; m < 84; m++) {
        const pc = m % 12;
        if (WHITE_PC.includes(pc)) { whites.push({ m, pc, x: 60 + wi * 20, y: 96, w: 19, h: 76 }); wi++; }
      }
      for (let m = 60; m < 84; m++) {
        const pc = m % 12;
        if (!WHITE_PC.includes(pc)) {
          const leftW = whites.find(k => k.m === m - 1);
          blacks.push({ m, pc, x: leftW.x + 13, y: 96, w: 12, h: 46, black: true });
        }
      }
      return { whites, blacks };
    }
    layout() {
      const { whites, blacks } = this.keys();
      this.kb = { whites, blacks };
      // Schwarze zuerst (liegen oben, Mausvorrang)
      blacks.forEach(k => this.hs(k.x, k.y, k.w, k.h, { key: k, click: () => this.play(k) }));
      whites.forEach(k => this.hs(k.x, k.y + 48, k.w, k.h - 48, { key: k, click: () => this.play(k) }));
      this.hs(300, 182, 86, 15, { click: () => { this.labels = !this.labels; RH.audio.sfx('click'); } });
      this.hs(300, 200, 86, 15, { click: () => RH.showDoc('notenblatt') });
    }
    play(k) {
      RH.audio.sfx('note', k.m);
      this.pressT[k.m] = 0.25;
      this.played.push(k.pc);
      if (this.played.length > 8) this.played.shift();
      const tail = this.played.slice(-5);
      if (tail.length === 5 && tail.join() === RH.PIANO_SOLUTION.join()) {
        this.busy = true;
        (async () => {
          await RH.wait(0.9);
          RH.audio.sfx('magic');
          this.busy = false;
          await this.success('Die letzten Töne hängen in der Luft. Im Inneren des Flügels löst sich ein Riegel.');
        })();
      }
    }
    update(dt, top) { for (const k in this.pressT) this.pressT[k] -= dt; super.update(dt, top); }
    draw(c) {
      this.title(c, 'Der Flügel');
      // Gehäuse
      G.rect(c, 40, 40, 320, 140, P.k0); G.rect(c, 44, 44, 312, 134, P.k2);
      G.hl(c, 44, 44, 312, P.s2);
      G.rect(c, 50, 88, 300, 90, P.k1);
      F.draw(c, 'GEBR. STEINWALD · LEIPZIG', 200, 52, P.y2, { align: 'center' });
      // Notenpult mit Blatt
      G.rect(c, 124, 62, 152, 22, P.p3); G.frame(c, 124, 62, 152, 22, P.p1);
      for (let i = 0; i < 4; i++) G.hl(c, 130, 67 + i * 4, 140, P.p0);
      F.draw(c, 'Spiele, was vom Feuer blieb', 200, 74, P.w1, { align: 'center' });
      const { whites, blacks } = this.kb;
      const focusKey = this.hot[this.focus] && this.hot[this.focus].key;
      whites.forEach(k => {
        const down = this.pressT[k.m] > 0, hov = focusKey === k || this.isHover(this.hot.find(h => h.key === k) );
        G.rect(c, k.x, k.y, k.w, k.h, down ? P.p2 : hov ? P.p4 : P.wh);
        G.vl(c, k.x + k.w, k.y, k.h, P.s3); G.hl(c, k.x, k.y + k.h - 3, k.w, P.s5);
        if (this.labels) F.draw(c, NOTE_DE[k.pc], k.x + 10, k.y + 62, P.s2, { align: 'center' });
      });
      blacks.forEach(k => {
        const down = this.pressT[k.m] > 0, hov = focusKey === k || UI.mouseIn(k.x, k.y, k.w, k.h);
        G.rect(c, k.x, k.y, k.w, k.h, down ? P.s3 : hov ? P.s2 : P.k0);
        G.rect(c, k.x + 2, k.y + k.h - 6, k.w - 4, 4, down ? P.s4 : P.k3);
      });
      if (this.labels) blacks.forEach(k => F.draw(c, NOTE_DE[k.pc], k.x + 6, k.y + 30, P.s5, { align: 'center' }));
      // Gespielte Töne
      F.draw(c, 'Zuletzt gespielt:', 50, 184, P.p2);
      F.draw(c, this.played.slice(-6).map(p => NOTE_DE[p]).join(' – ') || '…', 50, 196, P.y3);
      UI.button(c, 300, 182, 86, 15, this.labels ? 'Namen aus' : 'Notennamen', this.isHover(this.hot[this.hot.length - 3]) || this.focus === this.hot.length - 3);
      UI.button(c, 300, 200, 86, 15, 'Notenblatt', this.isHover(this.hot[this.hot.length - 2]) || this.focus === this.hot.length - 2);
    }
  };

  /* ============================================================ Zahnräder */
  const GEO = (() => {
    const r = a => a * Math.PI / 180;
    const D = { x: 70, y: 140, r: 22 };
    const p1 = { x: 126, y: 140 }, p2 = { x: 126, y: 92 };
    const p3 = { x: p2.x + 36 * Math.cos(r(-30)), y: p2.y + 36 * Math.sin(r(-30)) };
    const T = { x: p3.x + 44 * Math.cos(r(40)), y: p3.y + 44 * Math.sin(r(40)), r: 22 };
    const p4 = { x: 70, y: 104 };
    const p5 = { x: 192.35, y: 66.31 };
    return { D, T, pegs: [p1, p2, p3, p4, p5] };
  })();
  RH.GEAR_GEO = GEO;
  RH.GEAR_PIECES = [
    { id: 'S1', r: 14, name: 'Kleines Rad' }, { id: 'S2', r: 14, name: 'Kleines Rad' },
    { id: 'M', r: 22, name: 'Mittleres Rad' }, { id: 'L', r: 34, name: 'Großes Rad', item: 'zahnrad' }
  ];
  // Prüft eine Belegung: gibt {state:'ok'|'jam'|'overlap'|'idle', dir:[]} zurück
  RH.evalGears = function (placed) {
    const g = [{ x: GEO.D.x, y: GEO.D.y, r: GEO.D.r }];
    const idx = [];
    placed.forEach((pi, k) => { if (pi >= 0) { g.push({ x: GEO.pegs[k].x, y: GEO.pegs[k].y, r: RH.GEAR_PIECES[pi].r }); idx.push(k); } });
    g.push({ x: GEO.T.x, y: GEO.T.y, r: GEO.T.r });
    const n = g.length, adj = [...Array(n)].map(() => []);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      const d = Math.hypot(g[i].x - g[j].x, g[i].y - g[j].y), s = g[i].r + g[j].r;
      if (Math.abs(d - s) <= 2) { adj[i].push(j); adj[j].push(i); }
      else if (d < s - 2) return { state: 'overlap', a: i, b: j, g };
    }
    const dir = Array(n).fill(0); dir[0] = 1; const q = [0];
    while (q.length) { const i = q.shift(); for (const j of adj[i]) { if (!dir[j]) { dir[j] = -dir[i]; q.push(j); } else if (dir[j] === dir[i]) return { state: 'jam', g }; } }
    const pegDir = {}; idx.forEach((k, i) => { pegDir[k] = dir[i + 1]; });
    return { state: dir[n - 1] === 1 ? 'ok' : dir[n - 1] === -1 ? 'reverse' : 'idle', pegDir, tDir: dir[n - 1], g };
  };
  RH.drawGearShape = function (c, cx, cy, r, ang, col, dark) {
    const teeth = Math.max(8, Math.round(r / 2.2));
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < teeth * 2; i++) {
      const a0 = ang + i / (teeth * 2) * Math.PI * 2, a1 = ang + (i + 1) / (teeth * 2) * Math.PI * 2;
      const rr = i % 2 ? r - 3 : r + 1;
      c.lineTo(cx + Math.cos(a0) * rr, cy + Math.sin(a0) * rr);
      c.lineTo(cx + Math.cos(a1) * rr, cy + Math.sin(a1) * rr);
    }
    c.closePath(); c.fill();
    G.ring(c, cx, cy, Math.max(3, r - 6), dark);
    if (r > 16) { for (let k = 0; k < 4; k++) { const a = ang + k * Math.PI / 2; G.line(c, cx, cy, cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7), dark); } }
    G.circle(c, cx, cy, 3, dark); G.px(c, cx, cy, P.k0);
  };
  PZ.gears = class extends Puzzle {
    init() {
      this.placed = (RH.S.f.gearPlaced || [-1, -1, -1, -1, -1]).slice();
      this.sel = -1; this.ang = 0; this.running = false; this.res0 = null;
      if (!RH.has('zahnrad')) { const li = this.placed.indexOf(3); if (li >= 0) this.placed[li] = -1; }
      if (!RH.has('zahnrad')) this.say('Drei Zahnräder liegen neben dem Werk. Für den untersten Zapfen scheint keines groß genug.', 3.5);
    }
    avail(pi) { const p = RH.GEAR_PIECES[pi]; return !p.item || RH.has(p.item); }
    layout() {
      GEO.pegs.forEach((p, k) => this.hs(p.x - 10, p.y - 10, 20, 20, { click: () => this.clickPeg(k) }));
      RH.GEAR_PIECES.forEach((p, i) => this.hs(272 + (i % 2) * 56, 44 + Math.floor(i / 2) * 70, 50, 62, { click: () => this.clickPiece(i) }));
      this.hs(272, 190, 106, 16, { click: () => this.release() });
    }
    clickPiece(i) {
      if (!this.avail(i)) { this.say('Hier fehlt noch ein großes Zahnrad. Vielleicht findet es sich anderswo im Kolleg.'); return; }
      const on = this.placed.indexOf(i);
      if (on >= 0) { this.placed[on] = -1; this.store(); }
      this.sel = this.sel === i ? -1 : i; RH.audio.sfx('click');
    }
    clickPeg(k) {
      if (this.running) return;
      if (this.sel >= 0) { const prev = this.placed[k]; this.placed[k] = this.sel; this.sel = prev; RH.audio.sfx('gear'); }
      else if (this.placed[k] >= 0) { this.sel = this.placed[k]; this.placed[k] = -1; RH.audio.sfx('click'); }
      else return;
      this.store();
    }
    store() { RH.S.f.gearPlaced = this.placed.slice(); }
    async release() {
      if (this.running) return;
      const r = RH.evalGears(this.placed);
      this.res0 = r; this.running = true; this.busy = true;
      RH.audio.sfx('gear');
      if (r.state === 'overlap') { this.running = false; this.busy = false; this.fail('Zwei Räder stoßen aneinander – so lassen sie sich nicht aufstecken.'); return; }
      if (r.state === 'jam') { await RH.wait(0.4); this.running = false; this.busy = false; this.fail('Das Werk ruckt, knirscht und verklemmt sich. Irgendwo drehen zwei Räder gegeneinander.'); return; }
      await RH.wait(1.6);
      if (r.state === 'ok') { this.busy = false; await this.success('Das Gewicht sinkt, das Werk greift – und der Zeiger am Ziffernblatt rückt vor!'); return; }
      this.running = false; this.busy = false;
      if (r.state === 'reverse') this.fail('Der Zeiger dreht sich – aber rückwärts! Die Zeit darf nicht zurücklaufen.');
      else this.fail('Das Antriebsrad dreht sich, doch die Kraft erreicht das Zeigerwerk nicht.');
    }
    update(dt, top) { if (this.running && this.res0 && this.res0.state !== 'jam') this.ang += dt * 1.2; super.update(dt, top); }
    draw(c) {
      this.title(c, 'Das Turmuhrwerk');
      // Rückplatte
      G.rect(c, 20, 26, 236, 178, P.k1); G.rect(c, 24, 30, 228, 170, P.s1);
      G.noise(c, 24, 30, 228, 170, [P.s0, P.s2], 0.08, 9);
      for (const [x, y] of [[30, 36], [244, 36], [30, 192], [244, 192]]) G.circle(c, x, y, 2, P.s3);
      // Antrieb & Gewicht
      G.line(c, GEO.D.x - 18, GEO.D.y, GEO.D.x - 18, 200, P.s4); G.rect(c, GEO.D.x - 24, 184, 12, 14, P.s3);
      F.draw(c, 'Antrieb', GEO.D.x, GEO.D.y + 28, P.p2, { align: 'center' });
      const r = this.res0;
      const dirOf = k => (r && r.pegDir && r.pegDir[k]) || 0;
      const spin = this.running && r && r.state !== 'overlap';
      RH.drawGearShape(c, GEO.D.x, GEO.D.y, GEO.D.r, spin ? this.ang : 0, P.y2, P.y0);
      // Zeigerwerk
      const tAng = spin && r.tDir ? this.ang * r.tDir : 0;
      RH.drawGearShape(c, GEO.T.x, GEO.T.y, GEO.T.r, -tAng, P.y1, P.k1);
      F.draw(c, 'Zeigerwerk', GEO.T.x, GEO.T.y + 26, P.p2, { align: 'center' });
      // kleines Zifferblatt mit Pfeil (Sollrichtung: im Uhrzeigersinn)
      G.circle(c, 222, 160, 18, P.p4); G.ring(c, 222, 160, 18, P.y1);
      const ha = -Math.PI / 2 + (spin && r.tDir ? r.tDir * this.ang * 0.3 : 0);
      G.line(c, 222, 160, 222 + Math.cos(ha) * 14, 160 + Math.sin(ha) * 14, P.k1);
      G.line(c, 222, 160, 222 + Math.cos(ha + 2) * 9, 160 + Math.sin(ha + 2) * 9, P.k1);
      F.draw(c, 'Sollrichtung', 222, 180, P.y3, { align: 'center' });
      // Zapfen + Räder
      GEO.pegs.forEach((p, k) => {
        const pi = this.placed[k];
        const hov = this.isHover(this.hot[k]) || this.focus === k;
        if (pi >= 0) {
          const g = RH.GEAR_PIECES[pi];
          const a = spin ? this.ang * dirOf(k) * (GEO.D.r / g.r) : 0;
          RH.drawGearShape(c, p.x, p.y, g.r, a, g.id === 'L' ? P.y3 : g.id === 'M' ? P.w4 : P.s5, P.k1);
        } else { G.circle(c, p.x, p.y, 4, P.s3); G.circle(c, p.x, p.y, 2, P.k0); }
        if (hov) G.ring(c, p.x, p.y, 9, P.y4);
      });
      // Teile-Ablage
      UI.panel(c, 264, 28, 122, 182);
      F.draw(c, 'Zahnräder', 325, 32, P.y3, { align: 'center' });
      RH.GEAR_PIECES.forEach((g, i) => {
        const x = 272 + (i % 2) * 56, y = 44 + Math.floor(i / 2) * 70;
        const hov = this.isHover(this.hot[5 + i]) || this.focus === 5 + i;
        G.rect(c, x, y, 50, 62, this.sel === i ? P.y0 : hov ? P.k3 : P.k2);
        if (!this.avail(i)) { G.ring(c, x + 25, y + 26, 18, P.s2); F.draw(c, '?', x + 25, y + 22, P.s3, { align: 'center' }); F.draw(c, 'fehlt', x + 25, y + 50, P.s3, { align: 'center' }); return; }
        const onBoard = this.placed.includes(i);
        const vr = Math.min(g.r, 20);
        if (!onBoard) RH.drawGearShape(c, x + 25, y + 26, vr, 0, g.id === 'L' ? P.y3 : g.id === 'M' ? P.w4 : P.s5, P.k1);
        else F.draw(c, '(gesetzt)', x + 25, y + 22, P.s4, { align: 'center' });
        F.draw(c, g.name.split(' ')[0], x + 25, y + 50, this.sel === i ? P.wh : P.p3, { align: 'center' });
      });
      UI.button(c, 272, 190, 106, 16, 'Gewicht lösen', this.isHover(this.hot[9]) || this.focus === 9);
      if (this.sel >= 0) F.draw(c, 'Wähle einen Zapfen …', 138, 210, P.y4, { align: 'center' });
    }
  };

  /* ===================================================== Dunkelkammer / Krüge */
  PZ.jugs = class extends Puzzle {
    init() { this.reset(); this.sel = -1; this.pours = 0; }
    reset() { this.v = [8, 0, 0]; this.cap = [8, 5, 3]; this.sel = -1; this.pours = 0; }
    layout() {
      [0, 1, 2].forEach(i => this.hs(50 + i * 80, 50, 60, 110, { click: () => this.clickJug(i) }));
      this.hs(286, 120, 90, 44, { click: () => this.clickTray() });
      this.hs(50, 182, 90, 16, { click: () => { this.reset(); RH.audio.sfx('pour'); this.say('Du gießt alles zurück in die große Flasche.'); } });
      this.hs(160, 182, 90, 16, { click: () => RH.showDoc('entwickler') });
    }
    clickJug(i) {
      if (this.sel < 0) { if (this.v[i] === 0) { this.say('Dieses Gefäß ist leer.'); return; } this.sel = i; RH.audio.sfx('click'); return; }
      if (this.sel === i) { this.sel = -1; return; }
      const a = this.sel, b = i;
      const amt = Math.min(this.v[a], this.cap[b] - this.v[b]);
      if (amt <= 0) { this.say('Da passt nichts mehr hinein.'); this.sel = -1; return; }
      this.v[a] -= amt; this.v[b] += amt; this.pours++;
      RH.audio.sfx('pour'); this.sel = -1;
    }
    clickTray() {
      if (this.sel < 0) { this.say('Wähle zuerst ein Gefäß, aus dem du in die Schale gießen willst.'); return; }
      const amt = this.v[this.sel];
      if (amt !== 4) { this.fail('Die Anleitung ist eindeutig: genau vier Maß auf einmal. Nicht mehr, nicht weniger.'); this.sel = -1; return; }
      this.v[this.sel] = 0; this.sel = -1;
      RH.audio.sfx('pour');
      this.success('Genau vier Maß. Du legst die Platte in die Schale – langsam erscheinen Punkte auf dem Glas …');
    }
    draw(c) {
      this.title(c, 'Die Dunkelkammer');
      G.rect(c, 0, 0, W, H, 'rgba(90,0,0,0.25)');
      G.rect(c, 30, 160, 360, 8, P.w2); G.hl(c, 30, 160, 360, P.w4);
      const names = ['Flasche', 'Becher', 'Becher'];
      [0, 1, 2].forEach(i => {
        const x = 50 + i * 80, cap = this.cap[i];
        const hgt = 30 + cap * 12, top = 160 - hgt;
        const hov = this.isHover(this.hot[i]) || this.focus === i;
        G.rect(c, x + 6, top, 48, hgt, this.sel === i ? P.y0 : P.k1);
        G.rect(c, x + 8, top + 2, 44, hgt - 2, 'rgba(160,190,200,0.25)');
        const lvl = Math.round((hgt - 6) * this.v[i] / cap);
        G.rect(c, x + 8, 160 - lvl, 44, lvl, P.r1); G.hl(c, x + 8, 160 - lvl, 44, P.r3);
        for (let k = 1; k <= cap; k++) { const y = 160 - Math.round((hgt - 6) * k / cap); G.hl(c, x + 40, y, 10, P.p3); F.draw(c, String(k), x + 38, y - 4, P.p3, { align: 'right' }); }
        if (hov) G.frame(c, x + 4, top - 2, 52, hgt + 4, P.y4);
        F.draw(c, names[i] + ' (' + cap + ')', x + 30, 168, P.p3, { align: 'center' });
        F.draw(c, this.v[i] + ' / ' + cap, x + 30, top - 12, P.y4, { align: 'center' });
      });
      // Schale
      const hv = this.isHover(this.hot[3]) || this.focus === 3;
      G.rect(c, 286, 140, 90, 20, hv ? P.s3 : P.s2); G.rect(c, 290, 142, 82, 14, P.k1);
      G.rect(c, 300, 144, 62, 10, P.s1);
      F.draw(c, 'Entwicklerschale', 331, 126, P.p3, { align: 'center' });
      F.draw(c, '(genau 4 Maß)', 331, 168, P.r3, { align: 'center' });
      G.circle(c, 330, 60, 12, P.r2); G.circle(c, 330, 60, 6, P.r4);
      UI.button(c, 50, 182, 90, 16, 'Zurückgießen', this.isHover(this.hot[4]) || this.focus === 4);
      UI.button(c, 160, 182, 90, 16, 'Anleitung', this.isHover(this.hot[5]) || this.focus === 5);
      F.draw(c, 'Umgießen: ' + this.pours, 380, 190, P.p2, { align: 'right' });
      if (this.sel >= 0) F.draw(c, 'Wohin gießen?', 200, 30, P.y4, { align: 'center' });
    }
  };

  /* ============================================================ Sternbilder */
  // Koordinaten im Bereich -1..1; m = Helligkeit (größer = heller); n = Name
  RH.CONST = [
    { de: 'Orion', la: 'ORION', star: 'BETEIGEUZE',
      s: [{ x: -0.4, y: -0.6, m: 3, n: 'Beteigeuze' }, { x: 0.4, y: -0.55, m: 2, n: 'Bellatrix' }, { x: -0.15, y: 0, m: 2 }, { x: 0, y: 0.04, m: 2 }, { x: 0.15, y: 0.08, m: 2 }, { x: -0.35, y: 0.62, m: 2, n: 'Saiph' }, { x: 0.45, y: 0.56, m: 3, n: 'Rigel' }, { x: 0, y: -0.85, m: 1 }],
      l: [[0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6], [0, 7], [1, 7]],
      txt: 'Der Himmelsjäger mit seinem Gürtel aus drei Sternen. Hellster Stern: Rigel; doch der rote Riese Beteigeuze trägt die Bezeichnung α.' },
    { de: 'Kassiopeia', la: 'CASSIOPEIA', star: 'SCHEDAR',
      s: [{ x: -0.7, y: 0.05, m: 2 }, { x: -0.35, y: 0.35, m: 3, n: 'Schedar' }, { x: 0, y: 0, m: 2 }, { x: 0.35, y: 0.3, m: 2 }, { x: 0.7, y: -0.1, m: 2 }],
      l: [[0, 1], [1, 2], [2, 3], [3, 4]],
      txt: 'Die Königin auf ihrem Thron, ein großes W am Himmel. Ihr hellster Stern heißt Schedar.' },
    { de: 'Großer Wagen', la: 'URSA MAIOR', star: 'DUBHE',
      s: [{ x: -0.75, y: -0.15, m: 3, n: 'Dubhe' }, { x: -0.7, y: 0.25, m: 2, n: 'Merak' }, { x: -0.25, y: 0.3, m: 2 }, { x: -0.2, y: -0.05, m: 1 }, { x: 0.15, y: -0.15, m: 2 }, { x: 0.45, y: -0.2, m: 2 }, { x: 0.75, y: 0.05, m: 2 }],
      l: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]],
      txt: 'Sieben Sterne, Teil der Großen Bärin. Verlängere die Hinterachse fünfmal, und du findest den Polarstern. Hellster Stern der Deichsel-Seite: Dubhe.' },
    { de: 'Schwan', la: 'CYGNUS', star: 'DENEB',
      s: [{ x: 0, y: -0.7, m: 3, n: 'Deneb' }, { x: 0, y: -0.15, m: 2, n: 'Sadr' }, { x: 0.05, y: 0.7, m: 2, n: 'Albireo' }, { x: -0.55, y: -0.3, m: 2 }, { x: 0.55, y: 0.05, m: 2 }],
      l: [[0, 1], [1, 2], [3, 1], [1, 4]],
      txt: 'Das Kreuz des Nordens, ein Schwan im Flug entlang der Milchstraße. Sein Schweif ist der helle Deneb.' },
    { de: 'Leier', la: 'LYRA', star: 'WEGA',
      s: [{ x: -0.35, y: -0.55, m: 4, n: 'Wega' }, { x: -0.05, y: -0.7, m: 1 }, { x: -0.05, y: -0.3, m: 1 }, { x: 0.3, y: -0.05, m: 1 }, { x: 0.2, y: 0.6, m: 2, n: 'Sulafat' }, { x: -0.2, y: 0.4, m: 2, n: 'Sheliak' }],
      l: [[0, 1], [0, 2], [2, 3], [3, 4], [4, 5], [5, 2]],
      txt: 'Die Leier des Orpheus: ein kleines Parallelogramm, gekrönt von Wega, einem der hellsten Sterne des Nachthimmels.' },
    { de: 'Perseus', la: 'PERSEUS', star: 'MIRFAK',
      s: [{ x: -0.1, y: -0.75, m: 2 }, { x: 0, y: -0.35, m: 2 }, { x: 0.1, y: 0, m: 3, n: 'Mirfak' }, { x: 0.45, y: 0.2, m: 2 }, { x: 0.2, y: 0.5, m: 2 }, { x: -0.3, y: 0.25, m: 2, n: 'Algol' }, { x: -0.6, y: 0.45, m: 1 }],
      l: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 5], [5, 6]],
      txt: 'Der Held mit dem Haupt der Medusa. Ihr Auge, Algol, zwinkert alle drei Tage. Hellster Stern: Mirfak.' },
    { de: 'Zwillinge', la: 'GEMINI', star: 'POLLUX',
      s: [{ x: -0.3, y: -0.7, m: 3, n: 'Kastor' }, { x: 0.15, y: -0.65, m: 3, n: 'Pollux' }, { x: -0.45, y: 0, m: 1 }, { x: 0.05, y: 0.05, m: 1 }, { x: -0.6, y: 0.65, m: 2 }, { x: -0.05, y: 0.7, m: 2 }],
      l: [[0, 2], [2, 4], [1, 3], [3, 5], [0, 1]],
      txt: 'Kastor und Pollux, zwei Brüder Hand in Hand. Pollux ist der hellere der beiden.' },
    { de: 'Fuhrmann', la: 'AURIGA', star: 'KAPELLA',
      s: [{ x: -0.2, y: -0.65, m: 4, n: 'Kapella' }, { x: 0.45, y: -0.4, m: 2 }, { x: 0.45, y: 0.35, m: 2 }, { x: 0, y: 0.65, m: 2 }, { x: -0.5, y: 0.1, m: 1 }],
      l: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0]],
      txt: 'Ein Fünfeck, der Wagenlenker mit der Ziege im Arm. Kapella, die Ziege, leuchtet goldgelb.' }
  ];
  RH.drawConst = function (c, C, cx, cy, sc, opt) {
    opt = opt || {};
    const rot = opt.rot || 0, neg = opt.neg;
    const tf = s => { const x = s.x * Math.cos(rot) - s.y * Math.sin(rot), y = s.x * Math.sin(rot) + s.y * Math.cos(rot); return { x: cx + x * sc, y: cy + y * sc }; };
    if (opt.lines) C.l.forEach(([a, b]) => { const A = tf(C.s[a]), B = tf(C.s[b]); G.line(c, A.x, A.y, B.x, B.y, opt.lineCol || P.b2); });
    C.s.forEach(s => {
      const p = tf(s), r = s.m >= 4 ? 3 : s.m >= 3 ? 2 : s.m >= 2 ? 1.5 : 1;
      G.circle(c, p.x, p.y, r, neg ? P.k0 : (opt.starCol || P.wh));
      if (!neg && s.m >= 3) { G.px(c, p.x - r - 1, p.y, P.b4); G.px(c, p.x + r + 1, p.y, P.b4); G.px(c, p.x, p.y - r - 1, P.b4); G.px(c, p.x, p.y + r + 1, P.b4); }
      if (opt.names && s.n) F.draw(c, s.n, s.x < -0.05 ? p.x - 5 : p.x + 5, p.y - 4, opt.nameCol || P.p3, { align: s.x < -0.05 ? 'right' : 'left' });
    });
  };

  /* Fotografie (Negativ) */
  PZ.photo = class extends Puzzle {
    layout() { }
    draw(c) {
      this.title(c, 'Die entwickelte Fotoplatte');
      const x = 90, y = 24, w = 220, h = 170;
      G.rect(c, x - 6, y - 6, w + 12, h + 12, P.k0); G.rect(c, x - 4, y - 4, w + 8, h + 8, P.s3);
      G.rect(c, x, y, w, h, P.s5); G.noise(c, x, y, w, h, [P.s4, P.s6], 0.12, 31);
      // Ablenker-Sterne (feststehend)
      for (let i = 0; i < 46; i++) { const sx = x + 4 + U.hash(i, 7, 2) * (w - 8), sy = y + 4 + U.hash(i, 9, 2) * (h - 8); G.px(c, sx, sy, U.hash(i, 3, 2) < 0.3 ? P.k1 : P.s2); }
      const L = RH.CONST.find(k => k.la === 'LYRA');
      const rot = 2.3, cx = x + 116, cy = y + 88, sc = 62;
      RH.drawConst(c, L, cx, cy, sc, { rot, neg: true });
      // eingeritzter Kreis um den hellsten Stern
      const s = L.s[0], X = s.x * Math.cos(rot) - s.y * Math.sin(rot), Y = s.x * Math.sin(rot) + s.y * Math.cos(rot);
      G.ring(c, cx + X * sc, cy + Y * sc, 8, P.r2);
      // weitere Ablenker
      [[x + 30, y + 30, 2], [x + 190, y + 40, 1.5], [x + 40, y + 140, 1.5], [x + 180, y + 150, 2]].forEach(([a, b, r]) => G.circle(c, a, b, r, P.k0));
      F.draw(c, 'Negativ: Sterne erscheinen dunkel', 200, 200, P.s4, { align: 'center' });
      F.draw(c, '12. XII. 1919 · 23 h', x + w - 4, y + h - 10, P.k3, { align: 'right' });
    }
  };

  /* Sternatlas */
  PZ.atlas = class extends Puzzle {
    init() { this.page = RH.S.f.atlasPage || 0; }
    turn(d) { this.page = (this.page + d + RH.CONST.length) % RH.CONST.length; RH.S.f.atlasPage = this.page; RH.audio.sfx('paper'); }
    layout() {
      this.hs(18, 100, 16, 14, { click: () => this.turn(-1), left: () => this.turn(-1), right: () => this.turn(1) });
      this.hs(366, 100, 16, 14, { click: () => this.turn(1), left: () => this.turn(-1), right: () => this.turn(1) });
    }
    draw(c) {
      this.title(c, 'Atlas Coelestis');
      const C = RH.CONST[this.page];
      UI.panel(c, 40, 22, 160, 180, 'parch'); UI.panel(c, 200, 22, 160, 180, 'parch');
      G.vl(c, 200, 24, 176, P.p0);
      // Karte
      G.rect(c, 52, 34, 136, 136, P.b0); G.frame(c, 52, 34, 136, 136, P.y1);
      for (let i = 0; i < 30; i++) G.px(c, 54 + U.hash(i, this.page, 6) * 132, 36 + U.hash(i, this.page + 9, 6) * 132, P.b2);
      RH.drawConst(c, C, 120, 102, 54, { lines: true, names: true, nameCol: P.p2, lineCol: P.b3 });
      F.draw(c, 'Tafel ' + ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][this.page], 120, 178, P.w1, { align: 'center' });
      F.draw(c, C.de, 280, 32, P.r1, { align: 'center' });
      F.draw(c, C.la, 280, 44, P.w1, { align: 'center' });
      G.hl(c, 220, 56, 120, P.p1);
      F.draw(c, F.wrap(C.txt, 140).join('\n'), 210, 62, P.w1, { lh: 11 });
      F.draw(c, 'α · ' + C.star.charAt(0) + C.star.slice(1).toLowerCase(), 280, 184, P.r1, { align: 'center' });
      const h0 = this.isHover(this.hot[0]) || this.focus === 0, h1 = this.isHover(this.hot[1]) || this.focus === 1;
      this.arrowBtn(c, 18, 100, '◄', h0); this.arrowBtn(c, 366, 100, '►', h1);
    }
  };

  /* Teleskop-Einstellrad */
  PZ.telescope = class extends Puzzle {
    init() { this.a = RH.S.f.telA || 0; this.b = RH.S.f.telB || 0; }
    rot(which, d) {
      if (which === 0) this.a = (this.a + d + 8) % 8; else this.b = (this.b + d + 8) % 8;
      RH.S.f.telA = this.a; RH.S.f.telB = this.b; RH.audio.sfx('click');
    }
    layout() {
      this.hs(250, 56, 14, 12, { click: () => this.rot(0, -1), left: () => this.rot(0, -1), right: () => this.rot(0, 1) });
      this.hs(366, 56, 14, 12, { click: () => this.rot(0, 1), left: () => this.rot(0, -1), right: () => this.rot(0, 1) });
      this.hs(250, 106, 14, 12, { click: () => this.rot(1, -1), left: () => this.rot(1, -1), right: () => this.rot(1, 1) });
      this.hs(366, 106, 14, 12, { click: () => this.rot(1, 1), left: () => this.rot(1, -1), right: () => this.rot(1, 1) });
      this.hs(262, 150, 106, 18, { click: () => this.aim() });
    }
    stars() { return ['BETEIGEUZE', 'SCHEDAR', 'DUBHE', 'DENEB', 'WEGA', 'MIRFAK', 'POLLUX', 'KAPELLA']; }
    async aim() {
      this.busy = true; RH.audio.sfx('gear');
      await RH.wait(1.0);
      const C = RH.CONST[this.a];
      if (C.la === 'LYRA' && this.stars()[this.b] === 'WEGA') { this.busy = false; await this.success('Das Fernrohr schwenkt knarrend herum. Im Okular: Wega, klar und blau – und im Sockel klickt ein Fach auf.'); return; }
      this.busy = false;
      if (C.star !== this.stars()[this.b]) this.fail('Der Mechanismus blockiert. Stern und Sternbild passen nicht zusammen.');
      else this.fail('Das Fernrohr schwenkt herum – doch nichts geschieht. Morgenstern meinte einen anderen Himmel.');
    }
    draw(c) {
      this.title(c, 'Das Einstellrad des Refraktors');
      // Großes Messingrad
      const cx = 120, cy = 112;
      G.circle(c, cx, cy, 82, P.y0); G.circle(c, cx, cy, 79, P.y2); G.circle(c, cx, cy, 60, P.y1); G.circle(c, cx, cy, 40, P.y2);
      const A = this.a, B = this.b;
      for (let i = 0; i < 8; i++) {
        const ang = -Math.PI / 2 + (i - A) / 8 * Math.PI * 2;
        const C = RH.CONST[i];
        G.circle(c, cx + Math.cos(ang) * 70, cy + Math.sin(ang) * 70, 2, i === A ? P.r3 : P.y0);
        if (i === A) F.draw(c, C.la, cx, cy - 76, P.k0, { align: 'center' });
      }
      for (let i = 0; i < 8; i++) {
        const ang = -Math.PI / 2 + (i - B) / 8 * Math.PI * 2;
        G.circle(c, cx + Math.cos(ang) * 50, cy + Math.sin(ang) * 50, 2, i === B ? P.r3 : P.y0);
      }
      F.draw(c, '▼', cx, cy - 94, P.r3, { align: 'center' });
      G.circle(c, cx, cy, 16, P.k1); G.circle(c, cx, cy, 12, P.b1); G.circle(c, cx - 3, cy - 3, 3, P.b4);
      // Bedienfeld
      UI.panel(c, 238, 30, 150, 150);
      F.draw(c, 'Sternbild', 314, 42, P.p3, { align: 'center' });
      F.draw(c, RH.CONST[A].la, 314, 58, P.y4, { align: 'center' });
      F.draw(c, 'Stern', 314, 92, P.p3, { align: 'center' });
      F.draw(c, this.stars()[B], 314, 108, P.y4, { align: 'center' });
      const hv = i => this.isHover(this.hot[i]) || this.focus === i;
      this.arrowBtn(c, 250, 56, '◄', hv(0)); this.arrowBtn(c, 366, 56, '►', hv(1));
      this.arrowBtn(c, 250, 106, '◄', hv(2)); this.arrowBtn(c, 366, 106, '►', hv(3));
      UI.button(c, 262, 150, 106, 18, 'Ausrichten', hv(4));
      F.draw(c, F.wrap('»Richte mich dorthin, wohin sie blickte.«', 140).join('\n'), 314, 190, P.p2, { align: 'center', lh: 10 });
    }
  };

  /* ===================================================== Tor der Sieben Siegel */
  PZ.sealdoor = class extends Puzzle {
    init() { this.slots = (RH.S.f.doorSlots || [null, null, null, null, null, null, null]).slice(); this.sel = null; this.glow = 0; }
    owned() { return RH.ARTS.filter(a => RH.has('siegel_' + a) && !this.slots.includes(a)); }
    layout() {
      for (let i = 0; i < 7; i++) { const p = this.slotPos(i); this.hs(p.x - 12, p.y - 12, 24, 24, { click: () => this.clickSlot(i) }); }
      RH.ARTS.forEach((a, i) => this.hs(104 + i * 40, 194, 36, 24, { click: () => this.clickSeal(a) }));
    }
    slotPos(i) { const a = Math.PI + (i / 6) * Math.PI; return { x: 200 + Math.cos(a) * 92, y: 128 + Math.sin(a) * 86 }; }
    clickSeal(a) {
      if (!RH.has('siegel_' + a)) { this.say('Dieses Siegel besitzt du noch nicht.'); return; }
      if (this.slots.includes(a)) { this.slots[this.slots.indexOf(a)] = null; this.store(); }
      this.sel = this.sel === a ? null : a; RH.audio.sfx('click');
    }
    clickSlot(i) {
      if (this.sel) { const prev = this.slots[i]; this.slots[i] = this.sel; this.sel = prev; RH.audio.sfx('seal'); }
      else if (this.slots[i]) { this.sel = this.slots[i]; this.slots[i] = null; RH.audio.sfx('click'); }
      else return;
      this.store();
      if (this.slots.every(s => s)) this.check();
    }
    store() { RH.S.f.doorSlots = this.slots.slice(); }
    async check() {
      this.busy = true;
      await RH.wait(0.6);
      if (this.slots.join() === RH.ARTS.join()) {
        for (let i = 0; i < 7; i++) { this.glow = i + 1; RH.audio.sfx('note', [62, 64, 65, 67, 69, 70, 74][i]); await RH.wait(0.35); }
        RH.audio.sfx('rumble');
        this.busy = false;
        await this.success('V · E · R · I · T · A · S – Die Wahrheit. Mit tiefem Grollen gibt das Tor nach.');
      } else {
        RH.audio.sfx('wrong'); this.shakeT = 0.4;
        this.say('Die Siegel glimmen auf und verlöschen. Die Reihenfolge stimmt nicht.');
        this.busy = false;
      }
    }
    draw(c) {
      this.title(c, 'Das Tor der Sieben Siegel');
      // Tor
      G.rect(c, 90, 30, 220, 160, P.s1);
      for (let y = 0; y < 150; y++) { const ins = Math.max(0, 50 - Math.sqrt(Math.max(0, 2500 - (50 - Math.min(y, 50)) ** 2)) ); G.rect(c, 100 + ins, 34 + y, 200 - ins * 2, 1, y % 12 === 0 ? P.s2 : P.s3); }
      G.vl(c, 200, 40, 150, P.k1);
      F.draw(c, 'NIHIL OCCULTUM QUOD NON REVELABITUR', 200, 182, P.s5, { align: 'center' });
      for (let i = 0; i < 7; i++) {
        const p = this.slotPos(i), s = this.slots[i];
        const hov = this.isHover(this.hot[i]) || this.focus === i;
        G.circle(c, p.x, p.y, 12, P.k1); G.circle(c, p.x, p.y, 10, P.k0);
        F.draw(c, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i], p.x, p.y + 13, P.s5, { align: 'center' });
        if (s) RH.drawSeal(c, p.x, p.y, s, 1.4, false);
        if (this.glow > i) { G.ring(c, p.x, p.y, 12, P.y4); F.draw(c, RH.SEAL_LETTER[s], p.x, p.y - 26, P.y4, { align: 'center', shadow: P.k0 }); }
        if (hov) G.ring(c, p.x, p.y, 13, P.y3);
      }
      // Siegelleiste
      G.rect(c, 100, 190, 284, 32, P.k1);
      RH.ARTS.forEach((a, i) => {
        const x = 104 + i * 40, have = RH.has('siegel_' + a), used = this.slots.includes(a);
        const hov = this.isHover(this.hot[7 + i]) || this.focus === 7 + i;
        G.rect(c, x, 194, 36, 24, this.sel === a ? P.y0 : hov ? P.k3 : P.k2);
        if (have && !used) RH.drawSeal(c, x + 11, 206, a, 1, false);
        else if (!have) RH.drawSeal(c, x + 11, 206, a, 1, true);
        F.draw(c, have ? RH.SEAL_LETTER[a] : '?', x + 28, 202, have ? P.y3 : P.s3, { align: 'center' });
      });
    }
  };
})();
