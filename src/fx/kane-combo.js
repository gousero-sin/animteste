// The Ember Crucible — Kane, o Fundidor de Sinos: DEZ ESCULTURAS SÓLIDAS ÚNICAS para os 10 combos fluidos.
// Nenhuma peça se repete — cada combo fluido tem sua própria arquitetura de bronze fundido, verdigris, ouro e nanquim #141210:
//   1. LC  (Três Badaladas)  -> FXD.knbComboShumoku      : Tora Suspensa de Santuário (Shumoku) em correntes + mandalas 鐘
//   2. LCF (Aríete do Templo)-> FXD.knbComboGates        : Portão Duplo de Bronze Cravejado arrombado pela investida
//   3. LCD (Molde de Barro)  -> FXD.knbComboMold         : Fôrma/Molde de Fundição em barro e ferro que fecha e racha
//   4. LCU (Torre Sineira)   -> FXD.knbComboBelfry       : Estrutura de Campanário de Madeira e Verdigris até o telhado
//   5. LCB (Volta do Jugo)   -> FXD.knbComboPendulum     : Grande Pêndulo de Corrente e Badalo em arco de 180°
//   6. KC  (Passos de Bronze)-> FXD.knbComboCymatics     : Cinco Polígonos Cimáticos Sagrados (3, 4, 5, 6 e 8 lados)
//   7. KCF (Quebra-Portão)   -> FXD.knbComboRoller       : Rolo Cilíndrico de Bronze Entalhado esmagando o caminho
//   8. KCD (Fundação)        -> FXD.knbComboInvertedBell : Campânula de Bronze Invertida ressoando no chão
//   9. KCU (Contrapeso)      -> FXD.knbComboPulley       : Roldana e Contrapeso de Ferro da Fundição içando os dois
//  10. KCB (Pêndulo Largo)   -> FXD.knbComboCarillon     : Carrilhão Circular de 6 Sinos de Bronze girando e tocando
'use strict';

Object.assign(MVFX_SFX, {
  knbComboLcStart: ['knbRope', 0.45],
  knbComboLcfStart: ['knbHeavy', 0.45],
  knbComboLcdStart: ['knbHeavy', 0.45],
  knbComboLcuStart: ['knbBell', 0.45],
  knbComboLcbStart: ['knbRope', 0.5],
  knbComboKcStart: ['knbBell', 0.45],
  knbComboKcfStart: ['knbRam', 0.5],
  knbComboKcdStart: ['knbDeep', 0.5],
  knbComboKcuStart: ['knbRope', 0.5],
  knbComboKcbStart: ['knbBell', 0.5],
  knbTollPulseFx: ['knbBell', 0.5],
  knbThirdTollFx: ['knbDeep', 0.85],
  knbMoldCrackFx: ['knbDeep', 0.8],
  knbTowerRingFx: ['knbEcho', 0.55],
  knbYokeSpinFx: ['knbRope', 0.65],
  knbStepRingFx: ['knbHeavy', 0.45],
  knbGateCrashFx: ['knbRam', 0.85],
  knbPendulumArcFx: ['knbBell', 0.6],
});

function knbComboPair(env, e) {
  const M = env && env.M;
  if (!M || !M.fighters) return [null, null];
  const F = M.fighters[e.slot], D = M.fighters[1 - e.slot];
  return [F, D];
}

function knbComboFade(e, age, env, mvId, holdUntilF, tail = 0.24) {
  const [F] = knbComboPair(env, e);
  const active = F && F.st === 'attack' && F.mv === mvId && F.mf <= holdUntilF;
  if (e.endT === undefined && !active) {
    e.endT = age;
    e.life = Math.min(e.life, age + tail);
  }
  return e.endT === undefined ? Math.min(1, age * 10) : clamp(1 - (age - e.endT) / tail, 0, 1);
}

const knbComboFoePos = F => {
  const O = typeof G !== 'undefined' && G && G.M ? G.M.fighters[1 - F.slot] : null;
  return O ? [O.x, O.y - 100] : [F.x + F.face * 105, F.y - 100];
};

