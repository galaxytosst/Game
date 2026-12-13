/* =========================================================================
   RABENHORST – Figuren (Spieler, Rabe) und Gegenstandssymbole
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U;

  const PAL = {
    k: '#121014', h: '#2e2420', H: '#4a3a30', s: '#dcb092', S: '#a87a60', e: '#121014',
    t: '#262329', T: '#46404c', o: '#5c5244', O: '#7c705c', D: '#3a3229', i: '#6a1e24', w: '#d8d4c8',
    p: '#26232a', b: '#1e1a18', g: '#c49a3a'
  };
  // Kommissar: Hut, Trenchcoat, Krawatte
  const M8 = s8 => s8;
  const BODY = {
    down: [
      '.....kkkkkk.....', '....kttttttk....', '....kttttttk....', '...kTTTTTTTTk...', '.kkttttttttttkk.',
      '..khsssssssshk..', '..khsesssseshk..', '...kssssssssk...', '...kSssssssSk...', '....kkSSSSkk....',
      '.kkoOOwiiwOOokk.', '.koOOowiiwoOOok.', '.koO' + M8('oooiiooo') + 'Ook.', '.koO' + 'oooooooo' + 'Ook.', '.koO' + 'DDDDDDDD' + 'Ook.',
      '.koO' + 'oooooooo' + 'Ook.', '.ksO' + 'oooooooo' + 'Osk.', '..kD' + 'oooooooo' + 'Dk..', '..kD' + 'oooDDooo' + 'Dk..', '..kkDDDkkDDDkk..'
    ],
    up: [
      '.....kkkkkk.....', '....kttttttk....', '....kttttttk....', '...kTTTTTTTTk...', '.kkttttttttttkk.',
      '..khhhhhhhhhhk..', '..khhhhhhhhhhk..', '...khhhhhhhhk...', '...khSSSSSShk...', '....kkSSSSkk....',
      '.kkoOOooooOOokk.', '.koOOooooooOOok.', '.koO' + 'oooooooo' + 'Ook.', '.koO' + 'oooooooo' + 'Ook.', '.koO' + 'DDDDDDDD' + 'Ook.',
      '.koO' + 'oooDoooo' + 'Ook.', '.ksO' + 'oooDoooo' + 'Osk.', '..kD' + 'oooDoooo' + 'Dk..', '..kD' + 'oooDDooo' + 'Dk..', '..kkDDDkkDDDkk..'
    ],
    side: [
      '.....kkkkkk.....', '....kttttttk....', '....kttttttk....', '....kTTTTTTk....', '..kkttttttttkk..',
      '...khhhhsssssk..', '...khhhsssessk..', '...khhhsssssk...', '....khhSssssk...', '.....kkSSSk.....',
      '....koOwwik.....', '...koOOowik.....', '...koOoooook....', '...koOoooook....', '...koDDDDDDk....',
      '...koOsooook....', '...k' + 'oOSooooo' + 'k...', '...k' + 'Doooooo' + 'k....', '...k' + 'DooooDo' + 'k....', '...kkDDDDDkk....'
    ]
  };
  const LEGS = {
    fb: [
      ['....kpk..kpk....', '....kpk..kpk....', '...kbbk..kbbk...', '...kkkk..kkkk...'],
      ['....kpk..kpk....', '....kpk..kbbk...', '...kbbk..kkkk...', '...kkkk.........'],
      ['....kpk..kpk....', '...kbbk..kpk....', '...kkkk..kbbk...', '.........kkkk...']
    ],
    side: [
      ['.....kppk.......', '.....kppk.......', '.....kbbbk......', '.....kkkkk......'],
      ['....kpk.kpk.....', '...kpk...kpk....', '..kbbk...kbbbk..', '..kkkk...kkkkk..']
    ]
  };
  // Prüfen der Musterbreiten (Entwicklungshilfe)
  for (const k in BODY) BODY[k].forEach((r, i) => { if (r.length !== 16) console.warn('Spritezeile', k, i, r.length); });

  // Spieler-Frames: dir 0=unten 1=links 2=rechts 3=oben; frame 0..3
  const frames = {};
  RH.playerFrame = function (dir, frame) {
    const key = dir + '_' + frame;
    if (frames[key]) return frames[key];
    const c = U.makeCanvas(16, 25);
    const x = c.x;
    const side = dir === 1 || dir === 2;
    const flip = dir === 1;
    const body = dir === 0 ? BODY.down : dir === 3 ? BODY.up : BODY.side;
    let legs, bob = 0;
    if (side) { legs = LEGS.side[frame % 2 === 1 ? 1 : 0]; bob = frame % 2 === 1 ? 1 : 0; }
    else { legs = LEGS.fb[frame === 1 ? 1 : frame === 3 ? 2 : 0]; bob = frame % 2 === 1 ? 1 : 0; }
    RH.drawPattern(x, legs, PAL, 0, 21, flip);
    RH.drawPattern(x, body, PAL, 0, 1 + bob, flip);
    frames[key] = c;
    return c;
  };

  // Spieler in doppelter Auflösung (Scale2x), für Räume mit Zoom
  const framesHi = {};
  RH.playerFrameHi = function (dir, frame) {
    const key = dir + '_' + frame;
    return framesHi[key] || (framesHi[key] = RH.scale2x(RH.playerFrame(dir, frame), 16, 25, true));
  };

  /* ------------------------------------------------------------- Rabe */
  const RPAL = { k: '#0e0c14', b: '#2a3358', w: '#e8eef5', g: '#4a4550', y: '#3a3640' };
  const RAVEN = {
    idle: ['........kkk...', '.......kkkkk..', '.......kwkkgg.', '......kkkkkggg', '..kkkkkkkkk...', '.kkbbkkkkkk...',
      'kkbbbbkkkkk...', 'k..bbbkkkk....', '.....kkkk.....', '......g.g.....', '.....gg.gg....'],
    look: ['..............', '........kkk...', '.......kkkkk..', '.......kwkkgg.', '......kkkkkggg', '.kkkkkkkkkk...',
      'kkbbbbkkkkk...', 'k..bbbkkkk....', '.....kkkk.....', '......g.g.....', '.....gg.gg....'],
    caw: ['........kkk.g.', '.......kkkkkg.', '.......kwkkk..', '......kkkkkggg', '..kkkkkkkkk...', '.kkbbkkkkkk...',
      'kkbbbbkkkkk...', 'k..bbbkkkk....', '.....kkkk.....', '......g.g.....', '.....gg.gg....'],
    fly1: ['kk..........kk', '.kk........kk.', '..kkk....kkk..', '...kkkkkkkk...', '....kkwkkggg..', '.....kkkkk....',
      '......kk......', '..............', '..............', '..............', '..............'],
    fly2: ['..............', '..............', '..............', '...kkkkkkkk...', '..kkkkwkkggg..', '.kkk.kkkkkkk..',
      'kk.....kk...kk', '..............', '..............', '..............', '..............']
  };
  const rcache = {};
  RH.ravenFrame = function (name, flip) {
    const key = name + (flip ? 'f' : '');
    if (rcache[key]) return rcache[key];
    const c = U.makeCanvas(14, 11);
    RH.drawPattern(c.x, RAVEN[name], RPAL, 0, 0, flip);
    rcache[key] = c;
    return c;
  };

  /* ===================================================== Gegenstandssymbole */
  const SYM = {
    grammatica: ['.......', '.##.##.', '#..#..#', '#..#..#', '#..#..#', '.##.##.', '...#...'],
    dialectica: ['...#...', '#######', '#..#..#', '##.#.##', '...#...', '...#...', '..###..'],
    rhetorica: ['#####..', '#...##.', '.#...#.', '.#...#.', '.#...#.', '.##...#', '..#####'],
    arithmetica: ['#.....#', '#.##..#', '#######', '#..##.#', '#######', '#.#..##', '#.....#'],
    geometria: ['...#...', '..#.#..', '..#.#..', '.#...#.', '.#...#.', '#.....#', '#.....#'],
    musica: ['#.....#', '#.....#', '##...##', '.#.#.#.', '.#.#.#.', '.#####.', '..###..'],
    astronomia: ['...#...', '...#...', '#######', '.#####.', '..###..', '.##.##.', '#.....#']
  };
  RH.SEAL_SYM = SYM;
  RH.drawSeal = function (c, cx, cy, art, scale, dim) {
    const s = scale || 1;
    const r = 6 * s;
    G.circle(c, cx, cy, r + s, dim ? P.s1 : P.y0);
    G.circle(c, cx, cy, r, dim ? P.s2 : P.y2);
    G.circle(c, cx, cy, r - 1 * s, dim ? P.s3 : P.y3);
    if (!dim) { G.rect(c, cx - r + 2 * s, cy - r + 2 * s, s, s, P.y4); }
    const sym = SYM[art];
    if (!sym) return;
    for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) {
      if (sym[y][x] === '#') G.rect(c, cx - 3 * s + x * s, cy - 3 * s + y * s, s, s, dim ? P.s1 : P.y0);
    }
  };

  function key(c, col, light, dark, bit) {
    G.circle(c, 5, 7, 3, col); G.circle(c, 5, 7, 1, P.k1);
    G.px(c, 3, 5, light);
    G.rect(c, 8, 6, 7, 2, col); G.hl(c, 8, 6, 7, light);
    G.rect(c, 12, 8, 2, 2 + (bit || 0), col); G.rect(c, 14, 8, 1, 3, dark);
  }
  const ICON = {
    taschenlampe(c) {
      const on = RH.torchOn && RH.torchOn();
      if (on) { c.globalAlpha = 0.35; c.fillStyle = '#fff0b8'; c.beginPath(); c.moveTo(11, 4); c.lineTo(16, 0); c.lineTo(16, 10); c.closePath(); c.fill(); c.globalAlpha = 1; }
      G.rect(c, 2, 6, 8, 4, '#8a8a96'); G.hl(c, 2, 6, 8, '#c8c8d4'); G.hl(c, 2, 9, 8, '#4a4a54');
      G.rect(c, 10, 4, 3, 8, '#a8a8b4'); G.vl(c, 10, 4, 8, '#d8d8e4');
      G.vl(c, 13, 5, 6, on ? '#fff4c8' : '#5a5a66');
      G.rect(c, 5, 5, 2, 1, P.r3);
    },
    revolver(c) {
      G.rect(c, 3, 5, 11, 2, '#5a5a66'); G.hl(c, 3, 5, 11, '#8a8a96'); G.px(c, 13, 4, '#5a5a66');
      G.rect(c, 5, 7, 5, 3, '#3a3a44'); G.circle(c, 7, 8, 1, '#6a6a76');
      G.rect(c, 2, 8, 4, 6, '#4a3020'); G.vl(c, 2, 8, 6, '#6a4830'); G.rect(c, 2, 13, 4, 1, '#2a1a10');
      G.px(c, 7, 11, '#3a3a44'); G.px(c, 8, 11, '#3a3a44');
    },
    streichhoelzer(c) { G.rect(c, 2, 5, 12, 8, P.r2); G.rect(c, 2, 5, 12, 2, P.r3); G.rect(c, 4, 8, 8, 3, P.p3); G.hl(c, 5, 9, 6, P.r1); G.rect(c, 10, 2, 1, 5, P.p2); G.px(c, 10, 1, P.r4); G.rect(c, 12, 3, 1, 4, P.p2); G.px(c, 12, 2, P.r4); },
    messingschluessel(c) { key(c, P.y2, P.y4, P.y0, 1); },
    bibliotheksschluessel(c) { key(c, P.s4, P.s6, P.s1, 0); G.px(c, 5, 7, P.y3); },
    speisesaalschluessel(c) { key(c, P.s5, P.s6, P.s2, 1); G.px(c, 5, 7, P.r3); },
    kreuzgangschluessel(c) { key(c, P.s3, P.s5, P.s0, 2); G.px(c, 5, 6, P.k0); G.px(c, 6, 6, P.k0); },
    kapellenschluessel(c) { key(c, P.y1, P.y3, P.y0, 2); G.px(c, 5, 5, P.y4); G.px(c, 5, 9, P.y4); },
    laborschluessel(c) { key(c, P.s4, P.s6, P.s1, 1); G.px(c, 5, 7, P.g4); },
    lupe(c) { G.ring(c, 6, 6, 4, P.y2); G.ring(c, 6, 6, 3, P.y3); G.circle(c, 6, 6, 2, P.b5); G.px(c, 5, 5, P.wh); G.line(c, 9, 9, 14, 14, P.w2); G.line(c, 10, 9, 14, 13, P.w4); },
    chiffrierscheibe(c) { G.circle(c, 8, 8, 7, P.p1); G.circle(c, 8, 8, 6, P.p3); G.circle(c, 8, 8, 4, P.p2); G.circle(c, 8, 8, 1, P.y3); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; G.px(c, 8 + Math.round(Math.cos(a) * 5), 8 + Math.round(Math.sin(a) * 5), P.k2); } G.px(c, 8, 3, P.r3); },
    leeres_blatt(c) { G.rect(c, 3, 2, 10, 13, P.p4); G.rect(c, 3, 2, 10, 1, P.p3); G.vl(c, 12, 3, 12, P.p2); G.px(c, 11, 2, P.p2); },
    zitronenbrief(c) { G.rect(c, 3, 2, 10, 13, P.p3); for (let y = 4; y < 14; y += 2) G.hl(c, 4, y, 7 + (y % 4 ? -2 : 0), P.w4); G.vl(c, 12, 3, 12, P.p1); },
    zahnrad(c) { G.circle(c, 8, 8, 5, P.y2); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; G.rect(c, 8 + Math.round(Math.cos(a) * 6) - 1, 8 + Math.round(Math.sin(a) * 6) - 1, 2, 2, P.y2); } G.circle(c, 8, 8, 2, P.k1); G.ring(c, 8, 8, 4, P.y1); G.px(c, 6, 5, P.y4); },
    fotoplatte(c) { G.rect(c, 2, 3, 12, 10, P.w2); G.rect(c, 3, 4, 10, 8, P.k2); G.px(c, 4, 5, P.s3); G.hl(c, 2, 3, 12, P.w4); },
    fotografie(c) { G.rect(c, 2, 2, 12, 12, P.p4); G.rect(c, 3, 3, 10, 10, P.p2); [[5, 5], [9, 6], [7, 8], [10, 10], [5, 10], [8, 4]].forEach(([x, y]) => G.px(c, x, y, P.k1)); G.px(c, 6, 4, P.k0); },
    liber(c) { G.rect(c, 2, 2, 12, 12, P.r1); G.rect(c, 3, 3, 10, 10, P.r2); G.frame(c, 4, 4, 8, 8, P.y2); G.px(c, 8, 8, P.y4); G.vl(c, 13, 2, 12, P.p3); }
  };
  ['grammatica', 'dialectica', 'rhetorica', 'arithmetica', 'geometria', 'musica', 'astronomia'].forEach(a => {
    ICON['siegel_' + a] = c => RH.drawSeal(c, 8, 8, a, 1);
  });
  RH.ICON = ICON;
  RH.itemIcon = function (id) {
    const key = id === 'taschenlampe' ? id + (RH.torchOn && RH.torchOn() ? 1 : 0) : id;
    return RH.spr('icon_' + key, 16, 16, c => { if (ICON[id]) ICON[id](c); else G.rect(c, 4, 4, 8, 8, P.r3); });
  };

  // Sprachrohr als Porträt der Stimme (28x28)
  RH.tubePortrait = function () {
    return RH.spr('tubePortrait', 28, 28, c => {
      G.rect(c, 0, 0, 28, 28, '#0c0a10');
      G.rect(c, 12, 0, 4, 10, '#6a5226'); G.vl(c, 12, 0, 10, '#9a7a3a');
      G.circle(c, 14, 17, 9, '#8a6a2a'); G.circle(c, 14, 17, 7, '#c4983c'); G.circle(c, 14, 17, 5, '#1a1008'); G.circle(c, 14, 17, 2, '#000');
      G.px(c, 10, 12, '#f0d080'); G.px(c, 11, 11, '#f0d080');
      c.globalAlpha = 0.35; G.ring(c, 14, 17, 11, '#8a8aa0'); G.ring(c, 14, 17, 13, '#5a5a70'); c.globalAlpha = 1;
    });
  };

  // Rabenportrait für Dialoge (24x24)
  RH.ravenPortrait = function () {
    return RH.spr('ravenPortrait', 28, 28, c => {
      G.rect(c, 0, 0, 28, 28, P.b1);
      G.circle(c, 14, 14, 13, P.b2);
      const f = RH.ravenFrame('idle');
      c.save(); c.scale(2, 2); c.drawImage(f, 0, 2); c.restore();
      G.frame(c, 0, 0, 28, 28, P.y1);
    });
  };
})();
