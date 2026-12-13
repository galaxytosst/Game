const { chromium } = require('playwright');
// Prüft pro Raum: alle Objekte erreichbar, alle Aktionen laufen ohne Fehler
// Aufruf: node tests/reachability.js   Erwartet: unreachable [], fails []; "sanktum exit 1" ist beabsichtigt (Gitter), Keller wird mangels Ausgang übersprungen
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
  const res = await p.evaluate(async () => {
    RH.dbg.start();
    const out = { unreachable: [], acts: 0, fails: [], exitsBlocked: [] };
    RH.say = async () => {}; RH.corvus = async () => {}; RH.showDoc = async (id) => { if (typeof id === 'string' && !RH.DOCS[id]) out.fails.push('MISSING DOC ' + id); };
    RH.choose = async () => 0; RH.puzzle = async () => false; RH.openPinboard = async () => {};
    // Nebenfälle: Fallakte, Fallstart und Lösungsbogen nicht öffnen (eigener Test: tests/cases.js)
    RH.openCaseFile = async () => null; RH.startCase = async () => {}; RH.caseExit = async () => {};
    RH.wait = async () => {};
    const rooms = Object.keys(RH.ROOMS).filter(r => r !== 'vorplatz' && !r.startsWith('a2_')); // Akte II: tests/akte2.js
    for (const r of rooms) {
      const w = RH.world; w.load(r, 8 * 16, 8 * 16, 0);
      // Startpunkt: erster Ausgang als Referenz, sonst Raumzentrum
      const def = w.def, tiles = w.tiles;
      const free = (x, y) => !w.boxBlocked(x, y);
      // sammle begehbare Gitterpunkte (Schritt 4 px)
      const S = 4, W2 = Math.ceil(w.pw / S), H2 = Math.ceil(w.ph / S);
      const grid = []; for (let j = 0; j < H2; j++) { grid[j] = []; for (let i = 0; i < W2; i++) grid[j][i] = free(i * S + 2, j * S + 2); }
      // Startzelle: ein Ausgang, dessen Mitte frei ist, sonst größte Region
      const seeds = [];
      for (const e of (def.exits || [])) {
        const cx = (e.x + (e.w || 1) / 2) * 16, cy = (e.y + (e.h || 1) / 2) * 16;
        // nimm einen freien Punkt nahe dem Ausgang
        let best = null;
        for (let dj = -6; dj <= 6 && !best; dj++) for (let di = -6; di <= 6 && !best; di++) { const i = Math.floor(cx / S) + di, j = Math.floor(cy / S) + dj; if (grid[j] && grid[j][i]) best = [i, j]; }
        seeds.push(best);
      }
      const start = seeds.find(s => s);
      if (!start) continue;
      const seen = grid.map(row => row.map(() => false)); const q = [start]; seen[start[1]][start[0]] = true;
      while (q.length) { const [i, j] = q.shift(); for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = i + di, b2 = j + dj; if (grid[b2] && grid[b2][a] && !seen[b2][a]) { seen[b2][a] = true; q.push([a, b2]); } } }
      seeds.forEach((s, k) => { if (s && !seen[s[1]][s[0]]) out.exitsBlocked.push(r + ' exit ' + k); });
      // Objekte: erreichbar, wenn ein begehbarer Punkt im Umkreis 20px der Trefferbox liegt
      for (const o of w.objs) {
        if (!o.act || o.hidden) continue;
        const hr = o.hitRect; let ok = false;
        for (let y = hr.y - 14; y <= hr.y + hr.h + 14 && !ok; y += S) for (let x = hr.x - 14; x <= hr.x + hr.w + 14 && !ok; x += S) { const i = Math.floor(x / S), j = Math.floor(y / S); if (seen[j] && seen[j][i]) ok = true; }
        if (!ok) out.unreachable.push(r + ':' + o.t + '@' + o.x + ',' + o.y);
      }
      // Alle act-Funktionen ausführen
      for (const o of w.objs) {
        if (!o.act) continue;
        try { await o.act(o, w); out.acts++; } catch (e) { out.fails.push(r + ':' + o.t + ' -> ' + e.message); }
      }
      // Critter-Update einige Sekunden
      for (let i = 0; i < 400; i++) RH.critters.update(w, 0.05, true);
    }
    out.detail = RH.detailCount();
    return out;
  });
  console.log(JSON.stringify(res, null, 1));
  console.log('ERRS', errs.join('\n'));
  await b.close();
})();
