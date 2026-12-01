// Mestre das Marionetes: impactos, eventos da mecânica e os efeitos dos golpes.
// Linguagem: MADEIRA (lascas e serragem: o Lasca perde um pouco de si a cada pancada), LATÃO (a conta, a argola, o
// guizo: faíscas douradas curtas) e o FIO (uma linha de tinta com miolo dourado: quando estala, uma risca branca de um
// quadro). Nada de energia roxa nem de magia: é teatro de rua, feito de pau, pano e barbante. O sapato de verniz do
// mestre corta um arco fino e deixa a cauda do fraque no ar. Combos fluidos em fx/puppeteer-combo.js; o supremo em
// fx/puppeteer-cine.js.
'use strict';

const mrnK4 = () => typeof Kairos !== 'undefined';
const MRN_WOOD_ARR = [210, 168, 119], MRN_SAW_ARR = [236, 214, 176], MRN_BRASS_ARR = [230, 193, 90], MRN_VIOLET_ARR = [141, 108, 255];
// lasca de madeira do Kairos: um caco comprido e fino
if (mrnK4()) Kairos.defineKind('mrnLasca', T => new T.BoxGeometry(1.5, 0.32, 0.2));

Object.assign(MVFX_SFX, {
  mrnPulso: ['mrnEstalo', 0.3], mrnPuxao: ['mrnEstalo', 0.45], mrnGuizoFx: ['mrnGuizo', 0.7], mrnChute: ['mrnSapato', 0.3], mrnRasteira: ['mrnSapato', 0.4],
  mrnGiro: ['mrnTroca', 0.5], mrnArcoFx: ['mrnGuizo', 0.5], mrnFisgaFx: ['mrnEstalo', 0.7], mrnEnrola: ['mrnAfina', 0.8], mrnChicoteFx: ['mrnEstalo', 1],
  mrnSalto: ['mrnGuizo', 0.4], mrnPoeira: ['mrnTamanco', 0.5], mrnXCall: ['mrnAfina', 0.9],
});
Object.assign(ELEMENT_SFX, { mrnToc: 'mrnToc', mrnTamanco: 'mrnTamanco', mrnSapato: 'mrnSapato', mrnFio: 'mrnEstalo', mrnXHit: 'mrnXCorta' });