// Mini sino de bronze sólido para o Campanário e o Carrilhão
function knbDrawMiniBell(ctx, x, y, sc, lit = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.beginPath(); ctx.arc(0, -22, 6, Math.PI, TAU);
  ctx.lineWidth = 4; ctx.strokeStyle = KNB_INK; ctx.stroke();
  ctx.lineWidth = 2; ctx.strokeStyle = KNB_PATINA_HI; ctx.stroke();
  const pts = [[-10, -20], [10, -20], [15, -6], [18, 8], [-18, 8], [-15, -6]];
  knbFill(ctx, pts, lit ? KNB_WAVE : KNB_BRONZE, KNB_INK, 2.6);
  ctx.fillStyle = lit ? KNB_BRONZE_HI : KNB_PATINA;
  ctx.fillRect(-12, -18, 24, 5);
  ctx.strokeStyle = lit ? KNB_CRACK_HI : KNB_PATINA_HI; ctx.lineWidth = 2;
  poly(ctx, [[-14, -2], [14, -2]]); ctx.stroke();
  if (lit) {
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(0, -4, 24, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -4, 24, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
    ctx.strokeStyle = KNB_WAVE; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -4, 24, -0.7, 0.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -4, 24, Math.PI - 0.7, Math.PI + 0.7); ctx.stroke();
  }
  ctx.restore();
}

// ============================================================================
// 1. LC (Três Badaladas): Tora Suspensa de Santuário (Shumoku) + Mandalas 鐘
// ============================================================================
FXD.knbComboShumoku = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'LC', 34, 0.24);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'LC' ? F.mf : 28, f = F.face;
    const cx = lerp(F.x, D.x, 0.45), pivotY = -305;

    // Oscilação sincronizada com os 3 golpes (f = 3, 12, 22)
    let swing = -0.35;
    if (mf <= 6) swing = lerp(-0.48, 0.26, Ease.o(clamp(mf / 4, 0, 1)));
    else if (mf <= 15) swing = lerp(-0.44, 0.28, Ease.o(clamp((mf - 8) / 5, 0, 1)));
    else swing = lerp(-0.62, 0.36, Ease.o(clamp((mf - 17) / 6, 0, 1)));

    const L = 178, ang = f * swing;
    const lx = cx + Math.sin(ang) * L, ly = pivotY + Math.cos(ang) * L;

    ctx.save();
    ctx.globalAlpha = k;
    // Viga transversal superior do santuário + duas correntes
    knbFill(ctx, [[cx - 95, pivotY - 14], [cx + 95, pivotY - 14], [cx + 95, pivotY + 4], [cx - 95, pivotY + 4]], '#3b2518', KNB_INK, 3);
    knbDrawChain(ctx, cx - 36, pivotY + 2, lx - 36, ly - 14, 14, 4.8);
    knbDrawChain(ctx, cx + 36, pivotY + 2, lx + 36, ly - 14, 14, 4.8);

    // Tora Shumoku suspensa
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(-ang * 0.28);
    ctx.scale(f, 1);
    knbDrawShumokuLog(ctx, 142, 19, mf >= 20 ? 1 : 0.65);
    ctx.restore();

    // Mandalas com glifos 鐘 abrindo a cada batida (1, 2, 3)
    const nMand = mf >= 22 ? 3 : mf >= 12 ? 2 : mf >= 3 ? 1 : 0;
    for (let i = 0; i < nMand; i++) {
      const mx = D.x, my = D.y - 102;
      const r = 46 + i * 28 + Math.sin(age * 16 + i) * 3;
      ctx.save();
      ctx.translate(mx, my);
      ctx.scale(0.68, 1);
      knbDrawCymaticMandala(ctx, r, age * (2.5 - i) * f, i === 2, 8, i === 2 ? 0.22 : 0.1);
      ctx.restore();
    }
    if (nMand > 0) {
      ctx.font = '700 34px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = 5; ctx.strokeStyle = KNB_INK; ctx.strokeText('鐘', D.x, D.y - 102);
      ctx.fillStyle = nMand === 3 ? KNB_WAVE : KNB_PATINA_HI; ctx.fillText('鐘', D.x, D.y - 102);
    }
    ctx.restore();
  },
};

