/* =========================================================================
   RABENHORST – Titelbildschirm, Spielstart, Speichern/Laden, Debug-Hilfen
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;
  RH.SAVE_KEY = 'rabenhorst_save_v1';

  /* ------------------------------------------------------ Speichern/Laden */
  RH.saveGame = function () {
    const S = RH.S;
    if (!S || !S.playing || S.f.finished) return;
    const top = RH.scenes.find(s => s instanceof RH.Tower);
    if (top) { S.room = 'turm'; S.px = top.p.x; S.py = top.p.y; S.dir = top.p.dir; }
    else if (RH.world && RH.world.def) { S.room = RH.world.id; S.px = RH.world.player.x; S.py = RH.world.player.y; S.dir = RH.world.player.dir; }
    try { localStorage.setItem(RH.SAVE_KEY, JSON.stringify(S)); } catch (e) { /* privater Modus */ }
  };
  RH.hasSave = function () { try { return !!localStorage.getItem(RH.SAVE_KEY); } catch (e) { return false; } };
  RH.readSave = function () { try { return JSON.parse(localStorage.getItem(RH.SAVE_KEY)); } catch (e) { return null; } };
  setInterval(() => { if (RH.S && RH.S.playing && !RH.locked()) RH.saveGame(); }, 15000);
  window.addEventListener('beforeunload', () => { if (RH.S && RH.S.playing && !RH.locked()) RH.saveGame(); });

  function resetScenes() {
    RH.scenes.length = 0; RH.timers.length = 0; RH.lockCount = 0;
    RH.fadeAnim = null; RH.input.textMode = false;
  }

  RH.newGame = function () {
    resetScenes();
    RH.S = RH.newState();
    RH.world = new RH.World();
    RH.push(RH.world);
    RH.CS.intro();
  };
  RH.continueGame = function (data) {
    data = data || RH.readSave();
    if (!data) return RH.newGame();
    resetScenes();
    RH.S = Object.assign(RH.newState(), data);
    RH.S.playing = true;
    RH.world = new RH.World();
    if (RH.S.room === 'turm') {
      RH.world.load('innenhof', 23.5 * TS + 8, 7 * TS - 2, 0);
      const t = RH.tower = new RH.Tower();
      RH.push(t); t.load(RH.S.px, RH.S.py);
    } else {
      const room = RH.ROOMS[RH.S.room] ? RH.S.room : 'halle';
      RH.push(RH.world);
      RH.world.load(room, RH.S.px || 12 * TS, RH.S.py || 14 * TS, RH.S.dir);
      // Falls die Position ungültig ist (z. B. nach Änderungen), auf sicheren Punkt setzen
      if (RH.world.boxBlocked(RH.world.player.x, RH.world.player.y)) RH.world.player.y += 0;
    }
    RH.fadeA = 1; RH.fade(0, 0.8);
    RH.toast('Willkommen zurück. ' + RH.clockText());
  };
  RH.toTitle = function () {
    if (RH.S && RH.S.playing) RH.saveGame();
    resetScenes();
    if (RH.S) RH.S.playing = false;
    RH.fadeA = 1; RH.fade(0, 0.8);
    RH.push(new Title());
  };

  /* --------------------------------------------------------- Titelbild */
  class Title {
    constructor() {
      this.transparent = false; this.t = 0; this.sel = 0; this.ready = RH.audio.ctx && RH.audio.ctx.state === 'running';
      this.snow = []; for (let i = 0; i < 110; i++) this.snow.push({ x: Math.random() * W, y: Math.random() * H, v: 8 + Math.random() * 18, s: Math.random() < 0.2 ? 2 : 1, ph: Math.random() * 6 });
      this.bird = { x: -30, y: 60 };
      this.windows = []; for (let i = 0; i < 14; i++) this.windows.push({ lit: Math.random() < 0.15, t: Math.random() * 10 });
      if (this.ready) RH.audio.music('title');
    }
    items() {
      const it = [];
      if (RH.hasSave()) it.push({ label: 'Fortsetzen', action: () => RH.continueGame() });
      it.push({ label: 'Neues Spiel', action: () => this.confirmNew() });
      it.push({ label: 'Einstellungen', action: () => RH.openSettings() });
      it.push({ label: 'Steuerung', action: () => RH.openControls() });
      return it;
    }
    async confirmNew() {
      if (RH.hasSave()) {
        const i = await RH.choose('Ein gespeicherter Spielstand existiert. Wirklich ein neues Spiel beginnen? Der alte Stand wird überschrieben.', ['Neues Spiel beginnen', 'Abbrechen']);
        if (i !== 0) return;
      }
      try { localStorage.removeItem(RH.SAVE_KEY); } catch (e) { }
      RH.run(async () => { await RH.fade(1, 1); RH.newGame(); }).then(() => { });
    }
    update(dt, top) {
      this.t += dt;
      for (const s of this.snow) { s.y += s.v * dt; s.x += Math.sin(this.t + s.ph) * 5 * dt - 3 * dt; if (s.y > H) { s.y = -2; s.x = Math.random() * W; } if (s.x < 0) s.x += W; }
      this.bird.x += dt * 22; this.bird.y = 60 + Math.sin(this.t * 0.8) * 8; if (this.bird.x > W + 40) this.bird.x = -40;
      for (const w of this.windows) { w.t -= dt; if (w.t < 0) { w.t = 3 + Math.random() * 8; w.lit = Math.random() < 0.2; } }
      if (!top || RH.locked()) return;
      if (!this.ready) {
        if (RH.anyKey()) { RH.audio.unlock(); this.ready = true; RH.audio.music('title'); RH.audio.sfx('select'); }
        return;
      }
      const items = this.items(); const n = items.length;
      this.sel = U.clamp(this.sel, 0, n - 1);
      if (RH.hit('up')) { this.sel = (this.sel + n - 1) % n; RH.audio.sfx('tick'); }
      if (RH.hit('down')) { this.sel = (this.sel + 1) % n; RH.audio.sfx('tick'); }
      items.forEach((it, i) => {
        const y = 150 + i * 14;
        if (RH.ui.mouseIn(W / 2 - 60, y - 2, 120, 13)) {
          if (RH.input.mouse.moved) this.sel = i;
          if (RH.input.mouse.clicked) { this.sel = i; RH.audio.sfx('select'); it.action(); }
        }
      });
      if (RH.hit('act')) { RH.audio.sfx('select'); items[this.sel].action(); }
    }
    render(c) {
      const t = this.t;
      const g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#07060f'); g.addColorStop(0.6, '#1b1830'); g.addColorStop(1, '#2c2640');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // Sterne
      for (let i = 0; i < 70; i++) { const x = U.hash(i, 1, 9) * W, y = U.hash(i, 2, 9) * 110; const tw = Math.sin(t * 2 + i) > 0.6; G.px(c, x, y, tw ? P.wh : P.s4); }
      // Mond
      G.circle(c, 320, 46, 18, '#e8e2cc'); G.circle(c, 326, 42, 17, '#1b1830');
      c.globalAlpha = 0.12; G.circle(c, 318, 46, 34, '#c8c0ff'); c.globalAlpha = 1;
      // Hügel
      c.fillStyle = '#121022'; c.beginPath(); c.moveTo(0, 170); for (let x = 0; x <= W; x += 10) c.lineTo(x, 166 + Math.sin(x / 40) * 6); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      // Kolleg-Silhouette
      const col = '#0c0a16';
      c.fillStyle = col;
      c.fillRect(70, 118, 260, 60); // Hauptbau
      c.fillRect(54, 132, 30, 46); c.fillRect(316, 132, 30, 46);
      c.fillRect(186, 58, 28, 70); // Uhrturm
      c.beginPath(); c.moveTo(182, 60); c.lineTo(200, 30); c.lineTo(218, 60); c.fill();
      c.beginPath(); c.moveTo(66, 118); c.lineTo(110, 92); c.lineTo(154, 118); c.fill();
      c.beginPath(); c.moveTo(246, 118); c.lineTo(290, 92); c.lineTo(334, 118); c.fill();
      c.fillRect(96, 84, 6, 14); c.fillRect(300, 84, 6, 14);
      // Kapellenturm
      c.fillRect(110, 100, 14, 22); c.beginPath(); c.moveTo(108, 100); c.lineTo(117, 80); c.lineTo(126, 100); c.fill();
      // Turmuhr
      G.circle(c, 200, 76, 6, '#3a3550'); G.ring(c, 200, 76, 6, '#5a5470'); G.line(c, 200, 76, 200, 72, '#a09ab8'); G.line(c, 200, 76, 197, 78, '#a09ab8');
      // Fenster
      this.windows.forEach((w, i) => {
        const x = 84 + (i % 7) * 34, y = 128 + Math.floor(i / 7) * 20;
        G.rect(c, x, y, 5, 8, w.lit ? '#e8b060' : '#1c1a2c');
        if (w.lit) { c.globalAlpha = 0.18; G.circle(c, x + 2, y + 4, 8, '#ffb060'); c.globalAlpha = 1; }
      });
      // Rabe
      const fr = Math.floor(t * 8) % 2 ? 'fly1' : 'fly2';
      c.drawImage(RH.ravenFrame(fr, false), Math.round(this.bird.x), Math.round(this.bird.y));
      for (const s of this.snow) G.rect(c, s.x, s.y, s.s, s.s, P.n3);
      // Titel
      const a = Math.min(1, t / 2);
      c.globalAlpha = a;
      F.draw(c, 'RABENHORST', W / 2 + 1, 18 + 1, P.k0, { align: 'center', scale: 3 });
      F.draw(c, 'RABENHORST', W / 2, 18, P.y3, { align: 'center', scale: 3 });
      F.draw(c, 'Die Nacht der sieben Siegel', W / 2, 52, P.p3, { align: 'center', shadow: P.k0 });
      c.globalAlpha = 1;
      if (!this.ready) {
        if (Math.floor(t * 1.5) % 2 === 0) F.draw(c, 'Klicke oder drücke eine Taste', W / 2, 160, P.p4, { align: 'center', shadow: P.k0 });
        F.draw(c, 'Mit Ton spielen empfohlen · Kopfhörer für Atmosphäre', W / 2, H - 14, P.s3, { align: 'center' });
        return;
      }
      const items = this.items();
      RH.ui.panel(c, W / 2 - 66, 142, 132, items.length * 14 + 10);
      items.forEach((it, i) => {
        const y = 150 + i * 14;
        if (i === this.sel) { G.rect(c, W / 2 - 60, y - 2, 120, 12, P.y0); F.draw(c, '►', W / 2 - 56, y, P.y3); }
        F.draw(c, it.label, W / 2, y, i === this.sel ? P.wh : P.p3, { align: 'center' });
      });
      if (RH.hasSave()) {
        const d = RH.readSave();
        if (d) F.draw(c, 'Spielstand: ' + ((RH.ROOMS[d.room] && RH.ROOMS[d.room].name) || 'Uhrturm') + ' · ' + U.fmtTime(d.time || 0) + ' · ' + RH.ARTS.filter(x => (d.inv || []).includes('siegel_' + x)).length + '/7 Siegel', W / 2, 128, P.s4, { align: 'center', shadow: P.k0 });
      }
      const done = RH.settings.endingA || RH.settings.endingB;
      F.draw(c, done ? 'Enden entdeckt: ' + (RH.settings.endingA ? 'I ' : '') + (RH.settings.endingB ? 'II' : '') : '[E] wählen · [F] Vollbild', W / 2, H - 12, P.s3, { align: 'center' });
    }
  }
  RH.Title = Title;

  /* ------------------------------------------------------------- Debug */
  RH.dbg = {
    state: () => RH.S,
    goto: (room, tx, ty) => { const w = RH.world; if (RH.scenes.indexOf(w) < 0) { RH.scenes.length = 0; RH.push(w); } w.load(room, (tx || 8) * TS + 8, ((ty || 6) + 1) * TS - 2, 0); },
    give: (...ids) => ids.forEach(i => RH.give(i, true)),
    seals: () => RH.ARTS.forEach(a => RH.give('siegel_' + a, true)),
    flag: (k, v) => { RH.S.f[k] = v === undefined ? true : v; },
    start: () => { resetScenes(); RH.S = RH.newState(); RH.S.playing = true; RH.S.f.readLetter = RH.S.f.metCorvus = RH.S.f.tutorialShown = true; RH.world = new RH.World(); RH.push(RH.world); RH.world.load('halle', 12 * TS, 14 * TS, 3); }
  };

  /* -------------------------------------------------------------- Start */
  const unlock = () => { try { RH.audio.unlock(); } catch (e) { } };
  window.addEventListener('keydown', unlock, { once: false });
  window.addEventListener('mousedown', unlock, { once: false });
  window.addEventListener('touchstart', unlock, { once: false });
  RH.push(new Title());
  RH.startLoop();
})();
