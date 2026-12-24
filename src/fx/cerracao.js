// Monge Feiticeiro da Névoa — impactos, projéteis (as criaturas de névoa e o gerente dos bancos), os bancos no palco e
// os eventos da mecânica (o Banco de Névoa).
// Linguagem: INCENSO (o turíbulo de bronze, brasa por dentro, fumaça que sobe em fiapos e fica no rastro), NÉVOA DE
// FEITIÇO (ardósia-azulada com contorno de tinta e borda clara: os bancos, as mãos, as serpentes, as garças) e SELO (o
// anel no chão, as marcas anil que acendem). Nada aqui decide nada: a simulação está em moves/cerracao*.js.
// Combos fluidos em fx/cerracao-combo.js; o supremo em fx/cerracao-cine.js; as criaturas em fx/cerracao-extra.js.
'use strict';

const crrK4 = () => typeof Kairos !== 'undefined';

Object.assign(PROJ_SFX, { crrSerpent: 'crrHiss', crrHeron: 'crrWing' });
Object.assign(MVFX_SFX, {
  crrCenserFx: ['crrClink', 0.3], crrChainFx: ['crrChain', 0.5], crrArcFx: ['crrSwing', 0.4], crrFloorFx: ['crrMist', 0.3], crrColumnFx: ['crrColumn', 0.6],
  crrKickArc: ['crrMist', 0.25], crrSweepFx: ['crrMist', 0.35], crrSmokeStep: ['crrMist', 0.35], crrPalmFx: ['crrExhale', 0.4], crrWingFx: ['crrWing', 0.5],
  crrSigilFx: ['crrSigil', 0.5], crrCallFx: ['crrCall', 0.7], crrExhaleFx: ['crrExhale', 0.9], crrHeronFx: ['crrWing', 0.7], crrVanishFx: ['crrVanish', 0.8],
  crrReformFx: ['crrCondense', 0.7], crrSpinFx: ['crrChain', 0.7], crrBurstFx: ['crrExhale', 0.9], crrPullFx: ['crrChain', 0.7], crrLandFog: ['crrCondense', 0.8],
  crrDropLand: ['crrThud', 0.8], crrGiantHandFx: ['crrCall', 0.8], crrCoilFx: ['crrHiss', 0.6], crrSqueezeFx: ['crrSqueeze', 0.9], crrRootsFx: ['crrCall', 0.6],
  crrRootPullFx: ['crrGrasp', 0.8], crrHeronLiftFx: ['crrWing', 0.8], crrOrbitFx: ['crrChain', 0.6], crrHeronFlockFx: ['crrWing', 0.9], crrFogWaveFx: ['crrExhale', 0.6],
  crrFogWaveBig: ['crrExhale', 1], crrDragonFx: ['crrHiss', 0.9], crrHandsFx: ['crrCall', 0.8], crrHeelOut: ['crrMist', 0.6], crrXCall: ['crrSigil', 0.8],
});
Object.assign(ELEMENT_SFX, { crrEmber: 'crrClink', crrHeavy: 'crrSwing', crrSmoke: 'crrExhale', crrWisp: 'crrMist', crrGrasp: 'crrGrasp', crrCoil: 'crrHiss', crrFeather: 'crrWing', crrGiantHit: 'crrGrasp', crrWave: 'crrExhale', crrXHit: 'crrXCrash' });