// ============================================================================
// 2. LCF (Aríete do Templo): Portão Duplo de Bronze Cravejado + Aros Sônicos
// ============================================================================
FXD.knbComboGates = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'LCF', 36, 0.26);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'LCF' ? F.mf : 30, f = F.face;
    const gx = e.gx = e.gx === undefined ? D.x + f * 36 : lerp(e.gx, D.x + f * 28, mf < 24 ? 0.35 : 0.04);
    const burst = clamp((mf - 23) / 10, 0, 1);
    const dent = mf >= 17 ? 14 : mf >= 10 ? 8 : mf >= 3 ? 4 : 0;

    ctx.save();
    ctx.globalAlpha = k;

    // Aros sônicos verticais atravessados pelo aríete
    for (let i = 0; i < 3; i++) {
      if (mf < 3 + i * 7) continue;
      const hx = gx - f * (75 - i * 28);
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6.5;
      ctx.beginPath(); ctx.ellipse(hx, -102, 20, 74, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = i === 2 ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 3.2;
      ctx.beginPath(); ctx.ellipse(hx, -102, 20, 74, 0, 0, TAU); ctx.stroke();
    }

    // Duas folhas altas do Portão Duplo de Bronze Cravejado (abrem/estilhaçam em mf >= 24!)
    const H = 224, leafW = 42;
    for (const side of [-1, 1]) {
      ctx.save();
      const spread = side * (leafW * 0.52 + burst * 95) + f * dent * 0.6;
      ctx.translate(gx + spread, -4 - burst * 28);
      ctx.rotate(side * burst * 0.42);
      const pts = [[-leafW / 2, -H], [leafW / 2, -H + 8], [leafW / 2, 0], [-leafW / 2, 0]];
      knbFill(ctx, pts, side < 0 ? KNB_BRONZE : KNB_BRONZE_LO, KNB_INK, 3.4);
      // Placa superior de verdigris e traves de ferro
      knbFill(ctx, [[-leafW / 2 + 3, -H + 6], [leafW / 2 - 3, -H + 12], [leafW / 2 - 3, -H + 38], [-leafW / 2 + 3, -H + 38]], KNB_PATINA, KNB_INK, 2);
      ctx.fillStyle = '#4e5460'; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 2;
      ctx.fillRect(-leafW / 2, -H * 0.62, leafW, 12); ctx.strokeRect(-leafW / 2, -H * 0.62, leafW, 12);
      ctx.fillRect(-leafW / 2, -H * 0.25, leafW, 12); ctx.strokeRect(-leafW / 2, -H * 0.25, leafW, 12);
      // Cravos dourados e argola de batente
      ctx.fillStyle = KNB_WAVE;
      for (let r = 0; r < 4; r++) circle(ctx, side * -6, -42 - r * 42, 3.2), ctx.fill();
      ctx.strokeStyle = KNB_WAVE; ctx.lineWidth = 3;
      circle(ctx, side * -10, -H * 0.44, 9); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ============================================================================
// 3. LCD (Molde de Barro): Fôrma/Molde de Fundição de Campânula no Chão
// ============================================================================
FXD.knbComboMold = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'LCD', 34, 0.26);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'LCD' ? F.mf : 28;
    const cx = e.cx = e.cx === undefined ? D.x : lerp(e.cx, D.x, mf < 22 ? 0.35 : 0.05);
    const closeU = Ease.o(clamp(mf / 9, 0, 1));
    const molten = clamp((mf - 10) / 10, 0, 1);
    const crackU = clamp((mf - 21) / 10, 0, 1);

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(cx, 2);

    // Duas metades pesadas de barro refratário e cintas de ferro fechando sobre o rival
    const W = 74, H = 98;
    for (const side of [-1, 1]) {
      ctx.save();
      const gap = lerp(58, 2, closeU) + crackU * 92;
      ctx.translate(side * gap, -crackU * 22);
      ctx.rotate(side * crackU * 0.36);
      const half = side < 0
        ? [[-W, 0], [-W * 0.86, -H * 0.72], [-W * 0.48, -H], [0, -H], [0, 0]]
        : [[0, 0], [0, -H], [W * 0.48, -H], [W * 0.86, -H * 0.72], [W, 0]];
      knbFill(ctx, half, '#4a3326', KNB_INK, 3.4);
      // Grampos e cintas de ferro
      ctx.fillStyle = '#535864'; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 2.2;
      const rx = side < 0 ? -W * 0.82 : 2, rw = W * 0.8;
      ctx.fillRect(rx, -H * 0.72, rw, 11); ctx.strokeRect(rx, -H * 0.72, rw, 11);
      ctx.fillRect(rx, -H * 0.3, rw, 11); ctx.strokeRect(rx, -H * 0.3, rw, 11);
      ctx.restore();
    }

    // Bronze líquido incandescente brilhando pelas fendas da fôrma antes de rachar!
    if (molten > 0.05 && crackU < 0.85) {
      const seam = [[0, -2], [-8, -32], [9, -62], [-4, -H + 4]];
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 10; poly(ctx, seam); ctx.stroke();
      ctx.strokeStyle = KNB_CRACK; ctx.lineWidth = 6 * molten; poly(ctx, seam); ctx.stroke();
      ctx.strokeStyle = KNB_CRACK_HI; ctx.lineWidth = 2.8 * molten; poly(ctx, seam); ctx.stroke();
      // Canaletas laterais incandescentes
      for (const sx of [-1, 1]) {
        ctx.strokeStyle = KNB_WAVE; ctx.lineWidth = 2.6 * molten;
        poly(ctx, [[0, -52], [sx * 42, -44], [sx * 58, -16]]); ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// ============================================================================
// 4. LCU (Torre Sineira): Estrutura de Campanário de Madeira e Verdigris
// ============================================================================
FXD.knbComboBelfry = {
  layer: 'back', life: 1.5,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'LCU', 36, 0.28);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'LCU' ? F.mf : 30;
    const cx = e.cx = e.cx === undefined ? (F.x + D.x) / 2 : lerp(e.cx, (F.x + D.x) / 2, 0.18);
    const rise = Ease.o(clamp(mf / 14, 0, 1));
    const H = lerp(90, 365, rise), W = 94;
    const rung = mf >= 24;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(cx, 0);

    // Colunas de madeira escura e travamento em X do campanário
    for (const sx of [-1, 1]) {
      knbFill(ctx, [[sx * W, 0], [sx * (W + 14), 0], [sx * (W * 0.82 + 12), -H + 34], [sx * W * 0.82, -H + 34]], '#3b2518', KNB_INK, 3);
    }
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 7;
    for (let i = 0; i < 3; i++) {
      const y0 = -H * (i / 3.4), y1 = -H * ((i + 1) / 3.4);
      poly(ctx, [[-W * 0.9, y0], [W * 0.86, y1]]); ctx.stroke();
      poly(ctx, [[W * 0.9, y0], [-W * 0.86, y1]]); ctx.stroke();
      ctx.strokeStyle = '#6b452d'; ctx.lineWidth = 3.5;
      poly(ctx, [[-W * 0.9, y0], [W * 0.86, y1]]); ctx.stroke();
      poly(ctx, [[W * 0.9, y0], [-W * 0.86, y1]]); ctx.stroke();
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 7;
    }

    // Telhado curvo de templo em pátina verdigris + Sino do Telhado!
    const ry = -H + 34;
    const roof = [
      [-W * 1.38, ry + 14], [-W * 0.92, ry - 18], [0, ry - 34], [W * 0.92, ry - 18], [W * 1.38, ry + 14],
      [W * 1.08, ry + 24], [-W * 1.08, ry + 24],
    ];
    knbFill(ctx, roof, KNB_PATINA, KNB_INK, 3.4);
    ctx.strokeStyle = KNB_PATINA_HI; ctx.lineWidth = 2.6;
    poly(ctx, [[-W * 1.25, ry + 10], [0, ry - 26], [W * 1.25, ry + 10]]); ctx.stroke();

    // O Sino suspenso sob o telhado do campanário (explode em ouro na badalada do topo!)
    knbDrawMiniBell(ctx, 0, ry + 48, rung ? 1.42 : 1.18, rung);
    ctx.restore();
  },
};

// ============================================================================
// 5. LCB (Volta do Jugo): Grande Pêndulo de Corrente e Badalo em Arco
// ============================================================================
FXD.knbComboPendulum = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'LCB', 34, 0.25);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'LCB' ? F.mf : 28;
    const cx = e.cx = e.cx === undefined ? (F.x + D.x) / 2 : e.cx;
    const dir = e.dir = e.dir || F.face;
    const pivotY = -290, R = 195;

    // Ângulo varre 160 graus acompanhando a troca de lado (f = 6..20)
    const u = Ease.io(clamp((mf - 4) / 17, 0, 1));
    const ang = lerp(-dir * 1.15, dir * 1.15, u);
    const bx = cx + Math.sin(ang) * R, by = pivotY + Math.cos(ang) * R;

    ctx.save();
    ctx.globalAlpha = k;
    // Arco graduado de bronze marcando a trajetória do pêndulo
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(cx, pivotY, R, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke();
    ctx.strokeStyle = mf >= 22 ? KNB_WAVE : KNB_PATINA; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(cx, pivotY, R, Math.PI * 0.16, Math.PI * 0.84); ctx.stroke();

    // Mancal superior de ferro + Corrente grossa + Badalo Hexagonal Maciço
    knbFill(ctx, [[cx - 24, pivotY - 14], [cx + 24, pivotY - 14], [cx + 16, pivotY + 10], [cx - 16, pivotY + 10]], '#535864', KNB_INK, 3);
    knbDrawChain(ctx, cx, pivotY + 6, bx, by, 15, 5.2);

    ctx.translate(bx, by);
    ctx.rotate(-ang);
    knbFill(ctx, [[-16, -24], [16, -24], [24, 4], [14, 28], [-14, 28], [-24, 4]], mf >= 22 ? KNB_WAVE : KNB_BRONZE_HI, KNB_INK, 3.2);
    knbFill(ctx, [[-10, -14], [10, -14], [12, 12], [-12, 12]], KNB_PATINA, KNB_INK, 1.8);
    ctx.restore();
  },
};

