const { chromium } = require('playwright');
// Akte II: Start über die Pinnwand, kompletter Durchlauf mit allen Gesprächen und Rätseln,
// Erreichbarkeit aller Objekte (Abend und Nacht), echte Rätsel-Nahansichten, drei Enden, Rückkehr ins Büro.
// Aufruf: node tests/akte2.js   Erwartet: alle Zeilen "ok", ERRS leer. Dauer ca. 1,5 Min.
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 450 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); if (m.text().startsWith('LOG')) console.log(m.text().slice(4)); });
  p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + '\n' + e.stack));
  await p.goto(URL);
  await p.waitForTimeout(300); await p.keyboard.press('Enter');
  const shot = async n => { await p.waitForTimeout(250); await p.screenshot({ path: OUT + '/akte2_' + n + '.png' }); };
  const check = (name, ok, info) => console.log((ok ? 'ok   ' : 'FAIL ') + name + (info !== undefined ? '  ' + JSON.stringify(info) : ''));
  const idle = () => p.waitForFunction(() => !RH.locked() && !(RH.world && RH.world.busyTransition), null, { timeout: 60000 });

  await p.evaluate(() => {
    localStorage.clear();
    window.__said = [];
    RH.__say = RH.say; RH.__choose = RH.choose; RH.__puzzle = RH.puzzle; RH.__showDoc = RH.showDoc;
    RH.say = async (t, o) => { window.__said.push(((o && o.who) || '') + ': ' + t); };
    RH.showDoc = async (id) => { if (typeof id === 'string') { if (!RH.DOCS[id]) window.__said.push('MISSING DOC ' + id); else { void RH.DOCS[id].text; if (!RH.S.docs.includes(id)) RH.S.docs.push(id); } } };
    window.__coat = 0; window.__tafel = 0; window.__end = 'A';
    window.__answers = { 'Kemper wartet': 0, 'Die Stimme hinter der Tür': 0, 'Die Köchin wartet': 0, 'Agathe Thorwald wartet': 1, 'Ilse Thorwald': 0, 'Thorwald legt die Hand': 0, 'Genauer nachdenken': 1, 'Die Lösung nachlesen': 1, 'Diesen Fall übernehmen': 1, 'Zurück zum Tatort': 1 };
    // Wartezeiten in Abläufen verkürzen
    RH.__wait = RH.wait; RH.wait = s => new Promise(r => setTimeout(r, Math.min(s * 1000, 40)));
    RH.choose = async (q, opts) => {
      if (q && q.startsWith('Welchen Mantel')) return window.__coat < 6 ? window.__coat++ : 6;
      if (q && q.startsWith('Auf der Tafel')) return window.__tafel++ % 3;
      if (q && q.startsWith('Der Ton wird tiefer')) return { A: 0, B: 1, C: 2 }[window.__end];
      for (const k in window.__answers) if (q && q.startsWith(k)) return window.__answers[k];
      return 0;
    };
    // Rätsel: wie gelöst (setzt dieselben Flags wie die Nahansichten)
    window.__pz = [];
    RH.puzzle = async (name, opts) => {
      window.__pz.push(name + (opts && opts.answer ? ':' + opts.answer : ''));
      const f = RH.S.f;
      ({ phono: () => { f.a2_phonoDone = true; }, klopfen: () => { f.a2_heardKnock = true; }, radio: () => { f.a2_radioDone = true; }, glyphe: () => { f.a2_glyphSolved = true; }, wein: () => { f.a2_wineSolved = true; }, namen: () => { f.a2_namesDone = true; f.a2_woke = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }; } }[name] || (() => {}))();
      return true;
    };
    window.__in = async (room) => { const w = RH.world; if (w.id !== room) { const sp = RH.ROOMS[room].spawn; w.load(room, sp[0], sp[1], 3); } };
    window.__act = async (room, id) => { await window.__in(room); const o = RH.world.obj(id); if (!o) throw new Error('Objekt fehlt: ' + room + ':' + id); RH.world.syncObjs(); await o.act(o, RH.world); };
  });

  // 1. Büro nach dem Prolog, Pinnwand: Akte II ist spielbar
  let r = await p.evaluate(() => { RH.dbg.office('B'); const m = RH.MISSIONS.find(m => m.id === 'akte2'); return { start: !!m.start, running: m.running(), avail: RH.missionsAvailable().map(m => m.id) }; });
  check('Akte II an der Pinnwand spielbar', r.start && !r.running && r.avail.includes('akte2') && !r.avail.includes('akte3'), r);
  await p.evaluate(() => { RH.MISSIONS.find(m => m.id === 'akte2').start(); });
  await p.waitForFunction(() => RH.world.id === 'a2_speicher' && !RH.locked(), null, { timeout: 60000 });
  r = await p.evaluate(() => ({ room: RH.world.id, phase: RH.S.f.a2_phase, saved: JSON.parse(localStorage.getItem(RH.SAVE_KEY)).room, tabs: RH.journalTabs(), hints: RH.activeHints().map(h => h.id) }));
  check('Speicherstadt', r.room === 'a2_speicher' && r.phase === 0 && r.saved === 'a2_speicher' && r.tabs[2] === 'Walzen' && r.hints.includes('a_leiche'), r);
  await shot('1_speicher');

  // 2. Leiche, Kontor, Walze
  r = await p.evaluate(async () => {
    await window.__act('a2_speicher', 's_lassen');
    await window.__act('a2_speicher', 's_kontor');
    for (const id of ['s_fenster', 's_winde', 's_luke', 's_kiste', 's_tafel']) await window.__act('a2_speicher', id);
    await RH.openHints();
    const f = RH.S.f;
    return { seal: RH.has('siegel_acht'), key: RH.has('kontorschluessel'), phono: f.a2_phonoDone, walzen: f.a2_walzen, docs: ['a2_lassen', 'a2_siegel', 'a2_einladung', 'a2_telegramm'].every(d => RH.S.docs.includes(d)) };
  });
  check('Toter, Siegel, Walze, Phonograph', r.seal && r.key && r.phono && r.walzen.includes('w1') && r.docs, r);

  // 3. Fahrt zur Villa, Kennwort
  await p.evaluate(() => { RH.run(() => window.__act('a2_speicher', 's_treppe')); });
  await p.waitForFunction(() => RH.world.id === 'a2_vorgarten' && !RH.locked(), null, { timeout: 60000 });
  await shot('2_vorgarten');
  await p.evaluate(() => { RH.run(() => window.__act('a2_vorgarten', 'v_tuer')); });
  await p.waitForFunction(() => RH.world.id === 'a2_halle' && RH.S.f.a2_inside && !RH.locked(), null, { timeout: 60000 });
  r = await p.evaluate(() => ({ pass: RH.S.f.a2_pass, mask: RH.has('maske') && RH.S.f.a2_masked, phase: RH.S.f.a2_phase }));
  check('Kennwort an der Tür, Maske', r.pass === 'ausculta' && r.mask && r.phase === 1, r);

  // 4. Der Abend: Gäste, Garderobe, Tafel, Ilse, Thorwald
  r = await p.evaluate(async () => {
    const A = window.__act;
    for (const id of ['v_fenster1', 'v_fenster4', 'v_brunnen', 'v_auto1', 'v_auto2']) await A('a2_vorgarten', id);
    await A('a2_halle', 'h_garderobe'); await A('a2_halle', 'h_pult'); await A('a2_halle', 'h_kemper'); await A('a2_halle', 'h_uhr'); await A('a2_halle', 'h_treppe');
    for (const id of ['sa_kamin', 'sa_thorwald', 'sa_ohr', 'sa_rohr', 'sa_fenster', 'sa_fluegel', 'sa_sofa', 'sa_grammo']) await A('a2_salon', id);
    await A('a2_salon', 'g_eule'); await A('a2_salon', 'g_fuchs'); await A('a2_salon', 'g_hase');
    await A('a2_speise', 'sp_tafel'); await A('a2_speise', 'sp_tafel'); await A('a2_speise', 'sp_buffet'); await A('a2_speise', 'g_fledermaus'); await A('a2_speise', 'g_luchs');
    await A('a2_winter', 'w_agathe'); await A('a2_winter', 'w_ilse'); await A('a2_winter', 'w_ilse'); await A('a2_winter', 'w_kanne'); await A('a2_winter', 'w_himmel');
    await A('a2_kueche', 'k_kammer');
    const f = RH.S.f;
    return { talked: Object.keys(f.a2_talked || {}).length, summoned: f.a2_summoned, notes: Object.keys(f.a2_notes || {}).length, coats: Object.keys(f.a2_coats || {}).length, menu: RH.S.docs.includes('a2_menu'), ilse: f.a2_ilseTalk, henny: f.a2_hennyHint };
  });
  check('Gäste, Notizen, Garderobe', r.talked === 6 && r.summoned && r.notes === 6 && r.coats === 6 && r.menu && r.ilse && r.henny, r);
  r = await p.evaluate(async () => { await window.__act('a2_biblio', 'b_thorwald'); await window.__act('a2_biblio', 'b_tisch'); return { met: RH.S.f.a2_thorwaldMet, tempted: RH.S.f.a2_tempted, hints: RH.activeHints().map(h => h.id) }; });
  check('Unterredung mit Thorwald', r.met && r.tempted === true && r.hints.includes('a_mitternacht'), r);
  await p.evaluate(() => { RH.run(() => RH.world.go('a2_salon', 1.5, 6, 2)); });
  await p.waitForFunction(() => RH.S.f.a2_midnight && !RH.locked(), null, { timeout: 60000 });
  r = await p.evaluate(() => ({ phase: RH.S.f.a2_phase, torch: RH.torchOn(), flash: RH.world.def.flashlight, guests: RH.world.objs.filter(o => o.t === 'gast' && !o.hidden).length, music: RH.world.def.music }));
  check('Mitternacht: Licht aus, alle fort', r.phase === 2 && r.torch && r.flash === true && r.guests === 0, r);
  await shot('3_mitternacht');

  // 5. Das leere Haus
  r = await p.evaluate(async () => {
    const A = window.__act, f = RH.S.f;
    await A('a2_halle', 'h_treppe'); const loop = f.a2_loop && RH.world.id === 'a2_halle';
    await A('a2_halle', 'h_pult'); await A('a2_halle', 'h_bild'); await A('a2_halle', 'h_rohr'); await A('a2_halle', 'h_uhr');
    await RH.ROOMS.a2_kueche.onEnter(RH.world);
    await A('a2_kueche', 'k_kammer'); const mask = f.a2_masked;
    await A('a2_kueche', 'k_haken');
    await A('a2_kueche', 'k_kammer'); await A('a2_kueche', 'k_mewes'); await A('a2_kueche', 'k_mewes'); await A('a2_kueche', 'k_mewes');
    for (const id of ['sa_sofa']) await A('a2_salon', id);
    await A('a2_speise', 'sp_buffet'); await A('a2_speise', 'sp_tafel');
    await A('a2_winter', 'w_kaefig'); await A('a2_winter', 'w_kanne');
    await A('a2_biblio', 'b_telefon').catch(() => {});
    return { loop, mask, key: RH.has('dienstbotenschluessel'), zange: RH.has('zange'), desk: RH.has('schreibtischschluessel'), buch: RH.S.docs.includes('a2_garderobenbuch'), walzen: f.a2_walzen.length };
  });
  check('Treppe, Köchin, Zange, Kannenpflanze', r.loop && r.mask === false && r.key && r.zange && r.desk && r.buch && r.walzen === 4, r);
  r = await p.evaluate(async () => {
    const A = window.__act, f = RH.S.f;
    await A('a2_kueche', 'k_treppe');
    await new Promise(res => { const t = setInterval(() => { if (!RH.locked() && RH.world.id === 'a2_flur' && !RH.world.busyTransition) { clearInterval(t); res(); } }, 50); });
    await RH.ROOMS.a2_flur.onEnter(RH.world);
    await RH.ROOMS.a2_kind.onEnter(RH.world);
    for (const id of ['ki_puppen', 'ki_bett', 'ki_bett', 'ki_zeichnung', 'ki_pferd', 'ki_buch', 'ki_puppen']) await A('a2_kind', id);
    for (const id of ['f_bild', 'f_rohr', 'f_bad', 'f_neun']) await A('a2_flur', id);
    await RH.ROOMS.a2_schlaf.onEnter(RH.world);
    for (const id of ['sz_wand', 'sz_sek', 'sz_frisier', 'sz_bett', 'sz_uhr']) await A('a2_schlaf', id);
    await RH.ROOMS.a2_turm.onEnter(RH.world);
    for (const id of ['t_radio', 't_schiff', 't_fenster', 't_bett', 't_kiste']) await A('a2_turm', id);
    return { up: f.a2_upstairs, doll: f.a2_dollSolved, glyph: f.a2_ilseGlyph, ninth: f.a2_ninth, sec: f.a2_secOpen, turm: RH.has('turmschluessel'), radio: f.a2_radioDone, walzen: f.a2_walzen.length, klopf: RH.S.docs.includes('a2_klopfen'), morse: RH.S.docs.includes('a2_pfadfinder') };
  });
  check('Obergeschoss: Puppenhaus, Klopfen, Sekretär, Radio', r.up && r.doll && r.glyph && r.ninth === 2 && r.sec && r.turm && r.radio && r.walzen === 7 && r.klopf && r.morse, r);
  r = await p.evaluate(async () => {
    const A = window.__act, f = RH.S.f;
    await A('a2_halle', 'h_biblio');
    await new Promise(res => { const t = setInterval(() => { if (!RH.locked() && RH.world.id === 'a2_biblio' && !RH.world.busyTransition) { clearInterval(t); res(); } }, 50); });
    for (const id of ['b_tisch', 'b_schrank', 'b_schrank', 'b_schrank', 'b_regal', 'b_tafel', 'b_globus', 'b_morse', 'b_telefon']) await A('a2_biblio', id);
    await A('a2_kueche', 'k_keller');
    await new Promise(res => { const t = setInterval(() => { if (!RH.locked() && RH.world.id === 'a2_keller' && !RH.world.busyTransition) { clearInterval(t); res(); } }, 50); });
    await A('a2_keller', 'ke_regal');
    return { biblio: f.a2_biblioOpen, desk: f.a2_deskOpen, glyph: f.a2_glyphSolved, clara: RH.S.docs.includes('a2_clara'), cellar: f.a2_cellarOpen, wine: f.a2_wineSolved, walzen: f.a2_walzen.length, kemper: !RH.world.obj('ke_kemper').hidden, pz: window.__pz };
  });
  check('Bibliothek, Schrift, Keller, Weinregal', r.biblio && r.desk && r.glyph && r.clara && r.cellar && r.wine && r.walzen === 9 && r.kemper && r.pz.includes('lock:2312') && r.pz.includes('lock:STILLE') && r.pz.includes('lock:ELBE'), r);
  await shot('4_keller');

  // 6. Kemper: Licht verrät, Dunkelheit nicht
  r = await p.evaluate(async () => {
    const w = RH.world, f = RH.S.f;
    f.torchOff = false; w.player.x = 8 * 16; w.player.y = 5 * 16; w.syncObjs();
    await new Promise(res => setTimeout(res, 300));
    await new Promise(res => { const t = setInterval(() => { if (!RH.locked()) { clearInterval(t); res(); } }, 50); });
    const pushed = w.player.x < 4 * 16 && f.a2_kemperTries === 1;
    const blocked = !w.def.exits[1].cond();
    f.torchOff = true;
    const open = w.def.exits[1].cond();
    return { pushed, blocked, open };
  });
  check('Kemper: Lampe an wird entdeckt, Lampe aus kommt vorbei', r.pushed && r.blocked && r.open, r);
  await p.evaluate(() => { RH.run(() => RH.world.go('a2_kammer', 8.5, 9, 3)); });
  await p.waitForFunction(() => RH.world.id === 'a2_kammer' && RH.S.f.a2_kammerIntro && !RH.locked(), null, { timeout: 60000 });
  await p.evaluate(() => { RH.S.f.torchOff = false; });
  await shot('5_kammer');
  r = await p.evaluate(async () => { const f = RH.S.f; await window.__act('a2_kammer', 'km_walze'); await window.__act('a2_kammer', 'km_trichter'); await window.__act('a2_kammer', 'km_rad'); await window.__act('a2_kammer', 'km_ilse'); return { phase: f.a2_phase, passed: f.a2_kemperPassed, walzen: f.a2_walzen.length, hints: RH.activeHints().map(h => h.id) }; });
  check('Hörkammer', r.phase === 3 && r.passed && r.walzen === 10 && r.hints.includes('n_namen'), r);
  // Spielstand für weitere Enden sichern
  await p.evaluate(() => { window.__snap = JSON.stringify(RH.S); });

  // 7. Ende A, Epilog, Rückkehr ins Büro
  await p.evaluate(() => { RH.run(() => window.__act('a2_kammer', 'km_eule')); });
  await p.waitForFunction(() => RH.top() instanceof RH.Epilogue2, null, { timeout: 60000 });
  r = await p.evaluate(() => ({ end: RH.S.f.a2_end, lines: RH.top().lines.length, all10: RH.top().lines.some(l => /Alle zehn Walzen/.test(l)) }));
  check('Ende A und Epilog', r.end === 'A' && r.lines >= 6 && r.all10, r);
  await shot('6_epilog');
  await p.evaluate(() => { const e = RH.top(); e.stage = 1; e.t = 2; });
  await shot('7_statistik');
  await p.evaluate(() => { RH.A2.backToOffice(); });
  await p.waitForFunction(() => RH.world && RH.world.id === 'buero_voss' && RH.S.f.a2_done && !RH.locked(), null, { timeout: 60000 });
  r = await p.evaluate(() => {
    const m = RH.MISSIONS.find(m => m.id === 'akte2');
    const rec = JSON.parse(localStorage.getItem('rabenhorst_akte2') || 'null');
    return { room: RH.world.id, done: m.done(), stamp: m.stamp(), akte3: RH.missionsAvailable().some(m => m.id === 'akte3'), items: RH.S.inv, rec: rec && rec.end, ilse: rec && rec.ilse, saved: JSON.parse(localStorage.getItem(RH.SAVE_KEY)).room, greta: RH.caseTopics('greta').some(t => t.id === 'a2_hamburg') };
  });
  check('Zurück im Büro, Übergabe Akte III', r.room === 'buero_voss' && r.done && r.akte3 && r.items.join() === 'taschenlampe,revolver' && r.rec === 'A' && r.ilse === 'gerettet' && r.saved === 'buero_voss' && r.greta, r);
  r = await p.evaluate(async () => { const pr = RH.__openPinboard ? null : null; const real = RH.openPinboard; const prom = real(); const pb = RH.top(); const ids = pb.items.map(i => i.id); for (const it of pb.items) await pb.open(it); pb.close(); await prom; void pr; return ids; });
  check('Pinnwand nach Akte II', r.includes('m_akte2') && r.includes('m_akte3') && r.includes('akte1'), r);
  await p.evaluate(() => { RH.openPinboard(); });
  await shot('8_pinnwand');
  await p.evaluate(() => RH.top().close());

  // 8. Enden B und C
  for (const e of ['B', 'C']) {
    await p.evaluate(e => {
      window.__end = e;
      const d = JSON.parse(window.__snap);
      RH.continueGame(d, { quiet: true });
      RH.run(() => window.__act('a2_kammer', 'km_luchs'));
    }, e);
    await p.waitForFunction(() => RH.top() instanceof RH.Epilogue2, null, { timeout: 60000 });
    r = await p.evaluate(() => ({ end: RH.S.f.a2_end, first: RH.top().lines[0].slice(0, 40) }));
    check('Ende ' + e, r.end === e, r);
  }
  r = await p.evaluate(() => ['A', 'B', 'C'].map(k => !!RH.settings['a2end' + k]));
  check('Drei Enden gespeichert', r.every(Boolean), r);

  // 9. Echte Rätsel-Nahansichten lösen
  r = await p.evaluate(async () => {
    RH.puzzle = RH.__puzzle; RH.choose = RH.__choose; RH.wait = RH.__wait;
    RH.dbg.akte2(1); const f = RH.S.f; f.a2_phonoDone = false;
    const out = {};
    const run = async (name, opts, solve) => { const pr = RH.puzzle(name, opts); await new Promise(r => setTimeout(r, 50)); const pz = RH.top(); await solve(pz); return await Promise.race([pr, new Promise(r => setTimeout(() => r('timeout'), 15000))]); };
    out.phono = await run('phono', {}, async pz => { pz.rpm = 160; await pz.start(); });
    RH.dbg.akte2(2); const g = RH.S.f; g.a2_ilseGlyph = true; RH.give('siegel_acht', true);
    out.puppen = await run('puppen', {}, async pz => { pz.pos = { johannes: 0, mama: 7, ilse: 3, kemper: 4, papa: 6 }; await pz.check(); });
    out.puppenFalsch = await (async () => { const pr = RH.puzzle('puppen'); await new Promise(r => setTimeout(r, 50)); const pz = RH.top(); pz.pos = { johannes: 1, mama: 7, ilse: 3, kemper: 4, papa: 6 }; await pz.check(); const open = RH.top() === pz; pz.close(false); await pr; return open; })();
    out.glyphe = await run('glyphe', {}, async pz => { pz.val = 'STILLE'.split('').map(c => RH.LETTERS.indexOf(c)); await pz.check(); });
    out.wein = await run('wein', {}, async pz => { for (const y of [1928, 1921, 1919, 1911]) await pz.pull(y); });
    out.weinReset = await (async () => { const pr = RH.puzzle('wein'); await new Promise(r => setTimeout(r, 50)); const pz = RH.top(); await pz.pull(1928); await pz.pull(1904); const reset = pz.seq.length === 0; pz.close(false); await pr; return reset; })();
    out.radio = await run('radio', {}, async pz => { pz.wl = 1909; pz.set(10); });
    out.klopfen = await run('klopfen', {}, async pz => { await pz.listen(); });
    out.namen = await run('namen', {}, async pz => { pz.pick = [0, 1, 2, 3, 4, 5]; await pz.call(); });
    out.lock = await run('lock', { answer: 'ELBE', chars: RH.LETTERS, key: 'x_lock' }, async pz => { pz.val = 'ELBE'.split('').map(c => RH.LETTERS.indexOf(c)); pz.tryOpen(); });
    out.flags = { glyph: g.a2_glyphSolved, wine: g.a2_wineSolved, radio: g.a2_radioDone, knock: g.a2_heardKnock, names: g.a2_namesDone, phono: f.a2_phonoDone };
    return out;
  });
  check('Rätsel-Nahansichten', r.phono === true && r.puppen === true && r.puppenFalsch === true && r.glyphe === true && r.wein === true && r.weinReset && r.radio === true && r.klopfen === true && r.namen === true && r.lock === true && Object.values(r.flags).every(Boolean), r);
  // Ansicht des Puppenhauses und der Schrift als Screenshot
  await p.evaluate(() => { RH.puzzle('puppen'); });
  await shot('9_puppenhaus'); await p.evaluate(() => RH.top().close(false));
  await p.evaluate(() => { RH.puzzle('glyphe'); });
  await shot('10_schrift'); await p.evaluate(() => RH.top().close(false));
  await p.evaluate(() => { RH.puzzle('namen'); });
  await shot('11_namen'); await p.evaluate(() => RH.top().close(false));
  await p.evaluate(() => { RH.openJournal(3); });
  await shot('12_journal_gaeste'); await p.evaluate(() => RH.pop(RH.top()));

  // 10. Erreichbarkeit und alle Aktionen fehlerfrei (Abend und Nacht)
  r = await p.evaluate(async () => {
    RH.say = async () => {}; RH.showDoc = async () => {}; RH.choose = async () => -1; RH.puzzle = async () => false; RH.wait = async () => {};
    const out = { unreachable: [], fails: [], acts: 0 };
    const DAY = ['a2_speicher', 'a2_vorgarten', 'a2_halle', 'a2_salon', 'a2_speise', 'a2_winter', 'a2_biblio', 'a2_kueche'];
    const NIGHT = ['a2_halle', 'a2_salon', 'a2_speise', 'a2_winter', 'a2_biblio', 'a2_kueche', 'a2_flur', 'a2_kind', 'a2_schlaf', 'a2_turm', 'a2_keller', 'a2_kammer'];
    const SKIP = { s_treppe: 1, s_lassen: 1, v_tuer: 1, v_kemper: 1, h_treppe: 1, f_treppe: 1, km_stuhl: 1, km_rad: 1, km_trichter: 1 };
    for (const [ph, list] of [[1, DAY], [2, NIGHT]]) for (const r of list) {
      RH.dbg.akte2(ph === 1 ? 1 : 2);
      const fl = RH.S.f; if (ph === 1) Object.assign(fl, { a2_inside: true, a2_masked: true, a2_summoned: true }); if (r === 'a2_speicher') fl.a2_phase = 0;
      if (r === 'a2_keller') fl.a2_wineSolved = true; if (r === 'a2_kammer') Object.assign(fl, { a2_kammerIntro: true, a2_phase: 3 });
      const w = RH.world, sp = RH.ROOMS[r].spawn; w.load(r, sp[0], sp[1], 3); w.syncObjs();
      const S = 4, W2 = Math.ceil(w.pw / S), H2 = Math.ceil(w.ph / S);
      const grid = []; for (let j = 0; j < H2; j++) { grid[j] = []; for (let i = 0; i < W2; i++) grid[j][i] = !w.boxBlocked(i * S + 2, j * S + 2); }
      const st = [Math.floor(sp[0] / S), Math.floor((sp[1] - 2) / S)];
      if (!grid[st[1]][st[0]]) out.fails.push(r + ' spawn blockiert');
      const seen = grid.map(row => row.map(() => false)); const q = [st]; seen[st[1]][st[0]] = true;
      while (q.length) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b2 = j + dj; if (grid[b2] && grid[b2][a] && !seen[b2][a]) { seen[b2][a] = true; q.push([a, b2]); } } }
      for (const e of (w.def.exits || [])) { let ok = false; for (let y = e.y * 16 - 8; y <= (e.y + (e.h || 1)) * 16 + 8 && !ok; y += S) for (let x = e.x * 16 - 8; x <= (e.x + (e.w || 1)) * 16 + 8 && !ok; x += S) { const i = Math.floor(x / S), j = Math.floor(y / S); if (seen[j] && seen[j][i]) ok = true; } if (!ok) out.unreachable.push(r + ' exit→' + (e.to || '?')); }
      for (const o of w.objs) {
        if (!o.act || o.hidden) continue;
        const hr = o.hitRect; let ok = false;
        for (let y = hr.y - 14; y <= hr.y + hr.h + 14 && !ok; y += S) for (let x = hr.x - 14; x <= hr.x + hr.w + 14 && !ok; x += S) { const i = Math.floor(x / S), j = Math.floor(y / S); if (seen[j] && seen[j][i]) ok = true; }
        if (!ok) out.unreachable.push(r + ':' + (o.id || o.t));
      }
      for (const o of w.objs.slice()) {
        if (!o.act || o.hidden || o.pass || SKIP[o.id]) continue;
        try { await o.act(o, w); out.acts++; } catch (e) { out.fails.push(r + ':' + (o.id || o.t) + ' -> ' + e.message); }
        if (RH.world.id !== r) { const s2 = RH.ROOMS[r].spawn; RH.world.load(r, s2[0], s2[1], 3); }
      }
    }
    return out;
  });
  check('Erreichbarkeit und Aktionen', !r.unreachable.length && !r.fails.length && r.acts > 100, r);

  const said = await p.evaluate(() => window.__said.filter(s => /MISSING|undefined|\?\?/.test(s)));
  check('Keine fehlenden Texte', !said.length, said);
  const err = await p.evaluate(() => document.getElementById('err').textContent);
  console.log('OUT:', OUT);
  console.log('ERRDIV:', err);
  console.log('ERRS:', errs.join('\n'));
  await b.close();
})();
