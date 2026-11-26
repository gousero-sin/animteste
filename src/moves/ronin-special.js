// Rōnin da Lâmina Guiada — especiais, aéreos com especial, o supremo e a IA.
//   especial      Saque à Distância     a lâmina voa (PROJ.rlnVoo) no rumo do Ímpeto: para cima é antiaéreo, para baixo
//                                       rasa o chão; em Silêncio, reta
//   → especial    Passo do Fio          desliza 200 com a lâmina à frente na altura do peito: dois cortes
//   ↓ especial    Bainha Fechada        a lâmina volta e fecha (clique): Silêncio na hora; o pomo bate
//   ↑ especial    Lâmina Vertical       a lâmina sobe de pé a 110 dele, o corpo invulnerável no começo
//   ← especial    Mudra                 recarga 45: o direcional gira o Ímpeto; a lâmina corta projétil (o Ímpeto vira
//                                       o rumo do voo dele)
//   no ar         Saque Celeste         a lâmina voa para baixo (35° em Silêncio)
//   no ar ↓       Queda Embainhando     mergulho a 60° com a lâmina abaixo; no pouso embainha (Silêncio)
//   supremo       Estrela de Oito Cortes  CINE.rlnX
'use strict';

const RLN_MUDRA_CD = 45, RLN_MUDRA_ROT = 8, RLN_MUDRA_GROW = 0.04, RLN_MUDRA_BOX = [30, -210, 170, 210];
const RLN_X_LEN = 300, RLN_X_CUTS = 8, RLN_X_CUT0 = 58, RLN_X_STEP = 15, RLN_X_CUT_DMG = 18, RLN_X_FINAL = 231, RLN_X_OPEN = 10;
// total 264 = abertura (10) + oito travessias (8 × 18) + a estrela (110). A ficha dá 120 à estrela sem contar a abertura;
// a estrela fica com 110 para o total ser 264
const RLN_X_FINAL_DMG = 264 - RLN_X_OPEN - RLN_X_CUTS * RLN_X_CUT_DMG;
const RLN_X_CUT_F = Array.from({ length: RLN_X_CUTS }, (_, k) => RLN_X_CUT0 + k * RLN_X_STEP);

const RLN_CUT_SF1 = rlnCut(232, 0, 24, -12, -10, -130);
const RLN_CUT_SF2 = rlnCut(236, -30, 30, -16, -30, -140);
const RLN_CUT_SU1 = rlnCut(124, -90, 30, -90, -90, -130, { back: 2.4 });
const RLN_CUT_SU2 = rlnCut(124, -90, 46, -90, -90, -186);
const RLN_CUT_JSD = { A: [44, 46, 64], Z: [44, 74, 64] };
// a abertura do supremo varre de junto do peito até 234: a lâmina de pé atravessa toda a frente dele (com 40 de
// curso, a caixa só existia entre 190 e 234 e o supremo errava quem estava colado)
const RLN_CUT_X = rlnCut(234, 0, 150, -82, -80, -128, { back: 0.3 });

