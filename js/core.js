/* =========================================================================
   RABENHORST – Kern: Namensraum, Hilfsfunktionen, Canvas, Eingabe, Spielschleife
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH = window.RH || {};
  RH.W = 400;          // interne Auflösung (Pixel)
  RH.H = 225;
  RH.TS = 16;          // Kachelgröße
  RH.DEBUG = /[?&]debug/.test(location.search);

  /* ---------------------------------------------------------------- Utils */
  const U = RH.U = {};
  U.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  U.lerp = (a, b, t) => a + (b - a) * t;
  U.ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  U.easeOut = t => 1 - Math.pow(1 - t, 3);
  U.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
  U.hash = (x, y, s) => {
    let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul((s || 0) | 0, 982451653)) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h = h ^ (h >>> 16);
    return (h >>> 0) / 4294967296;
  };
  U.rng = seed => {
    let s = (seed >>> 0) || 0x9e3779b9;
    return () => {
      s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  };
  U.rectHit = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  U.inRect = (px, py, r) => px >= r.x && py >= r.y && px < r.x + r.w && py < r.y + r.h;
  U.makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0);
    const x = c.getContext('2d');
    x.imageSmoothingEnabled = false;
    c.x = x;
    return c;
  };
  // Normalisiert Eingaben für Rätselantworten
  U.norm = s => String(s).toUpperCase()
    .replace(/Ä/g, 'AE').replace(/Ö/g, 'OE').replace(/Ü/g, 'UE').replace(/ß/g, 'SS')
    .replace(/[^A-Z0-9]/g, '');
  U.fmtTime = sec => {
    sec = Math.floor(sec);
    const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  };
  U.shuffle = (arr, rnd) => {
    rnd = rnd || Math.random;
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  };

  /* --------------------------------------------------------------- Canvas */
  RH.canvas = document.getElementById('screen');
  RH.ctx = RH.canvas.getContext('2d');
  RH.buf = U.makeCanvas(RH.W, RH.H);
  RH.bctx = RH.buf.x;
  RH.scale = 1;
  RH.settings = { music: 0.55, sfx: 0.8, textSpeed: 2, shake: true, fill: false, shock: true };
  try {
    const st = JSON.parse(localStorage.getItem('rabenhorst_settings') || 'null');
    if (st) Object.assign(RH.settings, st);
  } catch (e) { /* ignore */ }
  RH.saveSettings = () => { try { localStorage.setItem('rabenhorst_settings', JSON.stringify(RH.settings)); } catch (e) {} };

  RH.resize = function () {
    const dpr = window.devicePixelRatio || 1;
    const aw = window.innerWidth * dpr, ah = window.innerHeight * dpr;
    let s = Math.min(aw / RH.W, ah / RH.H);
    if (!RH.settings.fill && s >= 1) s = Math.floor(s);
    RH.scale = s;
    RH.canvas.width = Math.round(RH.W * s);
    RH.canvas.height = Math.round(RH.H * s);
    RH.canvas.style.width = (RH.canvas.width / dpr) + 'px';
    RH.canvas.style.height = (RH.canvas.height / dpr) + 'px';
    RH.ctx.imageSmoothingEnabled = false;
  };
  window.addEventListener('resize', RH.resize);
  RH.resize();

  RH.toggleFullscreen = function () {
    const d = document;
    if (!d.fullscreenElement) {
      const el = d.documentElement;
      (el.requestFullscreen || el.webkitRequestFullscreen || function () {}).call(el);
    } else {
      (d.exitFullscreen || d.webkitExitFullscreen || function () {}).call(d);
    }
  };

  /* ---------------------------------------------------------------- Input */
  const I = RH.input = {
    down: {}, pressed: {}, typed: [],
    mouse: { x: -1, y: -1, down: false, clicked: false, rclicked: false, wheel: 0, moved: false },
    textMode: false, touch: false, lastDevice: 'kb'
  };
  const BIND = RH.BIND = {
    up: ['ArrowUp', 'KeyW'],
    down: ['ArrowDown', 'KeyS'],
    left: ['ArrowLeft', 'KeyA'],
    right: ['ArrowRight', 'KeyD'],
    act: ['KeyE', 'Space', 'Enter', 'NumpadEnter'],
    back: ['Escape'],
    inv: ['KeyI', 'Tab'],
    journal: ['KeyJ'],
    hint: ['KeyH'],
    full: ['KeyF'],
    run: ['ShiftLeft', 'ShiftRight'],
    torch: ['KeyL'],
    gun: ['KeyR']
  };
  RH.held = a => BIND[a].some(k => I.down[k]) || !!(I.virt && I.virt[a]);
  RH.hit = a => BIND[a].some(k => I.pressed[k]) || !!(I.virtPressed && I.virtPressed[a]);
  RH.consume = a => { BIND[a].forEach(k => { I.pressed[k] = false; }); if (I.virtPressed) I.virtPressed[a] = false; };
  RH.anyKey = () => Object.keys(I.pressed).some(k => I.pressed[k]) || I.mouse.clicked;

  const NOSCROLL = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab', 'Backspace', 'Slash', 'Quote'];
  window.addEventListener('keydown', e => {
    if (NOSCROLL.includes(e.code) || (I.textMode && e.key && e.key.length === 1)) e.preventDefault();
    if (e.ctrlKey || e.metaKey) return;
    if (!e.repeat) { I.down[e.code] = true; I.pressed[e.code] = true; }
    I.typed.push({ key: e.key, code: e.code, repeat: e.repeat });
    I.lastDevice = 'kb';
    if (RH.audio) RH.audio.unlock();
  });
  window.addEventListener('keyup', e => { I.down[e.code] = false; });
  window.addEventListener('blur', () => { I.down = {}; });

  function toBuf(cx, cy) {
    const r = RH.canvas.getBoundingClientRect();
    return { x: (cx - r.left) / r.width * RH.W, y: (cy - r.top) / r.height * RH.H };
  }
  RH.canvas.addEventListener('mousemove', e => {
    const p = toBuf(e.clientX, e.clientY);
    I.mouse.x = p.x; I.mouse.y = p.y; I.mouse.moved = true; I.lastDevice = 'mouse';
  });
  RH.canvas.addEventListener('mousedown', e => {
    const p = toBuf(e.clientX, e.clientY);
    I.mouse.x = p.x; I.mouse.y = p.y;
    if (e.button === 0) { I.mouse.down = true; I.mouse.clicked = true; }
    if (e.button === 2) I.mouse.rclicked = true;
    I.lastDevice = 'mouse';
    RH.canvas.focus();
    if (RH.audio) RH.audio.unlock();
  });
  window.addEventListener('mouseup', () => { I.mouse.down = false; });
  RH.canvas.addEventListener('contextmenu', e => e.preventDefault());
  RH.canvas.addEventListener('wheel', e => { I.mouse.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });

  // Touch: Tippen = Klick; virtuelles Steuerkreuz wird von der Weltszene gezeichnet
  I.virt = {}; I.virtPressed = {}; I.touches = [];
  function handleTouches(e, type) {
    e.preventDefault();
    I.touch = true; I.lastDevice = 'touch';
    if (RH.audio) RH.audio.unlock();
    I.touches = [];
    for (const t of e.touches) { const p = toBuf(t.clientX, t.clientY); I.touches.push({ id: t.identifier, x: p.x, y: p.y }); }
    if (type === 'start') {
      const t = e.changedTouches[0];
      const p = toBuf(t.clientX, t.clientY);
      I.mouse.x = p.x; I.mouse.y = p.y;
      if (!(RH.touchUI && RH.touchUI.claims(p.x, p.y))) { I.mouse.clicked = true; }
      I.mouse.down = true;
    }
    if (type === 'end' && e.touches.length === 0) I.mouse.down = false;
  }
  RH.canvas.addEventListener('touchstart', e => handleTouches(e, 'start'), { passive: false });
  RH.canvas.addEventListener('touchmove', e => handleTouches(e, 'move'), { passive: false });
  RH.canvas.addEventListener('touchend', e => handleTouches(e, 'end'), { passive: false });
  RH.canvas.addEventListener('touchcancel', e => handleTouches(e, 'end'), { passive: false });

  /* ------------------------------------------------------- Szenenverwaltung */
  RH.scenes = [];
  RH.timers = [];
  RH.time = 0;
  RH.lockCount = 0;
  RH.push = s => { RH.scenes.push(s); if (s.enter) s.enter(); return s; };
  RH.pop = s => {
    const i = s ? RH.scenes.lastIndexOf(s) : RH.scenes.length - 1;
    if (i < 0) return;
    const x = RH.scenes.splice(i, 1)[0];
    if (x.exit) x.exit();
  };
  RH.top = () => RH.scenes[RH.scenes.length - 1];
  RH.findScene = cls => RH.scenes.find(s => s instanceof cls);

  RH.wait = sec => new Promise(res => RH.timers.push({ t: sec, res }));
  RH.locked = () => RH.lockCount > 0;
  // Führt eine asynchrone Sequenz aus und sperrt dabei die Spielersteuerung
  RH.run = async fn => {
    RH.lockCount++;
    try { return await fn(); }
    catch (e) { RH.reportError(e); }
    finally { RH.lockCount = Math.max(0, RH.lockCount - 1); }
  };

  /* ------------------------------------------------- Überblendung / Wackeln */
  RH.fadeA = 0;
  RH.fadeColor = '#000';
  RH.fadeAnim = null;
  RH.fade = (to, dur, color) => new Promise(res => {
    if (color) RH.fadeColor = color;
    if (RH.fadeAnim && RH.fadeAnim.res) RH.fadeAnim.res();
    RH.fadeAnim = { from: RH.fadeA, to, t: 0, dur: dur === undefined ? 0.45 : dur, res };
    if (RH.fadeAnim.dur <= 0) { RH.fadeA = to; RH.fadeAnim = null; res(); }
  });
  RH.shakeT = 0; RH.shakeMag = 0;
  RH.shake = (mag, dur) => { if (!RH.settings.shake) return; RH.shakeMag = mag; RH.shakeT = dur; };
  RH.shakeOffset = () => {
    if (RH.shakeT <= 0) return { x: 0, y: 0 };
    const m = RH.shakeMag * Math.min(1, RH.shakeT * 3);
    return { x: Math.round((Math.random() * 2 - 1) * m), y: Math.round((Math.random() * 2 - 1) * m) };
  };

  /* ------------------------------------------------------------ Fehler */
  RH.reportError = function (e) {
    console.error(e);
    const el = document.getElementById('err');
    if (el && RH.DEBUG) { el.style.display = 'block'; el.style.pointerEvents = 'none'; el.textContent += (e && e.stack ? e.stack : String(e)) + '\n'; }
  };
  window.addEventListener('error', ev => RH.reportError(ev.error || ev.message));
  window.addEventListener('unhandledrejection', ev => RH.reportError(ev.reason));

  /* --------------------------------------------------------- Spielschleife */
  const STEP = 1 / 60;
  let acc = 0, last = performance.now();
  RH.frameCount = 0;

  function update(dt) {
    RH.time += dt;
    const top = RH.top();
    // Timer
    if (!(top && top.pauseTimers)) {
      for (let i = RH.timers.length - 1; i >= 0; i--) {
        const tm = RH.timers[i];
        tm.t -= dt;
        if (tm.t <= 0) { RH.timers.splice(i, 1); tm.res(); }
      }
    }
    if (!I.textMode && RH.hit('full')) RH.toggleFullscreen();
    // Szenen
    const list = RH.scenes.slice();
    for (const s of list) {
      if (RH.scenes.indexOf(s) < 0) continue;
      try { if (s.update) s.update(dt, s === top); } catch (e) { RH.reportError(e); }
    }
    // Überblendung
    if (RH.fadeAnim) {
      const f = RH.fadeAnim;
      f.t += dt;
      const k = Math.min(1, f.t / f.dur);
      RH.fadeA = U.lerp(f.from, f.to, k);
      if (k >= 1) { RH.fadeAnim = null; f.res(); }
    }
    if (RH.shakeT > 0) RH.shakeT -= dt;
    if (RH.ui && RH.ui.updateToasts) RH.ui.updateToasts(dt);
    if (RH.S && RH.S.playing) RH.S.time += dt;
  }

  function clearInput() {
    for (const k in I.pressed) I.pressed[k] = false;
    I.typed.length = 0;
    I.mouse.clicked = false; I.mouse.rclicked = false; I.mouse.wheel = 0; I.mouse.moved = false;
    for (const k in I.virtPressed) I.virtPressed[k] = false;
  }

  function render() {
    const c = RH.bctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = 1;
    c.globalCompositeOperation = 'source-over';
    c.fillStyle = '#07060a';
    c.fillRect(0, 0, RH.W, RH.H);
    let start = RH.scenes.length - 1;
    while (start > 0 && RH.scenes[start].transparent) start--;
    for (let i = Math.max(0, start); i < RH.scenes.length; i++) {
      try { RH.scenes[i].render(c); } catch (e) { RH.reportError(e); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
    if (RH.ui && RH.ui.renderToasts) RH.ui.renderToasts(c);
    if (RH.touchUI && RH.input.touch) RH.touchUI.render(c);
    if (RH.fadeA > 0.001) {
      c.globalAlpha = Math.min(1, RH.fadeA);
      c.fillStyle = RH.fadeColor;
      c.fillRect(0, 0, RH.W, RH.H);
      c.globalAlpha = 1;
    }
    RH.ctx.imageSmoothingEnabled = false;
    RH.ctx.drawImage(RH.buf, 0, 0, RH.canvas.width, RH.canvas.height);
  }

  function frame(now) {
    let dt = (now - last) / 1000;
    last = now;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    let steps = 0;
    while (acc >= STEP && steps < 5) {
      update(STEP);
      clearInput();
      acc -= STEP; steps++;
    }
    if (steps >= 5) acc = 0;
    render();
    RH.frameCount++;
    requestAnimationFrame(frame);
  }
  RH.startLoop = () => { last = performance.now(); requestAnimationFrame(frame); };
  // Für automatisierte Tests: Schritte ohne rAF ausführen
  RH.stepFrames = n => { for (let i = 0; i < n; i++) { update(STEP); clearInput(); } render(); };
})();