// ============================================================================
// 6. KC (Passos de Bronze): Cinco Polígonos Cimáticos Sagrados (3, 4, 5, 6, 8)
// ============================================================================
FXD.knbComboCymatics = {
  layer: 'front', life: 1.4,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'KC', 34, 0.26);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'KC' ? F.mf : 28;
    const shapes = [
      { sides: 3, at: 1, r: 44, gold: false },
      { sides: 4, at: 3, r: 62, gold: false },
      { sides: 5, at: 10, r: 80, gold: true },
      { sides: 6, at: 17, r: 98, gold: false },
      { sides: 8, at: 24, r: 122, gold: true },
    ];

    ctx.save();
    ctx.globalAlpha = k;
    for (let i = 0; i < shapes.length; i++) {
      const sh = shapes[i];
      if (mf < sh.at) continue;
      const pop = Ease.o(clamp((mf - sh.at + 1) / 4, 0, 1));
      const rot = age * (i % 2 ? -2.2 : 2.2) + i * 0.4;
      const col = sh.gold ? KNB_WAVE : KNB_PATINA_HI;

      // No chão sob os passos de Kane
      ctx.save();
      ctx.translate(lerp(F.x, D.x, 0.5), 2);
      ctx.scale(1, 0.24);
      const gp = knbRegPoly(sh.sides, sh.r * 1.18 * pop, rot);
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 7; poly(ctx, gp); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3.4; poly(ctx, gp); ctx.closePath(); ctx.stroke();
      ctx.restore();

      // No ar em frente ao impacto
      ctx.save();
      ctx.translate(D.x, D.y - 100);
      ctx.scale(0.72, 1);
      const ap = knbRegPoly(sh.sides, sh.r * 0.78 * pop, -rot);
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6.2; poly(ctx, ap); ctx.closePath(); ctx.stroke();
      ctx.strokeStyle = col; ctx.lineWidth = 3; poly(ctx, ap); ctx.closePath(); ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  },
};