Object.assign(RLN_DEF.poses, rlnPoses(Object.assign(
  rlnCutPoses('rlnSF1', rlnBody({ hip: [6, -80], ln: 8, hd: -2, fF: [34, 0], fB: [-40, -4] }), RLN_CUT_SF1),
  rlnCutPoses('rlnSF2', rlnBody({ hip: [10, -80], ln: 8, hd: -4, fF: [36, 0], fB: [-40, -6] }), RLN_CUT_SF2),
  rlnCutPoses('rlnSU1', rlnBody({ hip: [-4, -84], ln: -2, hd: -4 }), RLN_CUT_SU1),
  rlnCutPoses('rlnSU2', rlnBody({ hip: [-4, -86], ln: -6, hd: -12 }), RLN_CUT_SU2),
  rlnCutPoses('rlnX', rlnBody({ hip: [0, -84], ln: 4, hd: 0 }), RLN_CUT_X),
  {
    // o saque: os dois dedos sobem até a boca da bainha e saltam para a frente (a lâmina sai voando)
    rlnSaqueW: { hip: [-6, -85], ln: -2, hd: 2, hF: [30, -26], hB: [16, 40], fF: [24, 0], fB: [-24, 0], glow: 0.4 },
    rlnSaque: { hip: [2, -84], ln: 4, hd: -2, hF: [56, -12], hB: [16, 40], fF: [28, 0], fB: [-24, 0], glow: 0.8 },
    // bainha fechada: a mão de trás sai da manga e bate o pomo da bainha para a frente
    rlnShutW: { hip: [-4, -85], ln: 0, hd: 6, hF: [14, 42], hB: [6, 20], fF: [24, 0], fB: [-22, 0], sw: 0.7, swa: 170 },
    rlnShut: { hip: [6, -82], ln: 8, hd: 8, hF: [14, 42], hB: [34, -6], fF: [30, 0], fB: [-22, 0], sw: 0.7, swa: 180 },
    // mudra: a lâmina de pé à frente, guardando; a mão aponta
    rlnMudraG: { hip: [-6, -80], ln: -2, hd: 0, hB: [16, 40], fF: [28, 0], fB: [-28, 0], glow: 0.6, bl: [108, -116, -92] },
    // no ar: o saque celeste e o mergulho com a lâmina embaixo
    rlnAirSaque: { hip: [0, -90], ln: 16, hd: 8, hF: [50, 20], hB: [16, 30], fF: [22, -40], fB: [-4, -28], glow: 0.7 },
    rlnDiveW: { hip: [0, -92], ln: -10, hd: 4, hB: [16, 30], fF: [18, -44], fB: [-8, -30], bl: [36, -20, 40] },
    rlnDiveA: { hip: [0, -90], ln: 24, hd: 14, hB: [16, 30], fF: [-10, -36], fB: [-26, -24], bl: RLN_CUT_JSD.A },
    rlnDiveZ: { hip: [0, -90], ln: 26, hd: 14, hB: [16, 30], fF: [-10, -36], fB: [-26, -24], bl: RLN_CUT_JSD.Z },
    // supremo: a expiração (a bainha sobe atrás), os dedos que regem a lâmina, de costas, e o clique
    rlnXBreath: { hip: [-2, -86], ln: -4, hd: -8, hF: [20, 20], hB: [18, 36], fF: [20, 0], fB: [-20, 0], glow: 1 },
    rlnXRule: { hip: [-2, -85], ln: 0, hd: 2, hF: [50, -24], hB: [16, 40], fF: [24, 0], fB: [-22, 0], glow: 1 },
    rlnXRule2: { hip: [-2, -85], ln: 2, hd: 4, hF: [44, 10], hB: [16, 40], fF: [24, 0], fB: [-22, 0], glow: 1 },
    rlnXWalkA: { hip: [0, -86], ln: 2, hd: 4, hF: [14, 42], hB: [18, 40], fF: [26, 0], fB: [-18, -6] },
    rlnXWalkB: { hip: [0, -86], ln: 2, hd: 4, hF: [14, 42], hB: [18, 40], fF: [18, -6], fB: [-26, 0] },
  },
)));

