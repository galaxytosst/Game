const { chromium } = require('playwright');
// Uhrturm-Überfall: Nach dem Schuss gibt es keine Teleportation; Funde nur durch Untersuchen (Leiche, Karte)
// Aufruf: node tests/tower_loot.js   Erwartet: Zeilen "ok", ERRS leer.
const path = require('path');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
(async () => {
  const b = await chromium.launch();
  const errs = [], ok = (c, m) => console.log((c ? 'ok ' : 'FAIL ') + m);
  for (const outcome of ['shot', 'spared']) {
    const p = await b.newPage({ viewport: { width: 800, height: 450 } });
    p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + e.stack));
    await p.goto(URL);
    await p.waitForTimeout(300); await p.keyboard.press('Enter');
    await p.evaluate(() => { RH.dbg.start(); RH.S.f.towerUnlocked = true; RH.enterTower(0); });
    await p.waitForTimeout(1200);
    await p.evaluate(() => { const t = RH.tower; t.p.x = 130; t.p.y = RH.TOWER_LEVEL_Y[2]; t.p.dir = 2; RH.S.f.gearsSolved = true; });
    await p.waitForTimeout(2400);
    const before = await p.evaluate(() => ({ x: RH.tower.p.x, y: RH.tower.p.y }));
    await p.evaluate(o => { RH.tower.ambush.intro = 0; RH.tower.ambushResolve(o); }, outcome);
    await p.evaluate(() => { RH.say = async () => {}; RH.showDoc = async () => {}; RH.corvus = async () => {}; });
    // Dialoge der laufenden Szene wegklicken
    for (let i = 0; i < 16; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(450); if (await p.evaluate(() => !RH.locked() && RH.top() === RH.tower)) break; }
    const after = await p.evaluate(() => ({ x: RH.tower.p.x, y: RH.tower.p.y, inv: RH.S.inv.slice(), card: RH.S.f.cardPos }));
    ok(after.x === before.x && after.y === before.y, outcome + ': keine Teleportation (' + before.x + ',' + before.y + ' → ' + after.x + ',' + after.y + ')');
    ok(!after.inv.includes('ordensring') && !after.inv.includes('visitenkarte'), outcome + ': Funde noch nicht im Inventar');
    if (outcome === 'shot') {
      await p.evaluate(() => { const t = RH.tower; t.p.x = 150; t.p.y = RH.TOWER_LEVEL_Y[0]; t.p.climb = false; });
      await p.waitForTimeout(300); await p.keyboard.press('e'); await p.waitForTimeout(400);
      for (let i = 0; i < 6; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
      ok(await p.evaluate(() => RH.has('ordensring') && RH.S.f.bodySearched), 'shot: Ring erst nach dem Durchsuchen der Leiche');
    } else {
      ok(!!after.card, 'spared: Karte liegt am Boden');
      await p.evaluate(k => { const t = RH.tower; t.p.x = k.x; t.p.y = k.y; t.p.climb = false; }, after.card);
      await p.waitForTimeout(300); await p.keyboard.press('e'); await p.waitForTimeout(400);
      for (let i = 0; i < 6; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); }
      ok(await p.evaluate(() => RH.has('visitenkarte') && RH.S.f.cardTaken), 'spared: Karte erst nach dem Aufheben im Inventar');
    }
    await p.close();
  }
  console.log('ERRS', errs.join('\n'));
  await b.close();
})();