// ============================================================================
// 7. KCF (Quebra-Portão): Rolo Cilíndrico de Bronze Entalhado Rolando à Frente
// ============================================================================
FXD.knbComboRoller = {
  layer: 'mid0', life: 1.35,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'KCF', 32, 0.24);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'KCF' ? F.mf : 26, f = F.face;
    const launch = clamp((mf - 21) / 9, 0, 1);
    const rx = (F.x + f * 62) + f * launch * 190;
    const ry = -50 - launch * 36;
    const R = 48, rot = age * 14 * f;

    ctx.save();
    ctx.globalAlpha = k;
    ctx.translate(rx, ry);

    // Cilindro 3D: disco traseiro deslocado + tambor central + disco frontal dentado
    const dx = -f * 20;
    ctx.fillStyle = KNB_BRONZE_DEEP; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 3.4;
    circle(ctx, dx, -6, R); ctx.fill(); ctx.stroke();
    knbFill(ctx, [[dx, -R - 6], [0, -R], [0, R], [dx, R - 6]], KNB_BRONZE, KNB_INK, 3);
    // Faixa central de pátina verdigris no tambor
    knbFill(ctx, [[dx * 0.75, -R * 0.55 - 4], [-dx * 0.1, -R * 0.55], [-dx * 0.1, R * 0.55], [dx * 0.75, R * 0.55 - 4]], KNB_PATINA, KNB_INK, 2);

    // Face frontal giratória com 8 dentes esmagadores de bronze e cubo de ferro
    ctx.save();
    ctx.rotate(rot);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      ctx.save();
      ctx.rotate(a);
      knbFill(ctx, [[R - 4, -7], [R + 10, -4], [R + 10, 4], [R - 4, 7]], i % 2 ? KNB_WAVE : KNB_BRONZE_HI, KNB_INK, 2);
      ctx.restore();
    }
    ctx.fillStyle = KNB_BRONZE_HI; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 3.4;
    circle(ctx, 0, 0, R); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = KNB_PATINA; ctx.lineWidth = 4;
    circle(ctx, 0, 0, R * 0.66); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI;
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 4;
      poly(ctx, [[Math.cos(a) * R * 0.85, Math.sin(a) * R * 0.85], [-Math.cos(a) * R * 0.85, -Math.sin(a) * R * 0.85]]); ctx.stroke();
    }
    ctx.fillStyle = '#5a606e'; circle(ctx, 0, 0, 12); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.restore();
  },
};

