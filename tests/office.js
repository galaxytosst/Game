const { chromium } = require('playwright');
// Büro (Detektei Lindner): Intro, Gespräche mit Folgen, Pinnwand, Aufbruch in den Prolog,
// Ende mit Rückkehr ins Büro nach dem Abspann, Büro nach allen fünf Enden.
// Aufruf: node tests/office.js   Erwartet: alle Zeilen "ok", ERRS leer. Dauer ca. 1 Min.
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html');
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 450 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); if (m.text().startsWith('LOG')) console.log(m.text().slice(4)); });
  p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + '\n' + e.stack));
  await p.goto(URL);
  await p.waitForTimeout(300); await p.keyboard.press('Enter');
  const shot = async n => { await p.waitForTimeout(250); await p.screenshot({ path: OUT + '/office_' + n + '.png' }); };
  const check = (name, ok, info) => console.log((ok ? 'ok   ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : ''));

  // Dialoge automatisch beantworten; Auswahl nach Fragetext
  await p.evaluate(() => {
    localStorage.clear();
    window.__said = [];
    RH.__say = RH.say;
    RH.say = async (t, o) => { window.__said.push(((o && o.who) || '') + ': ' + t); };
    RH.corvus = async t => { window.__said.push('Stimme: ' + t); };
    RH.showDoc = async () => {};
    window.__answers = {
      'Brandt, 24': 0, 'Was sagst du Brandt': 2, 'Drei Kisten': 0, 'Was sagst du Frau Lindner': 0,
      'Ruth Adler wartet': 0, 'Nach Rabenhorst aufbrechen': 0, 'Urteilen': 0
    };
    RH.choose = async (q, opts) => {
      for (const k in window.__answers) if (q && q.startsWith(k)) return window.__answers[k];
      return 0; // Themenmenüs: erstes Thema, bis keines mehr übrig ist
    };
  });

  // 1. Neues Spiel beginnt im Büro
  await p.evaluate(() => RH.newGame());
  await p.waitForFunction(() => RH.S && RH.S.playing && !RH.locked(), null, { timeout: 40000 });
  let r = await p.evaluate(() => ({ room: RH.world.id, office: RH.S.f.o_office, clock: RH.clockText(), npcs: RH.world.objs.filter(o => o.t === 'npc' && !o.hidden).map(o => o.who) }));
  check('Start im Büro', r.room === 'buero' && r.office && r.npcs.length === 3, r);
  await shot('1_start');

  // 2. Interaktionen und Gespräche
  r = await p.evaluate(async () => {
    const w = RH.world, act = async id => { const o = w.obj(id); await o.act(o, w); };
    for (const id of ['tuer']) await act(id); // Tür vor dem Brief: verweigert
    const before = w.id;
    await act('schreibtisch');
    for (const id of ['kalender', 'telefon', 'garderobe', 'akten1', 'akten2', 'papierkorb', 'brandtdesk', 'ofen', 'grammophon', 'sessel', 'palme', 'fenster1', 'fenster2']) await act(id);
    await act('brandt'); await act('greta'); await act('ruth');
    const f = RH.S.f; w.syncObjs();
    return { before, letter: f.o_letter, brandt: f.o_brandt, bond: f.o_bond, home: f.o_brandtHome, greta: f.o_greta, lindner: f.o_lindner, press: f.o_press, ruthGone: w.obj('ruth').hidden, call: f.o_call };
  });
  check('Gespräche setzen Flags', r.before === 'buero' && r.letter && r.brandt === 'insurance' && r.home && r.greta === 'told' && r.lindner === 'asked' && r.press === 'tip' && r.ruthGone && r.call, r);

  // 3. Ziele im Journal und Hinweis-Taste im Büro
  r = await p.evaluate(async () => { const g = RH.activeHints().map(h => h.id); await RH.openHints(); return g; });
  check('Büro-Ziele statt Stimme', r.includes('h_los') && !r.includes('brief'), r);

  // 4. Pinnwand: öffnen, alle Karten lesen, schließen
  r = await p.evaluate(async () => {
    const pr = RH.openPinboard(); const pb = RH.top();
    for (const it of pb.items) await pb.open(it);
    const n = pb.items.length; pb.close(); await pr;
    return { n, read: Object.keys(RH.S.f.o_pins || {}).length };
  });
  check('Pinnwand vor dem Prolog', r.n === 14 && r.read === 14, r);
  await p.evaluate(() => { RH.openPinboard(); });
  await p.evaluate(() => { const pb = RH.top(); pb.sel = 8; });
  await shot('2_pinnwand');
  await p.evaluate(() => RH.top().close());

  // 5. Echter Dialog mit Porträt (Bildschirmfoto)
  await p.evaluate(() => { const s = RH.say; RH.say = RH.__say; RH.say('»Herr Kommissar?«', { who: 'Paul Brandt', portrait: RH.spr('portrait_brandt', 28, 28, () => {}) }); RH.say = s; });
  await shot('3_dialog');
  await p.evaluate(() => RH.pop(RH.top()));

  // 6. Aufbruch: Prolog-Intro, danach Halle
  await p.evaluate(() => { const o = RH.world.obj('tuer'); RH.run(() => o.act(o, RH.world)); });
  await p.waitForFunction(() => RH.world.id === 'halle' && !RH.locked(), null, { timeout: 60000 });
  r = await p.evaluate(() => ({ room: RH.world.id, clock: RH.clockText(), time: Math.round(RH.S.time), notiz: RH.DOCS.brandt_notiz.text.slice(0, 60), saved: JSON.parse(localStorage.getItem(RH.SAVE_KEY)).room }));
  check('Prolog beginnt nach dem Büro', r.room === 'halle' && r.saved === 'halle' && /Umschlag/.test(r.notiz), r);
  r = await p.evaluate(() => window.__said.filter(s => /Brandt|Niemand weiß|jemand, wo ich bin/.test(s)).slice(-2));
  check('Intro reagiert auf Bürogespräche', r.some(s => /Wenigstens weiß jemand/.test(s)), r);

  // 7. Finale: Clara kennt die Bürogespräche
  r = await p.evaluate(async () => {
    window.__said = [];
    RH.S.f.sanctumVisited = true; RH.dbg.goto('sanktum', 5, 7);
    await RH.CS.confront();
    return { ending: RH.S.f.ending, lines: window.__said.filter(s => /Umschlag|Reporterin/.test(s)).length };
  });
  check('Konfrontation mit Büro-Folgen', r.ending === 'A' && r.lines === 2, r);

  // 8. Ende, Epilog, Abspann, Rückkehr ins Büro
  await p.evaluate(() => { RH.CS.ending(); });
  await p.waitForFunction(() => RH.top() instanceof RH.Epilogue, null, { timeout: 60000 });
  r = await p.evaluate(() => { const d = JSON.parse(localStorage.getItem(RH.SAVE_KEY)); const a = JSON.parse(localStorage.getItem('rabenhorst_akte1')); return { room: d.room, done: d.f.prologDone, ending: d.f.ending, akte1: a && a.ending, office: a && a.office, lines: RH.top().lines.length }; });
  check('Hub-Spielstand und Übergabe-Datensatz', r.room === 'buero' && r.done && r.akte1 === 'A' && r.office.o_brandt === 'insurance', r);
  await p.evaluate(() => RH.CS.afterCredits());
  await p.waitForFunction(() => RH.world && RH.world.id === 'buero' && RH.S.f.o2_intro && !RH.locked(), null, { timeout: 30000 });
  r = await p.evaluate(() => ({ room: RH.world.id, npcs: RH.world.objs.filter(o => o.t === 'npc' && !o.hidden).map(o => o.who + (o.v || '')), inv: RH.S.inv }));
  check('Zurück im Büro (Ende A)', r.room === 'buero' && r.npcs.includes('brandtbandage') && r.npcs.includes('ruth'), r);
  await shot('4_rueckkehr_A');

  // 9. Büro nach allen Enden: Figuren, Objekte, Pinnwand
  for (const e of ['A', 'B', 'C', 'D', 'E']) {
    r = await p.evaluate(async e => {
      const keep = { o_press: 'deal', o_brandt: 'insurance', o_lindner: 'left', o_greta: 'told' };
      RH.dbg.office(e); Object.assign(RH.S.f, keep);
      const w = RH.world; w.syncObjs();
      const fails = [];
      for (const o of w.objs) { if (!o.act || o.hidden || o.id === 'pinnwand') continue; try { await o.act(o, w); } catch (err) { fails.push(o.id + ': ' + err.message); } }
      const pr = RH.openPinboard(); const pb = RH.top();
      for (const it of pb.items) await pb.open(it);
      const cards = pb.items.map(i => i.id); pb.close(); await pr;
      return { npcs: w.objs.filter(o => o.t === 'npc' && !o.hidden).map(o => o.who), desk: w.obj('brandtdesk').state, fails, cards, o2: Object.keys(RH.S.f).filter(k => k.startsWith('o2_')) };
    }, e);
    const expBrandt = e === 'A', expRuth = e !== 'E';
    check('Büro nach Ende ' + e, !r.fails.length && r.npcs.includes('brandt') === expBrandt && r.npcs.includes('ruth') === expRuth && r.cards.includes('m_akte2') && r.cards.includes('m_lindner') && r.cards.includes('m_freitagszug') === expRuth, r);
  }
  await p.evaluate(() => { RH.dbg.office('C'); RH.S.f.o2_files = true; });
  await shot('5_buero_C');
  await p.evaluate(() => { RH.openPinboard(); });
  await shot('6_pinnwand_nachher');

  // 10. Speichern und Fortsetzen im Büro
  r = await p.evaluate(() => { RH.top().close(); RH.saveGame(); const d = RH.readSave(); RH.continueGame(d); return { room: RH.world.id, done: RH.S.f.prologDone }; });
  check('Fortsetzen im Büro', r.room === 'buero' && r.done, r);

  console.log('OUT', OUT);
  console.log('ERRS', errs.join('\n'));
  await b.close();
})();
