const { chromium } = require('playwright');
// Smoke-Test: Titelbild und alle Räume rendern (Screenshots nach $OUT)
// Aufruf: node tests/smoke_rooms.js   (OUT=/pfad für Screenshots, sonst Temp-Ordner)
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
  await p.waitForTimeout(800);
  await p.screenshot({ path: OUT + '/00_title.png' });
  await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await p.screenshot({ path: OUT + '/01_title_menu.png' });
  const rooms = ['buero','buero_voss','buero_brandt','halle','arbeitszimmer','bibliothek','speisesaal','innenhof','kapelle','krypta','sanktum','galerie','musikzimmer','labor','observatorium','vorplatz'];
  await p.evaluate(() => RH.dbg.start());
  for (const r of rooms) {
    await p.evaluate(r => { RH.dbg.goto(r, 6, 6); RH.S.f.metCorvus = true; }, r);
    await p.waitForTimeout(400);
    await p.screenshot({ path: OUT + '/r_' + r + '.png' });
  }
  const err = await p.evaluate(() => document.getElementById('err').textContent);
  console.log('ERRDIV:', err);
  console.log(errs.join('\n'));
  await b.close();
})();