// ============================================================================
// 8. KCD (Fundação): Campânula de Bronze Invertida Emborcada no Chão
// ============================================================================
FXD.knbComboInvertedBell = {
  layer: 'front', life: 1.45,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'KCD', 32, 0.26);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'KCD' ? F.mf : 26;
    const cx = e.cx = e.cx === undefined ? D.x : lerp(e.cx, D.x, mf < 20 ? 0.35 : 0.05);
    const hit1 = mf >= 11, hit2 = mf >= 15, smash = clamp((mf - 20) / 8, 0, 1);
    const buzz = (hit1 && mf < 21) ? Math.sin(age * 48) * (hit2 ? 4.5 : 2.8) : 0;

    ctx.save();
    ctx.globalAlpha = k * (1 - smash * 0.85);
    ctx.translate(cx + buzz, 4 + smash * 26);

    const W = 82, H = 74;
    // Campânula invertida (boca larga virada para cima!)
    const bowl = [
      [-W, -H], [W, -H], [W * 0.84, -22], [W * 0.52, 0], [-W * 0.52, 0], [-W * 0.84, -22],
    ];
    const grd = ctx.createLinearGradient(-W, -H, W, 0);
    grd.addColorStop(0, KNB_BRONZE_LO); grd.addColorStop(0.5, hit2 ? KNB_BRONZE_HI : KNB_BRONZE); grd.addColorStop(1, KNB_BRONZE_DEEP);
    ctx.save(); ctx.globalAlpha *= 0.82; knbFill(ctx, bowl, grd, null); ctx.restore();
    knbFill(ctx, [[-W * 0.95, -H], [W * 0.95, -H], [W * 0.9, -H + 14], [-W * 0.9, -H + 14]], hit1 ? KNB_WAVE : KNB_PATINA, KNB_INK, 2.4);
    knbFill(ctx, bowl, null, KNB_INK, 3.6);

    // Borda elíptica superior ressoando a cada pisão de Kane (f = 11, 15)
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.ellipse(0, -H, W, 14, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = hit2 ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.ellipse(0, -H, W, 14, 0, 0, TAU); ctx.stroke();

    if (hit1) {
      for (let i = 0; i < (hit2 ? 2 : 1); i++) {
        ctx.strokeStyle = i ? KNB_WAVE : KNB_PATINA_HI; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.ellipse(0, -H - 8 - i * 12, W * (1.1 + i * 0.14), 16, 0, 0, TAU); ctx.stroke();
      }
    }
    ctx.restore();
  },
};

