const { chromium } = require('playwright');
// Logischer Komplettdurchlauf: alle Rätsel, Überfall im Turm (verschont), Finale mit Ende V
// Aufruf: node tests/playthrough.js   Erwartet: seals 7, diary 12 Seiten, ending E, ERRS leer. Dauer ca. 1,5 Min.
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 450 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); if (m.text().startsWith('LOG')) console.log(m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + '\n' + e.stack));
  await p.goto(URL);
  await p.waitForTimeout(300);
  const res = await p.evaluate(async () => {
    const log = (...a) => console.log('LOG', ...a);
    RH.say = async () => {}; RH.corvus = async () => {};
    RH.choose = async (q, opts) => { if (q && q.startsWith('Urteilen')) { log('options', opts.length); return opts.length - 1; } return 0; };
    const origDoc = RH.showDoc;
    RH.showDoc = async (id, o) => { if (typeof id === 'string' && !(o && o.noJournal) && !RH.S.docs.includes(id)) RH.S.docs.push(id); if (typeof id === 'string' && !RH.DOCS[id]) log('MISSING DOC', id); };
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const P = RH.PUZZLES;
    const solvers = {
      clock: async p => { p.h = 2; p.m = 50; await p.push(); },
      lock: async (p, o) => { p.val = o.answer.split('').map(ch => p.chars.indexOf(ch)); p.tryOpen(); },
      catalog: async p => { p.pull(2); p.close(true); },
      books: async p => { await p.pull(0); await p.pull(2); await p.pull(4); },
      duerer: async p => p.close(true), photo: async p => p.close(true), atlas: async p => p.close(true), cipher: async p => p.close(true),
      seating: async p => { p.seats = RH.SEAT_SOLUTION.slice(); p.check(); },
      riddle: async p => { for (const a of ['Karte', 'Echo', 'Name', 'Schweigen']) { p.input = a; await p.submit(); } },
      piano: async p => { for (const m of [69, 63, 72, 71, 76]) { const pc = m % 12; p.play({ m, pc }); } },
      gears: async p => { p.placed = [3, 0, 2, -1, -1]; await p.release(); },
      jugs: async p => { for (const [a, bb] of [[0,1],[1,2],[2,0],[1,2],[0,1],[1,2]]) { p.clickJug(a); p.clickJug(bb); } log('jugs', p.v.join()); p.clickJug(1); p.clickTray(); },
      telescope: async p => { p.a = 4; p.b = 4; await p.aim(); },
      sealdoor: async p => { RH.ARTS.forEach((a, i) => { p.clickSeal(a); p.clickSlot(i); }); }
    };
    const used = [];
    RH.puzzle = (name, o) => { const pz = new P[name](o || {}); const pr = pz.open(); used.push(name); setTimeout(() => solvers[name](pz, o), 50); return pr.then(v => { log('puzzle', name, v); return v; }); };
    RH.dbg.start();
    RH.S.f.readLetter = false; RH.S.f.metCorvus = false;
    const w = RH.world;
    const go = r => w.load(r, 6 * 16 + 8, 7 * 16 - 2, 0);
    const act = async (id) => { const o = w.obj(id); if (!o) { log('NO OBJ', w.id, id); return; } await o.act(o, w); };
    const exit = async (to) => { const e = w.def.exits.find(e => e.to === to); if (e.cond && !e.cond()) { await e.deny(); await sleep(1200); } };
    go('halle'); await act('tisch'); await act('uhr'); await act('garderobe'); await act('leuchter');
    await exit('arbeitszimmer'); log('room', w.id);
    go('arbeitszimmer'); await act('sessel'); await act('kaefig'); await act('schreibtisch'); await act('kamin'); await act('globus');
    go('halle'); await exit('bibliothek'); go('bibliothek');
    await act('pult'); await act('katalog'); await act('vitrine'); await act('gregal'); await act('vitrine'); await act('lesetisch'); await act('regal3');
    go('arbeitszimmer'); await act('stich'); await act('portrait');
    go('halle'); await exit('speisesaal'); go('speisesaal'); await act('kessler'); await act('tafel'); await act('anrichte');
    go('halle'); await exit('innenhof'); go('innenhof'); await act('redner'); await act('schuppen'); await act('bank');
    const te = w.def.exits.find(e => e.cond && !e.to && e.y === 4); await te.deny(); await sleep(1500);
    log('top after tower enter', RH.top().id);
    const T = RH.tower; await T.objs.find(o => o.id === 'doorMid').act(); await sleep(1500);
    log('after doorMid', RH.top() === w, w.id);
    go('innenhof'); await exit('kapelle'); go('kapelle');
    for (const m of ['M1','M2','M3','M4','M5']) await act(m);
    log('beam', JSON.stringify(RH.traceBeam().hit));
    await act('bank6');
    go('galerie'); await act('clara'); await exit('halle'); 
    go('musikzimmer'); await act('fluegel'); await act('bank'); await act('pult');
    go('galerie'); await exit('labor'); go('labor'); await act('werkbank'); await act('schrank');
    go('galerie'); const ge = w.def.exits.find(e => e.dir === 'right'); await ge.deny(); await sleep(1500);
    const T2 = RH.tower; await T2.objs.find(o => o.id === 'clockwork').act(); await T2.objs.find(o => o.id === 'page').act(); await sleep(300); log('ambush state', !!T2.ambush); if (T2.ambush) { T2.ambush.intro = 0; T2.ambushResolve('spared'); await sleep(1500); } log('ambush flag', RH.S.f.ambush);
    await T2.objs.find(o => o.id === 'doorMid').act(); await sleep(1500);
    go('observatorium'); await act('teleskop'); await act('sockel'); await act('atlas');
    go('labor'); await act('dunkel');
    go('observatorium'); await act('teleskop');
    go('krypta'); await act('sarg'); await act('tor'); await act('kessler');
    go('sanktum'); await act('buch'); await act('hebel');
    const S = RH.S;
    const out = { seals: RH.sealCount(), diary: S.diary.slice().sort().join(), inv: S.inv.join(), f: S.f, clock: RH.clockText(), used: used.join(), hints: RH.activeHints().map(h => h.id) };
    const se = w.def.exits.find(e => e.y === 1); await se.deny(); await sleep(500);
    return out;
  });
  console.log(JSON.stringify(res, null, 1).slice(0, 3000));
  await p.waitForTimeout(16000);
  await p.screenshot({ path: OUT + '/end1.png' });
  console.log('ERRS:\n' + errs.join('\n'));
  await b.close();
})();