// o direcional pressionado no referencial da linha (null = neutro)
function rlnHeldDir(F, O) {
  const b = inAt(F, 0), d = rlnDir(F, O);
  if (b & IN.UP) return { x: 0, y: -1 };
  if (b & IN.DOWN) return { x: 0, y: 1 };
  if (b & IN.RIGHT) return { x: d > 0 ? 1 : -1, y: 0 };
  if (b & IN.LEFT) return { x: d > 0 ? -1 : 1, y: 0 };
  return null;
}
// o Mudra gira o Ímpeto 8° por quadro para o rumo apertado e o módulo cresce 0,04 por quadro até 1
function rlnMudraTurn(F, O) {
  const want = rlnHeldDir(F, O), I = F.rlnI, m = rlnMag(I);
  if (!want && m < 1e-6) return;
  const cur = m > 1e-6 ? Math.atan2(I.y, I.x) : Math.atan2(want.y, want.x);
  let a = cur;
  if (want) a = cur + clamp(wrap180((Math.atan2(want.y, want.x) - cur) / DEG), -RLN_MUDRA_ROT, RLN_MUDRA_ROT) * DEG;
  const nm = Math.min(1, m + RLN_MUDRA_GROW);
  rlnSetI(F, Math.cos(a) * nm, Math.sin(a) * nm);
  F.rlnQuiet = 0; // a lâmina está trabalhando: nada assenta durante o Mudra
}
// a lâmina corta projétil que um choque mataria; o Ímpeto vira o rumo do voo dele, com módulo 1
function rlnMudraGuard(M, F, O) {
  const box = worldBox(F, RLN_MUDRA_BOX);
  for (const P of M.projectiles) {
    const pd = PROJ[P.type];
    if (P.dead || P.owner === F.slot || P.hold || pd.solid || pd.noClash) continue;
    if (!overlapBox(projBox(P), box)) continue;
    killProj(M, P, 'clash');
    const vx = P.vx || 0, vy = P.vy || 0, v = Math.hypot(vx, vy), d = rlnDir(F, O);
    const lx = v > 1 ? vx / v * d : -1, ly = v > 1 ? vy / v : 0;
    rlnSetI(F, lx, ly);
    F.rlnQuiet = 0;
    emit(M, 'rlnCorta', F, { px: P.x, py: P.y, ptype: P.type, ix: F.rlnI.x, iy: F.rlnI.y });
    return true;
  }
  return false;
}