// ============================================================================
// 9. KCU (Contrapeso): Roldana e Contrapeso de Ferro da Fundição
// ============================================================================
FXD.knbComboPulley = {
  layer: 'back', life: 1.5,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'KCU', 36, 0.28);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'KCU' ? F.mf : 30, f = F.face;
    const cx = e.cx = e.cx === undefined ? F.x : lerp(e.cx, F.x, 0.15);
    const topY = -385, wheelR = 44;

    // Quando Kane sobe (f = 4..20), o enorme bloco de contrapeso despenca do outro lado!
    const hoistU = mf <= 23 ? Ease.o(clamp((mf - 2) / 15, 0, 1)) : clamp(1 - (mf - 23) / 8, 0.35, 1);
    const weightX = cx - f * wheelR * 1.45, liftX = cx + f * wheelR * 1.15;
    const weightY = lerp(-310, -28, hoistU);
    const hookY = Math.min(-40, F.y - 45);

    ctx.save();
    ctx.globalAlpha = k;
    // Viga superior da fundição + Roda de Roldana de Ferro
    knbFill(ctx, [[cx - 120, topY - 22], [cx + 120, topY - 22], [cx + 120, topY - 4], [cx - 120, topY - 4]], '#3b2518', KNB_INK, 3);
    knbDrawChain(ctx, weightX, topY, weightX, weightY - 38, 15, 5);
    knbDrawChain(ctx, liftX, topY, liftX, hookY, 15, 5);

    ctx.save();
    ctx.translate(cx - f * 8, topY);
    ctx.rotate(hoistU * 5 * f);
    ctx.fillStyle = '#535864'; ctx.strokeStyle = KNB_INK; ctx.lineWidth = 3.6;
    circle(ctx, 0, 0, wheelR); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = KNB_BRONZE_HI; ctx.lineWidth = 3;
    circle(ctx, 0, 0, wheelR * 0.72); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      ctx.strokeStyle = KNB_INK; ctx.lineWidth = 4;
      poly(ctx, [[0, 0], [Math.cos(a) * wheelR * 0.9, Math.sin(a) * wheelR * 0.9]]); ctx.stroke();
    }
    ctx.fillStyle = KNB_WAVE; circle(ctx, 0, 0, 9); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Bloco Maciço do Contrapeso de Ferro e Bronze com glifo 鐘
    const bw = 34, bh = 54;
    const blk = [[weightX - bw * 0.82, weightY - bh], [weightX + bw * 0.82, weightY - bh], [weightX + bw, weightY], [weightX - bw, weightY]];
    knbFill(ctx, blk, '#353840', KNB_INK, 3.4);
    knbFill(ctx, [[weightX - bw * 0.75, weightY - bh + 6], [weightX + bw * 0.75, weightY - bh + 6], [weightX + bw * 0.8, weightY - bh + 18], [weightX - bw * 0.8, weightY - bh + 18]], KNB_PATINA, KNB_INK, 2);
    ctx.font = '700 24px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = hoistU > 0.7 ? KNB_WAVE : KNB_PATINA_HI;
    ctx.fillText('鐘', weightX, weightY - bh * 0.42);
    ctx.restore();
  },
};

// ============================================================================
// 10. KCB (Pêndulo Largo): Carrilhão Circular de 6 Sinos de Bronze em Órbita
// ============================================================================
FXD.knbComboCarillon = {
  layer: 'front', life: 1.45,
  draw(ctx, e, age, env) {
    const [F, D] = knbComboPair(env, e);
    const k = knbComboFade(e, age, env, 'KCB', 36, 0.26);
    if (!F || !D || k <= 0.02) return;
    const mf = F.mv === 'KCB' ? F.mf : 30;
    const cx = D.x, cy = D.y - 104, rx = 112, ry = 54;
    const litCount = Math.min(6, Math.floor(clamp((mf - 1) / 4, 0, 6)));

    ctx.save();
    ctx.globalAlpha = k;
    // Aro de ferro e ouro que sustenta o carrilhão em órbita
    ctx.strokeStyle = KNB_INK; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = mf >= 25 ? KNB_WAVE : KNB_BRONZE_HI; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU); ctx.stroke();

    // 6 Sinos ordenados por profundidade para leitura 3D impecável
    const bells = [];
    for (let i = 0; i < 6; i++) {
      const a = age * 3.2 + (i / 6) * TAU;
      bells.push({ i, x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, depth: Math.sin(a) });
    }
    bells.sort((a, b) => a.depth - b.depth);
    for (const b of bells) {
      const sc = lerp(0.68, 0.96, (b.depth + 1) * 0.5);
      knbDrawMiniBell(ctx, b.x, b.y, sc, b.i < litCount || mf >= 25);
    }
    ctx.restore();
  },
};