// ---------- peças ----------
// névoa: bolhas ardósia com contorno de tinta fino que crescem e somem
// atrás dos lutadores (camada 'back'): a baforada nunca tapa um corpo; na frente só os fiapos finos
FXD.crrMist = {
  layer: 'back', life: 0.7,
  // contorno só por fora (a tinta de todas as bolhas primeiro, a névoa por cima): uma nuvem, não um cacho de bolhas
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 6, R = e.r || 40, P = [];
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, d = R * (0.2 + rr() * 0.8) * (0.6 + k * 0.8), r = R * (0.3 + rr() * 0.35) * (0.6 + Ease.o(k) * 0.9);
      P.push([x + Math.cos(a) * d, y + Math.sin(a) * d * 0.5 - k * (e.rise || 30), r]);
    }
    const ell = (p, r) => { ctx.beginPath(); ctx.ellipse(p[0], p[1], r * 1.3, r * 0.8, 0, 0, TAU); ctx.fill(); };
    // translúcida e breve: a névoa de efeito nunca esconde um lutador
    ctx.globalAlpha = Math.pow(1 - k, 1.4) * Math.min(e.alpha || 0.5, 0.5);
    ctx.fillStyle = `rgba(13,16,19,${0.55 * (1 - k)})`; for (const p of P) ell(p, p[2] + 1.8);
    ctx.fillStyle = `rgb(${e.rgb || CRR_FOG_RGB})`; for (const p of P) ell(p, p[2]);
    ctx.fillStyle = 'rgba(222,228,246,0.75)'; for (const p of P) { ctx.beginPath(); ctx.ellipse(p[0] - p[2] * 0.2, p[1] - p[2] * 0.35, p[2] * 0.8, p[2] * 0.28, 0, 0, TAU); ctx.fill(); }
  },
};
// fumaça de incenso que sobe em fiapos (a coluna, o estouro, o turíbulo)
FXD.crrSmoke = {
  layer: 'front', life: 0.9,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), rr = rng(e.seed), n = e.n || 5, H = e.h || 120;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const ox = (rr() - 0.5) * (e.w || 60), ph = rr() * TAU, top = y - H * Ease.o(Math.min(1, k * 1.4)) * (0.6 + rr() * 0.4);
      const pts = [];
      for (let s = 0; s <= 6; s++) { const v = s / 6; pts.push([x + ox + Math.sin(ph + v * 5 + age * 6) * 12 * v, lerp(y, top, v)]); }
      // fiapo claro com fio de tinta fino: sobe e some sem virar mancha escura
      const lw = Math.min(10, e.lw || 8) * (1 - k * 0.5);
      ctx.globalAlpha = Math.pow(1 - k, 1.3) * 0.7; ctx.strokeStyle = 'rgba(13,16,19,0.35)'; ctx.lineWidth = lw + 2.4; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgb(176,188,220)'; ctx.lineWidth = lw; poly(ctx, pts); ctx.stroke();
      ctx.strokeStyle = 'rgba(236,240,252,0.85)'; ctx.lineWidth = lw * 0.35; poly(ctx, pts.map(p => [p[0] - 2, p[1]])); ctx.stroke();
    }
  },
};
// anel no chão (selo, ondulação da névoa onde a criatura vai sair)
FXD.crrRipple = {
  layer: 'back', life: 0.45,
  draw(ctx, e, age) {
    const k = age / e.life, r = (e.r0 || 10) + ((e.r1 || 110) - (e.r0 || 10)) * Ease.o(k);
    ctx.globalAlpha = (1 - k) * (e.alpha || 1);
    ctx.translate(e.x, e.y !== undefined ? e.y : 3); ctx.scale(1, e.squash || 0.16);
    for (let i = 0; i < (e.rings || 2); i++) {
      const rr = r * (1 - i * 0.28);
      ctx.lineWidth = (e.w || 6) * (1 - k * 0.5); ctx.strokeStyle = 'rgba(13,16,19,0.75)'; circle(ctx, 0, 0, rr + 1); ctx.stroke();
      ctx.lineWidth *= 0.6; ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},0.95)`; circle(ctx, 0, 0, rr); ctx.stroke();
    }
  },
};
// brasas do turíbulo
FXD.crrEmbers = {
  layer: 'front', life: 0.6,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 8, g = 600;
    for (let i = 0; i < n; i++) {
      const a = (e.dir !== undefined ? e.dir : -90) * DEG + (rr() - 0.5) * (e.spread || 160) * DEG, sp = (e.speed || 300) * (0.4 + rr() * 0.6);
      const x = e.x + Math.cos(a) * sp * age, y = e.y + Math.sin(a) * sp * age + 0.5 * g * age * age;
      ctx.globalAlpha = Math.max(0, 1 - age / e.life);
      ctx.fillStyle = i % 3 ? CRR_EMBER : '#fff1d8'; circle(ctx, x, y, (e.size || 2.4) * (1 - age / e.life * 0.5)); ctx.fill();
    }
  },
};
// penas de névoa que caem rodando
FXD.crrFeathers = {
  layer: 'front', life: 1,
  draw(ctx, e, age) {
    const rr = rng(e.seed), n = e.n || 6;
    for (let i = 0; i < n; i++) {
      const a = rr() * TAU, sp = (e.speed || 220) * (0.4 + rr() * 0.6), sway = Math.sin(age * 6 + i) * 18;
      const x = e.x + Math.cos(a) * sp * age * 0.7 + sway, y = e.y + Math.sin(a) * sp * age * 0.4 + age * age * 160;
      if (y > -2) continue;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(age * 5 + i) * 0.8); ctx.globalAlpha = Math.max(0, 1 - age / e.life);
      ctx.fillStyle = CRR_INK; ctx.beginPath(); ctx.ellipse(0, 0, 9, 3.4, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgb(222,228,246)'; ctx.beginPath(); ctx.ellipse(0, 0, 7.5, 2.2, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
  },
};
// texto no mundo (PERDIDO, PELAS COSTAS, a névoa que se ganha)
const crrTagY = (top, low) => (top > -270 ? top : Math.min(low, -40));
FXD.crrTag = {
  life: 1,
  draw(ctx, e, age, env) {
    const k = age / e.life, [x, y] = fxPos(e, env), size = e.size || 22;
    let ty = y - k * 24;
    // nunca sob a faixa da HUD (o relógio e as barras): o teto é na tela, para valer com qualquer câmera; cada rótulo
    // tem a sua linha (o PELAS COSTAS fica abaixo do PERDIDO)
    const T = ctx.getTransform ? ctx.getTransform() : null, H = ctx.canvas ? ctx.canvas.height : 0;
    if (T && H && T.d > 0) { const top = H * 0.15 + size * T.d * (1 + (e.lane || 0) * 1.25), sy = T.b * x + T.d * ty + T.f; if (sy < top) ty += (top - sy) / T.d; }
    ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k * 8);
    ctx.font = `700 ${size}px "Bebas Neue", Impact, sans-serif`;
    ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    ctx.lineWidth = 5; ctx.strokeStyle = CRR_INK; ctx.strokeText(e.text, x, ty);
    ctx.fillStyle = e.color || '#dfe4ea'; ctx.fillText(e.text, x, ty);
  },
};
// os bancos: o corpo da névoa atrás dos dois lutadores (os fiapos da frente saem do gerente, em drawProjectiles)
FXD.crrFogBack = {
  layer: 'back', life: 1e9,
  draw(ctx, e, age, env) {
    const M = env && env.M;
    if (!M || M !== e.M) { e.life = -1; return; }
    const F = M.fighters[e.slot];
    if (!F || F.char !== 'cerracao') return;
    crrBanksBack(ctx, F, env.frame || 0);
  },
};

const crrCenserOf = view => (view && view.extra && view.extra.chain.ready ? view.extra.chain.end().slice() : view.S.hF.slice());
function crrMistFx(x, y, r, o = {}) { Effects.spawn('crrMist', Object.assign({ p: [x, y], r, seed: (x * 5 + y) | 0 }, o)); }
function crrSmokeFx(x, y, o = {}) { Effects.spawn('crrSmoke', Object.assign({ p: [x, y], seed: (x * 3 + y) | 0 }, o)); }
function crrTagFx(x, y, text, color, size, lane = 0) { Effects.spawn('crrTag', { p: [x, y], text, color, size, lane, life: 1 }); }
function crrEmberFx(x, y, n, o = {}) { Effects.spawn('crrEmbers', Object.assign({ x, y, n, seed: (x * 7 + y) | 0 }, o)); }

// ---------- impactos ----------
function crrHitCore(x, y, dir, dmg, s, big) {
  bloodSpray(x, y, Math.max(1, Math.round(dmg / 34)), dir);
  crrMistFx(x, y, 22 + s * 14, { n: 4 + Math.round(s * 2), alpha: 0.6, life: 0.5 });
  if (big >= 2) {
    if (crrK4()) { Kairos.impactFrame(2, { ink: [13, 16, 19], paper: [212, 220, 240] }); Kairos.shot('slam', { dir }); Kairos.wave(x, y, { amp: 16, r: 280, life: 0.3 }); }
    Effects.spawn('ring', { p: [x, y], r0: 10, r1: 150, w: 6, color: CRR_ANIL_RGB, life: 0.3 });
    Camera.shake(10, 0.3);
  }
}
Object.assign(FXP.hitTypes, {
  crrEmber: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 0.6, big); crrEmberFx(x, y, 8, { dir: dir > 0 ? -30 : -150, spread: 120, speed: 340 }); },
  crrHeavy: (x, y, dir, big, dmg) => {
    crrHitCore(x, y, dir, dmg, 1.2 + big * 0.3, big);
    crrEmberFx(x, y, 14, { dir: dir > 0 ? -30 : -150, spread: 160, speed: 480, size: 3 });
    Effects.spawn('ring', { p: [x, y], r0: 8, r1: 80 + big * 30, w: 4, color: '255,190,120', life: 0.2 });
    if (crrK4() && big) { Kairos.light(x, y, [255, 180, 106], 220, 0.22, 0.5); }
    if (big) Camera.shake(5 + big * 3, 0.2);
  },
  crrSmoke: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 1 + big * 0.2, big); crrSmokeFx(x, y + 30, { n: 5, h: 120, w: 60 }); },
  crrWisp: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 0.9 + big * 0.2, big); Effects.spawn('slash', { p: [x - dir * 30, y], r: 70, face: dir, a0: -70, a1: 60, color: CRR_MIST_RGB, life: 0.18 }); },
  crrGrasp: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 1, big); crrMistFx(x, y - 20, 50, { n: 7, alpha: 0.75, rise: 40 }); },
  crrCoil: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 0.8, big); Effects.spawn('ring', { p: [x, y], r0: 60, r1: 20, w: 5, color: CRR_FOG_RGB, life: 0.2, squash: 0.45 }); },
  crrFeather: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 0.9, big); Effects.spawn('crrFeathers', { x, y, n: 5 + big * 3, seed: (x | 0) + 3 }); },
  crrGiantHit: (x, y, dir, big, dmg) => {
    crrHitCore(x, y, dir, dmg, 1.6, Math.max(2, big));
    crrMistFx(x, y, 110, { n: 10, alpha: 0.85, life: 0.8, rise: 60 });
  },
  crrWave: (x, y, dir, big, dmg) => { crrHitCore(x, y, dir, dmg, 1.4, Math.max(2, big)); Effects.spawn('crrRipple', { x, r1: 260, w: 7, rings: 3 }); },
});

// ---------- projéteis ----------
// o gerente: os fiapos baixos na frente das canelas e a marca do rival perdido
PROJ.crrMgr.draw = (ctx, P, x, y, G) => {
  const M = G && G.M, F = M && M.fighters[P.crr];
  if (!F) return;
  crrBanksFront(ctx, F, G.frame || 0);
  const v = G.views && G.views[1 - P.crr];
  if (F.crrFoeLost > 0 && v && v.S) crrLostMark(ctx, v.S, clamp(F.crrFoeLost / 6, 0, 1), G.frame || 0);
};
// a mão: aviso (o chão de névoa ondula e escurece), a mão sobe aberta e fecha agarrando, depois se desfaz
PROJ.crrHand.draw = (ctx, P, x) => {
  const warn = CRR_HAND_WARN, t = P.t, rise = 4, w0 = warn - (P.fog ? CRR_HAND_WARN : CRR_HAND_WEAK_WARN);
  // aviso: o chão de névoa escurece e o anel do selo se fecha; nos últimos 4 quadros a mão já sobe (ainda sem acertar)
  if (t < warn) {
    const u = clamp((t - w0) / Math.max(1, warn - w0), 0, 1);
    ctx.save(); ctx.translate(x, -2); ctx.scale(1, 0.18);
    ctx.fillStyle = `rgba(13,16,19,${0.25 + 0.4 * u})`; circle(ctx, 0, 0, 26 + u * 22); ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = `rgba(${CRR_ANIL_RGB},${0.5 + 0.4 * u})`; circle(ctx, 0, 0, 60 - u * 20); ctx.stroke();
    ctx.restore();
    crrWisp(ctx, x, -10, 10, 0.5 + 0.5 * u, t * 3);
  }
  const up = Ease.o(clamp((t - (warn - rise)) / rise, 0, 1));
  if (up <= 0) return;
  const a = t - warn, fade = a > CRR_HAND_UP ? clamp(1 - (a - CRR_HAND_UP) / 10, 0, 1) : 1;
  // aberta ao chegar, fecha agarrando nos quadros ativos
  const open = a < 1 ? 1 : clamp(1 - (a - 1) / 3, 0, 1);
  crrDrawHand(ctx, x, 0, (150 + Math.min(a, 6) * 4) * up * (P.fog ? 1 : 0.8), open, P.face || 1, fade, t, P.fog ? 1.1 : 0.85);
};
// a serpente: a cabeça sai do chão e corre rente, ondulando; a que nadou na névoa fica maior
PROJ.crrSerpent.draw = (ctx, P, x, y) => {
  const dir = P.dir || 1, t = P.t;
  if (t < CRR_SNAKE_RISE) {
    const u = t / CRR_SNAKE_RISE;
    crrDrawSerpent(ctx, [[x - dir * 30, 4], [x - dir * 16, -6 * u], [x, y * u]], 14, u, t, -Math.PI / 2 + dir * Math.PI / 2 * u);
    return;
  }
  const w = P.fed ? 30 : 22;
  crrDrawSerpent(ctx, crrSerpentPath(x, y, dir, P.fed ? 140 : 120, t, 10), w, 1, t);
};
PROJ.crrHeron.draw = (ctx, P, x, y) => {
  if (P.t < P.warn) { if (P.mode === 'up') crrWisp(ctx, x, -10, 12, 0.8, P.t * 3); return; }
  const ang = P.mode === 'up' ? -Math.PI / 2 : Math.atan2(P.vy, P.vx), flap = 0.5 + 0.5 * Math.sin(P.t * 0.9);
  crrDrawHeron(ctx, x, y, ang, P.mode === 'up' ? 150 : 132, flap, 1, P.t);
};
PROJ.crrPuff.draw = (ctx, P, x) => {
  const k = P.t / 8;
  ctx.save(); ctx.globalAlpha = 1 - k * 0.6;
  for (let i = 0; i < 7; i++) {
    const a = Math.PI + i / 6 * Math.PI, r = 30 + k * 80, px = x + Math.cos(a) * r, py = -20 + Math.sin(a) * r * 0.5;
    ctx.fillStyle = 'rgba(13,16,19,0.5)'; circle(ctx, px, py, 24 + 2); ctx.fill();
    ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; circle(ctx, px, py, 24); ctx.fill();
  }
  ctx.restore();
};

// ---------- locomoção, entrada e vitória ----------
Object.assign(FXP.moves, {
  'frame.cerracao'(F, view) {
    // os bancos atrás dos lutadores: um efeito por partida e por lado, sempre presente
    const M = typeof G !== 'undefined' && G ? G.M : null;
    if (M && M.fighters && M.fighters[F.slot] === F && !Effects.list.some(e => e.type === 'crrFogBack' && e.slot === F.slot && e.M === M)) Effects.spawn('crrFogBack', { slot: F.slot, M, life: 1e9 });
    if (!view || !view.S) return;
    const S = view.S, ex = view.extra, t = ex ? ex.t : 0;
    if (F.st === 'run' && t % 7 === 0) crrMistFx(F.x - F.face * 20, -12, 18, { alpha: 0.35, life: 0.5 });
    if (F.anim === 'intro') {
      // um banco rola até o ponto dele e ele se condensa de dentro dela
      if (F.af < 46 && F.af % 4 === 0) crrMistFx(F.x - F.face * (60 - F.af), -40, 50, { alpha: 0.75, life: 0.8, rise: 10 });
      if (F.af === 46) { crrMistFx(F.x, -90, 80, { alpha: 0.85, life: 0.9 }); Effects.spawn('crrRipple', { x: F.x, r1: 150, w: 5, rings: 3 }); }
      if (F.af === 72 && ex) crrSmokeFx(crrCenserOf(view)[0], crrCenserOf(view)[1] - 10, { n: 4, h: 140, w: 30, life: 1 });
    }
    if (F.anim === 'victory' && F.af === 30) Effects.spawn('crrVictoryGlyph', { x: F.x, slot: F.slot, life: 4 });
    if (F.anim === 'fid.crrBeads' && F.af % 8 === 0 && F.af > 0 && ex && ex.bead) ex.bead();
    if (F.anim === 'fid.crrSwing' && F.af === 18) crrSmokeFx(crrCenserOf(view)[0], crrCenserOf(view)[1], { n: 3, h: 70, w: 20, life: 0.8 });
    void S;
  },
  'land.cerracao'(F, view, e) {
    const v = e && e.v ? e.v : 600;
    if (view && view.extra && view.extra.land) view.extra.land(v);
    if (v > 900) Effects.spawn('crrRipple', { x: F.x, r1: 80, w: 4, life: 0.35 });
  },
  'jump.cerracao'(F) { crrMistFx(F.x, -10, 24, { alpha: 0.4, life: 0.45 }); },
  'dash.cerracao'(F) {
    const inFog = F.crrIn >= 0;
    crrMistFx(F.x - F.face * 30, -60, inFog ? 46 : 30, { alpha: inFog ? 0.8 : 0.45, life: 0.45 });
    if (inFog) Sound.sfx('crrVanish', 0.5, { pitch: 1.3 });
  },
});
// a vitória: a névoa gira em volta dele e escreve o 霧
FXD.crrVictoryGlyph = {
  layer: 'front', life: 4,
  draw(ctx, e, age) {
    const k = Math.min(1, age * 1.5) * Math.min(1, (e.life - age) * 2), x0 = e.x;
    for (let i = 0; i < 18; i++) {
      const a = age * 1.6 + i / 18 * TAU, r = 150 - Math.min(1, age * 0.6) * 60, x = x0 + Math.cos(a) * r, y = -120 + Math.sin(a) * r * 0.35;
      ctx.globalAlpha = k * 0.4; ctx.fillStyle = 'rgba(13,16,19,0.5)'; circle(ctx, x, y, 16); ctx.fill();
      ctx.fillStyle = `rgb(${CRR_FOG_RGB})`; circle(ctx, x, y, 14); ctx.fill();
    }
    const w = Math.min(1, Math.max(0, age - 0.8) * 1.2);
    if (w > 0) {
      ctx.globalAlpha = k * w;
      ctx.font = '700 70px "Noto Serif JP", serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(13,16,19,0.85)'; ctx.strokeText('霧', x0, -300);
      ctx.fillStyle = 'rgba(200,210,240,0.95)'; ctx.fillText('霧', x0, -300);
    }
  },
};

// ---------- golpes de base e especiais ----------
Object.assign(FXP.moves, {
  crrCenserFx(F, view) { const p = crrCenserOf(view); crrEmberFx(p[0], p[1], 5, { speed: 200, spread: 220 }); crrMistFx(p[0], p[1], 18, { n: 3, alpha: 0.5, life: 0.4 }); },
  crrChainFx(F, view) { const p = crrCenserOf(view); crrSmokeFx(p[0], p[1], { n: 2, h: 60, w: 20, life: 0.6, lw: 7 }); },
  crrArcFx(F, view) { Effects.spawn('slash', { p: view.S.sh.slice(), r: 130, face: F.face, a0: -130, a1: 40, color: CRR_MIST_RGB, life: 0.2 }); },
  crrFloorFx(F) { Effects.spawn('crrRipple', { x: F.x + F.face * 40, r1: 50, w: 3, life: 0.3 }); },
  crrColumnFx(F) { crrSmokeFx(F.x + F.face * 50, -8, { n: 7, h: 300, w: 50, life: 0.8, lw: 12 }); },
  crrKickArc(F, view) { Effects.spawn('slash', { p: view.S.hip.slice(), r: 90, face: F.face, a0: 70, a1: -60, color: CRR_MIST_RGB, life: 0.16 }); },
  crrSweepFx(F) { crrMistFx(F.x + F.face * 70, -12, 34, { alpha: 0.55 }); },
  crrSmokeStep(F) { crrMistFx(F.x - F.face * 30, -20, 30, { alpha: 0.55, life: 0.5 }); },
  crrPalmFx(F, view) { const p = view.S.hB; crrSmokeFx(p[0], p[1] + 20, { n: 3, h: 90, w: 30, life: 0.6 }); },
  crrWingFx(F, view) { Effects.spawn('crrFeathers', { x: view.S.fF[0], y: view.S.fF[1], n: 4, seed: F.x | 0 }); },
  // o selo: as marcas acendem e um anel de selo se fecha na mão de trás
  crrSigilFx(F, view) {
    const p = view.S.hB;
    Effects.spawn('ring', { p: p.slice(), r0: 44, r1: 8, w: 3, color: CRR_MARK_RGB, life: 0.22 });
    if (crrK4()) Kairos.light(p[0], p[1], [169, 184, 242], 160, 0.25, 0.4);
  },
  crrCallFx(F, view) { const p = view.S.hB; Effects.spawn('ring', { p: p.slice(), r0: 8, r1: 70, w: 4, color: CRR_MARK_RGB, life: 0.25 }); crrMistFx(p[0], p[1], 30, { alpha: 0.6 }); },
  crrExhaleFx(F, view) {
    const p = crrCenserOf(view);
    crrSmokeFx(p[0], p[1], { n: 4, h: 110, w: 60, life: 0.6, lw: 8 });
    Effects.spawn('crrRipple', { x: F.x + F.face * 210, r1: 130, w: 5, rings: 2, life: 0.45 });
    if (crrK4()) Kairos.wave(F.x + F.face * 160, -60, { amp: 8, r: 220, life: 0.3 });
  },
  crrHeronFx(F) { Effects.spawn('crrFeathers', { x: F.x, y: -40, n: 8, speed: 300, seed: (F.x | 0) + 1 }); crrMistFx(F.x, -10, 40, { alpha: 0.6 }); },
  crrVanishFx(F, view) { crrMistFx(view.S.hip[0], view.S.hip[1] - 30, 70, { n: 9, alpha: 0.85, life: 0.6, rise: 20 }); },
  crrReformFx(F, view) { Effects.spawn('ring', { p: [view.S.hip[0], view.S.hip[1] - 30], r0: 90, r1: 10, w: 4, color: CRR_ANIL_RGB, life: 0.2 }); crrMistFx(F.x, F.y - 80, 50, { alpha: 0.7, life: 0.4, rise: -20 }); },
  crrSpinFx(F, view) { Effects.spawn('ring', { p: [view.S.hF[0], view.S.hF[1] - 10], r0: 30, r1: 90, w: 5, color: CRR_FOG_RGB, life: 0.4, squash: 0.35 }); },
  crrBurstFx(F) {
    crrMistFx(F.x, F.y - 40, 60, { n: 6, alpha: 0.5, life: 0.45 });
    Effects.spawn('ring', { p: [F.x, F.y - 90], r0: 20, r1: 150, w: 6, color: CRR_FOG_RGB, life: 0.3 });
    Effects.spawn('crrRipple', { x: F.x, r1: 170, w: 6, rings: 3, life: 0.5 });
    if (crrK4()) Kairos.wave(F.x, F.y - 90, { amp: 12, r: 220, life: 0.3 });
  },
  crrPullFx(F, view) {
    const p = crrCenserOf(view);
    crrSmokeFx(p[0], p[1], { n: 3, h: 60, w: 30, life: 0.5 });
    if (F.crrHbFog) Effects.spawn('crrHandPull', { x: F.x + F.face * 200, face: -F.face, slot: F.slot, life: 0.5 });
  },
  crrLandFog(F) { crrMistFx(F.x, -50, 100, { n: 10, alpha: 0.85, life: 0.7, rise: 10 }); Effects.spawn('crrRipple', { x: F.x, r1: 160, w: 5, rings: 3 }); },
  crrDropLand(F) { crrEmberFx(F.x + F.face * 30, -10, 14, { speed: 420 }); Effects.spawn('crrRipple', { x: F.x + F.face * 30, r1: 120, w: 5, rings: 2 }); Camera.shake(6, 0.2); },
});
// a mão que puxa (← pesado com o rival na névoa): a mão sai da névoa do lado dele e o arrasta
FXD.crrHandPull = {
  layer: 'front', life: 0.5,
  draw(ctx, e, age) {
    const k = age / e.life, up = Ease.o(Math.min(1, k * 4));
    crrDrawHand(ctx, e.x + e.face * k * 120, 0, 130 * up, k < 0.3 ? 1 : 0, e.face, 1 - Math.max(0, k - 0.6) / 0.4, age * 60, 0.95);
  },
};

// ---------- eventos da mecânica ----------
Object.assign(FXP.events, {
  // névoa nova ou engrossada
  crrFog(e) {
    crrMistFx(e.at, -40, 40 + e.w * 0.15, { n: 5, alpha: 0.45, life: 0.5, rise: 10 });
    Effects.spawn('crrRipple', { x: e.px, r1: e.w, w: 4, rings: e.made ? 3 : 1, life: 0.5 });
    if (e.made) Sound.sfx('crrFogIn', 0.5);
  },
  crrGone(e) { crrMistFx(e.px, -60, e.w * 0.5, { n: 8, alpha: 0.5, life: 0.9, rise: 50 }); Sound.sfx('crrMist', 0.4, { pitch: 1.2 }); },
  crrLostOn(e, G) {
    const D = G.M.fighters[e.target];
    // logo acima da cabeça; com o rival alto (a faixa do HUD), abaixo dos pés dele; na cinemática (câmera de perto) só o
    // rótulo da HUD
    if (!G.M.cine) crrTagFx(D.x, crrTagY(D.y - 215, D.y + 50), 'PERDIDO', '#d6defa', 26);
    Sound.sfx('crrLost', 0.7);
  },
  crrLostOff() {},
  crrBackHit(e) { crrTagFx(e.px, crrTagY(e.py - 90, e.py + 70), 'PELAS COSTAS', '#ffd9a8', 22, 1); },
  crrHandUp(e) { Effects.spawn('crrRipple', { x: e.px, r1: 90, w: 5, rings: 2 }); crrMistFx(e.px, -30, 40, { alpha: 0.6 }); Sound.sfx('crrGrasp', 0.5, { pitch: 1.2 }); },
  crrSnakeFed(e) { Effects.spawn('ring', { p: [e.px, e.py], r0: 50, r1: 14, w: 4, color: CRR_FOG_RGB, life: 0.2 }); Sound.sfx('crrHiss', 0.6, { pitch: 0.8 }); },
  crrFeatherDrop(e) { Effects.spawn('crrFeathers', { x: e.px, y: -20, n: 6, seed: e.px | 0 }); },
  crrVanish(e) { crrMistFx(e.px, -90, 70, { n: 9, alpha: 0.85, life: 0.7, rise: 20 }); Effects.spawn('crrRipple', { x: e.tx, r1: 70, w: 4, rings: 2, life: 0.5 }); },
  crrReappear(e) { crrMistFx(e.px, -90, 60, { n: 8, alpha: 0.8, life: 0.5, rise: -10 }); if (crrK4()) Kairos.wave(e.px, -90, { amp: 8, r: 160, life: 0.25 }); },
  crrMistStep(e) { crrMistFx(e.px, -70, 60, { n: 8, alpha: 0.75, life: 0.6 }); },
});