Object.assign(MOVES.ronin, {
  SN: {
    name: 'Saque à Distância', s: 12, a: 2, r: 18, special: true, rlnBlade: true,
    desc: 'A lâmina sai da bainha voando no rumo do Ímpeto (480): para cima vira antiaéreo, para baixo rasa o chão; em Silêncio, reta. Fica fora até voltar.',
    anim: [[0, 'rlnReady'], [6, 'rlnSaqueW', 'o'], [12, 'rlnSaque', 'snap'], [18, 'rlnSaque'], [24, 'rlnZanshin', 'o'], [32, 'rlnReady', 'sine']],
    script(M, F, O, f) { if (f === 12) rlnThrow(M, F, O, rlnVooAngle(F, -60, 25, 0), 40, false); },
    ev: [[6, 'rlnMindFx'], [12, 'rlnSaqueFx']],
    cancel: ['X'], cw: [12, 26],
  },
  SF: {
    name: 'Passo do Fio', s: 10, a: 10, r: 22, special: true, rlnBlade: true,
    desc: 'Desliza 200 para a frente com a lâmina deitada à frente, na altura do peito: um corte reto e um que sobe.',
    anim: [
      [0, 'rlnReady'], [5, 'rlnSF1W', 'o'], [10, 'rlnSF1A', 'snap'], [12, 'rlnSF1Z', 'l'], [14, 'rlnSF2W', 'o'], [15, 'rlnSF2A', 'snap'], [18, 'rlnSF2Z', 'l'],
      [24, 'rlnSF2F', 'o'], [42, 'rlnReady', 'sine'],
    ],
    vel: [[0, 0], [9, 0], [10, 1300], [18, 1000], [22, 0]],
    hits: [
      { f: 10, n: 3, seg: RLN_SEG, pad: RLN_PAD, dmg: 32, stun: 22, bstun: 12, kb: [60, 0], stop: 4, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', rlnArc: 0 },
      { f: 15, n: 4, seg: RLN_SEG, pad: RLN_PAD, dmg: 38, stun: 22, bstun: 14, kb: [180, -120], stop: 6, h: 'mid', fx: 'rlnCut', sfx: 'rlnFio', big: 1, rlnArc: -30 },
    ],
    ev: [[9, 'rlnPassoFx']],
    cancel: ['X'], cw: [15, 30],
  },
  SD: {
    name: 'Bainha Fechada', s: 8, a: 3, r: 14, special: true,
    desc: 'A lâmina volta e fecha com um clique: zera o Ímpeto (Silêncio na hora) e chama de volta a lâmina que estava fora. O pomo bate de perto.',
    anim: [[0, 'rlnReady'], [4, 'rlnShutW', 'o'], [5, { p: 'rlnShutW', aux: 1 }, 'snap'], [8, 'rlnShut', 'snap'], [11, 'rlnShut'], [16, 'rlnNoto', 'o'], [25, 'rlnReady', 'sine']],
    script(M, F, O, f) { if (f === 5) rlnSheathe(M, F, 'bainha'); },
    hits: [{ f: 8, n: 3, box: [40, -150, 70, 56], dmg: 24, stun: 16, bstun: 10, kb: [120, 0], stop: 5, h: 'mid', fx: 'rlnPommel', sfx: 'rlnFecha' }],
    ev: [[5, 'rlnClickFx']],
    cancel: ['X'], cw: [8, 20],
  },
  SU: {
    name: 'Lâmina Vertical', s: 5, a: 8, r: 24, special: true, rlnBlade: true,
    desc: 'A lâmina sobe do chão de pé, a 110 dele, em dois cortes para o alto; o corpo é invulnerável no começo: pega quem vem de cima.',
    anim: [[0, 'rlnReady'], [3, 'rlnSU1W', 'o'], [5, { p: 'rlnSU1A', glow: 0.6 }, 'snap'], [7, 'rlnSU1Z', 'l'], [9, 'rlnSU2A', 'snap'], [12, 'rlnSU2Z', 'l'], [18, 'rlnSU2F', 'o'], [37, 'rlnReady', 'sine']],
    inv: [1, 6],
    hits: [
      { f: 5, n: 3, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 26, stun: 26, bstun: 12, kb: [30, -600], akb: [30, -760], stop: 5, h: 'mid', fx: 'rlnRise', sfx: 'rlnFio', rlnArc: -90 },
      { f: 9, n: 4, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: 32, stun: 28, bstun: 14, kb: [40, -820], akb: [40, -880], stop: 7, h: 'mid', fx: 'rlnRise', sfx: 'rlnFio', big: 1, rlnArc: -90 },
    ],
    ev: [[3, 'rlnFloorFx'], [5, 'rlnRiseFx']],
    cancel: ['X'], cw: [9, 26],
  },
  SB: {
    name: 'Mudra', s: 4, a: 30, r: 14, special: true, cd: RLN_MUDRA_CD,
    desc: 'Dois dedos fora da manga: o direcional gira o Ímpeto (↑ sobe, → afasta, ← traz, ↓ desce) e ele cresce. A lâmina corta o projétil que chegar, e o Ímpeto vira o rumo dele.',
    anim: [[0, 'rlnReady'], [4, 'rlnMudraG', 'o'], [20, { p: 'rlnMudraG', hd: -2 }, 'sine'], [34, 'rlnMudraG', 'sine'], [38, 'rlnZanshin', 'o'], [48, 'rlnReady', 'sine']],
    hits: [],
    script(M, F, O, f) {
      if (f >= 6 && f <= 34) rlnMudraTurn(F, O);
      if (f >= 4 && f <= 30 && rlnMudraGuard(M, F, O)) { F.mf = F.af = moveOf(F).total - 11; }
    },
    ev: [[4, 'rlnMudraFx']],
    cancel: ['X'], cw: [6, 40],
  },
  // ---------- no ar ----------
  JS: {
    name: 'Saque Celeste', s: 8, a: 2, r: 12, air: true, special: true, landLag: 6, rlnBlade: true,
    desc: 'No ar, a lâmina sai voando para baixo: a 35° em Silêncio; com Ímpeto, no rumo dele, entre 0° e 70° para baixo.',
    anim: [[0, 'rlnFall'], [4, { p: 'rlnSaqueW', fF: [20, -40], fB: [-6, -28] }, 'o'], [8, 'rlnAirSaque', 'snap'], [14, 'rlnAirSaque'], [22, 'rlnFall', 'sine']],
    script(M, F, O, f) { if (f === 8) rlnThrow(M, F, O, rlnVooAngle(F, 0, 70, 35), 36, true); },
    ev: [[8, 'rlnSaqueFx']],
  },
  JSD: {
    name: 'Queda Embainhando', s: 10, a: 20, r: 6, air: true, special: true, landEnds: true, landLag: 16, rlnBlade: true,
    desc: 'Mergulho a 60° com a lâmina abaixo dele, cortando para baixo. No pouso, embainha: o Ímpeto volta ao Silêncio.',
    anim: [[0, 'rlnFall'], [5, 'rlnDiveW', 'o'], [10, 'rlnDiveA', 'snap'], [29, 'rlnDiveZ', 'l'], [36, 'rlnFall', 'sine']],
    impulse: [[10, 1039, 600]],
    hits: [{ f: 10, n: 20, seg: RLN_SEG, pad: RLN_PAD + 2, dmg: 34, stun: 20, bstun: 12, kb: [140, 0], akb: [120, 380], stop: 6, h: 'high', fx: 'rlnHeavy', sfx: 'rlnFio', rlnArc: 90 }],
    ev: [[5, 'rlnMindFx'], [10, 'rlnDiveFx']],
    onLand(M, F) { rlnSheathe(M, F, 'pouso'); emit(M, 'mvfx', F, { name: 'rlnLandShutFx', o: {}, mv: 'JSD' }); },
  },
  // ---------- supremo ----------
  X: {
    name: 'Estrela de Oito Cortes', super: true, special: true, freeze: 20, rlnBlade: true,
    desc: 'Tudo para. A lâmina cruza o rival oito vezes, cada vez girada 45°, e deixa oito linhas de aço paradas no ar; ele dá as costas e anda três passos; o clique da bainha fecha as oito linhas numa estrela.',
    s: 24, a: 4, r: 20,
    anim: [[0, 'rlnReady'], [8, 'rlnXBreath', 'o'], [16, 'rlnXW', 'o'], [24, { p: 'rlnXA', glow: 1 }, 'snap'], [27, 'rlnXZ', 'l'], [34, 'rlnXF', 'o'], [48, 'rlnReady', 'sine']],
    hits: [{ f: 24, n: 4, seg: RLN_SEG, pad: RLN_PAD + 4, dmg: RLN_X_OPEN, stun: 40, bstun: 24, kb: [60, 0], stop: 10, h: 'mid', fx: 'rlnCut', sfx: 'rlnXAbre', chip: 20, g: 60, big: 2, unblock: true, cine: 'rlnX', rlnArc: 0 }],
    ev: [[2, 'rlnXCall'], [24, 'rlnSaqueFx']],
  },
});

// ---------- cinemática do supremo: Estrela de Oito Cortes ----------
RLN_DEF.anims['cine.rlnX'] = {
  k: [
    [0, 'rlnZanshin'], [14, { p: 'rlnZanshin', glow: 0.4 }, 'sine'], [30, 'rlnXBreath', 'sine'], [48, 'rlnXBreath', 'sine'],
    ...RLN_X_CUT_F.map((f, k) => [f - 2, k % 2 ? 'rlnXRule2' : 'rlnXRule', 'snap']),
    [168, { p: 'rlnZanshin', glow: 0.6 }, 'o'],
    // vira de costas e anda três passos (a lâmina faz um arco longo e volta para a bainha)
    [176, { p: 'rlnReady', turn: 1 }, 'io'], [184, { p: 'rlnXWalkA', turn: 1 }, 'sine'], [194, { p: 'rlnXWalkB', turn: 1 }, 'sine'], [204, { p: 'rlnXWalkA', turn: 1 }, 'sine'],
    [212, { p: 'rlnReady', turn: 1 }, 'sine'], [220, { p: 'rlnNoto', turn: 1, aux: 1 }, 'snap'], [232, { p: 'rlnNoto', turn: 1, aux: 0 }],
    [270, { p: 'rlnNoto', turn: 1 }], [288, { p: 'rlnReady', turn: 2 }, 'io'], [RLN_X_LEN, { p: 'rlnReady', turn: 2 }],
  ],
  blend: 2,
};

CINE.rlnX = {
  len: RLN_X_LEN, aAnim: 'cine.rlnX',
  vAnim: [[0, 'cineHit'], [RLN_X_CUT0 - 2, 'cineHitLoop'], [170, 'cineHit'], [RLN_X_FINAL - 1, 'airHit']],
  setup(M, A, D) {
    const f = A.face, lim = ARENA.half - ARENA.wallPad - 40;
    const vx = clamp(D.x, -lim + 200, lim - 200), ax = clamp(vx - f * 190, -lim, lim);
    emit(M, 'rlnXSetup', A, { target: D.slot, cx: vx, side: f, ix: A.rlnPre.x, iy: A.rlnPre.y });
    return {
      a: [[0, A.x, 0], [24, ax, 0, 'o'], [176, ax, 0], [184, ax - f * 34, 0, 'sine'], [194, ax - f * 70, 0, 'sine'], [204, ax - f * 106, 0, 'sine'], [212, ax - f * 120, 0, 'o'], [RLN_X_LEN, ax - f * 120, 0]],
      v: [[0, D.x, D.y], [20, vx, -24, 'o'], [RLN_X_FINAL - 1, vx, -30, 'sine']],
    };
  },
  events: [
    [2, 'rlnXStop'], [30, 'rlnXBreath'],
    ...RLN_X_CUT_F.map((f, k) => [f - 3, 'rlnXCorte', { k }]),
    ...RLN_X_CUT_F.map(f => [f, 'dmg', { dmg: RLN_X_CUT_DMG, fx: 'rlnXCut', sfx: 'rlnXCorte', big: 1 }]),
    [172, 'rlnXTurn'], [196, 'rlnXReturn'], [220, 'rlnXClique'], [221, 'rlnXSilencio'], [RLN_X_FINAL, 'rlnXStar'], [262, 'rlnXSettle'],
  ],
  // a direção do arremesso final é o Ímpeto de antes do supremo, com módulo 1; em Silêncio o rival sobe reto (e cai
  // atrás dele, que já andou). Depois: Ímpeto zero
  step(M, A, D, f) {
    if (f === RLN_X_FINAL + 1 && D.st === 'juggle') {
      const I = A.rlnPre || { x: 0, y: 0 }, m = rlnMag(I), wt = statsOf(D).weight || 1;
      if (m >= RLN_SILENCE) {
        const ux = I.x / m, uy = I.y / m;
        D.vx = A.face * ux * 1050 / wt; D.vy = Math.min(-420, uy * 1050 - 380) / Math.sqrt(wt);
        if (ux >= 0.7) D.wb = true;
        if (uy > 0.5) D.gb = true;
      } else { D.vx = 0; D.vy = -1150 / Math.sqrt(wt); }
    }
    if (f === RLN_X_LEN - 2) { rlnSetI(A, 0, 0); A.rlnQuiet = 99; }
  },
  final: { f: RLN_X_FINAL, hit: { dmg: RLN_X_FINAL_DMG, stun: 46, kb: [0, -900], akb: [0, -900], stop: 22, h: 'high', fx: 'rlnXStar', sfx: 'rlnXAbre', big: 2 } },
  cam: [[0, 'mid', 1.05], [22, 'victim', 1.12], [52, 'victim', 0.96], [168, 'mid', 0.9], [218, 'mid', 1.0], [RLN_X_FINAL, 'victim', 1.22], [262, 'mid', 0.88], [RLN_X_LEN, 'mid', 1.0]],
};

// ---------- IA ----------
// o Ímpeto é o centro: perto da parede prefere cortes de arco 0 (wb); longe, os que puxam (HB, LB); rival no ar, os que
// sobem; projétil vindo a menos de 300: Mudra; Ímpeto entre 0,2 e 0,5 contra o objetivo: Bainha Fechada
const RLN_AI_NEAR = [['L1', 'L2', 'LC'], ['K', 'K2', 'KC'], ['LU', 'LU2', 'LCU'], ['KD', 'KD2', 'KCD'], ['L1', 'L2', 'H'], ['KU', 'KU2', 'KCU'], ['H']];
const RLN_AI_MID = [['L1', 'L2', 'LC'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LF', 'LF2', 'LCF'], ['L1', 'L2', 'SF'], ['H'], ['KF', 'KF2', 'KCF']];
const RLN_AI_FAR = [['LF', 'LF2', 'LCF'], ['LB', 'LB2', 'LCB'], ['LD', 'LD2', 'LCD'], ['H'], ['HB']];
const RLN_AI_NEAR_D = 110, RLN_AI_MID_D = 165, RLN_AI_FAR_D = 235, RLN_AI_OPEN_K = 0.03;
const RLN_AI_NO_OPEN = new Set(['attack', 'down', 'tech', 'getup', 'airRecover', 'juggle', 'air']);
// no neutro, com o rival no chão e sem golpe saindo dele (aí quem decide é a defesa)
function rlnAiOpen(AI, M, F, O, dist) {
  if (dist >= RLN_AI_FAR_D || O.y < -20 || RLN_AI_NO_OPEN.has(O.st)) return undefined;
  if (aiRand(AI) >= AI.cfg.aggr * RLN_AI_OPEN_K * AI.cfg.combo) return undefined;
  const routes = dist < RLN_AI_NEAR_D ? RLN_AI_NEAR : dist < RLN_AI_MID_D ? RLN_AI_MID : RLN_AI_FAR;
  return aiStartCombo(AI, M, F, O, aiRoute(AI, F, routes));
}
const RLN_AI_X_ST = new Set(['idle', 'walk', 'run', 'attack', 'hitstun', 'parried', 'gbreak', 'block', 'blockstun', 'land', 'brake']);
function rlnAiHook(AI, M, F, O, dist) {
  if (F.rlnRound !== M.round || !aiFree(F)) return undefined;
  const R = () => aiRand(AI), C = charOf(F), I = F.rlnI, m = rlnMag(I);
  // supremo só com o rival ao alcance da abertura e num estado que leva o corte (rolando, levantando ou no ar, erra)
  if (F.meter >= 100 && dist < 225 && O.y > -40 && !(O.inv > 0) && RLN_AI_X_ST.has(O.st) && R() < 0.05) return IN.SUPER;
  // projétil chegando: Mudra, segurando o rumo que traz o dono
  const shot = M.projectiles.find(P => P.owner === O.slot && !PROJ[P.type].solid && !PROJ[P.type].noClash && Math.abs(P.x - F.x) < 300 && (P.vx === 0 || sgn(F.x - P.x) === sgn(P.vx)));
  if (shot && !(F.cd.SB > 0) && R() < 0.35) {
    const back = backBit(F);
    AI.plan = [{ bits: IN.SPECIAL | back, n: 2 }, { bits: back, n: 30 }];
    return IN.SPECIAL | back;
  }
  // a lâmina fora: só o corpo (chutes) de perto; de longe, chama a lâmina de volta com a Bainha Fechada
  if (F.rlnFora > 0) {
    if (dist < 130) return aiPress(AI, F, R() < 0.5 ? 'K' : R() < 0.5 ? 'KD' : 'KF');
    return R() < 0.25 ? aiPress(AI, F, 'SD') : 0;
  }
  // antiaéreo: o que sobe
  if (O.y < -90 && O.vy < 300 && dist < 200 && R() < 0.12) return aiPress(AI, F, R() < 0.5 ? 'SU' : 'HU');
  const wall = Math.abs(O.x) > ARENA.half - ARENA.wallPad - 160 && sgn(O.x) === sgn(O.x - F.x);
  const goal = wall ? { x: 1, y: 0 } : dist > 260 ? { x: -1, y: 0 } : null;
  // Ímpeto pequeno e contra o objetivo: embainha para o próximo ser iai
  if (goal && m > RLN_SILENCE && m < 0.5 && (I.x * goal.x + I.y * goal.y) < 0 && dist > 200 && R() < 0.05) return aiPress(AI, F, 'SD');
  if (wall && dist < 230 && R() < 0.05) return aiPress(AI, F, R() < 0.5 ? 'LF' : 'HF');
  if (!wall && dist > 200 && dist < 270 && R() < 0.03) return aiPress(AI, F, 'HB');
  if (!wall && dist > 140 && dist < 185 && R() < 0.02) return aiPress(AI, F, 'LB');
  // abertura escolhida pela distância: cada corte tem a faixa em que a lâmina passa pelo rival (o Fio Adiante e o
  // Fio de Volta erram colado; o leve e o chute não chegam a 170)
  const open = rlnAiOpen(AI, M, F, O, dist);
  if (open !== undefined) return open;
  // colado: a lâmina não cabe, quem trabalha é o corpo (sandália, rasteira, a bainha que fecha)
  if (dist < 85 && O.y > -20 && R() < 0.06) return aiPress(AI, F, R() < 0.4 ? 'K' : R() < 0.6 ? 'KD' : 'SD');
  // gira o Ímpeto no Mudra quando está longe e sem nada vindo
  if (dist > 320 && !(F.cd.SB > 0) && R() < 0.012 && C.moves.SB) {
    const fwd = fwdBit(F);
    AI.plan = [{ bits: IN.SPECIAL | backBit(F), n: 2 }, { bits: fwd, n: 30 }];
    return IN.SPECIAL | backBit(F);
  }
  if (dist > 280 && dist < 470 && R() < 0.025) return aiPress(AI, F, 'SN');
  return undefined;
}

AI_PLUS.ronin = {
  plan: 'poke', range: 150, keep: 200,
  poke: ['L1', 'LF', 'LD'], far: ['SN'], mid: ['SF', 'HF', 'LF'], approach: ['SF'], antiAir: ['SU', 'HU'], reflect: 'SB',
  combos: [['L1', 'L2', 'LC'], ['LF', 'LF2', 'LCF'], ['LD', 'LD2', 'LCD'], ['LU', 'LU2', 'LCU'], ['LB', 'LB2', 'LCB'], ['K', 'K2', 'KC'], ['KF', 'KF2', 'KCF'],
    ['KD', 'KD2', 'KCD'], ['KU', 'KU2', 'KCU'], ['KB', 'KB2', 'KCB'], ['L1', 'L2', 'H'], ['L1', 'L2', 'SF'], ['L1', 'L2', 'HU', 'J', 'JL', 'JK', 'JH'], ['K', 'HF'], ['HD'], ['HB']],
  punish: [['L1', 'L2', 'HU'], ['H'], ['L1', 'L2', 'LC'], ['K', 'K2', 'KC']],
  aiHook: rlnAiHook,
};
