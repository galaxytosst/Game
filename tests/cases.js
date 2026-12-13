const { chromium } = require('playwright');
// Nebenfälle der Detektei: alle Räume rendern, alle Objekte und Gespräche (inkl. Vorhalten)
// fehlerfrei, alle Spuren erreichbar, Lösungsbogen richtig/schwach/falsch, Folgen im Büro.
// Aufruf: node tests/cases.js   Erwartet: alle Zeilen "ok", ERRS leer.
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
const ONLY = process.env.CASE;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 450 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); if (m.text().startsWith('LOG')) console.log(m.text().slice(4)); });
  p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + '\n' + e.stack));
  await p.goto(URL);
  await p.waitForTimeout(300); await p.keyboard.press('Enter');
  const check = (name, ok, info) => console.log((ok ? 'ok   ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : ''));
  await p.evaluate(() => {
    localStorage.clear();
    window.__said = [];
    RH.say = async (t, o) => { window.__said.push(((o && o.who) || '') + ': ' + t); };
    RH.showDoc = async () => {};
    RH.CS.caption = async () => {};
    RH.fade = async () => {};
    RH.wait = async () => {};
    RH.openPinboard = async () => {};
    // Auswahl: Themen der Reihe nach, dann Vorhalten aus der Warteschlange, dann Ende
    window.__show = [];
    RH.choose = async (q, opts) => {
      const last = opts.length - 1;
      if (/endgültig|Das lässt sich nicht/.test(q)) return 0;
      if (opts[0] === 'Weiter ermitteln.' && /Lösungsbogen/.test(opts[1] || '')) return window.__exitChoice !== undefined ? window.__exitChoice : 0;
      if (/Gleich gegenüber|Zehn Minuten zu Fuß|Kreuzberg, Oranienstraße|Viertelstunde zu Fuß/.test(q)) return window.__acceptCase ? 0 : 1;
      if (/übernehmen|Zurück zum Tatort/.test(q)) return 0;
      const vi = opts.indexOf('Etwas vorhalten …');
      const topic = opts.findIndex((o, i) => i !== vi && i !== last);
      if (topic >= 0) return topic;
      if (vi >= 0 && window.__show.length) return vi;
      return last;
    };
    RH.openCaseFile = async (cid, pick) => pick ? (window.__show.shift() || null) : null;
    window.__puz = {};
    RH.puzzle = async (name, o) => { window.__puz[name] = (window.__puz[name] || 0) + 1; return name === 'accuse' ? window.__accuse : true; };
  });

  const CASES = {
    z14: { mission: 'zimmer14', rooms: ['z14_loge', 'z14_flur', 'z14_zimmer14', 'z14_zimmer15'],
      solve: { ans: ['kranz', 'tuer', 'schulden'], ev: ['asche', 'tapetentuer', 'block'] },
      weak: { ans: ['kranz', 'schluessel', 'schulden'], ev: ['asche', 'riegel', 'block'] },
      wrong: { ans: ['wolter', 'tuer', 'schach'], ev: ['a_wolter', 'tapetentuer', 'a_wolter'] } },
    mahlke: { mission: 'mahlke', rooms: ['mk_laden', 'mk_backstube', 'mk_wohnung', 'mk_hof'],
      solve: { ans: ['otto', 'schieber', 'brief'], ev: ['lieferschein', 'haken', 'brief'] },
      weak: { ans: ['otto', 'gift', 'brief'], ev: ['lieferschein', 'veronal', 'ring'] },
      wrong: { ans: ['hedwig', 'schieber', 'versicherung'], ev: ['versicherung', 'klappe', 'versicherung'] } },
    kino: { mission: 'kino', rooms: ['kn_foyer', 'kn_saal', 'kn_kabine', 'kn_buero'],
      solve: { ans: ['damm', 'strom', 'feuer'], ev: ['zeiten', 'schmirgel', 'meldung'] },
      weak: { ans: ['damm', 'selbst', 'feuer'], ev: ['schein', 'lampenhaus', 'nitro'] },
      wrong: { ans: ['fritz', 'strom', 'rache'], ev: ['a_fritz_streit', 'kabel', 'a_fritz_streit'] } }
  };
  for (const cid of Object.keys(CASES)) {
    if (ONLY && ONLY !== cid) continue;
    const C = CASES[cid];
    const has = await p.evaluate(c => !!RH.CASES[c], cid);
    if (!has) { console.log('skip ' + cid + ' (nicht vorhanden)'); continue; }
    // Büro nach Ende A, Fall starten
    const r = await p.evaluate(async ({ cid, C }) => {
      RH.dbg.office('A');
      const m = RH.MISSIONS.find(x => x.id === C.mission);
      if (RH.CASES[cid].unlock) RH.CASES[cid].unlock();
      await m.start();
      return { room: RH.world.id, started: RH.caseState(cid).started };
    }, { cid, C });
    check(cid + ': Start', r.started && r.room === C.rooms[0], r);
    // alle Räume: alle Objekte, alle Gespräche
    const acts = await p.evaluate(async ({ cid, C }) => {
      const fails = [], spr = [];
      let n = 0;
      // Leichenschau-Akte: echte Ansicht öffnen und jede Nahaufnahme ansehen
      if (RH.CASES[cid].autopsy) { const pr = RH.openAutopsy(cid); const v = RH.top(); v.A.finds.forEach((_, i) => v.view(i)); v.close(false); await pr; n++; }
      for (let pass = 0; pass < 3; pass++) for (const room of C.rooms) {
        const sp = RH.ROOMS[room].spawn; RH.world.load(room, sp[0], sp[1], 3); RH.world.syncObjs();
        for (const o of RH.world.objs.slice()) {
          if (!o.act || o.hidden || o.id === 'ausgang') continue;
          if (o.pass) continue;
          if (o.t === 'npc3' && pass === 2) window.__show = RH.caseState(cid).order.slice();
          try { await o.act(o, RH.world); n++; } catch (e) { fails.push(room + '/' + (o.id || o.t) + ': ' + e.message); }
          if (RH.world.id !== room) { const sp2 = RH.ROOMS[room].spawn; RH.world.load(room, sp2[0], sp2[1], 3); }
          RH.world.syncObjs();
        }
      }
      const s = RH.caseState(cid), all = Object.keys(RH.CASES[cid].clues), miss = all.filter(k => !s.clues[k]);
      return { n, fails, clues: s.order.length, all: all.length, miss, met: Object.keys(s.met) };
    }, { cid, C });
    check(cid + ': Objekte und Gespräche', !acts.fails.length, { n: acts.n, fails: acts.fails });
    check(cid + ': alle Spuren erreichbar', !acts.miss.length, { clues: acts.clues + '/' + acts.all, miss: acts.miss });
    // Bildschirmfotos aller Räume
    for (const room of C.rooms) {
      await p.evaluate(room => { const sp = RH.ROOMS[room].spawn; RH.world.load(room, sp[0], sp[1], 3); }, room);
      await p.waitForTimeout(350);
      await p.screenshot({ path: OUT + '/case_' + room + '.png' });
    }
    // Ziele/Hinweise
    const g = await p.evaluate(() => RH.hubGoals().map(h => h.title));
    check(cid + ': Hinweise', Array.isArray(g), g);
    // Auflösungen: richtig, schwach, falsch (Zustand je Lauf zurücksetzen)
    for (const k of ['solve', 'weak', 'wrong']) {
      if (!C[k]) continue;
      const res = await p.evaluate(async ({ cid, C, k }) => {
        const s = RH.caseState(cid);
        delete s.done; delete s.res; delete s.followShown; delete s.newsShown;
        RH.S.f.c_rep = 0; RH.S.f.c_closed = 0;
        window.__accuse = C[k];
        window.__exitChoice = 1;
        await RH.caseExit(cid);
        window.__exitChoice = 0;
        const m = RH.MISSIONS.find(x => x.id === C.mission);
        return { res: s.res, room: RH.world.id, rep: RH.S.f.c_rep, stamp: m.stamp(), news: RH.caseNews().map(n => n.head), result: m.result().slice(0, 40), rec: JSON.parse(localStorage.getItem('rabenhorst_faelle') || '{}').cases };
      }, { cid, C, k });
      const want = { solve: 'solved', weak: 'weak', wrong: 'wrong' }[k];
      check(cid + ': Anklage ' + k, res.res === want && res.room === 'buero', res);
    }
    // Folgen im Büro: Gretas Thema, Zeitung, Pinnwand
    const after = await p.evaluate(async ({ cid }) => {
      window.__said = [];
      const g = RH.world.obj('greta'); await g.act(g, RH.world);
      const z = RH.world.obj('zeitung'); await z.act(z, RH.world);
      return window.__said.slice(-4);
    }, { cid });
    check(cid + ': Folgen im Büro', after.length > 0, after.map(s => s.slice(0, 70)));
  }
  // Fall vor dem Prolog (nur Zimmer 14) übersteht den Übergang in den Büro-Spielstand
  if (!ONLY || ONLY === 'z14') {
    const pre = await p.evaluate(async () => {
      RH.dbg.office();
      window.__said = []; window.__acceptCase = true;
      const g = RH.world.obj('greta'); await g.act(g, RH.world);
      const s = RH.caseState('z14');
      const started = !!s.started, pre = !!s.pre;
      s.done = true; s.res = 'solved'; s.accused = 'kranz'; s.okN = 3; s.seq = 1; RH.S.f.c_closed = 1;
      RH.S.f.ending = 'C';
      const N = RH.makeHubState(RH.S);
      return { started, pre, carried: !!(N.f.c_z14 && N.f.c_z14.done), room: RH.world.id };
    });
    check('z14 vor dem Prolog: Annahme über Greta, Übergabe', pre.started && pre.pre && pre.carried, pre);
  }
  await p.evaluate(() => { RH.dbg.office('B'); });
  await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + '/case_buero.png' });
  console.log('OUT', OUT);
  console.log('ERRS', JSON.stringify(errs.slice(0, 8)));
  await b.close();
})();