// ---------- peças ----------
// lascas e serragem: cacos de madeira com contorno de tinta que giram e caem, e o pó claro que fica no ar
FXD.mrnChips = {
  layer: 'front', life: 0.7,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6, dir = (e.dir !== undefined ? e.dir : -90) * DEG, spread = (e.spread || 150) * DEG, k = age / e.life;
    for (let i = 0; i < n; i++) {
      const a = dir + (rr() - 0.5) * spread, sp = (e.speed || 360) * (0.4 + rr() * 0.6), L = (e.size || 9) * (0.6 + rr() * 0.8), spin = rr() * TAU + age * (8 + rr() * 10);
      const x = e.x + Math.cos(a) * sp * age, y = Math.min(-1, e.y + Math.sin(a) * sp * age + 900 * age * age);
      ctx.save(); ctx.translate(x, y); ctx.rotate(spin); ctx.globalAlpha = 1 - k * k;
      ctx.fillStyle = i % 3 ? '#d2a877' : '#f0d2a6'; ctx.strokeStyle = '#4a2c14'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-L / 2, -1.6); ctx.lineTo(L / 2, 0); ctx.lineTo(-L / 2, 1.8); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    ctx.globalAlpha = (1 - k) * 0.7; ctx.fillStyle = 'rgba(236,214,176,0.9)';
    for (let i = 0; i < n + 4; i++) { const a = rr() * TAU, d = (10 + rr() * 30) * (0.3 + k); circle(ctx, e.x + Math.cos(a) * d, e.y + Math.sin(a) * d * 0.7 + k * 16, 1.3); ctx.fill(); }
  },
};
// rótulo no mundo (PINÇA!, FIO SOLTO, FIO CORTADO, REATADO): sobe um palmo e some
FXD.mrnTag = {
  life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env);
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 10);
    ctx.font = `700 ${e.size || 22}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const yy = y - Ease.o(Math.min(1, k * 2)) * 22;
    ctx.lineWidth = 5; ctx.strokeStyle = MRN_INK; ctx.strokeText(e.text, x, yy);
    ctx.fillStyle = e.color || MRN_GOLD_HI; ctx.fillText(e.text, x, yy);
  },
};
// o estalo do fio: uma linha reta de tinta com miolo dourado, da mão até o fim do alcance; no primeiro quadro, branca
FXD.mrnLine = {
  layer: 'front', life: 0.2,
  draw(ctx, e, age, env) {
    const k = age / e.life, a = e.fa ? e.fa(env) : e.a, b = e.fb ? e.fb(env) : e.b, u = Math.min(1, k * 5), tip = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const wob = Math.sin(k * 30) * 6 * (1 - k), mid = [lerp(a[0], tip[0], 0.5), lerp(a[1], tip[1], 0.5) + wob];
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (const [w, col] of [[e.w ? e.w + 2.4 : 5, MRN_INK], [e.w || 2.4, k < 0.2 ? '#ffffff' : `rgb(${MRN_THREAD_RGB})`]]) {
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo(mid[0], mid[1], tip[0], tip[1]); ctx.stroke();
    }
  },
};
// fio cortado: as duas pontas saltam e enrolam para cima
FXD.mrnCutEnds = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age) {
    const k = age / e.life;
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) {
      const pts = [], turns = 0.4 + 1.6 * Ease.o(Math.min(1, k * 2));
      for (let i = 0; i <= 14; i++) { const v = i / 14, a = v * TAU * turns, r = 22 * (1 - v * 0.7); pts.push([e.x + sd * (14 + v * 26 + Math.sin(a) * r * 0.5), e.y - 30 - v * 40 * Ease.o(Math.min(1, k * 3)) + Math.cos(a) * r * 0.5]); }
      ctx.strokeStyle = MRN_INK; ctx.lineWidth = 4.4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = `rgb(${MRN_THREAD_RGB})`; ctx.lineWidth = 1.8; poly(ctx, pts); ctx.stroke();
    }
  },
};
// arco do sapato de verniz: um risco fino, preto com fio branco, e o forro violeta do fraque atrás
FXD.mrnShoeArc = {
  layer: 'front', life: 0.18,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), R = e.r || 90, f = e.face || 1, a0 = (e.a0 !== undefined ? e.a0 : 60) * DEG, a1 = (e.a1 !== undefined ? e.a1 : -60) * DEG;
    const end = lerp(a0, a1, Ease.o(Math.min(1, k * 2.4))), start = lerp(a0, a1, Math.max(0, Ease.o(Math.min(1, k * 2.4)) - 0.55));
    const pts = [];
    for (let i = 0; i <= 12; i++) { const a = lerp(start, end, i / 12); pts.push([x + Math.cos(a) * R * f, y + Math.sin(a) * R]); }
    ctx.globalAlpha = 1 - k * k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(141,108,255,0.6)'; ctx.lineWidth = 10; poly(ctx, pts); ctx.stroke();
    ctx.strokeStyle = '#08060c'; ctx.lineWidth = 5; poly(ctx, pts.slice(3)); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; poly(ctx, pts.slice(6)); ctx.stroke();
  },
};

// ---------- ajudas ----------
const mrnChips = (x, y, n, o = {}) => Effects.spawn('mrnChips', Object.assign({ x, y, n, life: 0.7 }, o));
function mrnSawdust(x, y, n = 4, speed = 180) {
  Particles.burst(PT.DUST, x, y, n, { dir: -90, spread: 170, speed, size: 10, flat: 0.4, rise: 4, life: 0.45, alpha: 0.3, grow: 1.5, drag: 3.6, rgb: MRN_SAW_ARR });
}
function mrnBrassSparks(x, y, n = 5, speed = 360) {
  Particles.burst(PT.STREAK, x, y, n, { spread: 360, speed, size: 2, life: 0.26, drag: 2.2, alpha: 0.95, rgb: MRN_BRASS_ARR });
}
const mrnTag = (x, y, text, color, size = 22) => Effects.spawn('mrnTag', { p: [x, y], text, color, size, life: 0.9 });
const mrnHandOf = view => (view && view.S && view.S.hF ? view.S.hF.slice() : [0, -150]);
const mrnFootOf = (view, back) => (view && view.S ? (back ? view.S.fB : view.S.fF).slice() : [0, -30]);
// onde o Lasca está desenhado agora (o quadril dele), ou a mão do mestre se a vista ainda não o tem
function mrnDollAt(view) {
  const ex = view && view.extra, D = ex && ex.doll ? ex.doll.S : null;
  return D ? D.hip.slice() : mrnHandOf(view);
}

// ---------- impactos ----------
function mrnHitCore(x, y, dir, dmg, s, big = 0) {
  Effects.spawn('impact', { p: [x, y], size: 30 * s, color: '240,210,166', spikeColor: '255,240,176', spikes: 6 });
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 20)), dir);
  // fim de combo fluido: dois quadros em tinta e papel de cartaz, e a pancada sacode a câmera
  if (big >= 2) {
    if (mrnK4()) { Kairos.impactFrame(2, { ink: [26, 15, 36], paper: [246, 241, 238] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.28 }); }
    mrnChips(x, y, 12, { dir: dir > 0 ? -40 : -140, spread: 160, speed: 620, size: 12 });
    Camera.shake(11, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  // o toque do boneco: madeira seca, uma lasca ou duas
  mrnToc: (x, y, dir, big, dmg) => {
    mrnHitCore(x, y, dir, dmg, 0.8 + big * 0.2, big);
    mrnChips(x, y, 3 + big * 2, { dir: dir > 0 ? -30 : -150, spread: 110, speed: 340 });
    Effects.spawn('ring', { p: [x, y], r0: 4, r1: 38, w: 3, color: '240,210,166', life: 0.14 });
  },
  // o tamanco e a cabeçada: pancada cheia, lascas grandes e serragem
  mrnTamanco: (x, y, dir, big, dmg) => {
    mrnHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    mrnChips(x, y, 7 + big * 3, { dir: dir > 0 ? -40 : -140, spread: 150, speed: 520, size: 12 });
    mrnSawdust(x, y, 5, 240);
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80 + big * 26, w: 4, color: '240,210,166', life: 0.2 });
    if (mrnK4() && big) { Kairos.debris('mrnLasca', x, y, 3 + big, { speed: 520, size: 9, spread: 220, color: 0xd2a877, life: 1 }); Kairos.light(x, y, [255, 222, 130], 200, 0.2, 0.4); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  // o sapato de verniz: seco e limpo, um arco e uma faísca branca
  mrnSapato: (x, y, dir, big, dmg) => {
    mrnHitCore(x, y, dir, dmg, 0.9 + big * 0.25, big);
    Effects.spawn('mrnShoeArc', { p: [x - dir * 50, y + 10], r: 60, face: dir, a0: 70, a1: -50, life: 0.16 });
    Particles.burst(PT.STREAK, x, y, 4 + big * 2, { dir: dir > 0 ? -20 : 200, spread: 80, speed: 480, size: 2, life: 0.22, drag: 2, alpha: 0.9, rgb: [255, 255, 255] });
  },
  // o fio: risca branca de um quadro, latão e o estalo
  mrnFio: (x, y, dir, big, dmg) => {
    mrnHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big);
    Effects.spawn('mrnLine', { a: [x - dir * 90, y - 10], b: [x + dir * 30, y + 4], life: 0.12, w: 3 });
    mrnBrassSparks(x, y, 6 + big * 3);
  },
});

// a entidade não tem desenho próprio: quem desenha o Lasca é a vista do mestre (o segundo esqueleto)
PROJ.mrnDoll.draw = () => {};

// ---------- movimento base e golpes ----------
Object.assign(FXP.moves, {
  // a cada quadro: o tom do fio (a nota que o rival OUVE), o "clac" do boneco no pouso, a entrada e a vitória
  'frame.puppeteer'(F, view) {
    if (!view || !view.S) return;
    const ex = view.extra;
    if (!ex) return;
    if (ex.clac) { ex.clac = 0; Sound.sfx('mrnToc', 0.35, { pitch: 1.3 }); const p = mrnDollAt(view); mrnSawdust(p[0], -4, 2, 120); }
    // o tom contínuo: mudo no Surdo, violoncelo no Afinado, violino no Agudo (uma nota longa a cada meio segundo)
    if (ex.mode === 'stage' && ex.note >= 1 && ex.t % 30 === 0) Sound.sfx('mrnFio', ex.note >= 2 ? 0.2 : 0.12, { pitch: 0.5 + ex.T / 100 * 1.5 });
    if (ex.P && ex.P.mode === 'drag' && ex.t % 6 === 0) { mrnSawdust(ex.P.x, -4, 2, 140); Sound.sfx('mrnToc', 0.2, { pitch: 0.8 }); }
    if (F.anim === 'intro') {
      if (F.af === 30) Sound.sfx('mrnCortina', 0.8);
      if (F.af === 52) Sound.sfx('mrnGuizo', 0.6);
      if (F.af === 84) { Sound.sfx('mrnToc', 0.6); mrnBrassSparks(view.S.hF[0], view.S.hF[1] + 40, 4, 200); }
    }
    if (F.anim === 'victory' && F.af === 40) Sound.sfx('mrnGuizo', 0.7);
  },
  'land.puppeteer'(F, view, e) { if (view && view.extra && view.extra.land) view.extra.land(e && e.v ? e.v : 600); },
  'jump.puppeteer'(F, view) { if (view && view.extra) Sound.sfx('mrnGuizo', 0.25, { pitch: 1.2 }); },
  'dash.puppeteer'(F, view) {
    const h = view.S.hip;
    Effects.spawn('mrnShoeArc', { p: [h[0] - F.face * 20, h[1] + 30], r: 50, face: -F.face, a0: 40, a1: -20, life: 0.16 });
  },

  // o pulso estala a cruzeta: uma faísca de latão na mão e, no palco, uma risca que corre o fio até o boneco
  mrnPulso(F, view) {
    const p = mrnHandOf(view), ex = view.extra;
    mrnBrassSparks(p[0], p[1], 3, 220);
    if (ex && ex.mode === 'stage') ex.strum(4);
  },
  mrnPuxao(F, view) {
    const p = mrnHandOf(view), ex = view.extra;
    Effects.spawn('ring', { p, r0: 40, r1: 8, w: 3, color: MRN_THREAD_RGB, life: 0.16 });
    if (ex && ex.mode === 'stage') ex.strum(6);
  },
  mrnPoeira(F, view) {
    const p = mrnDollAt(view);
    mrnSawdust(p[0], -4, 7, 300); mrnChips(p[0], -8, 5, { speed: 380 });
    Decals.crack(p[0], 30, 4, 1);
    Camera.shake(4, 0.16);
  },
  mrnGuizoFx(F, view) { const p = mrnDollAt(view); mrnBrassSparks(p[0], p[1] - 40, 6, 300); },
  mrnChute(F, view) { Effects.spawn('mrnShoeArc', { p: view.S.hip.slice(), r: 92, face: F.face, a0: 70, a1: -60, life: 0.16 }); },
  mrnRasteira(F) { Effects.spawn('mrnShoeArc', { p: [F.x, 44], r: 112, face: F.face, a0: -150, a1: -34, life: 0.2 }); mrnSawdust(F.x + F.face * 70, -4, 4, 220); },
  mrnSalto(F) { mrnSawdust(F.x, -4, 4, 200); },
  mrnGiro(F, view) {
    const c = view.S.neck;
    Effects.spawn('ring', { p: [c[0], c[1] - 40], r0: 10, r1: 60, w: 3, squash: 0.4, color: MRN_THREAD_RGB, life: 0.2 });
  },
  mrnArcoFx(F, view) {
    const p = mrnHandOf(view);
    Effects.spawn('mrnShoeArc', { p, r: 100, face: F.face, a0: -10, a1: -190, life: 0.26 });
  },
  // Fisgada (na mão): o fio sai reto 260 e volta
  mrnFisgaFx(F, view) {
    const ex = view.extra;
    if (ex && ex.mode !== 'hand') return false;
    const a = mrnHandOf(view);
    Effects.spawn('mrnLine', { a, b: [a[0] + F.face * 250, a[1] + 30], life: 0.2 });
    return true;
  },
  mrnEnrola(F, view) {
    const p = mrnHandOf(view);
    Effects.spawn('charge', { follow: () => view.S.hF, life: 0.22, r: 46, n: 10, color: MRN_THREAD_RGB });
    mrnBrassSparks(p[0], p[1], 3, 160);
  },
  mrnChicoteFx(F, view) {
    const a = mrnHandOf(view);
    Effects.spawn('mrnLine', { a, b: [a[0] + F.face * (F.mv === 'X' ? 320 : 200), a[1] + 16], life: 0.22, w: 3 });
    if (mrnK4()) Kairos.chroma(0.12, 0.1);
  },
});

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // o boneco recebe a ordem: a nota do começo do golpe corre o fio (mais depressa no Agudo)
  mrnRege(e, G) {
    const v = G.views[e.slot];
    if (v && v.extra) v.extra.strum(e.note >= 2 ? 2 : e.note === 0 ? 7 : 4);
    Sound.sfx('mrnDedilha', 0.25, { pitch: e.note >= 2 ? 1.8 : e.note === 0 ? 0.6 : 1.1 });
  },
  // todo contato do boneco: ele estremece e solta serragem
  mrnBate(e) { if (e.r === 'hit') mrnSawdust(e.px, e.py, 2, 150); },
  mrnPlanta(e) { Sound.sfx('mrnPlanta', 0.7); mrnSawdust(e.px, -4, 4, 200); },
  mrnMao(e, G) { const v = G.views[e.slot]; Sound.sfx('mrnToc', 0.3, { pitch: 1.4 }); if (v && v.S) mrnBrassSparks(v.S.hF[0], v.S.hF[1] + 30, 3, 160); },
  mrnLanca(e) { Sound.sfx('mrnGuizo', 0.6, { pitch: 1.2 }); Effects.spawn('speedlines', { dir: e.face, life: 0.14, n: 5, alpha: 0.2 }); },
  // o boneco apanhou sem cortar: as juntas se espalham
  mrnClack(e, G) {
    const v = G.views[e.slot];
    mrnChips(e.px, e.py, 9, { dir: e.dir > 0 ? -30 : -150, spread: 140, speed: 520, size: 11 });
    Effects.spawn('impact', { p: [e.px, e.py], size: 34, color: '240,210,166', spikes: 7 });
    if (v && v.extra) v.extra.doll.jolt(e.px, e.py, e.dir * 420, -200);
    Sound.sfx('mrnTamanco', 0.6, { pitch: 1.3 }); Sound.sfx('mrnGuizo', 0.5);
  },
  // o fio cortou: as pontas enrolam, o boneco desaba
  mrnCorta(e, G) {
    const F = G.M.fighters[e.slot], v = G.views[e.slot];
    Effects.spawn('mrnCutEnds', { x: e.px, y: e.py });
    mrnTag(e.px, e.py - 70, 'FIO CORTADO', '#ff6a5a', 26);
    mrnChips(e.px, e.py + 20, 8, { speed: 420 });
    if (v && v.extra) v.extra.doll.jolt(e.px, e.py, 0, 300);
    if (mrnK4()) { Kairos.chroma(0.3, 0.2); Kairos.grade('ash', 0.5, 0.5); }
    ScreenFX.doFlash(0.14, '255,222,130');
    Sound.sfx('mrnCorta', 1); Camera.shake(6, 0.2);
    void F;
  },
  mrnReata(e) {
    mrnTag(e.px, e.py - 80, e.how === 'pick' ? 'NA MÃO' : 'REATADO', MRN_GOLD_HI, 22);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 50, r1: 8, w: 4, color: MRN_THREAD_RGB, life: 0.3 });
    mrnBrassSparks(e.px, e.py, 8, 260);
    Sound.sfx('mrnReata', 0.9);
  },
  mrnSolto(e, G) {
    const F = G.M.fighters[e.slot];
    mrnTag(F.x, F.y - 250, 'FIO SOLTO', '#b8b0c8', 18);
    Sound.sfx('mrnDedilha', 0.5, { pitch: 0.4 });
  },
  // a Descarga: em Pinça, o rótulo; No Limite, a onda
  mrnDescarga(e) {
    mrnTag(e.px, e.py - 60, e.pin ? 'PINÇA!' : 'DESCARGA', MRN_GOLD_HI, e.pin ? 30 : 22);
    Effects.spawn('ring', { p: [e.px, e.py], r0: 10, r1: e.lim ? 190 : 120, w: 6, color: MRN_THREAD_RGB, life: 0.26 });
    mrnBrassSparks(e.px, e.py, 12, 520);
    if (mrnK4()) { Kairos.wave(e.px, e.py, { amp: e.lim ? 22 : 12, r: e.lim ? 340 : 220, life: 0.28 }); Kairos.light(e.px, e.py, [255, 222, 130], 280, 0.25, 0.6); }
    Sound.sfx('mrnDescarga', 1, { pitch: e.lim ? 1.3 : 1 });
    Camera.shake(e.lim ? 9 : 5, 0.22);
  },
  // No Limite há tempo demais: o fio range (aviso de que vai cortar)
  mrnTenso(e, G) {
    const F = G.M.fighters[e.slot];
    mrnTag((F.x + e.px) / 2, -210, 'NO LIMITE!', '#ff9a6a', 18);
    Sound.sfx('mrnFio', 0.5, { pitch: 2.4 });
  },
  mrnArrasta(e) { mrnSawdust(e.px, -4, 4, 200); Sound.sfx('mrnToc', 0.3, { pitch: 0.7 }); },
  mrnTroca(e) {
    for (const x of [e.x0, e.x1]) { Effects.spawn('ring', { p: [x, -110], r0: 70, r1: 10, w: 4, squash: 1.5, color: MRN_THREAD_RGB, life: 0.2 }); mrnBrassSparks(x, -110, 5, 260); }
    Effects.spawn('mrnLine', { a: [e.x0, -150], b: [e.x1, -150], life: 0.16 });
    Sound.sfx('mrnTroca', 1);
  },
  // o Estilingue: a linha branca de um quadro entre os dois lugares e a onda
  mrnEstilingue(e) {
    Effects.spawn('mrnLine', { a: [e.x0, -120], b: [e.x1, -120], life: 0.1, w: 5 });
    Effects.spawn('speedlines', { dir: sgn(e.x1 - e.x0) || 1, life: 0.25, n: 12, alpha: 0.4 });
    if (mrnK4()) { Kairos.wave((e.x0 + e.x1) / 2, -110, { amp: 14, r: 380, life: 0.3 }); Kairos.impactFrame(1, { ink: [26, 15, 36], paper: [255, 240, 176] }); }
    Sound.sfx('mrnEstilingue', 1);
  },
  mrnDedilha(e, G) {
    const v = G.views[e.slot];
    if (v && v.extra) v.extra.strum(e.n);
    Sound.sfx('mrnDedilha', 0.9, { pitch: clamp(14 / Math.max(4, e.n), 0.6, 2) });
  },
  mrnRecolhe(e) { Sound.sfx('mrnEstalo', 0.7, { pitch: 0.8 }); mrnSawdust(e.px, -4, 4, 220); },
  mrnAfina(e, G) {
    const v = G.views[e.slot], p = mrnHandOf(v);
    Effects.spawn('ring', { p, r0: 34, r1: 6, w: 3, color: MRN_THREAD_RGB, life: 0.2 });
    mrnTag(p[0], p[1] - 40, e.wind >= 180 ? 'DUAS VOLTAS' : 'UMA VOLTA', MRN_GOLD_HI, 16);
  },
  mrnChamada(e) { mrnBrassSparks(e.px, e.py - 60, 6, 300); Sound.sfx('mrnGuizo', 0.7, { pitch: 1.4 }); },
  mrnGangorra(e) { Sound.sfx('mrnGuizo', 0.6); mrnSawdust(e.px, -4, 4, 220); },
});
