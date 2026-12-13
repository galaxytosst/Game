/* =========================================================================
   RABENHORST – Weltszene: Räume, Kollision, Spieler, Interaktion, Kamera,
   Licht, Partikel, Raumwechsel
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;

  const SOLID = { '#': 1, 'W': 1, ' ': 1 };
  const STEP_SND = { wood: 'wood', darkwood: 'wood', parquet: 'wood', marble: 'stone', stone: 'stone', crypt: 'stone', chapel: 'stone', tiles: 'stone', otiles: 'stone', oparquet: 'wood', oboards: 'wood', cobble: 'stone', carpet: 'carpet', snow: 'snow', dirt: 'carpet' };
  RH.STEP_SND = STEP_SND;

  class World {
    constructor() {
      this.transparent = false;
      this.t = 0;
      this.player = { x: 0, y: 0, dir: 0, frame: 0, ft: 0, moving: false, stepT: 0, visible: true };
      this.cam = { x: 0, y: 0 };
      this.camOverride = null;
      this.objs = [];
      this.parts = [];
      this.prints = [];
      this.light = U.makeCanvas(Math.ceil(W / 2), Math.ceil(H / 2));
      this.titleT = 0;
      this.target = null;
      this.denyRect = null;
      this.raven = { frame: 'idle', ft: 0, flip: false, hop: 0 };
      this.aim = Math.PI / 2; this.aimV = 0; this.shotMsgT = 0;
    }

    /* =============================================================== Laden */
    load(id, px, py, dir) {
      const def = RH.ROOMS[id];
      if (!def) throw new Error('Raum fehlt: ' + id);
      this.def = def; this.id = id;
      this.drawOverExtra = this.drawFloorExtra = this.drawLightExtra = this.overlay = null;
      this.extraSolids = this.extraLights = this.extraSprites = null;
      this.camHold = false; this.camAnim = null; this.hideRaven = false;
      const map = def.map;
      this.mw = map[0].length; this.mh = map.length;
      this.pw = this.mw * TS; this.ph = this.mh * TS;
      // Zoom: Räume mit def.zoom = 2 zeigen einen halb so großen Ausschnitt in doppelter Auflösung
      this.z = def.zoom || 1; this.vw = W / this.z; this.vh = H / this.z; this.hi = this.z === 2;
      this.tiles = map.map(r => r.split(''));
      this.buildBg();
      this.objs = (def.objs || []).map(o => this.makeObj(o));
      this.parts = [];
      this.prints = [];
      this.splashes = [];
      this.crit = null;
      this.player.x = px; this.player.y = py;
      if (dir !== undefined) this.player.dir = dir;
      this.player.moving = false;
      if (def.setup) def.setup(this);
      this.syncObjs();
      // Steckt der Spieler beim Betreten in einem Möbelstück, auf freien Boden setzen
      if (this.boxBlocked(this.player.x, this.player.y)) {
        const ox = this.player.x, oy = this.player.y;
        let done = false;
        for (let r = 2; r <= 160 && !done; r += 2) {
          for (let a = 0; a < 24 && !done; a++) {
            const nx = ox + Math.cos(a / 24 * Math.PI * 2) * r, ny = oy + Math.sin(a / 24 * Math.PI * 2) * r;
            if (!this.boxBlocked(nx, ny) && !this.inExit(nx, ny)) { this.player.x = nx; this.player.y = ny; done = true; }
          }
        }
      }
      this.snapCam();
      if (RH.horror && RH.S) RH.horror.onEnter(this);
      this.titleT = 0;
      if (RH.S) { RH.S.room = id; if (!RH.S.visited.includes(id)) RH.S.visited.push(id); }
      RH.audio.music(def.music || 'hall');
      // Partikel vorbereiten
      const n = def.weather === 'snow' ? 90 : def.weather === 'rain' ? 150 : def.weather === 'fog' ? 14 : 26;
      this.flash = 0; this.flashT = 4 + Math.random() * 8;
      for (let i = 0; i < n; i++) this.parts.push(this.newPart(true));
    }

    makeObj(o) {
      const type = RH.ART[o.t];
      if (!type) throw new Error('Objekttyp fehlt: ' + o.t);
      const inst = Object.assign({}, o);
      inst.type = type;
      const [w, h] = type.size ? type.size(o) : [type.w, type.h];
      inst.w = w; inst.h = h;
      inst.layer = o.layer || type.layer || 'sorted';
      inst.left = Math.round(o.x * TS + (o.ox || 0));
      if (inst.layer === 'floor') inst.top = Math.round(o.y * TS + (o.oy || 0));
      else inst.top = Math.round((o.y + 1) * TS + (o.oy || 0) - h);
      const foot = o.foot !== undefined ? o.foot : (type.footOf ? type.footOf(o) : type.foot);
      inst.footRect = (foot && o.solid !== false) ? { x: inst.left + foot[0], y: inst.top + foot[1], w: foot[2], h: foot[3] } : null;
      inst.baseY = o.baseY !== undefined ? o.baseY : (inst.footRect ? inst.footRect.y + inst.footRect.h : inst.top + h);
      if (o.hit) inst.hitRect = { x: inst.left + o.hit[0], y: inst.top + o.hit[1], w: o.hit[2], h: o.hit[3] };
      else if (inst.layer === 'wall') inst.hitRect = { x: inst.left - 2, y: inst.top, w: w + 4, h: h + 18 };
      else inst.hitRect = { x: inst.left - 3, y: inst.top - 2, w: w + 6, h: h + 6 };
      return inst;
    }
    obj(id) { return this.objs.find(o => o.id === id); }

    isFloorChar(ch) { return ch && !SOLID[ch] && this.def.floors[ch]; }

    buildBg() {
      const def = this.def, mw = this.mw, mh = this.mh;
      const pb = new RH.PixBuf(this.pw, this.ph);
      const T = this.tiles;
      // Boden
      for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
        const ch = T[y][x];
        const ft = def.floors[ch];
        if (ft && RH.FLOOR[ft]) RH.FLOOR[ft](pb, x * TS, y * TS);
      }
      // Wände (Spaltenweise Läufe von 'W')
      const style = def.wall || 'panel';
      for (let x = 0; x < mw; x++) {
        let y = 0;
        while (y < mh) {
          if (T[y][x] === 'W') {
            let y2 = y; while (y2 < mh && T[y2][x] === 'W') y2++;
            const ws = (def.wallAt && def.wallAt(x, y)) || style;
            RH.WALL[ws](pb, x * TS, y * TS, (y2 - y) * TS);
            y = y2;
          } else y++;
        }
      }
      const bg = this.bg = U.makeCanvas(this.pw, this.ph);
      bg.x.putImageData(pb.img, 0, 0);
      this.bgHi = null;
      if (this.hi) {
        const pb2 = new RH.PixBuf(this.pw * 2, this.ph * 2), s = pb.d, d = pb2.d, w1 = this.pw, w2 = w1 * 2;
        for (let y = 0; y < this.ph; y++) for (let x = 0; x < w1; x++) { const v = s[y * w1 + x], i = y * 2 * w2 + x * 2; d[i] = d[i + 1] = d[i + w2] = d[i + w2 + 1] = v; }
        for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const ft = def.floors[T[y][x]]; if (ft && RH.FLOOR_HI[ft]) RH.FLOOR_HI[ft](pb2, x * TS * 2, y * TS * 2); }
        for (let x = 0; x < mw; x++) {
          let y = 0;
          while (y < mh) {
            if (T[y][x] === 'W') {
              let y2 = y; while (y2 < mh && T[y2][x] === 'W') y2++;
              const ws = (def.wallAt && def.wallAt(x, y)) || style;
              if (RH.WALL_HI[ws]) RH.WALL_HI[ws](pb2, x * TS * 2, y * TS * 2, (y2 - y) * TS * 2, x, mw);
              y = y2;
            } else y++;
          }
        }
        this.bgHi = U.makeCanvas(this.pw * 2, this.ph * 2);
        this.bgHi.x.putImageData(pb2.img, 0, 0);
      }
      this.decorateBg(bg.x);
      if (this.bgHi) { const h = this.bgHi.x; h.save(); h.scale(2, 2); this.decorateBg(h); h.restore(); }
    }
    decorateBg(c) {
      const def = this.def, mw = this.mw, mh = this.mh, T = this.tiles;
      // Mauerkronen, Kanten und Schatten
      const isF = (x, y) => y >= 0 && y < mh && x >= 0 && x < mw && !SOLID[T[y][x]];
      const out = def.outdoor;
      for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
        const ch = T[y][x];
        if (ch !== '#' && ch !== ' ') continue;
        const X = x * TS, Y = y * TS;
        G.rect(c, X, Y, TS, TS, out ? P.s0 : P.k1);
        if (out) { G.noise(c, X, Y, TS, TS, [P.n2, P.n3, P.n1], 0.5, 9); }
        const edge = out ? P.n1 : (def.edge || P.w1);
        const edgeHi = out ? P.n3 : (def.edgeHi || P.w3);
        if (isF(x, y - 1)) { G.rect(c, X, Y, TS, 4, edge); G.hl(c, X, Y, TS, edgeHi); G.hl(c, X, Y + 4, TS, P.k0); }
        if (isF(x + 1, y)) { G.rect(c, X + TS - 4, Y, 4, TS, edge); G.vl(c, X + TS - 1, Y, TS, edgeHi); G.vl(c, X + TS - 5, Y, TS, P.k0); }
        if (isF(x - 1, y)) { G.rect(c, X, Y, 4, TS, edge); G.vl(c, X, Y, TS, edgeHi); G.vl(c, X + 4, Y, TS, P.k0); }
        if (y + 1 < mh && T[y + 1][x] === 'W') { G.rect(c, X, Y + TS - 3, TS, 3, edge); G.hl(c, X, Y + TS - 3, TS, edgeHi); }
      }
      // Schatten unter Wänden
      for (let y = 1; y < mh; y++) for (let x = 0; x < mw; x++) {
        if (!isF(x, y)) continue;
        if (T[y - 1][x] === 'W' || T[y - 1][x] === '#') {
          for (let k = 0; k < 6; k++) { c.globalAlpha = 0.32 * (1 - k / 6); G.hl(c, x * TS, y * TS + k, TS, '#000'); }
        }
        if (x > 0 && SOLID[T[y][x - 1]]) for (let k = 0; k < 4; k++) { c.globalAlpha = 0.25 * (1 - k / 4); G.vl(c, x * TS + k, y * TS, TS, '#000'); }
        if (x < mw - 1 && SOLID[T[y][x + 1]]) for (let k = 0; k < 4; k++) { c.globalAlpha = 0.25 * (1 - k / 4); G.vl(c, x * TS + TS - 1 - k, y * TS, TS, '#000'); }
      }
      c.globalAlpha = 1;
      // Seitliche Öffnungen abdunkeln (Ausgänge)
      for (const e of (def.exits || [])) {
        if (e.fade === false) continue;
        const ex = e.x * TS, ey = e.y * TS, ew = (e.w || 1) * TS, eh = (e.h || 1) * TS;
        const grad = (e.dir === 'left') ? c.createLinearGradient(ex + ew, 0, ex, 0) : (e.dir === 'right') ? c.createLinearGradient(ex, 0, ex + ew, 0) : (e.dir === 'down') ? c.createLinearGradient(0, ey, 0, ey + eh) : null;
        if (!grad) continue;
        grad.addColorStop(0, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,0.92)');
        c.fillStyle = grad; c.fillRect(ex, ey, ew, eh);
      }
      if (def.paintBg) def.paintBg(c, this);
    }

    /* ============================================================ Kollision */
    solidAt(px, py) {
      const tx = Math.floor(px / TS), ty = Math.floor(py / TS);
      if (tx < 0 || ty < 0 || tx >= this.mw || ty >= this.mh) return !this.inExit(px, py);
      const ch = this.tiles[ty][tx];
      return !!SOLID[ch];
    }
    inExit(px, py) {
      return (this.def.exits || []).some(e => U.inRect(px, py, { x: e.x * TS, y: e.y * TS, w: (e.w || 1) * TS, h: (e.h || 1) * TS }));
    }
    boxBlocked(x, y) {
      const b = { x: x - 5, y: y - 4, w: 10, h: 5 };
      const pts = [[b.x, b.y], [b.x + b.w - 1, b.y], [b.x, b.y + b.h - 1], [b.x + b.w - 1, b.y + b.h - 1], [x, b.y], [x, b.y + b.h - 1]];
      for (const [px, py] of pts) if (this.solidAt(px, py)) return true;
      for (const o of this.objs) {
        if (!o.footRect || o.hidden) continue;
        if (U.rectHit(b, o.footRect)) return true;
      }
      if (this.extraSolids) for (const r of this.extraSolids) if (U.rectHit(b, r)) return true;
      return false;
    }

    /* ============================================================ Aktualisieren */
    syncObjs() {
      for (const o of this.objs) {
        if (o.sync) { try { o.sync(o); } catch (e) { RH.reportError(e); } }
        o.hidden = o.show ? !o.show() : false;
        if (o.dynFoot) {
          const foot = o.dynFoot(o);
          o.footRect = foot ? { x: o.left + foot[0], y: o.top + foot[1], w: foot[2], h: foot[3] } : null;
        }
      }
      if (this.def.sync) this.def.sync(this);
    }

    update(dt, top) {
      this.t += dt;
      this.titleT += dt;
      this.syncObjs();
      RH.touchUI.update();
      const pl = this.player;
      const canAct = top && !RH.locked() && !this.busyTransition;
      pl.moving = false;
      if (canAct) {
        // Globale Tasten
        if (RH.hit('back')) { RH.openPause(); return; }
        if (RH.hit('inv')) { RH.audio.sfx('select'); RH.openInventory(); return; }
        if (RH.hit('journal')) { RH.audio.sfx('select'); RH.openJournal(0); return; }
        if (RH.hit('hint')) { RH.run(() => RH.openHints()); return; }
        if (RH.hit('torch')) { if (this.def.flashlight === false) RH.toast('Hier brennt Licht genug.'); else RH.toggleTorch(); }
        if (RH.hit('gun')) RH.toggleGun();
        // Bewegung
        let mx = 0, my = 0;
        if (RH.held('left')) mx -= 1;
        if (RH.held('right')) mx += 1;
        if (RH.held('up')) my -= 1;
        if (RH.held('down')) my += 1;
        const tied = this.def.tiedFlag && !RH.S.f[this.def.tiedFlag];
        if (tied && (mx || my)) { if (!this.tiedMsgT || this.tiedMsgT <= 0) { this.tiedMsgT = 3; RH.toast('Deine Hände sind gefesselt.'); } mx = 0; my = 0; }
        if (this.tiedMsgT > 0) this.tiedMsgT -= dt;
        if (mx || my) {
          const len = Math.hypot(mx, my);
          const sp = (RH.held('run') && !RH.S.f.wounded && !RH.S.f.carry ? 105 : 68) * (RH.S.f.gunDrawn ? 0.82 : 1) * (RH.S.f.wounded ? 0.78 : 1) * (RH.S.f.carry ? 0.78 : 1) * dt;
          const vx = mx / len * sp, vy = my / len * sp;
          if (Math.abs(mx) > 0 && (Math.abs(mx) >= Math.abs(my) || !my)) pl.dir = mx < 0 ? 1 : 2;
          if (my && !mx) pl.dir = my < 0 ? 3 : 0;
          if (my && mx) pl.dir = Math.abs(vy) > Math.abs(vx) ? (my < 0 ? 3 : 0) : (mx < 0 ? 1 : 2);
          this.moveBy(vx, vy);
          pl.moving = true;
        }
        // Interaktion
        this.checkApparitions();
        // Zielen mit der Maus: Blick und Lampe folgen dem Zeiger
        const m = RH.input.mouse;
        if (RH.input.lastDevice === 'mouse' && m.x >= 0) {
          const a = Math.atan2(m.y / this.z + this.cam.y - (pl.y - 12), m.x / this.z + this.cam.x - pl.x);
          this.aimTarget = a;
          pl.dir = RH.dirFromAngle(a);
        } else this.aimTarget = null;
        this.findTarget();
        if (RH.hit('act') && this.target) this.interact(this.target);
        else if (RH.hit('act') && RH.S.f.gunDrawn) this.holdFire();
        else if (RH.input.mouse.clicked) this.mouseInteract();
        this.checkExits();
      } else if (!this.cutsceneWalk) {
        this.target = null;
        this.aimTarget = null;
      }
      // Lampe schwenkt weich nach (gedämpfte Feder, leichtes Pendeln beim Gehen)
      {
        const tgt = this.aimTarget !== null && this.aimTarget !== undefined ? this.aimTarget : RH.DIR_ANGLE[pl.dir];
        let d = tgt - this.aim; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
        this.aimV += (d * 70 - this.aimV * 13) * dt;
        this.aim += this.aimV * dt;
        if (this.shotMsgT > 0) this.shotMsgT -= dt;
        if (this.flickerT > 0) this.flickerT -= dt;
      }
      if (RH.horror) RH.horror.update(this, dt, canAct);
      if (RH.critters) RH.critters.update(this, dt, canAct);
      if (this.cutsceneWalk) this.stepCutsceneWalk(dt);
      // Animation
      if (pl.moving) {
        pl.ft += dt;
        if (pl.ft > 0.14) { pl.ft = 0; pl.frame = (pl.frame + 1) % 4; }
        pl.stepT -= dt;
        if (pl.stepT <= 0) {
          pl.stepT = RH.held('run') ? 0.24 : 0.33;
          RH.audio.sfx('step', this.floorSound());
          if (this.floorType() === 'snow') this.prints.push({ x: pl.x + (pl.frame % 2 ? -2 : 2), y: pl.y - 1, t: 0, dir: pl.dir });
          if (RH.S.f.wounded && Math.random() < 0.45) this.prints.push({ x: pl.x + (Math.random() * 6 - 3), y: pl.y - 1 + Math.random() * 2, t: 0, blood: true });
          if (this.prints.length > 120) this.prints.shift();
        }
      } else { pl.frame = 0; pl.ft = 0.1; pl.stepT = 0.05; }
      // Kamera
      this.updateCam(dt);
      // Partikel
      for (const p of this.parts) this.updatePart(p, dt);
      for (const p of this.prints) p.t += dt;
      for (const sp of this.splashes) sp.t += dt;
      this.splashes = this.splashes.filter(sp => sp.t < 0.25);
      // Gewitter
      if (!this.def.underground && this.def.storm !== false) {
        this.flash = Math.max(0, this.flash - dt * 3.2);
        this.flashT -= dt;
        if (this.flashT <= 0) {
          this.flashT = 9 + Math.random() * 16;
          this.flash = 1;
          const d = 0.4 + Math.random() * 1.6;
          setTimeout(() => { if (RH.top() && RH.scenes.indexOf(this) >= 0) RH.audio.sfx('rumble'); }, d * 1000);
        }
      }
      // Rabe
      const r = this.raven;
      r.ft -= dt;
      if (r.ft <= 0) {
        const roll = Math.random();
        r.frame = roll < 0.55 ? 'idle' : roll < 0.9 ? 'look' : 'caw';
        if (r.frame === 'caw' && this.ravenPos() && Math.random() < 0.3 && top) RH.audio.sfx('caw');
        r.ft = 0.8 + Math.random() * 2.2;
        if (Math.random() < 0.2) r.flip = !r.flip;
      }
    }

    moveBy(vx, vy) {
      const pl = this.player;
      if (vx) {
        if (!this.boxBlocked(pl.x + vx, pl.y)) pl.x += vx;
        else if (!vy) { // Ecken umrunden
          for (const n of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
            if (!this.boxBlocked(pl.x + vx, pl.y + n)) { if (!this.boxBlocked(pl.x, pl.y + Math.sign(n) * 0.8)) pl.y += Math.sign(n) * 0.8; break; }
          }
        }
      }
      if (vy) {
        if (!this.boxBlocked(pl.x, pl.y + vy)) pl.y += vy;
        else if (!vx) {
          for (const n of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6]) {
            if (!this.boxBlocked(pl.x + n, pl.y + vy)) { if (!this.boxBlocked(pl.x + Math.sign(n) * 0.8, pl.y)) pl.x += Math.sign(n) * 0.8; break; }
          }
        }
      }
    }

    floorType() {
      const tx = Math.floor(this.player.x / TS), ty = Math.floor((this.player.y - 2) / TS);
      const ch = this.tiles[ty] && this.tiles[ty][tx];
      return this.def.floors[ch] || 'wood';
    }
    floorSound() { return STEP_SND[this.floorType()] || 'wood'; }

    findTarget() {
      const pl = this.player;
      const d = [[0, 1], [-1, 0], [1, 0], [0, -1]][pl.dir];
      const probes = [
        { x: pl.x + d[0] * 11 - 4, y: pl.y - 3 + d[1] * 11 - 4, w: 8, h: 8 },
        { x: pl.x - 5, y: pl.y - 8, w: 10, h: 10 }
      ];
      let best = null, bestD = 1e9;
      for (const o of this.objs) {
        if (!o.act || o.hidden || (o.when && !o.when())) continue;
        for (let k = 0; k < probes.length; k++) {
          if (U.rectHit(probes[k], o.hitRect)) {
            const cx = o.hitRect.x + o.hitRect.w / 2, cy = o.hitRect.y + o.hitRect.h / 2;
            const dd = U.dist(cx, cy, pl.x + d[0] * 10, pl.y + d[1] * 10) + k * 30 + (o.prio ? -20 : 0);
            if (dd < bestD) { bestD = dd; best = o; }
          }
        }
      }
      // Rabe
      const rp = this.ravenPos();
      if (rp && RH.S.f.metCorvus) {
        const rr = { x: rp.x - 9, y: rp.y - 14 - rp.lift, w: 18, h: 22 + rp.lift };
        if (U.rectHit(probes[0], rr) || U.rectHit(probes[1], rr)) {
          const dd = U.dist(rp.x, rp.y, pl.x, pl.y);
          if (dd < bestD) best = { raven: true, hitRect: rr, act: () => RH.openHints() };
        }
      }
      this.target = best;
    }
    interact(o) {
      RH.run(async () => {
        if (o.face) this.player.dir = o.face;
        await o.act(o, this);
      });
    }
    mouseInteract() {
      const m = RH.input.mouse;
      const wx = m.x / this.z + this.cam.x, wy = m.y / this.z + this.cam.y;
      for (const o of this.objs) {
        if (!o.act || o.hidden || (o.when && !o.when())) continue;
        if (U.inRect(wx, wy, o.hitRect) || U.inRect(wx, wy, { x: o.left, y: o.top, w: o.w, h: o.h })) {
          const cx = o.hitRect.x + o.hitRect.w / 2, cy = o.hitRect.y + o.hitRect.h;
          if (U.dist(cx, Math.min(cy, Math.max(o.hitRect.y, this.player.y)), this.player.x, this.player.y) < 44) { this.interact(o); return; }
          RH.toast('Zu weit entfernt.');
          return;
        }
      }
      const rp = this.ravenPos();
      if (rp && RH.S.f.metCorvus && U.dist(wx, wy, rp.x, rp.y - 5 - rp.lift) < 12) { RH.run(() => RH.openHints()); return; }
      if (RH.S.f.gunDrawn) this.holdFire();
    }
    // Erscheinungen: eine Gestalt, die nur im Lichtkegel kurz sichtbar wird
    checkApparitions() {
      const A = this.def.apparitions;
      if (!A || this.appBusy || !RH.torchOn()) return;
      const f = RH.S.f, pl = this.player;
      for (const a of A) {
        const key = 'app_' + a.id;
        if (f[key] || (a.when && !a.when())) continue;
        const ax = a.x * TS, ay = a.y * TS;
        const dx = ax - pl.x, dy = (ay - 14) - (pl.y - 12), dist = Math.hypot(dx, dy);
        if (dist < 40 || dist > 115) continue;
        let da = Math.atan2(dy, dx) - this.aim;
        while (da > Math.PI) da -= Math.PI * 2; while (da < -Math.PI) da += Math.PI * 2;
        if (Math.abs(da) > 0.3) continue;
        this.appBusy = true; f[key] = true;
        this.apparition(a).finally(() => { this.appBusy = false; });
        return;
      }
    }
    apparition(a) {
      return RH.run(async () => {
        const f = RH.S.f, ax = a.x * TS, ay = a.y * TS;
        const spr = { y: ay, draw: (c, X, Y, t) => { if (a.draw) { a.draw(c, Math.round(ax - X), Math.round(ay - Y), t); return; } c.save(); c.translate(Math.round(ax - 8 - X), Math.round(ay - 32 - Y)); RH.ART.figure.draw(c, {}, t); c.restore(); } };
        this.extraSprites = (this.extraSprites || []).concat([spr]);
        const glow = { x: ax, y: ay - 18, r: 46, c: [200, 190, 170], i: 0.55 };
        this.extraLights = (this.extraLights || []).concat([glow]);
        RH.audio.sfx('sting');
        await RH.wait(0.75);
        this.flickerT = 0.9;
        await RH.wait(0.35);
        this.extraSprites = (this.extraSprites || []).filter(e => e !== spr);
        this.extraLights = (this.extraLights || []).filter(e => e !== glow);
        await RH.wait(0.6);
        f.shadowSeen = (f.shadowSeen || 0) + 1;
        if (f.gunDrawn) {
          f.shadowAimed = (f.shadowAimed || 0) + 1;
          await RH.say('»Polizei! Stehen bleiben!« Der Revolver zeigt auf die Stelle, an der eben noch jemand stand. Dein Finger krümmt sich am Abzug –', { who: 'Voss' });
          await RH.say('Niemand. Nur dein eigener Atem, viel zu laut. Du hättest beinahe abgedrückt.');
        } else {
          await RH.say(a.text || 'Für einen Herzschlag steht dort jemand im Lichtkegel. Ein langer Mantel, eine Kapuze, ein halbes Gesicht. Dann flackert die Lampe – und da ist niemand mehr.');
          await RH.say(a.voss || '…Ich habe zu wenig geschlafen.', { who: 'Voss' });
        }
        if (f.shadowSeen === 1 && f.metCorvus) await RH.corvus('Hast du etwas gesehen, Hagen? Hier ist niemand. Nur wir zwei.');
      });
    }
    holdFire() {
      if (this.shotMsgT > 0) return;
      this.shotMsgT = 5;
      RH.audio.sfx('click');
      const L = ['Du zielst in die Dunkelheit. Dein Finger liegt am Abzug – und bleibt dort.', 'Sechs Patronen. Du wirst sie vielleicht noch brauchen.', 'Ein Schuss würde jeden im Haus warnen. Auch ihn.'];
      RH.toast(L[(this.shotN = (this.shotN || 0) + 1) % L.length]);
    }

    checkExits() {
      const pl = this.player;
      let inDeny = false;
      for (const e of (this.def.exits || [])) {
        const r = { x: e.x * TS, y: e.y * TS, w: (e.w || 1) * TS, h: (e.h || 1) * TS };
        const probe = { x: pl.x - 2, y: pl.y - 3, w: 4, h: 3 };
        if (!U.rectHit(probe, r)) continue;
        const want = { up: RH.held('up'), down: RH.held('down'), left: RH.held('left'), right: RH.held('right') }[e.dir];
        if (e.dir && !want && !e.auto) continue;
        if (e.cond && !e.cond()) {
          inDeny = true;
          if (this.denyRect !== e) {
            this.denyRect = e;
            const back = { up: [0, 6], down: [0, -6], left: [6, 0], right: [-6, 0] }[e.dir] || [0, 0];
            RH.run(async () => {
              if (e.deny) await e.deny();
              else { RH.audio.sfx('locked'); await RH.say('Verschlossen.'); }
              for (let i = 0; i < 6; i++) this.moveBy(back[0] / 6, back[1] / 6);
            });
          }
          continue;
        }
        this.go(e.to, e.tx, e.ty, e.tdir);
        return;
      }
      if (!inDeny) this.denyRect = null;
    }

    go(room, tx, ty, tdir, opts) {
      if (this.busyTransition) return;
      this.busyTransition = true;
      return RH.run(async () => {
        if (!(opts && opts.silent)) RH.audio.sfx('door');
        await RH.fade(1, 0.28);
        this.load(room, tx * TS + TS / 2, (ty + 1) * TS - 2, tdir !== undefined ? tdir : this.player.dir);
        RH.saveGame();
        await RH.wait(0.05);
        await RH.fade(0, 0.3);
        this.busyTransition = false;
        if (this.def.onEnter) await this.def.onEnter(this);
      }).finally(() => { this.busyTransition = false; });
    }

    /* ======================================================= Zwischensequenzen */
    walkTo(x, y, speed) {
      return new Promise(res => { this.cutsceneWalk = { x, y, speed: speed || 55, res }; });
    }
    stepCutsceneWalk(dt) {
      const w = this.cutsceneWalk, pl = this.player;
      const dx = w.x - pl.x, dy = w.y - pl.y, d = Math.hypot(dx, dy);
      if (d < 1) { pl.x = w.x; pl.y = w.y; this.cutsceneWalk = null; pl.moving = false; w.res(); return; }
      const s = Math.min(d, w.speed * dt);
      pl.x += dx / d * s; pl.y += dy / d * s;
      pl.dir = Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
      pl.moving = true;
    }
    panTo(x, y, dur) {
      return new Promise(res => {
        const from = { x: this.cam.x, y: this.cam.y };
        const to = this.clampCam(x - this.vw / 2, y - this.vh / 2);
        this.camAnim = { from, to, t: 0, dur: dur || 1, res };
      });
    }
    releaseCam(dur) {
      return new Promise(res => {
        const to = this.camGoal();
        this.camAnim = { from: { x: this.cam.x, y: this.cam.y }, to, t: 0, dur: dur || 0.8, res, release: true };
      });
    }

    /* =============================================================== Kamera */
    clampCam(x, y) {
      const vw = this.vw || W, vh = this.vh || H;
      const tr = (this.def && this.def.camTrim) || [0, 0]; // oben/unten ausgeblendete Weltpixel
      const ph = this.ph - tr[0] - tr[1];
      const cx = this.pw <= vw ? (this.pw - vw) / 2 : U.clamp(x, 0, this.pw - vw);
      const cy = ph <= vh ? tr[0] + (ph - vh) / 2 : U.clamp(y, tr[0], tr[0] + ph - vh);
      return { x: cx, y: cy };
    }
    camGoal() { return this.clampCam(this.player.x - this.vw / 2, this.player.y - 12 - this.vh / 2); }
    snapCam() { const g = this.camGoal(); this.cam.x = g.x; this.cam.y = g.y; }
    updateCam(dt) {
      if (this.camAnim) {
        const a = this.camAnim;
        a.t += dt;
        const k = U.ease(Math.min(1, a.t / a.dur));
        const to = a.release ? this.camGoal() : a.to;
        this.cam.x = U.lerp(a.from.x, to.x, k); this.cam.y = U.lerp(a.from.y, to.y, k);
        if (k >= 1) { const r = a.res; if (!a.release) this.camHold = true; else this.camHold = false; this.camAnim = null; r(); }
        return;
      }
      if (this.camHold) return;
      const g = this.camGoal();
      const k = 1 - Math.pow(0.0005, dt);
      this.cam.x += (g.x - this.cam.x) * k;
      this.cam.y += (g.y - this.cam.y) * k;
      if (Math.abs(g.x - this.cam.x) < 0.3) this.cam.x = g.x;
      if (Math.abs(g.y - this.cam.y) < 0.3) this.cam.y = g.y;
    }

    /* ============================================================= Partikel */
    newPart(init) {
      const w = this.def.weather;
      const cx = this.cam.x, cy = this.cam.y;
      if (w === 'snow') return { k: 'snow', x: cx + Math.random() * (W + 40) - 20, y: cy + (init ? Math.random() * H : -6), vy: 14 + Math.random() * 18, ph: Math.random() * 6, s: Math.random() < 0.2 ? 2 : 1 };
      if (w === 'rain') return { k: 'rain', x: cx + Math.random() * (W + 80) - 20, y: cy + (init ? Math.random() * H : -10 - Math.random() * 30), vy: 260 + Math.random() * 120, len: 5 + Math.random() * 6 };
      if (w === 'fog') return { k: 'fog', x: Math.random() * this.pw, y: Math.random() * this.ph, vx: (Math.random() - 0.5) * 6, r: 20 + Math.random() * 30, ph: Math.random() * 6 };
      return { k: 'dust', x: Math.random() * this.pw, y: Math.random() * this.ph, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, ph: Math.random() * 6 };
    }
    updatePart(p, dt) {
      if (p.k === 'snow') {
        p.y += p.vy * dt; p.x += Math.sin(this.t * 1.3 + p.ph) * 8 * dt - 4 * dt;
        if (p.y > this.cam.y + this.vh + 8 || p.x < this.cam.x - 30 || p.x > this.cam.x + this.vw + 30) Object.assign(p, this.newPart(false));
      } else if (p.k === 'rain') {
        p.y += p.vy * dt; p.x -= p.vy * 0.18 * dt;
        if (p.y > this.cam.y + H + 4) {
          if (Math.random() < 0.35) this.splashes.push({ x: p.x, y: this.cam.y + 20 + Math.random() * (H - 20), t: 0 });
          Object.assign(p, this.newPart(false));
        }
      } else if (p.k === 'fog') {
        p.x += p.vx * dt; if (p.x < -40) p.x = this.pw + 40; if (p.x > this.pw + 40) p.x = -40;
      } else {
        p.x += (p.vx + Math.sin(this.t * 0.7 + p.ph) * 2) * dt; p.y += (p.vy + Math.cos(this.t * 0.5 + p.ph) * 2) * dt;
        if (p.x < 0 || p.x > this.pw || p.y < 0 || p.y > this.ph) Object.assign(p, this.newPart(true));
      }
    }

    /* ================================================================ Rabe */
    ravenPos() {
      const S = RH.S;
      if (true || !S || !S.f.metCorvus || this.hideRaven) return null; // kein Rabe mehr im Haus
      const p = this.def.corvus;
      if (!p) return null;
      const pos = typeof p === 'function' ? p() : p;
      if (!pos) return null;
      return { x: pos.x, y: pos.y, lift: pos.lift || 0 };
    }

    /* =============================================================== Zeichnen */
    lightsList() {
      const L = [];
      const cx = this.cam.x, cy = this.cam.y;
      for (const o of this.objs) {
        if (o.hidden || !o.type.light) continue;
        const ls = o.type.light(o);
        for (const l of ls) L.push(Object.assign({}, l, { x: o.left + l.x, y: o.top + l.y }));
      }
      for (const l of (this.def.lights || [])) {
        if (l.when && !l.when()) continue;
        L.push(Object.assign({}, l, { x: l.x * TS, y: l.y * TS }));
      }
      if (this.extraLights) for (const l of this.extraLights) L.push(l);
      if (this.player.visible) L.push({ x: this.player.x, y: this.player.y - 10, r: this.def.playerLight || 34, c: [235, 225, 200], i: this.def.playerLightI || 0.22 });
      return L.filter(l => l.x + l.r > cx && l.x - l.r < cx + this.vw && l.y + l.r > cy && l.y - l.r < cy + this.vh);
    }

    renderLights(c, ox, oy) {
      const lc = this.light.x;
      const amb0 = this.def.ambient || [40, 36, 60];
      const ks = this.def.outdoor ? 0.95 : 0.88;
      const amb = amb0.map(v => Math.round(v * ks + this.flash * (this.def.outdoor ? 150 : 45)));
      lc.globalCompositeOperation = 'source-over';
      lc.fillStyle = 'rgb(' + amb.join(',') + ')';
      lc.fillRect(0, 0, this.light.width, this.light.height);
      lc.globalCompositeOperation = 'lighter';
      for (const l of this.lightsList()) {
        let i = l.i, r = l.r;
        if (l.flick) { const f = Math.sin(this.t * 11 + l.x) * 0.5 + Math.sin(this.t * 17.3 + l.y) * 0.5; i *= 1 - 0.08 * l.flick * (f + 1) / 2; r *= 1 + 0.03 * l.flick * f; }
        const z = this.z, x = ((l.x - this.cam.x) * z + ox) / 2, y = ((l.y - this.cam.y) * z + oy) / 2, rr = r * z / 2;
        const g = lc.createRadialGradient(x, y, 0, x, y, rr);
        const [R, Gc, B] = l.c;
        g.addColorStop(0, 'rgba(' + R + ',' + Gc + ',' + B + ',' + i + ')');
        g.addColorStop(0.45, 'rgba(' + R + ',' + Gc + ',' + B + ',' + (i * 0.45) + ')');
        g.addColorStop(1, 'rgba(' + R + ',' + Gc + ',' + B + ',0)');
        lc.fillStyle = g;
        lc.fillRect(x - rr, y - rr, rr * 2, rr * 2);
      }
      if (this.def.beams) for (const b of this.def.beams) {
        if (b.when && !b.when()) continue;
        const q = this.beamGeom(b, ox, oy, 2); if (!q) continue;
        const [R, Gc, B] = q.c || [130, 160, 235];
        const g = lc.createLinearGradient(q.x, q.y, q.x + q.sk, q.y + q.len);
        g.addColorStop(0, 'rgba(' + R + ',' + Gc + ',' + B + ',' + q.i + ')'); g.addColorStop(1, 'rgba(' + R + ',' + Gc + ',' + B + ',0)');
        lc.fillStyle = g;
        lc.beginPath(); lc.moveTo(q.x, q.y); lc.lineTo(q.x + q.w, q.y); lc.lineTo(q.x + q.w + q.sk, q.y + q.len); lc.lineTo(q.x + q.sk, q.y + q.len); lc.closePath(); lc.fill();
      }
      if (this.drawLightExtra) this.drawLightExtra(lc, ox, oy);
      if (this.player.visible && this.def.flashlight !== false && RH.torchOn() && !(this.flickerT > 0 && Math.random() < 0.65)) RH.drawTorch(lc, ((this.player.x + Math.cos(this.aim) * 5 - this.cam.x) * this.z + ox) / 2, ((this.player.y - 11 + Math.sin(this.aim) * 3 - this.cam.y) * this.z + oy) / 2, this.aimSway(), this.t, 0.5 * this.z, this.player.moving);
      c.globalCompositeOperation = 'multiply';
      c.drawImage(this.light, 0, 0, this.light.width * 2, this.light.height * 2);
      c.globalCompositeOperation = 'source-over';
    }

    // Lichtstrahl: Werte dürfen Funktionen der Zeit sein (dynamisches Fensterlicht). k = Maßstab (2 = Lichtkarte)
    beamGeom(b, ox, oy, k) {
      const v = n => (typeof b[n] === 'function' ? b[n](this.t) : b[n]), z = this.z || 1;
      const i = v('i') === undefined ? 0.32 : v('i');
      if (i <= 0.003) return null;
      return { x: ((v('x') * TS - this.cam.x) * z + ox) / k, y: ((v('y') * TS - this.cam.y) * z + oy) / k, len: v('len') * TS * z / k, w: v('w') * TS * z / k, sk: (v('skew') || 0) * TS * z / k, i, c: v('c') };
    }
    // sichtbarer Lichtschein (additiv) mit Staubkörnern, für Strahlen mit glow
    renderBeamGlow(c, ox, oy) {
      if (!this.def.beams) return;
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const b of this.def.beams) {
        if (!b.glow || (b.when && !b.when())) continue;
        const q = this.beamGeom(b, ox, oy, 1); if (!q) continue;
        const [R, Gc, B] = q.c || [130, 160, 235], a = b.glow * q.i;
        const g = c.createLinearGradient(q.x, q.y, q.x + q.sk, q.y + q.len);
        g.addColorStop(0, 'rgba(' + R + ',' + Gc + ',' + B + ',' + a + ')'); g.addColorStop(1, 'rgba(' + R + ',' + Gc + ',' + B + ',0)');
        c.fillStyle = g;
        c.beginPath(); c.moveTo(q.x, q.y); c.lineTo(q.x + q.w, q.y); c.lineTo(q.x + q.w + q.sk, q.y + q.len); c.lineTo(q.x + q.sk, q.y + q.len); c.closePath(); c.fill();
        for (let k = 0; k < 10; k++) {
          const u = (U.hash(k, 3, b.x * 7) + this.t * 0.02 * (1 + k % 3)) % 1, s = U.hash(k, 5, b.x * 7);
          const px = q.x + q.sk * u + q.w * s + Math.sin(this.t * 0.7 + k) * 1.5, py = q.y + q.len * u;
          c.globalAlpha = 0.5 * (1 - u) * Math.min(1, q.i * 3); G.rect(c, Math.round(px), Math.round(py), this.z, this.z, 'rgb(' + R + ',' + Gc + ',' + B + ')');
        }
        c.globalAlpha = 1;
      }
      c.restore();
    }

    drawObj(c, o, X, Y) {
      if (o.hidden) return;
      const type = o.type;
      const x = Math.round(o.left - X), y = Math.round(o.top - Y);
      if (x > this.vw + 8 || y > this.vh + 8 || x + o.w < -8 || y + o.h < -8) return;
      if (type.hires) {
        // Grafik in doppelter Auflösung (eigene Koordinaten x2)
        if (type.anim || !this.hi) { c.save(); c.translate(x, y); c.scale(0.5, 0.5); type.draw(c, o, this.t); c.restore(); }
        else {
          const key = type.key ? type.key(o) : o.t;
          const spr = RH.spr('oh_' + key, o.w * 2, o.h * 2 + 8, cc => { cc.translate(0, 4); type.draw(cc, o, 0); });
          c.drawImage(spr, x, y - 2, o.w, o.h + 4);
        }
      } else if (this.hi) {
        // vorhandene Grafik geglättet verdoppeln (Scale2x)
        if (type.anim) {
          let tmp = this.hiTmp;
          if (!tmp) { tmp = this.hiTmp = document.createElement('canvas'); tmp.width = tmp.height = 160; tmp.x = tmp.getContext('2d', { willReadFrequently: true }); tmp.x.imageSmoothingEnabled = false; }
          const tw = o.w + 8, th = o.h + 8;
          if (tw > 160 || th > 160) { c.save(); c.translate(x, y); type.draw(c, o, this.t); c.restore(); }
          else {
            tmp.x.clearRect(0, 0, tw, th); tmp.x.save(); tmp.x.translate(4, 4); type.draw(tmp.x, o, this.t); tmp.x.restore();
            c.drawImage(RH.scale2x(tmp, tw, th), 0, 0, tw * 2, th * 2, x - 4, y - 4, tw, th);
          }
        } else {
          const key = type.key ? type.key(o) : o.t;
          const spr = RH.spr('o_' + key, o.w, o.h + 4, cc => { cc.translate(0, 2); type.draw(cc, o, 0); });
          const s2 = RH.spr('o2_' + key, (o.w) * 2, (o.h + 4) * 2, cc => cc.drawImage(RH.scale2x(spr, o.w, o.h + 4), 0, 0));
          c.drawImage(s2, x, y - 2, o.w, o.h + 4);
        }
      } else if (type.anim) {
        c.save(); c.translate(x, y); type.draw(c, o, this.t); c.restore();
      } else {
        const key = type.key ? type.key(o) : o.t;
        const spr = RH.spr('o_' + key, o.w, o.h + 4, cc => { cc.translate(0, 2); type.draw(cc, o, 0); });
        c.drawImage(spr, x, y - 2);
      }
      if (o.draw2) o.draw2(c, x, y, this.t);
    }

    render(c) {
      const cur = RH.top() === this && !RH.locked() ? 'crosshair' : 'default';
      if (RH.canvas.style.cursor !== cur) RH.canvas.style.cursor = cur;
      const sh = RH.shakeOffset(), z = this.z;
      const X = Math.round(this.cam.x) - Math.round(sh.x / z), Y = Math.round(this.cam.y) - Math.round(sh.y / z);
      G.rect(c, 0, 0, W, H, this.def.outdoor ? P.s0 : P.void);
      c.save();
      if (z !== 1) c.scale(z, z);
      if (this.bgHi) c.drawImage(this.bgHi, -X, -Y, this.pw, this.ph);
      else c.drawImage(this.bg, -X, -Y);
      // Fußspuren im Schnee
      for (const p of this.prints) {
        const a = p.blood ? Math.max(0, 0.85 - p.t / 240) : Math.max(0, 0.45 - p.t / 90);
        if (a <= 0) continue;
        c.globalAlpha = a;
        G.rect(c, Math.round(p.x - X), Math.round(p.y - Y), 2, 1, p.blood ? '#5a1218' : P.n0);
      }
      c.globalAlpha = 1;
      // Ebenen
      for (const o of this.objs) if (o.layer === 'floor') this.drawObj(c, o, X, Y);
      if (this.drawFloorExtra) this.drawFloorExtra(c, X, Y);
      for (const o of this.objs) if (o.layer === 'wall') this.drawObj(c, o, X, Y);
      // sortierte Objekte + Spieler + Rabe
      const list = [];
      for (const o of this.objs) if (o.layer === 'sorted' && !o.hidden) list.push({ y: o.baseY, o });
      const pl = this.player;
      if (pl.visible) list.push({ y: pl.y, player: true });
      const rp = this.ravenPos();
      if (rp) list.push({ y: rp.y + 0.5, raven: rp });
      if (this.extraSprites) for (const e of this.extraSprites) list.push(e);
      if (RH.critters) RH.critters.collect(this, list);
      list.sort((a, b) => a.y - b.y);
      for (const e of list) {
        if (e.o) this.drawObj(c, e.o, X, Y);
        else if (e.player) {
          G.shadow(c, Math.round(pl.x - X), Math.round(pl.y - Y), 5, 2, 0.35);
          const behind = Math.sin(this.aim) < -0.35;
          if (behind) RH.drawHeld(c, pl.x - X, pl.y - Y, this.aim, pl.moving ? pl.frame : 0);
          const pf = RH.playerFrame(pl.dir, pl.moving ? pl.frame : 0);
          if (RH.S.f.carry && !this.hi) c.drawImage(RH.carryFrame(pl.dir, pl.moving ? pl.frame : 0), Math.round(pl.x - 14 - X), Math.round(pl.y - 27 - Y));
          else if (this.hi) c.drawImage(RH.playerFrameHi(pl.dir, pl.moving ? pl.frame : 0), Math.round(pl.x - 8 - X), Math.round(pl.y - 24 - Y), 16, 25);
          else c.drawImage(pf, Math.round(pl.x - 8 - X), Math.round(pl.y - 24 - Y));
          if (!behind) RH.drawHeld(c, pl.x - X, pl.y - Y, this.aim, pl.moving ? pl.frame : 0);
        } else if (e.raven) {
          const r = this.raven;
          const f = RH.ravenFrame(r.frame, r.flip);
          c.drawImage(f, Math.round(e.raven.x - 7 - X), Math.round(e.raven.y - 11 - e.raven.lift - Y));
        } else if (e.draw) e.draw(c, X, Y, this.t);
      }
      for (const o of this.objs) if (o.layer === 'over') this.drawObj(c, o, X, Y);
      if (this.drawOverExtra) this.drawOverExtra(c, X, Y);
      c.restore();
      // Licht (Bildschirmkoordinaten)
      const lx = -(X - Math.round(this.cam.x)) * z, ly = -(Y - Math.round(this.cam.y)) * z;
      this.renderLights(c, lx, ly);
      this.renderBeamGlow(c, lx, ly);
      c.save();
      if (z !== 1) c.scale(z, z);
      // Glanzlichter von Flammen (additiv)
      c.globalCompositeOperation = 'lighter';
      for (const l of this.lightsList()) {
        if (!l.flick || l.i < 0.5) continue;
        c.globalAlpha = 0.12;
        G.circle(c, Math.round(l.x - X), Math.round(l.y - Y), 3, '#ffb060');
      }
      c.globalAlpha = 1;
      c.globalCompositeOperation = 'source-over';
      if (RH.critters) RH.critters.moths(c, this, X, Y);
      // Partikel
      for (const p of this.parts) {
        const x = Math.round(p.x - X), y = Math.round(p.y - Y);
        if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
        if (p.k === 'snow') { G.rect(c, x, y, p.s, p.s, P.n3); }
        else if (p.k === 'rain') { c.globalAlpha = 0.45; G.line(c, x, y, x - Math.round(p.len * 0.18), y + Math.round(p.len), '#9aa4c0'); c.globalAlpha = 1; }
        else if (p.k === 'fog') { c.globalAlpha = 0.03 + 0.015 * Math.sin(this.t * 0.4 + p.ph); G.ellipse(c, x, y, p.r, p.r * 0.4, P.s4); c.globalAlpha = 1; }
        else { c.globalAlpha = 0.25 + 0.25 * Math.sin(this.t * 1.5 + p.ph); G.px(c, x, y, P.p4); c.globalAlpha = 1; }
      }
      for (const sp of this.splashes) { const x = Math.round(sp.x - X), y = Math.round(sp.y - Y), r = 1 + Math.round(sp.t * 10); c.globalAlpha = 0.5 * (1 - sp.t / 0.25); G.px(c, x - r, y, '#b8c0d8'); G.px(c, x + r, y, '#b8c0d8'); G.px(c, x, y - 1, '#b8c0d8'); c.globalAlpha = 1; }
      c.restore();
      RH.postFX(c, this.t, this.flash);
      // Vignette
      c.drawImage(RH.vignette(), 0, 0);
      if (RH.horror) RH.horror.render(c, this);
      if (this.overlay) this.overlay(c);
      // Interaktionshinweis
      if (this.target && !RH.locked() && RH.top() === this) {
        const o = this.target;
        const tx = Math.round((o.hitRect.x + o.hitRect.w / 2 - X) * z);
        const ty = Math.round(((o.raven ? o.hitRect.y - 4 : Math.max(o.top - 4, o.hitRect.y - 2)) - Y) * z);
        const bob = Math.round(Math.sin(this.t * 5) * 1.5);
        const lab = RH.input.touch ? '!' : 'E';
        UI_keycapAt(c, U.clamp(tx - 5, 2, W - 12), U.clamp(ty - 11 + bob, 2, H - 14), lab);
      }
      this.renderHud(c);
    }

    aimSway() {
      const t = this.t, mv = this.player.moving;
      return this.aim + Math.sin(t * 1.3) * 0.025 + Math.sin(t * 3.7) * 0.012 + (mv ? Math.sin(t * 9.5) * 0.05 : 0);
    }
    renderHud(c) {
      const S = RH.S;
      if (!S || this.noHud || RH.top() !== this) return;
      // Raumname
      if (this.titleT < 3) {
        const a = Math.min(1, this.titleT * 3, (3 - this.titleT) * 2);
        c.globalAlpha = a;
        const name = this.def.name;
        const w = F.measure(name) + 24;
        RH.ui.panel(c, W / 2 - w / 2, 8, w, 17);
        F.draw(c, name, W / 2, 12, P.y3, { align: 'center' });
        c.globalAlpha = 1;
      }
      // Siegelanzeige
      const n = RH.ARTS.filter(a => S.inv.includes('siegel_' + a)).length;
      if (n > 0 || S.f.readLetter) {
        for (let i = 0; i < 7; i++) {
          const has = S.inv.includes('siegel_' + RH.ARTS[i]);
          G.circle(c, W - 60 + i * 8, 10, 3, has ? P.y2 : P.k2);
          G.ring(c, W - 60 + i * 8, 10, 3, has ? P.y4 : P.s2);
        }
      }
      if (S.time < 240 && S.f.tutorialShown && !RH.input.touch) {
        c.globalAlpha = Math.min(0.75, (240 - S.time) / 20);
        F.draw(c, this.def.hub ? '[E] untersuchen, reden  [J] Journal  [H] Was steht an?  [Esc] Menü' : '[E] untersuchen  [I] Inventar  [J] Journal  [H] Hinweis  [Esc] Menü', 6, H - 23, P.p2, { shadow: P.k0 });
        F.draw(c, this.def.hub ? '[R] Revolver  Maus: Dinge und Personen anklicken' : '[L] Lampe an/aus  [R] Revolver  Maus: Lampe ausrichten', 6, H - 12, P.p2, { shadow: P.k0 });
        c.globalAlpha = 1;
      }
    }
  }
  function UI_keycapAt(c, x, y, lab) { RH.ui.keycap(c, x, y, lab, P.p3); }
  World.prototype.isPlayScene = true;
  RH.World = World;

  // Vignette (einmalig berechnet)
  RH.vignette = function () {
    return RH.spr('vignette', W, H, c => {
      const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, W * 0.62);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.75)');
      c.fillStyle = g; c.fillRect(0, 0, W, H);
    });
  };
})();

