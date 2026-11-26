// Tiamara, a Voz do Leviatã — sequências de leve e de chute (etapa 2 e combo fluido de cada direção). Num combo que já
// acertou, a serpente vem até o lugar por baixo e volta para onde estava no fim (a posição lvtX não muda: o nado para
// durante o combo, moves/levi.js). Os acertos que vêm do chão são caixas em volta do rival (o corpo dela rompendo o
// chão); com a serpente ferida, os mesmos acertos saem só de cajado e 20% mais fracos (lvtModHit). O desenho de cada
// coreografia (os anéis, a barbatana, a boca, a espiral, o laço, a cauda, a lombada, o dorso e a boca que a engole)
// fica em fx/levi-combo.js.
// Leve: → Esteira (corre com o rival preso no cajado, a barbatana corta o chão ao lado, a cabeça sai no fim); ↓ Boca do
// Chão (o chão abre em boca sob ele, mastiga duas vezes e cospe); ↑ Coluna Viva (a serpente sobe em espiral com ele
// enrolado e ela sobe pela espiral como escada); ← Laço (o corpo fecha uma volta nele, ela passa por dentro e o laço
// aperta e solta para o outro lado).
// Chute: parado Dança das Conchas (cinco chutes com o chocalho marcando, a cauda bate por baixo a cada dois); → Arrasto
// de Cauda (o chute empurra, a cauda sai atrás dele e o devolve); ↓ Lombada (rasteira, ela passa por baixo e ergue o
// chão); ↑ Salto do Dorso (o joelho lança, ela sobe no dorso chutando e a cabeça crava); ← Troca de Margem (ela entra na
// boca da serpente de um lado e sai do outro lado do rival).
'use strict';

// leva o rival junto, à frente dela (preso no cajado), sem soltar do chão
function lvtCarry(F, O, gap) {
  if (O.y < -2) return;
  const lim = lvtLim();
  O.x = clamp(F.x + F.face * gap, -lim, lim); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}
// desliza o rival de pé até `d` à frente dela entre f0 e f1 (o empurrão do chute, a cauda que devolve)
function lvtSlide(M, F, O, f, f0, f1, d) {
  if (f < f0 || f > f1 || !lvtCanHold(F, O) || O.y < -2) return;
  // começa no primeiro quadro da janela em que o rival está seguro no chão, não só em f0: com ele ainda no ar em f0 a
  // origem ficava indefinida (ou a de outra janela) e o rival ia a NaN (integração, 17/11/2026)
  if (f === f0 || (F.lvtSlF !== f - 1 && F.lvtSlF !== f)) F.lvtSl0 = (O.x - F.x) * F.face;
  F.lvtSlF = f;
  const lim = lvtLim(), u = Ease.io((f - f0 + 1) / (f1 - f0 + 1));
  O.x = clamp(F.x + F.face * lerp(F.lvtSl0, d, u), -lim, lim); O.vx = 0; O.noPush = 1;
  O.stunT = Math.max(O.stunT, O.sf + 8);
}

