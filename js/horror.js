/* =========================================================================
   RABENHORST – Horror-Ebene: Flüstern aus den Rohren, Schritte hinter dir,
   Atmen in der Dunkelheit, Spieluhr, Blutschrift, die drei Jungen von 1871,
   kurze Schockbilder. Alles bleibt mehrdeutig: Spuk oder Wahn?
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const f = () => RH.S.f;
  const shockOn = () => RH.settings.shock !== false;

  const WHISPERS = [
    '»…Hagen…«', '»…zwei Kanister…«', '»…du hast es getragen…«', '»…sie hat sehr lange geklopft…«',
    '»…eins… zwei… drei…«', '»…es ist so kalt hier unten…«', '»…mach das Licht aus, Hagen…«', '»…wir haben auf dich gewartet…«'
  ];

  const HR = RH.horror = {
    room: null, t: 0, whisperT: 0, darkT: 0, steps: null, face: 0, faceCool: 40, whisperIdx: 0,
    onEnter(w) {
      this.room = w.id;
      if (w.def.hub) return; this.t = 0; this.darkT = 0; this.steps = null;
      this.whisperT = 35 + Math.random() * 45;
      this.roomWhispered = false; this.roomBreathed = false;
      const F_ = f();
      // zufällig zuschlagende Tür hinter dir (höchstens dreimal)
      if (F_.clockSolved && !w.def.outdoor && (F_.h_slams || 0) < 3 && Math.random() < 0.18 && w.id !== 'keller') {
        F_.h_slams = (F_.h_slams || 0) + 1;
        setTimeout(() => { if (RH.world === w && w.id === this.room && RH.S.playing) { RH.audio.sfx('creak'); setTimeout(() => { RH.audio.sfx('slam'); if (shockOn()) RH.shake(2, 0.3); }, 700); } }, 2500 + Math.random() * 3000);
      }
    },
    update(w, dt, canAct) {
      const S = RH.S, F_ = f();
      if (!S || !S.playing || w.noHud || w.def.hub) return;
      this.t += dt;
      if (this.face > 0) this.face -= dt;
      if (this.faceCool > 0) this.faceCool -= dt;
      if (!canAct) return;
      // Flüstern in Räumen mit Sprachrohren
      const hasTube = w.objs.some(o => o.t === 'speaktube');
      if (hasTube && F_.metCorvus && !this.roomWhispered) {
        this.whisperT -= dt;
        if (this.whisperT <= 0) {
          this.roomWhispered = true;
          RH.audio.sfx('whisper');
          RH.toast(WHISPERS[(this.whisperIdx++ + (F_.h_w || 0)) % WHISPERS.length]);
          F_.h_w = (F_.h_w || 0) + 1;
        }
      }
      // Atmen, wenn die Lampe zu lange aus ist
      if (!RH.torchOn() && !w.def.outdoor && (F_.h_breath || 0) < 4) {
        this.darkT += dt;
        if (this.darkT > 6 && !this.roomBreathed) {
          this.roomBreathed = true; F_.h_breath = (F_.h_breath || 0) + 1;
          RH.audio.sfx('breath');
          setTimeout(() => RH.toast('Ganz nah, direkt hinter dir: jemand atmet.'), 900);
        }
      } else this.darkT = 0;
      // Schritte hinter dir in der Galerie
      if (w.id === 'galerie' && F_.towerGalerie && !F_.h_steps) {
        const pl = w.player;
        if (!this.steps) this.steps = { walk: 0, n: 0, t: 0, done: false };
        const st = this.steps;
        if (pl.moving) {
          st.walk += dt; st.t -= dt;
          if (st.walk > 1.5 && st.t <= 0 && st.n < 7) { st.t = 0.36; st.n++; RH.audio.sfx('step', 'wood'); }
        } else if (st.n >= 4 && !st.done) {
          st.done = true; F_.h_steps = true;
          RH.run(async () => {
            await RH.wait(0.4);
            await RH.say('Du bleibst stehen. Die Schritte hinter dir bleiben auch stehen.');
            await RH.wait(0.6);
            RH.audio.sfx('sting');
            await RH.say('Du drehst dich um. Der Flur ist leer. Im Staub, direkt hinter deinen Spuren: kleinere Fußabdrücke. Nackte Füße.');
          });
        }
      }
      // Schockbild: Claras Gesicht für einen Wimpernschlag, wenn die Lampe flackert
      if (shockOn() && this.faceCool <= 0 && (F_.h_face || 0) < 3 && RH.sealCount() >= 3 && (w.flickerT > 0 || w.flash > 0.8) && Math.random() < 0.5) {
        this.face = 0.09; this.faceCool = 120; F_.h_face = (F_.h_face || 0) + 1;
        RH.audio.sfx('sting');
      }
    },
    render(c, w) {
      if (this.face > 0) {
        c.save();
        c.globalAlpha = 0.75;
        G.rect(c, 0, 0, W, H, '#000');
        c.globalAlpha = 0.92;
        c.imageSmoothingEnabled = false;
        const jx = Math.round(Math.random() * 4 - 2), jy = Math.round(Math.random() * 4 - 2);
        c.drawImage(faceCanvas(), W / 2 - 80 + jx, 6 + jy, 160, 192);
        c.globalAlpha = 0.25;
        for (let y = 0; y < H; y += 3) G.hl(c, 0, y, W, '#000');
        c.restore();
      }
    }
  };

  // Claras Gesicht als Pixelvorlage (wird für das Schockbild stark vergrößert)
  let fc = null;
  function faceCanvas() {
    if (fc) return fc;
    fc = U.makeCanvas(20, 24); const c = fc.x;
    G.rect(c, 0, 0, 20, 24, '#0a080c');
    // Kapuze
    for (let y = 0; y < 24; y++) { const w = Math.min(10, 4 + y); G.rect(c, 10 - w, y, w * 2, 1, '#18161e'); }
    // Gesicht: links bleich, rechts vernarbt
    for (let y = 4; y < 21; y++) {
      const half = Math.round(5 * Math.sqrt(Math.max(0, 1 - ((y - 12) / 9) ** 2))) + 1;
      for (let x = 10 - half; x < 10 + half; x++) {
        const scar = x >= 10 || (x === 9 && y % 3 === 0);
        const n = U.hash(x, y, 7);
        G.px(c, x, y, scar ? (n < 0.3 ? '#6a3430' : n < 0.7 ? '#8a5244' : '#a8685a') : (n < 0.15 ? '#bcab98' : '#d8c6b2'));
      }
    }
    // Augen: links eine leere Höhle, rechts trüb und blutunterlaufen
    G.rect(c, 6, 9, 3, 2, '#120606'); G.px(c, 7, 9, '#2a1010');
    G.rect(c, 11, 9, 3, 3, '#4a0c0e'); G.px(c, 12, 10, '#d8d4c4'); G.vl(c, 13, 12, 5, '#6a0e12'); G.px(c, 13, 17, '#8a1418');
    // Nase
    G.px(c, 9, 13, '#9a8676'); G.px(c, 10, 13, '#5a2c28');
    // vernähter Mund
    G.hl(c, 6, 16, 8, '#3a1212');
    for (const x of [6, 8, 10, 12]) { G.px(c, x, 15, '#140606'); G.px(c, x + 1, 17, '#140606'); }
    return fc;
  }

  // Die drei Jungen von 1871 (für die Erscheinung im Innenhof)
  RH.drawBoys = function (c, x, y, t) {
    const boy = (bx, h, k) => {
      const sway = Math.round(Math.sin(t * 1.1 + k) * 0.5);
      c.globalAlpha = 0.85;
      G.rect(c, bx - 3 + sway, y - h, 6, h - 4, '#2a2e3a');
      G.rect(c, bx - 2 + sway, y - h - 5, 5, 5, '#c8ccd0');
      G.px(c, bx - 1 + sway, y - h - 3, '#000'); G.px(c, bx + 1 + sway, y - h - 3, '#000');
      G.rect(c, bx - 2, y - 4, 2, 4, '#b8bcc0'); G.rect(c, bx + 1, y - 4, 2, 4, '#b8bcc0');
      c.globalAlpha = 1;
    };
    boy(x - 10, 16, 0); boy(x, 18, 1.7); boy(x + 9, 13, 3.1);
  };
})();