// ---------- Gatilhos dos 10 combos fluidos e impactos intermediários ----------
Object.assign(FXP.moves, {
  knbComboLcStart(F) { Effects.spawn('knbComboShumoku', { slot: F.slot, life: 1.4 }); },
  knbComboLcfStart(F) { Effects.spawn('knbComboGates', { slot: F.slot, life: 1.4 }); },
  knbComboLcdStart(F) { Effects.spawn('knbComboMold', { slot: F.slot, life: 1.4 }); },
  knbComboLcuStart(F) { Effects.spawn('knbComboBelfry', { slot: F.slot, life: 1.5 }); },
  knbComboLcbStart(F) { Effects.spawn('knbComboPendulum', { slot: F.slot, life: 1.4 }); },
  knbComboKcStart(F) { Effects.spawn('knbComboCymatics', { slot: F.slot, life: 1.4 }); },
  knbComboKcfStart(F) { Effects.spawn('knbComboRoller', { slot: F.slot, life: 1.35 }); },
  knbComboKcdStart(F) { Effects.spawn('knbComboInvertedBell', { slot: F.slot, life: 1.45 }); },
  knbComboKcuStart(F) { Effects.spawn('knbComboPulley', { slot: F.slot, life: 1.5 }); },
  knbComboKcbStart(F) { Effects.spawn('knbComboCarillon', { slot: F.slot, life: 1.45 }); },

  knbTollPulseFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbAcousticRing', { p, r0: 12, r1: 112, w: 5, lobes: 6, life: 0.28 });
    knbSparks(p[0], p[1], 6, KNB_EMBER_ARR, 340);
  },

  knbThirdTollFx(F, view) {
    const p = knbTipOf(F, view);
    Effects.spawn('knbAcousticRing', { p, r0: 22, r1: 190, w: 8, gold: true, lobes: 8, life: 0.42 });
    Effects.spawn('knbFloorQuake', { x: p[0], r1: 180, rings: 3, life: 0.48 });
    knbSparks(p[0], p[1], 16, KNB_GOLD_ARR, 500);
    for (const cl of (view && view.cloths) || []) if (cl.ready) clothGust(cl, F.face * 950, -380);
    if (knbK4()) {
      Kairos.wave(p[0], p[1], { amp: 22, r: 340, life: 0.34 });
      Kairos.gust(F.x, F.face * 650, 260);
    }
    Camera.shake(11, 0.28);
  },

  knbMoldCrackFx(F) {
    const p = knbComboFoePos(F);
    Effects.spawn('knbBellCrater', { x: p[0], life: 0.5 });
    Effects.spawn('knbFloorQuake', { x: p[0], r1: 210, rings: 3, life: 0.52 });
    Decals.crack(p[0], 72, 7, 3);
    knbSparks(p[0], -10, 16, KNB_EMBER_ARR, 480);
    if (knbK4()) Kairos.wave(p[0], -15, { amp: 22, r: 320, life: 0.34 });
    Camera.shake(11, 0.28);
  },

  knbTowerRingFx(F) {
    knbSparks(F.x + F.face * 55, F.y - 90, 8, KNB_GOLD_ARR, 360);
    Effects.spawn('knbAcousticRing', { p: [F.x + F.face * 48, F.y - 60], r0: 18, r1: 115, w: 5, sy: 0.32, gold: true, life: 0.32 });
  },

  knbYokeSpinFx(F) {
    const p = knbComboFoePos(F);
    Effects.spawn('knbAcousticRing', { p: [(F.x + p[0]) / 2, F.y - 95], r0: 24, r1: 140, w: 5.5, gold: true, life: 0.34 });
  },

  knbStepRingFx(F) {
    Effects.spawn('knbFloorQuake', { x: F.x + F.face * 24, r1: 120, rings: 2, life: 0.34 });
    knbDust(F.x + F.face * 24, -4, 5, 220);
    Camera.shake(4.5, 0.13);
  },

  knbGateCrashFx(F) {
    const p = knbComboFoePos(F);
    Effects.spawn('knbAcousticRing', { p, r0: 24, r1: 205, w: 8.5, gold: true, lobes: 8, life: 0.44 });
    Effects.spawn('speedlines', { dir: F.face, life: 0.24, n: 12, alpha: 0.42 });
    knbSparks(p[0], p[1], 18, KNB_EMBER_ARR, 540);
    if (knbK4()) {
      Kairos.shot('push', { dir: F.face });
      Kairos.wave(p[0], p[1], { amp: 24, r: 360, life: 0.36 });
      Kairos.debris('knbBronze', p[0], p[1], 7, { speed: 620, size: 9, spread: 190, color: 0xb87a3d, life: 1.2 });
    }
    Camera.shake(12, 0.3);
  },

  knbPendulumArcFx(F) {
    const p = knbComboFoePos(F);
    knbSparks(p[0], -95, 8, KNB_GOLD_ARR, 340);
  },
});
