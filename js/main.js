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
    RH.S.inv = RH.STARTING_ITEMS.slice();
    RH.world = new RH.World();
    RH.push(RH.world);
    RH.CS.officeIntro();
  };
  RH.continueGame = function (data, opts) {
    data = data || RH.readSave();
    if (!data) return RH.newGame();
    resetScenes();
    RH.S = Object.assign(RH.newState(), data);
    RH.STARTING_ITEMS.slice().reverse().forEach(id => { if (!RH.S.inv.includes(id)) RH.S.inv.unshift(id); });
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
      const w = RH.world, sp = w.def.spawn;
      if (sp && (w.player.x < 0 || w.player.y < 0 || w.player.x > w.pw || w.player.y > w.ph || w.boxBlocked(w.player.x, w.player.y))) { w.player.x = sp[0]; w.player.y = sp[1]; w.snapCam(); }
    }
    RH.fadeA = 1; RH.fade(0, 0.8);
    if (!(opts && opts.quiet)) RH.toast(RH.ROOMS[RH.S.room] && RH.ROOMS[RH.S.room].hub && RH.S.f.prologDone ? 'Willkommen zurück in der Detektei.' : 'Willkommen zurück. ' + RH.clockText());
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
      this.snow = []; for (let i = 0; i < 160; i++) this.snow.push({ x: Math.random() * W, y: Math.random() * H, v: 240 + Math.random() * 140, s: 5 + Math.random() * 6, ph: Math.random() * 6 });
      this.flash = 0; this.flashT = 2.5;
      this.bird = { x: -30, y: 60 };
      this.windows = []; for (let i = 0; i < 14; i++) this.windows.push({ lit: Math.random() < 0.15, t: Math.random() * 10 });
      if (this.ready) RH.audio.music('title');
    }
    items() {
      const it = [];
      if (RH.hasSave()) it.push({ label: 'Fortsetzen', action: () => RH.continueGame() });
      it.push({ label: 'Neues Spiel', action: () => this.confirmNew() });
      if (location.hash === '#kapitel' || RH.settings.completed) it.push({ label: 'Kapitel wählen', action: () => this.chapters() });
      it.push({ label: 'Einstellungen', action: () => RH.openSettings() });
      it.push({ label: 'Steuerung', action: () => RH.openControls() });
      return it;
    }
    // Kapitelwahl (Titel mit #kapitel oder nach abgeschlossenem Prolog): Büro nach Akte I mit gewähltem Ende
    async chapters() {
      const ends = ['A', 'B', 'C', 'D', 'E'];
      const i = await RH.choose('Wo willst du einsteigen? Ein vorhandener Spielstand wird überschrieben.', ['Büro nach Ende I – Feuer', 'Büro nach Ende II – Der Handel', 'Büro nach Ende III – Asche', 'Büro nach Ende IV – Die Stille Feder', 'Büro nach Ende V – Verbündete', 'Abbrechen']);
      if (i < 0 || i > 4) return;
      await RH.run(async () => { await RH.fade(1, 0.6); });
      RH.dbg.office(ends[i]);
      Object.assign(RH.S.f, { o_press: 'deal', o2_ruth: 'verbuendet' });
      RH.saveGame(); if (RH.writeAkte1) RH.writeAkte1(RH.S.f.akte1);
      RH.fadeA = 1; RH.fade(0, 0.8);
      RH.toast('Büro, Januar 1932. Akte II hängt an der {Pinnwand}.');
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
      for (const s of this.snow) { s.y += s.v * dt; s.x -= s.v * 0.18 * dt; if (s.y > H) { s.y = -10; s.x = Math.random() * (W + 60); } if (s.x < 0) s.x += W; }
      this.flash = Math.max(0, this.flash - dt * 2.5); this.flashT -= dt;
      if (this.flashT <= 0) { this.flashT = 6 + Math.random() * 9; this.flash = 1; if (this.ready) setTimeout(() => RH.audio.sfx('rumble'), 700); }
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
      g.addColorStop(0, '#050608'); g.addColorStop(0.6, '#12161a'); g.addColorStop(1, '#1c2024');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      // Sterne
      // Wolken
      c.globalAlpha = 0.5; for (let i = 0; i < 9; i++) { const x = ((U.hash(i, 3, 9) * W * 1.4 + t * (4 + i)) % (W + 120)) - 60; G.ellipse(c, x, 20 + U.hash(i, 4, 9) * 60, 50 + U.hash(i, 5, 9) * 40, 12, '#1a1e24'); } c.globalAlpha = 1;
      // Mond
      c.globalAlpha = 0.35; G.circle(c, 320, 46, 16, '#b8bca8'); c.globalAlpha = 0.6; G.ellipse(c, 318, 50, 40, 8, '#14181c'); c.globalAlpha = 1;
      if (this.flash > 0.02) { c.globalAlpha = this.flash * 0.55; G.rect(c, 0, 0, W, H, '#c8d0e0'); c.globalAlpha = 1; if (this.flash > 0.7) { G.line(c, 250, 0, 238, 40, '#f0f4ff'); G.line(c, 238, 40, 252, 70, '#f0f4ff'); G.line(c, 252, 70, 244, 110, '#f0f4ff'); } }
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
        G.rect(c, x, y, 5, 8, w.lit ? (i === 9 ? '#c8402c' : '#c8a060') : '#12141a');
        if (w.lit) { c.globalAlpha = 0.18; G.circle(c, x + 2, y + 4, 8, '#ffb060'); c.globalAlpha = 1; }
      });

      c.globalAlpha = 0.45; for (const s of this.snow) G.line(c, s.x, s.y, s.x - 2, s.y + s.s, '#8a94aa'); c.globalAlpha = 1;
      RH.postFX(c, t, 0);
      // Titel
      const a = Math.min(1, t / 2);
      c.globalAlpha = a;
      F.draw(c, 'RABENHORST', W / 2 + 1, 18 + 1, P.k0, { align: 'center', scale: 3 });
      F.draw(c, 'RABENHORST', W / 2, 18, '#d8d2c4', { align: 'center', scale: 3 });
      G.rect(c, W / 2 - 86, 48, 172, 1, '#7a1c22');
      F.draw(c, 'PROLOG · DIE SIEBTE LEKTION', W / 2, 54, '#b03a3a', { align: 'center', shadow: P.k0 });
      c.globalAlpha = 1;
      if (!this.ready) {
        if (Math.floor(t * 1.5) % 2 === 0) F.draw(c, 'Klicke oder drücke eine Taste', W / 2, 160, P.p4, { align: 'center', shadow: P.k0 });
        F.draw(c, 'Ein Kriminalfall · enthält Darstellungen von Gewalt und Tod', W / 2, H - 14, P.s3, { align: 'center' });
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
        if (d) F.draw(c, 'Spielstand: ' + ((RH.ROOMS[d.room] && RH.ROOMS[d.room].name) || 'Uhrturm') + ' · ' + U.fmtTime(d.time || 0) + ' · ' + (d.f && d.f.a2_done ? 'Akte II abgeschlossen' : d.f && d.f.a2_started && String(d.room).startsWith('a2_') ? 'Akte II · ' + (d.f.a2_walzen || []).length + '/10 Walzen' : d.f && d.f.prologDone ? 'Prolog abgeschlossen' : RH.ARTS.filter(x => (d.inv || []).includes('siegel_' + x)).length + '/7 Siegel'), W / 2, 128, P.s4, { align: 'center', shadow: P.k0 });
      }
      const ends = ['A', 'B', 'C', 'D', 'E'].map((k, i) => RH.settings['ending' + k] ? ['I', 'II', 'III', 'IV', 'V'][i] : '–');
      const done = ends.some(e => e !== '–');
      F.draw(c, done ? 'Enden: ' + ends.join('  ') : '[E] wählen · [F] Vollbild', W / 2, H - 12, P.s3, { align: 'center' });
    }
  }
  RH.Title = Title;

  /* ------------------------------------------------------------- Debug */
  RH.dbg = Object.assign(RH.dbg || {}, {
    state: () => RH.S,
    goto: (room, tx, ty) => { const w = RH.world; if (RH.scenes.indexOf(w) < 0) { RH.scenes.length = 0; RH.push(w); } w.load(room, (tx || 8) * TS + 8, ((ty || 6) + 1) * TS - 2, 0); },
    give: (...ids) => ids.forEach(i => RH.give(i, true)),
    seals: () => RH.ARTS.forEach(a => RH.give('siegel_' + a, true)),
    flag: (k, v) => { RH.S.f[k] = v === undefined ? true : v; },
    // Büro: RH.dbg.office() vor dem Prolog, RH.dbg.office('C') danach mit Ende C
    office: (end) => {
      resetScenes(); RH.S = RH.newState(); RH.S.inv = RH.STARTING_ITEMS.slice();
      Object.assign(RH.S.f, { o_office: true, tutorialShown: true });
      if (end) { RH.S.f.ending = end; RH.S.f.ambush = 'spared'; RH.S = RH.makeHubState(RH.S); RH.S.f.o2_intro = true; }
      RH.S.playing = true; RH.S.clock = 20 * 60 + 15;
      const room = end ? 'buero_voss' : 'buero', sp = RH.ROOMS[room].spawn;
      RH.world = new RH.World(); RH.push(RH.world); RH.world.load(room, sp[0], sp[1], 3);
    },
    start: () => { resetScenes(); RH.S = RH.newState(); RH.S.inv = RH.STARTING_ITEMS.slice(); RH.S.playing = true; RH.S.f.readLetter = RH.S.f.metCorvus = RH.S.f.tutorialShown = true; RH.world = new RH.World(); RH.push(RH.world); RH.world.load('halle', 12 * TS, 14 * TS, 3); }

  });

  /* -------------------------------------------------------------- Start */
  const unlock = () => { try { RH.audio.unlock(); } catch (e) { } };
  window.addEventListener('keydown', unlock, { once: false });
  window.addEventListener('mousedown', unlock, { once: false });
  window.addEventListener('touchstart', unlock, { once: false });
  RH.push(new Title());
  RH.startLoop();
})();