Object.assign(CHAR_DEFS.levi.poses, lvtPoses({
  // ---------- etapas 2 ----------
  lvtStep2: { hip: [24, -62], ln: 20, hd: -2, hF: [44, 6], hB: [-10, 10], fF: [56, 0], fB: [-22, -6], sa: 18, sg: 52, glow: 0.3 },
  lvtLow2: { hip: [18, -46], ln: 34, hd: 2, hF: [36, 26], hB: [-14, 16], fF: [46, 0], fB: [-26, 0], sa: 26, sg: 44, glow: 0.2 },
  lvtUp2: { hip: [0, -90], ln: -10, hd: -16, hF: [32, -30], hB: [-26, -6], fF: [18, -38], fB: [-12, -20], sa: -60, sg: 44, glow: 0.5 },
  lvtTurn2: { hip: [10, -66], ln: 16, hd: -2, hF: [40, 6], hB: [-24, 8], fF: [34, 0], fB: [-22, 0], sa: 160, sg: 46, glow: 0.3 },
  lvtKnee2: { hip: [10, -76], ln: -12, hd: 2, hF: [22, 22], hB: [-18, 2], fF: [-14, 0], fB: [82, -46], sa: -96, sg: 96, glow: 0.2 },
  lvtPush2: { hip: [10, -72], ln: -18, hd: 4, hF: [18, 20], hB: [-24, 2], fF: [-20, 0], fB: [86, -34], sa: -100, sg: 96, glow: 0.2 },
  lvtSweep2: { hip: [6, -36], ln: 30, hd: -2, hF: [32, 30], hB: [-24, 14], fF: [-30, 0], fB: [94, -10], sa: -82, sg: 54 },
  lvtAirKnee: { hip: [0, -90], ln: -10, hd: -10, hF: [26, -18], hB: [-24, -4], fF: [44, -64], fB: [-12, -30], sa: -96, sg: 74, glow: 0.4 },
  lvtHeel2: { hip: [6, -86], ln: 26, hd: 10, hF: [14, 20], hB: [-8, 20], fF: [20, 0], fB: [-96, -76], sa: -60, sg: 80, glow: 0.4 },
  // ---------- combos ----------
  // correndo com o rival preso na ponta do cajado, as duas mãos nele
  lvtRun: { hip: [18, -56], ln: 34, hd: -10, hF: [46, -2], hB: [28, 6], fF: [36, 0], fB: [-36, -10], sa: -6, sg: 70, sb: 30, sbw: 1, glow: 0.4 },
  // puxando o chão para baixo com as duas mãos (a boca fecha)
  lvtHaul: { hip: [0, -50], ln: 24, hd: 18, hF: [30, 30], hB: [16, 34], fF: [22, 0], fB: [-24, 0], sa: -88, sg: 64, glow: 0.8 },
  // subindo a espiral: um pé no alto, o cajado de apoio
  lvtClimb: { hip: [0, -86], ln: 16, hd: -10, hF: [34, -20], hB: [-20, -6], fF: [20, -48], fB: [-14, -6], sa: -40, sg: 60, glow: 0.4 },
  lvtSmashTop: { hip: [0, -86], ln: 34, hd: -6, hF: [42, 20], hB: [26, 12], fF: [-6, -44], fB: [-26, -30], sa: 64, sg: 66, sb: 30, sbw: 1, glow: 1 },
  // passando por dentro do laço: deitada, quase rente ao chão
  lvtSlip: { hip: [10, -34], ln: 62, hd: -24, hF: [-20, 30], hB: [-34, 20], fF: [30, 0], fB: [-46, -6], sa: 170, sg: 56, glow: 0.6 },
  // a dança das conchas: chute de frente e chute de trás, o chocalho no alto marcando
  lvtDanceF: { hip: [4, -76], ln: -16, hd: 2, hF: [22, -20], hB: [-22, 4], fF: [74, -40], fB: [-18, 0], sa: -100, sg: 60, glow: 0.3 },
  lvtDanceB: { hip: [-2, -76], ln: 10, hd: 6, hF: [26, -16], hB: [-16, 10], fF: [16, 0], fB: [70, -50], sa: -84, sg: 60, glow: 0.3 },
  lvtDanceW: { hip: [0, -70], ln: 0, hd: 4, hF: [24, -14], hB: [-10, 8], fF: [16, -10], fB: [-18, 0], sa: -92, sg: 64 },
  // a lombada: agachada, o cajado deitado no chão, as mãos empurrando o chão para cima
  lvtHump: { hip: [-2, -40], ln: 26, hd: 10, hF: [36, 34], hB: [16, 34], fF: [22, 0], fB: [-26, 0], sa: 2, sg: 40, sb: 10, sbw: 1, glow: 0.8 },
  // dentro da boca da serpente: encolhida e quase sumida
  lvtGone: { hip: [0, -40], ln: 50, hd: 20, hF: [16, 30], hB: [4, 30], fF: [14, 0], fB: [-16, -6], sa: 150, sg: 40, vis: 0.12 },
}));

