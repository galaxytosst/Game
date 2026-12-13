const { chromium } = require('playwright');
// Konfrontation im Sanktum und alle fünf Epiloge
// Aufruf: node tests/endings.js   Erwartet: A-E mit je 8 bis 9 Zeilen, ERRS leer
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 450 } });
  const errs = [];
  p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + e.stack));
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(URL);
  await p.waitForTimeout(300); await p.keyboard.press('Enter');
  await p.evaluate(() => { RH.dbg.start(); RH.S.f.sanctumVisited = true; RH.S.f.claraSeen = true; RH.dbg.goto('sanktum', 5, 7); RH.world.player.dir = 3; });
  await p.waitForTimeout(700); await p.screenshot({ path: OUT + '/s1_sanctum.png' });
  // run confront with auto dialogs, choose ending C
  const r = await p.evaluate(async () => {
    RH.say = async () => {}; RH.corvus = async () => {}; RH.showDoc = async () => {};
    const out = {};
    RH.choose = async (q, o) => { out.opts = o; return 2; };
    RH.S.f.claraSeen = false;
    await RH.CS.confront();
    out.f = { ending: RH.S.f.ending, brandtGone: RH.S.f.brandtGone, lever: RH.S.f.leverPulled };
    return out;
  });
  console.log(JSON.stringify(r));
  await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/s2_after.png' });
  for (const e of ['A','B','C','D','E']) {
    await p.evaluate(e => { RH.S.f.ending = e; RH.S.diary = ['d1','d2','d3','d4','d5','d6','d7','d8','d9','d10','d11','d12']; RH.S.f.ambush = 'stabbed'; RH.scenes.length = 0; RH.push(new RH.Epilogue()); }, e);
    await p.waitForTimeout(400);
    const n = await p.evaluate(() => RH.top().lines.length);
    console.log(e, 'lines', n);
  }
  await p.screenshot({ path: OUT + '/s3_epi.png' });
  console.log('ERRS', errs.join('\n'));
  await b.close();
})();
