const { chromium } = require('playwright');
// Akte II: alle Räume in beiden Phasen rendern (Abend und Nacht), Screenshots nach $OUT.
// Aufruf: node tests/akte2_rooms.js   Erwartet: ERRDIV leer, ERRS leer.
const path = require('path'), os = require('os'), fs = require('fs');
const URL = 'file://' + path.resolve(__dirname, '..', 'index.html') + '?debug';
const OUT = process.env.OUT || fs.mkdtempSync(path.join(os.tmpdir(), 'rabenhorst-'));
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 800, height: 450 } });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
  p.on('pageerror', e => errs.push('PAGEERR: ' + e.message + '\n' + e.stack));
  await p.goto(URL);
  await p.waitForTimeout(300); await p.keyboard.press('Enter');
  if (process.env.AMB) await p.evaluate(() => { window.__ambient = true; });
  const day = ['a2_speicher', 'a2_vorgarten', 'a2_halle', 'a2_salon', 'a2_speise', 'a2_winter', 'a2_biblio', 'a2_kueche'];
  const nightR = ['a2_halle', 'a2_salon', 'a2_speise', 'a2_winter', 'a2_biblio', 'a2_kueche', 'a2_flur', 'a2_kind', 'a2_schlaf', 'a2_turm', 'a2_keller', 'a2_kammer'];
  const only = process.env.ROOM;
  for (const [ph, list] of [[1, day], [2, nightR]]) {
    for (const r of list) {
      if (only && r !== only) continue;
      await p.evaluate(([r, ph]) => {
        RH.dbg.akte2(ph === 1 ? 1 : 2);
        const fl = RH.S.f;
        if (ph === 1) Object.assign(fl, { a2_inside: true, a2_masked: true, a2_summoned: true });
        if (r === 'a2_keller') Object.assign(fl, { a2_wineSolved: true });
        if (r === 'a2_kammer') Object.assign(fl, { a2_kammerIntro: true, a2_phase: 3 });
        if (r === 'a2_speicher') fl.a2_phase = 0;
        const sp = RH.ROOMS[r].spawn; RH.world.load(r, sp[0], sp[1], 3);
        if (window.__ambient) Object.defineProperty(RH.world.def, 'ambient', { value: [190, 190, 200], configurable: true, writable: true });
      }, [r, ph]);
      await p.waitForTimeout(500);
      await p.screenshot({ path: OUT + '/a2_' + ph + '_' + r + '.png' });
    }
  }
  const err = await p.evaluate(() => document.getElementById('err').textContent);
  console.log('OUT:', OUT);
  console.log('ERRDIV:', err);
  console.log('ERRS:', errs.join('\n'));
  await b.close();
})();