Object.assign(MOVES.levi, {
  // ================= leve → =================
  LF2: {
    name: 'Passo de Procissão', s: 6, a: 3, r: 15,
    anim: [[0, 'lvtStep'], [2, { p: 'lvtStepW', hF: [8, -10], sa: -60, gh: 0.3 }, 'o'], [6, { p: 'lvtStep2', gh: 0.7 }, 'snap'], [9, { p: 'lvtStep2', gh: 0.3 }], [16, { p: 'lvtStepEnd', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 620], [7, 240], [10, 0]],
    hits: [{ f: 6, n: 3, seg: LVT_STAFF, pad: 20, dmg: 25, stun: 21, bstun: 11, kb: [200, 0], stop: 4, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[2, 'lvtStepFx'], [6, 'lvtArcFx']],
  },
  // esteira: ela corre com o rival preso na ponta do cajado; a barbatana corre ao lado cortando o chão; a cabeça sai no fim
  LCF: {
    name: 'Esteira', s: 3, a: 28, r: 24, multi: true,
    anim: [
      [0, 'lvtStep2'], [1, { p: 'lvtThrustW', gh: 0.3 }, 'o'], [3, { p: 'lvtRun', gh: 0.7 }, 'snap'], [6, { p: 'lvtRun', hip: [20, -54] }, 'sine'], [10, { p: 'lvtRun', gh: 0.7 }, 'snap'],
      [14, { p: 'lvtRun', hip: [20, -54] }, 'sine'], [17, { p: 'lvtRun', gh: 0.8 }, 'snap'], [21, { p: 'lvtBrake', gh: 0.4 }, 'o'], [25, { p: 'lvtPullW', gh: 0.3 }, 'o'],
      [28, { p: 'lvtCall', gh: 1, glow: 1 }, 'snap'], [36, 'lvtCall'], [44, { p: 'lvtReady', glow: 0 }, 'o'], [55, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [20, -220, 210, 220], dmg: 20, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'lvtShell', sfx: 'lvtWake' },
      { f: 11, n: 3, box: [20, -220, 210, 220], dmg: 20, stun: 26, bstun: 9, kb: [40, 0], stop: 3, h: 'mid', fx: 'lvtShell', sfx: 'lvtWake' },
      { f: 18, n: 3, box: [20, -220, 210, 220], dmg: 22, stun: 28, bstun: 10, kb: [40, 0], stop: 4, h: 'mid', fx: 'lvtShell', sfx: 'lvtWake' },
      { f: 28, n: 4, box: [30, -320, 260, 320], dmg: 62, stun: 36, bstun: 16, kb: [920, -320], akb: [920, -340], wb: true, stop: 10, h: 'mid', fx: 'lvtBite', sfx: 'lvtBite', big: 2 },
    ],
    noPush: [1, 30],
    ev: [[3, 'lvtFinFx'], [10, 'lvtFinFx'], [17, 'lvtFinFx'], [25, 'lvtShake'], [28, 'lvtEruptFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 560);
      if (f >= 3 && f <= 20) { F.vx = F.face * 380; if (lvtCanHold(F, O)) lvtCarry(F, O, 104); }
      if (f >= 21 && f <= 27) { F.vx = F.face * 60; lvtPin(M, F, O, f, 21, 27, 'hitMid'); }
    },
    cancel: ['X'], cw: [32, 48],
  },

  // ================= leve ↓ =================
  LD2: {
    name: 'Outra Batida', s: 6, a: 3, r: 15,
    anim: [[0, 'lvtLow'], [3, { p: 'lvtLowW', gh: 0.3 }, 'o'], [6, { p: 'lvtLow2', gh: 0.7 }, 'snap'], [9, 'lvtLow2'], [16, { p: 'lvtLowW', gh: 0 }, 'o'], [24, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 3, seg: LVT_STAFF, pad: 20, dmg: 24, stun: 21, bstun: 11, kb: [140, 0], stop: 4, h: 'low', fx: 'lvtSplash', sfx: 'lvtTap' }],
    ev: [[6, 'lvtFloorFx']],
  },
  // boca do chão: o chão abre em boca sob ele; mastiga duas vezes (baixo) e o cospe para o alto, e ele quica
  LCD: {
    name: 'Boca do Chão', s: 3, a: 24, r: 24, multi: true,
    anim: [
      [0, 'lvtLow2'], [1, { p: 'lvtStampW', gh: 0.2 }, 'o'], [4, { p: 'lvtHaul', gh: 0.7 }, 'snap'], [8, { p: 'lvtHaul', hip: [0, -56] }, 'sine'],
      [12, { p: 'lvtHaul', gh: 0.7 }, 'snap'], [16, { p: 'lvtHaul', hip: [0, -56] }, 'sine'], [19, { p: 'lvtCrouch', gh: 0.3 }, 'o'],
      [23, { p: 'lvtCall', gh: 1, glow: 1 }, 'snap'], [32, 'lvtCall'], [40, { p: 'lvtReady', glow: 0 }, 'o'], [51, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [20, -170, 220, 170], dmg: 18, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'low', fx: 'lvtBite', sfx: 'lvtBite' },
      { f: 12, n: 3, box: [20, -170, 220, 170], dmg: 22, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'low', fx: 'lvtBite', sfx: 'lvtBite' },
      { f: 23, n: 4, box: [20, -300, 240, 300], dmg: 74, stun: 36, bstun: 16, kb: [260, -1000], akb: [260, -1000], gb: true, stop: 10, h: 'mid', fx: 'lvtSpitFx', sfx: 'lvtSpit', big: 2 },
    ],
    noPush: [1, 25],
    ev: [[1, 'lvtShake'], [4, 'lvtMouthFx'], [12, 'lvtMouthFx'], [23, 'lvtEruptFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 96, 520);
      lvtPin(M, F, O, f, 4, 22, 'lvtGulped');
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= leve ↑ =================
  LU2: {
    name: 'Conchas que Seguem', s: 7, a: 4, r: 19, landEnds: true, landLag: 6,
    anim: [[0, 'lvtUpTop'], [2, { p: 'lvtCrouch', gh: 0.2 }, 'o'], [4, { p: 'lvtTuck', gh: 0.6 }, 'o'], [7, { p: 'lvtUp2', gh: 0.8 }, 'snap'], [11, { p: 'lvtUp2', gh: 0.3 }], [20, { p: 'lvtFall', gh: 0 }, 'sine'], [30, 'lvtFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -800, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 60, 520);
    },
    hits: [{ f: 7, n: 4, seg: [LVT_STAFF, LVT_HAND], pad: 24, dmg: 25, stun: 26, bstun: 12, kb: [60, -760], akb: [50, -780], stop: 4, h: 'mid', fx: 'lvtShell', sfx: 'lvtRattle' }],
    ev: [[3, 'lvtScrape']],
  },
  // coluna viva: a serpente sobe em espiral com ele enrolado; ela sobe pela espiral como escada e bate do alto
  LCU: {
    name: 'Coluna Viva', s: 3, a: 26, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'lvtUp2'], [1, { p: 'lvtAirStaffW', gh: 0.3 }, 'o'], [3, { p: 'lvtAirStaff', gh: 0.8 }, 'snap'], [6, { p: 'lvtClimb', gh: 0.4 }, 'o'], [10, { p: 'lvtClimb', fF: [12, -30], fB: [-10, -40] }, 'sine'],
      [14, { p: 'lvtClimb', gh: 0.4 }, 'sine'], [18, { p: 'lvtClimb', fF: [12, -30], fB: [-10, -40] }, 'sine'], [22, { p: 'lvtAirHammerW', gh: 0.5 }, 'o'],
      [27, { p: 'lvtSmashTop', gh: 1, glow: 1 }, 'snap'], [33, { p: 'lvtSmashTop', gh: 0.4 }], [41, { p: 'lvtFall', gh: 0 }, 'sine'], [53, 'lvtFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: [LVT_STAFF, LVT_HAND], pad: 30, dmg: 20, stun: 30, kb: [20, -300], akb: [20, -300], stop: 3, h: 'mid', fx: 'lvtShell', sfx: 'lvtRattle' },
      { f: 10, n: 3, box: [-40, -260, 260, 340], dmg: 18, stun: 30, kb: [0, 0], akb: [0, 0], stop: 4, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 17, n: 3, box: [-40, -260, 260, 340], dmg: 18, stun: 30, kb: [0, 0], akb: [0, 0], stop: 4, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 27, n: 4, box: [-20, -200, 240, 320], dmg: 62, stun: 34, bstun: 16, kb: [260, -200], akb: [260, 1000], gb: true, stop: 10, h: 'high', fx: 'lvtStaffFx', sfx: 'lvtStaff', big: 2 },
    ],
    noPush: [1, 30],
    ev: [[3, 'lvtScrape'], [6, 'lvtSpiralFx'], [10, 'lvtShake'], [17, 'lvtShake'], [27, 'lvtSmashFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      if (!lvtCanHold(F, O)) return;
      if (f === 4) F.lvtSide = sgn(F.x - O.x) || -F.face;
      if (f >= 4 && f <= 30) {
        const u = clamp((f - 4) / 22, 0, 1), side = F.lvtSide || -F.face;
        lvtHoldAt(O, O.x, lerp(-60, -360, Ease.o(u)), 0.5, 'lvtCoiled');
        // a escada: ela sobe pela espiral em volta dele, sempre do mesmo lado (a frente dela continua nele)
        const swing = 70 + Math.sin(u * TAU * 1.5) * 22;
        lvtGoTo(F, O.x + side * swing, lerp(0, -330, Ease.io(u)));
        F.noPush = 1; lvtFaceO(F, O);
      }
    },
    cancel: ['X'], cw: [31, 48],
  },

  // ================= leve ← =================
  LB2: {
    name: 'Volta Inteira', s: 6, a: 4, r: 16,
    anim: [[0, 'lvtTurnBack'], [2, { p: 'lvtTurnW', gh: 0.3 }, 'o'], [6, { p: 'lvtTurn2', gh: 0.7 }, 'snap'], [10, { p: 'lvtTurn2', gh: 0.3 }], [17, { p: 'lvtTurnBack', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 460], [6, 120], [10, 0]],
    hits: [{ f: 6, n: 4, seg: [LVT_STAFF, LVT_BUTT], pad: 22, dmg: 25, stun: 22, bstun: 12, kb: [0, 0], pullTo: 80, stop: 4, h: 'mid', fx: 'lvtShell', sfx: 'lvtRattle' }],
    ev: [[2, 'lvtShake'], [6, 'lvtArcFx']],
  },
  // laço: o corpo fecha uma volta nele; ela passa por dentro do laço, que aperta e solta para o outro lado
  LCB: {
    name: 'Laço', s: 3, a: 26, r: 24, multi: true,
    anim: [
      [0, 'lvtTurn2'], [1, { p: 'lvtPullW', gh: 0.2 }, 'o'], [4, { p: 'lvtPull', gh: 0.6 }, 'snap'], [7, { p: 'lvtCrouch', gh: 0.4 }, 'o'], [10, { p: 'lvtSlip', gh: 1 }, 'snap'],
      [15, { p: 'lvtSlip', gh: 0.8 }], [18, { p: 'lvtBrake', gh: 0.3 }, 'o'], [22, { p: 'lvtPullW', gh: 0.3 }, 'o'], [26, { p: 'lvtPull', gh: 1, glow: 1 }, 'snap'],
      [34, 'lvtPull'], [42, { p: 'lvtReady', glow: 0 }, 'o'], [53, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, box: [10, -230, 220, 230], dmg: 20, stun: 30, bstun: 9, kb: [0, 0], stop: 4, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 13, n: 3, box: [-200, -230, 400, 230], dmg: 22, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'lvtCoil', sfx: 'lvtTail' },
      { f: 26, n: 4, box: [10, -280, 250, 280], dmg: 70, stun: 36, bstun: 16, kb: [880, -360], akb: [880, -380], wb: true, stop: 10, h: 'mid', fx: 'lvtCoil', sfx: 'lvtXRing', big: 2 },
    ],
    noPush: [1, 28],
    ev: [[4, 'lvtLoopFx'], [10, 'lvtSlipFx'], [13, 'lvtShake'], [26, 'lvtEruptFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 90, 520);
      lvtPin(M, F, O, f, 5, 25, 'lvtCoiled');
      lvtCross(M, F, O, f, 8, 17, 96, 0);
      if (f >= 18 && f <= 25) lvtFaceO(F, O);
    },
    cancel: ['X'], cw: [30, 46],
  },

  // ================= chute parado =================
  K2: {
    name: 'Segundo Joelho', s: 6, a: 4, r: 15,
    anim: [[0, 'lvtKnee'], [3, { p: 'lvtKneeW', gh: 0.2 }, 'o'], [6, { p: 'lvtKnee2', gh: 0.6 }, 'snap'], [10, 'lvtKnee2'], [16, { p: 'lvtKneeEnd', gh: 0 }, 'o'], [25, 'ready', 'sine']],
    vel: [[0, 0], [2, 320], [7, 0]],
    hits: [{ f: 6, n: 4, seg: LVT_HEEL_HIP, pad: 22, dmg: 34, stun: 22, bstun: 12, kb: [260, 0], stop: 5, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' }],
    ev: [[6, 'lvtRobeFx']],
  },
  // dança das conchas: cinco chutes leves com o chocalho marcando; a cada dois, a cauda bate por baixo
  KC: {
    name: 'Dança das Conchas', s: 3, a: 32, r: 24, multi: true,
    anim: [
      [0, 'lvtKnee2'], [1, { p: 'lvtDanceW', gh: 0.2 }, 'o'], [3, { p: 'lvtDanceF', gh: 0.6 }, 'snap'], [6, { p: 'lvtDanceW' }, 'sine'], [8, { p: 'lvtDanceB', gh: 0.6 }, 'snap'],
      [11, { p: 'lvtStamp', gh: 0.4 }, 'snap'], [14, { p: 'lvtDanceW' }, 'sine'], [17, { p: 'lvtDanceF', gh: 0.6 }, 'snap'], [20, { p: 'lvtDanceW' }, 'sine'], [22, { p: 'lvtDanceB', gh: 0.6 }, 'snap'],
      [26, { p: 'lvtStamp', gh: 0.4 }, 'snap'], [29, { p: 'lvtKneeW', gh: 0.3 }, 'o'], [32, { p: 'lvtPush', gh: 1, glow: 1 }, 'snap'], [38, 'lvtPush'], [46, { p: 'lvtPushEnd', gh: 0 }, 'o'], [59, 'ready', 'sine'],
    ],
    hits: [
      { f: 3, n: 3, seg: LVT_LEG_HIP, pad: 26, dmg: 16, stun: 26, bstun: 8, kb: [20, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtRattle' },
      { f: 8, n: 3, seg: LVT_HEEL_HIP, pad: 26, dmg: 16, stun: 26, bstun: 8, kb: [20, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtRattle' },
      { f: 11, n: 3, box: [20, -170, 220, 170], dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'low', fx: 'lvtTail', sfx: 'lvtTail' },
      { f: 17, n: 3, seg: LVT_LEG_HIP, pad: 26, dmg: 16, stun: 26, bstun: 8, kb: [20, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtRattle' },
      { f: 22, n: 3, seg: LVT_HEEL_HIP, pad: 26, dmg: 16, stun: 26, bstun: 8, kb: [20, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtRattle' },
      { f: 26, n: 3, box: [20, -170, 220, 170], dmg: 20, stun: 28, bstun: 9, kb: [0, 0], stop: 4, h: 'low', fx: 'lvtTail', sfx: 'lvtTail' },
      { f: 32, n: 3, seg: LVT_LEG_HIP, pad: 30, dmg: 44, stun: 34, bstun: 16, kb: [740, -300], akb: [740, -320], wb: true, stop: 10, h: 'mid', fx: 'lvtShell', sfx: 'lvtWake', big: 2 },
    ],
    noPush: [1, 33],
    ev: [[3, 'lvtShake'], [8, 'lvtShake'], [11, 'lvtTailFx'], [17, 'lvtShake'], [22, 'lvtShake'], [26, 'lvtTailFx'], [32, 'lvtRobeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 76, 520);
      lvtPin(M, F, O, f, 4, 31, 'hitMid');
      // ela dança sem sair do lugar: segura a distância dele
      if (f >= 4 && f <= 31 && lvtCanHold(F, O)) { const d = (O.x - F.x) * F.face; F.vx = d > 84 ? F.face * 240 : d < 64 ? -F.face * 160 : 0; }
    },
    cancel: ['X'], cw: [36, 52],
  },

  // ================= chute → =================
  KF2: {
    name: 'Sandália que Avança', s: 6, a: 4, r: 17,
    anim: [[0, 'lvtPush'], [2, { p: 'lvtPushW', gh: 0.3 }, 'o'], [6, { p: 'lvtPush2', gh: 0.7 }, 'snap'], [10, { p: 'lvtPush2', gh: 0.3 }], [18, { p: 'lvtPushEnd', gh: 0 }, 'o'], [27, 'ready', 'sine']],
    vel: [[0, 0], [2, 520], [7, 220], [11, 0]],
    hits: [{ f: 6, n: 4, seg: LVT_HEEL_HIP, pad: 22, dmg: 34, stun: 22, bstun: 13, kb: [260, 0], stop: 5, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake' }],
    ev: [[2, 'lvtStepFx'], [6, 'lvtRobeFx']],
  },
  // arrasto de cauda: o chute empurra; a cauda sai do chão atrás dele e o devolve; o chute final
  KCF: {
    name: 'Arrasto de Cauda', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'lvtPush2'], [1, { p: 'lvtPushW', gh: 0.2 }, 'o'], [4, { p: 'lvtPush', gh: 0.7 }, 'snap'], [8, 'lvtPush'], [11, { p: 'lvtPullW', gh: 0.3 }, 'o'],
      [14, { p: 'lvtPull', gh: 0.9, glow: 1 }, 'snap'], [18, 'lvtPull'], [21, { p: 'lvtKneeW', gh: 0.3 }, 'o'], [25, { p: 'lvtPush2', gh: 1, glow: 1 }, 'snap'],
      [31, 'lvtPush2'], [40, { p: 'lvtPushEnd', gh: 0 }, 'o'], [52, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, seg: LVT_LEG_HIP, pad: 28, dmg: 30, stun: 30, bstun: 10, kb: [60, 0], stop: 4, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake' },
      { f: 14, n: 3, box: [20, -220, 300, 220], dmg: 34, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'lvtTail', sfx: 'lvtTail' },
      { f: 25, n: 3, seg: LVT_HEEL_HIP, pad: 30, dmg: 72, stun: 36, bstun: 16, kb: [900, -260], akb: [900, -280], wb: true, stop: 10, h: 'mid', fx: 'lvtShell', sfx: 'lvtWake', big: 2 },
    ],
    noPush: [1, 27],
    ev: [[4, 'lvtRobeFx'], [11, 'lvtShake'], [14, 'lvtTailFx'], [25, 'lvtRobeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      lvtSlide(M, F, O, f, 5, 11, 190);
      lvtSlide(M, F, O, f, 15, 22, 74);
      lvtPin(M, F, O, f, 5, 24, 'hitMid');
      if (f >= 22 && f <= 25) F.vx = F.face * 120;
    },
    cancel: ['X'], cw: [28, 44],
  },

  // ================= chute ↓ =================
  KD2: {
    name: 'Varre a Barra', s: 5, a: 5, r: 16,
    anim: [[0, 'lvtSweep'], [2, { p: 'lvtSweepW', gh: 0.3 }, 'o'], [5, { p: 'lvtSweep2', gh: 0.7 }, 'snap'], [10, 'lvtSweep2'], [17, { p: 'lvtSweepW', gh: 0 }, 'o'], [26, 'ready', 'sine']],
    vel: [[0, 0], [2, 300], [7, 0]],
    hits: [{ f: 5, n: 5, box: [0, -140, 170, 140], dmg: 34, stun: 24, bstun: 12, kb: [160, -380], akb: [160, -420], stop: 5, h: 'low', fx: 'lvtSplash', sfx: 'lvtWake' }],
    ev: [[5, 'lvtSweepFx']],
  },
  // lombada: a rasteira derruba o passo; a serpente passa por baixo e ergue o chão numa lombada que o joga
  KCD: {
    name: 'Lombada', s: 3, a: 23, r: 24, multi: true,
    anim: [
      [0, 'lvtSweep2'], [1, { p: 'lvtSweepW', gh: 0.2 }, 'o'], [4, { p: 'lvtSweep', gh: 0.7 }, 'snap'], [8, 'lvtSweep'], [11, { p: 'lvtHump', gh: 0.6 }, 'o'],
      [14, { p: 'lvtHump', hip: [-2, -46], gh: 0.8 }, 'snap'], [18, 'lvtHump'], [21, { p: 'lvtCrouch', gh: 0.4 }, 'o'], [24, { p: 'lvtCall', gh: 1, glow: 1 }, 'snap'],
      [32, 'lvtCall'], [40, { p: 'lvtReady', glow: 0 }, 'o'], [50, 'ready', 'sine'],
    ],
    hits: [
      { f: 4, n: 3, seg: LVT_LEG, pad: 30, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'low', fx: 'lvtSplash', sfx: 'lvtWake' },
      { f: 14, n: 3, box: [10, -220, 240, 220], dmg: 36, stun: 30, bstun: 10, kb: [0, -420], akb: [0, -420], stop: 5, h: 'low', fx: 'lvtTail', sfx: 'lvtTail' },
      { f: 24, n: 3, box: [10, -320, 250, 320], dmg: 70, stun: 36, bstun: 16, kb: [760, -700], akb: [760, -720], stop: 10, h: 'mid', fx: 'lvtTail', sfx: 'lvtArc', big: 2 },
    ],
    noPush: [1, 26],
    ev: [[4, 'lvtSweepFx'], [11, 'lvtHumpFx'], [14, 'lvtShake'], [24, 'lvtEruptFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      lvtPin(M, F, O, f, 5, 13, 'hitLow');
      // a lombada: o rival sobe junto com o chão e fica no alto até o empurrão final
      if (f >= 15 && f <= 23 && lvtCanHold(F, O)) lvtHoldAt(O, O.x, lerp(-30, -150, Ease.o(clamp((f - 15) / 6, 0, 1))), 0.45, 'airHit');
    },
    cancel: ['X'], cw: [27, 44],
  },

  // ================= chute ↑ =================
  KU2: {
    name: 'Joelho no Ar', s: 7, a: 4, r: 20, landEnds: true, landLag: 6,
    anim: [[0, 'lvtRiseTop'], [2, { p: 'lvtCrouch', gh: 0.2 }, 'o'], [4, { p: 'lvtTuck', gh: 0.6 }, 'o'], [7, { p: 'lvtAirKnee', gh: 0.8 }, 'snap'], [11, { p: 'lvtAirKnee', gh: 0.3 }], [20, { p: 'lvtFall', gh: 0 }, 'sine'], [31, 'lvtFall']],
    script(M, F, O, f) {
      if (f === 3) leapAfter(F, O, -820, 440);
      if (f >= 3 && f <= 10) chaseTo(F, O, 56, 540);
    },
    hits: [{ f: 7, n: 4, seg: LVT_LEG_HIP, pad: 26, dmg: 34, stun: 28, bstun: 12, kb: [40, -760], akb: [40, -780], stop: 5, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake' }],
    ev: [[3, 'lvtScrape']],
  },
  // salto do dorso: o joelho lança; ela sobe no dorso da serpente que sobe com ele, quatro chutes subindo, e a cabeça crava
  KCU: {
    name: 'Salto do Dorso', s: 3, a: 30, r: 24, multi: true, landEnds: true, landLag: 10,
    anim: [
      [0, 'lvtAirKnee'], [1, { p: 'lvtRiseW', gh: 0.2 }, 'o'], [3, { p: 'lvtRiseKnee', gh: 0.7 }, 'snap'], [6, { p: 'lvtRide', gh: 0.3 }, 'o'],
      [8, { p: 'lvtAirKick', gh: 0.6 }, 'snap'], [10, 'lvtRide', 'o'], [12, { p: 'lvtAirKnee', gh: 0.6 }, 'snap'], [14, 'lvtRide', 'o'], [16, { p: 'lvtAirKick', gh: 0.6 }, 'snap'],
      [18, 'lvtRide', 'o'], [20, { p: 'lvtAirKnee', gh: 0.6 }, 'snap'], [24, { p: 'lvtRide', glow: 0.6 }, 'o'], [29, { p: 'lvtPoint', gh: 0.8, glow: 1 }, 'snap'],
      [36, 'lvtPoint'], [44, { p: 'lvtFall', gh: 0, glow: 0 }, 'sine'], [57, 'lvtFall'],
    ],
    hits: [
      { f: 3, n: 3, seg: LVT_LEG_HIP, pad: 28, dmg: 22, stun: 30, kb: [20, -700], akb: [20, -700], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake' },
      { f: 8, n: 2, box: [-10, -200, 190, 260], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' },
      { f: 12, n: 2, box: [-10, -200, 190, 260], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' },
      { f: 16, n: 2, box: [-10, -200, 190, 260], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' },
      { f: 20, n: 2, box: [-10, -200, 190, 260], dmg: 16, stun: 30, kb: [0, 0], akb: [0, 0], stop: 3, h: 'mid', fx: 'lvtTap', sfx: 'lvtTap' },
      { f: 29, n: 4, box: [-60, -300, 300, 400], dmg: 52, stun: 34, bstun: 16, kb: [200, -200], akb: [200, 1100], gb: true, stop: 10, h: 'high', fx: 'lvtBite', sfx: 'lvtBite', big: 2 },
    ],
    noPush: [1, 32],
    ev: [[3, 'lvtLiftFx'], [6, 'lvtRideFx'], [8, 'lvtRobeFx'], [16, 'lvtRobeFx'], [24, 'lvtShake'], [29, 'lvtStabFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 70, 520);
      if (!lvtCanHold(F, O)) return;
      if (f === 4) F.lvtSide = sgn(F.x - O.x) || -F.face;
      if (f >= 4 && f <= 28) {
        const u = clamp((f - 4) / 20, 0, 1), side = F.lvtSide || -F.face;
        lvtHoldAt(O, O.x, lerp(-80, -380, Ease.o(u)), 0.5, 'airHit');
        lvtGoTo(F, O.x + side * 80, lerp(-20, -330, Ease.o(u)));
        F.noPush = 1; lvtFaceO(F, O);
      }
    },
    cancel: ['X'], cw: [33, 50],
  },

  // ================= chute ← =================
  KB2: {
    name: 'Calcanhar que Puxa', s: 7, a: 4, r: 18,
    anim: [[0, { p: 'ready', turn: 0 }], [3, { p: 'lvtHeelW', turn: 0.5 }, 'i2'], [7, { p: 'lvtHeel2', turn: 1, gh: 0.7 }, 'snap'], [11, { p: 'lvtHeel2', turn: 1.15, gh: 0.3 }], [18, { p: 'ready', turn: 2, gh: 0 }, 'o'], [29, { p: 'ready', turn: 2 }, 'sine']],
    vel: [[0, 0], [2, 680], [7, 140], [10, 0]],
    hits: [{ f: 7, n: 4, seg: [LVT_LEG, LVT_HEEL_HIP], pad: 26, dmg: 34, stun: 24, bstun: 13, kb: [0, 0], pullTo: 80, stop: 5, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake' }],
    ev: [[7, 'lvtRobeFx']],
  },
  // troca de margem: o calcanhar prende; ela entra na boca da serpente de um lado, passa por baixo dele (a boca morde quando
  // ela passa) e sai pelo outro lado com o calcanhar
  KCB: {
    name: 'Troca de Margem', s: 3, a: 25, r: 24, multi: true,
    anim: [
      [0, 'lvtHeel2'], [1, { p: 'lvtHeelW', gh: 0.2 }, 'o'], [4, { p: 'lvtHeel', turn: 1, gh: 0.6 }, 'snap'], [7, { p: 'lvtCrouch', turn: 2, gh: 0.3 }, 'o'],
      [9, { p: 'lvtGone', turn: 2 }, 'o'], [17, { p: 'lvtGone', turn: 2 }], [19, { p: 'lvtCrouch', turn: 2, gh: 0.5 }, 'o'], [22, { p: 'lvtHeelW', turn: 2.5 }, 'o'],
      [25, { p: 'lvtHeel2', turn: 3, gh: 1, glow: 1 }, 'snap'], [31, { p: 'lvtHeel2', turn: 3.1 }], [39, { p: 'ready', turn: 4, gh: 0 }, 'o'], [52, { p: 'ready', turn: 4 }, 'sine'],
    ],
    hits: [
      { f: 4, n: 3, seg: LVT_HEEL_HIP, pad: 28, dmg: 28, stun: 30, bstun: 10, kb: [0, 0], stop: 4, h: 'mid', fx: 'lvtTap', sfx: 'lvtWake' },
      { f: 13, n: 3, box: [-220, -220, 440, 220], dmg: 30, stun: 30, bstun: 10, kb: [0, 0], stop: 5, h: 'mid', fx: 'lvtBite', sfx: 'lvtBite' },
      { f: 25, n: 3, seg: LVT_HEEL_HIP, pad: 32, dmg: 74, stun: 36, bstun: 16, kb: [880, -320], akb: [880, -340], wb: true, stop: 10, h: 'mid', fx: 'lvtShell', sfx: 'lvtWake', big: 2 },
    ],
    noPush: [1, 27],
    ev: [[7, 'lvtGulpFx'], [13, 'lvtMouthFx'], [19, 'lvtEmergeFx'], [25, 'lvtRobeFx']],
    script(M, F, O, f) {
      if (f <= 2 && !(F.hitMask & 1)) chaseTo(F, O, 80, 520);
      lvtPin(M, F, O, f, 5, 24, 'hitMid');
      lvtCross(M, F, O, f, 9, 18, 70, 0);
      if (f >= 19 && f <= 24) lvtFaceO(F, O);
    },
    cancel: ['X'], cw: [29, 46],
  },
});
