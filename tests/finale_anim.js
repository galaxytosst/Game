const { chromium } = require('playwright');
// Finale im Sanktum: Brandt-Animationen aller fünf Enden (Laterne, Feuer, Löschen, Tragen, Verkohlen)
// Aufruf: node tests/finale_anim.js   Erwartet: fünf Zeilen "ok", ERRS leer. Screenshots optional nach $OUT (z. B. OUT=/tmp/x).
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
// Ende → [Auswahlindex, Voraussetzung (Überfall-Ausgang), erwarteter Zustand]
const CASES = {
  A: [0, null, f => f.brandtGone && f.carry === 'burnt' && f.brandtMode === 'slump' && f.fireSpread === 0],
  B: [1, null, f => f.brandtGone && f.carry === true && f.brandtMode === 'slump'],
  C: [2, null, f => !f.brandtGone && !f.carry && f.brandtMode === 'charred' && f.fireSpread > 0],
  D: [3, null, f => f.brandtGone && f.carry === true],
  E: [4, 'spared', f => !f.brandtGone && !f.carry && f.brandtMode === 'slump']
};
(async () => {
  const b = await chromium.launch();
  const errs = [];
  for (const [end, [idx, amb, check]] of Object.entries(CASES)) {
    const p = await b.newPage({ viewport: { width: 800, height: 450 } });
    p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + e.stack));
    await p.goto(URL);
    await p.waitForTimeout(300); await p.keyboard.press('Enter');
    await p.evaluate(([idx, amb]) => {
      RH.dbg.start(); RH.S.f.claraSeen = true; if (amb) RH.S.f.ambush = amb;
      const w = RH.world; w.load('sanktum', 5 * 16 + 8, 8 * 16, 3); w.player.x = 88; w.player.y = 118;
      RH.say = async () => {}; RH.corvus = async () => {}; RH.showDoc = async () => {}; RH.choose = async () => idx;
      window._done = false; RH.run(() => RH.CS.confront()).then(() => { window._done = true; });
    }, [idx, amb]);
    await p.waitForFunction(() => window._done, null, { timeout: 60000 });
    await p.waitForTimeout(400);
    await p.screenshot({ path: path.join(OUT, 'finale_' + end + '.png') });
    const r = await p.evaluate(() => ({ f: JSON.parse(JSON.stringify(RH.S.f)), ending: RH.S.f.ending }));
    console.log((r.ending === end && check(r.f) ? 'ok ' : 'FAIL ') + 'Ende ' + end + ' ' + JSON.stringify({ mode: r.f.brandtMode, gone: r.f.brandtGone, carry: r.f.carry, fire: r.f.fireSpread }));
    await p.close();
  }
  console.log('ERRS', errs.join('\n'));
  console.log('OUT', OUT);
  await b.close();
})();