/* ---------- Taschenlampe, Farbgebung und Filmkorn (für Welt und Turm) ---------- */
(function () {
  const RH = window.RH, W = RH.W, H = RH.H, U = RH.U;
  // lc: Lichtpuffer in halber Auflösung; x, y in Pufferkoordinaten
  RH.DIR_ANGLE = [Math.PI / 2, Math.PI, 0, -Math.PI / 2];
  RH.dirFromAngle = a => { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) >= Math.abs(s) ? (c < 0 ? 1 : 2) : (s < 0 ? 3 : 0); };
  // Taschenlampe: weicher, mehrschichtiger Lichtkegel mit hellem Fleck und Streulicht
  // lc: Lichtpuffer in halber Auflösung; ang: Winkel in Bogenmaß
  RH.drawTorch = function (lc, x, y, ang, t, scale, moving) {
    const sc = scale || 1;
    const breathe = 0.97 + 0.03 * Math.sin(t * 2.1) + 0.015 * Math.sin(t * 5.3);
    const len = 160 * sc * breathe;
    // gelegentliches Flackern der Batterie
    const ph = Math.sin(t * 0.55) + Math.sin(t * 0.31);
    const fl = ph > 1.92 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 37)) : 1;
    lc.save();
    lc.globalCompositeOperation = 'lighter';
    const cone = (half, a, l) => {
      const g = lc.createRadialGradient(x, y, 1, x, y, l);
      g.addColorStop(0, 'rgba(255,242,210,' + (a * fl) + ')');
      g.addColorStop(0.45, 'rgba(240,226,192,' + (a * 0.65 * fl) + ')');
      g.addColorStop(1, 'rgba(220,205,170,0)');
      lc.fillStyle = g;
      lc.beginPath(); lc.moveTo(x, y); lc.arc(x, y, l, ang - half, ang + half); lc.closePath(); lc.fill();
    };
    cone(0.66, 0.16, len * 0.85);   // weicher Rand
    cone(0.5, 0.32, len);           // Hauptkegel
    cone(0.3, 0.42, len * 1.05);    // Kern
    // heller Fleck, wo der Strahl auftrifft
    const hx = x + Math.cos(ang) * len * 0.42, hy = y + Math.sin(ang) * len * 0.42, hr = len * 0.26;
    const g2 = lc.createRadialGradient(hx, hy, 0, hx, hy, hr);
    g2.addColorStop(0, 'rgba(255,248,225,' + (0.42 * fl) + ')'); g2.addColorStop(1, 'rgba(255,248,225,0)');
    lc.fillStyle = g2; lc.fillRect(hx - hr, hy - hr, hr * 2, hr * 2);
    // Streulicht um die Lampe
    const g3 = lc.createRadialGradient(x, y, 0, x, y, 16 * sc);
    g3.addColorStop(0, 'rgba(255,240,210,' + (0.35 * fl) + ')'); g3.addColorStop(1, 'rgba(255,240,210,0)');
    lc.fillStyle = g3; lc.fillRect(x - 16 * sc, y - 16 * sc, 32 * sc, 32 * sc);
    lc.restore();
  };
  // Lampe und Revolver in den Händen (Bildschirmkoordinaten, x/y = Füße)
  RH.drawHeld = function (c, x, y, ang, frame) {
    const S = RH.S; if (!S) return;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const hx = x + ca * 4, hy = y - 11 + sa * 2 + (frame % 2);
    if (RH.has('taschenlampe') && !(RH.world && RH.world.def && RH.world.def.flashlight === false)) {
      for (let i = 0; i < 4; i++) RH.G.px(c, Math.round(hx + ca * i), Math.round(hy + sa * i * 0.7), i === 3 ? (RH.torchOn() ? '#fff4c8' : '#6a6a6a') : '#4a4a52');
    }
    if (S.f.gunDrawn) {
      const gx = hx - sa * 3, gy = hy + ca * 2 + 1;
      for (let i = 0; i < 5; i++) RH.G.px(c, Math.round(gx + ca * i), Math.round(gy + sa * i * 0.7), i < 2 ? '#2a2a30' : '#5a5a66');
      RH.G.px(c, Math.round(gx - sa), Math.round(gy + ca + 1), '#2a2a30');
    }
  };
  const grains = [];
  function grain(i) {
    if (!grains[i]) {
      const c = U.makeCanvas(W, H), x = c.x, img = x.createImageData(W, H);
      for (let k = 0; k < img.data.length; k += 4) {
        const r = Math.random();
        if (r < 0.06) { const v = Math.random() < 0.5 ? 0 : 255; img.data[k] = img.data[k + 1] = img.data[k + 2] = v; img.data[k + 3] = 60; }
      }
      x.putImageData(img, 0, 0);
      grains[i] = c;
    }
    return grains[i];
  }
  // Entsättigung, kalt-grünliche Tönung, Blitz, Filmkorn
  RH.postFX = function (c, t, flash) {
    c.save();
    c.globalCompositeOperation = 'saturation';
    c.globalAlpha = 0.42; c.fillStyle = '#808080'; c.fillRect(0, 0, W, H);
    c.globalCompositeOperation = 'multiply';
    c.globalAlpha = 1; c.fillStyle = '#d6dcc8'; c.fillRect(0, 0, W, H);
    if (flash > 0.01) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = flash * 0.22; c.fillStyle = '#c8d0ff'; c.fillRect(0, 0, W, H); }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 0.32;
    c.drawImage(grain(Math.floor(t * 12) % 4), 0, 0);
    c.restore();
  };
})();
