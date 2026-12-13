/* =========================================================================
   RABENHORST – Benutzeroberfläche: Dialoge, Auswahl, Dokumente, Toasts,
   Inventar, Journal, Hinweise (die Stimme), Pausemenü, Einstellungen, Touch
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font;
  const W = RH.W, H = RH.H;
  const UI = RH.ui = {};

  /* ------------------------------------------------------ Grundbausteine */
  UI.panel = function (c, x, y, w, h, style) {
    x = Math.round(x); y = Math.round(y);
    if (style === 'parch') {
      G.rect(c, x, y, w, h, P.w1);
      G.rect(c, x + 1, y + 1, w - 2, h - 2, P.p3);
      G.noise(c, x + 2, y + 2, w - 4, h - 4, [P.p2, P.p4], 0.06, 17);
      G.frame(c, x + 3, y + 3, w - 6, h - 6, P.p1);
      [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]].forEach(([a, b]) => G.px(c, a, b, P.w2));
      return;
    }
    c.globalAlpha = 0.93;
    G.rect(c, x, y, w, h, P.k1);
    c.globalAlpha = 1;
    G.frame(c, x, y, w, h, P.k0);
    G.frame(c, x + 1, y + 1, w - 2, h - 2, P.y1);
    G.frame(c, x + 2, y + 2, w - 4, h - 4, P.k0);
    [[x + 1, y + 1], [x + w - 2, y + 1], [x + 1, y + h - 2], [x + w - 2, y + h - 2]].forEach(([a, b]) => { G.px(c, a, b, P.y3); });
  };
  UI.keycap = function (c, x, y, label, col) {
    const w = Math.max(9, F.measure(label) + 5);
    G.rect(c, x, y, w, 11, P.k0);
    G.rect(c, x + 1, y, w - 2, 10, col || P.s4);
    G.hl(c, x + 1, y + 9, w - 2, P.s2);
    F.draw(c, label, x + Math.floor(w / 2), y, P.k1, { align: 'center' });
    return w;
  };
  UI.button = function (c, x, y, w, h, label, hover, disabled) {
    G.rect(c, x, y, w, h, P.k0);
    G.rect(c, x + 1, y + 1, w - 2, h - 2, hover ? P.y1 : P.k3);
    G.hl(c, x + 1, y + 1, w - 2, hover ? P.y3 : P.s1);
    F.draw(c, label, x + w / 2, y + Math.floor((h - 9) / 2), disabled ? P.s3 : hover ? P.wh : P.p3, { align: 'center' });
  };
  UI.dim = function (c, a) { c.globalAlpha = a === undefined ? 0.6 : a; G.rect(c, 0, 0, W, H, '#05040a'); c.globalAlpha = 1; };
  UI.mouseIn = (x, y, w, h) => { const m = RH.input.mouse; return m.x >= x && m.y >= y && m.x < x + w && m.y < y + h; };
  UI.textSpeed = () => [0, 30, 55, 110, 9999][RH.settings.textSpeed] || 55;

  /* ------------------------------------------------------------- Toasts */
  const toasts = [];
  RH.toast = function (text, icon) { toasts.push({ text, icon, t: 0 }); if (toasts.length > 4) toasts.shift(); };
  UI.updateToasts = dt => { for (let i = toasts.length - 1; i >= 0; i--) { toasts[i].t += dt; if (toasts[i].t > 3.2) toasts.splice(i, 1); } };
  UI.renderToasts = c => {
    toasts.forEach((t, i) => {
      const a = Math.min(1, t.t * 4, (3.2 - t.t) * 2.5);
      const w = F.measure(t.text) + (t.icon ? 26 : 12);
      const x = Math.round(W / 2 - w / 2), y = 6 + i * 20 - Math.round((1 - Math.min(1, t.t * 5)) * 8);
      c.globalAlpha = Math.max(0, a);
      UI.panel(c, x, y, w, 18);
      if (t.icon) c.drawImage(RH.itemIcon(t.icon), x + 4, y + 1);
      F.draw(c, t.text, x + (t.icon ? 22 : 6), y + 4, P.p4, { hl: P.y3 });
      c.globalAlpha = 1;
    });
  };

  /* ------------------------------------------------------------- Dialog */
  class DialogScene {
    constructor(pages, opts, res) {
      this.transparent = true; this.pauseTimers = true;
      this.opts = opts || {};
      this.res = res;
      const tw = this.opts.portrait ? W - 66 : W - 36;
      this.pages = [];
      for (const p of pages) {
        const lines = F.wrap(p, tw);
        for (let i = 0; i < lines.length; i += 4) this.pages.push(lines.slice(i, i + 4).join('\n'));
      }
      if (!this.pages.length) this.pages = [''];
      this.pi = 0; this.shown = 0; this.t = 0;
      this.noAdvance = !!this.opts.hold;
    }
    plainLen(s) { return s.replace(/[{}]/g, '').length; }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const cur = this.pages[this.pi];
      const total = this.plainLen(cur);
      if (this.shown < total) {
        const before = Math.floor(this.shown);
        this.shown += dt * UI.textSpeed();
        if (Math.floor(this.shown) !== before && Math.floor(this.shown) % 3 === 0 && this.opts.voice !== false) RH.audio.sfx('tick');
      }
      if (this.noAdvance) return;
      if (RH.hit('act') || RH.input.mouse.clicked || RH.hit('back')) {
        if (this.shown < total) { this.shown = total; return; }
        RH.audio.sfx('click');
        if (this.pi < this.pages.length - 1) { this.pi++; this.shown = 0; }
        else { RH.pop(this); this.res(); }
      }
    }
    visibleText() {
      const cur = this.pages[this.pi];
      let n = Math.floor(this.shown), out = '';
      for (const ch of cur) {
        if (ch === '{' || ch === '}' || ch === '\n') { out += ch; continue; }
        if (n <= 0) break;
        out += ch; n--;
      }
      return out;
    }
    render(c) {
      const bx = 10, bh = 54, by = this.opts.top ? 8 : H - bh - 8, bw = W - 20;
      UI.panel(c, bx, by, bw, bh);
      let tx = bx + 9;
      if (this.opts.portrait) {
        const pc = this.opts.portrait === 'raven' ? RH.ravenPortrait() : this.opts.portrait === 'tube' ? RH.tubePortrait() : this.opts.portrait;
        c.drawImage(pc, bx + 7, by + 13);
        tx = bx + 41;
      }
      if (this.opts.who) {
        const nw = F.measure(this.opts.who) + 12;
        UI.panel(c, bx + 6, by - 12, nw, 15);
        F.draw(c, this.opts.who, bx + 12, by - 9, P.y3);
      }
      F.draw(c, this.visibleText(), tx, by + 7, this.opts.color || P.p4, { hl: P.y3, lh: 11 });
      const total = this.plainLen(this.pages[this.pi]);
      if (this.shown >= total && !this.noAdvance && Math.floor(this.t * 2.5) % 2 === 0) {
        F.draw(c, '▼', bx + bw - 14, by + bh - 12, P.y3);
      }
    }
  }
  RH.say = function (text, opts) {
    const pages = Array.isArray(text) ? text : [text];
    return new Promise(res => RH.push(new DialogScene(pages, opts, res)));
  };
  RH.corvus = (text, opts) => RH.say(text, Object.assign({ who: 'Die Stimme', portrait: 'tube' }, opts || {}));

  /* ------------------------------------------------------------- Auswahl */
  class ChoiceScene {
    constructor(prompt, options, opts, res) {
      this.transparent = true; this.pauseTimers = true;
      this.prompt = prompt; this.options = options; this.opts = opts || {}; this.res = res;
      this.sel = 0; this.t = 0;
      this.lines = prompt ? F.wrap(prompt, W - 36) : [];
      const ow = Math.max(80, ...options.map(o => F.measure(o) + 24));
      this.ow = Math.min(W - 20, ow);
      this.oh = options.length * 12 + 10;
      this.ox = W - 10 - this.ow;
      this.oy = (prompt ? H - 62 : H - 8) - this.oh - 4;
    }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const n = this.options.length;
      if (RH.hit('up')) { this.sel = (this.sel + n - 1) % n; RH.audio.sfx('tick'); }
      if (RH.hit('down')) { this.sel = (this.sel + 1) % n; RH.audio.sfx('tick'); }
      for (let i = 0; i < n; i++) {
        if (UI.mouseIn(this.ox + 4, this.oy + 5 + i * 12, this.ow - 8, 12)) {
          if (RH.input.mouse.moved) this.sel = i;
          if (RH.input.mouse.clicked) { this.finish(i); return; }
        }
      }
      if (RH.hit('act')) { this.finish(this.sel); return; }
      if (RH.hit('back') && this.opts.cancel !== false) { this.finish(-1); }
    }
    finish(i) { RH.audio.sfx(i < 0 ? 'back' : 'select'); RH.pop(this); this.res(i); }
    render(c) {
      if (this.prompt) {
        const by = H - 62;
        UI.panel(c, 10, by, W - 20, 54);
        if (this.opts.who) {
          const nw = F.measure(this.opts.who) + 12;
          UI.panel(c, 16, by - 12, nw, 15);
          F.draw(c, this.opts.who, 22, by - 9, P.y3);
        }
        F.draw(c, this.lines.slice(0, 4).join('\n'), 19, by + 7, P.p4, { hl: P.y3, lh: 11 });
      }
      UI.panel(c, this.ox, this.oy, this.ow, this.oh);
      this.options.forEach((o, i) => {
        const y = this.oy + 5 + i * 12;
        if (i === this.sel) { G.rect(c, this.ox + 4, y, this.ow - 8, 11, P.y0); F.draw(c, '►', this.ox + 6, y + 1, P.y3); }
        F.draw(c, o, this.ox + 15, y + 1, i === this.sel ? P.wh : P.p3);
      });
    }
  }
  RH.choose = (prompt, options, opts) => new Promise(res => RH.push(new ChoiceScene(prompt, options, opts, res)));

  /* ----------------------------------------------------------- Dokumente */
  class DocScene {
    constructor(doc, res) {
      this.transparent = true; this.pauseTimers = true;
      this.doc = doc; this.res = res; this.t = 0;
      this.w = 316; this.h = 200;
      this.x = Math.round((W - this.w) / 2); this.y = Math.round((H - this.h) / 2) - 2;
      const lines = F.wrap(doc.text, this.w - 30);
      this.perPage = 14;
      this.pages = [];
      for (let i = 0; i < lines.length; i += this.perPage) this.pages.push(lines.slice(i, i + this.perPage));
      if (!this.pages.length) this.pages = [[]];
      this.pi = 0;
    }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const m = RH.input.mouse;
      const next = RH.hit('right') || RH.hit('down') || RH.hit('act') || (m.clicked && m.x > W / 2);
      const prev = RH.hit('left') || RH.hit('up') || (m.clicked && m.x <= W / 2 && this.pi > 0);
      if (RH.hit('back') || RH.input.mouse.rclicked) { this.close(); return; }
      if (next) {
        if (this.pi < this.pages.length - 1) { this.pi++; RH.audio.sfx('paper'); }
        else if (RH.hit('act') || m.clicked) this.close();
      } else if (prev && this.pi > 0) { this.pi--; RH.audio.sfx('paper'); }
    }
    close() { RH.audio.sfx('paper'); RH.pop(this); this.res(); }
    render(c) {
      UI.dim(c, 0.55);
      const d = this.doc, x = this.x, y = this.y;
      UI.panel(c, x, y, this.w, this.h, 'parch');
      F.draw(c, d.title, x + this.w / 2, y + 9, P.r1, { align: 'center' });
      G.hl(c, x + 30, y + 21, this.w - 60, P.p1);
      F.draw(c, this.pages[this.pi].join('\n'), x + 15, y + 27, d.ink || P.w1, { hl: P.r2, lh: 11 });
      if (this.pages.length > 1) F.draw(c, (this.pi + 1) + '/' + this.pages.length, x + this.w - 14, y + this.h - 14, P.p0, { align: 'right' });
      const hint = this.pi < this.pages.length - 1 ? 'weiter ►' : 'schließen';
      F.draw(c, hint, x + 14, y + this.h - 14, P.p0);
      if (this.pi > 0) F.draw(c, '◄', x + this.w / 2 - 20, y + this.h - 14, P.p0);
    }
  }
  RH.showDoc = function (id, opts) {
    const doc = typeof id === 'string' ? RH.DOCS[id] : id;
    if (!doc) { console.warn('Dokument fehlt', id); return Promise.resolve(); }
    RH.audio.sfx('paper');
    if (typeof id === 'string' && RH.S && !(opts && opts.noJournal)) {
      if (!RH.S.docs.includes(id)) {
        RH.S.docs.push(id);
        if (!doc.diary) setTimeout(() => RH.toast('Neues Dokument im {Journal}'), 50);
      }
    }
    return new Promise(res => RH.push(new DocScene(doc, res)));
  };

  /* ------------------------------------------------------------ Inventar */
  class InventoryScene {
    constructor() {
      this.transparent = true; this.pauseTimers = true;
      this.sel = 0; this.t = 0;
      this.w = 300; this.h = 168; this.x = 50; this.y = 26;
    }
    items() { return RH.S.inv.filter(i => !i.startsWith('siegel_')); }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const items = this.items();
      const cols = 10;
      if (RH.hit('back') || RH.hit('inv') || RH.input.mouse.rclicked) { RH.audio.sfx('back'); RH.pop(this); return; }
      if (items.length) {
        if (RH.hit('right')) { this.sel = (this.sel + 1) % items.length; RH.audio.sfx('tick'); }
        if (RH.hit('left')) { this.sel = (this.sel + items.length - 1) % items.length; RH.audio.sfx('tick'); }
        if (RH.hit('down')) { this.sel = Math.min(items.length - 1, this.sel + cols); RH.audio.sfx('tick'); }
        if (RH.hit('up')) { this.sel = Math.max(0, this.sel - cols); RH.audio.sfx('tick'); }
      }
      items.forEach((it, i) => {
        const sx = this.x + 14 + (i % cols) * 27, sy = this.y + 24 + Math.floor(i / cols) * 27;
        if (UI.mouseIn(sx, sy, 24, 24)) {
          if (RH.input.mouse.moved || RH.input.mouse.clicked) this.sel = i;
          if (RH.input.mouse.clicked) this.useSel();
        }
      });
      if (UI.mouseIn(this.x + this.w - 90, this.y + this.h - 22, 78, 14) && RH.input.mouse.clicked) this.useSel();
      if (RH.hit('act')) this.useSel();
      this.sel = U.clamp(this.sel, 0, Math.max(0, items.length - 1));
    }
    useSel() {
      const id = this.items()[this.sel];
      if (!id) return;
      const def = RH.ITEMS[id];
      if (def && def.use) { RH.audio.sfx('select'); RH.run(() => def.use()); }
      else if (def && def.doc) { RH.showDoc(def.doc); }
      else { RH.audio.sfx('tick'); }
    }
    render(c) {
      UI.dim(c, 0.5);
      const { x, y, w, h } = this;
      UI.panel(c, x, y, w, h);
      F.draw(c, 'INVENTAR', x + w / 2, y + 8, P.y3, { align: 'center' });
      const items = this.items();
      const cols = 10;
      for (let i = 0; i < 20; i++) {
        const sx = x + 14 + (i % cols) * 27, sy = y + 24 + Math.floor(i / cols) * 27;
        G.rect(c, sx, sy, 24, 24, P.k0); G.rect(c, sx + 1, sy + 1, 22, 22, P.k2);
        if (items[i]) {
          if (i === this.sel) { G.frame(c, sx - 1, sy - 1, 26, 26, P.y3); G.rect(c, sx + 1, sy + 1, 22, 22, P.k3); }
          c.drawImage(RH.itemIcon(items[i]), sx + 4, sy + 4);
        }
      }
      // Siegel
      if (RH.invRow && RH.invRow(c, x, y)) { /* eigene Zeile (Akte II) */ }
      else {
        F.draw(c, 'Siegel', x + 14, y + 83, P.p2);
        RH.ARTS.forEach((a, i) => {
          const has = RH.S.inv.includes('siegel_' + a);
          RH.drawSeal(c, x + 66 + i * 20, y + 87, a, 1, !has);
        });
      }
      G.hl(c, x + 10, y + 100, w - 20, P.y0);
      const id = items[this.sel];
      if (id) {
        const def = RH.ITEMS[id] || { name: id, desc: '' };
        F.draw(c, def.name, x + 14, y + 106, P.y3);
        F.draw(c, F.wrap(def.desc, w - 28).slice(0, 4).join('\n'), x + 14, y + 118, P.p3, { lh: 10 });
        if (def.use || def.doc) UI.button(c, x + w - 90, y + h - 22, 78, 14, def.useLabel || 'Benutzen [E]', UI.mouseIn(x + w - 90, y + h - 22, 78, 14));
      } else {
        F.draw(c, 'Deine Taschen sind leer.', x + 14, y + 110, P.s4);
      }
      F.draw(c, '[Esc] schließen', x + 14, y + h - 18, P.s4);
    }
  }
  RH.openInventory = () => RH.push(new InventoryScene());

  /* -------------------------------------------------------------- Journal */
  const TABS0 = ['Ziele', 'Dokumente', 'Tagebuch', 'Siegel'];
  const tabsNow = () => (RH.journalTabs && RH.journalTabs()) || TABS0;
  class JournalScene {
    constructor(tab) {
      this.transparent = true; this.pauseTimers = true;
      this.tab = tab || 0; this.sel = 0; this.scroll = 0; this.t = 0;
      this.x = 20; this.y = 12; this.w = W - 40; this.h = H - 24;
    }
    list() {
      if (this.tab === 1) return RH.S.docs.filter(d => RH.DOCS[d] && !RH.DOCS[d].diary).map(d => ({ id: d, label: RH.DOCS[d].title }));
      if (this.tab === 2 && RH.journalList2) return RH.journalList2();
      if (this.tab === 2) return RH.DIARY_ORDER.map((d, i) => ({ id: d, label: RH.S.diary.includes(d) ? RH.DOCS[d].title : '— Seite ' + (i + 1) + ' (nicht gefunden) —', locked: !RH.S.diary.includes(d) }));
      return [];
    }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      if (RH.hit('back') || RH.hit('journal') || RH.input.mouse.rclicked) { RH.audio.sfx('back'); RH.pop(this); return; }
      const m = RH.input.mouse;
      const TABS = tabsNow();
      TABS.forEach((t, i) => { if (UI.mouseIn(this.x + 8 + i * 72, this.y + 6, 68, 14) && m.clicked) { this.tab = i; this.sel = 0; this.scroll = 0; RH.audio.sfx('tick'); } });
      if (RH.hit('right')) { this.tab = (this.tab + 1) % TABS.length; this.sel = 0; this.scroll = 0; RH.audio.sfx('tick'); }
      if (RH.hit('left')) { this.tab = (this.tab + TABS.length - 1) % TABS.length; this.sel = 0; this.scroll = 0; RH.audio.sfx('tick'); }
      const L = this.list();
      if (L.length) {
        if (RH.hit('down')) { this.sel = Math.min(L.length - 1, this.sel + 1); RH.audio.sfx('tick'); }
        if (RH.hit('up')) { this.sel = Math.max(0, this.sel - 1); RH.audio.sfx('tick'); }
        if (m.wheel) this.sel = U.clamp(this.sel + m.wheel, 0, L.length - 1);
        const vis = 13;
        if (this.sel < this.scroll) this.scroll = this.sel;
        if (this.sel >= this.scroll + vis) this.scroll = this.sel - vis + 1;
        for (let i = 0; i < Math.min(vis, L.length - this.scroll); i++) {
          if (UI.mouseIn(this.x + 10, this.y + 30 + i * 12, this.w - 20, 12)) {
            if (m.moved) this.sel = this.scroll + i;
            if (m.clicked) { this.sel = this.scroll + i; this.open(L[this.sel]); }
          }
        }
        if (RH.hit('act')) this.open(L[this.sel]);
      }
    }
    open(e) { if (!e || e.locked) { RH.audio.sfx('wrong'); return; } RH.showDoc(e.id, { noJournal: true }); }
    render(c) {
      UI.dim(c, 0.55);
      const { x, y, w, h } = this;
      UI.panel(c, x, y, w, h);
      const TABS = tabsNow();
      TABS.forEach((t, i) => {
        const tx = x + 8 + i * 72;
        G.rect(c, tx, y + 6, 68, 14, i === this.tab ? P.y1 : P.k2);
        F.draw(c, t, tx + 34, y + 8, i === this.tab ? P.wh : P.s5, { align: 'center' });
      });
      F.draw(c, '◄ ► Reiter', x + w - 10, y + 9, P.s3, { align: 'right' });
      const S = RH.S;
      if (this.tab === 0) {
        const goals = RH.activeHints();
        F.draw(c, 'Aktuelle Ziele', x + 12, y + 30, P.y3);
        let yy = y + 44;
        if (!goals.length) F.draw(c, 'Keine offenen Aufgaben.', x + 16, yy, P.s4);
        goals.slice(0, 7).forEach(g => { F.draw(c, '· ' + g.title, x + 16, yy, P.p3); yy += 12; });
        G.hl(c, x + 10, y + h - 50, w - 20, P.y0);
        const clock = RH.clockText();
        F.draw(c, (RH.journalHeader && RH.journalHeader()) || 'Nacht der Wintersonnenwende · ' + clock, x + 12, y + h - 44, P.p2);
        F.draw(c, 'Spielzeit: ' + U.fmtTime(S.time) + '    Hinweise genutzt: ' + S.hintsUsed + (RH.journalStat ? RH.journalStat() : '    Tagebuchseiten: ' + S.diary.length + '/12'), x + 12, y + h - 30, P.s4);
        F.draw(c, RH.hintLabel ? RH.hintLabel() : RH.hubActive && RH.hubActive() ? '[H] Was steht an?' : '[H] Die Stimme fragen', x + 12, y + h - 18, P.s4);
      } else if (this.tab === 3 && RH.journalTab3 && RH.journalTab3(c, x, y, w, h)) {
        /* eigener Reiter (Akte II) */
      } else if (this.tab === 3) {
        F.draw(c, 'Die sieben Siegel des Ordens', x + 12, y + 30, P.y3);
        RH.ARTS.forEach((a, i) => {
          const has = S.inv.includes('siegel_' + a);
          const cx = x + 30 + (i % 4) * 85, cy = y + 66 + Math.floor(i / 4) * 54;
          RH.drawSeal(c, cx, cy, a, 2, !has);
          F.draw(c, RH.ART_NAMES[a], cx + 18, cy - 10, has ? P.p4 : P.s3);
          F.draw(c, has ? 'Buchstabe: {' + RH.SEAL_LETTER[a] + '}' : 'nicht gefunden', cx + 18, cy + 2, has ? P.p2 : P.s2, { hl: P.y3 });
        });
      } else {
        const L = this.list();
        if (!L.length) F.draw(c, 'Noch nichts gefunden.', x + 16, y + 34, P.s4);
        const vis = 13;
        for (let i = 0; i < Math.min(vis, L.length - this.scroll); i++) {
          const e = L[this.scroll + i], yy = y + 30 + i * 12;
          if (this.scroll + i === this.sel) { G.rect(c, x + 10, yy - 1, w - 20, 12, P.y0); F.draw(c, '►', x + 12, yy, P.y3); }
          F.draw(c, e.label, x + 22, yy, e.locked ? P.s2 : (this.scroll + i === this.sel ? P.wh : P.p3));
        }
        if (this.tab === 2) F.draw(c, RH.journalFound2 ? RH.journalFound2() : 'Gefunden: ' + S.diary.length + ' / 12', x + w - 12, y + h - 16, P.s4, { align: 'right' });
        F.draw(c, '[E] lesen   [Esc] schließen', x + 12, y + h - 16, P.s4);
      }
    }
  }
  RH.openJournal = tab => RH.push(new JournalScene(tab));

  /* ------------------------------------------------------- Hinweise */
  RH.activeHints = function () {
    if (RH.hubActive && RH.hubActive()) return RH.hubGoals();
    if (!RH.HINTS) return [];
    return RH.HINTS.filter(h => { try { return h.when(); } catch (e) { return false; } });
  };
  RH.openHints = async function () {
    if (RH.hubActive && RH.hubActive()) return RH.hubHint();
    if (!RH.S || !RH.S.f.metCorvus) { RH.toast('Noch ist niemand da, den du um Rat fragen könntest.'); return; }
    if (RH.S.f.gunDrawn && !RH.S.f.ravenGunLine) { RH.S.f.ravenGunLine = true; RH.audio.sfx('whisper'); await RH.corvus('Nimm das Ding runter, Hagen. Auf wen willst du schießen? Ich bin in den Wänden.'); }
    const act = RH.activeHints();
    RH.audio.sfx('whisper');
    if (!act.length) { await RH.corvus('Im Moment weißt du alles, was du wissen musst. Geh weiter, Hagen.'); return; }
    const opts = act.slice(0, 5).map(h => h.title);
    opts.push('Schon gut.');
    const i = await RH.choose('Wobei soll ich dir helfen?', opts, { who: 'Die Stimme' });
    if (i < 0 || i >= act.length || i === opts.length - 1) return;
    const h = act[i];
    const S = RH.S;
    let tier = S.hintTier[h.id] || 0;
    while (true) {
      const txt = h.tiers[Math.min(tier, h.tiers.length - 1)];
      if (tier >= (S.hintTier[h.id] || 0)) { S.hintTier[h.id] = tier + 1; S.hintsUsed++; }
      await RH.corvus(typeof txt === 'function' ? txt() : txt);
      if (tier >= h.tiers.length - 1) break;
      const more = await RH.choose(tier === h.tiers.length - 2 ? 'Soll ich dir die Lösung verraten?' : 'Brauchst du einen deutlicheren Hinweis?', ['Ja, bitte.', 'Nein, danke.'], { who: 'Die Stimme' });
      if (more !== 0) break;
      tier++;
    }
  };

  /* ---------------------------------------------------- Generisches Menü */
  class MenuScene {
    constructor(title, items, opts) {
      this.transparent = true; this.pauseTimers = true;
      this.title = title; this.items = items; this.opts = opts || {};
      this.sel = 0; this.t = 0;
      this.w = this.opts.w || 220;
      this.h = 30 + items.length * 14;
      this.x = Math.round((W - this.w) / 2); this.y = Math.round((H - this.h) / 2);
    }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const n = this.items.length;
      const it = this.items[this.sel];
      if (RH.hit('up')) { this.sel = (this.sel + n - 1) % n; RH.audio.sfx('tick'); }
      if (RH.hit('down')) { this.sel = (this.sel + 1) % n; RH.audio.sfx('tick'); }
      if (it.adjust) {
        if (RH.hit('left')) { it.adjust(-1); RH.audio.sfx('tick'); }
        if (RH.hit('right')) { it.adjust(1); RH.audio.sfx('tick'); }
      }
      const m = RH.input.mouse;
      this.items.forEach((item, i) => {
        const yy = this.y + 24 + i * 14;
        if (UI.mouseIn(this.x + 6, yy - 2, this.w - 12, 13)) {
          if (m.moved) this.sel = i;
          if (m.clicked) {
            this.sel = i;
            if (item.adjust) item.adjust(m.x > this.x + this.w / 2 ? 1 : -1);
            else if (item.action) { RH.audio.sfx('select'); item.action(this); }
          }
        }
      });
      if (RH.hit('act') && it.action) { RH.audio.sfx('select'); it.action(this); }
      if ((RH.hit('back') || m.rclicked) && this.opts.back !== false) { RH.audio.sfx('back'); RH.pop(this); if (this.opts.onClose) this.opts.onClose(); }
    }
    render(c) {
      if (!this.opts.noDim) UI.dim(c, 0.55);
      UI.panel(c, this.x, this.y, this.w, this.h);
      F.draw(c, this.title, this.x + this.w / 2, this.y + 8, P.y3, { align: 'center' });
      this.items.forEach((it, i) => {
        const yy = this.y + 24 + i * 14;
        const s = i === this.sel;
        if (s) { G.rect(c, this.x + 6, yy - 2, this.w - 12, 13, P.y0); F.draw(c, '►', this.x + 9, yy, P.y3); }
        const label = typeof it.label === 'function' ? it.label() : it.label;
        F.draw(c, label, this.x + 20, yy, s ? P.wh : P.p3);
        if (it.value) F.draw(c, it.value(), this.x + this.w - 12, yy, s ? P.y4 : P.p2, { align: 'right' });
      });
    }
  }
  RH.MenuScene = MenuScene;

  const bar = v => { const n = Math.round(v * 10); return '◄ ' + '|'.repeat(n) + '.'.repeat(10 - n) + ' ►'; };
  RH.openSettings = function () {
    const S = RH.settings;
    const ch = () => { RH.saveSettings(); RH.audio.setVolumes(); };
    RH.push(new MenuScene('Einstellungen', [
      { label: 'Musik', value: () => bar(S.music), adjust: d => { S.music = U.clamp(Math.round((S.music + d * 0.1) * 10) / 10, 0, 1); ch(); } },
      { label: 'Effekte', value: () => bar(S.sfx), adjust: d => { S.sfx = U.clamp(Math.round((S.sfx + d * 0.1) * 10) / 10, 0, 1); ch(); RH.audio.sfx('pickup'); } },
      { label: 'Textgeschwindigkeit', value: () => '◄ ' + ['', 'langsam', 'normal', 'schnell', 'sofort'][S.textSpeed] + ' ►', adjust: d => { S.textSpeed = U.clamp(S.textSpeed + d, 1, 4); ch(); } },
      { label: 'Schockeffekte', value: () => S.shock !== false ? 'an' : 'aus', adjust: () => { S.shock = S.shock === false; ch(); }, action: () => { S.shock = S.shock === false; ch(); } },
      { label: 'Bildschirmwackeln', value: () => S.shake ? 'an' : 'aus', adjust: () => { S.shake = !S.shake; ch(); }, action: () => { S.shake = !S.shake; ch(); } },
      { label: 'Skalierung', value: () => S.fill ? 'füllend' : 'pixelgenau', adjust: () => { S.fill = !S.fill; ch(); RH.resize(); }, action: () => { S.fill = !S.fill; ch(); RH.resize(); } },
      { label: 'Vollbild umschalten [F]', action: () => RH.toggleFullscreen() },
      { label: 'Zurück', action: m => RH.pop(m) }
    ], { w: 270 }));
  };

  RH.openControls = function () {
    class Ctrl {
      constructor() { this.transparent = true; this.pauseTimers = true; }
      update(dt, top) { if (top && (RH.hit('back') || RH.hit('act') || RH.input.mouse.clicked)) { RH.audio.sfx('back'); RH.pop(this); } }
      render(c) {
        UI.dim(c, 0.6);
        const x = 40, y = 20, w = W - 80, h = H - 40;
        UI.panel(c, x, y, w, h);
        F.draw(c, 'Steuerung', W / 2, y + 8, P.y3, { align: 'center' });
        const rows = [
          ['W A S D / Pfeile', 'Gehen  (Umschalt = schneller)'],
          ['E / Leertaste / Enter', 'Untersuchen, benutzen, weiter'],
          ['I / Tab', 'Inventar'],
          ['J', 'Journal: Ziele, Dokumente, Tagebuch'],
          ['H', 'Die Stimme um einen Hinweis bitten'],
          ['L / Maus', 'Taschenlampe an/aus / ausrichten'],
          ['R', 'Revolver ziehen / wegstecken'],
          ['Esc', 'Zurück / Pausemenü'],
          ['F', 'Vollbild'],
          ['Maus', 'In Rätseln klicken; Objekte antippen'],
        ];
        rows.forEach((r, i) => { F.draw(c, r[0], x + 14, y + 28 + i * 14, P.y4); F.draw(c, r[1], x + 128, y + 28 + i * 14, P.p3); });
        F.draw(c, 'Das Spiel speichert automatisch.', x + 14, y + h - 18, P.s4);
      }
    }
    RH.push(new Ctrl());
  };

  RH.openPause = function () {
    RH.push(new MenuScene('Pause', [
      { label: 'Weiterspielen', action: m => RH.pop(m) },
      { label: 'Journal', action: m => { RH.pop(m); RH.openJournal(0); } },
      { label: 'Inventar', action: m => { RH.pop(m); RH.openInventory(); } },
      { label: RH.pauseHintLabel ? RH.pauseHintLabel() : 'Die Stimme fragen (Hinweis)', action: m => { RH.pop(m); RH.run(() => RH.openHints()); } },
      { label: 'Einstellungen', action: () => RH.openSettings() },
      { label: 'Steuerung', action: () => RH.openControls() },
      { label: 'Speichern & zum Titel', action: m => { RH.pop(m); RH.saveGame(); RH.toTitle(); } }
    ], { w: 200 }));
  };

  /* ------------------------------------------------------- Touch-Steuerung */
  RH.touchUI = {
    pad: { x: 46, y: H - 46, r: 30 },
    btns: [
      { id: 'act', x: W - 34, y: H - 40, r: 15, label: 'E' },
      { id: 'inv', x: W - 70, y: H - 22, r: 10, label: 'I' },
      { id: 'journal', x: W - 70, y: H - 56, r: 10, label: 'J' },
      { id: 'hint', x: W - 22, y: H - 76, r: 10, label: 'H' },
      { id: 'back', x: W - 18, y: 16, r: 10, label: 'II' }
    ],
    active: false,
    claims(x, y) {
      if (!this.active) return false;
      if (U.dist(x, y, this.pad.x, this.pad.y) < this.pad.r + 12) return true;
      return this.btns.some(b => U.dist(x, y, b.x, b.y) < b.r + 4);
    },
    update() {
      const I = RH.input;
      this.active = I.touch && (RH.top() && RH.top().isPlayScene);
      const prev = Object.assign({}, I.virt);
      I.virt = {};
      if (!this.active) return;
      for (const t of I.touches) {
        const dx = t.x - this.pad.x, dy = t.y - this.pad.y;
        if (Math.hypot(dx, dy) < this.pad.r + 14) {
          if (dx < -8) I.virt.left = true; if (dx > 8) I.virt.right = true;
          if (dy < -8) I.virt.up = true; if (dy > 8) I.virt.down = true;
        }
        for (const b of this.btns) if (U.dist(t.x, t.y, b.x, b.y) < b.r + 4) I.virt[b.id] = true;
      }
      for (const k in I.virt) if (I.virt[k] && !prev[k]) I.virtPressed[k] = true;
    },
    render(c) {
      if (!this.active) return;
      c.globalAlpha = 0.35;
      G.circle(c, this.pad.x, this.pad.y, this.pad.r, P.k0);
      G.ring(c, this.pad.x, this.pad.y, this.pad.r, P.p3);
      F.draw(c, '▲', this.pad.x, this.pad.y - 24, P.p3, { align: 'center' });
      F.draw(c, '▼', this.pad.x, this.pad.y + 14, P.p3, { align: 'center' });
      F.draw(c, '◄', this.pad.x - 24, this.pad.y - 5, P.p3);
      F.draw(c, '►', this.pad.x + 20, this.pad.y - 5, P.p3);
      for (const b of this.btns) { G.circle(c, b.x, b.y, b.r, P.k0); G.ring(c, b.x, b.y, b.r, P.y3); F.draw(c, b.label, b.x, b.y - 4, P.p4, { align: 'center' }); }
      c.globalAlpha = 1;
    }
  };
})();
