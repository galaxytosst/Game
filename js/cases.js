/* =========================================================================
   RABENHORST – Nebenfälle der Detektei: gemeinsames System
   Fallakte (Spuren, Aussagen, Personen), Gespräche mit „Vorhalten“,
   Lösungsbogen (Wer/Wie/Warum, je mit Beleg), endgültige Anklage mit Folgen
   (Zeitungsmeldungen, Folgeartikel, Ruf, Gesprächszeilen im Büro),
   stehende Figuren in doppelter Auflösung und Porträts.
   Zustand je Fall in RH.S.f['c_' + id]; Ruf in f.c_rep; Übergabe in
   localStorage 'rabenhorst_faelle'. Die Fälle selbst: case_*.js.
   ========================================================================= */
'use strict';
(function () {
  const RH = window.RH, P = RH.P, G = RH.G, U = RH.U, F = RH.font, UI = RH.ui;
  const W = RH.W, H = RH.H, TS = RH.TS;
  const f = () => RH.S.f;
  const post = () => !!(RH.S && RH.S.f.prologDone);
  const R = (c, x, y, w, h, col) => G.rect(c, x, y, w, h, col);
  const mix = (a, b, k) => RH.mix(a, b, k);

  const CASES = RH.CASES = {};
  RH.CASE_ORDER = [];
  RH.defCase = spec => { CASES[spec.id] = spec; RH.CASE_ORDER.push(spec.id); spec.clues = spec.clues || {}; spec.people = spec.people || {}; return spec; };

  const st = id => {
    const fl = f(), k = 'c_' + id;
    let s = fl[k];
    if (!s || typeof s !== 'object') s = fl[k] = {};
    s.clues = s.clues || {}; s.order = s.order || []; s.talk = s.talk || {}; s.met = s.met || {}; s.hints = s.hints || {}; s.x = s.x || {};
    return s;
  };
  RH.caseState = st;
  const curCase = () => (RH.world && RH.world.def && RH.world.def.caseId) ? CASES[RH.world.def.caseId] : null;
  RH.curCase = curCase;
  RH.caseActive = () => !!(curCase() && RH.scenes.indexOf(RH.world) >= 0);
  RH.hasClue = (cid, id) => !!st(cid).clues[id];
  RH.clue = (cid, id, quiet) => {
    const s = st(cid), c = CASES[cid].clues[id];
    if (!c) { console.warn('Spur fehlt', id); return false; }
    if (s.clues[id]) return false;
    s.clues[id] = true; s.order.push(id);
    if (!quiet) { RH.audio.sfx('paper'); RH.toast('Fallakte: {' + c.t + '}'); }
    return true;
  };
  RH.caseText = (cid, id) => { const c = CASES[cid].clues[id]; return typeof c.text === 'function' ? c.text(st(cid)) : c.text; };
  RH.caseDone = id => !!(RH.S && RH.S.f['c_' + id] && RH.S.f['c_' + id].done);
  RH.caseRes = id => (RH.S && RH.S.f['c_' + id] && RH.S.f['c_' + id].res) || null;

  /* ============================================================ Figuren */
  // Stehende Figur in doppelter Auflösung (32x60), Blick zum Betrachter.
  // look: skin, hair, hs (short|side|bob|bun|bald|curly), beard (mu|full|stub), glasses,
  // coat, coat2, shirt, tie, legs, skirt, shoes, apron, hat (portier|baker|homburg|cloche|cap|kerchief), hatC,
  // prop (broom|pipe|cig|ledger|rag|flash), old, black (Trauer)
  const SK = '#dcb092', SKS = '#a87a60', SKD = '#8a5a44';
  function figHead(c, L, x, y, blink) {
    const skin = L.skin || SK, sks = L.skinS || SKS, hair = L.hair || '#3a2a1a', hd = mix(hair, '#000000', 0.35), hl = mix(hair, '#ffffff', 0.2);
    // Haare hinten
    if (L.hs === 'bob') { R(c, x - 2, y + 1, 16, 14, hair); }
    if (L.hs === 'bun') { G.circle(c, x + 6, y - 2, 4, hair); G.px(c, x + 5, y - 4, hl); }
    if (L.hs === 'curly') { R(c, x - 1, y, 14, 8, hair); }
    // Gesicht
    R(c, x, y + 2, 12, 13, skin); R(c, x - 1, y + 5, 1, 5, skin); R(c, x + 12, y + 5, 1, 5, skin);
    G.vl(c, x + 11, y + 3, 11, sks); G.hl(c, x + 1, y + 14, 10, sks);
    if (L.old) { G.hl(c, x + 2, y + 5, 3, sks); G.px(c, x + 2, y + 12, sks); G.px(c, x + 9, y + 12, sks); }
    // Augen
    if (blink) { G.hl(c, x + 2, y + 8, 3, SKD); G.hl(c, x + 7, y + 8, 3, SKD); }
    else { G.px(c, x + 3, y + 8, '#121014'); G.px(c, x + 8, y + 8, '#121014'); G.px(c, x + 3, y + 7, '#ffffff'); }
    G.hl(c, x + 2, y + 6, 3, hd); G.hl(c, x + 7, y + 6, 3, hd);
    G.px(c, x + 6, y + 9, sks); G.px(c, x + 6, y + 10, sks);
    G.hl(c, x + 4, y + 12, 4, L.lips ? '#8e2f36' : SKD);
    if (L.glasses) { G.ring(c, x + 3, y + 8, 2, L.glasses === true ? '#a8812e' : L.glasses); G.ring(c, x + 8, y + 8, 2, L.glasses === true ? '#a8812e' : L.glasses); G.px(c, x + 5, y + 8, '#a8812e'); }
    if (L.beard === 'mu') { G.hl(c, x + 3, y + 11, 6, hair); G.px(c, x + 2, y + 12, hair); G.px(c, x + 9, y + 12, hair); }
    else if (L.beard === 'full') { R(c, x, y + 10, 12, 6, hair); R(c, x + 2, y + 15, 8, 2, hair); G.hl(c, x + 4, y + 12, 4, SKD); G.hl(c, x + 2, y + 10, 8, hd); }
    else if (L.beard === 'stub') { for (let i = 0; i < 10; i++) G.px(c, x + 1 + i, y + 13 + (i % 2), mix(skin, hair, 0.5)); }
    // Haare vorn
    const hs = L.hs || 'short';
    if (hs === 'short') { R(c, x, y, 12, 4, hair); R(c, x - 1, y + 2, 2, 4, hair); R(c, x + 11, y + 2, 2, 4, hair); G.hl(c, x + 2, y, 6, hl); }
    else if (hs === 'side') { R(c, x, y, 12, 4, hair); R(c, x - 1, y + 1, 2, 5, hair); R(c, x + 11, y + 1, 2, 4, hair); G.hl(c, x + 4, y, 7, hl); G.px(c, x + 4, y + 1, hd); }
    else if (hs === 'bald') { R(c, x - 1, y + 4, 2, 4, hair); R(c, x + 11, y + 4, 2, 4, hair); G.hl(c, x + 3, y + 1, 5, mix(skin, '#ffffff', 0.3)); }
    else if (hs === 'bob') { R(c, x, y, 12, 5, hair); G.hl(c, x + 1, y, 9, hl); R(c, x - 2, y + 2, 3, 12, hair); R(c, x + 11, y + 2, 3, 12, hair); }
    else if (hs === 'bun') { R(c, x, y, 12, 4, hair); R(c, x - 1, y + 2, 2, 5, hair); R(c, x + 11, y + 2, 2, 5, hair); G.hl(c, x + 2, y + 1, 8, hl); }
    else if (hs === 'curly') { for (let i = 0; i < 6; i++) G.circle(c, x + 1 + i * 2, y + 1, 2, hair); R(c, x - 2, y + 2, 3, 7, hair); R(c, x + 11, y + 2, 3, 7, hair); }
    // Hüte
    const hc = L.hatC || '#2a2630';
    if (L.hat === 'portier') { R(c, x - 1, y - 4, 14, 6, hc); G.hl(c, x - 1, y - 4, 14, mix(hc, '#ffffff', 0.2)); R(c, x - 2, y + 1, 16, 2, '#121014'); G.hl(c, x + 1, y - 1, 10, '#d4ab48'); }
    else if (L.hat === 'baker') { R(c, x - 1, y - 6, 14, 8, '#e8e4dc'); G.circle(c, x + 3, y - 6, 3, '#e8e4dc'); G.circle(c, x + 8, y - 6, 3, '#f4f0ea'); G.hl(c, x - 1, y + 1, 14, '#bfb8a8'); }
    else if (L.hat === 'homburg') { R(c, x - 3, y + 1, 18, 2, hc); R(c, x, y - 5, 12, 7, hc); G.hl(c, x, y - 1, 12, '#121014'); G.hl(c, x + 2, y - 5, 8, mix(hc, '#ffffff', 0.18)); }
    else if (L.hat === 'cloche') { R(c, x - 2, y - 3, 16, 8, hc); G.hl(c, x - 3, y + 4, 18, mix(hc, '#000000', 0.3)); G.hl(c, x, y - 3, 12, mix(hc, '#ffffff', 0.2)); }
    else if (L.hat === 'cap') { R(c, x - 1, y - 3, 14, 5, hc); R(c, x + 2, y + 1, 12, 2, mix(hc, '#000000', 0.4)); G.hl(c, x, y - 3, 10, mix(hc, '#ffffff', 0.2)); }
    else if (L.hat === 'kerchief') { R(c, x - 1, y - 2, 14, 6, hc); R(c, x - 2, y + 2, 2, 6, hc); R(c, x + 12, y + 2, 2, 6, hc); G.hl(c, x + 1, y - 2, 10, mix(hc, '#ffffff', 0.25)); }
  }
  function figure(c, L, t, seed) {
    const br = Math.sin(t * 1.6 + seed) > 0.6 ? 1 : 0;
    const blink = ((t + seed * 1.37) % 4.3) < 0.13;
    const coat = L.coat || '#3a3a46', c2 = L.coat2 || coat, cd = mix(coat, '#000000', 0.3), clt = mix(coat, '#ffffff', 0.14);
    const skin = L.skin || SK, shoes = L.shoes || '#121014';
    G.shadow(c, 16, 58, 11, 3, 0.45);
    // Beine / Rock
    if (L.skirt) {
      R(c, 9, 40, 14, 12, L.skirt); G.vl(c, 9, 40, 12, mix(L.skirt, '#ffffff', 0.12)); G.vl(c, 22, 40, 12, mix(L.skirt, '#000000', 0.25));
      R(c, 11, 52, 3, 4, L.stock || '#5a4a48'); R(c, 18, 52, 3, 4, L.stock || '#5a4a48');
    } else {
      const lg = L.legs || '#2a2630';
      R(c, 10, 42, 5, 14, lg); R(c, 17, 42, 5, 14, lg); G.vl(c, 14, 43, 13, mix(lg, '#000000', 0.3)); G.vl(c, 17, 43, 13, mix(lg, '#ffffff', 0.1));
    }
    R(c, 9, 55, 6, 3, shoes); R(c, 17, 55, 6, 3, shoes); G.hl(c, 10, 55, 3, mix(shoes, '#ffffff', 0.25)); G.hl(c, 18, 55, 3, mix(shoes, '#ffffff', 0.25));
    // Rumpf
    const long = L.long; // langer Mantel
    R(c, 8, 24 + br, 16, (long ? 26 : 20) - br, coat); G.vl(c, 8, 24 + br, long ? 26 : 20, clt); G.vl(c, 23, 24 + br, long ? 26 : 20, cd);
    if (L.shirt) { R(c, 13, 24 + br, 6, 5, L.shirt); if (L.tie) { G.vl(c, 16, 25 + br, 6, L.tie); G.px(c, 15, 25 + br, L.tie); } }
    if (L.lapel !== false && !L.apron && !L.skirt) { G.line(c, 12, 24 + br, 15, 31 + br, cd); G.line(c, 20, 24 + br, 17, 31 + br, cd); }
    if (L.buttons) for (let i = 0; i < 4; i++) G.px(c, 16, 31 + br + i * 3, L.buttons);
    if (L.belt) R(c, 8, 38 + br, 16, 2, L.belt);
    if (L.apron) { R(c, 10, 28 + br, 12, long ? 22 : 20, L.apron); G.hl(c, 10, 28 + br, 12, mix(L.apron, '#ffffff', 0.2)); G.line(c, 10, 28 + br, 13, 24 + br, L.apron); G.line(c, 22, 28 + br, 19, 24 + br, L.apron); G.vl(c, 21, 30 + br, 18, mix(L.apron, '#000000', 0.15)); if (L.flour) for (let i = 0; i < 9; i++) G.px(c, 11 + Math.floor(U.hash(i, 3, seed) * 10), 30 + Math.floor(U.hash(i, 5, seed) * 16), '#ffffff'); }
    if (L.black) { G.hl(c, 6, 28 + br, 3, '#0b0a0f'); }
    // Arme und Hände
    R(c, 5, 25 + br, 4, 15, c2); R(c, 23, 25 + br, 4, 15, c2); G.vl(c, 5, 25 + br, 15, mix(c2, '#ffffff', 0.12)); G.vl(c, 26, 25 + br, 15, mix(c2, '#000000', 0.3));
    R(c, 5, 40 + br, 4, 3, skin); R(c, 23, 40 + br, 4, 3, skin);
    // Hals, Kopf
    R(c, 14, 21 + br, 4, 4, L.skinS || SKS);
    figHead(c, L, 10, 7 + br, blink);
    // Gegenstände
    const p = L.prop;
    if (p === 'broom') { G.line(c, 26, 14, 26, 54, '#7a4d2e'); G.line(c, 27, 14, 27, 54, '#5c3923'); R(c, 23, 52, 8, 6, '#a89060'); for (let i = 0; i < 4; i++) G.vl(c, 23 + i * 2, 54, 4, '#7a6a40'); }
    else if (p === 'pipe') { G.hl(c, 18, 19 + br, 4, '#3a2416'); R(c, 21, 18 + br, 3, 3, '#3a2416'); const k = (t * 3) % 10; c.globalAlpha = 0.35 - k / 30; G.px(c, 22 + Math.round(Math.sin(t * 1.5) * 1.5), 16 + br - Math.round(k), '#c8c8d0'); c.globalAlpha = 1; }
    else if (p === 'cig') { G.hl(c, 18, 20 + br, 4, '#e8e4dc'); G.px(c, 22, 20 + br, Math.sin(t * 3) > 0 ? '#ff6a2a' : '#c8401a'); const k = (t * 4) % 12; c.globalAlpha = 0.35 - k / 34; G.px(c, 22 + Math.round(Math.sin(t * 1.4) * 2), 18 + br - Math.round(k), '#c8c8d0'); c.globalAlpha = 1; }
    else if (p === 'ledger') { R(c, 3, 36 + br, 8, 10, '#5a1e24'); G.hl(c, 3, 36 + br, 8, '#7a2e34'); G.vl(c, 10, 36 + br, 10, '#e8e0cc'); }
    else if (p === 'rag') { R(c, 22, 40 + br, 6, 6, '#c8c0b0'); G.px(c, 24, 45 + br, '#a8a090'); }
    else if (p === 'flash') { R(c, 24, 38 + br, 3, 7, '#3a3a40'); G.px(c, 25, 45 + br, '#ffe8b0'); }
    else if (p === 'handkerchief') { R(c, 24, 38 + br, 5, 5, '#f0ece4'); G.px(c, 26, 42 + br, '#d8d0c0'); }
  }
  RH.drawFigure = figure;
  RH.artDef('npc3', {
    w: 16, h: 30, foot: [3, 24, 10, 6], anim: true, hires: true,
    draw(c, o, t) { figure(c, o.look || {}, t, o.seed || 1); }
  });

  // Porträts 28x28 aus demselben look
  RH.lookPortrait = (key, L) => RH.spr('portrait_c_' + key, 28, 28, c => {
    const skin = L.skin || SK, sks = L.skinS || SKS, hair = L.hair || '#3a2a1a', hd = mix(hair, '#000000', 0.35), hl = mix(hair, '#ffffff', 0.22);
    const coat = L.coat || '#3a3a46';
    R(c, 0, 0, 28, 28, '#121018'); G.circle(c, 14, 12, 12, L.bg || '#1a1822');
    R(c, 3, 22, 22, 6, coat); G.line(c, 9, 22, 13, 27, mix(coat, '#000000', 0.3)); G.line(c, 19, 22, 15, 27, mix(coat, '#000000', 0.3));
    if (L.apron) { R(c, 9, 23, 10, 5, L.apron); }
    if (L.shirt) { R(c, 11, 21, 6, 4, L.shirt); if (L.tie) G.vl(c, 14, 22, 5, L.tie); }
    R(c, 11, 18, 6, 4, sks);
    if (L.hs === 'bob' || L.hs === 'curly') R(c, 6, 6, 16, 14, hair);
    if (L.hs === 'bun') G.circle(c, 14, 3, 3, hair);
    R(c, 8, 6, 12, 14, skin); G.vl(c, 19, 7, 12, sks); G.hl(c, 9, 19, 10, sks); R(c, 7, 10, 1, 4, skin); R(c, 20, 10, 1, 4, skin);
    if (L.old) { G.hl(c, 9, 9, 3, sks); G.hl(c, 16, 9, 3, sks); G.px(c, 9, 16, sks); G.px(c, 18, 16, sks); }
    R(c, 10, 11, 2, 2, '#121014'); R(c, 16, 11, 2, 2, '#121014'); G.px(c, 10, 11, '#6a6a7a'); G.px(c, 16, 11, '#6a6a7a');
    G.hl(c, 10, 10, 2, hd); G.hl(c, 16, 10, 2, hd);
    G.px(c, 14, 13, sks); G.px(c, 14, 14, sks);
    G.hl(c, 12, 16, 4, L.lips ? '#8e2f36' : '#8a5a48');
    if (L.glasses) { G.ring(c, 11, 12, 2, '#a8812e'); G.ring(c, 17, 12, 2, '#a8812e'); G.hl(c, 13, 12, 2, '#a8812e'); }
    if (L.beard === 'mu') { G.hl(c, 11, 15, 6, hair); G.px(c, 10, 16, hair); G.px(c, 17, 16, hair); }
    else if (L.beard === 'full') { R(c, 8, 14, 12, 6, hair); R(c, 10, 19, 8, 2, hair); G.hl(c, 12, 16, 4, '#5a3a30'); }
    else if (L.beard === 'stub') { for (let i = 0; i < 10; i++) G.px(c, 9 + i, 17 + (i % 2), mix(skin, hair, 0.5)); }
    const hs = L.hs || 'short';
    if (hs === 'short' || hs === 'side' || hs === 'bun') { R(c, 8, 4, 12, 4, hair); R(c, 7, 5, 2, 6, hair); R(c, 19, 5, 2, 6, hair); G.hl(c, hs === 'side' ? 12 : 10, 4, 7, hl); }
    else if (hs === 'bald') { R(c, 7, 8, 2, 5, hair); R(c, 19, 8, 2, 5, hair); G.hl(c, 11, 6, 5, mix(skin, '#ffffff', 0.3)); }
    else if (hs === 'bob') { R(c, 8, 4, 12, 5, hair); R(c, 6, 6, 3, 13, hair); R(c, 19, 6, 3, 13, hair); G.hl(c, 9, 4, 9, hl); }
    else if (hs === 'curly') { for (let i = 0; i < 6; i++) G.circle(c, 9 + i * 2, 5, 2, hair); }
    const hc = L.hatC || '#2a2630';
    if (L.hat === 'portier') { R(c, 7, 1, 14, 6, hc); R(c, 6, 6, 16, 2, '#121014'); G.hl(c, 9, 4, 10, '#d4ab48'); }
    else if (L.hat === 'baker') { R(c, 7, -1, 14, 7, '#e8e4dc'); G.circle(c, 11, 0, 3, '#f4f0ea'); G.circle(c, 17, 0, 3, '#e8e4dc'); }
    else if (L.hat === 'homburg') { R(c, 5, 6, 18, 2, hc); R(c, 8, 0, 12, 7, hc); G.hl(c, 8, 5, 12, '#121014'); }
    else if (L.hat === 'cloche') { R(c, 6, 1, 16, 8, hc); G.hl(c, 5, 8, 18, mix(hc, '#000000', 0.3)); }
    else if (L.hat === 'cap') { R(c, 7, 2, 14, 5, hc); R(c, 10, 6, 12, 2, mix(hc, '#000000', 0.4)); }
    else if (L.hat === 'kerchief') { R(c, 7, 2, 14, 6, hc); R(c, 6, 6, 2, 8, hc); R(c, 20, 6, 2, 8, hc); }
    if (L.prop === 'pipe') { G.hl(c, 16, 17, 5, '#3a2416'); R(c, 20, 15, 3, 3, '#3a2416'); }
    if (L.prop === 'cig') { G.hl(c, 17, 17, 6, '#e8e4dc'); G.px(c, 23, 17, '#ff6a2a'); }
    if (L.black) G.hl(c, 3, 24, 4, '#0b0a0f');
    G.frame(c, 0, 0, 28, 28, P.y1);
  });

  /* =========================================================== Fallakte */
  const fit = (s, w) => { if (F.measure(s) <= w) return s; while (s.length > 1 && F.measure(s + '…') > w) s = s.slice(0, -1); return s + '…'; };
  const CAT = { spur: 'Spur', aussage: 'Aussage', dok: 'Dokument' };
  class CaseFile {
    constructor(cid, pick, res) {
      this.transparent = true; this.pauseTimers = true;
      this.cid = cid; this.sp = CASES[cid]; this.pick = pick; this.res = res; this.t = 0;
      this.tab = 0; this.sel = 0; this.top = 0;
      this.tabs = pick ? ['Spuren und Aussagen'] : ['Spuren', 'Personen', 'Der Fall'];
    }
    entries() {
      const s = st(this.cid), sp = this.sp;
      if (this.tab === 0) return s.order.filter(id => sp.clues[id]).map(id => ({ id, t: sp.clues[id].t, cat: sp.clues[id].cat || 'spur', text: () => RH.caseText(this.cid, id) }));
      if (this.tab === 1) return Object.keys(sp.people).filter(p => s.met[p]).map(p => { const q = sp.people[p]; return { id: p, t: q.name, cat: 'person', text: () => '{' + q.role + '}\n\n' + (typeof q.bio === 'function' ? q.bio(s) : (q.bio || '')) }; });
      const out = [{ id: 'fall', t: sp.title, cat: 'fall', text: () => sp.summary(s) }];
      if (sp.autopsy) out.push({ id: 'leiche', t: 'Leichenschau: Akte des Polizeiarztes', cat: 'fall', open: true,
        text: () => '{Fotos und Befunde}\n\n' + sp.autopsy.head + '\n\nEin Tatortfoto und Nahaufnahmen von der Leichenschau. Gesehen: ' + autopsySeen(this.cid) + ' von ' + sp.autopsy.finds.length + ' Befunden.\n\n[E] Akte öffnen' });
      return out;
    }
    close(v) { RH.audio.sfx('back'); RH.pop(this); this.res(v === undefined ? null : v); }
    choose(e) {
      if (!e) return;
      if (this.pick) { RH.audio.sfx('select'); RH.pop(this); this.res(e.id); return; }
      if (e.open) { RH.openAutopsy(this.cid); return; }
      RH.showDoc({ title: e.t, text: e.text() });
    }
    update(dt, top) {
      this.t += dt;
      if (!top) return;
      const es = this.entries(), n = es.length, m = RH.input.mouse;
      if (this.sel >= n) this.sel = Math.max(0, n - 1);
      if (RH.hit('back') || m.rclicked || (!this.pick && RH.hit('journal'))) { this.close(); return; }
      if (RH.hit('up') && n) { this.sel = (this.sel + n - 1) % n; RH.audio.sfx('tick'); }
      if (RH.hit('down') && n) { this.sel = (this.sel + 1) % n; RH.audio.sfx('tick'); }
      if (!this.pick && RH.hit('left')) { this.tab = (this.tab + this.tabs.length - 1) % this.tabs.length; this.sel = 0; RH.audio.sfx('paper'); }
      if (!this.pick && RH.hit('right')) { this.tab = (this.tab + 1) % this.tabs.length; this.sel = 0; RH.audio.sfx('paper'); }
      if (this.sel < this.top) this.top = this.sel;
      if (this.sel >= this.top + ROWS) this.top = this.sel - ROWS + 1;
      // Maus
      this.tabs.forEach((tb, i) => { if (UI.mouseIn(16 + i * 92, 22, 88, 12) && m.clicked && !this.pick) { this.tab = i; this.sel = 0; RH.audio.sfx('paper'); } });
      for (let r = 0; r < ROWS && this.top + r < n; r++) {
        if (UI.mouseIn(14, 40 + r * 11, 140, 11)) {
          if (m.moved) this.sel = this.top + r;
          if (m.clicked) { if (this.sel === this.top + r && this.lastClick > this.t - 0.6 || this.pick) { this.sel = this.top + r; this.choose(es[this.sel]); return; } this.sel = this.top + r; this.lastClick = this.t; }
        }
      }
      if (m.wheel) { this.sel = U.clamp(this.sel + (m.wheel > 0 ? 1 : -1), 0, Math.max(0, n - 1)); }
      if (RH.hit('act')) this.choose(es[this.sel]);
    }
    render(c) {
      UI.dim(c, 0.6);
      const x = 8, y = 4, w = W - 16, h = H - 8;
      UI.panel(c, x, y, w, h, 'parch');
      F.draw(c, this.pick ? 'Was hältst du vor?' : 'Fallakte · ' + this.sp.title, W / 2, y + 6, P.r1, { align: 'center' });
      this.tabs.forEach((tb, i) => {
        const tx = 16 + i * 92;
        if (i === this.tab) R(c, tx, 22, 88, 12, '#c8b48a');
        F.draw(c, tb, tx + 44, 24, i === this.tab ? P.r1 : P.w2, { align: 'center' });
      });
      G.hl(c, 14, 36, w - 12, P.p1);
      const es = this.entries();
      if (!es.length) F.draw(c, this.tab === 1 ? 'Noch mit niemandem gesprochen.' : 'Noch nichts gefunden.', 18, 44, P.w2);
      for (let r = 0; r < ROWS && this.top + r < es.length; r++) {
        const e = es[this.top + r], on = this.top + r === this.sel, yy = 40 + r * 11;
        if (on) R(c, 14, yy - 1, 142, 11, '#d8c49a');
        const mark = e.cat === 'aussage' ? '»' : '·';
        F.draw(c, mark + ' ' + fit(e.t, 128), 17, yy, on ? P.r1 : P.w1);
      }
      if (this.top > 0) F.draw(c, '▲', 150, 38, P.w2);
      if (this.top + ROWS < es.length) F.draw(c, '▼', 150, 40 + ROWS * 11 - 6, P.w2);
      G.vl(c, 160, 40, h - 54, P.p1);
      const e = es[this.sel];
      if (e) {
        F.draw(c, fit(e.t, 214), 168, 40, P.r1);
        if (CAT[e.cat]) F.draw(c, CAT[e.cat], W - 18, 40, P.w2, { align: 'right' });
        const lines = F.wrap(e.text(), 214);
        const maxL = 14;
        F.draw(c, lines.slice(0, maxL).join('\n'), 168, 54, P.w1, { hl: P.r2, lh: 11 });
        if (lines.length > maxL && !this.pick) F.draw(c, '… [E] ganz lesen', W - 18, y + h - 24, P.r2, { align: 'right' });
      }
      F.draw(c, this.pick ? '[E] vorhalten  [Esc] abbrechen' : '[◄ ►] Reiter  [E] lesen  [Esc] schließen', W / 2, y + h - 12, P.w2, { align: 'center' });
    }
  }
  const ROWS = 14;

  /* ============================================ Leichenschau: Fotos und Befunde */
  // spec.autopsy = { name, head, scene(c, x, y, w, h, SEP), finds: [{ x, y, label, clue, draw(c, x, y, w, h, SEP) }] }
  // Gesamtbild 160×108, Nahaufnahme 176×84 (Pixel der Ansicht). Jede gesehene Nahaufnahme gibt ihre Spur.
  const SEP = ['#140e0a', '#2a2016', '#463626', '#665034', '#8a7050', '#ad9470', '#ccb690', '#e6d6b2'];
  RH.SEPIA = SEP;
  const autopsySeen = cid => { const a = st(cid).x.aut || {}; return Object.keys(a).length; };
  RH.sepiaPhoto = (c, x, y, w, h, fn, seed) => {
    R(c, x - 4, y - 4, w + 8, h + 8, '#efe6d2'); G.hl(c, x - 4, y + h + 3, w + 8, '#c8bca0');
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    R(c, x, y, w, h, SEP[3]);
    fn(c, x, y, w, h, SEP);
    // Korn und Vignette
    for (let i = 0; i < w * h / 18; i++) { const k = U.hash(i, seed || 1, 7); G.px(c, x + Math.floor(U.hash(i, 2, seed || 1) * w), y + Math.floor(k * h), k < 0.5 ? 'rgba(20,14,10,0.35)' : 'rgba(240,226,190,0.18)'); }
    for (let r = 0; r < 6; r++) { c.globalAlpha = 0.09; G.frame(c, x + r, y + r, w - 2 * r, h - 2 * r, SEP[0]); }
    c.globalAlpha = 1; c.restore();
    // Fotoecken
    for (const [cx, cy] of [[x - 5, y - 5], [x + w - 1, y - 5], [x - 5, y + h - 1], [x + w - 1, y + h - 1]]) R(c, cx, cy, 6, 6, '#3a2e22');
  };
  // Liegende Figur in Aufsicht, Kopf links; o: { coat, shirt, legs, hair, apron, armUp, legBent } (Indizes in SEP)
  RH.drawCorpse = (c, x, y, o) => {
    o = o || {};
    const coat = SEP[o.coat !== undefined ? o.coat : 2], coatHi = SEP[Math.min(7, (o.coat !== undefined ? o.coat : 2) + 1)], coatLo = SEP[Math.max(0, (o.coat !== undefined ? o.coat : 2) - 1)];
    const legs = SEP[o.legs !== undefined ? o.legs : 1], skin = SEP[6], hair = SEP[o.hair !== undefined ? o.hair : 1];
    const part = (px, py, w, h, col, hi) => { R(c, px - 1, py - 1, w + 2, h + 2, SEP[0]); R(c, px, py, w, h, col); if (hi) G.hl(c, px, py, w, hi); };
    // Schatten
    c.globalAlpha = 0.45; G.ellipse(c, x + 54, y + 5, 58, 24, SEP[0]); c.globalAlpha = 1;
    // Beine und Schuhe
    part(x + 58, y - 12, 40, 11, legs, SEP[Math.min(7, (o.legs || 1) + 1)]);
    if (o.legBent) { part(x + 58, y + 1, 26, 11, legs); part(x + 80, y + 6, 11, 16, legs); part(x + 86, y + 20, 9, 7, SEP[0]); }
    else { part(x + 58, y + 1, 40, 11, legs); part(x + 98, y + 1, 8, 11, SEP[0]); }
    part(x + 98, y - 12, 8, 11, SEP[0]); G.vl(c, x + 105, y - 10, 7, SEP[3]);
    // Rumpf mit Schultern
    part(x + 16, y - 15, 44, 30, coat, coatHi); G.hl(c, x + 16, y + 14, 44, coatLo);
    if (o.apron) { R(c, x + 30, y - 12, 32, 24, SEP[7]); G.hl(c, x + 30, y - 12, 32, SEP[6]); G.vl(c, x + 30, y - 12, 24, SEP[5]); }
    R(c, x + 17, y - 5, 13, 10, SEP[o.shirt !== undefined ? o.shirt : 6]); G.vl(c, x + 23, y - 4, 8, SEP[1]); G.px(c, x + 23, y - 5, SEP[0]);
    G.vl(c, x + 30, y - 14, 28, coatLo);
    // Arme
    part(x + 20, y + 15, 30, 8, coat, coatHi); part(x + 50, y + 15, 8, 8, skin);
    if (o.armUp) { for (let i = 0; i < 22; i++) { R(c, x + 21 + i, y - 18 - Math.round(i * 0.9), 9, 9, SEP[0]); } for (let i = 0; i < 22; i++) R(c, x + 22 + i, y - 17 - Math.round(i * 0.9), 7, 7, coat); part(x + 44, y - 44, 9, 9, skin); }
    else { part(x + 20, y - 23, 30, 8, coat, coatHi); part(x + 50, y - 23, 8, 8, skin); }
    // Kopf
    G.ellipse(c, x + 8, y, 10, 9, SEP[0]); G.ellipse(c, x + 8, y, 9, 8, skin);
    G.ellipse(c, x + 2, y, 5, 8, hair); G.px(c, x + 12, y - 3, SEP[2]); G.px(c, x + 12, y + 3, SEP[2]); G.hl(c, x + 15, y - 1, 2, SEP[3]); G.px(c, x + 15, y + 1, SEP[3]);
  };
  // Rote Kreismarkierung mit Ziffer, wie mit Fettstift auf den Abzug gemalt
  const marker = (c, x, y, n, on) => {
    G.ring(c, x, y, 6, on ? '#e8c060' : '#c03a2a'); G.ring(c, x, y, 5, on ? '#e8c060' : '#a02a1e');
    F.draw(c, String(n), x + 7, y - 9, on ? '#e8c060' : '#c03a2a', { shadow: '#140e0a' });
  };
  RH.PUZZLES.autopsy = class extends RH.Puzzle {
    init() { this.cid = this.opts.cid; this.sp = CASES[this.cid]; this.A = this.sp.autopsy; this.cur = -1; const s = st(this.cid); this.seen = s.x.aut || (s.x.aut = {}); }
    view(i) {
      this.cur = i; RH.audio.sfx('paper');
      const fd = this.A.finds[i];
      this.seen[i] = true;
      if (fd.clue && !RH.hasClue(this.cid, fd.clue)) RH.clue(this.cid, fd.clue);
    }
    layout() {
      this.A.finds.forEach((fd, i) => this.hs(22 + fd.x - 7, 30 + fd.y - 7, 14, 14, { click: () => this.view(i) }));
      if (this.cur >= 0) this.hs(300, 203, 86, 15, { click: () => { const fd = this.A.finds[this.cur]; RH.showDoc({ title: 'Abb. ' + (this.cur + 2) + ' · ' + fd.label, text: RH.caseText(this.cid, fd.clue) }); } });
    }
    draw(c) {
      const A = this.A;
      this.title(c, 'Akte des Polizeiarztes · ' + A.name);
      R(c, 8, 16, 384, 184, '#9a7a48'); R(c, 11, 19, 378, 178, '#e4d6b6'); G.hl(c, 11, 19, 378, '#f2e8cc');
      for (let i = 0; i < 40; i++) G.px(c, 12 + Math.floor(U.hash(i, 3, 9) * 376), 20 + Math.floor(U.hash(i, 5, 9) * 176), '#cfc0a0');
      // Gesamtbild
      RH.sepiaPhoto(c, 22, 30, 160, 108, (c2, x, y, w, h) => A.scene(c2, x, y, w, h, SEP), 3);
      A.finds.forEach((fd, i) => marker(c, 22 + fd.x, 30 + fd.y, i + 2, this.cur === i || this.isHover(this.hot[i]) || this.focus === i));
      F.draw(c, 'Abb. 1 · Fundort', 22, 144, '#5a3a20');
      F.draw(c, F.wrap(A.tod || '', 168).slice(0, 4).join('\n'), 18, 156, '#2a1a10', { lh: 9 });
      // Nahaufnahme oder Übersicht
      G.vl(c, 192, 26, 168, '#b8a47e');
      if (this.cur < 0) {
        const hl = F.wrap(A.head, 182).slice(0, 7);
        F.draw(c, hl.join('\n'), 200, 28, '#2a1a10', { lh: 9 });
        const y0 = 34 + hl.length * 9;
        F.draw(c, 'Befunde', 200, y0, '#6a2a1a');
        A.finds.forEach((fd, i) => { F.draw(c, (i + 2) + '  ' + fd.label, 204, y0 + 12 + i * 11, '#2a1a10'); F.draw(c, this.seen[i] ? '✓' : '–', 378, y0 + 12 + i * 11, this.seen[i] ? '#3a6a3a' : '#8a7a5a', { align: 'right' }); });
        F.draw(c, F.wrap('Eine rote Markierung auf dem Foto anklicken: Nahaufnahme von der Leichenschau.', 182).join('\n'), 200, y0 + 16 + A.finds.length * 11, '#6a5a40', { lh: 9 });
      } else {
        const fd = A.finds[this.cur];
        RH.sepiaPhoto(c, 202, 30, 176, 84, (c2, x, y, w, h) => fd.draw(c2, x, y, w, h, SEP), 7 + this.cur);
        F.draw(c, 'Abb. ' + (this.cur + 2) + ' · ' + fd.label, 202, 119, '#5a3a20');
        const lines = F.wrap(RH.caseText(this.cid, fd.clue), 184);
        F.draw(c, lines.slice(0, 8).join('\n'), 199, 129, '#2a1a10', { lh: 8.5 });
        const bh = this.hot[A.finds.length], on = bh && (this.isHover(bh) || this.focus === A.finds.length);
        F.draw(c, '[E] ganz lesen', 384, 206, on ? P.y3 : P.p2, { align: 'right' });
      }
    }
  };
  RH.openAutopsy = cid => new RH.PUZZLES.autopsy({ cid }).open();

  RH.openCaseFile = (cid, pick) => new Promise(res => RH.push(new CaseFile(cid, pick, res)));
  const openJournal0 = RH.openJournal;
  RH.openJournal = function (tab) { if (RH.caseActive()) return RH.openCaseFile(curCase().id, false); return openJournal0(tab); };

  /* ======================================================= Gespräche */
  RH.caseSay = (cid, pid) => {
    const p = CASES[cid].people[pid];
    return t => RH.say(t, { who: p.name, portrait: RH.lookPortrait(cid + '_' + pid, p.look) });
  };
  RH.caseTalk = async function (cid, pid) {
    const sp = CASES[cid], s = st(cid), p = sp.people[pid], say = RH.caseSay(cid, pid);
    if (f().gunDrawn) { f().gunDrawn = false; await say('»Um Himmels willen, stecken Sie das weg!« Du steckst den Revolver ein. Das Gespräch beginnt schlechter, als es müsste.'); }
    const first = !s.met[pid]; s.met[pid] = true;
    const g = first && p.meet ? p.meet : p.greet;
    if (g) await say(typeof g === 'function' ? g(s) : g);
    if (first && p.onMeet) await p.onMeet(say, s);
    for (let n = 0; n < 60; n++) {
      const av = (p.topics || []).filter(t => !s.talk[pid + '.' + t.id] && (!t.when || t.when(s)));
      const opts = av.map(t => t.label), canShow = s.order.length > 0;
      if (canShow) opts.push('Etwas vorhalten …');
      opts.push('Das ist alles.');
      const i = await RH.choose(p.prompt || 'Was willst du wissen?', opts, { who: p.name });
      if (i < 0 || i === opts.length - 1) break;
      if (i < av.length) {
        s.talk[pid + '.' + av[i].id] = true;
        const stop = await av[i].run(say, s);
        RH.saveGame();
        if (stop) return;
        continue;
      }
      const cl = await RH.openCaseFile(cid, true);
      if (!cl) continue;
      const fn = p.show && p.show[cl];
      s.x['shown_' + pid + '_' + cl] = true;
      if (fn) await fn(say, s);
      else await say(typeof p.shrug === 'function' ? p.shrug(cl, s) : (p.shrug || '»Und? Was soll ich dazu sagen?«'));
      RH.saveGame();
    }
    if (p.bye) await say(typeof p.bye === 'function' ? p.bye(s) : p.bye);
  };
  RH.caseNpc = (cid, pid, x, y, extra) => Object.assign({ id: pid, t: 'npc3', look: CASES[cid].people[pid].look, seed: pid.length * 3 + pid.charCodeAt(0) % 7, x, y,
    act: async () => RH.caseTalk(cid, pid) }, extra || {});

  /* ============================================================ Räume */
  const caseAmbient = { get ambient() { return this.amb || [70, 63, 80]; } };
  RH.caseRoom = (cid, o) => Object.assign({ hub: true, caseId: cid, zoom: 2, flashlight: false, storm: false, music: 'office', playerLight: 30, playerLightI: 0.12, ambient: [72, 64, 80] }, o);
  RH.caseMap = (w, h, wallRows, fill, extra) => {
    const m = [];
    for (let y = 0; y < h; y++) { const row = []; for (let x = 0; x < w; x++) row.push(y === 0 || y === h - 1 || x === 0 || x === w - 1 ? '#' : y <= wallRows ? 'W' : fill(x, y)); m.push(row); }
    if (extra) extra(m);
    return m.map(r => r.join(''));
  };
  void caseAmbient;

  /* ===================================================== Start und Ende */
  RH.startCase = cid => RH.run(async () => {
    const sp = CASES[cid], s = st(cid), w = RH.world;
    if (s.done) return;
    const first = !s.started;
    if (first) { s.started = true; s.pre = !post(); }
    RH.audio.sfx('door');
    await RH.fade(1, 0.6);
    const e = sp.entry;
    w.load(e[0], e[1] * TS, e[2] * TS, e[3]);
    if (first && sp.intro) {
      w.noHud = true;
      await RH.fade(0, 1.0);
      await sp.intro(s);
      if (sp.autopsy) await RH.say('Die Akte des Polizeiarztes liegt in meiner Fallakte. Mit Fotos. Ein Toter erzählt mehr als die, die ihn gefunden haben.', { who: 'Voss' });
      w.noHud = false;
    } else {
      await RH.fade(0, 0.6);
      if (!first) RH.toast('Fallakte: {[J]} · Lösungsbogen: am Ausgang');
    }
    RH.saveGame();
  });

  // Ausgang eines Tatorts: weiter ermitteln, Lösungsbogen oder zurück ins Büro
  RH.caseExit = async cid => {
    const sp = CASES[cid], s = st(cid);
    const i = await RH.choose(sp.exitPrompt || 'Der Ausgang.', ['Weiter ermitteln.', 'Den Lösungsbogen ausfüllen (endgültig).', 'Zurück ins Büro (der Fall bleibt offen).'], { who: 'Voss' });
    if (i === 1) {
      if (s.order.length < 3) { await RH.say('Du hast kaum etwas in der Hand. Eine Anklage ohne Belege zerreißt jeder Untersuchungsrichter in der Luft.', { who: 'Voss' }); const k = await RH.choose('Trotzdem?', ['Weiter ermitteln.', 'Trotzdem anklagen.'], { who: 'Voss' }); if (k !== 1) return; }
      const r = await RH.puzzle('accuse', { spec: sp });
      if (!r) return;
      await RH.closeCase(cid, RH.judgeCase(sp, r));
    } else if (i === 2) {
      await RH.backToOffice();
    }
  };

  RH.backToOffice = async (noFade) => {
    const w = RH.world;
    if (!noFade) { RH.audio.sfx('door'); await RH.fade(1, 0.6); }
    w.load('buero', 4 * TS, 7 * TS + 4, 3);
    RH.saveGame();
    await RH.fade(0, 0.7);
  };

  RH.judgeCase = (sp, r) => {
    const Q = sp.questions, who = r.ans[0];
    const ok = Q.map((q, i) => r.ans[i] === q.ans && q.ev.indexOf(r.ev[i]) >= 0);
    if (who !== Q[0].ans) return { res: who === 'unfall' ? 'accident' : 'wrong', accused: who, ok, ans: r.ans, ev: r.ev };
    return { res: ok.every(Boolean) ? 'solved' : 'weak', accused: who, ok, ans: r.ans, ev: r.ev };
  };

  const REP = { solved: 1, weak: 0, wrong: -1, accident: -1 };
  RH.closeCase = async (cid, out) => {
    const sp = CASES[cid], s = st(cid), fl = f(), w = RH.world;
    s.done = true; s.res = out.res; s.accused = out.accused; s.okN = out.ok.filter(Boolean).length; s.ans = out.ans;
    fl.c_rep = (fl.c_rep || 0) + REP[out.res];
    fl.c_closed = (fl.c_closed || 0) + 1; s.seq = fl.c_closed;
    RH.saveGame();
    w.noHud = true;
    await sp.resolve(out, s);
    await RH.fade(1, 1.0);
    w.load('buero', 4 * TS, 7 * TS + 4, 3);
    w.noHud = true;
    await RH.fade(0, 0.9);
    const n = sp.news(out, s);
    RH.audio.sfx('paper');
    await RH.showDoc({ title: n.paper + ', ' + n.date, text: '{' + n.head + '}\n\n' + n.text });
    s.newsShown = true;
    await RH.casePendingNews(cid);
    if (sp.after) await sp.after(out, s);
    w.noHud = false;
    RH.writeCases();
    RH.saveGame();
    RH.toast(out.res === 'solved' ? 'Fall gelöst. Ruf der Detektei steigt.' : out.res === 'weak' ? 'Fall abgeschlossen, aber nicht bewiesen.' : 'Fall abgeschlossen. Der Falsche zahlt dafür.');
  };

  /* ====================================================== Zeitungen */
  // Folgeartikel erscheinen, sobald ein weiterer Fall abgeschlossen ist oder (bei Fällen vor dem Prolog) im Januar.
  const followDue = (cid, s) => s.done && CASES[cid].follow && ((f().c_closed || 0) > s.seq || (s.pre && post()));
  RH.caseFollowDue = cid => { const s = f()['c_' + cid]; return !!(s && followDue(cid, s)); };
  RH.casePendingNews = async (except) => {
    for (const cid of RH.CASE_ORDER) {
      if (cid === except) continue;
      const s = f()['c_' + cid];
      if (!s || !followDue(cid, s) || s.followShown) continue;
      const n = CASES[cid].follow(s);
      s.followShown = true;
      if (!n) continue;
      RH.audio.sfx('paper');
      await RH.showDoc({ title: n.paper + ', ' + n.date, text: '{' + n.head + '}\n\n' + n.text });
    }
  };
  RH.caseNews = () => {
    const out = [];
    for (const cid of RH.CASE_ORDER) {
      const s = RH.S.f['c_' + cid];
      if (!s || !s.done) continue;
      const sp = CASES[cid], n = sp.news({ res: s.res, accused: s.accused }, s);
      out.push(n);
      if (followDue(cid, s)) { const fo = sp.follow(s); if (fo) out.push(fo); }
    }
    return out;
  };
  RH.latestCaseHeadline = () => {
    const n = RH.caseNews();
    if (!n.length) return null;
    const l = n[n.length - 1];
    return l.paper + ', ' + l.date + ': »' + l.head + '«\n\n' + (n.length > 1 ? 'Darunter, ausgeschnitten und an den Rand geheftet, ältere Meldungen. Frau Lindner sammelt sie. Sie sagt nicht, warum.' : 'Frau Lindner hat den Artikel mit Bleistift angestrichen.');
  };

  /* ======================================================= Übergabe */
  RH.CASES_KEY = 'rabenhorst_faelle';
  RH.caseSummary = (S) => {
    S = S || RH.S;
    const o = { v: 1, rep: S.f.c_rep || 0, cases: {} };
    for (const cid of RH.CASE_ORDER) { const s = S.f['c_' + cid]; if (s && s.started) o.cases[cid] = { res: s.res || 'offen', accused: s.accused || null, belege: s.okN || 0, vorDemProlog: !!s.pre }; }
    return o;
  };
  RH.writeCases = () => { try { localStorage.setItem(RH.CASES_KEY, JSON.stringify(RH.caseSummary())); } catch (e) { /* privater Modus */ } if (post() && RH.writeAkte1) RH.writeAkte1(); };

  /* ================================================= Ziele und Hinweise */
  const hubGoals0 = RH.hubGoals, hubHint0 = RH.hubHint, jh0 = RH.journalHeader;
  RH.hubGoals = () => {
    const sp = curCase();
    if (!sp) return hubGoals0();
    const s = st(sp.id);
    const extra = sp.autopsy && autopsySeen(sp.id) < sp.autopsy.finds.length ? [{ title: 'Die Leichenschau-Akte ansehen', tiers: ['In der Fallakte ([J]), Reiter „Der Fall“: die Akte des Polizeiarztes mit dem Tatortfoto. Jede rote Markierung hat eine Nahaufnahme von der Leichenschau.'] }] : [];
    return extra.concat(sp.goals(s).filter(g => !g.when || g.when(s)));
  };
  RH.hubHint = async function () {
    const sp = curCase();
    if (!sp) return hubHint0();
    const s = st(sp.id), g = RH.hubGoals();
    const i = await RH.choose('Was steht an?', g.map(h => h.title).concat(['Fallakte öffnen.', 'Schon gut.']), { who: 'Voss' });
    if (i === g.length) { await RH.openCaseFile(sp.id); return; }
    if (i < 0 || i >= g.length) return;
    const k = g[i].title, n = s.hints[k] || 0;
    s.hints[k] = n + 1;
    await RH.say(g[i].tiers[Math.min(n, g[i].tiers.length - 1)], { who: 'Voss' });
  };
  RH.journalHeader = () => { const sp = curCase(); return sp ? sp.title + ' · ' + sp.when(st(sp.id)) : jh0(); };

  /* ======================================================= Lösungsbogen */
  RH.PUZZLES.accuse = class extends RH.Puzzle {
    init() {
      const sp = this.opts.spec, s = st(sp.id);
      this.sp = sp; this.noInv = true;
      // Antworten alphabetisch, Vorauswahl leer: die Reihenfolge verrät nichts
      this.ord = sp.questions.map(q => q.opts.slice().sort((a, b) => a.label.localeCompare(b.label, 'de')));
      this.ans = sp.questions.map(() => -1); this.ev = sp.questions.map(() => 0);
      this.evList = [null].concat(s.order.filter(id => sp.clues[id]));
    }
    cyc(arr, i, n, d) { arr[i] = arr[i] < 0 ? (d > 0 ? 0 : n - 1) : (arr[i] + d + n) % n; RH.audio.sfx('click'); }
    layout() {
      const Q = this.sp.questions, ne = this.evList.length;
      Q.forEach((q, i) => {
        const y = 28 + i * 52, no = q.opts.length;
        this.hs(86, y + 12, 300, 13, { click: () => this.cyc(this.ans, i, no, 1), left: () => this.cyc(this.ans, i, no, -1), right: () => this.cyc(this.ans, i, no, 1), up: () => this.cyc(this.ans, i, no, -1), down: () => this.cyc(this.ans, i, no, 1) });
        this.hs(86, y + 28, 300, 13, { click: () => this.cyc(this.ev, i, ne, 1), left: () => this.cyc(this.ev, i, ne, -1), right: () => this.cyc(this.ev, i, ne, 1), up: () => this.cyc(this.ev, i, ne, -1), down: () => this.cyc(this.ev, i, ne, 1) });
      });
      this.hs(W - 136, H - 22, 122, 15, { click: () => this.submit() });
    }
    async submit() {
      if (this.busy) return;
      if (this.ans.some(v => v < 0)) { this.fail('Erst jede Frage beantworten.'); return; }
      if (this.ev.some(v => v === 0)) { this.fail('Jede Antwort braucht einen Beleg aus der Fallakte.'); return; }
      this.busy = true;
      const Q = this.sp.questions;
      const name = this.ord[0][this.ans[0]].label;
      const i = await RH.choose('Anklage: ' + name + '. Das lässt sich nicht zurücknehmen.', ['Ja. Anklage erheben.', 'Noch einmal überlegen.'], { who: 'Voss', cancel: false });
      if (i !== 0) { this.busy = false; return; }
      this.close({ ans: Q.map((q, k) => this.ord[k][this.ans[k]].id), ev: Q.map((q, k) => this.evList[this.ev[k]]) });
    }
    draw(c) {
      this.title(c, 'Lösungsbogen · ' + this.sp.title);
      const Q = this.sp.questions;
      UI.panel(c, 8, 18, W - 16, H - 44, 'parch');
      Q.forEach((q, i) => {
        const y = 28 + i * 52;
        F.draw(c, (i + 1) + '. ' + q.q, 16, y, P.r1);
        F.draw(c, 'Antwort', 18, y + 14, P.w2); F.draw(c, 'Beleg', 18, y + 30, P.w2);
        const sel = (hx, hy, txt, k) => {
          const hot = this.isHover(this.hot[k]) || this.focus === k;
          R(c, hx, hy, 300, 13, hot ? '#e8d8b0' : '#d8c49a'); G.frame(c, hx, hy, 300, 13, hot ? P.r2 : '#a89470');
          F.draw(c, '◄', hx + 3, hy + 2, P.w2); F.draw(c, '►', hx + 290, hy + 2, P.w2);
          F.draw(c, fit(txt, 270), hx + 150, hy + 2, P.w1, { align: 'center' });
        };
        sel(86, y + 12, this.ans[i] < 0 ? '– bitte wählen –' : this.ord[i][this.ans[i]].label, i * 2);
        const e = this.evList[this.ev[i]];
        sel(86, y + 28, e ? this.sp.clues[e].t : '– kein Beleg –', i * 2 + 1);
        if (i < Q.length - 1) G.hl(c, 16, y + 46, W - 32, '#b8a47c');
      });
      F.draw(c, 'Die Anklage ist endgültig.', W / 2, H - 38, P.r2, { align: 'center' });
      UI.button(c, W - 136, H - 22, 122, 15, 'Anklage erheben', this.isHover(this.hot[Q.length * 2]) || this.focus === Q.length * 2);
    }
  };

  /* ======================================================= Pinnwand */
  const STAMP = { solved: 'GELÖST', weak: 'UNBEWIESEN', wrong: 'FALSCH', accident: 'UNFALL?' };
  RH.caseMission = (mid, cid, extra) => {
    let m = RH.MISSIONS.find(x => x.id === mid);
    if (!m) { m = { id: mid, kind: 'side' }; RH.MISSIONS.push(m); }
    Object.assign(m, {
      start: () => RH.startCase(cid),
      running: () => { const s = RH.S.f['c_' + cid]; return !!(s && s.started && !s.done); },
      done: () => RH.caseDone(cid),
      stamp: () => STAMP[RH.caseRes(cid)] || 'GESCHLOSSEN',
      result: () => {
        const s = st(cid), sp = CASES[cid], n = sp.news({ res: s.res, accused: s.accused }, s);
        const who = sp.questions[0].opts.find(o => o.id === s.accused);
        return '{' + STAMP[s.res] + '}\n\nAngeklagt: ' + (who ? who.label : '–') + '\nBelege, die gehalten haben: ' + (s.okN || 0) + ' von ' + sp.questions.length + '\n\n„' + n.head + '“\n' + n.paper + ', ' + n.date;
      }
    }, extra || {});
    return m;
  };

  /* ======================================================= Büro-Anbindung */
  // Themen für Greta und Ruth im Büro: Fälle annehmen, Folgen besprechen
  RH.caseTopics = who => {
    const out = [];
    for (const cid of RH.CASE_ORDER) { const sp = CASES[cid]; if (sp.officeTopics) out.push(...sp.officeTopics(who, st(cid)).filter(Boolean)); }
    return out;
  };
  // Ruf der Detektei im Gespräch mit Greta
  RH.caseRepLine = () => {
    const r = (RH.S && RH.S.f.c_rep) || 0, n = (RH.S && RH.S.f.c_closed) || 0;
    if (!n) return null;
    if (r >= 2) return '»Seit der Sache mit den Zeitungen klingelt das Telefon. Man empfiehlt uns weiter. Wilhelm hätte sich gefreut. Er hätte es nur nie gezeigt.«';
    if (r >= 1) return '»Es spricht sich herum, dass hier jemand genau hinsieht. Das ist gut fürs Geschäft und schlecht für Ihren Schlaf.«';
    if (r === 0) return '»Die Leute wissen nicht recht, was sie von uns halten sollen. Ich übrigens auch nicht.«';
    return '»Heute hat jemand „Pfuscher“ an die Haustür geschrieben. Mit Kreide. Ich habe es abgewischt. Ich wische hier seit elf Jahren alles ab.«';
  };
})();
