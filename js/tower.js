/* =========================================================================
   RABENHORST – Uhrturm in Seitenansicht (Perspektivwechsel)
   Leitern, Plattformen, Pendel, Glocke, Uhrwerk
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = 16;

  const MAP = [
    '##############',
    '#............#', '#............#', '#............#', '#............#',
    '#............#', '#............#', '#............#', '#............#',
    '#=========H==#',
    '#.........H..#', '#.........H..#', '#.........H..#', '#.........H..#', '#.........H..#',
    '#.........H..#', '#.........H..#', '#.........H..#', '#.........H..#',
    '#==H=========#',
    '#..H.........#', '#..H.........#', '#..H.........#', '#..H.........#', '#..H.........#',
    '#..H.........#', '#..H.........#', '#..H.........#', '#..H.........#',
    '#=========H==#',
    '#.........H..#', '#.........H..#', '#.........H..#', '#.........H..#', '#.........H..#',
    '#.........H..#', '#.........H..#', '#.........H..#', '#.........H..#',
    '##############'
  ];
  const MW = MAP[0].length, MH = MAP.length, PW = MW * TS, PH = MH * TS;
  const LEVEL_Y = { 0: 39 * TS, 1: 29 * TS, 2: 19 * TS, 3: 9 * TS };

  class Tower {
    constructor() {
      this.transparent = false;
      this.isPlayScene = true;
      this.t = 0;
      this.p = { x: 40, y: LEVEL_Y[0], vy: 0, climb: false, dir: 2, frame: 0, ft: 0, moving: false, stepT: 0 };
      this.cam = { x: (PW - W) / 2, y: PH - H };
      this.titleT = 0;
      this.light = U.makeCanvas(Math.ceil(W / 2), Math.ceil(H / 2));
      this.snow = [];
      for (let i = 0; i < 110; i++) this.snow.push({ x: Math.random() * W, y: Math.random() * H, v: 260 + Math.random() * 120, ph: Math.random() * 6 });
      this.flash = 0; this.flashT = 5;
      this.bgCache = null;
      this.gearA = 0;
      this.bellSwing = 0;
      this.objs = this.makeObjs();
    }
    get id() { return 'turm'; }
    makeObjs() {
      const S = () => RH.S;
      return [
        { id: 'doorDown', x: 18, y: LEVEL_Y[0], w: 22, h: 34, label: 'Tür zum Innenhof',
          act: async () => { await this.leave('innenhof', 23.5, 6, 0); } },
        { id: 'crate', x: 120, y: LEVEL_Y[0], w: 22, h: 18,
          act: async () => { await RH.say('Eine Kiste mit verrosteten Ersatzteilen: Federn, Schrauben, ein zerbrochenes Zifferblatt. Nichts davon passt in das Uhrwerk.'); } },
        { id: 'pendulum', x: 112 - 8, y: LEVEL_Y[0] - 40, w: 16, h: 40,
          act: async () => { await RH.say(RH.S.f.gearsSolved ? 'Das Pendel schwingt schwer und gleichmäßig. Tick. Tack. Die Zeit läuft wieder.' : 'Das riesige Pendel hängt reglos herab. Oben im Turm muss das Uhrwerk stehen.'); } },
        { id: 'doorMid', x: PW - 40, y: LEVEL_Y[1], w: 22, h: 34, label: 'Tür zur Galerie',
          act: async () => {
            if (!RH.S.f.towerGalerie) {
              RH.audio.sfx('unlock');
              await RH.say('Ein schwerer Riegel sichert die Tür von dieser Seite. Du schiebst ihn knirschend zurück.');
              RH.S.f.towerGalerie = true;
            }
            await this.leave('galerie', 24, 5, 1);
          } },
        { id: 'notice', x: 52, y: LEVEL_Y[1], w: 18, h: 20,
          act: async () => { await RH.showDoc('turm_tafel'); } },
        { id: 'clockwork', x: 72, y: LEVEL_Y[2], w: 80, h: 44,
          act: async () => {
            if (RH.S.f.gearsSolved) { await RH.say('Das Uhrwerk läuft. Zahnrad greift in Zahnrad, und hoch über dir wartet die Glocke auf die nächste Stunde.'); return; }
            if (!RH.S.f.sawClockwork) { RH.S.f.sawClockwork = true; await RH.say('Das Uhrwerk des Turms. Ein Gewicht hängt gespannt an seiner Kette, doch zwischen Antriebsrad und Zeigerwerk klafft eine Lücke. Mehrere Zapfen sind leer.'); }
            const ok = await RH.puzzle('gears');
            if (ok) await this.clockRestarts();
          } },
        { id: 'bell', x: 80, y: LEVEL_Y[3] - 30, w: 64, h: 60,
          act: async () => { await RH.say(RH.S.f.gearsSolved ? 'Die große Glocke. Auf ihrem Rand steht: »VOCO VIVOS · PLANGO MORTUOS« – Ich rufe die Lebenden, ich beklage die Toten.' : 'Eine riesige, grün angelaufene Glocke. Ihr Klöppel ist mit dem Uhrwerk unter dir verbunden.'); } },
        { id: 'brenner', x: 182, y: LEVEL_Y[3], w: 24, h: 18, act: async () => { await RH.TOWER_EXTRA.brenner(); } },
        // Der erschossene Angreifer liegt unten neben dem Pendel; seine Funde gibt es nur beim Durchsuchen
        { id: 'leiche', x: 134, y: LEVEL_Y[0], w: 34, h: 12, show: () => S().f.ambush === 'shot' && !S().f.bodySearched,
          act: async () => {
            const f = S().f;
            await RH.say('Der Mann liegt verdreht neben dem Pendel, das Messer noch in der Hand. Ein Fremder, Mitte vierzig. Du kniest dich neben ihn.');
            await RH.say('Du durchsuchst seine Taschen. Im Innenfutter des Mantels: ein schmales Notizbuch. Am Finger: ein Siegelring mit einer Feder.');
            f.bodySearched = true;
            RH.give('ordensring');
            await RH.showDoc('aufraeumer_liste');
            await RH.say('Mein Name. Auf seiner Liste. Gleich unter Clara.', { who: 'Voss' });
            if (f.metCorvus) await RH.corvus('Jetzt hast du auch jemanden getötet, Hagen. Wie fühlt es sich an?');
            RH.saveGame();
          } },
        // Die verlorene Visitenkarte liegt dort, wo der Flüchtende stand
        { id: 'karte', get x() { const k = S().f.cardPos; return k ? k.x - 10 : -99; }, get y() { const k = S().f.cardPos; return k ? k.y : -99; }, w: 20, h: 14,
          show: () => S().f.ambush === 'spared' && !!S().f.cardPos && !S().f.cardTaken,
          act: async () => {
            const f = S().f;
            await RH.say('Eine Karte aus schwerem Büttenpapier, an einer Ecke blutig. Du hebst sie auf.');
            f.cardTaken = true;
            RH.give('visitenkarte');
            await RH.showDoc('visitenkarte');
            RH.saveGame();
          } },
        { id: 'page', x: 28, y: LEVEL_Y[3], w: 18, h: 30, show: () => !RH.S.diary.includes('d7'),
          act: async () => { await RH.findDiary('d7', 'Auf einem Balken klemmt ein Tagebuchblatt, vom Wind halb hinausgeweht.'); } }
      ];
    }
    load(px, py) {
      this.p.x = px; this.p.y = py; this.p.vy = 0; this.p.climb = false;
      this.cam.y = U.clamp(this.p.y - 130, 0, PH - H);
      this.titleT = 0;
      RH.S.room = 'turm';
      if (!RH.S.visited.includes('turm')) RH.S.visited.push('turm');
      RH.audio.music('tower');
    }
    leave(room, tx, ty, dir) {
      return RH.run(async () => {
        RH.audio.sfx('door');
        await RH.fade(1, 0.3);
        RH.pop(this);
        const w = RH.world;
        if (RH.scenes.indexOf(w) < 0) RH.push(w);
        w.load(room, tx * TS + 8, (ty + 1) * TS - 2, dir);
        RH.saveGame();
        await RH.fade(0, 0.3);
        if (w.def.onEnter) await w.def.onEnter(w);
      });
    }
    async clockRestarts() {
      RH.S.f.gearsSolved = true;
      RH.take('zahnrad');
      RH.advanceClock(20);
      RH.saveGame();
      await RH.wait(0.4);
      RH.audio.sfx('gear');
      await RH.wait(0.8);
      // Kamera zur Glocke
      this.camLock = true;
      const start = this.cam.y;
      for (let i = 0; i <= 40; i++) { this.cam.y = U.lerp(start, 0, U.ease(i / 40)); await RH.wait(0.02); }
      this.bellSwing = 1;
      RH.audio.sfx('bell'); RH.shake(2, 0.6);
      await RH.wait(1.6);
      RH.audio.sfx('bell'); RH.shake(2, 0.6);
      await RH.wait(1.4);
      await RH.say('Die Glocke dröhnt durch das ganze Haus. Und irgendwo, tief im Gemäuer, schnappt mit einem schweren Klacken ein Mechanismus auf.');
      for (let i = 0; i <= 40; i++) { this.cam.y = U.lerp(0, U.clamp(this.p.y - 130, 0, PH - H), U.ease(i / 40)); await RH.wait(0.02); }
      this.camLock = false;
      RH.S.f.observatoryOpen = true;
      RH.saveGame();
      await RH.say('Die Kette, die vom Uhrwerk durch die Wand läuft … sie führt in Richtung Galerie. Zur eisernen Tür des Observatoriums?');
      if (!RH.S.f.ambush) this.startAmbush();
    }

    /* ------------------------------------------------------ Der Überfall */
    startAmbush() {
      if (this.ambush || RH.S.f.ambush) return;
      const p = this.p;
      const ly = p.y;
      const fromLeft = p.x > 112;
      this.ambush = {
        t: 0, x: fromLeft ? 30 : PW - 30, y: ly, dirSign: fromLeft ? 1 : -1, beat: 0, misses: 0,
        limit: RH.S.f.gunDrawn ? 4.2 : 5.2, done: null, intro: 1.6
      };
      this.flickerT = 1.6;
      RH.audio.sfx('sting'); RH.audio.music('silence');
      RH.toast('Jemand ist im Turm!');
    }
    followCam(dt) {
      const goal = U.clamp(this.p.y - 130, 0, PH - H);
      this.cam.y += (goal - this.cam.y) * (1 - Math.pow(0.002, dt));
    }
    updateAmbush(dt, top) {
      const A = this.ambush, p = this.p, S = RH.S;
      if (this.flickerT > 0) this.flickerT -= dt;
      p.moving = false;
      if (!top) return;
      // Zielen (Maus oder Blickrichtung mit Pfeiltasten)
      const m = RH.input.mouse;
      let tgt = p.dir === 1 ? Math.PI : 0;
      if (RH.input.lastDevice === 'mouse' && m.x >= 0) { tgt = Math.atan2(m.y + this.cam.y - (p.y - 12), m.x + this.cam.x - p.x); p.dir = Math.cos(tgt) < 0 ? 1 : 2; }
      if (RH.hit('left')) p.dir = 1; if (RH.hit('right')) p.dir = 2;
      if (this.aim === undefined) { this.aim = tgt; this.aimV = 0; }
      let d = tgt - this.aim; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
      this.aimV += (d * 90 - this.aimV * 14) * dt; this.aim += this.aimV * dt;
      if (RH.hit('torch')) RH.toggleTorch();
      // Einführung: Lampe flackert, Gestalt taucht auf
      if (A.intro > 0) { A.intro -= dt; return; }
      A.t += dt;
      // Zeitlupe: der Angreifer kommt langsam näher
      const dist = Math.abs(A.x - p.x);
      if (dist > 16) A.x += A.dirSign * 15 * dt;
      A.beat -= dt;
      if (A.beat <= 0) { A.beat = Math.max(0.32, 0.7 - A.t * 0.08); RH.audio.sfx('step', 'carpet'); RH.audio.sfx('tick'); }
      if (RH.hit('gun')) { if (!S.f.gunDrawn) RH.toggleGun(); else this.ambushShoot(); }
      else if (m.clicked) { if (S.f.gunDrawn) this.ambushShoot(); else RH.toast('Revolver ziehen! {[R]}'); }
      else if (RH.hit('act')) this.ambushResolve('spared');
      if (!A.done && A.t > A.limit) this.ambushResolve('stabbed');
    }
    ambushShoot() {
      const A = this.ambush, p = this.p, S = RH.S;
      if ((S.f.bullets === undefined ? 6 : S.f.bullets) <= 0) { RH.audio.sfx('click'); RH.toast('Klick. Die Trommel ist leer.'); return; }
      RH.audio.sfx('shot'); RH.shake(4, 0.3); this.flash = 0.5;
      S.f.bullets = (S.f.bullets === undefined ? 6 : S.f.bullets) - 1;
      const a = Math.atan2((A.y - 14) - (p.y - 12), A.x - p.x);
      let da = a - this.aim; while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
      if (Math.abs(da) < 0.4) this.ambushResolve('shot');
      else { A.misses++; RH.toast(A.misses === 1 ? 'Daneben! Ziel mit der Lampe auf ihn!' : 'Daneben!'); }
    }
    ambushResolve(outcome) {
      const A = this.ambush;
      if (A.done) return;
      A.done = outcome;
      RH.S.f.ambush = outcome;
      RH.run(() => RH.CS.ambushOutcome(this, outcome));
    }

    tile(tx, ty) { if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return '#'; return MAP[ty][tx]; }
    solid(px, py) { const c = this.tile(Math.floor(px / TS), Math.floor(py / TS)); return c === '#' || c === '='; }
    ladder(px, py) { return this.tile(Math.floor(px / TS), Math.floor(py / TS)) === 'H'; }
    ladderTop(px, py) { const tx = Math.floor(px / TS), ty = Math.floor(py / TS); return this.tile(tx, ty) === 'H' && this.tile(tx, ty - 1) !== 'H'; }
    ground(px, py, dropping) { return this.solid(px, py) || (!dropping && this.ladderTop(px, py)); }

    update(dt, top) {
      this.t += dt; this.titleT += dt;
      RH.touchUI.update();
      const p = this.p, S = RH.S;
      if (S.f.gearsSolved) { this.gearA += dt * 0.8; }
      if (this.bellSwing > 0) this.bellSwing = Math.max(0, this.bellSwing - dt * 0.15);
      for (const s of this.snow) { s.y += s.v * dt; s.x -= s.v * 0.18 * dt; if (s.y > H) { s.y = -8; s.x = Math.random() * (W + 60); } if (s.x < 0) s.x += W; }
      this.flash = Math.max(0, this.flash - dt * 3.2); this.flashT -= dt;
      if (this.flashT <= 0) { this.flashT = 8 + Math.random() * 14; this.flash = 1; setTimeout(() => { if (RH.scenes.indexOf(this) >= 0) RH.audio.sfx('rumble'); }, 600 + Math.random() * 1200); }
      if (this.ambush && !this.ambush.done) { this.updateAmbush(dt, top); this.followCam(dt); return; }
      if (top && !RH.locked() && !S.f.ambush && !this.ambush && !p.climb && (S.f.gearsSolved || (S.f.shotLock && p.y <= LEVEL_Y[1] + 2))) { this.startAmbush(); return; }
      const can = top && !RH.locked();
      p.moving = false;
      if (can) {
        if (RH.hit('back')) { RH.openPause(); return; }
        if (RH.hit('inv')) { RH.openInventory(); return; }
        if (RH.hit('journal')) { RH.openJournal(0); return; }
        if (RH.hit('hint')) { RH.run(() => RH.openHints()); return; }
        if (RH.hit('torch')) RH.toggleTorch();
        if (RH.hit('gun')) RH.toggleGun();
      }
      const L = can && RH.held('left'), R = can && RH.held('right'), Up = can && RH.held('up'), Dn = can && RH.held('down');
      if (p.climb) {
        const lx = Math.floor(p.x / TS) * TS + 8;
        p.x = lx;
        let vy = 0;
        if (Up) vy -= 52; if (Dn) vy += 52;
        if (vy) { p.moving = true; p.dir = 3; }
        const ny = p.y + vy * dt;
        if (vy < 0) {
          // oben angekommen?
          if (!this.ladder(p.x, ny - 1)) {
            const topY = Math.floor((ny - 1) / TS + 1) * TS;
            if (this.ladderTop(p.x, topY + 1)) { p.y = topY; p.climb = false; p.vy = 0; }
            else p.y = ny;
          } else p.y = ny;
        } else if (vy > 0) {
          if (this.solid(p.x, ny + 1)) { p.y = Math.floor((ny + 1) / TS) * TS; p.climb = false; p.vy = 0; }
          else p.y = ny;
        }
        if ((L || R) && this.ground(p.x, p.y + 1, false) && Math.abs(p.y - Math.round(p.y / TS) * TS) < 3) { p.y = Math.round(p.y / TS) * TS; p.climb = false; }
        if (!this.ladder(p.x, p.y - 4) && !this.ladder(p.x, p.y + 1)) p.climb = false;
      } else {
        let vx = 0;
        if (L) { vx -= 64; p.dir = 1; }
        if (R) { vx += 64; p.dir = 2; }
        if (vx) {
          const nx = p.x + vx * dt;
          const edge = nx + Math.sign(vx) * 5;
          if (!this.solid(edge, p.y - 4) && !this.solid(edge, p.y - 18)) p.x = nx;
          p.moving = true;
        }
        // Leiter greifen
        if (Up && this.ladder(p.x, p.y - 8)) { p.climb = true; p.vy = 0; }
        else if (Dn && this.ladder(p.x, p.y + 2) && !this.solid(p.x, p.y + 2)) { p.climb = true; p.y += 2; p.vy = 0; }
        if (!p.climb) {
          // Schwerkraft
          const onG = this.ground(p.x - 3, p.y + 1) || this.ground(p.x + 3, p.y + 1);
          if (!onG) {
            p.vy = Math.min(p.vy + 900 * dt, 380);
            const ny = p.y + p.vy * dt;
            const ty = Math.floor(ny / TS);
            if ((this.ground(p.x - 3, ny) || this.ground(p.x + 3, ny)) && p.y <= ty * TS + 1) { p.y = ty * TS; p.vy = 0; }
            else p.y = ny;
          } else p.vy = 0;
        }
      }
      if (p.moving) {
        p.ft += dt; if (p.ft > 0.14) { p.ft = 0; p.frame = (p.frame + 1) % 4; }
        p.stepT -= dt; if (p.stepT <= 0) { p.stepT = p.climb ? 0.28 : 0.33; RH.audio.sfx('step', 'wood'); }
      } else p.frame = 0;
      // Ziel für Interaktion
      this.target = null;
      if (can && !p.climb) {
        for (const o of this.objs) {
          if (o.show && !o.show()) continue;
          if (p.x > o.x - 6 && p.x < o.x + o.w + 6 && p.y <= o.y + 2 && p.y >= o.y - o.h - 4) { this.target = o; break; }
        }
        if (this.target && RH.hit('act')) { const o = this.target; RH.run(() => o.act()); }
        else if (RH.input.mouse.clicked) {
          const m = RH.input.mouse, wx = m.x + this.cam.x, wy = m.y + this.cam.y;
          for (const o of this.objs) {
            if (o.show && !o.show()) continue;
            if (wx > o.x && wx < o.x + o.w && wy > o.y - o.h && wy < o.y) {
              if (Math.abs(p.x - (o.x + o.w / 2)) < o.w / 2 + 30 && Math.abs(p.y - o.y) < 40) RH.run(() => o.act());
              else RH.toast('Zu weit entfernt.');
            }
          }
        }
      }
      // Lampe zielt auf den Mauszeiger (sonst Blick-/Kletterrichtung), weich nachgeführt
      {
        const m = RH.input.mouse;
        let tgt = p.climb ? -Math.PI / 2 : (p.dir === 1 ? Math.PI : 0);
        if (can && RH.input.lastDevice === 'mouse' && m.x >= 0) {
          tgt = Math.atan2(m.y + this.cam.y - (p.y - 12), m.x + this.cam.x - p.x);
          if (!p.climb) p.dir = Math.cos(tgt) < 0 ? 1 : 2;
        }
        if (this.aim === undefined) { this.aim = tgt; this.aimV = 0; }
        let d = tgt - this.aim; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
        this.aimV += (d * 70 - this.aimV * 13) * dt; this.aim += this.aimV * dt;
      }
      // Kamera
      if (!this.camLock) {
        const goal = U.clamp(p.y - 130, 0, PH - H);
        this.cam.y += (goal - this.cam.y) * (1 - Math.pow(0.002, dt));
      }
    }

    /* ---------------------------------------------------------- Zeichnen */
    buildBg() {
      const c = U.makeCanvas(PW, PH), x = c.x;
      // Innenwand: dunkles Mauerwerk
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
        for (let py = 0; py < TS; py++) for (let px = 0; px < TS; px++) {
          const X = tx * TS + px, Y = ty * TS + py;
          const row = Math.floor(Y / 6), off = (row & 1) * 6;
          const lx = (X + off) % 12, ly = Y % 6;
          const tt = U.hash(Math.floor((X + off) / 12), row, 5);
          let col = tt < 0.4 ? '#2a1a1c' : tt < 0.8 ? '#23161a' : '#33201f';
          if (ly === 5 || lx === 11) col = '#120c10';
          x.fillStyle = col; x.fillRect(X, Y, 1, 1);
        }
      }
      // Fenster (Mondlicht)
      const win = (wx, wy) => {
        for (let y = 0; y < 30; y++) { const ins = RH.artHelp.archInset(y, 14, 6); G.rect(x, wx + ins, wy + y, 14 - ins * 2, 1, '#120c10'); }
        for (let y = 2; y < 28; y++) { const ins = RH.artHelp.archInset(y - 2, 10, 5) + 2; G.rect(x, wx + ins, wy + y, 14 - ins * 2, 1, y < 12 ? P.b1 : P.b2); }
        G.vl(x, wx + 7, wy + 3, 25, '#120c10');
        G.rect(x, wx - 1, wy + 28, 16, 3, P.s2); G.hl(x, wx, wy + 27, 14, P.n2);
      };
      win(40, 3 * TS); win(160, 13 * TS); win(40, 22 * TS); win(170, 32 * TS);
      // Großes Zifferblatt von hinten (Ebene 2)
      const cx = 112, cy = 13 * TS + 6;
      G.circle(x, cx, cy, 46, '#120c10');
      G.circle(x, cx, cy, 43, '#3c3a50');
      for (let r = 42; r > 0; r -= 1) { G.ring(x, cx, cy, r, RH.mix('#6a78a8', '#c9d4ee', 1 - r / 42)); }
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * Math.PI * 2;
        G.rect(x, cx - Math.round(Math.sin(a) * 36) - 1, cy - Math.round(Math.cos(a) * 36) - 1, 3, 3, '#2a2440');
      }
      G.ring(x, cx, cy, 43, P.s1); G.ring(x, cx, cy, 44, '#120c10');
      // Balken
      for (const by of [5 * TS, 15 * TS, 25 * TS, 35 * TS]) { G.rect(x, TS, by, PW - 2 * TS, 5, P.w1); G.hl(x, TS, by, PW - 2 * TS, P.w3); }
      // Außenwände
      for (let ty = 0; ty < MH; ty++) for (const tx of [0, MW - 1]) {
        G.rect(x, tx * TS, ty * TS, TS, TS, '#3a2222');
        for (let k = 0; k < 3; k++) G.hl(x, tx * TS, ty * TS + 5 * k + 4, TS, '#1a0e10');
        G.vl(x, tx === 0 ? TS - 1 : tx * TS, ty * TS, TS, '#120c10');
      }
      this.bgCache = c;
    }
    renderOutside(c) {
      // Nachthimmel links und rechts des Turms
      const g = c.createLinearGradient(0, 0, 0, H);
      const k = this.cam.y / (PH - H);
      g.addColorStop(0, RH.mix(P.b0, P.b1, k)); g.addColorStop(1, RH.mix(P.b1, P.b2, k));
      c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 40; i++) {
        const sx = U.hash(i, 1, 3) * W, sy = (U.hash(i, 2, 3) * PH * 0.7 - this.cam.y * 0.3) % H;
        if (sy > 0) G.px(c, sx, sy, Math.sin(this.t * 2 + i) > 0.7 ? P.wh : P.n1);
      }
      // ferne Dächer unten
      const roofY = PH - 70 - this.cam.y * 1;
      if (roofY < H) {
        c.fillStyle = P.k1;
        for (let x = -10; x < W + 10; x += 34) { c.beginPath(); c.moveTo(x, roofY + 30); c.lineTo(x + 17, roofY + (x % 68 ? 6 : 0)); c.lineTo(x + 34, roofY + 30); c.fill(); }
        G.rect(c, 0, roofY + 30, W, H, P.k1);
        for (let x = 0; x < W; x += 13) G.rect(c, x, roofY + 40, 3, 4, U.hash(x, 7, 1) < 0.3 ? P.f2 : P.k2);
        G.rect(c, 0, roofY + 60, W, H, P.n1);
      }
    }
    render(c) {
      if (!this.bgCache) this.buildBg();
      const sh = RH.shakeOffset();
      const X = Math.round(this.cam.x) - sh.x, Y = Math.round(this.cam.y) - sh.y;
      this.renderOutside(c);
      c.drawImage(this.bgCache, -X, -Y);
      const S = RH.S, t = this.t;
      // Zeiger des Zifferblatts (von hinten gesehen, gespiegelt)
      const cx = 112 - X, cy = 13 * TS + 6 - Y;
      const run = S.f.gearsSolved ? t / 30 : 0;
      const mA = -((50 + run * 60) / 60) * Math.PI * 2, hA = -((2 + (50 + run * 60) / 720)) / 12 * Math.PI * 2;
      G.line(c, cx, cy, cx + Math.sin(mA) * 32, cy - Math.cos(mA) * 32, '#1a1428');
      G.line(c, cx, cy, cx + Math.sin(hA) * 20, cy - Math.cos(hA) * 20, '#1a1428');
      G.circle(c, cx, cy, 3, P.k1);
      // Uhrwerk (Ebene 2)
      this.drawGear(c, 96 - X, LEVEL_Y[2] - 18 - Y, 14, 10, this.gearA, P.y2);
      this.drawGear(c, 120 - X, LEVEL_Y[2] - 22 - Y, 10, 8, -this.gearA * 1.4, P.y1);
      this.drawGear(c, 140 - X, LEVEL_Y[2] - 30 - Y, 8, 7, this.gearA * 1.75, S.f.gearsSolved ? P.y3 : P.s3);
      G.rect(c, 72 - X, LEVEL_Y[2] - 6 - Y, 80, 6, P.w2); G.hl(c, 72 - X, LEVEL_Y[2] - 6 - Y, 80, P.w4);
      G.vl(c, 80 - X, LEVEL_Y[2] - 40 - Y, 34, P.s1); G.vl(c, 150 - X, LEVEL_Y[2] - 40 - Y, 34, P.s1);
      // Gewicht und Kette
      G.vl(c, 84 - X, LEVEL_Y[2] - Y, 50, P.s3);
      G.rect(c, 80 - X, LEVEL_Y[2] + 50 - Y, 9, 14, P.s2); G.frame(c, 80 - X, LEVEL_Y[2] + 50 - Y, 9, 14, P.k1);
      // Pendel (von Ebene 2 bis Ebene 0)
      const swing = S.f.gearsSolved ? Math.sin(t * Math.PI / 1.2) * 0.12 : 0;
      const px0 = 112 - X, py0 = LEVEL_Y[2] + 2 - Y, len = LEVEL_Y[0] - LEVEL_Y[2] - 26;
      const ex = px0 + Math.sin(swing) * len, ey = py0 + Math.cos(swing) * len;
      G.line(c, px0, py0, ex, ey, P.y1); G.line(c, px0 + 1, py0, ex + 1, ey, P.y2);
      G.circle(c, ex, ey, 7, P.y1); G.circle(c, ex, ey, 6, P.y2); G.px(c, ex - 2, ey - 3, P.y4);
      // Glocke (Ebene 3)
      const ba = Math.sin(t * 3) * 0.25 * this.bellSwing;
      const bx = 112 - X, by = 2 * TS - Y;
      G.rect(c, bx - 30, by - 8, 60, 5, P.w1); G.hl(c, bx - 30, by - 8, 60, P.w3);
      c.save(); c.translate(bx, by); c.rotate(ba);
      for (let y = 0; y < 40; y++) { const w = 8 + Math.round(Math.pow(y / 40, 1.6) * 20) + (y > 36 ? 3 : 0); G.rect(c, -w, y, w * 2, 1, y < 3 ? P.g2 : RH.mix(P.g3, P.g1, y / 40)); G.px(c, -w, y, P.g1); G.px(c, w - 1, y, P.g1); }
      G.vl(c, -10, 4, 30, P.g4); G.hl(c, -26, 38, 52, P.g1);
      G.rect(c, -2, 30, 4, 12, P.k2); G.circle(c, 0, 43, 3, P.k2);
      c.restore();
      // Plattformen und Leitern
      for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
        const ch = MAP[ty][tx];
        const x = tx * TS - X, y = ty * TS - Y;
        if (y < -TS || y > H) continue;
        if (ch === '=') {
          G.rect(c, x, y, TS, 6, P.w3); G.hl(c, x, y, TS, P.w5); G.hl(c, x, y + 5, TS, P.w1);
          G.rect(c, x, y + 6, TS, 4, P.w1);
          if (tx % 3 === 0) G.rect(c, x + 6, y + 10, 4, 6, P.w0);
        } else if (ch === 'H') {
          G.vl(c, x + 3, y, TS, P.w4); G.vl(c, x + 12, y, TS, P.w4); G.vl(c, x + 4, y, TS, P.w2); G.vl(c, x + 13, y, TS, P.w2);
          G.hl(c, x + 3, y + 4, 10, P.w5); G.hl(c, x + 3, y + 12, 10, P.w5);
        }
      }
      // Türen
      const door = (dx, dy, open, label) => {
        G.rect(c, dx - X, dy - 34 - Y, 22, 34, P.s2);
        G.rect(c, dx + 2 - X, dy - 32 - Y, 18, 32, open ? P.k0 : P.w2);
        if (!open) { G.vl(c, dx + 7 - X, dy - 30 - Y, 30, P.w1); G.vl(c, dx + 13 - X, dy - 30 - Y, 30, P.w1); G.rect(c, dx + 16 - X, dy - 16 - Y, 2, 2, P.y3); }
      };
      door(18, LEVEL_Y[0], false); door(PW - 40, LEVEL_Y[1], false);
      if (!S.f.towerGalerie) { G.rect(c, PW - 44 - X, LEVEL_Y[1] - 18 - Y, 30, 3, P.s3); G.hl(c, PW - 44 - X, LEVEL_Y[1] - 18 - Y, 30, P.s5); }
      RH.drawBrenner(c, 184 - X, LEVEL_Y[3] - Y);
      // Kiste, Tafel, Tagebuchseite
      G.rect(c, 120 - X, LEVEL_Y[0] - 18 - Y, 22, 18, P.w2); G.frame(c, 120 - X, LEVEL_Y[0] - 18 - Y, 22, 18, P.w0); G.line(c, 121 - X, LEVEL_Y[0] - 17 - Y, 141 - X, LEVEL_Y[0] - 1 - Y, P.w1);
      G.rect(c, 52 - X, LEVEL_Y[1] - 22 - Y, 18, 14, P.w1); G.rect(c, 53 - X, LEVEL_Y[1] - 21 - Y, 16, 12, P.p3); G.vl(c, 60 - X, LEVEL_Y[1] - 8 - Y, 8, P.w1);
      for (let k = 0; k < 4; k++) G.hl(c, 55 - X, LEVEL_Y[1] - 19 + k * 3 - Y, 11, P.p0);
      if (!S.diary.includes('d7')) { G.rect(c, 32 - X, LEVEL_Y[3] - 26 - Y, 6, 8, P.p4); G.px(c, 33 - X, LEVEL_Y[3] - 24 - Y, P.p1); G.rect(c, 26 - X, LEVEL_Y[3] - 18 - Y, 30, 3, P.w2); }
      // Spieler
      const p = this.p;
      const fr = p.climb ? RH.playerFrame(3, p.moving ? p.frame : 0) : RH.playerFrame(p.dir === 1 ? 1 : 2, p.moving ? p.frame : 0);
      c.drawImage(fr, Math.round(p.x - 8 - X), Math.round(p.y - 24 - Y));
      if (!p.climb) RH.drawHeld(c, p.x - X, p.y - Y, this.aim || 0, p.moving ? p.frame : 0);
      const A = this.ambush;
      if (A && A.intro <= 0.6 && !A.gone) {
        const fy = A.fall ? A.fall : 0;
        if (A.dead && fy >= LEVEL_Y[0] - A.y) { /* liegt unten */ }
        else c.drawImage(RH.attackerFrame(A.dirSign > 0 ? 2 : 1, Math.floor(this.t * 3) % 2 ? 1 : 0), Math.round(A.x - 8 - X), Math.round(A.y - 24 + fy - Y));
      }
      if (S.f.ambush === 'shot') RH.drawFallen(c, 150 - X, LEVEL_Y[0] - Y);
      if (S.f.ambush === 'spared' && S.f.cardPos && !S.f.cardTaken) {
        const kx = Math.round(S.f.cardPos.x - X), ky = Math.round(S.f.cardPos.y - Y);
        G.rect(c, kx - 3, ky - 4, 7, 4, '#f0ece0'); G.hl(c, kx - 2, ky - 3, 4, '#8a8070'); G.px(c, kx + 2, ky - 4, '#8a1418');
        if (Math.sin(this.t * 3) > 0.7) G.px(c, kx - 3, ky - 5, '#fff');
      }
      // Licht
      this.renderLights(c, X, Y);
      // Schnee draußen (vor dem Himmel, nicht im Turm)
      for (const s of this.snow) {
        const wx = s.x + X;
        if (wx > 0 && wx < PW) continue;
        c.globalAlpha = 0.45; G.line(c, s.x, s.y, s.x - 2, s.y + 9, '#9aa4c0'); c.globalAlpha = 1;
      }
      RH.postFX(c, this.t, this.flash);
      c.drawImage(RH.vignette(), 0, 0);
      if (this.ambush && !this.ambush.done && this.ambush.intro <= 0) {
        const A = this.ambush, k = Math.min(1, A.t / A.limit);
        c.globalAlpha = 0.12 + 0.18 * k * (0.6 + 0.4 * Math.sin(this.t * 12)); G.rect(c, 0, 0, W, H, '#6a0a10'); c.globalAlpha = 1;
        RH.ui.panel(c, 40, H - 34, W - 80, 26);
        const msg = RH.S.f.gunDrawn ? '{Klick} / {[R]}: schießen   ·   {[E]}: »Polizei! Messer weg!«' : '{[R]}: Revolver ziehen   ·   {[E]}: »Polizei! Messer weg!«';
        F.draw(c, msg, W / 2, H - 29, P.p4, { align: 'center', hl: P.y3 });
        G.rect(c, 50, H - 15, (W - 100) * (1 - k), 2, '#b03a3a');
      }
      // Interaktionshinweis
      if (this.target && !RH.locked() && RH.top() === this) {
        const o = this.target;
        RH.ui.keycap(c, Math.round(o.x + o.w / 2 - 5 - X), Math.round(o.y - o.h - 14 - Y + Math.sin(this.t * 5) * 1.5), RH.input.touch ? '!' : 'E', P.p3);
      }
      if (this.titleT < 3) {
        c.globalAlpha = Math.min(1, this.titleT * 3, (3 - this.titleT) * 2);
        const nm = 'Uhrturm', w = F.measure(nm) + 24;
        RH.ui.panel(c, W / 2 - w / 2, 8, w, 17); F.draw(c, nm, W / 2, 12, P.y3, { align: 'center' });
        c.globalAlpha = 1;
      }
    }
    drawGear(c, x, y, r, teeth, a, col) {
      G.circle(c, x, y, r, col);
      for (let i = 0; i < teeth; i++) { const aa = a + i / teeth * Math.PI * 2; G.rect(c, x + Math.cos(aa) * (r + 1) - 1, y + Math.sin(aa) * (r + 1) - 1, 3, 3, col); }
      G.circle(c, x, y, Math.max(2, r - 4), P.k2); G.circle(c, x, y, 2, col);
      G.line(c, x, y, x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2), P.k1);
    }
    renderLights(c, X, Y) {
      const lc = this.light.x;
      lc.globalCompositeOperation = 'source-over';
      const fb = Math.round(this.flash * 90);
      lc.fillStyle = 'rgb(' + (34 + fb) + ',' + (32 + fb) + ',' + (52 + fb) + ')';
      lc.fillRect(0, 0, this.light.width, this.light.height);
      lc.globalCompositeOperation = 'lighter';
      const lights = [
        { x: 47, y: 3 * TS + 14, r: 70, c: [120, 150, 230], i: 0.5 }, { x: 167, y: 13 * TS + 14, r: 70, c: [120, 150, 230], i: 0.5 },
        { x: 47, y: 22 * TS + 14, r: 70, c: [120, 150, 230], i: 0.5 }, { x: 177, y: 32 * TS + 14, r: 70, c: [120, 150, 230], i: 0.5 },
        { x: 112, y: 13 * TS + 6, r: 80, c: [150, 170, 240], i: 0.55 },
        { x: this.p.x, y: this.p.y - 12, r: 34, c: [235, 225, 200], i: 0.25 },
        { x: 112, y: 2 * TS + 20, r: 60, c: [110, 130, 200], i: 0.3 }
      ];
      if (this.ambush && !this.ambush.gone && this.ambush.intro <= 0.6) lights.push({ x: this.ambush.x, y: this.ambush.y - 14 + (this.ambush.fall || 0), r: 34, c: [170, 130, 130], i: 0.38 });
      for (const l of lights) {
        const x = (l.x - X) / 2, y = (l.y - Y) / 2, rr = l.r / 2;
        if (y < -rr || y > this.light.height + rr) continue;
        const g = lc.createRadialGradient(x, y, 0, x, y, rr);
        g.addColorStop(0, 'rgba(' + l.c.join(',') + ',' + l.i + ')'); g.addColorStop(0.5, 'rgba(' + l.c.join(',') + ',' + (l.i * 0.4) + ')'); g.addColorStop(1, 'rgba(' + l.c.join(',') + ',0)');
        lc.fillStyle = g; lc.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      if (RH.torchOn() && !(this.flickerT > 0 && Math.random() < 0.6)) { const a = (this.aim || 0) + Math.sin(this.t * 1.3) * 0.025 + (this.p.moving ? Math.sin(this.t * 9.5) * 0.05 : 0); RH.drawTorch(lc, (this.p.x + Math.cos(a) * 5 - X) / 2, (this.p.y - 11 - Y) / 2, a, this.t, 0.5, this.p.moving); }
      // Außen nicht abdunkeln
      lc.globalCompositeOperation = 'source-over';
      lc.fillStyle = 'rgb(200,200,220)';
      lc.fillRect(0, 0, Math.max(0, -X / 2), this.light.height);
      lc.fillRect((PW - X) / 2, 0, this.light.width, this.light.height);
      c.globalCompositeOperation = 'multiply';
      c.drawImage(this.light, 0, 0, this.light.width * 2, this.light.height * 2);
      c.globalCompositeOperation = 'source-over';
    }
  }
  RH.Tower = Tower;
  RH.TOWER_LEVEL_Y = LEVEL_Y;
})();
